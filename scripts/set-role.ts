import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

/** Usage: npm run admin:role -- person@example.com SUPER_ADMIN */
const roles = ["USER", "ADMIN", "SUPER_ADMIN"] as const;
const [email, role] = process.argv.slice(2);

async function main() {
  if (!email || !roles.includes(role as (typeof roles)[number])) {
    console.error(`Usage: npm run admin:role -- <email> <${roles.join("|")}>`);
    process.exit(1);
  }
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL }) });
  try {
    const { count } = await db.user.updateMany({ where: { email: email.toLowerCase() }, data: { role: role as (typeof roles)[number] } });
    if (count === 0) throw new Error(`No user with the email ${email}. Register first.`);
    console.log(`${email} is now ${role}.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
