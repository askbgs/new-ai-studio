import { expect, test } from "@playwright/test";
import { mailTo, password, register, signIn, sql } from "./helpers";

test.describe.configure({ mode: "serial" });
const nila = "nila@example.test";
const kumar = "kumar@example.test";

test("register, confirm, sign in, and see the free credits", async ({ page }) => {
  await register(page, "Nila Perera", nila);
  await page.getByRole("link", { name: "Sign in" }).click();
  await signIn(page, nila);
  await expect(page.getByRole("heading", { name: "Hello, Nila" })).toBeVisible();
  await page.goto("/dashboard/billing");
  await expect(page.getByRole("cell", { name: "Free plan credits" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "+50" })).toBeVisible();
});

test("sign-in explains each kind of failure", async ({ page }) => {
  await signIn(page, nila, "wrong-password");
  await expect(page.getByText("do not match")).toBeVisible();
  await page.goto("/register");
  await page.getByLabel("Name").fill("Kumar");
  await page.getByLabel("Email").fill(kumar);
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByLabel("Password")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Check your inbox.")).toBeVisible();
  await signIn(page, kumar);
  await expect(page.getByText("Confirm your email first")).toBeVisible();
  await page.getByRole("button", { name: "Send the link again" }).click();
  await expect(page.getByText("Confirmation link sent.")).toBeVisible();
  await page.goto(await mailTo(kumar, /Confirm/));
  await page.getByRole("button", { name: "Confirm email" }).click();
  await expect(page.getByText("Your workspace is ready.")).toBeVisible();
});

test("signed-out visitors return to the page they asked for", async ({ page }) => {
  await page.goto("/dashboard/settings");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fsettings/);
  await page.getByLabel("Email").fill(nila);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard\/settings$/);
  await page.getByLabel("Name").fill("Nila P");
  await page.getByRole("button", { name: "Save name" }).click();
  await expect(page.getByText("Name saved.")).toBeVisible();
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});

test("a password reset signs out sessions that were already open", async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage();
  await signIn(other, nila);
  await expect(other.getByRole("heading", { name: /Hello/ })).toBeVisible();
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill(nila);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText("a reset link is on its way")).toBeVisible();
  await page.goto(await mailTo(nila, /Reset/));
  await page.getByLabel("New password").fill("another-long-password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Password changed.")).toBeVisible();
  await other.goto("/dashboard");
  await expect(other).toHaveURL(/\/login/);
  await signIn(page, nila, "another-long-password");
  await expect(page.getByRole("heading", { name: /Hello/ })).toBeVisible();
});

test("APIs refuse strangers, other sites, and ordinary users", async ({ page, request, baseURL }) => {
  expect((await request.get("/api/credits/balance")).status()).toBe(401);
  expect((await request.get("/api/admin/users")).status()).toBe(401);
  const body = { data: { email: nila, password: "x" } };
  expect((await request.post("/api/auth/login", { ...body, headers: { origin: "https://evil.test" } })).status()).toBe(403);
  expect((await request.post("/api/auth/login", body)).status()).toBe(403);
  await signIn(page, kumar);
  await expect(page.getByRole("heading", { name: /Hello/ })).toBeVisible();
  const [target] = await sql(`SELECT id FROM "User" WHERE email = $1`, [nila]);
  const headers = { origin: baseURL! };
  expect((await page.request.get("/api/admin/users")).status()).toBe(403);
  expect((await page.request.post(`/api/admin/users/${target.id}/credits`, { headers, data: { amount: 5, reason: "please", requestId: crypto.randomUUID() } })).status()).toBe(403);
  // Role and tenant sent by the browser are ignored.
  await page.request.patch("/api/account/profile", { headers, data: { name: "Kumar", role: "SUPER_ADMIN", tenantId: target.id } });
  expect((await sql(`SELECT role FROM "User" WHERE email = $1`, [kumar]))[0].role).toBe("USER");
  expect((await page.goto("/admin/users"))?.status()).toBe(404);
  await expect(page.getByText("This page does not exist")).toBeVisible();
});

test("an admin adjusts credits and suspends a user, who is signed out at once", async ({ page, browser }) => {
  const user = await (await browser.newContext()).newPage();
  await signIn(user, kumar);
  await expect(user.getByRole("heading", { name: /Hello/ })).toBeVisible();
  await sql(`UPDATE "User" SET role = 'SUPER_ADMIN' WHERE email = $1`, [nila]);
  await signIn(page, nila, "another-long-password");
  await expect(page.getByRole("heading", { name: /Hello/ })).toBeVisible();
  await page.goto("/admin/users?q=kumar");
  await page.getByRole("link", { name: "Kumar" }).click();
  await page.getByRole("button", { name: "Adjust credits" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Amount").fill("25");
  await dialog.getByRole("button", { name: "Adjust credits" }).click();
  await expect(dialog.getByText("Give a reason.")).toBeVisible();
  await dialog.getByLabel("Reason").fill("Launch bonus");
  await dialog.getByRole("button", { name: "Adjust credits" }).dblclick();
  await expect(page.getByText("New balance: 75.")).toBeVisible();
  await expect(page.getByText("Reason: Launch bonus")).toHaveCount(1);
  await page.getByRole("button", { name: "Suspend user" }).click();
  await dialog.getByLabel("Reason").fill("Testing suspension");
  await dialog.getByRole("button", { name: "Suspend user" }).click();
  await expect(page.getByText("User suspended.")).toBeVisible();
  await user.goto("/dashboard");
  await expect(user).toHaveURL(/\/login/);
  await signIn(user, kumar);
  await expect(user.getByText("This account is suspended")).toBeVisible();
});
