import { route } from "@/lib/http/route";
import { emailSchema } from "@/lib/validations/auth";
import { resendVerification } from "@/services/users/user.service";

export const POST = route({ access: "public", schema: emailSchema, limit: "emailLink" }, async ({ input }) => {
  await resendVerification(input.email);
});
