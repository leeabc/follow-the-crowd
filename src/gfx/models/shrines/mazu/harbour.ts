/** What stands about her temple: houses of fishermen, a lighthouse, sampans waiting for a coat of paint, and the fleet with its lamps lit. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { flowing, pad } from "../../prince.ts";
import { arc, bulbs, lantern, paints, script, slack } from "../../street.ts";

/** Width of a house, the line of its front, and the heights of its lower and its upper storey. */
const W = 5, FRONT = 1.4, LOW = 2.75, HIGH = 2.45;
const paint = (c: string, r = 0.55): Mat => ({ c, t: T.wood, r, s: 0.3 }), lit = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.3, g }), wall = (c: string, t: number = T.plaster): Mat => ({ c, t, r: 0.85, s: 0.3 });
/** Paints of the harbour: sun-bleached wood, glass, rope and rust. */
const HARBOUR: Record<string, Mat> = {
  ...paints("timber", "gold", "pane", "paper", "letters", "bulb", "iron"), stone: { c: "#8f897c", t: T.stone, r: 0.85, s: 0.24 }, roof: { c: "#b8502f", t: T.tile, r: 0.6, s: 0.25 }, white: paint("#f0ead8"), blue: paint("#2178b8"), teal: paint("#1f9d92"), red: paint("#d23a2a"), yellow: paint("#f0b62c"),
  rope: { c: "#c8a873", t: T.canvas, r: 0.9 }, squid: { c: "#f3c7a4", t: T.glow, r: 0.5, g: 0.5 }, glassA: lit("#28c7c0", 0.75), glassB: lit("#3f8cff", 0.7), glassC: lit("#ffb648", 0.9),
};

// ---- small things of the sea ----

/** A glass float in its net, hanging from the origin. */
const float = (k: Kit, r: number, m: string) => { k.at(0, -r * 2, 0, () => k.ball(r, 10, { m })); for (const a of [0, 90]) k.at(0, -r, 0, () => k.turn(90, 0, a, () => k.hoop(r * 1.03, r * 0.07, { m: "rope", seg: 12, sides: 3 }))); };
/** 魷魚乾: a squid cut open and hung up to dry. */
const squid = (k: Kit, s: number) => k.scale(s, s, s, () => {
  k.prism([[0, -0.62], [0.13, -0.56], [0.15, -0.3], [0.13, -0.14], [0.24, -0.04], [0, 0.12], [-0.24, -0.04], [-0.13, -0.14], [-0.15, -0.3], [-0.13, -0.56]], 0.025, { m: "squid", b: 0 });
  for (const x of [-0.1, -0.035, 0.035, 0.1]) k.tube([[x, -0.58, 0], [x * 1.3, -0.74, 0.02], [x * 1.1, -0.9, 0]], 0.016, { m: "squid", sides: 3 });
});
/** Squid in a row on a line between two points. */
function drying(k: Kit, a: V3, b: V3, n: number, s = 0.62) {
  k.tube(slack(a, b, 0.12, 6), 0.014, { m: "rope", sides: 3 });
  slack(a, b, 0.12, n + 1).slice(1, -1).forEach(([x, y, z], i) => k.at(x, y - 0.06, z, () => k.turn(0, i % 2 ? 8 : -8, i % 3 - 1, () => squid(k, s))));
}
/** A net hung in folds between two points, with floats along its upper edge. */
function net(k: Kit, a: V3, b: V3, sag: number, deep: number) {
  const n = 14, top = slack(a, b, sag, n), at = (i: number, j: number): V3 => { const [x, y, z] = top[i]!; return [x, y - deep * j * (0.8 + 0.2 * Math.sin(i * 1.3)), z + 0.12 * Math.sin(i * 1.1 + j * 2) * j]; };
  k.tube(top, 0.028, { m: "rope", sides: 4 });
  for (let i = -5; i <= n; i++) for (const s of [1, -1]) {
    const way = Array.from({ length: 6 }, (_, j) => [s > 0 ? i + j : n - i - j, j / 5] as const).filter(([q]) => q >= 0 && q <= n).map(([q, j]) => at(q, j));
    if (way.length > 1) k.tube(way, 0.0095, { m: "rope", sides: 3 });
  }
  for (let i = 1; i < n; i += 2) k.at(...top[i]!, () => k.at(0, -0.07, 0, () => k.ball(0.075, 7, { m: i % 4 === 1 ? "red" : "yellow" })));
}
/** A crate of slats, with fish on ice in it if it stands open. */
function crate(k: Kit, m: string, full = false) {
  k.box(0.72, 0.05, 0.46, { m, b: 0 });
  k.pair(() => k.at(0.34, 0, 0, () => k.box(0.05, 0.3, 0.46, { m, b: 0.01 })));
  for (const z of [-0.215, 0.215]) for (const y of [0.04, 0.18]) k.at(0, y, z, () => k.box(0.68, 0.1, 0.035, { m, b: 0.01 }));
  if (full) { k.at(0, 0.05, 0, () => k.box(0.62, 0.19, 0.38, { m: "ice", b: 0.04 })); k.row(4, 0.44, (i) => k.at(0, 0.27, 0, () => k.turn(0, i % 2 ? 78 : 100, 0, () => fish(k, 0.36, i % 2 ? "glassB" : "squid")))); }
}
/** A fish lying along x, `l` long. */
const fish = (k: Kit, l: number, m: string) => k.scale(l, l, l, () => { k.scale(1, 0.4, 0.3, () => k.at(0, -0.38, 0, () => k.ball(0.38, 9, { m }))); k.at(-0.4, 0, 0, () => k.prism([[0.1, 0], [-0.14, 0.17], [-0.08, 0], [-0.14, -0.17]], 0.05, { m, b: 0 })); });
/** A life ring, facing +z. */
const ring = (k: Kit, r: number) => k.turn(90, 0, 0, () => { k.hoop(r, r * 0.27, { m: "white", seg: 20, sides: 8 }); k.around(4, r, () => k.turn(0, 0, 90, () => k.at(0, -r * 0.16, 0, () => k.lathe([[r * 0.29, 0], [r * 0.29, r * 0.32]], 9, { m: "red" }))), 45); });

