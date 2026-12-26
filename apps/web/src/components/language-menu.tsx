"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";
import { languageNames, languages, type Language } from "@dt-energy/shared";
import { pageAt, pathTo } from "@/lib/paths";
import styles from "./language-menu.module.css";

/** A language symbol that opens links to the same page in each language. */
export function LanguageMenu({
  language,
  label,
  onOpen,
}: {
  language: Language;
  label: string;
  onOpen: () => void;
}) {
  const page = pageAt(usePathname()) ?? "home";
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={menu}
      className={styles.menu}
      onBlur={(event) => {
        // Closes when the Tab key moves past the last language.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-controls="language-menu"
        aria-label={label}
        onClick={() => {
          if (!open) onOpen();
          setOpen(!open);
        }}
      >
        <Languages size={21} aria-hidden="true" />
      </button>
      <nav id="language-menu" className={styles.list} data-open={open} aria-label={label}>
        {languages.map((other) => (
          <Link
            key={other}
            href={pathTo(page, other)}
            hrefLang={other}
            lang={other}
            aria-current={other === language ? "true" : undefined}
            onClick={() => setOpen(false)}
          >
            {languageNames[other]}
            {other === language && <Check size={18} aria-hidden="true" />}
          </Link>
        ))}
      </nav>
    </div>
  );
}
