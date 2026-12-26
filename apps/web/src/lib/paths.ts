import type { Language, Messages } from "@dt-energy/shared";

export type PageId = keyof Messages["pages"];

export const pagePaths: Record<PageId, string> = {
  home: "/",
  products: "/products",
  services: "/services",
  projects: "/projects",
  billCalculator: "/bill-calculator",
  calculator: "/solar-calculator",
  solarCheck: "/solar-check",
  careers: "/careers",
  contact: "/contact",
  partners: "/partners",
};

/** The address of a page. English has no prefix: /products, /ta/products. */
export function pathTo(page: PageId, language: Language): string {
  const path = pagePaths[page];
  if (language === "en") return path;
  return `/${language}${path === "/" ? "" : path}`;
}

/** The page behind an address, in any language. */
export function pageAt(pathname: string): PageId | undefined {
  const path = pathname.replace(/^\/(en|ta|si)(?=\/|$)/, "") || "/";
  return (Object.keys(pagePaths) as PageId[]).find((page) => pagePaths[page] === path);
}