// ---- houses ----

/** A window with its light on, its shutters open against the wall. */
const window = (k: Kit, w: number, h: number, shutter: string) => { k.at(0, 0, 0.03, () => k.window(w, h, { frame: "white", bars: [2, 2], t: 0.07, sill: "white" })); k.pair(() => k.at(w / 2 + 0.3, 0, 0.05, () => { k.box(0.42, h, 0.06, { m: shutter, b: 0.01 }); for (let j = 0; j < 4; j++) k.at(0, h * (0.12 + j * 0.21), 0.04, () => k.box(0.32, 0.06, 0.03, { m: "white", b: 0 })); })); };
/** Walls, a tiled roof whose ridge runs along the street, a string of bulbs under the eaves. Returns the height of the eaves. */
function dwelling(k: Kit, o: { base: string; wall: string; floors: number }): number {
  const top = LOW + (o.floors - 1) * HIGH, deep = 2 * FRONT, rise = 1.25, run = FRONT + 0.4, pitch = (Math.atan2(rise, FRONT) * 180) / Math.PI, long = Math.hypot(run, (rise * run) / FRONT);
  k.at(0, 0, 0.06, () => k.box(W, 0.14, deep + 0.3, { m: "stone", b: 0.03 }));
  k.at(0, 0.14, 0, () => k.box(W - 0.06, LOW - 0.14, deep, { m: o.base, b: 0.02 }));
  if (o.floors > 1) { k.at(0, LOW, 0, () => k.box(W - 0.06, top - LOW, deep, { m: o.wall, b: 0.02 })); k.at(0, LOW - 0.08, FRONT, () => k.box(W, 0.16, 0.16, { m: "white", b: 0.02 })); }
  k.pair(() => k.at(W / 2 - 0.13, top, 0, () => k.turn(0, 90, 0, () => k.prism([[-FRONT, 0], [FRONT, 0], [0, rise]], 0.2, { m: o.wall, b: 0 }))));
  k.at(0, top + rise + 0.06, 0, () => {
    for (const side of [0, 180]) k.turn(0, side, 0, () => k.turn(pitch, 0, 0, () => {
      k.at(0, -0.05, long / 2, () => k.box(W + 0.1, 0.08, long, { m: "roof", b: 0 }));
      if (!side) k.row(17, W - 0.2, () => k.tube([[0, 0.05, 0], [0, 0.05, long + 0.03]], 0.085, { m: "roof", sides: 6 }));
    }));
    k.tube([[-W / 2 - 0.08, 0.06, 0], [W / 2 + 0.08, 0.06, 0]], 0.14, { m: "roof", sides: 7 });
    k.pair(() => k.tube([[W / 2 - 0.35, 0.1, 0], [W / 2 - 0.1, 0.2, 0], [W / 2 + 0.06, 0.42, 0]], 0.11, { m: "roof", sides: 6, r2: 0.03 }));
  });
  bulbs(k, slack([-W / 2 + 0.1, top - 0.12, FRONT + 0.42], [W / 2 - 0.1, top - 0.12, FRONT + 0.42], 0.14, 12), 0.055);
  return top;
}
/** A board with gold characters, facing +z. */
const board = (k: Kit, text: string, h: number, m: string, gap = 1.25) => { const w = h * (text.length * gap + 0.35); k.box(w + 0.12, h * 1.5, 0.1, { m: "gold", b: 0.03 }); k.at(0, 0.05, 0.04, () => k.box(w, h * 1.5 - 0.1, 0.09, { m, b: 0.01 })); k.at(0, h * 0.75, 0.1, () => script(k, text, h, "letters", { gap })); };

