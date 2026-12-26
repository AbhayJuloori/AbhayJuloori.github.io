import { Key } from "@/components/investigations/story-parts";
import { GATE, runs } from "@/lib/investigations/graph-fraud";

const LOW = -0.007;
const HIGH = 0.0115;
const at = (lift: number) => `${((lift - LOW) / (HIGH - LOW)) * 100}%`;
const signed = (lift: number) => `${lift < 0 ? "−" : "+"}${Math.abs(lift).toFixed(4)}`;

/** The main chart: three runs huddle around "no difference", far from the line the graph had to reach. */
export function GraphLift() {
  return (
    <figure className="lift" data-place>
      <figcaption>
        <strong>What the network added to the score</strong>
        <span>Change against the same model without it, on later payments neither had seen</span>
      </figcaption>
      <div className="lift__plot">
        <div className="lift__marks" aria-hidden="true">
          <span className="lift__zero" style={{ left: at(0) }}><b>No gain</b></span>
          <span className="lift__gate" style={{ left: at(GATE) }}><b>Worth it</b></span>
        </div>
        <ul>
          {runs.map((run, index) => {
            const last = index === runs.length - 1;
            return (
              <li key={run.name} className={last ? "lift__run lift__run--last" : "lift__run"}>
                <p>{run.name}</p>
                <div className="lift__line">
                  <span className="lift__bar" style={{ left: at(Math.min(0, run.test)), width: `${(Math.abs(run.test) / (HIGH - LOW)) * 100}%` }} aria-hidden="true" />
                  <strong style={{ left: `calc(${at(Math.max(0, run.test))} + 0.6rem)` }}>
                    {last ? <Key>{signed(run.test)}</Key> : signed(run.test)}
                  </strong>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="lift__note">The line on the right is +0.01, the least I would accept in return for running a second system.</p>
    </figure>
  );
}
