import type { Metadata } from "next";
import { connection } from "next/server";
import { PlansSection } from "@/components/billing/plans-section";
import { Faq } from "@/components/marketing/faq";
import { PageIntro, Section } from "@/components/marketing/section";

export const metadata: Metadata = { title: "Pricing" };

export default async function Page() {
  await connection();
  return (
    <>
      <PageIntro title="Start free, pay when you publish more"><p>Credits work across every tool. Pay in rupees or dollars.</p></PageIntro>
      <Section className="sm:pt-16"><PlansSection /></Section>
      <Section title="Questions"><Faq /></Section>
    </>
  );
}