/** 漁家: one storey of grey coral stone and one of whitewash, half hidden behind the nets that dry on it. */
const fisher: Model = {
  mats: { ...HARBOUR, coral: wall("#a59a86", T.cobble), lime: wall("#e6dcc4") },
  build(k) {
    dwelling(k, { base: "coral", wall: "lime", floors: 2 });
    k.at(0, 0.14, FRONT, () => {
      k.at(-1.5, 0, 0.02, () => { k.box(1.1, 2.1, 0.08, { m: "teal", b: 0.01 }); k.pair(() => k.at(0.27, 0.95, 0.05, () => k.box(0.34, 0.95, 0.03, { m: "glassC", b: 0 }))); k.pair(() => k.at(0.6, 0, 0.03, () => k.box(0.14, 2.24, 0.16, { m: "white", b: 0.02 }))); k.at(0, 2.14, 0.03, () => k.box(1.36, 0.14, 0.2, { m: "white", b: 0.02 })); });
      k.at(1.05, 0.95, 0, () => window(k, 1.15, 1.1, "teal"));
      // Good wishes for the year on red paper, to either side of the door.
      k.pair((s) => k.at(s > 0 ? -0.68 : 2.32, 0.55, 0.04, () => { k.box(0.2, 1.35, 0.02, { m: "red", b: 0 }); for (let i = 0; i < 4; i++) k.at(0, 0.15 + i * 0.3, 0.015, () => k.turn(0, 0, 45, () => k.box(0.085, 0.085, 0.012, { m: "gold", b: 0 }))); }));
      k.at(-0.42, 1.65, 0.2, () => lantern(k, 0.2, { drop: -0.1, seg: 10 }));
    });
    k.at(0, LOW + 0.62, FRONT, () => { k.at(-1.35, 0, 0, () => window(k, 0.95, 1.15, "blue")); k.at(1.35, 0, 0, () => window(k, 0.95, 1.15, "blue")); k.at(0, 0.62, 0.08, () => ring(k, 0.3)); });
    // Nets over a pole, floats of glass beside the door, crates of last night's catch.
    k.pair(() => k.tube([[2.2, LOW + 0.25, FRONT], [2.2, LOW + 0.32, FRONT + 0.75]], 0.045, { m: "timber", sides: 6 }));
    net(k, [-0.7, LOW + 0.3, FRONT + 0.72], [2.35, LOW + 0.3, FRONT + 0.72], 0.32, 1.25);
    for (const [i, [x, y, r]] of ([[-2.3, 2.5, 0.17], [-2.08, 2.1, 0.13], [-2.36, 1.75, 0.15], [-2.12, 1.4, 0.18]] as const).entries()) k.at(x, y, FRONT + 0.2, () => float(k, r, ["glassA", "glassB", "glassC"][i % 3]!));
    k.at(1.45, 0.14, FRONT + 0.42, () => { crate(k, "blue"); k.at(0.04, 0.31, 0, () => crate(k, "yellow")); });
    k.at(2.1, 0.14, FRONT + 0.2, () => k.turn(-7, 0, 6, () => { k.tube([[0, 0, 0], [0, 2.3, 0]], 0.03, { m: "timber", sides: 5 }); k.at(0, 2.1, 0, () => k.box(0.18, 0.6, 0.04, { m: "red", b: 0.01 })); }));
  },
};

