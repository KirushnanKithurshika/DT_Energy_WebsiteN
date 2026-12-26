import { Mail, MapPin, Phone } from "lucide-react";
import { company } from "@dt-energy/shared";
import { ContactLink } from "@/components/contact-link";
import { PageHero } from "@/components/page-hero";
import { Quote } from "@/components/quote";
import { WhatsAppIcon } from "@/components/social-icons";
import { getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const generateMetadata = () => pageMetadata("contact");

const mapUrl = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${address}, Sri Lanka`)}`;

export default async function ContactPage() {
  const { pages, contactPage } = await getMessages();
  const { phone, email, whatsappUrl } = company;
  const contacts = [
    { icon: Phone, label: contactPage.phone, text: phone.label, href: phone.href },
    { icon: WhatsAppIcon, label: "WhatsApp", text: contactPage.whatsApp, href: whatsappUrl },
    { icon: Mail, label: contactPage.email, text: email.label, href: email.href },
    ...company.offices.map(({ id, street, city }) => {
      const address = `${street}, ${city}`;
      return {
        icon: MapPin,
        label: contactPage.offices[id],
        text: address,
        href: mapUrl(address),
      };
    }),
  ];

  return (
    <>
      <PageHero
        title={pages.contact.title}
        text={contactPage.text}
        image="/images/pages/contact.webp"
      />
      <address className={`container ${styles.contacts}`}>
        {contacts.map((contact) => (
          <ContactLink key={contact.label} {...contact} />
        ))}
      </address>
      <div className={styles.quote}>
        <Quote />
      </div>
    </>
  );
}
