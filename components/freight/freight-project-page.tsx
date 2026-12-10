import Link from "next/link";
import { NextProject } from "@/components/next-project";
import { freightEvidence } from "@/lib/freight/data";
import { FreightCaseStudy } from "./freight-case-study";
import { FreightWorkbench } from "./freight-workbench";

export function FreightProjectPage() {
  return <main id="main-content" className="freight-project-page">
    <div className="freight-transition"><Link href="/#work">← Back to selected work</Link><span>Abhay Juloori / Applied data scientist</span></div>
    <FreightWorkbench bundle={freightEvidence} />
    <FreightCaseStudy bundle={freightEvidence} />
    <div className="shell freight-project-page__next"><NextProject slug="freight-kpi-tracker" /></div>
  </main>;
}
