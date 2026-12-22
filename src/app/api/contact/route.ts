import { route } from "@/lib/http/route";
import { contactSchema } from "@/lib/validations/auth";
import { sendContactMessage } from "@/services/contact/contact.service";

export const POST = route({ access: "public", schema: contactSchema, limit: "contact" }, async ({ input }) => {
  await sendContactMessage(input);
});
