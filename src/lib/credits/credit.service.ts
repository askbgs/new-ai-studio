import "server-only";
import type { CreditTransactionType } from "@/generated/prisma/enums";
import { db, isUniqueViolation, type Tx } from "@/lib/db/client";
import { AppError } from "@/lib/http/errors";

/**
 * Every balance change goes through this file. Rules it keeps:
 *  1. The wallet update and its ledger row commit in one transaction.
 *  2. Spending uses a conditional UPDATE, so parallel requests cannot overspend.
 *  3. Each ledger row has a unique idempotency key, so a retry changes nothing.
 *  4. A reservation leaves HELD exactly once, by settle or by release, never both.
 */

function assertPositiveInt(n: number, label: string) {
  if (!Number.isSafeInteger(n) || n <= 0) throw new Error(`${label} must be a positive integer, got ${n}`);
}

export interface GrantInput {
  tenantId: string;
  userId?: string | null;
  type: Extract<CreditTransactionType, "PURCHASE" | "SUBSCRIPTION_ALLOCATION">;
  amount: number;
  idempotencyKey: string;
  description: string;
  referenceId?: string;
}

/** Adds credits inside the caller's transaction. Throws a unique violation if already applied. */
export async function grantInTx(tx: Tx, input: GrantInput) {
  assertPositiveInt(input.amount, "Grant");
  const wallet = await tx.creditWallet.update({
    where: { tenantId: input.tenantId },
    data: { balance: { increment: input.amount } },
  });
  return tx.creditTransaction.create({ data: { ...input, balanceAfter: wallet.balance } });
}

export async function grantCredits(input: GrantInput) {
  try {
    return await db.$transaction((tx) => grantInTx(tx, input));
  } catch (e) {
    if (!isUniqueViolation(e)) throw e;
    return db.creditTransaction.findUniqueOrThrow({ where: { idempotencyKey: input.idempotencyKey } });
  }
}

export interface ReserveInput {
  tenantId: string;
  userId: string;
  amount: number;
  /** Usually the generation job ID. One reservation can exist per reference. */
  referenceId: string;
  description: string;
}

export async function reserveInTx(tx: Tx, input: ReserveInput) {
  assertPositiveInt(input.amount, "Reservation");
  const { count } = await tx.creditWallet.updateMany({
    where: { tenantId: input.tenantId, balance: { gte: input.amount } },
    data: { balance: { decrement: input.amount }, reserved: { increment: input.amount } },
  });
  const wallet = await tx.creditWallet.findUniqueOrThrow({ where: { tenantId: input.tenantId } });
  if (count === 0) {
    throw new AppError("INSUFFICIENT_CREDITS", `This needs ${input.amount} credits and you have ${wallet.balance}.`);
  }
  const { description, ...reservation } = input;
  const row = await tx.creditReservation.create({ data: reservation });
  await tx.creditTransaction.create({
    data: {
      tenantId: input.tenantId, userId: input.userId, type: "RESERVATION", amount: -input.amount,
      balanceAfter: wallet.balance, referenceId: input.referenceId,
      idempotencyKey: `reserve:${input.referenceId}`, description,
    },
  });
  return row;
}

export async function reserveCredits(input: ReserveInput) {
  try {
    return await db.$transaction((tx) => reserveInTx(tx, input));
  } catch (e) {
    if (!isUniqueViolation(e)) throw e;
    const existing = await db.creditReservation.findUniqueOrThrow({ where: { referenceId: input.referenceId } });
    if (existing.tenantId !== input.tenantId) throw new AppError("CONFLICT", "That reference is already in use.");
    return existing;
  }
}

