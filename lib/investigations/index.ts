export type Investigation = {
  href: string;
  title: string;
  finding: string;
  topic: string;
  date: string;
  numbers: readonly { value: string; label: string }[];
};

export const investigations: readonly Investigation[] = [
  {
    href: "/investigations/plane-swaps/",
    title: "Same plane swap, opposite reason",
    finding:
      "When an airline swaps in another plane and the flight still leaves late, it has to tell the government why. American and Delta give opposite answers.",
    topic: "US flight delays",
    date: "Dec 2026",
    numbers: [
      { value: "99.6%", label: "of American’s swaps filed as “late arriving aircraft”" },
      { value: "5%", label: "of Delta’s" },
    ],
  },
];
