import { About } from "@/components/about";
import { CalculatorPrompt } from "@/components/calculator-prompt";
import { OldLinkRedirect } from "@/components/old-link-redirect";
import { Partners } from "@/components/partners";
import { Projects } from "@/components/projects";
import { Quote } from "@/components/quote";
import { Services } from "@/components/services";
import { SolarHero } from "@/components/solar-house/solar-hero";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const generateMetadata = () => pageMetadata("home");

export default function HomePage() {
  return (
    <>
      <OldLinkRedirect />
      <SolarHero />
      <About />
      <Services />
      <div className={styles.calculator}>
        <CalculatorPrompt />
      </div>
      <Projects />
      <Quote />
      <Partners />
    </>
  );
}
