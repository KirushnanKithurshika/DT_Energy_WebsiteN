"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  attachmentTypes,
  contactMethods,
  fill,
  jobIds,
  maxAttachmentsMb,
  validateJobApplication,
  type ContactMethod,
  type FieldErrors,
  type JobApplicationField,
  type Messages,
} from "@dt-energy/shared";
import { sendJobApplication, wakeBackend } from "@/lib/api";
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

interface Values {
  name: string;
  phone: string;
  email: string;
  preferredContact: ContactMethod[];
  position: string;
  availability: string;
  resume: File | null;
  coverLetter: File | null;
}

const emptyValues: Values = {
  name: "",
  phone: "",
  email: "",
  preferredContact: [],
  position: jobIds[0] ?? "",
  availability: "",
  resume: null,
  coverLetter: null,
};

const accept = attachmentTypes.join(",");

export function JobApplicationForm({
  text,
  jobs,
  englishJobs,
}: {
  text: FormText;
  jobs: Messages["jobs"];
  englishJobs: Messages["jobs"];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState<FieldErrors<JobApplicationField>>({});
  const [status, setStatus] = useState<FormStatus>("idle");

  const errorText = (field: JobApplicationField) => {
    const error = errors[field];
    return error && text.errors[error];
  };
  const fileHint = fill(text.fileHint, { size: maxAttachmentsMb });

  function updateField<Name extends keyof Values>(name: Name, value: Values[Name]) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function toggleContactMethod(method: ContactMethod, checked: boolean) {
    const others = values.preferredContact.filter((current) => current !== method);
    updateField("preferredContact", checked ? [...others, method] : others);
  }

  function showErrors(found: FieldErrors<JobApplicationField>) {
    setErrors(found);
    setStatus("idle");
    focusFirstError(formRef, found);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;

    const result = validateJobApplication({ ...values });
    if (!result.ok || !values.resume) {
      showErrors(result.ok ? {} : result.errors);
      return;
    }

    setStatus("sending");
    try {
      const refused = await sendJobApplication(
        result.data,
        englishJobs[result.data.position].title,
        { resume: values.resume, coverLetter: values.coverLetter },
        readTrap(formRef),
      );
      if (refused) {
        showErrors(refused);
        return;
      }
      setValues(emptyValues);
      // File inputs keep their choice until the form itself is reset.
      formRef.current?.reset();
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
      <FormField id="job-name" label={text.name} error={errorText("name")}>
        {(control) => (
          <input
            {...control}
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
          />
        )}
      </FormField>
      <FormField id="job-phone" label={text.phone} error={errorText("phone")}>
        {(control) => (
          <input
            {...control}
            name="phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => updateField("phone", event.target.value)}
          />
        )}
      </FormField>
      <FormField id="job-email" label={text.email} error={errorText("email")} wide>
        {(control) => (
          <input
            {...control}
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
          />
        )}
      </FormField>

      <fieldset className={styles.choices}>
        <legend>{text.contactMethod}</legend>
        {contactMethods.map((method) => (
          <label key={method}>
            <input
              type="checkbox"
              name="preferredContact"
              checked={values.preferredContact.includes(method)}
              onChange={(event) => toggleContactMethod(method, event.target.checked)}
            />
            {text.contactMethods[method]}
          </label>
        ))}
      </fieldset>

      <FormField id="job-position" label={text.position} error={errorText("position")}>
        {(control) => (
          <select
            {...control}
            name="position"
            value={values.position}
            onChange={(event) => updateField("position", event.target.value)}
          >
            {jobIds.map((id) => (
              <option key={id} value={id}>
                {jobs[id].title}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField id="job-availability" label={text.availability} error={errorText("availability")}>
        {(control) => (
          <input
            {...control}
            name="availability"
            type="text"
            value={values.availability}
            onChange={(event) => updateField("availability", event.target.value)}
          />
        )}
      </FormField>
      <FormField id="job-resume" label={text.resume} hint={fileHint} error={errorText("resume")}>
        {(control) => (
          <input
            {...control}
            name="resume"
            type="file"
            accept={accept}
            onChange={(event) => updateField("resume", event.target.files?.[0] ?? null)}
          />
        )}
      </FormField>
      <FormField
        id="job-cover-letter"
        label={text.coverLetter}
        hint={fileHint}
        error={errorText("coverLetter")}
        optional={text.optional}
      >
        {(control) => (
          <input
            {...control}
            name="coverLetter"
            type="file"
            accept={accept}
            onChange={(event) => updateField("coverLetter", event.target.files?.[0] ?? null)}
          />
        )}
      </FormField>

      <TrapField />
      <FormSubmit
        status={status}
        text={text}
        label={text.apply}
        sentMessage={text.applicationSent}
        failedMessage={text.applicationFailed}
      />
    </form>
  );
}
