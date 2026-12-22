"use client";

import { LayoutDashboard, LogOut, Settings, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api-client";
import { hardNavigate } from "@/lib/hard-navigate";
import { initials } from "@/lib/utils";

interface Props { name: string | null; email: string; admin: boolean }

export function UserMenu({ name, email, admin }: Props) {
  async function signOut() {
    try {
      await api("/api/auth/logout", "POST", {});
      hardNavigate("/login");
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Account menu" className="grid size-10 place-items-center rounded-full bg-primary/30 text-sm font-semibold text-violet-text hover:bg-primary/40">{initials(name, email)}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel><span className="block font-medium">{name}</span><span className="block max-w-60 truncate text-muted-foreground">{email}</span></DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/dashboard"><LayoutDashboard />Dashboard</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/dashboard/settings"><Settings />Settings</Link></DropdownMenuItem>
        {admin && <DropdownMenuItem asChild><Link href="/admin"><ShieldCheck />Admin</Link></DropdownMenuItem>}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}><LogOut />Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
