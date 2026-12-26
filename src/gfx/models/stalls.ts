/** 夜市攤: five stalls of a night market. Each is known by what towers over its awning, and by the colours on its counter. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { aim, arc, bulbs, lath, paints, script } from "./street.ts";

/** Half the width of a stall, its counter, and where the awning hangs from and ends. Seen from above, the front half of the counter stays in the open. */
const X = 1.45, TOP = 0.78, BACK = -0.75, EAVE = 0.42, HIGH = 2.45, LOW = 2.08;

export interface Dress { a: string; b: string; cloth: string; sign: string; ink: string }
/** Cart, posts, awning with scalloped edge and bulbs, and the sign on a board above it. */
export function stall(k: Kit, text: string, o: Dress) {
  k.box(2 * X, 0.1, 1.7, { m: "timber", b: 0.02 });
  k.at(0, 0.1, 0.12, () => {
    k.box(2 * X - 0.16, TOP - 0.18, 1.26, { m: "timber", b: 0.02 });
    // The cloth in front of the counter hangs in folds.
    k.row(11, 2 * X - 0.36, (i) => k.at(0, 0.02, 0.66, () => k.scale(1, 1, 0.35, () => k.drum(0.135, TOP - 0.2, 7, { m: i % 2 ? o.cloth : o.a, b: 0 }))));
  });
  k.at(0, TOP - 0.08, 0.16, () => k.box(2 * X, 0.08, 1.52, { m: "timber", b: 0.02 }));
  k.pair(() => {
    k.at(X - 0.06, 0, BACK, () => k.box(0.09, HIGH, 0.09, { m: "frame", b: 0.01 }));
    k.at(X - 0.06, TOP, EAVE - 0.12, () => k.box(0.07, LOW - TOP + 0.05, 0.07, { m: "frame", b: 0.01 }));
  });
  const n = 11, w = (2 * X + 0.3) / n, run = EAVE - BACK + 0.1, pitch = (Math.atan2(HIGH - LOW, run) * 180) / Math.PI;
  k.at(0, HIGH + 0.03, BACK - 0.05, () => k.turn(pitch, 0, 0, () => k.row(n, n * w - w, (i) => {
    const m = i % 2 ? o.b : o.a, long = Math.hypot(run, HIGH - LOW);
    // The cloth sinks a little between its two ends.
    for (const [z, y, a] of [[0.25, -0.02, 4], [0.75, -0.02, -4]] as const) k.at(0, y, long * z, () => k.turn(a, 0, 0, () => k.box(w, 0.03, long * 0.51, { m, b: 0 })));
    k.at(0, 0, long, () => k.turn(-pitch, 0, 0, () => k.at(0, -0.1, 0, () => k.prism([[-w / 2, 0.1], ...arc(w / 2, 180, 360, 5), [w / 2, 0.1]], 0.03, { m, b: 0 }))));
  })));
  bulbs(k, Array.from({ length: 10 }, (_, i) => [-X + (2 * X * i) / 9, LOW - 0.2, EAVE + 0.1] as const), 0.062);
  k.at(0, HIGH + 0.1, BACK + 0.12, () => k.turn(-12, 0, 0, () => {
    k.box(1.3, 0.56, 0.09, { m: "frame", b: 0.02 });
    k.at(0, 0.05, 0.03, () => k.box(1.2, 0.46, 0.08, { m: o.sign, b: 0.01 }));
    k.at(0, 0.28, 0.08, () => script(k, text, 0.38, o.ink, { gap: 1.35, bold: 0.115 }));
  }));
}
/** Many of one thing on a tray that leans towards the buyer, in rows from the front. */
export const tray = (k: Kit, w: number, d: number, nx: number, nz: number, m: string, f: (i: number, j: number) => void) => k.turn(13, 0, 0, () => {
  k.box(w, 0.05, d, { m, b: 0.01 });
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) k.at((-w / 2) + (w * (i + 0.5)) / nx, 0.05, d / 2 - (d * (j + 0.5)) / nz, () => f(i, j));
});
/** Candied fruit on a stick, from its foot up. */
export function skewer(k: Kit, n: number, r: number, m: string, seg = 7) {
  k.tube([[0, 0, 0], [0, r * 1.2 + n * r * 1.7, 0]], r * 0.16, { m: "bamboo", sides: 4 });
  for (let i = 0; i < n; i++) k.at(0, r * 0.9 + i * r * 1.72, 0, () => k.ball(r, seg, { m }));
}
/** Wares are looked at from closer by than the square as a whole. */
const CLOSE = 1.6;
const enamel = (c: string): Mat => ({ c, t: T.marble, r: 0.16, s: 0.05 }), lit = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.2, g });
const cloth = (c: string): Mat => ({ c, t: T.canvas, r: 0.85, s: 0.2 });
const frame: Mat = { c: "#8a9096", t: T.metal, r: 0.4, m: 0.6, s: 0.3 };

