import "server-only";
import { db } from "@/lib/db/client";

export async function getDashboard(tenantId: string, userId: string) {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const live = { tenantId, deletedAt: null };
  const [images, videos, wallet, used, recent, favorites, active, subscription, activity] = await Promise.all([
    db.generatedAsset.count({ where: { ...live, assetType: { not: "VIDEO" } } }),
    db.generatedAsset.count({ where: { ...live, assetType: "VIDEO" } }),
    db.creditWallet.findUnique({ where: { tenantId }, select: { balance: true, reserved: true } }),
    db.creditReservation.aggregate({ where: { tenantId, status: "SETTLED", updatedAt: { gte: monthStart } }, _sum: { settled: true } }),
    db.generatedAsset.findMany({
      where: live, orderBy: { createdAt: "desc" }, take: 8,
      select: { id: true, name: true, assetType: true, thumbnailUrl: true, fileUrl: true, createdAt: true },
    }),
    db.assetFavorite.count({ where: { userId, asset: live } }),
    db.generationJob.findMany({
      where: { tenantId, status: { in: ["QUEUED", "SUBMITTED", "PROCESSING"] } }, orderBy: { createdAt: "desc" }, take: 5,
      select: { id: true, type: true, status: true, prompt: true, createdAt: true },
    }),
    db.subscription.findUnique({ where: { tenantId }, include: { plan: true } }),
    db.creditTransaction.findMany({
      where: { tenantId }, orderBy: { createdAt: "desc" }, take: 6,
      select: { id: true, type: true, amount: true, description: true, createdAt: true },
    }),
  ]);
  return {
    images, videos, favorites, recent, active, activity, subscription,
    balance: wallet?.balance ?? 0, reserved: wallet?.reserved ?? 0, usedThisMonth: used._sum.settled ?? 0,
  };
}
