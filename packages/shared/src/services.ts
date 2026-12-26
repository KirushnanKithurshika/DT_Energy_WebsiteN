/** The names and descriptions are in messages/, under `services`. */
export const services = [
  { id: "solar-installation", image: "solar-installation.webp" },
  { id: "battery-storage", image: "battery-storage.webp" },
  { id: "consultation", image: "consultation.webp" },
  { id: "financing", image: "financing.webp" },
  { id: "ac-installation", image: "ac-installation.webp" },
] as const;

export type ServiceId = (typeof services)[number]["id"];

/** The names and descriptions are in messages/, under `systemTypes`. */
export const systemTypes = [
  { id: "on-grid", diagram: { file: "on-grid.webp", width: 808, height: 408 } },
  { id: "off-grid", diagram: { file: "off-grid.webp", width: 587, height: 549 } },
  { id: "hybrid", diagram: { file: "hybrid.webp", width: 722, height: 519 } },
] as const;
