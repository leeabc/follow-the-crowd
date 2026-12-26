/** 牛爺 and 馬爺, who bring people in at the door: an ox and a horse of blue stone, as round as dumplings and far too kind for their work. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { blob } from "../../chibi.ts";
import { flowing } from "../../prince.ts";
import { arc, paints } from "../../street.ts";

const STONE: Record<string, Mat> = {
  ...paints("gold", "granite"), lamp: { c: "#ffbe62", t: T.glow, r: 0.3, g: 1.6 }, stone: { c: "#a4acb8", t: T.plaster, r: 0.75, s: 0.6 }, pale: { c: "#d0d4da", t: T.plaster, r: 0.7, s: 0.6 }, shade: { c: "#737c8e", t: T.plaster, r: 0.75, s: 0.6 }, ink: { c: "#22222c", t: T.dark, r: 0.25 }, snow: { c: "#f4f4f0", t: T.plaster, r: 0.4 },
  cloth: { c: "#d22c26", t: T.canvas, r: 0.8, s: 0.2 }, night: { c: "#2b3f94", t: T.canvas, r: 0.8, s: 0.2 }, blush: { c: "#e59aa0", t: T.plaster, r: 0.8, s: 0.6 }, iron: { c: "#c3cde0", t: T.metal, r: 0.3, m: 0.7, s: 0.3 },
};

/** All of them that is below the chin: a plinth, a round belly in a waistcoat, short legs, arms folded round a staff in the right hand. */
function sitter(k: Kit, coat: string, staff: () => void) {
  k.box(1.3, 0.16, 1.3, { m: "granite", b: 0.03 });
  k.at(0, 0.16, 0, () => (k.box(1.1, 0.44, 1.1, { m: "granite", b: 0.03 }), k.at(0, 0.1, 0.54, () => (k.box(0.8, 0.24, 0.06, { m: "pale", b: 0.02 }), k.row(3, 0.5, () => k.at(0, 0.05, 0.03, () => k.scale(1, 1, 0.4, () => k.ball(0.07, 8, { m: "shade" })))))), k.at(0, 0.42, 0, () => k.box(1.24, 0.12, 1.24, { m: "pale", b: 0.035 }))));
  k.at(0, 0.7, 0, () => {
    k.pair(() => (k.lathe([[0.15, 0.1], [0.17, 0.34]], 12, { m: "stone" }), k.at(0.2, 0, 0.06, () => (k.lathe([[0.17, 0.06], [0.16, 0.34]], 12, { m: "stone" }), k.scale(1, 0.75, 1.3, () => k.ball(0.18, 12, { m: "shade" }))))));
    k.at(0, 0.18, 0, () => {
      k.lathe([[0.2, 0], [0.4, 0.06], [0.47, 0.24], [0.44, 0.44], [0.33, 0.64], [0.2, 0.74]], 24, { m: "stone" });
      k.lathe([[0.4, 0.05], [0.485, 0.13], [0.485, 0.27], [0.455, 0.45], [0.345, 0.65], [0.24, 0.72]], 24, { m: coat, from: 24, span: 312 });
      k.lathe([[0.45, 0.17], [0.505, 0.18], [0.505, 0.27], [0.45, 0.28]], 24, { m: "cloth" });
      k.at(0, 0.225, 0.5, () => k.turn(90, 0, 0, () => k.lathe([[0.13, 0], [0.12, 0.05], [0.08, 0.05], [0.07, 0.03], [0, 0.03]], 16, { m: "gold" })));
      for (const y of [0.4, 0.52]) k.at(0, y, y > 0.5 ? 0.4 : 0.445, () => k.scale(1, 1, 0.6, () => k.ball(0.035, 8, { m: "gold" })));
    });
    k.pair((s) => {
      k.tube(flowing([[0.3, 0.76, 0], [0.5, 0.64, 0.06], [0.56, 0.48, 0.2], [0.5, 0.44, 0.36]], 3), 0.13, { m: "stone", sides: 10, r2: 0.1 });
      blob(k, [0.5, 0.45, 0.4], [0.125, 0.125, 0.125], "shade", 12);
      if (s < 0) k.at(0.5, 0.02, 0.44, () => k.turn(0, 0, -5, staff));
    });
    // A bell on a red ribbon.
    k.at(0, 0.88, 0, () => k.hoop(0.27, 0.06, { m: "cloth", seg: 20, sides: 7 }));
    k.at(0, 0.7, 0.36, () => (k.ball(0.085, 12, { m: "gold" }), k.at(0, 0.02, 0.07, () => k.box(0.02, 0.06, 0.03, { m: "ink", b: 0 }))));
  });
}
/** Eyes that laugh, and what is rosy under them. */
const merry = (k: Kit, x: number, y: number, z: number, r: number) => k.pair(() => {
  k.at(x, y, z, () => k.turn(-8, 14, 0, () => k.tube(arc(r, 25, 155, 8).map(([a, b]): V3 => [a, b, 0]), r * 0.2, { m: "ink", sides: 6, soft: true })));
  k.at(x * 1.42, y - r * 1.25, z - 0.05, () => k.turn(0, 34, 0, () => k.scale(1, 0.72, 0.3, () => k.ball(r * 0.72, 10, { m: "blush" }))));
});

