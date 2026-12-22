import { signOut } from "@/lib/auth/auth";
import { route } from "@/lib/http/route";

export const POST = route({ access: "public" }, async () => {
  await signOut({ redirect: false });
});
