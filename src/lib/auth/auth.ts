import "server-only";
import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { env, isGoogleConfigured } from "@/config/env";
import { db } from "@/lib/db/client";
import { AppError } from "@/lib/http/errors";
import { logger } from "@/lib/http/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { clientKey } from "@/lib/security/request";
import { hashToken } from "@/lib/security/tokens";
import { loginSchema } from "@/lib/validations/auth";
import { provisionPersonalWorkspace } from "@/services/tenants/tenant.service";
import { verifyPassword } from "./password";

class LoginError extends CredentialsSignin {
  constructor(code: string) {
    super();
    this.code = code;
  }
}

declare module "next-auth" {
  interface Session { userId?: string; sessionVersion?: number }
  interface User { sessionVersion?: number }
}

export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  adapter: PrismaAdapter(db),
  secret: env().AUTH_SECRET,
  // Auth.js supports password sign-in only with JWT sessions. `sessionVersion` is checked
  // against the database on every request (see context.ts), which makes them revocable.
  session: { strategy: "jwt", maxAge: 30 * 24 * 3600 },
  pages: { signIn: "/login", error: "/login" },
  logger: {
    error: (e) => { if (!(e instanceof CredentialsSignin)) logger.error("auth.error", e); },
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) throw new LoginError("invalid");
        const { email, password } = parsed.data;
        try {
          await rateLimit("loginByIp", clientKey(request.headers));
          await rateLimit("loginByAccount", hashToken(email).slice(0, 24));
        } catch (e) {
          if (e instanceof AppError) throw new LoginError("rate_limited");
          throw e;
        }
        const user = await db.user.findUnique({ where: { email } });
        if (!(await verifyPassword(password, user?.passwordHash)) || !user) throw new LoginError("invalid");
        // Said only after the password matched, so it tells a stranger nothing.
        if (user.status !== "ACTIVE") throw new LoginError("suspended");
        if (!user.emailVerified) throw new LoginError("unverified");
        return { id: user.id, name: user.name, email: user.email, sessionVersion: user.sessionVersion };
      },
    }),
    ...(isGoogleConfigured()
      ? [Google({
          clientId: env().GOOGLE_CLIENT_ID,
          clientSecret: env().GOOGLE_CLIENT_SECRET,
          // Only the identity is needed, so Google's tokens are not stored.
          account: () => ({}),
        })]
      : []),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;
      if (!profile?.email_verified || !profile.email) return "/login?error=GoogleUnverified";
      const user = await db.user.findUnique({ where: { email: profile.email.toLowerCase() }, select: { status: true } });
      return user && user.status !== "ACTIVE" ? "/login?error=Suspended" : true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
        token.sv = user.sessionVersion ?? 0;
        delete token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      session.userId = token.sub ?? "";
      session.sessionVersion = typeof token.sv === "number" ? token.sv : -1;
      return session;
    },
  },
  events: {
    async signIn({ user, account }) {
      if (!user.id) return;
      const row = await db.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date(), ...(account?.provider === "google" ? { emailVerified: new Date() } : {}) },
      });
      await provisionPersonalWorkspace(row);
    },
  },
}));
