/**
 * 城隍廟: the temple of the god of walls and moats, to whom everybody answers in the end. It is built like the gate of a city: a tall middle with an abacus
 * over its door, low wings, and at both ends a tower of dressed stone with a bell in the one and a drum in the other. Stern from afar, and warm inside.
 */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V3 } from "@leeabc/engine/kit";
import { bulbs, lantern, paints, script } from "../../street.ts";
import { beam, bracket, dragon, dragonColumn, gate, lattice, on, posy, swallowtail, tiled, verge } from "../../temple.ts";
import type { Sweep } from "../../temple.ts";

/** Floor of the porch, line of the columns, face of the wall behind them; where the inner and the outer columns stand, and the towers. */
const FLOOR = 0.75, PORCH = 1.35, WALL = -0.25, INNER = 3.1, OUTER = 6.55, TOWER = 8.45, HALF = 1.4;
/** Tops of the columns in the wings and in the middle. */
const LOW = 4.3, TALL = 5.8;
const WING: Sweep = { w: 14.2, run: 2.95, drop: 1.55, lift: 0.14, y: 6.5, z: -0.65 }, HIGH: Sweep = { w: 9.9, run: 2.95, drop: 1.7, lift: 0.8, y: 9.45, z: -0.6 };

/** 虎頭: the face of a tiger, a hand's breadth deep, as it is painted on the shields and boards of a magistrate. */
export function tiger(k: Kit, r: number) {
  const dot = (x: number, y: number, z: number, a: number, b: number, c: number, m: string, seg = 10) => k.at(x * r, y * r, z * r, () => k.scale(a * r, b * r, c * r, () => k.at(0, -1, 0, () => k.ball(1, seg, { m }))));
  dot(0, 0, 0, 1, 0.86, 0.42, "sun", 18);
  k.pair(() => {
    dot(0.72, 0.72, -0.05, 0.3, 0.3, 0.16, "sun");
    dot(0.72, 0.72, 0.07, 0.17, 0.17, 0.1, "coral");
    dot(0.36, 0.14, 0.34, 0.2, 0.22, 0.12, "snow");
    dot(0.35, 0.13, 0.43, 0.1, 0.13, 0.08, "dark");
    dot(0.2, -0.24, 0.38, 0.25, 0.19, 0.17, "snow");
    k.tube([[0.16 * r, 0.42 * r, 0.4 * r], [0.38 * r, 0.54 * r, 0.32 * r], [0.62 * r, 0.42 * r, 0.24 * r]], 0.055 * r, { m: "dark", sides: 5, r2: 0.03 * r });
    for (const y of [0.12, -0.12, -0.36]) k.tube([[0.93 * r, y * r, 0.16 * r], [0.68 * r, (y - 0.03) * r, 0.33 * r]], 0.05 * r, { m: "dark", sides: 5, r2: 0.015 * r });
  });
  dot(0, -0.1, 0.5, 0.13, 0.09, 0.09, "coral");
  // 王, the king, is written on his brow.
  for (const [y, w] of [[0.68, 0.3], [0.56, 0.24], [0.44, 0.3]] as const) k.at(0, y * r, (0.52 - y * 0.32) * r, () => k.box(w * r, 0.05 * r, 0.06 * r, { m: "dark", b: 0 }));
  k.at(0, 0.44 * r, 0.33 * r, () => k.box(0.05 * r, 0.27 * r, 0.05 * r, { m: "dark", b: 0 }));
  k.tube([[-0.24 * r, -0.4 * r, 0.42 * r], [0, -0.5 * r, 0.46 * r], [0.24 * r, -0.4 * r, 0.42 * r]], 0.04 * r, { m: "coral", sides: 5 });
}

