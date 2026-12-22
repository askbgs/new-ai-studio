import { route } from "@/lib/http/route";
import { registerSchema } from "@/lib/validations/auth";
import { registerUser } from "@/services/users/user.service";

export const POST = route({ access: "public", schema: registerSchema, limit: "register" }, async ({ input }) => {
  await registerUser(input);
});
