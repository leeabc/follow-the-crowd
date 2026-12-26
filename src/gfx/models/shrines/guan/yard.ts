/** What stands before 武聖宮: the horse and the blade in bronze and marble, banners of war, lamps of stone, a pine, and arms on a rack. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { flowing } from "../../prince.ts";
import { aim, bulbs, lantern, paints, script, slack } from "../../street.ts";
import { glaive } from "./god.ts";
import { steed } from "./ride.ts";

const MARBLE = { marble: { c: "#cdc5b6", t: T.marble, r: 0.5, s: 0.3 }, carved: { c: "#b3aa99", t: T.plaster, r: 0.7, s: 0.4 } } satisfies Record<string, Mat>;
const bronze = (c: string, r = 0.34): Mat => ({ c, t: T.metal, r, m: 0.55, s: 0.4 });

/** 須彌座: a pedestal of marble with a waist, clouds on every side of it. */
function pedestal(k: Kit, w: number, d: number, h: number) {
  for (const [y, t, out] of [[0, 0.16, 0.12], [0.16, 0.1, 0.03], [h - 0.26, 0.1, 0.03], [h - 0.16, 0.16, 0.1]] as const) k.at(0, y, 0, () => k.box(w + out * 2, t, d + out * 2, { m: "marble", b: 0.035 }));
  k.at(0, 0.2, 0, () => k.box(w - 0.12, h - 0.4, d - 0.12, { m: "carved", b: 0.02 }));
  k.sides(w - 0.12, d - 0.12, (wide) => k.at(0, h / 2, 0, () => k.turn(90, 0, 0, () => k.row(3, wide * 0.6, (i) => k.lathe([[i === 1 ? 0.16 : 0.1, 0], [i === 1 ? 0.13 : 0.08, 0.05], [0.04, 0.03], [0, 0.07]], 10, { m: i === 1 ? "gold" : "marble" })))));
}

/** 赤兔馬 in bronze, rubbed bright where people have wished for something. */
const horse: Model = {
  mats: { ...MARBLE, coat: bronze("#b5793a"), muzzle: bronze("#e0a85a", 0.24), mane: bronze("#7d4f28", 0.42), white: bronze("#d8a860"), black: bronze("#2e2018", 0.2), blush: bronze("#c98a48"), silk: bronze("#4f8f74", 0.45), pearl: bronze("#e8c078"), jade: bronze("#5fae90"), ruby: bronze("#c8452c"), red: { c: "#d8281c", t: T.canvas, r: 0.8, s: 0.3 }, gold: bronze("#f0b850", 0.26) },
  build(k) {
    pedestal(k, 1.35, 2.3, 0.8);
    k.at(0, 2.24, 0, () => k.turn(0, -14, 0, () => k.scale(2.45, 2.45, 2.45, () => steed(k))));
  },
};
/** 青龍偃月刀, eighty-two catties of it, as it waits for the only hand that can lift it. */
const blade: Model = {
  mats: { ...MARBLE, ...paints("gold", "red", "crimson"), pole: { c: "#b3141c", t: T.dark, r: 0.3, s: 0.3 }, silver: { c: "#e6eef4", t: T.metal, r: 0.2, m: 0.45 }, edge: { c: "#d6f6ff", t: T.glow, r: 0.3, g: 1.1 }, jade: { c: "#35c98a", t: T.dark, r: 0.25, s: 0.3 }, ruby: { c: "#ff3a2a", t: T.glow, r: 0.2, g: 1.4 }, wool: { c: "#e0261c", t: T.canvas, r: 0.85, s: 0.3 } },
  build(k) {
    pedestal(k, 1.7, 1.2, 0.8);
    k.at(0, 0.8, 0, () => {
      k.lathe([[0.3, 0], [0.34, 0.08], [0.2, 0.16], [0.24, 0.26], [0.1, 0.3]], 14, { m: "gold" });
      // Two posts and a bar hold it upright.
      k.pair(() => k.at(0.56, 0, 0, () => {
        k.box(0.15, 1.35, 0.15, { m: "red", b: 0.025 });
        k.at(0, 0, 0, () => k.box(0.24, 0.2, 0.5, { m: "crimson", b: 0.04 }));
        k.at(0, 1.35, 0, () => k.lathe([[0.1, 0], [0.12, 0.05], [0.06, 0.1], [0.1, 0.17], [0, 0.26]], 10, { m: "gold" }));
      }));
      for (const y of [0.55, 1.12]) k.at(0, y, 0, () => (k.box(1.12, 0.13, 0.11, { m: "red", b: 0.02 }), k.at(0, -0.03, 0, () => k.lathe([[0.09, 0], [0.13, 0.03], [0.13, 0.16], [0.09, 0.19]], 14, { m: "gold" }))));
      k.at(0, 0.5, 0, () => k.scale(2.45, 2.05, 2.45, () => glaive(k, 0.13)));
      // A knot of red silk.
      k.at(0, 1.18, 0.16, () => {
        k.scale(1, 1, 0.7, () => k.ball(0.1, 9, { m: "wool" }));
        k.pair(() => (k.at(0.02, 0.1, 0, () => k.turn(0, 0, -76, () => k.scale(1, 1, 0.55, () => k.lathe([[0.03, 0], [0.13, 0.14], [0.11, 0.26], [0, 0.31]], 10, { m: "wool" })))), k.tube(flowing([[0.03, 0.06, 0], [0.12, -0.2, 0.05], [0.09, -0.42, 0.04], [0.17, -0.66, 0.06]], 2), 0.05, { m: "wool", sides: 6, r2: 0.07, soft: true })));
      });
    });
  },
};
export const guards = [horse, blade] as const;

