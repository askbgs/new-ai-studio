import "dotenv/config";
import { defineConfig } from "prisma/config";

// The CLI (migrations, seed) uses the direct connection. The app itself uses the
// pooled DATABASE_URL through the pg driver adapter in src/lib/db/client.ts.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL || "" },
});
