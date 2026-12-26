/** 廟: the temple the square belongs to. Two tiers of swallowtail roofs, porcelain dragons on the ridge, a porch of stone dragons under it. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V2, V3 } from "@leeabc/engine/kit";
import { aim, bulbs, lantern, paints, script } from "./street.ts";

/** Floor of the porch, line of the columns, face of the wall, half the width between the outer and the inner columns, height of the beams, width of the great door. */
export const FLOOR = 0.75, PORCH = 1.35, WALL = -0.25, SIDE = 8.3, INNER = 3.1, BEAM = 4.35, DOOR = 2.7;

/** Half a roof that steepens towards its ridge and lifts its corners like wings. */
export interface Sweep {
  /** Width at the eaves, how far it reaches out and falls, and how much the corners rise. */
  w: number; run: number; drop: number; lift: number;
  /** Height and depth of the ridge. */
  y: number; z: number;
}
/** A place on a roof: u from -1 to 1 along it, v from 0 at the ridge to 1 at the eaves. */
export const on = (s: Sweep, u: number, v: number): V3 => [u * (s.w / 2) * (0.965 + 0.035 * v), s.y - s.drop * v * (1.42 - 0.42 * v) + s.lift * Math.abs(u) ** 3.4 * (0.45 + 0.55 * v * v), s.z + s.run * v];
/** Builds `f` on a roof with x along it and z running down it. */
export const upon = (k: Kit, s: Sweep, u: number, v: number, f: () => void) => {
  const e = 0.01, p = on(s, u, v), a = on(s, u - e, v), b = on(s, u + e, v), c = on(s, u, v - e), d = on(s, u, v + e);
  k.at(...p, () => k.turn((Math.atan2(c[1] - d[1], d[2] - c[2]) * 180) / Math.PI, 0, (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, f));
};
/** Lays the tiles: broad pans below, a round tile over every joint, a disc at the end of each row and a painted soffit. */
export function tiled(k: Kit, s: Sweep, rows: number, from = -1, to = 1) {
  const cols = Math.round((s.w * (to - from)) / 2 / 0.31), at = (i: number) => from + ((to - from) * i) / cols, long = Math.hypot(s.run, s.drop) / rows;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i += 2) upon(k, s, (at(i) + at(Math.min(cols, i + 2))) / 2, (j + 0.5) / rows, () => k.at(0, -0.05, 0, () => k.turn(-2, 0, 0, () => k.box(((s.w * (to - from)) / 2 / cols) * Math.min(2, cols - i) + 0.02, 0.05, long * 1.12, { m: "tile", b: 0 }))));
    for (let i = 0; i <= cols; i++) {
      const a = on(s, at(i), j / rows), b = on(s, at(i), (j + 1.08) / rows);
      k.tube([[a[0], a[1] + 0.045, a[2]], [b[0], b[1] + 0.06, b[2]]], 0.088, { m: "tile", sides: 6, r2: 0.105 });
    }
  }
  for (let i = 0; i <= cols; i++) {
    const [x, y, z] = on(s, at(i), 1.02);
    k.at(x, y + 0.05, z, () => k.turn(90, 0, 0, () => k.drum(0.125, 0.06, 8, { m: "gold", b: 0 })));
    if (i < cols) k.at(...on(s, at(i + 0.5), 1.02), () => k.at(0, -0.02, 0, () => k.prism([[-0.12, 0.02], [0, -0.16], [0.12, 0.02]], 0.05, { m: "green", b: 0 })));
  }
  // Rafters and boards underneath.
  for (let i = 0; i < cols; i++) upon(k, s, at(i + 0.5), 0.8, () => k.at(0, -0.24, 0, () => k.box(0.12, 0.13, s.run * 0.42, { m: i % 2 ? "red" : "crimson", b: 0 })));
  for (let i = 0; i < cols; i += 4) upon(k, s, at(Math.min(cols, i + 2)), 0.72, () => k.at(0, -0.12, 0, () => k.box((((s.w * (to - from)) / 2) * 4) / cols, 0.05, s.run * 0.62, { m: "crimson", b: 0 })));
}

/** One of the coloured shards that everything on a roof is covered with. */
const SHARDS = ["azure", "coral", "sun", "mint", "snow"] as const;
/** A posy of porcelain petals. */
export const posy = (k: Kit, r: number, m: string, heart = "sun") => (k.leaves(r, 22, { m, size: r * 0.9 }), k.at(0, r, 0, () => k.at(0, -r * 0.2, r * 0.75, () => k.ball(r * 0.28, 6, { m: heart }))));

