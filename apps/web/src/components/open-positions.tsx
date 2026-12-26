"use client";

import { useState } from "react";
import { jobIds, type Messages } from "@dt-energy/shared";
import styles from "./open-positions.module.css";

type JobId = (typeof jobIds)[number];

/** The jobs in a table. A button shows what each one asks for. */
export function OpenPositions({
  text,
  jobs,
}: {
  text: Messages["careersPage"];
  jobs: Messages["jobs"];
}) {
  const [open, setOpen] = useState<JobId>();
  const { columns } = text;

  return (
    <section className={styles.section}>
      <h2>{text.openPositions}</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{columns.position}</th>
            <th scope="col">{columns.type}</th>
            <th scope="col">{columns.location}</th>
            <th scope="col">{columns.requirements}</th>
          </tr>
        </thead>
        <tbody>
          {jobIds.map((id) => (
            <tr key={id}>
              <th scope="row">{jobs[id].title}</th>
              <td>{jobs[id].type}</td>
              <td>{jobs[id].location}</td>
              <td>
                <button
                  type="button"
                  className={styles.show}
                  aria-expanded={open === id}
                  aria-controls={`${id}-requirements`}
                  aria-label={`${open === id ? text.hide : text.show}: ${jobs[id].title}`}
                  onClick={() => setOpen(open === id ? undefined : id)}
                >
                  {open === id ? text.hide : text.show}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {jobIds.map((id) => (
        <div
          key={id}
          id={`${id}-requirements`}
          className={styles.requirements}
          hidden={open !== id}
        >
          <h3>
            {columns.requirements}: {jobs[id].title}
          </h3>
          <dl>
            {jobs[id].requirements.map((requirement) => (
              <div key={requirement.title}>
                <dt>{requirement.title}</dt>
                <dd>{requirement.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </section>
  );
}
