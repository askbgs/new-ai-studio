import { ModuleUnavailable, moduleMetadata } from "@/components/studio/module-unavailable";

export const metadata = moduleMetadata("video");

export default function Page() {
  return <ModuleUnavailable module="video" />;
}
