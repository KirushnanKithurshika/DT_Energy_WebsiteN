"use client";

import { useState } from "react";
import Link from "next/link";
import {
  billByTime,
  billByUnits,
  countsByTime,
  fill,
  suggestSystem,
  type BillingScheme,
  type ElectricityBill,
  type Messages,
} from "@dt-energy/shared";
import { useElectricityRates } from "@/lib/electricity-rates";
import { formatNumber, formatQuantity, formatRupees } from "@/lib/numbers";
import { AmountField, type AmountRange } from "./amount-field";
import type { BillPdfText } from "./bill-pdf";
import styles from "./calculator.module.css";
import type { FormText } from "./form-text";
import { NumberField } from "./number-field";
import { PdfDownload } from "./pdf-download";
import { QuotePanel } from "./quote-panel";
import { RatesNote, type RatesText } from "./rates-note";
import { SchemeField } from "./scheme-field";

type Text = Messages["billCalculator"];

const homeUnits: AmountRange = { slider: { min: 0, max: 600, step: 1 }, limit: 100_000 };
const otherUnits: AmountRange = { slider: { min: 0, max: 3_000, step: 10 }, limit: 1_000_000 };

const times = ["day", "peak", "offPeak"] as const;

export function BillCalculator({
  text,
  solarText,
  ratesText,
  pdfText,
  formText,
  solarCalculator,
}: {
  text: Text;
  solarText: Messages["calculator"];
  ratesText: RatesText;
  pdfText: BillPdfText;
  formText: FormText;
  /** The address of the solar calculator. It works for homes only. */
  solarCalculator: string;
}) {
  const { rates, failed } = useElectricityRates();
  const [scheme, setScheme] = useState<BillingScheme>("DOMESTIC");
  const [units, setUnits] = useState("120");
  const [days, setDays] = useState("30");
  const [use, setUse] = useState({ day: "", peak: "", offPeak: "" });
  const [demand, setDemand] = useState("");
  const [quoteMessage, setQuoteMessage] = useState<string>();

  const byTime = countsByTime(scheme);
  const chargesDemand = byTime && rates.byTime[scheme].demandCharge > 0;

  let bill: ElectricityBill | undefined;
  if (byTime) {
    if (use.day && use.peak && use.offPeak && (demand || !chargesDemand)) {
      bill = billByTime(
        scheme,
        {
          day: Number(use.day),
          peak: Number(use.peak),
          offPeak: Number(use.offPeak),
          demand: Number(demand),
        },
        rates,
      );
    }
  } else if (units && Number(days) > 0) {
    bill = billByUnits(scheme, Number(units), rates, Number(days));
  }

  const totalUnits = byTime
    ? times.reduce((sum, time) => sum + Number(use[time]), 0)
    : Number(units);
  const system = bill && suggestSystem(totalUnits, byTime ? 30 : Number(days));
  const size = system && formatNumber(system.capacityKw);

  return (
    <div className={styles.layout}>
      <div className={styles.inputs}>
        <SchemeField value={scheme} text={text} onChange={setScheme} />
        {byTime ? (
          <div className={styles.numbers}>
            {times.map((time) => (
              <NumberField
                key={time}
                id={time}
                label={text.use[time]}
                hint={text.useHints[time]}
                value={use[time]}
                limit={9_999_999}
                onChange={(value) => setUse({ ...use, [time]: value })}
              />
            ))}
            {chargesDemand && (
              <NumberField
                id="demand"
                label={text.use.demand}
                hint={text.useHints.demand}
                value={demand}
                limit={99_999}
                decimals
                onChange={setDemand}
              />
            )}
          </div>
        ) : (
          <>
            <AmountField
              id="units"
              label={text.units}
              value={units}
              range={scheme === "DOMESTIC" ? homeUnits : otherUnits}
              onChange={setUnits}
            />
            <NumberField
              id="days"
              label={text.days}
              hint={text.daysHint}
              value={days}
              limit={99}
              onChange={setDays}
            />
          </>
        )}
        <RatesNote rates={rates} failed={failed} text={ratesText} />
      </div>

      <div className={styles.result}>
        <div className={styles.answer} aria-live="polite">
          {bill ? (
            <>
              <h2>{text.result}</h2>
              <p className={styles.size}>
                {fill(text.rupees, { amount: formatNumber(bill.total) })}
              </p>
            </>
          ) : (
            <p>{text.empty}</p>
          )}
        </div>
        {bill && <Breakdown bill={bill} text={text} />}
        <div className={styles.answer} aria-live="polite">
          {bill && size && (
            <>
              <h2>{solarText.result}</h2>
              <p className={styles.size}>{fill(solarText.size, { size })}</p>
              {scheme === "DOMESTIC" ? (
                // Rounded up, so that the solar calculator suggests the same size.
                <Link
                  className="button"
                  href={`${solarCalculator}?units=${Math.ceil((totalUnits * 30) / Number(days))}`}
                >
                  {text.solarButton}
                </Link>
              ) : (
                <button
                  type="button"
                  className="button"
                  onClick={() =>
                    setQuoteMessage(
                      fill(text.quoteMessage, {
                        scheme: text.schemes[scheme],
                        bill: formatNumber(bill.total),
                        units: formatNumber(totalUnits),
                        size,
                      }),
                    )
                  }
                >
                  {solarText.quoteButton}
                </button>
              )}
            </>
          )}
        </div>
        {bill && system && (
          <PdfDownload
            result={{
              scheme,
              units: totalUnits,
              days: byTime ? undefined : Number(days),
              bill,
              system,
              rates,
              ratesFailed: failed,
            }}
            text={pdfText}
            optional={formText.optional}
          />
        )}
      </div>

      {quoteMessage && (
        <QuotePanel
          key={quoteMessage}
          title={solarText.quoteTitle}
          text={formText}
          message={quoteMessage}
        />
      )}
    </div>
  );
}

function Breakdown({ bill, text }: { bill: ElectricityBill; text: Text }) {
  return (
    <table className={styles.breakdown}>
      <thead>
        <tr>
          <th scope="col">{text.columns.units}</th>
          <th scope="col">{text.columns.rate}</th>
          <th scope="col">{text.columns.amount}</th>
        </tr>
      </thead>
      <tbody>
        {bill.lines.map(({ of, quantity, rate, amount }, index) => (
          <tr key={index}>
            <td>
              {of !== "block" && <span className={styles.use}>{text.use[of]}</span>}
              {formatQuantity(quantity)}
            </td>
            <td>{formatRupees(rate)}</td>
            <td>{formatRupees(amount)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" colSpan={2}>
            {text.fixedCharge}
          </th>
          <td>{formatRupees(bill.fixedCharge)}</td>
        </tr>
        <tr>
          <th scope="row" colSpan={2}>
            {text.levy}
          </th>
          <td>{formatRupees(bill.levy)}</td>
        </tr>
        <tr>
          <th scope="row" colSpan={2}>
            {text.total}
          </th>
          <td>{formatRupees(bill.total)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
