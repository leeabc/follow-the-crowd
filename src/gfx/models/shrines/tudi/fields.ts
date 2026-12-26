/** What lies about the village: palms and papayas with a scarecrow among them, a cart of vegetables, and behind the houses the fields that all of this is for. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { blob } from "../../chibi.ts";
import { flowing } from "../../prince.ts";
import { bulbs, lantern, paints } from "../../street.ts";
import { sheaf } from "./village.ts";

const EARTH: Mat = { c: "#7a5a3c", t: T.dark, r: 0.95, s: 0.6 }, STRAW: Mat = { c: "#d9ae5c", t: T.wood, r: 0.9, s: 0.9 }, LEAF: Mat = { c: "#4f9440", t: T.leaf, r: 0.7, s: 0.3 }, YOUNG: Mat = { c: "#9cc94a", t: T.leaf, r: 0.7, s: 0.3 }, FIREFLY: Mat = { c: "#c8ff5c", t: T.glow, r: 0.3, g: 5 };

/** 檳榔: a palm as slender as a pole, ringed, with a sleek green neck and eight feathers for a crown. */
function betel(k: Kit, [x, z]: readonly [number, number], h: number, lean: number) {
  const top: V3 = [x + lean, h, z];
  k.tube(flowing([[x, 0, z], [x + lean * 0.2, h * 0.36, z], [x + lean * 0.62, h * 0.72, z], top], 3), 0.105, { m: "bark", sides: 8, r2: 0.075 });
  for (let i = 1; i < 12; i++) { const t = i / 12.5, a = lean * t ** 1.6; k.at(x + a, h * t, z, () => k.lathe([[0.098 - t * 0.02, 0], [0.114 - t * 0.022, 0.025], [0.096 - t * 0.02, 0.05]], 8, { m: "lime" })); }
  k.at(...top, () => {
    k.at(0, -0.06, 0, () => k.lathe([[0.08, 0], [0.115, 0.1], [0.1, 0.44], [0.055, 0.62]], 10, { m: "young" }));
    // The nuts hang under the neck in bunches.
    k.around(3, 0.13, () => { for (let i = 0; i < 5; i++) k.at((i % 3) * 0.075 - 0.075 + (i > 2 ? 0.04 : 0), -0.08 - Math.floor(i / 3) * 0.09, 0.02 * (i % 2), () => k.ball(0.05, 5, { m: "nut" })); });
    for (let i = 0; i < 8; i++) k.turn(0, i * 45 + k.jitter(9), 0, () => {
      const way = flowing([[0, 0.5, 0.02], [0, 0.92 + k.jitter(0.06), 0.34], [0, 0.9 + k.jitter(0.08), 0.74], [0, 0.5 + k.jitter(0.12), 1.1]], 3), m = i % 3 ? "leaf" : "young";
      k.tube(way, 0.026, { m, sides: 4, r2: 0.01 });
      for (let j = 1; j < way.length; j++) { const [, y, q] = way[j]!, w = 0.34 * Math.sin((j / way.length) * Math.PI * 0.85) + 0.13; k.pair(() => k.at(0, y, q, () => k.turn(0, 0, -24, () => k.turn(0, 58, 0, () => k.at(0, 0, w / 2, () => k.box(0.11, 0.014, w, { m, b: 0 })))))); }
    });
  });
}
/** 木瓜: a papaya, whose fruit sits round the stem like a necklace. */
function papaya(k: Kit, x: number, z: number, h: number) {
  k.at(x, 0, z, () => {
    k.lathe([[0.13, 0], [0.1, 0.3], [0.085, h]], 9, { m: "bark" });
    for (let i = 0; i < 9; i++) k.turn(0, i * 137, 0, () => k.at(0, h - 0.3 - Math.floor(i / 3) * 0.18, 0.13, () => k.turn(14, 0, 0, () => k.lathe([[0, -0.21], [0.075, -0.15], [0.105, -0.03], [0.06, 0.08], [0, 0.1]], 8, { m: i % 3 ? "nut" : "young" }))));
    for (let i = 0; i < 8; i++) k.turn(0, i * 45 + k.jitter(8), 0, () => {
      const up = 0.55 - (i % 3) * 0.24, out = 0.62 + (i % 2) * 0.12;
      k.tube([[0, h - 0.03, 0.04], [0, h + up * 0.62, out * 0.55], [0, h + up * 0.8, out]], 0.024, { m: "young", sides: 5, r2: 0.016 });
      // A leaf like an open hand.
      k.at(0, h + up * 0.8, out, () => k.turn(28, 0, 0, () => { for (let j = -3; j <= 3; j++) k.turn(0, j * 38, 0, () => k.at(0, 0, 0.16, () => k.turn(90, 0, 0, () => k.prism([[-0.03, -0.16], [0.03, -0.16], [0.085, 0.04], [0, 0.2 - Math.abs(j) * 0.02], [-0.085, 0.04]], 0.018, { m: j % 2 ? "leaf" : "young", b: 0 })))); }));
    });
  });
}
/** 稻草人: he has frightened nobody yet, least of all the sparrow on his arm. */
function scarecrow(k: Kit) {
  k.lathe([[0.045, 0], [0.04, 1.5]], 7, { m: "bark" });
  k.tube([[-0.72, 1.14, 0], [0.72, 1.2, 0]], 0.034, { m: "bark", sides: 6 });
  k.at(0, 0.62, 0, () => k.lathe([[0.27, 0], [0.25, 0.12], [0.2, 0.45], [0.15, 0.62], [0.06, 0.68]], 14, { m: "shirt" }));
  k.pair(() => { k.tube([[0.1, 1.18, 0], [0.36, 1.17, 0], [0.6, 1.12, 0]], 0.1, { m: "shirt", sides: 8, r2: 0.13 }); for (const a of [-34, 0, 34]) k.at(0.62, 1.14, 0, () => k.turn(0, 0, -90 + a, () => k.lathe([[0.03, 0], [0.042, 0.14], [0, 0.24]], 5, { m: "straw" }))); k.at(0.12, 0.88, 0.19, () => k.box(0.12, 0.13, 0.03, { m: "patch", b: 0.01 })); });
  k.around(12, 0.22, () => k.at(0, 0.66, 0, () => k.turn(166, 0, 0, () => k.lathe([[0.045, 0], [0, 0.26]], 4, { m: "straw" }))));
  k.at(0, 1.5, 0.01, () => {
    blob(k, [0, 0, 0], [0.23, 0.21, 0.2], "sack", 16);
    k.pair(() => (blob(k, [0.085, 0.025, 0.182], [0.026, 0.032, 0.014], "ink", 8), blob(k, [0.135, -0.05, 0.16], [0.035, 0.024, 0.014], "patch", 8)));
    k.tube([[-0.075, -0.06, 0.185], [0, -0.092, 0.188], [0.075, -0.06, 0.185]], 0.011, { m: "ink", sides: 4 });
    k.at(0, 0.09, -0.01, () => k.turn(-7, 0, 5, () => { k.lathe([[0.4, -0.04], [0.42, -0.02], [0.24, 0.12], [0.08, 0.25], [0, 0.28]], 18, { m: "straw" }); k.lathe([[0.245, 0.115], [0.225, 0.15]], 18, { m: "patch" }); }));
  });
  k.lathe([[0.1, 1.27], [0.155, 1.3], [0.1, 1.35]], 12, { m: "patch" });
  k.at(-0.5, 1.29, 0.02, () => (blob(k, [0, 0, 0], [0.06, 0.055, 0.08], "bark", 9), blob(k, [0, 0.06, 0.05], [0.045, 0.043, 0.045], "sack", 9), k.at(0, 0.06, 0.09, () => k.turn(90, 0, 0, () => k.lathe([[0.014, 0], [0, 0.035]], 4, { m: "ink" }))), k.tube([[0, 0, -0.06], [0, 0.03, -0.15]], 0.022, { m: "bark", sides: 5, r2: 0.03 })));
}
/** A garden where elsewhere the old tree stands: two betel palms, a papaya, cabbages in rows and him who watches over them. */
export const garden: Model = {
  mats: { bark: { c: "#94785a", t: T.wood, r: 0.9, s: 0.3 }, lime: { c: "#c9bda0", t: T.plaster, r: 0.9, s: 0.4 }, leaf: LEAF, young: YOUNG, nut: { c: "#ff9a2e", t: T.leaf, r: 0.5, s: 0.3 }, straw: STRAW, earth: EARTH, sack: { c: "#ecd6a8", t: T.canvas, r: 0.9, s: 0.6 }, shirt: { c: "#3f74b8", t: T.canvas, r: 0.9, s: 0.4 }, patch: { c: "#e4483a", t: T.canvas, r: 0.9, s: 0.4 }, ink: { c: "#2a1c18", t: T.dark, r: 0.7 }, fly: FIREFLY, ...paints("granite", "gold", "paper", "bamboo") },
  build(k) {
    k.scale(1.25, 1, 1, () => k.lathe([[1.55, 0], [1.6, 0.1], [1.5, 0.2], [0, 0.24]], 28, { m: "earth" }));
    k.scale(1.25, 1, 1, () => k.around(20, 1.6, (i) => k.scale(1.2, 0.8, 0.8, () => k.ball(0.14 + (i % 3) * 0.02, 6, { m: "granite" }))));
    k.at(0, 0.18, 0, () => {
      betel(k, [1.4, -0.55], 5.5, 0.4);
      betel(k, [0.75, 0.7], 4.7, 0.3);
      papaya(k, -1.05, -0.6, 2.2);
      k.at(-0.15, 0, 0.1, () => k.turn(0, -8, 4, () => scarecrow(k)));
      for (const [x, z] of [[-1.35, 0.35], [-0.85, 0.45], [-0.4, 0.8], [-1.0, 0.95], [1.35, 0.25], [0.2, 1.05]] as const) k.at(x, 0, z, () => (k.ball(0.13, 8, { m: "young" }), k.around(5, 0.1, () => k.turn(38, 0, 0, () => k.scale(1.1, 1, 0.3, () => k.ball(0.12, 5, { m: "leaf" }))), x * 90)));
      k.at(1.72, 0, 0.55, () => { k.tube([[0, 0, 0], [0, 1.5, 0], [-0.1, 1.72, 0.1], [-0.28, 1.72, 0.2]], 0.032, { m: "bamboo", sides: 6 }); k.at(-0.28, 1.72, 0.2, () => lantern(k, 0.2, { drop: 0.06, seg: 11 })); });
      for (const [x, y, z] of [[-1.7, 1.2, 0.6], [-0.7, 1.7, 0.5], [0.9, 2.1, 0.4], [1.6, 2.4, -0.2], [-1.3, 2.6, 0.2], [-0.2, 0.7, 1.2]] as const) k.at(x, y, z, () => k.ball(0.028, 6, { m: "fly" }));
    });
  },
};

