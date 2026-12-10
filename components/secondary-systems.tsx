"use client";

import Link from "next/link";
import { useState } from "react";
import { secondaryProjects } from "@/lib/projects";

const groups = ["All", "Machine learning", "AI & LLMs", "Data engineering", "Analytics"] as const;
type Group = (typeof groups)[number];

function groupOf(category: string): Exclude<Group, "All"> {
  const c = category.toLowerCase();
  if (/llm|rag|game ai|robotics|vision/.test(c)) return "AI & LLMs";
  if (/data engineering|data quality|streaming/.test(c)) return "Data engineering";
  if (/analytics|experiment|optimization/.test(c)) return "Analytics";
  return "Machine learning";
}

export function SecondarySystems() {
  const [active, setActive] = useState<Group>("All");
  const visible = secondaryProjects.filter((p) => active === "All" || groupOf(p.category) === active);

  return (
    <div className="secondary-layout">
      <p className="eyebrow">Case studies & tools</p>
      <div>
        <div className="project-filter" role="group" aria-label="Filter projects">
          {groups.map((group) => {
            const count =
              group === "All" ? secondaryProjects.length : secondaryProjects.filter((p) => groupOf(p.category) === group).length;
            return (
              <button
                type="button"
                key={group}
                className="project-filter__chip"
                aria-pressed={active === group}
                onClick={() => setActive(group)}
              >
                {group} <span>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="secondary-list">
          {visible.map((project, index) => {
            const content = (
              <>
                <span>{String(index + 1).padStart(2, "0")} / {project.category}</span>
                <strong>{project.title}</strong>
                <p>{project.summary}</p>
                <small aria-hidden="true">{project.external ? "↗" : "→"}</small>
              </>
            );
            return project.external ? (
              <a className="secondary-item" href={project.href} target="_blank" rel="noreferrer" key={project.title}>
                {content}
              </a>
            ) : (
              <Link className="secondary-item" href={project.href} key={project.title}>
                {content}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
