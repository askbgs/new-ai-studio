import type { Metadata } from "next";
import { PageIntro } from "@/components/marketing/section";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <>
      <PageIntro title="Good design should not need a design degree" />
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid max-w-2xl gap-5 text-lg text-muted-foreground">
          <p>A small shop needs a poster by Friday. A page manager needs five posts a week. Most of them do not have a designer, and most design tools assume that they do.</p>
          <p>AI Studio puts image, video, poster and caption tools in one workspace, with one balance and one library.</p>
          <p>It is built in Sri Lanka, so Tamil and Sinhala are part of the design from the start, not added afterwards.</p>
        </div>
      </div>
    </>
  );
}
