/**
 * 陣頭: what the Prince calls into the square. A dragon in pieces that are strung along its path, a lion with two men in it, a god in his chair,
 * and everything that bangs, burns or booms. People are 1.15 tall here; y = 0 is the ground unless a thing says otherwise.
 */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { aim, arc, bulbs, lantern, lath, paints } from "./street.ts";

export const lit = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.3, g }), lacquer = (c: string, r = 0.35): Mat => ({ c, t: T.dark, r, s: 0.4 }), fabric = (c: string): Mat => ({ c, t: T.canvas, r: 0.85, s: 0.4 });
/** Fur, flames and feathers: a lock that starts at the origin along `d` and is bent towards `to` at its tip. */
export const lock = (k: Kit, at: V3, d: V3, to: V3, r: number, m: string, sides = 5) => {
  const on = (t: number): V3 => [at[0] + d[0] * t + to[0] * t * t, at[1] + d[1] * t + to[1] * t * t, at[2] + d[2] * t + to[2] * t * t];
  k.tube([on(0), on(0.35), on(0.7), on(1)], r, { m, sides, r2: r * 0.12 });
};
/** A smooth way through all of the points, with `n` steps from each to the next. */
export const bend = (way: readonly V3[], n = 4): V3[] => way.flatMap((b, i) => {
  if (i === way.length - 1) return [b];
  const a = way[Math.max(0, i - 1)]!, c = way[i + 1]!, d = way[Math.min(way.length - 1, i + 2)]!, on = (t: number, k: 0 | 1 | 2) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
  return Array.from({ length: n }, (_, j): V3 => [on(j / n, 0), on(j / n, 1), on(j / n, 2)]);
});
/** A cloud-scroll in the plane of the front, wound inwards from (r, 0). */
export const scroll = (r: number, turns: number, way: 1 | -1 = 1, n = 16): V2[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, a = t * turns * Math.PI * 2;
  return [Math.cos(a) * r * (1 - t * 0.82), way * Math.sin(a) * r * (1 - t * 0.82)];
});
/** A flat disc looking along +z. */
export const disc = (k: Kit, r: number, d: number, m: string, seg = 16) => k.turn(90, 0, 0, () => k.drum(r, d, seg, { m, b: Math.min(0.012, d * 0.3) }));

// ---- 舞龍 ----

const HIDE: Record<string, Mat> = {
  gold: { c: "#ffc03a", t: T.metal, r: 0.3, m: 0.5, s: 0.4 }, amber: lacquer("#ff9f14", 0.3), belly: lacquer("#c9221a"), fin: lacquer("#e6281c"), seam: lit("#ffd45a", 2.2),
};
const GIRTH = 0.3;
/** Rows of scales over the back and flanks of a tube along z, each lifted at the end that points to the tail. */
export function scales(k: Kit, girth: (z: number) => number, from: number, to: number, rows: number, n: number) {
  const step = (to - from) / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const z = from + (j + 0.5) * step, r = girth(z), wide = ((r * 4.2) / n) * 0.62;
    k.turn(0, 0, -120 + ((i + (j % 2 ? 0.75 : 0.25)) * 240) / n, () => k.at(0, r + 0.008, z, () => k.turn(101, 0, 0, () => k.prism([[-wide, step * 0.2], [-wide * 0.8, -step * 0.42], [0, -step * 0.86], [wide * 0.8, -step * 0.42], [wide, step * 0.2], [0, step * 0.5]], 0.022, { m: (i + j) % 3 ? "gold" : "amber", b: 0 }))));
  }
}
/** The tube itself, with its red belly in plates, and the thread of light along either side that joins up from one piece to the next. */
function trunk(k: Kit, girth: (z: number) => number, from: number, to: number, plates: number) {
  const n = Math.max(2, plates), on = Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
  k.turn(90, 0, 0, () => {
    k.lathe(on.map((z) => [girth(z), z] as const), 14, { m: "amber", from: 58, span: 244 });
    k.lathe(on.slice(0, -1).flatMap((z, i): V2[] => [[girth(z) + 0.022, z], [girth(on[i + 1]!) - 0.004, on[i + 1]!]]), 8, { m: "belly", from: -62, span: 124 });
  });
  k.pair(() => k.tube(on.map((z): V3 => [Math.sin(2.04) * (girth(z) + 0.022), Math.cos(2.04) * (girth(z) + 0.022), z]), 0.022, { m: "seam", sides: 5 }));
}
/** Flames along the spine, blown back towards the tail. */
export const crest = (k: Kit, y: number, z: number, h: number) => k.at(0, y, z, () => k.turn(0, 90, 0, () => {
  k.prism([[-0.09, -0.03], [0.1, -0.03], [0.13, h * 0.35], [0.1, h * 0.62], [0.2, h], [0.02, h * 0.72], [-0.05, h * 0.3]], 0.05, { m: "fin", b: 0.012 });
  k.at(0.02, 0, 0, () => k.prism([[-0.05, 0], [0.05, 0], [0.07, h * 0.4], [0.11, h * 0.72], [0, h * 0.42]], 0.07, { m: "amber", b: 0 }));
}));

/** One length of the body, drawn again and again along the dragon's way. It bulges a little, so that the joints close where the way bends. */
const dragonBody: Model = {
  mats: HIDE,
  loose: true,
  build(k) {
    const girth = (z: number) => GIRTH - 0.018 * (z / 0.33) ** 2;
    trunk(k, girth, -0.38, 0.38, 4);
    scales(k, girth, -0.31, 0.31, 4, 9);
    for (const z of [0.17, -0.14]) crest(k, GIRTH - 0.01, z, 0.2);
  },
};

