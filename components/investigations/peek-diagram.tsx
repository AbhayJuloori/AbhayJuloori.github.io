const FIRST = -32;
const LAST = 28;
const TARGET = 10;

const versions = [
  { name: "First version", reads: [1, 3, 7, 14, 28], note: "3 of these 5 days had not happened yet" },
  { name: "Walled version", reads: [28, 35, 42], note: "every one is already in the past" },
];

const days = Array.from({ length: LAST - FIRST + 1 }, (_, index) => FIRST + index);

/** Which past days each version reads to forecast day 10. The wall is the day the forecast is made. */
export function PeekDiagram() {
  return (
    <figure className="peek" data-place>
      <figcaption>
        <strong>What the model reads to forecast day {TARGET}</strong>
        <span>Each mark is one day. The wall is the day the forecast is made.</span>
      </figcaption>
      <ul>
        {versions.map(({ name, reads, note }) => (
          <li key={name}>
            <p><b>{name}</b> {note}</p>
            <div className="peek__days" aria-hidden="true">
              {days.map((day) => {
                const read = reads.includes(TARGET - day);
                const kind = day === TARGET ? "target" : read ? (day > 0 ? "peek" : "read") : undefined;
                return <i key={day} data-kind={kind} data-future={day > 0 || undefined} data-wall={day === 1 || undefined} />;
              })}
            </div>
          </li>
        ))}
      </ul>
      <p className="peek__key" aria-hidden="true">
        <span><i data-kind="target" />Day {TARGET}, being forecast</span>
        <span><i data-kind="read" />A past day it reads</span>
        <span><i data-kind="peek" />A future day it reads</span>
      </p>
    </figure>
  );
}
