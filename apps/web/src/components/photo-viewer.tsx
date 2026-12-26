"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { fill, type Messages } from "@dt-energy/shared";
import styles from "./photo-viewer.module.css";

interface Photo {
  file: string;
  alt: string;
}

/** A set of photos that open in full size over the page. */
export function PhotoViewer({
  photos,
  label,
  text,
  squares = false,
}: {
  photos: readonly Photo[];
  label: string;
  text: Pick<Messages["projectsPage"], "enlarge" | "previous" | "next" | "close">;
  /** Four equal squares, for a small card. */
  squares?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const photo = photos[selected];

  const open = (index: number) => {
    setSelected(index);
    dialogRef.current?.showModal();
  };
  const move = (step: number) =>
    setSelected((current) => (current + step + photos.length) % photos.length);

  return (
    <>
      <ul className={squares ? styles.squares : styles.grid} aria-label={label}>
        {photos.map(({ file, alt }, index) => (
          <li key={file}>
            <button
              type="button"
              aria-label={fill(text.enlarge, { photo: alt })}
              onClick={() => open(index)}
            >
              <Image src={`/images/projects/${file}`} alt="" fill />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label={label}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <figure>
          <Image
            src={`/images/projects/${photo.file}`}
            alt=""
            width={1100}
            height={828}
            loading="lazy"
          />
          <figcaption aria-live="polite">{photo.alt}</figcaption>
        </figure>
        <button
          type="button"
          className={styles.previous}
          aria-label={text.previous}
          onClick={() => move(-1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.next}
          aria-label={text.next}
          onClick={() => move(1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
        <button
          type="button"
          className={styles.close}
          aria-label={text.close}
          onClick={() => dialogRef.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}