async function close(referenceId: string, outcome: "SETTLED" | "RELEASED", actual: number, description: string) {
  return db.$transaction(async (tx) => {
    const reservation = await tx.creditReservation.findUnique({ where: { referenceId } });
    if (!reservation) throw new AppError("NOT_FOUND", "No credits are reserved for this job.");
    // The amount reserved is the amount the person agreed to, so it is also the ceiling.
    const charged = Math.min(actual, reservation.amount);
    const { count } = await tx.creditReservation.updateMany({
      where: { id: reservation.id, status: "HELD" },
      data: { status: outcome, settled: charged },
    });
    if (count === 0) return tx.creditReservation.findUniqueOrThrow({ where: { referenceId } });

    const returned = reservation.amount - charged;
    const wallet = await tx.creditWallet.update({
      where: { tenantId: reservation.tenantId },
      data: { reserved: { decrement: reservation.amount }, balance: { increment: returned } },
    });
    await tx.creditTransaction.create({
      data: {
        tenantId: reservation.tenantId, userId: reservation.userId,
        type: outcome === "SETTLED" ? "SETTLEMENT" : "REFUND",
        amount: returned, balanceAfter: wallet.balance, referenceId,
        idempotencyKey: `close:${referenceId}`, description,
      },
    });
    return tx.creditReservation.findUniqueOrThrow({ where: { referenceId } });
  });
}

/** Charges the real cost and returns the difference. Safe to call twice. */
export async function settleReservation(referenceId: string, actualCost: number) {
  if (!Number.isSafeInteger(actualCost) || actualCost < 0) throw new Error(`Invalid cost ${actualCost}`);
  return close(referenceId, "SETTLED", actualCost, `Charged ${actualCost} credits`);
}

/** Returns the whole reservation after a failure or cancellation. Safe to call twice. */
export async function releaseReservation(referenceId: string, reason: string) {
  return close(referenceId, "RELEASED", 0, reason);
}

export interface AdjustInput {
  tenantId: string;
  actorId: string;
  amount: number;
  reason: string;
  requestId: string;
}

/** Manual change by an administrator. The audit row commits with it. */
export async function adjustCredits(input: AdjustInput) {
  if (!Number.isSafeInteger(input.amount) || input.amount === 0) throw new Error("Invalid adjustment");
  const idempotencyKey = `admin:${input.requestId}`;
  try {
    return await db.$transaction(async (tx) => {
      const { count } = await tx.creditWallet.updateMany({
        where: { tenantId: input.tenantId, balance: { gte: Math.max(0, -input.amount) } },
        data: { balance: { increment: input.amount } },
      });
      const wallet = await tx.creditWallet.findUnique({ where: { tenantId: input.tenantId } });
      if (!wallet) throw new AppError("NOT_FOUND", "This workspace has no credit wallet.");
      if (count === 0) throw new AppError("CONFLICT", `The balance is ${wallet.balance}, so you can remove at most that.`);
      const row = await tx.creditTransaction.create({
        data: {
          tenantId: input.tenantId, userId: input.actorId, type: "ADMIN_ADJUSTMENT", amount: input.amount,
          balanceAfter: wallet.balance, idempotencyKey, description: "Adjusted by support",
        },
      });
      await tx.adminAuditLog.create({
        data: {
          actorId: input.actorId, action: "credits.adjust", targetType: "Tenant", targetId: input.tenantId,
          reason: input.reason, before: { balance: wallet.balance - input.amount }, after: { balance: wallet.balance },
        },
      });
      return row;
    });
  } catch (e) {
    if (!isUniqueViolation(e)) throw e;
    return db.creditTransaction.findUniqueOrThrow({ where: { idempotencyKey } });
  }
}

export async function getWallet(tenantId: string) {
  const wallet = await db.creditWallet.findUnique({ where: { tenantId }, select: { balance: true, reserved: true } });
  return wallet ?? { balance: 0, reserved: 0 };
}

export async function listTransactions(tenantId: string, page: number, pageSize = 20) {
  const where = { tenantId };
  const [items, total] = await Promise.all([
    db.creditTransaction.findMany({
      where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * pageSize, take: pageSize,
      select: { id: true, type: true, amount: true, balanceAfter: true, description: true, createdAt: true },
    }),
    db.creditTransaction.count({ where }),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}
