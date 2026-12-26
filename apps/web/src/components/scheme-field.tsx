import type { BillingScheme, Messages } from "@dt-energy/shared";
import styles from "./calculator.module.css";

type Text = Messages["billCalculator"];

/** Which customers have which billing schemes. */
const schemes: Record<keyof Text["customers"], readonly BillingScheme[]> = {
  homes: ["DOMESTIC", "DOMESTIC_TIME"],
  businesses: ["GENERAL_1", "GENERAL_2", "GENERAL_3"],
  hotels: ["HOTEL_1", "HOTEL_2", "HOTEL_3"],
  industry: ["INDUSTRIAL_1", "INDUSTRIAL_2", "INDUSTRIAL_3"],
  charities: ["RELIGIOUS"],
  government: ["GOVERNMENT_1", "GOVERNMENT_2", "GOVERNMENT_3"],
  farms: ["AGRICULTURE"],
  vehicles: ["EV_CHARGING_1", "EV_CHARGING_2"],
  streets: ["STREET_LIGHTING"],
};

const customers = Object.keys(schemes) as (keyof typeof schemes)[];

export function SchemeField({
  value,
  text,
  onChange,
}: {
  value: BillingScheme;
  text: Text;
  onChange: (value: BillingScheme) => void;
}) {
  return (
    <div className={styles.scheme}>
      <label htmlFor="scheme">{text.scheme}</label>
      <select
        id="scheme"
        aria-describedby="scheme-hint"
        value={value}
        onChange={(event) => onChange(event.target.value as BillingScheme)}
      >
        {customers.map((customer) => (
          <optgroup key={customer} label={text.customers[customer]}>
            {schemes[customer].map((scheme) => (
              <option key={scheme} value={scheme}>
                {text.schemes[scheme]}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <p id="scheme-hint" className={styles.note}>
        {text.schemeHint}
      </p>
    </div>
  );
}
