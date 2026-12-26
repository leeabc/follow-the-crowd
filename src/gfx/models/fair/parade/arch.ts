/** 牌樓: the gate that is put up over the street for as long as the feast lasts. Bamboo and boards by day, and by night nothing but light. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V3 } from "@leeabc/engine/kit";
import { bend, fabric, lacquer, lit, scroll } from "../../acts.ts";
import { lantern, paints, script } from "../../street.ts";
import { dragon } from "../../temple.ts";
import { along, flower, GILT, roof, studs, tassel } from "./trim.ts";

/** Half the opening and its height; the middle of a tower, half its width and depth, and how high it stands; where the great lanterns hang. */
const OPEN = 3, CLEAR = 3.8, TOWER = 3.76, WIDE = 0.66, DEEP = 0.36, TALL = 3.9, HOOK = 3.42;
/** Builds the front, and the same again for those who come from the other side. */
const both = (k: Kit, z: number, f: () => void) => { for (const y of [0, 180]) k.turn(0, y, 0, () => k.at(0, 0, z, f)); };

export const arch: Model = {
  mats: {
    ...paints("bamboo", "paper", "bulb"), gold: GILT, red: lacquer("#d0201c", 0.4), night: lacquer("#1d1650", 0.4), navy: lacquer("#1b3f9c", 0.4), tile: lacquer("#ff9a22", 0.3), spine: lacquer("#13907e"), coral: lacquer("#ff5a34"), mint: lacquer("#25c08a"), azure: lacquer("#3f8cff"), snow: lacquer("#fff2dc", 0.3), dark: lacquer("#17100f", 0.15), sun: lacquer("#ffc83a", 0.3),
    pink: lit("#ff2f8e", 2), cyan: lit("#22d0ff", 2), amber: lit("#ffae22", 2), lime: lit("#5cff6a", 1.6), letters: lit("#ffd05a", 1.9), pearl: lit("#ff5a2a", 2.4), cord: { c: "#ffcf6a", t: T.canvas, r: 0.8 }, silk: fabric("#e0202a"),
  },
  parts: { left: { at: [TOWER, HOOK, 0], axis: [0, 0, 1], swing: 0.8 }, right: { at: [-TOWER, HOOK, 0], axis: [0, 0, 1], swing: 0.8 } },
  loose: true,
  build(k) {
    k.pair(() => k.at(TOWER, 0, 0, () => {
      // ---- a tower of bamboo: four corner poles bound with cord, a painted foot, a room for the lantern ----
      k.box(1.66, 0.14, 1.0, { m: "red", b: 0.03 });
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.at(x * WIDE, 0, z * DEEP, () => {
        k.tube([[0, 0.1, 0], [0, TALL, 0]], 0.075, { m: "bamboo", sides: 8 });
        k.at(0, 1.36, 0, () => k.lathe([[0.09, -0.06], [0.1, 0], [0.09, 0.06]], 8, { m: "cord" }));
      });
      k.at(0, 0.14, 0, () => k.box(2 * WIDE, 1.18, 2 * DEEP, { m: "red", b: 0 }));
      both(k, DEEP, () => {
        // The picture on its foot: a peony of lamps on blue.
        k.at(0, 0.24, 0, () => (k.box(1.14, 1.0, 0.05, { m: "gold", b: 0 }), k.at(0, 0.05, 0.015, () => k.box(1.04, 0.9, 0.05, { m: "night", b: 0 }))));
        k.at(0, 0.78, 0.05, () => {
          k.scale(1, 1, 0.35, () => flower(k, 0.27, "pink", "amber", "letters", 5));
          for (const [x, y, a] of [[0.36, 0.2, 40], [-0.36, 0.2, 140], [0.36, -0.22, -40], [-0.36, -0.22, 220]] as const) k.at(x, y, 0, () => k.turn(0, 0, a, () => k.prism([[-0.1, 0], [0, -0.05], [0.14, 0], [0, 0.05]], 0.02, { m: "lime", b: 0 })));
          k.tube([[-0.49, -0.42, 0.01], [0.49, -0.42, 0.01], [0.49, 0.42, 0.01], [-0.49, 0.42, 0.01]], 0.014, { m: "cyan", sides: 4, closed: true });
        });
        // Rails above and below the lantern, a sunburst of bamboo behind the upper one.
        for (const y of [1.36, 3.52]) k.tube([[-WIDE - 0.1, y, 0.03], [WIDE + 0.1, y, 0.03]], 0.05, { m: "bamboo", sides: 6 });
        k.at(0, 3.52, 0.03, () => { for (let i = 0; i < 5; i++) k.turn(0, 0, -64 + i * 32, () => k.at(0, 0.06, 0, () => k.box(0.05, 0.28, 0.03, { m: i % 2 ? "amber" : "pink", b: 0 }))); });
        // Rows of bulbs run up both of its edges.
        for (const s of [1, -1]) studs(k, along(8, (t): V3 => [s * WIDE, 1.52 + t * 1.86, 0.078]), 0.042, "bulb");
      });
      k.at(0, TALL - 0.05, 0, () => (k.box(1.62, 0.12, 0.98, { m: "navy", b: 0 }), k.at(0, 0.12, 0, () => k.box(1.7, 0.05, 1.04, { m: "gold", b: 0 }))));
      k.at(0, TALL + 0.16, 0, () => roof(k, 1.68, 1.2, 0.34, 6, { lift: 0.2 }));
    }));
    // ---- the great board across the street ----
    k.at(0, CLEAR, 0, () => k.box(2 * OPEN + 0.2, 0.86, 0.36, { m: "red", b: 0 }));
    for (const z of [0.2, -0.2]) for (const y of [CLEAR + 0.03, CLEAR + 0.83]) k.tube([[-OPEN - 0.2, y, z], [OPEN + 0.2, y, z]], 0.055, { m: "bamboo", sides: 7 });
    both(k, 0.18, () => {
      k.at(0, CLEAR + 0.1, 0, () => k.box(3.5, 0.68, 0.06, { m: "gold", b: 0 }));
      k.at(0, CLEAR + 0.14, 0.02, () => k.box(3.4, 0.6, 0.06, { m: "navy", b: 0 }));
      k.at(0, CLEAR + 0.44, 0.06, () => script(k, "國泰民安", 0.5, "letters", { gap: 1.55, bold: 0.105 }));
      k.pair(() => k.at(2.36, CLEAR + 0.44, 0.03, () => {
        k.scale(1, 1, 0.4, () => flower(k, 0.27, "pink", "amber", "letters", 5));
        for (const [x, m, w] of [[0.42, "cyan", 1], [-0.42, "cyan", -1]] as const) k.at(x, 0, 0.01, () => k.tube(scroll(0.15, 1.2, w, 8).map(([a, b]): V3 => [a * w, b, 0]), 0.018, { m, sides: 3 }));
      }));
      // Bulbs along both edges of the board; the lower row draws the gate in the dark.
      for (const y of [CLEAR + 0.03, CLEAR + 0.83]) studs(k, along(15, (t): V3 => [(t - 0.5) * 5.9, y, 0.08]), 0.046, "bulb");
      // Tongues of silk hang from it, but no lower than a tall man on stilts.
      k.row(7, 5.2, (i) => k.at(0, CLEAR - 0.02, 0.01, () => k.prism([[-0.29, 0], [-0.29, -0.04], [0, -0.17], [0.29, -0.04], [0.29, 0]], 0.02, { m: (["silk", "sun", "mint"] as const)[i % 3]!, b: 0 })));
      // Bamboo braces in the corners of the opening, with a bow of light along them.
      k.pair(() => k.tube(bend([[OPEN + 0.12, CLEAR - 0.72, 0], [OPEN - 0.06, CLEAR - 0.3, 0], [OPEN - 0.5, CLEAR - 0.05, 0]], 3), 0.03, { m: "pink", sides: 4 }));
    });
    // ---- the roof over the middle, its dragons and their pearl ----
    k.at(0, CLEAR + 0.86, 0, () => {
      k.box(4.4, 0.1, 0.6, { m: "gold", b: 0 });
      k.at(0, 0.1, 0, () => roof(k, 5.0, 0.92, 0.24, 14, { lift: 0.18 }));
      k.at(0, 0.4, 0, () => {
        k.lathe([[0.12, 0], [0.15, 0.04], [0.06, 0.1], [0.12, 0.16], [0.05, 0.2]], 10, { m: "gold" });
        k.at(0, 0.2, 0, () => k.ball(0.13, 14, { m: "pearl" }));
        for (let i = 0; i < 7; i++) k.at(0, 0.33, 0, () => k.turn(0, 0, -105 + i * 35, () => k.prism([[-0.05, 0.13], [0.05, 0.13], [0.03, 0.2], [0.07, 0.29], [-0.03, 0.21]], 0.03, { m: "sun", b: 0 })));
        k.pair((s) => {
          const way = (t: number): V3 => [2.0 - t * 1.42, 0.12 + Math.sin(t * 11.5 + 0.6) * 0.13 * (1 - t * 0.4) + t * 0.16 + (1 - t) ** 3 * 0.2, 0.02 + Math.cos(t * 11.5) * 0.06];
          dragon(k, way, [-0.85, 0.05, 0.55], { m: s > 0 ? "mint" : "azure", belt: "sun", fin: "coral", r: 0.1, n: 17, legs: [0.7] });
          for (const a of [-40, 0, 40]) k.at(...way(0), () => k.turn(0, 0, -50 + a, () => k.lathe([[0.02, 0], [0.05, 0.08], [0, 0.24]], 4, { m: "coral" })));
        });
      });
    });
    for (const [name, s] of [["left", 1], ["right", -1]] as const) k.moving(name, () => k.at(s * TOWER, HOOK + 0.08, 0, () => (lantern(k, 0.5, { drop: 0.16, tall: 0.92, seg: 14, tassel: false }), k.at(0, -1.38, 0, () => tassel(k, 0.52, "silk")))));
    k.pair(() => k.tube([[TOWER - WIDE, HOOK + 0.08, 0], [TOWER + WIDE, HOOK + 0.08, 0]], 0.045, { m: "bamboo", sides: 6 }));
  },
};
