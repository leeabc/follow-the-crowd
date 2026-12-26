/** 鑼鼓車: a cart as gilded as an altar, with a drum in the middle and a gong on either side. One hears it three streets away. */
import type { Kit, Model, V3 } from "@leeabc/engine/kit";
import { bend, fabric, lacquer, lit, scroll } from "../../acts.ts";
import { arc, paints } from "../../street.ts";
import { along, beads, flower, fringe, GILT, plate, pompon, roof, studs, tassel } from "./trim.ts";

/** The boards of the cart, half its length, the middle of its wheels, and where a gong hangs from. */
const BOARDS = 0.78, LONG = 1.02, HUB = 0.47, HOOK: V3 = [0.9, 1.8, 0.06];
/** A wheel in the plane of the front with twelve turned spokes and a flower for a hub. */
function wheel(k: Kit) {
  k.turn(90, 0, 0, () => (k.hoop(0.42, 0.045, { m: "crimson", seg: 30, sides: 6 }), k.hoop(0.46, 0.02, { m: "gold", seg: 30, sides: 4 }), k.hoop(0.36, 0.014, { m: "gold", seg: 24, sides: 4 })));
  for (let i = 0; i < 12; i++) k.turn(0, 0, i * 30, () => k.lathe([[0.02, 0.08], [0.034, 0.17], [0.018, 0.24], [0.026, 0.39]], 5, { m: i % 2 ? "gold" : "red" }));
  k.at(0, 0, -0.05, () => plate(k, 0.12, 0.13, "red", 14));
  k.at(0, 0, 0.09, () => flower(k, 0.13, "gold", "teal", "seam", 8));
}
/** 銅鑼 on two cords, its middle beaten out, a dragon-knot under it. The origin is the hook. */
function gong(k: Kit) {
  k.pair(() => k.tube([[0.05, 0, 0], [0.17, -0.18, 0]], 0.013, { m: "cord", sides: 4 }));
  k.at(0, -0.47, 0, () => {
    for (const y of [0, 180]) k.turn(90, y, 0, () => (k.lathe([[0.345, -0.015], [0.345, 0.03], [0.315, 0.05], [0.17, 0.035], [0.12, 0.04], [0.09, 0.075], [0, 0.09]], 26, { m: "brass" }), k.at(0, 0.04, 0, () => k.hoop(0.235, 0.01, { m: "ring", seg: 24, sides: 3 }))));
    k.turn(90, 0, 0, () => k.hoop(0.345, 0.03, { m: "gold", seg: 26, sides: 5 }));
    k.at(0, -0.36, 0, () => tassel(k, 0.3, "cloth"));
  });
}
export const gongs: Model = {
  mats: {
    ...paints("red", "crimson", "teal", "blue", "bulb"), gold: GILT, brass: { ...GILT, c: "#ffb93e", r: 0.24, m: 0.35 }, ring: lacquer("#a8611c"), hide: lacquer("#f6e4bd", 0.5), ink: lacquer("#c3201a"), night: lacquer("#1c2a5e"), tile: lacquer("#ff9a22", 0.3), spine: lacquer("#13907e"), cloth: fabric("#e0202a"), cord: fabric("#ff4a4a"), hem: fabric("#ffc227"), mint: fabric("#1fb883"), rose: fabric("#ff4f86"), snow: fabric("#fff2dc"), seam: lit("#ffcf5c", 1.8), stick: lacquer("#e9c48a"),
  },
  parts: { left: { at: HOOK, axis: [1, 0, 0], swing: 1 }, right: { at: [-HOOK[0], HOOK[1], HOOK[2]], axis: [1, 0, 0], swing: 1 } },
  loose: true,
  build(k) {
    for (const y of [0, 180]) k.turn(0, y, 0, () => k.at(0, HUB, 0.56, () => wheel(k)));
    k.at(0, HUB, 0, () => k.turn(90, 0, 0, () => k.at(0, -0.56, 0, () => k.drum(0.05, 1.12, 8, { m: "crimson" }))));
    // ---- the cart: a frieze on every side, bulbs along its edge, a fringe under it ----
    k.at(0, BOARDS - 0.2, 0, () => {
      k.box(2 * LONG, 0.16, 0.86, { m: "red", b: 0.02 });
      k.at(0, 0.15, 0, () => k.box(2 * LONG + 0.1, 0.05, 0.96, { m: "gold", b: 0.015 }));
      k.at(0, -0.03, 0, () => k.box(2 * LONG + 0.06, 0.04, 0.9, { m: "gold", b: 0.01 }));
      k.sides(2 * LONG, 0.86, (w, i) => {
        k.at(0, 0.03, 0.005, () => k.box(w - 0.08, 0.1, 0.02, { m: i % 2 ? "teal" : "blue", b: 0 }));
        k.at(0, -0.02, 0.01, () => fringe(k, w, 0.13, i % 2 ? 10 : 22, "hem", "cloth"));
      });
      for (const y of [0, 180]) k.turn(0, y, 0, () => (k.pair(() => k.at(0.76, 0.08, 0.44, () => (flower(k, 0.065, "rose", "snow", "gold", 6), k.pair(() => k.at(0.18, 0, 0, () => k.tube(scroll(0.05, 1.2, 1, 7).map(([x, z]): V3 => [x, z, 0.012]), 0.012, { m: "gold", sides: 4 })))))), studs(k, along(16, (t): V3 => [(t - 0.5) * 2.06, 0.175, 0.482]), 0.024, "bulb")));
    });
    // Its shafts begin and end in the heads of clouds.
    for (const z of [0.3, -0.3]) (k.tube([[-1.2, 0.6, z], [1.2, 0.6, z]], 0.036, { m: "crimson", sides: 7 }), k.pair(() => k.at(1.17, 0.6, z, () => k.tube(scroll(0.075, 1.2, 1, 9).map(([x, y]): V3 => [x - 0.045, y + 0.02, 0]), 0.026, { m: "gold", sides: 5, r2: 0.014 }))));
    k.pair(() => k.tube([[1.05, 0.58, 0.2], [1.12, 0, 0.24]], 0.03, { m: "crimson", sides: 6 }));
    // ---- the drum on its cradle ----
    k.at(0, BOARDS, 0, () => (k.pair(() => k.at(0.3, 0, 0.02, () => k.prism([[-0.12, 0], [0.16, 0], [0.13, 0.17], [0.17, 0.32], [0.06, 0.24], [-0.12, 0.08]], 0.44, { m: "crimson", b: 0.015 }))), k.at(0, 0, 0.36, () => k.pair(() => k.at(0.27, 0.02, 0, () => k.tube(scroll(0.09, 1.3, 1, 10).map(([x, y]): V3 => [x, y + 0.09, 0]), 0.022, { m: "gold", sides: 4 }))))));
    k.at(0, 1.29, 0.05, () => k.turn(-16, 0, 0, () => {
      for (const y of [0, 180]) k.turn(0, y, 0, () => {
        k.turn(90, 0, 0, () => k.lathe([[0.44, 0], [0.435, 0.12], [0.39, 0.3]], 28, { m: "red" }));
        k.at(0, 0, 0.3, () => {
          k.turn(90, 0, 0, () => k.lathe([[0.4, -0.045], [0.41, 0], [0.385, 0.025], [0, 0.03]], 28, { m: "hide" }));
          if (y) return;
          // 太極 on its skin, with its red side up.
          for (const [from, m] of [[0, "ink"], [180, "night"]] as const) k.at(0, 0, 0.032, () => k.prism(arc(0.2, from, from + 180, 12), 0.008, { m, b: 0 }));
          for (const [x, m, dot] of [[-0.1, "ink", "night"], [0.1, "night", "ink"]] as const) k.at(x, 0, 0.034, () => (plate(k, 0.1, 0.005, m, 14), k.at(0, 0, 0.004, () => plate(k, 0.03, 0.005, dot, 8))));
          k.at(0, 0, 0.034, () => k.turn(90, 0, 0, () => (k.hoop(0.207, 0.01, { m: "gold", seg: 22, sides: 3 }), k.hoop(0.33, 0.007, { m: "ink", seg: 26, sides: 3 }))));
        });
      });
      for (const z of [0.262, -0.262]) k.turn(90, 0, 0, () => k.at(0, z, 0, () => k.around(20, 0.408, () => k.lathe([[0.02, -0.02], [0.02, 0.02], [0, 0.03]], 4, { m: "gold" }))));
      k.turn(90, 0, 0, () => k.hoop(0.442, 0.02, { m: "gold", seg: 28, sides: 4 }));
    }));
    // Two sticks lie ready across the edge, tied with red.
    k.pair(() => k.tube([[0.12, BOARDS + 0.1, 0.44], [0.42, BOARDS + 0.03, 0.42]], 0.018, { m: "stick", sides: 5, r2: 0.024 }));
    // ---- posts, the beam the gongs hang from, the roof ----
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.at(x * 0.5, BOARDS, z * 0.36, () => (k.lathe([[0.055, 0], [0.055, 0.05], [0.034, 0.09], [0.032, 1.06]], 8, { m: "red" }), z > 0 && k.tube(along(12, (t): V3 => [Math.sin(t * 13) * 0.036, 0.12 + t * 0.86, Math.cos(t * 13) * 0.036]), 0.015, { m: "gold", sides: 4 })));
    k.pair(() => {
      for (const z of [0.36, -0.36]) k.tube(bend([[0.48, 1.77, z], [0.72, 1.86, z * 0.8], [1.02, 1.84, z * 0.35], [1.2, 1.9, z * 0.22], [1.2, 2.01, z * 0.16], [1.12, 2.02, z * 0.16]], 2), 0.03, { m: "gold", sides: 5, r2: 0.018 });
      k.tube([[HOOK[0], HOOK[1] + 0.05, 0.2], [HOOK[0], HOOK[1] + 0.05, -0.2]], 0.022, { m: "gold", sides: 5 });
      k.at(1.2, 1.91, 0, () => tassel(k, 0.4, "rose"));
      k.at(0.9, 1.92, 0.02, () => pompon(k, 0.055, "rose", 8));
    });
    k.at(0, BOARDS + 1.04, 0, () => {
      k.box(1.16, 0.09, 0.86, { m: "blue", b: 0.01 });
      k.at(0, 0.09, 0, () => k.box(1.22, 0.04, 0.92, { m: "gold", b: 0.01 }));
      for (const y of [0, 180]) k.turn(0, y, 0, () => {
        k.row(5, 0.92, (i) => k.at(0, 0.045, 0.43, () => flower(k, 0.045, i % 2 ? "hem" : "rose", "snow", "gold", 5)));
        k.at(0, 0, 0.42, () => k.row(8, 1.0, (i) => k.prism([[-0.055, 0.005], [-0.055, -0.06], [0, -0.12], [0.055, -0.06], [0.055, 0.005]], 0.02, { m: (["cloth", "hem", "mint", "snow"] as const)[i % 4]!, b: 0 })));
      });
      k.at(0, 0.13, 0, () => roof(k, 1.46, 1.16, 0.23, 9, { lift: 0.13 }));
      k.at(0, 0.38, 0, () => (k.lathe([[0.07, 0], [0.085, 0.03], [0.035, 0.06], [0.055, 0.1], [0, 0.14]], 9, { m: "gold" }), beads(k, [[0, 0.15, 0]], 0.035, "seam")));
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.at(x * 0.72, 0.18, z * 0.54, () => tassel(k, 0.26, "cloth"));
    });
    k.moving("left", () => k.at(...HOOK, () => gong(k)));
    k.moving("right", () => k.at(-HOOK[0], HOOK[1], HOOK[2], () => gong(k)));
  },
};
