/** 福德宮: a country temple of brick, no larger than a farmhouse, with a roof of tin before it so that nobody has to pray in the rain. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V3 } from "@leeabc/engine/kit";
import { bulbs, lantern, paints, script } from "../../street.ts";
import { bracket, phoenix, posy, swallowtail, tiled, on, verge } from "../../temple.ts";
import type { Sweep } from "../../temple.ts";
import { banyan, lamp, LAMPS } from "./banyan.ts";
import { ingot } from "./god.ts";

/** Floor of the hall, face of the wall, line of the columns, half the width of the house, half that of its open front, height of the lintel. */
const FLOOR = 0.5, WALL = -0.35, PORCH = 1.05, HALF = 5.0, OPEN = 1.75, HEAD = 3.75;
const ROOF: Sweep = { w: 11.2, run: 2.65, drop: 1.5, lift: 0.5, y: 6.0, z: -0.9 };
/** The sheet of tin: where it begins under the eaves, where it ends, and how wide it is. */
const TIN = { y: 4.42, z: 1.0, low: 3.92, far: 3.4, w: 6.6 } as const;
/** Lanterns under the tin, from the middle outwards. */
const HUNG = [[-1.62, 0.36], [1.62, 0.36], [-2.95, 0.28], [2.95, 0.28]] as const;

