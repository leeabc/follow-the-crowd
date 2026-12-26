/** 金爐、平安龜: a tower in which paper money goes up to the gods, and a turtle of rice that stands for a long life and is eaten when the feast is over. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { bend, fabric, lacquer, lit, lock, scroll } from "../../acts.ts";
import { blob } from "../../chibi.ts";
import { arc, paints, script } from "../../street.ts";
import { along, beads, flower, fringe, GILT, plate, roof, studs, tassel } from "./trim.ts";

/** The terrace, half the width of the furnace, the sill of its mouth, how wide and how high that opens, the top of the lower storey. */
const FOOT = 0.32, HALF = 0.46, SILL = 0.52, MOUTH = 0.27, SPRING = 0.84, TOP = 1.42;
export const joss: Model = {
  mats: {
    ...paints("bulb"), gold: GILT, brick: { c: "#c23a22", t: T.brick, r: 0.75, s: 0.5 }, stone: { c: "#cfc4ad", t: T.plaster, r: 0.7, s: 0.4 }, red: lacquer("#c8221c"), soot: lacquer("#2a1512", 0.8), navy: lacquer("#1b3f9c", 0.4), mint: lacquer("#1f9c86", 0.4), tile: lacquer("#ff9a22", 0.3), spine: lacquer("#13907e"), rose: lacquer("#ff5a8e"), snow: lacquer("#fff2dc", 0.3),
    glow: lit("#d8320a", 1.2), flame: lit("#ff7a14", 1.7), core: lit("#ffcf4a", 1.9), hall: lit("#ffa23c", 1.5), paper: fabric("#f6cf62"), foil: { c: "#ffd76a", t: T.metal, r: 0.35, m: 0.5 }, band: fabric("#e0202a"),
  },
  loose: true,
  build(k) {
    // ---- a terrace of stone with a little rail of its own ----
    k.box(1.4, 0.14, 1.4, { m: "stone", b: 0.03 });
    k.at(0, 0.14, 0, () => k.box(1.22, 0.18, 1.22, { m: "stone", b: 0.025 }));
    k.sides(1.22, 1.22, (_, i) => (k.at(0, 0.17, 0, () => k.box(1.04, 0.11, 0.02, { m: i % 2 ? "navy" : "mint", b: 0 })), k.row(5, 0.84, (j) => k.at(0, 0.225, 0.01, () => (j % 2 ? flower(k, 0.045, "rose", "snow", "gold", 5) : k.turn(0, 0, 45, () => k.at(0, -0.03, 0, () => k.box(0.06, 0.06, 0.02, { m: "gold", b: 0 }))))))));
    // ---- the furnace ----
    // Three walls are closed, and in the fourth is its mouth, with the fire behind it.
    k.at(0, FOOT, -0.11, () => k.box(2 * HALF, TOP - FOOT, 2 * HALF - 0.22, { m: "brick", b: 0 }));
    k.at(0, 0, HALF - 0.12, () => {
      k.at(0, FOOT, 0, () => k.box(2 * HALF, SILL - FOOT, 0.24, { m: "brick", b: 0 }));
      k.pair(() => {
        k.at((HALF + MOUTH) / 2, SILL, 0, () => k.box(HALF - MOUTH, TOP - SILL, 0.24, { m: "brick", b: 0 }));
        const bow = arc(MOUTH, 0, 90, 6);
        bow.slice(1).forEach(([x1, y1], i) => { const [x0, y0] = bow[i]!; k.prism([[x1, SPRING + y1], [x0, SPRING + y0], [x0, TOP], [x1, TOP]], 0.24, { m: "brick", b: 0 }); });
      });
      const rim = (r: number, z: number): V3[] => [[r, SILL, z], ...arc(r, 0, 180, 14).map(([x, y]): V3 => [x, y + SPRING, z]), [-r, SILL, z]];
      k.tube(rim(MOUTH + 0.03, 0.12), 0.042, { m: "gold", sides: 6 });
      k.tube(rim(MOUTH + 0.095, 0.115), 0.026, { m: "red", sides: 5 });
      studs(k, rim(MOUTH + 0.15, 0.121).filter((_, i) => i % 2), 0.022, "bulb");
      k.at(0, SILL - 0.05, 0.14, () => k.box(0.76, 0.06, 0.14, { m: "gold", b: 0.012 }));
      k.at(0, SILL, -0.093, () => k.box(2 * MOUTH, SPRING + MOUTH - SILL, 0.01, { m: "glow", b: 0 }));
      // Fire, in tongues of three colours, on a heap of paper that is still burning.
      k.at(0, SILL, -0.04, () => {
        for (const [x, h, r, z, m] of [[-0.17, 0.2, 0.075, 0, "flame"], [-0.06, 0.34, 0.09, -0.01, "flame"], [0.07, 0.28, 0.085, 0, "flame"], [0.18, 0.18, 0.07, 0, "flame"], [-0.05, 0.17, 0.055, 0.06, "core"], [0.07, 0.14, 0.05, 0.06, "core"], [-0.15, 0.09, 0.04, 0.05, "core"], [0.16, 0.08, 0.04, 0.05, "core"]] as const) lock(k, [x, -0.02, z], [-x * 0.25, h, 0], [x > 0 ? 0.05 : -0.05, h * 0.45, 0], r, m, 7);
        for (let i = 0; i < 6; i++) k.at((i - 2.5) * 0.085, 0, 0.09, () => k.turn(k.jitter(14), k.jitter(40), k.jitter(16), () => k.box(0.12, 0.035, 0.08, { m: i % 2 ? "paper" : "soot", b: 0 })));
      });
    });
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.at(x * HALF, FOOT, z * HALF, () => k.lathe([[0.075, 0], [0.075, 0.07], [0.048, 0.12], [0.045, 0.94], [0.07, 1.0], [0.07, 1.1]], 9, { m: "red" }));
    // Round pictures on the other walls.
    for (const y of [90, 180, 270]) k.turn(0, y, 0, () => k.at(0, 0.88, HALF, () => (plate(k, 0.29, 0.03, "gold", 22), k.at(0, 0, 0.012, () => plate(k, 0.25, 0.03, "navy", 20)), k.at(0, 0, 0.055, () => k.scale(1, 1, 0.4, () => flower(k, 0.18, "rose", "snow", "gold", 8))))));
    k.at(0, 1.21, HALF, () => (k.box(0.56, 0.17, 0.03, { m: "gold", b: 0 }), k.at(0, 0.02, 0.01, () => k.box(0.52, 0.13, 0.03, { m: "red", b: 0 })), k.at(0, 0.085, 0.03, () => k.row(3, 0.32, (i) => (i === 1 ? flower(k, 0.055, "snow", "rose", "gold", 6) : k.tube(scroll(0.04, 1.1, i ? 1 : -1, 7).map(([x, y]): V3 => [i ? x : -x, i ? y : -y, 0]), 0.012, { m: "gold", sides: 4 }))))));
    // ---- the first roof, open in the middle for the storey above ----
    k.at(0, TOP, 0, () => {
      k.box(1.04, 0.07, 1.04, { m: "navy", b: 0 });
      k.at(0, 0.07, 0, () => k.box(1.1, 0.04, 1.1, { m: "gold", b: 0 }));
      k.sides(0, 0, (_, i) => {
        const n = 9, w = 1.34, rise = (x: number) => 0.13 * Math.abs((2 * x) / w) ** 3;
        for (let j = 0; j < n; j++) {
          const x = ((j + 0.5) / n - 0.5) * w, r = (w / n) * 0.52;
          k.tube([[x * 0.5, 0.3, 0.3], [x * 0.8, 0.18 + rise(x) * 0.4, 0.5], [x, 0.11 + rise(x), 0.69]], r * 0.72, { m: "tile", sides: 6, r2: r * 1.08 });
          if (i < 2 || i === 3) k.at(x, 0.11 + rise(x), 0.688, () => plate(k, r, 0.012, "gold", 7));
        }
        k.tube(along(8, (t): V3 => { const x = (t - 0.5) * w * 1.02; return [x, 0.045 + rise(x), 0.67]; }), 0.024, { m: "gold", sides: 4 });
      });
      k.sides(1.36, 1.36, (w) => studs(k, along(6, (t): V3 => [(t - 0.5) * w * 0.8, 0.03, -0.02]), 0.024, "bulb"));
      for (const a of [45, 135, 225, 315]) k.turn(0, a, 0, () => (k.tube([[0, 0.33, 0.4], [0, 0.23, 0.72], [0, 0.27, 0.95], [0, 0.42, 1.05]], 0.034, { m: "spine", sides: 5, r2: 0.012 }), k.at(0, 0.2, 0.95, () => tassel(k, 0.24, "band"))));
    });
    // ---- the upper storey, where the smoke goes, with light in its windows ----
    k.at(0, TOP + 0.28, 0, () => {
      k.box(0.58, 0.42, 0.5, { m: "red", b: 0 });
      k.sides(0.58, 0.5, (w, i) => {
        if (i !== 2) k.at(0, 0.1, 0, () => (k.box(w - 0.16, 0.25, 0.02, { m: "hall", b: 0 }), k.row(4, w - 0.24, () => k.at(0, 0, 0.012, () => k.box(0.018, 0.25, 0.02, { m: "gold", b: 0 }))), k.at(0, 0.12, 0.012, () => k.box(w - 0.16, 0.018, 0.02, { m: "gold", b: 0 }))));
        k.at(0, 0.37, 0.01, () => k.box(w + 0.05, 0.05, 0.05, { m: "gold", b: 0 }));
      });
      k.at(0, 0.42, 0, () => roof(k, 1.06, 0.98, 0.26, 9, { lift: 0.17 }));
      // 葫蘆: a gourd on the ridge, which keeps bad luck in it.
      k.at(0, 0.7, 0, () => (k.lathe([[0.06, 0], [0.045, 0.03], [0.085, 0.08], [0.085, 0.12], [0.035, 0.17], [0.055, 0.21], [0.05, 0.25], [0.012, 0.29], [0, 0.34]], 12, { m: "gold" }), k.at(0, 0.165, 0, () => k.hoop(0.036, 0.014, { m: "band", seg: 10, sides: 4 }))));
    });
    // Bundles of gold paper wait on the step at either side of the mouth, tied with red.
    k.pair((s) => k.at(0.5, 0.14, 0.61, () => { for (let i = 0; i < 3; i++) k.at((i % 2) * 0.012, i * 0.075, 0, () => k.turn(0, s * (i * 9 - 8), 0, () => (k.box(0.24, 0.07, 0.15, { m: "paper", b: 0 }), k.at(0, 0.002, 0, () => k.box(0.035, 0.072, 0.155, { m: "band", b: 0 })), i === 2 && k.at(0, 0.07, 0, () => k.box(0.12, 0.006, 0.09, { m: "foil", b: 0 }))))); }));
  },
};