/** 海產店: tanks with tomorrow's supper swimming in them, round tables outside, and a fish of light over the door. */
const eatery: Model = {
  mats: { ...HARBOUR, lime: wall("#cfe3dc"), tileWhite: { c: "#dfeae6", t: T.marble, r: 0.3, s: 0.2 }, water: lit("#1fb6d8", 0.8), neon: lit("#35e6ff", 2.4), neonRed: lit("#ff4a6a", 2.4), ice: lit("#cdeefa", 0.55), warm: lit("#ffa648", 0.9) },
  build(k) {
    dwelling(k, { base: "tileWhite", wall: "lime", floors: 2 });
    // The whole ground floor is open to the street.
    k.at(0, 0.14, FRONT + 0.01, () => {
      k.box(4.5, 2.3, 0.03, { m: "warm", b: 0 });
      k.pair(() => k.at(2.32, 0, 0.05, () => k.box(0.28, 2.5, 0.3, { m: "blue", b: 0.02 })));
      for (const [x, w] of [[-1.35, 1.7], [0.75, 0.9], [1.75, 0.8]] as const) k.at(x, 0.95, 0.06, () => { k.box(w, 0.07, 0.06, { m: "timber", b: 0 }); k.row(Math.round(w / 0.24), w - 0.2, (i) => k.at(0, 0.07, 0, () => k.lathe([[0.06, 0], [0.06, 0.2], [0.02, 0.28], [0.02, 0.36]], 6, { m: i % 3 ? "teal" : "red" }))); });
      k.row(5, 3.6, (i) => k.at(0, 1.72, 0.05, () => k.box(0.42, 0.44, 0.03, { m: i % 2 ? "red" : "yellow", b: 0 })));
    });
    for (const [i, x] of [-1.75, -0.7].entries()) k.at(x, 0.14, FRONT + 0.5, () => {
      k.box(1, 0.4, 0.56, { m: "blue", b: 0.02 });
      k.at(0, 0.4, 0, () => { k.box(0.94, 0.5, 0.5, { m: "water", b: 0.01 }); k.at(0, 0.5, 0, () => k.box(1, 0.07, 0.56, { m: "white", b: 0.01 })); for (const [x2, y, d] of [[-0.24, 0.16, 1], [0.12, 0.3, -1], [0.26, 0.13, 1]] as const) k.at(x2, y, 0.26, () => k.scale(d, 1, 0.5, () => fish(k, 0.26, i ? "red" : "yellow"))); });
    });
    k.at(1.35, 0.14, FRONT + 0.52, () => { k.turn(24, 0, 0, () => { k.at(0, 0.5, -0.05, () => k.box(1.7, 0.1, 0.66, { m: "ice", b: 0.03 })); for (let i = 0; i < 10; i++) k.at((i % 5) * 0.32 - 0.64, 0.65, i < 5 ? 0.12 : -0.2, () => k.turn(0, 82, 0, () => fish(k, 0.34, (["red", "glassB", "squid"] as const)[i % 3]!))); }); k.box(1.6, 0.42, 0.5, { m: "timber", b: 0.02 }); });
    // An awning in stripes, and the name of the house.
    k.at(0, LOW - 0.18, FRONT, () => k.turn(24, 0, 0, () => k.row(13, W - 0.55, (i) => { k.at(0, 0, 0.56, () => k.box(0.375, 0.04, 1.12, { m: i % 2 ? "white" : "blue", b: 0 })); k.at(0, -0.16, 1.12, () => k.prism([[-0.187, 0.18], ...arc(0.187, 180, 360, 5), [0.187, 0.18]], 0.03, { m: i % 2 ? "white" : "blue", b: 0 })); })));
    bulbs(k, slack([-2.35, LOW - 0.82, FRONT + 1.1], [2.35, LOW - 0.82, FRONT + 1.1], 0.05, 10), 0.06);
    k.at(0, LOW + 0.42, FRONT + 0.12, () => k.turn(6, 0, 0, () => board(k, "海港", 0.72, "red", 1.4)));
    k.pair(() => k.at(1.86, LOW + 0.55, FRONT, () => window(k, 0.6, 1.1, "teal")));
    // The fish of light, leaping over a wave on the roof.
    k.at(0, LOW + HIGH + 0.95, FRONT + 0.05, () => {
      k.pair(() => k.tube([[0.8, -0.95, 0], [0.8, 0.5, 0]], 0.035, { m: "iron", sides: 5 }));
      k.tube(flowing([[-0.95, 0.35, 0], [-0.5, 0.78, 0], [0.1, 0.92, 0], [0.62, 0.72, 0], [0.92, 0.4, 0], [0.56, 0.2, 0], [0.05, 0.14, 0], [-0.5, 0.24, 0], [-0.95, 0.35, 0]], 3), 0.036, { m: "neon", sides: 6 });
      k.tube([[-0.95, 0.35, 0], [-1.36, 0.76, 0], [-1.24, 0.34, 0], [-1.4, -0.02, 0], [-0.95, 0.35, 0]], 0.036, { m: "neon", sides: 6 });
      k.tube(flowing([[0.45, 0.76, 0], [0.33, 0.5, 0], [0.42, 0.24, 0]], 3), 0.026, { m: "neon", sides: 5 });
      k.at(0.64, 0.46, 0, () => k.ball(0.055, 8, { m: "neonRed" }));
      for (const x of [-0.35, 0]) k.tube([[x, 0.62, 0], [x + 0.13, 0.5, 0], [x, 0.38, 0]], 0.024, { m: "neonRed", sides: 5 });
      k.tube(Array.from({ length: 22 }, (_, i): V3 => [-1.3 + i * 0.124, -0.22 + 0.09 * Math.sin(i * 1.2), 0.03]), 0.03, { m: "neonRed", sides: 5 });
    });
  },
};

