import type { ReactNode } from "react";
import Link from "next/link";
import { messages } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { pathTo } from "@/lib/paths";
import styles from "./calculator-page.module.css";
import { PageHero } from "./page-hero";

const calculators = ["billCalculator", "calculator", "solarCheck"] as const;

/** What the calculators have in common: the photo, the links between them, and how the sums work. */
export async function CalculatorPage({
  page,
  text,
  method,
  children,
}: {
  page: (typeof calculators)[number];
  text: string;
  method: readonly string[];
  children: ReactNode;
}) {
  const language = await getLanguage();
  const { pages, calculator, calculatorTabs } = messages[language];

  return (
    <>
      <PageHero title={pages[page].title} text={text} image="/images/pages/calculator.webp" />
      <div className={`container ${styles.content}`}>
        <div className={styles.calculator}>
          <nav className={styles.tabs} aria-label={calculatorTabs.label}>
            {calculators.map((other) => (
              <Link
                key={other}
                href={pathTo(other, language)}
                aria-current={other === page ? "page" : undefined}
              >
                {calculatorTabs[other]}
              </Link>
            ))}
          </nav>
          {children}
        </div>
        <section className={styles.method}>
          <h2>{calculator.methodTitle}</h2>
          <ul>
            {method.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
