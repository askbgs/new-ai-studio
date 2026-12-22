import type { Metadata } from "next";
import { PosterComposer } from "@/components/marketing/poster-composer";
import { Section } from "@/components/marketing/section";
import { ToolPage } from "@/components/marketing/tool-page";

export const metadata: Metadata = { title: "AI poster generator" };

export default function Page() {
  return (
    <ToolPage module="poster" title="Posters that spell everything right" intro="AI makes the artwork. Your words, prices and logo are set on top as real type, in English, Tamil or Sinhala.">
      <Section title="Try the layout"><div className="max-w-2xl"><PosterComposer note="Sample artwork drawn in code. The layout and text are live." /></div></Section>
    </ToolPage>
  );
}
