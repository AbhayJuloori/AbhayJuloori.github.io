"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One place for site-wide motion: scroll reveals. Disabled entirely when the visitor prefers
 * reduced motion (the `motion` class on <html> is never set then).
 */
export function MotionLayer() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.hydrated = "true";
    if (!root.classList.contains("motion")) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          element.classList.add("is-in");
          observer.unobserve(element);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
