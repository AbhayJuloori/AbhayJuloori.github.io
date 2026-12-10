"use client";

import { useEffect, useRef, useState } from "react";

type Layout = { width: number; height: number; d: string; nodes: { x: number; y: number; label: string }[] };

/**
 * Scrolling plots the page. A red-pencil series runs down the margin of the
 * work reel; your scroll position is its time axis. Each project sits on the
 * series as an outlier, and gets circled the moment the pencil reaches it.
 */
export function ReelTrace() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  // Build the series from where the chapters actually sit on the page.
  useEffect(() => {
    const svg = svgRef.current!;
    const reel = svg.parentElement!;
    const measure = () => {
      const box = reel.getBoundingClientRect();
      const width = svg.clientWidth;
      const height = box.height;
      const center = width / 2;
      const nodes = [...reel.querySelectorAll<HTMLElement>(".chapter__number")].map((element, index) => {
        const rect = element.getBoundingClientRect();
        return { x: 0, y: rect.top - box.top + rect.height * 0.45, label: String(index + 1).padStart(2, "0") };
      });
      const amp = width * 0.16;
      const wave = (y: number) => center + amp * (0.6 * Math.sin(y / 41) + 0.4 * Math.sin(y / 13 + 1.7));
      for (const node of nodes) node.x = wave(node.y) + width * 0.34;
      const points: string[] = [];
      for (let y = 0; y <= height; y += 6) {
        let x = wave(y);
        // Each project is a spike in the series: an outlier the pencil flags.
        for (const node of nodes) {
          const distance = Math.abs(y - node.y);
          if (distance < 30) x += (1 - distance / 30) * width * 0.34;
        }
        points.push(`${x.toFixed(1)} ${y}`);
      }
      setLayout({ width, height, d: `M${points.join(" L")}`, nodes });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(reel);
    return () => observer.disconnect();
  }, []);

  // Draw it with the scroll.
  useEffect(() => {
    if (!layout) return;
    const svg = svgRef.current!;
    const line = svg.querySelector<SVGPathElement>(".reel-trace__line")!;
    const tip = svg.querySelector<SVGCircleElement>(".reel-trace__tip")!;
    const groups = [...svg.querySelectorAll<SVGGElement>(".reel-trace__point")];
    const total = line.getTotalLength();
    const reduced = !document.documentElement.classList.contains("motion");
    let frame = 0;

    const update = () => {
      frame = 0;
      const box = svg.getBoundingClientRect();
      const reach = reduced ? layout.height : Math.min(layout.height, Math.max(0, window.innerHeight * 0.62 - box.top));
      const fraction = reach / layout.height;
      line.style.strokeDasharray = `${total}`;
      line.style.strokeDashoffset = `${total * (1 - fraction)}`;
      const point = line.getPointAtLength(total * fraction);
      tip.setAttribute("cx", String(point.x));
      tip.setAttribute("cy", String(point.y));
      tip.style.opacity = fraction > 0 && fraction < 1 ? "1" : "0";
      groups.forEach((group, index) => group.classList.toggle("reel-trace__hit", reach >= layout.nodes[index].y));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [layout]);

  return (
    <svg
      className="reel-trace"
      ref={svgRef}
      aria-hidden="true"
      viewBox={layout ? `0 0 ${layout.width} ${layout.height}` : undefined}
    >
      {layout ? (
        <>
          <path className="reel-trace__ghost" d={layout.d} />
          <path className="reel-trace__line" d={layout.d} />
          {layout.nodes.map((node) => (
            <g className="reel-trace__point" key={node.label}>
              <circle className="reel-trace__ring" cx={node.x} cy={node.y} r={13} />
              <circle className="reel-trace__node" cx={node.x} cy={node.y} r={4} />
            </g>
          ))}
          <circle className="reel-trace__tip" r={3.5} />
        </>
      ) : null}
    </svg>
  );
}
