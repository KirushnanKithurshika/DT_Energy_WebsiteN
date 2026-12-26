/**
 * The solar system that both calculators suggest, and what it earns. PUCSL's rates for rooftop solar
 * are valid until 24 February 2027:
 * https://www.pucsl.gov.lk/wp-content/uploads/2026/08/Annex-2-Summary-of-Approved-Feed-in-Tariffs.pdf
 */

/** The sizes we install, in kilowatts. Above the largest, any whole number is possible. */
export const systemSizes: readonly number[] = [
  3, 5, 6, 8, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 115, 120, 150, 200,
];

/** The hours of full sun a day that we choose the size with. */
export const sunHours = 4;

/** Units a month from each kilowatt of panels, taken from our own installations. */
export const unitsPerKw = 110;

/** Rupees paid for each unit under Net Plus. The rate depends on the size of the whole system. */
export const solarRates = [
  { upToKw: 10, rate: 23.11 },
  { upToKw: 40, rate: 19.15 },
  { upToKw: 250, rate: 17.11 },
  { upToKw: Infinity, rate: 15.81 },
] as const;

export interface SystemPrice {
  capacityKw: number;
  /** The full price in rupees, with installation. */
  price: number;
}

/** The solar calculator shows the cost and the payback time for the sizes that have a price here. */
export const systemPrices: readonly SystemPrice[] = [];

export interface SolarEstimate {
  capacityKw: number;
  monthlyUnits: number;
  /** Rupees a month for the solar power. */
  monthlyIncome: number;
  cost?: { price: number; paybackYears: number };
}

/**
 * The system for the units used in a number of days: units ÷ days ÷ hours of sun, rounded up to the
 * next size we install.
 */
export function suggestSystem(
  units: number,
  days = 30,
  prices: readonly SystemPrice[] = systemPrices,
): SolarEstimate | undefined {
  if (units <= 0) return undefined;
  const neededKw = units / (days * sunHours);
  const capacityKw = systemSizes.find((size) => size >= neededKw) ?? Math.ceil(neededKw);

  const { rate } = solarRates.find(({ upToKw }) => capacityKw <= upToKw)!;
  const monthlyUnits = capacityKw * unitsPerKw;
  const monthlyIncome = monthlyUnits * rate;
  const price = prices.find((system) => system.capacityKw === capacityKw)?.price;
  return {
    capacityKw,
    monthlyUnits,
    monthlyIncome,
    cost: price === undefined ? undefined : { price, paybackYears: price / (monthlyIncome * 12) },
  };
}
