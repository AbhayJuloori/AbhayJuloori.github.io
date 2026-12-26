import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/case-study-page";
import { NextProject } from "@/components/next-project";
import { ProjectPreview } from "@/components/project-preview";
import { SiteHeader } from "@/components/site-header";
import { FreightProjectPage } from "@/components/freight/freight-project-page";
import { getCaseStudy } from "@/lib/case-studies";
import { getProject, isProjectSlug, projects } from "@/lib/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isProjectSlug(slug)) return {};
  const project = getProject(slug);
  return {
    title: `${project.title} — Abhay Juloori`,
    description: project.premise,
  };
}

export default async function ProjectEntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isProjectSlug(slug)) notFound();
  const project = getProject(slug);
  if (slug === "freight-kpi-tracker") return <FreightProjectPage />;
  const study = getCaseStudy(slug);
  if (study) return <CaseStudyPage project={project} study={study} />;

  return (
    <>
      <SiteHeader />
      <main id="main-content" className={`project-entry-page project-entry-page--${project.palette} shell`}>
        <Link className="project-entry-page__back" href={project.tier === "flagship" ? "/#work" : "/projects/#other-work"}>← Back to {project.tier === "flagship" ? "selected" : "other"} work</Link>
        <header className="project-entry-page__header">
          <p className="eyebrow">{project.category} / {project.status}</p>
          <h1>{project.title}</h1>
        </header>
        {project.preview ? (
          <div
            className="project-entry-page__media"
            style={{ viewTransitionName: `project-${project.slug}` }}
          >
            <ProjectPreview preview={project.preview} />
          </div>
        ) : project.results?.length ? (
          <div className="project-entry-page__lead">
            <p className="eyebrow">Headline result</p>
            <strong>{project.results[0].value}</strong>
            <p>{project.results[0].label}</p>
          </div>
        ) : null}
        <div className="project-entry-page__body">
          <p className="eyebrow">Overview</p>
          <div>
            <p>{project.premise}</p>
            <p className="project-entry-page__contribution">{project.contribution}</p>
            {project.results ? (
              <dl className="chapter__stats project-entry-page__results">
                {project.results.map((result) => (
                  <div key={result.label}>
                    <dt>{result.label}</dt>
                    <dd>{result.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <ul className="project-entry-page__tags" aria-label="Methods and disciplines">
              {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </div>
          <div className="project-entry-page__links">
            <a href={project.repositoryUrl} target="_blank" rel="noreferrer">View repository <span aria-hidden="true">↗</span></a>
            {project.demoUrl ? <a href={project.demoUrl} target="_blank" rel="noreferrer">Open live system <span aria-hidden="true">↗</span></a> : null}
            {project.storyUrl ? <Link href={project.storyUrl}>Read the story <span aria-hidden="true">→</span></Link> : null}
          </div>
        </div>
        {project.evidence ? (
          <section className="project-entry-page__evidence" aria-labelledby="evidence-heading">
            <p className="eyebrow">Data build</p>
            <div>
              <h2 id="evidence-heading">{project.evidence.heading}</h2>
              <p>{project.evidence.body}</p>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
                <img
                  src={project.evidence.image.src}
                  alt={project.evidence.image.alt}
                  width={project.evidence.image.width}
                  height={project.evidence.image.height}
                  loading="lazy"
                />
                <figcaption>{project.evidence.image.caption}</figcaption>
              </figure>
            </div>
          </section>
        ) : null}
        <NextProject slug={project.slug} />
      </main>
    </>
  );
}
