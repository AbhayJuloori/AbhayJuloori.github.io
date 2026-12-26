"use client";

import { useState, type PointerEvent } from "react";
import { monthLabel, percent, type HistoryPoint } from "@/lib/investigations/plane-swaps";

const start = 2003;
const end = 2027;
const x = (t: number) => ((t - start) / (end - start)) * 100;
const y = (share: number) => (1 - share) * 100;

export type HistorySeries = { name: string; points: readonly HistoryPoint[]; tone: "accent" | "ink" };

const nearest = (points: readonly HistoryPoint[], t: number) =>
  points.reduce((best, point) => (Math.abs(point.t - t) < Math.abs(best.t - t) ? point : best));

/** Share of swaps filed as late aircraft, month by month. Hover or tap reads out the nearest month. */
export function HistoryChart({ title, series }: { title: string; series: readonly HistorySeries[] }) {
  const [t, setT] = useState(end);
  const shown = series.map((item) => ({ ...item, point: nearest(item.points, t) }));

  function pick(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setT(start + ((event.clientX - box.left) / box.width) * (end - start));
  }

  const summary = series
    .map(({ name, points }) => {
      const last = points[points.length - 1];
      return `${name} from ${percent(points[0].filed)} in ${monthLabel(points[0].month)} to ${percent(last.filed)} in ${monthLabel(last.month)}`;
    })
    .join("; ");

  return (
    <figure className="history-chart" data-place>
      <figcaption>
        <strong>{title}</strong>
        <span className="history-chart__key">
          {shown.map(({ name, tone, point }) => (
            <span key={name}>
              <i className={`history-chart__swatch history-chart__swatch--${tone}`} aria-hidden="true" />
              {name}, {monthLabel(point.month)}: <b>{percent(point.filed)}</b> of {point.swaps.toLocaleString("en-US")} swaps
            </span>
          ))}
        </span>
      </figcaption>
      <div className="history-chart__frame">
        <div className="history-chart__y" aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div>
        <div
          className="history-chart__plot"
          role="img"
          aria-label={`Share of swaps filed as late arriving aircraft: ${summary}.`}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") setT(end); }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((level) => <line key={level} x1="0" x2="100" y1={level} y2={level} />)}
            {series.map(({ name, points, tone }) => (
              <polyline key={name} className={`history-chart__line--${tone}`} points={points.map((point) => `${x(point.t).toFixed(2)},${y(point.filed).toFixed(2)}`).join(" ")} />
            ))}
          </svg>
          {shown.map(({ name, tone, point }) => (
            <span key={name} className={`history-chart__cursor history-chart__cursor--${tone}`} style={{ left: `${x(point.t)}%`, top: `${y(point.filed)}%` }} />
          ))}
        </div>
        <div className="history-chart__x" aria-hidden="true">
          {[2005, 2010, 2015, 2020, 2025].map((tick) => <span key={tick} style={{ left: `${x(tick)}%` }}>{tick}</span>)}
        </div>
      </div>
    </figure>
  );
}
