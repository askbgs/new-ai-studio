import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env, isEmailConfigured } from "@/config/env";
import { logger } from "@/lib/http/logger";

export interface Mail { to: string; subject: string; text: string; html: string; replyTo?: string }

let transport: Transporter | undefined;

/** Email over HTTPS, for hosts that block SMTP, such as Railway below the Pro plan. */
async function sendWithResend(mail: Mail, apiKey: string, from: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html, reply_to: mail.replyTo }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
}

/** False only in production with no email provider. In development, mail is printed instead. */
export const canSendEmail = () => isEmailConfigured() || env().NODE_ENV !== "production";

export async function sendMail(mail: Mail): Promise<void> {
  const e = env();
  if (!isEmailConfigured()) {
    if (e.NODE_ENV === "production") throw new Error("Email is not configured");
    console.info(`\n── Email (not sent, no email provider is set) ──\nTo: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n`);
    return;
  }
  if (e.RESEND_API_KEY) {
    await sendWithResend(mail, e.RESEND_API_KEY, e.EMAIL_FROM!);
    logger.info("email.sent", { subject: mail.subject });
    return;
  }
  transport ??= nodemailer.createTransport({
    host: e.SMTP_HOST, port: e.SMTP_PORT, secure: e.SMTP_PORT === 465,
    auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASSWORD } : undefined,
    connectionTimeout: 10_000, socketTimeout: 15_000,
  });
  await transport.sendMail({
    ...mail,
    from: e.EMAIL_FROM,
    // Objects, not strings, so a crafted address is never parsed into extra recipients.
    to: { name: "", address: mail.to },
    replyTo: mail.replyTo ? { name: "", address: mail.replyTo } : undefined,
  });
  logger.info("email.sent", { subject: mail.subject });
}
