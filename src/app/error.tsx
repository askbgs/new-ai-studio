"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto grid min-h-[60dvh] max-w-md content-center justify-items-start gap-4 px-6">
      <h1 className="text-2xl font-semibold">This page could not load</h1>
      <p className="text-muted-foreground">Try again. If it keeps failing, contact support{error.digest ? ` and quote ${error.digest}` : ""}.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
