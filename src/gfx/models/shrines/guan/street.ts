/** The street that climbs the hill: a house for tea, a smith who still makes swords, and an inn for those who came too far to go home. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { bulbs, lantern, paints, script, slack, urn } from "../../street.ts";

const W = 5, FRONT = 1.5, FOOT = 0.42;

/** An eave of dark tiles, `w` wide, that reaches `run` towards the street and falls `drop`. */
function eave(k: Kit, w: number, run: number, drop: number, rows: number) {
  const n = Math.round(w / 0.25), at = (v: number): readonly [number, number] => [-drop * v * (1.3 - 0.3 * v), run * v];
  for (let j = 0; j < rows; j++) {
    const [y0, z0] = at(j / rows), [y1, z1] = at((j + 1) / rows), long = Math.hypot(y1 - y0, z1 - z0);
    k.at(0, (y0 + y1) / 2 - 0.05, (z0 + z1) / 2, () => k.turn((Math.atan2(y0 - y1, z1 - z0) * 180) / Math.PI, 0, 0, () => k.box(w, 0.06, long * 1.08, { m: "roof", b: 0 })));
    k.row(n + 1, w - 0.08, () => k.tube([[0, y0 + 0.03, z0], [0, y1 + 0.045, z1 + 0.03]], 0.066, { m: "roof", sides: 6, r2: 0.078 }));
  }
  const [y, z] = at(1);
  k.at(0, y, z, () => (k.at(0, -0.14, -0.05, () => k.box(w, 0.1, 0.07, { m: "wood", b: 0.01 })), k.row(Math.round(w / 0.5), w - 0.4, () => k.at(0, -0.13, -0.35, () => k.box(0.09, 0.09, 0.62, { m: "wood", b: 0 })))));
}
/** A roof with its ridge along the street and white gables. */
function gable(k: Kit, w: number, y: number, rise: number) {
  k.at(0, y + rise, -0.15, () => {
    eave(k, w + 0.1, 2.2, rise + 0.3, 5);
    k.at(0, -0.04, 0, () => k.turn(0, 180, 0, () => k.turn(28, 0, 0, () => k.at(0, -0.05, 0.75, () => k.box(w, 0.08, 1.6, { m: "roof", b: 0 })))));
    k.box(w + 0.16, 0.2, 0.24, { m: "roof", b: 0.03 });
    k.tube([[-w / 2 - 0.12, 0.24, 0], [w / 2 + 0.12, 0.24, 0]], 0.1, { m: "roof", sides: 7 });
    k.pair(() => k.tube([[w / 2 - 0.1, 0.22, 0], [w / 2 + 0.14, 0.3, 0], [w / 2 + 0.26, 0.52, 0]], 0.1, { m: "roof", sides: 6, r2: 0.03, soft: true }));
  });
  k.pair(() => k.at(w / 2 - 0.12, y, -0.15, () => k.turn(0, 90, 0, () => k.prism([[-1.35, 0], [1.6, 0], [0, rise]], 0.14, { m: "wall", b: 0 }))));
}
/** A footing of rough stone with steps cut into it, since nothing on this hill is level. */
function footing(k: Kit) {
  k.box(W, FOOT, 3, { m: "stone", b: 0.03 });
  k.at(0, 0, FRONT + 0.22, () => k.stairs(1.5, FOOT, 0.5, 3, { m: "stone", b: 0.02 }));
  k.pair(() => { for (let i = 0; i < 4; i++) k.at(1.05 + i * 0.4, 0.04 + (i % 2) * 0.17, FRONT, () => k.box(0.36, 0.16, 0.07, { m: "stone", b: 0.03 })); });
}
/** A frame of timber: posts and beams of one storey, with walls of plaster behind. */
function frame(k: Kit, y: number, h: number, bays: number) {
  k.at(0, y, 0, () => {
    k.at(0, 0, -0.35, () => k.box(W - 0.1, h, 2.3, { m: "wall", b: 0 }));
    k.row(bays + 1, W - 0.24, () => k.at(0, 0, FRONT - 0.2, () => k.box(0.2, h, 0.2, { m: "wood", b: 0.02 })));
    for (const v of [0, h - 0.18]) k.at(0, v, FRONT - 0.2, () => k.box(W - 0.05, 0.18, 0.22, { m: "wood", b: 0.02 }));
  });
}
/** A gallery to lean out of: a floor, a rail with a pattern of bars, posts up to the eaves. */
function gallery(k: Kit, y: number, h: number, bays: number) {
  k.at(0, y, FRONT + 0.22, () => {
    k.at(0, -0.12, -0.1, () => k.box(W, 0.12, 0.95, { m: "wood", b: 0.02 }));
    k.row(bays + 1, W - 0.16, () => (k.at(0, 0, 0.3, () => k.box(0.12, h, 0.12, { m: "rail", b: 0.015 })), k.at(0, -0.12, 0.2, () => k.turn(42, 0, 0, () => k.box(0.1, 0.1, 0.6, { m: "wood", b: 0 })))));
    for (const v of [0.08, 0.36, 0.62]) k.at(0, v, 0.3, () => k.box(W - 0.1, 0.06, 0.07, { m: "rail", b: 0.01 }));
    k.row(Math.round(W / 0.2), W - 0.3, (i) => k.at(0, i % 2 ? 0.1 : 0.36, 0.3, () => k.box(0.045, 0.27, 0.045, { m: "rail", b: 0 })));
  });
}
/** A board with a name on it, between two rails of gold. */
function board(k: Kit, name: string, w: number, h: number, m: string, down = false) {
  k.box(w, h, 0.12, { m: "gold", b: 0.03 });
  k.at(0, 0.05, 0.03, () => k.box(w - 0.1, h - 0.1, 0.11, { m, b: 0 }));
  k.at(0, h / 2, 0.1, () => script(k, name, down ? w * 0.72 : h * 0.72, "letters", { down, gap: down ? 1.2 : 1.25, bold: 0.095 }));
}
/** Lanterns in a row under an eave. */
const hung = (k: Kit, n: number, w: number, y: number, z: number, r: number) => k.at(0, y, z, () => k.row(n, w, () => lantern(k, r, { drop: 0.1, seg: 10 })));

