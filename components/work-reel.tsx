import { ProjectPreview } from "@/components/project-preview";
import { ProjectTransitionLink } from "@/components/project-transition-link";
import { ReelTrace } from "@/components/reel-trace";
import { getCaseStudy } from "@/lib/case-studies";
import { flagshipProjects } from "@/lib/projects";

/**
 * Selected work as a sequence of chapters. Each one leads with the question
 * the project answered, then its evidence (stats straight from
 * lib/case-studies.ts) next to the project's own live preview.
 */
export function WorkReel() {
  const total = String(flagshipProjects.length).padStart(2, "0");
  return (
    <div className="reel">
      <ReelTrace />
      {flagshipProjects.map((project, index) => {
        const study = getCaseStudy(project.slug);
        const number = String(index + 1).padStart(2, "0");
        return (
          <article className={`chapter chapter--${project.palette}`} key={project.slug} aria-labelledby={`chapter-${project.slug}`}>
            <div className="chapter__rail" aria-hidden="true">
              <span className="chapter__number">{number}</span>
              <span className="chapter__total">/ {total}</span>
            </div>
            <div className="chapter__body">
              <header className="chapter__head" data-reveal>
                <p className="eyebrow chapter__category">{project.category} · {project.status}</p>
                <h3 id={`chapter-${project.slug}`}>{project.title}</h3>
                <p className="chapter__question">
                  <span className="chapter__q" aria-hidden="true">Q.</span>
                  {study?.question ?? project.premise}
                </p>
              </header>
              <ProjectTransitionLink className="chapter__media" href={`/work/${project.slug}`}>
                <span className="visually-hidden">Open the {project.title} case study</span>
                <div className="chapter__frame" data-reveal style={{ viewTransitionName: `project-${project.slug}` }}>
                  {project.preview ? <ProjectPreview preview={project.preview} /> : null}
                </div>
                <span className="chapter__open" aria-hidden="true">Open case study ↗</span>
              </ProjectTransitionLink>
              {study ? (
                <dl className="chapter__stats" data-reveal>
                  {study.stats.map((stat) => (
                    <div key={stat.label}>
                      <dt>{stat.label}</dt>
                      <dd>
                        {stat.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {study ? (
                <p className="chapter__premise chapter__built" data-reveal>
                  <span className="eyebrow">What I built</span> {project.contribution}
                </p>
              ) : (
                <p className="chapter__premise" data-reveal>{project.contribution}</p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
