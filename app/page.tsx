import Link from "next/link";
import { ContactFooter } from "@/components/contact-footer";
import { Profile } from "@/components/profile";
import { SectionIndicator } from "@/components/section-indicator";
import { SectionHeading } from "@/components/section-heading";
import { SignalField } from "@/components/signal-field";
import { SiteHeader } from "@/components/site-header";
import { WorkReel } from "@/components/work-reel";
import { secondaryProjects } from "@/lib/projects";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <SignalField />

        <section className="section-block shell" id="work" aria-labelledby="work-title">
          <SectionHeading
            id="work-title"
            index="01"
            eyebrow="Selected work"
            title="Five case studies"
          />
          <WorkReel />
          <Link className="reel-more" href="/projects/#other-work" data-reveal>
            <span className="eyebrow">More projects / {String(secondaryProjects.length).padStart(2, "0")}</span>
            <strong>Pipelines, models, and tools across ML, data engineering, and analytics.</strong>
            <span className="reel-more__arrow" aria-hidden="true">→</span>
          </Link>
        </section>

        <section className="section-block shell" id="profile" aria-labelledby="profile-title">
          <SectionHeading id="profile-title" index="02" eyebrow="Profile" title="Roles and skills" />
          <Profile />
        </section>

      </main>
      <ContactFooter />
      <SectionIndicator />
    </>
  );
}
