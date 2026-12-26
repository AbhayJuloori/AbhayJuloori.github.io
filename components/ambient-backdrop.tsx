"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { heroFlags } from "@/lib/hero-flags";
import { LEVEL_MIN, LEVEL_SPAN, strokeContours, surface } from "@/lib/landscape";

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Walker = {
  x: number;
  y: number;
  life: number;
  max: number;
  accent: boolean;
  /** Hero points handed off to the stream: they fall in, flow, and are not respawned. */
  handoff: boolean;
  fall: number;
};

/** A temporary dip added to the landscape, in contour-canvas pixels. */
type Well = { x: number; y: number; depth: number; spread: number };

/** Radius of the pointer lens, and the width of the pit it presses into the contours (CSS px). */
const LENS = 210;
const PIT = 62;

/**
 * A fixed backdrop behind every page, over the plain dark canvas: faint topographic contours of
 * a slowly breathing loss landscape, a stream of points running gradient descent on it, a pit
 * the pointer presses into the surface, and film grain.
 *
 * - The stream stays out of the hero, which runs its own experiment. As the visitor scrolls out
 *   of it, the hero's flagged points drop into the stream, ripples spread from where they were,
 *   and the stream grows outward from those spots. Pages without a hero seed it from the middle.
 * - Points slide downhill, mostly along the contour lines, so they spiral into the valleys;
 *   scrolling speeds them up.
 * - The chapter in the middle of the screen opens a valley at its marker on the reel trace, so
 *   nearby points converge on the project being read and are absorbed there.
 * - The pointer presses a pit into the landscape: a lens around it redraws the contours with the
 *   dip, so the lines visibly bend into rings, and the flow curves toward it. On touch screens the
 *   pit wanders slowly by itself.
 * - A small readout reports the stream's mean height as a "loss".
 * - With reduced motion, only the still contours and grain remain.
 * - Investigations are for reading, so the backdrop is off there.
 */
