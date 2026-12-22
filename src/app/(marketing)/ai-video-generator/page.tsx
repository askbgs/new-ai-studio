import type { Metadata } from "next";
import { ToolPage } from "@/components/marketing/tool-page";

export const metadata: Metadata = { title: "AI video generator" };

export default function Page() {
  return <ToolPage module="video" title="Short clips, directed by you" intro="Set the scene, the camera move and the light in separate fields, then follow the job while it renders." />;
}
