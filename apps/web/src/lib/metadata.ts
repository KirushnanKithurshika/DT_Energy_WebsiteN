import type { Metadata } from "next";
import { company, languages } from "@dt-energy/shared";
import { getLanguage, getMessages } from "./language";
import { pathTo, type PageId } from "./paths";

/** The title, description and language versions that search engines and shared links show. */
export async function pageMetadata(page: PageId): Promise<Metadata> {
  const language = await getLanguage();
  const { pages, tagline } = await getMessages();
  const { title, description } = pages[page];
  const path = pathTo(page, language);

  return {
    title: page === "home" ? { absolute: `${company.name} | ${title}` } : title,
    description,
    alternates: {
      canonical: path,
      languages: {
        ...Object.fromEntries(languages.map((other) => [other, pathTo(page, other)])),
        "x-default": pathTo(page, "en"),
      },
    },
    openGraph: {
      type: "website",
      siteName: company.name,
      title: page === "home" ? tagline : title,
      description,
      url: path,
      locale: `${language}_LK`,
      images: [{ url: "/images/share.jpg", width: 1200, height: 630 }],
    },
  };
}
