"use client";

import { motion, MotionConfig } from "framer-motion";
import { type ReactNode, useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Poster } from "./poster";
import { type Lang, languages, type SizeKey, sizes, type TemplateKey, templates } from "./poster-data";

function Choice<T extends string>({ legend, options, value, onChange }: { legend: string; options: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
        {options.map((o) => (
          <label key={o.key} className={cn("relative flex min-h-9 grow cursor-pointer items-center justify-center rounded-md px-2 text-sm text-muted-foreground transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ring", value === o.key ? "bg-secondary text-foreground" : "hover:text-foreground")}>
            <input type="radio" name={legend} className="sr-only" checked={value === o.key} onChange={() => onChange(o.key)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PosterComposer({ note }: { note: ReactNode }) {
  const [templateKey, setTemplate] = useState<TemplateKey>("food");
  const [lang, setLang] = useState<Lang>("en");
  const [size, setSize] = useState<SizeKey>("portrait");
  const [business, setBusiness] = useState<string | null>(null);
  const [headline, setHeadline] = useState<string | null>(null);
  const template = templates.find((t) => t.key === templateKey)!;
  const { ratio, pixels } = sizes.find((s) => s.key === size)!;

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
      <div className="grid gap-4 rounded-xl border bg-card p-3 sm:p-4">
        {/* A fixed stage, so changing the size never moves the controls. */}
        <div className="grid h-[21rem] place-items-center rounded-lg bg-background p-4 sm:h-[27rem]" style={{ containerType: "size" }}>
          <motion.div
            initial={false}
            animate={{ width: `min(100cqw, ${(100 * ratio).toFixed(2)}cqh)` }}
            style={{ width: `min(100cqw, ${(100 * ratio).toFixed(2)}cqh)` }}
            className="shadow-2xl shadow-black/50"
            role="img"
            aria-label={`${template.label} poster, ${pixels}: ${headline || template.copy[lang].headline}`}
          >
            <Poster template={template} lang={lang} ratio={ratio} business={business ?? undefined} headline={headline ?? undefined} />
          </motion.div>
        </div>
        <Choice legend="Poster type" options={templates} value={templateKey} onChange={(v) => { setTemplate(v); setHeadline(null); }} />
        <div className="grid gap-2 sm:grid-cols-2">
          <Choice legend="Language" options={languages} value={lang} onChange={(v) => { setLang(v); setHeadline(null); }} />
          <Choice legend="Size" options={sizes} value={size} onChange={setSize} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Your business name">
            <Input maxLength={28} value={business ?? template.business} onChange={(e) => setBusiness(e.target.value)} />
          </Field>
          <Field label="Headline">
            <Input maxLength={40} lang={lang} value={headline ?? template.copy[lang].headline} onChange={(e) => setHeadline(e.target.value)} />
          </Field>
        </div>
        <p className="text-sm text-muted-foreground">{note}</p>
      </div>
    </MotionConfig>
  );
}
