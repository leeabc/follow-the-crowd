/** 月老宮: rose-red walls, a hall under tiles as pink as a blush, a round gate and a pavilion for the moon on either side of it, and before all of it the threads and wishes of everybody who ever came here alone. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { blob } from "../../chibi.ts";
import { heart } from "../../folk/dear.ts";
import { bulbs, paints, script } from "../../street.ts";
import { beam, BEAM, bracket, crest, DOOR, FLOOR, gate, lattice, on, phoenix, PORCH, posy, swallowtail, tiled, verge, WALL } from "../../temple.ts";
import type { Ridge, Sweep } from "../../temple.ts";
import { cloud, crescent, heartLine } from "./charms.ts";
import { duck } from "./ducks.ts";
import type { Glaze } from "./ducks.ts";

/** Columns of the hall from the middle outwards; middle and radius of the moon gates; how far the walls go. */
const INNER = 2.75, SIDE = 5.45, MOON = 7.95, ROUND = 1.42, END = 10.2;
const LOW: Sweep = { w: 12.4, run: 3.3, drop: 1.95, lift: 0.62, y: 7.0, z: -0.75 }, HIGH: Sweep = { w: 7.5, run: 2.75, drop: 1.7, lift: 0.6, y: 9.65, z: -0.75 };
/** Lamps that sway under the eaves: x, height, size, a heart or a moon. */
const HUNG = [[-1.5, 4.66, 0.62, "heart"], [1.5, 4.66, 0.62, "heart"], [-2.75, 4.7, 0.5, "moon"], [2.75, 4.7, 0.5, "moon"], [-4.1, 4.66, 0.54, "heart"], [4.1, 4.66, 0.54, "heart"], [-5.75, 4.72, 0.5, "moon"], [5.75, 4.72, 0.5, "moon"], [-MOON, 3.02, 0.36, "heart"], [MOON, 3.02, 0.36, "heart"]] as const;

