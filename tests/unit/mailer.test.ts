import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mail = { to: "nila@example.test", subject: "Hi", text: "t", html: "<p>t</p>", replyTo: "a@example.test" };

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("DATABASE_URL", "postgresql://x");
  vi.stubEnv("AUTH_SECRET", "x".repeat(32));
  vi.stubEnv("APP_URL", "https://studio.example.test");
  vi.stubEnv("SMTP_HOST", "");
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("mailer", () => {
  it("sends through Resend when a key is set", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "AI Studio <no-reply@example.test>");
    const fetchMock = vi.fn((...args: [string, RequestInit]) => Promise.resolve(new Response(args.length ? "{}" : "")));
    vi.stubGlobal("fetch", fetchMock);
    const { canSendEmail, sendMail } = await import("@/lib/email/mailer");
    expect(canSendEmail()).toBe(true);
    await sendMail(mail);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers).toMatchObject({ Authorization: "Bearer re_test" });
    expect(JSON.parse(init.body as string)).toMatchObject({ to: [mail.to], from: "AI Studio <no-reply@example.test>", reply_to: mail.replyTo });
  });
  it("reports a refusal instead of claiming success", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "x@example.test");
    vi.stubGlobal("fetch", async () => new Response("domain not verified", { status: 403 }));
    const { sendMail } = await import("@/lib/email/mailer");
    await expect(sendMail(mail)).rejects.toThrow("403");
  });
  it("closes registration in production with no provider", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const { canSendEmail } = await import("@/lib/email/mailer");
    expect(canSendEmail()).toBe(false);
  });
});
