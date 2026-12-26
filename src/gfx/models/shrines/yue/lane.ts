/** The lanes about the temple: three old houses where one buys flowers, sweets and an evening for two, a cherry tree, a bicycle built for a pair, a bridge, and a wall that has been wound with thread. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { heart } from "../../folk/dear.ts";
import { flowing } from "../../prince.ts";
import { arc, ARCADE, balusters, bulbs, FRONT, house, paints, posts, script, shophouse, slack, urn, W } from "../../street.ts";
import { crescent, heartLine } from "./charms.ts";
import { charm, wish } from "./temple.ts";

const plaster = (c: string): Mat => ({ c, t: T.plaster, r: 0.85, s: 0.3 }), lit = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.35, g }), silk = (c: string): Mat => ({ c, t: T.canvas, r: 0.85, s: 0.2 }), bloom = (c: string): Mat => ({ c, t: T.leaf, r: 0.5, s: 0.3 });
/** What hangs and shines in every one of these houses. */
const LIGHTS = { heart: lit("#ff2a55", 1.35), moon: lit("#ffe09a", 1.15), bulb: paints("bulb").bulb! };

/** An awning over the arches: strips of two colours with a scalloped hem. */
function awning(k: Kit, w: number, a: string, b: string) {
  const n = Math.round(w / 0.36), s = w / n;
  k.at(0, 0, 0, () => k.turn(32, 0, 0, () => k.row(n, w - s, (i) => {
    k.at(0, 0, 0.42, () => k.box(s, 0.035, 0.86, { m: i % 2 ? b : a, b: 0 }));
    k.at(0, 0, 0.85, () => k.turn(-32, 0, 0, () => k.at(0, -0.12, 0, () => k.prism([[-s / 2, 0.13], ...arc(s / 2, 180, 360, 5), [s / 2, 0.13]], 0.03, { m: i % 2 ? b : a, b: 0 }))));
  })));
}
/** Two people in a warm window, and a small table between them; what they say to one another nobody hears. */
function couple(k: Kit, h: number) {
  const m = "shade", head = arc(h * 0.13, 0, 348, 11);
  k.pair((s) => k.at(h * 0.25, 0, 0, () => {
    k.prism([[-h * 0.15, 0], [h * 0.17, 0], [h * 0.15, h * 0.3], [h * 0.05, h * 0.42], [-h * 0.05, h * 0.42], [-h * 0.13, h * 0.3]], 0.012, { m, b: 0 });
    k.at(-h * 0.03, h * 0.54, 0, () => (k.prism(head, 0.012, { m, b: 0 }), k.at(h * (s > 0 ? 0.1 : 0.02), h * (s > 0 ? 0.07 : 0.1), 0, () => k.scale(s > 0 ? 0.62 : 0.8, s > 0 ? 0.62 : 0.5, 1, () => k.prism(head, 0.012, { m, b: 0 })))));
    k.prism([[-h * 0.22, h * 0.2], [-h * 0.1, h * 0.17], [-h * 0.1, h * 0.23], [-h * 0.22, h * 0.26]], 0.012, { m, b: 0 });
  }));
  k.box(h * 0.36, h * 0.03, 0.012, { m, b: 0 });
  k.at(0, h * 0.03, 0, () => k.box(h * 0.05, h * 0.16, 0.012, { m, b: 0 }));
}
/** A tub of cut flowers. */
function tub(k: Kit, r: number, m: string, pot: string) {
  k.lathe([[r * 0.72, 0], [r, r * 1.5], [r * 1.08, r * 1.5], [r * 0.9, r * 1.4], [0, r * 1.35]], 10, { m: pot });
  k.at(0, r * 1.2, 0, () => k.leaves(r * 0.95, 26, { m: "green", size: r * 0.8 }));
  for (let i = 0; i < 6; i++) k.at(Math.cos(i * 2.4) * r * 0.68 * Math.min(1, i * 0.5), r * 2.35 - i * r * 0.06, Math.sin(i * 2.4) * r * 0.68 * Math.min(1, i * 0.5), () => k.leaves(r * 0.4, 14, { m, size: r * 0.42 }));
}