/** 冰庫: where ice is made for the boats. On the balcony squid hang in rows, and everything that floats leans against the wall. */
const icehouse: Model = {
  mats: { ...HARBOUR, brick: wall("#a8513a", T.brick), lime: wall("#e2b96a"), ice: lit("#bdeaff", 0.75) },
  build(k) {
    dwelling(k, { base: "brick", wall: "lime", floors: 2 });
    k.at(0, 0.14, FRONT, () => {
      // A wide sliding door stands open on blocks of ice.
      k.at(0.75, 0, 0.01, () => { k.box(2.3, 2.1, 0.03, { m: "glassC", b: 0 }); for (const [x, y] of [[-0.72, 0], [0, 0], [0.72, 0], [-0.36, 0.44], [0.36, 0.44], [0, 0.88]] as const) k.at(x, y, 0.22, () => k.box(0.66, 0.42, 0.36, { m: "ice", b: 0.04 })); k.at(0, 2.12, 0.1, () => k.box(3.6, 0.12, 0.16, { m: "iron", b: 0.02 })); });
      k.at(-1.35, 0, 0.12, () => { k.box(1.5, 2.08, 0.09, { m: "blue", b: 0.01 }); for (const y of [0.2, 1.0, 1.75]) k.at(0, y, 0.06, () => k.box(1.4, 0.13, 0.05, { m: "white", b: 0 })); k.at(0, 1.18, 0.09, () => ring(k, 0.3)); });
      k.at(2.18, 0.05, 0.3, () => { crate(k, "yellow"); k.at(0, 0.31, 0, () => crate(k, "red", true)); });
    });
    // The balcony.
    k.at(0, LOW, FRONT + 0.42, () => {
      k.box(W - 0.2, 0.12, 0.9, { m: "timber", b: 0.02 });
      k.at(0, 0.12, 0.4, () => { k.row(12, W - 0.4, () => k.box(0.06, 0.66, 0.06, { m: "teal", b: 0 })); k.at(0, 0.64, 0, () => k.box(W - 0.24, 0.08, 0.12, { m: "teal", b: 0.02 })); });
      k.pair(() => k.at(W / 2 - 0.2, 0.12, 0.4, () => k.box(0.09, HIGH - 0.32, 0.09, { m: "timber", b: 0.01 })));
      drying(k, [-2.3, 2.02, 0.36], [2.3, 2.02, 0.36], 9, 0.72);
      drying(k, [-2.3, 1.86, 0.0], [2.3, 1.86, 0.0], 8, 0.62);
    });
    k.at(0, LOW + 0.42, FRONT, () => k.pair(() => k.at(1.2, 0.1, 0, () => window(k, 1.0, 1.35, "red"))));
    k.at(0, LOW - 0.62, FRONT + 0.92, () => board(k, "冰", 0.5, "blue"));
    for (const [i, x] of [-2.3, -2.05, 2.36].entries()) k.at(x, LOW - 0.05, FRONT + 0.8, () => float(k, 0.15 + i * 0.02, ["glassA", "glassC", "glassB"][i]!));
  },
};
export const street = [fisher, eatery, icehouse] as const;

// ---- the lighthouse ----

