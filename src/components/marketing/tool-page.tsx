import { Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getModule, type ModuleKey } from "@/config/modules";
import { PageIntro, Section } from "./section";

export function ToolPage({ module, title, intro, children }: { module: ModuleKey; title: string; intro: string; children?: ReactNode }) {
  const m = getModule(module);
  return (
    <>
      <PageIntro title={title}><p>{intro}</p></PageIntro>
      <div className="mx-auto mt-8 grid max-w-7xl gap-5 px-4 sm:px-6">
        {!m.enabled && <Alert className="max-w-2xl">The {m.name.toLowerCase()} is in development. Create an account now and it will appear in your workspace when it opens.</Alert>}
        <div><Button asChild size="lg"><Link href="/register">Start creating</Link></Button></div>
      </div>
      {children}
      <Section title="What it covers">
        <ul className="grid max-w-3xl gap-4 text-lg">
          {m.planned.map((p) => <li key={p} className="flex gap-3"><Check className="mt-1 size-5 shrink-0 text-violet-text" aria-hidden />{p}</li>)}
        </ul>
      </Section>
    </>
  );
}
