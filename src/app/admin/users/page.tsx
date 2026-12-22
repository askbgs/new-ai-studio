import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Pagination } from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, NativeSelect } from "@/components/ui/input";
import { requireAdminPage } from "@/lib/auth/context";
import { formatDate, formatNumber } from "@/lib/utils";
import { userListSchema } from "@/lib/validations/admin";
import { listUsers } from "@/services/admin/admin-users.service";

export const metadata: Metadata = { title: "Users" };

export default async function Page({ searchParams }: PageProps<"/admin/users">) {
  await requireAdminPage();
  const filters = userListSchema.parse(await searchParams);
  const { items, total, page, pageCount } = await listUsers(filters);
  return (
    <>
      <PageHeading title="Users" />
      <form className="mb-5 flex flex-wrap gap-3" action="/admin/users">
        <Input name="q" type="search" defaultValue={filters.q} placeholder="Search name or email" aria-label="Search name or email" className="max-w-xs" />
        <NativeSelect name="status" defaultValue={filters.status} aria-label="Status" className="w-auto"><option value="ALL">All users</option><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option></NativeSelect>
        <Button type="submit" variant="secondary" className="h-11">Search</Button>
      </form>
      <Card>
        <p className="mb-4 text-sm text-muted-foreground">{formatNumber(total)} {total === 1 ? "user" : "users"}</p>
        <div className="-mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-2xl text-left text-sm">
            <thead className="text-muted-foreground"><tr>{["User", "Status", "Plan", "Credits", "Joined"].map((h) => <th key={h} className="pr-4 pb-2 font-normal">{h}</th>)}</tr></thead>
            <tbody className="divide-y border-t">
              {items.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4"><Link href={`/admin/users/${u.id}`} className="font-medium hover:underline">{u.name ?? u.email}</Link>{u.role !== "USER" && <Badge tone="violet" className="ml-2">{u.role === "ADMIN" ? "Admin" : "Super admin"}</Badge>}<span className="block text-muted-foreground">{u.email}</span></td>
                  <td className="pr-4">{u.status === "SUSPENDED" ? <Badge tone="danger">Suspended</Badge> : u.verified ? <Badge tone="success">Active</Badge> : <Badge tone="warning">Unconfirmed</Badge>}</td>
                  <td className="pr-4">{u.plan ?? "None"}</td><td className="pr-4 tabular-nums">{u.balance === null ? "None" : formatNumber(u.balance)}</td><td className="whitespace-nowrap">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && <p className="py-8 text-center text-muted-foreground">No users match. Try a shorter search.</p>}
        </div>
        <Pagination page={page} pageCount={pageCount} href="/admin/users" params={{ q: filters.q, status: filters.status }} />
      </Card>
    </>
  );
}
