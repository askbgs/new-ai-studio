"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiError, api } from "@/lib/api-client";

interface DialogFormProps {
  trigger: ReactNode; title: string; description: string; submitLabel: string; destructive?: boolean;
  fields: (errors: Record<string, string>) => ReactNode;
  onSubmit: (data: FormData, requestId: string) => Promise<string>;
}

function DialogForm({ trigger, title, description, submitLabel, destructive, fields, onSubmit }: DialogFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [requestId, setRequestId] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      toast.success(await onSubmit(new FormData(e.currentTarget), requestId));
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError("Something failed. Try again.", "INTERNAL"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); setError(null); if (v) setRequestId(crypto.randomUUID()); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={title} description={description}>
        <form onSubmit={submit} noValidate className="grid gap-4">
          {error && Object.keys(error.fields).length === 0 && <Alert tone="error">{error.message}</Alert>}
          {fields(error?.fields ?? {})}
          <Field label="Reason" error={error?.fields.reason} hint="Saved in the audit log."><Input name="reason" maxLength={300} /></Field>
          <Button type="submit" busy={busy} variant={destructive ? "destructive" : "default"} className="justify-self-end">{submitLabel}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UserActions({ userId, status, canChangeStatus, hasWallet }: { userId: string; status: string; canChangeStatus: boolean; hasWallet: boolean }) {
  const suspended = status === "SUSPENDED";
  return (
    <div className="flex flex-wrap gap-3">
      {hasWallet && (
        <DialogForm
          trigger={<Button variant="secondary">Adjust credits</Button>}
          title="Adjust credits" description="Use a minus sign to remove credits." submitLabel="Adjust credits"
          fields={(errors) => <Field label="Amount" error={errors.amount}><Input name="amount" type="number" step={1} /></Field>}
          onSubmit={async (data, requestId) => {
            const raw = String(data.get("amount"));
            const { balance } = await api<{ balance: number }>(`/api/admin/users/${userId}/credits`, "POST", { amount: raw === "" ? 0 : Number(raw), reason: data.get("reason"), requestId });
            return `Credits adjusted. New balance: ${balance}.`;
          }}
        />
      )}
      {canChangeStatus && (
        <DialogForm
          trigger={<Button variant={suspended ? "secondary" : "destructive"}>{suspended ? "Reactivate user" : "Suspend user"}</Button>}
          title={suspended ? "Reactivate user" : "Suspend user"}
          description={suspended ? "They will be able to sign in again." : "They are signed out at once and cannot sign in. Their work is kept."}
          submitLabel={suspended ? "Reactivate user" : "Suspend user"} destructive={!suspended} fields={() => null}
          onSubmit={async (data) => {
            await api(`/api/admin/users/${userId}/status`, "PATCH", { status: suspended ? "ACTIVE" : "SUSPENDED", reason: data.get("reason") });
            return suspended ? "User reactivated." : "User suspended.";
          }}
        />
      )}
    </div>
  );
}
