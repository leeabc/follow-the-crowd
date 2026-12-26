/** What stands about 城隍廟: the oldest street of the town, a willow with blue lanterns in it, rickshaws, and poles that show the way home. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { bulbs, house, lantern, moulding, paints, posts, script, shophouse } from "../../street.ts";
import { flowing } from "../../prince.ts";

const FRONT = 1.5, cloth = (c: string): Mat => ({ c, t: T.canvas, r: 0.85, s: 0.2 }), lit = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.3, g }), glazed = (c: string): Mat => ({ c, t: T.marble, r: 0.22, s: 0.2 });
const SLATE = "#2d4a4a", MOON = lit("#a9d4ff", 1.35);

/** 藥材行: herbs and roots, in a chest that has a drawer for every illness, and one for heartache. */
const herbalist: Model = {
  mats: { ...house({ c: "#6f7f8c", t: T.brick, r: 0.85, s: 0.3 }, { c: "#cfd2cf", t: T.plaster, r: 0.8, s: 0.3 }, SLATE, "green", "bamboo"), drawer: lit("#a85c28", 0.32), chest: { c: "#8a4f2a", t: T.wood, r: 0.45, s: 0.4 }, brass: { c: "#ffd27a", t: T.metal, r: 0.3, m: 0.6 }, jar: glazed("#3d6fae"), herb: { c: "#7f9a4a", t: T.leaf, r: 0.8, s: 0.4 }, root: { c: "#c98f52", t: T.wood, r: 0.8, s: 0.6 }, glow: lit("#ffb050", 1.1), moon: MOON },
  build(k) {
    k.at(0, shophouse(k, { wall: "wall", trim: "trim", sign: "green", name: "草", board: "green", ink: "bamboo", arches: 1, windows: 2, floors: 1, tall: 2.6, round: false }), 0, () => {
      posts(k, 0.5, "trim");
      // A gourd over the door has meant a doctor for two thousand years.
      k.at(0, 0, FRONT - 0.12, () => {
        k.prism([[-1.5, 0], [1.5, 0], [1.5, 0.35], [0.95, 0.55], [0.7, 1.0], [-0.7, 1.0], [-0.95, 0.55], [-1.5, 0.35]], 0.26, { m: "wall", b: 0.02 });
        k.at(0, 0.98, 0, () => k.box(1.6, 0.12, 0.4, { m: "trim", b: 0.03 }));
        k.at(0, 0.12, 0.2, () => (k.lathe([[0, 0], [0.24, 0.05], [0.33, 0.24], [0.26, 0.42], [0.13, 0.52], [0.2, 0.66], [0.15, 0.82], [0.05, 0.9], [0.05, 1.02], [0, 1.04]], 16, { m: "gold" }), k.at(0, 0.5, 0, () => k.hoop(0.16, 0.045, { m: "red", seg: 14, sides: 5 }))));
      });
    });
    // The chest stands under the arcade where everybody can see how much there is to be cured.
    k.at(0, 0.12, 0.62, () => {
      k.box(2.7, 1.72, 0.42, { m: "chest", b: 0.03 });
      for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) k.at(-1.18 + i * 0.295, 0.13 + j * 0.3, 0.21, () => (k.box(0.262, 0.262, 0.04, { m: (i * 3 + j * 5) % 11 === 4 ? "glow" : "drawer", b: 0 }), k.at(0, 0.1, 0.02, () => k.box(0.07, 0.05, 0.04, { m: "brass", b: 0 }))));
      k.at(0, 1.72, 0, () => (k.box(2.84, 0.08, 0.52, { m: "chest", b: 0.02 }), k.row(7, 2.3, (i) => k.at(0, 0.08, 0.05, () => (k.lathe([[0.09, 0], [0.14, 0.09], [0.13, 0.2], [0.08, 0.26]], 10, { m: i % 2 ? "jar" : "trim" }), k.at(0, 0.26, 0, () => k.lathe([[0.09, 0], [0.06, 0.05], [0, 0.07]], 8, { m: "red" })))))));
    });
    k.pair((s) => k.at(1.72, 0.12, 1.5, () => {
      // Baskets of roots and leaves on the pavement.
      k.lathe([[0.26, 0], [0.34, 0.24], [0.3, 0.24]], 14, { m: "bamboo" });
      for (let i = 0; i < 9; i++) k.at(Math.cos(i * 2.4) * 0.09 * Math.sqrt(i), 0.2, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i), () => k.turn(k.jitter(40), i * 70, 0, () => k.lathe([[0.03, 0], [0.055, 0.07], [0, 0.2]], 6, { m: s > 0 ? "root" : "herb" })));
      k.at(0, 0, -0.02, () => k.at(0.3, 0, 0.42, () => (k.lathe([[0.2, 0], [0.26, 0.2], [0.23, 0.2]], 12, { m: "bamboo" }), k.at(0, 0.12, 0, () => k.leaves(0.14, 12, { m: s > 0 ? "herb" : "root", size: 0.12 })))));
    }));
    k.pair(() => k.at(0.95, 2.6, FRONT + 0.32, () => lantern(k, 0.24, { drop: 0.06, seg: 10, m: "moon" })));
  },
};

