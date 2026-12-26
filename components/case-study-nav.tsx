"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: string; label: string };

/** Sticky section nav that marks the section being read and fills a thin progress rule. */
export function CaseStudyNav({ items }: { items: readonly Item[] }) {
  const [active, setActive] = useState<string | null>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = items.map((item) => document.getElementById(item.id)).filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // Below the sticky header + nav, and past where fragment jumps land (scroll padding + margin).
      const line = Math.max(window.innerHeight * 0.35, 240);
      let current: string | null = null;
      for (const section of sections) if (section.getBoundingClientRect().top <= line) current = section.id;
      setActive(current);
      const first = sections[0].getBoundingClientRect().top + window.scrollY;
      const last = sections[sections.length - 1];
      const end = last.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      const ratio = Math.min(1, Math.max(0, (window.scrollY + line - first) / Math.max(1, end - first + line)));
      if (bar.current) bar.current.style.transform = `scaleX(${ratio})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  // On a phone the row is wider than the screen, so bring the current section into view.
  useEffect(() => {
    const link = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (link) nav.current!.scrollTo({ left: link.offsetLeft - nav.current!.clientWidth / 3, behavior: "auto" });
  }, [active]);

  return (
    <div className="case-study__navbar">
      <nav ref={nav} className="case-study__nav" aria-label="Case study sections">
        {items.map((item, index) => (
          <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            {item.label}
          </a>
        ))}
      </nav>
      <span className="case-study__progress" ref={bar} aria-hidden="true" />
    </div>
  );
}