// ---- 平安龜 ----

/** The shell: its middle on the ground, half its width, height and depth. */
const DOME: V3 = [0, 0.2, -0.16], BIG: V3 = [1.05, 0.92, 0.92];
const sack = (c: string): Mat => ({ c, t: T.canvas, r: 0.7, s: 0.5 });
/** A bag of rice, full and tied, lying against the shell and facing +z. */
function bag(k: Kit, w: number, h: number, i: number) {
  k.scale(w, h, 1, () => k.turn(90, 0, 0, () => k.lathe([[1, -0.03], [1.04, 0.03], [0.78, 0.115], [0, 0.145]], 14, { m: i % 3 ? "rice" : "cream" })));
  k.at(0, 0, 0.125, () => k.box(w * 0.86, h * 0.72, 0.035, { m: i % 2 ? "label" : "leaf", b: 0 }));
  k.at(0, 0, 0.158, () => plate(k, Math.min(w, h) * 0.24, 0.012, "gold", 8));
}
/** 紅龜粿: a red cake on a leaf, pressed in the form of a turtle, facing +z. */
function cake(k: Kit, r: number) {
  k.scale(1.25, 1, 1, () => k.turn(90, 0, 0, () => k.lathe([[r * 1.14, 0], [0, 0.014]], 14, { m: "leaf" })));
  k.at(0, 0, 0.012, () => k.scale(1.18, 1, 1, () => k.turn(90, 0, 0, () => k.lathe([[r, 0], [r * 0.98, r * 0.28], [r * 0.68, r * 0.5], [0, r * 0.56]], 14, { m: "cake" }))));
  k.at(0, 0, r * 0.52, () => k.turn(90, 0, 0, () => k.hoop(r * 0.5, r * 0.07, { m: "press", seg: 10, sides: 3 })));
}
export const rice: Model = {
  mats: {
    ...paints("bulb"), gold: GILT, rug: { c: "#c2161c", t: T.canvas, r: 0.95, s: 0.6 }, hem: fabric("#ffbf2e"), under: fabric("#8a1a1c"), rice: sack("#fff6e4"), cream: sack("#ffe9c0"), label: fabric("#ff4a4a"), leaf: lacquer("#3fa04a", 0.5), cake: lacquer("#f0283c", 0.2), press: lacquer("#ff6a62", 0.25), skin: { c: "#7ccf4e", t: T.plaster, r: 0.4, s: 0.2 }, belly: { c: "#ffe08a", t: T.plaster, r: 0.5, s: 0.2 }, blush: lacquer("#ff8f86", 0.5), white: lacquer("#ffffff", 0.2), ink: lacquer("#1a1214", 0.2), shine: lit("#ffffff", 1.1), red: lacquer("#d01a20"), letters: lit("#ffd05a", 1.5), wax: lit("#ff3a2a", 0.75), flame: lit("#ffc04a", 5), orange: lacquer("#ff9420", 0.45), rose: fabric("#ff4f86"),
  },
  loose: true,
  build(k) {
    // ---- the carpet ----
    k.box(3.0, 0.035, 2.6, { m: "rug", b: 0.01 });
    k.at(0, 0.036, 0, () => k.tube([[-1.4, 0, -1.2], [1.4, 0, -1.2], [1.4, 0, 1.2], [-1.4, 0, 1.2]], 0.018, { m: "hem", sides: 4, closed: true }));
    // ---- the shell: rings of rice bags over a frame, the great seal in front ----
    k.at(...DOME, () => {
      k.scale(BIG[0] - 0.05, BIG[1] - 0.04, BIG[2] - 0.05, () => k.lathe(along(7, (t): V2 => [Math.cos(t * Math.PI * 0.5), Math.sin(t * Math.PI * 0.5)]), 22, { m: "under" }));
      const out = (deg: number, up: number, f: () => void) => {
        const a = (deg * Math.PI) / 180, b = (up * Math.PI) / 180, n: V3 = [(Math.sin(a) * Math.cos(b)) / BIG[0], Math.sin(b) / BIG[1], (Math.cos(a) * Math.cos(b)) / BIG[2]];
        k.at(Math.sin(a) * Math.cos(b) * BIG[0], Math.sin(b) * BIG[1], Math.cos(a) * Math.cos(b) * BIG[2], () => k.turn(0, (Math.atan2(n[0], n[2]) * 180) / Math.PI, 0, () => k.turn((-Math.atan2(n[1], Math.hypot(n[0], n[2])) * 180) / Math.PI, 0, 0, f)));
      };
      let bags = 0;
      for (const [up, n, w, h, from] of [[9, 15, 0.21, 0.155, 12], [31, 13, 0.205, 0.165, 0], [53, 9, 0.205, 0.16, 20], [74, 5, 0.18, 0.14, 0]] as const) for (let i = 0; i < n; i++) {
        const deg = from + (i * 360) / n;
        // The seal takes the place of what would lie under it.
        if (up > 25 && Math.cos((deg * Math.PI) / 180) * Math.cos((up * Math.PI) / 180) > (up > 60 ? 0.1 : up > 40 ? 0.42 : 0.76)) continue;
        out(deg, up, () => bag(k, w, h, bags++));
      }
      // 壽, long life, in gold on red lacquer, tilted so that it can be read from above as well.
      out(0, 54, () => k.at(0, 0.02, 0.1, () => {
        k.turn(90, 0, 0, () => k.lathe([[0.5, -0.1], [0.5, 0.03], [0.46, 0.07], [0.42, 0.045], [0, 0.045]], 32, { m: "gold" }));
        k.at(0, 0, 0.045, () => plate(k, 0.42, 0.012, "red", 28));
        k.at(0, 0, 0.075, () => script(k, "壽", 0.56, "letters", { bold: 0.085 }));
        studs(k, along(16, (t): V3 => [Math.cos(t * Math.PI * 2) * 0.46, Math.sin(t * Math.PI * 2) * 0.46, 0.066]).slice(1), 0.026, "bulb");
      }));
      // The rim of the shell is a wreath of red cakes.
      k.scale(BIG[0] / BIG[2], 1, 1, () => k.around(16, BIG[2] + 0.07, () => k.at(0, -0.06, 0, () => k.turn(-42, 0, 0, () => cake(k, 0.14))), 10));
    });
    // ---- the turtle: a head that looks up, four paws, a tail ----
    blob(k, [0, 0.38, 0.86], [0.24, 0.26, 0.3], "skin", 14);
    k.at(0, 0.57, 1.05, () => {
      blob(k, [0, 0, 0], [0.36, 0.33, 0.32], "skin", 24);
      const face = (x: number, y: number, out = 0): V3 => [x, y, 0.32 * Math.sqrt(1 - (x / 0.36) ** 2 - (y / 0.33) ** 2) + out];
      k.pair(() => {
        k.at(...face(0.155, 0.085, -0.012), () => k.turn(-8, 22, 0, () => (k.scale(1, 1.14, 0.4, () => k.at(0, -0.085, 0, () => k.ball(0.085, 14, { m: "white" }))), k.at(-0.012, 0.0, 0.024, () => k.scale(1, 1.15, 1, () => (plate(k, 0.058, 0.016, "ink", 14), k.at(0.018, 0.022, 0.013, () => plate(k, 0.02, 0.008, "shine", 8)), k.at(-0.02, -0.022, 0.013, () => plate(k, 0.01, 0.008, "shine", 6))))))));
        k.at(...face(0.235, -0.055, -0.008), () => k.turn(4, 44, 0, () => plate(k, 0.05, 0.014, "blush", 12)));
        k.at(...face(0.03, -0.01, -0.002), () => plate(k, 0.01, 0.008, "ink", 6));
      });
      k.tube(along(10, (t): V3 => { const x = (t - 0.5) * 0.3; return face(x, -0.13 + (x / 0.15) ** 2 * 0.055, 0.004); }), 0.013, { m: "ink", sides: 5, soft: true });
      // A flower behind the ear, as grandmothers wear it.
      k.at(0.25, 0.23, 0.05, () => k.turn(-30, 40, 0, () => flower(k, 0.13, "rose", "hem", "gold", 6)));
    });
    // A red ribbon with a bell round the neck.
    k.at(0, 0.36, 0.98, () => k.turn(24, 0, 0, () => (k.scale(1, 1, 0.95, () => k.hoop(0.265, 0.045, { m: "label", seg: 18, sides: 6 })), k.at(0, -0.15, 0.3, () => (k.ball(0.075, 12, { m: "gold" }), k.at(0, 0.05, 0, () => k.hoop(0.075, 0.012, { m: "hem", seg: 12, sides: 4 })), k.at(0, 0.03, 0.068, () => plate(k, 0.018, 0.01, "ink", 7)))))));
    k.pair(() => {
      for (const [x, z, a] of [[0.8, 0.72, 42], [0.92, -0.86, 128]] as const) k.at(x, 0.14, z, () => k.turn(0, a, 0, () => {
        blob(k, [0, 0, 0.06], [0.19, 0.115, 0.3], "skin", 12);
        for (const q of [-0.1, 0, 0.1]) blob(k, [q, -0.03, 0.33 - Math.abs(q) * 0.5], [0.045, 0.045, 0.045], "belly", 7);
      }));
    });
    k.tube(bend([[0, 0.16, -1.02], [0, 0.13, -1.16], [0.06, 0.16, -1.25]], 3), 0.09, { m: "skin", sides: 7, r2: 0.02 });
    // ---- candles, oranges, a cord of small lamps ----
    k.pair(() => {
      k.at(1.26, 0.03, 0.98, () => {
        k.lathe([[0.13, 0], [0.13, 0.03], [0.05, 0.07], [0.05, 0.12], [0.11, 0.15], [0.11, 0.17]], 12, { m: "gold" });
        k.at(0, 0.16, 0, () => k.lathe([[0.07, 0], [0.078, 0.5], [0.06, 0.52], [0, 0.505]], 12, { m: "wax" }));
        for (const y of [0.24, 0.6]) k.at(0, y, 0, () => k.hoop(0.075, 0.012, { m: "gold", seg: 12, sides: 4 }));
        k.at(0, 0.68, 0, () => k.lathe([[0.012, 0], [0.036, 0.055], [0.02, 0.12], [0, 0.18]], 8, { m: "flame" }));
      });
      k.at(0.84, 0.03, 1.08, () => {
        k.lathe([[0.1, 0], [0.07, 0.04], [0.17, 0.09], [0.16, 0.1], [0, 0.08]], 12, { m: "gold" });
        for (const [x, y, z] of [[-0.07, 0.15, 0.05], [0.07, 0.15, 0.05], [0, 0.15, -0.07], [0, 0.255, 0.01]] as const) blob(k, [x, y, z], [0.075, 0.07, 0.075], "orange", 9), k.at(x, y + 0.062, z, () => k.lathe([[0.018, 0], [0, 0.018]], 5, { m: "leaf" }));
      });
      k.at(1.5, 0.03, 0, () => k.turn(0, 90, 0, () => k.turn(90, 0, 0, () => fringe(k, 2.5, 0.07, 18, "hem"))));
    });
    beads(k, along(14, (t): V3 => [(t - 0.5) * 2.8, 0.06, 1.24]), 0.028, "bulb");
  },
};
