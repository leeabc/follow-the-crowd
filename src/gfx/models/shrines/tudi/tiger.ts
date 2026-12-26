/** 虎爺, who lives under the altar and looks after children and small change: as a mount in his own fur, and twice in stone before the steps. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { blob, cloth, toy } from "../../chibi.ts";
import { flowing, pad } from "../../prince.ts";
import { paints } from "../../street.ts";
import { coin, ingot } from "./god.ts";

/** A place on a head one unit wide to either side: degrees round from the nose, degrees up, and how far out. */
const at = (a: number, e: number, out = 0): V3 => {
  const x = (a * Math.PI) / 180, y = (e * Math.PI) / 180;
  return [Math.sin(x) * Math.cos(y) * (1 + out), Math.sin(y) * (0.88 + out), Math.cos(x) * Math.cos(y) * (0.88 + out)];
};
/** The head of the tiger: round as a dumpling, with 王 on the brow, cheeks like two buns, and a boat of gold between his teeth. */
function head(k: Kit) {
  const paint = (way: readonly V3[], r: number, r2 = r) => k.tube(way, r, { m: "stripe", sides: 5, r2, soft: true });
  blob(k, [0, 0, 0], [1, 0.88, 0.88], "fur", 20);
  // 王, king of the hundred beasts, as his own stripes write it.
  for (const [e, w] of [[63, 27], [48, 18], [34, 15]] as const) k.pair(() => paint([at(0, e, 0.01), at(w * 0.6, e + 0.5, 0.01), at(w, e - 1.5, 0.004)], 0.052, 0.026));
  k.tube(flowing([at(0, 63, 0.012), at(0, 48, 0.012), at(0, 34, 0.012)], 2), 0.046, { m: "stripe", sides: 6 });
  k.pair(() => {
    for (const [a, e, w] of [[62, 6, 26], [66, -13, 24], [70, 27, 26]] as const) paint([at(a + w, e + 5, 0.004), at(a + w * 0.5, e + 1, 0.014), at(a, e, -0.012)], 0.058, 0.02);
    blob(k, [0.7, 0.68, -0.05], [0.29, 0.29, 0.17], "fur", 12);
    blob(k, [0.71, 0.67, 0.06], [0.18, 0.18, 0.1], "nose", 10);
    // Eyes as black and as bright as lacquer, under tufts of white.
    blob(k, at(27, 7, -0.05), [0.165, 0.205, 0.1], "ink", 14);
    blob(k, [0.345, 0.185, 0.835], [0.058, 0.066, 0.04], "snow", 10);
    blob(k, [0.445, 0.04, 0.81], [0.03, 0.034, 0.03], "snow", 6);
    k.tube(flowing([at(14, 27, 0), at(27, 32, 0.01), at(42, 25, -0.01)], 3), 0.07, { m: "pale", sides: 7, r2: 0.035, soft: true });
    blob(k, [0.33, -0.27, 0.68], [0.4, 0.3, 0.32], "pale", 14);
    for (const [x, y] of [[0.43, -0.2], [0.52, -0.31]] as const) blob(k, [x, y, 0.985 - (x - 0.33) ** 2 * 1.5], [0.028, 0.028, 0.022], "stripe", 5);
    paint(flowing([[0, -0.2, 0.975], [0.03, -0.33, 0.985], [0.3, -0.5, 0.93], [0.56, -0.41, 0.84], [0.68, -0.26, 0.75]], 2), 0.034, 0.022);
  });
  blob(k, [0, -0.58, 0.56], [0.36, 0.24, 0.3], "pale", 12);
  blob(k, [0, -0.09, 0.94], [0.17, 0.115, 0.12], "nose", 12);
  k.at(0, -0.72, 0.98, () => ingot(k, 0.44, "gold", 9));
}
/** A paw with three toes, looking along +z. */
const paw = (k: Kit, r: number, m = "pale") => {
  blob(k, [0, 0, 0], [r, r * 0.78, r * 1.08], m, 12);
  for (const x of [-0.36, 0.36]) k.tube([[x * r, r * 0.5, r * 0.75], [x * r, r * 0.08, r * 1.06], [x * r, -r * 0.35, r * 0.93]], r * 0.075, { m: "stripe", sides: 4 });
};
/** A tail in rings of two colours along a way. */
const tail = (k: Kit, way: readonly V3[], r: number) => {
  const path = flowing(way, 3), n = path.length - 1;
  for (let i = 0; i < n; i += 2) k.tube(path.slice(i, i + 3), r * (1 - (i / n) * 0.12), { m: (i / 2) % 3 === 2 || i + 2 >= n ? "stripe" : "fur", sides: 8, soft: i + 2 >= n });
};
/** A bell with a slit in it. */
const bell = (k: Kit, r: number) => {
  blob(k, [0, 0, 0], [r, r * 0.95, r], "gold", 12);
  k.at(0, -r * 0.08, 0, () => k.hoop(r * 1.0, r * 0.1, { m: "gold", seg: 14, sides: 4 }));
  blob(k, [0, -r * 0.45, r * 0.72], [r * 0.22, r * 0.22, r * 0.2], "ink", 6);
};
/** A child's bib of red cotton with a hem of gold, hanging from the origin and facing +z. */
const bib = (k: Kit, r: number) => {
  k.at(0, -r * 0.72, 0, () => (pad(k, r * 0.94, r * 0.86, r * 0.14, "red", 20), k.scale(1, 0.92, 1, () => k.turn(90, 0, 0, () => k.hoop(r * 0.94, r * 0.075, { m: "gold", seg: 20, sides: 4 })))));
};

