/*
 * The backdrop's synthetic loss landscape: a few broad hills and valleys plus gentle ripples.
 * Coordinates are normalized by the contour canvas's larger side, so the hills keep their shape
 * at any aspect ratio. `t` (ms) lets the surface breathe: hills wander and swell over minutes.
 */

const HILLS = [
  [0.18, 0.22, 0.2, 1],
  [0.72, 0.3, 0.24, -0.8],
  [0.45, 0.68, 0.22, 0.9],
  [0.88, 0.82, 0.18, -0.6],
  [0.1, 0.85, 0.16, 0.5],
] as const;

export function surface(x: number, y: number, t: number) {
  let value = 0.12 * Math.sin(x * 5.1 + y * 2.3 + t / 47000) + 0.08 * Math.cos(y * 6.7 - x * 1.9 - t / 61000);
  for (let i = 0; i < HILLS.length; i += 1) {
    const [baseX, baseY, spread, baseHeight] = HILLS[i];
    const cx = baseX + 0.035 * Math.sin(t / 23000 + i * 1.3);
    const cy = baseY + 0.035 * Math.cos(t / 31000 + i * 1.7);
    const height = baseHeight * (1 + 0.14 * Math.sin(t / 41000 + i * 2.1));
    value += height * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * spread * spread));
  }
  return value;
}

/** Contour level range, also used to normalize heights into a 0–1 "loss". */
export const LEVEL_MIN = -1;
export const LEVEL_SPAN = 2.2;

type Layer = { canvas: HTMLCanvasElement; major: number; minor: number };

/**
 * Samples `sample(x, y)` (canvas pixels) on a grid, traces its contours with marching squares,
 * and strokes them onto every layer (same CSS size, different strength). Every fourth level is
 * an index contour, drawn stronger, as on a survey map.
 */
export function strokeContours(layers: Layer[], ink: string, cell: number, sample: (x: number, y: number) => number) {
  if (!layers.length) return;
  const width = layers[0].canvas.clientWidth;
  const height = layers[0].canvas.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const contexts = layers.map((layer) => {
    const context = layer.canvas.getContext("2d");
    if (!context) return null;
    if (layer.canvas.width !== Math.round(width * dpr) || layer.canvas.height !== Math.round(height * dpr)) {
      layer.canvas.width = Math.round(width * dpr);
      layer.canvas.height = Math.round(height * dpr);
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);
    context.strokeStyle = ink;
    context.lineWidth = 1;
    return context;
  });

  const columns = Math.ceil(width / cell) + 1;
  const rows = Math.ceil(height / cell) + 1;
  const field = new Float32Array(columns * rows);
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < columns; i += 1) field[j * columns + i] = sample(i * cell, j * cell);
  }

  const levels = 22;
  for (let level = 0; level < levels; level += 1) {
    const threshold = LEVEL_MIN + (LEVEL_SPAN * (level + 0.5)) / levels;
    const path = new Path2D();
    for (let j = 0; j < rows - 1; j += 1) {
      for (let i = 0; i < columns - 1; i += 1) {
        const a = field[j * columns + i];
        const b = field[j * columns + i + 1];
        const c = field[(j + 1) * columns + i + 1];
        const d = field[(j + 1) * columns + i];
        const x = i * cell;
        const y = j * cell;
        let pending = false;
        const add = (px: number, py: number) => {
          if (pending) path.lineTo(px, py);
          else path.moveTo(px, py);
          pending = !pending;
        };
        if ((a < threshold) !== (b < threshold)) add(x + ((threshold - a) / (b - a)) * cell, y);
        if ((b < threshold) !== (c < threshold)) add(x + cell, y + ((threshold - b) / (c - b)) * cell);
        if ((d < threshold) !== (c < threshold)) add(x + ((threshold - d) / (c - d)) * cell, y + cell);
        if ((a < threshold) !== (d < threshold)) add(x, y + ((threshold - a) / (d - a)) * cell);
      }
    }
    const index = level % 4 === 0;
    layers.forEach((layer, n) => {
      const context = contexts[n];
      if (!context) return;
      context.globalAlpha = index ? layer.major : layer.minor;
      context.stroke(path);
    });
  }
  contexts.forEach((context) => {
    if (context) context.globalAlpha = 1;
  });
}