const FACE: Record<string, Mat> = {
  ...HIDE, ...paints("teal", "blue"), bone: lacquer("#fff3dc", 0.3), gum: lacquer("#8f1220"), tongue: lacquer("#ff5a5e"), dark: lacquer("#17100f", 0.15), eye: lit("#ffd76e", 1.8), throat: lit("#ff6a1c", 2.4), flame: lacquer("#ff7a1c"), snow: fabric("#fdf3e2"), pearl: lit("#ff4a22", 2.2),
};
const JAW: V3 = [0, -0.1, 0.72];
/** The head of the dragon. Its neck begins at the origin, its snout points along +z. */
const dragonHead: Model = {
  mats: FACE,
  parts: { jaw: { at: JAW, axis: [1, 0, 0] } },
  loose: true,
  build(k) {
    const neck = (z: number) => GIRTH - 0.02 + z * 0.12;
    trunk(k, neck, -0.06, 0.6, 4);
    scales(k, neck, -0.02, 0.46, 3, 9);
    crest(k, neck(0.1), 0.12, 0.24);
    // Skull, brow and the long upper jaw.
    k.at(0, -0.24, 0.72, () => k.scale(1.12, 0.98, 1, () => k.ball(0.4, 18, { m: "gold" })));
    k.at(0, 0.0, 1.16, () => k.turn(4, 0, 0, () => (k.box(0.6, 0.27, 0.86, { m: "gold", b: 0.11 }), k.at(0, 0.19, -0.04, () => k.box(0.3, 0.13, 0.78, { m: "amber", b: 0.055 })))));
    for (let i = 0; i < 4; i++) k.at(0, 0.29 - i * 0.012, 0.98 + i * 0.13, () => k.scale(1.9, 0.6, 0.8, () => k.ball(0.075, 8, { m: i % 2 ? "amber" : "gold" })));
    // The lip is rolled back from the teeth.
    k.tube([[-0.32, 0.05, 0.74], [-0.326, 0, 1.18], [-0.275, 0.04, 1.5], [-0.13, 0.1, 1.62], [0, 0.11, 1.64], [0.13, 0.1, 1.62], [0.275, 0.04, 1.5], [0.326, 0, 1.18], [0.32, 0.05, 0.74]], 0.052, { m: "fin", sides: 7 });
    k.at(0, -0.015, 1.12, () => k.box(0.52, 0.03, 0.8, { m: "gum", b: 0 }));
    k.pair(() => {
      for (let i = 0; i < 5; i++) k.at(0.285 - (i > 3 ? 0.06 : 0), 0.01, 0.92 + i * 0.145, () => aim(k, [0.05, -1, 0], () => k.lathe([[0.04, 0], [0, i === 3 ? 0.24 : 0.12]], 5, { m: "bone" })));
      k.at(0.08, 0.05, 1.6, () => aim(k, [0, -1, 0.1], () => k.lathe([[0.04, 0], [0, 0.11]], 5, { m: "bone" })));
      // Nostrils that curl, long whiskers from beside them.
      k.at(0.15, 0.24, 1.5, () => (k.ball(0.115, 10, { m: "gold" }), k.at(0.02, 0.09, 0.1, () => k.ball(0.045, 7, { m: "dark" }))));
      k.at(0.25, 0.27, 1.42, () => k.turn(0, 70, 0, () => k.tube(scroll(0.09, 1.2).map(([x, y]): V3 => [x, y, 0]), 0.026, { m: "fin", sides: 5, r2: 0.012 })));
      k.tube(bend([[0.26, 0.2, 1.52], [0.5, 0.34, 1.7], [0.72, 0.24, 1.62], [0.88, 0.36, 1.36], [1.02, 0.6, 1.14], [0.92, 0.76, 1.0]]), 0.036, { m: "amber", sides: 6, r2: 0.01 });
      // Eyes like lamps under brows of green flame.
      k.at(0.3, 0.2, 1.0, () => k.turn(0, 32, 0, () => {
        k.ball(0.165, 14, { m: "eye" });
        k.at(0, 0.075, 0.105, () => k.ball(0.08, 10, { m: "dark" }));
        k.at(0.03, 0.18, 0.165, () => k.ball(0.02, 6, { m: "snow" }));
        k.at(0, 0.165, 0.03, () => k.turn(90, 0, 0, () => k.hoop(0.165, 0.032, { m: "fin", seg: 16, sides: 5 })));
      }));
      for (const [i, m] of (["teal", "blue", "teal", "blue", "teal"] as const).entries()) lock(k, [0.2 + i * 0.075, 0.5 - i * 0.03, 1.08 - i * 0.05], [0.05 + i * 0.05, 0.16, -0.1], [0.06, 0.1, -0.2], 0.062, m);
      // Antlers.
      k.tube(bend([[0.17, 0.5, 0.78], [0.27, 0.72, 0.62], [0.31, 0.88, 0.36], [0.44, 1.02, 0.14], [0.46, 1.14, 0]], 3), 0.066, { m: "bone", sides: 7, r2: 0.018 });
      k.tube(bend([[0.29, 0.8, 0.5], [0.45, 0.94, 0.5], [0.52, 1.08, 0.42]], 3), 0.045, { m: "bone", sides: 6, r2: 0.014 });
      k.tube([[0.33, 0.9, 0.32], [0.3, 1.04, 0.24], [0.33, 1.15, 0.22]], 0.036, { m: "bone", sides: 5, r2: 0.012 });
      k.at(0.19, 0.53, 0.76, () => aim(k, [0.3, 0.8, -0.45], () => k.hoop(0.075, 0.024, { m: "fin", seg: 10, sides: 5 })));
      // Ears.
      k.at(0.42, 0.26, 0.68, () => aim(k, [1, 0.45, -0.55], () => k.scale(1, 1, 0.45, () => (k.lathe([[0.05, 0], [0.13, 0.14], [0, 0.4]], 7, { m: "gold" }), k.at(0, 0.05, 0.09, () => k.lathe([[0.03, 0], [0.075, 0.1], [0, 0.26]], 6, { m: "fin" }))))));
      // Curls on the cheeks.
      k.at(0.43, 0.02, 0.86, () => k.turn(0, 74, 0, () => (k.tube(scroll(0.16, 1.4, -1).map(([x, y]): V3 => [x, y, 0]), 0.04, { m: "teal", sides: 6, r2: 0.018 }), k.at(0, -0.05, 0, () => k.ball(0.05, 7, { m: "seam" })))));
    });
    // A red pearl on the brow, set in gold.
    k.at(0, 0.44, 1.0, () => (k.ball(0.09, 10, { m: "pearl" }), k.at(0, 0.03, 0, () => k.hoop(0.095, 0.026, { m: "gold", seg: 14, sides: 5 }))));
    // Three rings of mane, the hindmost widest.
    for (const [z, r, n, long, w, m1, m2] of [[0.72, 0.36, 12, 0.36, 0.07, "flame", "fin"], [0.58, 0.36, 13, 0.52, 0.08, "fin", "flame"], [0.42, 0.3, 11, 0.6, 0.075, "snow", "seam"]] as const) for (let i = 0; i < n; i++) {
      const a = ((-128 + (i * 256) / (n - 1)) * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
      lock(k, [s * r, 0.04 + c * r, z], [s * long * 0.95, c * long * 0.95 - 0.06, -long * 0.1], [s * long * -0.3, c * long * -0.25 + 0.2, -long * 0.8], w, i % 2 && m2 !== "seam" ? m2 : m1);
    }
    k.at(0, -0.08, 0.84, () => k.scale(0.9, 0.6, 0.6, () => k.ball(0.2, 9, { m: "throat" })));
    k.moving("jaw", () => k.at(...JAW, () => k.turn(20, 0, 0, () => {
      k.at(0, -0.19, 0.38, () => k.box(0.5, 0.15, 0.84, { m: "gold", b: 0.065 }));
      k.at(0, -0.06, 0.4, () => k.box(0.42, 0.03, 0.74, { m: "gum", b: 0 }));
      k.tube([[-0.25, -0.03, 0], [-0.27, -0.05, 0.42], [-0.2, -0.04, 0.74], [0, -0.03, 0.83], [0.2, -0.04, 0.74], [0.27, -0.05, 0.42], [0.25, -0.03, 0]], 0.045, { m: "fin", sides: 7 });
      k.pair(() => { for (let i = 0; i < 4; i++) k.at(0.23 - (i > 2 ? 0.05 : 0), -0.02, 0.24 + i * 0.16, () => k.lathe([[0.034, 0], [0, i === 2 ? 0.17 : 0.1]], 5, { m: "bone" })); });
      k.tube([[0, -0.02, 0.05], [0, 0.03, 0.4], [0, 0.03, 0.68], [0, 0.12, 0.86]], 0.11, { m: "tongue", sides: 8, r2: 0.03 });
      // Its beard.
      for (let i = 0; i < 9; i++) {
        const a = ((i - 4) / 4) * 1.35;
        lock(k, [Math.sin(a) * 0.22, -0.14, 0.4 + Math.cos(a) * 0.3], [Math.sin(a) * 0.1, -0.24, 0.02], [Math.sin(a) * 0.04, -0.08, -0.16], 0.05, i % 2 ? "snow" : "flame");
      }
    })));
  },
};

/** Its tail: tapering along -z from the origin, and ending in fire. */
const dragonTail: Model = {
  mats: { ...HIDE, flame: lacquer("#ff7a1c"), snow: fabric("#fdf3e2") },
  loose: true,
  build(k) {
    const girth = (z: number) => 0.05 + (GIRTH - 0.07) * Math.min(1, (z + 0.76) / 0.79) ** 0.8;
    trunk(k, girth, -0.74, 0.03, 6);
    scales(k, girth, -0.68, 0, 6, 8);
    for (const [z, h] of [[-0.08, 0.2], [-0.32, 0.18], [-0.54, 0.15]] as const) crest(k, girth(z), z, h);
    // Fire, in the upright plane and, smaller, across it.
    const fire: V2[] = [[0, -0.05], [0.12, -0.1], [0.2, -0.24], [0.4, -0.3], [0.3, -0.16], [0.52, -0.08], [0.36, 0.0], [0.62, 0.14], [0.36, 0.13], [0.44, 0.34], [0.22, 0.2], [0.14, 0.36], [0.08, 0.14], [0, 0.05]];
    k.at(0, 0, -0.58, () => k.turn(0, 90, 0, () => k.scale(1, 1.35, 1, () => {
      k.prism(fire, 0.05, { m: "fin", b: 0.014 });
      k.at(0.02, 0.01, 0, () => k.scale(0.62, 0.62, 1.6, () => k.prism(fire, 0.05, { m: "flame", b: 0 })));
      k.at(0.04, 0.01, 0, () => k.scale(0.34, 0.34, 2.2, () => k.prism(fire, 0.05, { m: "seam", b: 0 })));
    })));
    k.pair(() => { for (const [i, m] of (["fin", "flame", "snow"] as const).entries()) lock(k, [0.04, -0.01, -0.58 - i * 0.05], [0.24 - i * 0.04, 0.03, -0.12 - i * 0.05], [-0.02, 0.04, -0.2], 0.05, m); });
  },
};

// ---- 舞獅 ----

const MANE: V3 = [0, 0.98, 0.34], CHIN: V3 = [0, 0.86, 0.46];
/** Two men under one skin. The head nods about the neck; the jaw drops by itself. */
const lionDance: Model = {
  mats: {
    ...paints("gold"), red: lacquer("#e0241a"), skin: fabric("#d9261c"), amber: fabric("#ffb01f"), snow: fabric("#fff6e6"), teal: lacquer("#12a08c"), blue: lacquer("#2460d8"), dark: lacquer("#17100f", 0.15), gum: lacquer("#7c0f1a"), tongue: lacquer("#ff6a6e"), eye: lit("#fffbe6", 1.5), pom: fabric("#ff3b6b"), shoe: fabric("#1d1a22"), mirror: { c: "#cfe8ff", t: T.crystal, r: 0.05, g: 2 }, seam: lit("#ffd45a", 2.4),
  },
  parts: { head: { at: MANE, axis: [1, 0, 0] }, jaw: { at: CHIN, axis: [1, 0, 0] } },
  loose: true,
  build(k) {
    // Legs in shaggy trousers: the one in front stands astride, the one behind stoops.
    for (const [z, wide, lead] of [[0.28, 0.2, 0.12], [-0.72, 0.19, -0.1]] as const) for (const s of [1, -1]) k.at(s * wide, 0, z + s * lead, () => {
      k.lathe([[0.075, 0.06], [0.12, 0.16], [0.14, 0.42], [0.16, 0.7]], 9, { m: "amber" });
      for (const [y, r, m] of [[0.2, 0.125, "snow"], [0.36, 0.145, "skin"], [0.52, 0.155, "snow"]] as const) k.around(9, 0, () => k.at(0, y - 0.13, r - 0.02, () => k.turn(-10, 0, 0, () => k.prism([[-0.05, 0.16], [-0.03, 0.02], [0, -0.02], [0.03, 0.02], [0.05, 0.16]], 0.03, { m, b: 0 }))));
      k.at(0, 0, 0.05, () => k.box(0.15, 0.1, 0.27, { m: "shoe", b: 0.035 }));
      k.at(0, 0.09, 0.17, () => k.ball(0.045, 7, { m: "pom" }));
    });
    // The skin over their backs: high at the shoulders, hollow in the middle, high again over the one who stoops.
    const back = (z: number) => 1.02 + 0.07 * Math.cos((z + 0.25) * 5.2) - 0.1 * Math.max(0, -z - 0.7) * 2, broad = (z: number) => 0.4 - 0.16 * Math.max(0, -z - 0.75) * 1.6;
    const zs = Array.from({ length: 10 }, (_, i) => -1.12 + (i * 1.52) / 9);
    zs.slice(0, -1).forEach((z0, i) => {
      const z = z0 + 0.085, h = back(z), w = broad(z), m = i % 3 === 1 ? "amber" : "skin";
      k.at(0, 0.42, z, () => k.scale(w, h - 0.42, 1, () => k.turn(90, 0, 0, () => k.at(0, -0.11, 0, () => k.lathe([[1, 0], [1.02, 0.11], [1, 0.22]], 14, { m, from: 82, span: 196 })))));
      // Every length ends in a fringe that lies over the next.
      for (let j = 0; j < 13; j++) {
        const a = ((-98 + (j * 196) / 12) * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
        lock(k, [s * w * 1.0, 0.42 + c * (h - 0.42) * 1.0, z - 0.02], [s * 0.07, c * 0.05 - 0.02, -0.12], [s * -0.03, -0.11, -0.05], 0.05, i % 3 === 1 ? "skin" : j % 2 ? "snow" : "amber", 4);
      }
    });
    // A row of rosettes down the spine, a hem of tassels, and beads of light above it.
    zs.slice(1, -2).forEach((z, i) => k.at(0, back(z) + 0.02, z, () => (k.scale(1, 0.6, 1, () => k.ball(0.095, 9, { m: i % 2 ? "teal" : "blue" })), k.at(0, 0.09, 0, () => k.ball(0.04, 6, { m: "seam" })))));
    k.pair(() => {
      zs.forEach((z) => k.at(broad(z) * 1.01, 0.4, z, () => (k.at(0, -0.16, 0, () => k.lathe([[0.045, 0], [0.03, 0.12], [0.014, 0.2]], 6, { m: "amber" })), k.at(0.01, 0.05, 0, () => k.ball(0.028, 6, { m: "seam" })))));
      k.tube(zs.map((z): V3 => [broad(z) * 1.02, 0.42, z]), 0.028, { m: "gold", sides: 5 });
    });
    // Its tail.
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, q = 0.05 * Math.sqrt(i);
      lock(k, [Math.cos(a) * q, 0.86 + Math.sin(a) * q, -1.08], [Math.cos(a) * 0.12, 0.26 + Math.sin(a) * 0.1, -0.14], [Math.cos(a) * 0.05, 0.12, -0.16], 0.06, (["amber", "snow", "skin"] as const)[i % 3]!);
    }
    k.moving("head", () => k.at(0, 0, 0.42, () => {
      // A broad face: brow, muzzle, and the roof of the mouth.
      k.at(0, 0.9, 0.12, () => k.scale(1.12, 1.0, 0.9, () => k.ball(0.39, 18, { m: "red" })));
      k.at(0, 0.96, 0.44, () => (k.box(0.74, 0.2, 0.34, { m: "red", b: 0.08 }), k.at(0, -0.015, 0, () => k.box(0.66, 0.03, 0.3, { m: "gum", b: 0 }))));
      k.tube([[-0.4, 0.99, 0.2], [-0.4, 0.97, 0.46], [-0.28, 0.98, 0.62], [0, 1.0, 0.66], [0.28, 0.98, 0.62], [0.4, 0.97, 0.46], [0.4, 0.99, 0.2]], 0.045, { m: "gold", sides: 7 });
      k.at(0, 1.13, 0.58, () => (k.scale(1.5, 0.9, 0.9, () => k.ball(0.09, 10, { m: "teal" })), k.pair(() => k.at(0.1, 0.01, 0.0, () => k.ball(0.06, 8, { m: "teal" })))));
      k.row(8, 0.5, (i) => k.at(0, 0.9 - (i === 0 || i === 7 ? 0.05 : 0), 0.57, () => k.box(0.055, i === 0 || i === 7 ? 0.13 : 0.08, 0.04, { m: "snow", b: 0.01 })));
      k.pair(() => {
        // Great round eyes with lids that seem to blink, set in gold and fur.
        k.at(0.2, 1.27, 0.42, () => k.turn(-14, 16, 0, () => {
          k.at(0, -0.135, 0, () => k.ball(0.135, 14, { m: "eye" }));
          k.at(0, 0.0, 0.115, () => disc(k, 0.07, 0.025, "dark", 12));
          k.at(0.02, 0.025, 0.14, () => k.ball(0.018, 5, { m: "eye" }));
          k.at(0, 0, 0.02, () => k.turn(90, 0, 0, () => k.hoop(0.145, 0.03, { m: "gold", seg: 16, sides: 5 })));
          for (let i = 0; i < 8; i++) {
            const a = ((-10 + i * 28) * Math.PI) / 180;
            lock(k, [Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0], [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.04], [Math.cos(a) * 0.03, 0.02, -0.02], 0.042, i % 2 ? "snow" : "amber", 4);
          }
        }));
        // Whorls painted on the cheeks, ears, and tufts beside the mouth.
        k.at(0.4, 1.06, 0.36, () => k.turn(0, 66, 0, () => k.tube(scroll(0.12, 1.4).map(([x, y]): V3 => [x, y, 0]), 0.026, { m: "gold", sides: 5, r2: 0.014 })));
        k.at(0.36, 1.42, 0.08, () => aim(k, [0.75, 0.7, -0.1], () => k.scale(1, 1, 0.5, () => (k.lathe([[0.06, 0], [0.13, 0.12], [0.1, 0.24], [0, 0.32]], 9, { m: "red" }), k.at(0, 0.04, 0.09, () => k.lathe([[0.04, 0], [0.085, 0.1], [0, 0.22]], 7, { m: "snow" }))))));
        for (let i = 0; i < 5; i++) lock(k, [0.42, 1.12 - i * 0.05, 0.3 - i * 0.07], [0.16, 0.04 - i * 0.03, -0.02], [0.02, -0.1, -0.05], 0.05, i % 2 ? "amber" : "snow", 4);
      });
      // A mirror against evil on the brow, a horn over it.
      k.at(0, 1.5, 0.34, () => k.turn(-34, 0, 0, () => (disc(k, 0.095, 0.04, "gold", 14), k.at(0, 0, 0.03, () => disc(k, 0.07, 0.02, "mirror", 14)))));
      k.tube(bend([[0, 1.52, 0.2], [0, 1.66, 0.18], [0, 1.74, 0.1], [0, 1.77, 0]]), 0.085, { m: "teal", sides: 8, r2: 0.03 });
      for (const [x, m] of [[-0.17, "pom"], [0.17, "pom"]] as const) (k.tube([[x, 1.5, 0.22], [x * 1.25, 1.64, 0.26]], 0.014, { m: "gold", sides: 4 }), k.at(x * 1.25, 1.62, 0.26, () => k.ball(0.055, 8, { m })));
      // A ridge of fur over the crown, and more of it down the back of the head.
      for (let i = 0; i < 6; i++) k.pair(() => lock(k, [0.05, 1.67 - i * i * 0.012, 0.13 - i * 0.085], [0.07, 0.12, -0.08], [0, -0.05, -0.12], 0.055, (["snow", "amber"] as const)[i % 2]!, 4));
      for (const [y, n] of [[1.42, 7], [1.24, 8], [1.06, 7]] as const) for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * 0.62;
        lock(k, [x, y, -0.2 + Math.abs(x) * 0.3 + Math.abs(y - 1.24) * 0.35], [x * 0.2, 0.02, -0.12], [0, -0.17, -0.04], 0.06, (["amber", "snow", "skin"] as const)[(i + n) % 3]!, 4);
      }
      // The mane frames the face and falls over the neck.
      for (const [z, r, n, long, a0] of [[0.1, 0.4, 17, 0.2, 112], [-0.04, 0.38, 15, 0.26, 116], [-0.18, 0.33, 13, 0.3, 120]] as const) for (let i = 0; i < n; i++) {
        const a = ((-a0 + (i * 2 * a0) / (n - 1)) * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
        lock(k, [s * r * 1.08, 1.24 + c * r * 0.92, z], [s * long * 0.8, c * long * 0.6, -0.08], [0, -0.06, -long * 0.5], 0.058, (["snow", "amber", "skin"] as const)[(i + (z < 0 ? 1 : 0)) % 3]!, 4);
      }
    }));
    k.moving("jaw", () => k.at(0, 0, 0.42, () => {
      k.at(0, 0.68, 0.36, () => k.box(0.66, 0.13, 0.46, { m: "red", b: 0.055 }));
      k.at(0, 0.8, 0.36, () => k.box(0.58, 0.02, 0.4, { m: "gum", b: 0 }));
      k.tube([[-0.34, 0.82, 0.12], [-0.34, 0.81, 0.42], [-0.22, 0.81, 0.58], [0, 0.81, 0.62], [0.22, 0.81, 0.58], [0.34, 0.81, 0.42], [0.34, 0.82, 0.12]], 0.038, { m: "gold", sides: 6 });
      k.tube([[0, 0.82, 0.2], [0, 0.86, 0.44], [0, 0.84, 0.62], [0, 0.78, 0.72]], 0.1, { m: "tongue", sides: 8, r2: 0.05 });
      k.row(7, 0.42, () => k.at(0, 0.82, 0.54, () => k.box(0.05, 0.06, 0.035, { m: "snow", b: 0.01 })));
      for (let i = 0; i < 11; i++) {
        const a = ((i - 5) / 5) * 1.5;
        lock(k, [Math.sin(a) * 0.3, 0.71, 0.32 + Math.cos(a) * 0.24], [Math.sin(a) * 0.08, -0.16, 0.06], [0, -0.1, -0.06], 0.052, i % 2 ? "amber" : "snow", 4);
      }
    }));
  },
};

// ---- 神轎 ----

/** One of those who bear the chair, facing +x, the pole on the shoulder towards the middle. */
function bearer(k: Kit, x: number, side: 1 | -1, legs: readonly [string, string]) {
  const z = side * 0.6;
  legs.forEach((part, i) => k.moving(part, () => k.at(x, 0, z + (i ? 0.08 : -0.08), () => {
    k.box(0.13, 0.36, 0.12, { m: "white", b: 0.015 });
    k.at(0, 0.05, 0, () => k.box(0.14, 0.12, 0.13, { m: "red", b: 0 }));
    k.at(0.035, 0, 0, () => k.box(0.21, 0.07, 0.125, { m: "dark", b: 0.02 }));
  })));
  k.at(x, 0, z, () => {
    k.at(0, 0.32, 0, () => k.lathe([[0.18, 0], [0.165, 0.2], [0.15, 0.32], [0.07, 0.39], [0, 0.39]], 10, { m: "coat" }));
    k.at(0, 0.44, 0, () => k.hoop(0.172, 0.03, { m: "red", seg: 10, sides: 5 }));
    // One hand on the pole, the other swinging.
    k.tube([[0.02, 0.64, -side * 0.15], [0.14, 0.56, -side * 0.2], [0.17, 0.76, -side * 0.17]], 0.05, { m: "coat", sides: 6 });
    k.at(0.17, 0.76, -side * 0.17, () => k.ball(0.052, 7, { m: "skin" }));
    k.tube([[0, 0.64, side * 0.15], [0.02, 0.5, side * 0.22], [0.14, 0.42, side * 0.21]], 0.05, { m: "coat", sides: 6 });
    k.at(0.16, 0.38, side * 0.21, () => k.ball(0.052, 7, { m: "skin" }));
    k.at(0.02, 0.69, 0, () => {
      k.ball(0.17, 12, { m: "skin" });
      k.lathe([[0.176, 0.19], [0.17, 0.27], [0.11, 0.345], [0, 0.36]], 12, { m: "dark" });
      k.at(0, 0.2, 0, () => k.lathe([[0.178, 0], [0.186, 0.03], [0.178, 0.065]], 12, { m: "amber" }));
      for (const s of [1, -1]) k.at(0.155, 0.13, s * 0.06, () => k.ball(0.022, 5, { m: "dark" }));
      k.at(-0.18, 0.2, 0.02, () => k.turn(0, 0, 24, () => k.at(0, -0.12, 0, () => k.box(0.02, 0.15, 0.05, { m: "amber", b: 0 }))));
    });
  });
}
/** A little roof whose four corners fly up, `w` by `d` at the eaves, risen by `h`. */
function canopy(k: Kit, w: number, d: number, h: number, top: number) {
  k.sides(0, 0, (_, i) => {
    const a = (i % 2 ? d : w) / 2, b = (i % 2 ? w : d) / 2, n = 7;
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) / n) * 2 - 1, up = Math.abs(u) ** 3 * 0.1, s = top / Math.max(a, b);
      k.tube([[u * a * s, h, b * s], [u * a * (s + 1) * 0.5, h * 0.36 + up * 0.2, b * (s + 1) * 0.5], [u * a, up, b]], ((a * 2) / n) * 0.42, { m: "tile", sides: 6, r2: ((a * 2) / n) * 0.56 });
      k.at(u * a, up, b + 0.01, () => disc(k, ((a * 2) / n) * 0.42, 0.03, "gold", 7));
    }
    k.tube(Array.from({ length: 9 }, (_, j): V3 => { const u = j / 4 - 1; return [u * a * 1.03, Math.abs(u) ** 3 * 0.1 - 0.05, b - 0.01]; }), 0.03, { m: "gold", sides: 5 });
  });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.tube([[x * top * 0.5, h + 0.03, z * top * 0.5], [(x * w) / 3.4, h * 0.42 + 0.06, (z * d) / 3.4], [(x * w) / 2, 0.14, (z * d) / 2], [x * (w / 2 + 0.05), 0.23, z * (d / 2 + 0.05)]], 0.04, { m: "gold", sides: 6, r2: 0.014 });
}
/** The god's chair on two poles, on the shoulders of four, going towards +x. */
const palanquin: Model = {
  mats: {
    ...paints("red", "crimson", "gold", "white", "teal", "blue", "paper", "bulb"), tile: lacquer("#ff8a1e", 0.3), dark: fabric("#201a22"), coat: fabric("#ffb81f"), amber: fabric("#e6281c"), skin: { c: "#d79c74", t: T.plaster, r: 0.7 }, hall: lit("#ffa23c", 1.7), jade: lacquer("#1f9c6a"), silk: fabric("#e0241a"), hem: lit("#ffcf5c", 1.8), face: { c: "#f0b48a", t: T.plaster, r: 0.6 },
  },
  parts: { legsA: { at: [0.94, 0.33, 0], axis: [0, 0, 1] }, legsB: { at: [0.94, 0.33, 0], axis: [0, 0, 1] }, legsC: { at: [-0.94, 0.33, 0], axis: [0, 0, 1] }, legsD: { at: [-0.94, 0.33, 0], axis: [0, 0, 1] } },
  loose: true,
  build(k) {
    for (const side of [1, -1] as const) {
      bearer(k, 0.94, side, ["legsA", "legsB"]);
      bearer(k, -0.94, side, ["legsC", "legsD"]);
      k.tube([[-1.3, 0.76, side * 0.45], [1.3, 0.76, side * 0.45]], 0.05, { m: "red", sides: 8 });
      for (const x of [-1.3, 1.3]) k.at(x, 0.76, side * 0.45, () => k.turn(0, 0, x > 0 ? -90 : 90, () => k.lathe([[0.058, -0.12], [0.075, -0.02], [0.07, 0.04], [0, 0.09]], 9, { m: "gold" })));
      for (const x of [-0.62, 0.62]) k.at(x, 0.76, side * 0.45, () => k.turn(0, 0, 90, () => k.at(0, -0.04, 0, () => k.drum(0.066, 0.08, 9, { m: "gold" }))));
    }
    for (const x of [-0.7, 0.7]) k.tube([[x, 0.72, -0.48], [x, 0.72, 0.48]], 0.04, { m: "crimson", sides: 6 });
    // A foot in three steps, with a cloth below it.
    k.at(0, 0.5, 0, () => {
      k.box(1.0, 0.1, 0.78, { m: "gold", b: 0.03 });
      k.at(0, 0.1, 0, () => k.box(0.88, 0.14, 0.66, { m: "crimson", b: 0.02 }));
      k.at(0, 0.24, 0, () => k.box(0.98, 0.07, 0.76, { m: "gold", b: 0.025 }));
      k.sides(0.88, 0.66, (w) => k.row(5, w - 0.16, (i) => k.at(0, 0.17, 0, () => (k.turn(0, 0, 45, () => k.box(0.075, 0.075, 0.03, { m: i % 2 ? "teal" : "hem", b: 0 }))))));
      k.sides(1.0, 0.78, (w) => k.row(Math.round(w / 0.1), w - 0.1, (i) => k.at(0, -0.14, -0.01, () => k.box(0.085, 0.16, 0.02, { m: i % 2 ? "silk" : "coat", b: 0 }))));
    });
    k.at(0, 0.81, 0, () => {
      // Posts with dragons wound round them, a gallery between.
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.at(x * 0.4, 0, z * 0.29, () => (k.drum(0.04, 0.62, 8, { m: "red" }), k.tube(Array.from({ length: 15 }, (_, i): V3 => [Math.cos(i * 0.9) * 0.052, 0.05 + i * 0.037, Math.sin(i * 0.9) * 0.052]), 0.022, { m: "gold", sides: 5 })));
      k.sides(0.8, 0.58, (w, i) => {
        if (!i || i === 2) (k.at(0, 0.0, -0.02, () => k.box(w - 0.08, 0.12, 0.03, { m: "teal", b: 0 })), k.at(0, 0.12, -0.02, () => k.box(w - 0.06, 0.03, 0.05, { m: "gold", b: 0 })));
        k.at(0, 0.52, 0, () => k.box(w + 0.06, 0.1, 0.05, { m: "blue", b: 0.01 }));
        k.at(0, 0.545, 0.028, () => k.row(5, w - 0.14, (j) => k.ball(0.026, 6, { m: j % 2 ? "hem" : "gold" })));
        // Curtains drawn aside.
        k.pair(() => k.at(w / 2 - 0.1, 0.05, -0.02, () => k.prism([[-0.01, 0], [0.06, 0], [0.06, 0.47], [-0.1, 0.47], [-0.02, 0.24]], 0.03, { m: "silk", b: 0 })));
      });
      // The god himself, before a glowing screen, in a robe and a crown with beads.
      k.at(-0.26, 0, 0, () => k.box(0.03, 0.55, 0.46, { m: "hall", b: 0 }));
      k.at(0.02, 0, 0, () => {
        k.box(0.3, 0.12, 0.34, { m: "gold", b: 0.02 });
        k.at(0, 0.1, 0, () => k.lathe([[0.17, 0], [0.15, 0.12], [0.09, 0.24], [0, 0.25]], 10, { m: "amber" }));
        k.at(0, 0.24, 0, () => k.hoop(0.095, 0.02, { m: "gold", seg: 10, sides: 5 }));
        k.at(0, 0.32, 0, () => k.ball(0.075, 10, { m: "face" }));
        k.at(0.055, 0.24, 0, () => k.prism([[-0.03, 0.1], [0, 0], [0.03, 0.1]], 0.05, { m: "dark", b: 0 }));
        k.at(0, 0.44, 0, () => (k.lathe([[0.08, 0], [0.075, 0.06], [0, 0.07]], 8, { m: "gold" }), k.at(0, 0.065, 0, () => k.box(0.2, 0.02, 0.13, { m: "gold", b: 0 }))));
      });
    });
    k.at(0, 1.45, 0, () => {
      k.box(0.96, 0.06, 0.74, { m: "gold", b: 0.02 });
      k.at(0, 0.06, 0, () => canopy(k, 1.24, 1.0, 0.24, 0.3));
      k.at(0, 0.26, 0, () => (k.box(0.5, 0.1, 0.36, { m: "crimson", b: 0 }), k.sides(0.5, 0.36, (w) => k.row(4, w - 0.12, () => k.at(0, 0.025, 0, () => k.box(0.05, 0.055, 0.02, { m: "hall", b: 0 }))))));
      k.at(0, 0.37, 0, () => canopy(k, 0.74, 0.58, 0.16, 0.12));
      k.at(0, 0.54, 0, () => (k.lathe([[0.09, 0], [0.11, 0.03], [0.04, 0.06], [0.075, 0.12], [0.03, 0.17], [0, 0.24]], 9, { m: "gold" }), k.at(0, 0.17, 0, () => k.ball(0.04, 8, { m: "hem" }))));
      // Lanterns at the corners, tassels and a string of lights at the eaves.
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.at(x * 0.64, 0.24, z * 0.52, () => lantern(k, 0.095, { drop: 0.05, seg: 9 }));
      k.sides(1.2, 0.96, (w) => bulbs(k, Array.from({ length: 6 }, (_, i): V3 => { const u = (i - 2.5) / 2.5; return [u * w * 0.42, 0.02 + Math.abs(u) ** 3 * 0.07, 0.01]; }), 0.026));
    });
    // Flags behind the chair.
    for (const [z, m] of [[0.3, "jade"], [-0.3, "blue"]] as const) k.at(-0.5, 0.82, z, () => k.turn(0, 0, 14, () => (k.tube([[0, 0, 0], [0, 1.0, 0]], 0.016, { m: "gold", sides: 5 }), k.prism([[0, 0.98], [-0.42, 0.8], [0, 0.56]], 0.018, { m, b: 0 }), k.prism([[-0.01, 1.01], [-0.48, 0.8], [-0.01, 0.53]], 0.008, { m: "gold", b: 0 }))));
  },
};

