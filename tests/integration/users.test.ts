import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Mail } from "@/lib/email/mailer";

const outbox: Mail[] = [];
vi.mock("@/lib/email/mailer", () => ({ canSendEmail: () => true, sendMail: async (m: Mail) => { outbox.push(m); } }));

import { verifyPassword } from "@/lib/auth/password";
import { db } from "@/lib/db/client";
import { rateLimit } from "@/lib/security/rate-limit";
import { adjustUserCredits, listUsers, setUserStatus } from "@/services/admin/admin-users.service";
import { addMonths, provisionPersonalWorkspace } from "@/services/tenants/tenant.service";
import { registerUser, requestPasswordReset, resendVerification, resetPassword, verifyEmail } from "@/services/users/user.service";
import { createMember } from "../support/factories";

const input = { name: "Nila", email: "nila@example.test", password: "first-password" };
const lastToken = () => outbox.at(-1)!.text.match(/token=([\w-]+)/)![1];
beforeEach(() => { outbox.length = 0; });

describe("registration", () => {
  it("creates the workspace only after the email is confirmed", async () => {
    await registerUser(input);
    expect(await db.tenant.count()).toBe(0);
    await verifyEmail(lastToken());
    const tenant = await db.tenant.findFirstOrThrow({ include: { wallet: true, members: true, subscription: true } });
    expect(tenant.wallet?.balance).toBe(50);
    expect(tenant.members[0].role).toBe("OWNER");
    expect(tenant.subscription).toBeTruthy();
  });
  it("uses a link once", async () => {
    await registerUser(input);
    const token = lastToken();
    const results = await Promise.allSettled([verifyEmail(token), verifyEmail(token)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });
  it("stores only a hash of the token", async () => {
    await registerUser(input);
    expect((await db.verificationToken.findFirstOrThrow()).token).not.toBe(lastToken());
  });
  it("replaces the old link when a new one is sent", async () => {
    await registerUser(input);
    const old = lastToken();
    await resendVerification(input.email);
    await expect(verifyEmail(old)).rejects.toThrow(/expired/);
    await verifyEmail(lastToken());
  });
  it("refuses an expired link", async () => {
    await registerUser(input);
    await db.verificationToken.updateMany({ data: { expires: new Date(0) } });
    await expect(verifyEmail(lastToken())).rejects.toThrow(/expired/);
  });
  it("does not let a second registration change a confirmed account", async () => {
    await registerUser(input);
    await verifyEmail(lastToken());
    await registerUser({ ...input, password: "attacker-password" });
    expect(outbox.at(-1)!.subject).toMatch(/already have/);
    const user = await db.user.findUniqueOrThrow({ where: { email: input.email } });
    expect(await verifyPassword(input.password, user.passwordHash)).toBe(true);
  });
  it("creates one workspace when provisioning runs in parallel", async () => {
    const user = await db.user.create({ data: { name: "P", email: "p@example.test" } });
    await Promise.all(Array.from({ length: 5 }, () => provisionPersonalWorkspace(user)));
    expect(await db.tenant.count()).toBe(1);
    expect((await db.creditWallet.findFirstOrThrow()).balance).toBe(50);
  });
});

describe("password reset", () => {
  it("changes the password and ends existing sessions", async () => {
    const { user } = await createMember();
    await requestPasswordReset(user.email);
    await resetPassword(lastToken(), "a-brand-new-password");
    const after = await db.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(after.sessionVersion).toBe(user.sessionVersion + 1);
    expect(await verifyPassword("a-brand-new-password", after.passwordHash)).toBe(true);
  });
  it("sends nothing for an unknown address and does not say so", async () => {
    await expect(requestPasswordReset("nobody@example.test")).resolves.toBeUndefined();
    expect(outbox).toHaveLength(0);
  });
  it("does not accept a confirmation link as a reset link", async () => {
    await registerUser(input);
    await expect(resetPassword(lastToken(), "a-brand-new-password")).rejects.toThrow(/expired/);
  });
});

describe("administration", () => {
  it("adjusts credits once per request and records who and why", async () => {
    const admin = await createMember("ADMIN");
    const { user } = await createMember();
    const change = { actorId: admin.user.id, userId: user.id, amount: 25, reason: "Goodwill credit", requestId: randomUUID() };
    await Promise.all([adjustUserCredits(change), adjustUserCredits(change)]);
    expect((await listUsers({ q: user.email, status: "ALL", page: 1 })).items[0].balance).toBe(75);
    const audit = await db.adminAuditLog.findMany();
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({ reason: "Goodwill credit", before: { balance: 50 }, after: { balance: 75 } });
  });
  it("cannot take a balance below zero", async () => {
    const admin = await createMember("ADMIN");
    const { user } = await createMember();
    await expect(adjustUserCredits({ actorId: admin.user.id, userId: user.id, amount: -51, reason: "Too much", requestId: randomUUID() })).rejects.toMatchObject({ code: "CONFLICT" });
    expect(await db.adminAuditLog.count()).toBe(0);
  });
  it("lets only a super admin suspend an admin, and nobody suspend themselves", async () => {
    const [admin, other, root] = [await createMember("ADMIN"), await createMember("ADMIN"), await createMember("SUPER_ADMIN")];
    const suspend = (actor: typeof admin, target: typeof admin) => setUserStatus({ actor: actor.user, userId: target.user.id, status: "SUSPENDED", reason: "Testing" });
    await expect(suspend(admin, other)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(suspend(root, root)).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(suspend(root, other)).resolves.toEqual({ status: "SUSPENDED" });
  });
});

describe("rate limit", () => {
  it("counts parallel requests exactly", async () => {
    const results = await Promise.allSettled(Array.from({ length: 10 }, () => rateLimit("contact", "someone")));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(3);
    await db.rateLimitBucket.updateMany({ data: { expiresAt: new Date(0) } });
    await expect(rateLimit("contact", "someone")).resolves.toBeUndefined();
  });
});

describe("addMonths", () => {
  it("stays inside short months", () => {
    expect(addMonths(new Date("2027-01-31T10:00:00Z"), 1).toISOString()).toBe("2027-02-28T10:00:00.000Z");
    expect(addMonths(new Date("2026-12-22T10:00:00Z"), 1).toISOString()).toBe("2027-01-22T10:00:00.000Z");
  });
});
