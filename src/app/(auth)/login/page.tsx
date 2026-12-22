import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthHeading } from "@/components/auth/auth-heading";
import { GoogleButton } from "@/components/auth/google-button";
import { LoginForm } from "@/components/auth/login-form";
import { isGoogleConfigured } from "@/config/env";
import { getContext } from "@/lib/auth/context";
import { safeNext } from "@/lib/security/safe-next";

export const metadata: Metadata = { title: "Sign in" };

const notices: Record<string, string> = {
  OAuthAccountNotLinked: "That email already has a password. Sign in with it below.",
  GoogleUnverified: "Google has not verified that email address, so it cannot be used here.",
  Suspended: "This account is suspended. Contact support.",
};

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { next, error, signedOut } = await searchParams;
  const target = safeNext(next);
  if (await getContext()) redirect(target);
  const notice = typeof error === "string" ? (notices[error] ?? "Sign-in did not finish. Try again.") : signedOut ? "Signed out on every device. Sign in again to continue." : undefined;
  return (
    <>
      <AuthHeading title="Sign in" />
      {isGoogleConfigured() && <GoogleButton />}
      <LoginForm next={target} notice={notice} />
    </>
  );
}