/** 糖葫蘆: a straw post bristling with candied haws, and cups of cut fruit. */
const stallA: Model = {
  scale: CLOSE,
  mats: { ...paints("timber", "bamboo", "bulb", "letters", "white", "steel"), frame, a: cloth("#d8261f"), b: cloth("#f3e6cf"), sign: enamel("#a5161a"), candy: lit("#e0141c", 0.55), haw: enamel("#e3202a"), straw: { c: "#d9b25e", t: T.wood, r: 0.9, s: 1 }, melon: enamel("#e83a3a"), mango: enamel("#ffb020"), kiwi: enamel("#7cc234"), grape: enamel("#7a3aa8"), cup: { c: "#dff0f4", t: T.marble, r: 0.1, s: 0.1 } },
  build(k) {
    stall(k, "糖", { a: "a", b: "b", cloth: "b", sign: "sign", ink: "letters" });
    // The post, set in the corner where everybody sees it.
    k.at(1.02, TOP, 0.55, () => {
      k.drum(0.06, 0.5, 8, { m: "timber" });
      k.at(0, 0.32, 0, () => k.lathe([[0, 0], [0.18, 0.02], [0.23, 0.2], [0.23, 0.72], [0.17, 0.92], [0, 0.94]], 12, { m: "straw" }));
      for (const y of [0.45, 0.78, 1.1]) k.at(0, y, 0, () => k.hoop(0.235, 0.018, { m: "haw", seg: 12, sides: 4 }));
      for (let i = 0; i < 22; i++) k.at(0, 0.42 + (i / 22) * 0.78, 0, () => k.turn(0, i * 137.5, 0, () => k.at(0, 0, 0.16, () => k.turn(46 - (i / 22) * 22, 0, 0, () => skewer(k, 4, 0.062, i % 5 === 4 ? "mango" : i % 7 === 3 ? "kiwi" : "haw", 6)))));
      k.at(0, 1.22, 0, () => k.around(5, 0.05, () => k.turn(16, 0, 0, () => skewer(k, 4, 0.062, "haw", 6))));
    });
    // A rack of skewers in the middle, cups of fruit beside it.
    k.at(-0.02, TOP, 0.52, () => {
      k.box(1.1, 0.12, 0.42, { m: "steel", b: 0.02 });
      for (let j = 0; j < 2; j++) k.at(0, 0.08, 0.1 - j * 0.2, () => k.row(8, 0.94, (i) => k.turn(16, 0, k.jitter(4), () => skewer(k, 4, 0.066, (i + j) % 4 === 3 ? "grape" : (i + j) % 4 === 1 ? "mango" : "haw", 6))));
    });
    k.at(-1.02, TOP + 0.08, 0.52, () => tray(k, 0.78, 0.72, 4, 3, "white", (i, j) => {
      const m = ["melon", "mango", "kiwi", "grape"][(i + j) % 4]!;
      k.lathe([[0.055, 0], [0.085, 0.13], [0.07, 0.13]], 8, { m: "cup" });
      for (let q = 0; q < 4; q++) k.at(Math.cos(q * 1.7) * 0.036, 0.1 + q * 0.018, Math.sin(q * 1.7) * 0.036, () => k.turn(q * 25, q * 70, 0, () => k.box(0.066, 0.066, 0.066, { m, b: 0 })));
    }));
    // Half a watermelon behind them, and one the size of a child on the roof: the sign nobody can miss.
    k.at(-0.95, TOP + 0.02, -0.1, () => k.turn(38, 0, 0, () => (k.lathe([[0, 0], [0.2, 0.06], [0.29, 0.24], [0.27, 0.25]], 14, { m: "kiwi" }), k.at(0, 0.2, 0, () => k.drum(0.27, 0.045, 14, { m: "melon", b: 0 })))));
    k.at(1.0, HIGH - 0.3, -0.45, () => k.turn(0, 0, -14, () => {
      k.tube([[0, 0, 0], [0, 1.62, 0]], 0.035, { m: "bamboo", sides: 6 });
      [0, 1, 2].forEach((i) => k.at(0, 0.4 + i * 0.38, 0, () => (k.ball(0.225, 14, { m: "candy" }), k.at(-0.08, 0.27, 0.14, () => k.ball(0.045, 6, { m: "white" })))));
    }));
  },
};