/** A horse of paper on a frame of bamboo, for a rider who weighs nothing. It faces +x. */
function paperHorse(k: Kit, m: string, mane: string) {
  k.at(0, 0.42, 0, () => k.scale(1.55, 1, 0.9, () => k.ball(0.17, 12, { m })));
  k.at(-0.02, 0.62, 0, () => (k.box(0.24, 0.1, 0.32, { m: "gold", b: 0.03 }), k.at(0, -0.12, 0, () => k.box(0.2, 0.18, 0.34, { m: mane, b: 0.03 }))));
  k.tube(flowing([[0.18, 0.62, 0], [0.32, 0.78, 0], [0.36, 0.98, 0]], 2), 0.1, { m, sides: 8, r2: 0.085 });
  k.at(0.4, 0.92, 0, () => (k.turn(0, 0, -62, () => k.lathe([[0.06, -0.06], [0.1, 0.02], [0.075, 0.18], [0.05, 0.26], [0, 0.28]], 9, { m })), k.pair(() => k.at(-0.04, 0.09, 0, () => k.lathe([[0.035, 0], [0, 0.12]], 5, { m })))));
  for (let i = 0; i < 5; i++) k.at(0.13 + i * 0.045, 0.72 + i * 0.075, 0, () => k.ball(0.055, 6, { m: mane }));
  k.tube(flowing([[-0.24, 0.62, 0], [-0.38, 0.66, 0], [-0.44, 0.46, 0], [-0.4, 0.3, 0]], 2), 0.05, { m: mane, sides: 6, r2: 0.02, soft: true });
  for (const [x, z] of [[0.16, 0.09], [0.16, -0.09], [-0.17, 0.09], [-0.17, -0.09]] as const) k.at(x, 0, z, () => (k.lathe([[0.05, 0.07], [0.055, 0.48]], 7, { m }), k.lathe([[0.066, 0], [0.056, 0.08]], 7, { m: "gold" })));
}
/** 紙紮店: whatever anybody could wish for, folded out of paper. */
const paperShop: Model = {
  mats: { ...house({ c: "#a35a42", t: T.brick, r: 0.85, s: 0.3 }, { c: "#dcd6c8", t: T.plaster, r: 0.8, s: 0.3 }, SLATE, "bamboo"), white: cloth("#f6f2ec"), rose: cloth("#ff7fa6"), azure: cloth("#4f9df0"), sun: cloth("#ffc93a"), mint: cloth("#44c08e"), lampA: lit("#ff6f9c", 0.9), lampB: lit("#ffc04a", 1.1), lampC: lit("#6fd0ff", 1) },
  build(k) {
    k.at(0, shophouse(k, { wall: "wall", trim: "trim", sign: "azure", name: "紙", board: "red", ink: "sun", arches: 2, windows: 3, floors: 1, tall: 2.45, round: true }), 0, () => {
      posts(k, 0.55, "trim");
      k.at(0, 0, FRONT - 0.12, () => {
        k.box(2.7, 0.62, 0.24, { m: "wall", b: 0 });
        k.at(0, 0.6, 0, () => moulding(k, 2.8, "trim", 0.18, false));
        // A crane of paper has settled on the roof.
        k.at(0, 0.8, 0.1, () => k.scale(1.5, 1.5, 1.5, () => k.turn(0, -34, 0, () => {
          k.prism([[-0.34, 0.1], [0, 0], [0.3, 0.1], [0, 0.24]], 0.16, { m: "white", b: 0.01 });
          k.prism([[0.2, 0.08], [0.32, 0.1], [0.56, 0.52], [0.5, 0.54]], 0.05, { m: "white", b: 0 });
          k.prism([[0.5, 0.54], [0.55, 0.5], [0.76, 0.42]], 0.05, { m: "rose", b: 0 });
          k.prism([[-0.3, 0.14], [-0.24, 0.06], [-0.66, 0.34]], 0.05, { m: "white", b: 0 });
          for (const s of [1, -1]) k.at(0, 0.18, s * 0.05, () => k.turn(s * 40, 0, 0, () => k.prism([[-0.2, 0], [0.2, 0], [0.02, 0.3], [-0.14, 0.72], [-0.16, 0.3]], 0.03, { m: s > 0 ? "white" : "azure", b: 0 })));
        })));
      });
    });
    k.at(-1.18, 0.12, 1.62, () => k.turn(0, -20, 0, () => k.scale(1.1, 1.1, 1.1, () => paperHorse(k, "white", "rose"))));
    k.at(1.22, 0.12, 1.55, () => k.turn(0, 200, 0, () => k.scale(0.95, 0.95, 0.95, () => paperHorse(k, "sun", "azure"))));
    // Lanterns in every shape there is: melon, star, lotus.
    for (const [i, [x, y, r, m]] of ([[-1.85, 2.45, 0.2, "lampA"], [-1.15, 2.3, 0.23, "lampB"], [-0.5, 2.5, 0.18, "lampC"], [0.5, 2.4, 0.21, "lampA"], [1.15, 2.55, 0.18, "lampC"], [1.75, 2.35, 0.22, "lampB"]] as const).entries()) k.at(x, y, FRONT + 0.32, () => {
      if (i % 3 === 1) { k.tube([[0, 0.35, 0], [0, 0, 0]], 0.014, { m: "gold", sides: 4 }); k.at(0, -r, 0, () => k.prism(Array.from({ length: 10 }, (_, j) => { const a = Math.PI / 2 + (j / 10) * Math.PI * 2, d = j % 2 ? r * 0.55 : r * 1.25; return [Math.cos(a) * d, Math.sin(a) * d] as const; }), 0.13, { m, b: 0.03 })); }
      else if (i % 3 === 2) { k.tube([[0, 0.35, 0], [0, 0, 0]], 0.014, { m: "gold", sides: 4 }); k.at(0, -r * 1.3, 0, () => { k.ball(r * 0.6, 8, { m: "lampB" }); k.around(7, r * 0.34, () => k.turn(38, 0, 0, () => k.scale(1, 1, 0.45, () => k.lathe([[0.02, 0], [r * 0.42, r * 0.5], [0, r * 1.25]], 7, { m })))); }); }
      else lantern(k, r, { drop: 0.05, seg: 10, m });
    });
    // Pinwheels in a tub.
    k.at(0.02, 0.12, 1.75, () => { k.lathe([[0.17, 0], [0.22, 0.3], [0.19, 0.3]], 12, { m: "bamboo" }); for (const [i, a] of [-26, -9, 9, 26].entries()) k.at(0, 0.15, 0, () => k.turn(6, 0, a, () => { k.box(0.02, 0.85, 0.02, { m: "bamboo", b: 0 }); k.at(0, 0.85, 0.03, () => { for (let j = 0; j < 6; j++) k.turn(0, 0, j * 60, () => k.prism([[0, 0], [0.09, 0.1], [0.02, 0.19]], 0.016, { m: j % 2 ? "white" : (["rose", "azure", "mint", "sun"] as const)[i]!, b: 0 })); }); })); });
  },
};

