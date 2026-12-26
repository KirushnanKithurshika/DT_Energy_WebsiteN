"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { saveFile } from "@/lib/save-file";
import type { BillPdfText, BillResult } from "./bill-pdf";
import styles from "./calculator.module.css";
import { FormField } from "./form";

export function PdfDownload({
  result,
  text,
  optional,
}: {
  result: BillResult;
  text: BillPdfText;
  /** Shown beside the name, which can stay empty. */
  optional: string;
}) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "making" | "failed">("idle");

  async function download() {
    setStatus("making");
    try {
      // Large, so it loads only for people who want a PDF.
      const { createBillPdf } = await import("./bill-pdf");
      saveFile(await createBillPdf(result, name.trim(), text));
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <form
      className={styles.pdf}
      onSubmit={(event) => {
        event.preventDefault();
        download();
      }}
    >
      <FormField id="pdf-name" label={text.billPdf.name} optional={optional}>
        {(control) => (
          <input
            {...control}
            type="text"
            autoComplete="name"
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </FormField>
      <button type="submit" className={`button ${styles.secondary}`} disabled={status === "making"}>
        <Download size={20} aria-hidden="true" />
        {status === "making" ? text.billPdf.making : text.billPdf.button}
      </button>
      <p className={styles.failed} role="alert">
        {status === "failed" && text.billPdf.failed}
      </p>
    </form>
  );
}
