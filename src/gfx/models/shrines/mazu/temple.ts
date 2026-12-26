/** 天后宮: her temple by the harbour. Sea-green roofs between a drum tower and a bell tower, five doors in a wall of pale stone, and dragons that rise from porcelain waves. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V2, V3 } from "@leeabc/engine/kit";
import { beam, bracket, crest, dragon, dragonColumn, gate, lattice, on, phoenix, posy, swallowtail, tiled, verge } from "../../temple.ts";
import type { Ridge, Sweep } from "../../temple.ts";
import { balusters, bulbs, lantern, paints, script } from "../../street.ts";

/** Floor of the porch, line of the columns, face of the wall, height of the beams, middle of the towers and half their width. */
const FLOOR = 0.75, PORCH = 1.35, WALL = -0.25, BEAM = 4.25, TOWER = 7.95, HALF = 1.3;
const LOW: Sweep = { w: 13.4, run: 3.3, drop: 1.85, lift: 0.5, y: 6.8, z: -0.75 }, HIGH: Sweep = { w: 9.8, run: 2.75, drop: 1.7, lift: 0.8, y: 10, z: -0.75 };

/** The head of a wave as potters make it: a blue scroll with a white edge, rolling towards +x, its foot on the origin. */
export function surf(k: Kit, s: number, m = "azure", foam = "snow", n = 9) {
  const roll = (q: number, z: number): V3[] => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), a = -2.3 + t * 5.6, w = q * (1 - 0.72 * t); return [(Math.sin(a) * w + 0.1) * s, (0.42 + Math.cos(a) * w) * s, z * s]; });
  k.tube(roll(0.4, 0), 0.17 * s, { m, sides: 5, r2: 0.07 * s });
  k.tube(roll(0.53, 0.06), 0.062 * s, { m: foam, sides: 4, r2: 0.05 * s });
}
/** The round end of a row of tiles, facing +z. */
const boss = (k: Kit, x: number, z: number) => k.at(x, 0.03, z, () => k.turn(90, 0, 0, () => k.lathe([[0.105, 0], [0, 0.045]], 8, { m: "gold" })));
/** A roof with four hips over a square, closing in a point: slabs below, a round tile over every joint, horns at the corners. The sides have fewer tiles than the front, and the back has none. */
function hipped(k: Kit, half: number, rise: number) {
  const y = (t: number) => rise * (0.42 * t + 0.58 * t * t), steps = 7;
  k.lathe([[half * Math.SQRT2 * 0.94, -0.12], ...Array.from({ length: steps + 1 }, (_, i): V2 => [half * Math.SQRT2 * (1 - i / steps) + 0.02, y(i / steps)])], 4, { m: "tile", from: 45 });
  k.sides(0, 0, (_, side) => {
    if (side !== 2) for (let i = -6; i <= 6; i += side ? 2 : 1) {
      const x = (i / 6) * half * 0.94, end = 1 - Math.abs(x) / half;
      k.tube(Array.from({ length: 5 }, (_, j): V3 => { const t = (j / 4) * end; return [x, y(t) + 0.035, half * (1 - t) + 0.02]; }), 0.075, { m: "tile", sides: 5 });
      boss(k, x, half + 0.03);
    }
    k.at(0, -0.14, half * 0.97, () => k.box(half * 1.94, 0.1, 0.1, { m: "gold", b: 0 }));
    k.turn(0, 45, 0, () => {
      k.tube([...Array.from({ length: 6 }, (_, j): V3 => { const t = 1 - j / 5; return [0, y(t) + 0.07, half * Math.SQRT2 * (1 - t)]; }), [0, 0.2, half * 1.56], [0, 0.52, half * 1.68]], 0.12, { m: "tile", sides: 6, r2: 0.05 });
      k.at(0, 0.32, half * 1.3, () => k.turn(0, -90, 0, () => surf(k, 0.42, "coral", "sun")));
    });
  });
  k.at(0, rise - 0.08, 0, () => { k.lathe([[0.26, 0], [0.3, 0.1], [0.14, 0.2], [0.2, 0.34], [0.08, 0.48], [0.13, 0.6], [0, 1.02]], 10, { m: "gold" }); k.at(0, 0.24, 0, () => k.ball(0.17, 12, { m: "coral" })); });
}
/** 鐘樓 and 鼓樓: a wall with a round window, over it a little pavilion that the bell or the drum can be seen in. */
function tower(k: Kit, drum: boolean) {
  k.at(0, FLOOR, WALL - 0.95, () => { k.box(2 * HALF + 0.3, 1, 1.9, { m: "granite", b: 0.03 }); k.at(0, 1, 0, () => k.box(2 * HALF + 0.2, 4, 1.8, { m: "wall", b: 0 })); });
  k.at(0, FLOOR + 0.94, WALL + 0.02, () => k.box(2 * HALF + 0.3, 0.12, 0.12, { m: "carved", b: 0.02 }));
  k.at(0, FLOOR + 2.02, WALL - 0.02, () => lattice(k, 0.66));
  // Carved waves under the window.
  k.at(0, FLOOR + 0.12, WALL + 0.03, () => k.row(4, 1.9, () => k.at(-0.08, 0, 0, () => k.scale(1, 1, 0.6, () => surf(k, 0.62, "jade", "carved")))));
  k.pair(() => k.at(HALF, FLOOR, PORCH - 0.25, () => { k.lathe([[0.3, 0], [0.3, 0.14], [0.2, 0.26], [0.27, 0.4], [0.18, 0.52], [0.17, 3.2], [0.28, 3.36], [0.28, 3.46]], 12, { m: "jade" }); for (const y of [0.95, 2.7]) k.at(0, y, 0, () => k.hoop(0.185, 0.035, { m: "gold", seg: 12, sides: 5 })); }));
  k.at(0, BEAM - 0.32, PORCH - 0.25, () => beam(k, 2 * HALF, 0.46, "teal", "blue"));
  k.at(0, 4.35, 0, () => {
    k.box(2 * HALF + 0.5, 0.5, 2 * HALF + 0.4, { m: "crimson", b: 0 });
    k.at(0, 0, HALF + 0.24, () => k.row(7, 2 * HALF, (i) => bracket(k, i % 2 ? "blue" : "green")));
  });
  // The eaves of the lower storey run round the foot of the pavilion.
  k.at(0, 5.0, 0, () => {
    const r = HALF + 0.72, up = 0.62;
    k.lathe([[r * 1.36, -0.1], [r * 1.414, 0], [(HALF + 0.05) * 1.414, up]], 4, { m: "tile", from: 45 });
    k.sides(0, 0, (_, side) => {
      if (side === 2) return;
      for (let i = -6; i <= 6; i += side ? 2 : 1) { const x = (i / 6) * r * 0.95, back = Math.max(HALF, Math.abs(x)); k.tube([[x, 0.05, r + 0.02], [x, 0.05 + (up * (r - back)) / (r - HALF), back]], 0.078, { m: "tile", sides: 5 }); boss(k, x, r + 0.03); }
      k.turn(0, 45, 0, () => k.tube([[0, up + 0.06, HALF * 1.414], [0, 0.1, r * 1.36], [0, 0.2, r * 1.5], [0, 0.46, r * 1.58]], 0.11, { m: "tile", sides: 6, r2: 0.045 }));
      if (!side) bulbs(k, Array.from({ length: 7 }, (_, i) => [((i - 3) / 3) * r * 0.92, -0.14, r - 0.02] as const), 0.055);
    });
  });
  k.at(0, 5.62, 0, () => {
    k.box(2 * HALF + 0.14, 0.14, 2 * HALF + 0.14, { m: "carved", b: 0.03 });
    k.sides(2 * HALF, 2 * HALF, (_, side) => { if (!side) k.at(0, 0.14, -0.06, () => balusters(k, 2 * HALF - 0.2, 0.42, "carved")); else if (side !== 2) k.at(0, 0.14, -0.06, () => k.box(2 * HALF - 0.2, 0.42, 0.1, { m: "carved", b: 0.02 })); });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.at(x * (HALF - 0.1), 0.14, z * (HALF - 0.1), () => k.lathe([[0.15, 0], [0.11, 0.14], [0.11, 1.7], [0.17, 1.84]], 10, { m: "red" }));
    k.at(0, 0.14, -HALF + 0.16, () => k.box(2 * HALF - 0.3, 1.8, 0.06, { m: "hall", b: 0 }));
    k.at(0, 1.96, 0, () => { k.box(2 * HALF + 0.2, 0.24, 2 * HALF + 0.2, { m: "teal", b: 0.02 }); k.at(0, 0.02, HALF + 0.11, () => k.row(9, 2.2, (i) => k.box(0.2, 0.2, 0.05, { m: i % 2 ? "gold" : "coral", b: 0 }))); });
    k.at(0, 0.95, 0.2, () => {
      if (drum) k.turn(90, 0, 0, () => { k.at(0, -0.42, 0, () => k.lathe([[0, 0], [0.5, 0], [0.54, 0.05], [0.64, 0.42], [0.54, 0.79], [0.5, 0.84]], 20, { m: "red" })); k.at(0, 0.42, 0, () => k.lathe([[0.5, 0], [0.47, 0.03], [0, 0.03]], 20, { m: "snow" })); k.at(0, 0.36, 0, () => k.hoop(0.54, 0.035, { m: "gold", seg: 20, sides: 5 })); });
      else { k.at(0, -0.55, 0, () => k.lathe([[0.5, 0], [0.55, 0.03], [0.46, 0.2], [0.4, 0.62], [0.34, 0.82], [0.16, 0.95], [0, 0.98]], 20, { m: "gold" })); for (const y of [-0.3, 0.05]) k.at(0, y, 0, () => k.hoop(y < 0 ? 0.455 : 0.41, 0.022, { m: "sun", seg: 20, sides: 4 })); k.tube([[0, 0.4, 0], [0, 1.05, 0]], 0.04, { m: "red", sides: 6 }); }
    });
  });
  k.at(0, 7.86, 0, () => {
    k.at(0, 0, HALF + 0.16, () => k.row(5, 2 * HALF, (i) => bracket(k, i % 2 ? "green" : "blue")));
    bulbs(k, Array.from({ length: 9 }, (_, i) => [((i - 4) / 4) * 1.86, 0.32, 1.93] as const), 0.055);
    k.at(0, 0.5, 0, () => hipped(k, 1.98, 1.75));
  });
}

