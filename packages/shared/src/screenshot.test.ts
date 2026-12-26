import { describe, expect, it } from "vitest";
import { readScreenshot, type Word } from "./screenshot";

/**
 * Turns a drawing of a screen into words with positions. A letter is 10 wide and a line is 30 high,
 * so two spaces separate the columns, and an empty line separates the rows.
 */
function words(screen: string): Word[] {
  return screen.split("\n").flatMap((line, row) =>
    [...line.matchAll(/\S+/g)].map(({ 0: text, index }) => ({
      text,
      left: index * 10,
      top: row * 30,
      right: (index + text.length) * 10,
      bottom: row * 30 + 20,
    })),
  );
}

/** The picture is from 24 December 2026, before the end of the day. */
function read(screen: string, pictureDay = "2026-12-24", lastDay = "2026-12-23") {
  const { capacityKw, units, period } = readScreenshot(words(screen), pictureDay, lastDay);
  return { capacityKw: capacityKw?.value, units: units?.value, period: period?.value };
}

describe("readScreenshot", () => {
  it("reads numbers under their labels, and prefers the month", () => {
    const screen = `
      Nimal Home 5kW
      Generating 29°C
      1.24kW
      Installed Capacity 5.45kWp

      Daily Yield       Daily Earning
      14.6kWh           337.4LKR

      Monthly Yield     Annual Yield
      318.7kWh          6.42MWh

      Day       Month       Year       Total

                 « 2026-12-23 »`;
    expect(read(screen)).toEqual({
      capacityKw: 5.45,
      units: 318.7,
      period: { from: "2026-12-01", to: "2026-12-23" },
    });
  });

  it("reads numbers above their labels, with the unit in the label", () => {
    const screen = `
         16.84                 9.25                14.72
      Yield today      Consumption today       Total yield
         (kWh)                (kWh)                (MWh)

      Plant information
      Total string capacity                      5.500 kWp

      Inverter rated power                        5.000 kW

      Grid connection date                      2024-08-15`;
    expect(read(screen, "2026-12-23")).toEqual({
      capacityKw: 5.5,
      units: 16.84,
      period: { from: "2026-12-23", to: "2026-12-23" },
    });
  });

  it("reads numbers beside their labels", () => {
    const screen = `
      PV Capacity                       10,000 W
      Current Power                      3.42 kW
      Generation Today                  31.8 kWh
      Generation This Month            702.5 kWh
      Total Generation              21,846.3 kWh
      Last update            2026-12-22 18:05:31`;
    expect(read(screen)).toEqual({
      capacityKw: 10,
      units: 702.5,
      period: { from: "2026-12-01", to: "2026-12-22" },
    });
  });

  it("takes the time from the date above a chart", () => {
    const chart = (date: string) => `
      Day       Month       Year       Total

                  < ${date} >

      Yield                         486.2 kWh

      Earning                   11,236.08 LKR`;
    const november = { from: "2026-11-01", to: "2026-11-30" };
    expect(read(chart("2026-11"))).toMatchObject({ units: 486.2, period: november });
    expect(read(chart("11/2026")).period).toEqual(november);
    expect(read(chart("Nov 2026")).period).toEqual(november);

    const oneDay = { from: "2026-11-05", to: "2026-11-05" };
    expect(read(chart("2026/11/05")).period).toEqual(oneDay);
    expect(read(chart("05/11/2026")).period).toEqual(oneDay);
    expect(read(chart("5 November 2026")).period).toEqual(oneDay);
    expect(read(chart("Nov 5, 2026")).period).toEqual(oneDay);
    expect(read(chart("11/25/2026")).period).toEqual({ from: "2026-11-25", to: "2026-11-25" });

    expect(read(chart("2025")).period).toEqual({ from: "2025-01-01", to: "2025-12-31" });
    expect(read(chart("2026")).period).toEqual({ from: "2026-01-01", to: "2026-12-23" });
  });

  it("goes by the day of the picture when it shows no date", () => {
    const screen = `
      This Month
      361 kWh`;
    const december = { from: "2026-12-01", to: "2026-12-23" };
    expect(read(screen).period).toEqual(december);
    expect(read(screen, "2026-12-10").period).toEqual({ ...december, to: "2026-12-10" });
    expect(read(`${screen}\n\n      2026-1`).period).toEqual(december);
  });

  it("gives today's date when the units are only from today", () => {
    const today = { from: "2026-12-24", to: "2026-12-24" };
    expect(read("Today 9.8 kWh")).toMatchObject({ units: 9.8, period: today });

    const firstDay = { from: "2026-12-01", to: "2026-12-01" };
    expect(read("This month 9.8 kWh", "2026-12-01", "2026-11-30").period).toEqual(firstDay);
  });

  it("leaves out energy that the panels didn't make", () => {
    const screen = `
      Monthly Consumption                210 kWh
      Monthly Export                     150 kWh
      Battery Charged This Month          80 kWh
      Battery Capacity                    10 kWh
      Load This Month                    210 kWh`;
    expect(read(screen)).toEqual({});
  });

  it("reads units whose small letters are unclear", () => {
    expect(read("Monthly Yield 512.46 «wn").units).toBe(512.46);
    expect(read("Monthly Yield 512.46 wh").units).toBe(512.46);
    expect(read("Annual Yield 6.42 Mwn").units).toBe(6_420);
    expect(read("System capacity 8 kw").capacityKw).toBe(8);
  });

  it("shows where it found the numbers", () => {
    const { capacityKw, units, period } = readScreenshot(
      words("Capacity 5 kWp\n\nThis Month\n361 kWh\n\n23/12/2026"),
      "2026-12-24",
      "2026-12-23",
    );
    expect(capacityKw?.box).toMatchObject({ left: 0, top: 0, right: 140, bottom: 20 });
    expect(units?.box).toMatchObject({ left: 0, top: 60, right: 100, bottom: 110 });
    expect(period?.box).toMatchObject({ left: 0, top: 150, right: 100, bottom: 170 });
  });

  it("finds nothing in another picture", () => {
    expect(readScreenshot([], "2026-12-24", "2026-12-23")).toEqual({});
    expect(read("Total amount Rs. 4,250.00\n\nThank you")).toEqual({});
  });
});
