"use client";

import { useLayoutEffect, useState } from "react";
import { example } from "@/lib/investigations/retail-forecast";

const days = [...example.before, ...example.after];
const top = Math.max(...days, ...example.model) * 1.08;
const from = (example.before.length / days.length) * 100;
const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const sold = Math.round(mean(example.after));
const forecast = Math.round(mean(example.model));
const typicalMiss = Math.round(mean(example.after.map((units, day) => Math.abs(units - example.model[day]))));
const usual = Math.round(mean(example.before));

/**
 * One product in one store. The last four weeks sit behind a curtain until the reader has guessed.
 * Without JavaScript the curtain is already up.
 */
export function ForecastCurtain() {
  const [state, setState] = useState<"open" | "hidden" | "answered">("open");
  const [guess, setGuess] = useState(usual);
  const hidden = state === "hidden";

  useLayoutEffect(() => setState("hidden"), []);

  return (
    <figure className="curtain" data-place>
      <figcaption>
        <strong>Units sold each day, one product in one store</strong>
        <span>{example.product} at {example.store}, {example.span}</span>
      </figcaption>
      <div className="curtain__plot" role="img" aria-label={`Daily sales. Eight weeks before the forecast averaged ${usual} units a day. ${hidden ? "The next four weeks are hidden." : `The next four weeks averaged ${sold}, and the model forecast ${forecast}.`}`}>
        <svg viewBox={`0 0 ${days.length} 100`} preserveAspectRatio="none" aria-hidden="true">
          {days.map((units, day) => (
            <rect key={day} className={day < example.before.length ? undefined : "curtain__new"} x={day + 0.14} width={0.72} y={100 - (units / top) * 100} height={(units / top) * 100} />
          ))}
          <polyline points={example.model.map((units, day) => `${example.before.length + day + 0.5},${100 - (units / top) * 100}`).join(" ")} />
        </svg>
        <div className="curtain__cloth" data-open={!hidden || undefined} style={{ left: `${from}%` }} aria-hidden="true">
          <span>Not yet</span>
        </div>
        {state === "open" ? null : <span className="curtain__guess" style={{ left: `${from}%`, bottom: `${(guess / top) * 100}%` }} aria-hidden="true">{hidden ? <b>{guess}</b> : null}</span>}
      </div>
      <div className="curtain__dates" aria-hidden="true">
        <span>{example.dates.first}</span>
        <span style={{ left: `${from}%` }}>{example.dates.origin}</span>
      </div>
      <div className="curtain__below">
        {hidden ? (
          <div className="curtain__ask">
            <label>
              <span>Your guess for the next four weeks: <b>{guess} a day</b></span>
              <input type="range" min={0} max={Math.floor(top)} value={guess} aria-valuetext={`${guess} units a day`} onChange={(event) => setGuess(Number(event.target.value))} />
            </label>
            <button type="button" onClick={() => setState("answered")}>Lift the curtain</button>
          </div>
        ) : null}
        <p role="status">
          {hidden ? null : (
            <>
              {state === "answered" ? <>You said <b>{guess} a day</b>. </> : null}
              The model, the green line, said <b>{forecast}</b>. The store sold <b>{sold}</b>.
              The model was close on the average, but off by {typicalMiss} on a typical day.
            </>
          )}
        </p>
      </div>
    </figure>
  );
}