const ox: Model = {
  mats: STONE, scale: 1.5,
  build(k) {
    sitter(k, "night", () => {
      // 三股叉, a fork with which he has never stabbed anything but a rice dumpling.
      k.lathe([[0.03, 0], [0.03, 1.5]], 8, { m: "gold" });
      k.at(0, 1.48, 0, () => (k.lathe([[0.05, 0], [0.06, 0.05], [0.03, 0.09]], 8, { m: "gold" }), k.tube(flowing([[-0.17, 0.4, 0], [-0.17, 0.2, 0], [0, 0.08, 0], [0.17, 0.2, 0], [0.17, 0.4, 0]], 3), 0.026, { m: "iron", sides: 6, soft: true }), k.lathe([[0.026, 0.05], [0.036, 0.34], [0, 0.5]], 7, { m: "iron" })));
    });
    k.at(0, 1.62, 0.04, () => {
      blob(k, [0, 0.28, 0], [0.48, 0.4, 0.4], "stone", 22);
      blob(k, [0, 0.12, 0.29], [0.32, 0.2, 0.2], "pale", 18);
      k.pair(() => {
        blob(k, [0.12, 0.17, 0.468], [0.035, 0.045, 0.025], "ink", 8);
        k.tube(flowing([[0.26, 0.56, 0], [0.45, 0.66, 0.02], [0.52, 0.86, 0.05], [0.42, 1.0, 0.09]], 3), 0.095, { m: "pale", sides: 10, r2: 0.025, soft: true });
        k.at(0.44, 0.42, 0, () => k.turn(10, 0, -104, () => k.scale(1, 1, 0.5, () => (k.lathe([[0.05, 0], [0.12, 0.12], [0.1, 0.24], [0, 0.33]], 10, { m: "stone" }), k.at(0, 0.03, 0.09, () => k.scale(0.6, 0.8, 0.5, () => k.lathe([[0.05, 0], [0.12, 0.12], [0.1, 0.24], [0, 0.33]], 8, { m: "blush" })))))));
      });
      k.at(0, 0.09, 0.49, () => k.turn(78, 0, 0, () => k.hoop(0.085, 0.02, { m: "gold", seg: 16, sides: 6 })));
      k.tube([[-0.1, 0.01, 0.44], [0, -0.025, 0.462], [0.1, 0.01, 0.44]], 0.014, { m: "ink", sides: 5 });
      merry(k, 0.205, 0.36, 0.355, 0.082);
      for (const [x, a] of [[-0.1, 24], [0, 0], [0.1, -24]] as const) k.at(x, 0.6, 0.2, () => k.turn(64, 0, a, () => k.lathe([[0.04, 0], [0.07, 0.07], [0, 0.2]], 8, { m: "shade" })));
    });
  },
};

