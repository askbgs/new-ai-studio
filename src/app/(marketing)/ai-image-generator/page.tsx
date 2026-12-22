import type { Metadata } from "next";
import { ToolPage } from "@/components/marketing/tool-page";

export const metadata: Metadata = { title: "AI image generator" };

export default function Page() {
  return <ToolPage module="image" title="Images from a sentence, or from a photo you already have" intro="Write what you want to see, choose a style and a shape, and compare several versions side by side." />;
}
