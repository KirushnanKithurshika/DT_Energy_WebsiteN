import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-sans-sinhala";
import "@fontsource-variable/noto-sans-tamil";
import { brandColors, company, languages, messages } from "@dt-energy/shared";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StructuredData } from "@/components/structured-data";
import { VisitorStatistics } from "@/components/visitor-statistics";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getLanguage } from "@/lib/language";
import { colorVariables } from "@/lib/theme";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(company.siteUrl),
  title: { default: company.name, template: `%s | ${company.name}` },
};

export const viewport: Viewport = { themeColor: brandColors.purpleDark };

export const dynamicParams = false;

export function generateStaticParams() {
  return languages.filter((lang) => lang !== "en").map((lang) => ({ lang }));
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const language = await getLanguage();
  const { skipToContent, header } = messages[language];

  return (
    <html lang={language} style={colorVariables}>
      <body>
        <a className="skip-link" href="#main">
          {skipToContent}
        </a>
        <SiteHeader language={language} text={header} />
        <main id="main">{children}</main>
        <SiteFooter />
        <WhatsAppButton />
        <StructuredData />
        <VisitorStatistics />
      </body>
    </html>
  );
}
