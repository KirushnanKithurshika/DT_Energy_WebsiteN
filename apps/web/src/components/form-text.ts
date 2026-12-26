import type { Messages } from "@dt-energy/shared";
import { getMessages } from "@/lib/language";

/** The text that the forms need in the browser. */
export type FormText = Messages["forms"] &
  Pick<Messages, "errors" | "getQuote" | "messageOnWhatsApp" | "contactPage" | "withoutBackend">;

export async function getFormText(): Promise<FormText> {
  const { forms, errors, getQuote, messageOnWhatsApp, contactPage, withoutBackend } =
    await getMessages();
  return { ...forms, errors, getQuote, messageOnWhatsApp, contactPage, withoutBackend };
}