/** 花店: blush-pink plaster, a rose window with a heart in it, and more flowers on the pavement than in the shop. */
const florist: Model = {
  mats: { ...house(plaster("#e58fa2"), plaster("#fff0e0"), "#8c4a5c", "green"), ...LIGHTS, a: silk("#ff8fb0"), b: silk("#fff2e6"), rose: bloom("#f0365e"), blush: bloom("#ffa3bf"), lilac: bloom("#a48af0"), pot: { c: "#5fb79a", t: T.marble, r: 0.3, s: 0.2 } },
  build(k) {
    const top = shophouse(k, { wall: "wall", trim: "trim", sign: "pot", name: "花", board: "green", ink: "a", arches: 1, windows: 2, floors: 1, tall: 2.7, round: true });
    k.at(0, 2.16, FRONT + 0.06, () => awning(k, 3.9, "a", "b"));
    // Tubs in steps on both sides of the door, and boxes under the windows.
    k.pair((s) => { for (const [x, y, z, r, m] of [[1.95, 0.12, 2.0, 0.23, s > 0 ? "rose" : "lilac"], [1.4, 0.12, 2.12, 0.2, s > 0 ? "blush" : "rose"], [2.3, 0.12, 2.35, 0.17, "blush"], [1.72, 0.12, 2.5, 0.17, s > 0 ? "lilac" : "blush"]] as const) k.at(x, y - 0.12, z, () => tub(k, r, m, s > 0 ? "pot" : "trim")); });
    k.pair((s) => k.at(1.14, ARCADE + 0.52, FRONT + 0.3, () => (k.box(1.7, 0.2, 0.26, { m: "timber", b: 0.02 }), k.row(5, 1.4, (i) => k.at(0, 0.1, 0, () => k.leaves(0.17, 20, { m: ["rose", "green", "blush", "green", "lilac"][s > 0 ? i : 4 - i]!, size: 0.14 }))))));
    k.at(0, top, 0, () => {
      posts(k, 0.55, "trim");
      k.at(0, 0, FRONT - 0.12, () => {
        k.pair(() => k.prism([[0.9, 0], [2.0, 0], [2.0, 0.34], [1.55, 0.44], [1.2, 0.75], [0.9, 1.2]], 0.24, { m: "wall", b: 0.02 }));
        k.prism([[-1, 0], [1, 0], ...arc(1.02, 0, 180, 16).map(([x, y]): V2 => [x, y + 0.98])], 0.34, { m: "wall", b: 0.02 });
        k.tube([[-1.02, 0.1, 0.17], ...arc(1.02, 180, 0, 18).map(([x, y]): V3 => [x, y + 0.98, 0.17]), [1.02, 0.1, 0.17]], 0.1, { m: "trim", sides: 6 });
        k.at(0, 1.02, 0.17, () => {
          k.turn(90, 0, 0, () => (k.drum(0.62, 0.03, 28, { m: "moon", b: 0 }), k.hoop(0.64, 0.06, { m: "trim", seg: 28, sides: 6 })));
          for (let i = 0; i < 8; i++) k.turn(0, 0, i * 45 + 22.5, () => k.at(0, 0.34, 0.05, () => k.box(0.05, 0.3, 0.05, { m: "trim", b: 0 })));
          k.at(0, -0.36, 0.06, () => k.scale(0.68, 0.68, 0.3, () => heart(k, "heart", 14)));
        });
        for (const a of [-72, -40, -8, 24, 56, 88, 120, 152, 184, 216, 248]) k.at(Math.sin((a * Math.PI) / 180) * 1.03, 0.98 + Math.max(-0.75, Math.cos((a * Math.PI) / 180)) * 1.03, 0.24, () => k.at(0, -0.14, 0, () => k.leaves(0.15, 18, { m: a % 3 ? "blush" : "rose", size: 0.13 })));
      });
    });
    k.at(-1.55, 2.6, FRONT + 0.75, () => charm(k, 0.3, "heart"));
  },
};
/** 餅舖: red-bean cakes from the iron, and wedding cakes in red boxes, with 囍 on the gable for everybody to read. */
const bakery: Model = {
  mats: { ...house(plaster("#e8c08a"), plaster("#fff3dc"), "#b0505a", "white"), ...LIGHTS, a: silk("#d8304c"), b: silk("#fff0dc"), cake: { c: "#d98f3e", t: T.plaster, r: 0.7, s: 1.6 }, bean: { c: "#6e2a2c", t: T.plaster, r: 0.7, s: 1.6 }, steel: paints("steel").steel! },
  build(k) {
    const top = shophouse(k, { wall: "wall", trim: "trim", sign: "red", name: "喜餅", board: "red", ink: "a", arches: 2, windows: 2, floors: 1, tall: 2.6, round: false });
    k.at(0, 2.1, FRONT + 0.06, () => awning(k, 4.4, "a", "b"));
    // The iron with its rows of moulds, a lamp over it, cakes in heaps.
    k.at(-1.25, 0, 2.25, () => {
      k.box(1.7, 0.72, 0.62, { m: "red", b: 0.03 });
      k.at(0, 0.72, 0, () => k.box(1.8, 0.08, 0.7, { m: "steel", b: 0.02 }));
      for (let j = 0; j < 2; j++) k.at(-0.3, 0.8, 0.15 - j * 0.3, () => k.row(4, 0.84, (i) => (k.drum(0.12, 0.035, 12, { m: "iron", b: 0 }), k.at(0, 0.02, 0, () => k.drum(0.098, 0.07, 12, { m: (i + j) % 3 ? "cake" : "bean", b: 0.015 })))));
      for (let i = 0; i < 9; i++) k.at(0.58 + ((i % 3) - 1) * 0.15, 0.8 + Math.floor(i / 6) * 0.1, 0.12 - (Math.floor(i / 3) % 2) * 0.2, () => k.drum(0.1, 0.1, 12, { m: "cake", b: 0.025 }));
      k.at(0, 0.16, 0.32, () => k.scale(0.36, 0.36, 0.1, () => heart(k, "heart", 12)));
    });
    // Boxes tied with gold, in towers.
    for (const [x, z, n, w] of [[0.85, 2.15, 4, 0.52], [1.5, 2.2, 5, 0.48], [2.08, 2.1, 3, 0.5], [1.15, 2.62, 2, 0.4]] as const) k.at(x, 0, z, () => { for (let i = 0; i < n; i++) k.at(k.jitter(0.02), i * 0.2, 0, () => k.turn(0, k.jitter(9), 0, () => (k.box(w, 0.19, w * 0.8, { m: i % 2 ? "a" : "red", b: 0.02 }), k.box(0.05, 0.196, w * 0.8 + 0.012, { m: "gold", b: 0 }), k.at(0, 0.02, w * 0.41, () => k.scale(0.12, 0.13, 0.05, () => heart(k, "gold", 6)))))); k.at(0, n * 0.2, 0, () => k.pair(() => k.turn(0, 0, -58, () => k.lathe([[0.01, 0], [0.05, 0.07], [0, 0.14]], 6, { m: "gold" })))); });
    k.at(0, top, 0, () => {
      posts(k, 0.62, "trim");
      k.at(0, 0, FRONT - 0.12, () => {
        k.pair(() => k.at(1.62, 0, 0, () => balusters(k, 0.86, 0.5, "trim")));
        // The gable has the outline of a heart that stands with its tip in the cornice.
        const rim = heartLine(1.16, 30).slice(0, -1).map(([x, y]): V2 => [x, y + 1.28]);
        k.prism([[-1.16, 0], [1.16, 0], [1.16, 0.7], [-1.16, 0.7]], 0.22, { m: "wall", b: 0 });
        k.prism([...rim].reverse(), 0.3, { m: "a", b: 0.03 });
        k.tube(rim.map(([x, y]): V3 => [x, y, 0.15]), 0.09, { m: "trim", sides: 6, closed: true });
        k.at(0, 1.42, 0.17, () => script(k, "囍", 1.02, "letters", { bold: 0.072 }));
        bulbs(k, rim.filter((_, i) => i % 2 === 0).map(([x, y]): V3 => [x * 1.02, y, 0.26]), 0.045);
      });
    });
    k.at(-1.6, 2.62, FRONT + 0.78, () => charm(k, 0.28, "moon"));
  },
};
/** 茶房: three floors of windows with two people in every other one, and on the roof the moon they have come to look at. */
const teahouse: Model = {
  mats: { ...house(plaster("#7f6fae"), plaster("#f3e2e6"), "#4b4668", "jade"), ...LIGHTS, shade: { c: "#2a0f1a", t: T.dark, r: 0.9 }, blush: bloom("#ffa3bf"), hall: lit("#ff9a4a", 1.0) },
  build(k) {
    const top = shophouse(k, { wall: "wall", trim: "trim", sign: "jade", name: "茶", board: "jade", ink: "trim", arches: 2, windows: 2, floors: 2, tall: 2.1, round: true });
    // The panes lie where `shophouse` puts them.
    for (const f of [0, 1]) k.row(2, (W - 0.44) / 2, (i) => k.at((i ? -1 : 1) * 0.04, ARCADE + f * 2.1 + 0.62, FRONT + 0.046, () => k.scale(i === f ? 1 : -1, 1, 1, () => couple(k, i === f ? 0.96 : 0.88))));
    // A small table for two on the pavement.
    k.at(-1.3, 0, 2.35, () => {
      k.lathe([[0.2, 0], [0.05, 0.06], [0.045, 0.52]], 10, { m: "iron" });
      k.at(0, 0.52, 0, () => k.drum(0.36, 0.05, 20, { m: "trim" }));
      k.at(0, 0.57, 0, () => (k.pair(() => k.at(0.17, 0, 0.06, () => k.lathe([[0.03, 0], [0.055, 0.07], [0.045, 0.07], [0, 0.03]], 9, { m: "jade" }))), k.lathe([[0.03, 0], [0.045, 0.06], [0.022, 0.12]], 8, { m: "jade" }), k.at(0, 0.1, 0, () => k.leaves(0.07, 14, { m: "blush", size: 0.06 }))));
      k.pair(() => k.at(0.62, 0, 0, () => (k.around(4, 0.13, () => k.box(0.03, 0.34, 0.03, { m: "iron", b: 0 }), 45), k.at(0, 0.34, 0, () => k.drum(0.19, 0.05, 14, { m: "red" })), k.tube([[0.15, 0.36, -0.13], [0.21, 0.74, -0.1], [0.22, 0.78, 0], [0.21, 0.74, 0.1], [0.15, 0.36, 0.13]], 0.02, { m: "iron", sides: 5 }))));
    });
    k.at(0, top, 0, () => {
      posts(k, 0.5, "trim");
      k.at(0, 0, FRONT - 0.12, () => {
        k.pair(() => k.at(1.6, 0, 0, () => balusters(k, 0.9, 0.44, "trim")));
        k.box(2.3, 0.7, 0.24, { m: "wall", b: 0 });
        // A round window, and in it the last two of the evening.
        k.at(0, 1.18, 0, () => {
          k.prism(arc(1.06, 0, 345, 23), 0.26, { m: "wall", b: 0.02 });
          k.turn(90, 0, 0, () => (k.at(0, 0.12, 0, () => k.drum(0.8, 0.03, 28, { m: "hall", b: 0 })), k.at(0, 0.13, 0, () => k.hoop(0.84, 0.075, { m: "trim", seg: 30, sides: 6 }))));
          k.at(0, -0.62, 0.165, () => couple(k, 1.3));
        });
        k.at(0, 2.86, 0, () => (k.turn(0, 0, 46, () => crescent(k, 0.5, 0.15, "moon", { span: 126, sides: 10 })), k.at(0.06, -0.12, 0, () => k.scale(0.26, 0.26, 0.24, () => heart(k, "heart", 12)))));
        k.tube([[0.1, 2.16, 0], [0.16, 2.44, 0]], 0.045, { m: "iron", sides: 5 });
        k.pair(() => k.at(1.02, 0.7, 0.05, () => urn(k, 0.55, "trim")));
      });
    });
    k.at(-1.45, 2.62, FRONT + 0.5, () => charm(k, 0.3, "moon"));
  },
};
export const LANE: readonly [Model, Model, Model] = [florist, bakery, teahouse];