/** 三輪車: a tricycle with a box before the saddle, on its way home from the market with more vegetables than it left with. It faces +x. */
export const cart: Model = {
  mats: { ...paints("timber", "steel", "red", "paper", "gold"), tyre: { c: "#26242a", t: T.dark, r: 0.9 }, body: { c: "#2f9a86", t: T.marble, r: 0.35, s: 0.2 }, leaf: LEAF, young: YOUNG, white: { c: "#fbf4e6", t: T.canvas, r: 0.6 }, orange: { c: "#ff8a24", t: T.canvas, r: 0.5 }, plum: { c: "#7a3a9a", t: T.canvas, r: 0.3 }, lamp: { c: "#fff0c4", t: T.glow, r: 0.2, g: 2 } },
  scale: 1.6,
  build(k) {
    const wheel = (x: number, z: number, r: number) => k.at(x, r, z, () => k.turn(90, 0, 0, () => { k.hoop(r - 0.035, 0.035, { m: "tyre", seg: 20, sides: 6 }); k.hoop(r - 0.075, 0.014, { m: "steel", seg: 18, sides: 4 }); k.at(0, -0.04, 0, () => k.drum(0.035, 0.08, 8, { m: "steel" })); for (let i = 0; i < 4; i++) k.turn(0, i * 45, 0, () => k.tube([[0, 0, -r + 0.08], [0, 0, r - 0.08]], 0.008, { m: "steel", sides: 3 })); }));
    wheel(0.42, 0.33, 0.24); wheel(0.42, -0.33, 0.24); wheel(-0.58, 0, 0.26);
    // Frame, saddle and handlebar; the bell is louder than the brake is good.
    k.tube([[0.3, 0.3, 0], [-0.1, 0.32, 0], [-0.58, 0.26, 0]], 0.028, { m: "body", sides: 7 });
    k.tube([[-0.12, 0.3, 0], [-0.32, 0.72, 0]], 0.026, { m: "body", sides: 7 });
    k.tube([[-0.58, 0.26, 0], [-0.31, 0.62, 0]], 0.022, { m: "body", sides: 6 });
    k.at(-0.33, 0.72, 0, () => k.scale(1.35, 0.5, 0.85, () => blob(k, [0, 0.04, 0], [0.12, 0.09, 0.12], "tyre", 12)));
    k.at(-0.14, 0.24, 0, () => (k.turn(90, 0, 0, () => k.at(0, -0.015, 0, () => k.drum(0.085, 0.03, 12, { m: "steel" }))), k.tube([[0.08, -0.06, 0.09], [-0.08, 0.06, -0.09]], 0.014, { m: "steel", sides: 4 })));
    k.at(-0.6, 0.27, 0, () => { for (let i = 0; i < 6; i++) k.turn(0, 0, -20 + i * 28, () => k.at(0, 0.285, 0, () => k.box(0.15, 0.014, 0.1, { m: "body", b: 0 }))); });
    k.tube([[-0.02, 0.58, 0.3], [-0.12, 0.7, 0.24], [-0.06, 0.7, 0], [-0.12, 0.7, -0.24], [-0.02, 0.58, -0.3]], 0.02, { m: "steel", sides: 6 });
    // The box, painted by hand.
    k.at(0.44, 0.32, 0, () => {
      k.box(0.86, 0.05, 0.62, { m: "timber", b: 0.01 });
      for (const z of [0.3, -0.3]) k.at(0, 0.04, z, () => (k.box(0.88, 0.24, 0.035, { m: "body", b: 0.01 }), k.at(0, 0.2, 0, () => k.box(0.9, 0.04, 0.055, { m: "red", b: 0.01 }))));
      for (const x of [0.43, -0.43]) k.at(x, 0.04, 0, () => (k.box(0.035, 0.24, 0.6, { m: "body", b: 0.01 }), k.at(0, 0.2, 0, () => k.box(0.055, 0.04, 0.62, { m: "red", b: 0.01 }))));
      k.at(0.46, 0.13, 0, () => k.turn(0, 0, -90, () => k.drum(0.06, 0.04, 12, { m: "lamp" })));
      // Cabbages, radishes with their leaves on, a pumpkin, aubergines, carrots and a bundle of scallions.
      k.at(0, 0.2, 0, () => {
        for (const [x, z, r] of [[-0.27, 0.13, 0.13], [-0.25, -0.13, 0.125], [-0.06, 0.02, 0.12]] as const) k.at(x, 0, z, () => (k.ball(r, 10, { m: "young" }), k.around(5, r * 0.62, () => k.turn(30, 0, 0, () => k.scale(1, 1, 0.3, () => k.ball(r * 0.95, 7, { m: "leaf" }))), x * 300)));
        k.at(0.27, 0.02, -0.13, () => (k.around(8, 0.075, () => k.scale(0.7, 0.85, 1, () => k.ball(0.1, 8, { m: "orange" }))), k.at(0, 0.15, 0, () => k.lathe([[0.03, 0], [0.018, 0.07], [0, 0.075]], 6, { m: "leaf" }))));
        for (let i = 0; i < 4; i++) k.at(0.12 + i * 0.075, 0.08 + (i % 2) * 0.05, 0.16, () => k.turn(16, 0, i * 6 - 10, () => k.turn(72, 0, 0, () => { k.lathe([[0, -0.17], [0.03, -0.1], [0.045, 0.02], [0.03, 0.08], [0, 0.09]], 8, { m: i % 2 ? "orange" : "white" }); for (const a of [-20, 0, 20]) k.at(0, 0.07, 0, () => k.turn(-a - 14, 0, a, () => k.scale(1, 1, 0.4, () => k.lathe([[0.012, 0], [0.035, 0.1], [0, 0.19]], 5, { m: "leaf" })))); })));
        for (const [x, a] of [[0.08, -20], [0.13, 12]] as const) k.at(x, 0.16, -0.13, () => k.turn(0, a, 78, () => (k.lathe([[0, -0.13], [0.045, -0.09], [0.035, 0.05], [0, 0.09]], 9, { m: "plum" }), k.at(0, 0.06, 0, () => k.lathe([[0.035, 0], [0, 0.06]], 6, { m: "leaf" })))));
        for (let i = 0; i < 7; i++) k.tube([[-0.4 + i * 0.012, 0.0, -0.24 + i * 0.07], [-0.43, 0.2, -0.22 + i * 0.07], [-0.53 + k.jitter(0.04), 0.4, -0.26 + i * 0.08]], 0.017, { m: i % 2 ? "leaf" : "young", sides: 5, r2: 0.012, soft: true });
      });
      k.at(-0.38, 0.05, 0.27, () => { k.tube([[0, 0, 0], [0, 0.78, 0], [0.09, 0.86, 0.02]], 0.016, { m: "steel", sides: 5 }); k.at(0.09, 0.86, 0.02, () => lantern(k, 0.1, { drop: 0.03, seg: 9 })); });
    });
  },
};

