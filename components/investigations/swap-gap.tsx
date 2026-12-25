import { getAirline, percent } from "@/lib/investigations/plane-swaps";

const names = ["United", "American", "Southwest", "Delta"] as const;

/** Two dots per airline: how it files a truly late plane, and how it files a swap. */
export function SwapGap() {
  return (
    <figure className="swap-gap">
      <figcaption>
        <strong>Share of late flights filed as “late arriving aircraft”</strong>
        <span className="swap-gap__key"><i className="swap-gap__dot swap-gap__dot--late" aria-hidden="true" /> Its plane really arrived 30+ minutes late</span>
        <span className="swap-gap__key"><i className="swap-gap__dot" aria-hidden="true" /> A different, on-time plane was swapped in</span>
      </figcaption>
      <ul>
        {names.map((name) => {
          const { late, swapped } = getAirline(name);
          const lateShare = late?.filed ?? 0;
          const left = Math.min(lateShare, swapped.filed);
          return (
            <li key={name}>
              <span className="swap-gap__name">{name}</span>
              <span className="swap-gap__track" aria-hidden="true">
                <span className="swap-gap__line" style={{ left: `${left * 100}%`, width: `${Math.abs(lateShare - swapped.filed) * 100}%` }} />
                <span className="swap-gap__dot swap-gap__dot--late" style={{ left: `${lateShare * 100}%` }} />
                <span className="swap-gap__dot" style={{ left: `${swapped.filed * 100}%` }} />
              </span>
              <span className="swap-gap__values">
                <span><span className="visually-hidden">Late plane: </span>{percent(lateShare)}</span>
                <strong><span className="visually-hidden">Swapped plane: </span>{percent(swapped.filed)}</strong>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="swap-gap__axis" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></p>
    </figure>
  );
}
