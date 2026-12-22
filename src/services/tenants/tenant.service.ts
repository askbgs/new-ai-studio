import "server-only";
import { DEFAULT_PLAN_SLUG } from "@/config/credits";
import { grantInTx } from "@/lib/credits/credit.service";
import { db, isUniqueViolation } from "@/lib/db/client";
import { createToken } from "@/lib/security/tokens";

function slugify(name: string) {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32);
  const suffix = createToken().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  return `${base || "workspace"}-${suffix}`;
}

export function addMonths(from: Date, months: number) {
  const d = new Date(from);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d;
}

/**
 * Creates the person's own workspace with a wallet, the free plan and its first
 * allocation. `personalUserId` is unique, so running this twice creates one workspace.
 */
export async function provisionPersonalWorkspace(user: { id: string; name: string | null }) {
  const existing = await db.tenant.findUnique({ where: { personalUserId: user.id } });
  if (existing) return existing;

  const plan = await db.plan.findUnique({ where: { slug: DEFAULT_PLAN_SLUG } });
  if (!plan) throw new Error(`Plan "${DEFAULT_PLAN_SLUG}" is missing. Run: npm run db:seed`);

  const name = user.name ? `${user.name}'s workspace` : "My workspace";
  const now = new Date();
  try {
    return await db.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name, slug: slugify(user.name ?? ""), personalUserId: user.id,
          members: { create: { userId: user.id, role: "OWNER" } },
          wallet: { create: {} },
          subscription: { create: { planId: plan.id, currentPeriodStart: now, currentPeriodEnd: addMonths(now, 1) } },
        },
      });
      if (plan.monthlyCredits > 0) {
        await grantInTx(tx, {
          tenantId: tenant.id, userId: user.id, type: "SUBSCRIPTION_ALLOCATION", amount: plan.monthlyCredits,
          idempotencyKey: `allocation:${tenant.id}:${now.toISOString().slice(0, 10)}`,
          description: `${plan.name} plan credits`,
        });
      }
      return tenant;
    });
  } catch (e) {
    if (!isUniqueViolation(e)) throw e;
    return db.tenant.findUniqueOrThrow({ where: { personalUserId: user.id } });
  }
}
