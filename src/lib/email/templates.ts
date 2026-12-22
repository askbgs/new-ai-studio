import { site } from "@/config/site";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(heading: string, body: string, action?: { label: string; url: string }, footer = "") {
  const button = action
    ? `<p style="margin:28px 0"><a href="${escape(action.url)}" style="background:#6d2eff;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">${escape(action.label)}</a></p>
       <p style="color:#666;font-size:13px">Or paste this into your browser:<br>${escape(action.url)}</p>`
    : "";
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#1b1a20;line-height:1.5">
    <p style="font-weight:700">${site.name}</p><h1 style="font-size:20px">${escape(heading)}</h1><p>${escape(body)}</p>${button}
    ${footer ? `<p style="color:#666;font-size:13px">${escape(footer)}</p>` : ""}</div>`;
  const text = [heading, body, action && `${action.label}: ${action.url}`, footer].filter(Boolean).join("\n\n");
  return { html, text };
}

export const verifyEmailMail = (url: string) => ({
  subject: `Confirm your email for ${site.name}`,
  ...layout("Confirm your email", "Confirm this address to open your workspace. The link works for 24 hours.",
    { label: "Confirm email", url }, "If you did not create an account, ignore this message."),
});

export const alreadyRegisteredMail = (url: string) => ({
  subject: `You already have an ${site.name} account`,
  ...layout("You already have an account", "Someone tried to register with this address. Sign in instead, or reset your password from the sign-in page.",
    { label: "Sign in", url }, "If this was not you, no action is needed."),
});

export const resetPasswordMail = (url: string) => ({
  subject: `Reset your ${site.name} password`,
  ...layout("Reset your password", "Choose a new password. The link works once, for one hour.",
    { label: "Reset password", url }, "If you did not ask for this, ignore this message. Your password stays the same."),
});

export const contactMail = (from: { name: string; email: string; message: string }) => ({
  subject: `Contact form: ${from.name.replace(/[\r\n]+/g, " ")}`,
  ...layout(`${from.name} (${from.email})`, from.message),
});