// ---- 大鼓、重低音 ----

/** How far the drum is tipped towards the front, and where the middle of its skin is. */
const TIP = 14, SKIN: V3 = [0, 1.38, 0.17];
const taiko: Model = {
  mats: { ...paints("red", "crimson", "gold", "teal"), hide: { c: "#f0dcb2", t: T.plaster, r: 0.6, s: 0.4 }, ink: lacquer("#c3201a"), night: lacquer("#1c2a5e"), cloth: fabric("#d6261c"), hem: lit("#ffcf5c", 1.6) },
  parts: { skin: { at: SKIN, axis: [0, 0, 1] } },
  loose: true,
  build(k) {
    // A cradle on six feet, tied with red cloth.
    k.around(6, 0.86, () => (k.box(0.2, 0.12, 0.34, { m: "crimson", b: 0.03 }), k.at(0, 0.1, -0.02, () => k.box(0.13, 0.5, 0.14, { m: "crimson", b: 0.025 })), k.at(0, 0.06, 0.17, () => disc(k, 0.055, 0.04, "gold", 9))), 30);
    k.at(0, 0.36, 0, () => k.hoop(0.84, 0.06, { m: "crimson", seg: 24, sides: 6 }));
    k.at(...SKIN, () => k.turn(TIP, 0, 0, () => {
      k.at(0, -0.98, 0, () => k.lathe([[0.94, 0], [1.03, 0.12], [1.1, 0.36], [1.12, 0.52], [1.1, 0.7], [1.04, 0.95]], 40, { m: "red" }));
      for (const y of [-0.88, -0.1]) k.at(0, y, 0, () => k.hoop(1.05, 0.026, { m: "gold", seg: 40, sides: 5 }));
      k.at(0, -0.06, 0, () => k.lathe([[1.045, 0], [1.075, 0.02], [1.075, 0.05], [1.02, 0.075], [0.98, 0.065], [0.98, -0.12]], 40, { m: "hide" }));
      for (const y of [-0.045, -0.93]) k.around(40, y > -0.5 ? 1.07 : 0.985, () => k.at(0, y - 0.012, 0, () => k.ball(0.028, 6, { m: "gold" })));
      // Clouds in gold on the belly, and rings to carry it by.
      k.around(8, 1.12, (i) => k.at(0, -0.46, 0, () => {
        if (i % 2) return void (disc(k, 0.12, 0.03, "gold", 14), k.at(0, 0, 0.02, () => disc(k, 0.08, 0.03, "teal", 12)), k.at(0, -0.1, 0.05, () => k.turn(90, 0, 0, () => k.hoop(0.1, 0.02, { m: "gold", seg: 14, sides: 5 }))));
        k.pair(() => (k.tube(scroll(0.13, 1.35).map(([x, y]): V3 => [x - 0.14, y, 0.01 - Math.abs(x - 0.14) * 0.06]), 0.025, { m: "gold", sides: 5, r2: 0.012 }), k.tube(bend([[0, 0, 0.015], [-0.05, -0.13, 0.01], [-0.18, -0.18, -0.005], [-0.33, -0.11, -0.04]]), 0.024, { m: "gold", sides: 5, r2: 0.01 })));
      }));
    }));
    k.moving("skin", () => k.at(...SKIN, () => k.turn(TIP, 0, 0, () => {
      k.lathe([[0.985, 0.008], [0.6, 0.014], [0, 0.016]], 40, { m: "hide" });
      // 太極, seen from in front with its red side up. Every layer lies a little higher than the one below it.
      const R = 0.5, flat = (y: number, f: () => void) => k.at(0, y, 0, () => k.turn(-90, 0, 0, f)), half = (r: number, from: number) => arc(r, from, from + 180, 16);
      flat(0.018, () => (k.prism(half(R, 0), 0.01, { m: "ink", b: 0 }), k.prism(half(R, 180), 0.01, { m: "night", b: 0 })));
      for (const [x, m, dot] of [[-R / 2, "ink", "night"], [R / 2, "night", "ink"]] as const) k.at(x, 0, 0, () => (k.at(0, 0.018, 0, () => k.drum(R / 2, 0.012, 20, { m, b: 0 })), k.at(0, 0.027, 0, () => k.drum(R * 0.15, 0.01, 12, { m: dot, b: 0 }))));
      k.at(0, 0.018, 0, () => (k.hoop(R + 0.01, 0.022, { m: "gold", seg: 36, sides: 4 }), k.hoop(0.88, 0.014, { m: "ink", seg: 40, sides: 4 })));
      // Clouds chase one another round it.
      k.around(8, 0.72, () => k.at(0, 0.02, 0, () => k.turn(-90, 0, 0, () => k.scale(1, 1, 0.4, () => (k.tube(scroll(0.085, 1.3).map(([x, y]): V3 => [x, y, 0]), 0.02, { m: "ink", sides: 4, r2: 0.012 }), k.tube(bend([[0.08, 0, 0], [0.09, -0.06, 0], [0.16, -0.085, 0], [0.24, -0.04, 0]]), 0.018, { m: "ink", sides: 4, r2: 0.006 }))))));
    })));
    // Red cloth knotted in front, and a pair of sticks as long as an arm.
    k.at(0, 0.36, 0.92, () => (k.scale(1.3, 1, 0.8, () => k.at(0, -0.09, 0, () => k.ball(0.1, 9, { m: "cloth" }))), k.pair(() => (k.at(0.2, -0.07, 0, () => k.turn(0, 0, 10, () => k.box(0.28, 0.16, 0.08, { m: "cloth", b: 0.035 }))), k.at(0.09, -0.34, 0.03, () => k.turn(0, 0, 10, () => (k.box(0.12, 0.32, 0.025, { m: "cloth", b: 0 }), k.box(0.125, 0.03, 0.035, { m: "hem", b: 0 }))))))));
  },
};