const FUR: Record<string, Mat> = {
  fur: toy("#ff9a24", 0.5), pale: cloth("#fff6e6"), stripe: toy("#3a1c12", 0.5), nose: toy("#ff8f8a", 0.35), ink: toy("#180f12", 0.08), snow: toy("#ffffff", 0.2), gold: { c: "#ffc93c", t: T.metal, r: 0.25, m: 0.55 }, red: toy("#e4231c", 0.45), saddle: cloth("#c01c22"), cloud: cloth("#ffe9c4"),
};
/** The mount: he runs on small clouds with all four paws off the ground, and is broad enough to stand on. */
export const ride: Model = {
  mats: FUR,
  scale: 1.6,
  loose: true,
  build(k) {
    k.at(0, 0, -0.06, () => {
      blob(k, [0, -0.255, -0.02], [0.275, 0.235, 0.4], "fur", 20);
      blob(k, [0, -0.32, 0.04], [0.225, 0.2, 0.36], "pale", 12);
      for (const [z, w] of [[-0.33, 0.6], [-0.24, 0.85], [0.17, 0.9]] as const) k.pair(() => {
        const q = Math.sqrt(1 - ((z + 0.02) / 0.4) ** 2);
        k.tube([0, 0.35, 0.7, 1].map((t): V3 => { const a = 0.12 + t * 1.35 * w; return [Math.sin(a) * 0.279 * q, -0.255 + Math.cos(a) * 0.239 * q, z + t * 0.02]; }), 0.021, { m: "stripe", sides: 6, r2: 0.009, soft: true });
      });
      // The saddle cloth, whose top is where the soles rest.
      k.scale(1, 1, 0.86, () => {
        k.lathe([[0.246, -0.105], [0.236, -0.055], [0.19, -0.012], [0.15, 0], [0, 0]], 24, { m: "saddle" });
        k.lathe([[0.244, -0.116], [0.259, -0.108], [0.251, -0.094], [0.238, -0.094]], 24, { m: "gold" });
      });
      k.pair((s) => {
        // Before and behind, long as in a leap.
        k.tube(flowing([[0.17, -0.3, 0.22], [0.27, -0.38, 0.36], [0.35, -0.4, 0.5]], 3), 0.105, { m: "fur", sides: 10, r2: 0.088 });
        for (const [z, x] of [[0.34, 0.262], [0.42, 0.3]] as const) k.tube([[x - 0.05, -0.262 - (z - 0.3) * 0.2, z], [x + 0.045, -0.285 - (z - 0.3) * 0.2, z], [x + 0.095, -0.37, z - 0.005]], 0.017, { m: "stripe", sides: 5, r2: 0.009, soft: true });
        k.at(0.365, -0.4, 0.57, () => k.turn(-14, 14, 0, () => paw(k, 0.118)));
        blob(k, [0.22, -0.3, -0.27], [0.135, 0.165, 0.18], "fur", 12);
        for (const y of [-0.24, -0.32]) k.tube([[0.31, y, -0.36], [0.358, y - 0.015, -0.27], [0.332, y - 0.02, -0.18]], 0.017, { m: "stripe", sides: 5, r2: 0.008, soft: true });
        k.tube(flowing([[0.25, -0.38, -0.32], [0.32, -0.46, -0.45], [0.35, -0.44, -0.58]], 2), 0.09, { m: "fur", sides: 10, r2: 0.08 });
        k.at(0.355, -0.435, -0.62, () => k.turn(70, 0, 0, () => paw(k, 0.1)));
        for (const [x, y, z, r] of [[0.36, -0.525, 0.5, 0.085], [0.47, -0.545, 0.43, 0.06], [0.37, -0.52, -0.56, 0.075]] as const) blob(k, [x + (s > 0 ? 0 : 0.012), y, z], [r * 1.4, r * 0.8, r], "cloud", 10);
      });
      tail(k, [[0, -0.2, -0.4], [0.04, -0.14, -0.56], [0.16, 0.02, -0.64], [0.2, 0.2, -0.6], [0.1, 0.3, -0.62], [0.08, 0.27, -0.7]], 0.056);
      k.at(0, -0.3, 0.52, () => k.turn(16, 0, 0, () => (bib(k, 0.17), k.at(0, -0.262, 0.026, () => bell(k, 0.046)))));
      k.at(0, -0.155, 0.53, () => k.turn(-6, 0, 0, () => k.scale(0.285, 0.285, 0.285, () => head(k))));
    });
  },
};

