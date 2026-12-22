import { randomUUID } from "node:crypto";
import type { UserRole } from "@/generated/prisma/enums";
import { db } from "@/lib/db/client";
import { provisionPersonalWorkspace } from "@/services/tenants/tenant.service";

export async function createMember(role: UserRole = "USER") {
  const user = await db.user.create({ data: { name: "Test Person", email: `${randomUUID()}@example.test`, emailVerified: new Date(), role } });
  const tenant = await provisionPersonalWorkspace(user);
  return { user, tenant };
}

/** The rule everything else rests on: the ledger explains the balance exactly. */
export async function ledgerMatchesWallet(tenantId: string) {
  const wallet = await db.creditWallet.findUniqueOrThrow({ where: { tenantId } });
  const sum = await db.creditTransaction.aggregate({ where: { tenantId }, _sum: { amount: true } });
  const held = await db.creditReservation.aggregate({ where: { tenantId, status: "HELD" }, _sum: { amount: true } });
  return wallet.balance === sum._sum.amount && wallet.reserved === (held._sum.amount ?? 0);
}
