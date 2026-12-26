"use client";

import { useId, useLayoutEffect, useState } from "react";

/**
 * One bar in a chart that the reader guesses before seeing it. Guessing first helps people remember
 * a number, and nothing depends on it: without JavaScript the bar is simply drawn.
 */
export function GuessBar({ label, detail, value, shown, max = 1, unit = "%", answer }: {
  label: string;
  detail: string;
  /** The real value, on the same scale as `max`. */
  value: number;
  /** The real value as the chart prints it. */
  shown: string;
  max?: number;
  unit?: "%" | "";
  /** One sentence shown with the answer. */
  answer: string;
}) {
  const [state, setState] = useState<"drawn" | "asking" | "answered">("drawn");
  const [guess, setGuess] = useState(50);
  const id = useId();
  const printed = unit === "%" ? `${guess}%` : String(Math.round((guess / 100) * max));

  useLayoutEffect(() => setState("asking"), []);

  return (
    <li className={`share-bar guess guess--${state}`}>
      <label className="share-bar__label" htmlFor={state === "asking" ? id : undefined}>
        {label}
        <small>{detail}</small>
      </label>
      <span className="share-bar__plot">
        {state === "asking" ? (
          <input id={id} type="range" min={0} max={100} value={guess} aria-valuetext={printed} onChange={(event) => setGuess(Number(event.target.value))} />
        ) : (
          <span className="share-bar__fill" style={{ width: `${(value / max) * 100}%` }} aria-hidden="true" />
        )}
        {state === "answered" ? <span className="guess__mark" style={{ left: `${guess}%` }} aria-hidden="true" /> : null}
      </span>
      <strong>{state === "asking" ? `${printed}?` : shown}</strong>
      <p className="guess__line" role="status">
        {state === "asking" ? (
          <button type="button" onClick={() => setState("answered")}>Drag to guess, then show the answer</button>
        ) : (
          <>{state === "answered" ? `You guessed ${printed}. ` : null}{answer}</>
        )}
      </p>
    </li>
  );
}
