import { addDays, wholeMonth, type Period } from "./dates";

/**
 * Finds the size of a solar system and the units it made in a screenshot from an inverter app.
 * Every app looks different, so this goes by the units (kWp, kWh) and by the label beside each
 * number. It leaves out what it can't find, and customers check the rest before they use it.
 */

/** A part of a picture, in pixels. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** A word that was read from a picture, and where it is. */
export interface Word extends Box {
  text: string;
}

/** A value, and the part of the picture that shows it. */
export interface Found<Value> {
  value: Value;
  box: Box;
}

export interface ScreenshotDetails {
  capacityKw?: Found<number>;
  units?: Found<number>;
  /** The days of these units. There is no box when the picture shows no date. */
  period?: { value: Period; box?: Box };
}

/**
 * @param pictureDay The day the picture was made, for apps that say "This month" without a date.
 * @param lastDay The last day that is over.
 */
export function readScreenshot(
  words: readonly Word[],
  pictureDay: string,
  lastDay: string,
): ScreenshotDetails {
  const phrases = joinWords(words);
  const quantities = phrases.flatMap((phrase) => findQuantities(phrase, phrases));
  const today = addDays(lastDay, 1);
  const dates = phrases
    .flatMap((phrase) => findDate(phrase, phrases) ?? [])
    .filter(({ day }) => day <= today);

  const details: ScreenshotDetails = {};
  const capacity = findCapacity(quantities);
  if (capacity) details.capacityKw = { value: capacity.value, box: capacity.box };

  const production = findProduction(quantities, dates);
  if (production) {
    const { units, span, date } = production;
    details.units = { value: units.value, box: units.box };
    details.period = {
      value: periodUntil(span, date ?? { day: pictureDay, span: "day" }, lastDay),
      box: date?.box,
    };
  }
  return details;
}

// What the labels say

const capacityLabel = /capacity|install|size/i;
const inverterLabel = /rated|nominal/i;
const productionLabel = /yield|generat|produc|energy/i;
const lifetimeLabel = /total|lifetime|cumul|accum/i;

/** Energy that the panels didn't make, or that they made at another time. */
const otherEnergyLabel =
  /consum|load|\buse|usage|import|export|feed|grid|purchas|bought|sold|batter|storage|charg|self|sav|last|previous|yester/i;

const otherDateLabel = /connect|install|commission|creat|built|warrant|since|start/i;

/** From short to long. */
const spans = ["day", "month", "year"] as const;
type Span = (typeof spans)[number];

/** A month says more about a system than a day, so it comes first. */
const spanLabels: readonly [Span, RegExp][] = [
  ["month", /month/i],
  ["day", /today|daily|\bday\b/i],
  ["year", /year|annual/i],
];

const knownLabels = [
  capacityLabel,
  inverterLabel,
  /power/i,
  productionLabel,
  lifetimeLabel,
  otherEnergyLabel,
  otherDateLabel,
  ...spanLabels.map(([, label]) => label),
];

/** Leaves out other text near a number, such as the owner's name. */
const isLabel = (text: string) => !/\d/.test(text) && knownLabels.some((label) => label.test(text));

// The size, the units and their time

function findCapacity(quantities: readonly Quantity[]): Quantity | undefined {
  const sizes = quantities.filter(
    ({ value, unit, label }) => value >= 1 && unit !== "kWh" && !/batter|storage|load/i.test(label),
  );
  // Only the size of panels is in kWp. A number in kW is often the power at this moment.
  return (
    sizes.find(({ unit }) => unit === "kWp") ??
    sizes.find(({ label }) => capacityLabel.test(label)) ??
    sizes.find(({ label }) => inverterLabel.test(label))
  );
}

