/** Change in average precision when the graph columns are added. From docs/results.json and docs/experiment-log.md. */
export const runs = [
  { name: "10% of the data", validation: -0.0054, test: -0.0021 },
  { name: "The first quarter", validation: 0.0012, test: -0.0038 },
  { name: "A fresh quarter", validation: -0.002, test: 0.0004 },
] as const;

/** The lift the graph needed before I would ship it. */
export const GATE = 0.01;

/** The first three stolen transfers in the PaySim file and the cash-outs of the same amount in the same hour. */
export const trails = [
  { amount: 181, from: "C1305486145", to: "C553264065", cashedBy: "C840083671" },
  { amount: 2806, from: "C1420196421", to: "C972765878", cashedBy: "C2101527076" },
  { amount: 20128, from: "C137533655", to: "C1848415041", cashedBy: "C1118430673" },
] as const;

/** Share of the 6,353,307 senders that send more than once. */
export const repeatSenders = 9298 / 6353307;
