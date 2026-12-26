import { fill, formatMonth, type Messages } from "./messages";

export interface Project {
  /** The city and the photo descriptions are in messages/, under `projects`. */
  id: keyof Messages["projects"];
  /** Without a size, the project needs its own `name` and `system` in messages/. */
  capacityKw?: number;
  /** Units (kWh) generated per month. */
  monthlyUnits?: { min: number; max: number };
  /** The month it was finished, such as 2024-12. */
  completed?: string;
  /** Three or four file names, in the same order as their descriptions. */
  photos: readonly string[];
  /** What the customer said, in their own words and with their permission. */
  comment?: { text: string; name: string };
}

export const projects: readonly Project[] = [
  {
    id: "padavi-sripura",
    capacityKw: 5,
    monthlyUnits: { min: 500, max: 600 },
    photos: [
      "padavi-sripura-roof.webp",
      "padavi-sripura-panels.webp",
      "padavi-sripura-inverter-cabinet.webp",
      "padavi-sripura-inverter.webp",
    ],
  },
  {
    id: "china-bay",
    capacityKw: 5,
    monthlyUnits: { min: 500, max: 600 },
    photos: [
      "china-bay-front.webp",
      "china-bay-house.webp",
      "china-bay-roof.webp",
      "china-bay-inverter.webp",
    ],
  },
  {
    id: "trincomalee-town",
    capacityKw: 40,
    monthlyUnits: { min: 4400, max: 4600 },
    photos: [
      "trincomalee-town-shop.webp",
      "trincomalee-town-panels.webp",
      "trincomalee-town-panels-below.webp",
      "trincomalee-town-inverter.webp",
    ],
  },
  {
    id: "anpuvelipuram",
    capacityKw: 20,
    completed: "2024-12",
    photos: [
      "anpuvelipuram-panels.webp",
      "anpuvelipuram-ridge.webp",
      "anpuvelipuram-inverter.webp",
      "anpuvelipuram-roof.webp",
    ],
  },
  {
    id: "kinniya",
    completed: "2025-11",
    photos: [
      "kinniya-panels.webp",
      "kinniya-palms.webp",
      "kinniya-street.webp",
      "kinniya-inverter.webp",
    ],
  },
  {
    id: "raised-frame",
    completed: "2026-10",
    photos: ["raised-frame-panels.webp", "raised-frame-below.webp", "raised-frame-inverter.webp"],
  },
];

/** What messages/ says about a project. */
interface OwnText {
  city?: string;
  name?: string;
  system?: string;
  note?: string;
  photos: readonly string[];
}

/** The texts of a project. What we don't know about it is left out. */
export function describeProject(project: Project, messages: Messages) {
  const { id, capacityKw: size, completed, photos } = project;
  const { projectsPage, dates } = messages;
  const { city, name, system, note, photos: photoTexts }: OwnText = messages.projects[id];
  return {
    name: name ?? fill(projectsPage.name, { size, city }),
    system: system ?? fill(projectsPage.card.system, { size }),
    city,
    completed: completed && formatMonth(completed, dates),
    note,
    photos: photos.map((file, index) => ({ file, alt: photoTexts[index] })),
  };
}