const CONE: V3 = [0, 0.78, 0.6];
/** The rim of a loudspeaker, with a ring of light round it. */
function driver(k: Kit, r: number, ring: string) {
  k.turn(90, 0, 0, () => k.lathe([[r * 1.2, 0], [r * 1.2, 0.05], [r * 1.12, 0.075], [r * 1.04, 0.05]], 28, { m: "steel" }));
  k.at(0, 0, 0.07, () => k.turn(90, 0, 0, () => k.hoop(r * 1.12, r * 0.045, { m: ring, seg: 28, sides: 5 })));
}
/** What moves in it: surround, cone and dust cap. */
const membrane = (k: Kit, r: number) => k.turn(90, 0, 0, () => {
  k.lathe([[r * 1.04, 0.02], [r * 0.98, 0.07], [r * 0.88, 0.07], [r * 0.82, 0.02]], 28, { m: "rubber" });
  k.lathe([[r * 0.84, 0.03], [r * 0.34, -r * 0.24]], 28, { m: "cone" });
  k.lathe([[r * 0.36, -r * 0.25], [r * 0.3, -r * 0.1], [r * 0.18, -r * 0.03], [0, 0]], 18, { m: "cap" });
});
const speaker: Model = {
  mats: { ...paints("gold"), box: lacquer("#1c1a2a", 0.5), edge: lacquer("#34304e", 0.4), steel: { c: "#aab0c4", t: T.metal, r: 0.3, m: 0.8, s: 0.4 }, rubber: lacquer("#0e0d13", 0.35), cone: lacquer("#3d3a55", 0.55), cap: { c: "#e6b04a", t: T.metal, r: 0.25, m: 0.8, s: 0.4 }, cyan: lit("#22d8ff", 3.4), pink: lit("#ff2fb0", 3.4), lime: lit("#6dff3a", 2.4), amber: lit("#ffb01f", 2.6), hot: lit("#ff3a24", 3), grille: lacquer("#262338", 0.7) },
  parts: { cone: { at: CONE, axis: [0, 0, 1] } },
  loose: true,
  build(k) {
    const cabinet = (w: number, h: number, d: number, strip: string) => {
      k.box(w, h, d, { m: "box", b: 0.04 });
      k.at(0, 0.05, d / 2, () => k.box(w - 0.14, h - 0.1, 0.03, { m: "grille", b: 0 }));
      for (const x of [1, -1]) for (const y of [0, h - 0.14]) k.at(x * (w / 2 - 0.06), y, d / 2 - 0.06, () => k.box(0.17, 0.14, 0.17, { m: "gold", b: 0.03 }));
      k.pair(() => k.at(w / 2 - 0.05, 0.18, d / 2 + 0.015, () => k.box(0.05, h - 0.36, 0.035, { m: strip, b: 0.01 })));
      // Behind: a plate with sockets, ribs, and a line of light, so that nobody has to look at a bare board.
      k.at(0, h * 0.2, -d / 2, () => k.turn(0, 180, 0, () => (k.box(w * 0.5, h * 0.6, 0.04, { m: "edge", b: 0.012 }), k.row(6, w * 0.4, () => k.at(0, h * 0.24, 0.02, () => k.box(0.03, h * 0.32, 0.03, { m: "grille", b: 0 }))), k.row(4, w * 0.3, (i) => k.at(0, h * 0.12, 0.02, () => disc(k, 0.028, 0.03, i % 2 ? "steel" : strip, 9))))));
      k.pair(() => k.at(w / 2, h * 0.5, 0, () => k.box(0.03, 0.09, 0.3, { m: "steel", b: 0.01 })));
    };
    // The great one below: a single cone as wide as a man is tall.
    cabinet(2.2, 1.56, 1.1, "pink");
    k.at(CONE[0], CONE[1], 0.56, () => driver(k, 0.56, "cyan"));
    k.moving("cone", () => k.at(...CONE, () => membrane(k, 0.56)));
    k.pair(() => k.at(0.86, 0, 0.57, () => { for (const y of [0.24, 1.32]) k.at(0, y, 0, () => (disc(k, 0.1, 0.03, "rubber", 12), k.turn(90, 0, 0, () => k.hoop(0.105, 0.016, { m: "steel", seg: 14, sides: 4 })))); }));
    // Bars of sound beside it.
    k.pair(() => k.at(0.86, 0.42, 0.575, () => { for (let i = 0; i < 9; i++) k.at(0, i * 0.085, 0, () => k.box(0.2 - Math.abs(i - 4) * 0.012, 0.055, 0.03, { m: i < 5 ? "lime" : i < 7 ? "amber" : "hot", b: 0 })); }));
    // Two smaller ones on top, turned outwards a little, with a horn between their cones.
    k.pair((s) => k.at(0.56, 1.56, -0.02, () => k.turn(0, 7, 0, () => {
      cabinet(1.04, 0.86, 0.9, "cyan");
      k.at(-0.2, 0.34, 0.46, () => (driver(k, 0.2, "pink"), k.at(0, 0, 0.03, () => membrane(k, 0.2))));
      k.at(0.24, 0.34, 0.46, () => (driver(k, 0.13, "amber"), k.at(0, 0, 0.03, () => membrane(k, 0.13))));
      k.at(0, 0.64, 0.47, () => (k.box(0.72, 0.14, 0.04, { m: "edge", b: 0.015 }), k.row(9, 0.6, (i) => k.at(0, 0.03, 0.02, () => k.box(0.04, 0.08, 0.03, { m: (i + (s > 0 ? 0 : 1)) % 2 ? "cyan" : "pink", b: 0 })))));
    })));
    // A pair of lamps and a small gilt crest crown it all.
    k.at(0, 2.42, 0.1, () => {
      k.pair(() => k.at(0.78, 0, 0, () => k.turn(24, 0, 0, () => (k.lathe([[0.05, 0], [0.12, 0.05], [0.12, 0.1]], 10, { m: "edge" }), k.at(0, 0.15, 0, () => (disc(k, 0.1, 0.12, "steel", 12), k.at(0, 0, 0.11, () => disc(k, 0.085, 0.03, "amber", 12))))))));
      k.at(0, 0.02, 0.28, () => (k.box(0.5, 0.05, 0.12, { m: "gold", b: 0.015 }), k.prism([[-0.2, 0.05], [0.2, 0.05], [0.16, 0.15], [0.05, 0.12], [0, 0.2], [-0.05, 0.12], [-0.16, 0.15]], 0.05, { m: "gold", b: 0.01 }), k.at(0, 0.06, 0.03, () => k.ball(0.035, 7, { m: "hot" }))));
    });
  },
};

