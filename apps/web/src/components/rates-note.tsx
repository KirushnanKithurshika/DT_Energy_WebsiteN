import { fill, formatDate, type ElectricityRates, type Messages } from "@dt-energy/shared";
import styles from "./calculator.module.css";

export type RatesText = Pick<Messages, "electricityRates" | "dates">;

/** Says how old the rates are, and whether there can be newer ones. */
export function RatesNote({
  rates,
  failed,
  text: { electricityRates, dates },
}: {
  rates: ElectricityRates;
  failed: boolean;
  text: RatesText;
}) {
  return (
    <p className={styles.note}>
      {fill(electricityRates.from, { date: formatDate(rates.startsOn, dates) })}
      {failed && ` ${electricityRates.notChecked}`}
    </p>
  );
}
