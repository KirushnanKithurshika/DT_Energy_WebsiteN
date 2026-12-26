/** Days are written as 2026-11-30, so the later one is also the larger text. */

/** From one day to another. Both of them count. */
export interface Period {
  from: string;
  to: string;
}

const oneHour = 60 * 60 * 1000;
const oneDay = 24 * oneHour;

const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);

/** The date in Sri Lanka, which is five and a half hours ahead of UTC all year. */
export function dayInSriLanka(time = Date.now()): string {
  return isoDate(time + 5.5 * oneHour);
}

/** The last day that solar panels have finished. That is today from 6 p.m. */
export function lastFullDay(now = Date.now()): string {
  return dayInSriLanka(now - 18 * oneHour);
}

export function addDays(day: string, count: number): string {
  return isoDate(Date.parse(day) + count * oneDay);
}

export function countDays({ from, to }: Period): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / oneDay) + 1;
}

/** Every day of the month that a day is in. */
export function wholeMonth(day: string): Period {
  const [year, month] = day.split("-").map(Number);
  return { from: `${day.slice(0, 7)}-01`, to: isoDate(Date.UTC(year, month, 0)) };
}

/** The last month that is over, when `lastDay` is the last day that is over. */
export function lastWholeMonth(lastDay: string): Period {
  const { from: currentMonth } = wholeMonth(addDays(lastDay, 1));
  return wholeMonth(addDays(currentMonth, -1));
}