/** 梯田: rice in terraces up the side of a hill, water standing in every one of them, and over the water the fireflies. */
export const terrace: Model = {
  mats: { earth: { c: "#5a6b34", t: T.leaf, r: 0.9, s: 0.4 }, bund: { c: "#8a9a48", t: T.leaf, r: 0.85, s: 0.4 }, water: { c: "#3f6f86", t: T.marble, r: 0.08, s: 0.2 }, rice: { c: "#a8d04e", t: T.leaf, r: 0.7, s: 0.3 }, ripe: { c: "#e2bd4a", t: T.leaf, r: 0.7, s: 0.3 }, fly: FIREFLY, pane: { c: "#ffa848", t: T.glow, r: 0.4, g: 1.6 }, brick: { c: "#a8472c", t: T.brick, r: 0.85, s: 0.3 }, roof: { c: "#6b3a2a", t: T.tile, r: 0.6, s: 0.3 }, leaf: LEAF },
  build(k) {
    // How far out a step reaches, how high it lies, and how far the hill has moved aside by then.
    const steps = [[8.3, 0.5, 0], [7.0, 1.15, 0.5], [5.8, 1.95, 1.0], [4.5, 2.9, 1.7], [3.2, 4.0, 2.3], [2.0, 5.2, 2.7]] as const, sector = { from: -92, span: 184 };
    /** Every bank swings in and out a little, as the hill does. */
    const bend = (a: number, j: number) => 1 + 0.075 * Math.sin(a * 3 + j * 1.7) + 0.05 * Math.sin(a * 5 + j * 2.4);
    k.at(0, 0, -5.2, () => k.scale(1.12, 1, 0.62, () => {
      for (const [j, [r, y, aside]] of steps.entries()) k.at(aside, 0, 0, () => {
        const below = j ? steps[j - 1]![1] : -0.1, n = Math.round(r * 5), rim = Array.from({ length: n + 1 }, (_, i): V3 => { const a = (-0.5 + i / n) * Math.PI, q = r * bend(a, j); return [Math.sin(a) * q, y + 0.06, Math.cos(a) * q]; });
        k.lathe([[r * 0.84, below - 0.1], [r * 0.8, y - 0.04]], 24, { m: "earth", ...sector });
        for (let i = 0; i < n; i++) { const [x0, , z0] = rim[i]!, [x1, , z1] = rim[i + 1]!, away = Math.hypot(x1 - x0, z1 - z0); k.at((x0 + x1) / 2, below - 0.1, (z0 + z1) / 2, () => k.turn(0, (Math.atan2(-(z1 - z0), x1 - x0) * 180) / Math.PI, 0, () => k.at(0, 0, -0.45, () => k.turn(-9, 0, 0, () => k.box(away * 1.2, y - below + 0.12, 0.9, { m: "earth", b: 0 }))))); }
        k.tube(rim, 0.11, { m: "bund", sides: 5 });
        k.at(0, y - 0.03, 0, () => k.lathe([[r * 0.9, 0], [r * 0.5, 0.004]], 24, { m: "water", ...sector }));
        // Two rows of rice, planted by hand and therefore not quite straight.
        for (const [q, d] of [[0, 0.42], [1, 0.78]] as const) for (let i = 0; i < n * 0.74; i++) { const a = (-0.48 + ((i + q * 0.5) / (n * 0.74)) * 0.96) * Math.PI, R = r * bend(a, j) - d; k.at(Math.sin(a) * R, y - 0.03, Math.cos(a) * R, () => { for (const t of [-22, 0, 22]) k.turn(k.jitter(8), k.jitter(40), t, () => k.lathe([[0.03, 0], [0.045, 0.2], [0, 0.42 + k.rand() * 0.1]], 3, { m: j % 3 === 1 ? "ripe" : "rice" })); }); }
      });
    }));
    // On top a hut with its light on and a tree beside it.
    k.at(2.8, 5.2, -5.1, () => {
      k.box(1.1, 0.8, 0.8, { m: "brick", b: 0 });
      k.at(0.12, 0.2, 0.41, () => k.box(0.3, 0.36, 0.03, { m: "pane", b: 0 }));
      k.at(0, 0.78, 0, () => k.turn(0, 90, 0, () => k.prism([[-0.62, 0], [0.62, 0], [0, 0.5]], 1.3, { m: "roof", b: 0.02 })));
      k.at(1.0, 0, 0, () => (k.lathe([[0.09, 0], [0.07, 0.8]], 6, { m: "roof" }), k.at(0, 0.6, 0, () => k.leaves(0.62, 110, { m: "leaf", size: 0.24 }))));
    });
    for (let i = 0; i < 50; i++) { const a = (-0.47 + k.rand() * 0.94) * Math.PI, j = i % 6, [r, y, aside] = steps[j]!; k.at((aside + Math.sin(a) * (r - 0.5)) * 1.12, y + 0.4 + k.rand() * 0.75, -5.2 + Math.cos(a) * (r - 0.4) * 0.62, () => k.ball(0.036 + k.rand() * 0.016, 5, { m: "fly" })); }
  },
};

