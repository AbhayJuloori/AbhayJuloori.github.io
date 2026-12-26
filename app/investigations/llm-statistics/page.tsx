import type { Metadata } from "next";
import Link from "next/link";
import { GuessBar } from "@/components/investigations/guess-bar";
import { MarkGrid } from "@/components/investigations/mark-grid";
import { SpotMistake } from "@/components/investigations/spot-mistake";
import { Beat, DataTable, Key, NextStory, Prose, Technical } from "@/components/investigations/story-parts";
import { ViewSwitch } from "@/components/investigations/view-switch";

const title = "Grading the grader";
const description =
  "I tested whether one language model can mark another’s statistics. It could, once I cut its job down to a single yes or no question.";
const image = {
  url: "/investigations/llm-statistics.png",
  width: 1200,
  height: 630,
  alt: "Two grids of 80 marks. The first grader disagreed with 28 of them, the second with 7.",
};

export const metadata: Metadata = {
  title: `${title} | Abhay Juloori`,
  description,
  openGraph: { type: "article", url: "./", siteName: "Abhay Juloori", title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const mark = `# Second grader. The verdict is read by code; the model answers one question.
answer = None
if review.verdict == "FLAWED":
    answer = ask("Does the review's ISSUE identify this specific flaw, or describe "
                 "the same underlying mechanism in other words? Answer YES or NO.")

if review.verdict != "FLAWED":
    score = 0          # missed it
elif answer == "YES":
    score = 2          # caught it
else:
    score = 1          # said flawed, for the wrong reason`;

const rebuild = `git clone https://github.com/AbhayJuloori/stats-reasoning-eval
cd stats-reasoning-eval
python3.11 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python -m evalset.judge_report --check   # recomputes agreement, calls no model
.venv/bin/python -m pytest -q tests`;

export default function LlmStatisticsPage() {
  return (
    <article className="story story--llm-statistics">
      <header className="story-head">
        <div className="shell">
          <Link className="story-head__back" href="/investigations/">All investigations</Link>
          <h1>Can a model grade another model’s statistics?</h1>
          <p className="story-head__answer">
            Yes, once I cut its job down to one question. Where 0 is luck and 1 is perfect, it agreed with the marks I had
            checked at <Key>0.865</Key>. My first version got 0.456.
          </p>
          <p className="story-head__why">
            A confident answer about statistics can still be wrong. I wanted to know if a model could
            catch that in another model’s work.
          </p>
        </div>
      </header>

      <ViewSwitch title="LLM statistics" />

      <div className="shell story__body">
        <Beat id="spot" title="Try it: find the mistake in this analysis">
          <SpotMistake />
          <Technical title="The test set">
            <dl className="facts">
              <div><dt>Reviews</dt><dd>60 worked analyses with one planted mistake each, 12 of each type: stopping a test early, using data from the future, a hidden third factor, the wrong test, and many tests with no correction</dd></div>
              <div><dt>Clean copies</dt><dd>Every one has a corrected twin. 15 of the twins went into the review set, and nothing told the models which was which</dd></div>
              <div><dt>Real numbers</dt><dd>Every figure in an analysis comes from running the code shown in it</dd></div>
              <div><dt>Models tested</dt><dd>Four open models: Qwen3 8B and 14B, Gemma 3 12B, Llama 3.1 8B</dd></div>
              <div><dt>Data</dt><dd>The Hillstrom email test (64,000 customers) and QRData, a public set of statistics questions</dd></div>
              <div><dt>Solving</dt><dd>A second part has 150 questions the models answer with code. This story is about the reviews</dd></div>
            </dl>
          </Technical>
        </Beat>

        <Beat id="flawed" title="Three of the four called everything flawed">
          <Prose>
            <p>
              I gave the four models 60 analyses with a mistake in them. Three of them flagged at least 98% as flawed. That looks
              like a great score.
            </p>
            <p>
              But I had also mixed in 15 analyses with nothing wrong. How many of those did the same three models call flawed?
            </p>
          </Prose>
          <figure className="brand-bars" data-place>
            <figcaption><strong>Sound analyses called flawed</strong></figcaption>
            <ul className="share-bars">
              <GuessBar
                label="Qwen3 8B, Qwen3 14B and Gemma 3"
                detail="15 sound analyses each"
                value={1}
                shown="100%"
                answer="All 15, every time. They were not finding mistakes. They were saying “flawed”."
              />
            </ul>
          </figure>
          <Prose>
            <p>
              So the verdict alone is worthless. What counts is whether the review names the real mistake. With 300 reviews to read,
              I wanted a model to do that marking.
            </p>
          </Prose>
          <Technical title="What each model caught">
            <DataTable
              label="Results by model, marked by the second grader"
              head={["Model", "Names the mistake", "Says flawed", "Says flawed when sound"]}
              rows={[
                ["Gemma 3 12B", "60%", "98%", "100%"],
                ["Qwen3 14B", "57%", "100%", "100%"],
                ["Qwen3 8B", "45%", "100%", "100%"],
                ["Llama 3.1 8B", "8%", "50%", "20%"],
              ]}
            />
            <p>
              Out of 60 analyses with a mistake and 15 without. The mistake in the example above, many tests with no correction,
              was named in 1 of 48 reviews.
            </p>
          </Technical>
        </Beat>

        <Beat id="first" title="My first grader contradicted what it had just read">
          <Prose>
            <p>
              I gave a fifth model the whole marking guide. A review earns 2 if it names the mistake, 1 if it says “flawed” for the
              wrong reason, and 0 if it misses the problem.
            </p>
            <p>
              It could not keep those apart. When a review said “flawed” for the wrong reason, the grader often gave 0, as if the
              review had found nothing. Out of 240 reviews of flawed work, 62 of its marks did not fit the review’s own verdict.
            </p>
          </Prose>
          <Technical title="The grader and its errors">
            <dl className="facts">
              <div><dt>Grader</dt><dd>Phi-4 14B, run on my own machine. It sees the marking guide, the planted mistake and the review</dd></div>
              <div><dt>Marks</dt><dd>0, 1 or 2 for each of 300 reviews</dd></div>
              <div><dt>Error</dt><dd>On the 80 marks checked later it was wrong 28 times: too low 23 times and too high 5 times</dd></div>
              <div><dt>Worst type</dt><dd>Many tests with no correction: 9 of 12 marked wrong, all too low</dd></div>
            </dl>
          </Technical>
        </Beat>

        <Beat id="second" title="So I gave it one question and let code do the rest">
          <Prose>
            <p>
              Reading a verdict does not need a model. A line of code can do it. That left one thing to ask: does this review name
              the planted mistake, yes or no? Code turns the answer into a mark.
            </p>
            <p>
              Then I needed to know which grader to believe. I took 80 reviews. Another model drafted a mark for 79 of them, and I
              went through all 80 by hand. Then I compared both graders with those marks.
            </p>
          </Prose>
          <Technical title="The rule in code, and how the 80 marks were made">
            <pre tabIndex={0} role="region" aria-label="Marking rule in Python, simplified"><code>{mark}</code></pre>
            <p>Simplified from the repository. Sound analyses get their own yes or no question, about false alarms.</p>
            <ul>
              <li>The 80 were drawn with a fixed seed, spread over mistake types and verdicts.</li>
              <li>For 79 of them, another model wrote a draft mark with a reason. It never saw either grader’s marks. I confirmed or changed each draft, and changed 1.</li>
              <li>Both graders had already run on all 300 reviews by then, so neither could be tuned to these marks.</li>
            </ul>
          </Technical>
        </Beat>

        <Beat id="result" title="The smaller job got the better marks">
          <MarkGrid />
          <Prose>
            <p>
              The first grader disagreed with 28 of the 80 marks. The second disagreed with 7. It is the same model both times. Only
              the job changed.
            </p>
            <p>
              The agreement score takes away the matches you would get by luck. On two mistake types that I set aside as a check, it
              went from 0.456 to 0.865.
            </p>
          </Prose>
          <Technical title="Agreement, with intervals">
            <DataTable
              label="Agreement with the hand-checked marks"
              head={["Grader", "Marks", "Same mark", "Cohen’s kappa", "95% interval"]}
              rows={[
                ["First, set-aside types", "34", "62%", "0.456", "0.224 to 0.671"],
                ["Second, set-aside types", "34", "91%", <strong key="kappa">0.865</strong>, "0.713 to 1.000"],
                ["First, the rest", "46", "67%", "0.523", "0.322 to 0.703"],
                ["Second, the rest", "46", "91%", "0.867", "0.740 to 0.967"],
              ]}
            />
            <p>
              Intervals come from 2,000 resamples of whole cases, because reviews of the same analysis are not independent. The two
              set-aside types are stopping early and using data from the future, picked with a fixed seed.
            </p>
            <h4>Where the second grader still fails</h4>
            <p>
              5 of its 7 errors are on sound analyses. The review raised a small caution, and the grader called it a false alarm.
            </p>
            <h4>It also has a favorite seat</h4>
            <p>
              Shown a flawed analysis and its corrected twin side by side, the same model picked the right one 98% of the time when
              it came second and 63% when it came first. A test that shows pairs should always run both orders.
            </p>
          </Technical>
        </Beat>

        <Beat id="matters" title="If a model checks your work, check its reasons">
          <Prose>
            <p>
              If you use a model to review analysis, or to grade another model, this is what I would do:
            </p>
            <ul>
              <li>Mix in work that is fine. Without it, a model that says “flawed” to everything looks perfect.</li>
              <li>Ask for the reason, and mark the reason.</li>
              <li>Give the grader one yes or no question, and let code do the rest.</li>
              <li>Check a sample by hand before trusting any of it.</li>
            </ul>
          </Prose>
        </Beat>

        <Beat id="limits" title="What it does not show">
          <Prose>
            <ul>
              <li>That it works on new kinds of mistakes. I set the two types aside after both graders had run, and I had seen all five types while writing the second one.</li>
              <li>That the 80 marks are perfect. They started as another model’s drafts. I went through them by hand, but I changed only one, so they may lean its way.</li>
              <li>How larger models would do. These are small ones that run on one computer.</li>
            </ul>
          </Prose>
          <Technical title="What would settle it">
            <p>
              Freeze the grader, write new cases of new types, mark them without drafts, and only then compare. That has not been
              done. With 22 cases behind the set-aside score, its interval is also wide.
            </p>
          </Technical>
        </Beat>

        <Beat id="check" title="Check it yourself">
          <Prose>
            <ul className="story-links">
              <li><a href="https://github.com/AbhayJuloori/stats-reasoning-eval" target="_blank" rel="noreferrer">Code and data</a> <span>Every analysis, review and mark</span></li>
              <li><a href="https://github.com/AbhayJuloori/stats-reasoning-eval/blob/main/rubric/RUBRIC.md" target="_blank" rel="noreferrer">The marking guide</a> <span>What earns 0, 1 and 2 for each mistake</span></li>
              <li><a href="https://abhayjuloori.github.io/stats-reasoning-eval/" target="_blank" rel="noreferrer">Live results</a> <span>Browse all 60 flawed analyses and what the models said</span></li>
              <li><Link href="/work/stats-reasoning-eval/">Project page</Link> <span>The full test set, including the questions models solve with code</span></li>
            </ul>
          </Prose>
          <Technical title="Run it again">
            <pre tabIndex={0} role="region" aria-label="Commands to recheck the agreement"><code>{rebuild}</code></pre>
            <p>
              This checks the published agreement from the saved marks. The same check runs on every change and fails if agreement
              drops by more than 0.05. Running the models again needs Ollama; the steps are in the repository.
            </p>
          </Technical>
        </Beat>
      </div>
      <NextStory after="/investigations/llm-statistics/" />
    </article>
  );
}