/** 炸物: two woks over the fire, a tower of steamers, golden cutlets in paper bags. */
const stallB: Model = {
  scale: CLOSE,
  mats: { ...paints("timber", "bamboo", "bulb", "letters", "iron", "steel", "white"), frame, a: cloth("#f0a01e"), b: cloth("#8f1f16"), sign: enamel("#7a1410"), oil: lit("#ff9a1e", 0.75), fire: lit("#ff5a14", 5), fried: { c: "#d98a2c", t: T.plaster, r: 0.7, s: 2.4 }, crust: { c: "#b8651c", t: T.plaster, r: 0.75, s: 2.4 }, bag: { c: "#e9d2a4", t: T.canvas, r: 0.9, s: 0.2 }, leek: enamel("#4fa53a"), chili: enamel("#dc2a18") },
  parts: { wok: { at: [0.18, TOP + 0.2, 0.42], axis: [1, 0, 0], swing: 0.8 } },
  build(k) {
    stall(k, "炸", { a: "a", b: "b", cloth: "a", sign: "sign", ink: "letters" });
    const wok = (r: number) => {
      k.lathe([[0, 0], [r * 0.5, r * 0.1], [r * 0.86, r * 0.34], [r, r * 0.56], [r * 0.93, r * 0.56], [r * 0.8, r * 0.34]], 18, { m: "iron" });
      k.at(0, r * 0.36, 0, () => k.drum(r * 0.84, 0.015, 18, { m: "oil", b: 0 }));
      k.pair(() => k.tube([[r * 0.96, r * 0.52, -0.09], [r * 1.22, r * 0.6, -0.07], [r * 1.22, r * 0.6, 0.07], [r * 0.96, r * 0.52, 0.09]], 0.02, { m: "steel", sides: 4 }));
      for (let i = 0; i < 9; i++) k.at(Math.cos(i * 2.4) * r * 0.2 * Math.sqrt(i), r * 0.36, Math.sin(i * 2.4) * r * 0.2 * Math.sqrt(i), () => k.turn(k.jitter(30), k.rand() * 360, 0, () => k.box(0.12, 0.07, 0.08, { m: i % 2 ? "fried" : "crust", b: 0.02 })));
    };
    // Stove with a ring of fire under each wok; the near one is tossed now and then.
    for (const x of [-0.62, 0.18]) k.at(x, TOP, 0.42, () => (k.drum(0.27, 0.13, 14, { m: "iron", top: 0.24 }), k.around(9, 0.18, () => k.at(0, 0.11, 0, () => k.lathe([[0.04, 0], [0, 0.13]], 4, { m: "fire" })))));
    k.at(-0.62, TOP + 0.17, 0.42, () => (wok(0.38), k.tube([[0.08, 0.16, 0.05], [0.3, 0.46, 0.2], [0.42, 0.6, 0.28]], 0.018, { m: "steel", sides: 5 }), k.at(0.06, 0.14, 0.03, () => k.lathe([[0.02, 0], [0.12, 0.05]], 10, { m: "steel" }))));
    k.moving("wok", () => k.at(0.18, TOP + 0.17, 0.42, () => (wok(0.38), k.tube([[0, 0.2, 0.36], [0, 0.26, 0.66]], 0.03, { m: "timber", sides: 6 }))));
    // Bamboo steamers, one lid ajar.
    for (const [x, z, n] of [[0.88, -0.05, 4], [1.18, 0.38, 2]] as const) k.at(x, TOP, z, () => {
      for (let i = 0; i < n; i++) k.at(0, i * 0.17, 0, () => (k.lathe([[0.25, 0], [0.25, 0.15], [0.215, 0.15], [0.215, 0.08]], 16, { m: "bamboo" }), k.at(0, 0.115, 0, () => k.hoop(0.254, 0.014, { m: "timber", seg: 16, sides: 4 }))));
      k.at(0, n * 0.17 - 0.06, 0, () => (n > 2 ? k.at(0.05, 0.08, 0, () => k.turn(0, 0, -9, () => (k.lathe([[0.26, 0], [0.2, 0.06], [0, 0.09]], 16, { m: "bamboo" }), k.at(0, 0.08, 0, () => k.ball(0.035, 6, { m: "timber" }))))) : k.around(6, 0.12, () => k.scale(1, 0.8, 1, () => k.ball(0.075, 8, { m: "white" })))));
    });
    // Cutlets stacked on a rack, and bags of them ready to go.
    k.at(-1.18, TOP + 0.08, 0.4, () => tray(k, 0.44, 0.9, 2, 4, "steel", (i, j) => k.turn(-24, k.jitter(14), 0, () => k.scale(1, 0.3, 1.25, () => k.ball(0.13, 9, { m: (i + j) % 2 ? "fried" : "crust" })))));
    k.at(0.78, TOP, 0.72, () => k.row(3, 0.54, (i) => {
      k.prism([[-0.075, 0], [0.075, 0], [0.105, 0.22], [0.05, 0.25], [0, 0.21], [-0.05, 0.25], [-0.105, 0.22]], 0.12, { m: "bag", b: 0 });
      k.at(0, 0.05, 0.062, () => k.box(0.11, 0.09, 0.008, { m: "chili", b: 0 }));
      for (const [x, z, a] of [[-0.05, 0.02, 14], [0.045, -0.02, -16], [0, 0.03, 3]] as const) k.at(x, 0.14, z, () => k.turn(0, 0, a, () => k.box(0.055, 0.17 + (i % 2) * 0.03, 0.05, { m: x ? "fried" : "crust", b: 0.012 })));
    }));
    k.at(-0.22, TOP, 0.78, () => k.row(3, 0.3, (i) => (k.drum(0.055, 0.16, 8, { m: ["chili", "white", "leek"][i]! }), k.at(0, 0.16, 0, () => k.lathe([[0.03, 0], [0.012, 0.07]], 6, { m: "white" })))));
    // A drumstick as large as a man's arm marks the place.
    k.at(1.0, HIGH + 0.05, -0.4, () => k.turn(0, 0, -34, () => {
      k.lathe([[0.075, 0], [0.06, 0.1], [0.06, 0.34], [0.12, 0.46], [0.27, 0.7], [0.3, 0.92], [0.2, 1.12], [0, 1.18]], 14, { m: "fried" });
      k.pair(() => k.at(0.05, -0.05, 0, () => k.ball(0.075, 8, { m: "white" })));
      k.drum(0.066, 0.36, 8, { m: "white" });
      for (let i = 0; i < 16; i++) k.at(0, 0.6 + (i / 16) * 0.44, 0, () => k.turn(0, i * 137.5, 0, () => k.at(0, 0, 0.24, () => k.ball(0.05, 5, { m: i % 2 ? "crust" : "fried" }))));
    }));
  },
};

