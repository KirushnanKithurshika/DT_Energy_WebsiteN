"use client";

import { useEffect, useRef } from "react";
import { hasBackend } from "@/lib/api";
import styles from "./calculator.module.css";
import { QuoteContact } from "./contact-panel";
import type { FormText } from "./form-text";
import { QuoteForm } from "./quote-form";

/** What a calculator opens to ask for a quote, with a message about its result. */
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
    ref.current?.querySelector<HTMLElement>("input, a")?.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={ref} className={styles.quote}>
      <h2>{title}</h2>
      {hasBackend ? (
        <QuoteForm text={text} initialMessage={message} submitLabel={submitLabel} />
      ) : (
        <QuoteContact text={text} message={message} />
      )}
    </section>
  );
}
