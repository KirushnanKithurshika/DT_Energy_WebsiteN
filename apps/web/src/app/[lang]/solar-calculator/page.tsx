import { fill, solarRates, sunHours, unitsPerKw } from "@dt-energy/shared";
import { CalculatorPage } from "@/components/calculator-page";
import { getFormText } from "@/components/form-text";
import { SolarCalculator } from "@/components/solar-calculator";
import { getMessages } from "@/lib/language";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("calculator");

export default async function SolarCalculatorPage() {
  const { calculator, electricityRates, dates } = await getMessages();
  const [small, large] = solarRates;
  const facts = {
    sunHours,
    unitsPerKw,
    smallKw: small.upToKw,
    smallRate: small.rate,
    largeKw: large.upToKw,
    largeRate: large.rate,
  };

  return (
    <CalculatorPage
      page="calculator"
      text={calculator.text}
      method={calculator.method.map((step) => fill(step, facts))}
    >
      <SolarCalculator
        text={calculator}
        ratesText={{ electricityRates, dates }}
        formText={await getFormText()}
      />
    </CalculatorPage>
  );
}
