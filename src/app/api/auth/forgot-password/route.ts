import { route } from "@/lib/http/route";
import { emailSchema } from "@/lib/validations/auth";
import { requestPasswordReset } from "@/services/users/user.service";

export const POST = route({ access: "public", schema: emailSchema, limit: "emailLink" }, async ({ input }) => {
  await requestPasswordReset(input.email);
});
