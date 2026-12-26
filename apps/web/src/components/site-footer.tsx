import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { authorities, company, messages } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { pathTo } from "@/lib/paths";
import { FacebookIcon, WhatsAppIcon } from "./social-icons";
import styles from "./site-footer.module.css";

export async function SiteFooter() {
  const language = await getLanguage();
  const { footer } = messages[language];
  const partnerEmail = `${company.email.href}?subject=${encodeURIComponent(footer.partnerEmailSubject)}&body=${encodeURIComponent(footer.partnerEmailBody)}`;

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.content}`}>
        <div className={styles.partner}>
          <h2>{footer.partnerTitle}</h2>
          <p>{footer.partnerText}</p>
          <div className={styles.partnerActions}>
            <a className={`button ${styles.partnerButton}`} href={partnerEmail}>
              {footer.partnerButton}
            </a>
            <Link className={styles.partnerLink} href={pathTo("partners", language)}>
              {footer.partnerLink}
            </Link>
          </div>
        </div>

        <div className={styles.columns}>
          <div>
            <h3>{footer.contactTitle}</h3>
            <address>
              <span>
                <MapPin size={20} aria-hidden="true" />
                {company.address.street}, {company.address.city}
              </span>
              <a href={company.phone.href}>
                <Phone size={20} aria-hidden="true" />
                {company.phone.label}
              </a>
              <a href={company.email.href}>
                <Mail size={20} aria-hidden="true" />
                {company.email.label}
              </a>
            </address>
          </div>

          <div>
            <h3>{footer.followTitle}</h3>
            <address>
              <a href={company.whatsappUrl}>
                <WhatsAppIcon />
                WhatsApp
              </a>
              <a href={company.facebookUrl}>
                <FacebookIcon />
                Facebook
              </a>
            </address>
          </div>

          <div>
            <h3>{footer.authorizedTitle}</h3>
            <ul className={styles.authorities}>
              {authorities.map(({ name, logo }) => (
                <li key={name}>
                  <Image src={`/images/authorities/${logo}`} alt={name} width={64} height={64} />
                </li>
              ))}
            </ul>
          </div>

          <Image
            className={styles.logo}
            src="/images/logo-white.webp"
            alt={company.name}
            width={560}
            height={207}
          />
        </div>
      </div>
      <p className={styles.legal}>
        © 2024–{new Date().getFullYear()} {company.legalName}. {footer.rights}
      </p>
    </footer>
  );
}
