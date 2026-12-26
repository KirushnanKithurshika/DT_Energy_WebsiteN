import { describeProject, fill, projects } from "@dt-energy/shared";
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
  const { title, text: introduction, photosOf, promptTitle, promptText } = text.projectsPage;
  const { enlarge, previous, next, close } = text.projectsPage;

  return (
    <>
      <PageHero title={title} text={introduction} image="/images/pages/projects.webp" />
      <div className={`container ${styles.list}`}>
        {projects.map((project) => {
          const { id, monthlyUnits, comment } = project;
          const { name, completed, note, photos } = describeProject(project, text);
          return (
            <section key={id} id={id}>
              <div className={styles.heading}>
                <h2>{name}</h2>
                <div>
                  {monthlyUnits && <ProjectOutput units={monthlyUnits} />}
                  {completed && <p>{fill(text.projectsPage.completed, { month: completed })}</p>}
                </div>
              </div>
              <PhotoViewer
                label={fill(photosOf, { name })}
                photos={photos}
                text={{ enlarge, previous, next, close }}
              />
              {note && <p className={styles.note}>{note}</p>}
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
