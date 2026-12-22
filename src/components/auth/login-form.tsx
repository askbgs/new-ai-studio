"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useApiForm } from "@/hooks/use-api-form";
import { api } from "@/lib/api-client";
import { hardNavigate } from "@/lib/hard-navigate";
import { loginSchema } from "@/lib/validations/auth";

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const [resending, setResending] = useState(false);
  const { register, submit, busy, errors, getValues } = useApiForm(loginSchema, { email: "", password: "" }, async (v) => {
    await api("/api/auth/login", "POST", v);
    // A full load, so that nothing rendered for a previous visitor is reused.
    hardNavigate(next);
    await new Promise(() => {});
  });
  async function resend() {
    setResending(true);
    try {
      await api("/api/auth/resend-verification", "POST", { email: getValues("email") });
      toast.success("Confirmation link sent.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setResending(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      {notice && !errors.root && <Alert>{notice}</Alert>}
      {errors.root && (
        <Alert tone="error">
          {errors.root.message}
          {errors.root.type === "CONFLICT" && <Button variant="outline" size="sm" className="mt-3 flex text-foreground" busy={resending} onClick={resend}>Send the link again</Button>}
        </Alert>
      )}
      <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
      <Field label="Password" error={errors.password?.message}><Input type="password" autoComplete="current-password" {...register("password")} /></Field>
      <Button type="submit" busy={busy} className="h-11">Sign in</Button>
      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className="py-1 text-violet-text hover:underline">Forgot password</Link>
        <Link href="/register" className="py-1 text-violet-text hover:underline">Create account</Link>
      </div>
    </form>
  );
}