/** One of the two before the steps: he sits on a plinth, one paw on a coin (or on a ball), and wears a real bib that somebody has sewn. */
const guard = (treasure: "coin" | "ball"): Model => ({
  mats: {
    ...paints("granite", "carved"), fur: { c: "#b9b09c", t: T.plaster, r: 0.75, s: 0.5 }, pale: { c: "#d2cab6", t: T.plaster, r: 0.75, s: 0.5 }, stripe: { c: "#5f574c", t: T.plaster, r: 0.8, s: 0.5 }, nose: { c: "#a88478", t: T.plaster, r: 0.7, s: 0.5 },
    ink: toy("#201a1a", 0.12), snow: toy("#ffffff", 0.2), gold: { c: "#ffc93c", t: T.metal, r: 0.28, m: 0.6 }, red: { c: "#d8261c", t: T.canvas, r: 0.8 }, trim: { c: "#5a3a16", t: T.dark, r: 0.8 }, candle: { c: "#ff8a3a", t: T.glow, r: 0.3, g: 1.6 },
  },
  scale: 2.4,
  build(k) {
    k.box(1.18, 0.14, 1.18, { m: "granite", b: 0.03 });
    k.at(0, 0.14, 0, () => (k.box(0.98, 0.5, 0.98, { m: "carved", b: 0.03 }), k.at(0, 0.48, 0, () => k.box(1.14, 0.13, 1.14, { m: "granite", b: 0.035 }))));
    k.at(0, 0.38, 0.49, () => (k.at(0, -0.17, 0, () => k.box(0.74, 0.34, 0.03, { m: "granite", b: 0.01 })), k.row(3, 0.46, () => k.at(0, 0, 0.012, () => coin(k, 0.088, "gold", "trim", 12)))));
    k.at(0, 0.74, -0.04, () => {
      // Sitting: a pear of a body, broad thighs, and forelegs as straight as he can hold them.
      k.scale(1, 1, 0.94, () => k.lathe([[0, 0], [0.38, 0.01], [0.43, 0.1], [0.42, 0.24], [0.34, 0.46], [0.24, 0.64], [0, 0.72]], 20, { m: "fur" }));
      blob(k, [0, 0.33, 0.17], [0.24, 0.3, 0.22], "pale", 14);
      k.pair((s) => {
        blob(k, [0.33, 0.17, 0.07], [0.17, 0.2, 0.27], "fur", 12);
        for (const y of [0.13, 0.23]) k.tube([[0.44, y + 0.06, -0.08], [0.498, y + 0.03, 0.04], [0.48, y, 0.17]], 0.024, { m: "stripe", sides: 5, r2: 0.012, soft: true });
        k.at(0.33, 0.08, 0.36, () => paw(k, 0.11));
        const up = s < 0 ? 0.2 : 0;
        k.tube([[0.18, 0.44, 0.2], [0.19, 0.24 + up * 0.6, 0.36], [0.17, 0.1 + up, 0.42]], 0.115, { m: "fur", sides: 10, r2: 0.1 });
        k.at(0.17, 0.09 + up, 0.46, () => paw(k, 0.12));
        for (const [y, a] of [[0.4, 100], [0.52, 104]] as const) k.tube([a, a + 32, a + 64].map((d): V3 => { const t = (d * Math.PI) / 180, r = 0.375 - (y - 0.4) * 0.62; return [Math.sin(t) * r, y, Math.cos(t) * r * 0.94]; }), 0.026, { m: "stripe", sides: 5, r2: 0.012, soft: true });
      });
      if (treasure === "coin") k.at(-0.17, 0.125, 0.52, () => k.turn(-16, 0, 0, () => coin(k, 0.15, "gold", "trim", 22)));
      else k.at(-0.17, 0.085, 0.47, () => (blob(k, [0, 0.01, 0], [0.105, 0.1, 0.105], "gold", 12), k.turn(24, 0, 20, () => k.hoop(0.104, 0.014, { m: "red", seg: 14, sides: 4 }))));
      tail(k, [[0.1, 0.08, -0.36], [0.34, 0.08, -0.42], [0.5, 0.22, -0.36], [0.5, 0.42, -0.3], [0.42, 0.5, -0.3]], 0.062);
      k.at(0, 0.62, 0.05, () => k.turn(14, 0, 0, () => k.lathe([[0.27, -0.03], [0.295, -0.01], [0.28, 0.03], [0.24, 0.04]], 20, { m: "red" })));
      k.at(0, 0.6, 0.35, () => k.turn(-14, 0, 0, () => (bib(k, 0.235), k.at(0, -0.16, 0.03, () => coin(k, 0.075, "gold", "red", 14)))));
      k.at(0, 0.56, 0.44, () => bell(k, 0.066));
      k.at(0, 0.93, 0.1, () => k.scale(0.44, 0.44, 0.44, () => head(k)));
    });
    // What people have left for him: small ingots, and two candles in cups of red glass.
    for (const [x, z, a] of [[-0.42, 0.5, 20], [0.4, 0.5, -14]] as const) k.at(x, 0.745, z, () => k.turn(0, a, 0, () => ingot(k, 0.085, "gold", 6)));
    k.pair(() => k.at(0.5, 0.14, 0.53, () => k.lathe([[0.034, 0], [0.045, 0.02], [0.05, 0.1], [0.04, 0.1], [0, 0.085]], 9, { m: "candle" })));
  },
});
export const guards = [guard("coin"), guard("ball")] as const satisfies readonly [Model, Model];
