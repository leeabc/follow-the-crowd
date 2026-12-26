/** What the workshops along the temple street put on everything they build: studs, flowers of plastic, little roofs, cloth that hangs in folds. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, V2, V3 } from "@leeabc/engine/kit";

/** Gold leaf, fresh from this year's restoration: brighter than the gold of the old temple. */
export const GILT: Mat = { c: "#ffc548", t: T.metal, r: 0.3, m: 0.45, s: 0.35 };
/** Points of a path round about, as many as asked, closed or not. */
export const along = <P,>(n: number, f: (t: number) => P): P[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** A flat disc looking along +z, open behind. */
export const plate = (k: Kit, r: number, d: number, m: string, seg = 16) => k.turn(90, 0, 0, () => k.lathe([[r, 0], [r, d], [0, d]], seg, { m }));
/** Lamps on a wall that looks along +z. */
export const studs = (k: Kit, at: readonly V3[], r: number, m: string | ((i: number) => string)) => at.forEach(([x, y, z], i) => k.at(x, y, z, () => k.turn(90, 0, 0, () => k.lathe([[r, 0], [0, r * 0.7]], r < 0.05 ? 6 : 8, { m: typeof m === "string" ? m : m(i) }))));
/** Round bulbs that are seen from everywhere. */
export const beads = (k: Kit, at: readonly V3[], r: number, m: string | ((i: number) => string)) => at.forEach(([x, y, z], i) => k.at(x, y - r, z, () => k.lathe([[0, 0], [r * 0.87, r * 0.5], [r * 0.87, r * 1.5], [0, r * 2]], 6, { m: typeof m === "string" ? m : m(i) })));
/** The outline of a flower with `n` round petals; large ones are rounder. */
const bloom = (r: number, n: number): V2[] => (r > 0.12 ? [[0, 0.64], [0.18, 0.93], [0.5, 1.04], [0.82, 0.93]] as const : [[0, 0.62], [0.3, 1], [0.7, 1]] as const).flatMap((_, j, petal) => Array.from({ length: n }, (_, i) => [i, petal[j]!] as const)).sort((a, b) => a[0] + a[1][0] - b[0] - b[1][0]).map(([i, [t, q]]): V2 => { const a = ((i + t) / n) * Math.PI * 2; return [Math.cos(a) * r * q, Math.sin(a) * r * q]; });
/** A flower facing +z: two layers of petals and a heart. */
export function flower(k: Kit, r: number, m: string, inner: string, heart: string, n = 6) {
  k.prism(bloom(r, n), r * 0.3, { m, b: 0 });
  k.turn(0, 0, 25, () => k.at(0, 0, r * 0.12, () => k.turn(90, 0, 0, () => k.lathe([[r * 0.6, 0], [r * 0.5, r * 0.16], [0, r * 0.12]], r > 0.15 ? n * 2 : n, { m: inner }))));
  k.at(0, 0, r * 0.26, () => k.turn(90, 0, 0, () => k.lathe([[r * 0.27, 0], [0, r * 0.2]], r > 0.15 ? 12 : 6, { m: heart })));
}
/** Cloth between x0 and x1 in `n` strips: `wave` tells how far each place stands out, `lo` and `hi` where it ends below and above. */
export function drape(k: Kit, x0: number, x1: number, n: number, wave: (x: number) => number, lo: (x: number) => number, hi: (x: number) => number, d: number, m: string | ((i: number) => string)) {
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, l = Math.hypot(b - a, wave(b) - wave(a));
    k.at(a, 0, wave(a), () => k.turn(0, (-Math.atan2(wave(b) - wave(a), b - a) * 180) / Math.PI, 0, () => k.prism([[0, lo(a)], [l, lo(b)], [l, hi(b)], [0, hi(a)]], d, { m: typeof m === "string" ? m : m(i), b: 0 })));
  }
}
/** Threads that hang from the line y = 0, `w` wide in all and `h` long, in tufts of two colours. */
export const fringe = (k: Kit, w: number, h: number, n: number, m: string, other = m) => k.row(n, w - w / n, (i) => k.at(0, -h, 0, () => k.lathe([[(w / n) * 0.54, 0], [(w / n) * 0.3, h]], 5, { m: i % 2 ? other : m })));
/** A tassel hanging from the origin: a bead, a collar, threads. */
export function tassel(k: Kit, l: number, m: string, top = "gold") {
  k.at(0, -l * 0.3, 0, () => k.lathe([[0, 0], [l * 0.11, l * 0.07], [l * 0.11, l * 0.2], [0, l * 0.3]], 7, { m: top }));
  k.at(0, -l, 0, () => k.lathe([[0, 0], [l * 0.12, 0], [l * 0.1, l * 0.45], [l * 0.05, l * 0.72]], 7, { m }));
}
/** 絨球: a pompon about the origin. */
export const pompon = (k: Kit, r: number, m: string, seg = 9) => k.at(0, -r, 0, () => k.ball(r, seg, { m }));