/** 大算盤: the great abacus. Whatever people may reckon, up here it is reckoned once more. It is `w` wide, `h` high, and centred on the origin. */
function abacus(k: Kit, w: number, h: number) {
  const bar = 0.17, n = 13, inner = h - 2 * bar, split = h / 2 - bar - inner * 0.3, step = (w - 0.7) / n;
  for (const y of [-h / 2, h / 2 - bar]) k.at(0, y, 0, () => k.box(w, bar, 0.42, { m: "jade", b: 0.04 }));
  k.at(0, split - 0.05, 0, () => (k.box(w - 0.2, 0.1, 0.3, { m: "jade", b: 0.02 }), k.at(0, 0.03, 0.15, () => k.box(w - 0.5, 0.04, 0.03, { m: "carved", b: 0 }))));
  for (const y of [-h / 2 + 0.03, -h / 2 + 0.11, h / 2 - 0.14, h / 2 - 0.06]) k.at(0, y, 0.21, () => k.box(w - 0.5, 0.03, 0.03, { m: y * y > (h / 2 - 0.08) ** 2 ? "gold" : "carved", b: 0 }));
  k.pair(() => {
    k.at(w / 2 - 0.1, -h / 2, 0, () => k.box(0.2, h, 0.42, { m: "jade", b: 0.04 }));
    // Its corners are shod with silver.
    for (const y of [-h / 2 - 0.02, h / 2 - 0.26]) k.at(w / 2 - 0.12, y, 0, () => (k.box(0.3, 0.28, 0.47, { m: "carved", b: 0.03 }), k.at(0, 0.14, 0.23, () => k.scale(1, 1, 0.5, () => k.at(0, -0.06, 0, () => k.ball(0.06, 8, { m: "gold" }))))));
  });
  k.row(n, step * (n - 1), (i) => {
    k.at(0, -h / 2 + bar, 0, () => k.box(0.035, inner, 0.035, { m: "gold", b: 0 }));
    // A sum that nobody has to pay: it changes from rod to rod.
    const up = (i * 7 + 2) % 3 === 0, low = (i * 5 + 1) % 5, r = step * 0.41, t = 0.1, bead = (y: number, m: string) => k.at(0, y, 0, () => k.lathe([[0.05, 0], [r * 0.72, t * 0.1], [r, t * 0.5], [r * 0.72, t * 0.9], [0.05, t]], 11, { m }));
    for (let j = 0; j < 2; j++) bead(j === 0 && up ? split + 0.055 : h / 2 - bar - (2 - j) * t - (j ? 0 : 0.01), "azure");
    for (let j = 0; j < 5; j++) bead(j < low ? split - 0.055 - (j + 1) * t : -h / 2 + bar + (4 - j) * t, "coral");
  });
}

/** A roof that falls to all four sides, `r` from its middle to the eaves, whose corners are swung up. The eaves lie at y = 0. */
export function pavilion(k: Kit, r: number, h: number, lift: number, n: number) {
  k.at(0, -0.1, 0, () => k.box(r * 1.72, 0.12, r * 1.72, { m: "crimson", b: 0 }));
  const top = r * 0.12, at = (u: number, t: number): V3 => { const q = top + (r - top) * t; return [u * q, h * Math.max(0, 1 - t) ** 1.55 + lift * Math.abs(u) ** 3 * t * t, q]; };
  k.sides(0, 0, (_, side) => {
    if (side !== 2) for (let i = 0; i < n; i++) {
      const u = (i / (n - 1)) * 2 - 1;
      k.tube([0, 0.3, 0.62, 1].map((t) => at(u, t)), (top / n) * 1.3, { m: "tile", sides: 6, r2: (r / n) * 1.18 });
      k.at(...at(u, 1), () => k.turn(90, 0, 0, () => k.drum((r / n) * 1.12, 0.05, 7, { m: "gold", b: 0 })));
    }
    k.tube([0, 0.3, 0.6, 0.85, 1, 1.12].map((t): V3 => { const [x, y, z] = at(1, t); return [x, y + 0.09 + (t > 1 ? 0.16 : 0), z]; }), 0.1, { m: "coral", sides: 6, r2: 0.05, soft: true });
  });
  bulbs(k, [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => { const [x, y, z] = at(u * 0.96, 1); return [x, y - 0.17, z] as const; }), 0.05);
  k.at(0, h - 0.02, 0, () => (k.lathe([[0.3, 0], [0.32, 0.08], [0.14, 0.18], [0.24, 0.34], [0.12, 0.5], [0.05, 0.62], [0, 0.95]], 10, { m: "gold" })));
}

