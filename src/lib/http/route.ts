import "server-only";
import { type NextRequest, NextResponse } from "next/server";
import type { z } from "zod";
import { type AuthContext, requireAdmin, requireContext } from "@/lib/auth/context";
import { limits, rateLimit } from "@/lib/security/rate-limit";
import { assertSameOrigin, clientKey } from "@/lib/security/request";
import { AppError } from "./errors";
import { logger } from "./logger";

type Access = "public" | "user" | "admin";
type RouteContext = { params: Promise<Record<string, string>> };

interface Options<A extends Access, S extends z.ZodType | undefined> {
  access: A;
  /** Validates the JSON body, or the query string on GET. */
  schema?: S;
  /** Defaults to the general read or write limit. */
  limit?: keyof typeof limits;
}

interface Args<A extends Access, S> {
  request: NextRequest;
  params: Record<string, string>;
  input: S extends z.ZodType ? z.infer<S> : undefined;
  ctx: A extends "public" ? null : AuthContext;
}

const MAX_BODY_BYTES = 64 * 1024;

async function readBody(request: NextRequest): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new AppError("BAD_REQUEST", "Send the request as JSON.");
  }
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new AppError("BAD_REQUEST", "The request is too large.");
  try {
    return JSON.parse(text);
  } catch {
    throw new AppError("BAD_REQUEST", "The request is not valid JSON.");
  }
}

export function errorResponse(e: unknown, path: string) {
  if (e instanceof AppError) {
    return NextResponse.json(
      { error: { code: e.code, message: e.message, fields: e.fields } },
      { status: e.status, headers: e.retryAfter ? { "Retry-After": String(e.retryAfter) } : undefined },
    );
  }
  const id = crypto.randomUUID();
  logger.error("api.unhandled", e, { path, id });
  return NextResponse.json(
    { error: { code: "INTERNAL", message: `Something failed on our side. Try again, or quote ${id.slice(0, 8)} to support.` } },
    { status: 500 },
  );
}

/**
 * Wraps every API route so that origin, sign-in, role, rate limit and validation checks
 * run in one order and cannot be left out by accident.
 */
export function route<A extends Access, S extends z.ZodType | undefined = undefined>(
  options: Options<A, S>,
  handler: (args: Args<A, S>) => Promise<unknown>,
) {
  return async (request: NextRequest, routeContext: RouteContext): Promise<Response> => {
    try {
      const isRead = request.method === "GET";
      if (!isRead) assertSameOrigin(request.headers);
      const ctx = options.access === "public" ? null : options.access === "admin" ? await requireAdmin() : await requireContext();
      await rateLimit(options.limit ?? (isRead ? "read" : "write"), ctx?.user.id ?? clientKey(request.headers));

      let input: unknown;
      if (options.schema) {
        const raw = isRead ? Object.fromEntries(request.nextUrl.searchParams) : await readBody(request);
        const parsed = options.schema.safeParse(raw);
        if (!parsed.success) {
          const fields: Record<string, string> = {};
          for (const issue of parsed.error.issues) fields[issue.path.join(".")] ??= issue.message;
          throw new AppError("VALIDATION", "Check the highlighted fields.", fields);
        }
        input = parsed.data;
      }
      const params = await routeContext.params;
      const data = await handler({ request, params, input, ctx } as Args<A, S>);
      return NextResponse.json({ data: data ?? null }, { headers: { "Cache-Control": "no-store" } });
    } catch (e) {
      return errorResponse(e, request.nextUrl.pathname);
    }
  };
}
