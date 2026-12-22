import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  error: "border-destructive/50 text-destructive",
  info: "border-border text-foreground",
  warning: "border-warning/50 text-warning",
};

export function Alert({ tone = "info", children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  return <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-lg border bg-muted px-4 py-3 text-sm", tones[tone], className)}>{children}</div>;
}
