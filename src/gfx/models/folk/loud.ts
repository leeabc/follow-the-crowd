/** Those who want to be seen: rebels in red, stars in pink, and in violet the rival who would have the square to himself. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, V2, V3 } from "@leeabc/engine/kit";
import { BASE, blob, body, cloth, coat, dome, GOLD, head, held, model, onHead, PALM, shine, skull, toward, toy, worn } from "../chibi.ts";
import type { Doll } from "../chibi.ts";

const TURN = Math.PI / 180, ARMS = [["armL", 1], ["armR", -1]] as const;
const HEART = ([[0, 0.5], [-0.32, 0.86], [-0.74, 0.84], [-1, 0.42], [-0.74, -0.16], [0, -0.92], [0.74, -0.16], [1, 0.42], [0.74, 0.84], [0.32, 0.86]] as const);
const STAR: V2[] = Array.from({ length: 10 }, (_, i) => { const a = i * 36 * TURN, r = i % 2 ? 0.55 : 1; return [-Math.sin(a) * r, Math.cos(a) * r]; });

// ---- tools ----

/** A place so many degrees round from the nose. */
const round = (a: number, r: number, y: number): V3 => [Math.sin(a * TURN) * r, y, Math.cos(a * TURN) * r];
/** Eases a path round its corners: one more point between any two. */
const bend = (way: readonly V3[]): V3[] => way.flatMap((p, i) => {
  const q = way[i + 1], a = way[i - 1] ?? p, b = way[i + 2] ?? q;
  return q && b ? [p, [0, 1, 2].map((j) => (9 * (p[j]! + q[j]!) - a[j]! - b[j]!) / 16) as unknown as V3] : [p];
});
/** A cushion of some outline, `r` large, facing +z; without a depth of its own it is flat. */
const charm = (k: Kit, outline: readonly V2[], r: number, m: string, d = 0) => k.prism(outline.map(([x, y]): V2 => [x * r, y * r]), d || 0.01, { m, b: d * 0.38 });
/** A ribbon tied in a bow, facing +z. */
function ribbon(k: Kit, w: number, m: string) {
  k.pair(() => k.turn(0, 0, -78, () => k.scale(1, 1, 0.5, () => k.lathe([[w * 0.1, 0], [w * 0.33, w * 0.28], [w * 0.38, w * 0.48], [w * 0.28, w * 0.65], [0, w * 0.72]], 9, { m }))));
  blob(k, [0, 0, 0.004], [w * 0.15, w * 0.17, w * 0.14], m, 6);
}

// ---- hair and hoods ----

