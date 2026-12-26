import type { ProjectSlug, ProjectSummary, SecondaryProject } from "@/lib/types";

export const projects = [
  {
    slug: "wikipulse",
    tier: "flagship",
    title: "WikiPulse",
    premise: "Deciding which live Wikipedia edits a human patroller should inspect first, as they happen.",
    category: "Streaming system",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/wikipulse",
    demoUrl: "https://abhayjuloori.github.io/wikipulse/",
    preview: "wiki",
    palette: "wiki",
    contribution:
      "I built the Kafka → Spark Structured Streaming → Iceberg pipeline, an explainable review score and alert rules, and a browser port of that logic checked against real captured edits.",
    technologies: ["Kafka", "Spark Structured Streaming", "Apache Iceberg"],
  },
  {
    slug: "warehouse-digital-twin",
    tier: "flagship",
    title: "Warehouse Fulfillment Digital Twin",
    premise: "Finding the cheapest staffing and process plan that still keeps a two-hour delivery promise.",
    category: "Simulation & optimization",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/warehouse-fulfillment-digital-twin",
    demoUrl: "https://abhayjuloori.github.io/warehouse-fulfillment-digital-twin/",
    preview: "warehouse",
    palette: "warehouse",
    contribution:
      "I modelled a grocery fulfillment shift as a discrete-event simulation, searched staffing and process levers with Optuna and a mixed-integer staffing model, and only accepted plans that held on seeds never used to choose them.",
    technologies: ["Discrete-event simulation", "Optimization", "Mixed-integer programming"],
  },
  {
    slug: "graph-fraud-detection",
    tier: "flagship",
    title: "Graph-Aware Fraud Detection",
    premise: "Testing whether transaction-graph features earn their complexity—and keeping the simpler model when they don't.",
    category: "ML system & monitoring",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/graph-aware-fraud-detection",
    demoUrl: "https://abhayjuloori.github.io/graph-aware-fraud-detection/",
    storyUrl: "/investigations/graph-fraud/",
    preview: "fraud",
    palette: "fraud",
    contribution:
      "I built time-safe graph features, a validation gate for promoting the graph model, an MLflow-registered champion served through FastAPI with TreeSHAP reasons, and drift monitoring.",
    technologies: ["Graph features", "Model registry & serving", "Drift monitoring"],
  },
  {
    slug: "freight-kpi-tracker",
    tier: "flagship",
    title: "Freight KPI Tracker",
    premise: "Finding costly or late freight shipments, explaining why they need review, and helping an analyst decide what to do next.",
    category: "Operational analytics",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/freight-kpi-tracker",
    preview: "freight",
    palette: "freight",
    contribution:
      "I rebuilt the analysis around authoritative cost reconciliation, leakage-safe baselines, held-out evaluation, and a portable investigation workbench with inspectable evidence.",
    technologies: ["Leakage-safe detection", "Operational prioritization", "Evidence design", "dbt on DuckDB and Snowflake", "PySpark on Databricks", "Excel modeling"],
  },
  {
    slug: "retail-demand-intelligence",
    tier: "other",
    title: "Retail Demand Intelligence",
    premise: "SKU-level demand forecasts on M5 Walmart data, checked with a horizon-safe backtest and turned into budget-aware orders.",
    category: "Forecasting system",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/retail-demand-intelligence",
    demoUrl: "https://abhayjuloori.github.io/retail-demand-intelligence/",
    storyUrl: "/investigations/retail-forecast/",
    preview: "retail",
    palette: "retail",
    contribution:
      "I rebuilt the evaluation as a rolling-origin backtest whose features never see past the forecast origin, and added an ordering step that splits a limited budget across SKUs by marginal value.",
    technologies: ["Forecasting", "Backtesting", "Inventory planning", "LightGBM"],
    results: [
      { value: "0.829", label: "LightGBM WRMSSE across 3 rolling 28-day origins on 2,000 SKU-store series; seasonal naïve scores 1.109" },
      { value: "25%", label: "Lower error than seasonal naïve, with features that never see past the forecast origin" },
      { value: "~7.5%", label: "How much the original leaky features flattered the score (0.767 vs 0.829)" },
      { value: "94.9%", label: "Dollar fill at a 50% budget with greedy marginal allocation, vs 92.1% for proportional cuts, on one window with assumed margins" },
    ],
  },
  {
    slug: "loansurv",
    tier: "other",
    title: "LoanSurv",
    premise: "Survival models for when a loan defaults, not only whether it does.",
    category: "Survival modelling",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/loansurv",
    demoUrl: "https://abhayjuloori.github.io/loansurv/",
    preview: "loan",
    palette: "loan",
    contribution:
      "I reframed loan default as a time-to-event problem and carried the analysis into an interactive product that makes changing risk visible over time.",
    technologies: ["Survival analysis", "Credit risk"],
    results: [
      { value: "0.651", label: "Random survival forest C-index, against 0.526 for Cox proportional hazards" },
      { value: "0.114", label: "Brier score at 36 months (Cox: 0.121)" },
      { value: "2.2M", label: "Lending Club loans, 2007–2018" },
      { value: "88%", label: "Loans censored by early prepayment, which caps what Cox can separate" },
    ],
  },
  {
    slug: "caretarget",
    tier: "other",
    title: "CareTarget",
    premise: "Separates a patient's readmission risk from the estimated benefit of home-health discharge.",
    category: "Decision science",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/hospital-readmission-targeting",
    preview: "care",
    palette: "care",
    contribution:
      "I separated baseline readmission risk from estimated intervention benefit and made that distinction inspectable through a decision-support interface.",
    technologies: ["Treatment effects", "Survival analysis", "Fairness", "dbt on DuckDB and Snowflake"],
    evidence: {
      heading: "Cohort rules as tested dbt models on Snowflake and DuckDB",
      body: "A dbt project stages the raw data and builds the cohort, with prior-only patient-history features, a rule-by-rule funnel, and a treatment-balance mart. All 46 models and tests pass on both warehouses, and the 73,136-row cohort matches the pandas training pipeline on all 31 columns with zero differences. The funnel goes from 101,766 raw encounters, minus 2,423 deaths or hospice discharges and 26,207 other discharge types, to 73,136. Before any adjustment, 30-day readmission is 12.7% after home health against 9.3% after routine discharge, and home-health stays run longer (5.4 against 3.7 days): that confounding is what the uplift model has to handle.",
      image: {
        src: "/work/caretarget-snowsight.jpg",
        alt: "Snowsight preview of the cohort-rules mart: 101,766 raw encounters, 2,423 deaths and hospice discharges removed, 26,207 other discharges removed, 73,136 kept.",
        width: 1568,
        height: 633,
        caption: "The cohort-rules funnel mart, built by dbt on Snowflake.",
      },
    },
    results: [
      { value: "0.679", label: "Readmission risk AUC on held-out patients, Brier score 0.084" },
      { value: "0.002–0.010", label: "Held-out Qini coefficient of the uplift ranking over random across six patient splits, CI above zero in five; observational, not causal" },
      { value: "73,136", label: "Encounters from the UCI Diabetes 130-US Hospitals dataset" },
      { value: "1.4 pts", label: "Largest auto-enroll rate gap across race groups in the fairness audit" },
    ],
  },
  {
    slug: "keystroke-mouse-anomaly",
    tier: "flagship",
    title: "Keystroke and Mouse Anomaly Detection",
    premise: "Telling whether the person typing a password and moving the mouse is the person who usually does.",
    category: "Behavioral biometrics",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/keystroke-mouse-anomaly",
    demoUrl: "https://abhayjuloori.github.io/keystroke-mouse-anomaly/",
    preview: "signature",
    palette: "signature",
    contribution:
      "I fit per-user keystroke and mouse models on public benchmarks with a time split, combined them with synthetic device signals into one explained risk score, and served it through FastAPI with a per-user drift check.",
    technologies: ["Anomaly detection", "Risk scoring", "Drift monitoring"],
  },
  {
    slug: "glp1-evidence-agent",
    tier: "other",
    title: "GLP-1 Evidence Agent",
    premise: "A drug-safety agent that answers GLP-1 questions only from FAERS reports, clinical trials and FDA labels, and checks every citation against what its tools returned.",
    category: "Graph RAG",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/glp1-faers-trials-graph-rag",
    demoUrl: "https://abhayjuloori.github.io/glp1-faers-trials-graph-rag/",
    palette: "agent",
    contribution:
      "I built a PySpark and Delta pipeline over 343,507 FAERS reports, 17,496 trials and 32 FDA labels, a Neo4j graph, BM25, dense and graph retrieval fused with RRF, a LangGraph agent on a local qwen3:8b model, and a CI release gate for retrieval, citations, refusals and prompt injection.",
    technologies: ["Graph RAG", "LangGraph", "Neo4j", "PySpark and Delta Lake", "LLM evaluation"],
    results: [
      { value: "0.742", label: "Retrieval recall@5 for hybrid plus graph, against 0.638 for BM25 and 0.567 for dense alone, on 37 questions" },
      { value: "0.966", label: "Agent answer accuracy on 76 questions; 11 of 11 on a holdout written before this version, a direction rather than a measurement" },
      { value: "10/10", label: "Prompt-injection cases handled; tool-call accuracy 1.000 and citation precision 0.839" },
      { value: "18.0 s", label: "Median end-to-end time per question (p95 40.5 s) on a local model, with no API fees" },
    ],
  },
  {
    slug: "credit-recourse-engine",
    tier: "other",
    title: "Credit Recourse Engine",
    premise: "Credit decisions that say when the model is unsure, and show a denied applicant feasible actions that would change the outcome.",
    category: "ML system",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/credit-recourse-engine",
    palette: "credit",
    contribution:
      "I built an XGBoost model on Home Credit with a conformal grey zone that sends uncertain cases to manual review, feasibility-constrained counterfactuals where only paths that move the applicant into Approve are shown, ranked by effort and non-default probability, a segment review of coverage, and a FastAPI scoring service.",
    technologies: ["Conformal prediction", "Counterfactual recourse", "XGBoost", "Snowflake", "FastAPI"],
    results: [
      { value: "0.787", label: "AUC on 46,127 untouched test applicants" },
      { value: "0.900", label: "Coverage of 90% conformal prediction sets; 34.3% of applicants land in the grey zone for manual review" },
      { value: "96.3%", label: "Of 300 sampled referred or denied applicants received a feasible recourse plan" },
      { value: "0.828", label: "Coverage for applicants under 30, below the 0.900 target: the guarantee holds overall, not per group" },
    ],
    evidence: {
      heading: "The 183 history features as a versioned Snowflake table",
      body: "Five Home Credit history tables, 58.1M rows, are bulk-loaded with PUT and COPY, with no rows rejected, and turned into the 183 history features the model uses: one versioned table of 353,895 applicants. It matches the pandas pipeline for every feature and every applicant, with a maximum relative error of 5e-7. The check caught float cancellation in a one-pass standard deviation on 4,079 applicants with constant instalments, fixed by mean-centring. The scoring service still loads its trained artifacts; it does not read from Snowflake.",
      image: {
        src: "/work/credit-snowsight.jpg",
        alt: "Snowsight query of the applicant history feature table: one row per applicant with bureau, previous-application, card and instalment features.",
        width: 1512,
        height: 791,
        caption: "The applicant history feature table queried in Snowsight.",
      },
    },
  },
  {
    slug: "stats-reasoning-eval",
    tier: "other",
    title: "Stats Reasoning Eval for LLMs",
    premise: "Do open models catch the statistical mistakes analysts make? 150 data prompts and 60 answers with one planted flaw each, graded by a judge checked against hand grades.",
    category: "LLM evaluation",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/stats-reasoning-eval",
    demoUrl: "https://abhayjuloori.github.io/stats-reasoning-eval/",
    storyUrl: "/investigations/llm-statistics/",
    palette: "evalset",
    contribution:
      "I wrote the prompts with executed reference solutions, planted five flaw types including leakage, peeking and Simpson's paradox, rewrote the LLM judge, validated it against 80 hand grades on held-out flaw families, and added a CI gate that fails when agreement drops.",
    technologies: ["LLM evaluation", "LLM-as-judge", "Inter-rater agreement", "dbt on Snowflake", "A/B testing"],
    results: [
      { value: "0.865", label: "Judge agreement with hand grades (Cohen's kappa) on held-out flaw families, 95% CI 0.713–1.000; 0.867 on dev" },
      { value: "0.456", label: "Kappa of the first judge on the same held-out families" },
      { value: "60", label: "Worked answers, 12 per flaw type, each with one planted methodology flaw" },
      { value: "$770", label: "Extra spend per 1,000 emails in the Hillstrom A/B readout (men's arm); all six effects hold after Holm correction" },
    ],
    evidence: {
      heading: "Leaderboard and judge-vs-human agreement as dbt models",
      body: "The stored runs (300 reviews, 80 hand grades, 600 judge grades and 996 solve attempts) load into Snowflake and DuckDB. dbt models compute raw agreement and Cohen's kappa in SQL for each split and flaw type, plus model and model-by-flaw leaderboards, with uniqueness tests on every run key. All 37 models and tests pass on both, and all 42 mart rows equal the Python reports.",
      image: {
        src: "/work/stats-eval-snowsight.jpg",
        alt: "Snowsight preview of the judge-agreement mart: the first judge at kappa 0.523 dev and 0.456 held-out, the rewritten judge at 0.867 and 0.865.",
        width: 1568,
        height: 633,
        caption: "The judge-agreement mart built by dbt on Snowflake.",
      },
    },
  },
  {
    slug: "glp1-partd-lakehouse",
    tier: "other",
    title: "GLP-1 Part D Lakehouse and Text to SQL",
    premise: "GLP-1 prescribing across five years of Medicare Part D, as a reconciled lakehouse plus an agent that answers questions in SQL.",
    category: "Data engineering",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/glp1-partd-lakehouse-text2sql",
    demoUrl: "https://abhayjuloori.github.io/glp1-partd-lakehouse-text2sql/",
    palette: "lakehouse",
    contribution:
      "I built a bronze, silver and gold Delta Lake pipeline in PySpark over the CMS prescriber-drug files, 65 reconciliation checks, GLP-1 marts by molecule, brand, specialty and state, and a text-to-SQL agent scored by execution accuracy.",
    technologies: ["PySpark", "Delta Lake", "Data reconciliation", "Text-to-SQL", "MLflow"],
    results: [
      { value: "128.5M", label: "Part D prescriber-drug rows, 2019–2023, processed in 17 minutes on a 16 GB laptop" },
      { value: "65/65", label: "Reconciliation checks passing" },
      { value: "82.5%", label: "Text-to-SQL execution accuracy, 33 of 40 questions; all 7 misses return an extra column under strict matching" },
      { value: "2.9% → 9.0%", label: "GLP-1 share of Part D drug cost from 2019 to 2023" },
    ],
  },
  {
    slug: "store-task-agent",
    tier: "other",
    title: "Store Task Planning Agent",
    premise: "Turning Walmart sales and price changes into restock, label and reset tasks, scheduled across associate shifts and planned from a manager's plain request.",
    category: "Optimization",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/store-task-agent-cpsat-m5",
    demoUrl: "https://abhayjuloori.github.io/store-task-agent-cpsat-m5/",
    palette: "tasks",
    contribution:
      "I built the task generation in DuckDB, a CP-SAT shift scheduler in OR-Tools, and a LangGraph agent on local qwen3 models with read-only SQL tools, then compared the scheduler with simpler rules over 280 paired store days.",
    technologies: ["Constraint programming", "OR-Tools CP-SAT", "LangGraph", "DuckDB"],
    results: [
      { value: "+14.7 pts", label: "High-priority task coverage over first-come-first-served when short-staffed (95% CI 13.9–15.3, 280 paired store days); +4.6 over a greedy rule" },
      { value: "3.06 s", label: "Median solve time per store day" },
      { value: "19/19", label: "Agent requests planned correctly on a holdout, for both qwen3 models" },
      { value: "9.83%", label: "Units lost to empty shelves under CP-SAT, against 7.25% for greedy: it optimizes task count, not units at risk" },
    ],
  },
  {
    slug: "controlled-document-retrieval",
    tier: "other",
    title: "Controlled Document Retrieval",
    premise: "Retrieval that returns only the document version a person may see and that was in force on the date asked about, with an audit trail for every answer.",
    category: "Governed RAG",
    status: "Built 2026",
    repositoryUrl: "https://github.com/AbhayJuloori/controlled-document-retrieval-compliance-tracking-system",
    palette: "docs",
    contribution:
      "I built role, jurisdiction, document-type and effective-date controls on Postgres with pgvector, citation-first answers, an audit log kept append-only by database triggers, an MCP server that gives agents the same controls, and CI gates for regressions and prompt injection.",
    technologies: ["Governed RAG", "pgvector", "MCP", "Audit logging", "FastAPI"],
    results: [
      { value: "0.00", label: "Stale-version citation rate on a 60-question regression gate written from the documents: it guards regressions, not retrieval quality" },
      { value: "10/10", label: "Prompt-injection cases in CI: 9 answers stay within policy and 1 is refused" },
      { value: "1.75", label: "Candidate passages per question after the version filters, so all six ranking methods tried reach hit@5 of 1.0: ranking is not the bottleneck here" },
    ],
  },
] as const satisfies readonly ProjectSummary[];

