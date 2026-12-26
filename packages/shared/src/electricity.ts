import { z } from "zod";

/**
 * Customers are in groups by how many units they use in 30 days, and each group pays its own rates, block by block.
 */
const unitRatesSchema = z
  .array(
    z
      .array(
        z.object({
          /** The last unit of the block. Only the last block of the last group has no end. */
          upTo: z.number().nullable(),
          /** Rupees for each unit in the block. */
          rate: z.number(),
          /** Rupees for the bill when the use ends in this block. */
          fixedCharge: z.number(),
        }),
      )
      .min(1),
  )
  .refine((groups) => groups.at(-1)?.at(-1)?.upTo === null);

const timeRatesSchema = z.object({
  /** Rupees for each unit from 5:30 to 18:30. */
  day: z.number(),
  /** Rupees for each unit from 18:30 to 22:30. */
  peak: z.number(),
  /** Rupees for each unit from 22:30 to 5:30. */
  offPeak: z.number(),
  /** Rupees for each bill. */
  fixedCharge: z.number(),
  /** Rupees for each kVA of the maximum demand. It is 0 for small supplies. */
  demandCharge: z.number(),
});

/**
 * What customers pay for electricity in each billing scheme. The backend sends these, so that a change needs no new
 * version of the website. GENERAL_1 is "General Purpose Rate 1", which is GP 1 on a bill.
 */
export const electricityRatesSchema = z.object({
  /** The first day of these rates, such as 2026-05-11. */
  startsOn: z.iso.date(),
  /** The levy (SSCL), in percent of the total including the levy itself. */
  levyPercent: z.number(),
  /** The schemes that count all units alike. */
  byUnits: z.object({
    DOMESTIC: unitRatesSchema,
    RELIGIOUS: unitRatesSchema,
    INDUSTRIAL_1: unitRatesSchema,
    HOTEL_1: unitRatesSchema,
    GENERAL_1: unitRatesSchema,
    GOVERNMENT_1: unitRatesSchema,
    STREET_LIGHTING: unitRatesSchema,
  }),
  /** The schemes that count units by the time of day. */
  byTime: z.object({
    DOMESTIC_TIME: timeRatesSchema,
    INDUSTRIAL_2: timeRatesSchema,
    INDUSTRIAL_3: timeRatesSchema,
    HOTEL_2: timeRatesSchema,
    HOTEL_3: timeRatesSchema,
    GENERAL_2: timeRatesSchema,
    GENERAL_3: timeRatesSchema,
    GOVERNMENT_2: timeRatesSchema,
    GOVERNMENT_3: timeRatesSchema,
    EV_CHARGING_1: timeRatesSchema,
    EV_CHARGING_2: timeRatesSchema,
    AGRICULTURE: timeRatesSchema,
  }),
});

export type ElectricityRates = z.infer<typeof electricityRatesSchema>;
export type UnitScheme = keyof ElectricityRates["byUnits"];
export type TimeScheme = keyof ElectricityRates["byTime"];
export type BillingScheme = UnitScheme | TimeScheme;

/**
 * Used while the backend can't be reached. PUCSL set these rates in May 2026 and kept them in July and November:
 * https://www.pucsl.gov.lk/wp-content/uploads/2026/05/Annex-2-Approved-Tariff-Tabel_May-2026.pdf
 */
