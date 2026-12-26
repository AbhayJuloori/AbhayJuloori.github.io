import { clockLabel, dateLabel, toMinutes, type Minutes, type SwapExample } from "@/lib/investigations/plane-swaps";

/** Minutes shown, the same for every plane so the gaps compare. */
const WINDOW = 180;

function reasonFiled({ lateAircraft, airline, airSystem, weather }: Minutes) {
  const parts: [string, number][] = [
    ["late arriving aircraft", lateAircraft],
    ["the airline’s own delay", airline],
    ["air traffic system", airSystem],
    ["weather", weather],
  ];
  return parts.filter(([, value]) => value > 0).map(([label, value]) => `${label}, ${value} min`).join("; ");
}

/**
 * One plane's afternoon as a line: in, on the ground, out again. Above it, the schedule, which shows
 * the flight was due out before this plane was even due in.
 */
export function PlaneDay({ airline, flight, from }: { airline: string; flight: SwapExample; from: string }) {
  const start = toMinutes(from);
  const at = (minutes: number) => ((minutes - start) / WINDOW) * 100;
  const dueIn = toMinutes(flight.dueIn);
  const dueOut = toMinutes(flight.dueOut);
  const landed = dueIn + flight.arrivalDelay;
  const left = dueOut + flight.departureDelay;
  const [inX, outX] = [at(landed), at(left)];

  return (
    <li className="plane-day">
      <p className="plane-day__title">
        <strong>{airline} flight {flight.outbound.split(" ")[0]}</strong>
        <span>{flight.outbound.split(" ")[1].replace("-", " to ")}, {dateLabel(flight.date)}</span>
      </p>
      <div className="plane-day__plot">
        <span className="plane-day__gap" style={{ left: `${at(dueOut)}%`, width: `${at(dueIn) - at(dueOut)}%` }} aria-hidden="true" />
        <p className="plane-day__stamp plane-day__stamp--plan" style={{ left: `${at(dueOut)}%` }}>
          Flight due out <b>{clockLabel(dueOut)}</b>
        </p>
        <p className="plane-day__stamp plane-day__stamp--plan plane-day__stamp--after" style={{ left: `${at(dueIn)}%` }}>
          Plane due in <b>{clockLabel(dueIn)}</b>
        </p>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M0 8 C${inX * 0.55} 14 ${inX * 0.72} 82 ${inX} 82 H${outX} C${outX + (100 - outX) * 0.35} 82 ${outX + (100 - outX) * 0.5} 30 100 14`} />
        </svg>
        <i className="plane-day__dot" style={{ left: `${inX}%` }} aria-hidden="true" />
        <i className="plane-day__dot" style={{ left: `${outX}%` }} aria-hidden="true" />
        <p className="plane-day__stamp plane-day__stamp--real" style={{ left: `${inX}%` }}>
          Landed <b>{clockLabel(landed)}</b>
        </p>
        <p className="plane-day__stamp plane-day__stamp--real" style={{ left: `${outX}%` }}>
          Left <b>{clockLabel(left)}</b>
        </p>
      </div>
      <p className="plane-day__filed">
        Reason filed <strong>{reasonFiled(flight.minutes)}</strong>
      </p>
    </li>
  );
}
