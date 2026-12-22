import "server-only";
import { db } from "@/lib/db/client";

export async function listAssets(tenantId: string, page: number, pageSize = 24) {
  const where = { tenantId, deletedAt: null };
  const [items, total] = await Promise.all([
    db.generatedAsset.findMany({
      where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * pageSize, take: pageSize,
      select: { id: true, name: true, assetType: true, thumbnailUrl: true, fileUrl: true, createdAt: true },
    }),
    db.generatedAsset.count({ where }),
  ]);
  return { items, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}
