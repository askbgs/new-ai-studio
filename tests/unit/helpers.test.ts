import { describe, expect, it } from "vitest";
import { plans } from "@/config/plans";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { safeNext } from "@/lib/security/safe-next";
import { formatMoney, initials } from "@/lib/utils";
import { adjustCreditsSchema, parseId } from "@/lib/validations/admin";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

describe("safeNext", () => {
  it.each(["/dashboard", "/dashboard/billing?page=2", "/admin/users"])("keeps %s", (p) => expect(safeNext(p)).toBe(p));
  it.each(["//evil.test", "/\\evil.test", "https://evil.test/dashboard", "/dashboard/../login", "/dashboardx", "javascript:alert(1)", undefined, ["/admin"]])(
    "refuses %s", (p) => expect(safeNext(p)).toBe("/dashboard"));
});

describe("auth validation", () => {
  it("normalises email", () => expect(loginSchema.parse({ email: "  A@Example.COM ", password: "x" }).email).toBe("a@example.com"));
  it("refuses short passwords", () => expect(registerSchema.safeParse({ name: "Nila", email: "a@b.co", password: "short" }).success).toBe(false));
  it("counts bytes, because bcrypt drops everything after 72", () =>
    expect(registerSchema.safeParse({ name: "Nila", email: "a@b.co", password: "க".repeat(25) }).success).toBe(false));
});

describe("passwords", () => {
  it("matches only the right password, and never an empty hash", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
    expect(await verifyPassword("no-such-account", null)).toBe(false);
  });
});

describe("admin validation", () => {
  const requestId = "3f1c1f0e-7b8a-4f43-9d0b-0a4bb7e7d001";
  it.each([0, 1.5, 100_001, Number.NaN])("refuses amount %s", (amount) =>
    expect(adjustCreditsSchema.safeParse({ amount, reason: "Valid reason", requestId }).success).toBe(false));
  it("treats a malformed ID as not found", () => expect(() => parseId("1 OR 1=1")).toThrow("does not exist"));
});

describe("plans", () => {
  it("prices every plan in integer cents", () => {
    for (const p of plans.flatMap((x) => x.prices)) expect(Number.isInteger(p.amountMinor)).toBe(true);
  });
  it("formats rupees and dollars", () => {
    expect(formatMoney(290000, "LKR").replace(/\s/g, " ")).toBe("LKR 2,900");
    expect(formatMoney(950, "USD")).toBe("$9.50");
  });
  it("makes initials from Tamil names", () => expect(initials("நிலா குமார்", "x@y.z")).toBe("நக"));
});
