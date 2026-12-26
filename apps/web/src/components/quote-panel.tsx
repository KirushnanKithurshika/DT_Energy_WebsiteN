"use client";

import { useEffect, useRef } from "react";
import styles from "./calculator.module.css";
import type { FormText } from "./form-text";
import { QuoteForm } from "./quote-form";

/** The form that a calculator opens, with a message about its result. */
export function QuotePanel({
  title,
  text,
  message,
  submitLabel,
}: {
  title: string;
  text: FormText;
  message: string;
  submitLabel?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    ref.current?.scrollIntoView();
    ref.current?.querySelector("input")?.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={ref} className={styles.quote}>
      <h2>{title}</h2>
      <QuoteForm text={text} initialMessage={message} submitLabel={submitLabel} />
    </section>
  );
}
