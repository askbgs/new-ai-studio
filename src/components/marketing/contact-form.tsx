"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { useApiForm } from "@/hooks/use-api-form";
import { api } from "@/lib/api-client";
import { contactSchema } from "@/lib/validations/auth";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const { register, submit, busy, errors } = useApiForm(contactSchema, { name: "", email: "", message: "" }, async (v) => {
    await api("/api/contact", "POST", v);
    setSent(true);
  });
  if (sent) return <Alert>Message sent. We will reply to the email address you gave.</Alert>;
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
      <Field label="Name" error={errors.name?.message}><Input autoComplete="name" {...register("name")} /></Field>
      <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
      <Field label="Message" error={errors.message?.message}><Textarea {...register("message")} /></Field>
      <Button type="submit" busy={busy} className="justify-self-start">Send message</Button>
    </form>
  );
}
