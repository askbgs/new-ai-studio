import { AuditList } from "@/components/admin/audit-list";
import { PageHeading, Stat, StatGrid } from "@/components/dashboard/page-heading";
import { Card, CardTitle } from "@/components/ui/card";
import { requireAdminPage } from "@/lib/auth/context";
import { formatNumber } from "@/lib/utils";
import { getOverview } from "@/services/admin/admin-users.service";

export default async function Page() {
  await requireAdminPage();
  const o = await getOverview();
  return (
    <>
      <PageHeading title="Overview" />
      <StatGrid>
        <Stat label="Users" value={formatNumber(o.users)} note={`${o.newThisWeek} joined in the last 7 days`} />
        <Stat label="Paid subscriptions" value={formatNumber(o.subscriptions)} />
        <Stat label="Generation jobs" value={formatNumber(o.jobs)} note={`${o.failedJobs} failed`} />
        <Stat label="Unspent credits" value={formatNumber(o.outstandingCredits)} note={`${o.suspended} users suspended`} />
      </StatGrid>
      <Card className="mt-8 max-w-2xl"><CardTitle>Recent admin actions</CardTitle><AuditList rows={o.audit} /></Card>
    </>
  );
}