export interface Ridge { half: number; y: number; z: number; h: number; lift: number; reach: number; from?: number }
/** Height of the ridge's foot at x; past `half` it runs on into the tail. */
export const crest = (r: Ridge, x: number) => r.y + r.lift * (Math.abs(x) / (r.half + r.reach)) ** 3.6;
/** 燕尾脊: a wall of coloured panels along the top of a roof whose ends rise, narrow and part like the tail of a swallow. */
export function swallowtail(k: Kit, r: Ridge) {
  const n = 26, end = r.half + r.reach, tall = (x: number) => r.h * (1 - 0.62 * Math.max(0, (Math.abs(x) - r.half * 0.7) / (end - r.half * 0.7)) ** 1.2);
  const from = r.from ?? 0, xs = Array.from({ length: n + 1 }, (_, i) => from + (end * 0.93 - from) * (i / n));
  k.at(0, 0, r.z, () => k.pair(() => {
    for (let i = 0; i < n; i++) {
      const a = xs[i]!, b = xs[i + 1]!, A = crest(r, a), B = crest(r, b), ha = tall(a), hb = tall(b), band = i % 6 === 5;
      k.prism([[a, A], [b, B], [b, B + hb], [a, A + ha]], 0.34, { m: band ? "coral" : "porcelain", b: 0 });
      if (ha > r.h * 0.6 && i % 6 === 2) for (const [s, m] of [[0, "coral"], [-1, "azure"], [1, "mint"]] as const) k.at((a + b) / 2 + s * (b - a) * 0.95, (A + B) / 2 + ha * 0.24, 0.16, () => posy(k, ha * (s ? 0.17 : 0.24), m, s ? "snow" : "sun"));
      if (band) k.prism([[a - 0.01, A], [b + 0.01, B], [b + 0.01, B + hb], [a - 0.01, A + ha]], 0.42, { m: "gold", b: 0 });
    }
    const line = (up: number, out: number) => xs.filter((_, i) => i % 2 === 0).map((x) => [x, crest(r, x) + tall(x) * up, out] as const);
    k.tube(line(0, 0.13), 0.1, { m: "tile", sides: 6, r2: 0.06 });
    k.tube(line(1, 0.15), 0.075, { m: "gold", sides: 6, r2: 0.04 });
    k.tube(line(1, 0), 0.17, { m: "tile", sides: 7, r2: 0.09 });
    // Lights along the crest draw the line of the roof into the night.
    bulbs(k, xs.filter((_, i) => i % 2 === 1).map((x) => [x, crest(r, x) + tall(x) + 0.2, 0.12] as const), 0.045);
    // The tail parts into two points: one goes on outwards, the other stands up.
    const X = end * 0.86, foot = crest(r, X), t = tall(X), y = crest(r, end) - foot;
    for (const [z, m, a, b, c] of [[0.09, "coral", [end - X, y + t * 0.3], [end - X + 0.42, y + r.lift * 0.26 + t * 0.35], [end - X + 0.95, y + r.lift * 0.62 + t * 0.55]], [-0.09, "tile", [(end - X) * 0.8, y * 0.72 + t * 0.95], [end - X + 0.16, y + t + r.lift * 0.26], [end - X + 0.56, y + t + r.lift * 0.8]]] as const) k.at(X, foot, 0, () => {
      k.tube([[-0.5, crest(r, X - 0.5) - foot + t * 0.55, z * 0.4], [0, t * 0.55, z * 0.6], [a[0], a[1], z], [b[0], b[1], z * 1.7], [c[0], c[1], z * 2.4]], 0.19, { m, sides: 6, r2: 0.02 });
    });
  }));
}
/** The band that runs down the edge of a roof and curls up where it ends, with a little stage of figures on it. */
export function verge(k: Kit, s: Sweep, u: number) {
  const n = 9;
  for (let i = 0; i < n; i++) upon(k, s, u, (i + 0.5) / n, () => (k.box(0.34, 0.22, (Math.hypot(s.run, s.drop) / n) * 1.12, { m: i % 3 === 1 ? "porcelain" : "coral", b: 0 }), k.at(0, 0.2, 0, () => k.box(0.42, 0.08, (Math.hypot(s.run, s.drop) / n) * 1.12, { m: "tile", b: 0 }))));
  const [x, y, z] = on(s, u, 1);
  k.at(x, y + 0.1, z - 0.1, () => {
    k.tube([[0, 0.1, -0.2], [0, 0.18, 0.15], [0, 0.42, 0.36], [0, 0.8, 0.4]], 0.15, { m: "coral", sides: 6, r2: 0.03 });
    k.at(0, 0.24, -0.42, () => {
      k.box(0.62, 0.14, 0.6, { m: "gold", b: 0.02 });
      [-0.18, 0.02, 0.2].forEach((q, i) => k.at(q, 0.14, i % 2 ? 0.12 : 0.02, () => (k.lathe([[0.1, 0], [0.12, 0.16], [0.05, 0.34]], 6, { m: SHARDS[i]! }), k.at(0, 0.32, 0, () => k.ball(0.07, 6, { m: "snow" })))));
    });
  });
}

