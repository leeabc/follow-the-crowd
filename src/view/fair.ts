/**
 * The fair that grows with its crowd. A square on which hardly anybody dances is a quiet place; with every tenth of the crowd that joins in more people stop to
 * look, carts are pushed up, the temple sends its band and its giants, and in the end there is no getting through. When the crowd is gone, so are they.
 */
import { trs } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";
import { MODELS } from "../gfx/models.ts";
import { LOOKS } from "../gfx/models/people.ts";
import type { Extra } from "./people.ts";
import { idling } from "./yard.ts";
import type { Prop } from "./yard.ts";

/** What it sounds like when something of the kind comes in. */
export type Arrival = "cart" | "band" | "float" | "giant";
export interface Comer {
  prop: Prop;
  size: number;
  /** Share of the crowd that has to dance for it to come, and the way it comes from. */
  at: number; from: readonly [number, number];
  /** Seconds it takes to leave. */
  pace: number;
  kind: Arrival;
  home: P3; yaw: number;
  /** How far it has come, 0..1. */
  k: number; here: boolean;
  /** How much it rocks to the beat, and whether it walks at an even pace instead of rolling to a stop. */
  sway: number; march: boolean;
  glow: P3 | null;
}
const WARM: P3 = [2.4, 1.2, 0.42], PINK: P3 = [2.4, 0.5, 1.4];

