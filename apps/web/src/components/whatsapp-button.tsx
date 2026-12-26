import { company } from "@dt-energy/shared";
import { getMessages } from "@/lib/language";
import { WhatsAppIcon } from "./social-icons";
import styles from "./whatsapp-button.module.css";

/** Stays in the corner of every page and opens a chat with a first message already written. */
export async function WhatsAppButton() {
  const { whatsApp } = await getMessages();
  return (
    <a
      className={styles.button}
      href={`${company.whatsappUrl}?text=${encodeURIComponent(whatsApp.message)}`}
      aria-label={whatsApp.button}
    >
      <WhatsAppIcon size={28} />
      <span className={styles.label}>WhatsApp</span>
    </a>
  );
}