/** What lies round a head without a seam: `top` all over it, `back` below that behind the `half` angle of the face, `front` below it before. */
function shell(k: Kit, m: string, half: number, top: readonly V2[], back: readonly V2[], front: readonly V2[] = []) {
  k.lathe([...front, ...top], 7, { m, from: -half, span: half * 2 });
  k.lathe([...back, ...top], 14, { m, from: half, span: 360 - half * 2 });
}
/** The hair on top, and at the back down to `low`. It is what lies under locks. */
function thatch(k: Kit, m: string, low = 0.49, puff = 0.024, half = 62) {
  const brow = skull(0.79) + puff;
  shell(k, m, half, dome(brow, 0.788, 0.165 + puff * 0.6, 3), [[skull(low) - 0.012, low - 0.006], [skull(low + 0.05) + puff * 1.1, low + 0.045], [skull(0.68) + puff * 1.15, 0.685]], [[brow - 0.014, 0.768]]);
}
/** Heavy locks over the brow, each of them from an angle on the crown, at a height, to an angle and a height above the eyes. */
const fringe = (k: Kit, m: string, locks: readonly V3[], r = 0.078, top = 0.9, tip = 0.5) => locks.forEach(([from, to, low]) => k.tube([0, 0.45, 1].map((t) => { const y = top + (low - top) * t; return round(from + (to - from) * t, skull(Math.min(0.88, y)) - 0.068 + 0.05 * t + 0.036 * Math.sin(t * Math.PI), y); }), r, { m, sides: 8, r2: r * tip, soft: true }));
/** Two strands before the ears. */
const strands = (k: Kit, m: string, low: number, r = 0.044) => k.pair(() => k.tube([round(60, 0.24, 0.8), round(66, 0.272, 0.66), round(68, skull(low) + 0.012, low)], r, { m, sides: 6, r2: r * 0.5, soft: true }));
/** A hood with nothing but the face free of it, whose rim is as good as square, so that it closes at the corners. */
function cowl(k: Kit, m: string, puff = 0.045) {
  shell(k, m, 46, dome(0.262 + puff, 0.755, 0.17 + puff, 5), [[0.2, 0.43], [0.262 + puff * 0.7, 0.5], [0.268 + puff, 0.62]]);
  k.tube(Array.from({ length: 20 }, (_, i): V3 => {
    const t = i * 18 * TURN, s = Math.sin(t), c = Math.cos(t), x = Math.sign(s) * Math.abs(s) ** 0.74 * 0.234, y = 0.604 - Math.sign(c) * Math.abs(c) ** 0.74 * 0.168;
    return [x, y, Math.sqrt(Math.max(0.002, (skull(Math.max(0.45, y)) + 0.014) ** 2 - x * x))];
  }), 0.038, { m, sides: 6, closed: true });
}

// ---- clothes ----

/** What shows between the two halves of an open jacket, `half` degrees to either side. */
const shirt = (k: Kit, m: string, half = 24) => k.lathe([[0.146, 0.166], [0.157, 0.19], [0.153, 0.26], [0.127, 0.34], [0.08, 0.4]], 5, { m, from: -half, span: half * 2 });
/** A collar turned up round the neck and open in front. */
const collar = (k: Kit, m: string, r = 0.036) => k.tube(Array.from({ length: 7 }, (_, i) => round(32 + i * 49.3, 0.122, 0.388 - 0.012 * Math.cos((32 + i * 49.3) * TURN))), r, { m, sides: 4, soft: true });
/** Something round both wrists. */
const cuffs = (k: Kit, m: string) => ARMS.forEach(([part, s]) => k.moving(part, () => k.at(s * 0.194, 0.208, 0.024, () => k.turn(0, 0, s * 12, () => k.hoop(0.046, 0.017, { m, seg: 8, sides: 4 })))));
/** Sleeves as round as buns. */
const puffs = (k: Kit, m: string, r: number) => ARMS.forEach(([part, s]) => k.moving(part, () => blob(k, [s * 0.145, 0.33, 0], [r, r * 0.88, r], m, 9)));
/** A hem that falls in `n` folds. */
const frill = (k: Kit, R: number, y: number, r: number, m: string, n = 8, deep = 0.012) => k.tube(Array.from({ length: n * 3 }, (_, i) => { const a = (i / (n * 3)) * 360, w = a * n * TURN; return round(a, R + deep * Math.cos(w), y + deep * 0.5 * Math.sin(w)); }), r, { m, sides: 4, closed: true });

/** The one thing no star goes without: a ring of light on a stick, and in the middle of it a phone that looks back. Raised it stands upright beside the face. */
const selfie = (k: Kit) => k.moving("armR", () => k.at(-PALM[0], PALM[1] - 0.008, PALM[2] + 0.02, () => toward(k, [-0.8, -0.08, 1], () => {
  k.at(0, -0.05, 0, () => k.lathe([[0, 0], [0.022, 0.008], [0.02, 0.11], [0.012, 0.12], [0.012, 0.2]], 6, { m: "white" }));
  k.at(0, 0.268, 0, () => k.tube(Array.from({ length: 16 }, (_, i): V3 => [Math.sin(i * 22.5 * TURN) * 0.112, -Math.cos(i * 22.5 * TURN) * 0.112, 0]), 0.021, { m: "ring", sides: 5, closed: true }));
  k.at(0, 0.19, 0, () => (k.box(0.082, 0.15, 0.022, { m: "case", b: 0.009 }), k.at(0, 0.012, -0.012, () => k.box(0.066, 0.126, 0.004, { m: "screen", b: 0 })), blob(k, [0, 0.078, 0.01], [0.0135, 0.0135, 0.006], "white", 6)));
})));

