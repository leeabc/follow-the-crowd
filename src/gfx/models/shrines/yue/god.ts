/** 月老, the old man under the moon: he looks up in his book who belongs to whom, and ties a red thread about their ankles. */
import { T } from "@leeabc/engine/kit";
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { blob, cloth, DYE, held, model, shine, skull, toward, toy } from "../../chibi.ts";
import type { Doll } from "../../chibi.ts";
import { heart } from "../../folk/dear.ts";
import { flap, flowing, GROWN, pad, ribbon, stone, tassel } from "../../prince.ts";
import { script } from "../../street.ts";
import { cloud, crescent, heartLine } from "./charms.ts";

/** How far before him he holds his hands. */
const REACH = 0.07;
/** The outer robe from its hem to the neck, and how far it stands open in front, in degrees. */
const ROBE: V2[] = [[0.206, 0.05], [0.214, 0.062], [0.2, 0.11], [0.178, 0.18], [0.16, 0.25], [0.152, 0.29], [0.126, 0.35], [0.085, 0.4]], OPEN = 25;
const girth = (y: number) => {
  const i = Math.max(1, ROBE.findIndex((p) => p[1] >= y)), a = ROBE[i - 1]!, b = ROBE[i]!;
  return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
};
/** Something sewn onto the robe, `a` degrees round from the front. */
const sewn = (k: Kit, a: number, y: number, f: () => void) => k.turn(0, a, 0, () => k.at(0, y, girth(y) - 0.003, () => k.turn((Math.atan2(girth(y + 0.02) - girth(y - 0.02), 0.04) * 180) / Math.PI, 0, 0, f)));
/** A strand of silk that begins thin, swells, and runs out into a point. */
const strand = (k: Kit, way: readonly V3[], r: number, m = "hair", n = 3, sides = 7) => k.tube(flowing(way, n), r, { m, sides, r2: r * 0.2, soft: true });

function robe(k: Kit) {
  for (const [part, x] of [["legL", 0.07], ["legR", -0.07]] as const) k.moving(part, () => k.at(x, 0, 0.03, () => {
    k.scale(0.07, 0.084, 0.102, () => k.lathe([[0.98, 0.12], [1, 0.28], [0.86, 0.66], [0.5, 0.93], [0, 1]], 14, { m: "red" }));
    k.scale(0.076, 1, 0.108, () => k.lathe([[0.94, 0], [1, 0.006], [1, 0.018], [0.92, 0.026]], 18, { m: "cream" }));
    k.tube(flowing([[0, 0.04, 0.088], [0, 0.052, 0.116], [0, 0.083, 0.116]], 2), 0.021, { m: "gold", sides: 7, r2: 0.013, soft: true });
  }));
  // The gown of cream silk under it, and its band of red.
  k.lathe([[0.176, 0.052], [0.186, 0.064], [0.168, 0.15], [0.148, 0.25], [0.142, 0.3], [0.1, 0.38]], 10, { m: "cream", from: -34, span: 68 });
  k.lathe([[0.186, 0.066], [0.1845, 0.092]], 10, { m: "blush", from: -34, span: 68 });
  // The robe, with a broad hem of red and cords of gold.
  k.lathe(ROBE, 30, { m: "rose", from: OPEN, span: 360 - OPEN * 2 });
  k.lathe([[0.2005, 0.05], [0.217, 0.062], [0.2095, 0.093]], 30, { m: "red", from: OPEN, span: 360 - OPEN * 2 });
  k.lathe([[0.2, 0.058], [0.186, 0.12]], 30, { m: "red", from: OPEN, span: 360 - OPEN * 2 });
  const round = (y: number, out: number) => Array.from({ length: 25 }, (_, i): V3 => { const a = ((OPEN + (i / 24) * (360 - OPEN * 2)) * Math.PI) / 180; return [Math.sin(a) * (girth(y) + out), y, Math.cos(a) * (girth(y) + out)]; });
  k.tube(round(0.056, 0.001), 0.0075, { m: "gold", sides: 4 });
  k.tube(round(0.094, 0.003), 0.0055, { m: "gold", sides: 4 });
  k.pair(() => {
    const edge = (off: number, out: number) => ROBE.slice(0, 7).map(([r, y]): V3 => { const a = ((OPEN + off) * Math.PI) / 180; return [Math.sin(a) * (r + out), y, Math.cos(a) * (r + out)]; });
    k.tube(flowing(edge(3.5, 0.001), 2), 0.0165, { m: "red", sides: 6 });
    k.tube(flowing(edge(-1.5, 0.002), 2), 0.0065, { m: "gold", sides: 4 });
  });
  // The moon in its phases among clouds.
  for (const [i, a] of [52, 90, 131, 180, 229, 270, 308].entries()) sewn(k, a, 0.152, () => {
    if (i % 2) k.at(0, -0.008, 0, () => (cloud(k, 0.031, "cream", 0.24, 8), k.at(0.012, 0.03, -0.001, () => pad(k, 0.0135, 0.0135, 0.007, "gold", 12))));
    else k.at(0, 0.004, 0, () => k.turn(0, 0, i === 6 ? -65 : 65, () => crescent(k, 0.019, 0.0092, "gold", { span: 118, deep: 0.6, sides: 5, n: 3 })));
  });
  // A girdle of red silk, tied into a heart whose ends hang to the hem.
  k.lathe([[0.1615, 0.214], [0.1735, 0.222], [0.1715, 0.25], [0.158, 0.258]], 32, { m: "red" });
  for (const y of [0.219, 0.253]) k.at(0, y, 0, () => k.hoop(y > 0.24 ? 0.166 : 0.171, 0.0055, { m: "gold", seg: 18, sides: 4 }));
  k.at(0, 0.238, 0.182, () => {
    k.pair(() => ribbon(k, [[0.008, -0.01, 0.002], [0.026, -0.05, 0.012], [0.02, -0.1, 0.022], [0.034, -0.155, 0.032]], 0.0135, 0.019, 2));
    k.at(0, -0.036, 0.012, () => k.scale(0.072, 0.072, 0.05, () => heart(k, "ruby", 10)));
    k.tube(heartLine(0.044, 26).map(([x, y]): V3 => [x, y + 0.002, 0.016]), 0.0058, { m: "gold", sides: 4 });
  });
}

