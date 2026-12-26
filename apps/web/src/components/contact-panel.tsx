import type { ComponentProps, ReactNode } from "react";
import { Mail, Phone } from "lucide-react";
import { company } from "@dt-energy/shared";
import { ContactLink } from "./contact-link";
import styles from "./contact-panel.module.css";
import type { FormText } from "./form-text";
import { WhatsAppIcon } from "./social-icons";

/** Takes the place of the quote form while the website has no backend to send it to. */
export function QuoteContact({ text, message }: { text: FormText; message?: string }) {
  const { quoteText, readyText, quoteSubject, quoteMessage } = text.withoutBackend;
  const { whatsApp, phone, email } = contactLinks(
    text,
    quoteSubject,
    [message ?? quoteMessage, "", `${text.name}: `, `${text.address}: `].join("\n"),
  );
  return (
    <ContactPanel intro={message ? readyText : quoteText} links={[whatsApp, phone, email]}>
      {message && <blockquote className={styles.message}>{message}</blockquote>}
    </ContactPanel>
  );
}

/** Takes the place of the job application form. */
export function JobContact({ text }: { text: FormText }) {
  const { jobText, jobSubject } = text.withoutBackend;
  const details = [text.position, text.name, text.phone, text.availability];
  const { whatsApp, phone, email } = contactLinks(
    text,
    jobSubject,
    [jobSubject, "", ...details.map((label) => `${label}${label.endsWith("?") ? "" : ":"} `)].join(
      "\n",
    ),
  );
  return <ContactPanel intro={jobText} links={[email, whatsApp, phone]} />;
}

/** WhatsApp and the email open with the message already written. */
function contactLinks({ contactPage }: FormText, subject: string, message: string) {
  const { phone, email, whatsappUrl } = company;
  const body = encodeURIComponent(message.replaceAll("\n", "\r\n"));
  return {
    whatsApp: {
      icon: WhatsAppIcon,
      label: "WhatsApp",
      text: contactPage.whatsApp,
      href: `${whatsappUrl}?text=${encodeURIComponent(message)}`,
    },
    phone: { icon: Phone, label: contactPage.phone, text: phone.label, href: phone.href },
    email: {
      icon: Mail,
      label: contactPage.email,
      text: email.label,
      href: `${email.href}?subject=${encodeURIComponent(subject)}&body=${body}`,
    },
  };
}

function ContactPanel({
  intro,
  links,
  children,
}: {
  intro: string;
  links: ComponentProps<typeof ContactLink>[];
  children?: ReactNode;
}) {
  return (
    <div className={styles.panel}>
      <p>{intro}</p>
      {children}
      <address className={styles.links}>
        {links.map((link) => (
          <ContactLink key={link.label} {...link} />
        ))}
      </address>
    </div>
  );
}