export interface Hide { m: string; belt?: string; fin?: string; head?: string; r: number; n: number; legs?: readonly number[] }
/** A dragon along a path from the tip of its tail to its neck: a scale to every step, a comb of spines, claws, and a head that looks along `gaze`. */
export function dragon(k: Kit, way: (t: number) => V3, gaze: V3, o: Hide) {
  const { r, n, m, belt = m, fin = m, head = m } = o, girth = (t: number) => r * (0.22 + 0.78 * Math.min(1, Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) * 1.15)) * (1 - 0.18 * Math.max(0, t - 0.85) * 6);
  for (let i = 0; i < n; i++) {
    const t = i / n, a = way(t), b = way((i + 1.25) / n);
    k.tube([a, b], girth(t) * 1.16, { m: i % 3 ? m : belt, sides: 7, r2: girth(t) * 0.88 });
    if (fin !== m && i % 2) k.at(b[0], b[1] + girth(t) * 0.5, b[2], () => aim(k, [(b[0] - a[0]) * -0.7, Math.abs(b[0] - a[0]) + 0.05, 0], () => k.lathe([[girth(t) * 0.55, 0], [0, girth(t) * 1.75]], 4, { m: fin })));
  }
  for (const [i, t] of (o.legs ?? []).entries()) {
    const [x, y, z] = way(t), s = i % 2 ? 1 : -1;
    k.tube([[x, y, z], [x + s * r * 1.6, y - r * 0.9, z + r * 1.4], [x + s * r * 2.3, y - r * 2.1, z + r * 1.3]], r * 0.42, { m, sides: 5, r2: r * 0.26 });
    for (const q of [-0.5, 0, 0.5]) k.at(x + s * r * 2.3, y - r * 2.1, z + r * 1.3, () => aim(k, [s * 0.7 + q, -0.5, 0.7 - Math.abs(q)], () => k.lathe([[r * 0.2, 0], [0, r * 0.95]], 4, { m: fin })));
  }
  const at = way(1);
  k.at(...at, () => k.turn(0, (Math.atan2(gaze[0], gaze[2]) * 180) / Math.PI, 0, () => k.turn((-Math.asin(gaze[1] / Math.hypot(...gaze)) * 180) / Math.PI, 0, 0, () => k.scale(r * 1.25, r * 1.25, r * 1.25, () => {
    // A skull along +z: brow, snout with a curled nose, an open jaw, horns swept back, a mane like flames.
    k.at(0, -0.95, 0.35, () => k.ball(1.15, 10, { m: head, squash: 0.9 }));
    k.at(0, -0.3, 1.5, () => k.box(1.35, 0.85, 1.7, { m: head, b: 0.28 }));
    k.at(0, 0.28, 2.1, () => k.scale(1.3, 1, 1, () => k.ball(0.42, 7, { m: fin })));
    k.at(0, -0.85, 1.15, () => k.turn(20, 0, 0, () => (k.box(1.05, 0.34, 1.9, { m: head, b: 0.12 }), k.at(0, 0.3, 0.15, () => k.box(0.62, 0.12, 1.3, { m: "coral", b: 0 })))));
    k.pair(() => {
      k.at(0.68, 0.4, 0.95, () => (k.ball(0.36, 8, { m: "snow" }), k.at(0.12, 0.2, 0.24, () => k.ball(0.17, 6, { m: "dark" }))));
      k.tube([[0.5, 0.7, 0.2], [0.8, 1.5, -0.5], [0.75, 1.9, -1.4], [1.05, 2.5, -1.9]], 0.24, { m: "gold", sides: 5, r2: 0.06 });
      k.tube([[0.6, 0.1, 2.2], [1.5, 0.5, 2.7], [2.0, 0, 3.3], [2.6, 0.5, 3.5]], 0.1, { m: "gold", sides: 4, r2: 0.03 });
      for (let i = 0; i < 4; i++) k.at(0.75, 0.55 - i * 0.55, -0.1, () => aim(k, [0.9, 0.9 - i * 0.55, -1], () => k.lathe([[0.36, 0], [0.26, 0.7], [0, 1.9]], 5, { m: fin })));
    });
  }))));
}

