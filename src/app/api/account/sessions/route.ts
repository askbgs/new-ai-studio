import { signOut } from "@/lib/auth/auth";
import { route } from "@/lib/http/route";
import { signOutEverywhere } from "@/services/users/user.service";

export const DELETE = route({ access: "user" }, async ({ ctx }) => {
  await signOutEverywhere(ctx.user.id);
  await signOut({ redirect: false });
});
