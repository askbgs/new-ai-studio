import type { Metadata } from "next";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Card, CardTitle } from "@/components/ui/card";
import { getModule, type ModuleKey } from "@/config/modules";

export const moduleMetadata = (key: ModuleKey): Metadata => ({ title: getModule(key).name });

/** Shown while a module's feature flag is off. It never pretends to generate anything. */
export function ModuleUnavailable({ module }: { module: ModuleKey }) {
  const m = getModule(module);
  return (
    <>
      <PageHeading title={m.name}>{m.summary}</PageHeading>
      <Card className="max-w-2xl">
        <CardTitle>Not open yet</CardTitle>
        <p className="text-muted-foreground">This studio is still being built. When it opens, you will find:</p>
        <ul className="mt-4 grid list-disc gap-2 pl-5">{m.planned.map((p) => <li key={p}>{p}</li>)}</ul>
        <p className="mt-5 text-sm text-muted-foreground">No credits can be spent here until then.</p>
      </Card>
    </>
  );
}
