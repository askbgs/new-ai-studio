import "server-only";
import { env } from "@/config/env";
import { AppError } from "@/lib/http/errors";
import { hashToken } from "./tokens";

/** Vercel sets x-real-ip itself, so a caller cannot forge it there. Hashed before storage. */
export function clientKey(headers: Headers): string {
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return hashToken(`ip:${ip}`).slice(0, 24);
}

/**
 * CSRF guard for cookie-authenticated JSON endpoints. Browsers always send Origin on
 * cross-site writes, so a foreign or missing Origin is refused.
 */
export function assertSameOrigin(headers: Headers) {
  const origin = headers.get("origin");
  if (!origin || origin !== new URL(env().APP_URL).origin) {
    throw new AppError("FORBIDDEN", "This request came from another site and was blocked.");
  }
}
