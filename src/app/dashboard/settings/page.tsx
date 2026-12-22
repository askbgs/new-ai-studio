import type { Metadata } from "next";
import { PageHeading } from "@/components/dashboard/page-heading";
import { PasswordForm, ProfileForm, SignOutEverywhere } from "@/components/dashboard/settings-forms";
import { Card, CardTitle } from "@/components/ui/card";
import { requirePageContext } from "@/lib/auth/context";

export const metadata: Metadata = { title: "Settings" };

export default async function Page() {
  const { user } = await requirePageContext();
  return (
    <>
      <PageHeading title="Settings" />
      <div className="grid max-w-xl gap-6">
        <Card><CardTitle>Profile</CardTitle><ProfileForm name={user.name ?? ""} email={user.email} /></Card>
        <Card>
          <CardTitle>Password</CardTitle>
          {user.hasPassword ? <PasswordForm /> : <p className="text-muted-foreground">You sign in with Google. To add a password, sign out and use “Forgot password”.</p>}
        </Card>
        <Card><CardTitle>Sessions</CardTitle><p className="mb-4 text-muted-foreground">Use this if you lost a device or signed in on a shared computer.</p><SignOutEverywhere /></Card>
      </div>
    </>
  );
}