/** 圓窗: a round window with bars like bamboo before a lit room. */
function porthole(k: Kit, r: number) {
  k.turn(90, 0, 0, () => {
    k.at(0, 0.02, 0, () => k.drum(r, 0.02, 24, { m: "hall", b: 0 }));
    k.lathe([[r + 0.2, 0], [r + 0.2, 0.12], [r + 0.13, 0.19], [r + 0.03, 0.15], [r, 0.04]], 28, { m: "carved" });
  });
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) { const h = Math.sqrt(1 - f * f) * r; k.at(f * r, -h, 0.1, () => k.lathe([[0.055, 0], [0.045, h * 0.64], [0.07, h * 0.67], [0.045, h * 0.7], [0.045, h * 1.3], [0.07, h * 1.33], [0.045, h * 1.36], [0.055, h * 2]], 7, { m: "green" })); }
}
/** 八仙彩: a red cloth hung before a table, with a hem of gold, a fringe, and a character or a flower stitched on it. It hangs from the origin and faces +z. */
function hanging(k: Kit, w: number, h: number, text = "") {
  k.at(0, -h, 0, () => k.box(w, h, 0.04, { m: "cloth", b: 0 }));
  for (const y of [-0.12, -h + 0.02]) k.at(0, y, 0.02, () => k.box(w, 0.06, 0.04, { m: "gold", b: 0 }));
  k.row(Math.round(w / 0.1), w - 0.08, () => k.at(0, -h - 0.09, 0.01, () => k.box(0.045, 0.11, 0.02, { m: "gold", b: 0 })));
  // A valance of petals lies over it.
  k.row(Math.round(w / 0.36), w - 0.36, (i) => k.at(0, -0.06, 0.035, () => k.prism([[-0.17, 0], [-0.13, -0.17], [0, -0.25], [0.13, -0.17], [0.17, 0]], 0.03, { m: i % 2 ? "sun" : "mint", b: 0 })));
  if (text) k.at(0, -h * 0.6, 0.04, () => script(k, text, h * 0.46, "letters"));
  k.pair(() => k.at(w * 0.34, -h * 0.6 - 0.12, 0.04, () => posy(k, 0.12, "coral")));
}
/** What people bring: oranges in a pile, a pineapple, a papaya, red cakes of rice and a bowl of incense. */
function offerings(k: Kit, w: number) {
  const pile = (m: string, r: number) => { for (const [y, n, d] of [[0, 5, 1.7], [1.5, 3, 1.02], [2.9, 1, 0]] as const) k.around(n, d * r, () => k.at(0, 0.09 + y * r, 0, () => k.ball(r, 8, { m })), y * 30); k.lathe([[0.1, 0], [0.06, 0.05], [r * 2.7, 0.08], [r * 2.8, 0.11], [0, 0.1]], 14, { m: "snow" }); };
  k.at(-w * 0.32, 0, 0, () => pile("tile", 0.09));
  k.at(w * 0.33, 0, 0, () => pile("coral", 0.08));
  k.at(w * 0.02, 0, -0.05, () => {
    k.lathe([[0.1, 0], [0.15, 0.08], [0.155, 0.2], [0.11, 0.34], [0, 0.38]], 9, { m: "sun" });
    for (let i = 0; i < 9; i++) k.at(0, 0.33, 0, () => k.turn(12 + (i % 3) * 16, i * 137, 0, () => k.lathe([[0.03, 0], [0.026, 0.12], [0, 0.26]], 4, { m: "green" })));
  });
  k.at(-w * 0.08, 0.02, 0.14, () => k.turn(0, 40, 90, () => k.lathe([[0, -0.17], [0.05, -0.14], [0.085, -0.02], [0.06, 0.12], [0, 0.17]], 9, { m: "tile" })));
}
/** The god as he sits in his niche: small, gilt by two hundred years of incense, with a halo of light. */
function altar(k: Kit) {
  k.at(0, 0, -0.55, () => k.box(OPEN * 2 + 0.6, 3.5, 0.06, { m: "crimson", b: 0 }));
  k.at(0, 1.95, -0.5, () => k.turn(90, 0, 0, () => (k.drum(0.82, 0.02, 30, { m: "hall", b: 0 }), k.hoop(0.88, 0.055, { m: "gold", seg: 30, sides: 5 }), k.hoop(0.98, 0.025, { m: "gold", seg: 30, sides: 4 }))));
  // A wall of small lamps on either side, each lit for somebody.
  k.pair(() => k.at(1.42, 1.35, -0.48, () => { for (let i = 0; i < 40; i++) k.at((i % 5) * 0.145 - 0.29, Math.floor(i / 5) * 0.22, 0, () => k.box(0.075, 0.12, 0.05, { m: "hall", b: 0 })); }));
  k.at(0, 0.98, -0.06, () => k.scale(1.12, 1.12, 1.12, () => {
    k.lathe([[0.4, 0], [0.42, 0.05], [0.36, 0.3], [0.3, 0.52], [0.17, 0.72]], 18, { m: "letters" });
    k.pair(() => k.tube([[0.2, 0.6, 0], [0.38, 0.42, 0.1], [0.24, 0.3, 0.26]], 0.1, { m: "letters", sides: 7, soft: true }));
    k.at(0, 0.66, 0.02, () => k.ball(0.25, 16, { m: "skin" }));
    k.at(0, 0.74, 0.18, () => k.scale(1, 1, 0.55, () => k.lathe([[0, -0.4], [0.07, -0.3], [0.15, -0.08], [0.17, 0.06], [0, 0.1]], 12, { m: "beard" })));
    k.pair(() => (k.tube([[0.03, 0.89, 0.25], [0.09, 0.92, 0.24], [0.17, 0.87, 0.2]], 0.022, { m: "beard", sides: 5, soft: true }), k.at(0.09, 0.93, 0.235, () => k.tube([[-0.035, 0, 0], [0, 0.02, 0.004], [0.035, 0, 0]], 0.011, { m: "bark", sides: 4 }))));
    k.at(0, 1.02, 0, () => (k.lathe([[0.26, 0], [0.27, 0.09], [0.25, 0.2], [0, 0.24]], 16, { m: "hall" }), k.at(0, 0, 0.25, () => k.scale(1, 1, 0.5, () => k.ball(0.055, 8, { m: "green" }))), k.at(0, 0.02, -0.18, () => k.scale(1, 1, 0.2, () => k.ball(0.18, 12, { m: "hall" })))));
    k.at(0.3, 0.3, 0.3, () => ingot(k, 0.13, "gold", 8));
  }));
  k.at(0, 0, 0.12, () => {
    k.box(2.5, 0.9, 0.6, { m: "crimson", b: 0.02 });
    k.at(0, 0.88, 0, () => k.box(2.66, 0.1, 0.72, { m: "red", b: 0.02 }));
    k.at(0, 0.9, 0.33, () => hanging(k, 2.5, 0.78, "福"));
    k.pair(() => k.at(0.98, 0.98, 0.12, () => (k.lathe([[0.1, 0], [0.04, 0.06], [0.055, 0.34], [0.03, 0.4]], 8, { m: "paper" }), k.at(0, 0.4, 0, () => k.ball(0.06, 7, { m: "bulb" })))));
  });
}
/** The hall: brick over a foot of granite, open in the middle as wide as a barn. */
function house(k: Kit) {
  k.at(0, 0, -0.75, () => (k.box(HALF * 2 + 0.9, FLOOR - 0.1, 4.7, { m: "carved", b: 0.03 }), k.at(0, FLOOR - 0.12, 0, () => k.box(HALF * 2 + 1.1, 0.12, 4.9, { m: "carved", b: 0.03 }))));
  k.at(0, 0, 2.05, () => k.stairs(3.7, FLOOR, 1.0, 3, { m: "carved", b: 0.02 }));
  k.at(0, FLOOR, 0, () => {
    k.at(0, 0, -1.5, () => altar(k));
    // Beside the open front, on red boards, the name of the house and of whom it belongs to.
    for (const [x, text] of [[OPEN + 0.72, "福德"], [-OPEN - 0.72, "正神"]] as const) k.at(x, 1.0, WALL + 0.05, () => {
      k.box(0.52, 2.0, 0.07, { m: "gold", b: 0.02 });
      k.at(0, 0.05, 0.03, () => k.box(0.43, 1.9, 0.07, { m: "crimson", b: 0 }));
      k.at(0, 1.0, 0.08, () => script(k, text, 0.36, "letters", { down: true, gap: 2.2 }));
    });
    k.pair(() => {
      const w = HALF - OPEN, mid = (HALF + OPEN) / 2;
      k.at(mid, 0, WALL - 0.9, () => (k.box(w, 0.8, 1.8, { m: "carved", b: 0.02 }), k.at(0, 0.78, -0.02, () => k.box(w, 3.4, 1.76, { m: "brick", b: 0 })), k.at(0, 0.78, 0.9, () => k.box(w + 0.02, 0.09, 0.08, { m: "carved", b: 0.02 }))));
      k.at(HALF - 0.16, 0.86, WALL, () => k.box(0.36, 3.2, 0.14, { m: "carved", b: 0.02 }));
      // The frame of the open front, and beside it the names of the house on red boards.
      k.at(OPEN + 0.02, 0, WALL + 0.02, () => k.box(0.26, HEAD - FLOOR, 0.42, { m: "red", b: 0.03 }));
      k.at(3.98, 2.0, WALL, () => porthole(k, 0.6));
      // Panels of green glaze let into the foot of the wall.
      k.at(3.7, 0.14, WALL + 0.02, () => (k.box(1.9, 0.52, 0.05, { m: "carved", b: 0.015 }), k.row(5, 1.5, () => k.at(0, 0.1, 0.03, () => k.lathe([[0.1, 0], [0.06, 0.06], [0.13, 0.17], [0.06, 0.27], [0.1, 0.32]], 7, { m: "teal" })))));
    });
    k.at(0, HEAD - FLOOR - 0.05, WALL - 0.9, () => k.box(OPEN * 2 + 0.2, 1.0, 1.7, { m: "brick", b: 0 }));
    k.at(0, HEAD - FLOOR - 0.26, WALL + 0.04, () => (k.box(OPEN * 2 + 0.5, 0.36, 0.46, { m: "blue", b: 0.02 }), k.at(0, 0.03, 0.22, () => (k.box(OPEN * 2 + 0.5, 0.05, 0.05, { m: "gold", b: 0 }), k.at(0, 0.25, 0, () => k.box(OPEN * 2 + 0.5, 0.05, 0.05, { m: "gold", b: 0 })), k.row(9, 3.1, (i) => k.at(0, 0.06, 0, () => k.ball(0.075, 7, { m: i % 2 ? "sun" : "coral" })))))));
    k.at(0, HEAD - FLOOR - 0.3, WALL + 0.26, () => k.row(13, OPEN * 2 - 0.1, (i) => k.at(0, -0.2 - Math.abs(i - 6) * 0.03, 0, () => k.box(0.25, 0.3 + Math.abs(i - 6) * 0.03, 0.04, { m: i % 2 ? "gold" : "cloth", b: 0 }))));
  });
  // Red columns on drums of stone carry the eaves.
  k.pair(() => { for (const x of [OPEN + 0.25, HALF - 0.05]) k.at(x, FLOOR, PORCH, () => {
    k.lathe([[0.32, 0], [0.33, 0.1], [0.24, 0.2], [0.29, 0.34], [0.2, 0.42]], 14, { m: "carved" });
    k.at(0, 0.4, 0, () => k.lathe([[0.19, 0], [0.18, 3.35]], 14, { m: "red" }));
    for (const y of [0.42, 3.3]) k.at(0, y, 0, () => k.lathe([[0.19, 0], [0.225, 0.04], [0.225, 0.1], [0.19, 0.14]], 14, { m: "gold" }));
  }); });
  k.at(0, 4.02, PORCH, () => {
    k.box(HALF * 2 + 0.4, 0.4, 0.3, { m: "teal", b: 0.02 });
    for (const y of [0.02, 0.32]) k.at(0, y, 0.16, () => k.box(HALF * 2 + 0.42, 0.06, 0.04, { m: "gold", b: 0 }));
    k.pair(() => k.at(4.35, 0.2, 0.16, () => k.row(4, 1.1, (i) => k.at(0, -0.09, 0, () => k.ball(0.08, 7, { m: i % 2 ? "coral" : "sun" })))));
    k.at(0, 0.4, -0.02, () => k.row(17, HALF * 2 + 0.1, (i) => k.scale(0.8, 0.75, 0.8, () => bracket(k, i % 2 ? "blue" : "green"))));
    k.at(0, 0.36, -0.2, () => k.box(HALF * 2 + 0.3, 0.62, 0.12, { m: "crimson", b: 0 }));
  });
}
/** A roof whose ends turn up no more than a farmer would think proper, and on its ridge the pearl of the earth between two birds. */
function roof(k: Kit) {
  tiled(k, ROOF, 7);
  k.pair(() => verge(k, ROOF, 0.985));
  k.at(0, 4.5, ROOF.z - 0.45, () => k.box(HALF * 2, 1.45, 0.4, { m: "brick", b: 0 }));
  swallowtail(k, { half: 5.35, y: ROOF.y - 0.05, z: ROOF.z, h: 0.62, lift: 1.05, reach: 0.45 });
  k.at(0, ROOF.y + 0.66, ROOF.z, () => {
    k.lathe([[0.5, 0], [0.42, 0.1], [0.2, 0.16], [0.34, 0.3], [0.4, 0.46], [0.32, 0.62], [0.17, 0.72], [0.24, 0.84], [0.25, 0.95], [0.16, 1.05], [0.05, 1.12], [0, 1.24]], 18, { m: "sun" });
    k.at(0, 0.7, 0, () => k.hoop(0.19, 0.045, { m: "cloth", seg: 16, sides: 5 }));
    k.around(9, 0.5, (i) => k.at(0, 0, 0, () => posy(k, 0.13, i % 2 ? "coral" : "snow")), 90, 180);
    k.pair(() => { for (const [x, m] of [[1.15, "coral"], [2.65, "azure"], [3.7, "coral"]] as const) k.at(x, (x / 5.8) ** 3.6 * 1.05 - 0.04, 0, () => posy(k, 0.17, m)); });
    k.pair(() => k.at(1.95, 0.02, 0, () => k.scale(-1, 1, 1, () => phoenix(k, "mint"))));
  });
}
/** 拜亭: four posts, a sheet of corrugated tin painted green long ago, and every bulb the village could spare. */
function porch(k: Kit) {
  const long = Math.hypot(TIN.far - TIN.z, TIN.y - TIN.low), pitch = (Math.atan2(TIN.y - TIN.low, TIN.far - TIN.z) * 180) / Math.PI;
  k.at(0, TIN.y, TIN.z, () => k.turn(pitch, 0, 0, () => {
    k.at(0, -0.03, long / 2, () => k.box(TIN.w, 0.03, long, { m: "tin", b: 0 }));
    k.row(41, TIN.w - 0.1, () => k.tube([[0, 0, 0], [0, 0, long + 0.04]], 0.062, { m: "tin", sides: 6 }));
    for (const z of [0.35, long * 0.55, long - 0.2]) k.at(0, -0.15, z, () => k.box(TIN.w - 0.1, 0.1, 0.08, { m: "tin", b: 0 }));
  }));
  k.at(0, TIN.low - 0.24, TIN.far - 0.06, () => k.box(TIN.w, 0.2, 0.07, { m: "red", b: 0.02 }));
  k.pair(() => {
    k.at(TIN.w / 2 - 0.2, 0, TIN.far - 0.25, () => (k.lathe([[0.16, 0], [0.16, 0.12], [0.07, 0.14], [0.065, TIN.low - 0.12]], 10, { m: "tin" }), k.at(0, 1.2, 0, () => k.lathe([[0.072, 0], [0.072, 1.7]], 10, { m: "cloth" }))));
    k.tube([[TIN.w / 2 - 0.2, 3.1, TIN.far - 0.25], [TIN.w / 2 - 0.85, TIN.low - 0.14, TIN.far - 0.25]], 0.035, { m: "tin", sides: 5 });
  });
  // Tables for whatever has been brought, each with its red cloth.
  for (const x of [-2.62, 2.62]) k.at(x, 0, 2.62, () => {
    k.at(0, 0.98, 0, () => k.box(1.42, 0.07, 0.72, { m: "red", b: 0.02 }));
    for (const [X, z] of [[0.62, 0.28], [-0.62, 0.28], [0.62, -0.28], [-0.62, -0.28]] as const) k.at(X, 0, z, () => k.box(0.09, 0.98, 0.09, { m: "crimson", b: 0 }));
    k.at(0, 1.04, 0.37, () => hanging(k, 1.42, 0.82, "福"));
    k.at(0, 1.05, 0, () => offerings(k, 1.4));
  });
  const edge = (n: number, y: number, z: number, w: number): V3[] => Array.from({ length: n }, (_, i) => [-w / 2 + (w * i) / (n - 1), y, z]);
  bulbs(k, edge(25, TIN.low - 0.26, TIN.far - 0.02, TIN.w - 0.1), 0.06);
  bulbs(k, edge(15, TIN.low - 0.02, 2.2, TIN.w - 0.6), 0.05);
}
/** The board with the name, set up on the tin where everybody can read it from the fields. */
const sign = (k: Kit) => k.at(0, 4.28, 2.35, () => {
  k.pair(() => k.tube([[1.9, 0.9, -0.05], [1.9, 0.0, -0.95]], 0.05, { m: "tin", sides: 5 }));
  k.turn(5, 0, 0, () => {
    k.box(4.7, 1.46, 0.16, { m: "gold", b: 0.06 });
    k.at(0, 0.13, 0.06, () => k.box(4.42, 1.2, 0.14, { m: "crimson", b: 0.02 }));
    k.at(0, 0.73, 0.15, () => script(k, "福德宮", 0.96, "letters", { gap: 1.42, bold: 0.105 }));
    const w = 2.32, h = 1.38, ring = (n: number, a: V3, b: V3): V3[] => Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, 0.14]);
    bulbs(k, [...ring(17, [-w, h, 0], [w, h, 0]), ...ring(5, [w, h, 0], [w, 0.13, 0]), ...ring(17, [w, 0.13, 0], [-w, 0.13, 0]), ...ring(5, [-w, 0.13, 0], [-w, h, 0])], 0.05);
    k.at(0, 1.44, 0.02, () => { for (const [x, r, m] of [[0, 0.24, "coral"], [-0.36, 0.17, "azure"], [0.36, 0.17, "azure"], [-0.66, 0.13, "coral"], [0.66, 0.13, "coral"]] as const) k.at(x, -0.06, 0, () => posy(k, r, m)); });
  });
});