/** 射氣球: a wall of balloons to throw darts at, and the bears nobody ever wins. */
const stallC: Model = {
  scale: CLOSE,
  mats: { ...paints("timber", "bulb", "letters", "white", "steel", "dark"), frame, a: cloth("#2a62c9"), b: cloth("#f6d23c"), sign: enamel("#b01a5a"), ...Object.fromEntries(["#ff3b46", "#ffc21f", "#2fb8ff", "#58d152", "#ff7ac2", "#a45cff"].map((c, i) => [`air${i}`, lit(c, 0.34)])), board: { c: "#22315f", t: T.dark, r: 0.8, s: 0.3 }, bear: cloth("#c98a4a"), cream: cloth("#f7e4c4"), rabbit: cloth("#f29ab8"), target: enamel("#e0262c") },
  build(k) {
    k.box(2 * X, 0.1, 1.7, { m: "timber", b: 0.02 });
    // The board leans back, so that it can be read from above.
    k.at(0, 0.62, -0.42, () => k.turn(-20, 0, 0, () => {
      k.box(2 * X, 1.75, 0.08, { m: "board", b: 0.02 });
      k.at(0, 1.72, 0.02, () => k.box(2 * X + 0.12, 0.1, 0.16, { m: "frame", b: 0.02 }));
      for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) {
        if ((i * 7 + j * 3) % 23 === 5) continue;
        k.at(-1.26 + i * 0.28 + (j % 2 ? 0.02 : -0.02), 0.16 + j * 0.265, 0.13 + k.rand() * 0.03, () => k.turn(0, 0, k.jitter(16), () => k.lathe([[0.012, -0.02], [0.075, 0.05], [0.112, 0.13], [0.1, 0.2], [0.05, 0.245], [0, 0.255]], 9, { m: `air${(i + j * 2 + (j >> 1)) % 6}` })));
      }
    }));
    k.pair(() => k.at(X - 0.04, 0, -0.5, () => (k.box(0.09, 2.2, 0.09, { m: "frame", b: 0.01 }), k.at(0, 0, 1.08, () => k.box(0.09, 0.74, 0.09, { m: "frame", b: 0.01 })))));
    // A narrow awning at the very top.
    const n = 11, w = (2 * X + 0.3) / n;
    k.at(0, 2.42, -1.02, () => k.turn(20, 0, 0, () => k.row(n, n * w - w, (i) => {
      k.at(0, 0, 0.32, () => k.box(w, 0.03, 0.66, { m: i % 2 ? "b" : "a", b: 0 }));
      k.at(0, 0, 0.65, () => k.turn(-20, 0, 0, () => k.at(0, -0.08, 0, () => k.prism([[-w / 2, 0.09], ...arc(w / 2, 180, 360, 5), [w / 2, 0.09]], 0.03, { m: i % 2 ? "b" : "a", b: 0 }))));
    })));
    bulbs(k, Array.from({ length: 10 }, (_, i) => [-X + (2 * X * i) / 9, 2.06, -0.38] as const), 0.062);
    k.at(0, 2.5, -0.85, () => k.turn(-12, 0, 0, () => (k.box(1.3, 0.56, 0.09, { m: "frame", b: 0.02 }), k.at(0, 0.05, 0.03, () => k.box(1.2, 0.46, 0.08, { m: "sign", b: 0.01 })), k.at(0, 0.28, 0.08, () => script(k, "射", 0.4, "letters", { bold: 0.115 })))));
    k.at(0.98, 2.76, -0.8, () => k.turn(76, 0, 0, () => {
      for (const [i, r] of [0.36, 0.27, 0.18, 0.09].entries()) k.at(0, i * 0.02, 0, () => k.drum(r, 0.06, 20, { m: i % 2 ? "white" : "target", b: 0.01 }));
      k.at(0.05, 0.1, -0.04, () => k.turn(14, 0, -20, () => (k.tube([[0, 0, 0], [0, 0.42, 0]], 0.022, { m: "steel", sides: 5 }), k.at(0, 0.3, 0, () => k.around(4, 0.05, () => k.turn(0, 90, 0, () => k.prism([[-0.05, 0], [0.05, 0.04], [0.05, 0.16], [-0.05, 0.12]], 0.012, { m: "b", b: 0 })))))));
    }));
    // The counter: darts in cups, and prizes sitting at both ends.
    k.at(0, 0.1, 0.58, () => {
      k.box(2 * X - 0.1, 0.52, 0.34, { m: "timber", b: 0.02 });
      k.row(11, 2 * X - 0.36, (i) => k.at(0, 0.02, 0.18, () => k.scale(1, 1, 0.35, () => k.drum(0.135, 0.48, 7, { m: i % 2 ? "b" : "a", b: 0 }))));
      k.at(0, 0.5, 0, () => k.box(2 * X, 0.08, 0.48, { m: "timber", b: 0.02 }));
    });
    k.at(0, 0.68, 0.62, () => k.row(3, 0.7, (c) => {
      k.lathe([[0.07, 0], [0.085, 0.13], [0.07, 0.13]], 9, { m: `air${c * 2}` });
      for (let i = 0; i < 5; i++) k.at(0, 0.05, 0, () => k.turn(16, i * 72, 0, () => (k.tube([[0, 0, 0], [0, 0.24, 0]], 0.009, { m: "steel", sides: 4 }), k.at(0, 0.18, 0, () => k.box(0.06, 0.07, 0.008, { m: i % 2 ? "target" : "b", b: 0 })))));
    }));
    const doll = (m: string, s: number, long: number) => k.scale(s, s, s, () => {
      k.scale(1, 1.1, 0.9, () => k.ball(0.2, 10, { m }));
      k.at(0, 0.12, 0.09, () => k.ball(0.12, 8, { m: "cream" }));
      k.at(0, 0.36, 0.02, () => {
        k.ball(0.175, 10, { m });
        k.at(0, 0.09, 0.13, () => (k.ball(0.075, 7, { m: "cream" }), k.at(0, 0.09, 0.06, () => k.ball(0.026, 5, { m: "dark" }))));
        k.pair(() => (k.at(0.065, 0.2, 0.15, () => k.ball(0.022, 5, { m: "dark" })), k.at(0.12, 0.25, 0, () => k.turn(0, 0, -12, () => k.scale(1, long, 0.6, () => k.ball(0.075, 7, { m }))))));
      });
      k.pair(() => (k.at(0.17, 0.24, 0.06, () => aim(k, [0.7, -0.5, 0.7], () => k.lathe([[0.07, 0], [0.075, 0.16], [0, 0.22]], 7, { m }))), k.at(0.12, 0.05, 0.12, () => aim(k, [0.35, 0.1, 1], () => k.lathe([[0.08, 0], [0.085, 0.16], [0, 0.22]], 7, { m })))));
    });
    k.at(1.12, 0.68, 0.56, () => k.turn(0, -14, 0, () => doll("bear", 1.15, 1)));
    k.at(-1.14, 0.68, 0.56, () => k.turn(0, 16, 0, () => doll("rabbit", 1.05, 2.6)));
    k.at(0.72, 0.68, 0.58, () => doll("rabbit", 0.62, 2.6));
    k.at(-0.74, 0.68, 0.58, () => doll("bear", 0.66, 1));
  },
};

