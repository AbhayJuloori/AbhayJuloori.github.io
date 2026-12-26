import { trails } from "@/lib/investigations/graph-fraud";

function Account({ role, id }: { role: string; id?: string }) {
  return (
    <span className="trail__account">
      <i aria-hidden="true" />
      <span>{role}{id ? <small>{id}</small> : null}</span>
    </span>
  );
}

/** What a graph needs (one account in the middle) next to what the file holds (a gap where it should be). */
export function MoneyTrail() {
  return (
    <figure className="trail" data-place>
      <figcaption>
        <strong>Following stolen money from one account to the next</strong>
        <span>The first three thefts in the file, each within one hour</span>
      </figcaption>
      <div className="trail__row trail__row--idea">
        <p>What a network check needs</p>
        <div className="trail__path">
          <Account role="Victim" />
          <span className="trail__link">sends</span>
          <Account role="Middle account" />
          <span className="trail__link">cashes out</span>
        </div>
      </div>
      <ul>
        {trails.map((item) => (
          <li key={item.from} className="trail__row">
            <p>${item.amount.toLocaleString("en-US")}</p>
            <div className="trail__path trail__path--real">
              <Account role="Victim" id={item.from} />
              <span className="trail__link">sends</span>
              <Account role="Receiver" id={item.to} />
              <span className="trail__gap">no link</span>
              <Account role="Someone else" id={item.cashedBy} />
              <span className="trail__link">cashes out</span>
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}
