import { expect, type Page } from "@playwright/test";
import { Client } from "pg";

export const password = "correct-horse-battery";

export async function sql(query: string, params: unknown[] = []) {
  const client = new Client({ connectionString: process.env.E2E_DATABASE_URL });
  await client.connect();
  try { return (await client.query(query, params)).rows; } finally { await client.end(); }
}

export async function mailTo(address: string, subject: RegExp) {
  let link = "";
  await expect.poll(async () => {
    const mails = (await (await fetch(`http://localhost:2580/?to=${encodeURIComponent(address)}`)).json()) as { subject: string; text: string }[];
    link = mails.filter((m) => subject.test(m.subject)).at(-1)?.text.match(/https?:\/\/\S+/)?.[0] ?? "";
    return link;
  }).not.toBe("");
  return link;
}

export async function signIn(page: Page, email: string, pass = password) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(pass);
  await page.getByRole("button", { name: "Sign in" }).click();
}

export async function register(page: Page, name: string, email: string) {
  await page.goto("/register");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Check your inbox.")).toBeVisible();
  await page.goto(await mailTo(email, /Confirm/));
  await page.getByRole("button", { name: "Confirm email" }).click();
  await expect(page.getByText("Your workspace is ready.")).toBeVisible();
}
