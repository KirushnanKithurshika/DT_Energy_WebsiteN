import { describe, expect, it } from "vitest";
import { fill, formatDate, formatMonth, messages } from ".";

/** Lists every text with the {braces} it contains: "header.call: phone". */
function placeholders(value: unknown, path = ""): string[] {
  if (typeof value === "string") {
    const names = [...value.matchAll(/\{(\w+)\}/g)].map(([, name]) => name).sort();
    return [`${path}: ${names.join(" ")}`];
  }
  return Object.entries(value as object).flatMap(([key, child]) =>
    placeholders(child, path ? `${path}.${key}` : key),
  );
}

describe.each(["ta", "si"] as const)("the %s text", (language) => {
  it("has the same messages and {braces} as the English text", () => {
    expect(placeholders(messages[language])).toEqual(placeholders(messages.en));
  });

  it("has no empty messages", () => {
    expect(JSON.stringify(messages[language])).not.toContain('""');
  });
});

it("fills in values and leaves unknown names alone", () => {
  expect(fill("{size} kW in {city}", { size: 5 })).toBe("5 kW in {city}");
});

it("writes dates the way each language does", () => {
  expect(formatDate("2026-05-01", messages.en.dates)).toBe("1 May 2026");
  expect(formatDate("2026-05-01", messages.ta.dates)).toBe("2026 மே 1");
  expect(formatDate("2026-05-01", messages.si.dates)).toBe("2026 මැයි 1");
});

it("writes months the way each language does", () => {
  expect(formatMonth("2026-05", messages.en.dates)).toBe("May 2026");
  expect(formatMonth("2026-05", messages.ta.dates)).toBe("2026 மே");
  expect(formatMonth("2026-05", messages.si.dates)).toBe("2026 මැයි");
});
