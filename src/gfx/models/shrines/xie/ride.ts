/** What carries the two of them: a piece of the night itself. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V3 } from "@leeabc/engine/kit";
import { blob, shine, toy } from "../../chibi.ts";
import { flowing } from "../../prince.ts";

/** 鬼火: a small blue flame that has never hurt anybody. It stands on the origin. */
export function wisp(k: Kit, r: number) {
  k.lathe([[0, -r], [r * 0.62, -r * 0.78], [r, -r * 0.1], [r * 0.86, r * 0.6], [r * 0.4, r * 1.45], [0, r * 2.3]], 12, { m: "ghost" });
  k.at(0, -r * 0.2, r * 0.42, () => k.scale(1, 1.25, 1, () => k.ball(r * 0.52, 8, { m: "heart" })));
}
/** 符: a charm on yellow paper, with a seal and a line of writing that only spirits can read. */
function charm(k: Kit, h: number) {
  const w = h * 0.42, n = 5, at = (i: number): V3 => [0, h * (i / n), h * 0.09 * Math.sin((i / n) * 5)];
  // It is bent as if the wind had just let go of it.
  for (let i = 0; i < n; i++) { const [, y, z] = at(i), [, y1, z1] = at(i + 1); k.at(0, y, z, () => k.turn((Math.atan2(z1 - z, y1 - y) * 180) / Math.PI, 0, 0, () => {
    k.box(w, (h / n) * 1.08, 0.008, { m: "paper", b: 0 });
    for (const s of [1, -1]) k.at(0, 0, s * 0.006, () => (i > 2 ? k.box(w * 0.56, h / n, 0.005, { m: "seal", b: 0 }) : k.at((i % 2 ? 1 : -1) * w * 0.1, h * 0.02, 0, () => k.turn(0, 0, i % 2 ? 40 : -40, () => k.box(w * 0.1, h * 0.17, 0.005, { m: "seal", b: 0 })))));
  })); }
}

/** 夜雲: a dark violet cloud with moonlight on its edges, small blue lights in its folds, and charms that drift along with it. */
export const cloud: Model = {
  mats: { deep: toy("#3b2a78", 0.6), dusk: toy("#5a43a6", 0.55), rim: toy("#8a78dc", 0.5), ghost: shine("#3fb4ff", 1.5), heart: shine("#d6f4ff", 2), paper: toy("#ffd65a", 0.6), seal: toy("#e02a2a", 0.5), gold: { c: "#ffc93c", t: T.metal, r: 0.3, m: 0.55 } },
  loose: true,
  build(k) {
    // Something flat enough to stand on, and puffs that crowd round it, larger behind and in the middle.
    blob(k, [0, -0.1, 0], [0.5, 0.1, 0.36], "dusk", 22);
    for (const [x, y, z, r, m] of [
      [0, -0.2, 0.05, 0.25, "deep"], [0.26, -0.2, 0, 0.21, "deep"], [-0.26, -0.21, 0, 0.22, "deep"], [0.13, -0.17, 0.27, 0.16, "dusk"], [-0.15, -0.16, 0.28, 0.17, "dusk"], [0.38, -0.14, 0.15, 0.15, "dusk"], [-0.4, -0.13, 0.14, 0.15, "dusk"],
      [0.53, -0.1, 0, 0.14, "rim"], [-0.55, -0.1, -0.02, 0.14, "rim"], [0.4, -0.08, -0.17, 0.17, "dusk"], [-0.4, -0.08, -0.18, 0.17, "dusk"], [0.17, -0.06, -0.31, 0.17, "rim"], [-0.17, -0.06, -0.31, 0.17, "rim"], [0, -0.12, 0.36, 0.11, "rim"], [0.29, -0.11, 0.3, 0.1, "rim"], [-0.31, -0.1, 0.3, 0.1, "rim"],
    ] as const) blob(k, [x, y, z], [r, r * 0.84, r], m, 14);
    // The wind has curled it up on both sides, and pulled out a tail behind.
    k.pair(() => k.tube(flowing([[0.42, -0.24, 0.16], [0.6, -0.22, 0.12], [0.69, -0.1, 0.08], [0.62, 0.02, 0.08], [0.53, -0.03, 0.12], [0.57, -0.1, 0.14]], 3), 0.05, { m: "rim", sides: 8, r2: 0.028, soft: true }));
    for (const [a, b, c, r] of [[0, -0.33, -0.18, 0.13], [0.17, -0.4, -0.2, 0.09], [-0.15, -0.43, -0.16, 0.1]] as const) k.tube(flowing([[a, -0.22, 0], [a * 1.1, b, c * 0.5], [a * 1.5, b - 0.1, c]], 3), r, { m: "deep", sides: 10, r2: 0.02, soft: true });
    for (const [x, y, z, r] of [[0.5, 0.1, 0.16, 0.05], [-0.56, 0.12, 0.1, 0.055], [0.3, -0.27, 0.3, 0.042], [-0.33, -0.28, 0.3, 0.038], [0.03, -0.33, 0.24, 0.036], [0.26, 0.12, -0.36, 0.045], [-0.3, 0.1, -0.38, 0.04]] as const) k.at(x, y, z, () => wisp(k, r));
    for (const [x, y, z, h, a, b] of [[0.64, 0.06, -0.14, 0.19, 30, -14], [-0.66, 0.02, -0.12, 0.2, -34, 16], [0.42, -0.42, 0.22, 0.17, 12, 24], [-0.44, -0.46, 0.2, 0.17, -16, -20]] as const) k.at(x, y, z, () => k.turn(0, a, b, () => charm(k, h)));
  },
};