/** A lamp hanging from the origin: a heart of paper, or a new moon with a star in it. */
export function charm(k: Kit, r: number, kind: "heart" | "moon", seg = 12) {
  k.tube([[0, 0, 0], [0, -r * 0.42, 0]], r * 0.035, { m: "gold", sides: 4 });
  k.at(0, -r * 1.25, 0, () => {
    if (kind === "heart") {
      k.at(0, -r * 0.82, 0, () => k.scale(r * 1.75, r * 1.75, r * 1.75, () => heart(k, "heart", seg)));
      k.at(0, r * 0.52, 0, () => k.lathe([[r * 0.2, 0], [r * 0.24, r * 0.1], [r * 0.14, r * 0.34], [0, r * 0.38]], 8, { m: "gold" }));
    } else {
      k.turn(0, 0, 62, () => crescent(k, r * 0.68, r * 0.25, "moon", { span: 124, deep: 0.75, sides: seg - 4, n: 8 }));
      k.tube([[0, r, 0], [r * 0.12, r * 0.12, 0]], r * 0.025, { m: "gold", sides: 4 });
      k.at(r * 0.14, r * 0.02, 0, () => k.scale(r * 0.36, r * 0.36, r * 0.32, () => k.at(0, -0.45, 0, () => heart(k, "heart", 8))));
    }
    k.at(0, -r * 1.02, 0, () => k.lathe([[r * 0.12, r * 0.2], [r * 0.16, r * 0.12], [r * 0.1, -r * 0.25], [r * 0.04, -r * 0.5]], 6, { m: "gold" }));
  });
}
/** 祈願卡: a small board with a roof-shaped head that hangs from the origin by a loop of thread, a heart on it. */
export function wish(k: Kit, w: number, back = "plank", loop = true) {
  const h = w * 0.72;
  k.at(0, -h * 1.35, 0, () => {
    k.prism([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.72], [0, h], [-w / 2, h * 0.72]], w * 0.09, { m: back, b: 0 });
    k.at(0, h * 0.42, w * 0.05, () => k.prism(heartLine(w * 0.2, 9).slice(0, -1).map(([x, y]): V2 => [x, y]).reverse(), w * 0.05, { m: "thread", b: 0 }));
  });
  if (loop) k.pair(() => k.at(w * 0.06, -h * 0.45, 0, () => k.turn(0, 0, 9, () => k.box(w * 0.045, h * 0.46, w * 0.045, { m: "thread", b: 0 }))));
}
/** Threads let down from a line at y = 0, `n` of them over a width, as long as `fall` says at a place from -1 to 1; what hangs at their ends changes from one to the next. */
export function threads(k: Kit, w: number, n: number, fall: (u: number) => number) {
  for (let i = 0; i < n; i++) {
    const u = (2 * (i + 0.5)) / n - 1, long = fall(u) * (0.84 + k.rand() * 0.3);
    k.at((u * w) / 2 + k.jitter(0.02), 0, k.jitter(0.09), () => {
      k.at(0, -long, 0, () => k.box(0.019, long, 0.019, { m: "thread", b: 0 }));
      k.at(0, -long, 0, () => {
        if (i % 4 === 0) k.turn(0, k.jitter(24), 0, () => wish(k, 0.27));
        else if (i % 4 === 2) k.prism(heartLine(0.075, 9).slice(0, -1).map(([x, y]): V2 => [x, y]).reverse(), 0.04, { m: "coral", b: 0 });
        else k.lathe([[0.03, -0.17], [0.036, -0.1], [0.014, 0], [0, 0.05]], 4, { m: i % 4 === 1 ? "gold" : "red" });
      });
    });
  }
}
/** A stand full of wishes under a little roof of tiles, as wide as `w`. */
function stand(k: Kit, w: number) {
  k.pair(() => k.at(w / 2, 0, 0, () => (k.box(0.13, 1.5, 0.13, { m: "red", b: 0.02 }), k.box(0.26, 0.12, 0.3, { m: "carved", b: 0.03 }))));
  for (const y of [0.52, 0.96, 1.4]) {
    k.at(0, y, 0, () => k.box(w, 0.05, 0.06, { m: "red", b: 0 }));
    const n = Math.round(w / 0.255);
    for (const [z, off] of [[0.045, 0], [0.085, 0.5]] as const) for (let i = 0; i < n - off * 2; i++) k.at((-w / 2) + ((i + 0.5 + off) * w) / n, y + 0.02, z, () => k.turn(k.jitter(4), k.jitter(12), k.jitter(7), () => wish(k, 0.25, (i + (off ? 1 : 0)) % 5 ? "plank" : "snow", false)));
  }
  k.at(0, 1.5, 0, () => {
    k.prism([[-w / 2 - 0.18, 0.02], [w / 2 + 0.18, 0.02], [w / 2 + 0.08, 0.24], [-w / 2 - 0.08, 0.24]], 0.16, { m: "crimson", b: 0 });
    k.row(Math.round(w / 0.17), w + 0.22, () => k.tube([[0, 0.26, 0.02], [0, 0.05, 0.27]], 0.062, { m: "green", sides: 6 }));
    k.tube([[-w / 2 - 0.26, 0.34, 0], [-w / 2, 0.27, 0], [w / 2, 0.27, 0], [w / 2 + 0.26, 0.34, 0]], 0.075, { m: "coral", sides: 6 });
  });
}

