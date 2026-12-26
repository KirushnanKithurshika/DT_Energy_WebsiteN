import { sunHours } from "./solar";

/** When the sun comes up and goes down in Sri Lanka, on the average day. */
export const sunrise = 6;
export const sunset = 18;

/** How many units the battery holds. */
const batterySize = 10;
/** The battery takes at most this much power, in kilowatts, so that the grid gets some at the same time. */
const mostCharging = 1.5;
/** On a normal day, the battery is full before this time. */
const fullBy = 15;
const stepsPerHour = 30;

/** All power is in kilowatts. */
export interface SolarMoment {
  /** What the panels make. */
  power: number;
  /** What the home uses. */
  home: number;
  /** What the battery takes. Below 0, the battery gives it to the home. */
  charging: number;
  grid: number;
  /** The units that the panels made since the morning. */
  units: number;
  /** How full the battery is, from 0 to 1. */
  charge: number;
}

/** A home needs a little all the time, more in the morning, and the most in the evening. */
function homeUse(hour: number) {
  const around = (middle: number, width: number) => Math.exp(-(((hour - middle) / width) ** 2));
  return 0.3 + 0.25 * around(6.8, 1.2) + 0.7 * around(20, 2);
}

/**
 * A normal day and night of a home with solar panels and a battery. The power of the panels grows until
 * noon and falls until the evening, so that the whole day gives sunHours units for each kilowatt. The home
 * gets it first, then the battery, and the grid gets the rest. At night, the battery runs the home.
 */
export function solarDay(capacityKw: number): (hour: number) => SolarMoment {
  const wholeDay = capacityKw * sunHours;
  const partOfDay = (hour: number) =>
    Math.min(Math.max((hour - sunrise) / (sunset - sunrise), 0), 1);

  function flows(hour: number, charge: number) {
    const power = (wholeDay / (sunset - sunrise)) * (1 - Math.cos(2 * Math.PI * partOfDay(hour)));
    const home = homeUse(hour);
    const left = power - home;
    // The last bit goes in more slowly, like with a real battery.
    const charging = Math.min(left, mostCharging * Math.min((1 - charge) * 20, 1));
    return { power, home, charging, grid: left - charging };
  }

  // How full the battery is, step by step, from one afternoon to the next.
  const charges = [1];
  for (let step = 0; step < 24 * stepsPerHour; step++) {
    const { charging } = flows((fullBy + step / stepsPerHour) % 24, charges[step]);
    charges.push(charges[step] + charging / stepsPerHour / batterySize);
  }

  return (hour) => {
    const place = ((hour - fullBy + 24) % 24) * stepsPerHour;
    const step = Math.floor(place);
    const charge = charges[step] + (charges[step + 1] - charges[step]) * (place - step);
    const part = partOfDay(hour);
    return {
      ...flows(hour, charge),
      units: wholeDay * (part - Math.sin(2 * Math.PI * part) / (2 * Math.PI)),
      charge,
    };
  };
}