// ---- small things ----

/** 風火輪: one of two, flat under the foot, its rim on fire. */
const wheel: Model = {
  mats: { ...paints("gold", "red"), fire: lit("#ff4a14", 1.7), heat: lit("#ffb42e", 2.4) },
  loose: true,
  build(k) {
    k.at(0, 0.055, 0, () => (k.hoop(0.235, 0.036, { m: "gold", seg: 28, sides: 7 }), k.hoop(0.18, 0.014, { m: "red", seg: 24, sides: 5 }), k.hoop(0.272, 0.018, { m: "heat", seg: 28, sides: 5 })));
    k.around(8, 0, () => k.at(0, 0.055, 0.12, () => k.scale(1, 0.7, 1, () => k.turn(90, 0, 0, () => k.at(0, -0.075, 0, () => k.lathe([[0.014, 0], [0.028, 0.06], [0.014, 0.12], [0.022, 0.15]], 6, { m: "gold" }))))));
    k.at(0, 0.015, 0, () => (k.lathe([[0.05, 0], [0.07, 0.02], [0.07, 0.06], [0.045, 0.085], [0, 0.09]], 14, { m: "gold" }), k.at(0, 0.07, 0, () => k.ball(0.03, 8, { m: "heat" }))));
    // Flames trail behind as it turns. The inner ones are hotter.
    const flame = (s: number, m: string, h: number) => k.turn(-90, 0, 0, () => k.prism([[-0.055 * s, 0], [0.055 * s, 0], [0.075 * s, 0.045 * s], [0.13 * s, 0.1 * s], [0.045 * s, 0.075 * s], [0, 0.045 * s]], h, { m, b: 0 }));
    k.around(16, 0.262, (i) => k.turn(0, 180, 0, () => k.at(0, 0.055, 0, () => (flame(i % 2 ? 1 : 0.78, "fire", 0.035), flame(i % 2 ? 0.6 : 0.46, "heat", 0.055)))));
  },
};

