import type { ReactNode } from "react";

export const PageHeading = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="mb-8"><h1 className="text-3xl font-semibold wrap-break-word">{title}</h1>{children && <p className="mt-2 max-w-2xl text-muted-foreground">{children}</p>}</div>
);

export const Stat = ({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) => (
  <div className="bg-card p-5">
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="mt-1 font-display text-3xl font-semibold tabular-nums">{value}</dd>
    {note && <dd className="mt-1 text-sm text-muted-foreground">{note}</dd>}
  </div>
);
export const StatGrid = ({ children }: { children: ReactNode }) => (
  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">{children}</dl>
);
