import "server-only";
import { env } from "@/config/env";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { db, isUniqueViolation } from "@/lib/db/client";
import { canSendEmail, sendMail } from "@/lib/email/mailer";
import { alreadyRegisteredMail, resetPasswordMail, verifyEmailMail } from "@/lib/email/templates";
import { AppError } from "@/lib/http/errors";
import { createToken, hashToken } from "@/lib/security/tokens";
import type { RegisterInput } from "@/lib/validations/auth";
import { provisionPersonalWorkspace } from "@/services/tenants/tenant.service";

type Purpose = "verify" | "reset";
const ttlMs: Record<Purpose, number> = { verify: 24 * 3600_000, reset: 3600_000 };
const appUrl = (path: string) => new URL(path, env().APP_URL).toString();

async function issueToken(purpose: Purpose, email: string) {
  const token = createToken();
  const identifier = `${purpose}:${email}`;
  await db.$transaction([
    db.verificationToken.deleteMany({ where: { identifier } }),
    db.verificationToken.create({ data: { identifier, token: hashToken(token), expires: new Date(Date.now() + ttlMs[purpose]) } }),
  ]);
  return token;
}

/** Deletes the token as it reads it, so a link works once even when opened twice at once. */
async function consumeToken(purpose: Purpose, token: string) {
  const hash = hashToken(token);
  const row = await db.verificationToken.findUnique({ where: { token: hash } });
  const invalid = new AppError("BAD_REQUEST", "This link has expired or was already used. Request a new one.");
  if (!row || !row.identifier.startsWith(`${purpose}:`)) throw invalid;
  const { count } = await db.verificationToken.deleteMany({ where: { token: hash } });
  if (count === 0 || row.expires < new Date()) throw invalid;
  return row.identifier.slice(purpose.length + 1);
}

function assertEmailAvailable() {
  if (!canSendEmail()) throw new AppError("UNAVAILABLE", "Email is not set up on this server yet, so this is unavailable.");
}

async function sendVerification(email: string) {
  const token = await issueToken("verify", email);
  await sendMail({ to: email, ...verifyEmailMail(appUrl(`/verify-email?token=${token}`)) });
}

/** Behaves the same whether or not the address is taken, so it cannot be used to probe for accounts. */
export async function registerUser({ name, email, password }: RegisterInput) {
  assertEmailAvailable();
  const passwordHash = await hashPassword(password);
  const existing = await db.user.findUnique({ where: { email } });

  if (existing?.emailVerified) {
    await sendMail({ to: email, ...alreadyRegisteredMail(appUrl("/login")) });
    return;
  }
  if (existing) {
    // Never confirmed, so nobody has proved ownership. The latest attempt replaces the earlier one.
    await db.user.update({ where: { id: existing.id }, data: { name, passwordHash } });
  } else {
    try {
      await db.user.create({ data: { name, email, passwordHash } });
    } catch (e) {
      if (!isUniqueViolation(e)) throw e;
    }
  }
  await sendVerification(email);
}

export async function verifyEmail(token: string) {
  const email = await consumeToken("verify", token);
  const user = await db.user.update({ where: { email }, data: { emailVerified: new Date() } });
  await provisionPersonalWorkspace(user);
}

export async function resendVerification(email: string) {
  assertEmailAvailable();
  const user = await db.user.findUnique({ where: { email } });
  if (user && !user.emailVerified && user.status === "ACTIVE") await sendVerification(email);
}

export async function requestPasswordReset(email: string) {
  assertEmailAvailable();
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.status !== "ACTIVE") return;
  const token = await issueToken("reset", email);
  await sendMail({ to: email, ...resetPasswordMail(appUrl(`/reset-password?token=${token}`)) });
}

/** Also confirms the address (the link proves it) and signs out every existing session. */
export async function resetPassword(token: string, password: string) {
  const passwordHash = await hashPassword(password);
  const email = await consumeToken("reset", token);
  const before = await db.user.findUniqueOrThrow({ where: { email } });
  const user = await db.user.update({
    where: { email },
    data: { passwordHash, sessionVersion: { increment: 1 }, emailVerified: before.emailVerified ?? new Date() },
  });
  await provisionPersonalWorkspace(user);
}

export async function changePassword(userId: string, current: string, next: string) {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (!user.passwordHash) {
    throw new AppError("BAD_REQUEST", "You sign in with Google. To add a password, use “Forgot password” on the sign-in page.");
  }
  if (!(await verifyPassword(current, user.passwordHash))) {
    throw new AppError("VALIDATION", "Check the highlighted field.", { currentPassword: "That is not your current password." });
  }
  await db.user.update({
    where: { id: userId },
    data: { passwordHash: await hashPassword(next), sessionVersion: { increment: 1 } },
  });
}

export const updateProfile = (userId: string, name: string) =>
  db.user.update({ where: { id: userId }, data: { name }, select: { name: true } });

export const signOutEverywhere = (userId: string) =>
  db.user.update({ where: { id: userId }, data: { sessionVersion: { increment: 1 } }, select: { id: true } });
