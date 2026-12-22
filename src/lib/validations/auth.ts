import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address."));
// bcrypt ignores everything after 72 bytes, so longer passwords are refused, not truncated.
const newPassword = z
  .string()
  .min(10, "Use at least 10 characters.")
  .refine((v) => new TextEncoder().encode(v).length <= 72, "Use at most 72 characters.");
const name = z.string().trim().min(2, "Enter your name.").max(80, "Use at most 80 characters.");
const token = z.string().min(20).max(200);

export const registerSchema = z.object({ name, email, password: newPassword });
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });
export const emailSchema = z.object({ email });
export const tokenSchema = z.object({ token });
export const resetPasswordSchema = z.object({ token, password: newPassword });
export const profileSchema = z.object({ name });
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password.").max(200),
  newPassword,
});
export const contactSchema = z.object({
  name, email,
  message: z.string().trim().min(10, "Tell us a little more.").max(4000, "Use at most 4,000 characters."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
