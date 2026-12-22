import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth/auth";

export function GoogleButton() {
  return (
    <form className="mb-5" action={async () => { "use server"; await signIn("google", { redirectTo: "/dashboard" }); }}>
      <Button type="submit" variant="outline" className="h-11 w-full">Continue with Google</Button>
      <p className="mt-5 text-center text-sm text-muted-foreground">or use your email</p>
    </form>
  );
}
