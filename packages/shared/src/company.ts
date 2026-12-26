export const company = {
  name: "DT Energy",
  legalName: "Dream Trillions (Pvt) Ltd",
  siteUrl: "https://www.dtenergy.lk",
  phone: { label: "+94 71 333 9203", href: "tel:+94713339203" },
  email: { label: "contact@dtenergy.lk", href: "mailto:contact@dtenergy.lk" },
  /** What each office is called is in messages/, under `contactPage.offices`. */
  offices: [
    { id: "head", street: "324, Havelock Road", city: "Colombo" },
    { id: "trincomalee", street: "28/4, Green Road", city: "Trincomalee" },
  ],
  whatsappUrl: "https://wa.me/94713339203",
  facebookUrl: "https://www.facebook.com/profile.php?id=61565691174954",
} as const;