/** 燕尾: a small roof with `n` rows of tiles before, and as many, laid more simply, behind. Its corners rise, and its ridge ends in tails like those of a swallow. Paints: tile, gold, `spine`. */
export function roof(k: Kit, w: number, d: number, h: number, n: number, { lift = h * 0.55, spine = "spine", gable = "red" } = {}) {
  const gap = w / n, bends = n < 9 ? 6 : 10, t = Math.max(0.022, h * 0.13), rise = (x: number) => lift * Math.abs((2 * x) / w) ** 2.6;
  for (const y of [0, 180]) k.turn(0, y, 0, () => {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * gap - w / 2, up = rise(x);
      k.tube([[x, h + up, 0], [x, h * 0.36 + up * 0.92, d * 0.25], [x, up * 0.85, d / 2]], gap * 0.52, { m: "tile", sides: 5, r2: gap * 0.58 });
      if (!y) k.at(x, up * 0.85, d / 2 - 0.004, () => k.turn(90, 0, 0, () => k.lathe([[gap * 0.5, 0], [0, 0.02]], 8, { m: "gold" })));
    }
    // A gilt board under the eaves, and one down each edge.
    k.tube(along(bends, (u): V3 => [(u - 0.5) * w * 1.01, rise((u - 0.5) * w) * 0.85 - gap * 0.6, d / 2 - 0.03]), Math.min(0.03, gap * 0.4), { m: "gold", sides: 4 });
    k.pair(() => k.tube([[w / 2, h + lift + t * 0.4, 0], [w / 2 + 0.01, h * 0.38 + lift * 0.94 + t * 0.4, d * 0.25], [w / 2 + 0.01, lift * 0.87 + t * 0.6, d / 2], [w / 2 + 0.02, lift * 0.95 + t * 2.4, d / 2 + t * 1.6]], t * 0.8, { m: "gold", sides: 4, r2: t * 0.4 }));
  });
  k.pair(() => k.at(w / 2 - gap, lift * 0.55, 0, () => k.turn(0, 90, 0, () => k.prism([[-d * 0.42, 0], [d * 0.42, 0], [d * 0.2, h * 0.5], [0, h + lift * 0.3], [-d * 0.2, h * 0.5]], 0.03, { m: gable, b: 0 }))));
  const line = (s: number, up: number) => along(bends, (u): V3 => [(u - 0.5) * w * s, h + rise((u - 0.5) * w * s) + up, 0]);
  k.tube(line(1.02, t + gap * 0.3), t * 1.25, { m: spine, sides: 5 });
  k.tube(line(1.04, t * 2.3 + gap * 0.3), t * 0.62, { m: "gold", sides: 4 });
  k.pair(() => { for (const s of [1, -1]) k.tube([[w * 0.47, h + rise(w * 0.47) + t * 1.4, 0], [w * 0.52, h + rise(w * 0.52) + t * 1.7, s * t * 0.6], [w * 0.55 + t * 0.6, h + rise(w * 0.56) + t * 3, s * t * 1.3], [w * 0.56 + t * (s > 0 ? 3 : 1.6), h + rise(w * 0.58) + t * (s > 0 ? 5 : 6.4), s * t * 1.7]], t * 0.95, { m: s > 0 ? spine : "gold", sides: 5, r2: t * 0.16 }); });
}
