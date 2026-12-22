import { ModuleUnavailable, moduleMetadata } from "@/components/studio/module-unavailable";

export const metadata = moduleMetadata("prompts");

export default function Page() {
  return <ModuleUnavailable module="prompts" />;
}
