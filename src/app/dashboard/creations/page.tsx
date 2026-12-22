import type { Metadata } from "next";
import { Images } from "lucide-react";
import { PageHeading } from "@/components/dashboard/page-heading";
import { EmptyState } from "@/components/empty-state";
import { AssetGallery } from "@/components/gallery/asset-gallery";
import { Pagination } from "@/components/pagination";
import { requirePageContext } from "@/lib/auth/context";
import { pageSchema } from "@/lib/validations/admin";
import { listAssets } from "@/services/assets/asset.service";

export const metadata: Metadata = { title: "My creations" };

export default async function Page({ searchParams }: PageProps<"/dashboard/creations">) {
  const { tenant } = await requirePageContext();
  const { page } = pageSchema.parse(await searchParams);
  const { items, pageCount } = await listAssets(tenant.id, page);
  return (
    <>
      <PageHeading title="My creations" />
      {items.length > 0 ? <><AssetGallery assets={items} /><Pagination page={page} pageCount={pageCount} href="/dashboard/creations" /></>
        : <EmptyState icon={Images} title="Your library is empty">Everything you make in the studios is saved here.</EmptyState>}
    </>
  );
}
