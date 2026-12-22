import { route } from "@/lib/http/route";
import { parseId, setStatusSchema } from "@/lib/validations/admin";
import { setUserStatus } from "@/services/admin/admin-users.service";

export const PATCH = route({ access: "admin", schema: setStatusSchema }, ({ input, params, ctx }) =>
  setUserStatus({ actor: ctx.user, userId: parseId(params.id), ...input }));
