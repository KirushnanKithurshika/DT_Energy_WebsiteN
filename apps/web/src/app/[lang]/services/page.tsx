import Image from "next/image";
import { banks, services, systemTypes } from "@dt-energy/shared";
import { PageHero } from "@/components/page-hero";
import { PartnerBand } from "@/components/partner-logos";
import { QuotePrompt } from "@/components/quote-prompt";
import { getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const generateMetadata = () => pageMetadata("services");

export default async function ServicesPage() {
  const text = await getMessages();
  return (
    <>
      <PageHero
        title={text.pages.services.title}
        text={text.servicesPage.text}
        image="/images/pages/services.webp"
      />
      <nav className={`container ${styles.jump}`} aria-label={text.servicesPage.onThisPage}>
        {services.map(({ id }) => (
          <a key={id} href={`#${id}`}>
            {text.services[id].title}
          </a>
        ))}
      </nav>
      {services.map((service) => (
        <ServiceSection key={service.id} {...service} />
      ))}
      <QuotePrompt title={text.servicesPage.promptTitle} text={text.servicesPage.promptText} />
    </>
  );
}

async function ServiceSection({ id, image }: (typeof services)[number]) {
  const text = await getMessages();
  const { title, introduction, points, imageAlt } = text.services[id];
  // The consultation points happen in order, so they get numbers.
  const PointList = id === "consultation" ? "ol" : "ul";

  return (
    <section id={id} className={styles.section}>
      <div className="container">
        <div className={styles.intro}>
          <div className={styles.picture}>
            <Image src={`/images/services/${image}`} alt={imageAlt} fill />
          </div>
          <div>
            <h2>{title}</h2>
            <p>{introduction}</p>
          </div>
        </div>

        {id === "solar-installation" && <SystemTypes />}

        <PointList className={styles.points} data-columns={points.length > 3 ? 4 : 3}>
          {points.map((point) => (
            <li key={point.title}>
              <h3>{point.title}</h3>
              <p>{point.text}</p>
            </li>
          ))}
        </PointList>

        {id === "financing" && (
          <div className={styles.banks}>
            <h3>{text.servicesPage.banksTitle}</h3>
            <PartnerBand partners={banks} folder="banks" />
          </div>
        )}
      </div>
    </section>
  );
}

async function SystemTypes() {
  const text = await getMessages();
  return (
    <ul className={styles.systems}>
      {systemTypes.map(({ id, diagram }) => (
        <li key={id}>
          <div className={styles.diagram}>
            <Image
              src={`/images/systems/${diagram.file}`}
              alt={text.systemTypes[id].diagramAlt}
              width={diagram.width}
              height={diagram.height}
            />
          </div>
          <h3>{text.systemTypes[id].title}</h3>
          <p>{text.systemTypes[id].text}</p>
        </li>
      ))}
    </ul>
  );
}
