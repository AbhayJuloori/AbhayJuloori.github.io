import data from "./retail-forecast.json";

export type Score = { mean: number; rounds: readonly number[] };

const score = (key: keyof typeof data.mean): Score => ({ mean: data.mean[key], rounds: data.rounds[key] });

/** Weighted forecast error over 28 days, three rounds, as published in the project's docs/backtest.json. */
export const scores = {
  lastWeek: score("snaive_7"),
  lastYear: score("snaive_364"),
  walled: score("lgbm_safe"),
  peeking: score("lgbm_leaky"),
};

const { before, after, model } = data.example;

/** One real product from the last round: eight weeks of sales, then the four weeks that were forecast. */
export const example = {
  before,
  after,
  model,
  product: "Food item 3_090",
  store: "store 3 in Wisconsin",
  span: "February 29 to May 22, 2016",
  dates: { first: "Feb 29", origin: "Apr 25" },
};
