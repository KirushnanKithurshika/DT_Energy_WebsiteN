import { messages } from "@dt-energy/shared";
import { JobContact } from "@/components/contact-panel";
import { getFormText } from "@/components/form-text";
import { JobApplicationForm } from "@/components/job-application-form";
import { OpenPositions } from "@/components/open-positions";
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
      <PageHero title={careersPage.title} image="/images/pages/careers.webp" bright />
      <div className={`container ${styles.content}`}>
        <p className={styles.lead}>
          {careersPage.text} {careersPage.lead}
        </p>
        <OpenPositions text={careersPage} jobs={jobs} />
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
