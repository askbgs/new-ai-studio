import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { plans } from "../src/config/plans";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL }),
});

/** Creates missing plans and prices. Existing rows are left alone, so admin edits survive a re-run. */
async function main() {
  for (const [sortOrder, { prices, ...plan }] of plans.entries()) {
    const row = await db.plan.upsert({ where: { slug: plan.slug }, update: {}, create: { ...plan, sortOrder } });
    for (const price of prices) {
      const { gateway, interval, currency } = price;
      await db.planPrice.upsert({
        where: { planId_gateway_interval_currency: { planId: row.id, gateway, interval, currency } },
        update: {}, create: { ...price, planId: row.id },
      });
    }
  }
  console.log(`Seeded ${plans.length} plans.`);
}

main().finally(() => db.$disconnect());
