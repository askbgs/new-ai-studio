import type { Metadata } from "next";
import { LedgerTable } from "@/components/billing/ledger-table";
import { PlansSection } from "@/components/billing/plans-section";
import { PageHeading, Stat, StatGrid } from "@/components/dashboard/page-heading";
import { Pagination } from "@/components/pagination";
import { Alert } from "@/components/ui/alert";
import { Card, CardTitle } from "@/components/ui/card";
import { billingEnabled } from "@/config/billing";
import { requirePageContext } from "@/lib/auth/context";
import { getWallet, listTransactions } from "@/lib/credits/credit.service";
import { db } from "@/lib/db/client";
import { formatDate, formatNumber } from "@/lib/utils";
import { pageSchema } from "@/lib/validations/admin";

export const metadata: Metadata = { title: "Credits and billing" };

export default async function Page({ searchParams }: PageProps<"/dashboard/billing">) {
  const { tenant } = await requirePageContext();
  const { page } = pageSchema.parse(await searchParams);
  const [wallet, ledger, subscription] = await Promise.all([
    getWallet(tenant.id), listTransactions(tenant.id, page),
    db.subscription.findUnique({ where: { tenantId: tenant.id }, include: { plan: { select: { name: true, slug: true } } } }),
  ]);
  return (
    <>
      <PageHeading title="Credits and billing" />
      <StatGrid>
        <Stat label="Available credits" value={formatNumber(wallet.balance)} />
        <Stat label="Held by running jobs" value={formatNumber(wallet.reserved)} />
        <Stat label="Plan" value={subscription?.plan.name ?? "None"} />
        <Stat label="Current period ends" value={<span className="text-xl">{subscription ? formatDate(subscription.currentPeriodEnd) : "Not set"}</span>} />
      </StatGrid>
      <Card className="mt-8">
        <CardTitle>Credit history</CardTitle>
        {ledger.items.length > 0 ? <LedgerTable rows={ledger.items} /> : <p className="text-muted-foreground">No credit activity on this page.</p>}
        <Pagination page={page} pageCount={ledger.pageCount} href="/dashboard/billing" />
      </Card>
      <h2 className="mt-12 mb-4 text-xl font-semibold">Plans</h2>
      {!billingEnabled && <Alert className="mb-5">Paid plans are not open yet. Your account stays on its current plan.</Alert>}
      <PlansSection currentSlug={subscription?.plan.slug} signedIn />
    </>
  );
}
