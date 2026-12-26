import { lang } from "next/root-params";
import { messages, type Language, type Messages } from "@dt-energy/shared";

/** The language of the page being built. English pages have no language in their address. */
export async function getLanguage(): Promise<Language> {
  return ((await lang()) ?? "en") as Language;
}

export async function getMessages(): Promise<Messages> {
  return messages[await getLanguage()];
}