/** 冰與茶: a hill of shaved ice on the roof, jars of syrup that glow like lamps, tea with black pearls. */
const stallD: Model = {
  scale: CLOSE,
  mats: { ...paints("timber", "gold", "bulb", "white", "steel", "iron", "letters"), frame, a: cloth("#1f9fb8"), b: cloth("#f4f2e8"), sign: enamel("#0d4f86"), ...Object.fromEntries(["#ff2f55", "#ffb01c", "#54d64a", "#2d9cff", "#c45cff"].map((c, i) => [`syrup${i}`, lit(c, 0.7)])), ice: { c: "#e4f6ff", t: T.glow, r: 0.3, g: 0.42 }, tea: enamel("#c98d56"), milk: enamel("#efd9b8"), pearl: { c: "#1d120e", t: T.marble, r: 0.15, s: 0.3 }, glass: { c: "#cfeaf2", t: T.marble, r: 0.08, s: 0.1 }, straw: enamel("#ff5a8a") },
  parts: { wheel: { at: [-0.98, TOP + 0.62, 0.36], axis: [1, 0, 0], spin: 0.35 } },
  build(k) {
    stall(k, "冰茶", { a: "a", b: "b", cloth: "a", sign: "sign", ink: "letters" });
    // The shaver: an iron frame, a block of ice, and the wheel that turns it.
    k.at(-0.86, TOP, 0.36, () => {
      k.box(0.44, 0.06, 0.44, { m: "iron", b: 0.015 });
      k.pair(() => k.at(0.18, 0, -0.14, () => k.box(0.055, 0.9, 0.055, { m: "iron", b: 0.01 })));
      k.at(0, 0.86, -0.1, () => k.box(0.46, 0.07, 0.2, { m: "iron", b: 0.02 }));
      k.at(0, 0.46, 0, () => (k.box(0.4, 0.04, 0.4, { m: "steel", b: 0.01 }), k.at(0, 0.04, 0, () => k.box(0.28, 0.27, 0.28, { m: "ice", b: 0.03 })), k.at(0, 0.31, 0, () => k.drum(0.13, 0.05, 10, { m: "iron" })), k.at(0, 0.35, 0, () => k.drum(0.03, 0.1, 6, { m: "steel" }))));
      k.at(0, 0.06, 0.06, () => (k.lathe([[0.07, 0], [0.17, 0.12], [0.15, 0.12]], 12, { m: "white" }), k.at(0, 0.09, 0, () => k.lathe([[0.15, 0], [0.09, 0.13], [0, 0.2]], 9, { m: "ice" }))));
    });
    k.moving("wheel", () => k.at(-1.16, TOP + 0.62, 0.36, () => k.turn(0, 90, 0, () => {
      k.turn(90, 0, 0, () => k.hoop(0.25, 0.028, { m: "iron", seg: 18, sides: 5 }));
      for (let i = 0; i < 3; i++) k.turn(0, 0, i * 60, () => k.at(0, -0.24, 0, () => k.box(0.035, 0.48, 0.03, { m: "iron", b: 0 })));
      k.at(0.18, 0.16, -0.08, () => k.turn(90, 0, 0, () => k.drum(0.032, 0.14, 7, { m: "gold" })));
    })));
    // Syrups in glass jars with ladles in them.
    k.at(0.02, TOP, 0.12, () => {
      k.box(1.1, 0.16, 0.3, { m: "timber", b: 0.02 });
      k.row(5, 0.9, (i) => k.at(0, 0.16, 0, () => (k.lathe([[0.075, 0], [0.095, 0.05], [0.095, 0.26], [0.065, 0.31]], 10, { m: `syrup${i}` }), k.at(0, 0.3, 0, () => k.drum(0.075, 0.05, 10, { m: "steel" })))));
    });
    k.at(0.02, TOP + 0.02, 0.6, () => tray(k, 1.16, 0.46, 4, 2, "white", (i, j) => {
      // Bowls of ice, each with its own syrup running down.
      k.lathe([[0.05, 0], [0.12, 0.08], [0.105, 0.08]], 10, { m: "white" });
      k.at(0, 0.06, 0, () => (k.lathe([[0.108, 0], [0.085, 0.07], [0.045, 0.14], [0, 0.18]], 8, { m: "ice" }), k.at(0, 0.07, 0, () => k.lathe([[0.09, 0], [0.05, 0.075], [0, 0.125]], 6, { m: `syrup${(i + j * 2) % 5}` }))));
    }));
    // Bubble tea in a row, pearls at the bottom.
    k.at(1.06, TOP + 0.03, 0.46, () => tray(k, 0.68, 0.72, 3, 3, "white", (i, j) => {
      k.lathe([[0.062, 0], [0.068, 0.07]], 9, { m: "pearl" });
      k.at(0, 0.07, 0, () => k.lathe([[0.068, 0], [0.084, 0.16]], 9, { m: (i + j) % 3 ? "tea" : "milk" }));
      k.at(0, 0.23, 0, () => k.lathe([[0.088, 0], [0.088, 0.02], [0.05, 0.035], [0, 0.035]], 9, { m: "glass" }));
      k.tube([[0.01, 0.2, 0], [0.045, 0.39, -0.02]], 0.017, { m: (i + j) % 2 ? "straw" : "syrup3", sides: 5 });
    }));
    // The roof carries a bowl from which everybody could eat.
    k.at(0.98, HIGH - 0.12, -0.42, () => {
      k.lathe([[0.16, 0], [0.18, 0.05], [0.12, 0.1], [0.36, 0.3], [0.42, 0.42], [0.37, 0.42]], 18, { m: "sign" });
      k.at(0, 0.38, 0, () => (k.lathe([[0.38, 0], [0.33, 0.16], [0.21, 0.36], [0.08, 0.5], [0, 0.53]], 14, { m: "ice" }), k.at(0, 0.2, 0, () => k.lathe([[0.335, -0.04], [0.29, 0.03], [0.17, 0.2], [0.06, 0.32], [0, 0.35]], 9, { m: "syrup0" })), k.at(0, 0.5, 0, () => k.ball(0.075, 9, { m: "syrup1" }))));
      k.tube([[0.2, 0.5, 0.1], [0.44, 0.98, 0.14]], 0.025, { m: "steel", sides: 5 });
      for (let i = 0; i < 5; i++) k.at(Math.cos(i * 1.25) * 0.3, 0.42, Math.sin(i * 1.25) * 0.3, () => k.ball(0.07, 7, { m: i % 2 ? "syrup2" : "pearl" }));
    });
  },
};

