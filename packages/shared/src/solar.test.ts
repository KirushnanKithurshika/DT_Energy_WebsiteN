import { describe, expect, it } from "vitest";
import { projects } from "./projects";
import { suggestSystem, systemSizes, unitsPerKw } from "./solar";

const sizeFor = (units: number, days?: number) => suggestSystem(units, days)?.capacityKw;

describe("suggestSystem", () => {
  it("divides the units by 30 days and 4 hours, and goes up to the next size", () => {
    expect(sizeFor(1)).toBe(3);
    // 400 ÷ 30 ÷ 4 is 3.3 kW, and 1,000 ÷ 30 ÷ 4 is 8.3 kW.
    expect(sizeFor(400)).toBe(5);
    expect(sizeFor(1_000)).toBe(10);
  });

  it("uses every size for exactly the units it is meant for", () => {
    systemSizes.forEach((size, index) => {
      expect(sizeFor(size * 120)).toBe(size);
      expect(sizeFor(size * 120 + 1)).toBe(systemSizes[index + 1] ?? 201);
    });
  });

  it("suggests any whole number above the largest size", () => {
    expect(sizeFor(30_000)).toBe(250);
    expect(sizeFor(30_001)).toBe(251);
  });

  it("counts the days in the bill", () => {
    expect(sizeFor(720, 60)).toBe(3);
    expect(sizeFor(360, 29)).toBe(5);
  });

  it("suggests nothing when no units were used", () => {
    expect(suggestSystem(0)).toBeUndefined();
  });

  it("works out the income with the rate for the size", () => {
    expect(suggestSystem(1_200)).toMatchObject({ capacityKw: 10, monthlyUnits: 1_100 });
    expect(suggestSystem(1_200)?.monthlyIncome).toBeCloseTo(1_100 * 23.11);
    expect(suggestSystem(4_800)?.monthlyIncome).toBeCloseTo(4_400 * 19.15);
    expect(suggestSystem(30_000)?.monthlyIncome).toBeCloseTo(27_500 * 17.11);
    expect(suggestSystem(30_001)?.monthlyIncome).toBeCloseTo(27_610 * 15.81);
  });

  it("works out the payback time for a size with a price", () => {
    const prices = [{ capacityKw: 5, price: 1_000_000 }];
    const system = suggestSystem(500, 30, prices);
    expect(system).toMatchObject({ capacityKw: 5, cost: { price: 1_000_000 } });
    expect(system?.cost?.paybackYears).toBeCloseTo(6.56, 2);
    expect(suggestSystem(300, 30, prices)?.cost).toBeUndefined();
  });
});

it("expects about the output that our own installations give", () => {
  for (const { capacityKw, monthlyUnits } of projects) {
    if (!capacityKw || !monthlyUnits) continue;
    expect(unitsPerKw * capacityKw).toBeGreaterThanOrEqual(monthlyUnits.min);
    expect(unitsPerKw * capacityKw).toBeLessThanOrEqual(monthlyUnits.max);
  }
});
