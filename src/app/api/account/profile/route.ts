import { route } from "@/lib/http/route";
import { profileSchema } from "@/lib/validations/auth";
import { updateProfile } from "@/services/users/user.service";

export const PATCH = route({ access: "user", schema: profileSchema }, ({ input, ctx }) => updateProfile(ctx.user.id, input.name));
