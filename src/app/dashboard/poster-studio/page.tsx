import { ModuleUnavailable, moduleMetadata } from "@/components/studio/module-unavailable";

export const metadata = moduleMetadata("poster");

export default function Page() {
  return <ModuleUnavailable module="poster" />;
}
