import { sunrise, sunset, type SolarMoment } from "@dt-energy/shared";
import { createScene } from "./scene/scene";
import { limit } from "./scene/shapes";

/** The still picture shows this time of the day, so the moving picture starts with it. */
const startHour = 10.4;
/** The night passes faster than the day. Both together take about half a minute. */
const hoursPerSecond = { day: 0.65, night: 1.1 };

/** How far the mouse and a finger turn the house, in radians. */
const mouseTurn = 0.34;
const fingerTurn = 0.48;

/** More screen pixels than this are too much work. A computer can do more than a phone. */
const mostPixels = { computer: 6_500_000, phone: 2_600_000 };

interface Stage {
  canvas: HTMLCanvasElement;
  context: WebGL2RenderingContext;
  /** The mouse and fingers turn the house when they move over this part of the page. */
  area: HTMLElement;
  /** The square around the house. The page puts it where the house should be. */
  square: HTMLElement;
  solarAt: (hour: number) => SolarMoment;
  isPaused: () => boolean;
  /** Called with the time of the day for every picture. */
  onPicture: (hour: number) => void;
  /** Called when this device turns out to be too slow. */
  onGiveUp: () => void;
  /** Ends everything when the visitor leaves the page. */
  signal: AbortSignal;
}

/** Runs the 3D house: the day that passes, the turning, and how sharp the picture is. */
export async function play(stage: Stage) {
  const { canvas, square, isPaused, signal } = stage;
  const device = window.matchMedia("(min-width: 961px) and (pointer: fine)").matches
    ? "computer"
    : "phone";
  const scene = await createScene(stage.context, stage.solarAt, device === "computer");
  if (!signal.aborted) await scene.prepare();
  if (signal.aborted) {
    scene.dispose();
    return;
  }

  const listening = new AbortController();
  const clock = dayClock();
  const pointer = followPointer(stage.area, listening.signal);
  const leastSharp = window.devicePixelRatio > 1 ? 1 : 0.8;
  let sharpness = Math.min(window.devicePixelRatio, 2);
  let isOutdated = true;

  function fit() {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const house = square.getBoundingClientRect();
    scene.resize({
      width,
      height,
      square: { size: house.width, left: house.left - left, top: house.top - top },
      ratio: Math.min(sharpness, Math.sqrt(mostPixels[device] / (width * height))),
    });
    isOutdated = true;
  }

  function stop() {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    sight.disconnect();
    listening.abort();
  }

  function giveUp() {
    stop();
    stage.onGiveUp();
    // The last picture stays until the still picture has taken its place.
    setTimeout(() => scene.dispose(), 1500);
  }

  const isTooSlow = speedCheck();
  let frame = 0;
  let previous = 0;
  let seconds = 0;
  let [yaw, pitch] = [0, 0];

  function next(now: number) {
    frame = requestAnimationFrame(next);
    const passed = now - previous;
    // Fast screens ask for 120 pictures a second. Half of them are enough.
    if (passed < 14) return;
    previous = now;

    const slowness = isTooSlow(passed, sharpness > leastSharp);
    if (slowness === "give up") {
      giveUp();
      return;
    }
    if (slowness === "less sharp") {
      sharpness = Math.max(sharpness * 0.75, leastSharp);
      fit();
    }

    // After a break, the day goes on where it was.
    const step = Math.min(passed / 1000, 0.1);
    if (!isPaused()) seconds += step;
    const ease = 1 - Math.exp(-step * pointer.speed);
    const wantedYaw = pointer.yaw + Math.sin(seconds * 0.35) * 0.08;
    const [turn, lift] = [(wantedYaw - yaw) * ease, (pointer.pitch - pitch) * ease];
    if (isPaused() && !isOutdated && Math.abs(turn) + Math.abs(lift) < 0.0001) return;
    yaw += turn;
    pitch += lift;

    const hour = clock(isPaused() ? 0 : step);
    scene.draw({ hour, yaw, pitch, seconds });
    isOutdated = false;
    stage.onPicture(hour);
  }

  const sizes = new ResizeObserver(fit);
  // Nothing is drawn while the house is out of sight.
  const sight = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frame);
    if (!entries.at(-1)!.isIntersecting) return;
    previous = performance.now();
    frame = requestAnimationFrame(next);
  });

  fit();
  scene.draw({ hour: startHour, yaw, pitch, seconds });
  sizes.observe(canvas);
  sizes.observe(square);
  sight.observe(canvas);
  canvas.addEventListener("webglcontextlost", giveUp, { signal: listening.signal });
  signal.addEventListener(
    "abort",
    () => {
      stop();
      scene.dispose();
    },
    { signal: listening.signal },
  );
}

/** Tells the time of the day after some more seconds. */
function dayClock() {
  let hour = startHour;
  return (seconds: number) => {
    const isNight = hour < sunrise || hour > sunset + 1;
    hour = (hour + seconds * hoursPerSecond[isNight ? "night" : "day"]) % 24;
    return hour;
  };
}

/** Where the mouse or a finger wants the house to turn. */
function followPointer(area: HTMLElement, signal: AbortSignal) {
  const wanted = { yaw: 0, pitch: 0, speed: 1.5 };
  let finger: { id: number; from: number } | undefined;

  area.addEventListener(
    "pointerdown",
    ({ pointerType, pointerId, clientX }) => {
      if (pointerType !== "mouse") finger = { id: pointerId, from: clientX };
    },
    { signal },
  );
  area.addEventListener(
    "pointermove",
    ({ pointerType, pointerId, clientX, clientY }) => {
      const { left, top, width, height } = area.getBoundingClientRect();
      if (pointerType === "mouse") {
        wanted.yaw = (0.5 - (clientX - left) / width) * 2 * mouseTurn;
        wanted.pitch = ((clientY - top) / height - 0.5) * 0.14;
        wanted.speed = 4;
      } else if (finger?.id === pointerId) {
        const moved = (finger.from - clientX) / Math.min(width, 600);
        wanted.yaw = limit(moved * 2 * fingerTurn, -fingerTurn, fingerTurn);
        wanted.speed = 10;
      }
    },
    { signal },
  );
  // Afterwards the house turns back slowly.
  for (const name of ["pointerleave", "pointercancel"] as const) {
    area.addEventListener(
      name,
      () => {
        finger = undefined;
        Object.assign(wanted, { yaw: 0, pitch: 0, speed: 1.5 });
      },
      { signal },
    );
  }
  return wanted;
}

/** Watches the time between two pictures, a second at a time. */
function speedCheck() {
  // The first pictures always take longer.
  let pictures = -3;
  let time = 0;
  return (passed: number, canBeLessSharp: boolean): "less sharp" | "give up" | undefined => {
    pictures += 1;
    if (pictures <= 0) return undefined;
    // One long break, like in another tab, doesn't mean that the device is slow.
    time += Math.min(passed, 400);
    if (time < 1000) return undefined;
    const average = time / pictures;
    pictures = time = 0;
    if (average > 160) return "give up";
    if (average > 40 && canBeLessSharp) return "less sharp";
    return average > 60 ? "give up" : undefined;
  };
}
