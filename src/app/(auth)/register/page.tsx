import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthHeading } from "@/components/auth/auth-heading";
import { GoogleButton } from "@/components/auth/google-button";
import { RegisterForm } from "@/components/auth/register-form";
import { Alert } from "@/components/ui/alert";
import { isGoogleConfigured } from "@/config/env";
import { getContext } from "@/lib/auth/context";
import { canSendEmail } from "@/lib/email/mailer";

export const metadata: Metadata = { title: "Create account" };

export default async function Page() {
  if (await getContext()) redirect("/dashboard");
  return (
    <>
      <AuthHeading title="Create your account">Free to start. No card needed.</AuthHeading>
      {isGoogleConfigured() && <GoogleButton />}
      {canSendEmail() ? <RegisterForm /> : <Alert tone="warning">Email registration is closed until this server can send confirmation emails.</Alert>}
    </>
  );
}
