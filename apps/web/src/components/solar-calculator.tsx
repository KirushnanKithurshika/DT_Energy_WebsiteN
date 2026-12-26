"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { billByUnits, fill, suggestSystem, unitsFromBill, type Messages } from "@dt-energy/shared";
import { useElectricityRates } from "@/lib/electricity-rates";
import { formatNumber } from "@/lib/numbers";
import { AmountField, type AmountRange } from "./amount-field";
import styles from "./calculator.module.css";
import type { FormText } from "./form-text";
import { QuotePanel } from "./quote-panel";
import { RatesNote, type RatesText } from "./rates-note";

type InputKind = "bill" | "units";

const ranges: Record<InputKind, AmountRange> = {
  bill: { slider: { min: 1_000, max: 60_000, step: 500 }, limit: 10_000_000 },
  units: { slider: { min: 30, max: 700, step: 10 }, limit: 100_000 },
};

const startValues: Record<InputKind, string> = { bill: "10000", units: "200" };

interface Props {
  text: Messages["calculator"];
  ratesText: RatesText;
  formText: FormText;
}

export function SolarCalculator(props: Props) {
  // The pages are built in advance, so the address is known only in the browser.
  return (
    <Suspense fallback={<Calculator {...props} />}>
      <LinkedCalculator {...props} />
    </Suspense>
  );
}

/** Starts with the home that the bill calculator's link describes: /solar-calculator?units=120 */
function LinkedCalculator(props: Props) {
  const units = useSearchParams().get("units") ?? "";
  return <Calculator {...props} linkedUnits={/^\d{1,6}$/.test(units) ? units : undefined} />;
}

function Calculator({ text, ratesText, formText, linkedUnits }: Props & { linkedUnits?: string }) {
  const { rates, failed } = useElectricityRates();
  const [kind, setKind] = useState<InputKind>(linkedUnits ? "units" : "bill");
  const [value, setValue] = useState(linkedUnits ?? startValues.bill);
  const [quoteMessage, setQuoteMessage] = useState<string>();

  const amount = Number(value);
  const bill = kind === "bill" ? amount : billByUnits("DOMESTIC", amount, rates).total;
  const units = kind === "units" ? amount : unitsFromBill(amount, rates);
  const system = suggestSystem(units);
  const size = system && formatNumber(system.capacityKw);

  function changeKind(next: InputKind) {
    setKind(next);
    // Keeps the same home when switching between rupees and units.
    const same = Math.round(next === "bill" ? bill : units);
    setValue(same > 0 ? String(same) : startValues[next]);
  }

  return (
    <div className={styles.layout}>
      <div className={styles.inputs}>
        <fieldset className={styles.kinds}>
          <legend>{text.question}</legend>
          {(["bill", "units"] as const).map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="kind"
                checked={kind === option}
                onChange={() => changeKind(option)}
              />
              {option === "bill" ? text.byBill : text.byUnits}
            </label>
          ))}
        </fieldset>

        <AmountField
          id="amount"
          label={text[kind]}
          value={value}
          range={ranges[kind]}
          onChange={setValue}
        />
        <div>
          <p className={styles.note}>{text.homesOnly}</p>
          <RatesNote rates={rates} failed={failed} text={ratesText} />
        </div>
      </div>

      <div className={styles.result} aria-live="polite">
        {system && size ? (
          <>
            <h2>{text.result}</h2>
            <p className={styles.size}>{fill(text.size, { size })}</p>
            <dl>
              <Figure
                label={text.use}
                value={fill(text.monthlyUnits, { units: formatNumber(units) })}
              />
              <Figure
                label={text.generate}
                value={fill(text.monthlyUnits, { units: formatNumber(system.monthlyUnits) })}
              />
              <Figure
                label={text.pay}
                value={fill(text.monthlyRupees, { amount: roundRupees(bill) })}
              />
              <Figure
                label={text.earn}
                value={fill(text.monthlyRupees, { amount: roundRupees(system.monthlyIncome) })}
              />
              {system.cost && (
                <>
                  <Figure
                    label={text.cost}
                    value={fill(text.rupees, { amount: formatNumber(system.cost.price) })}
                  />
                  <Figure
                    label={text.payback}
                    value={fill(text.years, { years: system.cost.paybackYears.toFixed(1) })}
                  />
                </>
              )}
            </dl>
            {!system.cost && <p>{text.noPrice}</p>}
            <button
              type="button"
              className="button"
              onClick={() =>
                setQuoteMessage(fill(text.quoteMessage, { bill: formatNumber(bill), size }))
              }
            >
              {text.quoteButton}
            </button>
          </>
        ) : (
          <p>{text.empty}</p>
        )}
      </div>

      {quoteMessage && (
        <QuotePanel
          key={quoteMessage}
          title={text.quoteTitle}
          text={formText}
          message={quoteMessage}
        />
      )}
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** The figures are estimates, so they are rounded to the nearest hundred rupees. */
function roundRupees(amount: number): string {
  return formatNumber(Math.round(amount / 100) * 100);
}