/** A collar cut like a cloud, wide sleeves lined with red, and hands that have tied many a knot. */
function sleeves(k: Kit) {
  k.lathe([[0.152, 0.338], [0.128, 0.366], [0.08, 0.405]], 28, { m: "cream" });
  for (const [i, a] of [38, 90, 270, 322].entries()) k.turn(0, a, 0, () => k.at(0, 0.384, 0.102, () => k.turn(-47, 0, 0, () => flap(k, 0.05, 0.1, i % 3 ? "lilac" : "blush", i % 3 ? 10 : 16, () => pad(k, 0.0155, 0.0155, 0.012, i % 3 ? "pearl" : "ruby", 10)))));
  k.lathe([[0.112, 0.378], [0.124, 0.392], [0.104, 0.412]], 24, { m: "red" });
  for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    k.at(s * 0.106, 0.354, 0, () => toward(k, [s * 0.1, -0.185, 0.03], () => {
      k.lathe([[0, -0.038], [0.036, -0.031], [0.053, -0.006], [0.056, 0.04], [0.074, 0.1], [0.099, 0.152]], 20, { m: "rose" });
      k.lathe([[0.0885, 0.126], [0.1035, 0.156], [0.099, 0.164]], 20, { m: "cream" });
      k.lathe([[0.099, 0.164], [0.082, 0.14], [0.04, 0.11]], 16, { m: "red" });
      k.at(0, 0.126, 0, () => k.hoop(0.0885, 0.0055, { m: "gold", seg: 20, sides: 4 }));
      k.at(0, 0.16, 0, () => k.hoop(0.102, 0.0062, { m: "gold", seg: 22, sides: 4 }));
      k.lathe([[0.044, 0.11], [0.048, 0.15], [0.04, 0.164]], 14, { m: "cream" });
    }));
    k.at(s * 0.2, 0.186, 0.027, () => toward(k, [s * 0.05, -0.19, 0.035], () => k.scale(1, 1, 0.86, () => k.lathe([[0.036, 0], [0.05, 0.022], [0.055, 0.05], [0.049, 0.08], [0.03, 0.099], [0, 0.105]], 16, { m: "skin" }))));
    k.tube(flowing([[s * 0.196, 0.158, 0.05], [s * 0.176, 0.144, 0.077], [s * 0.166, 0.122, 0.085]], 2), 0.0215, { m: "skin", sides: 8, r2: 0.0185, soft: true });
  });
}
/** 姻緣簿, bound with thread: everybody is in it, next to somebody. */
const register = (k: Kit) => held(k, 1, () => k.at(0.236, 0.075, 0.088, () => k.turn(-10, 16, -9, () => {
  k.box(0.168, 0.226, 0.05, { m: "page", b: 0.006 });
  for (const s of [1, -1]) k.at(0, -0.006, s * 0.027, () => k.box(0.182, 0.238, 0.0125, { m: "red", b: 0.005 }));
  k.at(-0.088, -0.006, 0, () => k.box(0.012, 0.238, 0.062, { m: "red", b: 0.005 }));
  for (let i = 0; i < 4; i++) k.at(-0.066, 0.02 + i * 0.062, 0, () => k.box(0.052, 0.0065, 0.071, { m: "gold", b: 0.002 }));
  k.at(0.021, 0.02, 0.034, () => (k.box(0.112, 0.19, 0.006, { m: "gold", b: 0.002 }), k.at(0, 0.006, 0.003, () => k.box(0.1, 0.178, 0.005, { m: "cream", b: 0.002 }))));
  k.at(0.021, 0.123, 0.044, () => script(k, "緣", 0.086, "red", { bold: 0.085 }));
  k.at(0.021, 0.047, 0.041, () => k.scale(0.045, 0.045, 0.02, () => k.at(0, -0.45, 0, () => heart(k, "ruby", 10))));
  // One thread marks the page.
  k.tube(flowing([[0.05, 0.225, 0.01], [0.075, 0.262, 0.03], [0.1, 0.22, 0.05], [0.108, 0.14, 0.05]], 3), 0.0055, { m: "thread", sides: 5 });
  k.at(0.108, 0.14, 0.05, () => tassel(k, 0.05, "red"));
})), REACH);
/** A staff of old peach wood, grown into a crescent at its end, and the ball of thread that never gets any smaller. */
const staff = (k: Kit) => held(k, -1, () => {
  strand(k, [[-0.176, 0.012, 0.135], [-0.182, 0.17, 0.135], [-0.226, 0.36, 0.13], [-0.292, 0.56, 0.115], [-0.35, 0.72, 0.1], [-0.375, 0.87, 0.08]], 0.0205, "wood", 2, 7);
  for (const [x, y, z] of [[-0.2, 0.27, 0.148], [-0.262, 0.47, 0.137], [-0.33, 0.66, 0.122]] as const) k.at(x, y, z, () => pad(k, 0.0125, 0.0155, 0.013, "wood", 8));
  k.at(-0.176, 0, 0.135, () => k.lathe([[0, 0], [0.024, 0.002], [0.026, 0.026], [0.02, 0.034]], 10, { m: "gold" }));
  k.at(-0.375, 1.0, 0.08, () => {
    k.turn(0, 0, 14, () => crescent(k, 0.118, 0.034, "moon", { span: 128, deep: 0.75, sides: 8, n: 12 }));
    k.at(0, -0.118, 0, () => k.lathe([[0.03, -0.055], [0.036, -0.045], [0.026, -0.022], [0.03, -0.012]], 14, { m: "gold" }));
    // The ball: a sphere wound about in every direction.
    blob(k, [0.004, 0.004, 0], [0.066, 0.066, 0.066], "yarn", 14);
    k.at(0.004, 0.004, 0, () => { for (const [x, y] of [[20, 0], [75, 40], [60, 110], [110, 70]] as const) k.turn(x, y, 0, () => k.hoop(0.065, 0.0085, { m: x % 20 ? "yarn" : "thread", seg: 16, sides: 4 })); });
    k.tube(flowing([[-0.05, -0.04, 0.03], [-0.085, -0.12, 0.05], [-0.05, -0.2, 0.07], [-0.085, -0.28, 0.06], [-0.06, -0.35, 0.05]], 4), 0.0068, { m: "thread", sides: 5 });
    k.at(-0.06, -0.392, 0.05, () => k.scale(0.05, 0.05, 0.04, () => heart(k, "ruby", 10)));
  });
}, REACH);
/** The thread itself: it comes from behind him, ties itself into a heart and goes on to somebody. */
function fate(k: Kit) {
  const line = (way: readonly V3[], n = 4) => k.tube(flowing(way, n), 0.0098, { m: "thread", sides: 5 });
  line([[-0.02, 0.27, -0.2], [0.16, 0.24, -0.3], [0.34, 0.3, -0.31], [0.44, 0.46, -0.28], [0.41, 0.62, -0.26], [0.47, 0.735, -0.25]]);
  k.at(0.47, 0.86, -0.25, () => k.turn(0, -8, -9, () => {
    k.tube(heartLine(0.112, 30), 0.0125, { m: "thread", sides: 6 });
    k.at(0, -0.122, 0, () => blob(k, [0, 0, 0], [0.022, 0.018, 0.02], "gold", 10));
    k.tube(flowing([[0, -0.12, 0], [0.05, -0.16, 0.01], [0.1, -0.13, 0.01], [0.15, -0.17, 0]], 4), 0.0098, { m: "thread", sides: 6, r2: 0.006, soft: true });
  }));
  line([[0.02, 0.27, -0.2], [-0.15, 0.2, -0.3], [-0.32, 0.22, -0.32], [-0.42, 0.14, -0.29], [-0.52, 0.2, -0.26]]);
  k.at(-0.52, 0.2, -0.26, () => k.turn(0, 0, 40, () => k.scale(0.06, 0.06, 0.05, () => heart(k, "ruby", 10))));
}