/** One of the towers, its foot at the origin. */
function tower(k: Kit, side: 1 | -1) {
  const top = 4.35;
  k.box(HALF * 2 + 0.24, 0.42, HALF * 2 + 0.2, { m: "granite", b: 0.04 });
  k.at(0, 0.4, 0, () => k.box(HALF * 2, top - 0.4, HALF * 2, { m: "wall", b: 0.02 }));
  // Corners of pale stone, long and short in turn.
  k.pair(() => { for (let i = 0; i < 9; i++) k.at(HALF - (i % 2 ? 0.19 : 0.27), 0.42 + i * 0.425, HALF - 0.2, () => k.box(i % 2 ? 0.44 : 0.6, 0.39, 0.46, { m: "granite", b: 0.03 })); });
  k.at(0, top - 0.14, 0, () => (k.box(HALF * 2 + 0.16, 0.14, HALF * 2 + 0.16, { m: "granite", b: 0.03 }), k.at(0, 0.12, 0, () => k.box(HALF * 2 + 0.4, 0.2, HALF * 2 + 0.4, { m: "granite", b: 0.04 }))));
  // Battlements, as befits a god of city walls.
  k.at(0, top + 0.17, 0, () => {
    k.at(0, 0, HALF + 0.05, () => k.row(5, HALF * 2 - 0.16, () => (k.box(0.42, 0.44, 0.24, { m: "wall", b: 0.02 }), k.at(0, 0.42, 0, () => k.box(0.5, 0.09, 0.32, { m: "granite", b: 0.02 })))));
    k.pair(() => k.at(HALF + 0.04, 0, 0.2, () => k.turn(0, 90, 0, () => k.row(3, 1.7, () => (k.box(0.42, 0.44, 0.24, { m: "wall", b: 0.02 }), k.at(0, 0.42, 0, () => k.box(0.5, 0.09, 0.32, { m: "granite", b: 0.02 })))))));
    // The belfry, lit from within.
    k.at(0, 0, -0.95, () => k.box(2.1, 2.1, 0.1, { m: "hall", b: 0 }));
    bulbs(k, [[-0.75, 1.6, 0.75], [0.75, 1.6, 0.75], [-0.75, 0.62, 0.95], [0.75, 0.62, 0.95]], 0.07);
    for (const x of [-1.05, 1.05]) for (const z of [-0.95, 0.85]) k.at(x, 0, z, () => k.drum(0.11, 2.15, 9, { m: "red" }));
    k.at(0, 1.72, 0.85, () => beam(k, 2.5, 0.32, "blue", "teal"));
    k.at(0, 2.02, 0.86, () => k.row(5, 2.2, (i) => k.scale(0.8, 0.8, 0.8, () => bracket(k, i % 2 ? "blue" : "green"))));
    if (side < 0) k.moving("bell", () => k.at(0, 1.78, 0.3, () => k.bell(0.62, { m: "sun", clapper: "jade" })));
    else k.at(0, 0.98, 0.35, () => k.turn(80, 0, 0, () => k.at(0, -0.42, 0, () => {
      k.lathe([[0.5, 0], [0.62, 0.2], [0.65, 0.42], [0.62, 0.64], [0.5, 0.84]], 22, { m: "coral" });
      k.at(0, 0.83, 0, () => (k.drum(0.54, 0.04, 22, { m: "letters", b: 0.01 }), k.at(0, 0.04, 0, () => k.around(3, 0.17, () => (k.drum(0.1, 0.015, 12, { m: "coral", b: 0 }), k.tube([[0.04, 0.004, 0.04], [0.19, 0.004, 0.02], [0.26, 0.004, -0.1]], 0.05, { m: "coral", sides: 4, r2: 0.01 }))))));
      k.around(16, 0.57, () => k.at(0, 0.74, 0, () => k.ball(0.04, 6, { m: "gold" })));
    })));
    k.at(0, 2.5, 0, () => pavilion(k, 1.8, 1.5, 0.52, 13));
  });
  // 虎頭牌: a board as tall as two men, with a tiger to guard it, and what is done here: 夜巡, the rounds of the night.
  k.at(0, 0.62, HALF + 0.06, () => {
    k.box(1.18, 2.62, 0.14, { m: "gold", b: 0.05 });
    k.at(0, 0.09, 0.04, () => k.box(1.0, 2.44, 0.14, { m: "crimson", b: 0.03 }));
    k.at(0, 1.02, 0.13, () => k.scale(side, 1, 1, () => script(k, "夜巡", 0.74, "letters", { down: true, gap: 1.16 })));
    k.at(0, 2.62, 0.12, () => tiger(k, 0.6));
  });
  // Torches in iron hands.
  k.pair(() => k.at(HALF - 0.36, 2.35, HALF + 0.02, () => {
    k.tube([[0, 0, 0], [0, -0.02, 0.2], [0, 0.22, 0.3]], 0.045, { m: "gold", sides: 5 });
    k.at(0, 0.2, 0.3, () => (k.lathe([[0.05, 0], [0.13, 0.16], [0.15, 0.24], [0.1, 0.24]], 9, { m: "jade" }), k.at(0, 0.2, 0, () => (k.lathe([[0.1, 0], [0.13, 0.12], [0.07, 0.32], [0, 0.52]], 7, { m: "flame" }), k.at(0.03, 0.02, 0.07, () => k.lathe([[0.05, 0], [0.06, 0.08], [0, 0.28]], 6, { m: "bulb" }))))));
  }));
}