const horse: Model = {
  mats: STONE, scale: 1.5,
  build(k) {
    sitter(k, "cloth", () => {
      // A lantern on a stick, for those who are afraid of the dark.
      k.lathe([[0.028, 0], [0.028, 1.62]], 8, { m: "gold" });
      k.tube([[0, 1.58, 0], [0.02, 1.74, 0.08], [0.02, 1.72, 0.24], [0.02, 1.62, 0.27]], 0.022, { m: "gold", sides: 6 });
      k.at(0.02, 1.24, 0.27, () => { k.lathe([[0.07, 0], [0.13, 0.06], [0.15, 0.17], [0.13, 0.28], [0.07, 0.34]], 12, { m: "lamp" }); for (const y of [-0.03, 0.32]) k.at(0, y, 0, () => k.drum(0.085, 0.05, 10, { m: "gold" })); });
    });
    k.at(0, 1.62, 0.02, () => {
      blob(k, [0, 0.36, 0], [0.4, 0.4, 0.37], "stone", 22);
      // A long face that ends in a soft nose.
      k.at(0, 0.22, 0.2, () => k.turn(24, 0, 0, () => k.scale(1, 1.25, 1, () => k.at(0, -0.3, 0, () => k.ball(0.265, 18, { m: "stone" })))));
      blob(k, [0, 0.03, 0.35], [0.25, 0.185, 0.2], "pale", 18);
      k.pair(() => {
        blob(k, [0.09, 0.07, 0.527], [0.03, 0.04, 0.025], "ink", 8);
        k.at(0.19, 0.68, -0.02, () => k.turn(0, 0, -14, () => k.scale(1, 1, 0.6, () => (k.lathe([[0.07, 0], [0.1, 0.1], [0, 0.34]], 10, { m: "stone" }), k.at(0, 0.02, 0.07, () => k.scale(0.55, 0.8, 0.5, () => k.lathe([[0.07, 0], [0.1, 0.1], [0, 0.34]], 8, { m: "blush" })))))));
      });
      k.tube([[-0.09, -0.06, 0.505], [0, -0.095, 0.525], [0.09, -0.06, 0.505]], 0.014, { m: "ink", sides: 5 });
      merry(k, 0.185, 0.42, 0.335, 0.08);
      // The mane is combed over to one side, except for what will not be combed.
      for (const [a, b] of [[[0, 0.78, 0.02], [0.1, 0.68, 0.36]], [[-0.04, 0.78, 0], [-0.1, 0.62, 0.38]], [[0.02, 0.79, 0.02], [0.01, 0.6, 0.41]]] as [V3, V3][]) k.tube(flowing([a, [(a[0] + b[0]) / 2, 0.8, 0.24], b], 3), 0.075, { m: "shade", sides: 8, r2: 0.02, soft: true });
      for (let i = 0; i < 6; i++) { const t = i / 5, y = 0.76 - t * 0.72, z = -0.14 - Math.sin(t * 2.2) * 0.24; k.tube(flowing([[0, y, z], [0.1, y + 0.06, z - 0.13], [0.2, y - 0.1, z - 0.13]], 2), 0.1, { m: "shade", sides: 8, r2: 0.03, soft: true }); }
      // Bridle of red ribbon.
      k.at(0, 0.17, 0.3, () => k.turn(-62, 0, 0, () => k.hoop(0.265, 0.022, { m: "cloth", seg: 22, sides: 5 })));
      k.pair(() => k.at(0.27, 0.18, 0.31, () => k.scale(0.5, 1, 1, () => k.ball(0.045, 8, { m: "gold" }))));
    });
  },
};

export const keepers: readonly [Model, Model] = [ox, horse];
