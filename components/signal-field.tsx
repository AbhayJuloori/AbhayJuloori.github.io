"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { heroFlags } from "@/lib/hero-flags";
import { contactEmail } from "@/lib/site-nav";

/*
 * The hero is one self-running experiment, looped in three stages:
 *   0 raw    — observations arrive as unstructured noise
 *   1 fit    — they settle around a fitted signal, which extends into a forecast cone
 *   2 decide — a residual band is drawn and the points outside it are flagged for review
 * The data is synthetic and only illustrates the practice; no project numbers are shown.
 */

type Point = {
  x: number;
  noise: number;
  anomaly: boolean;
  sx: number;
  sy: number;
  phase: number;
  speed: number;
  ox: number;
  oy: number;
};

const FORECAST_START = 0.8;
const BAND = 0.62;

function signal(x: number) {
  return (
    0.5 * Math.sin(Math.PI * 2 * 1.15 * x + 0.5) +
    0.22 * Math.sin(Math.PI * 2 * 3.2 * x + 1.3) +
    0.1 * Math.sin(Math.PI * 2 * 7.4 * x) -
    0.32 * (x - 0.5)
  );
}

function gaussian(random: () => number) {
  const u = Math.max(1e-6, random());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

// Seeded so the field is the same on every visit and between server and client.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function makePoints(count: number): Point[] {
  const random = mulberry32(7);
  return Array.from({ length: count }, (_, index) => {
    const anomaly = random() < 0.022;
    const sign = random() < 0.5 ? -1 : 1;
    return {
      x: (index + random()) / count,
      noise: anomaly ? sign * (0.72 + random() * 0.38) : Math.max(-0.5, Math.min(0.5, gaussian(random) * 0.2)),
      anomaly,
      sx: random(),
      sy: random(),
      phase: random() * Math.PI * 2,
      speed: 0.25 + random() * 0.6,
      ox: 0,
      oy: 0,
    };
  });
}