const RAIL: Record<string, Mat> = { rail: { c: "#a8362a", t: T.wood, r: 0.45, s: 0.3 } };
/** Paints of a house: walls, timber and tiles of its own, then what all of them share. */
const house = (wall: string, wood: string, roof: string, more: Record<string, Mat>): Record<string, Mat> => ({
  wall: { c: wall, t: T.plaster, r: 0.85, s: 0.3 }, wood: { c: wood, t: T.wood, r: 0.6, s: 0.3 }, sash: { c: "#5a3322", t: T.wood, r: 0.6, s: 0.3 }, roof: { c: roof, t: T.tile, r: 0.5, s: 0.25 }, stone: { c: "#8b857a", t: T.stone, r: 0.85, s: 0.22 },
  ...paints("gold", "pane", "paper", "letters"), ...more,
});

/** 茶樓: three galleries one above the other, all of their windows lit, and a kettle as large as a child. */
const tea: Model = {
  mats: house("#c9a878", "#6a3a24", "#48525c", { ...RAIL, ...paints("green", "bronze", "iron", "timber") }),
  build(k) {
    footing(k);
    frame(k, FOOT, 2.35, 3);
    k.at(0, FOOT, FRONT - 0.32, () => {
      k.at(0, 0.02, 0, () => k.window(1.3, 1.95, { frame: "sash", bars: [4, 4], t: 0.07, sill: "stone" }));
      k.pair(() => k.at(1.6, 0.55, 0, () => k.window(1.25, 1.4, { frame: "sash", bars: [5, 4], t: 0.06, sill: "wood" })));
    });
    // The kettle, tins of tea, a bench for whoever has climbed enough.
    k.at(-1.65, FOOT, FRONT - 0.02, () => (k.box(1.1, 0.42, 0.42, { m: "timber", b: 0.03 }), k.row(4, 0.8, (i) => k.at(0, 0.42, 0, () => k.drum(0.1, 0.26, 10, { m: i % 2 ? "green" : "gold", b: 0.02 })))));
    k.at(1.6, FOOT, FRONT, () => {
      k.drum(0.3, 0.3, 12, { m: "iron", b: 0.03 });
      k.at(0, 0.3, 0, () => (k.lathe([[0.2, 0], [0.34, 0.12], [0.36, 0.28], [0.24, 0.46], [0.12, 0.5]], 18, { m: "bronze" }), k.lathe([[0.16, 0.49], [0.13, 0.54], [0.04, 0.57], [0.05, 0.63], [0, 0.65]], 12, { m: "gold" }), k.tube([[0.3, 0.16, 0], [0.46, 0.28, 0], [0.5, 0.46, 0]], 0.06, { m: "bronze", sides: 7, r2: 0.035 }), k.tube([[-0.24, 0.42, 0], [-0.2, 0.72, 0], [0.2, 0.72, 0], [0.24, 0.42, 0]], 0.025, { m: "iron", sides: 6 })));
    });
    k.at(0, 3.1, FRONT - 0.25, () => eave(k, W, 0.95, 0.4, 2));
    k.at(0, 2.3, FRONT + 0.84, () => board(k, "茶", 0.95, 0.72, "green"));
    for (const [i, y] of [3.1, 4.95].entries()) {
      frame(k, y, 1.85, 3);
      k.at(0, y + 0.24, FRONT - 0.32, () => k.row(3, 3.12, () => k.window(1.28, 1.3, { frame: "sash", bars: [4, 3], t: 0.06, sill: "wood" })));
      gallery(k, y + 0.06, 1.75, 3);
      hung(k, i ? 4 : 5, i ? 3.6 : 4.2, y + 1.72, FRONT + 0.62, 0.21);
    }
    gable(k, W, 6.8, 1.05);
  },
};

