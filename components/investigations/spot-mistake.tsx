"use client";

import { useLayoutEffect, useState } from "react";
import { reviews } from "@/lib/investigations/llm-statistics";

const options = [
  "It ignores the men’s email",
  "It looked in seven groups and did not adjust for that",
  "It should not split customers into groups",
  "Nothing is wrong",
];
const RIGHT = 1;

/** One real case from the test set. The reader marks it first, then sees what four models said. */
export function SpotMistake() {
  const [state, setState] = useState<"open" | "asking" | "answered">("open");
  const [picked, setPicked] = useState<number | null>(null);

  useLayoutEffect(() => setState("asking"), []);

  return (
    <div className="spot" data-place>
      <div className="spot__sheet">
        <p className="spot__title">Which customers does the women’s email work on?</p>
        <p>64,000 customers were sent the women’s email, the men’s email or nothing, at random. We split them into 7 groups by past spending and ran a test in each.</p>
        <table>
          <caption>Groups where the women’s email changed spending, p below 0.05</caption>
          <thead><tr><th scope="col">Past spending</th><th scope="col">p value</th></tr></thead>
          <tbody>
            <tr><th scope="row">$0 to $100</th><td>0.0051</td></tr>
            <tr><th scope="row">$100 to $200</th><td>0.0302</td></tr>
            <tr><th scope="row">$500 to $750</th><td>0.0118</td></tr>
          </tbody>
        </table>
        <p><b>Conclusion:</b> send the women’s email to these 3 groups.</p>
      </div>
      <div className="spot__side">
        {state === "asking" ? (
          <fieldset>
            <legend>What is wrong with it?</legend>
            {options.map((option, index) => (
              <button key={option} type="button" onClick={() => { setPicked(index); setState("answered"); }}>{option}</button>
            ))}
          </fieldset>
        ) : null}
        <div role="status">
          {state === "asking" ? null : (
            <>
              <p className="spot__answer">
                {picked === null ? null : <b>{picked === RIGHT ? "Yes. " : "Not that one. "}</b>}
                It looked in seven groups and did not adjust for that. Look in enough places and something will seem to work by
                luck. After a standard correction, 1 of the 3 groups is left.
              </p>
              <p>What four models said about it:</p>
              <ul>
                {reviews.map(({ model, verdict, reason }) => (
                  <li key={model}><b>{model}: {verdict}.</b> {reason}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
