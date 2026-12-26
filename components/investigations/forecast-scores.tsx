import { Key } from "@/components/investigations/story-parts";
import { scores } from "@/lib/investigations/retail-forecast";

const MAX = 1.25;
const at = (score: number) => `${(score / MAX) * 100}%`;

const rows = [
  { name: "Repeat last year", detail: "no model", score: scores.lastYear, tone: "quiet" },
  { name: "Repeat last week", detail: "no model", score: scores.lastWeek, tone: "quiet" },
  { name: "Model behind the wall", detail: "the fair score", score: scores.walled, tone: "accent" },
  { name: "Model peeking", detail: "the first version", score: scores.peeking, tone: "peek" },
] as const;

/** The main chart: the honest score between the simple guess and the score that peeked. */
export function ForecastScores() {
  return (
    <figure className="scores" data-place>
      <figcaption>
        <strong>Forecast error over four weeks. Shorter is better.</strong>
        <span>Average of three rounds</span>
      </figcaption>
      <ul>
        {rows.map(({ name, detail, score, tone }) => (
          <li key={name} className={`scores__row scores__row--${tone}`}>
            <p><b>{name}</b> <span>{detail}</span></p>
            <strong>{score.mean.toFixed(3)}</strong>
            <div className="scores__plot" aria-hidden="true">
              <span className="scores__fill" style={{ width: at(score.mean) }} />
              {tone === "accent" ? (
                <span className="scores__gain" style={{ left: at(score.mean), width: at(scores.lastWeek.mean - score.mean) }}><b><Key>25% less</Key></b></span>
              ) : null}
              {tone === "peek" ? (
                <span className="scores__hidden" style={{ left: at(score.mean), width: at(scores.walled.mean - score.mean) }} />
              ) : null}
            </div>
          </li>
        ))}
      </ul>
      <p className="scores__note"><i aria-hidden="true" />Error that peeking hid</p>
    </figure>
  );
}