/** 麵攤: noodles for those who are still up, out of a cart with a little roof of its own and a cloud of steam. */
const noodles: Model = {
  mats: { ...house({ c: "#8a7a66", t: T.plaster, r: 0.85, s: 0.3 }, { c: "#d9cdb4", t: T.plaster, r: 0.8, s: 0.3 }, SLATE, "bamboo", "steel", "bulb"), indigo: cloth("#27408f"), white: cloth("#f4efe2"), broth: lit("#ffa53a", 0.7), leek: glazed("#5fb04a"), egg: glazed("#ffd98a"), bowl: glazed("#e8eef6"), moon: MOON },
  build(k) {
    k.at(0, shophouse(k, { wall: "wall", trim: "trim", sign: "red", name: "夜", board: "indigo", ink: "bamboo", arches: 3, windows: 2, floors: 1, tall: 2.3, round: false }), 0, () => {
      posts(k, 0.42, "trim");
      // A bowl on the roof as large as a bath, with chopsticks in it.
      k.at(0, 0, FRONT - 0.5, () => {
        k.box(1.7, 0.4, 0.8, { m: "wall", b: 0.02 });
        k.at(0, 0.38, 0, () => {
          k.lathe([[0.3, 0], [0.32, 0.08], [0.26, 0.14], [0.62, 0.42], [0.76, 0.72], [0.7, 0.72]], 26, { m: "bowl" });
          for (const y of [0.5, 0.62]) k.at(0, y, 0, () => k.hoop(0.66 + (y - 0.5) * 0.5, 0.022, { m: "indigo", seg: 26, sides: 4 }));
          k.at(0, 0.62, 0, () => k.drum(0.69, 0.03, 26, { m: "broth", b: 0 }));
          for (let i = 0; i < 9; i++) k.at(-0.42 + i * 0.105, 0.66, 0.1, () => k.tube(flowing([[0, 0, -0.45 + Math.abs(i - 4) * 0.07], [0.04, 0.1, -0.1], [-0.03, 0.08, 0.2], [0.03, 0.02, 0.45 - Math.abs(i - 4) * 0.07]], 2), 0.042, { m: "white", sides: 5 }));
          k.at(-0.34, 0.68, 0.32, () => k.turn(-24, 0, 12, () => (k.scale(1, 1, 0.6, () => k.ball(0.17, 12, { m: "white" })), k.at(0, 0.09, 0.07, () => k.scale(1, 1, 0.6, () => k.ball(0.09, 10, { m: "egg" }))))));
          for (let i = 0; i < 7; i++) k.at(0.24 + Math.cos(i * 2.4) * 0.14, 0.72 + (i % 3) * 0.03, 0.28 + Math.sin(i * 2.4) * 0.12, () => k.turn(k.jitter(40), 0, k.jitter(40), () => k.hoop(0.045, 0.016, { m: "leek", seg: 8, sides: 4 })));
          for (const x of [0.3, 0.42]) k.tube([[x, 0.6, -0.1], [x + 0.55, 1.75, -0.2]], 0.034, { m: "red", sides: 6, r2: 0.024 });
        });
      });
    });
    // The cart, with a curtain in five pieces.
    k.at(0, 0.12, 1.75, () => {
      k.box(2.5, 0.66, 0.72, { m: "timber", b: 0.03 });
      k.at(0, 0.66, 0, () => k.box(2.66, 0.08, 0.86, { m: "bamboo", b: 0.02 }));
      k.pair(() => (k.at(0.98, 0.17, 0.37, () => k.turn(90, 0, 0, () => (k.hoop(0.25, 0.035, { m: "iron", seg: 18, sides: 5 }), k.around(6, 0, () => k.at(0, -0.015, 0.12, () => k.box(0.025, 0.03, 0.24, { m: "timber", b: 0 })))))), k.at(1.22, 0.7, -0.34, () => k.box(0.08, 1.4, 0.08, { m: "timber", b: 0.01 })), k.at(1.22, 0.7, 0.34, () => k.box(0.08, 1.24, 0.08, { m: "timber", b: 0.01 }))));
      k.at(0, 2.08, -0.44, () => k.turn(11, 0, 0, () => k.row(13, 2.55, (i) => k.at(0, 0, 0.5, () => k.box(0.216, 0.05, 1.12, { m: i % 2 ? "white" : "indigo", b: 0 })))));
      k.at(0, 1.42, 0.42, () => k.row(5, 2.0, (i) => (k.box(0.47, 0.46, 0.025, { m: "indigo", b: 0 }), k.at(0, 0.22, 0.02, () => (i % 2 ? k.turn(90, 0, 0, () => k.drum(0.13, 0.012, 14, { m: "white", b: 0 })) : script(k, i === 2 ? "夜" : "米", 0.3, "white", { bold: 0.12 }))))));
      bulbs(k, Array.from({ length: 7 }, (_, i): V3 => [-1.1 + i * 0.367, 1.36, 0.36]), 0.05);
      // Two pots on the fire, bowls in stacks.
      for (const x of [-0.72, -0.12]) k.at(x, 0.74, 0.02, () => (k.lathe([[0.24, 0], [0.26, 0.24], [0.23, 0.24]], 16, { m: "steel" }), k.at(0, 0.19, 0, () => k.drum(0.235, 0.02, 16, { m: "broth", b: 0 })), k.at(0.05, 0.16, 0.02, () => k.turn(0, 0, -28, () => (k.lathe([[0.05, 0], [0.11, 0.08], [0.1, 0.08]], 9, { m: "bamboo" }), k.tube([[0, 0.05, 0], [0.02, 0.42, 0]], 0.014, { m: "bamboo", sides: 4 }))))));
      for (const [x, n] of [[0.42, 4], [0.76, 6], [1.06, 3]] as const) k.at(x, 0.74, 0.14, () => { for (let i = 0; i < n; i++) k.at(0, i * 0.055, 0, () => k.lathe([[0.06, 0], [0.14, 0.085], [0.125, 0.085]], 11, { m: i % 2 ? "bowl" : "white" })); });
    });
    // Low stools for tired people.
    k.row(4, 3.3, () => k.at(0, 0.12, 2.42, () => (k.drum(0.17, 0.06, 12, { m: "red" }), k.at(0, 0.24, 0, () => k.drum(0.2, 0.07, 14, { m: "red", b: 0.02 })), k.drum(0.05, 0.26, 7, { m: "iron" }))));
    k.at(-2.05, 2.55, FRONT + 0.32, () => lantern(k, 0.22, { drop: 0.06, seg: 10, m: "moon" }));
  },
};
export const street: readonly [Model, Model, Model] = [herbalist, paperShop, noodles];

