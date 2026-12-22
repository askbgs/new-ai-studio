import { route } from "@/lib/http/route";
import { adjustCreditsSchema, parseId } from "@/lib/validations/admin";
import { adjustUserCredits } from "@/services/admin/admin-users.service";

export const POST = route({ access: "admin", schema: adjustCreditsSchema }, ({ input, params, ctx }) =>
  adjustUserCredits({ actorId: ctx.user.id, userId: parseId(params.id), ...input }));