/** 燈塔: white, with a red hat, on a heap of rocks. Its lamp turns. Crates, buoys and an anchor lie about its foot. */
export const lighthouse: Model = {
  scale: 1.3,
  mats: { ...HARBOUR, chalk: { c: "#f2ede0", t: T.plaster, r: 0.6, s: 0.25 }, rock: { c: "#6d6a68", t: T.stone, r: 0.9, s: 0.5 }, ice: lit("#cdeefa", 0.55), beam: lit("#ffe6a0", 4), glass: lit("#ffd890", 0.7) },
  parts: { lamp: { at: [0, 5.02, 0], axis: [0, 1, 0], spin: 0.12 } },
  build(k) {
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.55 + (i % 4) * 0.19; k.at(Math.sin(a) * r, 0, Math.cos(a) * r, () => k.turn(k.jitter(12), i * 47, k.jitter(12), () => k.scale(1.25, 0.8, 1, () => k.ball(0.34 + k.rand() * 0.13, 7, { m: "rock" })))); }
    k.lathe([[1.02, 0.3], [1.0, 0.52], [0.84, 0.56], [0.76, 0.66]], 28, { m: "stone" });
    k.lathe([[0.76, 0.6], [0.68, 1.5], [0.6, 2.7], [0.55, 3.6], [0.55, 4.2]], 32, { m: "chalk" });
    for (const [y, r0, r1] of [[1.62, 0.682, 0.642], [2.92, 0.604, 0.578]] as const) k.lathe([[r0, y], [r0 + 0.006, y + 0.02], [r1 + 0.006, y + 0.5], [r1, y + 0.52]], 32, { m: "red" });
    k.lathe([[0.55, 4.05], [0.62, 4.16], [0.84, 4.32], [0.86, 4.42], [0, 4.42]], 28, { m: "chalk" });
    k.around(14, 0.79, () => k.at(0, 4.42, 0, () => k.tube([[0, 0, 0], [0, 0.4, 0]], 0.02, { m: "red", sides: 4 })));
    for (const y of [4.62, 4.83]) k.at(0, y, 0, () => k.hoop(0.79, 0.022, { m: "red", seg: 28, sides: 5 }));
    // The lantern room: glass between slender posts, a dome, a ball and a vane.
    k.lathe([[0.42, 4.42], [0.42, 4.66], [0.38, 4.7]], 20, { m: "chalk" });
    k.at(0, 4.68, 0, () => k.around(8, 0.4, () => k.box(0.035, 0.72, 0.035, { m: "red", b: 0 })));
    k.moving("lamp", () => { k.at(0, 4.76, 0, () => k.lathe([[0.1, 0], [0.2, 0.12], [0.22, 0.27], [0.2, 0.42], [0.1, 0.54]], 16, { m: "beam" })); k.at(0, 4.74, 0, () => k.lathe([[0.25, 0], [0.25, 0.58]], 12, { m: "iron", from: 100, span: 160 })); });
    k.at(0, 4.68, 0, () => k.lathe([[0.12, 0], [0.12, 0.08]], 12, { m: "glass" }));
    k.lathe([[0.5, 5.38], [0.52, 5.44], [0.44, 5.62], [0.26, 5.78], [0.08, 5.86], [0, 5.88]], 24, { m: "red" });
    k.at(0, 5.86, 0, () => { k.ball(0.09, 12, { m: "gold" }); k.tube([[0, 0.12, 0], [0, 0.5, 0]], 0.018, { m: "iron", sides: 4 }); k.at(0, 0.36, 0, () => k.turn(0, 35, 0, () => fish(k, 0.42, "gold"))); });
    // A door towards the square, windows up the stairs.
    k.at(0, 0.62, 0.66, () => k.turn(-5, 0, 0, () => { k.prism([[-0.27, 0], [0.27, 0], [0.27, 0.72], ...arc(0.27, 0, 180, 8).slice(1, -1).map(([x, y]) => [x, y + 0.72] as const), [-0.27, 0.72]], 0.16, { m: "white", b: 0.02 }); k.at(0, 0, 0.05, () => k.prism([[-0.2, 0], [0.2, 0], [0.2, 0.7], ...arc(0.2, 0, 180, 8).slice(1, -1).map(([x, y]) => [x, y + 0.7] as const), [-0.2, 0.7]], 0.12, { m: "blue", b: 0.01 })); k.at(0, 0.66, 0.12, () => pad(k, 0.09, 0.09, 0.02, "glassC", 12)); }));
    for (const [a, y, r] of [[40, 1.95, 0.655], [-35, 2.55, 0.61], [15, 3.62, 0.548]] as const) k.turn(0, a, 0, () => k.at(0, y, r, () => { k.box(0.26, 0.4, 0.07, { m: "white", b: 0.02 }); k.at(0, 0.05, 0.02, () => k.box(0.17, 0.3, 0.06, { m: "glassC", b: 0 })); }));
    // What the boats have left here.
    k.at(-1.25, 0, 0.85, () => k.turn(0, 24, 0, () => { crate(k, "blue"); k.at(0.03, 0.31, 0.01, () => k.turn(0, 8, 0, () => crate(k, "red", true))); k.at(0.8, 0, 0.22, () => k.turn(0, -20, 0, () => crate(k, "yellow", true))); }));
    for (const [x, z, r, m] of [[1.15, 0.95, 0.3, "red"], [1.62, 0.5, 0.24, "yellow"], [0.72, 1.32, 0.19, "teal"]] as const) k.at(x, 0, z, () => { k.lathe([[0, 0], [r * 0.7, r * 0.12], [r, r * 0.8], [r * 0.8, r * 1.5], [r * 0.28, r * 1.95], [r * 0.2, r * 2.6], [0, r * 2.65]], 16, { m }); k.lathe([[r * 1.005, r * 0.72], [r * 1.02, r * 0.86], [r * 0.95, r * 1.08]], 16, { m: "white" }); });
    k.at(1.05, 0.12, 0.62, () => k.turn(-14, -30, 24, () => { k.tube([[0, 0, 0], [0, 1.0, 0]], 0.045, { m: "iron", sides: 6 }); k.tube([[-0.36, 0.3, 0], [-0.24, 0.07, 0], [0, 0, 0], [0.24, 0.07, 0], [0.36, 0.3, 0]], 0.05, { m: "iron", sides: 6 }); k.at(0, 1.08, 0, () => k.turn(90, 0, 0, () => k.hoop(0.09, 0.024, { m: "iron", seg: 12, sides: 5 }))); k.at(0, 0.82, 0, () => k.box(0.44, 0.07, 0.07, { m: "timber", b: 0.01 })); }));
    for (const s of [1, -1]) { const way = slack([s * 0.8, 4.8, 0.1], [s * 1.75, 0.5, 1.2], 0.35, 11); k.tube(way, 0.012, { m: "iron", sides: 3 }); bulbs(k, way.slice(1), 0.05); }
  },
};

