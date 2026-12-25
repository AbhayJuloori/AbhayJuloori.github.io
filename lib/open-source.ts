export type ContributionStatus = "merged" | "in-review" | "open" | "fixed";

export type Contribution = {
  repo: string;
  number: number;
  kind: "Pull request" | "Issue";
  status: ContributionStatus;
  date: string;
  title: string;
  summary: string;
  url: string;
};

export type OpenProblem = {
  number: number;
  title: string;
  url: string;
};

export const statusLabels: Record<ContributionStatus, string> = {
  merged: "Merged",
  "in-review": "In review",
  open: "Open",
  fixed: "Fixed",
};

export const contributions: Contribution[] = [
  {
    repo: "unit8co/darts",
    number: 3359,
    kind: "Pull request",
    status: "merged",
    date: "Nov 2026",
    title: "Fix DirichletLikelihood concentration parameterization",
    summary:
      "A softmax output fixed the total concentration at 1, so the model could learn proportions but not how certain it was about them. Replaced it with independent softplus transforms.",
    url: "https://github.com/unit8co/darts/pull/3359",
  },
  {
    repo: "unit8co/darts",
    number: 3360,
    kind: "Pull request",
    status: "merged",
    date: "Nov 2026",
    title: "Fix intersections for phase-shifted TimeSeries indexes",
    summary:
      "Two series with the same frequency but offset start points were treated as overlapping. They now need to share a time grid, and return an empty intersection when they don't.",
    url: "https://github.com/unit8co/darts/pull/3360",
  },
  {
    repo: "unit8co/darts",
    number: 3361,
    kind: "Pull request",
    status: "merged",
    date: "Nov 2026",
    title: "Support probabilistic TimeSeries in DTW metrics",
    summary:
      "Dynamic time warping aligned probabilistic series on their first sample. It now aligns on the median, keeps every sample in the result, and scores chosen quantiles.",
    url: "https://github.com/unit8co/darts/pull/3361",
  },
  {
    repo: "unit8co/darts",
    number: 3358,
    kind: "Pull request",
    status: "merged",
    date: "Nov 2026",
    title: "Validate SKLearnModel component widths for every training series",
    summary:
      "Series with the wrong number of covariates could train without an error when their mismatches cancelled out in the total feature count. Every series is now checked before fitting.",
    url: "https://github.com/unit8co/darts/pull/3358",
  },
  {
    repo: "unit8co/darts",
    number: 3357,
    kind: "Pull request",
    status: "merged",
    date: "Nov 2026",
    title: "Fix Diff inverse transform for stochastic forecasts",
    summary:
      "Undoing differencing failed on probabilistic forecasts when the transform had been fitted on a deterministic series.",
    url: "https://github.com/unit8co/darts/pull/3357",
  },
  {
    repo: "unit8co/darts",
    number: 3362,
    kind: "Pull request",
    status: "merged",
    date: "Nov 2026",
    title: "Export IQRDetector from darts.ad",
    summary:
      "The interquartile-range anomaly detector could not be imported from the package that documents it.",
    url: "https://github.com/unit8co/darts/pull/3362",
  },
  {
    repo: "unit8co/darts",
    number: 3243,
    kind: "Pull request",
    status: "merged",
    date: "Oct 2026",
    title: "Fix NegativeBinomialLikelihood parameter order for multivariate series",
    summary:
      "Multivariate negative binomial forecasts returned their parameters grouped by parameter instead of by component, so a named output could hold another component's value. Reordered them to match the base class.",
    url: "https://github.com/unit8co/darts/pull/3243",
  },
  {
    repo: "unit8co/darts",
    number: 3244,
    kind: "Pull request",
    status: "merged",
    date: "Oct 2026",
    title: "Fix single-parameter likelihoods training on the first sample of each batch only",
    summary:
      "Six single-parameter likelihoods, including Bernoulli, Exponential and Geometric, only learned from the first sample of every batch. Found while working on the negative binomial fix.",
    url: "https://github.com/unit8co/darts/pull/3244",
  },
  {
    repo: "unit8co/darts",
    number: 3246,
    kind: "Pull request",
    status: "merged",
    date: "Oct 2026",
    title: "Fix run_onnx_prediction for integer-indexed series",
    summary:
      "ONNX inference failed for any series with an integer index, even a plain model without covariates. Found while trying the new ONNX export on integer-indexed data.",
    url: "https://github.com/unit8co/darts/pull/3246",
  },
  {
    repo: "unit8co/darts",
    number: 3245,
    kind: "Pull request",
    status: "merged",
    date: "Oct 2026",
    title: "Add ZeroInflatedLikelihood",
    summary:
      "A wrapper that adds a per-component zero-inflation probability to any univariate likelihood, for series with many more zeros than the base distribution expects.",
    url: "https://github.com/unit8co/darts/pull/3245",
  },
  {
    repo: "Nixtla/statsforecast",
    number: 1344,
    kind: "Pull request",
    status: "in-review",
    date: "Nov 2026",
    title: "Allow in-sample intervals when sigma can't be estimated",
    summary:
      "In-sample prediction intervals from Naive, SeasonalNaive and RandomWalkWithDrift crashed on series too short to estimate sigma, and one short series took down a whole panel forecast. Fixed with a test for the three models.",
    url: "https://github.com/Nixtla/statsforecast/pull/1344",
  },
  {
    repo: "unit8co/darts",
    number: 3445,
    kind: "Issue",
    status: "open",
    date: "Dec 2026",
    title: "Reordering forecast columns after fit changes reconciliation",
    summary:
      "Hierarchical reconciliation applies matrices by column position, so the same forecast with its columns in another order gives different results.",
    url: "https://github.com/unit8co/darts/issues/3445",
  },
  {
    repo: "unit8co/darts",
    number: 3444,
    kind: "Issue",
    status: "open",
    date: "Dec 2026",
    title: "Quantile metrics can score a component with no forecast",
    summary:
      "When a quantile is requested, a one-column forecast is broadcast across every actual column instead of being rejected.",
    url: "https://github.com/unit8co/darts/issues/3444",
  },
  {
    repo: "Nixtla/statsforecast",
    number: 1345,
    kind: "Issue",
    status: "open",
    date: "Nov 2026",
    title: "AutoETS forward() and simulate(y=...) drop the non-normal distribution",
    summary:
      "A model fitted with a t distribution falls back to a normal one in forward(), so its intervals differ from predict() on the same data.",
    url: "https://github.com/Nixtla/statsforecast/issues/1345",
  },
  {
    repo: "unit8co/darts",
    number: 3239,
    kind: "Issue",
    status: "fixed",
    date: "Oct 2026",
    title: "NegativeBinomialLikelihood: wrong parameter order for multivariate series",
    summary: "The report behind the first merged fix.",
    url: "https://github.com/unit8co/darts/issues/3239",
  },
  {
    repo: "sebp/scikit-survival",
    number: 652,
    kind: "Issue",
    status: "fixed",
    date: "Oct 2026",
    title: "cumulative_incidence_competing_risks crashes with time_min",
    summary: "A broadcast error whenever time_min removes a time point. Resolved upstream by removing the parameter.",
    url: "https://github.com/sebp/scikit-survival/issues/652",
  },
  {
    repo: "sebp/scikit-survival",
    number: 651,
    kind: "Issue",
    status: "fixed",
    date: "Oct 2026",
    title: "Unsorted times silently misalign 2D estimate columns in survival metrics",
    summary: "Several metrics sort times internally without reordering the estimate columns, so unsorted input returns wrong scores without an error. Fixed upstream.",
    url: "https://github.com/sebp/scikit-survival/issues/651",
  },
  {
    repo: "sebp/scikit-survival",
    number: 653,
    kind: "Issue",
    status: "fixed",
    date: "Oct 2026",
    title: "predict_proba raises IndexError for confidence intervals past the last time",
    summary: "Fails when the Kaplan–Meier curve reaches zero and a query time falls after the last observed time. Fixed upstream.",
    url: "https://github.com/sebp/scikit-survival/issues/653",
  },
];

export const maintained = {
  title: "Catanator",
  repo: "AbhayJuloori/catanator",
  url: "https://github.com/AbhayJuloori/catanator",
  summary:
    "A two-player Catan bot: a Rust engine checked move by move against the reference, a whole-turn planner, and a self-play-tuned evaluation.",
  problems: [
    { number: 1, title: "A value function that beats the tuned linear evaluation", url: "https://github.com/AbhayJuloori/catanator/issues/1" },
    { number: 2, title: "Opponent lookahead makes the bot weaker", url: "https://github.com/AbhayJuloori/catanator/issues/2" },
    { number: 3, title: "Passivity: it ends turns it should not end", url: "https://github.com/AbhayJuloori/catanator/issues/3" },
    { number: 4, title: "Development card strategy", url: "https://github.com/AbhayJuloori/catanator/issues/4" },
    { number: 5, title: "Opening resource coverage", url: "https://github.com/AbhayJuloori/catanator/issues/5" },
    { number: 6, title: "Measuring small gains cheaply", url: "https://github.com/AbhayJuloori/catanator/issues/6" },
  ] satisfies OpenProblem[],
};
