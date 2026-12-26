import type { Metadata } from "next";
import Link from "next/link";
import { investigations } from "@/lib/investigations";

export const metadata: Metadata = {
  title: "Investigations | Abhay Juloori",
  description: "How I worked something out: the question, what I tried, where I was wrong, and what I found.",
};

export default function InvestigationsPage() {
  return (
    <>
      <header className="story-head story-head--index">
        <div className="shell">
          <h1>Investigations</h1>
          <p className="story-head__answer">
            How I worked something out: the question, what I tried, where I was wrong, and what I found.
          </p>
        </div>
      </header>
      <ol className="contents shell">
        {investigations.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>
              <h2>{item.question}</h2>
              <p className="contents__answer">{item.answer}</p>
              <span className="contents__leader" aria-hidden="true" />
              <p className="contents__number"><strong>{item.number.value}</strong> {item.number.label}</p>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
