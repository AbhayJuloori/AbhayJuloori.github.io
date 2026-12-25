import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { investigations } from "@/lib/investigations";

export const metadata: Metadata = {
  title: "Investigations — Abhay Juloori",
  description: "Questions about public data, answered from the records, with the checks and the limits shown.",
};

export default function InvestigationsPage() {
  return (
    <PageFrame
      eyebrow="Investigations"
      title="What public records show when you check them."
      note="Each one starts with the finding, then shows the evidence, how it was checked and what it cannot tell you."
    >
      <section className="section-block section-block--flush shell" aria-label="All investigations">
        <ul className="investigation-list">
          {investigations.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>
                <p className="eyebrow">{item.topic} / {item.date}</p>
                <div>
                  <h2>{item.title}</h2>
                  <p>{item.finding}</p>
                </div>
                <dl>
                  {item.numbers.map((number) => (
                    <div key={number.label}><dt>{number.label}</dt><dd>{number.value}</dd></div>
                  ))}
                </dl>
                <span className="investigation-list__arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageFrame>
  );
}
