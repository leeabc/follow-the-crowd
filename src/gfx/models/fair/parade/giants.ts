/** 神將、大仙尪仔: the generals who walk before the gods. Each is a frame of bamboo as tall as three people, with one man in it, whose steps make the long arms swing. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { bend, fabric, lacquer, lit, lock, scroll } from "../../acts.ts";
import { blob } from "../../chibi.ts";
import { along, beads, flower, GILT, plate, pompon, tassel } from "./trim.ts";

/** The middle of the head, how much larger than life it is, half of its width, height and depth; the shoulder an arm hangs from. The robe is made two units tall and then taken in. */
const HEAD: V3 = [0, 2.14, 0.07], GROWN = 1.16, R: V3 = [0.5, 0.47, 0.45], SHOULDER: V3 = [0.62, 1.44, 0.02], TAKEN = 0.89;
/** A place on the face, `x` and `y` from its middle, standing out by `out`. */
const face = (x: number, y: number, out = 0): V3 => [x, y, R[2] * Math.sqrt(Math.max(0, 1 - (x / R[0]) ** 2 - (y / R[1]) ** 2)) + out];
/** How far the robe reaches at a height: a bell, less deep than it is wide. */
const BELL: readonly V2[] = [[0.76, 0.14], [0.79, 0.19], [0.72, 0.5], [0.655, 0.85], [0.62, 1.12], [0.6, 1.4], [0.5, 1.62], [0.3, 1.78], [0.18, 1.82]], DEEP = 0.8;
const girth = (y: number) => { const i = Math.max(1, BELL.findIndex((p) => p[1] >= y)), [a, b] = [BELL[i - 1]!, BELL[i]!]; return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); };
/** Builds `f` on the robe at an angle from the front, with z pointing out of it. */
const sewn = (k: Kit, deg: number, y: number, out: number, f: () => void) => {
  const a = (deg * Math.PI) / 180, r = girth(y), lean = (Math.atan2(girth(y + 0.05) - girth(y - 0.05), 0.1) * 180) / Math.PI;
  k.at(Math.sin(a) * (r + out), y, Math.cos(a) * (r + out) * DEEP, () => k.turn(0, (Math.atan2(Math.sin(a) * DEEP, Math.cos(a)) * 180) / Math.PI, 0, () => k.turn(lean, 0, 0, f)));
};
/** A tongue of silk that hangs from the origin, framed in gold. */
function tongue(k: Kit, w: number, h: number, m: string, on?: () => void) {
  const cut = (q: number): V2[] => [[-w * 0.5 * q, 0], [-w * 0.56 * q, -h * 0.78 * q], [0, -h * q], [w * 0.56 * q, -h * 0.78 * q], [w * 0.5 * q, 0]];
  k.prism(cut(1), 0.03, { m: "gold", b: 0 });
  k.at(0, -0.02, 0.014, () => k.prism(cut(0.84), 0.03, { m, b: 0 }));
  if (on) k.at(0, -h * 0.45, 0.032, on);
}

