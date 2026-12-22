import { ModuleUnavailable, moduleMetadata } from "@/components/studio/module-unavailable";

export const metadata = moduleMetadata("image");

export default function Page() {
  return <ModuleUnavailable module="image" />;
}
