import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-heading";
import { VerifyEmailForm } from "@/components/auth/recovery-forms";
import { Alert } from "@/components/ui/alert";

export const metadata: Metadata = { title: "Confirm email", referrer: "no-referrer" };

export default async function Page({ searchParams }: PageProps<"/verify-email">) {
  const { token } = await searchParams;
  return (
    <>
      <AuthHeading title="Confirm your email" />
      {typeof token === "string" ? <VerifyEmailForm token={token} /> : <Alert tone="error">This link is incomplete. Open it again from the email.</Alert>}
    </>
  );
}
