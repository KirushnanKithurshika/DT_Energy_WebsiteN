import { company, languageNames } from "@dt-energy/shared";

/** Company details in the format that Google reads (schema.org). */
const data = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${company.siteUrl}/#company`,
  name: company.name,
  legalName: company.legalName,
  url: company.siteUrl,
  logo: `${company.siteUrl}/images/logo.webp`,
  image: `${company.siteUrl}/images/share.jpg`,
  telephone: company.phone.label,
  email: company.email.label,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    addressLocality: company.address.city,
    addressCountry: company.address.countryCode,
  },
  areaServed: { "@type": "Country", name: "Sri Lanka" },
  knowsLanguage: Object.keys(languageNames),
  sameAs: [company.facebookUrl],
};

export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
