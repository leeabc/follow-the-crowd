/** 武聖宮: three tiers of golden tiles like those of an emperor, over columns of vermilion, on a terrace of white marble. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V3 } from "@leeabc/engine/kit";
import { aim, bulbs, lantern, lath, paints, script } from "../../street.ts";
import { beam, bracket, dragon } from "../../temple.ts";

/** Floor of the porch, line of the columns, face of the wall, height of the beams, and where the columns stand. */
const FLOOR = 1.25, PORCH = 1.3, WALL = -0.35, BEAM = 4.2, COLUMNS = [2.15, 5.1, 8.2] as const;

// ---- roofs ----

/** 廡殿頂: a roof that falls to all sides, steep above and gentle below, its corners lifted a little. */
interface Hip {
  /** Half its width along the top and along the eaves; how far it reaches out, how deep it falls, how much its corners rise. */
  top: number; eaves: number; run: number; drop: number; lift: number;
  /** Height and depth of its upper edge. */
  y: number; z: number;
}
/** Half the width of a roof at `v`, 0 at its top and 1 at the eaves. */
const reach = (s: Hip, v: number) => s.top + (s.eaves - s.top) * v;
/** A place on the front of a roof. */
const on = (s: Hip, x: number, v: number): V3 => [x, s.y - s.drop * v * (1.42 - 0.42 * v) + s.lift * Math.min(1, Math.abs(x) / reach(s, v)) ** 7 * v * v, s.z + s.run * v];
/** The same on its left side, so far `back` from the front corner. */
const beside = (s: Hip, back: number, v: number): V3 => [reach(s, v), s.y - s.drop * v * (1.42 - 0.42 * v) + s.lift * Math.max(0, 1 - (back - s.run * (1 - v)) / 6) ** 7 * v * v, s.z + s.run - back];
/** Builds `f` between two places on a slope, with z running from the one to the other. */
const along = (k: Kit, a: V3, b: V3, turn: number, f: (long: number) => void) => {
  const flat = Math.hypot(b[0] - a[0], b[2] - a[2]);
  k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, () => k.turn(0, turn, 0, () => k.turn((Math.atan2(a[1] - b[1], flat) * 180) / Math.PI, 0, 0, () => f(Math.hypot(flat, a[1] - b[1])))));
};
/** Lays one row of round tiles from the top down, with the broad ones beside it, and ends it with a disc and a drop of enamel. */
function course(k: Kit, at: (v: number) => V3, from: number, rows: number, gap: number, turn: number) {
  for (let j = 0; j < rows; j++) {
    const v0 = Math.max(from, j / rows), v1 = (j + 1) / rows;
    if (v1 <= from + 0.02) continue;
    const a = at(v0), b = at(Math.min(1.02, v1 + 0.06 / rows));
    k.tube([[a[0], a[1] + 0.045, a[2]], [b[0], b[1] + 0.06, b[2]]], 0.088, { m: "tile", sides: 6, r2: 0.105 });
    along(k, a, b, turn, (long) => k.at(gap / 2, -0.05, 0, () => k.turn(-2, 0, 0, () => k.box(gap + 0.02, 0.05, long * 1.08, { m: "tile", b: 0 }))));
  }
  const [x, y, z] = at(1.02);
  k.at(x, y + 0.05, z, () => k.turn(0, turn, 0, () => (k.turn(90, 0, 0, () => k.lathe([[0.125, 0], [0.112, 0.05], [0, 0.06]], 8, { m: "gilt" })), k.at(gap / 2, -0.07, 0, () => k.prism([[-0.12, 0.02], [0, -0.16], [0.12, 0.02]], 0.05, { m: "green", b: 0 })))));
}
/** One of the small beasts that sit in a row on the corner of a roof and look out for fire. */
const watcher = (k: Kit, m: string) => {
  k.lathe([[0.075, 0], [0.085, 0.07], [0.045, 0.17]], 6, { m });
  k.at(0, 0.14, 0.03, () => k.ball(0.062, 6, { m }));
  k.pair(() => k.at(0.035, 0.24, 0.01, () => k.lathe([[0.02, 0], [0, 0.07]], 4, { m })));
};
/** The whole of a roof but for its ridge: tiles in front and on both sides, boards and rafters underneath, a spine with its watchers on every corner. */
function palace(k: Kit, s: Hip, rows: number, deep: number) {
  const cols = Math.round((s.eaves * 2) / 0.31), gap = (s.eaves * 2) / cols;
  for (let i = 0; i < cols; i++) {
    const x = -s.eaves + (i + 0.5) * gap - gap / 2;
    if (i) course(k, (v) => on(s, x, v), Math.max(0, (Math.min(Math.abs(x), Math.abs(x + gap)) - s.top) / (s.eaves - s.top)), rows, gap, 0);
    // Rafters under the eaves, and boards over them.
    const a = on(s, x + gap / 2, 0.6), b = on(s, x + gap / 2, 0.97);
    if (Math.abs(x + gap / 2) < s.eaves - 0.5) along(k, a, b, 0, (long) => (k.at(0, -0.25, 0, () => k.box(0.13, 0.13, long, { m: i % 2 ? "teal" : "gold", b: 0 })), k.at(0, -0.13, 0, () => k.box(gap + 0.01, 0.05, long * 1.04, { m: "crimson", b: 0 }))));
  }
  k.pair(() => {
    for (let i = 1; i * gap < deep; i++) course(k, (v) => beside(s, i * gap, v), Math.max(0, 1 - (i * gap) / s.run), 2, gap, 90);
    // The spine along the corner, with a line of gold on it, that ends in a tongue of flame.
    const hip = (v: number): V3 => { const [x, y, z] = on(s, reach(s, v), v); return [x, y + 0.13, z]; }, way = Array.from({ length: 8 }, (_, i) => hip((i / 7) * 0.99)), tip = hip(1);
    k.tube(way, 0.2, { m: "ridge", sides: 7 });
    k.tube(way.map(([x, y, z]): V3 => [x, y + 0.2, z]), 0.085, { m: "tile", sides: 6 });
    k.tube([[tip[0] - 0.06, tip[1], tip[2] - 0.06], [tip[0] + 0.1, tip[1] + 0.05, tip[2] + 0.1], [tip[0] + 0.24, tip[1] + 0.26, tip[2] + 0.24], [tip[0] + 0.22, tip[1] + 0.52, tip[2] + 0.22]], 0.18, { m: "gilt", sides: 7, r2: 0.03, soft: true });
    const lean = (Math.atan2(s.eaves - s.top, s.run) * 180) / Math.PI;
    for (let i = 0; i < 6; i++) { const [x, y, z] = hip(0.94 - i * 0.075); k.at(x, y + 0.24, z, () => k.turn(0, lean, 0, () => k.scale(1.15, 1.15, 1.15, () => watcher(k, i % 2 ? "gilt" : "ridge")))); }
    // Behind them the great one, whose mane stands up.
    const [x, y, z] = hip(0.4);
    k.at(x, y + 0.2, z, () => k.turn(0, lean, 0, () => {
      k.box(0.26, 0.34, 0.44, { m: "ridge", b: 0.07 });
      k.at(0, 0.12, 0.26, () => k.box(0.2, 0.16, 0.24, { m: "ridge", b: 0.05 }));
      k.pair(() => (k.at(0.1, 0.25, 0.2, () => k.ball(0.055, 6, { m: "snow" })), k.tube([[0.07, 0.32, 0.05], [0.13, 0.5, -0.05], [0.12, 0.62, -0.18]], 0.05, { m: "gold", sides: 5, r2: 0.015 })));
      for (let i = 0; i < 3; i++) k.at(0, 0.3 - i * 0.12, -0.18, () => aim(k, [0, 1 - i * 0.4, -1], () => k.lathe([[0.08, 0], [0, 0.34]], 5, { m: "gold" })));
    }));
  });
  // Small lights follow the eaves.
  const n = Math.round(s.eaves * 2.3);
  bulbs(k, Array.from({ length: n * 2 + 1 }, (_, i): V3 => { const [x, y, z] = on(s, ((i - n) / n) * (s.eaves - 0.25), 1); return [x, y - 0.17, z + 0.03]; }), 0.06);
}
/** 正脊: the ridge, with 鴟吻 biting into both of its ends, the fish-tailed dragons that call the rain, and a burning pearl on lotus and cloud. */
function ridge(k: Kit, s: Hip) {
  const w = s.top + 0.12;
  k.at(0, s.y - 0.1, s.z, () => {
    k.box(w * 2, 0.62, 0.36, { m: "ridge", b: 0.05 });
    for (const y of [0.04, 0.5]) k.at(0, y, 0, () => k.box(w * 2, 0.09, 0.46, { m: "gold", b: 0.02 }));
    k.tube([[-w, 0.66, 0], [w, 0.66, 0]], 0.15, { m: "tile", sides: 8 });
    k.row(11, w * 1.72, (i) => k.at(0, 0.3, 0.19, () => k.turn(90, 0, 0, () => k.lathe([[0.13, 0], [0.1, 0.05], [0.05, 0.03], [0, 0.07]], 8, { m: i % 2 ? "green" : "gold" }))));
    k.pair(() => {
      dragon(k, (t) => { const a = -0.6 + t * 3.5; return [w + 0.12 - Math.sin(a) * 0.34 * (0.6 + t * 0.4) + (1 - t) * 0.1, 1.66 - t * 1.05 - Math.cos(a) * 0.08, 0]; }, [-1, 0.02, 0.35], { m: "ridge", belt: "gold", fin: "green", r: 0.27, n: 14 });
      for (const [i, a] of [-60, -25, 10, 45].entries()) k.at(w + 0.38, 1.52, 0, () => k.turn(0, 0, a - 20, () => k.lathe([[0.03, 0], [0.09, 0.16], [0, 0.44]], 5, { m: i % 2 ? "green" : "gold" })));
    });
    k.at(0, 0.7, 0, () => {
      k.lathe([[0.34, 0], [0.42, 0.1], [0.22, 0.2], [0.3, 0.32], [0.12, 0.42], [0.16, 0.5]], 12, { m: "gold" });
      k.at(0, 0.46, 0, () => k.ball(0.25, 14, { m: "pearl" }));
      for (const [a, h] of [[-62, 0.52], [-30, 0.66], [0, 0.82], [30, 0.66], [62, 0.52]] as const) k.at(0, 0.7, -0.05, () => k.turn(0, 0, a, () => k.at(0, 0.2, 0, () => k.scale(1, 1, 0.5, () => k.lathe([[0.02, 0], [0.09, 0.1], [0.05, h * 0.42], [0, h * 0.62]], 6, { m: "coral" })))));
    });
  });
}

