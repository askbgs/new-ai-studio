import { Alert } from "@/components/ui/alert";
import { site } from "@/config/site";
import { PageIntro } from "./section";

export function LegalPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <>
      <PageIntro title={title}><p>Last updated {site.legalUpdated}</p></PageIntro>
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid max-w-2xl gap-8">
          {!site.legalReviewed && <Alert tone="warning">Draft. This text has not had a legal review and is not yet in force.</Alert>}
          {sections.map(([h, p]) => <section key={h}><h2 className="text-xl font-semibold">{h}</h2><p className="mt-2 text-muted-foreground">{p}</p></section>)}
        </div>
      </div>
    </>
  );
}
