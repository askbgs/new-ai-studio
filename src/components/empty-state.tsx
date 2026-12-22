import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export const EmptyState = ({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children: ReactNode; action?: ReactNode }) => (
  <div className="grid justify-items-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center">
    <Icon className="size-6 text-muted-foreground" aria-hidden />
    <p className="font-medium">{title}</p>
    <p className="max-w-sm text-sm text-muted-foreground">{children}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
);