/** Clumps of blossom: place, radius, petals, and which pink. */
const CROWN: [number, number, number, number, number, string][] = [
  [0.1, 4.75, 0, 1.35, 340, "bloom"], [1.55, 4.35, 0.45, 1.1, 260, "blush"], [-1.65, 4.5, 0.3, 1.15, 270, "bloom"], [0.35, 4.0, 1.25, 1.0, 240, "pale"], [-0.3, 4.4, -1.15, 1.05, 120, "blush"], [2.35, 3.75, 0.1, 0.8, 190, "bloom"], [-2.5, 3.85, 0.05, 0.85, 190, "blush"],
  [0.95, 5.45, 0.2, 0.9, 210, "pale"], [-0.85, 5.6, 0.1, 0.95, 210, "blush"], [-1.05, 3.75, 1.3, 0.75, 180, "pale"], [1.6, 3.5, 1.25, 0.66, 150, "bloom"], [-2.9, 3.2, 0.55, 0.45, 100, "bloom"], [2.85, 3.05, 0.6, 0.42, 90, "pale"],
];
const BOUGHS: V3[] = [[1.9, 4.1, 0.35], [-2.05, 4.2, 0.2], [0.45, 4.2, 1.2], [-0.95, 3.8, 1.1], [0.1, 5.1, 0], [-0.4, 4.4, -1.1], [2.5, 3.6, 0.1], [-2.7, 3.6, 0.3]];
/** 櫻花樹 in full flower, hung with wishes; a ring of stone to sit on, for two or for many. */
export const cherry: Model = {
  mats: { ...paints("granite", "carved", "gold", "bulb"), bark: { c: "#5e4048", t: T.wood, r: 0.85, s: 0.22 }, bloom: bloom("#ff9cbc"), blush: bloom("#ff7fa8"), pale: bloom("#ffbdd0"), moss: bloom("#6f9f5a"), heart: LIGHTS.heart, moon: LIGHTS.moon, thread: lit("#ff1f38", 0.8), plank: { c: "#f0c98e", t: T.wood, r: 0.7, s: 0.5 } },
  parts: Object.fromEntries([[1.35, 0.75], [-1.45, 0.95], [0.1, 1.75], [2.35, 0.35], [-2.45, 0.5]].map(([x, z], i) => [`lamp${i}`, { at: [x!, 3.35, z!], axis: [0, 0, 1], swing: 0.4 }])),
  build(k) {
    k.drum(1.3, 0.3, 26, { m: "moss", b: 0 });
    k.around(16, 1.36, (i) => k.box(0.55, 0.36, 0.2, { m: i % 2 ? "granite" : "carved", b: 0 }));
    k.at(0, 0.36, 0, () => k.around(16, 1.46, () => k.box(0.6, 0.12, 0.52, { m: "carved", b: 0.03 }), 11));
    // Two stems that grew round one another.
    for (const s of [0, Math.PI]) {
      k.tube(flowing(Array.from({ length: 7 }, (_, i): V3 => { const t = i / 6, a = s + t * 3.6, r = 0.3 * (1 - t * 0.35) + 0.25 * (1 - t) ** 3; return [Math.cos(a) * r, 0.25 + t * 2.7, Math.sin(a) * r]; }), 3), 0.33, { m: "bark", sides: 8, r2: 0.2 });
      for (let i = 0; i < 4; i++) { const a = s + (i - 1.5) * 0.62; k.tube([[Math.cos(a) * 0.4, 0.75, Math.sin(a) * 0.4], [Math.cos(a) * 0.72, 0.4, Math.sin(a) * 0.72], [Math.cos(a) * 1.02, 0.26, Math.sin(a) * 1.02]], 0.15, { m: "bark", sides: 6, r2: 0.05 }); }
    }
    for (const [x, y, z] of BOUGHS) k.tube(flowing([[x * 0.06, 2.55, z * 0.1], [x * 0.3, 3.05, z * 0.32], [x * 0.66, y * 0.88, z * 0.62], [x, y, z]], 2), 0.18, { m: "bark", sides: 6, r2: 0.05 });
    for (const [x, y, z, r, n, m] of CROWN) k.at(x, y - r * 0.82, z, () => k.leaves(r, n, { m, size: 0.25, squash: 0.82 }));
    // Petals that have come down, on the bench and all round it.
    for (let i = 0; i < 22; i++) { const a = i * 2.39996, r = 1.25 + 1.5 * Math.sqrt(k.rand()); k.at(Math.cos(a) * r, r < 1.72 ? 0.485 : 0.012, Math.sin(a) * r, () => k.turn(0, k.rand() * 360, 0, () => k.box(0.1, 0.006, 0.065, { m: i % 3 ? "bloom" : "pale", b: 0 }))); }
    for (let i = 0; i < 12; i++) {
      const [x, y, z] = BOUGHS[[0, 1, 2, 3, 6, 7][i % 6]!]!, t = 0.62 + k.rand() * 0.45, long = 0.45 + k.rand() * 0.5, low = y - 0.75 - long;
      k.at(x * t + k.jitter(0.25), low, z * t + 0.35 + k.jitter(0.25), () => (k.box(0.022, long + 0.4, 0.022, { m: "thread", b: 0 }), k.turn(0, k.jitter(40), 0, () => wish(k, 0.25))));
    }
    // A ribbon about the trunk, with a heart.
    k.at(0, 1.5, 0, () => { for (const y of [0, 0.075, 0.15]) k.at(0, y, 0, () => k.turn(0, -5, 0, () => k.scale(0.68, 1, 1, () => k.hoop(0.585, 0.036, { m: "thread", seg: 20, sides: 5 })))); k.at(0, -0.16, 0.62, () => k.scale(0.34, 0.34, 0.24, () => heart(k, "heart", 12))); });
    for (const [i, [x, z]] of ([[1.35, 0.75], [-1.45, 0.95], [0.1, 1.75], [2.35, 0.35], [-2.45, 0.5]] as const).entries()) k.moving(`lamp${i}`, () => k.at(x, 3.35, z, () => charm(k, i % 2 ? 0.26 : 0.32, i % 2 ? "moon" : "heart", 9)));
    for (const [a, b] of [[[-2.95, 3.9, 0.75], [0, 4.0, 2.35]], [[0, 4.0, 2.35], [2.95, 3.85, 0.75]], [[-2.2, 5.3, 0.9], [2.3, 5.2, 0.9]]] as [V3, V3][]) bulbs(k, slack(a, b, 0.2, 6), 0.052);
  },
};

