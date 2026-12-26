import { describe, expect, it } from "vitest";
import { addDays } from "./dates";
import { projects } from "./projects";
import { checkSystem, validateSolarOutput, type SolarOutput } from "./solar-check";

const november: SolarOutput = {
  capacityKw: 5,
  units: 600,
  from: "2026-11-01",
  to: "2026-11-30",
  district: "trincomalee",
};

/** The same system in November, with these units on each day. */
const making = (unitsADay: number): SolarOutput => ({ ...november, units: 30 * unitsADay });

/** The first days of November, with the same sunshine on each, in kWh on each square metre. */
const sunshine = (kwhPerM2: number, days = 30) =>
  Array.from({ length: days }, (_, index) => ({ day: addDays(november.from, index), kwhPerM2 }));

const sunny = sunshine(6.7);
/** Half the sunshine of a normal day. */
const dark = sunshine(8 / 3);

describe("checkSystem", () => {
  it.each([
    { unitsADay: 39.9, level: "excellent" },
    { unitsADay: 25.1, level: "excellent" },
    { unitsADay: 25, level: "superb" },
    { unitsADay: 22.5, level: "superb" },
    { unitsADay: 22.4, level: "good" },
    { unitsADay: 20, level: "good" },
    { unitsADay: 19.9, level: "fine" },
    { unitsADay: 15, level: "fine" },
  ])("calls $unitsADay units a day from 5 kW $level, in any weather", ({ unitsADay, level }) => {
    for (const weather of [sunny, dark, []]) {
      expect(checkSystem(making(unitsADay), weather).verdict).toBe(level);
    }
  });

  it("lets the weather decide when a system makes less", () => {
    expect(checkSystem(making(14.9), sunny).verdict).toBe("low");
    expect(checkSystem(making(14.9), dark).verdict).toBe("fineForWeather");
    expect(checkSystem(making(7.5), dark).verdict).toBe("fineForWeather");
    expect(checkSystem(making(7.4), dark).verdict).toBe("low");
  });

  it("isn't sure while the weather is not known", () => {
    expect(checkSystem(making(14.9)).verdict).toBe("unsure");
    expect(checkSystem(making(5)).verdict).toBe("unsure");
  });

  it("wants a check below 1 unit for each kilowatt, in any weather", () => {
    for (const weather of [sunny, dark, sunshine(0.5), []]) {
      expect(checkSystem(making(4.9), weather).verdict).toBe("low");
      expect(checkSystem(making(0), weather).verdict).toBe("low");
    }
  });

  it("doesn't believe twice the units of a normal day", () => {
    expect(checkSystem(making(40), sunny).verdict).toBe("impossible");
  });

  it("explains the verdict", () => {
    expect(checkSystem(making(11.5), dark.slice(0, 20))).toEqual({
      verdict: "fineForWeather",
      daily: { made: 11.5, normal: 20, lowest: 7.5 },
      days: 30,
      measuredDays: 20,
      weather: { kind: "cloudy", percent: 50 },
    });
    expect(checkSystem(making(16))).toEqual({
      verdict: "fine",
      daily: { made: 16, normal: 20, lowest: 15 },
      days: 30,
      measuredDays: 0,
      weather: undefined,
    });
  });

  it.each([
    { kwhPerM2: 6.7, weather: { kind: "sunny", percent: 126 }, lowest: 15 },
    { kwhPerM2: 5.3, weather: { kind: "normal", percent: 99 }, lowest: 14.9 },
    { kwhPerM2: 4, weather: { kind: "cloudy", percent: 75 }, lowest: 11.3 },
    { kwhPerM2: 2.6, weather: { kind: "veryCloudy", percent: 49 }, lowest: 7.4 },
    { kwhPerM2: 0.5, weather: { kind: "veryCloudy", percent: 9 }, lowest: 5 },
  ])("wants at least $lowest units with $kwhPerM2 kWh of sun", ({ kwhPerM2, weather, lowest }) => {
    const check = checkSystem(november, sunshine(kwhPerM2));
    expect(check).toMatchObject({ weather, daily: { lowest } });
  });

  it("finds our own installations fine, even in a weak month", () => {
    for (const { capacityKw, monthlyUnits } of projects) {
      if (!capacityKw || !monthlyUnits) continue;
      const month = { ...november, to: "2026-12-01", capacityKw, units: monthlyUnits.min };
      expect(checkSystem(month).verdict).toBe("fine");
    }
  });
});

describe("validateSolarOutput", () => {
  const typed = { ...november, capacityKw: "5.5", units: "580.2" };
  const errorsFor = (changes: object) => {
    const result = validateSolarOutput({ ...typed, ...changes }, "2026-12-23");
    return result.ok ? {} : result.errors;
  };

  it("turns what was typed into numbers", () => {
    expect(validateSolarOutput(typed, "2026-12-23")).toEqual({
      ok: true,
      data: { ...november, capacityKw: 5.5, units: 580.2 },
    });
  });

  it("reports every field that is empty", () => {
    expect(errorsFor({ capacityKw: "", units: "", from: "", to: "", district: "" })).toEqual({
      capacityKw: "sizeMissing",
      units: "unitsMissing",
      from: "dateMissing",
      to: "dateMissing",
      district: "districtMissing",
    });
  });

  it("accepts 0 units but not a size of 0", () => {
    expect(errorsFor({ units: "0" })).toEqual({});
    expect(errorsFor({ capacityKw: "0" })).toEqual({ capacityKw: "sizeMissing" });
  });

  it("wants days that are over, in the right order, within a year", () => {
    expect(errorsFor({ to: "2026-12-23" })).toEqual({});
    expect(errorsFor({ to: "2026-12-24" })).toEqual({ to: "dayNotOver" });
    expect(errorsFor({ to: "2026-10-31" })).toEqual({ to: "datesSwapped" });
    expect(errorsFor({ from: "2025-12-01" })).toEqual({});
    expect(errorsFor({ from: "2025-11-01" })).toEqual({ from: "periodTooLong" });
  });
});
