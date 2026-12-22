import "server-only";
import { z } from "zod";

const optional = z.preprocess((v) => (v === "" ? undefined : v), z.string().optional());

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.string().startsWith("postgres", "must be a PostgreSQL connection string"),
    AUTH_SECRET: z.string().min(32, "must be at least 32 characters (run: npx auth secret)"),
    APP_URL: z.url("must be a full URL such as https://studio.example.com"),
    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,
    RESEND_API_KEY: optional,
    SMTP_HOST: optional,
    SMTP_PORT: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.number().int().default(587)),
    SMTP_USER: optional,
    SMTP_PASSWORD: optional,
    EMAIL_FROM: optional,
    SUPPORT_EMAIL: optional,
  })
  .superRefine((e, ctx) => {
    if (Boolean(e.GOOGLE_CLIENT_ID) !== Boolean(e.GOOGLE_CLIENT_SECRET)) {
      ctx.addIssue({ code: "custom", path: ["GOOGLE_CLIENT_ID"], message: "set both Google variables or neither" });
    }
    if ((e.SMTP_HOST || e.RESEND_API_KEY) && !e.EMAIL_FROM) {
      ctx.addIssue({ code: "custom", path: ["EMAIL_FROM"], message: "is required when RESEND_API_KEY or SMTP_HOST is set" });
    }
  });

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/** Validated on first use, so `next build` does not need production secrets. */
export function env(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`);
    throw new Error(`Invalid environment variables:\n${lines.join("\n")}\nSee .env.example.`);
  }
  cached = parsed.data;
  return cached;
}

export const isGoogleConfigured = () => Boolean(env().GOOGLE_CLIENT_ID);
export const isEmailConfigured = () => Boolean(env().RESEND_API_KEY || env().SMTP_HOST);
