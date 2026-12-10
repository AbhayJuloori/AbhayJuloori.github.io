import Link from "next/link";
import { linkedinUrl } from "@/lib/profile";

export function ContactFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className={compact ? "contact-footer contact-footer--compact" : "contact-footer"} id="contact">
      <div className="shell">
        {compact ? null : <div className="contact-footer__main">
          <p className="eyebrow">Contact</p>
          <div>
            <h2>Hiring for data science or ML? Let’s talk.</h2>
            <p className="contact-footer__note">
              I’m looking for full-time roles in data science, machine learning, and data engineering. Email is the
              quickest way to reach me.
            </p>
            <dl className="contact-footer__rows">
              <div>
                <dt>Email</dt>
                <dd><a href="mailto:juloori.abhay@gmail.com">juloori.abhay@gmail.com</a></dd>
              </div>
              <div>
                <dt>LinkedIn</dt>
                <dd><a href={linkedinUrl} target="_blank" rel="noreferrer">in/abhay-juloori</a></dd>
              </div>
              <div>
                <dt>GitHub</dt>
                <dd><a href="https://github.com/AbhayJuloori" target="_blank" rel="noreferrer">AbhayJuloori</a></dd>
              </div>
              <div>
                <dt>Résumé</dt>
                <dd><a href="mailto:juloori.abhay@gmail.com?subject=Resume%20request">On request, by email</a></dd>
              </div>
            </dl>
          </div>
        </div>}
        <div className="contact-footer__base">
          <span>Abhay Juloori © 2026</span>
          <Link href="/open-source/">Open source</Link>
          <a href={linkedinUrl} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://github.com/AbhayJuloori" target="_blank" rel="noreferrer">GitHub</a>
          <a href="#main-content">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
