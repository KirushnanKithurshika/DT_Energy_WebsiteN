import Link from "next/link";
import { messages } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { pathTo } from "@/lib/paths";
import { Prompt } from "./prompt";
import styles from "./prompt.module.css";

export async function CalculatorPrompt() {
  const language = await getLanguage();
  const { title, text, button } = messages[language].calculatorPrompt;
  return (
    <Prompt title={title} text={text}>
      <Link className={`button ${styles.button}`} href={pathTo("calculator", language)}>
        {button}
      </Link>
    </Prompt>
  );
}