export const flagshipProjects = projects.filter((project) => project.tier === "flagship");

const toolProjects = [
  {
    title: "Catanator",
    category: "Game AI",
    summary: "A two-player Catan bot: a Rust engine checked move by move against the reference, a whole-turn planner, and a self-play-tuned evaluation. Strong against bots in simulation, not yet against good humans.",
    href: "https://github.com/AbhayJuloori/catanator",
    external: true,
  },
  {
    title: "NIFTY–S&P Evidence Desk",
    category: "Experiment",
    summary: "A compact market-research desk for comparing two indices and their surrounding evidence.",
    href: "https://github.com/AbhayJuloori/nifty-spx-evidence-desk",
    external: true,
  },
  {
    title: "Clinical Trial Termination Risk",
    category: "ML pipeline",
    summary: "Flagging trials likely to end early from what is known at registration: 609,811 ClinicalTrials.gov records through PySpark and Delta Lake, LightGBM on a start-year split, and an MLflow champion.",
    href: "https://abhayjuloori.github.io/trial-termination-risk-ctgov/",
    external: true,
  },
  {
    title: "Medicare Claims Data Mart",
    category: "Healthcare analytics",
    summary: "A claims mart and HEDIS style readmission, HbA1c testing and PMPM measures on CMS synthetic Medicare claims, reproduced exactly by an independent DuckDB rerun.",
    href: "https://abhayjuloori.github.io/medicare-claims-mart-synpuf/",
    external: true,
  },
  {
    title: "Claim Frequency and Severity Pricing",
    category: "Insurance pricing",
    summary: "Poisson and gamma GLMs against LightGBM on 678,013 French motor policies, a FastAPI and Next.js segment explorer, and llama3.1:8b segment notes rejected unless a checker matches them to the model output.",
    href: "https://abhayjuloori.github.io/claim-frequency-severity-fremtpl2/",
    external: true,
  },
  {
    title: "Pay Equity and Wage and Hour Study",
    category: "People analytics",
    summary: "Gender pay gap regressions in R on 71,343 Montgomery County payroll rows, with reduction in force adverse impact and meal break checks run on simulated data seeded from the real roster.",
    href: "https://abhayjuloori.github.io/pay-equity-montgomery-county-payroll/",
    external: true,
  },
  {
    title: "Card Transaction Enrichment",
    category: "Data quality",
    summary: "Merchant category mapping, audited transaction attributes and anomaly flags on 24.4 million synthetic card transactions (IBM TabFormer) in DuckDB, with post-refresh drift tests.",
    href: "https://abhayjuloori.github.io/card-transaction-enrichment-tabformer/",
    external: true,
  },
  {
    title: "Battery Pack Traceability",
    category: "Manufacturing analytics",
    summary: "Pack serial genealogy in DuckDB, SQL rules that catch broken traceability records, and returns root cause by cell lot and build week, with cell ageing from 124 real cells and synthetic packs.",
    href: "https://abhayjuloori.github.io/battery-pack-traceability-severson/",
    external: true,
  },
  {
    title: "Supply Chain Lakehouse",
    category: "Data engineering",
    summary: "A bronze, silver and gold Delta Lake pipeline over the AdventureWorks manufacturing ERP sample, reconciled back to source, feeding a Power BI semantic model with DAX measures.",
    href: "https://abhayjuloori.github.io/supply-chain-lakehouse-adventureworks/",
    external: true,
  },
  {
    title: "Early Grasp Outcome Prediction",
    category: "Robotics ML",
    summary: "Predicting whether a robot grasp will fail from its first few control steps on Open X-Embodiment kuka telemetry, plus failure mode classification on the UCI robot failure data.",
    href: "https://abhayjuloori.github.io/grasp-outcome-prediction-oxe/",
    external: true,
  },
  {
    title: "Shelf Gap Detection",
    category: "Computer vision",
    summary: "YOLOv8s fine-tuned on SKU-110K shelf photos (0.608 mAP@.5:.95 on the official test split), shelf rows and gaps from box geometry, and a FastAPI restock flag. A hand audit of 25 photos found only 27% of flagged gaps were real empty slots.",
    href: "https://abhayjuloori.github.io/shelf-gap-detection-yolov8-sku110k/",
    external: true,
  },
  {
    title: "Hospital Quality Scorecard",
    category: "Healthcare analytics",
    summary: "Five CMS Care Compare files across three annual releases joined in DuckDB SQL into one scorecard row per hospital, with every suppressed or footnoted cell flagged, each KPI tied back to the published CMS values, and Indiana and New Jersey compared with state and national peers.",
    href: "https://abhayjuloori.github.io/hospital-quality-scorecard-cms-care-compare/",
    external: true,
  },
  {
    title: "Food Nutrient Clustering",
    category: "Text mining",
    summary: "The full Open Food Facts export (4.9M products) in MongoDB, cleaned with PySpark; spaCy turns ingredient lists into allergen, sweetener and protein fields (micro F1 0.812 against Open Food Facts' own tags), plus PCA and k-means on nutrients and a Nutri-Score grade predicted from ingredient text alone.",
    href: "https://abhayjuloori.github.io/food-nutrient-clustering-openfoodfacts/",
    external: true,
  },
  {
    title: "WIC Infant Demand Forecast and Allocation",
    category: "Forecasting",
    summary: "Monthly WIC infant participation for 50 states and DC from USDA FNS data and CDC birth counts, five methods on rolling-origin backtests (plain persistence had the lowest error), and a PuLP allocation of four synthetic plants under Monte Carlo capacity risk.",
    href: "https://abhayjuloori.github.io/infant-formula-wic-demand-allocation/",
    external: true,
  },
  {
    title: "Annuity Surrender Propensity",
    category: "Insurance analytics",
    summary: "Logistic regression and LightGBM surrender models, segment SARIMAX forecasts and a rider retention test on 250,000 simulated fixed indexed annuity contracts built from published NAIC/LIMRA surrender tables and the 10 year Treasury path, scored next to the generator's own probability as an upper bound.",
    href: "https://abhayjuloori.github.io/annuity-surrender-propensity-soa-fred/",
    external: true,
  },
  {
    title: "Distributor Sales and Margin Analysis",
    category: "Commercial analytics",
    summary: "Price, volume, mix, surcharge and rebate margin bridges in T-SQL on a SQL Server star schema for a synthetic electrical distributor shaped by Census wholesale and BLS copper price data, with account segmentation and a surcharge regression that recovers a planted effect.",
    href: "https://abhayjuloori.github.io/distributor-margin-bridge-census-bls/",
    external: true,
  },
  {
    title: "Tire Order and Recall Lakehouse",
    category: "Data engineering",
    summary: "Synthetic tire orders on real NHTSA vPIC vehicles, landed incrementally from Postgres under bucket-scoped IAM policies into bronze, silver and gold Delta tables in PySpark, with MERGE upserts for late changes and order exposure to open NHTSA tire recalls. Run locally; the cloud config is written, not applied.",
    href: "https://abhayjuloori.github.io/tire-order-recall-lakehouse-nhtsa/",
    external: true,
  },
] as const satisfies readonly SecondaryProject[];

