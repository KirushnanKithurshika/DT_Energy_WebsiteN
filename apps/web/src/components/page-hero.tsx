import Image from "next/image";
import styles from "./page-hero.module.css";

export function PageHero({
  title,
  text,
  image,
  bright = false,
}: {
  title: string;
  text?: string;
  image: string;
  /** For a bright photo with its subject in the middle: the title is centred below it. */
  bright?: boolean;
}) {
  return (
    <section className={styles.hero} data-bright={bright}>
      <Image className={styles.photo} src={image} alt="" width={1300} height={870} priority />
      <div className={`container ${styles.content}`}>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
