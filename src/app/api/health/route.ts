import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { logger } from "@/lib/http/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok" });
  } catch (e) {
    logger.error("health.database", e);
    return NextResponse.json({ status: "unavailable" }, { status: 503 });
  }
}