/** A phoenix facing +x, its tail spread behind it. */
export function phoenix(k: Kit, m: string) {
  k.at(0, 0.12, 0, () => k.scale(1.35, 1, 0.9, () => k.ball(0.15, 8, { m })));
  k.tube([[0.12, 0.3, 0], [0.26, 0.46, 0.02], [0.24, 0.62, 0.04], [0.34, 0.68, 0.06]], 0.08, { m, sides: 6, r2: 0.05 });
  k.at(0.4, 0.68, 0.06, () => aim(k, [1, -0.15, 0.1], () => k.lathe([[0.045, 0], [0, 0.16]], 4, { m: "gold" })));
  k.at(0.3, 0.72, 0.06, () => aim(k, [-0.5, 1, 0], () => k.lathe([[0.05, 0], [0, 0.2]], 4, { m: "coral" })));
  for (let i = 0; i < 6; i++) k.at(-0.12, 0.26, -0.02 + i * 0.012, () => k.turn(0, 0, 18 + i * 17, () => {
    k.prism([[-0.035, 0], [0.035, 0], [0.1, 0.66], [0, 0.8], [-0.1, 0.66]], 0.03, { m: i % 2 ? "coral" : m, b: 0 });
    k.at(0, 0.6, 0.02, () => k.ball(0.055, 5, { m: "sun" }));
  }));
  k.pair(() => k.at(0, 0.28, 0.12, () => k.turn(-35, 0, 30, () => k.prism([[-0.12, 0], [0.12, 0], [0.02, 0.42], [-0.2, 0.36]], 0.03, { m: "snow", b: 0 }))));
}
/** 雙龍搶珠 on the upper ridge, with a pagoda between them. */
export function skyline(k: Kit, y: number, z: number) {
  k.at(0, y, z, () => {
    // Seven little storeys, each with its own turned-up eaves.
    for (let i = 0; i < 4; i++) k.at(0, i * 0.4, 0, () => {
      const r = 0.44 - i * 0.075;
      k.drum(r * 0.72, 0.28, 6, { m: i % 2 ? "sun" : "snow", b: 0 });
      k.around(6, r * 0.64, () => k.at(0, 0.05, 0, () => k.box(r * 0.3, 0.17, 0.05, { m: "warm", b: 0 })), 30);
      k.at(0, 0.27, 0, () => k.lathe([[r * 1.42, 0.05], [r * 1.1, 0.02], [r * 0.62, 0.15]], 6, { m: "tile" }));
      k.around(6, r * 1.36, () => k.at(0, 0.3, 0, () => k.lathe([[0.045, 0], [0, 0.14]], 4, { m: "gold" })));
    });
    k.at(0, 1.62, 0, () => k.lathe([[0.16, 0], [0.06, 0.08], [0.15, 0.2], [0.05, 0.32], [0.09, 0.4], [0, 0.72]], 8, { m: "gold" }));
    k.at(0, 1.86, 0, () => k.ball(0.17, 10, { m: "pearl" }));
    k.pair((side) => {
      const wave = (t: number): V3 => [4.1 - t * 2.85, 0.5 + Math.sin(t * 14.6 + 0.2) * 0.36 * (1 - t * 0.2) + t * t * 0.7 + (1 - t) ** 3 * 0.75, 0.1 + Math.cos(t * 14.6) * 0.2];
      dragon(k, wave, [-0.75, 0.1, 0.75], { m: side > 0 ? "mint" : "azure", belt: "sun", fin: side > 0 ? "coral" : "sun", r: 0.2, n: 42, legs: [0.32, 0.36, 0.72, 0.76] });
      // A tuft at the tip of the tail; flames and clouds under their bellies.
      for (const a of [-40, 0, 40]) k.at(...wave(0), () => k.turn(0, 0, -30 + a, () => k.lathe([[0.03, 0], [0.09, 0.16], [0, 0.42]], 4, { m: "coral" })));
      for (const [x, s, m] of [[1.5, 0.2, "coral"], [2.35, 0.17, "snow"], [3.2, 0.2, "coral"], [4.0, 0.16, "sun"]] as const) k.at(x, 0, 0.06, () => posy(k, s, m, "snow"));
    });
  });
}

/** One arm of the brackets that carry the eaves: painted blocks, each layer reaching further out. */
export function bracket(k: Kit, tint: string) {
  const other = tint === "blue" ? "teal" : "blue";
  for (let i = 0; i < 3; i++) k.at(0, i * 0.19, i * 0.2, () => {
    k.box(0.3 + i * 0.16, 0.1, 0.16, { m: i % 2 ? other : tint, b: 0 });
    k.at(0, 0, 0.12, () => k.box(0.12, 0.13, 0.46, { m: i % 2 ? "red" : "gold", b: 0 }));
    k.pair(() => k.at(0.12 + i * 0.08, 0.1, 0, () => k.box(0.1, 0.08, 0.16, { m: "gold", b: 0 })));
  });
}
/** A painted beam from post to post: gold edges, a picture in the middle, knots of colour at the ends. */
export function beam(k: Kit, w: number, h: number, base: string, field: string) {
  k.box(w, h, 0.34, { m: base, b: 0.02 });
  k.at(0, 0, 0.17, () => {
    for (const y of [0.03, h - 0.08]) k.at(0, y, 0, () => k.box(w, 0.05, 0.05, { m: "gold", b: 0 }));
    k.at(0, h * 0.18, 0.01, () => (k.box(w * 0.46, h * 0.64, 0.03, { m: "gold", b: 0 }), k.at(0, h * 0.05, 0.02, () => k.box(w * 0.44, h * 0.54, 0.03, { m: field, b: 0 }))));
    k.row(5, w * 0.34, (i) => k.at(0, h * 0.3, 0.05, () => k.ball(h * 0.15, 6, { m: i % 2 ? "snow" : "pink" })));
    k.pair(() => k.at(w * 0.355, h * 0.5, 0.01, () => k.turn(0, 0, 45, () => k.at(0, -h * 0.22, 0, () => (k.box(h * 0.44, h * 0.44, 0.05, { m: "red", b: 0 }), k.at(0, h * 0.1, 0.02, () => k.box(h * 0.24, h * 0.24, 0.05, { m: "gold", b: 0 })))))));
  });
}
/** 龍柱: a column of pale stone with a dragon wound about it, its head reared towards the square. */
export function dragonColumn(k: Kit, h: number, turns: number, from: number) {
  k.lathe([[0.46, 0], [0.46, 0.12], [0.36, 0.2], [0.42, 0.34], [0.3, 0.46]], 8, { m: "granite", from: 22.5 });
  k.at(0, 0.44, 0, () => k.lathe([[0.27, 0], [0.25, h - 0.7], [0.36, h - 0.5], [0.36, h - 0.44], [0, h - 0.44]], 12, { m: "jade" }));
  const way = (t: number): V3 => {
    const a = from - t * turns * Math.PI * 2, R = 0.35 + Math.max(0, t - 0.9) * 2.2;
    return [Math.sin(a) * R, 0.62 + t * (h - 1.55), Math.cos(a) * R];
  }, end = way(1);
  dragon(k, way, [end[0] * 0.5, -0.1, Math.abs(end[2]) + 0.5], { m: "carved", r: 0.155, n: 34 });
  // Clouds, waves and spines, all out of the same stone.
  for (let i = 0; i < 26; i++) {
    const t = (i + 0.5) / 26, a = from - t * turns * Math.PI * 2 + 0.75, y = 0.55 + t * (h - 1.4);
    k.at(Math.sin(a) * 0.27, y - 0.08, Math.cos(a) * 0.27, () => k.ball(0.075 + k.rand() * 0.05, 6, { m: "carved" }));
    const [x, Y, z] = way(t);
    if (i % 2) k.at(x, Y, z, () => aim(k, [x, 0.3, z], () => k.lathe([[0.08, 0.08], [0, 0.26]], 4, { m: "carved" })));
  }
}

