import { route } from "@/lib/http/route";
import { userListSchema } from "@/lib/validations/admin";
import { listUsers } from "@/services/admin/admin-users.service";

export const GET = route({ access: "admin", schema: userListSchema }, ({ input }) => listUsers(input));