/** 協力車: a bicycle for two, a basket of flowers before the bell and hearts for saddles. It faces +x. */
export const tandem: Model = {
  mats: { ...paints("steel", "dark", "bamboo", "leaf"), frame: { c: "#ff8fae", t: T.marble, r: 0.16, s: 0.1 }, cream: { c: "#fff0dc", t: T.marble, r: 0.2, s: 0.1 }, seat: { c: "#c22a45", t: T.canvas, r: 0.6 }, rose: bloom("#f0365e"), blush: bloom("#ffa3bf"), lamp: lit("#ffe6b0", 2), tail: lit("#ff2a3c", 2), heart: LIGHTS.heart, thread: lit("#ff1f38", 0.8), gold: paints("gold").gold! },
  scale: 1.6,
  build(k) {
    k.turn(-7, 0, 0, () => {
      const R = 0.3, bar = (way: readonly V3[], r = 0.026, m = "frame") => k.tube(way, r, { m, sides: 8 });
      for (const x of [0.92, -0.92]) k.at(x, R + 0.02, 0, () => k.turn(90, 0, 0, () => {
        k.hoop(R, 0.032, { m: "dark", seg: 28, sides: 6 });
        k.hoop(R - 0.032, 0.014, { m: "cream", seg: 28, sides: 4 });
        k.at(0, -0.045, 0, () => k.drum(0.035, 0.09, 10, { m: "steel" }));
        for (let i = 0; i < 12; i++) k.turn(0, i * 30, 0, () => k.at(0, 0, R / 2, () => k.box(0.008, 0.008, R - 0.05, { m: "steel", b: 0 })));
      }));
      const hub = R + 0.02;
      // Two frames grown into one, forks, mudguards.
      bar([[0.72, 0.78, 0], [0.4, 0.62, 0], [0.02, 0.5, 0], [-0.4, 0.62, 0]]);
      bar([[0.76, 0.66, 0], [0.42, 0.3, 0], [-0.42, 0.26, 0]]);
      for (const x of [0.32, -0.46]) bar([[x + 0.1, 0.28, 0], [x, 0.84, 0]]);
      for (const z of [0.055, -0.055]) { bar([[-0.42, 0.28, z * 0.6], [-0.92, hub, z]], 0.017); bar([[-0.43, 0.68, z * 0.4], [-0.92, hub, z]], 0.015); bar([[0.76, 0.68, z * 0.7], [0.82, 0.5, z], [0.92, hub, z]], 0.018); }
      bar([[0.77, 0.62, 0], [0.7, 0.98, 0]], 0.03, "steel");
      for (const x of [0.92, -0.92]) k.at(x, hub, 0, () => { for (let i = 0; i < 6; i++) k.turn(0, 0, (x > 0 ? -58 : 84) + i * -26 * (x > 0 ? -1 : 1), () => k.at(0, R + 0.045, 0, () => k.box(0.17, 0.02, 0.09, { m: "cream", b: 0.006 }))); });
      // Cranks and pedals, one pair for each of them.
      for (const x of [0.42, -0.36]) k.at(x, 0.28, 0, () => (k.turn(90, 0, 0, () => k.at(0, 0.035, 0, () => k.drum(0.085, 0.015, 16, { m: "gold" }))), [1, -1].forEach((s) => k.at(s * 0.1, -s * 0.09, s * 0.1, () => k.box(0.13, 0.03, 0.09, { m: "dark", b: 0.01 }))), k.tube([[-0.1, 0.09, -0.06], [0.1, -0.09, 0.06]], 0.014, { m: "steel", sides: 5 })));
      // Saddles, and bars to hold on to.
      for (const x of [0.32, -0.46]) k.at(x - 0.01, 0.85, 0, () => k.turn(0, 90, 0, () => k.turn(-90, 0, 0, () => k.at(0, -0.13, 0, () => k.scale(0.26, 0.28, 0.12, () => heart(k, "seat", 12))))));
      for (const [x, y] of [[0.7, 0.98], [0.1, 0.92]] as const) {
        if (x < 0.5) bar([[0.3, 0.68, 0], [0.12, 0.92, 0]], 0.018, "steel");
        k.tube(flowing([[x - 0.16, y + 0.02, 0.27], [x - 0.04, y + 0.05, 0.22], [x, y, 0], [x - 0.04, y + 0.05, -0.22], [x - 0.16, y + 0.02, -0.27]], 3), 0.016, { m: "steel", sides: 6 });
        for (const s of [1, -1]) k.tube([[x - 0.12, y + 0.03, s * 0.255], [x - 0.22, y + 0.01, s * 0.285]], 0.026, { m: "seat", sides: 7 });
      }
      k.at(0.66, 1.03, 0.1, () => k.ball(0.032, 8, { m: "gold" }));
      k.at(0.84, 0.72, 0, () => k.turn(0, 0, -90, () => k.lathe([[0.03, -0.05], [0.06, 0], [0.055, 0.02]], 12, { m: "steel" })));
      k.at(0.865, 0.72, 0, () => k.turn(0, 0, -90, () => k.drum(0.05, 0.012, 12, { m: "lamp" })));
      k.at(-1.26, 0.52, 0, () => k.box(0.03, 0.07, 0.07, { m: "tail", b: 0.01 }));
      // The basket is full.
      k.at(0.98, 0.78, 0, () => {
        k.lathe([[0.13, 0], [0.19, 0.2], [0.205, 0.22], [0.185, 0.22], [0.12, 0.02]], 14, { m: "bamboo" });
        k.around(14, 0.163, () => k.at(0, 0.02, 0, () => k.turn(16, 0, 0, () => k.box(0.018, 0.19, 0.012, { m: "cream", b: 0 }))));
        k.at(0, 0.12, 0, () => k.leaves(0.18, 46, { m: "leaf", size: 0.12 }));
        for (let i = 0; i < 9; i++) k.at(Math.cos(i * 2.4) * 0.055 * Math.sqrt(i), 0.33 - i * 0.012, Math.sin(i * 2.4) * 0.055 * Math.sqrt(i), () => k.leaves(0.065, 16, { m: i % 3 ? (i % 2 ? "rose" : "blush") : "cream", size: 0.06 }));
      });
      // Two balloons on one thread at the back.
      for (const [x, y, z] of [[-0.86, 1.62, 0.1], [-1.12, 1.44, -0.1]] as const) (k.tube(flowing([[-0.55, 0.78, 0], [-0.78, 1.0, z * 0.4], [x, y, z]], 3), 0.0085, { m: "thread", sides: 4 }), k.at(x, y - 0.01, z, () => k.turn(0, 24, 4, () => k.scale(0.33, 0.33, 0.33, () => heart(k, "heart", 14)))));
    });
  },
};