/** 福, stroke by stroke, on a square of ten by ten. */
const LUCK = [[2.2, 9.7, 3, 8.5], [0.6, 7.6, 3.9, 7.6, 2.4, 5.2, 0.5, 3.2], [2.4, 5.4, 2.4, 0.4], [2.8, 4.8, 4, 3.6], [4.9, 9.2, 9.5, 9.2], [5.7, 7.8, 8.8, 7.8, 8.8, 6, 5.7, 6, 5.7, 7.8], [5.2, 4.8, 9.3, 4.8, 9.3, 0.6, 5.2, 0.6, 5.2, 4.8], [7.2, 4.8, 7.2, 0.6], [5.2, 2.7, 9.3, 2.7]];
/** 天燈: a bag of oiled paper with a fire under it. It hovers over the origin: that is where its ring is. */
const skyLantern: Model = {
  mats: { ...paints("bamboo"), low: lit("#ffb848", 1.75), warm: lit("#ffa63c", 1.5), mid: lit("#ff9230", 1.3), high: lit("#fb7626", 1.12), top: lit("#ee5a1e", 0.95), seam: fabric("#b5471c"), ink: lacquer("#a80f12", 0.8), fire: lit("#ff8a1c", 6), core: lit("#fff0b0", 9) },
  loose: true,
  build(k) {
    // Eight sides, so that there is a flat one to write on in front and behind.
    const bag: [number, number][] = [[0.27, 0], [0.31, 0.2], [0.355, 0.42], [0.39, 0.66], [0.4, 0.86], [0.375, 1.04], [0.29, 1.18], [0.15, 1.265], [0, 1.29]];
    for (const [a, b, m] of [[0, 1, "low"], [1, 2, "warm"], [2, 4, "mid"], [4, 6, "high"], [6, 8, "top"]] as const) k.lathe(bag.slice(a, b + 1), 8, { m, from: 22.5 });
    k.around(8, 0, () => k.tube(bag.map(([r, y]): V3 => [0, y, r + 0.002]), 0.0085, { m: "seam", sides: 4 }), 22.5);
    for (const y of [0, 180]) k.turn(0, y, 0, () => k.at(0, 0.7, 0.366, () => k.turn(5, 0, 0, () => LUCK.forEach((s) => {
      for (let i = 0; i + 3 < s.length; i += 2) {
        const [x0, y0, x1, y1] = s.slice(i, i + 4).map((v) => (v / 10 - 0.5) * 0.36) as [number, number, number, number];
        lath(k, [x0, y0], [x1, y1], 0.03, 0.012, "ink", 0.009);
      }
    }))));
    k.hoop(0.272, 0.02, { m: "bamboo", seg: 24, sides: 6 });
    for (const a of [45, 135]) k.turn(0, a, 0, () => k.tube([[-0.27, 0, 0], [0.27, 0, 0]], 0.008, { m: "bamboo", sides: 4 }));
    k.at(0, -0.02, 0, () => (k.lathe([[0.05, 0], [0.06, 0.03], [0, 0.04]], 8, { m: "seam" }), k.at(0, 0.03, 0, () => (k.lathe([[0.02, 0], [0.065, 0.06], [0.035, 0.15], [0, 0.23]], 9, { m: "fire" }), k.lathe([[0.02, -0.01], [0.04, 0.04], [0, 0.13]], 7, { m: "core" })))));
  },
};

