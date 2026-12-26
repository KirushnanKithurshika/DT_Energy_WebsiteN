import { company } from "@dt-energy/shared";

/** A sentence with links in place of {phone} and {whatsapp}, wherever the language puts them. */
export function ContactSentence({ text, whatsAppText }: { text: string; whatsAppText: string }) {
  return text.split(/(\{phone\}|\{whatsapp\})/).map((part, index) => {
    if (part === "{phone}") {
      return (
        <a key={index} href={company.phone.href}>
          {company.phone.label}
        </a>
      );
    }
    if (part === "{whatsapp}") {
      return (
        <a key={index} href={company.whatsappUrl}>
          {whatsAppText}
        </a>
      );
    }
    return part;
  });
}
