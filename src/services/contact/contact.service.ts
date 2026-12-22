import "server-only";
import { env, isEmailConfigured } from "@/config/env";
import { sendMail } from "@/lib/email/mailer";
import { contactMail } from "@/lib/email/templates";
import { AppError } from "@/lib/http/errors";

export const isContactAvailable = () =>
  Boolean(env().SUPPORT_EMAIL) && (isEmailConfigured() || env().NODE_ENV !== "production");

export async function sendContactMessage(input: { name: string; email: string; message: string }) {
  if (!isContactAvailable()) throw new AppError("UNAVAILABLE", "The contact form is not connected to an inbox yet.");
  await sendMail({ to: env().SUPPORT_EMAIL!, replyTo: input.email, ...contactMail(input) });
}