/** Leaf of a door, hinged at the origin and reaching along +x: red lacquer with rows of gold studs. */
export function leaf(k: Kit, w: number, h: number) {
  k.at(w / 2, 0, 0, () => {
    k.box(w * 0.97, h, 0.1, { m: "red", b: 0.015 });
    k.at(0, 0.12, 0.05, () => { for (let j = 0; j < 9; j++) k.at(0, j * ((h - 0.42) / 8), 0, () => k.row(Math.round(w / 0.25), w * 0.76, () => k.turn(90, 0, 0, () => k.lathe([[0.062, 0], [0.045, 0.05], [0, 0.065]], 7, { m: "gold" })))); });
  });
  k.at(w * 0.86, h * 0.44, 0.06, () => k.turn(90, 0, 0, () => (k.lathe([[0.17, 0], [0.15, 0.04], [0.08, 0.08], [0, 0.09]], 10, { m: "gold" }), k.at(0, 0.09, 0.12, () => k.hoop(0.11, 0.022, { m: "gold", seg: 12, sides: 4 })))));
}
/** A round window of stone rods over a warm room. */
export function lattice(k: Kit, r: number) {
  k.turn(90, 0, 0, () => {
    k.at(0, 0.02, 0, () => k.drum(r, 0.02, 24, { m: "hall", b: 0 }));
    k.lathe([[r + 0.24, 0], [r + 0.24, 0.12], [r + 0.16, 0.2], [r + 0.04, 0.16], [r, 0.04]], 28, { m: "granite" });
  });
  k.at(0, 0, 0.1, () => {
    for (const [i, f] of [-0.72, -0.36, 0, 0.36, 0.72].entries()) k.at(f * r, -Math.sqrt(1 - f * f) * r, 0, () => k.lathe([0, 0.2, 0.4, 0.6, 0.8, 1].flatMap((t): V2[] => (t === 1 ? [[0.05, t * 2 * r * Math.sqrt(1 - f * f)]] : [[0.05, t * 2 * r * Math.sqrt(1 - f * f)], [0.072, (t + 0.1) * 2 * r * Math.sqrt(1 - f * f)]])), 6, { m: i % 2 ? "teal" : "jade" }));
    k.turn(90, 0, 0, () => k.hoop(r * 0.46, 0.05, { m: "gold", seg: 20, sides: 5 }));
  });
}
/** A door in its frame of stone, with a board over it. `ajar` turns both leaves out of the way. */
export function gate(k: Kit, w: number, h: number, ajar: boolean) {
  k.at(0, 0, ajar ? -1.6 : 0.02, () => k.box(w, h, 0.04, { m: "hall", b: 0 }));
  k.pair(() => {
    k.at(w / 2 + 0.16, 0, 0.1, () => k.box(0.32, h + 0.3, 0.36, { m: "granite", b: 0.03 }));
    k.at(-w / 2, 0.06, 0.12, () => k.turn(0, ajar ? -150 : 0, 0, () => k.scale(1, 1, ajar ? -1 : 1, () => leaf(k, w / 2, h - 0.08))));
    // Drum stones guard the threshold.
    k.at(w / 2 + 0.16, 0, 0.46, () => (k.box(0.3, 0.24, 0.44, { m: "granite", b: 0.03 }), k.at(-0.12, 0.56, 0, () => k.turn(0, 0, -90, () => k.lathe([[0.26, 0], [0.32, 0.05], [0.32, 0.19], [0.26, 0.24], [0, 0.24]], 14, { m: "carved" })))));
  });
  k.at(0, h, 0.1, () => k.box(w + 0.7, 0.32, 0.38, { m: "granite", b: 0.03 }));
  k.at(0, 0, 0.16, () => k.box(w, 0.16, 0.22, { m: "crimson", b: 0.02 }));
  k.pair(() => k.at(w * 0.22, h + 0.09, 0.28, () => k.turn(90, 0, 0, () => k.drum(0.1, 0.12, 6, { m: "gold", b: 0.02 }))));
}

const LOW: Sweep = { w: 18.4, run: 3.35, drop: 1.95, lift: 0.62, y: 7.0, z: -0.75 }, HIGH: Sweep = { w: 8.7, run: 2.75, drop: 1.7, lift: 0.6, y: 9.65, z: -0.75 };
/** Lanterns that sway under the eaves, x and radius. */
const HUNG = [[-1.75, 0.5], [1.75, 0.5], [-4.6, 0.42], [4.6, 0.42], [-7.1, 0.42], [7.1, 0.42]] as const, HOOK = 4.72;

