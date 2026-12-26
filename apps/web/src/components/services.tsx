import Image from "next/image";
import Link from "next/link";
import { messages, services } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { pathTo } from "@/lib/paths";
import styles from "./services.module.css";

export async function Services() {
  const language = await getLanguage();
  const text = messages[language];
  return (
    <section className={styles.section} id="services">
      <div className="container">
        <h2>{text.servicesPage.homeTitle}</h2>
        <ul className={styles.grid}>
          {services.map(({ id, image }) => {
            const { title, description, imageAlt } = text.services[id];
            return (
              <li key={id}>
                <Link className={styles.card} href={`${pathTo("services", language)}#${id}`}>
                  <Image src={`/images/services/${image}`} alt={imageAlt} fill />
                  <h3>{title}</h3>
                  <div className={styles.more}>
                    <span aria-hidden="true">{title} →</span>
                    <p>{description}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
