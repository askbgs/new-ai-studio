import Link from "next/link";
import { connection } from "next/server";
import { PlansSection } from "@/components/billing/plans-section";
import { Faq } from "@/components/marketing/faq";
import { Poster } from "@/components/marketing/poster";
import { PosterComposer } from "@/components/marketing/poster-composer";
import { sizes, templates } from "@/components/marketing/poster-data";
import { Section } from "@/components/marketing/section";
import { ToolList } from "@/components/marketing/tool-list";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { testimonials } from "@/config/testimonials";

const steps = [
  ["Say what you need", "Type a prompt, fill in a poster form, or upload a photo to start from."],
  ["Pick a model and size", "You see the credit cost before anything runs."],
  ["Let it work", "Jobs run in the background. Close the tab and come back later."],
  ["Edit and download", "Change the wording, make a variation, or save it to your library."],
];

const features = [
  ["Text you can trust", "Names, prices and phone numbers are typeset, not guessed at by an image model. Your logo is placed untouched."],
  ["Three languages", "Design in English, Tamil and Sinhala, with proper letter shapes and line breaks in each."],
  ["Credits that add up", "Every credit in and out is listed. Failed jobs give their credits back."],
  ["Private by default", "Your work is visible only to your workspace until you choose to share a link."],
];

export default async function HomePage() {
  await connection();
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-[1fr_minmax(0,36rem)] lg:gap-14 lg:pt-14">
        <div>
          <h1 className="display-wide text-[2.6rem] sm:text-6xl xl:text-7xl">Your Entire Creative Studio. Powered by AI.</h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{site.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/register">Start creating</Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="#tools">Explore AI Studio</Link></Button>
          </div>
        </div>
        <PosterComposer note="Try it with your own words. This sample artwork is drawn in code; the poster studio will put AI artwork behind the same text layout." />
      </section>

      <Section title="One offer, every size" intro="The layout is worked out again for each format, so nothing is cropped or stretched.">
        <div className="-mx-4 flex snap-x items-end gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
          {sizes.map((s, i) => (
            <figure key={s.key} className="shrink-0 snap-start" style={{ width: `${(s.ratio * 16.5).toFixed(2)}rem`, maxWidth: "85vw" }}>
              <Poster template={templates[1]} lang={(["ta", "en", "si", "en"] as const)[i]} ratio={s.ratio} />
              <figcaption className="mt-3 text-sm">{s.label} <span className="text-muted-foreground tabular-nums">{s.pixels}</span></figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section id="tools" title="One workspace for the whole campaign"><ToolList /></Section>

      <Section title="How it works">
        <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, body], i) => (
            <li key={title} className="border-t-2 border-primary pt-4">
              <h3 className="text-lg font-semibold"><span className="text-violet-text tabular-nums">{i + 1}.</span> {title}</h3>
              <p className="mt-2 text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Made for work you have to publish">
        <dl className="grid gap-x-16 gap-y-10 md:grid-cols-2">
          {features.map(([title, body]) => (
            <div key={title}><dt className="font-display text-xl font-semibold">{title}</dt><dd className="mt-2 text-muted-foreground">{body}</dd></div>
          ))}
        </dl>
      </Section>

      <Section id="pricing" title="Pricing"><PlansSection /></Section>

      {testimonials.length > 0 && (
        <Section title="What customers say">
          <div className="grid gap-8 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name}><blockquote className="text-lg">{t.quote}</blockquote><figcaption className="mt-3 text-sm text-muted-foreground">{t.name}, {t.role}</figcaption></figure>
            ))}
          </div>
        </Section>
      )}

      <Section title="Questions"><Faq /></Section>

      <Section>
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-primary p-8 sm:p-12 lg:flex-row lg:items-center">
          <p className="display-wide max-w-2xl text-3xl text-white sm:text-4xl">Create Anything with AI.</p>
          <Button asChild size="lg" className="bg-white text-[#2a0f6b] hover:bg-[#ece4ff]"><Link href="/register">Start creating</Link></Button>
        </div>
      </Section>
    </>
  );
}