/** A side door: two red leaves with golden rings, and above them panes of lattice with the light of the hall behind. */
function sideDoor(k: Kit, w: number, h: number) {
  k.box(w, h, 0.04, { m: "hall", b: 0 });
  k.pair(() => {
    k.at(w / 2 + 0.15, 0, 0.1, () => k.box(0.3, h + 0.3, 0.36, { m: "granite", b: 0.03 }));
    k.at(w / 4, 0, 0.06, () => {
      k.box(w / 2 - 0.03, h * 0.46, 0.1, { m: "red", b: 0.015 });
      k.at(0, 0.12, 0.05, () => k.box(w / 2 - 0.22, h * 0.32, 0.05, { m: "teal", b: 0.015 }));
      k.at(0, h * 0.24, 0.09, () => k.turn(90, 0, 0, () => k.hoop(0.11, 0.022, { m: "gold", seg: 12, sides: 4 })));
      for (const x of [-1, 1]) k.at(x * (w / 4 - 0.05), h * 0.46, 0, () => k.box(0.1, h * 0.54, 0.1, { m: "red", b: 0 }));
      for (const x of [-0.5, 0, 0.5]) k.at(x * (w / 4 - 0.05), h * 0.46, 0, () => k.box(0.035, h * 0.54, 0.05, { m: "red", b: 0 }));
      for (let j = 1; j < 6; j++) k.at(0, h * (0.46 + j * 0.09), 0, () => k.box(w / 2 - 0.1, 0.035, 0.05, { m: "red", b: 0 }));
    });
    k.at(w / 2 + 0.15, 0, 0.42, () => { k.box(0.28, 0.22, 0.4, { m: "granite", b: 0.03 }); k.at(-0.11, 0.48, 0, () => k.turn(0, 0, -90, () => k.lathe([[0.22, 0], [0.27, 0.05], [0.27, 0.17], [0.22, 0.22], [0, 0.22]], 12, { m: "carved" }))); });
  });
  k.at(0, h, 0.1, () => k.box(w + 0.6, 0.3, 0.38, { m: "granite", b: 0.03 }));
}
/** The end of the lower ridge, where it runs out beside a tower: a band of blue porcelain that rises and parts in two. */
function wing(k: Kit) {
  const y = (x: number) => LOW.y - 0.05 + 1.0 * ((x - 3.2) / 3) ** 3, xs = [4, 4.5, 5, 5.45, 5.85];
  k.at(0, 0, LOW.z, () => {
    xs.slice(1).forEach((b, i) => { const a = xs[i]!; k.prism([[a, y(a)], [b, y(b)], [b, y(b) + 0.6 - i * 0.05], [a, y(a) + 0.65 - i * 0.05]], 0.34, { m: i % 2 ? "coral" : "porcelain", b: 0 }); });
    k.tube(xs.map((x, i): V3 => [x, y(x) + 0.7 - i * 0.05, 0]), 0.16, { m: "tile", sides: 6 });
    k.tube(xs.map((x, i): V3 => [x, y(x) + 0.62 - i * 0.05, 0.17]), 0.06, { m: "gold", sides: 5 });
    for (const [z, m, up] of [[0.09, "coral", 0], [-0.09, "tile", 0.35]] as const) k.tube([[5.6, y(5.6) + 0.3, z], [6, y(6) + 0.3 + up * 0.5, z], [6.3, y(6.3) + 0.3 + up, z], [6.6, y(6.6) + 0.4 + up * 1.3, z]], 0.2, { m, sides: 6, r2: 0.02 });
    k.at(4.75, y(4.75) + 0.74, 0, () => phoenix(k, "sun"));
  });
}

