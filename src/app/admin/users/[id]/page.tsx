import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AuditList } from "@/components/admin/audit-list";
import { UserActions } from "@/components/admin/user-actions";
import { LedgerTable } from "@/components/billing/ledger-table";
import { PageHeading, Stat, StatGrid } from "@/components/dashboard/page-heading";
import { Card, CardTitle } from "@/components/ui/card";
import { requireAdminPage } from "@/lib/auth/context";
import { formatDate, formatNumber } from "@/lib/utils";
import { getUserDetail } from "@/services/admin/admin-users.service";

export default async function Page({ params }: PageProps<"/admin/users/[id]">) {
  const { user: actor } = await requireAdminPage();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const detail = await getUserDetail(id);
  if (!detail) notFound();
  const { user, audit } = detail;
  const t = user.personalTenant;
  const canChangeStatus = user.id !== actor.id && (user.role === "USER" || actor.role === "SUPER_ADMIN");
  return (
    <>
      <Link href="/admin/users" className="text-sm text-violet-text hover:underline">All users</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <PageHeading title={user.name ?? user.email}>{user.email}</PageHeading>
        <UserActions userId={user.id} status={user.status} canChangeStatus={canChangeStatus} hasWallet={Boolean(t)} />
      </div>
      <StatGrid>
        <Stat label="Status" value={user.status === "SUSPENDED" ? "Suspended" : user.emailVerified ? "Active" : "Unconfirmed"} />
        <Stat label="Credits" value={formatNumber(t?.wallet?.balance ?? 0)} note={t?.wallet?.reserved ? `${t.wallet.reserved} held` : undefined} />
        <Stat label="Plan" value={t?.subscription?.plan.name ?? "None"} />
        <Stat label="Jobs" value={formatNumber(t?._count.jobs ?? 0)} note={`${t?._count.assets ?? 0} assets`} />
      </StatGrid>
      <p className="mt-4 text-sm text-muted-foreground">
        Joined {formatDate(user.createdAt)}. {user.lastLoginAt ? `Last signed in ${formatDate(user.lastLoginAt)}.` : "Never signed in."} Signs in with {user.accounts.length > 0 ? "Google" : "email and password"}.
      </p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Card><CardTitle>Latest credit activity</CardTitle>{t?.transactions.length ? <LedgerTable rows={t.transactions} /> : <p className="text-muted-foreground">No credit activity yet.</p>}</Card>
        <Card><CardTitle>Admin actions</CardTitle><AuditList rows={audit} /></Card>
      </div>
    </>
  );
}
