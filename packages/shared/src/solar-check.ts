import { z } from "zod";
import { countDays, type Period } from "./dates";
import { sunHours } from "./solar";
import { validate, type ErrorCode } from "./validation";

/** In the order that the government lists them. */
export const districts = [
  "colombo",
  "gampaha",
  "kalutara",
  "kandy",
  "matale",
  "nuwaraEliya",
  "galle",
  "matara",
  "hambantota",
  "jaffna",
  "kilinochchi",
  "mannar",
  "vavuniya",
  "mullaitivu",
  "batticaloa",
  "ampara",
  "trincomalee",
  "kurunegala",
  "puttalam",
  "anuradhapura",
  "polonnaruwa",
  "badulla",
  "monaragala",
  "ratnapura",
  "kegalle",
] as const;

export type District = (typeof districts)[number];

/**
 * The sunshine that was measured in a district, day by day, in kWh on each square metre. The backend
 * sends it. The newest days are missing, because NASA publishes them about five days later.
 */
export const sunshineSchema = z.array(z.object({ day: z.iso.date(), kwhPerM2: z.number() }));

export type Sunshine = z.infer<typeof sunshineSchema>;

/**
 * The sunshine that gives the 4 units of a normal day (`sunHours`). Heat, dust and wiring take a
 * quarter of it. That fits what the company knows about 5 kW: 25 units a day in good weather, 20 on
 * a normal day, 12 to 15 when it is a bit dark, and less than 10 when it is very dark.
 */
const normalSunshine = sunHours / 0.75;

/** The weather by the percentage of a normal day's sunshine. */
const weatherKinds = [
  { kind: "sunny", fromPercent: 110 },
  { kind: "normal", fromPercent: 90 },
  { kind: "cloudy", fromPercent: 50 },
  { kind: "veryCloudy", fromPercent: 0 },
] as const;

/**
 * The company's levels, in units a day for each kilowatt. They are the same everywhere in Sri Lanka.
 * Between `sunnyDay` and `anyWeather`, rain or clouds may be the reason, so the weather decides.
 */
const levels = {
  /** Not even the sunniest day gives this much, so one of the numbers is wrong. */
  impossible: 2 * sunHours,
  /** More is excellent. */
  superb: 5,
  /** The company says "about 4" and "about 5". This is between them. */
  almostSuperb: 4.5,
  good: sunHours,
  /** The least on a normal sunny day. */
  sunnyDay: 3,
  /** Less needs a check in any weather. */
  anyWeather: 1,
};

/** The units that a system made in a number of days. */
export interface SolarOutput extends Period {
  capacityKw: number;
  units: number;
  district: District;
}

export type SolarOutputField = keyof SolarOutput;

export interface SolarCheck {
  /**
   * `fineForWeather` is less than on a sunny day, but enough for the weather of those days. `unsure`
   * is less too, but that weather is not known yet. `impossible` means that a number is wrong.
   */
  verdict:
    "excellent" | "superb" | "good" | "fine" | "fineForWeather" | "low" | "unsure" | "impossible";
  /** Units a day: what the system made, what is normal, and what is enough in that weather. */
  daily: { made: number; normal: number; lowest: number };
  days: number;
  /** The days with measured sunshine. The others count like these. */
  measuredDays: number;
  /** The sunshine as a percentage of a normal day. Missing when no day was measured. */
  weather?: { kind: (typeof weatherKinds)[number]["kind"]; percent: number };
}

/** Compares a system with the company's levels. `sunshine` has the measured days of the period. */
export function checkSystem(
  { capacityKw, units, ...period }: SolarOutput,
  sunshine: Sunshine = [],
): SolarCheck {
  const days = countDays(period);
  const weather = describeWeather(sunshine);
  // With half the sunshine of a normal day, half the units are enough.
  const enough = (levels.sunnyDay * Math.min(weather?.percent ?? 100, 100)) / 100;
  const daily = {
    made: oneDecimal(units / days),
    normal: oneDecimal(capacityKw * sunHours),
    lowest: oneDecimal(capacityKw * Math.max(enough, levels.anyWeather)),
  };
  return {
    verdict: judge(daily, capacityKw, weather !== undefined),
    daily,
    days,
    measuredDays: sunshine.length,
    weather,
  };
}

/** The website shows one decimal, so the verdict has to use the same numbers. */
const oneDecimal = (value: number) => Math.round(value * 10) / 10;

function describeWeather(sunshine: Sunshine): SolarCheck["weather"] {
  if (sunshine.length === 0) return undefined;
  const total = sunshine.reduce((sum, { kwhPerM2 }) => sum + kwhPerM2, 0);
  const percent = Math.round((total / sunshine.length / normalSunshine) * 100);
  const { kind } = weatherKinds.find(({ fromPercent }) => percent >= fromPercent)!;
  return { kind, percent };
}

function judge(
  { made, lowest }: SolarCheck["daily"],
  capacityKw: number,
  knowsWeather: boolean,
): SolarCheck["verdict"] {
  const level = (name: keyof typeof levels) => oneDecimal(capacityKw * levels[name]);
  if (made >= level("impossible")) return "impossible";
  if (made > level("superb")) return "excellent";
  if (made >= level("almostSuperb")) return "superb";
  if (made >= level("good")) return "good";
  if (made >= level("sunnyDay")) return "fine";
  if (made >= lowest) return "fineForWeather";
  return knowsWeather || made < level("anyWeather") ? "low" : "unsure";
}

/** In a longer time, the good months would hide a new fault. */
const mostDays = 366;

/** Checks what a customer entered. The numbers are text without commas, or empty. */
export function validateSolarOutput(input: Record<SolarOutputField, unknown>, lastDay: string) {
  const amount = (missing: ErrorCode) => z.string().min(1, missing).transform(Number);
  const day = z.iso
    .date("dateMissing" satisfies ErrorCode)
    .refine((date) => date <= lastDay, "dayNotOver" satisfies ErrorCode);

  const schema = z
    .object({
      capacityKw: amount("sizeMissing").pipe(
        z.number().positive("sizeMissing" satisfies ErrorCode),
      ),
      // A system that has stopped makes 0 units.
      units: amount("unitsMissing"),
      from: day,
      to: day,
      district: z.enum(districts, "districtMissing" satisfies ErrorCode),
    })
    .refine(({ from, to }) => from <= to, {
      error: "datesSwapped" satisfies ErrorCode,
      path: ["to"],
    })
    .refine((period) => countDays(period) <= mostDays, {
      error: "periodTooLong" satisfies ErrorCode,
      path: ["from"],
    });
  return validate(schema, input);
}