function findProduction(quantities: readonly Quantity[], dates: readonly ShownDate[]) {
  const energy = quantities.filter(
    ({ unit, label }) => unit === "kWh" && !otherEnergyLabel.test(label),
  );

  for (const [span, spanLabel] of spanLabels) {
    const units = energy.find(({ label }) => spanLabel.test(label));
    if (!units) continue;
    // "Today" and "This month" are about the moment of the picture, so the latest date fits best.
    const [date] = dates
      .filter((shown) => spans.indexOf(shown.span) <= spans.indexOf(span))
      .sort((a, b) => b.day.localeCompare(a.day));
    return { units, span, date };
  }

  // On a page with a chart, only the date above it tells which day, month or year it is about.
  const units = energy.find(({ label }) => !lifetimeLabel.test(label));
  const [date] = dates;
  return units && date && { units, span: date.span, date };
}

/** The days of a month or a year that are over. At least its first day, even when that is today. */
function periodUntil(span: Span, date: Pick<ShownDate, "day" | "span">, lastDay: string): Period {
  const year = date.day.slice(0, 4);
  const whole = {
    day: { from: date.day, to: date.day },
    month: wholeMonth(date.day),
    year: { from: `${year}-01-01`, to: `${year}-12-31` },
  }[span];
  const lastShown = date.span === "day" ? date.day : whole.to;
  const [to] = [whole.to, lastShown, lastDay].sort();
  return { from: whole.from, to: to < whole.from ? whole.from : to };
}

// Numbers with a unit

interface Quantity extends Found<number> {
  unit: "kWh" | "kW" | "kWp";
  label: string;
}

const number = String.raw`(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:[.,]\d+)?)`;
/** Small units are hard to read. The k often looks like « or gets lost, and the h like an n. */
const unit = String.raw`([«<kMG]?)\s?w{1,2}([hnp]?)(?![a-z/])`;

const numberWithUnit = new RegExp(String.raw`${number}\s?${unit}`, "gi");
const numberAlone = new RegExp(String.raw`^\W*${number}\W*$`);
const unitInLabel = new RegExp(String.raw`(?:^|[\s(/])${unit}`, "i");

function findQuantities(phrase: Word, phrases: readonly Word[]): Quantity[] {
  const alone = numberAlone.exec(phrase.text);
  if (alone) {
    const label = findLabel(phrase, phrases);
    const inLabel = label && unitInLabel.exec(label.text);
    return inLabel ? [toQuantity(alone[1], inLabel, phrase, label)] : [];
  }

  const matches = [...phrase.text.matchAll(numberWithUnit)];
  let start = 0;
  return matches.map((match, index) => {
    const before = phrase.text.slice(start, match.index);
    start = match.index + match[0].length;
    const after = phrase.text.slice(start, matches[index + 1]?.index);
    const text = [before, after].find(isLabel);
    const label = text ? { ...phrase, text } : findLabel(phrase, phrases);
    return toQuantity(match[1], match.slice(1), phrase, label);
  });
}

function toQuantity(
  digits: string,
  [, prefix, suffix]: readonly string[],
  phrase: Word,
  label?: Word,
): Quantity {
  const unit = suffix === "" ? "kW" : /p/i.test(suffix) ? "kWp" : "kWh";
  const scale = /m/i.test(prefix) ? 1000 : /g/i.test(prefix) ? 1_000_000 : 1;
  // Some apps show the size in watts, but none of them shows the units in watt-hours.
  const inWatts = prefix === "" && unit !== "kWh";
  const value = Number(digits.replace(/,(?=\d{3})/g, "").replace(",", "."));
  return {
    value: Math.round((inWatts ? value / 1000 : value * scale) * 100) / 100,
    unit,
    label: label?.text ?? "",
    box: label ? around(phrase, label) : phrase,
  };
}

// Dates

interface ShownDate {
  span: Span;
  /** For a month or a year, its first day. */
  day: string;
  box: Box;
}

/** The formats, and what each of their parts is: a day, a month or a year. */
const dateFormats: readonly [string, RegExp][] = [
  ["ymd", /(20\d\d)[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/],
  ["dmy", /\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d\d)/],
  // Two digits, because the 2026-1 that is left of an unclear 2026-12-23 is not January.
  ["ym", /(20\d\d)[-/.](\d\d)(?!\d)/],
  ["my", /\b(\d\d)[-/.](20\d\d)/],
  ["mdy", /\b([a-z]{3})[a-z]*\.? (\d{1,2}),? (20\d\d)/i],
  ["dmy", /\b(?:(\d{1,2}) )?([a-z]{3})[a-z]*[.,]? (20\d\d)/i],
  ["y", /^\W*(20\d\d)\W*$/],
];

