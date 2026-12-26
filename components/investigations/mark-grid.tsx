import { Key } from "@/components/investigations/story-parts";
import { graders } from "@/lib/investigations/llm-statistics";

function Marks({ label, marks, wrong }: { label: string; marks: number; wrong: number }) {
  return (
    <div className="marks__block">
      <p><b>{wrong} of {marks}</b> {label}</p>
      <div aria-hidden="true">
        {Array.from({ length: marks }, (_, index) => <i key={index} data-wrong={index < wrong || undefined} />)}
      </div>
    </div>
  );
}

/** The main chart: every hand-checked mark as a square, crossed where the grader disagreed. */
export function MarkGrid() {
  return (
    <figure className="marks" data-place>
      <figcaption>
        <strong>80 marks, and where each grader got them wrong</strong>
        <span>One square is one mark. A cross means the grader disagreed with the mark I had checked.</span>
      </figcaption>
      <div className="marks__graders">
        {graders.map((grader, index) => (
          <section key={grader.name} aria-label={grader.name}>
            <p className="marks__name"><b>{grader.name}</b> {grader.job}</p>
            <Marks label="wrong on the two set-aside mistake types" {...grader.aside} />
            <Marks label="wrong on the rest" {...grader.rest} />
            <p className="marks__kappa">
              <strong>{index === 1 ? <Key>{grader.kappa}</Key> : grader.kappa}</strong> agreement on the set-aside types
            </p>
          </section>
        ))}
      </div>
    </figure>
  );
}