/** 城隍爺 on his throne: one can just see him through the open door, in red, with the wings of his hat on either side, and a lamp for everybody who ever asked. */
function altar(k: Kit, w: number) {
  k.at(0, 0, -0.36, () => k.box(w + 0.3, 3.2, 0.06, { m: "crimson", b: 0 }));
  k.at(0, 1.95, -0.3, () => k.turn(90, 0, 0, () => (k.drum(0.8, 0.02, 26, { m: "throne", b: 0 }), k.hoop(0.84, 0.05, { m: "gold", seg: 26, sides: 5 }), k.around(16, 0.7, () => k.ball(0.045, 6, { m: "hall" })))));
  k.pair(() => k.at(1.2, 0.9, -0.3, () => { for (let i = 0; i < 24; i++) k.at((i % 3) * 0.17 - 0.17, Math.floor(i / 3) * 0.25, 0, () => k.box(0.085, 0.13, 0.05, { m: "hall", b: 0 })); }));
  k.box(1.9, 0.92, 0.36, { m: "throne", b: 0.03 });
  k.at(0, 0.88, 0.02, () => k.box(2.04, 0.1, 0.44, { m: "gold", b: 0.02 }));
  k.row(5, 1.5, (i) => k.at(0, 0.3, 0.19, () => k.box(0.24, 0.42, 0.03, { m: i % 2 ? "gold" : "crimson", b: 0 })));
  k.at(0, 0.98, 0, () => {
    k.lathe([[0.5, 0], [0.48, 0.3], [0.34, 0.72], [0.2, 0.92]], 14, { m: "throne" });
    k.at(0, 0.4, 0.12, () => k.scale(1, 0.8, 0.6, () => k.hoop(0.4, 0.05, { m: "gold", seg: 18, sides: 5 })));
    k.at(0, 0.18, 0.4, () => k.scale(1, 1.6, 0.4, () => k.ball(0.13, 10, { m: "gold" })));
    k.at(0, 0.84, 0.04, () => k.ball(0.27, 14, { m: "hall" }));
    k.at(0, 0.72, 0.2, () => k.scale(1, 1.5, 0.5, () => k.ball(0.14, 9, { m: "jade" })));
    k.pair(() => (k.at(0.1, 1.13, 0.27, () => k.box(0.1, 0.03, 0.03, { m: "jade", b: 0 })), k.at(0.1, 1.2, 0.25, () => k.turn(0, 0, 14, () => k.box(0.13, 0.03, 0.03, { m: "jade", b: 0 })))));
    k.at(0, 1.28, 0.02, () => (k.lathe([[0.29, 0], [0.28, 0.12], [0.2, 0.2], [0.2, 0.34], [0, 0.38]], 14, { m: "jade" }), k.lathe([[0.295, 0], [0.295, 0.05]], 14, { m: "gold" }), k.pair(() => k.at(0.44, 0.06, 0, () => k.box(0.42, 0.1, 0.05, { m: "gold", b: 0.03 }))), k.at(0, 0.12, 0.25, () => k.ball(0.06, 8, { m: "hall" }))));
  });
  k.pair(() => k.at(0.8, 0.98, 0.04, () => (k.lathe([[0.1, 0], [0.04, 0.08], [0.05, 0.42]], 7, { m: "gold" }), k.at(0, 0.42, 0, () => k.ball(0.07, 7, { m: "bulb" })))));
}

