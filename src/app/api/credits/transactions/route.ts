import { listTransactions } from "@/lib/credits/credit.service";
import { route } from "@/lib/http/route";
import { pageSchema } from "@/lib/validations/admin";

export const GET = route({ access: "user", schema: pageSchema }, ({ ctx, input }) => listTransactions(ctx.tenant.id, input.page));
