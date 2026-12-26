"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  checkSystem,
  fill,
  formatDate,
  lastFullDay,
  lastWholeMonth,
  validateSolarOutput,
  type District,
  type FieldErrors,
  type Messages,
  type SolarOutputField,
} from "@dt-energy/shared";
import { fetchSunshine, wakeBackend } from "@/lib/api";
import { formatQuantity } from "@/lib/numbers";
import calculatorStyles from "./calculator.module.css";
import { focusFirstError, FormField } from "./form";
import type { FormText } from "./form-text";
import { NumberInput } from "./number-field";
import { Excerpt, PictureField, type Picture } from "./picture-field";
import { QuotePanel } from "./quote-panel";
import { SolarCheckResult, type CheckedSystem } from "./solar-check-result";
import styles from "./solar-check.module.css";

type Values = Record<SolarOutputField, string>;

const emptyValues: Values = { capacityKw: "", units: "", from: "", to: "", district: "" };

const neverChanges = () => () => {};

export function SolarCheck({
  districts,
  text,
  dates,
  quoteTitle,
  formText,
}: {
  districts: readonly District[];
  text: Messages["solarCheck"];
  dates: Messages["dates"];
  quoteTitle: string;
  formText: FormText;
}) {
  // The page is built in advance, so the day is known only in the browser.
  const lastDay = useSyncExternalStore(
    neverChanges,
    () => lastFullDay(),
    () => undefined,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [changes, setChanges] = useState<Partial<Values>>({});
  const [picture, setPicture] = useState<Picture>();
  const [errors, setErrors] = useState<FieldErrors<SolarOutputField>>({});
  /** Without a system while the weather is on its way. */
  const [check, setCheck] = useState<{ system?: CheckedSystem }>();
  const [quoteMessage, setQuoteMessage] = useState<string>();

  const values: Values = { ...emptyValues, ...(lastDay && lastWholeMonth(lastDay)), ...changes };
  const isWaiting = check !== undefined && !check.system;
  const errorText = (field: SolarOutputField) => {
    const error = errors[field];
    return error && formText.errors[error];
  };

  useEffect(
    () => () => {
      if (picture) URL.revokeObjectURL(picture.url);
    },
    [picture],
  );

  function change(next: Partial<Values>) {
    setChanges((current) => ({ ...current, ...next }));
    // A new date can also solve the error of the other date.
    const solved = "from" in next || "to" in next ? { from: "", to: "", ...next } : next;
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(solved).map((field) => [field, undefined])),
    }));
    setCheck(undefined);
  }

  function fillIn(read?: Picture) {
    setPicture(read);
    if (!read) return;
    const { capacityKw, units, period } = read;
    change({
      ...(capacityKw && { capacityKw: String(capacityKw.value) }),
      ...(units && { units: String(units.value) }),
      ...period?.value,
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = validateSolarOutput(values, lastFullDay());
    if (!result.ok) {
      setErrors(result.errors);
      setCheck(undefined);
      focusFirstError(formRef, result.errors);
      return;
    }
    setErrors({});
    const waiting = {};
    setCheck(waiting);
    // Without an answer, the check says so when the weather could be the reason.
    const sunshine = await fetchSunshine(result.data).catch(() => []);
    const system = { ...result.data, ...checkSystem(result.data, sunshine) };
    // The customer may have changed a field in the meantime.
    setCheck((current) => (current === waiting ? { system } : current));
  }

  function ask({ capacityKw, units, district, from, to, daily }: CheckedSystem) {
    setQuoteMessage(
      fill(text.askMessage, {
        size: formatQuantity(capacityKw),
        district: text.districts[district],
        units: formatQuantity(units),
        from: formatDate(from, dates),
        to: formatDate(to, dates),
        daily: formatQuantity(daily.made),
        lowest: formatQuantity(daily.lowest),
      }),
    );
  }

  return (
    <div className={calculatorStyles.layout}>
      <form
        ref={formRef}
        className={styles.form}
        onFocus={wakeBackend}
        onSubmit={handleSubmit}
        noValidate
      >
        <PictureField text={text} optional={formText.optional} onRead={fillIn} />

        <FormField
          id="check-size"
          label={text.size}
          hint={text.sizeHint}
          error={errorText("capacityKw")}
          wide
        >
          {(control) => (
            <>
              <NumberInput
                {...control}
                name="capacityKw"
                value={values.capacityKw}
                limit={10_000}
                decimals
                onChange={(capacityKw) => change({ capacityKw })}
              />
              <Excerpt picture={picture} box={picture?.capacityKw?.box} label={text.excerpt} />
            </>
          )}
        </FormField>

        {(["from", "to"] as const).map((field) => (
          <FormField key={field} id={`check-${field}`} label={text[field]} error={errorText(field)}>
            {(control) => (
              <>
                <input
                  {...control}
                  aria-describedby={`${control["aria-describedby"] ?? ""} check-dates-hint`}
                  type="date"
                  name={field}
                  max={lastDay}
                  value={values[field]}
                  onChange={(event) => change({ [field]: event.target.value })}
                />
                {field === "from" && (
                  <Excerpt picture={picture} box={picture?.period?.box} label={text.excerpt} />
                )}
              </>
            )}
          </FormField>
        ))}
        <p id="check-dates-hint" className={styles.datesHint}>
          {text.datesHint}
        </p>

        <FormField
          id="check-units"
          label={text.units}
          hint={text.unitsHint}
          error={errorText("units")}
          wide
        >
          {(control) => (
            <>
              <NumberInput
                {...control}
                name="units"
                value={values.units}
                limit={100_000_000}
                decimals
                onChange={(units) => change({ units })}
              />
              <Excerpt picture={picture} box={picture?.units?.box} label={text.excerpt} />
            </>
          )}
        </FormField>

        <FormField
          id="check-district"
          label={text.district}
          hint={text.districtHint}
          error={errorText("district")}
          wide
        >
          {(control) => (
            <select
              {...control}
              name="district"
              value={values.district}
              onChange={(event) => change({ district: event.target.value })}
            >
              <option value="" disabled>
                {text.chooseDistrict}
              </option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {text.districts[district]}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <button type="submit" className="button" disabled={isWaiting}>
          {isWaiting ? text.checking : text.button}
        </button>
      </form>

      <SolarCheckResult system={check?.system} text={text} onAsk={ask} />

      {quoteMessage && (
        <QuotePanel
          key={quoteMessage}
          title={quoteTitle}
          text={formText}
          message={quoteMessage}
          submitLabel={text.send}
        />
      )}
    </div>
  );
}
