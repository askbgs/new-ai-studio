import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Privacy policy" };

const sections: [string, string][] = [
  ["What we store", "Your name, email address, a one-way hash of your password, your credit history, and the prompts, uploads and results in your workspace."],
  ["Signing in with Google", "We receive your name, email address and profile picture. We do not store Google access tokens and cannot read your Google account."],
  ["Who receives your data", "Our hosting, database, storage, email and payment providers, and the AI provider that runs the model you choose."],
  ["Cookies", "We use one cookie to keep you signed in, plus short-lived ones that protect the sign-in form. There are no advertising cookies."],
  ["Abuse protection", "We count requests against a one-way hash of your network address for up to one hour."],
  ["Your choices", "Contact us to get a copy of your data or to have your account deleted. We keep credit and payment records where the law requires it."],
];
export default function Page() { return <LegalPage title="Privacy policy" sections={sections} />; }
