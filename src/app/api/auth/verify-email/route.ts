import { route } from "@/lib/http/route";
import { tokenSchema } from "@/lib/validations/auth";
import { verifyEmail } from "@/services/users/user.service";

export const POST = route({ access: "public", schema: tokenSchema, limit: "tokenUse" }, async ({ input }) => {
  await verifyEmail(input.token);
});
