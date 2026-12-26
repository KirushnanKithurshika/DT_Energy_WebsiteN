import { Check } from "lucide-react";
import { getMessages } from "@/lib/language";
import { ContactSentence } from "./contact-sentence";
import { QuoteForm } from "./quote-form";
import { getFormText } from "./form-text";
import styles from "./quote.module.css";

export async function Quote() {
  const { quote, messageOnWhatsApp } = await getMessages();
  return (
    <section className={styles.section} id="quote">
      <div className={styles.panel}>
        <div className={styles.text}>
          <h2>{quote.title}</h2>
          <p className={styles.lead}>{quote.lead}</p>
          <ul>
            {quote.benefits.map((benefit) => (
              <li key={benefit}>
                <Check size={20} strokeWidth={3} aria-hidden="true" />
                {benefit}
              </li>
            ))}
          </ul>
          <p>
            <ContactSentence text={quote.questions} whatsAppText={messageOnWhatsApp} />
          </p>
        </div>
        <QuoteForm text={await getFormText()} />
      </div>
    </section>
  );
}
