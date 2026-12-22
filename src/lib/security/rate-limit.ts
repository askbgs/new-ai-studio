import "server-only";
import { db } from "@/lib/db/client";
import { AppError } from "@/lib/http/errors";

export interface RateLimit { limit: number; windowSeconds: number }

export const limits = {
  register: { limit: 5, windowSeconds: 3600 },
  loginByIp: { limit: 30, windowSeconds: 900 },
  loginByAccount: { limit: 8, windowSeconds: 900 },
  emailLink: { limit: 3, windowSeconds: 900 },
  tokenUse: { limit: 20, windowSeconds: 900 },
  contact: { limit: 3, windowSeconds: 3600 },
  read: { limit: 120, windowSeconds: 60 },
  write: { limit: 30, windowSeconds: 60 },
} satisfies Record<string, RateLimit>;

/** Fixed-window counter kept in PostgreSQL, so every serverless instance shares it. */
export async function rateLimit(name: keyof typeof limits, subject: string): Promise<void> {
  const { limit, windowSeconds } = limits[name];
  const rows = await db.$queryRaw<{ count: number; retry: number }[]>`
    INSERT INTO "RateLimitBucket" ("key", "count", "expiresAt")
    VALUES (${`${name}:${subject}`}, 1, now() + make_interval(secs => ${windowSeconds}))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimitBucket"."expiresAt" <= now() THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
      "expiresAt" = CASE WHEN "RateLimitBucket"."expiresAt" <= now() THEN EXCLUDED."expiresAt" ELSE "RateLimitBucket"."expiresAt" END
    RETURNING "count", ceil(extract(epoch FROM "expiresAt" - now()))::int AS retry`;
  const { count, retry } = rows[0];
  if (count > limit) {
    const minutes = Math.max(1, Math.ceil(retry / 60));
    throw new AppError("RATE_LIMITED", `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`, undefined, retry);
  }
}
