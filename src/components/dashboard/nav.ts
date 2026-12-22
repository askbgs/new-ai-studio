import { CreditCard, FolderOpen, LayoutDashboard, type LucideIcon, Settings, Users } from "lucide-react";
import { modules } from "@/config/modules";

export interface NavItem { label: string; href: string; icon: LucideIcon; soon?: boolean }
export interface NavGroup { title?: string; items: NavItem[] }

const studio = modules.map((m) => ({ label: m.key === "product" ? "Product photos" : m.name, href: m.href, icon: m.icon, soon: !m.enabled }));

export const dashboardNav: NavGroup[] = [
  { items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }, { label: "My creations", href: "/dashboard/creations", icon: FolderOpen }] },
  { title: "Studio", items: studio },
  { title: "Account", items: [{ label: "Credits and billing", href: "/dashboard/billing", icon: CreditCard }, { label: "Settings", href: "/dashboard/settings", icon: Settings }] },
];

export const adminNav: NavGroup[] = [
  { items: [{ label: "Overview", href: "/admin", icon: LayoutDashboard }, { label: "Users", href: "/admin/users", icon: Users }] },
];
