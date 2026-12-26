/** 布袋戲臺: a palace of carved and gilded wood, no larger than a cupboard, in which three little people live who fit over a hand. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { bend, fabric, lacquer, lit, scroll } from "../../acts.ts";
import { blob } from "../../chibi.ts";
import { paints } from "../../street.ts";
import { along, beads, flower, fringe, GILT, plate, pompon, roof, studs, tassel } from "./trim.ts";

/** The boards the puppets play on, the lintel over them, and half the width of the opening. */
const BOARDS = 1.22, LINTEL = 2.3, OPEN = 0.98;
/** It is built in round numbers, and then made as small as such stages are. */
const SMALL = 0.93;
const skin = (c: string): Mat => ({ c, t: T.plaster, r: 0.45, s: 0.1 });

/** A glove puppet that stands on the origin: a robe with nothing under it, two mittens, and a head as large as the rest. `m` paints its robe and `sash` what is tied round it. */
function glove(k: Kit, m: string, sash: string, face: string, on: () => void) {
  k.scale(1, 1, 0.8, () => k.lathe([[0.215, -0.02], [0.225, 0.02], [0.17, 0.2], [0.135, 0.34], [0.08, 0.44]], 12, { m }));
  k.at(0, 0.015, 0, () => k.scale(1, 1, 0.8, () => k.hoop(0.222, 0.018, { m: "gold", seg: 12, sides: 3 })));
  k.at(0, 0.22, 0, () => k.scale(1, 1, 0.82, () => k.hoop(0.166, 0.024, { m: sash, seg: 12, sides: 4 })));
  k.pair(() => {
    k.tube([[0.08, 0.37, 0.02], [0.2, 0.31, 0.07], [0.27, 0.33, 0.14]], 0.062, { m, sides: 6, r2: 0.08 });
    blob(k, [0.285, 0.345, 0.165], [0.045, 0.045, 0.045], face, 7);
  });
  k.at(0, 0.38, 0, () => k.scale(1, 1, 0.8, () => k.hoop(0.1, 0.028, { m: "cream", seg: 9, sides: 4 })));
  blob(k, [0, 0.57, 0.01], [0.17, 0.165, 0.155], face, 14);
  on();
}
/** Eyes that shine, brows and a smile, all on the ball of the face. */
function look(k: Kit, brow: readonly [number, number, number, number], mouth: string, w: number) {
  const z = (x: number, y: number) => 0.01 + 0.155 * Math.sqrt(1 - (x / 0.17) ** 2 - ((y - 0.57) / 0.165) ** 2);
  k.pair(() => {
    k.at(0.066, 0.578, z(0.066, 0.578) - 0.008, () => k.scale(0.8, 1.15, 1, () => (plate(k, 0.03, 0.014, "ink", 8), k.at(0.009, 0.011, 0.012, () => plate(k, 0.009, 0.006, "shine", 6)))));
    k.tube([[brow[0], brow[1], z(brow[0], brow[1]) + 0.004], [(brow[0] + brow[2]) / 2, (brow[1] + brow[3]) / 2 + 0.01, z((brow[0] + brow[2]) / 2, (brow[1] + brow[3]) / 2) + 0.006], [brow[2], brow[3], z(brow[2], brow[3]) + 0.002]], 0.011, { m: "ink", sides: 5, r2: 0.005 });
    k.at(0.102, 0.525, z(0.102, 0.525) - 0.012, () => k.turn(0, 36, 0, () => plate(k, 0.028, 0.014, "blush", 7)));
  });
  k.tube(along(6, (t): V3 => { const x = (t - 0.5) * 2 * w, y = 0.505 + (x / w) ** 2 * 0.018; return [x, y, z(x, y) + 0.002]; }), 0.0095, { m: mouth, sides: 5 });
}
const HERO = (k: Kit) => glove(k, "azure", "red", "fair", () => {
  look(k, [0.03, 0.625, 0.115, 0.655], "red", 0.035);
  // Black hair under a scholar's cap of blue and gold with two ribbons, and a jewel on the brow.
  k.at(0, 0.62, -0.012, () => (k.lathe([[0.165, -0.12], [0.182, -0.03], [0.178, 0.06]], 9, { m: "ink", from: 74, span: 212 }), k.lathe([[0.165, 0.06], [0.178, 0.09], [0.15, 0.2], [0.08, 0.27], [0, 0.28]], 12, { m: "azure" }), k.at(0, 0.075, 0, () => k.hoop(0.172, 0.018, { m: "gold", seg: 14, sides: 5 }))));
  k.at(0, 0.72, 0.16, () => (plate(k, 0.04, 0.02, "gold", 8), k.at(0, 0, 0.02, () => plate(k, 0.024, 0.012, "red", 7))));
  k.pair(() => (k.tube([[0.15, 0.62, 0.06], [0.175, 0.54, 0.06], [0.16, 0.44, 0.08]], 0.02, { m: "ink", sides: 5, r2: 0.007 }), k.tube([[0.14, 0.7, -0.04], [0.27, 0.72, -0.05], [0.31, 0.58, -0.04]], 0.018, { m: "red", sides: 4, r2: 0.03 })));
  // His sword, with a tassel.
  k.at(0.29, 0.34, 0.18, () => k.turn(12, 0, 3, () => (k.prism([[-0.02, 0.06], [0.02, 0.06], [0.018, 0.46], [0, 0.52], [-0.018, 0.46]], 0.012, { m: "steel", b: 0 }), k.at(0, 0.03, 0, () => k.box(0.11, 0.03, 0.04, { m: "gold", b: 0 })), k.tube([[0, -0.07, 0], [0, 0.04, 0]], 0.015, { m: "red", sides: 5 }))));
});
const LADY = (k: Kit) => glove(k, "rose", "mint", "fair", () => {
  look(k, [0.035, 0.645, 0.105, 0.628], "red", 0.024);
  k.at(0, 0.62, -0.014, () => (k.lathe([[0.165, -0.13], [0.185, -0.03], [0.178, 0.07]], 9, { m: "ink", from: 70, span: 220 }), k.lathe([[0.176, 0.055], [0.15, 0.11], [0, 0.155]], 14, { m: "ink" }), k.at(0, 0.11, -0.03, () => k.ball(0.075, 9, { m: "ink" }))));
  // Curls beside the cheeks, a crown of gold with a flower at either side, beads that tremble.
  k.pair(() => {
    blob(k, [0.165, 0.55, 0.03], [0.035, 0.075, 0.045], "ink", 7);
    k.at(0.145, 0.7, 0.07, () => k.turn(0, 40, 0, () => flower(k, 0.06, "sun", "red", "gold", 5)));
    beads(k, [[0.19, 0.6, 0.07], [0.195, 0.555, 0.07], [0.19, 0.51, 0.07]], 0.015, "gold");
  });
  k.at(0, 0.7, 0.115, () => k.turn(-14, 0, 0, () => (k.prism([[-0.11, 0], [0.11, 0], [0.095, 0.07], [0.045, 0.065], [0, 0.15], [-0.045, 0.065], [-0.095, 0.07]], 0.025, { m: "gold", b: 0 }), k.at(0, 0.055, 0.012, () => plate(k, 0.026, 0.014, "red", 7)))));
  // A round fan.
  k.at(-0.29, 0.36, 0.19, () => k.turn(0, 0, 14, () => (k.tube([[0, -0.05, 0], [0, 0.08, 0]], 0.01, { m: "gold", sides: 4 }), k.at(0, 0.17, -0.008, () => (plate(k, 0.1, 0.016, "cream", 14), k.turn(90, 0, 0, () => k.hoop(0.1, 0.011, { m: "gold", seg: 14, sides: 4 })), k.at(0, 0, 0.014, () => flower(k, 0.05, "rose", "sun", "gold", 5)))))));
});
const CLOWN = (k: Kit) => glove(k, "mint", "sun", "ruddy", () => {
  // 三花: a white patch round the eyes and a nose like a cherry.
  k.at(0, 0.565, 0.145, () => k.scale(1.35, 0.95, 0.35, () => k.at(0, -0.07, 0, () => k.ball(0.07, 10, { m: "cream" }))));
  look(k, [0.035, 0.65, 0.115, 0.625], "red", 0.06);
  blob(k, [0, 0.545, 0.18], [0.03, 0.028, 0.028], "red", 8);
  k.pair(() => k.tube([[0.012, 0.52, 0.175], [0.06, 0.505, 0.17], [0.11, 0.535, 0.14]], 0.011, { m: "ink", sides: 4, r2: 0.004 }));
  // A cap with a knob, worn askew.
  k.at(0, 0.655, -0.01, () => k.turn(0, 0, -9, () => (k.lathe([[0.172, 0.02], [0.176, 0.05], [0.14, 0.12], [0, 0.155]], 12, { m: "ink" }), k.at(0, 0.03, 0, () => k.hoop(0.172, 0.022, { m: "sun", seg: 14, sides: 5 })), k.at(0, 0.18, 0, () => pompon(k, 0.042, "red", 8)))));
});