/** The moon on her clouds between two dragons that would like to play with her. */
function moonrise(k: Kit, y: number, z: number) {
  k.at(0, y, z, () => {
    k.at(0, 0.98, 0, () => k.turn(90, 0, 0, () => (k.lathe([[0.7, -0.1], [0.76, 0], [0.67, 0.12], [0.38, 0.18], [0, 0.2]], 30, { m: "moon" }), k.hoop(0.84, 0.06, { m: "gold", seg: 30, sides: 6 }))));
    // 玉兔, the hare who lives up there and pounds his herbs all night.
    k.at(-0.06, 0.62, 0.2, () => {
      const lump = (x: number, y: number, a: number, b: number, turn = 0) => k.at(x, y, 0, () => k.turn(0, 0, turn, () => k.scale(a, b, 0.05, () => k.at(0, -1, 0, () => k.ball(1, 10, { m: "pink" })))));
      lump(-0.08, 0.2, 0.2, 0.22); lump(0.02, 0.47, 0.13, 0.12); lump(-0.05, 0.68, 0.045, 0.15, 12); lump(0.07, 0.69, 0.045, 0.15, -10); lump(-0.29, 0.13, 0.065, 0.065); lump(0.14, 0.27, 0.13, 0.04, -20);
      k.at(0.33, 0.02, 0, () => (k.scale(1, 1, 0.3, () => k.lathe([[0.1, 0], [0.06, 0.05], [0.14, 0.22], [0.12, 0.22]], 10, { m: "pink" })), k.at(-0.02, 0.16, 0, () => k.turn(0, 0, 10, () => k.box(0.045, 0.36, 0.04, { m: "pink", b: 0.01 })))));
    });
    for (const [x, y, z, r, m] of [[-0.66, -0.02, 0.1, 0.25, "snow"], [0.66, -0.02, 0.1, 0.25, "snow"], [-0.36, -0.1, 0.2, 0.24, "pink"], [0.34, -0.1, 0.2, 0.25, "pink"], [0, -0.14, 0.24, 0.27, "snow"], [-0.98, -0.02, 0.08, 0.17, "pink"], [0.98, -0.02, 0.08, 0.17, "pink"], [-0.8, 0.26, 0, 0.16, "pink"], [0.82, 0.24, 0, 0.16, "pink"]] as const) k.at(x, y, z, () => k.ball(r, 10, { m }));
    k.pair((side) => {
      const wave = (t: number): V3 => [4.3 - t * 2.75, 0.5 + Math.sin(t * 13.4 + 0.4) * 0.34 * (1 - t * 0.2) + t * t * 0.62 + (1 - t) ** 3 * 0.95, 0.1 + Math.cos(t * 13.4) * 0.2];
      dragon(k, wave, [-0.8, 0.12, 0.7], { m: side > 0 ? "azure" : "mint", belt: "carved", fin: side > 0 ? "sun" : "coral", r: 0.2, n: 40, legs: [0.32, 0.36, 0.72, 0.76] });
      for (const [x, s, m] of [[1.75, 0.18, "azure"], [2.6, 0.18, "coral"], [3.5, 0.18, "snow"]] as const) k.at(x, 0, 0.06, () => posy(k, s, m, "sun"));
    });
  });
}

/** Lanterns that sway, red and moon-white in turn: place, radius. */
const HUNG = [[-2.05, 4.55, 1.95, 0.44, "paper"], [2.05, 4.55, 1.95, 0.44, "paper"], [-4.0, 4.55, 2.0, 0.38, "moon"], [4.0, 4.55, 2.0, 0.38, "moon"], [-5.65, 4.55, 2.0, 0.38, "paper"], [5.65, 4.55, 2.0, 0.38, "paper"]] as const;

