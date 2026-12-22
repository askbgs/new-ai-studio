import type { Metadata } from "next";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { requireAdminPage } from "@/lib/auth/context";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout ctx={await requireAdminPage()} area="admin">{children}</DashboardLayout>;
}