export function AmbientBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const contourRef = useRef<HTMLCanvasElement>(null);
  const lensRef = useRef<HTMLCanvasElement>(null);
  const rippleRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const off = pathname?.startsWith("/investigations") ?? false;

  useEffect(() => {
    if (off) return;
    const backdrop = ref.current!;
    const contours = contourRef.current!;
    const lens = lensRef.current!;
    const ripples = rippleRef.current!;
    const rippleContext = ripples.getContext("2d");
    let rippling = false;
    const stream = streamRef.current!;
    const readout = readoutRef.current!;
    const styles = getComputedStyle(document.documentElement);
    const ink = styles.getPropertyValue("--ink").trim() || "#e8e3d5";
    const accent = styles.getPropertyValue("--signal").trim() || "#e8c547";
    const motion = document.documentElement.classList.contains("motion");
    const hoverless = matchMedia("(hover: none)").matches;
    const clock = () => (motion ? performance.now() : 0);

    let contourSize = "";
    let contourTime = 0;
    const paintContours = (force = false) => {
      const size = `${contours.clientWidth}x${contours.clientHeight}`;
      if (!force && size === contourSize) return;
      contourSize = size;
      contourTime = clock();
      const time = contourTime;
      const scale = Math.max(contours.clientWidth, contours.clientHeight);
      strokeContours([{ canvas: contours, major: 0.1, minor: 0.045 }], ink, 14, (x, y) =>
        surface(x / scale, y / scale, time),
      );
    };

    // ---- Parallax: the contour layers are taller than the viewport and slide up slowly ----
    let frame = 0;
    let shift = 0;
    const update = () => {
      frame = 0;
      if (document.documentElement.dataset.still) return;
      const room = contours.clientHeight - window.innerHeight;
      const reach = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      shift = -room * Math.min(1, window.scrollY / reach);
      backdrop.style.setProperty("--amb-shift", `${shift.toFixed(1)}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // ---- Pointer ----
    const pointer = { x: 0, y: 0, at: -1e9 };
    const onPointer = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.at = performance.now();
    };

    // ---- Lens: the contours around the pointer, redrawn with a pit pressed into them ----
    let pit = 0;
    let lensShown = false;
    let lensLast = { x: 0, y: 0, pit: 0, shift: 0, time: -1e9 };
    const drawLens = (time: number, cx: number, cy: number) => {
      const scale = Math.max(contours.clientWidth, contours.clientHeight);
      const left = cx - LENS;
      const top = cy - LENS - shift;
      const depth = pit;
      strokeContours([{ canvas: lens, major: 0.42, minor: 0.2 }], ink, 6, (x, y) => {
        const dx = x - LENS;
        const dy = y - LENS;
        return surface((left + x) / scale, (top + y) / scale, time) - depth * Math.exp(-(dx * dx + dy * dy) / (2 * PIT * PIT));
      });
      backdrop.style.setProperty("--mx", `${cx.toFixed(0)}px`);
      backdrop.style.setProperty("--my", `${cy.toFixed(0)}px`);
      lensShown = true;
    };
    const hideLens = () => {
      if (!lensShown) return;
      backdrop.style.setProperty("--mx", "-9999px");
      backdrop.style.setProperty("--my", "-9999px");
      lensShown = false;
    };

    // ---- Stream ----
    const streamContext = stream.getContext("2d");
    let walkers: Walker[] = [];
    let streamWidth = 0;
    let streamHeight = 0;
    let loopFrame = 0;
    let tick = 0;
    let velocity = 0;
    let lastScroll = window.scrollY;
    let handedOff = false;
    let markers: Element[] = [];
    let lossAverage = 0.5;
    const hasHero = Boolean(document.querySelector(".signal-hero"));
    let revealAt = 0;
    let seeds: { x: number; y: number }[] = [];
    let lastLoss = "";

    // Walkers live in contour-canvas coordinates; on screen they sit `shift` pixels higher.
    const spawn = (walker: Walker, fresh: boolean) => {
      walker.x = Math.random() * streamWidth;
      walker.y = Math.random() * streamHeight - shift;
      walker.max = 260 + Math.random() * 380;
      walker.life = fresh ? Math.random() * walker.max : walker.max;
      walker.accent = Math.random() < 0.08;
      walker.handoff = false;
      walker.fall = 0;
      return walker;
    };

    const sizeStream = () => {
      if (!streamContext) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      streamWidth = stream.clientWidth;
      streamHeight = stream.clientHeight;
      stream.width = Math.round(streamWidth * dpr);
      stream.height = Math.round(streamHeight * dpr);
      streamContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      ripples.width = stream.width;
      ripples.height = stream.height;
      rippleContext?.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = streamWidth < 720 ? 55 : 130;
      walkers = Array.from({ length: count }, () => spawn({} as Walker, true));
    };

    // The hero's flagged points drop out of the hero and join the stream.
    const handOff = (time: number) => {
      revealAt = time;
      seeds = [];
      const heroCanvas = document.querySelector(".signal-hero__canvas");
      const rect = heroCanvas?.getBoundingClientRect();
      if (!rect || !heroFlags.length) {
        seeds.push({ x: streamWidth / 2, y: streamHeight * 0.55 - shift });
        return;
      }
      for (const flag of heroFlags.slice(0, 32)) {
        // Seeds stay on screen even if the visitor jumped far past the hero.
        const seedY = Math.min(streamHeight - 40, Math.max(40, rect.top + flag.y));
        if (seeds.length < 8) seeds.push({ x: rect.left + flag.x, y: seedY - shift });
        walkers.push({
          x: rect.left + flag.x,
          y: rect.top + flag.y - shift,
          life: 520,
          max: 520,
          accent: true,
          handoff: true,
          fall: 2.4 + Math.random() * 1.6,
        });
      }
    };

    // Valleys that pull the stream: the chapter being read, and the pointer.
    let lensX = 0;
    let lensY = 0;
    const collectWells = () => {
      const wells: Well[] = [];
      if (!markers.length || tick % 60 === 0) {
        markers = [...document.querySelectorAll(".reel-trace__node")];
        if (!markers.length) markers = [...document.querySelectorAll(".chapter__number")];
      }
      const viewHeight = window.innerHeight;
      for (const marker of markers) {
        const rect = marker.getBoundingClientRect();
        const cy = rect.top + rect.height / 2;
        const centered = 1 - Math.abs(cy - viewHeight * 0.45) / (viewHeight * 0.45);
        if (centered > 0) {
          wells.push({ x: rect.left + rect.width / 2, y: cy - shift, depth: 1.1 * smooth(0, 0.7, centered), spread: 150 });
        }
      }
      if (pit > 0.02 && lensShown) {
        const cx = hoverless ? lensX : pointer.x;
        const cy = hoverless ? lensY : pointer.y;
        wells.push({ x: cx, y: cy - shift, depth: pit, spread: 110 });
      }
      return wells;
    };

    const step = (time: number) => {
      loopFrame = requestAnimationFrame(step);
      // Keep ticking while hidden (visibilitychange is unreliable in some embedders), but draw nothing.
      // Also idle while the visitor has paused motion from the hero.
      if (document.hidden || !streamContext || document.documentElement.dataset.still) return;
      const context = streamContext;
      tick += 1;

      // The landscape breathes: redraw the contours a few times a second.
      if (time - contourTime > 450) paintContours(true);

      const scroll = window.scrollY;
      velocity = velocity * 0.9 + Math.abs(scroll - lastScroll) * 0.1;
      lastScroll = scroll;

      // The pit eases in while the pointer moves and flattens out once it rests.
      const active = hoverless || time - pointer.at < 1800;
      pit += ((active ? 0.95 : 0) - pit) * (active ? 0.08 : 0.03);
      if (hoverless) {
        lensX = streamWidth * (0.5 + 0.3 * Math.sin(time / 6100));
        lensY = streamHeight * (0.5 + 0.28 * Math.cos(time / 7900));
      }
      // The lens is the costliest layer: repaint it only when the pit, its position or the
      // breathing surface has visibly changed (and at most every other frame on touch screens).
      if (pit > 0.02) {
        const cx = hoverless ? lensX : pointer.x;
        const cy = hoverless ? lensY : pointer.y;
        const moved = Math.abs(cx - lensLast.x) + Math.abs(cy - lensLast.y) + Math.abs(shift - lensLast.shift) > 1.5;
        const deeper = Math.abs(pit - lensLast.pit) > 0.004;
        const stale = time - lensLast.time > 450;
        if ((moved || deeper || stale) && !(hoverless && tick % 2)) {
          drawLens(time, cx, cy);
          lensLast = { x: cx, y: cy, pit, shift, time };
        }
      } else {
        hideLens();
        lensLast.time = -1e9;
      }

      const presence = hasHero ? smooth(window.innerHeight * 0.3, window.innerHeight * 0.95, scroll) : 1;
      readout.style.opacity = presence.toFixed(2);
      if (presence < 0.01) {
        context.clearRect(0, 0, streamWidth, streamHeight);
        rippleContext?.clearRect(0, 0, streamWidth, streamHeight);
        rippling = false;
        handedOff = false;
        walkers = walkers.filter((walker) => !walker.handoff);
        return;
      }
      if (!handedOff) {
        handedOff = true;
        handOff(time);
      }

      // Fade the previous frame for short trails. 8-bit rounding leaves faint residue that a
      // small fade never removes, so a stronger pass every 30 frames clears it.
      context.globalCompositeOperation = "destination-out";
      context.globalAlpha = tick % 30 === 0 ? 0.5 : 0.1;
      context.fillRect(0, 0, streamWidth, streamHeight);
      context.globalCompositeOperation = "source-over";

      // Entrance: ripples spread from the seeds and the stream grows outward behind them.
      const age = time - revealAt;
      const reach = age * 1.05;
      const revealing = reach < Math.hypot(streamWidth, streamHeight) + 200;
      // Ripples get their own layer, cleared every frame, so they never smear into the trails.
      if (rippleContext && (age < 2400 || rippling)) {
        rippleContext.clearRect(0, 0, streamWidth, streamHeight);
        rippling = age < 2400;
        rippleContext.lineWidth = 1.2;
        rippleContext.strokeStyle = accent;
        seeds.forEach((seed, index) => {
          const local = age - index * 90;
          if (local <= 0 || local > 2400) return;
          for (const lag of [0, 260]) {
            const radius = (local - lag) * 0.32;
            if (radius <= 0) continue;
            rippleContext.globalAlpha = 0.45 * (1 - local / 2400);
            rippleContext.beginPath();
            rippleContext.arc(seed.x, seed.y + shift, radius, 0, Math.PI * 2);
            rippleContext.stroke();
          }
        });
      }

      const wells = collectWells();
      const scale = Math.max(contours.clientWidth, contours.clientHeight);
      const e = 0.002;
      const speed = 0.5 + Math.min(3, velocity * 0.08);
      let heightSum = 0;
      let counted = 0;
      context.lineCap = "round";

      for (const walker of walkers) {
        const sx = walker.x / scale;
        const sy = walker.y / scale;
        const east = surface(sx + e, sy, time);
        const west = surface(sx - e, sy, time);
        const south = surface(sx, sy + e, time);
        const north = surface(sx, sy - e, time);
        const baseX = (east - west) / (2 * e);
        const baseY = (south - north) / (2 * e);
        if (!walker.handoff) {
          heightSum += ((east + west + south + north) / 4 - LEVEL_MIN) / LEVEL_SPAN;
          counted += 1;
        }

        // Each well is a Gaussian dip: f = -depth·exp(-r²/2s²), so ∇f = depth·exp(…)·d/s².
        let wellX = 0;
        let wellY = 0;
        for (const well of wells) {
          const dx = (walker.x - well.x) / scale;
          const dy = (walker.y - well.y) / scale;
          const s = well.spread / scale;
          const pull = well.depth * Math.exp(-(dx * dx + dy * dy) / (2 * s * s)) / (s * s);
          wellX += pull * dx;
          wellY += pull * dy;
        }
        const gx = baseX + wellX;
        const gy = baseY + wellY;
        const g = Math.hypot(gx, gy);
        const screenY = walker.y + shift;
        walker.life -= 1;
        const outside = walker.x < -10 || walker.x > streamWidth + 10 || screenY < -40 || screenY > streamHeight + 10;
        if (walker.life <= 0 || g < 0.05 || outside) {
          if (walker.handoff) walker.life = -1;
          else spawn(walker, false);
          continue;
        }

        // Downhill, mostly along the contour, so points spiral into valleys. Inside a well the
        // descent term takes over and they converge on its center.
        const share = Math.hypot(wellX, wellY) / (Math.hypot(baseX, baseY) + Math.hypot(wellX, wellY) + 1e-6);
        const down = 0.45 + 0.45 * share;
        const along = 0.85 - 0.5 * share;
        const pace = speed * (1 + 1.6 * share);
        let dx = ((-gx * down - gy * along) / g) * pace;
        let dy = ((-gy * down + gx * along) / g) * pace;
        if (walker.handoff && walker.fall > 0.05) {
          dy += walker.fall;
          dx *= 0.4;
          walker.fall *= 0.975;
        }

        const fade = Math.min(1, walker.life / 50, (walker.max - walker.life) / 50);
        let seen = 1;
        if (revealing && !walker.handoff) {
          let nearest = Infinity;
          for (const seed of seeds) nearest = Math.min(nearest, Math.hypot(walker.x - seed.x, walker.y - seed.y));
          seen = 1 - smooth(reach - 160, reach, nearest);
        }
        const strength = 0.55 + 0.45 * presence;
        context.globalAlpha = walker.handoff
          ? Math.min(1, walker.life / 50) * 0.95
          : strength * seen * fade * (walker.accent ? 0.9 : 0.45);
        context.strokeStyle = walker.accent ? accent : ink;
        context.lineWidth = walker.handoff ? 2 : 1.2;
        context.beginPath();
        context.moveTo(walker.x, screenY);
        walker.x += dx;
        walker.y += dy;
        context.lineTo(walker.x, walker.y + shift);
        context.stroke();
      }
      if (walkers.some((walker) => walker.life < 0)) walkers = walkers.filter((walker) => walker.life >= 0);
      context.globalAlpha = 1;

      // Readout: the stream's mean height as a loss, smoothed, with its direction.
      if (counted) {
        const loss = heightSum / counted;
        const previous = lossAverage;
        lossAverage = lossAverage * 0.97 + loss * 0.03;
        if (tick % 15 === 0) {
          const arrow = lossAverage <= previous ? "↓" : "↑";
          const text = `descent · loss ${lossAverage.toFixed(3)} ${arrow} · step ${tick.toLocaleString("en-US")}`;
          if (text !== lastLoss) {
            readout.textContent = text;
            lastLoss = text;
          }
        }
      }
    };

    paintContours();
    update();
    if (motion) {
      sizeStream();
      loopFrame = requestAnimationFrame(step);
    }
    // Page height changes as fonts, images and reveals settle, which changes the parallax range.
    const observer = new ResizeObserver(() => {
      paintContours();
      schedule();
      if (motion && (stream.clientWidth !== streamWidth || stream.clientHeight !== streamHeight)) sizeStream();
    });
    observer.observe(document.body);
    // The fixed layer tracks the viewport, which can change height without the body changing.
    observer.observe(backdrop);
    // No scroll parallax under reduced motion.
    if (motion) window.addEventListener("scroll", schedule, { passive: true });
    if (motion && !hoverless) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(loopFrame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [pathname, off]);

  if (off) return null;

  return (
    <>
      <div className="ambient" ref={ref} aria-hidden="true">
        <canvas className="ambient__contours" ref={contourRef} />
        <canvas className="ambient__lens" ref={lensRef} />
        <canvas className="ambient__stream" ref={streamRef} />
        <canvas className="ambient__stream" ref={rippleRef} />
        <div className="ambient__grain" />
      </div>
      <div className="descent-readout" ref={readoutRef} aria-hidden="true" />
    </>
  );
}