/** 草垛: a stack of straw round a pole, sheaves leaning on it, and a hat that somebody has forgotten. */
export const stack: Model = {
  mats: { straw: STRAW, dry: { c: "#b98c48", t: T.wood, r: 0.95, s: 1.1 }, bark: { c: "#80603f", t: T.wood, r: 0.9, s: 0.3 }, fly: FIREFLY, ...paints("red") },
  build(k) {
    k.lathe([[0, 2.75], [0.04, 2.74], [0.05, 2.0]].map(([r, y]) => [r!, y!] as const).toReversed(), 7, { m: "bark" });
    const rows = [[1.02, 0], [1.14, 0.34], [1.12, 0.72], [0.98, 1.1], [0.74, 1.5], [0.46, 1.88], [0.14, 2.24]] as const;
    k.lathe(rows, 22, { m: "dry" });
    for (const [j, [r, y]] of rows.entries()) if (j) k.around(Math.round(r * 24) + 3, r - 0.02, () => k.at(0, y + 0.07, 0, () => k.turn(168 - j * 4 + k.jitter(7), k.jitter(10), 0, () => k.lathe([[0.085, 0], [0.08, 0.26], [0, 0.44 + k.rand() * 0.08]], 4, { m: k.rand() > 0.4 ? "straw" : "dry" }))), j * 11);
    k.at(0, 2.18, 0, () => (k.lathe([[0.2, 0], [0.12, 0.14], [0.19, 0.34]], 9, { m: "straw" }), k.at(0, 0.14, 0, () => k.hoop(0.12, 0.035, { m: "red", seg: 12, sides: 5 }))));
    for (const [x, z, a] of [[1.25, 0.5, -14], [-1.2, 0.62, 16], [-0.75, 1.05, 10]] as const) k.at(x, 0, z, () => k.turn(-8, 0, a, () => sheaf(k, 0.9)));
    k.at(0.42, 0.92, 1.0, () => k.turn(64, 14, 0, () => (k.lathe([[0.38, 0], [0.4, 0.02], [0.2, 0.15], [0, 0.26]], 16, { m: "straw" }), k.lathe([[0.215, 0.14], [0.19, 0.165]], 16, { m: "red" }))));
    for (const [x, y, z] of [[1.3, 1.6, 0.6], [-1.2, 1.9, 0.7], [0.2, 2.9, 0.5], [0.9, 0.8, 1.3], [-0.5, 1.4, 1.3]] as const) k.at(x, y, z, () => k.ball(0.035, 6, { m: "fly" }));
  },
};

