/** 旗: what goes before the gods is cloth: a broad one with a dragon on it between two poles, and tall red ones in a row. */
import type { Kit, Model, V2, V3 } from "@leeabc/engine/kit";
import { fabric, lacquer, lit } from "../../acts.ts";
import { paints } from "../../street.ts";
import { dragon } from "../../temple.ts";
import { along, beads, drape, flower, fringe, GILT, plate, pompon, studs, tassel } from "./trim.ts";

/** The head of a pole: a gourd, a collar and a spear, from the origin up. */
const spear = (k: Kit, s: number) => (k.lathe([[0.05 * s, 0], [0.085 * s, 0.05 * s], [0.04 * s, 0.11 * s], [0.06 * s, 0.15 * s], [0.03 * s, 0.19 * s]], 9, { m: "gold" }), k.at(0, 0.17 * s, 0, () => k.prism([[-0.03 * s, 0], [0.03 * s, 0], [0.085 * s, 0.1 * s], [0, 0.3 * s], [-0.085 * s, 0.1 * s]], 0.03 * s, { m: "gold", b: 0 })));

/** Half the width of the cloth, where it ends below and above. */
const HALF = 1.1, LOW = 1.42, HIGH = 2.6, waft = (x: number) => 0.035 * Math.sin(x * 5.4 + 0.6);
/** 頭旗、橫彩: the banner that walks first. Heavy silk, a dragon stitched so thickly that it stands out, a pearl, clouds and waves. */
export const banner: Model = {
  mats: {
    ...paints("bulb"), gold: GILT, cloth: fabric("#d3171d"), back: fabric("#8c1236"), hem: fabric("#ffb61f"), azure: fabric("#1f6fd6"), mint: fabric("#18a878"), rose: fabric("#ff4f86"), snow: fabric("#fff2dc"), sun: fabric("#ffcf3a"), pole: lacquer("#c41c1c"), coral: lacquer("#ff5a2a"), dark: lacquer("#17100f", 0.15), hide: { ...GILT, c: "#ffc236", m: 0.25, s: 0.8 }, pearl: lit("#ff5a2a", 2), seam: lit("#ffd45a", 1.6),
  },
  parts: { cloth: { at: [0, 2.72, 0], axis: [1, 0, 0], swing: 0.9 } },
  loose: true,
  build(k) {
    k.pair(() => {
      k.tube([[1.22, 0, 0], [1.22, 2.66, 0]], 0.036, { m: "pole", sides: 9 });
      for (const y of [0.04, 0.9, 1.0, 1.9, 2.55]) k.at(1.22, y, 0, () => k.lathe([[0.037, -0.02], [0.05, -0.01], [0.05, 0.02], [0.037, 0.03]], 9, { m: "gold" }));
      // Red cloth wound round where the hands go.
      for (let i = 0; i < 4; i++) k.at(1.22, 0.93 - i * 0.055, 0, () => k.turn(8, 0, 6, () => k.hoop(0.04, 0.022, { m: i % 2 ? "hem" : "cloth", seg: 9, sides: 4 })));
      k.at(1.22, 2.66, 0, () => spear(k, 0.74));
      k.at(1.22, 2.6, 0, () => k.around(6, 0.055, (i) => pompon(k, 0.05, (["rose", "sun", "mint"] as const)[i % 3]!, 8)));
      k.at(1.22, 2.5, 0.05, () => tassel(k, 0.62, "rose"));
    });
    // The bar it hangs from, dressed with flowers and small lamps.
    k.tube([[-1.2, 2.7, 0], [1.2, 2.7, 0]], 0.03, { m: "pole", sides: 8 });
    k.row(9, 2.0, (i) => k.at(0, 2.71, 0.03, () => flower(k, i === 4 ? 0.13 : 0.085, (["rose", "sun", "azure", "snow"] as const)[i % 4]!, i % 2 ? "rose" : "sun", "gold", 6)));
    beads(k, along(8, (t): V3 => [(t - 0.5) * 2.24, 2.77, 0]), 0.026, "bulb");
    k.moving("cloth", () => {
      drape(k, -HALF, HALF, 14, waft, () => LOW, () => HIGH + 0.08, 0.02, "cloth");
      k.at(0, 0, -0.014, () => drape(k, -HALF + 0.03, HALF - 0.03, 14, waft, () => LOW + 0.03, () => HIGH, 0.02, "back"));
      // Borders: gold without, blue within, and a row of studs between them.
      for (const z of [0.013, -0.028]) k.at(0, 0, z, () => {
        for (const [lo, hi, m] of [[LOW, LOW + 0.05, "hem"], [LOW + 0.05, LOW + 0.14, "azure"], [LOW + 0.14, LOW + 0.165, "hem"], [HIGH - 0.02, HIGH + 0.08, "hem"]] as const) drape(k, -HALF, HALF, 14, waft, () => lo, () => hi, 0.014, m);
        for (const x of [-HALF, HALF - 0.05]) drape(k, x, x + 0.05, 1, waft, () => LOW, () => HIGH, 0.016, "hem");
      });
      studs(k, along(21, (t): V3 => { const x = (t - 0.5) * 2.04; return [x, LOW + 0.095, waft(x) + 0.02]; }), 0.024, (i) => (i % 2 ? "snow" : "seam"));
      // The dragon runs through the clouds after its pearl. It is flat, as all things of thread are.
      k.at(0, 0, 0.055, () => k.scale(1, 1, 0.42, () => {
        const way = (t: number): V3 => [-0.9 + t * 1.2, 2.06 + Math.sin(t * 13.2 + 0.9) * (0.2 - t * 0.02) + t * 0.05, 0.09 + Math.cos(t * 13.2) * 0.04];
        dragon(k, way, [0.92, 0.1, 0.45], { m: "hide", belt: "gold", fin: "coral", r: 0.1, n: 38, legs: [0.27, 0.32, 0.68, 0.73] });
        for (const a of [-50, -10, 30]) k.at(...way(0), () => k.turn(0, 0, 75 + a, () => k.lathe([[0.02, 0], [0.05, 0.08], [0, 0.22]], 5, { m: "coral" })));
      }));
      k.at(0.84, 2.24, 0.05, () => (plate(k, 0.1, 0.03, "pearl", 16), [0, 60, 120, 180, 240, 300].forEach((a) => k.turn(0, 0, a, () => k.prism([[-0.045, 0.1], [0.045, 0.1], [0.05, 0.15], [0.09, 0.2], [0, 0.18]], 0.02, { m: "sun", b: 0 })))));
      // Waves under it, clouds about it.
      k.row(9, 1.76, (i) => k.at(0, LOW + 0.165, 0.03, () => { for (const [q, m] of [[1, i % 2 ? "azure" : "mint"], [0.66, "snow"], [0.36, i % 2 ? "mint" : "azure"]] as const) k.at(0, 0, 0.012 * (1 - q) * 2, () => k.prism(along(8, (t): V2 => [Math.cos(t * Math.PI) * 0.125 * q, Math.sin(t * Math.PI) * 0.17 * q]), 0.02, { m, b: 0 })); }));
      for (const [x, y, s, m] of [[-0.9, 2.42, 1, "snow"], [0.35, 1.8, 0.9, "rose"], [-0.32, 2.42, 0.8, "mint"], [0.92, 1.82, 0.8, "snow"], [-0.6, 1.76, 0.75, "sun"]] as const) k.at(x, y, 0.035, () => { for (const [dx, r] of [[-0.09, 0.05], [0, 0.075], [0.09, 0.055]] as const) k.at(dx * s, r * s * 0.5, 0, () => plate(k, r * s, 0.02, m, 10)); k.at(0, -0.02 * s, 0.005, () => k.box(0.26 * s, 0.035 * s, 0.02, { m, b: 0 })); });
      // On the other side a round peony.
      k.at(0, 2.08, -0.04, () => k.turn(0, 180, 0, () => (plate(k, 0.38, 0.015, "hem", 24), k.at(0, 0, 0.02, () => plate(k, 0.34, 0.012, "azure", 24)), k.at(0, 0, 0.05, () => k.scale(1, 1, 0.4, () => flower(k, 0.28, "rose", "sun", "gold", 8))))));
      // A fringe, and three tongues of silk that hang lower than the rest.
      k.at(0, LOW + 0.01, 0, () => fringe(k, 2 * HALF, 0.17, 40, "sun", "hem"));
      k.row(3, 1.5, (i) => k.at(0, LOW + 0.02, 0.012, () => (k.prism([[-0.12, 0], [-0.12, -0.24], [0, -0.36], [0.12, -0.24], [0.12, 0]], 0.025, { m: "hem", b: 0 }), k.at(0, 0, 0.012, () => k.prism([[-0.09, 0], [-0.09, -0.225], [0, -0.315], [0.09, -0.225], [0.09, 0]], 0.02, { m: i % 2 ? "azure" : "mint", b: 0 })), k.at(0, -0.15, 0.024, () => flower(k, 0.06, "rose", "sun", "gold", 5)), k.at(0, -0.35, 0, () => tassel(k, 0.13, "cloth")))));
    });
  },
};