// ---- marble ----

/** 望柱: a post of white marble whose head is a cloud. */
const post = (k: Kit, h: number) => {
  k.box(0.22, h, 0.22, { m: "marble", b: 0.025 });
  k.at(0, h, 0, () => k.lathe([[0.08, 0], [0.13, 0.04], [0.08, 0.08], [0.125, 0.14], [0.12, 0.28], [0.05, 0.35], [0, 0.36]], 10, { m: "marble" }));
};
/** 欄板: a slab between two posts, with a cloud cut under its rail. `rise` lifts its far end. */
function slab(k: Kit, w: number, rise = 0) {
  const sheet = (y: number, h: number, d: number, m: string) => k.prism([[-w / 2, y - rise / 2], [w / 2, y + rise / 2], [w / 2, y + h + rise / 2], [-w / 2, y + h - rise / 2]], d, { m, b: 0.012 });
  sheet(0, 0.3, 0.12, "marble");
  sheet(0.05, 0.19, 0.15, "carved");
  sheet(0.5, 0.11, 0.16, "marble");
  for (const x of [-0.26, 0, 0.26]) k.at(x * w, 0.28 + x * rise, 0, () => k.lathe([[0.07, 0], [0.04, 0.06], [0.1, 0.14], [0.05, 0.24]], 7, { m: "marble" }));
}
/** Three broad flights, on the middle one of which only dragons go, and the terrace they lead to. */
function terrace(k: Kit) {
  k.at(0, 0, -0.5, () => {
    k.box(19.6, 0.16, 5.5, { m: "marble", b: 0.03 });
    k.at(0, 0.16, 0, () => k.box(19.1, 0.72, 5.1, { m: "carved", b: 0 }));
    k.at(0, 0.86, 0, () => k.box(19.4, 0.14, 5.3, { m: "marble", b: 0.04 }));
    k.at(0, 1.0, 0, () => k.box(19.2, FLOOR - 1, 5.2, { m: "marble", b: 0.03 }));
  });
  // Lotus petals round the foot, clouds in the panels, and spouts in the shape of dragons.
  k.pair(() => k.at(6.65, 0, 2.06, () => {
    k.row(16, 5.6, () => k.at(0, 0.18, 0, () => k.scale(1, 1, 0.5, () => k.lathe([[0.15, 0], [0.17, 0.08], [0.06, 0.19]], 6, { m: "marble" }))));
    k.row(5, 4.8, (i) => (k.at(0, 0.42, 0, () => k.box(0.86, 0.34, 0.05, { m: "marble", b: 0.015 })), k.at(0, 0.59, 0.03, () => k.turn(90, 0, 0, () => k.lathe([[0.12, 0], [0.1, 0.04], [0.04, 0.03], [0, 0.06]], 9, { m: i % 2 ? "carved" : "gold" }))), k.pair(() => k.at(0.25, 0.59, 0.03, () => k.turn(90, 0, 0, () => k.lathe([[0.08, 0], [0, 0.05]], 7, { m: "carved" }))))));
    k.row(6, 5.6, () => k.at(0, FLOOR - 0.2, 0.05, () => (k.box(0.15, 0.13, 0.4, { m: "marble", b: 0.04 }), k.at(0, 0.1, 0.12, () => k.ball(0.05, 6, { m: "carved" })))));
    k.at(0, FLOOR, -0.13, () => (k.row(6, 5.5, () => post(k, 0.66)), k.row(5, 4.4, () => slab(k, 0.88))));
  }));
  k.at(0, 0, 2.8, () => {
    k.pair(() => {
      k.at(2.42, 0, 0, () => k.stairs(2.5, FLOOR, 1.45, 7, { m: "marble", b: 0.015 }));
      k.at(1.08, 0, 0, () => k.turn(0, -90, 0, () => k.prism([[-0.75, 0], [0.72, 0], [0.72, 0.1], [-0.75, FLOOR + 0.1]], 0.2, { m: "marble", b: 0.03 })));
      // The parapet comes down beside the steps and ends in a drum of stone.
      k.at(3.78, 0, 0, () => {
        k.turn(0, -90, 0, () => {
          k.prism([[-0.75, 0], [0.72, 0], [0.72, 0.12], [-0.75, FLOOR + 0.12]], 0.3, { m: "marble", b: 0.03 });
          k.scale(-1, 1, 1, () => { for (const x of [-0.36, 0.38]) k.at(x, 0.72 + x * 0.82, 0, () => slab(k, 0.56, 0.47)); });
        });
        for (const z of [0, 0.72]) k.at(0, 0.7 - z * 0.84, z, () => post(k, 0.66));
      });
    });
    // 御路: a slope of marble with a dragon among clouds.
    k.at(0, FLOOR / 2 - 0.02, 0, () => k.turn(39.5, 0, 0, () => {
      k.box(1.98, 0.1, 1.9, { m: "carved", b: 0.02 });
      k.at(0, 0.1, 0, () => {
        dragon(k, (t) => [Math.sin(t * 8.5) * 0.62 * (1 - t * 0.55), 0.05, -0.8 + t * 1.1], [0.1, 0.12, 1], { m: "gilt", r: 0.105, n: 22, legs: [0.35, 0.4, 0.68, 0.74] });
        for (const [x, z] of [[-0.7, 0.5], [0.72, -0.2], [-0.66, -0.6], [0.66, 0.6], [0.1, -0.82], [-0.75, 0]] as const) k.at(x, -0.05, z, () => (k.ball(0.13, 7, { m: "marble" }), k.at(0.13, 0.01, 0.03, () => k.ball(0.09, 6, { m: "marble" })), k.at(-0.12, 0.01, 0.02, () => k.ball(0.085, 6, { m: "marble" }))));
      });
    }));
  });
}

