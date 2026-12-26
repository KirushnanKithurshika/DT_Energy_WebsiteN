import Image from "next/image";
import { equipmentBrands, products } from "@dt-energy/shared";
import { PageHero } from "@/components/page-hero";
import { PartnerLogos } from "@/components/partner-logos";
import { QuotePrompt } from "@/components/quote-prompt";
import { getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const generateMetadata = () => pageMetadata("products");

export default async function ProductsPage() {
  const text = await getMessages();
  return (
    <>
      <PageHero
        title={text.pages.products.title}
        text={text.productsPage.text}
        image="/images/pages/products.webp"
      />
      <ul className={`container ${styles.list}`}>
        {products.map(({ id, image }) => {
          const { title, paragraphs, imageAlt } = text.products[id];
          const brands = equipmentBrands.filter(({ productId }) => productId === id);
          return (
            <li key={id} id={id} className={styles.product}>
              <div className={styles.picture}>
                <Image
                  src={`/images/products/${image.file}`}
                  alt={imageAlt}
                  width={image.width}
                  height={image.height}
                />
              </div>
              <div className={styles.text}>
                <h2>{title}</h2>
                {paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {brands.length > 0 && <PartnerLogos partners={brands} folder="brands" />}
              </div>
            </li>
          );
        })}
      </ul>
      <QuotePrompt title={text.productsPage.promptTitle} text={text.productsPage.promptText} />
    </>
  );
}
