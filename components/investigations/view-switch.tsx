"use client";

import { useLayoutEffect, useRef } from "react";

const KEY = "investigation-view";

/** Runs while the page is still loading, so a ?view=technical link never shows the story first. */
const beforePaint = `<script>try{if((new URLSearchParams(location.search).get("view")||sessionStorage.getItem("${KEY}"))==="technical")document.getElementById("view-technical").checked=true}catch(e){}</script>`;

/** Less than this showing at the top is the tail of something already read. */
const TAIL = 110;

/** What the reader is looking at: the first story element on screen, or the last one above it. */
function findPlace(line: number) {
  const parts = [...document.querySelectorAll<HTMLElement>("[data-place]")].filter((part) => part.offsetHeight > 0);
  const onScreen = parts.find((part) => {
    const box = part.getBoundingClientRect();
    return box.bottom > line + TAIL && box.top < window.innerHeight;
  });
  if (onScreen) return { part: onScreen, top: onScreen.getBoundingClientRect().top };
  const above = parts.filter((part) => part.getBoundingClientRect().bottom <= line + TAIL).pop();
  return above ? { part: above, top: line + 24 } : null;
}

/**
 * Story or Technical, for the whole page. The two radio buttons are the only state: the stylesheet
 * shows the technical parts while "Technical" is checked, so the switch works without JavaScript.
 * The script adds the link (?view=technical), the memory between stories, and keeping the place.
 */
export function ViewSwitch({ title }: { title: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLInputElement>(null);
  const technical = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    const remember = (view: "story" | "technical") => {
      const url = new URL(window.location.href);
      if (view === "technical") url.searchParams.set("view", view);
      else url.searchParams.delete("view");
      window.history.replaceState(window.history.state, "", url);
      try {
        sessionStorage.setItem(KEY, view);
      } catch {}
    };

    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(KEY);
    } catch {}
    const asked = new URLSearchParams(window.location.search).get("view") ?? saved;
    if (asked === "technical") {
      technical.current!.checked = true;
      remember("technical");
    }

    // The browser's own scroll anchoring would correct the position a second time.
    const sheet = bar.current!.closest<HTMLElement>(".daylight");
    if (sheet) sheet.style.overflowAnchor = "none";

    const inputs = [story.current!, technical.current!];
    const change = (event: Event) => {
      const next = event.target as HTMLInputElement;
      const previous = inputs.find((input) => input !== next)!;
      // The page has already switched. Step back for a moment to see where the reader was.
      previous.checked = true;
      const place = findPlace(bar.current!.getBoundingClientRect().bottom);
      next.checked = true;
      if (place) {
        window.scrollBy({ top: place.part.getBoundingClientRect().top - place.top, behavior: "instant" });
      }
      remember(next === technical.current ? "technical" : "story");
    };
    inputs.forEach((input) => input.addEventListener("change", change));
    return () => {
      inputs.forEach((input) => input.removeEventListener("change", change));
      sheet?.style.removeProperty("overflow-anchor");
    };
  }, []);

  return (
    <div className="viewbar" ref={bar}>
      <div className="shell viewbar__row">
        <p className="viewbar__title">{title}</p>
        <p className="viewbar__hint" id="view-hint">Technical adds the method inside each section.</p>
        <fieldset className="viewbar__switch" aria-describedby="view-hint">
          <legend className="visually-hidden">Reading view</legend>
          <input ref={story} type="radio" name="view" id="view-story" value="story" defaultChecked autoComplete="off" />
          <label htmlFor="view-story">Story</label>
          <input ref={technical} type="radio" name="view" id="view-technical" value="technical" autoComplete="off" />
          <label htmlFor="view-technical">Technical</label>
        </fieldset>
        <div hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: beforePaint }} />
      </div>
    </div>
  );
}
