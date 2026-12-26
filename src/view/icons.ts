/** Small line glyphs in the colour of the text around them, and little maps of whom a move sways. */
import type { MoveId } from "../content.ts";

const g = (body: string, w = 1.7) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;

export const ICON = {
  gear: g(`<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>`),
  book: g(`<path d="M12 6c-3-2-6-2.500-9-2v14c3-.500 6 0 9 2 3-2 6-2.500 9-2V4c-3-.500-6 0-9 2zM12 6v14"/>`),
  close: g(`<path d="M5 5l14 14M19 5L5 19"/>`, 2),
  cold: g(`<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>`, 1.9),
  people: g(`<circle cx="8" cy="8" r="3"/><circle cx="16.500" cy="9" r="2.400"/><path d="M2.500 19c.300-3.800 2.300-5.700 5.500-5.700s5.200 1.900 5.500 5.700M15 13.800c3.700-.700 6 1 6.500 4.700"/>`),
  push: g(`<path d="M3 12h9M8.500 7.500 13 12l-4.500 4.500"/><circle cx="18" cy="6" r="2.300"/><path d="M18 8.500c-2 2-2 5-1 7l-2 5M17 15.500l3.500 4.500M16.500 11l4.500 1.500"/>`, 1.9),
  flag: g(`<path d="M5 21V4M5 5c4-2 7 2 13 0v8c-6 2-9-2-13 0"/>`),
};

/** Places on the honeycomb, in steps along the row and rows. */
type Cell = readonly [c: number, r: number];
const disc = (n: number): Cell[] => {
  const out: Cell[] = [];
  for (let r = -n; r <= n; r++) for (let c = -n; c <= n; c++) if (Math.abs(c + r) <= n) out.push([c, r]);
  return out;
};
const ONE: Cell[] = [[0, 0]], SEVEN = disc(1), line = (n: number): Cell[] => Array.from({ length: n * 2 + 1 }, (_, k) => [k - n, 0]);
/** Who is swayed at once, and who only under some condition. */
const MAPS: Record<MoveId, { sure: Cell[]; may?: Cell[]; wide?: number }> = {
  stomp: { sure: SEVEN }, crackers: { sure: line(4), wide: 4 }, palanquin: { sure: line(5), wide: 5 }, bass: { sure: disc(2) }, drum: { sure: ONE, may: disc(2) }, lantern: { sure: ONE }, twin: { sure: [] },
  rockets: { sure: [[0, 0], [2, 0], [-2, 1], [1, -3], [-1, 3], [3, -2], [-3, 0], [1, 1]] }, wheel: { sure: disc(2).filter(([c, r]) => Math.max(Math.abs(c), Math.abs(r), Math.abs(c + r)) === 2) },
  hops: { sure: [-3, 0, 3].flatMap((c): Cell[] => [[c, 0], [c + 1, -1], [c, 1]]), wide: 4 }, lion: { sure: [[0, 0], [2, -1], [-2, 0], [0, 2], [1, -2], [-1, 1], [-1, -1]], may: disc(2) },
  dragon: { sure: [[-5, 0], [-5, 1], [-4, 1], [-3, 0], [-2, -1], [-1, -1], [-1, 0], [0, 0], [0, 1], [1, 1], [2, 0], [3, -1], [4, -1], [4, 0], [5, 0]], wide: 5 },
  thread: { sure: [[0, 0], [2, 0], [-2, 2], [-3, 1], [1, 2], [0, -2], [3, -3], [-1, -1], [-1, 3]] },
};
/** A map of a move, thirteen people across at most. */
export function diagram(id: MoveId): string {
  const { sure, may = [], wide = 3 } = MAPS[id], unit = 44 / (wide * 2 + 1.4), at = ([c, r]: Cell, dx = 0) => `cx="${(24 + (c + r / 2 + dx) * unit).toFixed(1)}" cy="${(24 + r * unit * 0.866).toFixed(1)}"`;
  const dots = (cells: readonly Cell[], look: string, r: number, dx = 0) => cells.map((x) => `<circle class="${look}" ${at(x, dx)} r="${(unit * r).toFixed(1)}"/>`).join("");
  const ground = disc(wide).filter(([c, r]) => Math.hypot(c + r / 2, r * 0.866) < wide + 0.2);
  // An echo needs two places to be seen in.
  const body = id === "twin" ? dots(SEVEN, "sure", 0.36, -2.2) + dots(SEVEN, "sure", 0.36, 2.2) : dots(may.filter(([c, r]) => !sure.some(([x, y]) => x === c && y === r)), "may", 0.32) + dots(sure, "sure", 0.4) + dots(ONE, "here", 0.4);
  return `<svg class="map" viewBox="0 0 48 48" aria-hidden="true">${dots(ground, "ground", 0.16)}${body}</svg>`;
}
/** The cells at somebody's feet: as many as they wait for, and so many of them lit. */
export function ring(need: number, have: number, c: string): string {
  const at = (turn: number) => `${(24 + 17 * Math.sin(turn)).toFixed(2)} ${(24 - 17 * Math.cos(turn)).toFixed(2)}`, gap = need > 1 ? 0.13 : 0.001, part = (Math.PI * 2) / need;
  return `<svg class="ring" viewBox="0 0 48 48" aria-label="${need} 格，亮了 ${Math.min(have, need)} 格" style="--c:${c}">${Array.from({ length: need }, (_, i) => `<path class="${i < have ? "on" : ""}" d="M${at(i * part + gap)}A17 17 0 ${part - 2 * gap > Math.PI ? 1 : 0} 1 ${at((i + 1) * part - gap)}"/>`).join("")}</svg>`;
}
