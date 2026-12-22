"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useApiForm } from "@/hooks/use-api-form";
import { api } from "@/lib/api-client";
import { registerSchema } from "@/lib/validations/auth";

export function RegisterForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { register, submit, busy, errors } = useApiForm(registerSchema, { name: "", email: "", password: "" }, async (v) => {
    await api("/api/auth/register", "POST", v);
    setSentTo(v.email);
  });
  if (sentTo) {
    return <Alert>Check your inbox. We sent a link to <strong className="break-all">{sentTo}</strong>. Open it within 24 hours to finish creating your account.</Alert>;
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
      <Field label="Name" error={errors.name?.message}><Input autoComplete="name" {...register("name")} /></Field>
      <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
      <Field label="Password" error={errors.password?.message} hint="At least 10 characters."><Input type="password" autoComplete="new-password" {...register("password")} /></Field>
      <Button type="submit" busy={busy} className="h-11">Create account</Button>
      <p className="text-sm text-muted-foreground">
        By creating an account you accept the <Link href="/terms" className="text-violet-text hover:underline">terms</Link> and <Link href="/privacy" className="text-violet-text hover:underline">privacy policy</Link>.
      </p>
      <p className="text-sm">Already registered? <Link href="/login" className="text-violet-text hover:underline">Sign in</Link></p>
    </form>
  );
}
