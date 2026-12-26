import type { ComponentType } from "react";
import styles from "./contact-link.module.css";

/** One way to reach the company, with its icon in a circle. */
export function ContactLink({
  icon: Icon,
  label,
  text,
  href,
}: {
  icon: ComponentType<{ size?: number }>;
  label: string;
  text: string;
  href: string;
}) {
  return (
    <a className={styles.link} href={href}>
      <span className={styles.icon} aria-hidden="true">
        <Icon size={22} />
      </span>
      <span className={styles.text}>
        <strong>{label}</strong>
        {text}
      </span>
    </a>
  );
}
