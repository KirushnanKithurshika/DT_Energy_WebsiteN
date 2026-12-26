import Image from "next/image";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { authorities, company, messages } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { pathTo } from "@/lib/paths";
import { FacebookIcon, WhatsAppIcon } from "./social-icons";
import styles from "./site-footer.module.css";

export async function SiteFooter() {
  const language = await getLanguage();
  const { footer, header, pages, tagline } = messages[language];
  const partnerEmail = `${company.email.href}?subject=${encodeURIComponent(footer.partnerEmailSubject)}&body=${encodeURIComponent(footer.partnerEmailBody)}`;

  const linkGroups = [
    {
      id: "footer-solutions",
      title: footer.solutionsTitle,
      links: [
        { page: "products", label: header.products },
        { page: "services", label: header.services },
        { page: "billCalculator", label: pages.billCalculator.title },
        { page: "calculator", label: pages.calculator.title },
        { page: "solarCheck", label: pages.solarCheck.title },
      ],
    },
    {
      id: "footer-company",
      title: footer.companyTitle,
      links: [
        { page: "home", label: header.home },
        { page: "projects", label: header.projects },
        { page: "partners", label: pages.partners.title },
        { page: "careers", label: header.careers },
        { page: "contact", label: header.contact },
      ],
    },
  ] as const;

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.partner}>
          <div>
            <h2>{footer.partnerTitle}</h2>
            <p>{footer.partnerText}</p>
          </div>
          <div className={styles.partnerActions}>
            <a className={`button ${styles.partnerButton}`} href={partnerEmail}>
              {footer.partnerButton}
            </a>
            <Link href={pathTo("partners", language)}>{footer.partnerLink}</Link>
          </div>
        </div>

        <div className={styles.columns}>
          <div className={styles.brand}>
            <Image src="/images/logo-white.webp" alt={company.name} width={560} height={207} />
            <p>{tagline}</p>
            <div className={styles.social}>
              <a href={company.facebookUrl} aria-label="Facebook">
                <FacebookIcon />
              </a>
              <a href={company.whatsappUrl} aria-label="WhatsApp">
                <WhatsAppIcon />
              </a>
            </div>
          </div>

          {linkGroups.map(({ id, title, links }) => (
            <nav key={id} aria-labelledby={id}>
              <h3 id={id}>{title}</h3>
              <ul className={styles.links}>
                {links.map(({ page, label }) => (
                  <li key={page}>
                    <Link href={pathTo(page, language)}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className={styles.contact}>
            <div>
              <h3>{footer.contactTitle}</h3>
              <address className={styles.links}>
                <a href={company.phone.href}>
                  <Phone size={18} aria-hidden="true" />
                  {company.phone.label}
                </a>
                <a href={company.email.href}>
                  <Mail size={18} aria-hidden="true" />
                  {company.email.label}
                </a>
              </address>
            </div>
            <div>
              <h3>{footer.authorizedTitle}</h3>
              <ul className={styles.authorities}>
                {authorities.map(({ name, logo }) => (
                  <li key={name}>
                    <Image src={`/images/authorities/${logo}`} alt={name} width={60} height={60} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <p className={styles.legal}>
          © {company.legalName}. {footer.rights}
        </p>
      </div>
    </footer>
  );
}
