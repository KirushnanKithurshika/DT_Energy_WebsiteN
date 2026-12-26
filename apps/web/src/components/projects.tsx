import Link from "next/link";
import { describeProject, fill, messages, projects } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { formatNumber } from "@/lib/numbers";
import { pathTo } from "@/lib/paths";
import { PhotoViewer } from "./photo-viewer";
import { ProjectCards } from "./project-cards";
import styles from "./projects.module.css";

export async function Projects() {
  const language = await getLanguage();
  const text = messages[language];
  const { homeTitle, allPhotos, photosOf, card } = text.projectsPage;
  const { enlarge, previous, next, close } = text.projectsPage;

  const cards = projects.map((project) => {
    const { id, monthlyUnits } = project;
    const { name, system, city, completed, photos } = describeProject(project, text);
    const units =
      monthlyUnits && `${formatNumber(monthlyUnits.min)}–${formatNumber(monthlyUnits.max)}`;
    const facts = [
      { label: card.city, value: city },
      { label: card.units, value: units && fill(card.perMonth, { units }) },
      { label: card.completed, value: completed },
    ];
    return {
      id,
      name,
      card: (
        <>
          <PhotoViewer
            squares
            label={fill(photosOf, { name })}
            photos={photos}
            text={{ enlarge, previous, next, close }}
          />
          <div className={styles.details}>
            <h3>{system}</h3>
            <dl>
              {facts.map(
                ({ label, value }) =>
                  value && (
                    <div key={label}>
                      <dt>{label}:</dt> <dd>{value}</dd>
                    </div>
                  ),
              )}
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
