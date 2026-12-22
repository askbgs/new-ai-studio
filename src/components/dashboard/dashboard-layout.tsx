import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { type AuthContext, isAdmin } from "@/lib/auth/context";
import { getWallet } from "@/lib/credits/credit.service";
import { CreditBalance } from "./credit-balance";
import { MobileNav } from "./mobile-nav";
import { type Area, SidebarNav } from "./sidebar";
import { UserMenu } from "./user-menu";

function TopNavigation({ ctx, area, balance }: { ctx: AuthContext; area: Area; balance: number }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur sm:px-6">
      <MobileNav area={area} />
      <p className="min-w-0 truncate text-sm text-muted-foreground">{area === "admin" ? <Badge tone="violet">Admin</Badge> : ctx.tenant.name}</p>
      <div className="ml-auto flex items-center gap-3">
        {area === "dashboard" && <CreditBalance balance={balance} />}
        <UserMenu name={ctx.user.name} email={ctx.user.email} admin={isAdmin(ctx.user.role)} />
      </div>
    </header>
  );
}

export async function DashboardLayout({ ctx, area, children }: { ctx: AuthContext; area: Area; children: ReactNode }) {
  const { balance } = await getWallet(ctx.tenant.id);
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r bg-card px-3 py-5 lg:block">
        <div className="mb-6 px-2"><Logo href={`/${area}`} /></div>
        <SidebarNav area={area} />
      </aside>
      <div className="min-w-0">
        <TopNavigation ctx={ctx} area={area} balance={balance} />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
