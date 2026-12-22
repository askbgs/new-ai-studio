import { Clapperboard } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Asset { id: string; name: string; assetType: string; thumbnailUrl: string | null; fileUrl: string; createdAt: Date }

export const AssetGallery = ({ assets }: { assets: Asset[] }) => (
  <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
    {assets.map((a) => {
      const src = a.thumbnailUrl ?? (a.assetType === "VIDEO" ? null : a.fileUrl);
      return (
        <li key={a.id}>
          <div className="grid aspect-square place-items-center overflow-hidden rounded-lg bg-secondary">
            {/* eslint-disable-next-line @next/next/no-img-element -- storage already serves resized thumbnails */}
            {src ? <img src={src} alt={a.name} loading="lazy" className="size-full object-cover" /> : <Clapperboard className="size-6 text-muted-foreground" aria-hidden />}
          </div>
          <p className="mt-2 truncate text-sm">{a.name}</p>
          <p className="text-xs text-muted-foreground">{formatDate(a.createdAt)}</p>
        </li>
      );
    })}
  </ul>
);
