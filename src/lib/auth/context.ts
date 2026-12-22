import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { TenantRole, UserRole } from "@/generated/prisma/enums";
import { db } from "@/lib/db/client";
import { AppError } from "@/lib/http/errors";
import { auth } from "./auth";

export interface AuthContext {
  user: { id: string; name: string | null; email: string; image: string | null; role: UserRole; hasPassword: boolean };
  tenant: { id: string; name: string; role: TenantRole };
}

/**
 * The only source of identity in the app. It re-reads the user on every request, so a
 * suspension, a role change or a password reset takes effect immediately. The tenant
 * comes from a membership row, never from anything the browser sent.
 */
export const getContext = cache(async (): Promise<AuthContext | null> => {
  const session = await auth();
  if (!session?.userId) return null;
  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: { memberships: { include: { tenant: true }, orderBy: { createdAt: "asc" }, take: 1 } },
  });
  if (!user || user.status !== "ACTIVE" || user.sessionVersion !== session.sessionVersion) return null;
  const membership = user.memberships[0];
  if (!membership) return null;
  return {
    user: { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role, hasPassword: Boolean(user.passwordHash) },
    tenant: { id: membership.tenant.id, name: membership.tenant.name, role: membership.role },
  };
});

export const isAdmin = (role: UserRole) => role === "ADMIN" || role === "SUPER_ADMIN";

/** For pages: sends signed-out visitors to the sign-in page. */
export async function requirePageContext(): Promise<AuthContext> {
  const ctx = await getContext();
  if (!ctx) redirect("/login");
  return ctx;
}

/** Every admin page calls this itself. A layout check alone can be skipped by client navigation. */
export async function requireAdminPage(): Promise<AuthContext> {
  const ctx = await requirePageContext();
  if (!isAdmin(ctx.user.role)) notFound();
  return ctx;
}

/** For API routes: throws instead of redirecting. */
export async function requireContext(): Promise<AuthContext> {
  const ctx = await getContext();
  if (!ctx) throw new AppError("UNAUTHENTICATED", "Sign in to continue.");
  return ctx;
}

export async function requireAdmin(): Promise<AuthContext> {
  const ctx = await requireContext();
  if (!isAdmin(ctx.user.role)) throw new AppError("FORBIDDEN", "You do not have access to this.");
  return ctx;
}