export const temple: Model = {
  mats: {
    ...paints("red", "crimson", "gold", "blue", "teal", "green", "pink", "granite", "carved", "jade", "tile", "dark", "paper", "bulb", "warm", "letters"),
    // Cut porcelain: bright shards that catch the moon.
    porcelain: { c: "#2f8f9a", t: T.marble, r: 0.28, s: 0.6 }, azure: { c: "#2f6fd6", t: T.leaf, r: 0.3, s: 0.3 }, coral: { c: "#e0483a", t: T.marble, r: 0.3, s: 0.4 }, sun: { c: "#ffc23a", t: T.leaf, r: 0.3, s: 0.3 }, mint: { c: "#35b27c", t: T.leaf, r: 0.3, s: 0.3 }, snow: { c: "#f4ecd8", t: T.leaf, r: 0.3, s: 0.3 },
    hall: { c: "#ff9a3c", t: T.glow, r: 0.4, g: 0.8 }, pearl: { c: "#ff7a2a", t: T.glow, r: 0.3, g: 5 }, plaque: { c: "#12305f", t: T.dark, r: 0.4, s: 0.3 }, wallRed: { c: "#94392a", t: T.brick, r: 0.8, s: 0.28 },
  },
  parts: Object.fromEntries(HUNG.map(([x], i) => [`lantern${i}`, { at: [x, HOOK, PORCH + 0.75], axis: [0, 0, 1], swing: 0.35 }])),
  build(k) {
    // Terrace, steps, and the carved slope that only spirits use.
    k.at(0, 0, -0.55, () => (k.box(18, FLOOR - 0.12, 4.9, { m: "granite", b: 0.03 }), k.at(0, FLOOR - 0.14, 0, () => k.box(18.2, 0.14, 5.1, { m: "carved", b: 0.04 }))));
    k.at(0, 0, 2.55, () => {
      k.pair(() => {
        k.at(1.85, 0, 0, () => k.stairs(1.9, FLOOR, 1.1, 5, { m: "granite", b: 0.02 }));
        for (const x of [0.78, 2.92]) k.at(x, 0, 0, () => k.turn(0, -90, 0, () => k.prism([[-0.55, 0], [0.62, 0], [0.62, 0.14], [-0.55, FLOOR + 0.14]], 0.22, { m: "carved", b: 0.03 })));
        k.at(2.92, 0.1, 0.62, () => (k.box(0.36, 0.5, 0.36, { m: "carved", b: 0.03 }), k.at(0, 0.5, 0, () => k.ball(0.19, 10, { m: "carved" }))));
      });
      k.at(0, FLOOR / 2 - 0.02, 0.02, () => k.turn(34, 0, 0, () => {
        k.box(1.36, 0.1, 1.32, { m: "jade", b: 0.02 });
        k.at(0, 0.1, 0, () => (dragon(k, (t) => [Math.sin(t * 8) * 0.42 * (1 - t * 0.7), 0.05, -0.55 + t * 0.7], [0, 0.1, 1], { m: "carved", r: 0.085, n: 18 }), [[-0.45, 0.3], [0.46, -0.1], [-0.42, -0.42], [0.42, 0.42]].forEach(([x, z]) => k.at(x!, -0.03, z!, () => k.ball(0.1, 6, { m: "carved" })))));
      }));
    });
    // A carved parapet along the open ends of the terrace.
    k.pair(() => k.at(5.95, FLOOR, 1.86, () => {
      k.row(5, 5.4, () => (k.box(0.2, 0.62, 0.2, { m: "carved", b: 0.02 }), k.at(0, 0.62, 0, () => k.ball(0.11, 8, { m: "carved" }))));
      for (const y of [0.06, 0.42]) k.at(0, y, 0, () => k.box(5.4, 0.1, 0.13, { m: "carved", b: 0.02 }));
      k.row(4, 4.05, () => k.at(0, 0.14, 0, () => k.box(0.86, 0.28, 0.07, { m: "jade", b: 0.02 })));
    }));

    // The wall behind the porch.
    k.pair(() => k.at((SIDE + 0.25 + DOOR / 2) / 2, FLOOR, WALL - 1.1, () => (k.box(SIDE + 0.25 - DOOR / 2, 1.0, 2, { m: "granite", b: 0.03 }), k.at(0, 0.98, 0, () => k.box(SIDE + 0.22 - DOOR / 2, 5, 1.9, { m: "wallRed", b: 0 })))));
    k.at(0, FLOOR + 3.1, WALL - 1.1, () => k.box(DOOR + 0.1, 2.8, 1.9, { m: "wallRed", b: 0 }));
    k.at(0, FLOOR, WALL, () => {
      k.pair(() => k.at((SIDE + 0.25 + DOOR / 2) / 2, 0.92, -0.05, () => k.box(SIDE + 0.25 - DOOR / 2, 0.12, 0.2, { m: "carved", b: 0.02 })));
      gate(k, DOOR, 3.1, true);
      // The altar one can just see through the open doors.
      k.at(0, 0, -1.2, () => {
        // A halo of light behind the god, and on either side a wall of the little lamps that people have lit for one another.
        k.at(0, 0, -0.36, () => k.box(DOOR + 0.3, 3.2, 0.06, { m: "crimson", b: 0 }));
        k.at(0, 1.82, -0.3, () => k.turn(90, 0, 0, () => (k.drum(0.66, 0.02, 24, { m: "hall", b: 0 }), k.hoop(0.7, 0.05, { m: "gold", seg: 24, sides: 5 }))));
        k.pair(() => k.at(1.03, 0.9, -0.3, () => { for (let i = 0; i < 24; i++) k.at((i % 3) * 0.17 - 0.17, Math.floor(i / 3) * 0.24, 0, () => k.box(0.085, 0.13, 0.05, { m: "hall", b: 0 })); }));
        k.box(1.7, 0.95, 0.3, { m: "red", b: 0.03 });
        k.at(0, 0.9, 0.02, () => k.box(1.84, 0.1, 0.36, { m: "gold", b: 0.02 }));
        k.at(0, 1, 0, () => (k.lathe([[0.42, 0], [0.4, 0.3], [0.26, 0.7], [0.16, 0.85]], 10, { m: "gold" }), k.at(0, 0.8, 0, () => k.ball(0.2, 10, { m: "gold" })), k.at(0, 1.14, 0, () => k.lathe([[0.26, 0], [0.2, 0.12], [0, 0.16]], 8, { m: "crimson" }))));
        k.pair(() => k.at(0.66, 1, 0, () => (k.lathe([[0.1, 0], [0.04, 0.08], [0.05, 0.4]], 6, { m: "gold" }), k.at(0, 0.4, 0, () => k.ball(0.09, 6, { m: "bulb" })))));
        k.at(0, 2.78, 1, () => k.row(9, 2.4, (i) => k.at(0, -Math.abs(i - 4) * 0.05, 0, () => k.box(0.29, 0.34, 0.04, { m: i % 2 ? "gold" : "red", b: 0 }))));
      });
      k.pair(() => {
        k.at(4.75, 0, 0, () => gate(k, 1.7, 2.65, false));
        k.at(7.02, 1.95, 0.02, () => lattice(k, 0.62));
        k.at(2.45, 1.05, 0.04, () => { for (const [y, h, m] of [[0, 1.5, "carved"], [1.62, 0.7, "teal"]] as const) k.at(0, y, 0, () => (k.box(0.78, h, 0.08, { m: "gold", b: 0.01 }), k.at(0, 0.05, 0.03, () => k.box(0.68, h - 0.1, 0.08, { m, b: 0.01 })))); });
        k.at(2.45, 1.25, 0.14, () => k.lathe([[0.18, 0], [0.24, 0.3], [0.12, 0.6], [0.16, 0.85]], 8, { m: "carved" }));
        // Boards with gold letters stand over the side doors.
        k.at(4.75, 3.02, 0.26, () => k.turn(8, 0, 0, () => (k.box(1.7, 0.56, 0.1, { m: "gold", b: 0.03 }), k.at(0, 0.06, 0.04, () => k.box(1.56, 0.44, 0.08, { m: "crimson", b: 0 })), k.at(0, 0.28, 0.1, () => script(k, "平安", 0.36, "gold", { gap: 1.7 })))));
      });
    });

    // Columns, beams and brackets.
    const span = SIDE - INNER;
    k.pair((side) => {
      k.at(INNER, FLOOR, PORCH, () => k.turn(0, side > 0 ? 0 : 20, 0, () => dragonColumn(k, BEAM - FLOOR, 2.1, 5.6)));
      k.at(SIDE, FLOOR, PORCH, () => dragonColumn(k, BEAM - FLOOR, 2.1, 4.9));
      k.at(INNER + span / 2, BEAM - 0.35, PORCH, () => beam(k, span - 0.3, 0.48, "blue", "teal"));
      // Pierced corners between column and beam, and hanging baskets of gold.
      for (const [x, s] of [[INNER, -1], [INNER, 1], [SIDE, -1]] as const) k.at(x + s * 0.3, BEAM - 0.35, PORCH + 0.05, () => k.scale(s, 1, 1, () => (k.prism([[0, 0], [0, -0.7], [0.2, -0.62], [0.34, -0.3], [0.86, -0.12], [0.86, 0]], 0.12, { m: "green", b: 0.02 }), k.tube([[0.02, -0.72, 0.07], [0.22, -0.62, 0.07], [0.36, -0.3, 0.07], [0.86, -0.12, 0.07]], 0.04, { m: "gold", sides: 5 }), k.at(0.2, -0.32, 0.08, () => k.ball(0.11, 7, { m: "pink" })))));
      for (const x of [INNER, SIDE]) k.at(x, BEAM - 0.55, PORCH + 0.72, () => (k.lathe([[0, 0], [0.12, 0.06], [0.2, 0.2], [0.1, 0.3], [0.16, 0.38], [0.09, 0.46], [0.09, 1.1]], 9, { m: "gold" }), k.at(0, 0.16, 0, () => k.hoop(0.19, 0.045, { m: "pink", seg: 12, sides: 5 })), k.at(0, 0.62, 0, () => k.box(0.24, 0.3, 0.24, { m: "red", b: 0.03 }))));
      k.at(SIDE + 0.12, FLOOR + 1, WALL + 0.7, () => k.box(0.26, BEAM - FLOOR - 1, 1.5, { m: "wallRed", b: 0 }));
    });
    k.at(0, BEAM - 0.35, PORCH, () => beam(k, 2 * INNER - 0.4, 0.56, "teal", "blue"));
    k.at(0, BEAM + 0.18, PORCH, () => k.box(2 * SIDE + 0.5, 0.12, 0.4, { m: "gold", b: 0.02 }));
    k.at(0, BEAM + 0.3, PORCH, () => k.row(25, 2 * SIDE + 0.1, (i) => bracket(k, i % 2 ? "blue" : "green")));
    // Lamps behind the brackets throw them into relief.
    k.at(0, BEAM + 0.3, PORCH - 0.12, () => k.box(2 * SIDE + 0.3, 0.6, 0.04, { m: "hall", b: 0 }));
    k.at(0, BEAM + 0.3, PORCH - 0.25, () => k.box(2 * SIDE + 0.3, 0.9, 0.2, { m: "crimson", b: 0 }));

    // The lower roof, in two wings and a low middle.
    tiled(k, LOW, 8);
    swallowtail(k, { half: 8.7, y: LOW.y - 0.05, z: LOW.z, h: 0.72, lift: 1.5, reach: 0.55, from: 4.15 });
    k.pair(() => {
      for (const u of [0.985, 0.455]) verge(k, LOW, u);
      // Birds and flowers along the wings.
      const wing: Ridge = { half: 8.7, y: LOW.y - 0.05, z: LOW.z, h: 0.72, lift: 1.5, reach: 0.55 };
      for (const [x, m] of [[5.35, "sun"], [7.35, "mint"]] as const) k.at(x, crest(wing, x) + 0.82, LOW.z, () => phoenix(k, m));
      for (const [x, m] of [[4.7, "coral"], [6.45, "azure"], [8.15, "coral"]] as const) k.at(x, crest(wing, x) + 0.72, LOW.z, () => posy(k, 0.17, m));
      k.at(0, 0, LOW.z - 0.5, () => k.prism([[4.2, 4.6], [8.6, 4.6], [8.6, 7], [4.2, 7]], 0.6, { m: "crimson", b: 0 }));
    });

    // Between the roofs: a painted storey with the temple's name.
    k.at(0, 6.3, -0.3, () => {
      k.box(7.3, 2.2, 1.4, { m: "crimson", b: 0 });
      k.at(0, 0.28, 0.7, () => k.row(15, 6.9, (i) => (k.box(0.4, 0.86, 0.06, { m: i % 2 ? "hall" : "red", b: 0 }), i % 2 ? [-0.12, 0, 0.12].forEach((x) => k.at(x, 0, 0.05, () => k.box(0.035, 0.86, 0.04, { m: "teal", b: 0 }))) : k.at(0, 0.1, 0.03, () => k.box(0.26, 0.66, 0.05, { m: "teal", b: 0 })))));
      k.at(0, 1.18, 0.74, () => (beam(k, 7.3, 0.36, "blue", "red"), k.at(0, 0.36, 0, () => k.row(13, 7.0, (i) => bracket(k, i % 2 ? "green" : "blue")))));
      k.pair(() => k.at(3.6, 0, 0.72, () => k.drum(0.16, 1.9, 10, { m: "red" })));
      k.at(0, 0.36, 1.06, () => k.turn(14, 0, 0, () => {
        k.box(3.1, 1.12, 0.14, { m: "gold", b: 0.05 });
        k.at(0, 0.1, 0.05, () => k.box(2.86, 0.92, 0.12, { m: "plaque", b: 0.01 }));
        k.at(0, 0.56, 0.13, () => script(k, "太子宮", 0.72, "letters", { gap: 1.22 }));
        k.pair(() => k.at(1.55, 1.0, 0.05, () => posy(k, 0.16, "coral")));
      }));
    });
    tiled(k, HIGH, 7);
    k.pair(() => verge(k, HIGH, 0.965));
    k.at(0, 0, HIGH.z - 0.35, () => k.prism([[-3.6, 8], [3.6, 8], [3.6, 9.6], [-3.6, 9.6]], 0.5, { m: "crimson", b: 0 }));
    const top: Ridge = { half: 4.1, y: HIGH.y - 0.05, z: HIGH.z, h: 0.78, lift: 1.25, reach: 0.5 };
    swallowtail(k, top);
    skyline(k, crest(top, 0) + 0.9, HIGH.z);

    // Bulbs follow every eave, so that the wings of the roofs can be read against the night.
    for (const [s, n] of [[LOW, 45], [HIGH, 23]] as const) bulbs(k, Array.from({ length: n }, (_, i) => { const [x, y, z] = on(s, -0.97 + (1.94 * i) / (n - 1), 1); return [x, y - 0.17, z + 0.02] as const; }), 0.06);
    HUNG.forEach(([x, r], i) => k.moving(`lantern${i}`, () => k.at(x, HOOK, PORCH + 0.75, () => lantern(k, r, { drop: 0.12, seg: 16, ribs: "crimson" }))));
  },
};
