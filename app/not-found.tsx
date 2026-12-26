import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/page-frame";

export const metadata: Metadata = { title: "Page not found | Abhay Juloori" };

export default function NotFound() {
  return (
    <PageFrame eyebrow="404" title="This page does not exist." compactFooter>
      <section className="not-found shell" aria-label="Where to go next">
        <Link className="text-action" href="/">Go to the home page <span aria-hidden="true">→</span></Link>
        <Link className="text-action text-action--quiet" href="/projects/">See all projects <span aria-hidden="true">→</span></Link>
      </section>
    </PageFrame>
  );
}
