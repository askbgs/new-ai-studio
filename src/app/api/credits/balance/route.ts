import { getWallet } from "@/lib/credits/credit.service";
import { route } from "@/lib/http/route";

export const GET = route({ access: "user" }, ({ ctx }) => getWallet(ctx.tenant.id));
