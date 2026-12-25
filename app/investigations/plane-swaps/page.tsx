import type { Metadata } from "next";
import Link from "next/link";
import { CaseStudyNav } from "@/components/case-study-nav";
import { ContactFooter } from "@/components/contact-footer";
import { AirlinePicker } from "@/components/investigations/airline-picker";
import { HistoryChart } from "@/components/investigations/history-chart";
import { ShareBar } from "@/components/investigations/share-bar";
import { SwapGap } from "@/components/investigations/swap-gap";
import { SiteHeader } from "@/components/site-header";
import { brands, dateLabel, getAirline, minutesLabel } from "@/lib/investigations/plane-swaps";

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
  title: `${title} — Abhay Juloori`,
  description,
  openGraph: { type: "article", url: "./", siteName: "Abhay Juloori", title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const sections = [
  { id: "swap", label: "What happens" },
  { id: "airlines", label: "Pick an airline" },
  { id: "same-company", label: "Same company" },
  { id: "since-2003", label: "Since 2003" },
  { id: "matters", label: "Why it matters" },
  { id: "checked", label: "How I checked" },
  { id: "limits", label: "Limits" },
];

const pair = [
  { name: "American", outbound: "2061 DFW-CID" },
  { name: "Delta", outbound: "1586 SLC-DEN" },
].map(({ name, outbound }) => {
  const flight = getAirline(name).examples.find((item) => item.outbound === outbound);
  if (!flight) throw new Error(`Missing example flight ${outbound}`);
  return { name, flight };
});

export default function PlaneSwapsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="case-study investigation shell">
        <Link className="project-entry-page__back" href="/investigations/">← All investigations</Link>

        <header className="case-study__header">
          <p className="eyebrow">US flight delays / Dec 2026</p>
          <div>
            <h1>{title}</h1>
            <p className="case-study__headline">
              When a flight leaves late, the airline must tell the government why. After swapping in a different plane,
              American says “late arriving aircraft” 99.6% of the time. Delta says it 5% of the time.
            </p>
          </div>
        </header>

        <SwapGap />

        <CaseStudyNav items={sections} />

        <div className="case-study__body">
          <article id="swap">
            <p className="eyebrow">01 / What happens</p>
            <div>
              <h2>Two late flights, two different reasons</h2>
              <p>
                Airlines sometimes give a flight a different plane, for example when the planned one is late or broken. These
                two flights each got a plane that had landed early. Both were due out before that plane was even due in, so
                the schedule cannot have paired them.
              </p>
              <div className="swap-pair">
                {pair.map(({ name, flight }) => (
                  <dl key={name}>
                    <div className="swap-pair__title"><dt>{name}</dt><dd>{dateLabel(flight.date)}</dd></div>
                    <div><dt>Plane {flight.tail} came in as {flight.inbound}</dt><dd>due {flight.dueIn}, landed {-flight.arrivalDelay} min early</dd></div>
                    <div><dt>Went out as {flight.outbound}</dt><dd>due {flight.dueOut}, left {flight.departureDelay} min late</dd></div>
                    <div className="swap-pair__filed"><dt>Minutes filed</dt><dd>{minutesLabel(flight.minutes)}</dd></div>
                  </dl>
                ))}
              </div>
              <p>
                When a plane really does arrive late, the big airlines file it much the same way, 86% to 95% of the time.
                On swaps, they split.
              </p>
            </div>
          </article>

          <article id="airlines">
            <p className="eyebrow">02 / Pick an airline</p>
            <div>
              <h2>See how each airline files</h2>
              <AirlinePicker />
            </div>
          </article>

          <article id="same-company">
            <p className="eyebrow">03 / Same company</p>
            <div>
              <h2>Republic gives both answers, depending on whose flight it is</h2>
              <p>
                Republic and SkyWest are separate companies that fly for several big airlines. If the answer depends on the
                big airline, the same company should file differently for each. I wrote that prediction down before
                downloading the data, and it held.
              </p>
              <div className="brand-groups">
                {["Republic", "SkyWest"].map((operator) => (
                  <div key={operator}>
                    <h3>{operator}</h3>
                    <ul className="share-bars">
                      {brands.filter((row) => row.operator === operator).map((row) => (
                        <ShareBar key={row.brand} label={`Flying for ${row.brand}`} flights={row.flights} share={row.filed} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="investigation__note">Late flights with a swapped plane, share filed as “late arriving aircraft”.</p>
              <p>
                At Boston alone, Republic used the reason on 40 of 41 swaps for American and United, and on 0 of 176 for
                Delta. Republic is the clean case: for Delta it still uses this reason on 82% of planes that really were
                late. SkyWest did not use it on any of its 26,728 late Delta flights, swap or no swap.
              </p>
            </div>
          </article>

          <article id="since-2003">
            <p className="eyebrow">04 / Since 2003</p>
            <div>
              <h2>American and Delta went opposite ways within a year</h2>
              <div className="history-trio">
                {["American", "Delta", "United"].map((name) => (
                  <HistoryChart key={name} name={name} points={getAirline(name).history} compact />
                ))}
              </div>
              <p className="investigation__note">
                Share of swaps filed as “late arriving aircraft”. January and July of each year, every month of 2012, and the
                recent months studied. Months with 30 or more swaps.
              </p>
              <p>
                In the months measured, American filed 22% of swaps this way up to January 2012 and 99% from March 2012.
                Delta went from 56% in December 2012 to 0 of 234 the next month. JetBlue switched in the first week of
                December 2024. Planes that really were late were filed about the same before and after at American and
                Delta.
              </p>
              <p>
                I don’t know why. A federal directive took effect the month Delta changed, but its stated purpose is
                to update the lists of airlines and airports, and it announces no change on swaps.
              </p>
            </div>
          </article>

          <article id="matters">
            <p className="eyebrow">05 / Why it matters</p>
            <div>
              <h2>Official cause tables are a poor way to compare airlines on blame</h2>
              <p>
                “Late arriving aircraft” sounds like nobody’s fault. After a swap, Delta files 85% of the delay minutes as
                its own and American files 17%. If every swap minute counted as the airline’s own, American would go from 706
                to 844 airline-caused minutes per 100 flights. Delta would go from 670 to 672.
              </p>
              <p>
                The form is about to change. A{" "}
                <a href="https://www.federalregister.gov/documents/2026/09/03/2026-18040/cause-of-airline-delay-and-cancellation-categories-under-section-511b-of-the-faa-reauthorization-act" target="_blank" rel="noreferrer">new federal rule</a>{" "}
                moves ten kinds of event out of the airline’s own category, including unscheduled repairs that cannot wait. It
                takes effect February 1, 2027, and covers flights from January. The{" "}
                <a href="https://www.bts.gov/sites/bts.dot.gov/files/2026-12/Technical%20Directive%20No%2041_20261202-1722_0.pdf" target="_blank" rel="noreferrer">directive that carries it out</a>{" "}
                leaves the late aircraft guidance as it was. When it was issued on December 4, 2026, the form change still
                needed White House budget office approval.
              </p>
            </div>
          </article>

          <article id="checked">
            <p className="eyebrow">06 / How I checked</p>
            <div>
              <h2>The rule came from four months and was tested on four others</h2>
              <ol className="investigation__steps">
                <li>Follow every plane through its day by tail number, across 4.75 million flights in eight months from July 2024 to July 2026.</li>
                <li>Keep flights that left and arrived 15 or more minutes late, at airports where the airline had more than 60 arrivals that day.</li>
                <li>Call it a swap if the plane arrived on time but the flight was due out less than 25 minutes after the plane was due in, or before that.</li>
                <li>Find the rule on four months, write down the pass marks, then test on the other four. American came out at 99.7%, United at 99.7% and Delta at 4.5%.</li>
                <li>Rebuild the test months from the written rule with separate code. Every airline’s counts matched.</li>
              </ol>
              <p>
                My first idea was that airlines blame late planes that were not late. Swaps explained most of those cases, so
                I dropped the claim and followed the swaps.
              </p>
              <p>
                <a href="https://github.com/AbhayJuloori/delay-receipts" target="_blank" rel="noreferrer">See the code, the data and every test plan on GitHub ↗</a>
              </p>
            </div>
          </article>

          <article id="limits">
            <p className="eyebrow">07 / Limits</p>
            <div>
              <h2>What this does not show</h2>
              <ul className="investigation__steps">
                <li>
                  <strong>It does not show a broken rule.</strong> The{" "}
                  <a href="https://www.bts.gov/topics/airlines-and-airports/number-22-technical-directive-time-reporting-effective-jan-1-2013" target="_blank" rel="noreferrer">2013 federal directive</a>{" "}
                  lets an airline use this reason when it swaps planes to cut a delay. Public data does not show whether the
                  replaced plane was late.
                </li>
                <li><strong>Swaps are inferred.</strong> The data shows the plane that flew, not the plane that was planned. Only the clearest swaps are counted, so these are not swap rates.</li>
                <li><strong>It does not say who is late more often,</strong> or that any passenger is owed anything.</li>
                <li><strong>Why airlines differ is unknown.</strong> Company policy is a reading, not a finding.</li>
              </ul>
              <p>
                In 2024 the{" "}
                <a href="https://www.oig.dot.gov/sites/default/files/library-items/DOT%20Flight%20Delays%20and%20Cancellations%20Final%20Report_10.23.2024.pdf" target="_blank" rel="noreferrer">DOT Inspector General</a>{" "}
                found that six airlines used three different methods to report causes. This project measures the difference on
                one event that can be seen in the schedule. Data: US Bureau of Transportation Statistics.
              </p>
            </div>
          </article>
        </div>
      </main>
      <ContactFooter compact />
    </>
  );
}