const monthNames = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");

function findDate(phrase: Word, phrases: readonly Word[]): ShownDate | undefined {
  const label = isLabel(phrase.text.replace(/\d/g, "")) ? phrase : findLabel(phrase, phrases);
  if (label && otherDateLabel.test(label.text)) return undefined;

  for (const [order, format] of dateFormats) {
    const parts = format.exec(phrase.text)?.slice(1);
    if (!parts) continue;
    const part = (name: string): string | undefined => parts[order.indexOf(name)];
    const month = part("m") ?? "1";
    const numbers = [
      Number(month) || monthNames.indexOf(month.toLowerCase()) + 1,
      Number(part("d") ?? 1),
    ];
    // Some phones write the month first: 12/23/2026.
    if (numbers[0] > 12) numbers.reverse();
    if (numbers[0] < 1 || numbers[0] > 12) continue;
    return {
      span: part("d") ? "day" : part("m") ? "month" : "year",
      day: [part("y"), ...numbers.map((value) => String(value).padStart(2, "0"))].join("-"),
      box: phrase,
    };
  }
  return undefined;
}

// Where the words are

const height = ({ top, bottom }: Box) => bottom - top;

const onOneLine = (a: Box, b: Box) =>
  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(height(a), height(b)) / 2;

const inOneColumn = (a: Box, b: Box) => Math.min(a.right, b.right) > Math.max(a.left, b.left);

/** The empty space between two boxes, where one is above the other. */
const space = (a: Box, b: Box) => Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom);

const around = (a: Box, b: Box): Box => ({
  left: Math.min(a.left, b.left),
  top: Math.min(a.top, b.top),
  right: Math.max(a.right, b.right),
  bottom: Math.max(a.bottom, b.bottom),
});

/** Joins the words that stand close together on a line, such as "Monthly" and "Yield". */
function joinWords(words: readonly Word[]): Word[] {
  const phrases: Word[] = [];
  for (const word of [...words].sort((a, b) => a.left - b.left)) {
    const index = phrases.findIndex(
      (phrase) =>
        onOneLine(phrase, word) &&
        word.left - phrase.right < Math.max(height(phrase), height(word)) * 0.8,
    );
    const phrase = phrases[index];
    if (phrase) {
      phrases[index] = { ...around(phrase, word), text: `${phrase.text} ${word.text}` };
    } else {
      phrases.push(word);
    }
  }
  return phrases.sort((a, b) => a.top - b.top);
}

/** The label beside a number on the left, or else the closest one above or below it. */
function findLabel(number: Word, phrases: readonly Word[]): Word | undefined {
  const [beside] = phrases
    .filter((phrase) => onOneLine(phrase, number) && phrase.right <= number.left)
    .sort((a, b) => b.right - a.right);
  if (beside && isLabel(beside.text)) return beside;

  const label = closest(
    number,
    phrases.filter(({ text }) => isLabel(text)),
    height(number) * 2,
  );
  if (!label) return undefined;

  // The unit or another word can be on a second line: "Yield this month" and "(kWh)".
  const isAbove = label.top < number.top;
  const outside = phrases.filter(
    ({ top, text }) => !/\d/.test(text) && (isAbove ? top < label.top : top > label.top),
  );
  const second = closest(label, outside, height(label) * 0.8);
  return second ? { ...around(label, second), text: `${label.text} ${second.text}` } : label;
}

function closest(to: Word, among: readonly Word[], limit: number): Word | undefined {
  const [first] = among
    .filter((word) => inOneColumn(word, to) && !onOneLine(word, to) && space(word, to) < limit)
    .sort((a, b) => space(a, to) - space(b, to));
  return first;
}
