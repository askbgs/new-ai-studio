import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Card = ({ className, ...props }: ComponentProps<"section">) => (
  <section className={cn("rounded-xl border bg-card p-5 sm:p-6", className)} {...props} />
);

export const CardTitle = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="mb-4 flex items-center justify-between gap-4">
    <h2 className="text-lg font-semibold">{children}</h2>
    {action}
  </div>
);