/** Height of the wall beside the hall: its top runs in waves, like a cloud or the back of a dragon. */
const swell = (x: number) => 4.02 + 0.34 * Math.cos(((x - MOON) / (END - MOON)) * Math.PI * 1.02) + 0.1 * Math.cos((x - MOON) * 5.2);
/** 月洞門 in its wall, and the garden behind it, where the moon has come down. */
function moongate(k: Kit) {
  const foot = 0.3, y = foot + ROUND - 0.14, n = 16, from = SIDE + 0.1, cut = (x: number) => Math.sqrt(Math.max(0, ROUND ** 2 - (x - MOON) ** 2));
  k.at((from + END) / 2, 0, -0.15, () => (k.box(END - from + 0.2, foot - 0.08, 2.9, { m: "granite", b: 0.03 }), k.at(0, foot - 0.1, 0, () => k.box(END - from + 0.35, 0.1, 3.05, { m: "carved", b: 0.03 }))));
  k.at(0, 0, 0.42, () => {
    const strip = (a: number, b: number, lo: (x: number) => number, hi: (x: number) => number, m = "wall", d = 0.42) => k.prism([[a, lo(a)], [b, lo(b)], [b, hi(b)], [a, hi(a)]], d, { m, b: 0 });
    for (let i = 0; i < n; i++) {
      const a = MOON - ROUND * Math.cos((i / n) * Math.PI), b = MOON - ROUND * Math.cos(((i + 1) / n) * Math.PI);
      strip(a, b, (x) => y + cut(x), swell);
      strip(a, b, () => foot, (x) => Math.max(foot + 0.001, y - cut(x)), "carved");
    }
    for (const [a, b] of [[from, MOON - ROUND], [MOON + ROUND, END]] as const) for (let i = 0; i < 4; i++) {
      const p = a + ((b - a) * i) / 4, q = a + ((b - a) * (i + 1)) / 4;
      strip(p, q, () => foot + 0.62, swell);
      strip(p, q, () => foot, () => foot + 0.62, "carved", 0.5);
    }
    // The frame: a ring of pale stone with a cord of gold, and knobs like the studs of a drum.
    k.at(MOON, y, 0, () => k.turn(90, 0, 0, () => {
      k.lathe([[ROUND - 0.04, -0.27], [ROUND + 0.24, -0.27], [ROUND + 0.24, 0.24], [ROUND + 0.17, 0.32], [ROUND + 0.05, 0.32], [ROUND - 0.04, 0.24], [ROUND - 0.04, -0.27]], 38, { m: "snow" });
      k.at(0, 0.31, 0, () => k.hoop(ROUND + 0.11, 0.034, { m: "gold", seg: 38, sides: 4 }));
      k.around(10, ROUND + 0.4, (i) => k.at(0, 0.21, 0, () => k.scale(1, 0.6, 1, () => k.ball(i % 2 ? 0.05 : 0.075, 7, { m: i % 2 ? "gold" : "coral" }))));
    }));
    // Tiles on top of the wall follow its wave.
    const steps = 17, xs = Array.from({ length: steps + 1 }, (_, i) => from + 0.02 + ((END + 0.06 - from) * i) / steps);
    for (const x of xs) {
      k.tube([[x, swell(x) + 0.36, 0.05], [x, swell(x) + 0.2, 0.3], [x, swell(x) + 0.1, 0.52]], 0.105, { m: "green", sides: 6, r2: 0.12 });
      k.at(x, swell(x) + 0.11, 0.52, () => k.turn(90, 0, 0, () => k.drum(0.125, 0.06, 8, { m: "coral", b: 0 })));
    }
    for (let i = 0; i < steps; i++) k.prism([[xs[i]!, swell(xs[i]!) - 0.1], [xs[i + 1]!, swell(xs[i + 1]!) - 0.1], [xs[i + 1]!, swell(xs[i + 1]!) + 0.24], [xs[i]!, swell(xs[i]!) + 0.24]], 0.74, { m: "crimson", b: 0 });
    k.tube(xs.map((x): V3 => [x, swell(x) + 0.4, 0]), 0.125, { m: "tile", sides: 7 });
    k.at(END + 0.06, swell(END) + 0.4, 0, () => k.tube([[0, 0, 0], [0.16, 0.12, 0], [0.12, 0.34, 0], [-0.06, 0.32, 0]], 0.11, { m: "tile", sides: 7, r2: 0.05, soft: true }));
    bulbs(k, xs.filter((_, i) => i % 2 === 1).map((x): V3 => [x, swell(x) + 0.02, 0.56]), 0.05);
  });
  // Behind the gate: dusk, a full moon as large as a cartwheel, a branch in flower across it, and a path.
  k.at(MOON, 0, -1.5, () => {
    k.at(0, foot, -0.12, () => k.box(4.2, 3.6, 0.1, { m: "blue", b: 0 }));
    k.at(0.24, y + 0.32, 0, () => k.turn(90, 0, 0, () => k.drum(0.8, 0.05, 32, { m: "moon", b: 0 })));
    k.tube([[-1.7, y + 0.1, 0.35], [-0.9, y + 0.55, 0.3], [-0.2, y + 0.55, 0.3], [0.5, y + 0.95, 0.34], [1.1, y + 0.95, 0.36]], 0.06, { m: "crimson", sides: 6, r2: 0.02 });
    for (const [x, q, r] of [[-1.15, 0.5, 0.22], [-0.7, 0.7, 0.2], [-0.25, 0.42, 0.17], [0.15, 0.78, 0.18], [0.55, 1.08, 0.17], [0.95, 0.88, 0.15], [-1.3, 0.15, 0.2]] as const) k.at(x, y + q - r, 0.38, () => k.leaves(r, 28, { m: "pink", size: r * 0.8 }));
    for (const [x, r] of [[-1.1, 0.34], [1.2, 0.4], [0.75, 0.24]] as const) k.at(x, foot - 0.08, 0.35, () => k.leaves(r, 40, { m: "mint", size: 0.17 }));
  });
  // Pots of flowers left and right of it.
  for (const x of [MOON - ROUND - 0.28, MOON + ROUND + 0.28]) k.at(x, foot, 1.02, () => (k.lathe([[0.15, 0], [0.24, 0.2], [0.21, 0.32], [0.25, 0.37], [0, 0.35]], 12, { m: "azure" }), k.at(0, 0.3, 0, () => k.leaves(0.3, 40, { m: "mint", size: 0.15 })), [[0, 0.66, 0.2], [0.18, 0.55, 0.14], [-0.17, 0.52, 0.18]].forEach(([a, b, c]) => k.at(a!, b!, c!, () => posy(k, 0.1, "coral")))));
}
/** 望月亭: round, with a lit gallery, and over its roof a moon that never sets. */
function pavilion(k: Kit) {
  k.lathe([[1.2, 3.2], [1.2, 5.3]], 18, { m: "wall" });
  k.at(0, 5.3, 0, () => {
    k.lathe([[1.2, -0.12], [1.52, -0.08], [1.52, 0.04], [0, 0.05]], 18, { m: "gold" });
    k.lathe([[1.0, 0.02], [1.0, 1.2]], 24, { m: "hall" });
    k.around(11, 1.0, (i) => (k.box(0.05, 1.2, 0.06, { m: "red", b: 0 }), k.at(0.196, 0.5, -0.02, () => k.box(0.36, 0.045, 0.05, { m: i % 2 ? "teal" : "red", b: 0 }))), -112.5, 225);
    k.around(8, 1.36, () => (k.drum(0.075, 1.24, 8, { m: "red", b: 0 }), k.at(0, 1.02, 0, () => k.box(0.26, 0.16, 0.09, { m: "blue", b: 0 }))), 22.5);
    k.at(0, 0.42, 0, () => k.hoop(1.4, 0.05, { m: "snow", seg: 24, sides: 5 }));
    k.around(13, 1.4, () => k.box(0.045, 0.42, 0.045, { m: "snow", b: 0 }), -84, 168);
  });
  const fall = (t: number): V2 => [0.1 + 1.72 * t ** 0.86, 8.12 - 1.7 * Math.sin((t * Math.PI) / 2) ** 0.82 + 0.13 * t ** 5];
  k.at(0, 0, 0, () => {
    const way = [0, 0.22, 0.48, 0.76, 1].map(fall);
    k.lathe([[1.0, 6.46], ...[...way].reverse().map(([r, y]): V2 => [r - 0.02, y - 0.03])], 30, { m: "green" });
    k.around(22, 0, () => k.tube(way.map(([r, y]): V3 => [0, y + 0.02, r]), 0.05, { m: "green", sides: 5, r2: 0.13 }));
    k.around(22, way.at(-1)![0], () => k.at(0, way.at(-1)![1] + 0.02, 0, () => k.turn(90, 0, 0, () => k.drum(0.14, 0.06, 6, { m: "coral", b: 0 }))));
    k.lathe([[1.0, 6.4], [1.7, 6.38]], 30, { m: "crimson" });
  });
  k.at(0, 8.06, 0, () => k.lathe([[0.24, 0], [0.28, 0.08], [0.12, 0.16], [0.2, 0.3], [0.08, 0.42], [0.05, 0.62]], 12, { m: "gold" }));
  k.at(0, 9.12, 0, () => (k.turn(0, 0, 40, () => crescent(k, 0.4, 0.12, "moon", { span: 128, deep: 0.8, sides: 10 })), blob(k, [0.04, 0.02, 0], [0.09, 0.09, 0.09], "heart", 10)));
  bulbs(k, Array.from({ length: 13 }, (_, i): V3 => { const a = ((i - 6) / 6) * 1.5; return [Math.sin(a) * 1.8, 6.4, Math.cos(a) * 1.8]; }), 0.05);
}

