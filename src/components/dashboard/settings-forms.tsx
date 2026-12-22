"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/confirmation-dialog";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useApiForm } from "@/hooks/use-api-form";
import { api } from "@/lib/api-client";
import { hardNavigate } from "@/lib/hard-navigate";
import { changePasswordSchema, profileSchema } from "@/lib/validations/auth";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const { register, submit, busy, errors } = useApiForm(profileSchema, { name }, async (v) => {
    await api("/api/account/profile", "PATCH", v);
    toast.success("Name saved.");
    router.refresh();
  });
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
      <Field label="Name" error={errors.name?.message}><Input autoComplete="name" {...register("name")} /></Field>
      <Field label="Email" hint="Contact support to change it."><Input value={email} disabled readOnly /></Field>
      <Button type="submit" busy={busy} className="justify-self-start">Save name</Button>
    </form>
  );
}

export function PasswordForm() {
  const { register, submit, busy, errors } = useApiForm(changePasswordSchema, { currentPassword: "", newPassword: "" }, async (v) => {
    await api("/api/account/password", "POST", v);
    hardNavigate("/login?signedOut=1");
    await new Promise(() => {});
  });
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
      <Field label="Current password" error={errors.currentPassword?.message}><Input type="password" autoComplete="current-password" {...register("currentPassword")} /></Field>
      <Field label="New password" error={errors.newPassword?.message} hint="At least 10 characters. You will sign in again everywhere."><Input type="password" autoComplete="new-password" {...register("newPassword")} /></Field>
      <Button type="submit" busy={busy} className="justify-self-start">Change password</Button>
    </form>
  );
}

export function SignOutEverywhere() {
  return (
    <ConfirmationDialog
      trigger={<Button variant="outline">Sign out everywhere</Button>}
      title="Sign out everywhere?" description="Every browser and device, including this one, will need to sign in again." confirmLabel="Sign out everywhere"
      onConfirm={async () => { await api("/api/account/sessions", "DELETE"); hardNavigate("/login?signedOut=1"); }}
    />
  );
}
