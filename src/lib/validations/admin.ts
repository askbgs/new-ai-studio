import { z } from "zod";
import { MAX_ADMIN_ADJUSTMENT } from "@/config/credits";
import { AppError } from "@/lib/http/errors";

const reason = z.string().trim().min(5, "Give a reason. It goes in the audit log.").max(300);

export const pageSchema = z.object({ page: z.coerce.number().int().min(1).max(10_000).catch(1) });
export const userListSchema = z.object({
  q: z.string().trim().max(100).catch(""),
  status: z.enum(["ALL", "ACTIVE", "SUSPENDED"]).catch("ALL"),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export const setStatusSchema = z.object({ status: z.enum(["ACTIVE", "SUSPENDED"]), reason });
export const adjustCreditsSchema = z.object({
  amount: z.number().int("Use a whole number.")
    .min(-MAX_ADMIN_ADJUSTMENT).max(MAX_ADMIN_ADJUSTMENT)
    .refine((n) => n !== 0, "Enter an amount other than zero."),
  reason,
  /** One per dialog, so a double click applies once. */
  requestId: z.uuid(),
});

/** A malformed ID reads as "not found" rather than reaching the database and failing there. */
export function parseId(id: string | undefined): string {
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) throw new AppError("NOT_FOUND", "That record does not exist.");
  return parsed.data;
}
