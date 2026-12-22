import type { Metadata } from "next";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { requirePageContext } from "@/lib/auth/context";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout ctx={await requirePageContext()} area="dashboard">{children}</DashboardLayout>;
}