/** Where the boughs of the willow end, before they let everything hang. */
const BOUGHS: readonly V3[] = [[1.9, 4.4, 0.5], [-1.9, 4.5, 0.4], [0.5, 4.9, 1.6], [-0.9, 4.3, 1.7], [1.2, 4.6, -1.2], [-1.2, 4.8, -1.1], [0.1, 5.4, 0.1]];
/** 柳樹: an old willow whose hair hangs down to the bench, with blue lights in it for whoever has lost his way. */
export const willow: Model = {
  mats: { ...paints("granite", "gold"), pale: { c: "#b4bac4", t: T.plaster, r: 0.8, s: 0.4 }, bark: { c: "#6a5f60", t: T.wood, r: 0.9, s: 0.22 }, soil: { c: "#3a332e", t: T.dark, r: 0.95, s: 0.5 }, leafA: { c: "#7fb86a", t: T.leaf, r: 0.6, s: 0.3 }, leafB: { c: "#4f9a7e", t: T.leaf, r: 0.6, s: 0.3 }, moon: MOON, blue: lit("#4fb4ff", 1.3), ribbon: cloth("#e0362e") },
  build(k) {
    k.drum(1.3, 0.3, 26, { m: "soil", b: 0 });
    k.around(16, 1.36, (i) => k.box(0.5, 0.36, 0.2, { m: i % 2 ? "granite" : "pale", b: 0.02 }));
    k.at(0, 0.36, 0, () => k.around(16, 1.46, () => k.box(0.6, 0.12, 0.52, { m: "pale", b: 0.03 }), 11));
    // A trunk that has leaned on the wind for three hundred years.
    k.tube(flowing([[0.1, 0.1, 0], [-0.1, 0.9, 0.05], [0.1, 1.8, 0], [0, 2.7, 0.05], [0.05, 3.4, 0.05]], 3), 0.5, { m: "bark", sides: 12, r2: 0.3 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; k.tube(flowing([[Math.cos(a) * 0.95, 0.24, Math.sin(a) * 0.95], [Math.cos(a) * 0.52, 0.5, Math.sin(a) * 0.52], [Math.cos(a + 0.4) * 0.36, 1.4, Math.sin(a + 0.4) * 0.36]], 2), 0.12, { m: "bark", sides: 7, r2: 0.16 }); }
    for (const [x, y, z] of BOUGHS) k.tube(flowing([[0, 2.9, 0], [x * 0.3, 3.7, z * 0.3], [x * 0.7, y * 0.98, z * 0.7], [x, y, z]], 2), 0.22, { m: "bark", sides: 7, r2: 0.07 });
    for (const [i, [x, y, z]] of BOUGHS.entries()) k.at(x * 0.86, y - 0.35, z * 0.86, () => k.leaves(0.72, 60, { m: i % 2 ? "leafA" : "leafB", size: 0.34, squash: 0.62 }));
    // Its strands: each a thread with a few long leaves, swept a little to one side.
    for (let i = 0; i < 76; i++) {
      const a = i * 2.39996, r = 0.9 + 1.65 * Math.sqrt((i + 0.5) / 76), top = 4.95 - (r - 0.9) * 0.42 + k.jitter(0.12), foot = Math.max(1.7, top - 1.7 - k.rand() * 1.5 - (Math.sin(a) < 0 ? 0.4 : 0)), m = i % 3 ? "leafA" : "leafB", sway = 0.16 + k.rand() * 0.12;
      // It leaves the crown outwards, bends, and falls.
      const at = (t: number): V3 => { const q = r * (0.6 + 0.4 * Math.min(1, t * 3.4) ** 0.6), y = t < 0.28 ? top + 0.12 - (t / 0.28 - 0.45) ** 2 * 0.4 : top + (foot - top) * ((t - 0.28) / 0.72); return [Math.cos(a) * q + sway * t * t, y, Math.sin(a) * q]; };
      k.tube([0, 0.14, 0.28, 0.6, 1].map(at), 0.03, { m, sides: 3, r2: 0.008 });
      for (let j = 0; j < 4; j++) k.at(...at(0.4 + j * 0.19), () => k.turn(0, a * 57 + j * 90, j % 2 ? 152 : -152, () => k.prism([[0, 0], [0.055, 0.12], [0, 0.34], [-0.055, 0.12]], 0.006, { m, b: 0 })));
    }
    k.at(0.02, 1.35, 0.03, () => { for (const y of [0, 0.13]) k.at(0, y, 0, () => k.lathe([[0.47, 0], [0.5, 0.06], [0.47, 0.12]], 16, { m: "ribbon" })); k.at(0.1, 0.12, 0.48, () => (k.scale(1, 1, 0.6, () => k.at(0, -0.1, 0, () => k.ball(0.1, 8, { m: "ribbon" }))), k.pair(() => k.at(0.1, -0.55, 0.03, () => k.turn(0, 0, 9, () => k.box(0.11, 0.55, 0.02, { m: "ribbon", b: 0 })))))); });
    for (const [i, [x, y, z]] of ([[1.7, 3.5, 1.1], [-1.7, 3.3, 1.2], [0.2, 3.75, 2.1], [2.3, 3.3, -0.3], [-2.3, 3.55, -0.2], [0.9, 2.85, 1.7]] as const).entries()) k.at(x, y + 0.5, z, () => lantern(k, 0.23, { drop: 0.5, seg: 10, m: i % 2 ? "moon" : "blue" }));
  },
};

/** 人力車: a rickshaw with its hood half up and its lamp lit, waiting for somebody who has danced too long. It faces +x. */
export const rickshaw: Model = {
  mats: { ...paints("gold", "red", "timber"), black: { c: "#23222c", t: T.dark, r: 0.25, s: 0.3 }, hood: cloth("#2b3a7c"), seat: cloth("#d8362e"), steel: { c: "#c6ccd8", t: T.metal, r: 0.3, m: 0.7 }, lamp: lit("#8fd0ff", 2) },
  scale: 1.6,
  build(k) {
    k.pair(() => k.at(0, 0.4, 0, () => k.turn(0, 90, 0, () => k.at(0.42, 0, 0, () => k.turn(0, 90, 0, () => k.turn(90, 0, 0, () => {
      k.hoop(0.37, 0.03, { m: "black", seg: 26, sides: 6 });
      k.hoop(0.335, 0.014, { m: "gold", seg: 26, sides: 4 });
      k.at(0, -0.05, 0, () => k.drum(0.06, 0.1, 10, { m: "gold" }));
      k.around(10, 0, () => k.at(0, -0.008, 0.18, () => k.box(0.014, 0.016, 0.31, { m: "steel", b: 0 })));
    }))))));
    k.tube([[0, 0.4, -0.42], [0, 0.4, 0.42]], 0.025, { m: "steel", sides: 6 });
    // The box, its cushions, and a step for the feet.
    k.at(-0.02, 0.46, 0, () => {
      k.box(0.6, 0.26, 0.62, { m: "black", b: 0.06 });
      k.at(0, 0.05, 0.312, () => k.box(0.44, 0.03, 0.01, { m: "gold", b: 0 }));
      k.at(0, 0.24, 0, () => k.box(0.5, 0.1, 0.54, { m: "seat", b: 0.04 }));
      k.at(-0.25, 0.24, 0, () => k.turn(0, 0, 12, () => k.box(0.12, 0.46, 0.56, { m: "seat", b: 0.05 })));
      for (const z of [0.31, -0.31]) k.tube([[-0.28, 0.46, z], [0.05, 0.48, z], [0.24, 0.42, z], [0.26, 0.24, z]], 0.032, { m: "gold", sides: 6 });
      k.at(0.4, -0.18, 0, () => k.box(0.32, 0.05, 0.5, { m: "timber", b: 0.02 }));
    });
    // Ribs of the hood, like those of an umbrella.
    k.at(-0.2, 0.92, 0, () => {
      for (let i = 0; i < 5; i++) { const a = 118 - i * 29, b = a - 31, at = (q: number, z: number, r: number): V3 => [Math.cos((q * Math.PI) / 180) * r, Math.sin((q * Math.PI) / 180) * r, z]; k.at(0, 0, 0, () => { const c = (a + b) / 2, [x, y] = at(c, 0, 0.44); k.at(x, y, 0, () => k.turn(0, 0, c - 90, () => k.box(0.25, 0.03, 0.66, { m: "hood", b: 0.012 }))); for (const z of [0.33, -0.33]) k.at(0, 0, z, () => k.prism([[0, 0], [Math.cos((b * Math.PI) / 180) * 0.45, Math.sin((b * Math.PI) / 180) * 0.45], [Math.cos((a * Math.PI) / 180) * 0.45, Math.sin((a * Math.PI) / 180) * 0.45]], 0.02, { m: "hood", b: 0 })); k.tube([at(b, 0.35, 0.02), at(b, 0.35, 0.47), at(b, -0.35, 0.47), at(b, -0.35, 0.02)], 0.014, { m: "gold", sides: 4 }); }); }
    });
    // Shafts, whose crossbar rests on the ground.
    for (const z of [0.27, -0.27]) k.tube(flowing([[-0.3, 0.45, z], [0.3, 0.42, z], [0.8, 0.34, z], [1.22, 0.1, z]], 2), 0.026, { m: "red", sides: 6 });
    k.tube([[1.21, 0.1, -0.3], [1.21, 0.1, 0.3]], 0.03, { m: "gold", sides: 6 });
    k.at(0.34, 0.5, 0.36, () => (k.lathe([[0.03, 0], [0.065, 0.03], [0.065, 0.14], [0.03, 0.17]], 9, { m: "lamp" }), k.at(0, 0.17, 0, () => k.lathe([[0.08, 0], [0.03, 0.05], [0, 0.06]], 9, { m: "gold" })), k.tube([[0, 0.02, 0], [-0.06, -0.02, -0.06]], 0.016, { m: "gold", sides: 4 })));
  },
};

/** 城隍燈: a mast with a small roof, and a lantern as tall as a man that says whose streets these are at night. */
const mast: Model = {
  mats: { ...paints("gold", "granite", "paper"), black: { c: "#1d1a24", t: T.dark, r: 0.2, s: 0.2 }, ink: { c: "#2a0f12", t: T.dark, r: 0.6 }, tile: { c: "#1f5a4c", t: T.tile, r: 0.28, s: 0.16 }, silver: { c: "#c3d0e6", t: T.metal, r: 0.32, m: 0.6, s: 0.3 }, moon: MOON },
  parts: { lamp: { at: [0, 5.1, 0.62], axis: [0, 0, 1], swing: 0.3 } },
  build(k) {
    k.lathe([[0.5, 0], [0.5, 0.16], [0.38, 0.24], [0.4, 0.46], [0.28, 0.54], [0, 0.54]], 8, { m: "granite", from: 22.5 });
    k.at(0, 0.5, 0, () => k.lathe([[0.15, 0], [0.12, 0.2], [0.1, 5.3]], 12, { m: "black" }));
    // A thread of silver winds up it.
    k.tube(Array.from({ length: 61 }, (_, i): V3 => { const a = i * 0.62; return [Math.cos(a) * 0.125, 0.7 + i * 0.072, Math.sin(a) * 0.125]; }), 0.026, { m: "silver", sides: 5 });
    k.tube(flowing([[0, 4.9, 0], [0, 5.25, 0.25], [0, 5.35, 0.55], [0, 5.12, 0.64]], 3), 0.05, { m: "gold", sides: 7 });
    k.at(0, 5.72, 0.1, () => {
      for (const s of [1, -1]) k.turn(0, s > 0 ? 0 : 180, 0, () => k.row(7, 1.02, (i) => k.tube([[0, 0.32, 0], [0, 0.14, 0.24], [0, 0.05 + Math.abs(i - 3) ** 2 * 0.012, 0.52]], 0.088, { m: "tile", sides: 6 })));
      k.tube([[-0.72, 0.5, 0], [-0.5, 0.36, 0], [0, 0.34, 0], [0.5, 0.36, 0], [0.72, 0.5, 0]], 0.075, { m: "gold", sides: 7 });
    });
    k.moving("lamp", () => k.at(0, 5.1, 0.62, () => {
      k.tube([[0, 0, 0], [0, -0.3, 0]], 0.025, { m: "gold", sides: 5 });
      k.at(0, -2.08, 0, () => {
        k.lathe([[0.3, 0], [0.42, 0.14], [0.46, 0.5], [0.46, 1.2], [0.42, 1.56], [0.3, 1.7]], 22, { m: "paper" });
        for (const y of [-0.1, 1.68]) k.at(0, y, 0, () => k.lathe([[0, 0], [0.32, 0], [0.35, 0.06], [0.32, 0.13], [0, 0.13]], 16, { m: "gold" }));
        for (const y of [0.16, 1.54]) k.at(0, y, 0, () => k.hoop(0.43, 0.018, { m: "gold", seg: 22, sides: 4 }));
        for (const a of [0, 180]) k.turn(0, a, 0, () => k.at(0, 0.85, 0.455, () => script(k, "城隍", 0.54, "ink", { down: true, gap: 1.16, bold: 0.12 })));
        k.at(0, -0.42, 0, () => k.lathe([[0.1, 0], [0.07, 0.2], [0.03, 0.34]], 8, { m: "gold" }));
      });
    }));
    k.pair(() => (k.tube([[0, 3.05, 0], [0.42, 3.15, 0]], 0.035, { m: "gold", sides: 5 }), k.at(0.44, 3.17, 0, () => lantern(k, 0.17, { drop: 0.06, seg: 11, m: "moon" }))));
  },
};
/** 金爐: a pagoda in which wishes written on paper are sent up with the smoke. */
const furnace: Model = {
  mats: { ...paints("gold", "granite", "bulb"), wall: { c: "#5b6476", t: T.brick, r: 0.85, s: 0.2 }, pale: { c: "#b4bac4", t: T.plaster, r: 0.8, s: 0.4 }, tile: { c: "#1f5a4c", t: T.tile, r: 0.28, s: 0.16 }, coral: { c: "#d43a38", t: T.marble, r: 0.3, s: 0.4 }, ember: lit("#ff7a28", 1.5), fire: lit("#ff9a30", 4), warm: lit("#ffb050", 1) },
  build(k) {
    k.lathe([[1.1, 0], [1.1, 0.2], [0.96, 0.26], [0.96, 0.44], [1.04, 0.5], [0, 0.5]], 6, { m: "granite" });
    for (const [i, [y, r, h]] of ([[0.5, 0.78, 1.5], [2.3, 0.6, 1.05], [3.6, 0.44, 0.8]] as const).entries()) k.at(0, y, 0, () => {
      k.lathe([[r, 0], [r, h], [0, h]], 6, { m: "wall" });
      k.around(6, r, () => k.box(0.13, h, 0.13, { m: "pale", b: 0.02 }), 0);
      k.around(6, r * 0.866, (j) => k.at(0, h * 0.26, 0, () => {
        if (!i && !j) { k.box(0.52, 0.72, 0.1, { m: "gold", b: 0.03 }); k.at(0, 0.06, 0.03, () => k.box(0.4, 0.58, 0.08, { m: "ember", b: 0 })); k.row(3, 0.24, (q) => k.at(0, 0.06, 0.08, () => k.lathe([[0.07, 0], [0.08, 0.1], [0, q === 1 ? 0.42 : 0.3]], 6, { m: "fire" }))); }
        else k.turn(90, 0, 0, () => k.at(0, 0, -h * 0.24, () => (k.drum(r * 0.27, 0.05, 14, { m: "warm", b: 0 }), k.hoop(r * 0.29, 0.03, { m: "gold", seg: 14, sides: 4 }))));
      }), 30);
      // Six ribs of tiles whose ends are swung up, and a bell of light at each.
      k.at(0, h, 0, () => {
        k.lathe([[r * 1.5, 0.12], [r * 1.18, 0.1], [r * 0.7, 0.34], [r * 0.5, 0.5], [0, 0.5]], 6, { m: "tile" });
        k.around(6, 0, () => k.tube([[0, 0.5, r * 0.5], [0, 0.36, r * 0.75], [0, 0.17, r * 1.2], [0, 0.18, r * 1.5], [0, 0.34, r * 1.68]], 0.05, { m: "coral", sides: 6, r2: 0.025, soft: true }));
        k.around(6, r * 1.46, () => k.at(0, -0.04, 0, () => k.ball(0.055, 7, { m: "bulb" })));
      });
    });
    k.at(0, 4.86, 0, () => k.lathe([[0.2, 0], [0.24, 0.08], [0.1, 0.16], [0.2, 0.32], [0.1, 0.46], [0.13, 0.56], [0, 0.9]], 12, { m: "gold" }));
  },
};
export const more: Record<string, Model> = { mast, furnace };
