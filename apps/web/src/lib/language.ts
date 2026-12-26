import { lang } from "next/root-params";
import { messages, type Language, type Messages } from "@dt-energy/shared";
import { hasBackend } from "./api";

/** The language of the page being built. English pages have no language in their address. */
export async function getLanguage(): Promise<Language> {
  return ((await lang()) ?? "en") as Language;
}

export async function getMessages(): Promise<Messages> {
  const text = messages[await getLanguage()];
  return hasBackend ? text : withoutBackend(text);
}

/** Leaves out what the website can't do without the backend: the forms and the real weather. */
function withoutBackend(text: Messages): Messages {
  const { pages, quote, solarCheck } = text;
  const { quoteLead, solarCheck: check } = text.withoutBackend;
  const [levels, sunnyDay, , gridOnly] = solarCheck.method;
  return {
    ...text,
    pages: { ...pages, solarCheck: { ...pages.solarCheck, description: check.description } },
    quote: { ...quote, lead: quoteLead },
    solarCheck: {
      ...solarCheck,
      text: check.text,
      districtHint: check.districtHint,
      verdicts: { ...solarCheck.verdicts, unsure: check.unsure },
      advice: { ...solarCheck.advice, unsure: check.unsureAdvice },
      method: [levels, sunnyDay, check.weatherMethod, gridOnly, check.estimateMethod],
    },
  };
}
