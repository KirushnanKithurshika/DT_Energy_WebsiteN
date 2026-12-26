"use client";

import { useRef, useState } from "react";
import type { Box, Messages } from "@dt-energy/shared";
import type { PictureDetails } from "@/lib/read-picture";
import { FormField } from "./form";
import styles from "./solar-check.module.css";

/** A screenshot that has been read. */
export interface Picture extends PictureDetails {
  url: string;
}

type Status = "idle" | "reading" | "found" | "nothingFound" | "readFailed";

// Large, so it loads only for people who choose a picture.
const loadCode = () => import("@/lib/read-picture");

/** Takes a screenshot from an inverter app, and finds the numbers in it. */
export function PictureField({
  text,
  optional,
  onRead,
}: {
  text: Messages["solarCheck"];
  optional: string;
  /** Gets nothing as soon as another picture is chosen. */
  onRead: (picture?: Picture) => void;
}) {
  const newestFile = useRef<File>(undefined);
  const [status, setStatus] = useState<Status>("idle");

  /** The download starts while people are still looking for their picture. */
  function prepare() {
    loadCode()
      .then(({ loadReader }) => loadReader())
      .catch(() => {});
  }

  async function read(file: File | undefined) {
    newestFile.current = file;
    onRead();
    setStatus(file ? "reading" : "idle");
    if (!file) return;

    let details: PictureDetails | undefined;
    try {
      details = await (await loadCode()).readPicture(file);
    } catch (error) {
      console.error(error);
    }
    // Another picture was chosen in the meantime.
    if (newestFile.current !== file) return;
    const found = details && (details.capacityKw || details.units);
    if (details && found) onRead({ ...details, url: URL.createObjectURL(file) });
    setStatus(!details ? "readFailed" : found ? "found" : "nothingFound");
  }

  return (
    <div className={styles.picture}>
      <FormField
        id="check-picture"
        label={text.picture}
        hint={text.pictureHint}
        optional={optional}
      >
        {(control) => (
          <input
            {...control}
            type="file"
            accept="image/*"
            onClick={(event) => {
              // Lets people try the same picture again.
              if (status === "readFailed") event.currentTarget.value = "";
              prepare();
            }}
            onChange={(event) => read(event.target.files?.[0])}
          />
        )}
      </FormField>
      <p className={styles.status} data-status={status} role="status">
        {status !== "idle" && text[status]}
      </p>
    </div>
  );
}

/** The part of the picture where a value was found, so that people can compare them. */
export function Excerpt({
  picture,
  box,
  label,
}: {
  picture: Picture | undefined;
  box: Box | undefined;
  label: string;
}) {
  if (!picture || !box) return null;
  const space = 14;
  const left = Math.max(0, box.left - space);
  const top = Math.max(0, box.top - space);
  const width = Math.min(picture.width, box.right + space) - left;
  const height = Math.min(picture.height, box.bottom + space) - top;
  return (
    <figure className={styles.excerpt}>
      <figcaption>{label}</figcaption>
      <svg viewBox={`${left} ${top} ${width} ${height}`} width={width / picture.scale} aria-hidden>
        <image href={picture.url} width={picture.width} height={picture.height} />
      </svg>
    </figure>
  );
}
