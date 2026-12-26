import Image from "next/image";
import type { Partner } from "@dt-energy/shared";
import styles from "./partner-logos.module.css";

interface Props {
  partners: readonly Partner[];
  folder: "brands" | "banks";
}

export function PartnerLogos({ partners, folder }: Props) {
  return (
    <ul className={styles.logos}>
      {partners.map(({ name, logo }) => (
        <li key={name}>
          <Image src={`/images/${folder}/${logo}`} alt={name} fill sizes="210px" />
        </li>
      ))}
    </ul>
  );
}

/** The logos on white cards in front of a photo. */
export function PartnerBand(props: Props) {
  return (
    <div className={styles.band} data-photo={props.folder}>
      <PartnerLogos {...props} />
    </div>
  );
}