// ---- the hall ----

/** A column of vermilion on a drum of marble, and a golden dragon that climbs it and looks who is coming. */
function column(k: Kit, h: number, from: number) {
  k.lathe([[0.44, 0], [0.44, 0.08], [0.34, 0.14], [0.4, 0.26], [0.3, 0.34]], 12, { m: "marble" });
  k.at(0, 0.32, 0, () => k.lathe([[0.27, 0], [0.26, h - 0.5], [0.34, h - 0.42], [0.34, h - 0.32]], 14, { m: "vermilion" }));
  k.at(0, h - 0.42, 0, () => k.lathe([[0.3, 0], [0.36, 0.05], [0.3, 0.1]], 14, { m: "gold" }));
  const way = (t: number): V3 => { const a = from - t * 1.85 * Math.PI * 2, R = 0.35 + Math.max(0, t - 0.9) * 2.4; return [Math.sin(a) * R, 0.55 + t * (h - 1.35), Math.cos(a) * R]; }, end = way(1);
  dragon(k, way, [end[0] * 0.5, -0.1, Math.abs(end[2]) + 0.5], { m: "gilt", fin: "coral", r: 0.135, n: 30, legs: [0.4, 0.62] });
}
/** 隔扇: a leaf of a door, carved below, and above a lattice of water-chestnut flowers with light behind it. */
function screen(k: Kit, w: number, h: number, foot: number) {
  k.box(w, h, 0.1, { m: "vermilion", b: 0.015 });
  k.at(0, foot, 0.05, () => k.box(w * 0.8, h - foot - 0.14, 0.02, { m: "warm", b: 0 }));
  const t = h - foot - 0.14, half = w * 0.4, n = Math.round(t / half / 1.1);
  k.at(0, foot, 0.075, () => {
    for (let i = 0; i < n; i++) for (const s of [1, -1]) lath(k, [-half * s, (i * t) / n], [half * s, ((i + 1) * t) / n], 0.045, 0.035, "crimson");
    for (let i = 0; i <= n; i++) k.at(0, (i * t) / n - 0.02, 0, () => k.box(half * 2, 0.045, 0.045, { m: "gold", b: 0 }));
    k.pair(() => k.at(half, 0, 0, () => k.box(0.05, t, 0.05, { m: "gold", b: 0 })));
  });
  if (foot > 0.4) k.at(0, foot * 0.16, 0.05, () => (k.box(w * 0.76, foot * 0.66, 0.03, { m: "gold", b: 0.01 }), k.at(0, 0.03, 0.012, () => k.box(w * 0.68, foot * 0.66 - 0.06, 0.03, { m: "crimson", b: 0 })), k.at(0, foot * 0.33, 0.04, () => k.turn(90, 0, 0, () => k.lathe([[w * 0.24, 0], [w * 0.2, 0.03], [w * 0.08, 0.02], [0, 0.04]], 10, { m: "gold" })))));
}
/** What can be seen through the great door: the lord himself in the light of a thousand lamps, his sworn men beside him. */
function altar(k: Kit) {
  k.at(0, 0, -0.5, () => k.box(4.6, 3.3, 0.06, { m: "crimson", b: 0 }));
  k.at(0, 1.55, -0.44, () => k.turn(90, 0, 0, () => (k.drum(0.74, 0.02, 26, { m: "hall", b: 0 }), k.hoop(0.8, 0.06, { m: "gold", seg: 26, sides: 5 }))));
  k.pair(() => {
    k.at(1.35, 0.7, -0.42, () => { for (let i = 0; i < 32; i++) k.at((i % 4) * 0.16 - 0.24, Math.floor(i / 4) * 0.24, 0, () => k.box(0.08, 0.13, 0.05, { m: "hall", b: 0 })); });
    k.at(0.95, 0.66, 0.06, () => (k.lathe([[0.1, 0], [0.04, 0.08], [0.05, 0.36]], 7, { m: "gold" }), k.at(0, 0.36, 0, () => k.ball(0.08, 7, { m: "bulb" }))));
  });
  k.box(2.5, 0.62, 0.34, { m: "red", b: 0.03 });
  k.at(0, 0.57, 0.02, () => k.box(2.66, 0.1, 0.42, { m: "gold", b: 0.02 }));
  k.at(0, 0.66, -0.06, () => {
    k.lathe([[0.5, 0], [0.46, 0.35], [0.28, 0.78], [0.16, 0.9]], 12, { m: "robe" });
    k.at(0, 0.84, 0, () => k.ball(0.235, 14, { m: "date" }));
    k.at(0, 0.62, 0.17, () => k.scale(1, 1, 0.6, () => k.lathe([[0.01, -0.24], [0.13, 0.05], [0.17, 0.3], [0.1, 0.36]], 10, { m: "dark" })));
    k.at(0, 1.2, 0, () => k.lathe([[0.27, 0], [0.28, 0.07], [0.2, 0.2], [0.1, 0.3], [0, 0.32]], 12, { m: "gold" }));
    k.pair(() => (k.at(0.34, 1.28, 0, () => k.ball(0.06, 7, { m: "coral" })), k.at(0.085, 1.1, 0.205, () => k.ball(0.03, 6, { m: "dark" }))));
  });
  k.at(0, 2.86, 1.05, () => k.row(11, 3.1, (i) => k.at(0, -Math.abs(i - 5) * 0.045, 0, () => k.box(0.3, 0.36, 0.04, { m: i % 2 ? "gold" : "red", b: 0 }))));
}
/** Wall, doors, columns and painted beams under the lowest roof. */
function hall(k: Kit) {
  const [inner, middle, outer] = COLUMNS, tall = BEAM - FLOOR;
  k.at(0, FLOOR, WALL, () => {
    k.at(0, 0, -1.55, () => altar(k));
    k.at(0, 3.12, -0.9, () => k.box(4.2, 2.2, 1.8, { m: "crimson", b: 0 }));
    k.pair(() => {
      k.at((inner + outer) / 2 + 0.2, 0, -1.2, () => k.box(outer - inner + 0.6, 5.2, 2.2, { m: "wall", b: 0 }));
      for (const x of [inner, middle, outer]) k.at(x, 0, 0, () => k.lathe([[0.2, 0], [0.2, tall]], 10, { m: "vermilion" }));
      // The great door stands open.
      k.at(inner - 0.22, 0, 0.02, () => k.turn(0, -76, 0, () => k.at(-0.42, 0.06, 0, () => screen(k, 0.84, tall - 0.18, 0.95))));
      k.at((inner + middle) / 2, 0.06, 0.02, () => k.row(4, 1.98, () => screen(k, 0.62, tall - 0.18, 0.95)));
      k.at((middle + outer) / 2, 0, 0.02, () => (k.box(2.7, 0.92, 0.2, { m: "marble", b: 0.03 }), k.at(0, 0.16, 0.1, () => k.box(2.4, 0.6, 0.04, { m: "carved", b: 0.015 })), k.at(0, 0.94, 0, () => k.row(4, 2.02, () => screen(k, 0.64, tall - 1.06, 0.16)))));
    });
    k.at(0, 0, 0.1, () => k.box(inner * 2 - 0.4, 0.16, 0.24, { m: "crimson", b: 0.02 }));
    k.at(0, tall - 0.12, 0.02, () => k.box(outer * 2, 0.2, 0.2, { m: "gold", b: 0.02 }));
  });
  k.pair((side) => {
    for (const [i, x] of COLUMNS.entries()) k.at(x, FLOOR, PORCH, () => k.turn(0, side > 0 ? 0 : 25, 0, () => column(k, tall, 5.4 - i * 0.35)));
    for (const [a, b, m, f] of [[inner, middle, "blue", "green"], [middle, outer, "green", "blue"]] as const) k.at((a + b) / 2, BEAM - 0.32, PORCH, () => beam(k, b - a - 0.4, 0.5, m, f));
    // 雀替: wings of carved wood between column and beam.
    for (const [x, s] of [[inner, -1], [inner, 1], [middle, -1], [middle, 1], [outer, -1]] as const) k.at(x + s * 0.27, BEAM - 0.32, PORCH, () => k.scale(s, 1, 1, () => (k.prism([[0, 0], [0, -0.42], [0.2, -0.36], [0.34, -0.2], [0.72, -0.08], [0.72, 0]], 0.1, { m: "blue", b: 0.02 }), k.tube([[0.02, -0.43, 0.05], [0.2, -0.37, 0.05], [0.35, -0.2, 0.05], [0.72, -0.08, 0.05]], 0.035, { m: "gold", sides: 5 }))));
  });
  k.at(0, BEAM - 0.32, PORCH, () => beam(k, inner * 2 - 0.4, 0.5, "green", "blue"));
  k.at(0, BEAM + 0.2, PORCH, () => k.box(outer * 2 + 0.6, 0.12, 0.42, { m: "gold", b: 0.02 }));
  k.at(0, BEAM + 0.32, PORCH, () => k.row(25, outer * 2 + 0.2, (i) => bracket(k, i % 2 ? "blue" : "green")));
  k.at(0, BEAM + 0.32, PORCH - 0.12, () => k.box(outer * 2 + 0.4, 0.6, 0.04, { m: "hall", b: 0 }));
  k.at(0, BEAM + 0.32, PORCH - 0.6, () => k.box(outer * 2 + 0.4, 1, 0.9, { m: "crimson", b: 0 }));
}
/** The storey between two roofs: windows with their lamps lit, a painted beam and brackets. */
function storey(k: Kit) {
  const half = 6.15, h = 1.75, bays = 5;
  k.at(0, 6.35, -0.3, () => {
    k.at(0, 0, -0.75, () => k.box(half * 2, h + 0.7, 1.5, { m: "wall", b: 0 }));
    const step = (half * 2) / bays, t = h - 0.92;
    k.row(bays + 1, half * 2, () => k.at(0, 0, 0.06, () => k.lathe([[0.13, 0], [0.13, h - 0.5]], 8, { m: "vermilion" })));
    k.row(bays, half * 2 - step, () => k.at(0, 0, 0.02, () => k.row(2, step * 0.42, () => screen(k, step * 0.4, t, 0.1))));
    k.at(0, t, 0.04, () => k.row(bays, half * 2 - step, (i) => beam(k, step, 0.36, i % 2 ? "blue" : "green", i % 2 ? "green" : "blue")));
    k.at(0, h - 0.54, 0.04, () => k.row(Math.round(half * 2.9), half * 2 - 0.1, (i) => bracket(k, i % 2 ? "green" : "blue")));
    k.at(0, h - 0.54, 0.03, () => k.box(half * 2, 0.6, 0.04, { m: "hall", b: 0 }));
  });
}

