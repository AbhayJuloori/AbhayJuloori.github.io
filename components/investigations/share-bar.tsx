import { count, percent } from "@/lib/investigations/plane-swaps";

export function ShareBar({ label, flights, share, quiet = false }: { label: string; flights: number; share: number; quiet?: boolean }) {
  return (
    <li className={quiet ? "share-bar share-bar--quiet" : "share-bar"}>
      <span className="share-bar__label">
        {label}
        <small>{count(flights)} late flights</small>
      </span>
      <span className="share-bar__plot">
        <span className="share-bar__fill" style={{ width: `${share * 100}%` }} aria-hidden="true" />
      </span>
      <strong>{percent(share)}</strong>
    </li>
  );
}