interface General { stern: boolean }
const giant = ({ stern }: General, more: Record<string, Mat>): Model => ({
  mats: {
    gold: GILT, white: lacquer("#fff6e6", 0.25), ink: lacquer("#1a1214", 0.22), shine: lit("#ffffff", 1.1), rose: fabric("#ff3f74"), sun: fabric("#ffc227"), azure: fabric("#2f7bea"), snow: fabric("#fff2dc"), mint: fabric("#1fb883"), mouth: lacquer("#8d1420", 0.4), mirror: { c: "#d4e8ff", t: T.crystal, r: 0.05, g: 1.7 }, bead: lit("#ffb648", 2.2), biscuit: { c: "#d99545", t: T.plaster, r: 0.7, s: 1.6 }, ...more,
  },
  parts: { left: { at: SHOULDER, axis: [1, 0, 0], swing: 1 }, right: { at: [-SHOULDER[0], SHOULDER[1], SHOULDER[2]], axis: [1, 0, 0], swing: 1 } },
  loose: true,
  build(k) {
    k.scale(1, TAKEN, 1, () => {
      // ---- the robe ----
      k.pair(() => (blob(k, [0.27, 0.1, 0.34], [0.17, 0.12, 0.3], "ink", 12), k.at(0.27, 0, 0.34, () => k.scale(0.18, 1, 0.31, () => k.lathe([[1, 0], [1, 0.05]], 14, { m: "white" }))), k.at(0.27, 0.2, 0.55, () => pompon(k, 0.07, "rose", 8))));
      k.scale(1, 1, DEEP, () => {
        k.lathe(BELL, 26, { m: "robe" });
        // Under the waist the waves of the sea stand round the hem, one row before the other.
        k.at(0, 0.18, 0, () => k.hoop(0.79, 0.035, { m: "gold", seg: 26, sides: 5 }));
        k.at(0, 0.56, 0, () => k.hoop(girth(0.56) + 0.004, 0.018, { m: "gold", seg: 26, sides: 3 }));
      });
      for (let i = 0; i < 16; i++) sewn(k, i * 22.5, 0.24, 0.012, () => { for (const [q, m] of [[1, i % 2 ? "azure" : "mint"], [0.6, "snow"]] as const) k.at(0, 0, (1 - q) * 0.03, () => k.prism(along(5, (t): V2 => [Math.cos(t * Math.PI) * 0.165 * q, Math.sin(t * Math.PI) * 0.19 * q]), 0.02, { m, b: 0 })); });
      // Behind, a sun of gold on the plain silk.
      sewn(k, 180, 1.0, 0.005, () => (plate(k, 0.26, 0.02, "gold", 20), k.at(0, 0, 0.012, () => plate(k, 0.22, 0.02, "trim", 18)), k.at(0, 0, 0.03, () => flower(k, 0.17, "sun", "rose", "gold", 8))));
      // ---- the armour over it ----
      for (const [deg, w, h, m] of [[0, 0.46, 0.72, "trim"], [40, 0.36, 0.56, "robe2"], [-40, 0.36, 0.56, "robe2"], [78, 0.34, 0.46, "trim"], [-78, 0.34, 0.46, "trim"]] as const) sewn(k, deg, 1.06, 0.03, () => tongue(k, w, h, m, () => (deg ? k.tube(scroll(w * 0.24, 1.3, 1, 10).map(([x, y]): V3 => [x, y, 0]), 0.014, { m: "gold", sides: 4 }) : void (flower(k, 0.13, "sun", "rose", "gold", 8), k.pair(() => k.at(0.06, -0.2, 0, () => k.tube(scroll(0.075, 1.2, -1, 9).map(([x, y]): V3 => [x, y, 0]), 0.013, { m: "gold", sides: 4 })))))));
      // 獸頭腰帶: the belt, its plaques of jade, a round mirror for a buckle.
      k.at(0, 1.08, 0, () => k.scale(1, 1, DEEP, () => k.lathe([[girth(1.08) + 0.01, -0.07], [girth(1.08) + 0.05, -0.05], [girth(1.08) + 0.05, 0.05], [girth(1.08) + 0.01, 0.07]], 26, { m: "gold" })));
      for (let i = 0; i < 11; i++) if (i) sewn(k, i * (360 / 11), 1.08, 0.05, () => k.at(0, -0.045, 0, () => k.box(0.17, 0.09, 0.02, { m: i % 2 ? "mint" : "rose", b: 0 })));
      sewn(k, 0, 1.08, 0.04, () => (plate(k, 0.17, 0.05, "gold", 20), k.at(0, 0, 0.05, () => plate(k, 0.125, 0.02, "mirror", 18)), k.turn(90, 0, 0, () => k.at(0, 0.05, 0, () => k.hoop(0.145, 0.022, { m: "trim", seg: 18, sides: 5 })))));
      // 雲肩: a collar of clouds, every tongue with a bead at its end.
      for (let i = 0; i < 10; i++) sewn(k, i * 36, 1.62, 0.05, () => k.turn(-12, 0, 0, () => k.at(0, 0.08, 0, () => (tongue(k, 0.32, 0.3, i % 2 ? "robe2" : "trim"), k.at(0, -0.32, 0.01, () => beads(k, [[0, 0, 0]], 0.032, "bead"))))));
      k.at(0, 1.74, 0.0, () => k.scale(1, 1, 0.85, () => k.hoop(0.33, 0.075, { m: "robe2", seg: 20, sides: 7 })));
      // 鹹光餅: biscuits on a red string, which will be given to the children.
      for (let i = 0; i < 11; i++) {
        const t = i / 10 - 0.5, y = 1.46 - 0.24 * (1 - (2 * t) ** 2);
        sewn(k, t * 78, y, 0.08 + 0.03 * (1 - 4 * t * t), () => k.scale(1, 1 / TAKEN, 1, () => k.turn(90, 0, 0, () => k.lathe([[0.064, 0], [0.064, 0.02], [0.042, 0.04], [0, 0.026]], 9, { m: "biscuit" }))));
      }
    });
    // ---- the head ----
    k.at(...HEAD, () => k.scale(GROWN, GROWN, GROWN, () => {
      blob(k, [0, 0, 0], R, "skin", 24);
      k.pair(() => {
        // Great round eyes under the thickest of brows.
        const [x, y, z] = face(0.18, 0.045);
        k.at(x, y, z - 0.028, () => k.turn(-4, 15, 0, () => {
          k.scale(1, 1.08, 0.42, () => k.at(0, -0.125, 0, () => k.ball(0.125, 14, { m: "white" })));
          k.at(-0.022, -0.004, 0.034, () => (plate(k, 0.078, 0.02, "ink", 16), k.at(0.026, 0.032, 0.016, () => plate(k, 0.026, 0.01, "shine", 9)), k.at(-0.028, -0.03, 0.016, () => plate(k, 0.012, 0.01, "shine", 7))));
          k.turn(90, 0, 0, () => k.scale(1, 1, 1.08, () => k.hoop(0.125, 0.017, { m: "ink", seg: 18, sides: 5 })));
        }));
        if (stern) {
          k.tube(bend([face(0.055, 0.18, 0.03), face(0.14, 0.222, 0.035), face(0.26, 0.24, 0.03), face(0.36, 0.215, 0.03)], 3), 0.052, { m: "ink", sides: 8, r2: 0.024 });
          k.at(...face(0.33, 0.22, 0.03), () => k.tube([[-0.03, 0, 0], [0.04, 0.05, 0], [0.09, 0.11, -0.02]], 0.034, { m: "ink", sides: 6, r2: 0.006 }));
        } else for (let i = 0; i < 5; i++) { const t = i / 4, p = face(0.07 + t * 0.26, 0.235 + Math.sin(t * 2.4) * 0.05, 0.03); lock(k, p, [0.05 + t * 0.05, 0.035 - t * 0.05, 0.025], [0.03, -0.02 - t * 0.03, 0], 0.045, "snow", 6); }
        k.at(...face(0.33, -0.1, -0.012), () => k.turn(6, 40, 0, () => plate(k, 0.075, 0.02, "cheek", 16)));
        // Ears that hear everything, with rings in them.
        blob(k, [0.5, -0.01, -0.02], [0.07, 0.15, 0.09], "skin", 10);
        blob(k, [0.545, -0.005, 0.02], [0.035, 0.09, 0.05], "cheek", 9);
        k.at(0.53, -0.21, 0, () => k.turn(90, 60, 0, () => k.hoop(0.06, 0.016, { m: "gold", seg: 14, sides: 5 })));
        // The nose has broad wings.
        blob(k, [0.065, -0.115, face(0.065, -0.115)[2] + 0.015], [0.055, 0.045, 0.05], "skin", 9);
      });
      blob(k, [0, -0.095, face(0, -0.095)[2] + 0.035], [0.075, 0.075, 0.08], "skin", 12);
      if (stern) {
        // A brave smile with a row of teeth in it, a moustache that turns up, and a beard cut round.
        const curve = (y: number) => along(8, (t): V3 => { const x = (t - 0.5) * 0.3; return face(x, y + (x / 0.15) ** 2 * 0.05, 0.012); });
        k.tube(curve(-0.262), 0.032, { m: "white", sides: 6 });
        for (const y of [-0.235, -0.292]) k.tube(curve(y), 0.017, { m: "mouth", sides: 5 });
        k.pair(() => k.tube(bend([face(0.03, -0.18, 0.03), face(0.14, -0.2, 0.04), face(0.25, -0.17, 0.05), face(0.31, -0.07, 0.08)], 3), 0.036, { m: "ink", sides: 6, r2: 0.01 }));
        for (let i = 0; i < 9; i++) { const a = (i - 4) / 4, p = face(a * 0.34, -0.36 + Math.abs(a) ** 2 * 0.17, -0.02); lock(k, p, [a * 0.06, -0.1, 0.05], [-a * 0.05, -0.04, 0], 0.07, "ink", 5); }
      } else {
        // He laughs with his whole face: a mouth as wide as his cheeks, teeth above and a tongue below.
        const bow = (q: number, y: number, n = 10) => along(n, (t): V2 => [Math.cos(Math.PI + t * Math.PI) * 0.21 * q, Math.sin(Math.PI + t * Math.PI) * 0.17 * q + y]);
        k.at(0, -0.17, 0, () => (k.at(0, 0, 0.385, () => k.turn(14, 0, 0, () => {
          k.prism(bow(1, 0), 0.06, { m: "mouth", b: 0 });
          k.at(0, 0, 0.028, () => (k.prism([[-0.185, 0], [-0.17, -0.055], [0.17, -0.055], [0.185, 0]], 0.02, { m: "white", b: 0 }), k.at(0, -0.115, -0.008, () => k.scale(1.5, 0.7, 0.35, () => k.at(0, -0.06, 0, () => k.ball(0.06, 10, { m: "tongue" }))))));
          k.tube([...bow(1, 0, 12).map(([x, y]): V3 => [x, y, 0.028])], 0.015, { m: "cheek", sides: 5, closed: true });
        }))));
        for (const x of [-0.055, 0.055, 0]) blob(k, [x, x ? -0.41 : -0.45, x ? 0.23 : 0.25], [0.065, 0.075, 0.06], "snow", 9);
      }
      // A flame on the brow, and hair behind.
      k.at(...face(0, 0.2, 0.0), () => k.turn(-22, 0, 0, () => k.prism([[-0.035, 0], [0, -0.03], [0.035, 0], [0.04, 0.05], [0, 0.12], [-0.04, 0.05]], 0.03, { m: "gold", b: 0 })));
      k.at(0, 0.0, -0.05, () => k.scale(1.04, 1, 0.94, () => k.lathe([[0.3, -0.36], [0.46, -0.2], [0.5, 0], [0.47, 0.18]], 16, { m: "ink", from: 82, span: 196 })));
      // ---- 神將盔: the helmet ----
      k.at(0, 0.27, 0, () => k.turn(-6, 0, 0, () => {
        k.scale(1, 1, 0.92, () => (k.lathe([[0.455, -0.04], [0.485, 0], [0.485, 0.07], [0.44, 0.1]], 28, { m: "gold" }), k.lathe([[0.445, 0.09], [0.4, 0.22], [0.27, 0.36], [0.1, 0.43], [0, 0.44]], 22, { m: "robe" })));
        k.around(6, 0, () => k.tube([[0, 0.1, 0.415], [0, 0.23, 0.365], [0, 0.37, 0.24], [0, 0.44, 0.08]], 0.018, { m: "gold", sides: 4 }), 30);
        k.at(0, 0.42, 0, () => k.lathe([[0.1, 0], [0.05, 0.05], [0.075, 0.1], [0, 0.17]], 9, { m: "gold" }));
        for (let i = 0; i < 9; i++) { const a = (-76 + i * 19) * (Math.PI / 180); k.at(Math.sin(a) * 0.49, 0.03, Math.cos(a) * 0.49 * 0.92, () => k.turn(0, -76 + i * 19, 0, () => (i % 2 ? beads(k, [[0, 0, 0.012]], 0.028, "bead") : plate(k, 0.045, 0.025, "mirror", 10)))); }
        // The crest: a leaf of gold that rises over the brow, with a mirror against evil in it.
        k.at(0, 0.08, 0.4, () => k.turn(-10, 0, 0, () => {
          k.prism([[-0.3, 0], [0.3, 0], [0.38, 0.1], [0.27, 0.15], [0.23, 0.26], [0.12, 0.28], [0, 0.43], [-0.12, 0.28], [-0.23, 0.26], [-0.27, 0.15], [-0.38, 0.1]], 0.05, { m: "gold", b: 0.012 });
          k.at(0, 0.17, 0.025, () => (plate(k, 0.105, 0.025, "trim", 16), k.at(0, 0, 0.02, () => plate(k, 0.078, 0.02, "mirror", 14))));
          k.pair(() => k.at(0.2, 0.1, 0.03, () => k.tube(scroll(0.07, 1.2, 1, 9).map(([x, y]): V3 => [x, y, 0]), 0.016, { m: "trim", sides: 4 })));
        }));
        // Pompons on wires, in two bows like a rainbow, that shake at every step.
        for (const [r, n, span, z, size] of [[0.6, 9, 172, 0.1, 0.07], [0.48, 6, 118, 0.24, 0.06]] as const) for (let i = 0; i < n; i++) {
          const a = ((i / (n - 1) - 0.5) * span * Math.PI) / 180, x = Math.sin(a) * r, y = 0.1 + Math.cos(a) * r * 0.9;
          k.tube([[x * 0.7, 0.1 + (y - 0.1) * 0.6, z * 0.5], [x, y, z]], 0.012, { m: "gold", sides: 4 });
          k.at(x, y, z, () => pompon(k, size, (["rose", "sun", "azure", "snow", "mint"] as const)[(i + (r > 0.5 ? 0 : 2)) % 5]!, 9));
        }
        // 高錢: long papers hang down on either side of the face, tassels before them.
        k.pair(() => {
          k.at(0.5, 0.05, 0.03, () => k.turn(0, 70, 4, () => { for (const [x, m] of [[-0.05, "sun"], [0.05, "trim"]] as const) k.prism(along(7, (t): V2 => [x + 0.05 + (Math.round(t * 7) % 2) * 0.012, -0.78 + t * 0.78]).concat(along(7, (t): V2 => [x - 0.05 - (Math.round(t * 7) % 2) * 0.012, -t * 0.78])), 0.014, { m, b: 0 }); }));
          k.at(0.47, 0.03, 0.2, () => tassel(k, 0.34, "rose"));
        });
      }));
    }));
    // ---- the arms, which are longer than any arm should be ----
    for (const [name, s] of [["left", 1], ["right", -1]] as const) k.moving(name, () => k.at(s * SHOULDER[0], SHOULDER[1], SHOULDER[2], () => {
      const p = (x: number, y: number, z: number): V3 => [s * x, y, z];
      k.tube(bend([p(-0.12, 0.02, 0), p(0.08, -0.06, 0.01), p(0.17, -0.34, 0.04), p(0.2, -0.66, 0.1)], 2), 0.135, { m: "robe", sides: 12, r2: 0.19 });
      k.at(...p(0.2, -0.66, 0.1), () => k.turn(-10, 0, s * 4, () => (k.hoop(0.185, 0.034, { m: "gold", seg: 14, sides: 5 }), k.at(0, 0.09, 0, () => k.hoop(0.182, 0.026, { m: "trim", seg: 14, sides: 4 })), k.at(0, -0.03, 0, () => k.lathe([[0.15, 0], [0.16, 0.06]], 14, { m: "snow" })))));
      // The shoulder is a cushion with a cloud on it.
      k.at(...p(0.05, 0.02, 0.01), () => k.turn(0, 0, -s * 28, () => (k.at(0, -0.09, 0, () => k.lathe([[0.2, 0], [0.225, 0.03], [0.17, 0.13], [0.08, 0.18], [0, 0.19]], 16, { m: "trim" })), k.at(0, -0.08, 0, () => k.hoop(0.215, 0.028, { m: "gold", seg: 18, sides: 5 })), k.at(0, 0.13, 0, () => pompon(k, 0.05, "sun", 9)))));
      // A great open hand.
      k.at(...p(0.215, -0.82, 0.14), () => (blob(k, [0, 0, 0], [0.115, 0.125, 0.075], "skin", 10), [-0.075, -0.025, 0.025, 0.075].forEach((x, i) => k.tube([[x, -0.07, 0], [x * 1.12, -0.17 - (i % 3 ? 0.025 : 0), 0.02], [x * 1.1, -0.21 - (i % 3 ? 0.03 : 0), 0.05]], 0.036, { m: "skin", sides: 6, r2: 0.03 })), k.tube([p(-0.08, 0.02, 0.03), p(-0.15, -0.05, 0.07), p(-0.14, -0.11, 0.09)], 0.036, { m: "skin", sides: 6, r2: 0.03, soft: true })));
    }));
  },
});

const hide = (c: string): Mat => ({ c, t: T.plaster, r: 0.34, s: 0.1 });
/** One is red, and looks as if he could see a thousand miles; the other green, and has just heard something that makes him laugh. */
export const giantRed = giant({ stern: true }, { skin: hide("#dc6238"), cheek: hide("#ff9a62"), robe: fabric("#cf1f22"), robe2: fabric("#ff8a1f"), trim: lacquer("#8f1330", 0.4) });
export const giantGreen = giant({ stern: false }, { skin: hide("#5cbf5e"), cheek: hide("#b8e25c"), tongue: lacquer("#ff7078"), robe: fabric("#128a55"), robe2: fabric("#ffb52a"), trim: lacquer("#0f5f7a", 0.4) });
