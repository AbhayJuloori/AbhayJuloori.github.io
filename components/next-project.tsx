import Link from "next/link";
import { getNextProject } from "@/lib/projects";
import type { ProjectSlug } from "@/lib/types";

/** Closing link to the next project in the same tier, so a reader can keep going without the home page. */
export function NextProject({ slug }: { slug: ProjectSlug }) {
  const next = getNextProject(slug);
  return (
    <Link className={`next-project next-project--${next.palette}`} href={`/work/${next.slug}/`}>
      <span className="eyebrow">Next project</span>
      <span className="next-project__title">{next.title}</span>
      <span className="next-project__premise">{next.premise}</span>
      <span className="next-project__arrow" aria-hidden="true">→</span>
    </Link>
  );
}