const PAIR: Glaze[] = [{ body: "coral", side: "sun", breast: "azure", crown: "mint", cheek: "sun", sail: "sun", pale: "snow", bill: "red", eye: "crimson" }, { body: "snow", side: "pink", breast: "snow", crown: "azure", cheek: "pink", sail: "pink", pale: "snow", bill: "coral", eye: "crimson" }];
/** A column of rose lacquer on a lotus; a thread runs round it to the top, with flowers on its way. */
function column(k: Kit, h: number) {
  k.lathe([[0.44, 0], [0.44, 0.12], [0.34, 0.18]], 8, { m: "granite", from: 22.5 });
  k.around(8, 0.26, () => k.at(0, 0.15, 0, () => k.turn(32, 0, 0, () => k.scale(0.1, 0.26, 0.05, () => k.lathe([[0.4, 0], [1, 0.45], [0.7, 0.8], [0, 1]], 5, { m: "snow" })))));
  k.lathe([[0.25, 0.2], [0.24, h - 0.34], [0.33, h - 0.16], [0.33, h]], 16, { m: "red" });
  for (const y of [0.44, h - 0.42]) k.at(0, y, 0, () => k.hoop(0.25, 0.035, { m: "gold", seg: 16, sides: 5 }));
  const way = (t: number): V3 => { const a = t * Math.PI * 5; return [Math.sin(a) * 0.265, 0.55 + t * (h - 1.1), Math.cos(a) * 0.265]; };
  k.tube(Array.from({ length: 31 }, (_, i) => way(i / 30)), 0.028, { m: "thread", sides: 4 });
  for (const t of [0.02, 0.4, 0.8]) k.at(...way(t + 0.01), () => k.at(0, -0.1, 0.02, () => k.leaves(0.12, 16, { m: "pink", size: 0.11 })));
}
/** The altar one can see through the open doors: the old man himself in gold before a full moon. */
function altar(k: Kit) {
  k.at(0, 0, -0.36, () => k.box(DOOR + 0.3, 3.2, 0.06, { m: "crimson", b: 0 }));
  k.at(0, 1.86, -0.3, () => k.turn(90, 0, 0, () => (k.drum(0.74, 0.02, 32, { m: "moon", b: 0 }), k.hoop(0.78, 0.05, { m: "gold", seg: 32, sides: 5 }))));
  k.pair(() => k.at(1.06, 0.9, -0.3, () => { for (let i = 0; i < 24; i++) k.at((i % 3) * 0.17 - 0.17, Math.floor(i / 3) * 0.24, 0, () => k.box(0.085, 0.13, 0.05, { m: i % 5 ? "hall" : "heart", b: 0 })); }));
  k.box(1.7, 0.95, 0.3, { m: "red", b: 0.03 });
  k.at(0, 0.9, 0.02, () => k.box(1.84, 0.1, 0.36, { m: "gold", b: 0.02 }));
  k.at(0, 0.22, 0.16, () => k.scale(0.42, 0.5, 0.12, () => heart(k, "coral", 12)));
  k.at(0, 1, 0, () => {
    k.lathe([[0.44, 0], [0.4, 0.26], [0.25, 0.66], [0.15, 0.8]], 14, { m: "gold" });
    blob(k, [0, 0.96, 0], [0.2, 0.2, 0.19], "gold", 14);
    blob(k, [0, 1.2, 0], [0.08, 0.07, 0.08], "snow", 8);
    k.at(0, 0.98, 0.06, () => k.turn(180, 0, 0, () => k.lathe([[0.17, 0.04], [0.15, 0.2], [0.07, 0.42], [0, 0.5]], 10, { m: "snow" })));
    k.tube([[-0.4, 0, 0.05], [-0.42, 1.1, 0.05]], 0.025, { m: "red", sides: 5 });
    k.at(-0.42, 1.24, 0.05, () => crescent(k, 0.12, 0.04, "sun", { sides: 6, n: 6 }));
  });
  k.pair(() => k.at(0.72, 1, 0, () => (k.lathe([[0.1, 0], [0.04, 0.08], [0.05, 0.36]], 6, { m: "gold" }), k.at(0, 0.34, 0, () => k.ball(0.08, 6, { m: "bulb" })))));
}