const LOW: Hip = { top: 6.7, eaves: 9.7, run: 3.05, drop: 1.6, lift: 0.75, y: 6.6, z: -0.3 }, MID: Hip = { top: 4.25, eaves: 7.1, run: 2.5, drop: 1.4, lift: 0.7, y: 9.35, z: -0.8 }, HIGH: Hip = { top: 2.45, eaves: 5.0, run: 2.35, drop: 1.55, lift: 0.65, y: 11.5, z: -1.15 };
/** Lanterns that sway under the eaves, x and radius. */
const HUNG = [[-1.62, 0.44], [1.62, 0.44], [-3.62, 0.4], [3.62, 0.4], [-6.65, 0.4], [6.65, 0.4]] as const, HOOK = 4.62;

export const temple: Model = {
  mats: {
    ...paints("red", "crimson", "gold", "blue", "teal", "green", "pink", "dark", "paper", "bulb", "warm", "letters"),
    tile: { c: "#ffbf2e", t: T.tile, r: 0.24, s: 0.16 }, ridge: { c: "#e8b02e", t: T.marble, r: 0.3, s: 0.5 }, vermilion: { c: "#e23a22", t: T.dark, r: 0.35, s: 0.3 }, marble: { c: "#cdc5b6", t: T.marble, r: 0.5, s: 0.3 }, carved: { c: "#b3aa99", t: T.plaster, r: 0.7, s: 0.4 },
    coral: { c: "#e0483a", t: T.marble, r: 0.3, s: 0.4 }, snow: { c: "#f4ecd8", t: T.leaf, r: 0.3, s: 0.3 }, hall: { c: "#ff9a3c", t: T.glow, r: 0.4, g: 0.8 }, pearl: { c: "#ff7a2a", t: T.glow, r: 0.3, g: 4 }, plaque: { c: "#0f2f63", t: T.dark, r: 0.4, s: 0.3 }, gilt: { c: "#ffc64a", t: T.metal, r: 0.36, m: 0.2 }, robe: { c: "#1f9a50", t: T.glow, r: 0.5, g: 0.28 }, date: { c: "#d2452c", t: T.glow, r: 0.5, g: 0.55 }, wall: { c: "#8f2f22", t: T.plaster, r: 0.8, s: 0.28 },
  },
  parts: Object.fromEntries(HUNG.map(([x], i) => [`lantern${i}`, { at: [x, HOOK, PORCH + 0.8], axis: [0, 0, 1], swing: 0.35 }])),
  build(k) {
    terrace(k);
    hall(k);
    palace(k, LOW, 6, 5.6);
    storey(k);
    // 匾: the name, blue and gold, between two dragons. It leans out over the lowest roof on two feet, so that it can be read from the square.
    k.pair(() => k.at(1.5, 5.2, 0.95, () => k.box(0.2, 0.9, 0.3, { m: "vermilion", b: 0.02 })));
    k.at(0, 5.62, 1.2, () => k.turn(11, 0, 0, () => {
      k.box(4.3, 1.5, 0.14, { m: "gilt", b: 0.05 });
      k.at(0, 0.14, 0.05, () => k.box(3.92, 1.22, 0.12, { m: "plaque", b: 0.01 }));
      for (const y of [0.2, 1.28]) k.at(0, y, 0.12, () => k.box(3.76, 0.035, 0.02, { m: "letters", b: 0 }));
      k.pair(() => k.at(1.86, 0.2, 0.12, () => k.box(0.035, 1.1, 0.02, { m: "letters", b: 0 })));
      k.at(0, 0.76, 0.13, () => script(k, "武聖宮", 0.98, "letters", { gap: 1.24, bold: 0.088 }));
      k.pair(() => dragon(k, (t) => [2.2 + Math.sin(t * 9) * 0.07, 0.1 + t * 1.35, 0.1], [-0.6, 0.1, 0.8], { m: "gilt", fin: "coral", r: 0.085, n: 16 }));
      k.at(0, 1.5, 0.05, () => (k.at(0, 0.02, 0, () => k.ball(0.14, 10, { m: "pearl" })), k.pair(() => [0.3, 0.55, 0.8].forEach((x, i) => k.at(x, -0.06, 0, () => k.ball(0.13 - i * 0.025, 7, { m: "gold" }))))));
    }));
    palace(k, MID, 5, 4.4);
    k.at(0, 9, -1.5, () => (k.box(7.9, 1.6, 1.4, { m: "wall", b: 0 }), k.at(0, 0.45, 0.72, () => k.row(9, 7, (i) => k.box(0.7, 0.5, 0.06, { m: i % 2 ? "hall" : "vermilion", b: 0 }))), k.at(0, 0.98, 0.72, () => k.box(7.9, 0.12, 0.2, { m: "gold", b: 0.02 }))));
    palace(k, HIGH, 5, 4);
    ridge(k, HIGH);
    HUNG.forEach(([x, r], i) => k.moving(`lantern${i}`, () => k.at(x, HOOK, PORCH + 0.8, () => lantern(k, r, { drop: 0.12, seg: 16, ribs: "crimson" }))));
  },
};
