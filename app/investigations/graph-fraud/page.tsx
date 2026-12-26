import type { Metadata } from "next";
import Link from "next/link";
import { GraphLift } from "@/components/investigations/graph-lift";
import { GuessBar } from "@/components/investigations/guess-bar";
import { MoneyTrail } from "@/components/investigations/money-trail";
import { Beat, DataTable, Key, NextStory, Prose, Technical } from "@/components/investigations/story-parts";
import { ViewSwitch } from "@/components/investigations/view-switch";
import { repeatSenders } from "@/lib/investigations/graph-fraud";

const title = "The fraud network that was not there";
const description =
  "I gave a fraud model a map of who pays whom. It moved the score by 0.0004, so I kept the simpler model.";
const image = {
  url: "/investigations/graph-fraud.png",
  width: 1200,
  height: 630,
  alt: "Bar chart: adding network data changed the fraud score by minus 0.0021, minus 0.0038 and plus 0.0004 in three runs. It needed plus 0.01.",
};

export const metadata: Metadata = {
  title: `${title} | Abhay Juloori`,
  description,
  openGraph: { type: "article", url: "./", siteName: "Abhay Juloori", title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const clock = `for step, batch in data.groupby("step", sort=True):   # one step = one hour
    # 1. Score every payment in this hour against the network
    #    as it stood at the end of the hour before.
    rows.extend(self.row_features(s, r)
                for s, r in zip(batch.nameOrig, batch.nameDest))

    # 2. Only then add this hour's payments to the network.
    self.graph.add_edges_from(zip(batch.nameOrig, batch.nameDest))

    # 3. Fraud labels update an account's history in training only.
    if learn_labels:
        ...`;

const rebuild = `git clone https://github.com/AbhayJuloori/graph-aware-fraud-detection
cd graph-aware-fraud-detection
uv sync --python 3.12 --extra dev --no-editable
kaggle datasets download -d ealaxi/paysim1 -p data/raw --unzip
uv run --no-editable fraud-lab train --sample-fraction 0.25 --sample-start 0.25
uv run --no-editable fraud-lab report`;

export default function GraphFraudPage() {
  return (
    <article className="story story--graph-fraud">
      <header className="story-head">
        <div className="shell">
          <Link className="story-head__back" href="/investigations/">All investigations</Link>
          <h1>Do graph features earn their extra complexity?</h1>
          <p className="story-head__answer">
            Not on this data. A map of who pays whom moved the fraud score by <Key>0.0004</Key>. I had asked for 0.01, so the
            simpler model won.
          </p>
          <p className="story-head__why">
            A map of who pays whom sounds like an easy win against fraud. I wanted to know what it
            really adds.
          </p>
        </div>
      </header>

      <ViewSwitch title="Graph fraud" />

      <div className="shell story__body">
        <Beat id="idea" title="Stolen money should leave a trail">
          <Prose>
            <p>
              A thief who empties an account has to send the money somewhere. If the same few accounts keep receiving it, a map of
              who pays whom should give them away. That map is called a graph.
            </p>
            <p>
              But a map is one more thing to build, keep fresh and fix at night. It has to catch enough extra fraud to be worth it.
            </p>
          </Prose>
          <Technical title="The data and both sets of inputs">
            <dl className="facts">
              <div><dt>Source</dt><dd>PaySim, a public file of simulated mobile money payments. No real people or accounts</dd></div>
              <div><dt>Size</dt><dd>6,362,620 payments over 743 hours, 8,213 of them fraud (0.13%)</dd></div>
              <div><dt>Grain</dt><dd>One row per payment</dd></div>
              <div><dt>Payment inputs</dt><dd>13: amount, balances before the payment, amount as a share of each balance, hour of day, payment type, and whether the receiver is a merchant</dd></div>
              <div><dt>Network inputs</dt><dd>11: how many accounts each side has dealt with, PageRank, shared contacts, possible rings, size of the connected group, and past fraud among contacts</dd></div>
              <div><dt>Left out</dt><dd>Balances after the payment and the file’s own fraud flag. Neither is known when a payment is made</dd></div>
            </dl>
          </Technical>
        </Beat>

        <Beat id="first-rule" title="My first rule picked the wrong winner">
          <Prose note="a win this small is a coin flip">
            <p>
              I trained the same model twice, once with the map and once without. My rule was simple: whichever scored higher on
              the check data would win.
            </p>
            <p>
              On a quarter of the payments, the map won by 0.0012. Then I scored both on later payments that neither had seen. The
              map lost by 0.0038.
            </p>
          </Prose>
          <Technical title="Models, split and what the map may see">
            <dl className="facts">
              <div><dt>Models</dt><dd>XGBoost with and without the network inputs, same settings: 180 trees, depth 5, learning rate 0.08. Logistic regression as a floor</dd></div>
              <div><dt>Rare fraud</dt><dd>Fraud rows are weighted by the ratio of honest to fraud rows, about 1,176 to 1</dd></div>
              <div><dt>Split</dt><dd>By whole hours, in time order: train up to hour 281, check on 282 to 355, test on everything after</dd></div>
              <div><dt>Score</dt><dd>Average precision. With fraud this rare, accuracy would look perfect for a model that catches nothing</dd></div>
            </dl>
            <h4>Keeping the future out of the map</h4>
            <pre tabIndex={0} role="region" aria-label="Python code for the hour by hour graph"><code>{clock}</code></pre>
            <p>
              Payments in the same hour cannot see each other. Labels from the check and test periods never enter the map. PageRank
              and connected groups refresh once per simulated week. Tests in the repository cover these rules.
            </p>
          </Technical>
        </Beat>

        <Beat id="gate" title="So I raised the bar, then used fresh data">
          <Prose>
            <p>
              I set a new rule. The map had to win by at least 0.01 on the check data, or the simpler model would stay. Then I ran
              it all again on a different quarter of the payments, none of which I had used.
            </p>
          </Prose>
          <Technical title="Why the second run counts and the first does not">
            <p>
              I changed the rule because of what the first quarter showed, so that quarter can no longer test it. The second one has
              no rows in common with it. Both are random draws that ignore the fraud label.
            </p>
            <DataTable
              label="Rows and fraud in the confirming run"
              head={["Part", "Payments", "Fraud"]}
              rows={[
                ["Train", "955,801", "812"],
                ["Check", "323,099", "208"],
                ["Test", "312,885", "1,055"],
              ]}
            />
            <p>The 0.01 is my judgment of what a second system should bring. It is not a standard.</p>
          </Technical>
        </Beat>

        <Beat id="result" title="Three runs, and the map never came close">
          <GraphLift />
          <Prose>
            <p>
              On the fresh quarter the model with the map scored 0.9789 and the one without it 0.9785. On the check data it was
              slightly worse. By my rule, the simpler model stays.
            </p>
          </Prose>
          <Technical title="Every score">
            <DataTable
              label="Average precision in the confirming run"
              head={["Model", "Check", "Test", "Test fraud caught", "Honest payments flagged"]}
              rows={[
                ["Logistic regression", "0.0659", "0.2251", "61.7%", "1.13%"],
                ["XGBoost, payment only", "0.9367", "0.9785", "100%", "1.08%"],
                ["XGBoost, payment and network", "0.9347", "0.9789", "100%", "1.20%"],
              ]}
            />
            <p>
              The last two columns use the cut-off that flagged 1% of honest payments on the check data. At that setting only 24% of
              the simpler model’s alerts are fraud, so it is a loose setting.
            </p>
            <DataTable
              label="Lift from the network in each run"
              head={["Run", "Check", "Test", "Fraud cases, check and test"]}
              rows={[
                ["10% of the data", "−0.0054", "−0.0021", "62 and 411"],
                ["First 25%", "+0.0012", "−0.0038", "168 and 1,064"],
                ["Fresh 25%", "−0.0020", "+0.0004", "208 and 1,055"],
              ]}
            />
            <p>
              I did not compute intervals. The sign flips between runs, which is why I read this as no gain, not as a small one. A
              full rerun gave the same scores to six decimals.
            </p>
          </Technical>
        </Beat>

        <Beat id="why" title="The trail stops after one step">
          <Prose>
            <p>
              Then I looked for the reason. In this file 4,097 thefts are transfers. Nearly all of them, 4,078, are cashed out for
              the same amount within the same hour. But the account that cashes out is never the one that received the money.
            </p>
          </Prose>
          <MoneyTrail />
          <Prose>
            <p>The rest of the file is no better. For a map to help, accounts have to turn up again.</p>
          </Prose>
          <figure className="brand-bars" data-place>
            <figcaption><strong>Accounts that send money more than once</strong></figcaption>
            <ul className="share-bars">
              <GuessBar
                label="Repeat senders"
                detail="out of 6,353,307"
                value={repeatSenders}
                shown="0.15%"
                answer="Almost every sender appears once and is gone. There is no history to learn from."
              />
            </ul>
          </figure>
          <Prose>
            <p>
              One plain fact did the work instead. In 97.8% of the frauds, the thief took the whole balance. A model that compares
              the amount with the balance needs no map to see that.
            </p>
          </Prose>
          <Technical title="How empty the network was">
            <DataTable
              label="How often each network input had anything in it, on test payments"
              head={["Network input", "Not zero"]}
              rows={[
                ["Sender is already on the map", "0.1%"],
                ["Sender and receiver share a contact", "0%"],
                ["Possible ring", "0%"],
                ["Receiver is already on the map", "41.6%"],
                ["Receiver was linked to fraud before", "0.1%"],
              ]}
            />
            <ul>
              <li>Receivers do repeat, but that says little about fraud: 25.9% of fraud receivers were already on the map, against 41.6% of the rest.</li>
              <li>Only 0.5% of accounts that received stolen money did so twice, and 0.2% ever sent money.</li>
              <li>Amount as a share of the balance moves the model about five times as much as the next input (mean SHAP value 6.3 against 1.2).</li>
              <li>I counted the cash-out matches for this page from the raw file: same amount and same hour, both marked as fraud.</li>
            </ul>
          </Technical>
        </Beat>

        <Beat id="matters" title="Count the repeats before you build the map">
          <Prose>
            <p>
              A fraud team thinking about a graph system can check this first. Count how many accounts appear more than once,
              and how often stolen money moves on from the account that got it. If both are near zero, a map has nothing to show.
            </p>
            <p>
              If they are not, test the map against a good simple model, and decide what it must add before you look.
            </p>
          </Prose>
          <Technical title="What shipped">
            <p>
              The payment-only model is the registered version. A small service scores a payment and returns the three inputs that
              moved the score most. A monitor compares new payments with the check period and asks for retraining when they drift.
              If every amount were three times larger, alerts would go from 1,415 to 5,737 per 100,000 payments.
            </p>
          </Technical>
        </Beat>

        <Beat id="limits" title="What it does not show">
          <Prose>
            <ul>
              <li>That graphs do not help with real fraud. In real payments, accounts, phones and cards can repeat. In this simulated file the senders do not.</li>
              <li>That a score of 0.98 is possible in real life. The simulated thieves are unusually easy to spot.</li>
              <li>A precise size for the difference. The check data holds only 208 frauds.</li>
            </ul>
          </Prose>
        </Beat>

        <Beat id="check" title="Check it yourself">
          <Prose>
            <ul className="story-links">
              <li><a href="https://github.com/AbhayJuloori/graph-aware-fraud-detection" target="_blank" rel="noreferrer">Code</a> <span>Both models, the hour by hour map and the tests</span></li>
              <li><a href="https://github.com/AbhayJuloori/graph-aware-fraud-detection/blob/main/docs/experiment-log.md" target="_blank" rel="noreferrer">Experiment log</a> <span>Every run, including the first rule that failed</span></li>
              <li><a href="https://abhayjuloori.github.io/graph-aware-fraud-detection/" target="_blank" rel="noreferrer">Live demo</a> <span>The results as charts you can explore</span></li>
              <li><Link href="/work/graph-fraud-detection/">Project page</Link> <span>The scoring service and the monitor</span></li>
            </ul>
          </Prose>
          <Technical title="Run it again">
            <pre tabIndex={0} role="region" aria-label="Commands to rebuild the results"><code>{rebuild}</code></pre>
            <p>
              Needs uv and Kaggle access for <a href="https://www.kaggle.com/datasets/ealaxi/paysim1" target="_blank" rel="noreferrer">PaySim</a>,
              which is shared under CC BY-SA 4.0. Training takes about 70 seconds on a laptop.
            </p>
          </Technical>
        </Beat>
      </div>
      <NextStory after="/investigations/graph-fraud/" />
    </article>
  );
}
