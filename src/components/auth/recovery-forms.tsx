"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useApiForm } from "@/hooks/use-api-form";
import { api } from "@/lib/api-client";
import { emailSchema, resetPasswordSchema } from "@/lib/validations/auth";

const SignInLink = () => <Button asChild className="h-11 w-full"><Link href="/login">Sign in</Link></Button>;

export function ForgotPasswordForm() {
  const [done, setDone] = useState(false);
  const { register, submit, busy, errors } = useApiForm(emailSchema, { email: "" }, async (v) => {
    await api("/api/auth/forgot-password", "POST", v);
    setDone(true);
  });
  if (done) return <Alert>If that address has an account, a reset link is on its way. It works for one hour.</Alert>;
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
      <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
      <Button type="submit" busy={busy} className="h-11">Send reset link</Button>
      <Link href="/login" className="text-sm text-violet-text hover:underline">Back to sign in</Link>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const { register, submit, busy, errors } = useApiForm(resetPasswordSchema, { token, password: "" }, async (v) => {
    await api("/api/auth/reset-password", "POST", v);
    setDone(true);
  });
  if (done) return <div className="grid gap-5"><Alert>Password changed. Every device has been signed out.</Alert><SignInLink /></div>;
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      {errors.root && <Alert tone="error">{errors.root.message} <Link href="/forgot-password" className="underline">Get a new link</Link></Alert>}
      <Field label="New password" error={errors.password?.message} hint="At least 10 characters."><Input type="password" autoComplete="new-password" {...register("password")} /></Field>
      <Button type="submit" busy={busy} className="h-11">Change password</Button>
    </form>
  );
}

/** Asks for a click, because mail scanners open links and would otherwise use the token up. */
export function VerifyEmailForm({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  async function confirm() {
    setState("busy");
    setError(null);
    try {
      await api("/api/auth/verify-email", "POST", { token });
      setState("done");
    } catch (e) {
      setError((e as Error).message);
      setState("idle");
    }
  }
  if (state === "done") return <div className="grid gap-5"><Alert>Email confirmed. Your workspace is ready.</Alert><SignInLink /></div>;
  return (
    <div className="grid gap-5">
      {error && <Alert tone="error">{error} To get another, sign in with your email and password.</Alert>}
      <Button className="h-11" busy={state === "busy"} onClick={confirm}>Confirm email</Button>
    </div>
  );
}