/** A panel of carved wood in a gilt frame that looks along +z. */
function panel(k: Kit, w: number, h: number, field: string, on: () => void) {
  k.box(w, h, 0.04, { m: "gold", b: 0 });
  k.at(0, 0.035, 0.015, () => k.box(w - 0.07, h - 0.07, 0.04, { m: field, b: 0 }));
  k.at(0, h / 2, 0.035, on);
}
/** Clouds of gold, one to either side of the origin. */
const clouds = (k: Kit, r: number, sides = 4) => k.pair(() => k.at(r * 1.25, 0, 0, () => k.tube(scroll(r, 1.1, -1, 7).map(([x, y]): V3 => [-x, y, 0.01]), r * 0.2, { m: "gold", sides, r2: r * 0.12 })));

const STAND: readonly [string, number, (k: Kit) => void][] = [["lady", -0.61, LADY], ["hero", -0.02, HERO], ["clown", 0.61, CLOWN]];
export const puppets: Model = {
  mats: {
    ...paints("red", "crimson", "bulb", "steel"), gold: GILT, tile: lacquer("#ff9a22", 0.3), spine: lacquer("#13907e"), azure: fabric("#2f6bea"), rose: fabric("#ff5a8e"), mint: fabric("#25b57a"), sun: fabric("#ffc227"), cream: fabric("#fff3de"), ink: lacquer("#1b1417", 0.25), shine: lit("#ffffff", 1), blush: fabric("#ff8a86"),
    fair: skin("#ffe6d4"), ruddy: skin("#f7b088"), silk: fabric("#d81f22"), navy: lacquer("#23357e", 0.45), sky: lit("#ff8a3c", 0.7), hill: lit("#8f2a6e", 0.45), moon: lit("#ffe9a8", 1.5), hall: lit("#ffab46", 1.35),
  },
  parts: Object.fromEntries(STAND.map(([name, x]) => [name, { at: [x * SMALL, (BOARDS - 0.06) * SMALL, 0.3 * SMALL] as V3, axis: [0, 0, 1] as V3, swing: 1 }])),
  build: (k) => void k.scale(SMALL, SMALL, SMALL, () => {
    // ---- the chest it stands on, hung with an embroidered cloth ----
    k.box(3.5, 0.1, 1.36, { m: "crimson", b: 0.02 });
    k.at(0, 0.1, 0, () => k.box(3.2, 1.0, 1.1, { m: "red", b: 0.02 }));
    k.at(0, 1.06, 0, () => (k.box(3.44, 0.07, 1.3, { m: "gold", b: 0.02 }), k.at(0, 0.07, 0, () => k.box(3.5, 0.09, 1.36, { m: "red", b: 0.02 }))));
    k.at(0, 0, 0.56, () => {
      k.at(0, 0.24, 0, () => k.box(1.78, 0.8, 0.05, { m: "silk", b: 0 }));
      k.at(0, 0.9, 0.035, () => (k.box(1.78, 0.14, 0.02, { m: "azure", b: 0 }), k.row(5, 1.4, (i) => k.at(0, 0.07, 0.01, () => flower(k, 0.055, i % 2 ? "sun" : "rose", "cream", "gold", 5)))));
      k.at(0, 0.89, 0.04, () => fringe(k, 1.78, 0.1, 16, "sun", "mint"));
      k.at(0, 0.25, 0.02, () => fringe(k, 1.78, 0.14, 18, "sun"));
      k.at(0, 0.53, 0.035, () => (flower(k, 0.2, "rose", "sun", "gold", 6), k.pair(() => (k.tube(bend([[0.2, -0.05, 0], [0.36, 0.08, 0], [0.52, -0.02, 0], [0.7, 0.06, 0]]), 0.016, { m: "gold", sides: 4 }), k.at(0.42, -0.07, 0, () => k.turn(0, 0, 40, () => k.prism([[0, -0.1], [0.05, 0], [0, 0.1], [-0.05, 0]], 0.02, { m: "mint", b: 0 }))), k.at(0.62, 0.11, 0, () => flower(k, 0.1, "sun", "rose", "gold", 6))))));
      k.pair(() => k.at(1.25, 0.18, 0, () => {
        panel(k, 0.62, 0.8, "navy", () => (k.at(0, 0.02, 0, () => flower(k, 0.14, "sun", "silk", "gold", 6)), k.at(0, 0.27, 0, () => clouds(k, 0.09)), k.at(0, -0.23, 0, () => k.turn(0, 0, 180, () => clouds(k, 0.09)))));
      }));
      studs(k, along(20, (t): V3 => [(t - 0.5) * 3.3, 1.175, 0.12]), 0.034, "bulb");
    });
    k.pair(() => k.at(1.6, 0.2, 0, () => k.turn(0, 90, 0, () => panel(k, 0.9, 0.78, "navy", () => flower(k, 0.12, "sun", "silk", "gold", 5)))));
    // ---- the hall ----
    // A sunset behind the play, its hills and its moon.
    k.at(0, BOARDS, -0.42, () => (k.box(3.2, 1.2, 0.06, { m: "crimson", b: 0 }), k.at(0, 0, 0.03, () => k.box(2 * OPEN, 1.1, 0.02, { m: "sky", b: 0 })), k.at(0, 0, 0.05, () => k.prism([[-0.98, 0], [0.98, 0], [0.98, 0.42], [0.62, 0.68], [0.3, 0.36], [-0.1, 0.56], [-0.5, 0.34], [-0.78, 0.6], [-0.98, 0.4]], 0.02, { m: "hill", b: 0 })), k.at(0.35, 0.86, 0.04, () => plate(k, 0.11, 0.015, "moon", 18))));
    // Those who stand behind it see the boards, a painted cloud on each, and the cloth the puppeteers go in by.
    k.at(0, BOARDS, -0.46, () => k.turn(0, 180, 0, () => (k.pair(() => k.at(1.0, 0.08, 0, () => panel(k, 0.9, 0.94, "navy", () => k.turn(0, 0, 45, () => k.at(0, -0.17, 0, () => k.box(0.34, 0.34, 0.03, { m: "sun", b: 0 })))))), k.at(0, 0.02, 0, () => k.box(0.8, 1.02, 0.03, { m: "silk", b: 0 })), k.at(0, LINTEL - BOARDS, 0, () => k.box(3.3, 0.06, 0.06, { m: "gold", b: 0 })))));
    k.pair(() => {
      for (const [x, z] of [[OPEN + 0.07, 0.46], [1.58, 0.46]] as const) k.at(x, BOARDS, z, () => {
        k.lathe([[0.1, 0], [0.1, 0.05], [0.06, 0.1], [0.055, 0.98], [0.09, 1.1]], 8, { m: "red" });
        k.tube(along(10, (t): V3 => [Math.sin(t * 12) * 0.062, 0.14 + t * 0.78, Math.cos(t * 12) * 0.062]), 0.023, { m: "gold", sides: 4 });
      });
      // A side door with a lattice before the light, a rail in front of it, and the wall that goes round to the back.
      k.at(1.315, BOARDS, 0.3, () => {
        k.box(0.5, 1.08, 0.05, { m: "crimson", b: 0 });
        k.at(0, 0.3, 0.03, () => (k.box(0.34, 0.62, 0.02, { m: "hall", b: 0 }), k.row(3, 0.2, () => k.at(0, 0, 0.015, () => k.box(0.022, 0.62, 0.02, { m: "gold", b: 0 }))), [0.2, 0.42].forEach((y) => k.at(0, y, 0.02, () => k.box(0.34, 0.022, 0.02, { m: "gold", b: 0 })))));
        k.at(0, 0, 0.17, () => (k.at(0, 0.02, 0, () => k.box(0.46, 0.2, 0.03, { m: "navy", b: 0 })), k.at(0, 0.22, 0, () => k.box(0.5, 0.035, 0.05, { m: "gold", b: 0 })), k.at(0, 0.11, 0.015, () => clouds(k, 0.055))));
      });
      k.at(1.57, BOARDS, 0.05, () => k.box(0.05, 1.08, 0.86, { m: "red", b: 0 }));
      // Curtains, gathered and tied.
      for (let i = 0; i < 2; i++) k.tube(bend([[OPEN - 0.03 - i * 0.1, BOARDS + 1.06, 0.36 - i * 0.012], [OPEN - 0.05 - i * 0.075, BOARDS + 0.8, 0.37], [OPEN - 0.02 - i * 0.02, BOARDS + 0.5, 0.36], [OPEN - 0.03 - i * 0.05, BOARDS + 0.02, 0.36]], 2), 0.075, { m: i % 2 ? "sun" : "silk", sides: 5, r2: 0.05 });
      k.at(OPEN - 0.05, BOARDS + 0.5, 0.36, () => k.lathe([[0.07, -0.03], [0.09, 0], [0.07, 0.03]], 8, { m: "gold" }));
    });
    // The lintel: three layers of carving over the opening, with bulbs in between.
    k.at(0, LINTEL, 0.42, () => {
      k.box(3.3, 0.2, 0.18, { m: "navy", b: 0 });
      for (const y of [-0.02, 0.18]) k.at(0, y, 0.02, () => k.box(3.36, 0.045, 0.2, { m: "gold", b: 0 }));
      k.row(5, 1.9, (i) => k.at(0, 0.1, 0.09, () => (i % 2 ? clouds(k, 0.06) : flower(k, 0.075, i % 4 ? "rose" : "sun", "cream", "gold", 5))));
      // A valance of pointed tongues in five colours.
      k.row(11, 1.76, (i) => k.prism([[-0.084, 0], [-0.084, -0.07], [0, -0.17], [0.084, -0.07], [0.084, 0]], 0.03, { m: (["silk", "sun", "mint", "cream", "azure"] as const)[i % 5]!, b: 0 }));
    });
    studs(k, along(16, (t): V3 => [(t - 0.5) * 3.2, LINTEL + 0.24, 0.53]), 0.032, "bulb");
    // Lamps up both sides of the opening.
    k.pair(() => studs(k, along(5, (t): V3 => [OPEN + 0.18, BOARDS + 0.14 + t * 0.82, 0.48]), 0.028, "bulb"));
    // ---- the roofs ----
    k.pair(() => k.at(1.3, LINTEL + 0.24, 0.02, () => roof(k, 0.98, 1.26, 0.28, 6, { lift: 0.13 })));
    k.at(0, LINTEL + 0.2, 0, () => {
      k.box(1.62, 0.42, 0.72, { m: "crimson", b: 0 });
      k.at(0, 0.08, 0.36, () => {
        k.row(4, 1.14, () => (k.box(0.28, 0.23, 0.02, { m: "hall", b: 0 }), k.row(3, 0.18, () => k.at(0, 0, 0.012, () => k.box(0.02, 0.23, 0.02, { m: "gold", b: 0 })))));
        k.row(5, 1.52, () => k.at(0, -0.05, 0.02, () => k.box(0.05, 0.38, 0.05, { m: "gold", b: 0 })));
        k.at(0, 0.25, 0.02, () => k.box(1.6, 0.05, 0.06, { m: "gold", b: 0 }));
      });
      k.at(0, 0.44, 0, () => roof(k, 1.9, 1.14, 0.3, 10, { lift: 0.16 }));
      // On the ridge the pearl that no roof can be without, in a flame.
      k.at(0, 0.8, 0, () => (k.prism([[-0.09, 0], [0.09, 0], [0.14, 0.1], [0.07, 0.13], [0, 0.26], [-0.07, 0.13], [-0.14, 0.1]], 0.04, { m: "gold", b: 0 }), beads(k, [[0, 0.1, 0]], 0.06, "moon")));
    });
    k.pair(() => k.at(1.72, LINTEL + 0.24, 0.6, () => tassel(k, 0.34, "silk")));
    for (const [name, x, build] of STAND) k.moving(name, () => k.at(x, BOARDS, 0.3, () => k.scale(1.1, 1.1, 1.1, () => build(k))));
  }),
};