// ---- boats ----

/** Half a hull's width and the heights of keel and gunwale at x, -1 at the stern and 1 at the bow. */
const beam = (x: number) => 0.42 * (1 - Math.abs(x) ** 3.2 * (x > 0 ? 0.93 : 0.45)), keel = (x: number) => 0.03 + 0.24 * Math.max(0, x) ** 3 + 0.08 * Math.max(0, -x) ** 3, rail = (x: number) => 0.4 + 0.3 * Math.max(0, x) ** 2.4 + 0.1 * Math.max(0, -x) ** 2;
/** A hull two units long, its bow towards +x, planked from the keel up in bands of colour, with the eyes that let a boat find its way home. */
function hull(k: Kit, bands: readonly string[], n = 10) {
  const xs = Array.from({ length: n + 1 }, (_, i) => -1 + (2 * i) / n), at = (x: number, t: number, s: number): V3 => [x + 0.12 * t * Math.max(0, x) ** 4, keel(x) + (rail(x) - keel(x)) * t, s * beam(x) * Math.sin(t * Math.PI * 0.5) ** 0.72];
  for (const s of [1, -1]) {
    bands.forEach((m, j) => k.tube(xs.map((x) => at(x, (j + 0.35) / bands.length, s)), 0.062, { m, sides: 6 }));
    k.tube(xs.map((x) => { const [a, b, c] = at(x, 1, s); return [a, b + 0.02, c] as const; }), 0.034, { m: "timber", sides: 6 });
    const [ex, ey, ez] = at(0.74, 0.74, s);
    k.at(ex, ey, ez + s * 0.045, () => k.turn(0, s > 0 ? 24 : 156, 0, () => { pad(k, 0.085, 0.075, 0.02, "white", 14); k.at(s * 0.012, 0, 0.013, () => pad(k, 0.042, 0.042, 0.014, "ink", 12)); }));
  }
  k.tube([at(-1, 0, 1), at(0, 0, 1), at(0.6, 0, 1), at(0.86, 0.1, 0.1), at(1, 1, 0.1)], 0.045, { m: "timber", sides: 6 });
  k.at(-0.99, keel(-1), 0, () => k.turn(0, 90, 0, () => k.prism([[-0.05, 0], [0.05, 0], [0.2, 0.12], [beam(-1), rail(-1) - keel(-1)], [-beam(-1), rail(-1) - keel(-1)], [-0.2, 0.12]], 0.06, { m: bands.at(-1)!, b: 0 })));
}
const INK: Mat = { c: "#18141a", t: T.dark, r: 0.4 };

