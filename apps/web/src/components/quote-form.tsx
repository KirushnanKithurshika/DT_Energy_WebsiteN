"use client";

import { useRef, useState, type FormEvent } from "react";
import { validateQuote, type FieldErrors, type QuoteField } from "@dt-energy/shared";
import { sendQuote, wakeBackend } from "@/lib/api";
import {
  focusFirstError,
  FormField,
  FormSubmit,
  readTrap,
  TrapField,
  type FormStatus,
} from "./form";
import type { FormText } from "./form-text";
import styles from "./form.module.css";

const fields: readonly {
  name: QuoteField;
  type: "text" | "tel" | "email" | "textarea";
  autoComplete?: string;
  optional?: boolean;
}[] = [
  { name: "name", type: "text", autoComplete: "name" },
  { name: "phone", type: "tel", autoComplete: "tel" },
  { name: "address", type: "text", autoComplete: "street-address" },
  { name: "email", type: "email", autoComplete: "email", optional: true },
  { name: "message", type: "textarea" },
];

const emptyValues: Record<QuoteField, string> = {
  name: "",
  phone: "",
  address: "",
  email: "",
  message: "",
};

export function QuoteForm({
  text,
  initialMessage = "",
  submitLabel = text.getQuote,
}: {
  text: FormText;
  initialMessage?: string;
  submitLabel?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState({ ...emptyValues, message: initialMessage });
  const [errors, setErrors] = useState<FieldErrors<QuoteField>>({});
  const [status, setStatus] = useState<FormStatus>("idle");

  function updateField(name: QuoteField, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function showErrors(found: FieldErrors<QuoteField>) {
    setErrors(found);
    setStatus("idle");
    focusFirstError(formRef, found);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;

    const result = validateQuote(values);
    if (!result.ok) {
      showErrors(result.errors);
      return;
    }

    setStatus("sending");
    try {
      const refused = await sendQuote(result.data, readTrap(formRef));
      if (refused) {
        showErrors(refused);
        return;
      }
      setValues(emptyValues);
      setStatus("sent");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  }

  return (
    <form
      ref={formRef}
      className={styles.form}
      onFocus={wakeBackend}
      onSubmit={handleSubmit}
      noValidate
    >
      {fields.map(({ name, type, autoComplete, optional }) => {
        const error = errors[name];
        return (
          <FormField
            key={name}
            id={`quote-${name}`}
            label={text[name]}
            error={error && text.errors[error]}
            optional={optional ? text.optional : undefined}
            wide={type === "textarea"}
          >
            {(control) => {
              const props = {
                ...control,
                name,
                autoComplete,
                value: values[name],
                onChange: (event: { target: { value: string } }) =>
                  updateField(name, event.target.value),
              };
              return type === "textarea" ? (
                <textarea {...props} rows={4} />
              ) : (
                <input {...props} type={type} />
              );
            }}
          </FormField>
        );
      })}
      <TrapField />
      <FormSubmit
        status={status}
        text={text}
        label={submitLabel}
        sentMessage={text.quoteSent}
        failedMessage={text.quoteFailed}
      />
    </form>
  );
}