/** Hair as white as the moon, combed up into a knot, the rest of it falling to his girdle; brows that hang past his eyes; and a beard. */
function hair(k: Kit) {
  const edge = (y: number, out: number): V2 => [skull(y) + out, y], on = (a: number, y: number, out: number): V3 => { const t = (a * Math.PI) / 180, d = skull(y) + out; return [Math.sin(t) * d, y, Math.cos(t) * d]; };
  k.lathe([edge(0.772, -0.004), edge(0.786, 0.014), edge(0.83, 0.022), edge(0.87, 0.026), [0.12, 0.92], [0, 0.945]], 24, { m: "hair" });
  // Combed up into the knot from the brow, and from the knot down his back.
  for (const a of [0, 24, 48]) for (const q of a ? [a, -a] : [a]) k.tube(flowing([on(q, 0.768, -0.022), on(q * 0.98, 0.8, -0.004), on(q * 0.92, 0.862, 0.006), [Math.sin((q * Math.PI) / 180) * 0.08, 0.95, Math.cos((q * Math.PI) / 180) * 0.08 - 0.03]], 2), 0.05, { m: "hair", sides: 7, r2: 0.03 });
  k.at(0, 0, -0.012, () => k.lathe([[0.15, 0.2], [0.216, 0.222], [0.258, 0.32], [0.283, 0.45], [0.295, 0.6], [0.284, 0.76], [0.25, 0.84]], 18, { m: "hair", from: 98, span: 164 }));
  for (const [i, a] of [84, 108, 132, 156, 180, 204, 228, 252, 276].entries()) {
    const s = Math.sin((a * Math.PI) / 180), c = Math.cos((a * Math.PI) / 180), low = 0.12 + 0.03 * Math.abs(i - 4), w = i % 2 ? 0.02 : -0.016;
    strand(k, [[s * 0.07, 0.95, c * 0.07 - 0.02], [s * 0.2, 0.876, c * 0.2 - 0.004], [s * 0.268, 0.76, c * 0.268], [s * 0.285, 0.6, c * 0.285 - 0.012], [s * 0.262 + w, 0.42, c * 0.27 - 0.014], [s * 0.225 - w, 0.27, c * 0.262 - 0.014], [s * 0.2 + w, low, c * 0.262 - 0.035]], 0.068, "hair", 2, 6);
  }
  k.pair(() => {
    // Ears with long lobes, which are a sign of luck.
    k.at(0.262, 0.6, 0.004, () => (blob(k, [0, 0.012, 0], [0.032, 0.05, 0.038], "skin", 12), blob(k, [0.006, -0.05, 0.008], [0.021, 0.03, 0.022], "skin", 10)));
    // A long lock before either ear.
    strand(k, [on(56, 0.83, -0.03), on(68, 0.72, 0.02), on(74, 0.58, 0.036), [0.262, 0.44, 0.115], [0.232, 0.33, 0.165], [0.252, 0.24, 0.185]], 0.037, "hair", 2);
    // Brows.
    k.tube(flowing([on(11, 0.727, 0.004), on(20, 0.748, 0.012), on(32, 0.742, 0.018), on(44, 0.7, 0.026), on(50.5, 0.64, 0.036), on(52, 0.575, 0.046), on(56, 0.54, 0.05)], 3), 0.0215, { m: "hair", sides: 7, r2: 0.007, soft: true });
    blob(k, on(11, 0.727, 0.004), [0.0215, 0.0215, 0.0215], "hair", 10);
    // The moustache.
    k.tube(flowing([on(1, 0.547, 0.004), on(9, 0.552, 0.013), on(20, 0.529, 0.022), on(29, 0.48, 0.034), [0.128, 0.42, 0.262], [0.15, 0.37, 0.275]], 3), 0.0185, { m: "hair", sides: 7, r2: 0.007, soft: true });
    // The beard along the jaw.
    strand(k, [on(84, 0.7, -0.06), on(70, 0.575, 0.002), on(48, 0.46, 0.012), [0.12, 0.385, 0.215], [0.068, 0.31, 0.25]], 0.042, "hair", 2);
    strand(k, [on(56, 0.5, 0), on(40, 0.45, 0.012), [0.1, 0.39, 0.222], [0.056, 0.32, 0.252], [0.034, 0.255, 0.262]], 0.05, "hair", 2);
    strand(k, [on(28, 0.446, -0.004), [0.078, 0.4, 0.235], [0.042, 0.33, 0.262], [0.03, 0.265, 0.272], [0.044, 0.215, 0.275]], 0.052);
  });
  strand(k, [on(0, 0.45, -0.008), [0, 0.4, 0.236], [0.004, 0.33, 0.27], [-0.008, 0.26, 0.285], [0.012, 0.19, 0.29], [0.03, 0.17, 0.3]], 0.058, "hair", 3, 9);
  // The knot, its ribbon, a pin through it, and a new moon of gold before it.
  k.at(0, 0.965, -0.02, () => {
    blob(k, [0, 0.062, 0], [0.1, 0.08, 0.1], "hair", 16);
    for (const [j, y] of [0.034, 0.075].entries()) k.at(0, y, 0, () => k.turn(j * 6 - 4, 0, 7 - j * 9, () => k.hoop(0.086, 0.024, { m: "hair", seg: 18, sides: 6 })));
    k.lathe([[0.086, -0.042], [0.098, -0.028], [0.092, -0.002], [0.08, 0.004]], 24, { m: "sash" });
    k.tube([[-0.18, 0.07, 0.02], [0.18, 0.05, 0.02]], 0.0098, { m: "gold", sides: 7 });
    k.at(0.185, 0.05, 0.02, () => (blob(k, [0, 0, 0], [0.022, 0.022, 0.022], "ruby", 12), k.at(0, -0.02, 0, () => tassel(k, 0.07, "red"))));
    k.at(-0.186, 0.07, 0.02, () => blob(k, [0, 0, 0], [0.02, 0.02, 0.02], "pearl", 12));
    k.at(0, 0.052, 0.098, () => k.turn(-10, 0, 0, () => (crescent(k, 0.064, 0.017, "gold", { span: 122, deep: 0.7, sides: 8 }), k.at(0, -0.006, 0.004, () => stone(k, 0.021, "ruby", 16)))));
    k.pair(() => {
      k.at(0.02, -0.018, -0.1, () => k.turn(0, 24, -62, () => k.scale(1, 1, 0.5, () => k.lathe([[0.014, 0.0], [0.043, 0.05], [0.047, 0.085], [0.034, 0.107], [0, 0.114]], 14, { m: "sash" }))));
      ribbon(k, [[0.02, -0.02, -0.105], [0.1, -0.035, -0.2], [0.19, -0.05, -0.27], [0.25, -0.13, -0.31], [0.35, -0.13, -0.3]], 0.018, 0.031, 3);
    });
  });
}

