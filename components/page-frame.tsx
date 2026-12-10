import { ContactFooter } from "@/components/contact-footer";
import { SiteHeader } from "@/components/site-header";

export function PageFrame({
  eyebrow,
  title,
  note,
  children,
  compactFooter = false,
}: {
  eyebrow: string;
  title: string;
  note?: string;
  children: React.ReactNode;
  compactFooter?: boolean;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <header className="page-intro shell">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          {note ? <p className="page-intro__note">{note}</p> : null}
          {/* Noise resolving into one clean trace: the site's signature, drawn on load. */}
          <svg className="page-trace" viewBox="0 0 1200 64" preserveAspectRatio="none" aria-hidden="true">
            <path
              className="page-trace__noise"
              d="M0 40 L24 22 L48 46 L72 18 L96 44 L120 26 L144 50 L168 20 L192 38 L216 14 L240 42 L264 30 L288 48 L312 24 L336 36 L360 30"
            />
            <path d="M360 30 C460 30 500 12 600 18 S760 50 860 40 S1040 10 1200 22" />
          </svg>
        </header>
        {children}
      </main>
      <ContactFooter compact={compactFooter} />
    </>
  );
}
