import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

const database = process.env.E2E_DATABASE_URL ?? "";
if (!/_test(\?|$)/.test(database)) throw new Error("Set E2E_DATABASE_URL to a migrated database whose name ends in _test.");
const port = 3210;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  workers: 1,
  timeout: 45_000,
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"], baseURL, trace: "retain-on-failure",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: [
    { command: "npx tsx tests/e2e/smtp-sink.ts", url: "http://localhost:2580" },
    {
      // Runs the production build: `npm run build` first.
      command: `npx next start -p ${port}`, url: `${baseURL}/api/health`,
      env: {
        DATABASE_URL: database, AUTH_SECRET: "e2e-secret-e2e-secret-e2e-secret-000001", AUTH_URL: baseURL, APP_URL: baseURL,
        SMTP_HOST: "localhost", SMTP_PORT: "2525", SMTP_USER: "", SMTP_PASSWORD: "", RESEND_API_KEY: "", EMAIL_FROM: "AI Studio <test@example.test>", SUPPORT_EMAIL: "support@example.test",
      },
    },
  ],
});
