const items = [
  ["Can it write Tamil and Sinhala correctly?", "Yes. Image models misspell text, so poster wording is never drawn by AI. It is set as real type over the artwork, exactly as you enter it."],
  ["What is a credit?", "Each image, video or caption costs a set number of credits, shown before you confirm. Longer videos and larger images cost more."],
  ["Do I pay for generations that fail?", "No. Credits are held while a job runs. If it fails, all of them return to your balance."],
  ["Which AI models does it use?", "Several. You choose a model for each job, and only the settings that model supports are shown."],
  ["Is there a free plan?", "Yes. It includes a small credit allowance and does not ask for a card."],
];

export const Faq = () => (
  <div className="max-w-3xl divide-y border-y">
    {items.map(([q, a]) => (
      <details key={q} className="group py-1">
        <summary className="flex list-none items-center justify-between gap-4 rounded-md py-4 font-medium [&::-webkit-details-marker]:hidden">
          {q}<span aria-hidden className="text-xl text-muted-foreground transition-transform group-open:rotate-45">+</span>
        </summary>
        <p className="pb-5 text-muted-foreground">{a}</p>
      </details>
    ))}
  </div>
);
