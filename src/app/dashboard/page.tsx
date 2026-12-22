import { Images, ListChecks } from "lucide-react";
import Link from "next/link";
import { PageHeading, Stat, StatGrid } from "@/components/dashboard/page-heading";
import { EmptyState } from "@/components/empty-state";
import { AssetGallery } from "@/components/gallery/asset-gallery";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { modules } from "@/config/modules";
import { requirePageContext } from "@/lib/auth/context";
import { cn, formatDate, formatNumber, formatSigned } from "@/lib/utils";
import { getDashboard } from "@/services/dashboard/dashboard.service";

const statusLabel = { QUEUED: "Queued", SUBMITTED: "Queued", PROCESSING: "Processing" } as Record<string, string>;

export default async function DashboardPage() {
  const { user, tenant } = await requirePageContext();
  const d = await getDashboard(tenant.id, user.id);
  const quick = modules.filter((m) => m.key !== "prompts" && m.key !== "brand");
  return (
    <>
      <PageHeading title={`Hello, ${user.name?.split(" ")[0] ?? "there"}`} />
      <StatGrid>
        <Stat label="Credits remaining" value={formatNumber(d.balance)} note={d.reserved > 0 ? `${formatNumber(d.reserved)} held by running jobs` : `${formatNumber(d.usedThisMonth)} used this month`} />
        <Stat label="Images" value={formatNumber(d.images)} />
        <Stat label="Videos" value={formatNumber(d.videos)} />
        <Stat label="Favourites" value={formatNumber(d.favorites)} />
      </StatGrid>

      <h2 className="mt-10 mb-4 text-lg font-semibold">Create</h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {quick.map(({ key, action, href, icon: Icon, enabled }) => (
          <li key={key}>
            <Link href={href} className="flex h-full min-h-28 flex-col justify-between rounded-xl border bg-card p-4 hover:border-ring">
              <span className="flex items-start justify-between"><Icon className="size-5 text-violet-text" aria-hidden />{!enabled && <Badge>Soon</Badge>}</span>
              <span className="font-medium">{action}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid content-start gap-6">
          <Card>
            <CardTitle action={d.recent.length > 0 && <Link href="/dashboard/creations" className="text-sm text-violet-text hover:underline">See all</Link>}>Recent creations</CardTitle>
            {d.recent.length > 0 ? <AssetGallery assets={d.recent} /> : <EmptyState icon={Images} title="Nothing here yet">Images, videos and posters you make will appear here.</EmptyState>}
          </Card>
          <Card>
            <CardTitle>Running now</CardTitle>
            {d.active.length > 0 ? (
              <ul className="divide-y">{d.active.map((j) => <li key={j.id} className="flex items-center justify-between gap-4 py-3"><span className="truncate">{j.prompt}</span><Badge tone="violet">{statusLabel[j.status]}</Badge></li>)}</ul>
            ) : <EmptyState icon={ListChecks} title="No jobs running">Generation jobs show their progress here.</EmptyState>}
          </Card>
        </div>
        <div className="grid content-start gap-6">
          <Card>
            <CardTitle action={<Link href="/dashboard/billing" className="text-sm text-violet-text hover:underline">Manage</Link>}>Plan</CardTitle>
            {d.subscription ? (
              <><p className="text-2xl font-semibold">{d.subscription.plan.name}</p><p className="mt-1 text-sm text-muted-foreground">{formatNumber(d.subscription.plan.monthlyCredits)} credits a month. Current period ends {formatDate(d.subscription.currentPeriodEnd)}.</p></>
            ) : <p className="text-muted-foreground">No plan is active.</p>}
          </Card>
          <Card>
            <CardTitle>Activity</CardTitle>
            <ul className="grid gap-4 text-sm">
              {d.activity.map((a) => (
                <li key={a.id} className="flex justify-between gap-4">
                  <span>{a.description}<span className="block text-muted-foreground">{formatDate(a.createdAt)}</span></span>
                  <span className={cn("tabular-nums", a.amount > 0 && "text-success")}>{formatSigned(a.amount)}</span>
                </li>
              ))}
              {d.activity.length === 0 && <li className="text-muted-foreground">No activity yet.</li>}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
