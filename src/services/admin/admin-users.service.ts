import "server-only";
import type { UserRole } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db/client";
import { AppError } from "@/lib/http/errors";
import { adjustCredits } from "@/lib/credits/credit.service";

const PAGE_SIZE = 20;

export async function listUsers(input: { q: string; status: "ALL" | "ACTIVE" | "SUSPENDED"; page: number }) {
  const where: Prisma.UserWhereInput = {
    ...(input.status === "ALL" ? {} : { status: input.status }),
    ...(input.q
      ? { OR: [{ email: { contains: input.q, mode: "insensitive" } }, { name: { contains: input.q, mode: "insensitive" } }] }
      : {}),
  };
  const [rows, total] = await Promise.all([
    db.user.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (input.page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      select: {
        id: true, name: true, email: true, role: true, status: true, emailVerified: true, createdAt: true, lastLoginAt: true,
        personalTenant: { select: { wallet: { select: { balance: true } }, subscription: { select: { plan: { select: { name: true } } } } } },
      },
    }),
    db.user.count({ where }),
  ]);
  return {
    items: rows.map(({ personalTenant, emailVerified, ...u }) => ({
      ...u, verified: Boolean(emailVerified),
      balance: personalTenant?.wallet?.balance ?? null,
      plan: personalTenant?.subscription?.plan.name ?? null,
    })),
    total, page: input.page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getUserDetail(id: string) {
  const user = await db.user.findUnique({
    where: { id },
    select: {
      id: true, name: true, email: true, role: true, status: true, emailVerified: true, createdAt: true, lastLoginAt: true,
      accounts: { select: { provider: true } },
      personalTenant: {
        select: {
          id: true, name: true, wallet: { select: { balance: true, reserved: true } },
          subscription: { select: { status: true, currentPeriodEnd: true, plan: { select: { name: true } } } },
          transactions: { orderBy: { createdAt: "desc" }, take: 10 },
          _count: { select: { jobs: true, assets: true } },
        },
      },
    },
  });
  if (!user) return null;
  const audit = await db.adminAuditLog.findMany({
    where: { targetId: { in: [user.id, ...(user.personalTenant ? [user.personalTenant.id] : [])] } },
    orderBy: { createdAt: "desc" }, take: 10, include: { actor: { select: { email: true } } },
  });
  return { user, audit };
}

export async function setUserStatus(input: {
  actor: { id: string; role: UserRole }; userId: string; status: "ACTIVE" | "SUSPENDED"; reason: string;
}) {
  if (input.actor.id === input.userId) throw new AppError("CONFLICT", "You cannot suspend your own account.");
  return db.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id: input.userId } });
    if (!target || target.status === "DELETED") throw new AppError("NOT_FOUND", "That user does not exist.");
    if (target.role !== "USER" && input.actor.role !== "SUPER_ADMIN") {
      throw new AppError("FORBIDDEN", "Only a super admin can change another administrator.");
    }
    if (target.status === input.status) return { status: target.status };
    // Raising the version ends their open sessions, and keeps those ended after reactivation.
    await tx.user.update({ where: { id: target.id }, data: { status: input.status, sessionVersion: { increment: 1 } } });
    await tx.adminAuditLog.create({
      data: {
        actorId: input.actor.id, action: input.status === "SUSPENDED" ? "user.suspend" : "user.reactivate",
        targetType: "User", targetId: target.id, reason: input.reason,
        before: { status: target.status }, after: { status: input.status },
      },
    });
    return { status: input.status };
  });
}

export async function adjustUserCredits(input: { actorId: string; userId: string; amount: number; reason: string; requestId: string }) {
  const tenant = await db.tenant.findUnique({ where: { personalUserId: input.userId }, select: { id: true } });
  if (!tenant) throw new AppError("NOT_FOUND", "This user has no workspace yet. They need to confirm their email first.");
  const { userId: _userId, ...rest } = input;
  void _userId;
  const tx = await adjustCredits({ ...rest, tenantId: tenant.id });
  return { balance: tx.balanceAfter };
}

export async function getOverview() {
  const [users, suspended, newThisWeek, subscriptions, jobs, failedJobs, held] = await Promise.all([
    db.user.count({ where: { status: { not: "DELETED" } } }),
    db.user.count({ where: { status: "SUSPENDED" } }),
    db.user.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 86400_000) } } }),
    db.subscription.count({ where: { status: "ACTIVE", gateway: { not: "NONE" } } }),
    db.generationJob.count(),
    db.generationJob.count({ where: { status: "FAILED" } }),
    db.creditWallet.aggregate({ _sum: { balance: true } }),
  ]);
  const audit = await db.adminAuditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { actor: { select: { email: true } } } });
  return { users, suspended, newThisWeek, subscriptions, jobs, failedJobs, outstandingCredits: held._sum.balance ?? 0, audit };
}
