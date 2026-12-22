import type { Metadata } from "next";
import { connection } from "next/server";
import { ContactForm } from "@/components/marketing/contact-form";
import { PageIntro } from "@/components/marketing/section";
import { Alert } from "@/components/ui/alert";
import { isContactAvailable } from "@/services/contact/contact.service";

export const metadata: Metadata = { title: "Contact" };

export default async function Page() {
  await connection();
  return (
    <>
      <PageIntro title="Contact us"><p>Questions, problems or an Enterprise quote.</p></PageIntro>
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6"><div className="max-w-lg">
        {isContactAvailable() ? <ContactForm /> : <Alert tone="warning">The contact form is not connected to an inbox yet.</Alert>}
      </div></div>
    </>
  );
}