/** Everything and everybody that may come to a square, those first who come first. `stops` is how many temples a procession has behind it: it grows on the way. */
export function fairOf([a, b]: readonly [number, number], tall: boolean, stops: number, room: number): { comers: Comer[]; extras: Extra[] } {
  const comers: Comer[] = [], extras: Extra[] = [], back = -b - 6, taken: [number, number, number][] = [];
  const come = (mesh: string, at: number, x: number, z: number, yaw: number, from: readonly [number, number], kind: Arrival, sway = 0, glow: P3 | null = WARM) => {
    if (MODELS[mesh]) comers.push({ prop: { mesh, x, z, model: trs([x, 0, z], [0, yaw, 0]), move: idling(mesh) }, size: 1, at, from, pace: 0.9, kind, home: [x, 0, z], yaw, k: 0, here: false, sway, march: false, glow });
  };
  const seller = (at: number, x: number, z: number, yaw: number, from: readonly [number, number]) => extras.push({ who: "vendor", x: x - Math.sin(yaw) * 0.75, z: z - Math.cos(yaw) * 0.75, face: yaw, at, from: [x + from[0], z + from[1]] });

  // Carts fill the gaps between the stalls, further out.
  const side = tall ? a + 3.2 : a + 6.1, carts: [string, number, number, number][] = tall
    ? [["cartFloss", 0.16, -side, -0.2], ["cartFish", 0.24, side, -0.25], ["cartSausage", 0.36, side, 0.3], ["cartHaw", 0.46, -side, 0.25], ["cartToys", 0.6, -side, -0.6], ["cartPeanut", 0.68, side, -0.62]]
    : [["cartFloss", 0.14, -side, 0.02], ["cartFish", 0.2, side, -0.02], ["cartSausage", 0.3, side + 0.4, 0.42], ["cartHaw", 0.38, -side - 0.5, 0.46], ["cartToys", 0.5, -side - 0.3, -0.44], ["cartPeanut", 0.58, side + 0.3, -0.46]];
  for (const [mesh, at, x, k] of carts) {
    const z = b * k * 1.5, yaw = Math.atan2(-x, -z * 0.5 + 6), from = [Math.sign(x) * 14, 3] as const;
    come(mesh, at, x, z, yaw, from, "cart");
    if (MODELS[mesh]) seller(at, x, z, yaw, from);
    taken.push([x, z, 1.9]);
  }
  // The lane before the temple belongs to those the temple sends.
  come("altar", 0.3, 0, back + 3.35, 0, [0, -5], "band");
  for (const s of [-1, 1]) {
    come("giant" + (s < 0 ? "Red" : "Green"), 0.52, s * 6, back + 3.2, -s * 0.2, [s * 17, -1], "giant", 1);
    come("lanternWall", 0.4, s * 9.6, back + 0.4, -s * 0.16, [s * 18, 0], "float", 0, PINK);
    const n = Math.min(7, 3 + stops);
    for (let i = 0; i < n; i++) come("flag", 0.26 + 0.05 * i, s * (8.3 + i * 1.2), back + 2.1 + i * 0.12, 0, [s * 16, 0], "band", 0.6, null);
    if (stops > 1) come("banner", 0.44, s * 2.9, back + 2.1, 0, [s * 16, 0], "band", 0.5, null);
  }
  come("gongs", 0.34, tall ? a * 0.72 : a * 0.62 + 4.2, back + 3.9, -0.3, [18, 0], "band", 0.4);
  come("rice", 0.62, tall ? -a * 0.75 : -a * 0.62 - 4.2, back + 3.9, 0.25, [-18, 0], "band", 0.3);
  come("joss", 0.22, 6.6, back + 0.7, 0, [16, 0], "cart");
  if (!tall) {
    come("puppets", 0.46, -a - 4.4, -b * 0.92 - 1.6, 0.55, [-16, -3], "float", 0, PINK);
    const [fx, fz, turn] = [a + 5, -b * 0.92 - 1.8, -0.5];
    come("float", 0.7, fx, fz, turn, [20, -4], "float", 0, PINK);
    for (const s of [-1, 1]) extras.push({ who: "star", x: fx + s * 0.62 * Math.cos(turn), z: fz - s * 0.62 * Math.sin(turn), face: turn + s * 0.1, at: 0.76, lift: 0.97 });
    for (const s of [-1, 1]) come("arch", 0.78, s * (a + 9.4), back + 3.6, -s * 0.5, [s * 14, -4], "float", 0, PINK);
  }
  for (const c of comers) taken.push([c.home[0], c.home[2], 1.7]);

  // The band stands in two rows, left and right of the table.
  const band = LOOKS.player.length;
  for (let i = 0; i < band * (tall ? 1 : 2); i++) {
    const s = i % 2 ? 1 : -1, x = s * (2.95 + Math.floor(i / 2) * 1.02), z = back + 4.35 + 0.2 * Math.floor(i / 2);
    if (Math.abs(x) < a + 2) extras.push({ who: "player", x, z, face: -s * 0.12, at: 0.24 + 0.035 * i, from: [s * (a + 15), back + 2.6] }), taken.push([x, z, 0.7]);
  }

  // Whoever comes past stops to look, first a few and in the end three deep. Behind the crowd the view of the temple stays free.
  const places: [number, number][] = [];
  for (const out of [1.35, 2.3, 3.25]) {
    const w = a + out, d = b + out, n = Math.round(Math.PI * (w + d) / 1.02);
    for (let i = 0; i < n; i++) {
      const t = ((i + (out * 3) % 1) / n) * Math.PI * 2, x = Math.cos(t) * w, z = Math.sin(t) * d;
      if ((z < 0 && Math.abs(x) < 4.4) || taken.some(([p, q, r]) => Math.hypot(x - p, z - q) < r)) continue;
      places.push([x + Math.random() * 0.24 - 0.12, z + Math.random() * 0.24 - 0.12]);
    }
  }
  // Every other one of a row first, so that they stand loosely while they are few.
  const order = places.map((p, i) => ({ p, k: ((i * 0.618034) % 1) + i / places.length })).sort((p, q) => p.k - q.k).slice(0, room);
  order.forEach(({ p: [x, z] }, i) => {
    const l = Math.hypot(x, z);
    extras.push({ who: "guest", x, z, face: Math.atan2(-x, -z), at: 0.03 + 0.72 * (i / order.length), from: [(x / l) * (l + 9), (z / l) * (l + 9)] });
  });
  return { comers, extras };
}
/** 遶境: what walks past the temple behind the god, one after another, from the left to the right, when it is time to leave. */
export function procession([a, b]: readonly [number, number]): Comer[] {
  const line = ["banner", "flag", "flag", "palanquin", "giantRed", "giantGreen", "float"], z = -b - 1.7;
  let x = -a - 9;
  return line.map((mesh, i) => {
    const wide = mesh === "float" ? 6.4 : mesh === "flag" ? 1.7 : 3.1, at = x - wide / 2, yaw = mesh === "palanquin" ? 0 : mesh === "float" ? 0 : 0.9;
    x -= wide;
    return { prop: { mesh, x: at, z, model: trs([at, 0, z], [0, yaw, 0]), move: idling(mesh) }, size: mesh === "palanquin" ? 1.4 : 1, at: 2, from: [2 * a + 44, 0], pace: 6.2, kind: "band", home: [at, 0, z + (mesh === "flag" ? (i % 2) * 1.2 - 0.6 : 0)], yaw, k: 1, here: true, sway: mesh === "float" ? 0.2 : 1, march: true, glow: null };
  });
}
/** One frame of coming and going. Tells which of them has just set out. */
export function flock(comers: readonly Comer[], party: number, beat: number, dt: number): Comer | null {
  let news: Comer | null = null;
  for (const c of comers) {
    const here = party >= c.at - (c.here ? 0.1 : 0);
    if (here && !c.here) news = c;
    c.here = here;
    if (!here && !c.k) continue;
    c.k = Math.max(0, Math.min(1, c.k + (here ? dt / 1.5 : -dt / c.pace)));
    const { home: [x, , z], from, sway } = c, away = c.march ? 1 - c.k : (1 - c.k) ** 3, t = beat * Math.PI, wild = c.march ? sway : sway * party * c.k;
    // It rolls and hops along, and once it is there it keeps time.
    c.prop.model = trs([x + from[0] * away, 0.12 * Math.abs(Math.sin(c.k * 16)) * Math.min(1, away * 6) + 0.07 * wild * Math.abs(Math.sin(t)), z + from[1] * away], [0, c.yaw + 0.1 * wild * Math.sin(t * 0.5), 0.05 * wild * Math.sin(t) + 0.05 * Math.sin(c.k * 32) * Math.min(1, away * 6)], c.size);
  }
  return news;
}
