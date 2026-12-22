import { PosterArt } from "./poster-art";
import type { Lang, Template } from "./poster-data";

interface Props { template: Template; lang: Lang; ratio: number; business?: string; headline?: string }

/** Rough visual width in ems. Tamil and Sinhala letters run wider than Latin ones. */
const visualWidth = (s: string, lang: Lang) => {
  const clusters = [...new Intl.Segmenter(lang, { granularity: "grapheme" }).segment(s)].length;
  return clusters * (lang === "en" ? 0.56 : lang === "ta" ? 0.86 : 0.8);
};

/** Largest size at which the text fits `lines` lines and its longest word fits on one. */
function fit(text: string, lang: Lang, width: number, lines: number, max: number) {
  const longest = Math.max(...text.split(/\s+/).map((w) => visualWidth(w, lang)), 0.5);
  return Math.min(max, width / longest, (width * lines * 0.86) / Math.max(visualWidth(text, lang), 0.5));
}

/** Real text over artwork. Everything scales from the poster's own size, so any format stays sharp. */
export function Poster({ template: t, lang, ratio, business = t.business, headline }: Props) {
  const copy = t.copy[lang];
  const title = headline ?? copy.headline;
  const wide = ratio > 1.3;
  const tall = ratio < 0.7;
  // cqw = 1% of the poster's width.
  const textWidth = wide ? 46 : 86;
  const titleSize = fit(title, lang, textWidth, wide && lang === "en" ? 3 : 2, wide ? (lang === "en" ? 9 : 7) : 15);
  const u = wide ? 0.55 : 1;
  const px = (n: number) => `${(n * u).toFixed(2)}cqw`;
  return (
    <div style={{ containerType: "inline-size", aspectRatio: ratio, background: t.bg, color: t.ink }} className="w-full overflow-hidden" lang={lang}>
      <div className={`flex h-full ${wide ? "flex-row-reverse items-stretch" : "flex-col"}`} style={{ padding: px(7), gap: px(5) }}>
        <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
          <div className="aspect-square max-h-full" style={{ width: wide ? "40cqw" : tall ? "84cqw" : undefined, height: wide || tall ? undefined : "100%" }}>
            <PosterArt template={t} />
          </div>
        </div>
        <div className="flex shrink-0 flex-col justify-end font-display" style={{ width: wide ? "46cqw" : undefined }}>
          <p style={{ fontSize: `${titleSize.toFixed(2)}cqw`, lineHeight: lang === "en" ? 0.98 : 1.18, fontWeight: 750 }} className="wrap-break-word">{title}</p>
          <p style={{ fontSize: px(4.4), lineHeight: 1.35, marginTop: px(2.4) }}>{copy.line}</p>
          <div className="flex items-center justify-between" style={{ marginTop: px(4), gap: px(3) }}>
            <p className="min-w-0 wrap-break-word" style={{ fontSize: px(4.6), fontWeight: 600, lineHeight: 1.2 }}>{business}</p>
            {copy.offer && (
              <p className="shrink-0" style={{ background: t.pop, color: t.popInk, fontSize: px(lang === "en" ? 7 : 5.4), fontWeight: 750, padding: `${px(1.6)} ${px(3)}`, borderRadius: px(1.4), lineHeight: 1.25 }}>{copy.offer}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
