import { AuthError, CredentialsSignin } from "next-auth";
import { signIn } from "@/lib/auth/auth";
import { AppError } from "@/lib/http/errors";
import { route } from "@/lib/http/route";
import { loginSchema } from "@/lib/validations/auth";

const messages: Record<string, () => AppError> = {
  rate_limited: () => new AppError("RATE_LIMITED", "Too many attempts. Try again in 15 minutes, or reset your password."),
  suspended: () => new AppError("FORBIDDEN", "This account is suspended. Contact support."),
  unverified: () => new AppError("CONFLICT", "Confirm your email first. We can send the link again."),
};

export const POST = route({ access: "public", schema: loginSchema }, async ({ input }) => {
  try {
    await signIn("credentials", { ...input, redirect: false });
  } catch (e) {
    if (e instanceof CredentialsSignin) {
      throw messages[e.code]?.() ?? new AppError("UNAUTHENTICATED", "That email and password do not match.");
    }
    if (e instanceof AuthError) throw new AppError("UNAVAILABLE", "Sign-in failed. Try again in a moment.");
    throw e;
  }
});
