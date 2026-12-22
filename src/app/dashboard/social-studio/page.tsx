import { ModuleUnavailable, moduleMetadata } from "@/components/studio/module-unavailable";

export const metadata = moduleMetadata("social");

export default function Page() {
  return <ModuleUnavailable module="social" />;
}
