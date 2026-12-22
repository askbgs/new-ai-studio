import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center justify-items-start gap-4 px-6">
      <Logo />
      <h1 className="text-3xl font-semibold">This page does not exist</h1>
      <p className="text-muted-foreground">The link may be old, or the address may have a typo.</p>
      <Button asChild><Link href="/">Go to the home page</Link></Button>
    </main>
  );
}
