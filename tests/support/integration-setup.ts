import "dotenv/config";
import { afterAll, beforeEach, vi } from "vitest";

const url = process.env.TEST_DATABASE_URL ?? "";
// These tests empty every table, so they refuse to touch a database not named for testing.
if (!/_test(\?|$)/.test(url)) throw new Error("Set TEST_DATABASE_URL to a database whose name ends in _test.");

vi.stubEnv("DATABASE_URL", url);
vi.stubEnv("AUTH_SECRET", "test-secret-test-secret-test-secret-0001");
vi.stubEnv("APP_URL", "http://localhost:3000");

const { db } = await import("@/lib/db/client");
const { plans } = await import("@/config/plans");

beforeEach(async () => {
  const tables = await db.$queryRaw<{ t: string }[]>`SELECT quote_ident(tablename) AS t FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  await db.$executeRawUnsafe(`TRUNCATE ${tables.map((r) => r.t).join(", ")} CASCADE`);
  const { prices: _prices, ...free } = plans[0];
  void _prices;
  await db.plan.create({ data: free });
});
afterAll(() => db.$disconnect());
