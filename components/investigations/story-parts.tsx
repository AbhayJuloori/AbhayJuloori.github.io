import Link from "next/link";
import type { ReactNode } from "react";
import { investigations } from "@/lib/investigations";

/** One beat of a story: a heading in the left column, the text beside it, technical detail at the end. */
export function Beat({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="beat" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} data-place>{title}</h2>
      <div className="beat__body">{children}</div>
    </section>
  );
}

/** Story paragraphs. `note` is a short handwritten remark in the margin. */
export function Prose({ children, note }: { children: ReactNode; note?: string }) {
  return (
    <div className="prose" data-place>
      <div className="prose__text">{children}</div>
      {note ? <p className="margin-note">{note}</p> : null}
    </div>
  );
}

/** Shown only in the Technical view. */
export function Technical({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="technical">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

/** The highlighter: for the one number that matters. */
export function Key({ children }: { children: ReactNode }) {
  return <mark className="key-number">{children}</mark>;
}

export function DataTable({ label, head, rows }: { label: string; head: readonly string[]; rows: readonly (readonly ReactNode[])[] }) {
  return (
    <div className="data-table" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead><tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, column) => (column === 0 ? <th key={column} scope="row">{cell}</th> : <td key={column}>{cell}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The end of a story: the question that comes after this one in the contents, or the first one again. */
export function NextStory({ after }: { after: string }) {
  const next = investigations[(investigations.findIndex((item) => item.href === after) + 1) % investigations.length];
  return (
    <nav className="next-story" aria-label="Next investigation">
      <Link className="shell" href={next.href}>
        <span>Next question</span>
        <strong>{next.question}</strong>
      </Link>
    </nav>
  );
}
