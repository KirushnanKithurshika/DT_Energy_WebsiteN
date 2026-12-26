import type { Project } from "@dt-energy/shared";
import { getMessages } from "@/lib/language";
import { formatNumber } from "@/lib/numbers";
import styles from "./project-output.module.css";

/** What a system generates in a month, with the figure in large type. */
export async function ProjectOutput({ units }: { units: NonNullable<Project["monthlyUnits"]> }) {
  const { projectsPage } = await getMessages();
  const [before, after] = projectsPage.monthlyUnits.split("{units}");
  return (
    <p className={styles.output}>
      {before}
      <strong>
        {formatNumber(units.min)}–{formatNumber(units.max)}
      </strong>
      {after}
    </p>
  );
}