/** 令旗: a flag of command, red, three-cornered, with an edge like fire. Ten of them stand in a row, so there is little on it. */
export const flag: Model = {
  mats: { gold: GILT, pole: lacquer("#8f1a16"), cloth: fabric("#dc1a1c"), hem: fabric("#ffb61f"), pom: fabric("#ff4f86") },
  parts: { cloth: { at: [0, 2.2, 0], axis: [0, 1, 0], swing: 1 } },
  loose: true,
  build(k) {
    k.tube([[0, 0, 0], [0, 3.08, 0]], 0.03, { m: "pole", sides: 8 });
    for (const y of [0.03, 1.5, 3.02]) k.at(0, y, 0, () => k.lathe([[0.03, -0.025], [0.046, 0], [0.03, 0.025]], 8, { m: "gold" }));
    k.at(0, 3.06, 0, () => spear(k, 0.72));
    k.at(0, 3.0, 0, () => k.hoop(0.045, 0.04, { m: "pom", seg: 8, sides: 5 }));
    k.moving("cloth", () => {
      const X = 1.32, wave = (x: number) => 0.07 * Math.sin(x * 4.6) * Math.min(1, x * 2.2), hi = (x: number) => 2.92 - 0.42 * x - 0.05 * Math.sin(x * 2.4), lo = (x: number) => 1.62 + 0.52 * x - 0.06 * Math.sin(x * 2.4);
      drape(k, 0.03, X - 0.08, 7, wave, (x) => Math.min(lo(x), hi(x) - 0.002), hi, 0.022, "cloth");
      // A yellow hem, and tongues of fire along it, all blown towards the tip.
      for (const [a, b] of [[(x: number) => hi(x) - 0.07, hi], [lo, (x: number) => lo(x) + 0.07]] as const) drape(k, 0.03, X - 0.1, 7, wave, a, b, 0.05, "hem");
      const tongue = (x: number, y: number) => k.at(x, y, wave(x + 0.08), () => k.turn(0, 0, -25, () => k.prism([[-0.1, -0.02], [0.1, -0.02], [0.17, 0.07], [0.32, 0.17], [0.1, 0.15], [-0.05, 0.08]], 0.02, { m: "hem", b: 0 })));
      for (let i = 0; i < 6; i++) { const x = 0.15 + i * 0.19; tongue(x, hi(x)); k.scale(1, -1, 1, () => tongue(x, -lo(x))); }
      k.at(X - 0.12, (hi(X - 0.12) + lo(X - 0.12)) / 2, wave(X - 0.05), () => k.prism([[-0.05, -0.12], [0.12, -0.06], [0.2, -0.05], [0.36, 0.03], [0.14, 0.05], [-0.05, 0.12]], 0.056, { m: "hem", b: 0 }));
      // A sun with rays, on either side.
      for (const y of [0, 180]) k.at(0.44, 2.27, wave(0.44), () => k.turn(0, y, 0, () => k.at(0, 0, 0.036, () => { plate(k, 0.2, 0.016, "hem", 13); k.at(0, 0, 0.012, () => plate(k, 0.155, 0.012, "cloth", 13)); k.at(0, 0, 0.026, () => flower(k, 0.11, "hem", "gold", "pom", 6)); })));
    });
    k.at(0.02, 2.96, 0.05, () => tassel(k, 0.5, "hem"));
  },
};