const CLOTH = 5.55;
/** 帥旗: a banner of red silk twice as long as a man, with teeth of flame along one edge. */
const banner: Model = {
  mats: { ...MARBLE, ...paints("gold", "letters"), silk: { c: "#d2231a", t: T.canvas, r: 0.7, s: 0.3 }, flame: { c: "#ffb52a", t: T.canvas, r: 0.7, s: 0.3 }, pole: { c: "#8f1a16", t: T.dark, r: 0.35, s: 0.3 } },
  parts: { cloth: { at: [0, CLOTH, 0], axis: [0, 0, 1], swing: 0.15 } },
  build(k) {
    pedestal(k, 0.8, 0.8, 0.62);
    k.at(0, 0.62, 0, () => (k.lathe([[0.075, 0], [0.055, 5.5]], 10, { m: "pole" }), k.lathe([[0.2, 0], [0.22, 0.06], [0.12, 0.16], [0.09, 0.2]], 12, { m: "gold" })));
    k.at(0, 6.1, 0, () => {
      k.lathe([[0.06, 0], [0.13, 0.05], [0.13, 0.12], [0.05, 0.2]], 10, { m: "gold" });
      k.at(0, 0.18, 0, () => k.scale(1, 1, 0.35, () => k.lathe([[0.03, 0], [0.13, 0.14], [0.09, 0.3], [0, 0.56]], 8, { m: "gold" })));
    });
    k.tube([[-0.72, CLOTH + 0.03, 0.09], [0.72, CLOTH + 0.03, 0.09]], 0.04, { m: "gold", sides: 7 });
    k.pair(() => k.at(0.74, CLOTH - 0.02, 0.09, () => k.ball(0.065, 9, { m: "gold" })));
    k.moving("cloth", () => k.at(0, 0, 0.1, () => {
      const h = 3.7;
      k.at(0, CLOTH - h, 0, () => {
        k.box(1.16, h, 0.035, { m: "silk", b: 0.01 });
        k.pair(() => {
          k.at(0.53, 0.05, 0, () => k.box(0.07, h - 0.1, 0.05, { m: "flame", b: 0 }));
          for (let i = 0; i < 8; i++) k.at(0.56, 0.12 + i * 0.44, 0, () => k.prism([[0, 0], [0.13, 0.05], [0.24, 0.26], [0.1, 0.21], [0, 0.4]], 0.03, { m: "flame", b: 0 }));
        });
        k.prism([[-0.58, 0], [0, -0.42], [0.58, 0]], 0.035, { m: "silk", b: 0 });
        for (const x of [-0.42, 0, 0.42]) k.at(x, -0.42 + Math.abs(x) * 0.72, 0, () => k.lathe([[0, -0.3], [0.06, -0.28], [0.035, -0.06], [0, 0]], 7, { m: "flame" }));
        // The sign on it can be read from both sides.
        for (const y of [0, 180]) k.turn(0, y, 0, () => {
          k.at(0, h * 0.62, 0.03, () => script(k, "武聖", 0.82, "letters", { down: true, gap: 1.3, bold: 0.1 }));
          k.at(0, 0.62, 0.02, () => k.turn(90, 0, 0, () => k.lathe([[0.3, 0], [0.27, 0.025], [0.12, 0.015], [0, 0.04]], 16, { m: "gold" })));
        });
      });
    }));
  },
};
/** 石燈籠: a lamp of marble whose light never goes out. */
const lamp: Model = {
  mats: { ...MARBLE, ...paints("warm", "gold") },
  build(k) {
    k.lathe([[0.36, 0], [0.36, 0.12], [0.24, 0.2], [0.13, 0.3], [0.115, 0.92], [0.2, 1.02], [0.31, 1.08], [0.31, 1.17], [0, 1.17]], 12, { m: "marble" });
    k.around(6, 0.27, () => k.scale(1, 1, 0.5, () => k.lathe([[0.1, 0.13], [0.11, 0.18], [0.03, 0.3]], 6, { m: "carved" })));
    k.at(0, 1.17, 0, () => {
      k.drum(0.17, 0.36, 6, { m: "warm", b: 0 });
      k.around(6, 0.2, () => k.box(0.06, 0.36, 0.06, { m: "marble", b: 0.01 }), 30);
      k.at(0, 0.35, 0, () => k.lathe([[0.2, 0], [0.4, 0.02], [0.43, 0.07], [0.27, 0.16], [0.13, 0.28], [0.07, 0.31]], 6, { m: "marble", from: 30 }));
      k.around(6, 0.41, () => k.at(0, 0.37, 0, () => k.turn(38, 0, 0, () => k.lathe([[0.04, 0], [0.045, 0.06], [0, 0.13]], 6, { m: "marble" }))), 30);
      k.at(0, 0.64, 0, () => k.lathe([[0.06, 0], [0.1, 0.05], [0.09, 0.13], [0, 0.21]], 10, { m: "gold" }));
    });
  },
};

