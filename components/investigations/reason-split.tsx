"use client";

import { useState } from "react";
import { getAirline, percent } from "@/lib/investigations/plane-swaps";

const lines = [
  { name: "Southwest", tone: "quiet" },
  { name: "United", tone: "quiet" },
  { name: "American", tone: "ink" },
  { name: "Delta", tone: "accent" },
].map(({ name, tone }) => {
  const { late, swapped } = getAirline(name);
  if (!late) throw new Error(`No late planes for ${name}`);
  return { name, tone, late: late.filed, swapped: swapped.filed };
});

const y = (share: number) => (1 - share) * 100;

/** The main chart: four airlines start together on late planes and fan out on swaps. */
export function ReasonSplit() {
  const [picked, setPicked] = useState<string | null>(null);
  const line = lines.find((item) => item.name === picked);

  return (
    <figure className="reason-split" data-place>
      <figcaption>
        <strong>How often each airline files “late arriving aircraft”</strong>
        <span>
          {line
            ? `${line.name}: ${percent(line.late)} when its plane was late, ${percent(line.swapped)} after a swap`
            : "Share of late flights, eight months, July 2024 to July 2026"}
        </span>
      </figcaption>
      <div className="reason-split__heads" aria-hidden="true">
        <p>Its plane really came in late</p>
        <p>An on-time plane was swapped in</p>
      </div>
      <div className="reason-split__frame">
        <p className="reason-split__start" style={{ top: `${y(0.905)}%` }} aria-hidden="true">86% to 95%</p>
        <div className="reason-split__plot" onPointerLeave={() => setPicked(null)}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((level) => <line key={level} x1="0" x2="100" y1={level} y2={level} />)}
            {lines.map((item) => (
              <g key={item.name} className={`reason-split__line reason-split__line--${item.tone}`} data-picked={picked === item.name || undefined}>
                <path d={`M0 ${y(item.late)} L100 ${y(item.swapped)}`} />
                <path className="reason-split__hit" d={`M0 ${y(item.late)} L100 ${y(item.swapped)}`} onPointerEnter={() => setPicked(item.name)} onPointerDown={() => setPicked(item.name)} />
              </g>
            ))}
          </svg>
          {lines.map((item) => (
            <span key={item.name} className={`reason-split__ends reason-split__ends--${item.tone}`} aria-hidden="true">
              <i style={{ left: 0, top: `${y(item.late)}%` }} />
              <i style={{ left: "100%", top: `${y(item.swapped)}%` }} />
            </span>
          ))}
        </div>
        <div className="reason-split__names" aria-hidden="true">
          <p style={{ top: "0%" }}><b>United</b> 99.8%<br /><b>American</b> 99.6%</p>
          <p style={{ top: `${y(getAirline("Southwest").swapped.filed)}%` }}><b>Southwest</b> 50%</p>
          <p style={{ top: `${y(getAirline("Delta").swapped.filed)}%` }}><b>Delta</b> <span className="key-number">5%</span></p>
        </div>
      </div>
      <table className="visually-hidden">
        <caption>Share of late flights filed as late arriving aircraft</caption>
        <thead><tr><th scope="col">Airline</th><th scope="col">Its plane really came in late</th><th scope="col">An on-time plane was swapped in</th></tr></thead>
        <tbody>
          {lines.map((item) => <tr key={item.name}><th scope="row">{item.name}</th><td>{percent(item.late)}</td><td>{percent(item.swapped)}</td></tr>)}
        </tbody>
      </table>
    </figure>
  );
}
