"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { PublicPlan } from "@/lib/billing/plans";
import { type Interval, PricingCard } from "./pricing-card";

function Toggle<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-lg bg-muted p-1">
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className={cn("min-h-9 rounded-md px-3 text-sm", value === key ? "bg-secondary" : "text-muted-foreground hover:text-foreground")}>{text}</button>
      ))}
    </div>
  );
}

export function PricingTable({ plans, currentSlug, signedIn }: { plans: PublicPlan[]; currentSlug?: string; signedIn?: boolean }) {
  const [currency, setCurrency] = useState("LKR");
  const [interval, setInterval] = useState<Interval>("MONTH");
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-3">
        <Toggle label="Billing period" options={[["MONTH", "Monthly"], ["YEAR", "Yearly, 2 months free"]]} value={interval} onChange={setInterval} />
        <Toggle label="Currency" options={[["LKR", "LKR"], ["USD", "USD"]]} value={currency} onChange={setCurrency} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {plans.map((p) => <PricingCard key={p.slug} plan={p} currency={currency} interval={interval} current={p.slug === currentSlug} signedIn={signedIn} />)}
      </div>
    </div>
  );
}