/** 水車: a wheel as high as a house that lifts the brook into the fields, with a trough of bamboo over it and the miller's hut beside it. */
export const mill: Model = {
  mats: { ...paints("timber", "bamboo", "granite", "paper", "gold", "bulb"), wet: { c: "#6f4d30", t: T.wood, r: 0.45, s: 0.3 }, water: { c: "#7fc4d8", t: T.glow, r: 0.1, g: 0.3 }, brook: { c: "#3f7f98", t: T.marble, r: 0.06, s: 0.2 }, straw: STRAW, thatch: { c: "#b98c48", t: T.wood, r: 0.95, s: 1.2 }, mud: { c: "#c9a470", t: T.plaster, r: 0.95, s: 0.5 }, pane: { c: "#ffa848", t: T.glow, r: 0.4, g: 1 }, leaf: LEAF },
  parts: { wheel: { at: [-0.9, 2.25, 0.5], axis: [0, 0, 1], spin: -0.035 } },
  build(k) {
    k.at(-0.9, 2.25, 0.5, () => {
      k.moving("wheel", () => {
        for (const z of [0.36, -0.36]) k.at(0, 0, z, () => { for (const [r, t] of [[1.95, 0.075], [1.35, 0.05]] as const) k.turn(90, 0, 0, () => k.hoop(r, t, { m: "timber", seg: 32, sides: 6 })); for (let i = 0; i < 8; i++) k.turn(0, 0, i * 45, () => k.at(0, 0.1, 0, () => k.box(0.1, 1.84, 0.07, { m: "wet", b: 0 }))); });
        for (let i = 0; i < 16; i++) k.turn(0, 0, i * 22.5, () => (k.at(0, 1.62, 0, () => k.turn(0, 0, 14, () => k.box(0.06, 0.52, 0.78, { m: "wet", b: 0.01 }))), k.at(0.16, 1.86, 0, () => k.turn(0, 0, 90, () => k.turn(0, 0, 14, () => k.lathe([[0.1, -0.12], [0.1, 0.12]], 7, { m: "bamboo" }))))));
        k.at(0, 0, -0.62, () => k.turn(90, 0, 0, () => k.lathe([[0, 0], [0.13, 0], [0.13, 1.24], [0.06, 1.26], [0, 1.26]], 12, { m: "timber" })));
      });
      // The posts that carry it.
      for (const z of [0.56, -0.56]) for (const s of [-1, 1]) k.tube([[s * 0.75, -2.25, z], [0, 0.05, z]], 0.085, { m: "timber", sides: 7 });
      k.at(0, -2.3, 0, () => k.pair(() => k.at(2.1, 0, 0, () => k.box(0.2, 0.34, 2.0, { m: "granite", b: 0.04 }))));
    });
    k.at(-0.9, 0.0, 0.5, () => { k.box(4.0, 0.16, 1.7, { m: "brook", b: 0 }); for (const z of [0.95, -0.95]) k.row(9, 4.2, (i) => k.at(0, 0, z + k.jitter(0.08), () => k.scale(1.3, 0.8, 1, () => k.ball(0.18 + (i % 3) * 0.04, 8, { m: "granite" })))); });
    // The trough, and the water that leaves it.
    for (const [r, m] of [[0.17, "bamboo"], [0.11, "water"]] as const) k.tube([[-0.5, 4.42, 0.5], [3.4, 4.75, 0.2]], r, { m, sides: 9 });
    for (const x of [0.9, 3.1]) k.tube([[x, 0, 0.35], [x, 4.5, 0.35]], 0.07, { m: "timber", sides: 6 });
    k.tube(flowing([[-0.45, 4.44, 0.5], [-0.75, 4.4, 0.5], [-1.0, 4.15, 0.5]], 3), 0.09, { m: "water", sides: 7, r2: 0.13 });
    // The hut.
    k.at(2.0, 0, -0.95, () => {
      k.box(2.3, 0.4, 1.8, { m: "granite", b: 0.03 });
      k.at(0, 0.38, 0, () => k.box(2.2, 1.75, 1.7, { m: "mud", b: 0.02 }));
      for (const x of [-1.08, -0.36, 0.36, 1.08]) k.at(x, 0.38, 0.86, () => k.box(0.09, 1.75, 0.05, { m: "timber", b: 0 }));
      k.at(0.72, 0.38, 0.87, () => (k.box(0.58, 1.35, 0.05, { m: "pane", b: 0 }), k.at(0, 0, 0.03, () => k.box(0.05, 1.35, 0.04, { m: "timber", b: 0 }))));
      k.at(-0.72, 1.0, 0.87, () => (k.box(0.52, 0.52, 0.05, { m: "pane", b: 0 }), k.row(3, 0.3, () => k.at(0, 0, 0.03, () => k.box(0.045, 0.52, 0.04, { m: "timber", b: 0 })))));
      for (const s of [1, -1]) k.at(0, 3.1, 0, () => k.turn(0, s > 0 ? 0 : 180, 0, () => k.turn(41, 0, 0, () => { k.at(0, -0.12, 0.8, () => k.box(2.7, 0.18, 1.65, { m: "thatch", b: 0.06 })); if (s > 0) for (const z of [0.3, 0.8, 1.3, 1.68]) k.row(17, 2.6, () => k.at(0, 0.08, z, () => k.turn(97 + k.jitter(4), k.jitter(7), 0, () => k.lathe([[0.1, -0.45], [0.09, 0], [0, 0.2 + k.rand() * 0.07]], 5, { m: k.rand() > 0.5 ? "straw" : "thatch" })))); })));
      k.tube([[-1.35, 3.12, 0], [1.35, 3.12, 0]], 0.16, { m: "straw", sides: 8, soft: true });
      k.at(0.05, 2.0, 1.12, () => lantern(k, 0.24, { drop: 0.1, seg: 11 }));
    });
    bulbs(k, [[1.0, 4.3, 0.5], [1.6, 4.36, 0.46], [2.2, 4.4, 0.42], [2.8, 4.46, 0.4]], 0.05);
    for (const [x, z, r] of [[-3.0, 0.1, 0.42], [3.35, 0.4, 0.4], [-2.6, -1.0, 0.5]] as const) k.at(x, -0.1, z, () => k.leaves(r, 70, { m: "leaf", size: 0.22 }));
  },
};