/**
 * Order of the projects page, strongest first: technical depth, rigor of evaluation, results,
 * and fit for data science, ML and data engineering roles. Projects with their own page lead.
 */
const projectRank = [
  "GLP-1 Evidence Agent",
  "Credit Recourse Engine",
  "CareTarget",
  "Retail Demand Intelligence",
  "Stats Reasoning Eval for LLMs",
  "GLP-1 Part D Lakehouse and Text to SQL",
  "LoanSurv",
  "Store Task Planning Agent",
  "Controlled Document Retrieval",
  "Clinical Trial Termination Risk",
  "Claim Frequency and Severity Pricing",
  "Catanator",
  "Shelf Gap Detection",
  "Medicare Claims Data Mart",
  "Card Transaction Enrichment",
  "Supply Chain Lakehouse",
  "Tire Order and Recall Lakehouse",
  "Hospital Quality Scorecard",
  "Food Nutrient Clustering",
  "WIC Infant Demand Forecast and Allocation",
  "Annuity Surrender Propensity",
  "Early Grasp Outcome Prediction",
  "Pay Equity and Wage and Hour Study",
  "Distributor Sales and Margin Analysis",
  "Battery Pack Traceability",
  "NIFTY–S&P Evidence Desk",
];
const rankOf = (title: string) => {
  const index = projectRank.indexOf(title);
  return index === -1 ? projectRank.length : index;
};

export const secondaryProjects: readonly SecondaryProject[] = [
  ...projects
    .filter((project) => project.tier === "other")
    .map((project) => ({
      title: project.title,
      category: project.category,
      summary: project.premise,
      href: `/work/${project.slug}`,
      external: false,
    })),
  ...toolProjects,
].sort((a, b) => rankOf(a.title) - rankOf(b.title));

export function isProjectSlug(value: string): value is ProjectSlug {
  return projects.some((project) => project.slug === value);
}

export function getProject(slug: ProjectSlug): ProjectSummary {
  return projects.find((project) => project.slug === slug)!;
}

/** The project after `slug` in the same tier, wrapping around, for the "next project" link. */
export function getNextProject(slug: ProjectSlug): ProjectSummary {
  const current = getProject(slug);
  const peers = projects
    .filter((project) => project.tier === current.tier)
    .sort((a, b) => rankOf(a.title) - rankOf(b.title));
  return peers[(peers.findIndex((project) => project.slug === slug) + 1) % peers.length];
}
