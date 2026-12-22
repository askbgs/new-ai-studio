import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ForgotPasswordForm } from "@/components/auth/recovery-forms";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return <><AuthHeading title="Reset your password">Enter your email and we will send a link.</AuthHeading><ForgotPasswordForm /></>;
}
