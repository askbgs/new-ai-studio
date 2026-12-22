import { execFileSync } from "node:child_process";
import { Client } from "pg";

export default async function setup() {
  const url = process.env.E2E_DATABASE_URL!;
  const client = new Client({ connectionString: url });
  await client.connect();
  const { rows } = await client.query("SELECT quote_ident(tablename) AS t FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'");
  await client.query(`TRUNCATE ${rows.map((r) => r.t).join(", ")} CASCADE`);
  await client.end();
  execFileSync("npx", ["tsx", "prisma/seed.ts"], { env: { ...process.env, DIRECT_URL: url, DATABASE_URL: url }, stdio: "inherit" });
}
