import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db/client";

export const getPlans = unstable_cache(
  () =>
    db.plan.findMany({
      where: { isActive: true }, orderBy: { sortOrder: "asc" },
      select: {
        slug: true, name: true, description: true, monthlyCredits: true, features: true, isContactSales: true,
        prices: { where: { isActive: true }, select: { gateway: true, interval: true, currency: true, amountMinor: true } },
      },
    }),
  ["public-plans"],
  { tags: ["plans"], revalidate: 300 },
);
export type PublicPlan = Awaited<ReturnType<typeof getPlans>>[number];
