"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { adminNav, dashboardNav } from "./nav";

export type Area = "dashboard" | "admin";

export function SidebarNav({ area, onNavigate }: { area: Area; onNavigate?: () => void }) {
  const pathname = usePathname();
  const groups = area === "admin" ? adminNav : dashboardNav;
  return (
    <nav aria-label={area === "admin" ? "Admin" : "Dashboard"} className="grid gap-5">
      {groups.map((g, i) => (
        <div key={g.title ?? i}>
          {g.title && <p className="mb-1 px-3 text-xs text-muted-foreground">{g.title}</p>}
          <ul className="grid gap-0.5">
            {g.items.map(({ label, href, icon: Icon, soon }) => {
              const active = href === `/${area}` ? pathname === href : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={cn("flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm", active ? "bg-secondary font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                    <Icon className={cn("size-4", active && "text-violet-text")} aria-hidden />
                    {label}
                    {soon && <Badge className="ml-auto">Soon</Badge>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
