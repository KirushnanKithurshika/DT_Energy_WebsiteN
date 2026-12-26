import { banks, equipmentBrands, type Partner } from "@dt-energy/shared";
import { getMessages } from "@/lib/language";
import { PartnerLogos } from "./partner-logos";
import styles from "./partners.module.css";

export async function Partners() {
  const { partnersPage } = await getMessages();
  return (
    <section className={styles.section} id="partners">
      <div className={`container ${styles.groups}`}>
        <PartnerGroup
          title={partnersPage.brandsTitle}
          text={partnersPage.brandsText}
          partners={equipmentBrands}
          folder="brands"
        />
        <PartnerGroup
          title={partnersPage.banksTitle}
          text={partnersPage.banksText}
          partners={banks}
          folder="banks"
        />
      </div>
    </section>
  );
}

function PartnerGroup({
  title,
  text,
  partners,
  folder,
}: {
  title: string;
  text: string;
  partners: readonly Partner[];
  folder: "brands" | "banks";
}) {
  return (
    <div className={styles.group}>
      <div className={styles.text}>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <PartnerLogos partners={partners} folder={folder} />
    </div>
  );
}
