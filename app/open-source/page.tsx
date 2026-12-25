import type { Metadata } from "next";
import { ContributionList, MaintainedProject, OpenSourceStats } from "@/components/open-source-index";
import { PageFrame } from "@/components/page-frame";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Open source — Abhay Juloori",
  description: "Fixes and features merged into darts, bug reports in scikit-survival and statsforecast, and the open problems in Catanator.",
};

export default function OpenSourcePage() {
  return (
    <PageFrame
      eyebrow="Open source"
      title="Merged fixes in darts; bug reports in scikit-survival and statsforecast."
    >
      <section className="section-block section-block--flush shell" aria-label="Contribution summary">
        <OpenSourceStats />
      </section>

      <section className="section-block shell" id="contributions" aria-labelledby="contributions-title">
        <SectionHeading
          id="contributions-title"
          index="01"
          eyebrow="Contributions"
          title="Pull requests and bug reports"
        />
        <ContributionList />
      </section>

      <section className="section-block shell" id="maintained" aria-labelledby="maintained-title">
        <SectionHeading
          id="maintained-title"
          index="02"
          eyebrow="Maintained"
          title="Catanator"
        />
        <MaintainedProject />
      </section>

    </PageFrame>
  );
}
