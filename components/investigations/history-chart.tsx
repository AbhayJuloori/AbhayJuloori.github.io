"use client";

import { useState, type PointerEvent } from "react";
import { monthLabel, percent, type HistoryPoint } from "@/lib/investigations/plane-swaps";

const start = 2003;
const end = 2027;
const x = (t: number) => ((t - start) / (end - start)) * 100;
const y = (share: number) => (1 - share) * 100;

/** One airline's share of swaps filed as late aircraft, month by month. Hover or tap reads out the nearest month. */
export function HistoryChart({ name, points, compact = false }: { name: string; points: readonly HistoryPoint[]; compact?: boolean }) {
  const [picked, setPicked] = useState<HistoryPoint | null>(null);
  const shown = picked ?? points[points.length - 1];
  const ticks = compact ? [2005, 2015, 2025] : [2005, 2010, 2015, 2020, 2025];

  function pick(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const t = start + ((event.clientX - box.left) / box.width) * (end - start);
    setPicked(points.reduce((best, point) => (Math.abs(point.t - t) < Math.abs(best.t - t) ? point : best)));
  }

  return (
    <figure className={compact ? "history-chart history-chart--compact" : "history-chart"}>
      <figcaption>
        <strong>{name}</strong>
        <span>{monthLabel(shown.month)}: {percent(shown.filed)} of {shown.swaps.toLocaleString("en-US")} swaps</span>
      </figcaption>
      <div className="history-chart__frame">
        <div className="history-chart__y" aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div>
        <div
          className="history-chart__plot"
          role="img"
          aria-label={`${name}: share of swaps filed as late arriving aircraft, from ${percent(points[0].filed)} in ${monthLabel(points[0].month)} to ${percent(points[points.length - 1].filed)} in ${monthLabel(points[points.length - 1].month)}.`}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") setPicked(null); }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((line) => <line key={line} x1="0" x2="100" y1={line} y2={line} />)}
            <polyline points={points.map((point) => `${x(point.t).toFixed(2)},${y(point.filed).toFixed(2)}`).join(" ")} />
          </svg>
          <span className="history-chart__cursor" style={{ left: `${x(shown.t)}%`, top: `${y(shown.filed)}%` }} />
        </div>
        <div className="history-chart__x" aria-hidden="true">
          {ticks.map((tick) => <span key={tick} style={{ left: `${x(tick)}%` }}>{tick}</span>)}
        </div>
      </div>
    </figure>
  );
}