/** Clouds of needles: place, radius and leaves of each. */
const CLOUDS: readonly (readonly [number, number, number, number, number])[] = [
  [0.35, 5.7, 0, 1.15, 470], [-0.75, 5.15, 0.3, 0.95, 380], [1.5, 5.05, 0.1, 0.95, 380], [2.35, 4.25, 0.45, 0.92, 370], [-1.75, 4.05, 0.35, 1.05, 420], [-2.6, 3.4, 0.55, 0.7, 260], [0.75, 4.3, 0.95, 0.85, 330], [-0.35, 4.35, -0.85, 0.95, 300], [2.95, 3.55, 0.2, 0.6, 210],
];
/** 迎客松: a pine that has bowed to everybody who ever came up the hill. */
export const pine: Model = {
  mats: { ...paints("paper", "gold", "bulb"), ...MARBLE, bark: { c: "#7a5138", t: T.wood, r: 0.9, s: 0.22 }, needle: { c: "#2f7a4a", t: T.leaf, r: 0.7, s: 0.3 }, young: { c: "#5aa04a", t: T.leaf, r: 0.7, s: 0.3 }, shade: { c: "#1d5a40", t: T.leaf, r: 0.8, s: 0.3 }, rock: { c: "#8b8a86", t: T.stone, r: 0.85, s: 0.3 }, moss: { c: "#4f7f3a", t: T.leaf, r: 0.9, s: 0.4 }, ribbon: { c: "#e0261c", t: T.canvas, r: 0.8, s: 0.3 } },
  build(k) {
    // A bed of moss in a ring of marble, with rocks that were there first.
    k.drum(1.36, 0.3, 24, { m: "moss", b: 0.05 });
    k.around(14, 1.44, (i) => k.box(0.66, 0.4, 0.22, { m: i % 2 ? "marble" : "carved", b: 0.03 }));
    for (const [x, z, w, h] of [[0.75, 0.55, 0.42, 0.7], [1.0, 0.1, 0.3, 0.42], [-0.85, 0.5, 0.34, 0.45], [-0.6, -0.6, 0.44, 0.8]] as const) k.at(x, 0.2, z, () => k.turn(k.jitter(12), k.rand() * 180, k.jitter(12), () => k.lathe([[w, 0], [w * 0.95, h * 0.4], [w * 0.6, h * 0.85], [0, h]], 7, { m: "rock" })));
    const trunk = flowing([[-0.2, 0.1, 0], [-0.1, 0.9, 0.05], [0.38, 1.8, 0.1], [0.3, 2.7, 0.02], [-0.25, 3.5, -0.05], [-0.1, 4.4, 0], [0.3, 5.3, 0]], 4);
    k.tube(trunk, 0.42, { m: "bark", sides: 11, r2: 0.12 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; k.tube([[Math.cos(a) * 0.12 - 0.18, 0.75, Math.sin(a) * 0.12], [Math.cos(a) * 0.45 - 0.18, 0.4, Math.sin(a) * 0.45], [Math.cos(a) * 0.95 - 0.18, 0.24, Math.sin(a) * 0.95]], 0.17, { m: "bark", sides: 7, r2: 0.05 }); }
    for (const way of [[[0.36, 2.5, 0.05], [1.2, 3.1, 0.2], [2.3, 3.95, 0.4], [2.9, 3.35, 0.2]], [[0.1, 3.0, 0], [-0.8, 3.2, 0.2], [-1.7, 3.75, 0.35], [-2.6, 3.2, 0.5]], [[-0.2, 3.9, 0], [0.4, 4.0, 0.5], [0.8, 4.1, 0.9]], [[-0.2, 3.6, 0], [-0.3, 4.0, -0.6], [-0.35, 4.2, -0.85]], [[-0.1, 4.4, 0], [-0.5, 4.75, 0.2], [-0.8, 5, 0.3]], [[0, 4.6, 0], [0.8, 4.7, 0.1], [1.5, 4.9, 0.1]]] as readonly (readonly V3[])[]) k.tube(flowing(way, 3), 0.16, { m: "bark", sides: 7, r2: 0.05 });
    for (const [i, [x, y, z, q, n]] of CLOUDS.entries()) k.at(x, y - q * 0.36, z, () => k.leaves(q, n, { m: i % 3 === 0 ? "young" : i % 3 === 1 ? "needle" : "shade", size: 0.27, squash: 0.44 }));
    for (const [x, y, z] of [[-2.3, 3.2, 0.75], [-1.2, 3.8, 0.95], [0.75, 3.95, 1.35], [2.3, 3.9, 0.95], [2.95, 3.3, 0.45]] as const) k.at(x, y, z, () => lantern(k, 0.23, { drop: 0.35, seg: 10 }));
    // Wishes for a fair fight, tied where the trunk bends.
    k.at(0.3, 1.52, 0.08, () => { for (const y of [0, 0.13]) k.at(0, y, 0, () => k.lathe([[0.41, 0], [0.43, 0.06], [0.4, 0.12]], 14, { m: "ribbon" })); k.at(0.02, -0.5, 0.42, () => k.pair(() => k.at(0.08, 0, 0, () => k.turn(0, 0, 8, () => k.box(0.1, 0.6, 0.02, { m: "ribbon", b: 0 }))))); });
    for (const [a, b] of [[[-3.1, 3.5, 0.8], [-0.2, 4.7, 1.1]], [[-0.2, 4.7, 1.1], [3.2, 3.8, 0.7]]] as [V3, V3][]) bulbs(k, slack(a, b, 0.25, 10), 0.045);
  },
};

/** 兵器架: a trident, a mace and a halberd, as they stand on the drill ground. Racks can be put side by side. */
export const rack: Model = {
  mats: { ...paints("red", "crimson", "gold", "timber", "steel"), wool: { c: "#e0261c", t: T.canvas, r: 0.85, s: 0.3 } },
  build(k) {
    k.pair(() => k.at(0.42, 0, 0, () => (k.box(0.13, 1.25, 0.13, { m: "red", b: 0.02 }), k.box(0.2, 0.14, 0.9, { m: "crimson", b: 0.03 }), k.at(0, 1.25, 0, () => k.lathe([[0.08, 0], [0.1, 0.05], [0, 0.16]], 8, { m: "gold" })))));
    for (const [y, z] of [[0.28, 0.16], [1.0, 0]] as const) k.at(0, y, z, () => k.box(1.04, 0.11, 0.17, { m: "red", b: 0.02 }));
    k.row(3, 0.54, (i) => k.at(0, 0.03, 0.3, () => k.turn(-13, 0, 0, () => {
      k.lathe([[0.028, 0], [0.028, 1.95]], 8, { m: i === 1 ? "timber" : "crimson" });
      k.at(0, 1.86, 0, () => (k.lathe([[0.05, 0], [0.06, 0.05], [0.035, 0.1]], 9, { m: "gold" }), k.at(0, -0.16, 0, () => k.lathe([[0, 0], [0.075, 0.03], [0.03, 0.17]], 8, { m: "wool" }))));
      k.at(0, 1.95, 0, () => {
        if (i === 1) return void k.lathe([[0.04, 0], [0.12, 0.08], [0.13, 0.2], [0.05, 0.3], [0, 0.36]], 8, { m: "gold" });
        k.scale(1, 1, 0.3, () => k.lathe([[0.03, 0], [0.085, 0.1], [0.05, 0.3], [0, 0.46]], 8, { m: "steel" }));
        if (i === 0) k.pair(() => k.tube([[0.02, 0.02, 0], [0.13, 0.08, 0], [0.14, 0.34, 0]], 0.026, { m: "steel", sides: 6, r2: 0.006, soft: true }));
        if (i === 2) k.prism([[0.03, 0.06], [0.13, 0.02], [0.22, 0.12], [0.22, 0.26], [0.13, 0.34], [0.12, 0.18]], 0.03, { m: "steel", b: 0.008 });
      });
    })));
  },
};
/** 戰鼓: the drum that calls to the drill ground, tilted on its cradle. */
const kettle: Model = {
  mats: { ...paints("red", "crimson", "gold", "timber"), hide: { c: "#f0dcb8", t: T.canvas, r: 0.8, s: 0.3 } },
  build(k) {
    k.scale(1.35, 1.35, 1.35, () => {
      k.pair(() => k.at(0.4, 0, 0, () => (k.turn(0, 0, 5, () => k.box(0.11, 0.95, 0.12, { m: "crimson", b: 0.02 })), k.box(0.17, 0.1, 0.8, { m: "crimson", b: 0.02 }))));
      k.at(0, 0.8, 0, () => k.turn(76, 0, 0, () => k.at(0, -0.26, 0, () => {
        k.lathe([[0.33, 0], [0.4, 0.14], [0.42, 0.26], [0.4, 0.38], [0.33, 0.52]], 22, { m: "red" });
        for (const y of [-0.012, 0.512]) k.at(0, y, 0, () => k.lathe([[0, 0], [0.31, 0], [0.335, 0.012], [0.31, 0.024], [0, 0.024]], 22, { m: "hide" }));
        for (const y of [0.05, 0.47]) k.around(16, 0.352, () => k.at(0, y, 0, () => aim(k, [0, 0, 1], () => k.lathe([[0.022, 0], [0, 0.02]], 6, { m: "gold" }))));
      })));
      for (const s of [1, -1]) k.at(s * 0.12, 1.24, 0.1, () => aim(k, [s * 0.6, 0.5, 0.5], () => k.lathe([[0.018, 0], [0.018, 0.4], [0.04, 0.43], [0, 0.49]], 7, { m: "timber" })));
    });
  },
};
export const more = { banner, lamp, kettle } satisfies Record<string, Model>;
