import type { Metadata } from "next";
import { PageIntro, Section } from "@/components/marketing/section";
import { Badge } from "@/components/ui/badge";
import { modules } from "@/config/modules";

export const metadata: Metadata = { title: "Features" };

export default function Page() {
  return (
    <>
      <PageIntro title="Everything in the studio"><p>Each tool shares one credit balance, one library and one brand kit.</p></PageIntro>
      <Section className="sm:pt-16">
        <div className="divide-y border-y">
          {modules.map(({ key, name, summary, planned, icon: Icon, enabled }) => (
            <section key={key} className="grid gap-4 py-8 md:grid-cols-[20rem_1fr]">
              <div>
                <h2 className="flex items-center gap-3 text-xl font-semibold"><Icon className="size-5 text-violet-text" aria-hidden />{name}</h2>
                <Badge tone={enabled ? "success" : "neutral"} className="mt-3">{enabled ? "Available" : "In development"}</Badge>
              </div>
              <div>
                <p className="text-lg">{summary}</p>
                <ul className="mt-3 grid list-disc gap-1.5 pl-5 text-muted-foreground sm:grid-cols-2 sm:gap-x-10">{planned.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