export const elder: Doll = model({
  face: { c: "#ffe6d8", t: T.plaster, r: 0.32, s: DYE.royal }, skin: { c: "#ffe0cf", t: T.plaster, r: 0.4 }, hair: cloth("#faeff0", DYE.lacquer), gold: { c: "#ffcb52", t: T.metal, r: 0.27, m: 0.55 }, pearl: toy("#fffaf0", 0.18), ruby: toy("#ee1238", 0.12),
  rose: toy("#f0517f", 0.55), red: toy("#d3142f", 0.45), cream: toy("#fff1e2", 0.6), blush: toy("#ffb2c8", 0.45), lilac: toy("#a88af0", 0.45), sash: toy("#f0203c", 0.35), page: toy("#fff8e6", 0.7), wood: toy("#8a5230", 0.5), yarn: toy("#e8142e", 0.6),
  thread: shine("#ff2236", 1.25), moon: shine("#ffdf8a", 1.25),
}, (k) => {
  robe(k);
  sleeves(k);
  register(k);
  staff(k);
  fate(k);
  k.moving("head", () => k.at(0, 0.4 * (1 - GROWN), 0, () => k.scale(GROWN, GROWN, GROWN, () => {
    k.lathe(Array.from({ length: 14 }, (_, i): V2 => { const y = 0.4005 + 0.4 * (1 - Math.cos((i / 13) * Math.PI * 0.5)); return [skull(y), y]; }), 26, { m: "face", from: -112, span: 224 });
    hair(k);
  })));
}, REACH);
