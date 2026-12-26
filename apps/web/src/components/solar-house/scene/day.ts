import { Color, Vector2, Vector3 } from "three";
import { sunrise, sunset } from "@dt-energy/shared";
import { limit } from "./shapes";

/** How the sun and the sky look at one time of the day. */
export interface Daylight {
  zenith: Color;
  middle: Color;
  horizon: Color;
  sunColor: Color;
  /** How strongly the sun or the moon shines on the house. */
  sun: number;
  /** How bright it is in the shade. */
  shade: number;
  /** How far the lamps are on, from 0 to 1. */
  lamps: number;
  /** How well one can see the stars and the moon, from 0 to 1. */
  stars: number;
  /** Where the light of the sun or the moon comes from. */
  direction: Vector3;
  /** Where the sun stands in the picture: right of and above the middle of the horizon. */
  place: Vector2;
  /** 0 when the sun is below the trees, 1 when it is up. */
  shown: number;
  /** From -1 (morning) to 1 (evening). */
  across: number;
}

/** The light comes from the sun between these hours, and from the moon in the others. */
const [dawn, dusk] = [5.2, 18.8];

/**
 * A clear day and night. Between two of these moments, everything changes slowly.
 * Hour, sky from high to low, colour and strength of the light, light in the shade, lamps, stars.
 */
const moments = (
  [
    [4.4, "#071a33", "#0f2f4e", "#25506d", "#a9d0e6", 0.85, 1, 1, 1],
    [dawn, "#0d2745", "#1b4363", "#33647f", "#ffc08a", 0, 0.8, 1, 0.3],
    [5.6, "#1c4a6c", "#64858c", "#cfab78", "#ffb980", 0.3, 0.9, 0.9, 0.1],
    [6, "#2e6d9c", "#c9bfa0", "#ffb46b", "#ffae6c", 0.7, 1, 0.8, 0],
    [7, "#4793c9", "#bcd6d3", "#ffe0a8", "#ffd49e", 2.3, 1.5, 0, 0],
    [9.5, "#2374c6", "#7db8e4", "#d8ebf4", "#ffeed4", 3.3, 1.9, 0, 0],
    [13, "#1b67bf", "#6eaee0", "#cfe6f3", "#fff6e8", 3.5, 2, 0, 0],
    [15.8, "#2a7ac4", "#93c2dd", "#f0ead2", "#ffe6ba", 3.3, 1.8, 0, 0],
    [17.2, "#3f88ba", "#dfcfa6", "#ffcb80", "#ffc27e", 2.6, 1.5, 0.1, 0],
    [18, "#256183", "#e3c08c", "#ffa152", "#ffa05c", 1, 1.15, 0.8, 0],
    [18.5, "#123c5c", "#54777f", "#e39f63", "#ff8a4a", 0, 0.9, 1, 0],
    [18.8, "#0f3150", "#305a6c", "#94937c", "#ff8a4a", 0, 0.85, 1, 0.1],
    [19.1, "#0d2745", "#1b4363", "#33647f", "#a9d0e6", 0, 0.8, 1, 0.3],
    [20, "#071a33", "#0f2f4e", "#25506d", "#a9d0e6", 0.85, 1, 1, 1],
  ] as const
).map(([hour, zenith, middle, horizon, sunColor, sun, shade, lamps, stars]) => ({
  hour,
  zenith: new Color(zenith),
  middle: new Color(middle),
  horizon: new Color(horizon),
  sunColor: new Color(sunColor),
  sun,
  shade,
  lamps,
  stars,
}));

/** Where the light of the moon comes from. */
const moonlight = new Vector3(-0.5, 0.75, 0.7).normalize();

export function daylightAt(hour: number): Daylight {
  const found = moments.findIndex((moment) => moment.hour > hour);
  const next = found === -1 ? moments.length - 1 : Math.max(found, 1);
  const [before, after] = [moments[next - 1], moments[next]];
  const part = limit((hour - before.hour) / (after.hour - before.hour));
  const between = (name: "sun" | "shade" | "lamps" | "stars") =>
    before[name] + (after[name] - before[name]) * part;
  const blend = (name: "zenith" | "middle" | "horizon" | "sunColor") =>
    before[name].clone().lerp(after[name], part);

  const angle = ((hour - sunrise) / (sunset - sunrise)) * Math.PI;
  const across = -Math.cos(angle);
  const up = Math.sin(angle);
  return {
    zenith: blend("zenith"),
    middle: blend("middle"),
    horizon: blend("horizon"),
    sunColor: blend("sunColor"),
    sun: between("sun"),
    shade: between("shade"),
    lamps: between("lamps"),
    stars: between("stars"),
    direction:
      hour > dawn && hour < dusk
        ? new Vector3(across * 1.05, Math.max(0.26 + up * 0.95, 0.14), 0.78).normalize()
        : moonlight,
    place: new Vector2(across * 0.36 + 0.03, up * 0.215 - 0.01),
    shown: limit((up + 0.1) * 7),
    across,
  };
}