const glaze = (c: string): Mat => ({ c, t: T.leaf, r: 0.3, s: 0.3 }), lit = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.35, g });
export const temple: Model = {
  mats: {
    ...paints("gold", "granite", "carved", "jade", "bulb", "letters"),
    red: { c: "#c62b48", t: T.wood, r: 0.42, s: 0.25 }, crimson: { c: "#84203c", t: T.wood, r: 0.5, s: 0.25 }, wall: { c: "#cf4a66", t: T.plaster, r: 0.8, s: 0.3 }, tile: { c: "#f59aac", t: T.tile, r: 0.35, s: 0.16 }, green: { c: "#58bb98", t: T.tile, r: 0.35, s: 0.16 },
    blue: { c: "#6b55b8", t: T.dark, r: 0.45, s: 0.3 }, teal: { c: "#2fa587", t: T.dark, r: 0.45, s: 0.3 }, pink: { c: "#ff9ebd", t: T.leaf, r: 0.5, s: 0.3 },
    porcelain: { c: "#3f9f8c", t: T.marble, r: 0.28, s: 0.6 }, coral: { c: "#ff6f92", t: T.marble, r: 0.3, s: 0.4 }, azure: glaze("#8a78ee"), mint: glaze("#4fbd8a"), sun: glaze("#ffc850"), snow: glaze("#fff0e4"),
    hall: lit("#ffa050", 0.8), moon: lit("#ffe09a", 1.15), heart: lit("#ff2a55", 1.35), thread: lit("#ff1f38", 0.7), plaque: { c: "#8d1735", t: T.dark, r: 0.4, s: 0.3 }, plank: { c: "#f0c98e", t: T.wood, r: 0.7, s: 0.5 },
  },
  parts: Object.fromEntries(HUNG.map(([x, y], i) => [`lamp${i}`, { at: [x, y, i > 7 ? 0.42 : PORCH + 0.85], axis: [0, 0, 1], swing: 0.35 }])),
  build(k) {
    // Terrace and steps, and between them a slope of jade on which nobody treads: two threads that become one knot.
    k.at(0, 0, -0.55, () => (k.box(2 * SIDE + 1.2, FLOOR - 0.12, 4.9, { m: "granite", b: 0.03 }), k.at(0, FLOOR - 0.14, 0, () => k.box(2 * SIDE + 1.4, 0.14, 5.1, { m: "carved", b: 0.04 }))));
    k.at(0, 0, 2.55, () => {
      k.pair(() => {
        k.at(1.75, 0, 0, () => k.stairs(1.75, FLOOR, 1.1, 5, { m: "granite", b: 0.02 }));
        for (const x of [0.76, 2.74]) k.at(x, 0, 0, () => k.turn(0, -90, 0, () => k.prism([[-0.55, 0], [0.62, 0], [0.62, 0.14], [-0.55, FLOOR + 0.14]], 0.22, { m: "carved", b: 0.03 })));
        k.at(2.74, 0.1, 0.62, () => (k.box(0.36, 0.5, 0.36, { m: "carved", b: 0.03 }), k.at(0, 0.5, 0, () => k.scale(0.42, 0.42, 0.34, () => heart(k, "coral", 12)))));
      });
      k.at(0, FLOOR / 2 - 0.02, 0.02, () => k.turn(34, 0, 0, () => (k.box(1.32, 0.1, 1.32, { m: "jade", b: 0.02 }), k.at(0, 0.115, 0.02, () => k.turn(-90, 0, 0, () => (k.tube(heartLine(0.42, 30), 0.045, { m: "snow", sides: 6 }), k.pair(() => k.at(0.5, -0.46, 0, () => cloud(k, 0.13, "snow", 0.3, 8)))))))));
    });
    k.pair(() => k.at(4.5, FLOOR, 1.72, () => stand(k, 2.5)));

    // The wall behind the porch, its doors, its round windows.
    k.pair(() => k.at((SIDE + 0.25 + DOOR / 2) / 2, FLOOR, WALL - 1.1, () => (k.box(SIDE + 0.25 - DOOR / 2, 1.0, 2, { m: "snow", b: 0.03 }), k.at(0, 0.98, 0, () => k.box(SIDE + 0.22 - DOOR / 2, 5, 1.9, { m: "wall", b: 0 })))));
    k.at(0, FLOOR + 3.1, WALL - 1.1, () => k.box(DOOR + 0.1, 2.8, 1.9, { m: "wall", b: 0 }));
    k.at(0, FLOOR, WALL, () => {
      gate(k, DOOR, 3.1, true);
      k.at(0, 0, -1.2, () => altar(k));
      k.pair(() => k.at(3.95, 2.0, 0.02, () => lattice(k, 0.78)));
    });
    k.pair(() => k.at(SIDE + 0.12, FLOOR, WALL + 0.7, () => k.box(0.26, BEAM - FLOOR, 1.5, { m: "wall", b: 0 })));

    // Columns, each with 囍 on a lozenge of silk, beams and brackets.
    k.pair(() => {
      for (const x of [INNER, SIDE]) k.at(x, FLOOR, PORCH, () => column(k, BEAM - FLOOR));
      k.at((INNER + SIDE) / 2, BEAM - 0.35, PORCH, () => beam(k, SIDE - INNER - 0.3, 0.48, "teal", "blue"));
      for (const [x, s] of [[INNER, -1], [INNER, 1], [SIDE, -1]] as const) k.at(x + s * 0.3, BEAM - 0.35, PORCH + 0.05, () => k.scale(s, 1, 1, () => (k.prism([[0, 0], [0, -0.7], [0.2, -0.62], [0.34, -0.3], [0.86, -0.12], [0.86, 0]], 0.12, { m: "teal", b: 0.02 }), k.at(0.2, -0.32, 0.08, () => k.scale(0.2, 0.2, 0.2, () => heart(k, "coral", 8))))));
      k.at(INNER, 3.05, PORCH + 0.36, () => (k.turn(0, 0, 45, () => k.at(0, -0.33, 0, () => (k.box(0.66, 0.66, 0.05, { m: "gold", b: 0.02 }), k.at(0, 0.05, 0.02, () => k.box(0.56, 0.56, 0.05, { m: "red", b: 0.01 }))))), k.at(0, 0, 0.06, () => script(k, "囍", 0.46, "letters", { bold: 0.07 }))));
    });
    k.at(0, BEAM - 0.35, PORCH, () => beam(k, 2 * INNER - 0.4, 0.56, "blue", "teal"));
    k.at(0, BEAM + 0.18, PORCH, () => k.box(2 * SIDE + 0.5, 0.12, 0.4, { m: "gold", b: 0.02 }));
    k.at(0, BEAM + 0.3, PORCH, () => k.row(14, 2 * SIDE + 0.1, (i) => bracket(k, i % 2 ? "blue" : "teal")));
    k.at(0, BEAM + 0.3, PORCH - 0.12, () => k.box(2 * SIDE + 0.3, 0.6, 0.04, { m: "hall", b: 0 }));
    k.at(0, BEAM + 0.3, PORCH - 0.25, () => k.box(2 * SIDE + 0.3, 0.9, 0.2, { m: "crimson", b: 0 }));
    // Threads from a rod before the columns: a curtain left and right, drawn aside in the middle like a bow.
    k.at(0, BEAM - 0.42, PORCH + 0.52, () => {
      k.tube([[-SIDE - 0.2, 0, 0], [SIDE + 0.2, 0, 0]], 0.045, { m: "gold", sides: 6 });
      for (const [z, n] of [[0, 30], [0.16, 24]] as const) k.at(0, 0, z, () => (threads(k, 2 * INNER - 0.5, n, (u) => 0.16 + 1.5 * Math.abs(u) ** 2.6), k.pair(() => k.at((INNER + SIDE) / 2, 0, 0, () => threads(k, SIDE - INNER - 0.5, n / 2 + 2, (u) => 1.1 + 0.42 * Math.cos(u * 2.6))))));
    });

    // The lower roof; ducks in pairs live on its ridge, and phoenixes above them.
    tiled(k, LOW, 6);
    const wing: Ridge = { half: 5.9, y: LOW.y - 0.05, z: LOW.z, h: 0.66, lift: 1.35, reach: 0.6 };
    swallowtail(k, { ...wing, from: 3.8 });
    k.pair(() => {
      verge(k, LOW, 0.98);
      for (const [i, x] of [4.5, 5.32].entries()) k.at(x, crest(wing, x) + 0.76, LOW.z, () => k.turn(0, i ? -74 : 74, 0, () => k.scale(0.68, 0.68, 0.68, () => duck(k, !i, PAIR[i]!, 8))));
      k.at(0, 0, LOW.z - 0.5, () => k.prism([[3.7, 4.6], [6.0, 4.6], [6.0, 7], [3.7, 7]], 0.6, { m: "crimson", b: 0 }));
    });

    // The storey between the roofs, with the name.
    k.at(0, 6.3, -0.3, () => {
      k.box(6.7, 2.2, 1.4, { m: "crimson", b: 0 });
      k.at(0, 0.28, 0.7, () => k.row(13, 6.2, (i) => (k.box(0.4, 0.86, 0.06, { m: i % 2 ? "hall" : "red", b: 0 }), i % 2 ? [-0.12, 0, 0.12].forEach((x) => k.at(x, 0, 0.05, () => k.box(0.035, 0.86, 0.04, { m: "teal", b: 0 }))) : k.at(0, 0.3, 0.03, () => k.scale(0.24, 0.3, 0.12, () => heart(k, "coral", 6))))));
      k.at(0, 1.18, 0.74, () => (beam(k, 6.7, 0.36, "teal", "red"), k.at(0, 0.36, 0, () => k.row(9, 6.2, (i) => bracket(k, i % 2 ? "teal" : "blue")))));
      k.pair(() => k.at(3.3, 0, 0.72, () => k.drum(0.16, 1.9, 10, { m: "red" })));
      k.at(0, -0.06, 1.24, () => k.turn(14, 0, 0, () => {
        k.box(3.3, 1.22, 0.14, { m: "gold", b: 0.05 });
        k.at(0, 0.1, 0.05, () => k.box(3.06, 1.02, 0.12, { m: "plaque", b: 0.01 }));
        k.at(0, 0.61, 0.13, () => script(k, "月老宮", 0.8, "letters", { gap: 1.2 }));
        k.pair(() => k.at(1.62, 1.08, 0.08, () => (k.at(0, -0.16, 0, () => k.leaves(0.2, 40, { m: "pink", size: 0.17 })), k.at(0, -1.1, 0, () => k.leaves(0.17, 30, { m: "pink", size: 0.15 })))));
      }));
    });
    tiled(k, HIGH, 6);
    k.pair(() => verge(k, HIGH, 0.965));
    k.at(0, 0, HIGH.z - 0.35, () => k.prism([[-3.3, 8], [3.3, 8], [3.3, 9.6], [-3.3, 9.6]], 0.5, { m: "crimson", b: 0 }));
    const top: Ridge = { half: 3.75, y: HIGH.y - 0.05, z: HIGH.z, h: 0.74, lift: 1.25, reach: 0.55 };
    swallowtail(k, top);
    // The moon itself has come to rest up there, a heart in its arms, and two phoenixes have come to look.
    k.at(0, crest(top, 0) + 0.86, HIGH.z, () => {
      k.at(0, 0, 0.05, () => cloud(k, 0.62, "snow", 0.4, 10));
      k.pair(() => k.at(0.72, 0.02, 0.02, () => cloud(k, 0.3, "pink", 0.5, 8)));
      k.at(0, 1.16, 0, () => (crescent(k, 0.74, 0.21, "moon", { span: 132, deep: 0.8, sides: 12, n: 14 }), k.at(0, -0.46, 0.04, () => k.scale(0.86, 0.86, 0.8, () => heart(k, "heart", 16)))));
      k.pair(() => k.at(1.85, 0.12, 0, () => k.scale(-1.45, 1.45, 1.45, () => phoenix(k, "sun"))));
      k.pair(() => { for (const [x, m] of [[1.15, "coral"], [2.75, "azure"], [3.2, "coral"]] as const) k.at(x, crest(top, x) - crest(top, 0), 0.06, () => posy(k, 0.17, m, "snow")); });
    });
    for (const [s, n] of [[LOW, 25], [HIGH, 17]] as const) bulbs(k, Array.from({ length: n }, (_, i) => { const [x, y, z] = on(s, -0.97 + (1.94 * i) / (n - 1), 1); return [x, y - 0.17, z + 0.02] as const; }), 0.06);

    k.pair(() => (moongate(k), k.at(MOON + 0.1, 0, -1.95, () => k.scale(0.68, 1, 0.68, () => pavilion(k)))));
    HUNG.forEach(([x, y, r, kind], i) => k.moving(`lamp${i}`, () => k.at(x, y, i > 7 ? 0.42 : PORCH + 0.85, () => charm(k, r, kind))));
  },
};
