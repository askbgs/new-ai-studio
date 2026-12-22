import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { adjustCredits, getWallet, grantCredits, listTransactions, releaseReservation, reserveCredits, settleReservation } from "@/lib/credits/credit.service";
import { db } from "@/lib/db/client";
import { createMember, ledgerMatchesWallet } from "../support/factories";

const reserve = (tenantId: string, userId: string, amount: number, referenceId: string = randomUUID()) =>
  reserveCredits({ tenantId, userId, amount, referenceId, description: "Test job" });

describe("credit wallet", () => {
  it("starts with the free allocation, on the ledger", async () => {
    const { tenant } = await createMember();
    expect(await getWallet(tenant.id)).toEqual({ balance: 50, reserved: 0 });
    expect(await ledgerMatchesWallet(tenant.id)).toBe(true);
  });

  it("never overspends when 20 requests arrive at once", async () => {
    const { user, tenant } = await createMember();
    const results = await Promise.allSettled(Array.from({ length: 20 }, () => reserve(tenant.id, user.id, 10)));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(5);
    for (const r of results) if (r.status === "rejected") expect(r.reason.code).toBe("INSUFFICIENT_CREDITS");
    expect(await getWallet(tenant.id)).toEqual({ balance: 0, reserved: 50 });
    expect(await ledgerMatchesWallet(tenant.id)).toBe(true);
  });

  it("holds once when the same job is submitted many times", async () => {
    const { user, tenant } = await createMember();
    const ref: string = randomUUID();
    const rows = await Promise.all(Array.from({ length: 8 }, () => reserve(tenant.id, user.id, 10, ref)));
    expect(new Set(rows.map((r) => r.id)).size).toBe(1);
    expect(await getWallet(tenant.id)).toEqual({ balance: 40, reserved: 10 });
  });

  it("charges the actual cost and returns the rest", async () => {
    const { user, tenant } = await createMember();
    const { referenceId } = await reserve(tenant.id, user.id, 30);
    await settleReservation(referenceId, 12);
    expect(await getWallet(tenant.id)).toEqual({ balance: 38, reserved: 0 });
    expect(await ledgerMatchesWallet(tenant.id)).toBe(true);
  });

  it("never charges more than was reserved", async () => {
    const { user, tenant } = await createMember();
    const { referenceId } = await reserve(tenant.id, user.id, 10);
    expect((await settleReservation(referenceId, 500)).settled).toBe(10);
    expect((await getWallet(tenant.id)).balance).toBe(40);
  });

  it("returns everything on failure", async () => {
    const { user, tenant } = await createMember();
    const { referenceId } = await reserve(tenant.id, user.id, 30);
    await releaseReservation(referenceId, "Provider failed");
    expect(await getWallet(tenant.id)).toEqual({ balance: 50, reserved: 0 });
    expect(await ledgerMatchesWallet(tenant.id)).toBe(true);
  });

  it("closes a job once when settle and release race", async () => {
    const { user, tenant } = await createMember();
    const { referenceId } = await reserve(tenant.id, user.id, 20);
    await Promise.all([settleReservation(referenceId, 20), releaseReservation(referenceId, "Late"), settleReservation(referenceId, 20), releaseReservation(referenceId, "Later")]);
    expect((await getWallet(tenant.id)).reserved).toBe(0);
    expect([30, 50]).toContain((await getWallet(tenant.id)).balance);
    expect(await db.creditTransaction.count({ where: { referenceId } })).toBe(2);
    expect(await ledgerMatchesWallet(tenant.id)).toBe(true);
  });

  it("applies a replayed purchase once", async () => {
    const { tenant } = await createMember();
    const buy = () => grantCredits({ tenantId: tenant.id, type: "PURCHASE", amount: 100, idempotencyKey: "stripe:evt_1", description: "100 credits" });
    await Promise.all([buy(), buy(), buy()]);
    expect((await getWallet(tenant.id)).balance).toBe(150);
  });

  it("refuses zero, negative and fractional amounts", async () => {
    const { user, tenant } = await createMember();
    for (const amount of [0, -5, 1.5]) await expect(reserve(tenant.id, user.id, amount)).rejects.toThrow();
    expect((await getWallet(tenant.id)).balance).toBe(50);
  });

  it("rejects edits and deletes on the ledger and audit log", async () => {
    const { user, tenant } = await createMember("ADMIN");
    await adjustCredits({ tenantId: tenant.id, actorId: user.id, amount: 5, reason: "Goodwill", requestId: randomUUID() });
    await expect(db.creditTransaction.updateMany({ data: { amount: 1 } })).rejects.toThrow(/append-only/);
    await expect(db.creditTransaction.deleteMany()).rejects.toThrow(/append-only/);
    await expect(db.adminAuditLog.deleteMany()).rejects.toThrow(/append-only/);
  });

  it("refuses a negative balance even from raw SQL", async () => {
    const { tenant } = await createMember();
    await expect(db.$executeRaw`UPDATE "CreditWallet" SET "balance" = -1 WHERE "tenantId" = ${tenant.id}::uuid`).rejects.toThrow();
  });

  it("shows a tenant only its own transactions", async () => {
    const [a, b] = [await createMember(), await createMember()];
    await reserve(b.tenant.id, b.user.id, 5);
    expect((await listTransactions(a.tenant.id, 1)).total).toBe(1);
  });

  it("does not hand one tenant another tenant's reservation", async () => {
    const [a, b] = [await createMember(), await createMember()];
    const { referenceId } = await reserve(a.tenant.id, a.user.id, 5);
    await expect(reserve(b.tenant.id, b.user.id, 5, referenceId)).rejects.toMatchObject({ code: "CONFLICT" });
    expect((await getWallet(b.tenant.id)).balance).toBe(50);
  });
});
