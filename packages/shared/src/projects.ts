export interface Project {
  /** The city and the photo descriptions are in messages/, under `projects`. */
  id: "trincomalee" | "china-bay" | "trincomalee-town";
  capacityKw: number;
  /** Units (kWh) generated per month. */
  monthlyUnits: { min: number; max: number };
  /** File names, in the same order as their descriptions. */
  photos: readonly [string, string, string, string];
  /** What the customer said, in their own words and with their permission. */
  comment?: { text: string; name: string };
}

export const projects: readonly Project[] = [
  {
    id: "trincomalee",
    capacityKw: 5,
    monthlyUnits: { min: 500, max: 600 },
    photos: [
      "trincomalee-roof.webp",
      "trincomalee-panels.webp",
      "trincomalee-inverter-cabinet.webp",
      "trincomalee-inverter.webp",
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
];
