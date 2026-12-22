import { route } from "@/lib/http/route";
import { signOut } from "@/lib/auth/auth";
import { changePasswordSchema } from "@/lib/validations/auth";
import { changePassword } from "@/services/users/user.service";

export const POST = route({ access: "user", schema: changePasswordSchema }, async ({ input, ctx }) => {
  await changePassword(ctx.user.id, input.currentPassword, input.newPassword);
  await signOut({ redirect: false });
});
