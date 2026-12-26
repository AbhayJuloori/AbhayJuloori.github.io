export type Investigation = {
  href: string;
  /** Short name, used in the switch bar. */
  name: string;
  question: string;
  answer: string;
  /** The one number that matters. */
  number: { value: string; label: string };
};

/** In reading order. The index page and the sitemap both follow this list. */
export const investigations: readonly Investigation[] = [
  {
    href: "/investigations/plane-swaps/",
    name: "Plane swaps",
    question: "When a flight is late, do airlines report the same reason for the same event?",
    answer: "Not after a plane swap. American files a late aircraft 99.6% of the time. Delta almost never does.",
    number: { value: "5%", label: "of Delta’s swaps filed as a late aircraft" },
  },
  {
    href: "/investigations/retail-forecast/",
    name: "Retail forecast",
    question: "How good is a forecast when it cannot peek at the future?",
    answer: "Better than repeating last week. My first score looked better still, but that model had seen part of the answer.",
    number: { value: "25%", label: "less error than repeating last week" },
  },
  {
    href: "/investigations/graph-fraud/",
    name: "Graph fraud",
    question: "Do graph features earn their extra complexity?",
    answer: "Not on this data. The accounts almost never repeat, so there was no network to find. I kept the simpler model.",
    number: { value: "0.0004", label: "added to the score by the network. I had asked for 0.01" },
  },
  {
    href: "/investigations/llm-statistics/",
    name: "LLM statistics",
    question: "Can a model grade another model’s statistics?",
    answer: "Yes, once I cut its job down to one yes or no question. My first grader contradicted what it had just read.",
    number: { value: "0.865", label: "agreement with the marks I checked. 0 is luck, 1 is perfect" },
  },
];
