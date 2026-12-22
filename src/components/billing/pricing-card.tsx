import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { billingEnabled } from "@/config/billing";
import { cn, formatMoney, formatNumber } from "@/lib/utils";
import type { PublicPlan } from "@/lib/billing/plans";

export type Interval = "MONTH" | "YEAR";
interface Props { plan: PublicPlan; currency: string; interval: Interval; current?: boolean; signedIn?: boolean }

export function PricingCard({ plan, currency, interval, current, signedIn }: Props) {
  const price = plan.prices.find((p) => p.currency === currency && p.interval === interval);
  const free = plan.prices.length === 0 && !plan.isContactSales;
  return (
    <div className={cn("flex flex-col gap-5 rounded-xl border bg-card p-5", current && "border-primary")}>
      <div>
        <h3 className="text-lg font-semibold">{plan.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground lg:min-h-10">{plan.description}</p>
      </div>
      <p className="font-display text-2xl font-semibold tabular-nums">
        {plan.isContactSales ? "By quote" : free ? "Free" : price ? formatMoney(price.amountMinor, price.currency) : "Not sold in this currency"}
        {price && <span className="text-sm font-normal text-muted-foreground"> / {interval === "MONTH" ? "month" : "year"}</span>}
      </p>
      <ul className="grid gap-2 text-sm">
        {plan.monthlyCredits > 0 && <li className="font-medium">{formatNumber(plan.monthlyCredits)} credits a month</li>}
        {plan.features.map((f) => (
          <li key={f} className="flex gap-2 text-muted-foreground"><Check className="mt-0.5 size-4 shrink-0 text-violet-text" aria-hidden />{f}</li>
        ))}
      </ul>
      <div className="mt-auto">
        {current ? <Button variant="outline" className="w-full" disabled>Your plan</Button>
          : plan.isContactSales ? <Button asChild variant="outline" className="w-full"><Link href="/contact">Contact us</Link></Button>
          : free ? (signedIn ? null : <Button asChild className="w-full"><Link href="/register">Start free</Link></Button>)
          : !billingEnabled ? <Button variant="secondary" className="w-full" disabled>Opens soon</Button>
          : <Button asChild className="w-full"><Link href={signedIn ? "/dashboard/billing" : "/register"}>Choose {plan.name}</Link></Button>}
      </div>
    </div>
  );
}
