import Link from "next/link";
import { fill, messages, projects } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { formatNumber } from "@/lib/numbers";
import { pathTo } from "@/lib/paths";
import { PhotoViewer } from "./photo-viewer";
import { ProjectCards } from "./project-cards";
import styles from "./projects.module.css";

export async function Projects() {
  const language = await getLanguage();
  const text = messages[language];
  const { homeTitle, allPhotos, name, photosOf, card } = text.projectsPage;
  const { enlarge, previous, next, close } = text.projectsPage;

  const cards = projects.map(({ id, capacityKw, monthlyUnits, photos }) => {
    const { city, photos: photoTexts } = text.projects[id];
    const units = `${formatNumber(monthlyUnits.min)}–${formatNumber(monthlyUnits.max)}`;
    return {
      id,
      name: fill(name, { size: capacityKw, city }),
      card: (
        <>
          <PhotoViewer
            squares
            label={fill(photosOf, { city })}
            photos={photos.map((file, index) => ({ file, alt: photoTexts[index] }))}
            text={{ enlarge, previous, next, close }}
          />
          <div className={styles.details}>
            <h3>{fill(card.system, { size: capacityKw })}</h3>
            <dl>
              <div>
                <dt>{card.city}:</dt>
                <dd>{city}</dd>
              </div>
              <div>
                <dt>{card.units}:</dt>
                <dd>{fill(card.perMonth, { units })}</dd>
              </div>
            </dl>
            <h4>{card.benefitsTitle}:</h4>
            <ul>
              {card.benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          </div>
        </>
      ),
    };
  });

  return (
    <section className={styles.section} id="projects">
      <div className="container">
        <h2>{homeTitle}</h2>
        <ProjectCards label={homeTitle} projects={cards} />
        <Link className={`button ${styles.more}`} href={pathTo("projects", language)}>
          {allPhotos}
        </Link>
      </div>
    </section>
  );
}