/** 鞭炮: a mat of firecrackers along x. The next length begins where this one ends. */
const crackers: Model = {
  mats: { ...paints("gold"), tube: { c: "#e01c16", t: T.dark, r: 0.55, s: 0.6 }, deep: { c: "#b01210", t: T.dark, r: 0.55, s: 0.6 }, cord: fabric("#ffcf6a"), label: lacquer("#ffb81f", 0.4), fuse: lit("#ff9a3a", 1.2) },
  loose: true,
  build(k) {
    const n = 13;
    for (const s of [1, -1]) for (let i = 0; i < n; i++) k.at(-0.5 + (i + (s > 0 ? 0.25 : 0.75)) / n, 0, 0, () => k.turn(0, s > 0 ? 0 : 180, 0, () => {
      // Two layers, the upper one shorter and more tousled.
      for (const [y, z, tilt, long, m] of [[0.045, 0.02, 88, 0.135, i % 3 ? "tube" : "deep"], [0.115, 0.012, 66, 0.115, i % 3 === 1 ? "deep" : "tube"]] as const) k.at(0, y, z, () => k.turn(tilt + k.jitter(5), 14 * s + k.jitter(7), 0, () => {
        k.lathe([[0.034, 0], [0.036, 0.008], [0.036, long], [0.021, long]], 7, { m });
        k.at(0, long - 0.004, 0, () => k.lathe([[0.022, 0], [0, -0.004]], 7, { m: "label" }));
        k.at(0, long * 0.74, 0, () => k.lathe([[0.0375, 0], [0.0375, long * 0.16]], 7, { m: "gold" }));
      }));
    }));
    k.tube(Array.from({ length: 14 }, (_, i): V3 => [-0.5 + i / 13, 0.16 + (i % 2 ? 0.008 : -0.004), i % 2 ? 0.014 : -0.014]), 0.02, { m: "cord", sides: 5 });
    // Slips of gold paper, and fuses that already glimmer.
    k.row(4, 0.75, (i) => k.at(0, 0.176, i % 2 ? 0.05 : -0.05, () => k.turn(k.jitter(8), 20 + k.jitter(30), i % 2 ? 16 : -16, () => k.box(0.09, 0.012, 0.065, { m: "label", b: 0 }))));
    k.row(6, 0.83, (i) => k.at(0, 0.165, i % 2 ? -0.03 : 0.03, () => k.ball(0.016, 5, { m: "fuse" })));
  },
};

