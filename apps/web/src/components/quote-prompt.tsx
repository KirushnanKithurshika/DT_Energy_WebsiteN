import Link from "next/link";
import { company, fill, messages } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { pathTo } from "@/lib/paths";
import { Prompt } from "./prompt";
import styles from "./prompt.module.css";

export async function QuotePrompt({ title, text }: { title: string; text: string }) {
  const language = await getLanguage();
  const { getQuote, quotePrompt } = messages[language];
  return (
    <Prompt title={title} text={text}>
      <Link className={`button ${styles.button}`} href={`${pathTo("contact", language)}#quote`}>
        {getQuote}
      </Link>
      <a className={styles.phone} href={company.phone.href}>
        {fill(quotePrompt.call, { phone: company.phone.label })}
      </a>
    </Prompt>
  );
}