export function SignalField() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const controls = useRef<{ toggle: () => boolean; replay: () => void } | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const section = sectionRef.current!;
    const canvas = canvasRef.current!;
    const readout = readoutRef.current!;
    const maybeContext = canvas.getContext("2d");
    if (!maybeContext) return;
    const context: CanvasRenderingContext2D = maybeContext;

    const reduced = !document.documentElement.classList.contains("motion");
    const styles = getComputedStyle(document.documentElement);
    const ink = styles.getPropertyValue("--ink").trim() || "#ecebe3";
    const accent = styles.getPropertyValue("--signal").trim() || "#ff5b2e";
    const trace = styles.getPropertyValue("--trace").trim() || "#7d9c90";
    const hand = styles.getPropertyValue("--hand").trim() || "cursive";

    let width = 0;
    let height = 0;
    let points: Point[] = [];
    let frame = 0;
    let visible = true;
    // Motion paused earlier in the visit (the flag outlives client-side navigation) stays paused.
    let paused = !!document.documentElement.dataset.still;
    if (paused) setPaused(true);
    let lastReadout = "";
    let lastPhase = "";
    let elapsed = 0;
    let lastTime = 0;
    const pointer = { x: -9999, y: -9999 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 720 ? 380 : 900;
      if (points.length !== count) points = makePoints(count);
      // Paint immediately so the canvas is never blank while waiting for the first frame.
      draw(progress(), reduced ? 0 : performance.now());
    };

    // Plays once: hold the noise briefly, run the experiment, then hold the decision.
    const progress = () => {
      if (reduced) return 1;
      const t = elapsed / 1000;
      if (t < 0.6) return 0;
      return Math.min(1, (t - 0.6) / 6);
    };

    function draw(p: number, time: number) {
      const narrow = width < 720;
      const left = width * (narrow ? 0.04 : 0.05);
      const right = width * (narrow ? 0.96 : 0.95);
      const centerY = height * (narrow ? 0.33 : 0.43);
      const amplitude = height * (narrow ? 0.09 : 0.18);
      const px = (x: number) => left + (right - left) * x;
      const py = (v: number) => centerY - amplitude * v;

      const gather = smooth(0.02, 0.36, p);
      const fit = smooth(0.3, 0.6, p);
      const decide = smooth(0.6, 0.86, p);

      context.clearRect(0, 0, width, height);
      heroFlags.length = 0;

      // Axis frame — a quiet reminder that this is a plot.
      context.strokeStyle = ink;
      context.globalAlpha = 0.08 + 0.06 * gather;
      context.lineWidth = 1;
      context.beginPath();
      for (let i = 0; i <= 10; i += 1) {
        const x = px(i / 10);
        context.moveTo(x, py(1.7));
        context.lineTo(x, py(-1.7));
      }
      context.moveTo(left, centerY);
      context.lineTo(right, centerY);
      context.stroke();

      // Residual band (decide stage).
      if (decide > 0) {
        context.globalAlpha = 0.05 * decide;
        context.fillStyle = trace;
        context.beginPath();
        for (let i = 0; i <= 120; i += 1) context.lineTo(px(i / 120), py(signal(i / 120) + BAND));
        for (let i = 120; i >= 0; i -= 1) context.lineTo(px(i / 120), py(signal(i / 120) - BAND));
        context.fill();
        context.globalAlpha = 0.55 * decide;
        context.strokeStyle = trace;
        context.setLineDash([3, 5]);
        for (const side of [BAND, -BAND]) {
          context.beginPath();
          for (let i = 0; i <= 120 * decide; i += 1) context.lineTo(px(i / 120), py(signal(i / 120) + side));
          context.stroke();
        }
        context.setLineDash([]);
      }

      // Observations.
      let flagged = 0;
      let note: { x: number; y: number } | null = null;
      let noteScore = 0;
      for (const point of points) {
        const local = smooth(0, 1, gather * 1.45 - point.x * 0.45);
        const drift = reduced ? 0 : time * 0.00006 * point.speed;
        const scatterX = left + (right - left) * (((point.sx + Math.sin(drift + point.phase) * 0.05) % 1 + 1) % 1);
        const scatterY = height * (0.12 + 0.76 * (((point.sy + Math.cos(drift * 1.3 + point.phase) * 0.05) % 1 + 1) % 1));
        const denoise = point.anomaly ? 1 : 1 - 0.5 * fit;
        const jitter = reduced ? 0 : Math.sin(time * 0.002 * point.speed + point.phase) * 1.6 * (1 - local * 0.6);
        let x = scatterX + (px(point.x) - scatterX) * local;
        let y = scatterY + (py(signal(point.x) + point.noise * denoise) - scatterY) * local + jitter;

        // The pointer behaves like a disturbance in the stream.
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const radius = 110;
        const push = distance < radius ? ((radius - distance) / radius) ** 2 * 46 : 0;
        point.ox += ((distance ? (dx / distance) * push : 0) - point.ox) * 0.12;
        point.oy += ((distance ? (dy / distance) * push : 0) - point.oy) * 0.12;
        x += point.ox;
        y += point.oy;

        const future = point.x > FORECAST_START ? fit : 0;
        const isFlag = point.anomaly && point.x <= FORECAST_START && decide > 0.02;
        if (isFlag && point.x <= decide) flagged += 1;
        const lit = isFlag && point.x <= decide;
        if (lit) heroFlags.push({ x, y });
        if (lit && point.x > 0.12 && point.x < 0.62 && y < centerY && y > height * 0.22 && Math.abs(point.noise) > noteScore) {
          noteScore = Math.abs(point.noise);
          note = { x, y };
        }

        context.globalAlpha = lit ? 1 : (0.62 - 0.32 * decide) * (1 - future * 0.7);
        context.fillStyle = lit ? accent : ink;
        const r = lit ? 3.2 : 1.35;
        context.beginPath();
        context.arc(x, y, r, 0, Math.PI * 2);
        context.fill();
        if (lit) {
          context.globalAlpha = 0.5;
          context.strokeStyle = accent;
          context.beginPath();
          context.arc(x, y, 9 + Math.sin(time * 0.004 + point.phase) * (reduced ? 0 : 2), 0, Math.PI * 2);
          context.stroke();
        }
      }

      // Fitted signal, drawn left to right, then the forecast cone.
      if (fit > 0) {
        const end = Math.min(1, fit / 0.75) * FORECAST_START;
        context.globalAlpha = 1;
        context.strokeStyle = accent;
        context.lineWidth = 2;
        context.beginPath();
        for (let x = 0; x <= end; x += 0.004) context.lineTo(px(x), py(signal(x)));
        context.stroke();

        const cone = smooth(0.75, 1, fit);
        if (cone > 0) {
          const until = FORECAST_START + (1 - FORECAST_START) * cone;
          context.fillStyle = accent;
          context.globalAlpha = 0.1;
          context.beginPath();
          for (let x = FORECAST_START; x <= until; x += 0.004) {
            context.lineTo(px(x), py(signal(x) + 0.08 + (x - FORECAST_START) * 2.2));
          }
          for (let x = until; x >= FORECAST_START; x -= 0.004) {
            context.lineTo(px(x), py(signal(x) - 0.08 - (x - FORECAST_START) * 2.2));
          }
          context.fill();
          context.globalAlpha = 0.9;
          context.strokeStyle = accent;
          context.setLineDash([6, 6]);
          context.beginPath();
          for (let x = FORECAST_START; x <= until; x += 0.004) context.lineTo(px(x), py(signal(x)));
          context.stroke();
          context.setLineDash([]);
          context.globalAlpha = 0.9 * cone;
          context.font = `${narrow ? 18 : 22}px ${hand}`;
          context.fillStyle = accent;
          context.fillText("forecast →", px(FORECAST_START) + 8, py(-1.5));
          context.globalAlpha = 0.35 * cone;
          context.fillStyle = ink;
          context.fillRect(px(FORECAST_START), py(1.7), 1, amplitude * 3.4);
        }
      }

      // A reviewer's pencil note on the strongest flag.
      const write = smooth(0.9, 1, p);
      if (note && write > 0) {
        const up = note.y > centerY ? 1 : -1;
        const tx = note.x + 34;
        const ty = note.y + up * 46;
        context.globalAlpha = write;
        context.strokeStyle = accent;
        context.lineWidth = 1.6;
        context.beginPath();
        context.moveTo(tx - 4, ty - up * 12);
        context.quadraticCurveTo(note.x + 6, ty - up * 4, note.x + 9, note.y + up * 9);
        context.stroke();
        context.fillStyle = accent;
        context.font = `${narrow ? 20 : 26}px ${hand}`;
        context.fillText("worth a look", tx, ty + (up > 0 ? 14 : 0));
      }

      context.globalAlpha = 1;

      const phase = p < 0.32 ? "0" : p < 0.6 ? "1" : "2";
      if (phase !== lastPhase) {
        section.dataset.phase = phase;
        lastPhase = phase;
      }
      const text = `synthetic  ·  n ${String(points.length).padStart(4, "0")}  ·  fit ${String(Math.round(fit * 100)).padStart(3, "0")}%  ·  flagged ${String(flagged).padStart(2, "0")}`;
      if (text !== lastReadout) {
        readout.textContent = text;
        lastReadout = text;
      }
    }

    const loop = (time: number) => {
      // Stop while offscreen or paused; the observer and the controls restart it through start().
      if (!visible || paused) {
        frame = 0;
        lastTime = 0;
        return;
      }
      frame = requestAnimationFrame(loop);
      // visibilitychange is not fired reliably in every embedder, so keep ticking (browsers
      // throttle hidden tabs) without drawing; otherwise the loop could stall for good.
      if (document.hidden) {
        lastTime = 0;
        return;
      }
      // Only visible time advances the loop, so it never jumps after being offscreen.
      if (lastTime) elapsed += Math.min(64, time - lastTime);
      lastTime = time;
      draw(progress(), time);
    };
    const start = () => {
      if (!reduced && !paused && !frame) frame = requestAnimationFrame(loop);
    };
    controls.current = {
      toggle: () => {
        paused = !paused;
        // Pause motion is site-wide: the ambient backdrop reads this flag and stops drawing too.
        if (paused) document.documentElement.dataset.still = "true";
        else delete document.documentElement.dataset.still;
        start();
        return paused;
      },
      replay: () => {
        elapsed = 0;
        paused = false;
        delete document.documentElement.dataset.still;
        start();
      },
    };

    const onPointer = (event: PointerEvent) => {
      if (!visible) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    visibility.observe(section);
    if (!reduced) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", start);
    }
    start();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", start);
    };
  }, []);

  return (
    <section className="signal-hero" id="introduction" ref={sectionRef} data-phase="0" aria-labelledby="hero-title">
      <div className="signal-hero__stage">
        <canvas className="signal-hero__canvas" ref={canvasRef} aria-hidden="true" />
        <div className="signal-hero__top shell">
          <p className="eyebrow signal-hero__eyebrow">Open to roles</p>
          <ol className="signal-hero__stages" aria-hidden="true">
            <li data-step="0">01 Raw stream</li>
            <li data-step="1">02 Fit + forecast</li>
            <li data-step="2">03 Flag for review</li>
          </ol>
        </div>
        <div className="signal-hero__copy shell">
          <h1 id="hero-title">
            <span className="signal-hero__name">Abhay Juloori</span>
            <span className="signal-hero__role">Applied data scientist. Machine learning, data engineering, and analytics.</span>
          </h1>
          <div className="signal-hero__aside">
            <p>
              Models, pipelines, and the tools people use to act on them.{" "}
              <Link className="signal-hero__proof" href="/open-source/">
                Four pull requests merged into darts
              </Link>
              , the time-series forecasting library.
            </p>
            <div className="hero-actions">
              <a className="signal-button" href="#work">View selected work <span aria-hidden="true">↘</span></a>
              <a className="text-action text-action--quiet" href={`mailto:${contactEmail}?subject=Resume%20request`}>Request résumé by email <span aria-hidden="true">→</span></a>
            </div>
            <span className="signal-hero__readout" ref={readoutRef} aria-hidden="true" />
            <div className="signal-hero__controls">
              <button type="button" onClick={() => setPaused(controls.current?.toggle() ?? false)}>
                {paused ? "Resume motion" : "Pause motion"}
              </button>
              <button
                type="button"
                onClick={() => {
                  controls.current?.replay();
                  setPaused(false);
                }}
              >
                Replay ↻
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