const RED = coat("rebel"), PINK = coat("star"), LEATHER = toy("#211a22", 0.38), INK = cloth("#2a2028"), SNOW = cloth("#fff6f6"), STEEL: Mat = { c: "#dfe3ee", t: T.metal, r: 0.3, m: 0.6 };
const LIVE = { ring: shine("#fff4e4", 4), white: cloth("#fff7fa"), case: toy("#ff4fb8"), screen: shine("#bfe6ff", 0.8) } satisfies Record<string, Mat>;

export const LOUD: Record<string, Doll> = {
  // A small punk whose hair stands up for everything he will not sit down for.
  rebel: model({ ...BASE, top: LEATHER, bottom: cloth("#3b3440"), shave: cloth("#541a22"), red: RED, shoe: toy("#ff2f3d"), stud: STEEL }, (k) => {
    body(k);
    shirt(k, "red", 27);
    collar(k, "red");
    cuffs(k, "red");
    k.pair(() => k.tube([[0.056, 0.385, 0.108], [0.09, 0.325, 0.124], [0.076, 0.21, 0.148]], 0.021, { m: "top", sides: 5, soft: true }));
    k.at(0, 0.178, 0, () => k.hoop(0.148, 0.016, { m: "stud", seg: 16, sides: 4 }));
    for (const [part, s] of ARMS) k.moving(part, () => ([[0.132, 0.398, 0.024], [0.172, 0.366, 0.034]] as const).forEach(([x, y, z]) => blob(k, [s * x, y, z], [0.0135, 0.0135, 0.0135], "stud", 6)));
    head(k, () => {
      thatch(k, "shave", 0.6, 0.012, 74);
      k.pair(() => k.tube([round(76, 0.236, 0.77), round(76, 0.256, 0.62)], 0.03, { m: "shave", sides: 5, r2: 0.016, soft: true }));
      [0.075, 0.14, 0.17, 0.165, 0.13, 0.09].forEach((long, i) => {
        const a = (-58 + i * 30) * TURN, on = (r: number, b: number): V3 => [i % 2 ? 0.012 : -0.012, 0.655 + Math.cos(a + b) * r, Math.sin(-a - b) * r];
        k.tube([on(0.19, 0), on(0.25 + long * 0.5, 0.03), on(0.25 + long, 0.13)], 0.104, { m: "red", sides: 8, r2: 0.094, soft: true });
      });
    });
  }),
  // She has been told that red and black do not go together, and that a girl ought to smile.
  "rebel 2": model({ ...BASE, top: INK, bottom: cloth("#2a2028"), red: RED, shoe: toy("#241c24") }, (k) => {
    body(k, { short: true });
    k.lathe([[0.176, 0.106], [0.198, 0.118], [0.172, 0.19], [0.148, 0.25]], 16, { m: "red" });
    k.around(7, 0, () => k.tube([[0, 0.114, 0.198], [0, 0.19, 0.171], [0, 0.246, 0.15]], 0.011, { m: "top", sides: 4 }), 180 / 7);
    k.at(0, 0.158, 0, () => k.hoop(0.182, 0.01, { m: "top", seg: 16, sides: 4 }));
    k.at(0, 0.32, 0.13, () => k.turn(-14, 0, 0, () => charm(k, HEART, 0.042, "red", 0.024)));
    head(k, () => {
      thatch(k, "red", 0.47);
      fringe(k, "red", [[-14, -42, 0.7], [0, -4, 0.735], [16, 40, 0.7]], 0.09);
      strands(k, "red", 0.5);
      k.pair(() => {
        k.tube(bend([[0.2, 0.85, -0.05], [0.36, 0.87, -0.05], [0.43, 0.67, -0.035], [0.375, 0.48, 0.0], [0.45, 0.4, 0.02]]), 0.1, { m: "red", sides: 8, r2: 0.034, soft: true });
        k.at(0.262, 0.9, 0.045, () => k.turn(0, 28, 14, () => ribbon(k, 0.19, "top")));
      });
    }, { ears: false });
  }),
  // The cat who skates by herself, and answers with a bubble.
  "rebel 3": model({ ...BASE, top: RED, bottom: INK, inner: cloth("#ffc2c8"), deck: toy("#ffe6cc"), white: SNOW, gum: toy("#ff9ad0", 0.15), shoe: toy("#fff3ee") }, (k) => {
    body(k, { wide: 1.06 });
    k.at(0, 0.215, 0.14, () => k.scale(1, 1, 0.5, () => blob(k, [0, 0, 0], [0.09, 0.046, 0.05], "top", 10)));
    k.pair(() => k.tube([[0.035, 0.385, 0.1], [0.04, 0.3, 0.15]], 0.01, { m: "white", sides: 5, soft: true }));
    // Her board, wheels outwards.
    held(k, 1, () => k.at(0.268, 0.21, 0.02, () => k.turn(0, 90, 0, () => k.turn(0, 0, 24, () => {
      k.prism(Array.from({ length: 14 }, (_, i): V2 => { const a = ((i + 0.5) / 14) * 360 * TURN; return [Math.sign(Math.cos(a)) * 0.14 + Math.cos(a) * 0.076, Math.sin(a) * 0.076]; }), 0.028, { m: "deck", b: 0.008 });
      k.at(0, 0, 0.014, () => charm(k, STAR, 0.056, "top"));
      for (const x of [-0.13, 0.13]) k.at(x, 0, 0.026, () => k.pair(() => k.turn(90, 0, 0, () => k.at(0, -0.014, 0.04, () => k.drum(0.027, 0.036, 7, { m: "top" })))));
    }))));
    head(k, () => {
      fringe(k, "hair", [[-8, -30, 0.7], [0, -4, 0.72], [12, 26, 0.7]], 0.062, 0.82);
      cowl(k, "top");
      k.pair(() => k.at(0.172, 0.91, -0.01, () => k.turn(0, 0, -22, () => {
        k.scale(1, 1, 0.62, () => k.lathe([[0.112, -0.04], [0.098, 0.05], [0.058, 0.13], [0.026, 0.162], [0, 0.168]], 10, { m: "top" }));
        k.at(0, 0.02, 0.034, () => k.scale(1, 1, 0.55, () => k.lathe([[0.068, 0], [0.056, 0.04], [0.026, 0.09], [0, 0.102]], 8, { m: "inner" })));
      })));
      blob(k, [0.004, 0.533, 0.294], [0.047, 0.047, 0.047], "gum", 12);
    }, { ears: false });
  }),
  // Nobody has ever got a comb through this one.
  "rebel 4": model({ ...BASE, hair: cloth("#2a1d24"), top: RED, bottom: cloth("#4a5474"), rib: INK, white: SNOW, shoe: toy("#fff3ee"), plaster: cloth("#ffe9c4") }, (k) => {
    body(k, { wide: 1.08 });
    shirt(k, "white", 20);
    collar(k, "rib");
    cuffs(k, "rib");
    k.lathe([[0.15, 0.158], [0.17, 0.176], [0.158, 0.205]], 14, { m: "rib" });
    k.at(0, 0.285, -0.158, () => k.turn(14, 180, 0, () => charm(k, STAR, 0.095, "white", 0.026)));
    head(k, () => {
      k.lathe([[0.2, 0.47], [0.28, 0.52], [0.296, 0.68], [0.25, 0.8]], 10, { m: "hair", from: 52, span: 256 });
      for (let i = 0; i < 6; i++) {
        const a = 63 + i * 46.8, y = i % 2 ? 0.74 : 0.62;
        k.tube([round(a, 0.22, y + 0.02), round(a, 0.34, y - 0.043), round(a + (i - 2.5) * 2, 0.42, y - 0.11)], 0.13, { m: "hair", sides: 6, r2: 0.044, soft: true });
      }
      fringe(k, "hair", [[-24, -48, 0.69], [0, 0, 0.715], [26, 50, 0.69]], 0.088, 0.86);
      worn(k, () => {
        k.lathe([[0.25, -0.036], [0.28, -0.008], [0.268, 0.066], [0.2, 0.13], [0.105, 0.16], [0, 0.166]], 18, { m: "top" });
        // The knot sits over one eye, where it can be admired.
        k.turn(0, -38, 0, () => k.at(0, 0.045, 0.292, () => k.turn(-14, 0, 24, () => ribbon(k, 0.23, "top"))));
      }, 13);
      onHead(k, -40, 0.507, 0.004, () => k.turn(0, 0, -24, () => k.at(0, -0.017, 0, () => k.box(0.078, 0.034, 0.016, { m: "plaster", b: 0.006 }))));
    }, { ears: false });
  }),
  // Ten thousand people know what she had for breakfast.
  star: model({ ...BASE, ...LIVE, hair: cloth("#ffe4c0"), pink: PINK, dress: { c: "#ff6ac8", t: T.metal, r: 0.4, m: 0.3 }, lens: toy("#ff2fa4", 0.12), shoe: toy("#ff6ac8") }, (k) => {
    body(k, { top: "dress", sleeve: "skin", bottom: "white" });
    k.lathe([[0.17, 0.1], [0.208, 0.112], [0.178, 0.166], [0.192, 0.176], [0.148, 0.25]], 16, { m: "dress" });
    head(k, () => {
      const brow = skull(0.79) + 0.026;
      shell(k, "hair", 60, dome(brow, 0.788, 0.18, 3), [[0.29, 0.4], [0.294, 0.56], [0.298, 0.69]], [[brow - 0.014, 0.768]]);
      fringe(k, "hair", [[22, -44, 0.685], [6, 46, 0.685]], 0.1);
      k.lathe([[0.276, 0.29], [0.296, 0.35], [0.29, 0.402]], 12, { m: "pink", from: 64, span: 232 });
      k.tube(Array.from({ length: 13 }, (_, i) => round(66 + i * 19, i % 2 ? 0.252 : 0.294, i % 2 ? 0.305 : 0.285)), 0.046, { m: "pink", sides: 6, soft: true });
      k.pair(() => {
        k.tube([round(64, 0.24, 0.79), round(68, 0.312, 0.62), round(66, 0.312, 0.46)], 0.07, { m: "hair", sides: 6, r2: 0.078 });
        k.tube([round(66, 0.312, 0.46), round(63, 0.31, 0.35), round(66, 0.35, 0.265)], 0.079, { m: "pink", sides: 6, r2: 0.05, soft: true });
        k.at(0.115, 0.866, 0.236, () => k.turn(-42, 22, 0, () => (charm(k, HEART, 0.106, "case", 0.032), k.at(0, 0.004, 0.013, () => charm(k, HEART, 0.078, "lens")))));
        k.tube([[0.2, 0.87, 0.19], [0.3, 0.79, -0.02]], 0.013, { m: "case", sides: 4 });
      });
    }, { ears: false });
    selfie(k);
  }),
  // First of all she waves to those in the last row.
  "star 2": model({ ...BASE, ...LIVE, pink: PINK, shoe: toy("#ff6ac8") }, (k) => {
    body(k, { top: "pink", bottom: "white", sleeve: "skin" });
    k.lathe([[0.17, 0.1], [0.21, 0.112], [0.18, 0.18], [0.148, 0.245]], 16, { m: "pink" });
    frill(k, 0.206, 0.114, 0.018, "white", 6);
    puffs(k, "pink", 0.066);
    k.at(0, 0.33, 0.142, () => ribbon(k, 0.13, "case"));
    head(k, () => {
      thatch(k, "hair", 0.47);
      fringe(k, "hair", [[-12, -40, 0.7], [0, 0, 0.72], [12, 40, 0.7]], 0.084);
      strands(k, "hair", 0.47);
      k.pair(() => k.at(0.18, 0.925, -0.03, () => k.turn(0, 0, -30, () => {
        blob(k, [0, 0.078, 0], [0.101, 0.101, 0.101], "pink", 10);
        k.hoop(0.084, 0.032, { m: "white", seg: 12, sides: 4 });
        k.at(0, 0.082, 0.097, () => k.turn(-8, 0, 0, () => charm(k, HEART, 0.062, "white")));
      })));
    }, { ears: false });
    selfie(k);
  }),
  // He practised that smile before the mirror, and it works all the same.
  "star 3": model({ ...BASE, ...LIVE, hair: PINK, bottom: PINK, shoe: toy("#fff7fa"), dark: toy("#2c2530"), gold: GOLD }, (k) => {
    body(k, { top: "white" });
    shirt(k, "hair", 24);
    collar(k, "hair");
    k.pair(() => k.tube([[0.068, 0.375, 0.106], [0.08, 0.29, 0.138], [0.074, 0.185, 0.146]], 0.014, { m: "gold", sides: 4 }));
    for (const [part, s] of ARMS) k.moving(part, () => k.at(s * 0.14, 0.378, 0, () => k.turn(0, 0, -s * 32, () => k.box(0.108, 0.03, 0.112, { m: "gold", b: 0.014 }))));
    head(k, () => {
      k.lathe([[0.17, 0.48], [0.276, 0.53], [0.31, 0.64], [0.276, 0.79]], 10, { m: "hair", from: 62, span: 236 });
      k.lathe(dome(0.272, 0.775, 0.2, 3), 14, { m: "hair" });
      // A perm like a cloud at sunset.
      for (const [a, out, y, w] of [[-42, 0.2, 0.805, 0.092], [2, 0.21, 0.822, 0.1], [44, 0.2, 0.8, 0.094], [86, 0.225, 0.73, 0.1], [140, 0.212, 0.71, 0.125], [214, 0.212, 0.69, 0.125], [274, 0.225, 0.74, 0.1], [70, 0.1, 0.915, 0.1], [225, 0.12, 0.88, 0.125]] as const) blob(k, round(a, out, y), [w, w, w], "hair", 10);
      k.tube([76, 60, 42].map((a, i) => round(a, skull(0.59 - i * 0.045) + 0.03, 0.59 - i * 0.045)), 0.01, { m: "dark", sides: 4 });
      blob(k, round(40, skull(0.496) + 0.034, 0.496), [0.024, 0.024, 0.024], "dark", 7);
    }, { ears: false });
    selfie(k);
  }),
  // Between the ears there is somebody who has not slept since she went live.
  "star 4": model({ ...BASE, ...LIVE, top: PINK, bottom: cloth("#fff2f8"), inner: cloth("#ffd9ee"), shoe: toy("#fff2f8") }, (k) => {
    body(k, { wide: 1.24 });
    k.at(0, 0.168, 0, () => k.hoop(0.166, 0.03, { m: "top", seg: 16, sides: 6 }));
    k.at(0, 0.275, 0.178, () => k.turn(-10, 0, 0, () => charm(k, HEART, 0.072, "white", 0.028)));
    blob(k, [0, 0.21, -0.205], [0.068, 0.068, 0.06], "white", 9);
    head(k, () => {
      fringe(k, "hair", [[6, -32, 0.7], [12, -4, 0.722], [18, 28, 0.7]], 0.062, 0.82);
      cowl(k, "top", 0.05);
      const ear = (way: readonly V3[], m: string, r: number, sides: number) => k.tube(way, r, { m, sides, r2: r * 0.86, soft: true });
      ear([[-0.105, 0.9, -0.02], [-0.135, 1.02, -0.02], [-0.145, 1.13, -0.03]], "top", 0.068, 8);
      ear([[-0.112, 0.98, 0.036], [-0.13, 1.05, 0.038], [-0.139, 1.12, 0.03]], "inner", 0.04, 6);
      const fold = bend([[0.105, 0.9, -0.02], [0.135, 1.05, -0.02], [0.235, 1.1, 0.005], [0.315, 0.99, 0.04]]);
      ear(fold, "top", 0.066, 8);
      ear(fold.slice(2).map(([x, y, z]): V3 => [x, y - 0.003, z + 0.035]), "inner", 0.04, 6);
    }, { ears: false });
    selfie(k);
  }),
  // The crown came free with a drink, and has never been taken off since.
  "star 5": model({ ...BASE, ...LIVE, hair: PINK, top: cloth("#f04aae"), shoe: toy("#fff7fa"), gold: GOLD, gem: toy("#ff2fa4", 0.12) }, (k) => {
    body(k, { sleeve: "skin", bottom: "white" });
    k.lathe([[0.17, 0.112], [0.206, 0.124], [0.198, 0.165], [0.148, 0.245]], 16, { m: "white" });
    frill(k, 0.2, 0.122, 0.017, "top", 6);
    puffs(k, "hair", 0.088);
    head(k, () => {
      // Cut straight across with the kitchen scissors.
      shell(k, "hair", 60, dome(skull(0.79) + 0.032, 0.795, 0.17, 4), [[0.21, 0.425], [0.285, 0.44], [0.306, 0.55], [0.298, 0.7]], [[skull(0.71) - 0.004, 0.716], [skull(0.72) + 0.032, 0.71], [skull(0.74) + 0.04, 0.74]]);
      fringe(k, "hair", [[-14, -40, 0.735], [0, 0, 0.735], [14, 40, 0.735]], 0.088, 0.9, 0.7);
      k.pair(() => k.tube([round(58, 0.225, 0.82), round(61, 0.296, 0.62), round(60, 0.276, 0.465)], 0.052, { m: "hair", sides: 6, r2: 0.042, soft: true }));
      k.at(0.07, 0.95, 0.03, () => k.turn(10, 0, -16, () => {
        k.lathe([[0.1, -0.03], [0.106, 0.035], [0.086, 0.035], [0.082, 0]], 12, { m: "gold" });
        k.around(5, 0.094, () => (k.lathe([[0.032, 0.02], [0.012, 0.075]], 6, { m: "gold" }), blob(k, [0, 0.088, 0], [0.022, 0.022, 0.022], "gem", 6)));
      }));
    }, { ears: false });
    selfie(k);
  }),
  // Whoever the square belongs to, it ought to be him: the coat was made to measure, the hat was not, and the moustache took all winter.
  boss: model({ ...BASE, hair: cloth("#2b1740"), top: cloth("#7a3fe0"), dark: cloth("#43208a"), lining: cloth("#ff5fa8"), bottom: cloth("#2e2048"), hat: cloth("#6a34d0"), glow: shine("#b06cff", 2.6), glove: cloth("#fff6ff"), gold: GOLD, shoe: toy("#2a1838", 0.2) }, (k) => {
    body(k, { hand: "glove", wide: 1.02 });
    // A coat to the knees, a cape, a collar to disappear in, all of them lined.
    k.lathe([[0.198, 0.075], [0.21, 0.09], [0.178, 0.17], [0.15, 0.25]], 18, { m: "top", from: 14, span: 332 });
    k.lathe([[0.15, 0.25], [0.17, 0.17], [0.198, 0.075]], 18, { m: "lining", from: 14, span: 332 });
    k.lathe([[0.27, 0.07], [0.29, 0.085], [0.22, 0.26], [0.13, 0.395]], 12, { m: "dark", from: 104, span: 152 });
    k.lathe([[0.112, 0.385], [0.2, 0.26], [0.27, 0.07]], 12, { m: "lining", from: 104, span: 152 });
    k.lathe([[0.12, 0.36], [0.2, 0.43], [0.31, 0.535]], 14, { m: "dark", from: 72, span: 216 });
    k.lathe([[0.31, 0.535], [0.186, 0.44], [0.104, 0.375]], 14, { m: "lining", from: 72, span: 216 });
    k.pair(() => [0.3, 0.24, 0.185].forEach((y, i) => blob(k, [0.045, y, 0.14 + i * 0.012], [0.017, 0.017, 0.012], "gold", 6)));
    k.at(0, 0.37, 0.125, () => ribbon(k, 0.16, "lining"));
    head(k, () => {
      thatch(k, "hair");
      strands(k, "hair", 0.53);
      k.pair(() => k.tube(bend([[0.006, 0.561, 0.268], [0.055, 0.55, 0.266], [0.115, 0.547, 0.244], [0.156, 0.572, 0.226], [0.136, 0.592, 0.238]]), 0.015, { m: "hair", sides: 5, r2: 0.007, soft: true }));
      fringe(k, "hair", [[-4, -34, 0.755], [4, -8, 0.765]], 0.06, 0.84);
      onHead(k, 23.5, 0.628, 0.014, () => k.turn(90, 0, 0, () => k.hoop(0.072, 0.0095, { m: "gold", seg: 18, sides: 5 })));
      worn(k, () => {
        k.lathe([[0.24, -0.03], [0.345, -0.018], [0.364, 0.004], [0.345, 0.02], [0.24, 0.03]], 24, { m: "hat" });
        k.lathe([[0.264, 0.018], [0.262, 0.08], [0.24, 0.084]], 20, { m: "glow" });
        k.lathe([[0.25, 0.02], [0.234, 0.15], [0.222, 0.19]], 20, { m: "hat" });
        k.at(0.004, 0.155, 0, () => k.turn(-4, 0, -10, () => {
          k.lathe([[0.222, -0.02], [0.242, 0.02], [0.228, 0.1], [0.215, 0.13]], 18, { m: "hat" });
          k.at(0.006, 0.11, 0, () => k.turn(-4, 0, -13, () => k.lathe([[0.2, -0.03], [0.246, 0.02], [0.268, 0.09], [0.256, 0.112], [0.2, 0.122], [0, 0.124]], 18, { m: "hat" })));
        }));
      }, 15);
    }, { ears: false });
    // The loudhailer hangs beside him until the arm is raised; then it points over everybody's heads.
    k.moving("armR", () => k.at(-PALM[0] - 0.02, PALM[1], PALM[2] + 0.03, () => toward(k, [-1, -0.9, -0.06], () => k.at(0, -0.02, 0, () => {
      k.lathe([[0, -0.05], [0.036, -0.046], [0.044, -0.01], [0.05, 0.05], [0.07, 0.11], [0.108, 0.168]], 14, { m: "glove" });
      k.lathe([[0.108, 0.168], [0.062, 0.106], [0, 0.07]], 14, { m: "lining" });
      k.at(0, 0.168, 0, () => k.hoop(0.108, 0.012, { m: "hat", seg: 16, sides: 4 }));
      k.at(0, 0.0, 0, () => k.hoop(0.046, 0.012, { m: "hat", seg: 10, sides: 4 }));
    }))));
  }),
};
