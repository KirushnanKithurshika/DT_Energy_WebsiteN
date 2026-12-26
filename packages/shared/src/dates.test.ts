import { describe, expect, it } from "vitest";
import {
  addDays,
  countDays,
  dayInSriLanka,
  lastFullDay,
  lastWholeMonth,
  wholeMonth,
} from "./dates";

const inSriLanka = (time: string) => Date.parse(`${time}+05:30`);

it("knows the date in Sri Lanka", () => {
  expect(dayInSriLanka(inSriLanka("2026-12-24T23:59:00"))).toBe("2026-12-24");
  expect(dayInSriLanka(inSriLanka("2026-12-25T00:00:00"))).toBe("2026-12-25");
});

it("counts today as finished from 6 p.m.", () => {
  expect(lastFullDay(inSriLanka("2026-12-24T17:59:00"))).toBe("2026-12-23");
  expect(lastFullDay(inSriLanka("2026-12-24T18:00:00"))).toBe("2026-12-24");
});

describe("days and months", () => {
  it("adds days across months and years", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
  });

  it("counts the first and the last day", () => {
    expect(countDays({ from: "2026-11-01", to: "2026-11-01" })).toBe(1);
    expect(countDays({ from: "2026-01-01", to: "2026-12-31" })).toBe(365);
  });

  it("finds the last month that is over", () => {
    expect(wholeMonth("2028-02-10")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
    expect(lastWholeMonth("2026-12-23")).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(lastWholeMonth("2026-12-31")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(lastWholeMonth("2027-01-15")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
  });
});