/** 舢舨 on two trestles, freshly painted, with an oar, a net and a lamp in it. */
export const sampan: Model = {
  scale: 1.5,
  mats: { ...HARBOUR, ink: INK },
  build(k) {
    for (const x of [-0.5, 0.5]) k.at(x, 0, 0, () => { k.at(0, 0.24, 0, () => k.box(0.09, 0.08, 0.8, { m: "timber", b: 0.01 })); for (const z of [-0.3, 0.3]) for (const t of [-14, 14]) k.at(0, 0, z, () => k.turn(0, 0, t, () => k.box(0.05, 0.28, 0.05, { m: "timber", b: 0 }))); });
    k.at(0, 0.29, 0, () => {
      hull(k, ["red", "red", "white", "teal", "teal"]);
      k.at(-0.05, 0.17, 0, () => k.box(1.5, 0.03, 0.62, { m: "timber", b: 0 }));
      for (const x of [-0.6, -0.05, 0.5]) k.at(x, 0.33, 0, () => k.box(0.17, 0.04, beam(x) * 1.9, { m: "yellow", b: 0.01 }));
      k.at(0.22, 0.2, 0.02, () => k.scale(1.5, 0.62, 1.2, () => k.ball(0.15, 9, { m: "rope" })));
      for (const [x, z, m] of [[0.16, 0.16, "red"], [0.33, 0.1, "yellow"], [0.25, -0.14, "red"]] as const) k.at(x, 0.3, z, () => k.ball(0.055, 8, { m }));
      k.at(-0.25, 0.42, 0.22, () => k.turn(0, 6, 82, () => { k.tube([[0, -0.8, 0], [0, 0.7, 0]], 0.02, { m: "timber", sides: 5 }); k.at(0, 0.7, 0, () => k.box(0.12, 0.4, 0.025, { m: "white", b: 0.01 })); }));
      k.tube([[-0.82, 0.3, 0], [-0.84, 0.95, 0], [-0.7, 1.08, 0]], 0.022, { m: "timber", sides: 5 });
      k.at(-0.7, 1.09, 0, () => lantern(k, 0.12, { drop: 0.04, seg: 10, tassel: false }));
    });
  },
};
/** 漁船: a squid boat with all of her lamps lit, dressed with strings of bulbs from bow to stern for the festival. */
export const boat: Model = {
  scale: 1.2,
  mats: { ...HARBOUR, ink: INK, arc: lit("#d8f4ff", 3.2) },
  build(k) {
    k.scale(4.6, 3.5, 3.4, () => hull(k, ["red", "red", "white", "blue", "blue", "blue"], 12));
    k.at(-0.3, 1.25, 0, () => k.box(7.2, 0.1, 2.3, { m: "timber", b: 0 }));
    // Wheelhouse and cabin.
    k.at(-1.5, 1.3, 0, () => {
      k.box(3.3, 1.5, 1.9, { m: "white", b: 0.05 });
      for (const z of [1, -1]) k.at(0, 0.55, z * 0.95, () => k.row(4, 2.5, () => k.turn(90, 0, 0, () => { k.lathe([[0.25, -0.02], [0.25, 0.05], [0.19, 0.05]], 14, { m: "blue" }); k.lathe([[0.19, 0.02], [0, 0.02]], 14, { m: "glassC" }); })));
      k.at(0, 1.5, 0, () => k.box(3.6, 0.12, 2.2, { m: "blue", b: 0.04 }));
      k.at(0.55, 1.62, 0, () => { k.box(1.9, 1.3, 1.6, { m: "white", b: 0.05 }); for (const z of [0.81, -0.81]) k.at(0, 0.5, z, () => k.row(3, 1.2, () => k.box(0.48, 0.55, 0.03, { m: "glassC", b: 0 }))); k.at(0.96, 0.5, 0, () => k.box(0.03, 0.55, 1.3, { m: "glassC", b: 0 })); k.at(0, 1.3, 0, () => k.box(2.3, 0.12, 1.9, { m: "red", b: 0.04 })); });
      k.at(-1.05, 1.62, 0, () => { k.lathe([[0.3, 0], [0.27, 0.9]], 14, { m: "red" }); k.lathe([[0.285, 0.5], [0.278, 0.74]], 14, { m: "white" }); });
      for (const x of [-1.2, 1.2]) k.at(x, 1.02, 0.97, () => ring(k, 0.22));
    });
    // Masts, stays, and the great lamps that call the squid out of the deep, high enough to be seen from any street.
    const bow: V3 = [5, 2.6, 0], fore: V3 = [2.2, 7.8, 0], main: V3 = [-1.9, 10.3, 0], stern: V3 = [-4.9, 2.2, 0];
    k.tube([[2.2, 1.2, 0], [2.2, 8.75, 0]], 0.1, { m: "white", sides: 8, r2: 0.05 });
    k.tube([[-1.9, 2.8, 0], [-1.9, 11.25, 0]], 0.12, { m: "white", sides: 8, r2: 0.05 });
    for (const [x, y, w] of [[2.2, 6.4, 1.5], [-1.9, 8.4, 2]] as const) k.tube([[x - w / 2, y, 0], [x + w / 2, y, 0]], 0.05, { m: "white", sides: 6 });
    for (const [a, b, sag, n] of [[bow, fore, 0.25, 13], [fore, main, 0.7, 11], [main, stern, 0.5, 20], [[-0.9, 8.4, 0], [2.95, 6.4, 0], 0.5, 8]] as [V3, V3, number, number][]) { const way = slack(a, b, sag, n); k.tube(way, 0.018, { m: "iron", sides: 3 }); way.slice(1, -1).forEach(([x, y, z], i) => k.at(x, y - 0.12, z, () => k.ball(0.075, 7, { m: ["bulb", "glassA", "bulb", "paper"][i % 4]! }))); }
    for (const z of [0.85, -0.85]) { k.tube([[-3.6, 8.1, z], [3.9, 7.5, z]], 0.035, { m: "iron", sides: 4 }); for (let i = 0; i < 9; i++) k.at(-3.3 + i * 0.85, 7.8 - i * 0.068, z, () => { k.lathe([[0.05, 0], [0.13, 0.08], [0.14, 0.18], [0.07, 0.27]], 9, { m: "arc" }); k.at(0, 0.25, 0, () => k.lathe([[0.1, 0], [0.05, 0.08]], 7, { m: "iron" })); }); }
    for (const z of [0.85, -0.85]) for (const [x, y] of [[3.7, 7.5], [-3.5, 8.1]] as const) k.tube([[x, 1.4, z], [x, y, z]], 0.05, { m: "white", sides: 5 });
    // Flags at both mastheads.
    for (const [[x, y], m] of [[main, "red"], [fore, "yellow"]] as const) k.at(x, y + 0.2, 0, () => k.prism([[0.05, 0], [1.05, 0.1], [0.82, 0.36], [1.05, 0.62], [0.05, 0.7]], 0.03, { m, b: 0 }));
  },
};
