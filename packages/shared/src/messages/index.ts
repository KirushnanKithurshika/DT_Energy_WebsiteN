import { en } from "./en";
import { si } from "./si";
import { ta } from "./ta";

/** English is the main language. Its text decides which messages the others need. */
export type Messages = Translated<typeof en>;

type Translated<Text> = Text extends string
  ? string
  : { readonly [Key in keyof Text]: Translated<Text[Key]> };

export const languages = ["en", "ta", "si"] as const;
export type Language = (typeof languages)[number];

export const languageNames: Record<Language, string> = {
  en: "English",
  ta: "தமிழ்",
  si: "සිංහල",
};

export const messages: Record<Language, Messages> = { en, ta, si };

/** Puts values into a message: fill("{size} kW", { size: 5 }) gives "5 kW". */
export function fill(message: string, values: Record<string, string | number | undefined>): string {
  return message.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
}

/** Writes 2026-05-11 as "11 May 2026", or the way each language does. */
export function formatDate(date: string, text: Messages["dates"]): string {
  const [year, month, day] = date.split("-").map(Number);
  return fill(text.day, { year, month: text.months[month - 1], day });
}

/** Writes 2026-05 as "May 2026", or the way each language does. */
export function formatMonth(date: string, text: Messages["dates"]): string {
  const [year, month] = date.split("-").map(Number);
  return fill(text.month, { year, month: text.months[month - 1] });
}
