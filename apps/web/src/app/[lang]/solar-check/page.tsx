import { districts } from "@dt-energy/shared";
import { CalculatorPage } from "@/components/calculator-page";
import { getFormText } from "@/components/form-text";
import { SolarCheck } from "@/components/solar-check";
import { getLanguage, getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("solarCheck");

export default async function SolarCheckPage() {
  const { solarCheck, calculator, dates } = await getMessages();
  const alphabet = new Intl.Collator(await getLanguage());

  return (
    <CalculatorPage page="solarCheck" text={solarCheck.text} method={solarCheck.method}>
      <SolarCheck
        districts={districts.toSorted((one, other) =>
          alphabet.compare(solarCheck.districts[one], solarCheck.districts[other]),
        )}
        text={solarCheck}
        dates={dates}
        quoteTitle={calculator.quoteTitle}
        formText={await getFormText()}
      />
    </CalculatorPage>
  );
}
