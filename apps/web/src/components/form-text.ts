import type { Messages } from "@dt-energy/shared";
import { getMessages } from "@/lib/language";

/** The text that the forms need in the browser. */
export type FormText = Messages["forms"] &
  Pick<Messages, "errors" | "getQuote" | "messageOnWhatsApp">;

export async function getFormText(): Promise<FormText> {
  const { forms, errors, getQuote, messageOnWhatsApp } = await getMessages();
  return { ...forms, errors, getQuote, messageOnWhatsApp };
}
