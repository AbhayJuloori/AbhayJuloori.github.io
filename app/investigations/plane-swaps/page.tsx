import type { Metadata } from "next";
import Link from "next/link";
import { AirlinePicker } from "@/components/investigations/airline-picker";
import { GuessBar } from "@/components/investigations/guess-bar";
import { HistoryChart } from "@/components/investigations/history-chart";
import { PlaneDay } from "@/components/investigations/plane-day";
import { ReasonSplit } from "@/components/investigations/reason-split";
import { ShareBar } from "@/components/investigations/share-bar";
import { Beat, DataTable, Key, NextStory, Prose, Technical } from "@/components/investigations/story-parts";
import { ViewSwitch } from "@/components/investigations/view-switch";
import { brands, getAirline } from "@/lib/investigations/plane-swaps";

const title = "Same plane swap, opposite reason";
const description =
  "After a plane swap, American tells the government the cause was a late aircraft 99.6% of the time. Delta does it 5% of the time.";
const image = {
  url: "/investigations/plane-swaps.png",
  width: 1200,
  height: 704,
  alt: "Bar chart: airlines file truly late planes alike, but file plane swaps very differently, from 99.8% at United to 5% at Delta.",
};

export const metadata: Metadata = {
  title: `${title} | Abhay Juloori`,
  description,
  openGraph: { type: "article", url: "./", siteName: "Abhay Juloori", title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

function example(name: string, outbound: string) {
  const flight = getAirline(name).examples.find((item) => item.outbound === outbound);
  if (!flight) throw new Error(`Missing example flight ${outbound}`);
  return flight;
}

function republic(brand: string) {
  const row = brands.find((item) => item.operator === "Republic" && item.brand === brand);
  if (!row) throw new Error(`No Republic flights for ${brand}`);
  return row;
}

const swapRule = `-- One row per flight that left and arrived 15+ minutes late,
-- joined to the flight its plane flew just before.
case
  when prev_arr_delay <= 0  and sched_turn < 25              then 'swapped in'
  when prev_arr_delay <= 0  and sched_turn between 60 and 120 then 'on time, normal turn'
  when prev_arr_delay >= 30 and sched_turn >= 25             then 'plane was late'
  else 'between'
end as what_happened

-- sched_turn  = this flight's scheduled departure
--             - the previous flight's scheduled arrival, in minutes
-- previous flight = lag(...) over (partition by tail_number, flight_date
--                                  order by actual_departure, origin, dest)`;

const rebuild = `git clone https://github.com/AbhayJuloori/delay-receipts
cd delay-receipts
make setup
make results
make test`;

export default function PlaneSwapsPage() {
  return (
    <article className="story story--plane-swaps">
      <header className="story-head">
        <div className="shell">
          <Link className="story-head__back" href="/investigations/">All investigations</Link>
          <h1>When a flight is late, do airlines report the same reason for the same event?</h1>
          <p className="story-head__answer">
            Not after a plane swap. American files “late arriving aircraft” 99.6% of the time.
            Delta files it <Key>5%</Key> of the time.
          </p>
          <p className="story-head__why">
            The reason a flight ran late is public. So is the plane that flew it. I wanted to see if the
            two told the same story.
          </p>
        </div>
      </header>

      <ViewSwitch title="Plane swaps" />

      <div className="shell story__body">
        <Beat id="two-flights" title="Two swapped planes, two different reasons">
          <Prose>
            <p>
              On July 11, 2024, American flight 2061 left Dallas 71 minutes late. On January 24, 2025, Delta flight 1586 left
              Salt Lake City 123 minutes late.
            </p>
            <p>
              Both flew on a plane that was not due in until after the flight was due out. Nobody plans that, so both planes
              were almost surely swapped in. And both had landed early.
            </p>
          </Prose>
          <figure className="plane-days" data-place>
            <figcaption>
              <strong>Two late flights and the planes that flew them</strong>
              <span>Local time. The shaded gap is how long the flight was due out before its plane was due in.</span>
            </figcaption>
            <ul>
              <PlaneDay airline="American" flight={example("American", "2061 DFW-CID")} from="16:05" />
              <PlaneDay airline="Delta" flight={example("Delta", "1586 SLC-DEN")} from="17:05" />
            </ul>
          </figure>
        </Beat>

        <Beat id="records" title="The reason is public, and so is the plane">
          <Prose>
            <p>
              When a flight lands 15 or more minutes late, a big US airline has to tell the government why. One reason it can
              give is “late arriving aircraft”. That means the plane came in late from its last flight.
            </p>
            <p>
              The same public file lists each plane’s tail number. So the reason can be checked: follow the plane back one
              flight, and see if it really was late.
            </p>
          </Prose>
          <Technical title="The data">
            <dl className="facts">
              <div><dt>Source</dt><dd>US Bureau of Transportation Statistics, Airline On-Time Performance, one file per month</dd></div>
              <div><dt>Months</dt><dd>July and October 2024; January, April and October 2025; January, April and July 2026</dd></div>
              <div><dt>Size</dt><dd>4,753,543 flights, of which 362,988 enter the analysis</dd></div>
              <div><dt>Grain</dt><dd>One row per flight that left and arrived 15 or more minutes late, joined to the flight its plane flew just before</dd></div>
              <div><dt>Kept</dt><dd>Airports where the airline had more than 60 arrivals that day</dd></div>
              <div><dt>Left out</dt><dd>The first flight of a plane’s day, planes whose last flight was diverted or ended elsewhere, and last flights due in before 4 am</dd></div>
              <div><dt>Model</dt><dd>None. This is a rule and a test, so nothing was trained</dd></div>
            </dl>
          </Technical>
        </Beat>

        <Beat id="first-idea" title="My first idea was wrong. Swaps explained it.">
          <Prose note="this is where I was wrong">
            <p>
              I thought airlines were blaming late planes that had not been late. In the first four test months, 12% of these
              claims were at least 15 minutes bigger than the last flight’s delay.
            </p>
            <p>
              But there was an innocent explanation. The planned plane may have been late, so the airline sent another one. The file only
              shows the plane that flew. And federal guidance lets an airline use this reason when it swaps planes to cut a
              delay.
            </p>
            <p>
              At small airports, where a swap would show, only about 1% of claims had an on-time plane behind them. Swaps
              explained most of it, so I dropped the claim.
            </p>
          </Prose>
          <Technical title="Round one: passed on paper, dropped anyway">
            <p>
              The marks were written down before the test months were downloaded. All five passed. Then I found the swap
              exception in the federal directive and, before reading any result, added one more check. That check failed.
            </p>
            <DataTable
              label="Round one marks"
              head={["Mark", "Needed", "Got"]}
              rows={[
                ["Claims linked to the plane’s last airport", "95% or more", "passed"],
                ["Claims 15+ minutes over the last flight’s delay", "8% or more", "12.3% (29,611 of 241,116)"],
                ["Gap between airlines, every month", "10 points or more", "24.0 to 28.8 points"],
                ["Airline order holds between months (Spearman)", "0.70 or more", "0.73 at the lowest"],
                ["Gap at small airports with no swap in sight", "3 points or more", "6.5 points"],
                ["Added check: gap for planes that were not late at all, no swap in sight", "2 points or more", <strong key="failed">1.3 points, failed</strong>],
              ]}
            />
            <p>
              The fifth mark also leaned on one airline whose filings fit an allowed method, where every minute goes under one
              main cause.
            </p>
          </Technical>
        </Beat>

        <Beat id="swaps" title="So I followed the swaps instead">
          <Prose>
            <p>
              That left a better question. After a swap, does every airline give the same reason?
            </p>
            <p>
              I looked at four new months and found the clue in those two flights: a schedule that could not work. I wrote down what would count as a pass, then tested it on the first four,
              where I had not looked for it. It passed.
            </p>
          </Prose>
          <Technical title="The rule, the windows and the pass marks">
            <pre tabIndex={0} role="region" aria-label="Swap rule in SQL"><code>{swapRule}</code></pre>
            <p>
              Found on October 2024, April 2025, April 2026 and July 2026. Tested on July 2024, January 2025, October 2025 and
              January 2026.
            </p>
            <DataTable
              label="Round three marks"
              head={["Mark, on the four test months", "Needed", "Got"]}
              rows={[
                ["American files the reason on swaps", "90% or more, 300+ swaps", "99.7% of 5,665"],
                ["United files the reason on swaps", "90% or more, 300+ swaps", "99.7% of 2,417"],
                ["Delta files the reason on swaps", "15% or less, 300+ swaps", "4.5% of 2,255"],
                ["American and United above Delta, every month", "60 points or more", "93 points at the lowest"],
              ]}
            />
            <h4>Does the 25-minute line matter?</h4>
            <p>Not much. This table moves it, using all eight months. In 73% of swaps the flight was due out before the plane was due in.</p>
            <DataTable
              label="Share filed as late aircraft at other cut-offs"
              head={["Due out less than", "American", "United", "Southwest", "Delta"]}
              rows={[
                ["0 min after the plane was due in", "100.0%", "100.0%", "50.7%", "4.8%"],
                ["15 min", "99.9%", "100.0%", "49.9%", "4.9%"],
                ["25 min (the rule)", "99.6%", "99.8%", "50.1%", "4.7%"],
                ["35 min", "98.9%", "99.4%", "50.9%", "4.7%"],
              ]}
            />
            <h4>Checks on the test itself</h4>
            <ul>
              <li>The first run read clock times as decimals, so 13:45 became 852 minutes instead of 825. It passed, but I fixed it and reported the fixed run. No mark or rule changed.</li>
              <li>The test months were checked with a separate rebuild, written from the rule in plain Python. Every airline’s counts matched.</li>
              <li>Each plan was committed before its test was run. Those times come from my own computer, not an outside registry.</li>
            </ul>
          </Technical>
        </Beat>

        <Beat id="split" title="They agree on late planes and split on swaps">
          <ReasonSplit />
          <Prose>
            <p>
              When a plane really does come in 30 or more minutes late, the four biggest airlines report it much the same way.
              After a swap, American and United keep that reason. Southwest uses it half the time. Delta almost never does, and
              files most of those minutes as its own.
            </p>
            <p>American’s figure rests on 13,038 swaps and Delta’s on 4,639. A separate rebuild of the test months matched.</p>
          </Prose>
          <Technical title="Counts, intervals and the control group">
            <DataTable
              label="Share filed as late aircraft, with counts and intervals"
              head={["Airline", "Swaps", "Filed", "95% interval", "Plane really late", "On time, no sign of a swap"]}
              rows={[
                ["United", "4,937", "99.8%", "99.6 to 99.9", "93.3% of 12,755", "0.1% of 6,611"],
                ["American", "13,038", "99.6%", "99.5 to 99.7", "93.4% of 22,574", "0.3% of 7,576"],
                ["Southwest", "5,788", "50.1%", "48.8 to 51.4", "94.9% of 44,666", "30.5% of 3,192"],
                ["Delta", "4,639", "4.7%", "4.1 to 5.3", "86.4% of 18,219", "0.1% of 8,898"],
              ]}
            />
            <p>
              Wilson intervals. They treat flights as independent, and flights on one bad day are not, so the real uncertainty is
              wider. It is still far smaller than the gap.
            </p>
            <p>
              <strong>Same airport, same day.</strong> On the 104 airport-days where both had swaps, American filed the reason on
              99.9% of 346 flights and Delta on 15% of 215. Shares are weighted by airport-day. So different airports or a day of bad weather are not the main cause.
            </p>
            <h4>Every airline</h4>
            <AirlinePicker />
          </Technical>
        </Beat>

        <Beat id="same-company" title="Republic gives both answers, depending on whose flight it is">
          <Prose note="I wrote this prediction down first">
            <p>
              Republic is a separate company that flies for several big airlines. If the answer depends on the big airline,
              Republic should change its answer with each one.
            </p>
          </Prose>
          <figure className="brand-bars" data-place>
            <figcaption><strong>Republic’s swaps filed as “late arriving aircraft”</strong></figcaption>
            <ul className="share-bars">
              {["American", "United"].map((brand) => {
                const row = republic(brand);
                return <ShareBar key={brand} label={`Flying for ${brand}`} flights={row.flights} share={row.filed} />;
              })}
              <GuessBar
                label="Flying for Delta"
                detail={`${republic("Delta").flights} late flights`}
                value={republic("Delta").filed}
                shown="0%"
                answer="Not one of the 352 swaps. Same company, same kind of event."
              />
            </ul>
          </figure>
          <Technical title="Round four: the prediction and both operators">
            <p>
              Written before the data was downloaded: Republic and SkyWest will each file the reason more often for American or
              United than for Delta. It counts as confirmed with 100 or more swaps on each side and a gap of 30 points or more.
            </p>
            <DataTable
              label="Round four results"
              head={["Operator", "For American and United", "For Delta", "Result"]}
              rows={[
                ["Republic", "522 of 534 (98%)", "0 of 352", "Confirmed"],
                ["SkyWest", "1,439 of 3,663 (39%)", "0 of 1,268", "Confirmed"],
              ]}
            />
            <p>
              Republic is the clean case. For Delta it still uses the reason on 82% of planes that really were late. SkyWest does
              not use it on any of its 26,728 late Delta flights, swap or no swap, so its gap is about the reason as a whole. At
              Boston alone, Republic filed it on 40 of 41 swaps for American and on 0 of 176 for Delta.
            </p>
          </Technical>
        </Beat>

        <Beat id="start-date" title="It has a start date: 2012 for American, 2013 for Delta">
          <Prose>
            <p>
              Then I went back to 2003. In the months I measured, American filed 22% of swaps this way up to January 2012 and 99%
              from March 2012. Delta went the other way: 56% in December 2012, then 0 of 234 the next month.
            </p>
          </Prose>
          <HistoryChart
            title="Swaps filed as “late arriving aircraft” since 2003"
            series={[
              { name: "American", points: getAirline("American").history, tone: "ink" },
              { name: "Delta", points: getAirline("Delta").history, tone: "accent" },
            ]}
          />
          <Prose note="I still do not know why">
            <p>
              Both airlines filed planes that really were late about the same before and after. Only the treatment of swaps
              changed.
            </p>
          </Prose>
          <Technical title="How the history was measured">
            <ul>
              <li>63 months: January and July of each year from July 2003, every month of 2012, and the recent months studied. The rest of 2012 was added after January and July showed where to look.</li>
              <li>This was planned as a description, not a test. The chart shows months with 30 or more swaps.</li>
              <li>American’s month of change, February 2012, is mixed: 68 of 172. It also dips to between 87% and 91% from July 2015 to July 2016.</li>
              <li>Planes that really were late: American 95% before and 93% after, Delta 88% and 88%.</li>
              <li>JetBlue switched in the first week of December 2024: 0 of 149 from October until then, and 129 of 131 from the week after through January.</li>
              <li>A <a href="https://www.bts.gov/topics/airlines-and-airports/number-22-technical-directive-time-reporting-effective-jan-1-2013" target="_blank" rel="noreferrer">federal directive</a> took effect the month Delta changed. Its stated purpose is to update the lists of airlines and airports, and it announces no change on swaps.</li>
            </ul>
          </Technical>
        </Beat>

        <Beat id="matters" title="The blame tables partly measure a filing habit">
          <Prose>
            <p>
              “Late arriving aircraft” sounds like nobody’s fault. So a reporter, traveler or regulator who ranks airlines by the
              delay they caused is partly ranking how each one fills in the form.
            </p>
            <p>
              Count swap minutes as each airline’s own, and American goes from 706 to 844 airline-caused minutes per 100 flights.
              Delta goes from 670 to 672. I would not compare airlines on blame with these tables until swaps are filed one way.
            </p>
          </Prose>
          <Technical title="The recount, and the rule that is about to change">
            <p>
              The recount moves the late-aircraft minutes on swapped flights into the airline’s own column, over all eight months.
              It is an exercise, not a corrected ranking. After a swap, Delta files 85% of the delay minutes as its own and
              American 17%.
            </p>
            <p>
              A <a href="https://www.federalregister.gov/documents/2026/09/03/2026-18040/cause-of-airline-delay-and-cancellation-categories-under-section-511b-of-the-faa-reauthorization-act" target="_blank" rel="noreferrer">new federal rule</a>{" "}
              moves ten kinds of event out of the airline’s own category. It takes effect February 1, 2027, and covers flights from
              January. The{" "}
              <a href="https://www.bts.gov/sites/bts.dot.gov/files/2026-12/Technical%20Directive%20No%2041_20261202-1722_0.pdf" target="_blank" rel="noreferrer">directive that carries it out</a>{" "}
              leaves the late aircraft guidance as it was. When it was issued on December 4, 2026, the form change still needed
              White House budget office approval.
            </p>
            <p>
              In 2024 the{" "}
              <a href="https://www.oig.dot.gov/sites/default/files/library-items/DOT%20Flight%20Delays%20and%20Cancellations%20Final%20Report_10.23.2024.pdf" target="_blank" rel="noreferrer">DOT Inspector General</a>{" "}
              found that six airlines used three different methods to report causes. This project measures the difference on one
              event that shows in the schedule.
            </p>
          </Technical>
        </Beat>

        <Beat id="limits" title="What it does not show">
          <Prose>
            <ul>
              <li>That any airline broke a rule. The guidance allows this reason after some swaps, and the public file does not say whether the replaced plane was late.</li>
              <li>How often airlines swap planes. Swaps are read from the schedule, and only the clearest are counted.</li>
              <li>Who is late more often, or that any passenger is owed anything.</li>
              <li>Why the airlines differ. That is unknown.</li>
            </ul>
          </Prose>
          <Technical title="Where the rule can fail">
            <ul>
              <li>A schedule that could not work can also be the same plane flying its legs in a new order.</li>
              <li>A swap that leaves a workable schedule is missed.</li>
              <li>At all airports, not only the big ones, the figures barely move: American 99.6%, Delta 6%.</li>
              <li>Now and then the file has one plane leaving twice in the same minute. Such ties are broken by airport code so every rebuild matches. Fixing this moved one Alaska flight between groups and changed no swap count.</li>
            </ul>
          </Technical>
        </Beat>

        <Beat id="check" title="Check it yourself">
          <Prose>
            <ul className="story-links">
              <li><a href="https://github.com/AbhayJuloori/delay-receipts" target="_blank" rel="noreferrer">Code and data</a> <span>The rule, the late flights and the charts</span></li>
              <li><a href="https://github.com/AbhayJuloori/delay-receipts/blob/main/notes/protocol.txt" target="_blank" rel="noreferrer">Every test plan</a> <span>What passed, what failed and what I dropped</span></li>
              <li><a href="https://www.transtats.bts.gov/" target="_blank" rel="noreferrer">The government’s files</a> <span>US Bureau of Transportation Statistics, which has not reviewed this</span></li>
            </ul>
          </Prose>
          <Technical title="Run it again">
            <pre tabIndex={0} role="region" aria-label="Commands to rebuild the results"><code>{rebuild}</code></pre>
            <p>
              Needs uv. The late flights are in the repository, so nothing else has to be downloaded. To start from the government’s
              files instead, run <code>make fetch</code> (about 240 MB). The separate rebuild is <code>verify/rebuild.py</code>.
            </p>
          </Technical>
        </Beat>
      </div>
      <NextStory after="/investigations/plane-swaps/" />
    </article>
  );
}
