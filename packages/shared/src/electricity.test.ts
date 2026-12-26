import { describe, expect, it } from "vitest";
import {
  billByTime,
  billByUnits,
  builtInRates,
  countsByTime,
  electricityRatesSchema,
  unitsFromBill,
  type ElectricityBill,
} from "./electricity";

const beforeLevy = ({ total, levy }: ElectricityBill) => Math.round((total - levy) * 100) / 100;

describe("billByUnits", () => {
  // Worked examples from calclk.com and numbers.lk for the rates from 11 May 2026.
  it.each([
    [60, 646.15],
    [61, 1292.31],
    [90, 1887.18],
    [120, 3364.1],
    [150, 5230.77],
    [180, 6584.62],
    [181, 8666.67],
    [300, 20871.79],
  ])("charges homes for %i units as published", (units, total) => {
    expect(billByUnits("DOMESTIC", units, builtInRates).total).toBe(total);
  });

  // Table 13 in PUCSL's paper on the tariff review of April 2026. May 2026 left these rates as they were.
  it.each([
    [30, 210],
    [60, 470],
    [90, 605],
    [120, 995],
    [150, 2515],
    [180, 3085],
  ])("charges places of worship for %i units as PUCSL does", (units, charges) => {
    expect(beforeLevy(billByUnits("RELIGIOUS", units, builtInRates))).toBe(charges);
  });

  // The first two are from induwara.lk. The others follow the same rule: all units have one rate.
  it.each([
    ["INDUSTRIAL_1", 250, 2550],
    ["INDUSTRIAL_1", 301, 6218],
    ["HOTEL_1", 300, 3000],
    ["GENERAL_1", 180, 5360],
    ["GENERAL_1", 181, 8116],
    ["GOVERNMENT_1", 180, 6810],
    ["GOVERNMENT_1", 200, 10900],
    ["STREET_LIGHTING", 100, 6000],
  ] as const)("charges %s for %i units", (scheme, units, charges) => {
    expect(beforeLevy(billByUnits(scheme, units, builtInRates))).toBe(charges);
  });

  it("shows how the total is made up", () => {
    expect(billByUnits("DOMESTIC", 120, builtInRates)).toEqual({
      lines: [
        { of: "block", quantity: 60, rate: 14, amount: 840 },
        { of: "block", quantity: 30, rate: 20, amount: 600 },
        { of: "block", quantity: 30, rate: 28, amount: 840 },
      ],
      fixedCharge: 1000,
      levy: 84.1,
      total: 3364.1,
    });
  });

  it("gives the same amounts as a bill for 33 days", () => {
    expect(billByUnits("GENERAL_1", 2704, builtInRates, 33)).toEqual({
      lines: [{ of: "block", quantity: 2704, rate: 36, amount: 97344 }],
      fixedCharge: 1600,
      levy: 2537.03,
      total: 101481.03,
    });
  });

  it("charges an empty home only the fixed charge and the levy", () => {
    const bill = billByUnits("DOMESTIC", 0, builtInRates);
    expect(bill).toMatchObject({ fixedCharge: 80, total: 82.05 });
  });

  it("makes the blocks longer or shorter with the days of the bill", () => {
    const { lines, fixedCharge } = billByUnits("DOMESTIC", 124, builtInRates, 31);
    expect(lines.map(({ quantity }) => quantity)).toEqual([62, 31, 31]);
    expect(fixedCharge).toBe(1000);

    // The same home, one unit over 60 a month, pays the lower rates when the bill covers more days.
    expect(billByUnits("DOMESTIC", 61, builtInRates, 30).fixedCharge).toBe(400);
    expect(billByUnits("DOMESTIC", 61, builtInRates, 31).fixedCharge).toBe(210);
  });

  it("rounds the end of a block down to a whole unit", () => {
    const group = [
      { upTo: 50, rate: 5, fixedCharge: 80 },
      { upTo: null, rate: 9, fixedCharge: 210 },
    ];
    const rates = { ...builtInRates, byUnits: { ...builtInRates.byUnits, DOMESTIC: [group] } };
    // 50 units in 30 days are 51.67 units in 31 days.
    const { lines } = billByUnits("DOMESTIC", 60, rates, 31);
    expect(lines.map(({ quantity }) => quantity)).toEqual([51, 9]);
  });
});

describe("billByTime", () => {
  it("charges a factory as published", () => {
    // The medium factory on induwara.lk.
    const use = { day: 9000, peak: 3000, offPeak: 8000, demand: 80 };
    expect(billByTime("INDUSTRIAL_2", use, builtInRates)).toEqual({
      lines: [
        { of: "day", quantity: 9000, rate: 19, amount: 171_000 },
        { of: "peak", quantity: 3000, rate: 39, amount: 117_000 },
        { of: "offPeak", quantity: 8000, rate: 16.5, amount: 132_000 },
        { of: "demand", quantity: 80, rate: 1650, amount: 132_000 },
      ],
      fixedCharge: 6000,
      levy: 14307.69,
      total: 572307.69,
    });
  });

  it("charges small supplies nothing for the demand", () => {
    const use = { day: 100, peak: 50, offPeak: 60, demand: 40 };
    const bill = billByTime("DOMESTIC_TIME", use, builtInRates);
    expect(bill.lines.map(({ of }) => of)).toEqual(["day", "peak", "offPeak"]);
    expect(beforeLevy(bill)).toBe(14480);
  });
});

describe("countsByTime", () => {
  it("tells the two kinds of schemes apart", () => {
    expect(countsByTime("GENERAL_1")).toBe(false);
    expect(countsByTime("GENERAL_2")).toBe(true);
  });
});

describe("unitsFromBill", () => {
  it("finds the units again after the bill is rounded to whole rupees", () => {
    for (let units = 1; units <= 2_000; units++) {
      const { total } = billByUnits("DOMESTIC", units, builtInRates);
      expect(unitsFromBill(Math.round(total), builtInRates)).toBe(units);
    }
  });

  it("uses the lower number of units when a bill falls between two rates", () => {
    // 180 units cost Rs. 6,585 and 181 units cost Rs. 8,667.
    expect(unitsFromBill(8000, builtInRates)).toBe(180);
  });

  it("gives no units for a bill below the fixed charge", () => {
    expect(unitsFromBill(50, builtInRates)).toBe(0);
  });
});

describe("electricityRatesSchema", () => {
  it("accepts the rates that are built in", () => {
    expect(electricityRatesSchema.parse(builtInRates)).toEqual(builtInRates);
  });

  it("refuses rates that can't charge every customer", () => {
    const [low, middle] = builtInRates.byUnits.DOMESTIC;
    for (const DOMESTIC of [undefined, [], [[]], [low, middle]]) {
      const byUnits = { ...builtInRates.byUnits, DOMESTIC };
      expect(electricityRatesSchema.safeParse({ ...builtInRates, byUnits }).success).toBe(false);
    }
  });
});
