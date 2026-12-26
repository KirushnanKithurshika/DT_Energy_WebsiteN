"use client";

import Image from "next/image";
import { useState } from "react";
import { fill } from "@dt-energy/shared";
import styles from "./project-gallery.module.css";

export interface Photo {
  file: string;
  alt: string;
}

export function ProjectGallery({
  label,
  photoLabel,
  photos,
}: {
  label: string;
  /** Names each small photo, with {number} and {total}. */
  photoLabel: string;
  photos: readonly Photo[];
}) {
  const [selected, setSelected] = useState(0);
  const photo = photos[selected];

  return (
    <div>
      <div className={styles.main}>
        <Image src={`/images/projects/${photo.file}`} alt={photo.alt} fill />
      </div>
      <div className={styles.thumbs} role="group" aria-label={label}>
        {photos.map(({ file }, index) => (
          <button
            key={file}
            type="button"
            aria-label={fill(photoLabel, { number: index + 1, total: photos.length })}
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            <Image src={`/images/projects/${file}`} alt="" fill />
          </button>
        ))}
      </div>
    </div>
  );
}
