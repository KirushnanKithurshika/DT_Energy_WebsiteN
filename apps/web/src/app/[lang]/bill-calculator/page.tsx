import { fill, messages, sunHours } from "@dt-energy/shared";
import { BillCalculator } from "@/components/bill-calculator";
import { CalculatorPage } from "@/components/calculator-page";
import { getFormText } from "@/components/form-text";
import { getLanguage } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";
import { pathTo } from "@/lib/paths";

export const generateMetadata = () => pageMetadata("billCalculator");

export default async function BillCalculatorPage() {
  const language = await getLanguage();
  const { billPdf, billCalculator, calculator, electricityRates, dates, contactPage } =
    messages[language];

  return (
    <CalculatorPage
      page="billCalculator"
      text={billCalculator.text}
      method={billCalculator.method.map((step) => fill(step, { sunHours }))}
    >
      <BillCalculator
        text={billCalculator}
        solarText={calculator}
        ratesText={{ electricityRates, dates }}
        pdfText={{ billPdf, billCalculator, calculator, electricityRates, dates, contactPage }}
        formText={await getFormText()}
        solarCalculator={pathTo("calculator", language)}
      />
    </CalculatorPage>
  );
}
