"use client";

import { useState, type ReactNode } from "react";
import styles from "./projects.module.css";

/** The projects beside each other on a wide screen. Otherwise one at a time, chosen by number. */
export function ProjectCards({
  label,
  projects,
}: {
  label: string;
  projects: { id: string; name: string; card: ReactNode }[];
}) {
  const [selected, setSelected] = useState(0);
  return (
    <>
      <div className={styles.numbers} role="group" aria-label={label}>
        {projects.map(({ id, name }, index) => (
          <button
            key={id}
            type="button"
            aria-label={`${index + 1}: ${name}`}
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {index + 1}
          </button>
        ))}
      </div>
      <ul className={styles.cards}>
        {projects.map(({ id, card }, index) => (
          <li key={id} data-selected={index === selected}>
            {card}
          </li>
        ))}
      </ul>
    </>
  );
}
