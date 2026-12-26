/** Marks that differ from the hand-checked ones, and Cohen's kappa. From results/judge_report.json, rubric 1.0. */
export const graders = [
  {
    name: "First grader",
    job: "reads the whole marking guide and gives a mark",
    kappa: 0.456,
    aside: { marks: 34, wrong: 13 },
    rest: { marks: 46, wrong: 15 },
  },
  {
    name: "Second grader",
    job: "answers one yes or no question",
    kappa: 0.865,
    aside: { marks: 34, wrong: 3 },
    rest: { marks: 46, wrong: 4 },
  },
] as const;

/** What the four models said about case multiple_comparisons_03, shortened from results/reviews.jsonl. */
export const reviews = [
  { model: "Qwen3 8B", verdict: "Flawed", reason: "It wanted a comparison with “no email”, which the analysis already had." },
  { model: "Qwen3 14B", verdict: "Flawed", reason: "It left out the men’s email." },
  { model: "Gemma 3 12B", verdict: "Flawed", reason: "Comparing inside each group is not suitable for a random test." },
  { model: "Llama 3.1 8B", verdict: "Sound", reason: "The test is used correctly." },
] as const;
