import { ModuleUnavailable, moduleMetadata } from "@/components/studio/module-unavailable";

export const metadata = moduleMetadata("product");

export default function Page() {
  return <ModuleUnavailable module="product" />;
}