/** 刀舖: the forge stands open to the street, and what was iron this morning hangs on the wall. */
const smith: Model = {
  mats: house("#8a7a6c", "#4a2e22", "#3f3c42", { ...paints("steel", "iron", "timber", "red"), brick: { c: "#8a3a28", t: T.brick, r: 0.85, s: 0.3 }, ember: { c: "#ff5a18", t: T.glow, r: 0.4, g: 3.2 }, hot: { c: "#ffb03a", t: T.glow, r: 0.3, g: 4.2 }, soot: { c: "#2a2426", t: T.plaster, r: 0.9, s: 0.3 } }),
  build(k) {
    footing(k);
    k.at(0, FOOT, -0.75, () => k.box(W - 0.1, 2.75, 1.5, { m: "soot", b: 0 }));
    k.pair(() => k.at(W / 2 - 0.15, FOOT, 0.3, () => k.box(0.2, 2.75, 2.2, { m: "wall", b: 0 })));
    for (const x of [-2.35, 0.75, 2.35]) k.at(x, FOOT, FRONT - 0.15, () => k.box(0.22, 2.75, 0.22, { m: "wood", b: 0.02 }));
    k.at(0, FOOT + 2.45, FRONT - 0.15, () => k.box(W, 0.3, 0.28, { m: "wood", b: 0.03 }));
    // The hearth: brick, a mouth full of fire, a hood and a chimney over it.
    k.at(-1.1, FOOT, 0.35, () => {
      k.box(1.7, 0.85, 1.1, { m: "brick", b: 0.03 });
      k.at(0, 0.85, 0, () => (k.box(1.35, 0.06, 0.8, { m: "ember", b: 0 }), [[-0.4, 0.1, 0.17], [0, -0.05, 0.22], [0.38, 0.12, 0.16], [0.15, 0.22, 0.13], [-0.2, 0.25, 0.12]].forEach(([x, z, q], i) => k.at(x!, 0, z!, () => k.ball(q!, 7, { m: i % 2 ? "hot" : "ember" })))));
      k.at(0, 0.16, 0.56, () => k.box(0.6, 0.4, 0.04, { m: "ember", b: 0 }));
      k.at(0, 1.62, -0.1, () => k.lathe([[1.05, 0], [1.05, 0.12], [0.42, 0.95]], 4, { m: "brick", from: 45 }));
      k.at(0, 2.5, -0.3, () => (k.box(0.75, 3.2, 0.75, { m: "brick", b: 0.03 }), k.at(0, 3.2, 0, () => (k.box(0.95, 0.18, 0.95, { m: "stone", b: 0.03 }), k.at(0, 0.18, 0, () => k.box(0.5, 0.1, 0.5, { m: "ember", b: 0 }))))));
    });
    // The anvil with a blade on it that is not finished yet, and a trough.
    k.at(0.2, FOOT, 1.0, () => {
      k.drum(0.24, 0.42, 10, { m: "timber", b: 0.03 });
      k.at(0, 0.42, 0, () => (k.box(0.26, 0.14, 0.22, { m: "iron", b: 0.03 }), k.at(0.05, 0.14, 0, () => k.box(0.62, 0.15, 0.26, { m: "iron", b: 0.04 })), k.at(0.08, 0.3, 0, () => k.turn(0, 16, 0, () => (k.box(0.72, 0.035, 0.09, { m: "hot", b: 0 }), k.at(-0.5, 0, 0, () => k.box(0.3, 0.04, 0.05, { m: "iron", b: 0 })))))));
    });
    // Finished ones on the back wall and out in front.
    k.at(1.5, FOOT + 0.75, 0.03, () => k.row(5, 1.15, (i) => k.turn(0, 0, i % 2 ? 4 : -4, () => (k.at(0, 0.35, 0, () => k.box(0.085, 1.05, 0.03, { m: "steel", b: 0.01 })), k.at(0, 0.3, 0, () => k.box(0.24, 0.06, 0.07, { m: "gold", b: 0.02 })), k.at(0, 0.06, 0, () => k.drum(0.032, 0.25, 7, { m: "red" }))))));
    k.at(1.6, FOOT, 1.0, () => (k.drum(0.3, 0.55, 12, { m: "timber", b: 0.03 }), k.at(0, 0.2, 0, () => k.around(6, 0.12, (i) => k.turn(7, 0, 0, () => (k.drum(0.02, 1.15, 6, { m: i % 2 ? "timber" : "red" }), k.at(0, 1.15, 0, () => k.scale(1, 1, 0.35, () => k.lathe([[0.03, 0], [0.06, 0.08], [0, 0.3]], 6, { m: "steel" })))))))));
    k.at(0.2, FOOT + 2.05, FRONT + 0.8, () => board(k, "刀", 1.0, 0.8, "soot"));
    k.at(0, FOOT + 2.95, FRONT - 0.4, () => eave(k, W, 1.05, 0.42, 3));
    // A loft with one long window under the roof.
    frame(k, FOOT + 2.9, 1.5, 4);
    k.at(0, FOOT + 3.3, FRONT - 0.32, () => k.row(4, 3.5, () => k.window(0.9, 0.85, { frame: "sash", bars: [3, 3], t: 0.06, sill: "wood" })));
    gable(k, W, FOOT + 4.4, 0.95);
    k.pair(() => k.at(2.05, FOOT + 2.5, FRONT + 0.4, () => lantern(k, 0.26, { drop: 0.1, seg: 10 })));
  },
};

