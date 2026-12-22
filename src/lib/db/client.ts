import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "@/config/env";

const globalForDb = globalThis as unknown as { prisma?: PrismaClient };

function create() {
  return new PrismaClient({
    // Serverless instances multiply, so each one keeps a small pool and relies on
    // the database's own pooler (Neon or Supabase) behind DATABASE_URL.
    adapter: new PrismaPg({ connectionString: env().DATABASE_URL, max: 5 }),
  });
}

/** Lazy so that importing this module during `next build` never opens a connection. */
export const db: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    globalForDb.prisma ??= create();
    const client = globalForDb.prisma;
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export type Tx = Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0];

export function isUniqueViolation(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
}
