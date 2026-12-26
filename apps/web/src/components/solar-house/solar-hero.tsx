import { getMessages } from "@/lib/language";
import { SolarHouse } from "./solar-house";
import styles from "./solar-hero.module.css";

/** The top of the front page, with the 3D solar house. */
export async function SolarHero() {
  const { tagline, hero, getQuote, solarHouse } = await getMessages();
  return (
    <section className={styles.hero}>
      <div className={styles.content}>
        <h1>{tagline}</h1>
        <p>{hero.text}</p>
        <div className={styles.actions}>
          <a className="button" href="#quote">
            {getQuote}
          </a>
          <a className={`button ${styles.secondary}`} href="#projects">
            {hero.projects}
          </a>
        </div>
      </div>
      <SolarHouse text={solarHouse} />
    </section>
  );
}