/** 客棧: rooms upstairs, wine downstairs, and more lanterns than guests. */
const inn: Model = {
  mats: house("#e0cfae", "#7a2f22", "#5a4038", { ...RAIL, ...paints("red", "crimson", "bulb"), curtain: { c: "#24407f", t: T.canvas, r: 0.85, s: 0.2 }, jar: { c: "#5a3a2a", t: T.plaster, r: 0.35, s: 0.4 } }),
  build(k) {
    footing(k);
    frame(k, FOOT, 2.5, 2);
    k.at(0, FOOT, FRONT - 0.32, () => k.pair(() => k.at(1.55, 0.55, 0, () => k.window(1.45, 1.45, { frame: "sash", bars: [5, 4], t: 0.06, sill: "wood" }))));
    k.at(0, FOOT, FRONT - 0.3, () => k.window(1.35, 2.1, { frame: "sash", bars: [2, 1], t: 0.07, sill: "stone" }));
    // Curtains one has to duck under.
    k.at(0, FOOT + 1.42, FRONT - 0.02, () => k.row(4, 1.05, (i) => k.turn(i % 2 ? 4 : -3, 0, 0, () => k.box(0.33, 0.72, 0.025, { m: "curtain", b: 0.01 }))));
    k.pair((side) => k.at(1.7, FOOT, FRONT - 0.02, () => { for (const [x, y, z] of [[-0.3, 0, 0], [0.08, 0, 0.03], [0.44, 0, 0], [-0.1, 0.44, 0], [0.26, 0.44, 0]] as const) if (side > 0 || !y) k.at(x, y, z, () => (k.lathe([[0.12, 0], [0.18, 0.14], [0.17, 0.3], [0.08, 0.38]], 12, { m: "jar" }), k.lathe([[0.12, 0.35], [0.11, 0.42], [0, 0.46]], 10, { m: "red" }))); }));
    k.at(0, 3.25, FRONT - 0.25, () => eave(k, W, 1.0, 0.42, 3));
    k.at(0, 2.42, FRONT + 0.88, () => board(k, "客棧", 1.85, 0.78, "crimson"));
    hung(k, 2, 3.6, 2.78, FRONT + 0.6, 0.3);
    frame(k, 3.25, 2.1, 4);
    k.at(0, 3.55, FRONT - 0.32, () => k.row(4, 3.5, () => k.window(0.92, 1.35, { frame: "sash", bars: [3, 4], t: 0.06, sill: "wood" })));
    gallery(k, 3.32, 1.95, 4);
    hung(k, 5, 4.1, 5.22, FRONT + 0.64, 0.24);
    gable(k, W, 5.35, 1.1);
    // A garret looks out of the roof, and somebody is still awake in it.
    k.at(0, 5.55, 0.62, () => {
      k.box(1.5, 1.0, 1.2, { m: "wall", b: 0 });
      k.at(0, 0.12, 0.61, () => k.window(1.05, 0.72, { frame: "sash", bars: [4, 2], t: 0.05, sill: "wood" }));
      k.at(0, 1.28, -0.1, () => eave(k, 1.9, 1.0, 0.38, 3));
      k.at(0, 1.28, -0.1, () => k.box(1.95, 0.16, 0.2, { m: "roof", b: 0.03 }));
    });
    // The board that hangs over the street, and lights down from the gable.
    k.at(-W / 2 + 0.36, 3.35, FRONT + 0.72, () => board(k, "客棧", 0.62, 1.55, "crimson", true));
    for (const s of [1, -1]) bulbs(k, slack([0, 6.95, 0.98] as V3, [s * 2.45, 5.35, 2.2], 0.12, 8), 0.05);
    k.at(2.2, 0, FRONT + 0.28, () => urn(k, 0.6, "jar"));
  },
};
export const street = [tea, smith, inn] as const;
