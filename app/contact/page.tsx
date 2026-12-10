import type { Metadata } from "next";
import { ContactComposer } from "@/components/contact-composer";
import { PageFrame } from "@/components/page-frame";

export const metadata: Metadata = {
  title: "Contact — Abhay Juloori",
  description: "Email Abhay Juloori about a role, an open-source question, or a problem in one of his repositories.",
};

export default function ContactPage() {
  return (
    <PageFrame
      eyebrow="Contact"
      title="Email is the fastest way to reach me."
      compactFooter
    >
      <section className="section-block section-block--flush shell" aria-label="Contact options">
        <ContactComposer />
      </section>
    </PageFrame>
  );
}
