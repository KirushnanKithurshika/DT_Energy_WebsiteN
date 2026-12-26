import { PageHero } from "@/components/page-hero";
import { Partners } from "@/components/partners";
import { getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("partners");

export default async function PartnersPage() {
  const { partnersPage } = await getMessages();
  return (
    <>
      <PageHero title={partnersPage.title} text={partnersPage.text} image="/images/hero.webp" />
      <Partners />
    </>
  );
}
