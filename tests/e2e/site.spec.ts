import { expect, test } from "@playwright/test";

const pages = ["/", "/features", "/ai-image-generator", "/ai-video-generator", "/ai-poster-generator", "/pricing", "/about", "/contact", "/terms", "/privacy", "/login", "/register"];

for (const width of [360, 768, 1440]) {
  test(`public pages load cleanly at ${width}px`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") problems.push(`${page.url()}: ${m.text()}`); });
    page.on("pageerror", (e) => problems.push(`${page.url()}: ${e.message}`));
    await page.setViewportSize({ width, height: 900 });
    for (const path of pages) {
      expect((await page.goto(path))?.status(), path).toBe(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
      await expect(page.locator("h1")).toHaveCount(1);
    }
    expect(problems).toEqual([]);
  });
}

test("the poster composer changes language, size and wording", async ({ page }) => {
  await page.goto("/");
  await page.getByText("தமிழ்", { exact: true }).click();
  await expect(page.getByLabel("Headline")).toHaveValue("கொத்து ரொட்டி");
  await page.getByText("Story", { exact: true }).first().click();
  await page.getByLabel("Headline").fill("இன்று இலவசம்");
  await expect(page.getByRole("img", { name: /1080 × 1920: இன்று இலவசம்/ })).toBeVisible();
});

test("every text size of poster fits inside its frame", async ({ page }) => {
  await page.goto("/");
  for (const type of ["Restaurant", "Jewellery", "Festival", "Sale"]) for (const lang of ["English", "தமிழ்", "සිංහල"]) for (const size of ["Square", "Portrait", "Story", "Wide"]) {
    await page.locator("label", { hasText: type }).first().click();
    await page.locator("label", { hasText: lang }).first().click();
    await page.locator("label", { hasText: size }).first().click();
    await page.waitForTimeout(400);
    const over = await page.getByRole("img", { name: /poster/ }).evaluate((el) => {
      const poster = el.firstElementChild!.getBoundingClientRect();
      return [...el.querySelectorAll("p, svg")].filter((n) => { const r = n.getBoundingClientRect(); return r.right > poster.right + 1 || r.bottom > poster.bottom + 1 || r.top < poster.top - 1 || r.height < 4; }).map((n) => n.textContent || "artwork");
    });
    expect(over, `${type} ${lang} ${size}`).toEqual([]);
  }
});

test("the contact form reaches the support inbox", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Ravi");
  await page.getByLabel("Email").fill("ravi@example.test");
  await page.getByLabel("Message").fill("Do you offer team accounts?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Message sent.")).toBeVisible();
  const mails = await (await fetch("http://localhost:2580/?to=support@example.test")).json();
  expect(mails.at(-1).text).toContain("team accounts");
});

test("the menu opens on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Pricing" }).click();
  await expect(page).toHaveURL(/\/pricing$/);
});
