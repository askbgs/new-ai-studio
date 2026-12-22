import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = { title: "Terms" };

const sections: [string, string][] = [
  ["Your account", "You need a confirmed email address to use AI Studio. Keep your password private. You are responsible for what happens in your account."],
  ["What you may create", "Do not use AI Studio to break the law, deceive people, sexualise minors, harass anyone, or copy work, brands or likenesses you have no right to use. We can suspend accounts that do."],
  ["Your content", "You keep your rights in what you upload. You give us permission to process it only so that we can provide the service, which includes sending it to the AI provider you select."],
  ["AI output", "Results can be wrong or similar to other people's results. Check them before you publish, especially claims, prices and likenesses."],
  ["Credits and payment", "The credit cost of a job is shown before you confirm it. Credits held for a job that fails are returned. Paid plans will state their price, renewal and refund terms at checkout."],
  ["Ending your account", "You can stop using AI Studio at any time. We can end accounts that break these terms."],
];
export default function Page() { return <LegalPage title="Terms" sections={sections} />; }
