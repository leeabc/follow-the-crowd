/** Small line glyphs in the colour of the text around them, and little maps of whom a move sways. */
import type { MoveId } from "../content.ts";

const g = (body: string, w = 1.7) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;

export const ICON = {
  gear: g(`<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>`),
  book: g(`<path d="M12 6c-3-2-6-2.500-9-2v14c3-.500 6 0 9 2 3-2 6-2.500 9-2V4c-3-.500-6 0-9 2zM12 6v14"/>`),
  close: g(`<path d="M5 5l14 14M19 5L5 19"/>`, 2),
  cold: g(`<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>`, 1.9),
  people: g(`<circle cx="8" cy="8" r="3"/><circle cx="16.500" cy="9" r="2.400"/><path d="M2.500 19c.300-3.800 2.300-5.700 5.500-5.700s5.200 1.900 5.500 5.700M15 13.800c3.700-.700 6 1 6.500 4.700"/>`),
  flag: g(`<path d="M5 21V4M5 5c4-2 7 2 13 0v8c-6 2-9-2-13 0"/>`),
};

/** Places on the honeycomb, in steps along the row and rows. */
type Cell = readonly [c: number, r: number];
const ring = (n: number): Cell[] => {
  const out: Cell[] = [];
  for (let r = -n; r <= n; r++) for (let c = -n; c <= n; c++) if (Math.abs(c + r) <= n) out.push([c, r]);
  return out;
};
const ONE: Cell[] = [[0, 0]], SEVEN = ring(1);
/** Who is swayed at once, and who only under some condition. */
const MAPS: Record<MoveId, { sure: Cell[]; may?: Cell[]; wide?: number }> = {
  clap: { sure: SEVEN }, wave: { sure: Array.from({ length: 9 }, (_, i) => [i - 4, 0]), wide: 4 }, dash: { sure: Array.from({ length: 9 }, (_, i) => [0, i - 4]), wide: 4 }, whisper: { sure: ONE },
  stars: { sure: [[0, 0], [2, 0], [0, 2], [-2, 2], [-2, 0], [0, -2], [2, -2]] },
  hype: { sure: ONE, may: ring(2) }, vow: { sure: SEVEN }, call: { sure: ONE, may: ring(3).filter(([c, r]) => (c * 7 + r * 3) % 3 === 0) }, horn: { sure: ring(2) }, turn: { sure: ONE, may: ring(3).filter(([c, r]) => (c * 5 + r * 2) % 4 === 1) },
  twin: { sure: [] }, drum: { sure: [[0, 0], [1, 0], [0, 1]] },
};
/** A map of a move, thirteen people across at most. */
export function diagram(id: MoveId): string {
  const { sure, may = [], wide = 3 } = MAPS[id], unit = 44 / (wide * 2 + 1.4), at = ([c, r]: Cell, dx = 0) => `cx="${(24 + (c + r / 2 + dx) * unit).toFixed(1)}" cy="${(24 + r * unit * 0.866).toFixed(1)}"`;
  const dots = (cells: readonly Cell[], look: string, r: number, dx = 0) => cells.map((x) => `<circle class="${look}" ${at(x, dx)} r="${(unit * r).toFixed(1)}"/>`).join("");
  const ground = ring(wide).filter(([c, r]) => Math.hypot(c + r / 2, r * 0.866) < wide + 0.2);
  // An echo needs two places to be seen in.
  const body = id === "twin" ? dots(SEVEN, "sure", 0.36, -2.2) + dots(SEVEN, "sure", 0.36, 2.2) : dots(may, "may", 0.32) + dots(sure, "sure", 0.4) + dots(ONE, "here", 0.4);
  return `<svg class="map" viewBox="0 0 48 48" aria-hidden="true">${dots(ground, "ground", 0.16)}${body}</svg>`;
}
