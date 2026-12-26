export type ProjectSlug =
  | "wikipulse"
  | "warehouse-digital-twin"
  | "graph-fraud-detection"
  | "freight-kpi-tracker"
  | "retail-demand-intelligence"
  | "loansurv"
  | "caretarget"
  | "keystroke-mouse-anomaly"
  | "glp1-evidence-agent"
  | "credit-recourse-engine"
  | "stats-reasoning-eval"
  | "glp1-partd-lakehouse"
  | "store-task-agent"
  | "controlled-document-retrieval";

export type PreviewKey = "wiki" | "warehouse" | "fraud" | "freight" | "retail" | "loan" | "care" | "signature";
export type ProjectPalette = PreviewKey | "agent" | "credit" | "evalset" | "lakehouse" | "tasks" | "docs";
export type ProjectTier = "flagship" | "other";

export type CaseStudySectionId =
  | "question"
  | "data"
  | "system"
  | "evidence"
  | "interface"
  | "limitations";

export type ProjectSummary = {
  slug: ProjectSlug;
  tier: ProjectTier;
  title: string;
  premise: string;
  category: string;
  status: string;
  repositoryUrl: string;
  demoUrl?: string;
  /** The story of how the project went, under /investigations/. */
  storyUrl?: string;
  /** Illustrated preview; pages without one open on their headline result instead. */
  preview?: PreviewKey;
  palette: ProjectPalette;
  contribution: string;
  technologies: readonly string[];
  /** Headline results, each traceable to the project's repository README. */
  results?: readonly { value: string; label: string }[];
  /** Optional evidence block on the project page: a short note and a screenshot from /public. */
  evidence?: {
    heading: string;
    body: string;
    image: { src: string; alt: string; width: number; height: number; caption: string };
  };
};

export type SecondaryProject = {
  title: string;
  category: string;
  summary: string;
  href: string;
  external: boolean;
};

export type CaseStudyStat = {
  value: string;
  label: string;
};

export type CaseStudySection = {
  id: CaseStudySectionId;
  heading: string;
  body: readonly string[];
};

export type CaseStudyLink = {
  label: string;
  href: string;
};

export type CaseStudyContent = {
  headline: string;
  lede: string;
  question: string;
  stats: readonly CaseStudyStat[];
  statsNote: string;
  sections: readonly CaseStudySection[];
  links: readonly CaseStudyLink[];
};

export type FieldNote = {
  label: string;
  title: string;
  detail: string;
};