export const temple: Model = {
  mats: {
    ...paints("red", "crimson", "gold", "blue", "teal", "green", "carved", "tile", "paper", "bulb", "letters"),
    cloth: { c: "#d8261a", t: T.glow, r: 0.8, g: 0.3 }, skin: { c: "#ffb088", t: T.glow, r: 0.5, g: 0.6 }, beard: { c: "#fff0d8", t: T.glow, r: 0.6, g: 0.62 },
    porcelain: { c: "#2f8f9a", t: T.marble, r: 0.28, s: 0.6 }, azure: { c: "#2f6fd6", t: T.leaf, r: 0.3, s: 0.3 }, coral: { c: "#e0483a", t: T.marble, r: 0.3, s: 0.4 }, sun: { c: "#ffc23a", t: T.leaf, r: 0.3, s: 0.3 }, mint: { c: "#35b27c", t: T.leaf, r: 0.3, s: 0.3 }, snow: { c: "#f4ecd8", t: T.leaf, r: 0.3, s: 0.3 },
    hall: { c: "#ff9a3c", t: T.glow, r: 0.4, g: 0.85 }, brick: { c: "#b04a2e", t: T.brick, r: 0.82, s: 0.26 }, tin: { c: "#4f8f82", t: T.metal, r: 0.5, m: 0.35, s: 0.3 },
    bark: { c: "#a4845f", t: T.wood, r: 0.9, s: 0.16 }, leaf: { c: "#3f7a33", t: T.leaf, r: 0.75, s: 0.3 }, young: { c: "#8fb43e", t: T.leaf, r: 0.7, s: 0.3 },
  },
  parts: Object.fromEntries([...HUNG.map(([x], i) => [`lantern${i}`, { at: [x, TIN.low - 0.2, 2.95] as const, axis: [0, 0, 1] as const, swing: 0.35 }]), ...LAMPS.map(([x, y, z], i) => [`lamp${i}`, { at: [x, y, z] as const, axis: [0, 0, 1] as const, swing: 0.5 }])]),
  build(k) {
    house(k);
    roof(k);
    porch(k);
    sign(k);
    const [n, w] = [35, ROOF];
    bulbs(k, Array.from({ length: n }, (_, i): V3 => { const [x, y, z] = on(w, -0.97 + (1.94 * i) / (n - 1), 1); return [x, y - 0.17, z + 0.02]; }), 0.06);
    HUNG.forEach(([x, r], i) => k.moving(`lantern${i}`, () => k.at(x, TIN.low - 0.2, 2.95, () => lantern(k, r, { drop: 0.1, seg: 16, ribs: "crimson" }))));
    banyan(k);
    LAMPS.forEach((l, i) => k.moving(`lamp${i}`, () => lamp(k, l)));
  },
};
