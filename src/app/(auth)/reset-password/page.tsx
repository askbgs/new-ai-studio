import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ResetPasswordForm } from "@/components/auth/recovery-forms";
import { Alert } from "@/components/ui/alert";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

export default async function Page({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  return (
    <>
      <AuthHeading title="Choose a new password" />
      {typeof token === "string" ? <ResetPasswordForm token={token} /> : <Alert tone="error">This link is incomplete. <Link href="/forgot-password" className="underline">Get a new link</Link></Alert>}
    </>
  );
}
