import { ContactFooter } from "@/components/contact-footer";
import { SiteHeader } from "@/components/site-header";

/** The daylight side of the site: same header and footer, with a pale survey sheet between them. */
export default function InvestigationsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader />
      <div className="daylight">
        <main id="main-content">{children}</main>
      </div>
      <ContactFooter compact />
    </>
  );
}
