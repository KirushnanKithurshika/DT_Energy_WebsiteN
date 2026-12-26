import { formatNumber } from "@/lib/numbers";
import styles from "./calculator.module.css";

/** The slider covers most homes. Larger amounts can be typed, up to the limit. */
export interface AmountRange {
  slider: { min: number; max: number; step: number };
  limit: number;
}

export function AmountField({
  id,
  label,
  value,
  range,
  onChange,
}: {
  id: string;
  label: string;
  /** Only digits, or empty. */
  value: string;
  range: AmountRange;
  onChange: (value: string) => void;
}) {
  function type(text: string) {
    const digits = text.replace(/\D/g, "");
    if (Number(digits) <= range.limit) onChange(digits);
  }

  return (
    <div className={styles.amount}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value && formatNumber(Number(value))}
        onChange={(event) => type(event.target.value)}
      />
      <input
        type="range"
        aria-label={label}
        {...range.slider}
        value={Number(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
