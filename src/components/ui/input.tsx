import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const base =
  "w-full rounded-lg border border-input bg-muted px-3 text-base text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive disabled:opacity-60 md:text-sm";

export const Input = ({ className, ...props }: ComponentProps<"input">) => <input className={cn(base, "h-11", className)} {...props} />;
export const Textarea = ({ className, ...props }: ComponentProps<"textarea">) => <textarea className={cn(base, "min-h-32 py-2.5", className)} {...props} />;
export const NativeSelect = ({ className, ...props }: ComponentProps<"select">) => <select className={cn(base, "h-11", className)} {...props} />;
