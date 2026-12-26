import Image from "next/image";
import type { Partner } from "@dt-energy/shared";
import styles from "./partner-logos.module.css";

export function PartnerLogos({
  partners,
  folder,
}: {
  partners: readonly Partner[];
  folder: "brands" | "banks";
}) {
  return (
    <ul className={styles.logos}>
      {partners.map(({ name, logo }) => (
        <li key={name}>
          <Image src={`/images/${folder}/${logo}`} alt={name} fill sizes="160px" />
        </li>
      ))}
    </ul>
  );
}
