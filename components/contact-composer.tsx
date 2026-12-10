"use client";

import { useState } from "react";
import { Profile } from "@/components/profile";
import { linkedinUrl } from "@/lib/profile";
import { contactEmail } from "@/lib/site-nav";

export function ContactComposer() {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="contact-layout">
      <div className="contact-direct">
        <p className="eyebrow">Email</p>
        <a className="contact-direct__email" href={`mailto:${contactEmail}`}>
          {contactEmail} <span aria-hidden="true">↗</span>
        </a>
        <button className="contact-direct__copy" type="button" onClick={copyEmail}>
          {copied ? "Copied" : "Copy address"}
        </button>
        <p aria-live="polite" className="visually-hidden">{copied ? "Email address copied" : ""}</p>
        <ul className="contact-direct__links">
          <li><a href={`mailto:${contactEmail}?subject=Resume%20request`}>Request my résumé ↗</a></li>
          <li><a href={linkedinUrl} target="_blank" rel="noreferrer">LinkedIn ↗</a></li>
          <li><a href="https://github.com/AbhayJuloori" target="_blank" rel="noreferrer">GitHub ↗</a></li>
        </ul>
      </div>

      <Profile />
    </div>
  );
}