/** 沖天炮: stands on the end of its stick and points along +y. */
const rocket: Model = {
  mats: { ...paints("red", "gold", "bamboo", "teal"), paper: lacquer("#ff5a1c", 0.45), fuse: fabric("#e9dcc0"), ember: lit("#ffb03a", 7) },
  loose: true,
  build(k) {
    k.tube([[-0.055, 0, 0], [-0.055, 0.86, 0]], 0.014, { m: "bamboo", sides: 6 });
    k.at(0.02, 0.44, 0, () => {
      k.lathe([[0.045, 0], [0.066, 0.02], [0.066, 0.44]], 14, { m: "red" });
      for (const [y, h] of [[0.03, 0.035], [0.2, 0.02], [0.4, 0.04]] as const) k.at(0, y, 0, () => k.lathe([[0.066, 0], [0.071, 0.004], [0.071, h], [0.066, h + 0.004]], 14, { m: "gold" }));
      // A band of gold runs up and round the tube.
      k.tube(Array.from({ length: 17 }, (_, i): V3 => [Math.cos(i * 0.5) * 0.066, 0.23 + i * 0.0102, Math.sin(i * 0.5) * 0.066]), 0.012, { m: "gold", sides: 4 });
      k.at(0, 0.44, 0, () => (k.lathe([[0.092, 0], [0.088, 0.02], [0.045, 0.12], [0, 0.215]], 14, { m: "paper" }), k.lathe([[0.094, -0.008], [0.094, 0.012]], 14, { m: "gold" })));
      k.around(4, 0.064, () => k.turn(0, 90, 0, () => k.prism([[0, 0], [-0.075, -0.07], [-0.075, 0.03], [0, 0.13]], 0.012, { m: "teal", b: 0 })), 45);
      k.tube(bend([[0, 0.02, 0], [0.02, -0.07, 0.02], [0.07, -0.12, 0.03], [0.09, -0.2, 0.01]]), 0.012, { m: "fuse", sides: 5 });
      k.at(0.09, -0.215, 0.01, () => k.ball(0.026, 7, { m: "ember" }));
    });
    for (const y of [0.57, 0.585, 0.74, 0.755]) k.at(0.006, y, 0, () => k.scale(1.1, 1, 0.98, () => k.hoop(0.072, 0.0085, { m: "fuse", seg: 14, sides: 4 })));
  },
};

/** 月老的紅線: all the thread that ties people to one another, on a gilt spindle, with a knot that has no end hanging from it. */
const spool: Model = {
  mats: { ...paints("gold", "crimson"), thread: lit("#ff2436", 0.8), strand: fabric("#e0182a"), knot: { c: "#ff2a3a", t: T.canvas, r: 0.6, s: 0.6 }, jade: lacquer("#36c48c", 0.2), heart: lit("#ff3a62", 1.7) },
  loose: true,
  build(k) {
    for (const y of [0, 0.78]) k.at(0, y, 0, () => (k.lathe([[0.34, 0], [0.4, 0.025], [0.4, 0.06], [0.34, 0.09], [0.12, 0.1], [0, 0.1]], 28, { m: "gold" }), k.around(12, 0.4, (i) => k.at(0, 0.02, 0, () => k.ball(0.024, 6, { m: i % 3 ? "gold" : "jade" })))));
    k.at(0, 0.88, 0, () => (k.lathe([[0.12, 0], [0.07, 0.03], [0.095, 0.07], [0.04, 0.11], [0, 0.15]], 12, { m: "gold" }), k.around(8, 0.2, () => k.turn(-90, 0, 0, () => k.prism([[0, -0.08], [0.05, 0], [0, 0.1], [-0.05, 0]], 0.02, { m: "crimson", b: 0 })))));
    // Wound in two layers; the outer one crosses the inner.
    const belly = (t: number) => 0.27 + 0.055 * Math.sin(t * Math.PI);
    for (let i = 0; i < 16; i++) k.at(0, 0.115 + i * 0.0435, 0, () => k.hoop(belly((i + 0.5) / 16), 0.0275, { m: i % 4 === 1 ? "thread" : "strand", seg: 22, sides: 5 }));
    for (const [a, b] of [[0, 1], [2.1, -1], [4.2, 1]] as const) k.tube(Array.from({ length: 31 }, (_, i): V3 => { const t = i / 30, w = a + b * t * 7.4, r = belly(t) + 0.03; return [Math.sin(w) * r, 0.13 + t * 0.62, Math.cos(w) * r]; }), 0.017, { m: "thread", sides: 5 });
    // 中國結: loops that cross and never end, a bead of jade and a long tassel.
    k.at(0, 0.5, 0.375, () => {
      k.turn(0, 0, 45, () => { for (const s of [-1, 0, 1]) (k.at(s * 0.042, 0, 0, () => k.tube([[-0.013, -0.1, 0], [-0.013, 0.1, 0], [0.013, 0.1, 0], [0.013, -0.1, 0]], 0.013, { m: "knot", sides: 5, closed: true })), k.at(0, s * 0.042, 0.012, () => k.tube([[-0.1, -0.013, 0], [0.1, -0.013, 0], [0.1, 0.013, 0], [-0.1, 0.013, 0]], 0.013, { m: "knot", sides: 5, closed: true }))); });
      k.pair(() => { for (const y of [0.05, -0.05]) k.at(0.125, y, 0, () => k.turn(90, 0, 0, () => k.hoop(0.036, 0.012, { m: "knot", seg: 10, sides: 4 }))); });
      k.at(0, 0.0, 0.03, () => k.turn(0, 0, 45, () => k.at(0, -0.022, 0, () => k.box(0.044, 0.044, 0.014, { m: "gold", b: 0.004 }))));
      k.tube([[0, 0.14, 0], [0, 0.3, 0.02], [0, 0.36, -0.02]], 0.012, { m: "knot", sides: 5 });
      k.at(0, -0.2, 0, () => (k.ball(0.032, 8, { m: "jade" }), k.at(0, -0.035, 0, () => k.lathe([[0.03, 0], [0.038, 0.02], [0.02, 0.04]], 9, { m: "gold" }))));
      k.around(9, 0.012, () => k.tube([[0, -0.23, 0], [0, -0.33, 0.014], [0, -0.45, 0.02]], 0.011, { m: "knot", sides: 4 }));
    });
    // The loose end wanders off along the ground to a small heart.
    k.tube(bend([[0.27, 0.24, 0.14], [0.42, 0.07, 0.2], [0.5, 0.018, 0.32], [0.4, 0.018, 0.46], [0.48, 0.018, 0.58], [0.6, 0.03, 0.52]], 5), 0.017, { m: "thread", sides: 5 });
    k.at(0.62, 0.075, 0.5, () => k.turn(-30, 14, 0, () => k.prism([[0, -0.07], [0.07, 0.005], [0.06, 0.05], [0.025, 0.06], [0, 0.035], [-0.025, 0.06], [-0.06, 0.05], [-0.07, 0.005]], 0.045, { m: "heart", b: 0.012 })));
  },
};

/** The stone lion and the paper lantern of the square have the short names. */
export const ACTS: Record<string, Model> = { dragonHead, dragonBody, dragonTail, lionDance, palanquin, taiko, speaker, wheel, skyLantern, crackers, rocket, spool };
