import type { MetadataRoute } from "next";
import { company, languages } from "@dt-energy/shared";
import { pagePaths, pathTo, type PageId } from "@/lib/paths";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = Object.keys(pagePaths) as PageId[];
  return pages.flatMap((page) => {
    const urls = Object.fromEntries(
      languages.map((language) => [
        language,
        new URL(pathTo(page, language), company.siteUrl).href,
      ]),
    );
    return Object.values(urls).map((url) => ({ url, alternates: { languages: urls } }));
  });
}
