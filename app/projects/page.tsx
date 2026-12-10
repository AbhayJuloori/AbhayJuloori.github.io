import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { SecondarySystems } from "@/components/secondary-systems";
import { SectionHeading } from "@/components/section-heading";
import { WorkingOn } from "@/components/working-on";

export const metadata: Metadata = {
  title: "Projects — Abhay Juloori",
  description: "What Abhay Juloori is building now, plus earlier case studies and smaller systems.",
};

export default function ProjectsPage() {
  return (
    <PageFrame
      eyebrow="Projects"
      title="Case studies, pipelines, and tools across ML, data engineering, and analytics."
    >
      <section className="section-block shell" id="other-work" aria-labelledby="secondary-title">
        <SectionHeading
          id="secondary-title"
          index="01"
          eyebrow="All projects"
          title="Finished projects"
        />
        <SecondarySystems />
      </section>
      <section className="section-block shell" id="working-on" aria-labelledby="working-title">
        <SectionHeading
          id="working-title"
          index="02"
          eyebrow="Working on"
          title="Colonist 1v1 Ranked Bot"
        />
        <WorkingOn />
      </section>

    </PageFrame>
  );
}
