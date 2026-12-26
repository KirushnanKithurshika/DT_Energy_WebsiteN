import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-sinhala";
import "@fontsource-variable/noto-sans-tamil";
import { company, languages, messages } from "@dt-energy/shared";
import { ContactSentence } from "@/components/contact-sentence";
import { SiteHeader } from "@/components/site-header";
import { pathTo } from "@/lib/paths";
import { colorVariables } from "@/lib/theme";
import "./globals.css";
import styles from "./global-not-found.module.css";

const { notFound, messageOnWhatsApp, header } = messages.en;

export const metadata: Metadata = { title: `${notFound.title} | ${company.name}` };

/** Shown for every unknown address. No layout applies to it, so it is a complete page. */
export default function GlobalNotFound() {
  return (
    <html lang="en" style={colorVariables}>
      <body>
        <SiteHeader language="en" text={header} />
        <main className={`container ${styles.section}`}>
          <h1>{notFound.title}</h1>
          <p>
            <ContactSentence text={notFound.text} whatsAppText={messageOnWhatsApp} />
          </p>
          <div className={styles.links}>
            {languages.map((language) => (
              <Link
                key={language}
                className="button"
                href={pathTo("home", language)}
                lang={language}
              >
                {messages[language].notFound.button}
              </Link>
            ))}
          </div>
        </main>
      </body>
    </html>
  );
}
