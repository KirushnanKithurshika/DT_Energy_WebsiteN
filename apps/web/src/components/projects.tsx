import Link from "next/link";
import { fill, messages, projects } from "@dt-energy/shared";
import { getLanguage } from "@/lib/language";
import { pathTo } from "@/lib/paths";
import { ProjectGallery } from "./project-gallery";
import { ProjectOutput } from "./project-output";
import styles from "./projects.module.css";

export async function Projects() {
  const language = await getLanguage();
  const text = messages[language];
  return (
    <section className={styles.section} id="projects">
      <div className="container">
        <h2>{text.projectsPage.homeTitle}</h2>
        <p className={styles.intro}>{text.projectsPage.homeText}</p>
        <ul className={styles.grid}>
          {projects.map(({ id, capacityKw, monthlyUnits, photos }) => {
            const { city, photos: photoTexts } = text.projects[id];
            return (
              <li key={id}>
                <ProjectGallery
                  label={fill(text.projectsPage.photosOf, { city })}
                  photoLabel={text.projectsPage.showPhoto}
                  photos={photos.map((file, index) => ({ file, alt: photoTexts[index] }))}
                />
                <h3>{fill(text.projectsPage.name, { size: capacityKw, city })}</h3>
                <ProjectOutput units={monthlyUnits} />
              </li>
            );
          })}
        </ul>
        <Link className={`button ${styles.more}`} href={pathTo("projects", language)}>
          {text.projectsPage.allPhotos}
        </Link>
      </div>
    </section>
  );
}
