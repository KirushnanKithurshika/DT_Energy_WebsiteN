"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Pause, Play, Sun } from "lucide-react";
import { fill, solarDay, sunHours, sunrise, sunset, type Messages } from "@dt-energy/shared";
import styles from "./solar-house.module.css";

/** The system on the roof of the house, in kilowatts: eight panels of 625 watts. */
const capacityKw = 5;
const wholeDay = capacityKw * sunHours;
const solarAt = solarDay(capacityKw);

/**
 * The 3D solar house. It starts as a still picture and begins to move after the page has loaded, but
 * only on devices that are fast enough for it.
 */
export function SolarHouse({ text }: { text: Messages["solarHouse"] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const squareRef = useRef<HTMLDivElement>(null);
  const isPausedRef = useRef(false);
  const [isPaused, setPaused] = useState(false);
  /** The time of the day, while the house is moving. */
  const [hour, setHour] = useState<number>();
  const isMoving = hour !== undefined;

  useEffect(() => {
    const visit = new AbortController();
    const { signal } = visit;

    async function start() {
      const canvas = canvasRef.current!;
      const context = openGraphics(canvas);
      if (!context) return;
      const { play } = await import("./play");
      if (signal.aborted) return;
      await play({
        canvas,
        context,
        area: canvas.closest("section")!,
        square: squareRef.current!,
        solarAt,
        isPaused: () => isPausedRef.current,
        // The counter doesn't have to follow every single picture.
        onPicture: (now) => setHour(Math.round(now * 20) / 20),
        onGiveUp: () => setHour(undefined),
        signal,
      });
    }

    if (prefersMoving()) whenIdle(() => start().catch(() => setHour(undefined)), signal);
    return () => visit.abort();
  }, []);

  function togglePause() {
    isPausedRef.current = !isPaused;
    setPaused(!isPaused);
  }

  const isNight = isMoving && (hour < sunrise || hour >= sunset);
  const { units, charge } = isMoving ? solarAt(hour) : { units: wholeDay, charge: 1 };
  const [sentence, amount] = isNight
    ? [text.left, `${Math.round(charge * 100)}%`]
    : isMoving
      ? [text.today, units.toFixed(1)]
      : [text.aDay, `${wholeDay}`];
  const [before, after] = sentence.split("{amount}");
  return (
    <>
      <div className={styles.stage}>
        <div ref={squareRef} className={styles.square}>
          <picture>
            <source
              media="(max-width: 960px) and (max-aspect-ratio: 5/4)"
              srcSet="/images/solar-house-mobile.webp, /images/solar-house-mobile-sharp.webp 1.5x"
            />
            <img
              src="/images/solar-house.webp"
              srcSet="/images/solar-house.webp, /images/solar-house-sharp.webp 1.5x"
              alt={fill(text.description, { size: capacityKw, units: wholeDay })}
              fetchPriority="high"
            />
          </picture>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className={`${styles.canvas} ${isMoving ? styles.moving : ""}`}
        aria-hidden="true"
      />
      <div className={styles.card}>
        {/* The description of the picture says the same, without numbers that change all the time. */}
        <div aria-hidden="true">
          {/* Both lines take up their space, so that the card doesn't change its size in the evening. */}
          <p className={styles.about}>
            <span className={isNight ? styles.hidden : ""}>
              {fill(text.system, { size: capacityKw })}
            </span>
            <span className={isNight ? "" : styles.hidden}>
              <Moon /> {text.atNight}
            </span>
          </p>
          <p className={styles.amount}>
            {before}
            <strong>{amount}</strong>
            {after}
          </p>
          <div className={styles.bar}>
            <div style={{ transform: `scaleX(${isNight ? charge : units / wholeDay})` }} />
          </div>
        </div>
        {isMoving ? (
          <button
            type="button"
            aria-label={isPaused ? text.play : text.pause}
            onClick={togglePause}
          >
            {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
        ) : (
          <Sun className={styles.sun} aria-hidden="true" />
        )}
      </div>
    </>
  );
}

/** Older phones, and people who want less movement or less data, keep the still picture. */
function prefersMoving(): boolean {
  const {
    connection,
    deviceMemory = 8,
    hardwareConcurrency,
  } = navigator as Navigator & {
    connection?: { saveData?: boolean };
    /** In gigabytes. Only some browsers tell it. */
    deviceMemory?: number;
  };
  return !(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    connection?.saveData ||
    deviceMemory < 3 ||
    hardwareConcurrency < 4
  );
}

/** Gives nothing when the device has no graphics chip that the browser can use. */
function openGraphics(canvas: HTMLCanvasElement) {
  return canvas.getContext("webgl2", { antialias: true, failIfMajorPerformanceCaveat: true });
}

/** Waits until the page has loaded and the browser has nothing more important to do. */
function whenIdle(run: () => void, signal: AbortSignal) {
  const wait = () => {
    const runNow = () => !signal.aborted && run();
    // Safari doesn't have requestIdleCallback.
    if ("requestIdleCallback" in window) window.requestIdleCallback(runNow, { timeout: 2000 });
    else setTimeout(runNow, 300);
  };
  if (document.readyState === "complete") wait();
  else window.addEventListener("load", wait, { once: true, signal });
}