/** 鵲橋: a high arch of pale stone over a strip of water in which lotus lamps are afloat; magpies built the first of its kind. It spans x. */
export const bridge: Model = {
  mats: { ...paints("granite", "carved", "gold", "red"), ...LIGHTS, water: { c: "#2b2f6e", t: T.marble, r: 0.06, s: 0.2 }, petal: bloom("#ff9cbc"), pad: bloom("#4f9f7a"), pale: bloom("#ffd9e6"), dark: paints("dark").dark!, crimson: paints("crimson").crimson! },
  build(k) {
    const rise = (x: number) => 0.18 + 1.62 * Math.cos((x / 3) * Math.PI * 0.5) ** 1.35, n = 22, xs = Array.from({ length: n + 1 }, (_, i) => -3 + (6 * i) / n), under = (x: number) => Math.sqrt(Math.max(0, 1 - (x / 1.62) ** 2)) * 1.24;
    // The water in its banks.
    k.box(4.4, 0.05, 4.2, { m: "water", b: 0 });
    k.pair(() => k.at(2.28, 0, 0, () => { for (let i = 0; i < 7; i++) k.at(k.jitter(0.05), 0, -1.86 + i * 0.62, () => k.turn(0, k.jitter(8), 0, () => k.box(0.42, 0.2 + k.rand() * 0.1, 0.6, { m: i % 2 ? "granite" : "carved", b: 0.06 }))); }));
    for (const z of [2.12, -2.12]) k.at(0, 0, z, () => k.row(8, 3.9, (i) => k.box(0.54, 0.16 + (i % 3) * 0.04, 0.3, { m: i % 2 ? "carved" : "granite", b: 0.05 })));
    // The arch: slabs from bank to bank, a moon-shaped opening under them.
    for (let i = 0; i < n; i++) {
      const a = xs[i]!, b = xs[i + 1]!;
      k.prism([[a, Math.min(rise(a) - 0.02, Math.max(0, under(a)))], [b, Math.min(rise(b) - 0.02, Math.max(0, under(b)))], [b, rise(b)], [a, rise(a)]], 1.5, { m: "granite", b: 0 });
      k.at((a + b) / 2, (rise(a) + rise(b)) / 2 - 0.02, 0, () => k.turn(0, 0, (Math.atan2(rise(b) - rise(a), b - a) * 180) / Math.PI, () => k.box(Math.hypot(b - a, rise(b) - rise(a)) + 0.03, 0.08, 1.66, { m: "carved", b: 0.015 })));
    }
    for (const z of [0.76, -0.76]) {
      k.tube(Array.from({ length: 23 }, (_, i): V3 => { const a = (i / 22) * Math.PI; return [Math.cos(a) * 1.66, Math.sin(a) * 1.27, z]; }), 0.07, { m: "carved", sides: 6 });
      k.tube(xs.map((x): V3 => [x, rise(x) + 0.56, z * 0.96]), 0.05, { m: "red", sides: 6 });
      k.tube(xs.map((x): V3 => [x, rise(x) + 0.3, z * 0.96]), 0.03, { m: "red", sides: 5 });
      for (let i = 0; i <= 8; i++) { const x = -2.8 + i * 0.7; k.at(x, rise(x) - 0.02, z * 0.96, () => (k.box(0.13, 0.7, 0.13, { m: "red", b: 0.02 }), k.at(0, 0.7, 0, () => (i % 2 ? k.ball(0.09, 8, { m: "gold" }) : k.lathe([[0.05, 0], [0.1, 0.08], [0.04, 0.2], [0, 0.22]], 8, { m: "gold" }))))); }
    }
    k.at(0, 1.33, 0.79, () => k.scale(0.36, 0.34, 0.2, () => heart(k, "crimson", 12)));
    // Lamps on poles at the four ends, and more over the crown of the bridge.
    for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) k.at(x, rise(x) + 0.6, 0.73, () => (k.tube(flowing([[0, 0, 0], [0, 0.62, 0], [0, 0.86, 0.1], [0, 0.8, 0.26]], 2), 0.026, { m: "gold", sides: 5 }), k.at(0, 0.8, 0.26, () => charm(k, x % 2.8 ? 0.2 : 0.26, x % 2.8 ? "moon" : "heart", 10))));
    for (const [x, z, s] of [[-1.0, 1.35, 1], [0.75, 1.55, 0.85], [1.55, 1.15, 0.7], [-0.15, 1.05, 0.75], [-1.65, 1.75, 0.7]] as const) k.at(x, 0.05, z, () => k.scale(s, s, s, () => {
      k.drum(0.3, 0.012, 14, { m: "pad", b: 0 });
      for (const [q, r, lean, m] of [[8, 0.13, 62, "petal"], [6, 0.07, 32, "pale"]] as const) k.around(q, r, () => k.at(0, 0.02, 0, () => k.turn(lean, 0, 0, () => k.scale(0.07, 0.2, 0.03, () => k.lathe([[0.4, 0], [1, 0.45], [0.6, 0.85], [0, 1]], 6, { m })))));
      k.at(0, 0.05, 0, () => k.ball(0.07, 8, { m: "moon" }));
    }));
    // Two magpies on the rail, close together.
    k.pair(() => k.at(0.17, rise(0) + 0.6, 0.73, () => k.turn(0, -64, 0, () => {
      k.scale(0.85, 0.9, 1.25, () => k.ball(0.105, 10, { m: "dark" }));
      k.at(0, 0.03, 0.055, () => k.ball(0.075, 9, { m: "pale" }));
      k.at(0, 0.14, 0.075, () => k.ball(0.075, 10, { m: "dark" }));
      k.at(0, 0.21, 0.15, () => k.turn(90, 0, 0, () => k.lathe([[0.02, 0], [0, 0.06]], 5, { m: "gold" })));
      k.tube([[0, 0.1, -0.1], [0, 0.05, -0.24], [0, 0.04, -0.38]], 0.038, { m: "dark", sides: 5, r2: 0.014 });
    })));
  },
};