export const builtInRates: ElectricityRates = {
  startsOn: "2026-05-11",
  levyPercent: 2.5,
  byUnits: {
    DOMESTIC: [
      [
        { upTo: 30, rate: 5, fixedCharge: 80 },
        { upTo: 60, rate: 9, fixedCharge: 210 },
      ],
      [
        { upTo: 60, rate: 14, fixedCharge: 0 },
        { upTo: 90, rate: 20, fixedCharge: 400 },
        { upTo: 120, rate: 28, fixedCharge: 1000 },
        { upTo: 180, rate: 44, fixedCharge: 1500 },
      ],
      [
        { upTo: 180, rate: 32.5, fixedCharge: 0 },
        { upTo: null, rate: 100, fixedCharge: 2500 },
      ],
    ],
    RELIGIOUS: [
      [
        { upTo: 30, rate: 4.5, fixedCharge: 75 },
        { upTo: 90, rate: 4.5, fixedCharge: 200 },
        { upTo: 120, rate: 8, fixedCharge: 350 },
        { upTo: 180, rate: 19, fixedCharge: 1300 },
      ],
      [
        { upTo: 180, rate: 11.8, fixedCharge: 0 },
        { upTo: null, rate: 35, fixedCharge: 2000 },
      ],
    ],
    INDUSTRIAL_1: [
      [{ upTo: 300, rate: 9, fixedCharge: 300 }],
      [{ upTo: null, rate: 18, fixedCharge: 800 }],
    ],
    HOTEL_1: [
      [{ upTo: 300, rate: 9, fixedCharge: 300 }],
      [{ upTo: null, rate: 18, fixedCharge: 800 }],
    ],
    GENERAL_1: [
      [{ upTo: 180, rate: 27, fixedCharge: 500 }],
      [{ upTo: null, rate: 36, fixedCharge: 1600 }],
    ],
    GOVERNMENT_1: [
      [{ upTo: 180, rate: 34.5, fixedCharge: 600 }],
      [{ upTo: null, rate: 45, fixedCharge: 1900 }],
    ],
    STREET_LIGHTING: [[{ upTo: null, rate: 60, fixedCharge: 0 }]],
  },
  byTime: {
    DOMESTIC_TIME: { day: 47, peak: 106, offPeak: 33, fixedCharge: 2500, demandCharge: 0 },
    INDUSTRIAL_2: { day: 19, peak: 39, offPeak: 16.5, fixedCharge: 6000, demandCharge: 1650 },
    INDUSTRIAL_3: { day: 18, peak: 38, offPeak: 15.5, fixedCharge: 6000, demandCharge: 1600 },
    HOTEL_2: { day: 19, peak: 39, offPeak: 16.5, fixedCharge: 6000, demandCharge: 1650 },
    HOTEL_3: { day: 18, peak: 38, offPeak: 15.5, fixedCharge: 6000, demandCharge: 1600 },
    GENERAL_2: { day: 51, peak: 78, offPeak: 40, fixedCharge: 6000, demandCharge: 1800 },
    GENERAL_3: { day: 49, peak: 77, offPeak: 39, fixedCharge: 6000, demandCharge: 1700 },
    GOVERNMENT_2: { day: 54, peak: 78, offPeak: 40, fixedCharge: 6000, demandCharge: 1800 },
    GOVERNMENT_3: { day: 53, peak: 77, offPeak: 39, fixedCharge: 6000, demandCharge: 1700 },
    EV_CHARGING_1: { day: 15, peak: 70, offPeak: 31, fixedCharge: 1600, demandCharge: 0 },
    EV_CHARGING_2: { day: 15, peak: 70, offPeak: 31, fixedCharge: 5000, demandCharge: 1500 },
    AGRICULTURE: { day: 14, peak: 28, offPeak: 8, fixedCharge: 750, demandCharge: 0 },
  },
};

export function countsByTime(scheme: BillingScheme): scheme is TimeScheme {
  return scheme in builtInRates.byTime;
}

/** The units at each time of the day, and the maximum demand in kVA. */
export interface TimeOfUse {
  day: number;
  peak: number;
  offPeak: number;
  demand: number;
}

export interface BillLine {
  /** Units of one block, units of one time of the day, or the maximum demand. */
  of: "block" | keyof TimeOfUse;
  quantity: number;
  rate: number;
  amount: number;
}

/** The amounts are in rupees. */
export interface ElectricityBill {
  lines: BillLine[];
  fixedCharge: number;
  levy: number;
  total: number;
}

/**
 * The bill in a scheme that counts all units alike. The blocks are longer or shorter when it isn't for 30 days, and
 * end at a whole unit, rounded down like in PUCSL's own calculator: https://www.pucsl.gov.lk/calculator/
 */
export function billByUnits(
  scheme: UnitScheme,
  units: number,
  rates: ElectricityRates,
  days = 30,
): ElectricityBill {
  const endOf = ({ upTo }: { upTo: number | null }) =>
    upTo === null ? Infinity : Math.floor((upTo * days) / 30);

  const group = rates.byUnits[scheme].find((blocks) => units <= endOf(blocks.at(-1)!))!;
  const last = group.findIndex((block) => units <= endOf(block));
  const lines = group.slice(0, last + 1).map((block, index) => {
    const start = index === 0 ? 0 : endOf(group[index - 1]);
    return billLine("block", Math.min(units, endOf(block)) - start, block.rate);
  });
  return addUp(lines, group[last].fixedCharge, rates.levyPercent);
}

/** The bill in a scheme that counts units by the time of day. */
export function billByTime(
  scheme: TimeScheme,
  use: TimeOfUse,
  rates: ElectricityRates,
): ElectricityBill {
  const { day, peak, offPeak, fixedCharge, demandCharge } = rates.byTime[scheme];
  const lines = [
    billLine("day", use.day, day),
    billLine("peak", use.peak, peak),
    billLine("offPeak", use.offPeak, offPeak),
  ];
  if (demandCharge > 0) lines.push(billLine("demand", use.demand, demandCharge));
  return addUp(lines, fixedCharge, rates.levyPercent);
}

/** The units a home used in 30 days, worked out from its bill in whole rupees. */
export function unitsFromBill(bill: number, rates: ElectricityRates): number {
  let units = 0;
  for (let step = 2 ** 20; step >= 1; step /= 2) {
    if (Math.round(billByUnits("DOMESTIC", units + step, rates).total) <= bill) units += step;
  }
  return units;
}

function billLine(of: BillLine["of"], quantity: number, rate: number): BillLine {
  return { of, quantity, rate, amount: toCents(quantity * rate) };
}

function addUp(lines: BillLine[], fixedCharge: number, levyPercent: number): ElectricityBill {
  const charges = lines.reduce((sum, { amount }) => sum + amount, fixedCharge);
  const total = toCents(charges / (1 - levyPercent / 100));
  return { lines, fixedCharge, levy: toCents(total - charges), total };
}

const toCents = (rupees: number) => Math.round(rupees * 100) / 100;
