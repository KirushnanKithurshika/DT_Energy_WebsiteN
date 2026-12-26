import { fill, projects } from "@dt-energy/shared";
import { PageHero } from "@/components/page-hero";
import { PhotoViewer } from "@/components/photo-viewer";
import { ProjectOutput } from "@/components/project-output";
import { QuotePrompt } from "@/components/quote-prompt";
import { getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const generateMetadata = () => pageMetadata("projects");

export default async function ProjectsPage() {
  const text = await getMessages();
  const { title, text: introduction, name, photosOf, promptTitle, promptText } = text.projectsPage;
  const { enlarge, previous, next, close } = text.projectsPage;

  return (
    <>
      <PageHero title={title} text={introduction} image="/images/pages/projects.webp" />
      <div className={`container ${styles.list}`}>
        {projects.map(({ id, capacityKw, monthlyUnits, photos, comment }) => {
          const { city, photos: photoTexts } = text.projects[id];
          return (
            <section key={id} id={id}>
              <div className={styles.heading}>
                <h2>{fill(name, { size: capacityKw, city })}</h2>
                <ProjectOutput units={monthlyUnits} />
              </div>
              <PhotoViewer
                label={fill(photosOf, { city })}
                photos={photos.map((file, index) => ({ file, alt: photoTexts[index] }))}
                text={{ enlarge, previous, next, close }}
              />
              {comment && (
                <figure className={styles.comment}>
                  <blockquote>{comment.text}</blockquote>
                  <figcaption>{comment.name}</figcaption>
                </figure>
              )}
            </section>
          );
        })}
      </div>
      <QuotePrompt title={promptTitle} text={promptText} />
    </>
  );
}