/** 紅線牆: a frame as wide as three people, strung with threads that thousands have tied; those that glow have already been answered. */
export const loom: Model = {
  mats: { ...paints("red", "crimson", "gold", "carved", "granite"), heart: LIGHTS.heart, moon: LIGHTS.moon, bulb: LIGHTS.bulb, thread: lit("#ff1f38", 0.8), plank: { c: "#f0c98e", t: T.wood, r: 0.7, s: 0.5 }, snow: bloom("#fff0e4"), tile: { c: "#58bb98", t: T.tile, r: 0.35, s: 0.16 }, coral: { c: "#ff6f92", t: T.marble, r: 0.3, s: 0.4 }, letters: paints("letters").letters! },
  build(k) {
    const w = 4.2, h = 2.75;
    k.box(w + 0.7, 0.18, 0.7, { m: "granite", b: 0.03 });
    k.pair(() => k.at(w / 2, 0.18, 0, () => (k.lathe([[0.26, 0], [0.26, 0.1], [0.17, 0.2]], 12, { m: "carved" }), k.drum(0.115, h, 12, { m: "red" }), k.at(0, h - 0.35, 0, () => k.hoop(0.12, 0.03, { m: "gold", seg: 14, sides: 5 })))));
    k.at(0, 0.18, 0, () => {
      for (const y of [0.22, h - 0.3]) k.at(0, y, 0, () => k.box(w, 0.13, 0.15, { m: "red", b: 0.02 }));
      // Up and down, and across, never quite straight.
      for (let i = 0; i < 74; i++) { const x = -w / 2 + 0.16 + ((w - 0.32) * i) / 73; k.tube([[x + k.jitter(0.03), 0.3, k.jitter(0.05)], [x + k.jitter(0.12), h * 0.5, k.jitter(0.07)], [x + k.jitter(0.03), h - 0.22, k.jitter(0.05)]], 0.0105, { m: "thread", sides: 3 }); }
      for (let i = 0; i < 16; i++) { const y = 0.42 + i * 0.128; k.tube([[-w / 2, y + k.jitter(0.12), 0.05], [k.jitter(1), y + k.jitter(0.1), 0.075], [w / 2, y + k.jitter(0.12), 0.05]], 0.0105, { m: "thread", sides: 3 }); }
      // A heart of wishes in the middle; others hang where there was room.
      const rim = heartLine(0.92, 26).slice(0, -1);
      for (const [x, y] of rim) k.at(x, y * 0.98 + 1.5, 0.14, () => k.turn(0, k.jitter(8), k.jitter(8), () => wish(k, 0.25, "plank", false)));
      k.at(0, 0.9, 0.1, () => k.scale(1.12, 1.12, 0.36, () => heart(k, "heart", 18)));
      k.pair(() => { for (let i = 0; i < 13; i++) k.at(1.2 + ((i * 0.37) % 0.78), 0.72 + ((i * 0.53) % 1.72), 0.13, () => k.turn(0, k.jitter(14), k.jitter(9), () => wish(k, 0.23, i % 4 ? "plank" : "snow"))); });
      k.at(0, h - 0.02, 0, () => {
        k.box(w + 0.3, 0.12, 0.34, { m: "crimson", b: 0.02 });
        k.row(26, w + 0.5, () => { for (const s of [1, -1]) k.tube([[0, 0.42, s * 0.03], [0, 0.24, s * 0.28], [0, 0.14, s * 0.5]], 0.085, { m: "tile", sides: 6, r2: 0.1 }); });
        k.tube(flowing([[-w / 2 - 0.55, 0.72, 0], [-w / 2 - 0.2, 0.5, 0], [0, 0.44, 0], [w / 2 + 0.2, 0.5, 0], [w / 2 + 0.55, 0.72, 0]], 3), 0.095, { m: "coral", sides: 7 });
        bulbs(k, Array.from({ length: 15 }, (_, i): V3 => [-2.25 + i * 0.3214, 0.08, 0.5]), 0.045);
        k.at(0, 0.18, 0.56, () => (k.box(1.5, 0.52, 0.08, { m: "gold", b: 0.03 }), k.at(0, 0.05, 0.03, () => k.box(1.38, 0.42, 0.06, { m: "crimson", b: 0 })), k.at(0, 0.26, 0.08, () => script(k, "良緣", 0.36, "letters", { gap: 1.5 }))));
      });
    });
    k.pair(() => k.at(w / 2 + 0.12, h + 0.12, 0.42, () => charm(k, 0.27, "heart", 12)));
  },
};
