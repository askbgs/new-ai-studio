import { type NextRequest, NextResponse } from "next/server";

/**
 * Quick redirect for visitors with no session cookie. This is a convenience only: every
 * page and API route checks the session itself (src/lib/auth/context.ts).
 */
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.getAll().some((c) => /^(__Secure-)?authjs\.session-token/.test(c.name));
  if (hasSession) return NextResponse.next();
  const url = new URL("/login", request.url);
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/dashboard/:path*", "/admin/:path*"] };
