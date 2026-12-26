import type { CSSProperties } from "react";
import { brandColors } from "@dt-energy/shared";

/** Turns the shared colours into CSS variables: purpleDark becomes --purple-dark. */
export const colorVariables = Object.fromEntries(
  Object.entries(brandColors).map(([name, value]) => [
    `--${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`,
    value,
  ]),
) as CSSProperties;