/** Lanterns that sway under the eaves: place, radius, whether they are of red paper. */
const HUNG = [[-0.95, 3.95, 0.4, true], [0.95, 3.95, 0.4, true], [-3.15, 4.15, 0.5, false], [3.15, 4.15, 0.5, false], [-5.8, 4.15, 0.46, true], [5.8, 4.15, 0.46, true], [-TOWER, 4.55, 0.52, false], [TOWER, 4.55, 0.52, false]] as const, HANG = PORCH + 0.85;

export const temple: Model = {
  mats: {
    ...paints("red", "crimson", "gold", "blue", "teal", "green", "dark", "paper", "bulb", "letters", "pink"),
    granite: { c: "#aaa595", t: T.stone, r: 0.82, s: 0.2 }, carved: { c: "#ded6c3", t: T.plaster, r: 0.7, s: 0.4 }, jade: { c: "#bccabd", t: T.marble, r: 0.45, s: 0.3 }, wall: { c: "#cdbfa6", t: T.stone, r: 0.8, s: 0.34 },
    tile: { c: "#0fa39c", t: T.tile, r: 0.32, s: 0.16 }, porcelain: { c: "#1c5fae", t: T.marble, r: 0.28, s: 0.6 }, azure: { c: "#1f7fd8", t: T.leaf, r: 0.3, s: 0.3 }, coral: { c: "#ee5a48", t: T.marble, r: 0.3, s: 0.4 }, sun: { c: "#ffc93f", t: T.leaf, r: 0.3, s: 0.3 }, mint: { c: "#3fd0a0", t: T.leaf, r: 0.3, s: 0.3 }, snow: { c: "#f6f1e4", t: T.leaf, r: 0.3, s: 0.3 },
    hall: { c: "#ff9a3c", t: T.glow, r: 0.4, g: 0.8 }, plaque: { c: "#0d4a55", t: T.dark, r: 0.4, s: 0.3 }, silk: { c: "#ffb84e", t: T.glow, r: 0.4, g: 1.15 },
  },
  parts: Object.fromEntries(HUNG.map(([x, y], i) => [`lantern${i}`, { at: [x, y, HANG], axis: [0, 0, 1], swing: 0.35 }])),
  build(k) {
    // The terrace, waves carved along its foot, and one broad flight of steps with a slope of stone surf in the middle.
    k.at(0, 0, -0.55, () => { k.box(19.6, FLOOR - 0.12, 4.9, { m: "granite", b: 0.03 }); k.at(0, FLOOR - 0.14, 0, () => k.box(19.8, 0.14, 5.1, { m: "carved", b: 0.04 })); });
    k.pair(() => k.at(6.55, 0.06, 1.92, () => k.row(7, 5.1, () => k.scale(1, 1, 0.6, () => surf(k, 0.62, "jade", "carved")))));
    k.at(0, 0, 2.55, () => {
      k.pair(() => {
        k.at(1.9, 0, 0, () => k.stairs(2.2, FLOOR, 1.1, 5, { m: "granite", b: 0.02 }));
        for (const x of [0.72, 3.1]) k.at(x, 0, 0, () => k.turn(0, -90, 0, () => k.prism([[-0.55, 0], [0.62, 0], [0.62, 0.14], [-0.55, FLOOR + 0.14]], 0.22, { m: "carved", b: 0.03 })));
        // A fat stone fish on either post.
        k.at(3.1, 0.1, 0.72, () => { k.box(0.4, 0.5, 0.4, { m: "carved", b: 0.03 }); k.at(0, 0.5, 0, () => { k.scale(0.9, 1, 1.2, () => k.ball(0.2, 12, { m: "carved" })); k.at(0, 0.24, -0.2, () => k.turn(-50, 0, 0, () => k.scale(1, 1, 0.4, () => k.lathe([[0.05, 0], [0.2, 0.26], [0, 0.32]], 8, { m: "carved" })))); }); });
      });
      k.at(0, FLOOR / 2 - 0.02, 0.02, () => k.turn(34, 0, 0, () => { k.box(1.26, 0.1, 1.32, { m: "jade", b: 0.02 }); for (let j = 0; j < 4; j++) k.at(0, 0.1, -0.48 + j * 0.3, () => k.turn(-60, 0, 0, () => k.row(3, 0.7, () => k.at((j % 2) * 0.1 - 0.1, -0.02, 0, () => k.scale(1, 1, 0.6, () => surf(k, 0.4, "granite", "carved")))))); }));
    });
    k.pair(() => k.at(6.5, FLOOR, 1.82, () => {
      k.row(6, 6.0, () => { k.box(0.2, 0.62, 0.2, { m: "carved", b: 0.02 }); k.at(0, 0.62, 0, () => k.lathe([[0.1, 0], [0.13, 0.08], [0.05, 0.2], [0, 0.24]], 8, { m: "carved" })); });
      for (const y of [0.06, 0.42]) k.at(0, y, 0, () => k.box(6.0, 0.1, 0.13, { m: "carved", b: 0.02 }));
      k.row(5, 4.8, () => k.at(0, 0.14, 0, () => k.box(0.8, 0.28, 0.07, { m: "jade", b: 0.02 })));
    }));

    // The front wall with its five doors, the middle one open.
    const DOOR = 2.5;
    k.pair(() => k.at((6.85 + DOOR / 2) / 2, FLOOR, WALL - 1.1, () => { k.box(6.85 - DOOR / 2, 1.0, 2, { m: "granite", b: 0.03 }); k.at(0, 0.98, 0, () => k.box(6.85 - DOOR / 2, 5, 1.9, { m: "wall", b: 0 })); }));
    k.at(0, FLOOR + 3.0, WALL - 1.1, () => k.box(DOOR + 0.1, 2.9, 1.9, { m: "wall", b: 0 }));
    k.at(0, FLOOR, WALL, () => {
      gate(k, DOOR, 3.0, true);
      k.pair(() => { k.at(3.15, 0, 0, () => sideDoor(k, 1.7, 2.6)); k.at(5.8, 0, 0, () => sideDoor(k, 1.5, 2.5)); });
      // What can be seen of the hall: a halo of light, the little lamps that people light for one another, and her golden image.
      k.at(0, 0, -1.2, () => {
        k.at(0, 0, -0.36, () => k.box(DOOR + 0.3, 3.1, 0.06, { m: "crimson", b: 0 }));
        k.at(0, 1.86, -0.3, () => k.turn(90, 0, 0, () => { k.drum(0.62, 0.02, 24, { m: "hall", b: 0 }); k.hoop(0.66, 0.05, { m: "gold", seg: 24, sides: 5 }); }));
        k.pair(() => k.at(0.97, 0.9, -0.3, () => { for (let i = 0; i < 24; i++) k.at((i % 3) * 0.16 - 0.16, Math.floor(i / 3) * 0.24, 0, () => k.box(0.08, 0.13, 0.05, { m: "hall", b: 0 })); }));
        k.box(1.6, 0.95, 0.3, { m: "red", b: 0.03 });
        k.at(0, 0.9, 0.02, () => k.box(1.74, 0.1, 0.36, { m: "gold", b: 0.02 }));
        k.at(0, 1, 0, () => { k.lathe([[0.42, 0], [0.4, 0.3], [0.26, 0.66], [0.16, 0.78]], 12, { m: "coral" }); k.at(0, 0.74, 0, () => k.ball(0.21, 12, { m: "gold" })); k.at(0, 1.1, 0, () => k.lathe([[0.2, 0], [0.23, 0.06], [0.16, 0.16]], 12, { m: "gold" })); k.at(0, 1.27, 0.04, () => { k.box(0.4, 0.04, 0.5, { m: "gold", b: 0.01 }); k.at(0, -0.15, 0.24, () => k.row(5, 0.32, () => k.box(0.025, 0.15, 0.025, { m: "snow", b: 0 }))); }); });
        k.pair(() => k.at(0.62, 1, 0, () => { k.lathe([[0.1, 0], [0.04, 0.08], [0.05, 0.4]], 6, { m: "gold" }); k.at(0, 0.4, 0, () => k.ball(0.09, 6, { m: "bulb" })); }));
      });
      // Panes with waves before them over the side doors, and boards with golden letters.
      k.pair(() => {
        for (const [x, w] of [[3.15, 2.2], [5.8, 1.9]] as const) k.at(x, 2.98, 0.04, () => { k.box(w, 0.62, 0.1, { m: "gold", b: 0.02 }); k.at(0, 0.06, 0.04, () => k.box(w - 0.12, 0.5, 0.08, { m: "hall", b: 0 })); k.at(0, 0.07, 0.1, () => k.row(5, w - 0.55, (i) => k.at(-0.03, 0, 0, () => k.scale(1, 1, 0.6, () => surf(k, i % 2 ? 0.44 : 0.36, "azure", "snow"))))); });
        k.at(3.15, 2.72, 0.42, () => k.turn(10, 0, 0, () => { k.box(1.35, 0.52, 0.08, { m: "gold", b: 0.03 }); k.at(0, 0.05, 0.035, () => k.box(1.23, 0.42, 0.07, { m: "crimson", b: 0 })); k.at(0, 0.26, 0.08, () => script(k, "天后", 0.34, "gold", { gap: 1.5 })); }));
      });
    });

    // Columns: dragons by the great door, and beyond them round shafts that waves climb.
    k.pair((side) => {
      k.at(1.86, FLOOR, PORCH, () => k.turn(0, side > 0 ? 0 : 20, 0, () => dragonColumn(k, BEAM - FLOOR, 2.1, 5.6)));
      k.at(4.5, FLOOR, PORCH, () => dragonColumn(k, BEAM - FLOOR, 2.1, 4.9));
      k.at(3.18, BEAM - 0.35, PORCH, () => beam(k, 2.3, 0.48, "blue", "teal"));
      k.at(5.7, BEAM - 0.35, PORCH, () => beam(k, 2.1, 0.48, "blue", "teal"));
      for (const x of [1.86, 4.5]) k.at(x, BEAM - 0.55, PORCH + 0.72, () => { k.lathe([[0, 0], [0.12, 0.06], [0.2, 0.2], [0.1, 0.3], [0.16, 0.38], [0.09, 0.46], [0.09, 1.1]], 9, { m: "gold" }); k.at(0, 0.16, 0, () => k.hoop(0.19, 0.045, { m: "pink", seg: 12, sides: 5 })); k.at(0, 0.62, 0, () => k.box(0.24, 0.3, 0.24, { m: "red", b: 0.03 })); });
      // Pierced corners of gilded waves between the columns and the beams.
      for (const [x, s] of [[1.86, -1], [1.86, 1], [4.5, -1], [4.5, 1]] as const) k.at(x + s * 0.32, BEAM - 0.35, PORCH + 0.05, () => k.scale(s, -1, 1, () => { surf(k, 0.62, "gold", "mint"); k.at(0.42, 0, 0, () => surf(k, 0.4, "gold", "mint")); }));
    });
    k.at(0, BEAM - 0.35, PORCH, () => beam(k, 3.4, 0.56, "teal", "blue"));
    k.at(0, BEAM + 0.18, PORCH, () => k.box(13.4, 0.12, 0.4, { m: "gold", b: 0.02 }));
    k.at(0, BEAM + 0.3, PORCH, () => k.row(14, 12.8, (i) => bracket(k, i % 2 ? "blue" : "green")));
    k.at(0, BEAM + 0.3, PORCH - 0.12, () => k.box(13.2, 0.6, 0.04, { m: "hall", b: 0 }));
    k.at(0, BEAM + 0.3, PORCH - 0.25, () => k.box(13.2, 0.9, 0.2, { m: "crimson", b: 0 }));

    k.pair((side) => k.at(TOWER, 0, -0.1, () => tower(k, side < 0)));

    // The lower roof between the towers.
    tiled(k, LOW, 4);
    k.pair(() => {
      wing(k);
      verge(k, LOW, 0.965);
      k.at(0, 0, LOW.z - 0.5, () => k.prism([[4.2, 4.6], [6.6, 4.6], [6.6, 6.8], [4.2, 6.8]], 0.6, { m: "crimson", b: 0 }));
    });

    // The upper storey, with her name on a board among gilded waves.
    k.at(0, 6.2, -0.3, () => {
      k.box(8, 2.55, 1.4, { m: "crimson", b: 0 });
      k.at(0, 0.34, 0.7, () => k.row(17, 7.5, (i) => { k.box(0.4, 1.0, 0.06, { m: i % 2 ? "hall" : "teal", b: 0 }); if (i % 2) for (const x of [-0.12, 0, 0.12]) k.at(x, 0, 0.05, () => k.box(0.035, 1.0, 0.04, { m: "teal", b: 0 })); else k.at(0, 0.1, 0.03, () => k.box(0.26, 0.8, 0.05, { m: "coral", b: 0 })); }));
      k.at(0, 1.5, 0.74, () => { beam(k, 8, 0.38, "teal", "blue"); k.at(0, 0.38, 0, () => k.row(10, 7.4, (i) => bracket(k, i % 2 ? "green" : "blue"))); });
      k.pair(() => { for (const x of [2.45, 3.95]) k.at(x, 0, 0.74, () => k.drum(0.15, 2.0, 10, { m: "red" })); });
      k.at(0, -0.14, 1.14, () => k.turn(13, 0, 0, () => {
        k.box(3.6, 1.24, 0.14, { m: "gold", b: 0.05 });
        k.at(0, 0.11, 0.05, () => k.box(3.36, 1.02, 0.12, { m: "plaque", b: 0.01 }));
        k.at(0, 0.62, 0.13, () => script(k, "天后宮", 0.82, "letters", { gap: 1.24 }));
        k.at(0, 1.2, 0.02, () => { k.pair(() => { for (const [x, s] of [[0.32, 0.5], [0.78, 0.42], [1.2, 0.36], [1.56, 0.3]] as const) k.at(x, 0, 0, () => surf(k, s, "gold", "mint")); }); k.at(0, 0.08, 0.04, () => k.ball(0.15, 14, { m: "bulb" })); });
        k.pair(() => k.at(1.78, 0.1, 0.04, () => { for (let i = 0; i < 3; i++) k.at(0, i * 0.36, 0, () => k.turn(0, 0, -90, () => k.at(-0.1, 0, 0, () => surf(k, 0.34, "gold", "mint")))); }));
      }));
    });
    tiled(k, HIGH, 4);
    k.pair(() => verge(k, HIGH, 0.965));
    k.at(0, 0, HIGH.z - 0.35, () => k.prism([[-4, 8.4], [4, 8.4], [4, 9.95], [-4, 9.95]], 0.5, { m: "crimson", b: 0 }));
    const top: Ridge = { half: 4.6, y: HIGH.y - 0.05, z: HIGH.z, h: 0.78, lift: 1.6, reach: 0.55 };
    swallowtail(k, top);

    // Two dragons rise out of the surf on the ridge towards a pearl that is the light she shows to ships.
    k.at(0, crest(top, 0) + 0.86, HIGH.z, () => {
      k.lathe([[0.42, 0], [0.34, 0.12], [0.2, 0.3], [0.26, 0.42]], 12, { m: "gold" });
      k.at(0, 0.4, 0, () => k.ball(0.34, 18, { m: "silk" }));
      for (const a of [-55, -28, 0, 28, 55]) k.at(0, 0.74, 0, () => k.turn(0, 0, a, () => k.at(0, 0.36, -0.04, () => k.lathe([[0.03, 0], [0.09, 0.14], [0, a ? 0.4 : 0.58]], 5, { m: "coral" }))));
      k.pair((side) => {
        for (let i = 0; i < 9; i++) k.at(0.52 + i * 0.42, i * i * 0.0045, 0.12 - (i % 2) * 0.2, () => surf(k, (i % 2 ? 0.5 : 0.62) * (1 - i * 0.035), i % 2 ? "mint" : "azure", "snow", 11));
        dragon(k, (t): V3 => [3.7 - t * 2.75, 0.42 + Math.sin(t * 13 + 0.6) * 0.42 * (1 - t * 0.3) + t * t * 0.95, 0.12 + Math.cos(t * 13) * 0.2], [-0.8, -0.12, 0.75], { m: side > 0 ? "mint" : "sun", belt: "snow", fin: "coral", r: 0.21, n: 40, legs: [0.34, 0.38, 0.74, 0.78] });
      });
    });
    k.pair(() => { for (const [x, m] of [[4.45, "coral"], [3.85, "sun"]] as const) k.at(x, crest(top, x) + 0.76, HIGH.z, () => posy(k, 0.17, m)); });

    // Bulbs along the eaves, small lanterns in rows under them, and the great ones that sway.
    for (const [s, n] of [[LOW, 31], [HIGH, 25]] as const) bulbs(k, Array.from({ length: n }, (_, i) => { const [x, y, z] = on(s, -0.97 + (1.94 * i) / (n - 1), 1); return [x, y - 0.17, z + 0.02] as const; }), 0.06);
    k.at(0, 8.18, 1.2, () => k.row(11, 7.7, (i) => { k.at(0, -0.36, 0, () => k.ball(0.165, 10, { m: i % 2 ? "paper" : "silk" })); k.at(0, -0.08, 0, () => k.lathe([[0.075, 0], [0.075, 0.05], [0, 0.1]], 6, { m: "gold" })); }));
    HUNG.forEach(([x, y, r, red], i) => k.moving(`lantern${i}`, () => k.at(x, y, HANG, () => lantern(k, r, { drop: 0.12, seg: 12, m: red ? "paper" : "silk", ribs: red ? "crimson" : "coral" }))));
  },
};
