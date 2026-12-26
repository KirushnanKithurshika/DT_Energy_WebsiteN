import { describe, expect, it } from "vitest";
import { solarDay, sunrise, sunset } from "./solar-day";

const day = solarDay(5);
const minute = 1 / 60;
const moments = Array.from({ length: 24 * 60 }, (_, number) => day(number * minute));

describe("solarDay", () => {
  it("makes 20 units a day with 5 kW", () => {
    expect(day(sunrise).units).toBe(0);
    expect(day(12).units).toBeCloseTo(10);
    expect(day(sunset).units).toBeCloseTo(20);
  });

  it("is strongest at noon, and never stronger than the system", () => {
    const powers = [6, 8, 10, 12, 14, 16, 18].map((hour) => day(hour).power);
    expect(Math.max(...powers)).toBe(powers[3]);
    expect(powers[3]).toBeLessThan(5);
    expect(powers[0]).toBeCloseTo(0);
    expect(powers[6]).toBeCloseTo(0);
  });

  it("adds up the power of the whole day", () => {
    const units = moments.reduce((sum, { power }) => sum + power * minute, 0);
    expect(units).toBeCloseTo(20);
  });

  it("makes nothing in the night", () => {
    expect(day(3)).toMatchObject({ power: 0, units: 0 });
    expect(day(21).power).toBeCloseTo(0);
    expect(day(21).units).toBeCloseTo(20);
  });

  it("shares all power between the home, the battery and the grid", () => {
    for (const { power, home, charging, grid } of moments) {
      expect(home + charging + grid).toBeCloseTo(power);
      expect(home).toBeGreaterThan(0);
      expect(grid).toBeGreaterThanOrEqual(0);
    }
  });

  it("runs the home from the battery for the whole night", () => {
    for (const hour of [19, 22, 1, 5]) {
      const { home, charging, grid } = day(hour);
      expect(charging).toBeCloseTo(-home);
      expect(grid).toBe(0);
    }
    expect(Math.min(...moments.map(({ charge }) => charge))).toBeGreaterThan(0.2);
  });

  it("fills the battery again every day", () => {
    expect(day(10).charging).toBeGreaterThan(1);
    expect(day(14.99).charge).toBeCloseTo(1);
    expect(day(sunset).charge).toBeGreaterThan(0.9);
    expect(Math.max(...moments.map(({ charge }) => charge))).toBeLessThanOrEqual(1);
  });
});