const VANES: V3[] = [[1.0, 3.02, -0.32], [-1.22, 1.36, 0.6], [-0.92, 1.62, 0.52], [-0.62, 1.4, 0.62], [-0.32, 1.66, 0.54], [-0.02, 1.38, 0.62]];
/** 面具與風車: faces on the wall, pinwheels that turn in the night wind, sticks of light in a tub. */
const stallE: Model = {
  scale: CLOSE,
  mats: { ...paints("timber", "gold", "bamboo", "bulb", "letters", "dark"), frame, a: cloth("#6b2fa8"), b: cloth("#f29a2e"), sign: enamel("#3a1470"), red: enamel("#e02a26"), white: enamel("#f6eee0"), blue: enamel("#2467d6"), green: enamel("#1f9c5a"), pink: enamel("#ff7eb0"), yellow: enamel("#ffc62a"), neon0: lit("#29f0ff", 4), neon1: lit("#ff3ad0", 4), neon2: lit("#7dff3a", 3.6), slats: { c: "#5a3a26", t: T.wood, r: 0.8, s: 0.3 } },
  parts: Object.fromEntries(VANES.map((at, i) => [`vane${i}`, { at, axis: [0, 0, 1], spin: (i % 2 ? -1 : 1) * (i ? 0.45 + i * 0.09 : 0.16) }])),
  build(k) {
    stall(k, "玩", { a: "a", b: "b", cloth: "b", sign: "sign", ink: "letters" });
    // Eight paper sails folded towards the hub, two colours in turn.
    const vane = (r: number, m: string, n: string) => {
      for (let i = 0; i < 8; i++) k.turn(0, 0, i * 45, () => k.at(0, 0, 0.01, () => k.turn(0, 24, 0, () => k.prism([[0, 0], [r * 0.42, r * 0.42], [r * 0.16, r], [0, r * 0.82]], 0.014, { m: i % 2 ? n : m, b: 0 }))));
      k.at(0, 0, 0.02, () => k.turn(90, 0, 0, () => k.lathe([[r * 0.16, 0], [r * 0.12, 0.05], [0, 0.07]], 8, { m: "gold" })));
    };
    const tints = [["red", "yellow"], ["pink", "white"], ["blue", "yellow"], ["green", "white"], ["red", "white"], ["yellow", "blue"]] as const;
    VANES.forEach(([x, y, z], i) => {
      const [one, two] = tints[i]!;
      k.moving(`vane${i}`, () => k.at(x, y, z, () => vane(i ? 0.2 : 0.56, one, two)));
      k.tube([[x, i ? TOP : HIGH - 0.2, i ? 0.42 : -0.5], [x, y, z - 0.03]], i ? 0.014 : 0.035, { m: "bamboo", sides: 5 });
    });
    k.at(-0.62, TOP, 0.42, () => k.box(1.46, 0.14, 0.16, { m: "timber", b: 0.02 }));
    // Masks lie on a sloping board: opera kings, a fox, a smiling child, a demon.
    const mask = (m: string, kind: number) => {
      k.turn(90, 0, 0, () => k.scale(1, 1, 1.22, () => k.lathe([[0.155, 0], [0.145, 0.05], [0.09, 0.095], [0, 0.11]], 14, { m })));
      // Features stand proud of the face, large enough to be told apart across the square.
      k.at(0, 0, 0.1, () => {
        const line = (way: V3[], m2: string, r = 0.013) => k.tube(way, r, { m: m2, sides: 4 });
        k.pair(() => {
          if (kind === 3) (line([[0.03, 0.03, 0.004], [0.06, 0.055, 0], [0.095, 0.03, -0.02]], "dark"), k.at(0.085, -0.045, -0.03, () => k.ball(0.034, 7, { m: "red" })), k.at(0.12, 0.17, -0.08, () => k.ball(0.055, 8, { m: "dark" })));
          else (k.at(0.062, 0.015, -0.018, () => k.turn(0, 0, kind === 1 ? 24 : 0, () => k.scale(1.45, kind === 1 ? 0.7 : 1, 0.5, () => k.at(0, -0.034, 0, () => k.ball(0.034, 8, { m: kind === 1 ? "dark" : "white" }))))), kind !== 1 && k.at(0.06, 0, 0.002, () => k.ball(0.016, 6, { m: "dark" })));
          if (kind === 0) (line([[0.02, 0.06, 0], [0.06, 0.09, -0.02], [0.115, 0.115, -0.055]], "dark", 0.02), line([[0.04, -0.05, -0.005], [0.09, -0.07, -0.03], [0.1, -0.12, -0.05]], "white", 0.014));
          if (kind === 1) (k.at(0.095, 0.12, -0.07, () => (k.prism([[-0.055, 0], [0.055, -0.03], [0.04, 0.16]], 0.03, { m, b: 0 }), k.at(0, 0.02, 0.018, () => k.prism([[-0.025, 0], [0.03, -0.015], [0.03, 0.09]], 0.01, { m: "red", b: 0 })))), line([[0.05, -0.05, -0.005], [0.11, -0.03, -0.045]], "red"), line([[0.05, -0.08, -0.01], [0.1, -0.075, -0.045]], "red"));
          if (kind === 2) (k.tube([[0.06, 0.13, -0.05], [0.11, 0.2, -0.02], [0.09, 0.3, 0.02]], 0.03, { m: "gold", sides: 6, r2: 0.006 }), line([[0.02, 0.055, 0.002], [0.1, 0.1, -0.04]], "gold", 0.02), k.at(0.05, -0.1, -0.01, () => k.lathe([[0.014, 0], [0, 0.06]], 4, { m: "white" })));
        });
        k.at(0, -0.02, 0, () => k.ball(0.026, 7, { m: kind === 0 ? "white" : kind === 1 ? "dark" : m }));
        if (kind === 3) line([[-0.05, -0.075, -0.012], [0, -0.1, -0.006], [0.05, -0.075, -0.012]], "red", 0.015);
        else k.at(0, -0.115, -0.02, () => k.box(kind === 1 ? 0.05 : 0.12, 0.03, 0.03, { m: m === "red" ? "dark" : "red", b: 0 }));
        if (kind === 0) k.at(0, 0.07, -0.01, () => k.prism([[-0.022, 0], [0.022, 0], [0, 0.09]], 0.02, { m: "gold", b: 0 }));
      });
    };
    k.at(0.72, TOP + 0.04, 0.42, () => k.turn(-52, 0, 0, () => {
      k.box(1.28, 0.92, 0.05, { m: "slats", b: 0.01 });
      const faces = [["red", 0], ["white", 1], ["blue", 2], ["pink", 3], ["yellow", 1], ["green", 2], ["white", 3], ["red", 0]] as const;
      faces.forEach(([m, kind], i) => k.at(-0.47 + (i % 4) * 0.315, 0.24 + Math.floor(i / 4) * 0.45, 0.025, () => mask(m, kind)));
    }));
    // More faces under the awning for whoever walks by, and a tub of light sticks.
    k.at(0, 1.5, BACK + 0.06, () => (k.at(0, -0.3, -0.03, () => k.box(2 * X - 0.2, 0.75, 0.04, { m: "slats", b: 0 })), k.row(6, 2.2, (i) => k.scale(1.3, 1.3, 1.3, () => mask((["blue", "red", "white", "green", "yellow", "pink"] as const)[i]!, [2, 0, 1, 2, 0, 3][i]!)))));
    k.at(-1.12, TOP, 0.12, () => {
      k.lathe([[0.15, 0], [0.2, 0.3], [0.17, 0.3]], 12, { m: "white" });
      for (let i = 0; i < 12; i++) k.at(0, 0.08, 0, () => k.turn(9 + (i % 3) * 7, i * 137.5, 0, () => k.at(0, 0.1, 0, () => k.drum(0.024, 0.6 + (i % 4) * 0.04, 6, { m: `neon${i % 3}`, b: 0.01 }))));
    });
    k.at(-0.56, TOP + 0.02, 0.12, () => k.row(3, 0.62, (i) => k.turn(72, 0, 0, () => k.hoop(0.12, 0.022, { m: `neon${i}`, seg: 16, sides: 5 }))));
    k.at(0.05, TOP, 0.78, () => lath(k, [0.1, 0.03], [1.2, 0.03], 0.04, 0.04, "neon1"));
  },
};

export const STALLS = { stallA, stallB, stallC, stallD, stallE } satisfies Record<string, Model>;
