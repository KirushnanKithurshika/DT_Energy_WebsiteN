import { jobIds, messages } from "@dt-energy/shared";
import { JobContact } from "@/components/contact-panel";
import { getFormText } from "@/components/form-text";
import { JobApplicationForm } from "@/components/job-application-form";
import { PageHero } from "@/components/page-hero";
import { hasBackend } from "@/lib/api";
import { getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const generateMetadata = () => pageMetadata("careers");

export default async function CareersPage() {
  const { careersPage, jobs } = await getMessages();
  const formText = await getFormText();
  return (
    <>
      <PageHero
        title={careersPage.title}
        text={careersPage.text}
        image="/images/pages/careers.webp"
      />
      <div className={`container ${styles.layout}`}>
        <section className={styles.openings}>
          <p className={styles.lead}>{careersPage.lead}</p>
          <h2>{careersPage.openPositions}</h2>
          {jobIds.map((id) => (
            <article key={id} className={styles.job}>
              <h3>{jobs[id].title}</h3>
              <p>
                {jobs[id].type}, {jobs[id].location}
              </p>
              <dl>
                {jobs[id].requirements.map((requirement) => (
                  <div key={requirement.title}>
                    <dt>{requirement.title}</dt>
                    <dd>{requirement.text}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </section>
        <section id="apply" className={styles.apply}>
          <h2>{careersPage.applyTitle}</h2>
          {hasBackend ? (
            <JobApplicationForm text={formText} jobs={jobs} englishJobs={messages.en.jobs} />
          ) : (
            <JobContact text={formText} />
          )}
        </section>
      </div>
    </>
  );
}
