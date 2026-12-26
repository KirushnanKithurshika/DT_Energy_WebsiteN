import Image from "next/image";
import { getMessages } from "@/lib/language";
import styles from "./about.module.css";

export async function About() {
  const { about } = await getMessages();
  return (
    <section className={styles.section} id="about">
      <div className={`container ${styles.layout}`}>
        <Image
          className={styles.collage}
          src="/images/about-collage.webp"
          alt={about.imageAlt}
          width={1100}
          height={993}
        />
        <div className={styles.text}>
          <h2>{about.title}</h2>
          <p className={styles.lead}>{about.lead}</p>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
