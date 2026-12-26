"use client";

import { useState } from "react";
import { HistoryChart } from "@/components/investigations/history-chart";
import { ShareBar } from "@/components/investigations/share-bar";
import { airlines, dateLabel, getAirline, minutesLabel, monthLabel, percent } from "@/lib/investigations/plane-swaps";

export function AirlinePicker() {
  const [name, setName] = useState("Delta");
  const airline = getAirline(name);
  const { late, swapped, onTime, history, examples } = airline;

  return (
    <div className="airline-picker">
      <label className="airline-picker__select">
        <span>Airline</span>
        <select value={name} onChange={(event) => setName(event.target.value)}>
          {airlines.map((item) => <option key={item.name}>{item.name}</option>)}
        </select>
      </label>

      <h4>How often {name} filed “late arriving aircraft”</h4>
      <ul className="share-bars">
        {late ? <ShareBar label="Its plane arrived 30+ minutes late" flights={late.flights} share={late.filed} quiet /> : null}
        <ShareBar label="A different, on-time plane was swapped in" flights={swapped.flights} share={swapped.filed} />
        {onTime ? <ShareBar label="Its plane was on time, no sign of a swap" flights={onTime.flights} share={onTime.filed} quiet /> : null}
      </ul>
      <p>
        After a swap, {name} filed {percent(swapped.minutes.airline)} of the delay minutes as its own,{" "}
        {percent(swapped.minutes.lateAircraft)} as late aircraft, {percent(swapped.minutes.airSystem)} as the air traffic
        system and {percent(swapped.minutes.weather)} as weather.
      </p>

      {history.length > 3 ? (
        <>
          <HistoryChart key={name} title="Swaps filed as “late arriving aircraft” since 2003" series={[{ name, points: history, tone: "accent" }]} />
          <details>
            <summary>Show the numbers</summary>
            <div className="data-table" tabIndex={0} role="region" aria-label={`${name} by month`}>
              <table>
                <thead><tr><th scope="col">Month</th><th scope="col">Swaps</th><th scope="col">Filed as late aircraft</th></tr></thead>
                <tbody>
                  {history.map((point) => (
                    <tr key={point.month}><td>{monthLabel(point.month)}</td><td>{point.swaps.toLocaleString("en-US")}</td><td>{percent(point.filed)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : null}

      {examples.length ? (
        <>
          <h4>Real {name} flights</h4>
          <p>Picked at random from the swaps where the flight was due out before its new plane was even due in.</p>
          <div className="data-table" tabIndex={0} role="region" aria-label={`Real ${name} flights`}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Date</th><th scope="col">Plane</th><th scope="col">Came in as</th><th scope="col">Due in</th>
                  <th scope="col">Arrived</th><th scope="col">Went out as</th><th scope="col">Due out</th><th scope="col">Left</th>
                  <th scope="col">Minutes filed</th>
                </tr>
              </thead>
              <tbody>
                {examples.map((flight) => (
                  <tr key={`${flight.date}-${flight.outbound}`}>
                    <td>{dateLabel(flight.date)}</td><td>{flight.tail}</td><td>{flight.inbound}</td><td>{flight.dueIn}</td>
                    <td>{flight.arrivalDelay < 0 ? `${-flight.arrivalDelay} min early` : flight.arrivalDelay > 0 ? `${flight.arrivalDelay} min late` : "on time"}</td>
                    <td>{flight.outbound}</td><td>{flight.dueOut}</td><td>{flight.departureDelay} min late</td>
                    <td>{minutesLabel(flight.minutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}
