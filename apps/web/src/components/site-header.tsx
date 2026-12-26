"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { company, fill, type Language, type Messages } from "@dt-energy/shared";
import { pageAt, pathTo } from "@/lib/paths";
import { LanguageMenu } from "./language-menu";
import styles from "./site-header.module.css";

const menuPages = [
  "home",
  "products",
  "services",
  "projects",
  "billCalculator",
  "careers",
  "contact",
] as const;

export function SiteHeader({ language, text }: { language: Language; text: Messages["header"] }) {
  const currentPage = pageAt(usePathname());
  // The menu has one link for all calculators.
  const isCalculator = currentPage === "calculator" || currentPage === "solarCheck";
  const currentLink = isCalculator ? "billCalculator" : currentPage;
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href={pathTo("home", language)} className={styles.logo} onClick={closeMenu}>
          <Image src="/images/logo.webp" alt={text.logo} width={294} height={101} priority />
        </Link>

        <nav id="site-menu" className={styles.nav} data-open={menuOpen} aria-label={text.mainMenu}>
          {menuPages.map((page) => (
            <Link
              key={page}
              href={pathTo(page, language)}
              aria-current={page === currentLink ? "page" : undefined}
              onClick={closeMenu}
            >
              {text[page]}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <LanguageMenu language={language} label={text.language} onOpen={closeMenu} />
          <a
            className={styles.phone}
            href={company.phone.href}
            aria-label={fill(text.call, { phone: company.phone.label })}
          >
            <Phone size={19} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          </a>
          <Link
            className={`button ${styles.quote}`}
            href={`${pathTo(currentPage === "home" ? "home" : "contact", language)}#quote`}
            onClick={closeMenu}
          >
            {text.quote}
          </Link>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? text.closeMenu : text.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
