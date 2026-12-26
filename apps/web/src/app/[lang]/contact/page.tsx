import { Mail, MapPin, Phone } from "lucide-react";
import { company } from "@dt-energy/shared";
import { PageHero } from "@/components/page-hero";
import { Quote } from "@/components/quote";
import { WhatsAppIcon } from "@/components/social-icons";
import { getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const generateMetadata = () => pageMetadata("contact");

const address = `${company.address.street}, ${company.address.city}`;
const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export default async function ContactPage() {
  const { pages, contactPage } = await getMessages();
  const { phone, email, whatsappUrl } = company;
  const contacts = [
    { icon: Phone, label: contactPage.phone, text: phone.label, href: phone.href },
    { icon: WhatsAppIcon, label: "WhatsApp", text: contactPage.whatsApp, href: whatsappUrl },
    { icon: Mail, label: contactPage.email, text: email.label, href: email.href },
    { icon: MapPin, label: contactPage.address, text: address, href: mapUrl },
  ];

  return (
    <>
      <PageHero
        title={pages.contact.title}
        text={contactPage.text}
        image="/images/pages/contact.webp"
      />
      <address className={`container ${styles.contacts}`}>
        {contacts.map(({ icon: Icon, label, text, href }) => (
          <a key={label} href={href}>
            <span className={styles.icon} aria-hidden="true">
              <Icon size={22} />
            </span>
            <span>
              <strong>{label}</strong>
              {text}
            </span>
          </a>
        ))}
      </address>
      <div className={styles.quote}>
        <Quote />
      </div>
    </>
  );
}
