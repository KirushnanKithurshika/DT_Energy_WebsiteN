import { company, languageNames, messages } from "@dt-energy/shared";

const [headOffice, ...branches] = company.offices.map(({ id, street, city }) => ({
  id,
  address: {
    "@type": "PostalAddress",
    streetAddress: street,
    addressLocality: city,
    addressCountry: "LK",
  },
}));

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
  address: headOffice.address,
  department: branches.map(({ id, address }) => ({
    "@type": "HomeAndConstructionBusiness",
    name: `${company.name}, ${messages.en.contactPage.offices[id]}`,
    image: `${company.siteUrl}/images/share.jpg`,
    telephone: company.phone.label,
    address,
  })),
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
