// Prints the site's loss landscape as a static contour sheet for the investigations section.
// Run: node --experimental-strip-types scripts/build-contours.mjs
import { writeFileSync } from "node:fs";
import { LEVEL_MIN, LEVEL_SPAN, surface } from "../lib/landscape.ts";

const WIDTH = 1600;
const HEIGHT = 900;
const CELL = 10;
const LEVELS = 22;
const INK = "#a9c0ca";

const columns = WIDTH / CELL + 1;
const rows = HEIGHT / CELL + 1;
const field = Array.from({ length: rows }, (_, j) =>
  Array.from({ length: columns }, (_, i) => surface((i * CELL) / WIDTH, (j * CELL) / WIDTH, 0)),
);

/** Marching squares, with the pieces joined end to end so the file stays small. */
function contour(threshold) {
  const links = new Map();
  const link = (a, b) => {
    links.set(a, [...(links.get(a) ?? []), b]);
    links.set(b, [...(links.get(b) ?? []), a]);
  };
  for (let j = 0; j < rows - 1; j += 1) {
    for (let i = 0; i < columns - 1; i += 1) {
      const [a, b, c, d] = [field[j][i], field[j][i + 1], field[j + 1][i + 1], field[j + 1][i]];
      const at = (p, q) => (threshold - p) / (q - p);
      const points = [];
      const add = (x, y) => points.push(`${((i + x) * CELL).toFixed(1)} ${((j + y) * CELL).toFixed(1)}`);
      if (a < threshold !== b < threshold) add(at(a, b), 0);
      if (b < threshold !== c < threshold) add(1, at(b, c));
      if (d < threshold !== c < threshold) add(at(d, c), 1);
      if (a < threshold !== d < threshold) add(0, at(a, d));
      for (let n = 0; n + 1 < points.length; n += 2) link(points[n], points[n + 1]);
    }
  }
  const walk = (start) => {
    const line = [start];
    let here = start;
    while (links.get(here)?.length) {
      const next = links.get(here).pop();
      links.set(next, links.get(next).filter((point) => point !== here));
      line.push(next);
      here = next;
    }
    return `M${line.join("L")}`;
  };
  const ends = [...links.keys()].filter((point) => links.get(point).length === 1);
  return [...ends, ...links.keys()].filter((point) => links.get(point).length).map((point) => (links.get(point).length ? walk(point) : "")).join("");
}

const groups = { minor: "", index: "" };
for (let level = 0; level < LEVELS; level += 1) {
  groups[level % 4 === 0 ? "index" : "minor"] += contour(LEVEL_MIN + (LEVEL_SPAN * (level + 0.5)) / LEVELS);
}

writeFileSync(
  new URL("../public/investigations/contours.svg", import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" fill="none" stroke="${INK}" stroke-linejoin="round"><path stroke-width="1" d="${groups.minor}"/><path stroke-width="2" d="${groups.index}"/></svg>\n`,
);
