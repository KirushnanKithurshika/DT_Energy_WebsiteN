import type { ReactNode } from "react";
import styles from "./prompt.module.css";

/** A wide blue panel that suggests what to do next. */
export function Prompt({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <div className={styles.panel}>
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <div className={styles.actions}>{children}</div>
      </div>
    </section>
  );
}
