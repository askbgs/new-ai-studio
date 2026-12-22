import { route } from "@/lib/http/route";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { resetPassword } from "@/services/users/user.service";

export const POST = route({ access: "public", schema: resetPasswordSchema, limit: "tokenUse" }, async ({ input }) => {
  await resetPassword(input.token, input.password);
});
