import { useEffect, useRef } from "react";
import { CircleCheck, CircleQuestionMark, CloudSun, TriangleAlert } from "lucide-react";
import { fill, type Messages, type SolarCheck, type SolarOutput } from "@dt-energy/shared";
import { hasBackend } from "@/lib/api";
import { formatQuantity } from "@/lib/numbers";
import calculatorStyles from "./calculator.module.css";
import styles from "./solar-check.module.css";

/** What a customer entered, and what we make of it. */
export interface CheckedSystem extends SolarOutput, SolarCheck {}

const icons = {
  excellent: CircleCheck,
  superb: CircleCheck,
  good: CircleCheck,
  fine: CircleCheck,
  fineForWeather: CircleCheck,
  low: TriangleAlert,
  unsure: CloudSun,
  impossible: CircleQuestionMark,
};

export function SolarCheckResult({
  system,
  text,
  onAsk,
}: {
  system: CheckedSystem | undefined;
  text: Messages["solarCheck"];
  onAsk: (system: CheckedSystem) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // On a phone the result is below the form. On a computer its start can be above the screen, or
  // behind the header, which covers as much as the padding.
  useEffect(() => {
    const result = ref.current;
    if (!system || !result) return;
    result.focus({ preventScroll: true });
    const { scrollPaddingTop } = getComputedStyle(document.documentElement);
    const isAbove = result.getBoundingClientRect().top < parseFloat(scrollPaddingTop);
    result.scrollIntoView({ block: isAbove ? "start" : "nearest" });
  }, [system]);

  return (
    <div ref={ref} className={calculatorStyles.result} tabIndex={-1}>
      {system ? <Verdict system={system} text={text} onAsk={onAsk} /> : <p>{text.empty}</p>}
    </div>
  );
}

function Verdict({
  system,
  text,
  onAsk,
}: {
  system: CheckedSystem;
  text: Messages["solarCheck"];
  onAsk: (system: CheckedSystem) => void;
}) {
  const { verdict, daily, days, measuredDays, weather } = system;
  const Icon = icons[verdict];
  // Without the weather, customers have to decide for themselves if it was the reason.
  const mayBeFaulty = verdict === "low" || (verdict === "unsure" && !hasBackend);
  const size = formatQuantity(system.capacityKw);
  const units = formatQuantity(system.units);
  const [beforeUnits, afterUnits] = text.unitsADay.split("{units}");
  const unitsADay = (amount: number) => fill(text.unitsADay, { units: formatQuantity(amount) });

  return (
    <>
      <h2 className={styles.verdict} data-verdict={verdict}>
        <Icon size={34} aria-hidden="true" />
        {text.verdicts[verdict]}
      </h2>
      {verdict !== "impossible" && (
        <>
          <p>
            {beforeUnits}
            <span className={calculatorStyles.size}>{formatQuantity(daily.made)}</span>
            {afterUnits}
          </p>
          <dl>
            <div>
              <dt>{text.made}</dt>
              <dd>{fill(text.madeUnits, { units })}</dd>
            </div>
            <div>
              <dt>{fill(text.normal, { size })}</dt>
              <dd>{unitsADay(daily.normal)}</dd>
            </div>
            {weather && (
              <div>
                <dt>{text.weather}</dt>
                <dd>{fill(text.sunshine[weather.kind], { percent: weather.percent })}</dd>
              </div>
            )}
            <div>
              <dt>{text.lowest[weather ? "weather" : "sunnyDay"]}</dt>
              <dd>{unitsADay(daily.lowest)}</dd>
            </div>
          </dl>
          {weather && measuredDays < days && (
            <p>{fill(text.weatherMissing, { missing: days - measuredDays, days })}</p>
          )}
        </>
      )}
      <p>{fill(text.advice[verdict], { size, units })}</p>
      {mayBeFaulty && (
        <>
          <ul className={styles.causes}>
            {text.causes.map((cause) => (
              <li key={cause}>{cause}</li>
            ))}
          </ul>
          <button type="button" className="button" onClick={() => onAsk(system)}>
            {text.askButton}
          </button>
        </>
      )}
      {weather && verdict !== "impossible" && (
        <p className={calculatorStyles.note}>
          {text.source} <a href="https://power.larc.nasa.gov/">NASA POWER</a>
        </p>
      )}
    </>
  );
}
