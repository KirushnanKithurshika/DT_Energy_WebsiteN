import type { ComponentProps } from "react";
import { formatTyped } from "@/lib/numbers";
import styles from "./calculator.module.css";

interface NumberProps {
  id: string;
  /** Digits, with a point before any decimals. It can be empty. */
  value: string;
  limit: number;
  decimals?: boolean;
  onChange: (value: string) => void;
}

/** Shows a number with commas, and takes nothing but numbers. */
export function NumberInput({
  value,
  limit,
  decimals = false,
  onChange,
  ...input
}: NumberProps & Omit<ComponentProps<"input">, keyof NumberProps>) {
  function type(text: string) {
    const typed = text.replaceAll(",", "");
    const pattern = decimals ? /^(\d+(\.\d{0,2})?)?$/ : /^\d*$/;
    if (pattern.test(typed) && Number(typed) <= limit) onChange(typed);
  }

  return (
    <input
      {...input}
      type="text"
      inputMode={decimals ? "decimal" : "numeric"}
      autoComplete="off"
      value={formatTyped(value)}
      onChange={(event) => type(event.target.value)}
    />
  );
}

/** A small field for a number that is on the bill. */
export function NumberField({
  label,
  hint,
  ...input
}: NumberProps & { label: string; hint: string }) {
  const { id } = input;
  return (
    <div className={styles.number}>
      <div>
        <label htmlFor={id}>{label}</label>
        <p id={`${id}-hint`} className={styles.note}>
          {hint}
        </p>
      </div>
      <NumberInput {...input} aria-describedby={`${id}-hint`} />
    </div>
  );
}
