/** The names and descriptions are in messages/, under `products`. */
export const products = [
  { id: "solar-panels", image: { file: "solar-panels.webp", width: 756, height: 676 } },
  { id: "inverters", image: { file: "inverters.webp", width: 537, height: 424 } },
  { id: "batteries", image: { file: "batteries.webp", width: 445, height: 283 } },
  { id: "air-conditioners", image: { file: "air-conditioners.webp", width: 1000, height: 514 } },
  { id: "solar-lights", image: { file: "solar-lights.webp", width: 800, height: 800 } },
] as const;

export type ProductId = (typeof products)[number]["id"];
