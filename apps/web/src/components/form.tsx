import type { ReactNode, RefObject } from "react";
import { trapField } from "@/lib/api";
import { ContactSentence } from "./contact-sentence";
import type { FormText } from "./form-text";
import styles from "./form.module.css";

export type FormStatus = "idle" | "sending" | "sent" | "failed";

interface ControlProps {
  id: string;
  "aria-required": boolean;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

/** A label, one form control and its error message, linked for screen readers. */
export function FormField({
  id,
  label,
  hint,
  error,
  optional,
  wide = false,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Shown beside the label when the field can stay empty. */
  optional?: string;
  wide?: boolean;
  children: (control: ControlProps) => ReactNode;
}) {
  const hintId = hint && `${id}-hint`;
  const errorId = error && `${id}-error`;
  return (
    <div className={styles.field} data-wide={wide}>
      <label htmlFor={id}>
        {label}
        {optional && <span> {optional}</span>}
      </label>
      {children({
        id,
        "aria-required": !optional,
        "aria-invalid": Boolean(error),
        "aria-describedby": [errorId, hintId].filter(Boolean).join(" ") || undefined,
      })}
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

/** The submit button and the message that follows it. */
export function FormSubmit({
  status,
  text,
  label,
  sentMessage,
  failedMessage,
}: {
  status: FormStatus;
  text: FormText;
  label: string;
  sentMessage: string;
  failedMessage: string;
}) {
  return (
    <>
      <button className={`button ${styles.submit}`} type="submit" disabled={status === "sending"}>
        {status === "sending" ? text.sending : label}
      </button>
      <div className={styles.status} aria-live="polite">
        {status === "sent" && <p className={styles.sent}>{sentMessage}</p>}
        {status === "failed" && (
          <p className={styles.error}>
            {failedMessage}{" "}
            <ContactSentence text={text.contactInstead} whatsAppText={text.messageOnWhatsApp} />
          </p>
        )}
      </div>
    </>
  );
}

/** Catches spam: people never see this field, but programs fill it in. */
export function TrapField() {
  return (
    <input
      className={styles.trap}
      name={trapField}
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
    />
  );
}

export function readTrap(form: RefObject<HTMLFormElement | null>): string {
  return form.current ? String(new FormData(form.current).get(trapField) ?? "") : "";
}

/** Moves focus to the first field, in page order, that has an error. */
export function focusFirstError(
  form: RefObject<HTMLFormElement | null>,
  errors: Record<string, string | undefined>,
) {
  const controls = Array.from(form.current?.elements ?? []) as HTMLInputElement[];
  controls.find(({ name }) => errors[name])?.focus();
}