export const temple: Model = {
  mats: {
    ...paints("gold", "bulb", "letters", "paper", "dark"),
    red: { c: "#6a1a1e", t: T.dark, r: 0.32, s: 0.3 }, crimson: { c: "#4c1220", t: T.wood, r: 0.5, s: 0.25 }, blue: { c: "#26357e", t: T.dark, r: 0.4, s: 0.3 }, teal: { c: "#1f6d86", t: T.dark, r: 0.4, s: 0.3 }, green: { c: "#1f6b56", t: T.dark, r: 0.4, s: 0.3 }, pink: { c: "#8fa6e0", t: T.dark, r: 0.5, s: 0.3 },
    // Pale stone, black lacquer, and silver laid into it.
    granite: { c: "#9aa0a8", t: T.stone, r: 0.8, s: 0.2 }, jade: { c: "#1d1a24", t: T.dark, r: 0.18, s: 0.2 }, carved: { c: "#c3d0e6", t: T.metal, r: 0.32, m: 0.6, s: 0.3 }, wall: { c: "#5b6476", t: T.brick, r: 0.85, s: 0.12 },
    // Tiles as dark as a pond, and porcelain in the colours of the night.
    tile: { c: "#1f5a4c", t: T.tile, r: 0.28, s: 0.16 }, porcelain: { c: "#27408f", t: T.marble, r: 0.28, s: 0.6 }, azure: { c: "#4a86e8", t: T.leaf, r: 0.3, s: 0.3 }, coral: { c: "#d43a38", t: T.marble, r: 0.3, s: 0.4 }, sun: { c: "#ffbe3a", t: T.leaf, r: 0.3, s: 0.3 }, mint: { c: "#34b08e", t: T.leaf, r: 0.3, s: 0.3 }, snow: { c: "#eef0f4", t: T.leaf, r: 0.3, s: 0.3 },
    hall: { c: "#ff9a3c", t: T.glow, r: 0.4, g: 0.85 }, moon: { c: "#a9d4ff", t: T.glow, r: 0.35, g: 1.35 }, throne: { c: "#d8281e", t: T.glow, r: 0.5, g: 0.32 }, flame: { c: "#ff6a1e", t: T.glow, r: 0.3, g: 4 },
  },
  parts: { ...Object.fromEntries(HUNG.map(([x, y, z], i) => [`lantern${i}`, { at: [x, y, z] as V3, axis: [0, 0, 1] as V3, swing: 0.35 }])), bell: { at: [-TOWER, 6.3, 0.1], axis: [1, 0, 0], swing: 0.5 } },
  build(k) {
    // Terrace and steps, with a lantern of stone on either side of them.
    k.at(0, 0, -0.55, () => (k.box(14.4, FLOOR - 0.12, 4.9, { m: "wall", b: 0.03 }), k.at(0, FLOOR - 0.14, 0, () => k.box(14.5, 0.14, 5.1, { m: "granite", b: 0.04 }))));
    k.at(0, 0, 2.55, () => {
      k.stairs(5.6, FLOOR, 1.1, 5, { m: "granite", b: 0.02 });
      k.pair(() => {
        k.at(2.98, 0, 0, () => k.turn(0, -90, 0, () => k.prism([[-0.55, 0], [0.62, 0], [0.62, 0.14], [-0.55, FLOOR + 0.14]], 0.34, { m: "granite", b: 0.03 })));
        k.at(3.5, 0, 0.3, () => {
          k.lathe([[0.34, 0], [0.34, 0.12], [0.2, 0.2], [0.13, 0.32], [0.13, 1.0], [0.3, 1.14], [0.34, 1.24], [0, 1.24]], 8, { m: "granite", from: 22.5 });
          k.at(0, 1.24, 0, () => (k.drum(0.2, 0.42, 8, { m: "moon", b: 0 }), k.around(4, 0.2, () => k.box(0.08, 0.42, 0.08, { m: "granite", b: 0 })), k.at(0, 0.4, 0, () => k.lathe([[0.46, 0.06], [0.44, 0], [0.12, 0.26], [0.08, 0.3], [0.1, 0.4], [0, 0.5]], 8, { m: "granite", from: 22.5 }))));
        });
      });
    });
    k.pair(() => k.at(5.25, FLOOR, 1.86, () => {
      k.row(4, 3.3, () => (k.box(0.2, 0.62, 0.2, { m: "granite", b: 0.02 }), k.at(0, 0.62, 0, () => k.ball(0.11, 8, { m: "granite" }))));
      for (const y of [0.06, 0.42]) k.at(0, y, 0, () => k.box(3.3, 0.1, 0.13, { m: "granite", b: 0.02 }));
      k.row(3, 2.2, () => k.at(0, 0.14, 0, () => k.box(0.86, 0.28, 0.07, { m: "jade", b: 0.02 })));
    }));

    // The wall behind the porch, and the great door, which is never shut: he is at home to everybody.
    const DOOR = 3.0, side = OUTER + 0.65 - DOOR / 2;
    k.pair(() => k.at(DOOR / 2 + side / 2, FLOOR, WALL - 1.1, () => (k.box(side, 1.0, 2, { m: "granite", b: 0.03 }), k.at(0, 0.98, 0, () => k.box(side, 5, 1.9, { m: "wall", b: 0 })))));
    k.at(0, FLOOR + 3.2, WALL - 1.1, () => k.box(DOOR + 0.1, 2.8, 1.9, { m: "wall", b: 0 }));
    k.at(0, FLOOR, WALL, () => {
      gate(k, DOOR, 3.15, true);
      k.at(0, 0, -1.2, () => altar(k, DOOR));
      k.pair((s) => {
        // Doors of paper with a light behind them.
        k.at(4.35, 0, 0.02, () => {
          for (const x of [-0.98, 0.98]) k.at(x, 0, 0.06, () => k.box(0.26, 2.75, 0.3, { m: "granite", b: 0.03 }));
          k.box(1.72, 2.7, 0.05, { m: "hall", b: 0 });
          k.row(5, 1.68, (i) => k.box(i % 2 ? 0.05 : 0.1, 2.7, 0.16, { m: "jade", b: 0 }));
          k.box(1.72, 0.85, 0.12, { m: "red", b: 0 });
          for (const y of [0.85, 1.3, 1.75, 2.2, 2.62]) k.at(0, y, 0, () => k.box(1.76, 0.06, 0.15, { m: "jade", b: 0 }));
          k.pair(() => k.at(0.42, 0.2, 0.07, () => k.box(0.6, 0.46, 0.03, { m: "gold", b: 0 })));
        });
        k.at(6.05, 1.95, 0.02, () => lattice(k, 0.55));
        bulbs(k, [[3.2, 3.2, 0.5], [5.35, 3.2, 0.5], [6.6, 3.2, 0.5]], 0.07);
        k.at(4.35, 2.84, 0.26, () => k.turn(8, 0, 0, () => (k.box(1.5, 0.5, 0.1, { m: "gold", b: 0.03 }), k.at(0, 0.06, 0.04, () => k.box(1.36, 0.38, 0.08, { m: "jade", b: 0 })), k.at(0, 0.25, 0.1, () => k.scale(s, 1, 1, () => script(k, "平安", 0.32, "letters", { gap: 1.6 }))))));
      });
    });

    // Columns of black lacquer with dragons of silver wound about them: two that carry the middle, one at the end of either wing.
    const span = OUTER - INNER;
    k.pair((s) => {
      k.at(INNER, FLOOR, PORCH, () => k.turn(0, s > 0 ? 0 : 20, 0, () => dragonColumn(k, TALL - FLOOR, 3, 5.6)));
      k.at(OUTER, FLOOR, PORCH, () => dragonColumn(k, LOW - FLOOR, 2, 4.9));
      k.at(INNER + span / 2 + 0.1, LOW - 0.35, PORCH, () => beam(k, span - 0.2, 0.46, "blue", "teal"));
      for (const [x, q] of [[INNER, 1], [OUTER, -1]] as const) k.at(x + q * 0.3, LOW - 0.35, PORCH + 0.05, () => k.scale(q, 1, 1, () => (k.prism([[0, 0], [0, -0.6], [0.2, -0.52], [0.34, -0.26], [0.8, -0.1], [0.8, 0]], 0.12, { m: "green", b: 0.02 }), k.tube([[0.02, -0.62, 0.07], [0.22, -0.52, 0.07], [0.36, -0.26, 0.07], [0.8, -0.1, 0.07]], 0.04, { m: "gold", sides: 5 }))));
      k.at(INNER + span / 2 + 0.22, LOW + 0.12, PORCH, () => {
        k.box(span + 0.36, 0.1, 0.4, { m: "gold", b: 0.02 });
        k.at(0, 0.1, 0, () => k.row(8, span - 0.1, (i) => k.scale(0.85, 0.85, 0.85, () => bracket(k, i % 2 ? "blue" : "green"))));
        k.at(0, 0.1, -0.14, () => k.box(span + 0.3, 0.6, 0.04, { m: "hall", b: 0 }));
        k.at(0, 0.1, -0.27, () => k.box(span + 0.3, 0.9, 0.2, { m: "crimson", b: 0 }));
      });
    });

    // Over the door: 你來了, for he has been expecting you, and the abacus with a light behind it.
    k.at(0, 3.68, 0.76, () => k.turn(9, 0, 0, () => {
      k.box(2.5, 0.8, 0.12, { m: "gold", b: 0.045 });
      k.at(0, 0.08, 0.04, () => k.box(2.3, 0.64, 0.12, { m: "jade", b: 0.02 }));
      k.at(0, 0.4, 0.12, () => script(k, "你來了", 0.5, "letters", { gap: 1.36 }));
    }));
    k.at(0, 3.75, 0.5, () => k.box(2 * INNER - 0.5, 2.6, 0.14, { m: "crimson", b: 0 }));
    k.at(0, 4.5, 0.6, () => k.box(2 * INNER - 0.9, 1.26, 0.06, { m: "hall", b: 0 }));
    k.at(0, 5.12, 1.36, () => abacus(k, 2 * INNER - 0.72, 1.42));
    k.pair(() => { for (const y of [4.75, 5.65]) k.at(INNER - 0.5, y, 0.95, () => k.box(0.12, 0.12, 0.8, { m: "carved", b: 0.02 })); });

    // The storey above, with his name on it.
    k.at(0, TALL - 0.02, PORCH, () => beam(k, 2 * INNER + 0.5, 0.44, "teal", "blue"));
    k.at(0, 5.9, -0.45, () => {
      k.box(2 * INNER + 0.5, 2.7, 2.2, { m: "crimson", b: 0 });
      k.pair(() => k.at(2.72, 0.42, 1.12, () => { k.box(0.92, 0.94, 0.06, { m: "hall", b: 0 }); for (const x of [-0.3, 0, 0.3]) k.at(x, 0, 0.05, () => k.box(0.05, 0.94, 0.05, { m: "jade", b: 0 })); for (const y of [0.28, 0.62]) k.at(0, y, 0.05, () => k.box(0.92, 0.05, 0.05, { m: "jade", b: 0 })); }));
      k.at(0, 1.42, 1.2, () => (beam(k, 2 * INNER + 0.5, 0.2, "blue", "red"), k.at(0, 0.2, 0, () => k.row(13, 2 * INNER + 0.2, (i) => bracket(k, i % 2 ? "green" : "blue")))));
    });
    k.at(0, 6.06, 1.32, () => k.turn(13, 0, 0, () => {
      k.box(3.95, 1.24, 0.16, { m: "gold", b: 0.06 });
      k.at(0, 0.1, 0.05, () => k.box(3.7, 1.04, 0.14, { m: "jade", b: 0.02 }));
      k.at(0, 0.62, 0.15, () => script(k, "城隍廟", 0.84, "letters", { gap: 1.34, bold: 0.095 }));
      k.pair(() => { for (const y of [0.04, 1.2]) k.at(1.95, y, 0.05, () => posy(k, 0.15, "azure", "sun")); });
    }));

    // Roofs: the wings lie low against the middle, which spreads its own above them.
    for (const [a, b] of [[-1, -0.455], [0.455, 1]] as const) tiled(k, WING, 7, a, b);
    k.pair(() => {
      verge(k, WING, 0.985);
      k.at(5.2, WING.y - 0.12, WING.z, () => (k.box(3.9, 0.42, 0.36, { m: "porcelain", b: 0 }), k.at(0, 0.4, 0, () => k.box(4.0, 0.12, 0.5, { m: "tile", b: 0.04 })), k.row(5, 3.1, (i) => k.at(0, 0.06, 0.2, () => posy(k, 0.13, i % 2 ? "azure" : "coral", "sun")))));
      bulbs(k, Array.from({ length: 9 }, (_, i) => [3.5 + i * 0.43, WING.y + 0.48, WING.z + 0.1] as const), 0.045);
      k.at(0, 0, WING.z - 0.5, () => k.prism([[3.3, 4.4], [7.1, 4.4], [7.1, 6.4], [3.3, 6.4]], 0.6, { m: "crimson", b: 0 }));
    });
    tiled(k, HIGH, 7);
    k.pair(() => verge(k, HIGH, 0.965));
    k.at(0, 0, HIGH.z - 0.35, () => k.prism([[-3.9, 7.7], [3.9, 7.7], [3.9, 9.4], [-3.9, 9.4]], 0.5, { m: "crimson", b: 0 }));
    swallowtail(k, { half: 4.3, y: HIGH.y - 0.05, z: HIGH.z, h: 0.78, lift: 1.35, reach: 0.5 });
    moonrise(k, HIGH.y + 0.78, HIGH.z);
    for (const [s, from, to, n] of [[HIGH, -0.97, 0.97, 25], [WING, 0.48, 0.97, 10], [WING, -0.97, -0.48, 10]] as const) bulbs(k, Array.from({ length: n }, (_, i) => { const [x, y, z] = on(s, from + ((to - from) * i) / (n - 1), 1); return [x, y - 0.17, z + 0.02] as const; }), 0.058);

    k.pair((s) => k.at(TOWER, 0, -0.2, () => tower(k, s)));
    HUNG.forEach(([x, y, z, r, m], i) => k.moving(`lantern${i}`, () => k.at(x, y, z, () => lantern(k, r, { drop: 0.1, seg: 16, m, ribs: m === "moon" ? "blue" : "crimson" }))));
  },
};
