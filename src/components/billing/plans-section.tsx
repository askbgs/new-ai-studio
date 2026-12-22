import { Alert } from "@/components/ui/alert";
import { getPlans } from "@/lib/billing/plans";
import { logger } from "@/lib/http/logger";
import { PricingTable } from "./pricing-table";

/** Pricing failing to load must not take the whole page down with it. */
export async function PlansSection(props: { currentSlug?: string; signedIn?: boolean }) {
  const plans = await getPlans().catch((e) => { logger.error("plans.load", e); return null; });
  if (!plans?.length) return <Alert tone="warning">Pricing could not be loaded. Refresh the page to try again.</Alert>;
  return <PricingTable plans={plans} {...props} />;
}
