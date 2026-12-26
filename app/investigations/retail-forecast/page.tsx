import type { Metadata } from "next";
import Link from "next/link";
import { ForecastCurtain } from "@/components/investigations/forecast-curtain";
import { ForecastScores } from "@/components/investigations/forecast-scores";
import { PeekDiagram } from "@/components/investigations/peek-diagram";
import { Beat, DataTable, Key, NextStory, Prose, Technical } from "@/components/investigations/story-parts";
import { ViewSwitch } from "@/components/investigations/view-switch";

const title = "The forecast that peeked";
const description =
  "My first retail forecast scored well because it could see part of the answer. Tested fairly, it still beats repeating last week by 25%.";
const image = {
  url: "/investigations/retail-forecast.png",
  width: 1200,
  height: 630,
  alt: "Bar chart of forecast error: repeating last week 1.109, the model tested fairly 0.829, the same model peeking 0.767.",
};

export const metadata: Metadata = {
  title: `${title} | Abhay Juloori`,
  description,
  openGraph: { type: "article", url: "./", siteName: "Abhay Juloori", title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const wall = `HORIZON = 28
SAFE_LAGS = (28, 35, 42, 49, 56, 91, 182, 364)

g = df.groupby("sku_id")["sales"]
for lag in SAFE_LAGS:
    df[f"lag_{lag}"] = g.shift(lag)

# Rolling averages start 28 days back too, never yesterday.
shifted = g.shift(HORIZON)
df["rmean_28_h"] = shifted.groupby(df["sku_id"]).transform(
    lambda s: s.rolling(28, min_periods=1).mean())`;

const rebuild = `git clone https://github.com/AbhayJuloori/retail-demand-intelligence
cd retail-demand-intelligence
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
# put the M5 csv files from Kaggle in data/raw/
python -m ml.backtest    # writes docs/backtest.json
python -m ml.budget      # writes docs/budget_orders.json`;

export default function RetailForecastPage() {
  return (
    <article className="story story--retail-forecast">
      <header className="story-head">
        <div className="shell">
          <Link className="story-head__back" href="/investigations/">All investigations</Link>
          <h1>How good is a forecast when it cannot peek at the future?</h1>
          <p className="story-head__answer">
            <Key>25%</Key> better than repeating last week. My first score looked better than that, but the model had seen part
            of the answer.
          </p>
          <p className="story-head__why">
            A forecast only helps if it works on days nobody has seen yet. I wanted a score I could
            trust for exactly that.
          </p>
        </div>
      </header>

      <ViewSwitch title="Retail forecast" />

      <div className="shell story__body">
        <Beat id="guess" title="Try it: four weeks of sales you have not seen">
          <Prose>
            <p>
              This is one food item in one Walmart store in Wisconsin. Say a buyer has to order the next four weeks of it on
              April 25. How many will sell each day?
            </p>
          </Prose>
          <ForecastCurtain />
          <Technical title="The data, and why this product">
            <dl className="facts">
              <div><dt>Source</dt><dd>M5, daily sales from ten Walmart stores in California, Texas and Wisconsin, released for a Kaggle competition</dd></div>
              <div><dt>Used</dt><dd>2,000 of its 30,490 product and store pairs, drawn at random with a fixed seed</dd></div>
              <div><dt>Grain</dt><dd>One row per product, store and day</dd></div>
              <div><dt>Size</dt><dd>1.40 to 1.42 million training rows in each round</dd></div>
              <div><dt>Example</dt><dd>FOODS_3_090 at WI_3. Of the 18 sampled pairs that sold 15 or more a day in the last round, it is the one whose error was closest to the overall score. So it is neither the best case nor the worst</dd></div>
            </dl>
          </Technical>
        </Beat>

        <Beat id="peek" title="My first model had read some of the answers">
          <Prose note="it was an open book test">
            <p>
              In May 2026 I published an error score of 0.636 for this project and called it 36% better than a simple baseline. In
              December I took it down.
            </p>
            <p>
              The model could read the sales from the day before. That is fair when you forecast tomorrow. But I was testing it
              four weeks ahead. On day 10, the day before is day 9, and the buyer does not know day 9 yet.
            </p>
          </Prose>
          <PeekDiagram />
          <Technical title="What leaked, and what else was wrong">
            <ul>
              <li>Leaked: sales 1, 3, 7 and 14 days back, 7-day and 28-day rolling averages and spreads, and the store’s own rolling averages. All were built from real sales inside the 28 days being forecast.</li>
              <li>The leak grows with distance. On day 1 none of the lags peek. By day 15, all four short ones do.</li>
              <li>The 0.636 also used a simplified score, with one scale for all products. So it cannot be compared with the numbers below, and I withdrew it instead of correcting it.</li>
              <li>That score was for a blend of this model and Prophet. I have not tested the blend again.</li>
            </ul>
          </Technical>
        </Beat>

        <Beat id="wall" title="So I put a wall on the day the forecast is made">
          <Prose>
            <p>
              I rebuilt the inputs with one rule: to forecast a day, the model may only read sales from 28 or more days before it.
              The furthest day ahead is day 28, so nothing can come from the wrong side of the wall.
            </p>
            <p>
              Then I ran the old inputs and the new ones side by side. Same products, same days, three rounds of four weeks. The
              rival to beat was the simplest one I could think of: next week will look like last week.
            </p>
          </Prose>
          <Technical title="Inputs, model and test">
            <pre tabIndex={0} role="region" aria-label="Python code for the 28-day wall"><code>{wall}</code></pre>
            <dl className="facts">
              <div><dt>Inputs</dt><dd>Past sales at 28 to 364 days back, rolling averages that end 28 days back, day and week, holidays and events, food benefit days, price, and codes for product, department and state</dd></div>
              <div><dt>Known ahead</dt><dd>Prices and the calendar are treated as known in advance, as a store would know its own</dd></div>
              <div><dt>Model</dt><dd>LightGBM, one model for all products, 700 trees of 31 leaves, learning rate 0.05. One model can share patterns between products that sell little</dd></div>
              <div><dt>Loss</dt><dd>Tweedie, power 1.5. It suits counts with many zero days</dd></div>
              <div><dt>Split</dt><dd>Three start dates: February 29, March 28 and April 25, 2016. Each round trains on the 730 days before its start and is scored on the next 28</dd></div>
              <div><dt>Baselines</dt><dd>Repeat the last week, and repeat the same days a year earlier</dd></div>
            </dl>
          </Technical>
        </Beat>

        <Beat id="result" title="The fair score is worse, and still beats last week by 25%">
          <ForecastScores />
          <Prose>
            <p>
              Behind the wall, the model’s error is 0.829. Repeating last week gives 1.109. Zero would be perfect, and 1 is about
              as wrong as the usual jump in sales from one day to the next.
            </p>
            <p>
              With the old inputs it scored 0.767. That looks about 7.5% better, but a buyer could never have had it.
            </p>
          </Prose>
          <Technical title="Every round, and how the leak grows">
            <p>
              The score is WRMSSE, the measure from the M5 competition, at product and store level only. Each product’s error is
              divided by its own usual day-to-day change, then weighted by its sales dollars in the 28 days before the start.
            </p>
            <DataTable
              label="Error in each round"
              head={["Forecast", "Feb 29", "Mar 28", "Apr 25", "Average"]}
              rows={[
                ["Repeat last year", "1.195", "1.157", "1.175", "1.176"],
                ["Repeat last week", "1.127", "1.102", "1.098", "1.109"],
                ["Model behind the wall", "0.856", "0.802", "0.831", <strong key="walled">0.829</strong>],
                ["Model peeking", "0.777", "0.754", "0.771", "0.767"],
              ]}
            />
            <p>Three rounds are too few for a useful interval, so all three are shown. The order is the same in each.</p>
            <h4>Is it really the peeking?</h4>
            <p>
              If it is, the old inputs should help more the further ahead they are used. They do. I ran the project’s backtest again
              for this page. It gave the same averages, and I split them by week.
            </p>
            <DataTable
              label="Error by week of the forecast"
              head={["Days ahead", "Behind the wall", "Peeking", "Peeking looks better by"]}
              rows={[
                ["1 to 7", "0.787", "0.740", "6%"],
                ["8 to 14", "0.808", "0.747", "8%"],
                ["15 to 21", "0.793", "0.727", "8%"],
                ["22 to 28", "0.781", "0.712", "9%"],
              ]}
            />
          </Technical>
        </Beat>

        <Beat id="matters" title="A buyer plans spare stock around this number">
          <Prose>
            <p>
              Someone ordering four weeks of stock keeps extra in case the forecast is wrong. If the error looks smaller than it is,
              they keep too little. So I would show a buyer the worse score, not the better one.
            </p>
            <p>
              I also tried the fair forecast on a tight budget, with half the money the full order needed. Buying the units most
              likely to earn their cost served 94.9% of sales dollars. Cutting every order by the same share served 92.1%.
            </p>
          </Prose>
          <Technical title="The budget test">
            <p>
              Demand for each product is modelled as a normal curve around its forecast. One spread setting (8.99) was fitted on the
              first two rounds and tested on the third. Each dollar then goes to the unit with the best expected sales per dollar
              of cost.
            </p>
            <DataTable
              label="Share of sales dollars served at each budget"
              head={["Budget", "Cut every order equally", "Best unit first", "Extra sales"]}
              rows={[
                ["50% ($256,026)", "92.1%", "94.9%", "$6,683"],
                ["70%", "96.4%", "97.2%", "$1,974"],
                ["90%", "98.2%", "98.3%", "$208"],
              ]}
            />
            <p>
              The data has no costs, so profit margins are assumed: 30% for food, 35% for household and 40% for hobbies. Shelves
              start empty, and this is one four-week window. The full orders also leave $350,340 of stock unsold, so the single
              spread setting orders too much.
            </p>
          </Technical>
        </Beat>

        <Beat id="limits" title="What it does not show">
          <Prose>
            <ul>
              <li>How it would do at Christmas. All three rounds are in spring 2016.</li>
              <li>How it ranks in the Kaggle competition. That uses every product and adds up sales at 12 levels. I used 2,000 pairs and one level.</li>
              <li>How accurate the app’s own forecasts are. The app still runs the first model, and I have not tested that fairly yet.</li>
            </ul>
          </Prose>
          <Technical title="Why the app is a separate question">
            <p>
              When the app forecasts, it has no future sales to read, so it fills the missing recent days from Prophet’s forecast.
              That does not peek. But the model learned from real recent sales and is then given guessed ones. Neither 0.767 nor
              0.829 describes that. Moving the app to the walled inputs is still to do.
            </p>
          </Technical>
        </Beat>

        <Beat id="check" title="Check it yourself">
          <Prose>
            <ul className="story-links">
              <li><a href="https://github.com/AbhayJuloori/retail-demand-intelligence" target="_blank" rel="noreferrer">Code</a> <span>The backtest, the budget test and the withdrawn score</span></li>
              <li><a href="https://github.com/AbhayJuloori/retail-demand-intelligence/blob/main/docs/backtest.json" target="_blank" rel="noreferrer">Every round’s scores</a> <span>The file the chart is drawn from</span></li>
              <li><a href="https://abhayjuloori.github.io/retail-demand-intelligence/" target="_blank" rel="noreferrer">Live demo</a> <span>Forecasts and stock levels for 20 products</span></li>
              <li><Link href="/work/retail-demand-intelligence/">Project page</Link> <span>What I built around the forecast</span></li>
            </ul>
          </Prose>
          <Technical title="Run it again">
            <pre tabIndex={0} role="region" aria-label="Commands to rebuild the results"><code>{rebuild}</code></pre>
            <p>
              The sales files come from the{" "}
              <a href="https://www.kaggle.com/competitions/m5-forecasting-accuracy" target="_blank" rel="noreferrer">M5 competition page</a>{" "}
              and need a Kaggle account.
            </p>
          </Technical>
        </Beat>
      </div>
      <NextStory after="/investigations/retail-forecast/" />
    </article>
  );
}
