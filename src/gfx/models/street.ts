/** The paints and small wares that everything on the square shares, and the old street along its edge. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";

const PAINT = {
  red: { c: "#b3261a", t: T.wood, r: 0.42, s: 0.25 },
  crimson: { c: "#7d1613", t: T.wood, r: 0.5, s: 0.25 },
  gold: { c: "#e6b04a", t: T.metal, r: 0.3, m: 0.75, s: 0.3 },
  blue: { c: "#1f4fa3", t: T.dark, r: 0.45, s: 0.3 },
  teal: { c: "#128a7a", t: T.dark, r: 0.45, s: 0.3 },
  green: { c: "#2c8a46", t: T.dark, r: 0.45, s: 0.3 },
  white: { c: "#e9e0cf", t: T.plaster, r: 0.6, s: 0.3 },
  pink: { c: "#e0708a", t: T.dark, r: 0.5, s: 0.3 },
  yellow: { c: "#e8a92a", t: T.dark, r: 0.45, s: 0.3 },
  violet: { c: "#5a2f9a", t: T.dark, r: 0.4, s: 0.3 },
  granite: { c: "#9d9586", t: T.stone, r: 0.82, s: 0.2 },
  carved: { c: "#a9a493", t: T.plaster, r: 0.75, s: 0.4 },
  jade: { c: "#6f8a7c", t: T.marble, r: 0.45, s: 0.3 },
  tile: { c: "#f0712a", t: T.tile, r: 0.4, s: 0.16 },
  timber: { c: "#6b4528", t: T.wood, r: 0.7, s: 0.3 },
  bamboo: { c: "#c79a55", t: T.wood, r: 0.7, s: 0.5 },
  steel: { c: "#a9b2b8", t: T.metal, r: 0.35, m: 0.85, s: 0.3 },
  iron: { c: "#4a4d54", t: T.metal, r: 0.5, m: 0.7, s: 0.3 },
  bronze: { c: "#a8763a", t: T.metal, r: 0.38, m: 0.8, s: 0.4 },
  dark: { c: "#241c1c", t: T.dark, r: 0.8, s: 0.3 },
  leaf: { c: "#4f7f34", t: T.leaf, r: 0.7, s: 0.3 },
  cloth: { c: "#c62c22", t: T.canvas, r: 0.85, s: 0.2 },
  paper: { c: "#ff2c14", t: T.glow, r: 0.4, g: 1.25 },
  bulb: { c: "#ffb55a", t: T.glow, r: 0.3, g: 7 },
  letters: { c: "#ffc24d", t: T.glow, r: 0.3, g: 1.5 },
  warm: { c: "#ffb050", t: T.glow, r: 0.3, g: 1.6 },
  pane: { c: "#ffb35c", t: T.pane, r: 0.08 },
} satisfies Record<string, Mat>;
export const paints = (...names: (keyof typeof PAINT)[]): Record<string, Mat> => Object.fromEntries(names.map((n) => [n, PAINT[n]]));

/** Points of an arc round the origin, degrees, counter-clockwise from +x. */
export const arc = (r: number, from: number, to: number, n: number, squash = 1): V2[] => Array.from({ length: n + 1 }, (_, i) => {
  const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
  return [Math.cos(a) * r, Math.sin(a) * r * squash];
});
/** Turns the axes so that y looks along `d`. */
export const aim = (k: Kit, d: V3, f: () => void) => k.turn((Math.acos(d[1] / Math.hypot(...d)) * 180) / Math.PI, (Math.atan2(d[0], d[2]) * 180) / Math.PI, 0, f);
/** A lath from a to b in the plane of the front, `w` wide and `d` deep. */
export const lath = (k: Kit, a: V2, b: V2, w: number, d: number, m?: string, over = 0) => {
  const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y);
  k.at(a[0], a[1], 0, () => k.turn(0, 0, (Math.atan2(y, x) * 180) / Math.PI - 90, () => k.at(0, -over, 0, () => k.box(w, l + over * 2, d, { m, b: 0 }))));
};
/** A line hung between two points, as a list of places on it. */
export const slack = (a: V3, b: V3, sag: number, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t];
});

/** Brush strokes on a square of ten by ten, from the foot up. */
const STROKES: Record<string, number[][]> = {
  大: [[1, 6.8, 9, 6.8], [5, 9.6, 4.8, 6.8, 3.6, 3.4, 1, 0.6], [5.1, 6.6, 6.6, 3, 9.2, 0.6]],
  同: [[1.5, 0.4, 1.5, 9.2], [1.5, 9.2, 8.5, 9.2, 8.5, 0.4, 7.3, 1], [3, 7.1, 7, 7.1], [3.2, 2.2, 3.2, 5.2, 6.8, 5.2, 6.8, 2.2], [3.2, 2.5, 6.8, 2.5]],
  宮: [[5, 9.9, 5, 8.7], [1, 7, 1.2, 8.5, 8.8, 8.5, 8.2, 7], [3, 5, 3, 7.1, 7, 7.1, 7, 5], [3, 5.2, 7, 5.2], [4.9, 5, 4.4, 3.8], [2.2, 0.3, 2.2, 3.7, 7.8, 3.7, 7.8, 0.3], [2.2, 0.7, 7.8, 0.7]],
  冰: [[1.6, 8.6, 2.8, 7.4], [0.8, 1, 2.8, 4.6], [6.2, 9.6, 6.2, 0.6, 5, 1.4], [3.4, 6.6, 5.3, 6.6, 4.6, 4, 3.2, 1.8], [8.8, 8, 6.5, 5.9, 7.6, 3.4, 9.6, 1.2]],
  炸: [[2.4, 9.4, 2.4, 6, 2, 3, 0.4, 0.6], [2.4, 4, 3.9, 1.2], [0.9, 7, 1.2, 5], [4.1, 7.6, 3.3, 5.6], [6, 9.6, 5.5, 7.6, 4.6, 6], [5.6, 7.4, 9.6, 7.4], [6.9, 7.4, 6.9, 0.4], [6.9, 5, 9.2, 5], [6.9, 2.7, 9.2, 2.7]],
  茶: [[1, 8.4, 9, 8.4], [3.3, 9.6, 3.3, 7.4], [6.7, 9.6, 6.7, 7.4], [5, 7.6, 3.4, 5.6, 0.8, 4], [5, 7.6, 6.6, 5.6, 9.2, 4], [2.6, 3.9, 7.4, 3.9], [5, 5.4, 5, 0.3], [3.8, 2.8, 2, 1], [6.2, 2.8, 8, 1]],
  糖: [[2.3, 9.4, 2.3, 0.5], [0.5, 5.8, 4.1, 5.8], [1, 8.4, 1.5, 6.8], [3.7, 8.6, 3, 6.8], [2.2, 5.6, 0.5, 2.8], [2.4, 5.4, 3.9, 3.4], [7, 9.9, 7, 9], [9.7, 8.8, 4.9, 8.8, 4.9, 4, 4.1, 0.6], [5.9, 7.4, 9, 7.4, 9, 4.6], [5.5, 6, 9.7, 6], [5.9, 4.6, 9, 4.6], [7.4, 8.4, 7.4, 3.4], [6, 0.4, 6, 3, 9, 3, 9, 0.4], [6, 0.7, 9, 0.7]],
  射: [[2.7, 9.8, 2.1, 8.6], [1.3, 2.9, 1.3, 8.5, 4.2, 8.5, 4.2, 0.6], [1.3, 6.7, 4.2, 6.7], [1.3, 5, 4.2, 5], [0.4, 3, 4.8, 3], [4.2, 3, 2.4, 1.4, 0.5, 0.5], [5.3, 6.9, 9.7, 6.9], [8.1, 9.6, 8.1, 0.6, 6.9, 1.2], [6, 5, 6.9, 3.4]],
  玩: [[0.7, 8.3, 4.1, 8.3], [0.9, 5.2, 3.9, 5.2], [0.5, 1.8, 4.3, 2.5], [2.4, 8.3, 2.4, 2.1], [5.4, 8.3, 9, 8.3], [4.7, 5.6, 9.7, 5.6], [6.3, 5.6, 6, 3, 4.5, 0.6], [7.9, 5.6, 7.9, 1.1, 9.7, 1.1, 9.7, 2.3]],
  米: [[5, 9.6, 5, 0.4], [0.8, 5.5, 9.2, 5.5], [2.2, 8.6, 3.4, 6.6], [7.9, 8.7, 6.6, 6.6], [4.8, 5.3, 3, 2.6, 0.9, 1.1], [5.2, 5.3, 7, 2.6, 9.1, 1.1]],
  布: [[0.9, 7.7, 9.1, 7.7], [4.4, 9.7, 3.4, 6.4, 0.9, 3.4], [2.9, 1.2, 2.9, 5.2, 7.9, 5.2, 7.9, 1.4, 6.9, 1.7], [5.4, 6.6, 5.4, 0.2]],
  酒: [[1.2, 9, 2.4, 8], [0.7, 6.4, 1.9, 5.5], [0.7, 1, 2.3, 3.8], [3.4, 8.9, 9.7, 8.9], [4.1, 0.5, 4.1, 6.9, 9.1, 6.9, 9.1, 0.5], [5.7, 8.9, 5.6, 5, 4.9, 4], [7.4, 8.9, 7.4, 4.5, 8.7, 4.3], [4.1, 2.7, 9.1, 2.7], [4.1, 0.8, 9.1, 0.8]],
};
/** Raised characters `h` tall side by side, or one below the other, centred on the origin and facing +z. */
export function script(k: Kit, text: string, h: number, m: string, o: { down?: boolean; gap?: number; bold?: number } = {}) {
  const step = h * (o.gap ?? 1.12), bold = h * (o.bold ?? 0.1);
  [...text].forEach((c, i) => {
    const away = (i - (text.length - 1) / 2) * step;
    k.at(o.down ? 0 : away, o.down ? -away : 0, 0, () => {
      for (const s of STROKES[c]!) for (let j = 0; j + 3 < s.length; j += 2) {
        const [x0, y0, x1, y1] = s.slice(j, j + 4).map((v) => (v / 10 - 0.5) * h) as [number, number, number, number];
        lath(k, [x0, y0], [x1, y1], bold, h * 0.08, m, bold * 0.3);
      }
    });
  });
}

/** A paper lantern of radius `r`, hanging from the origin by `drop`. Its caps have to be gold. */
export function lantern(k: Kit, r: number, o: { drop?: number; tall?: number; seg?: number; tassel?: boolean; m?: string; ribs?: string } = {}) {
  const { drop = r * 0.3, tall = 0.85, seg = 12, m = "paper" } = o, h = r * tall, top = -drop - r * 0.2, n = 10;
  k.at(0, top - h * 2, 0, () => {
    // Every second hoop is drawn in a little: the paper bulges between the ribs.
    k.lathe(Array.from({ length: n + 1 }, (_, i) => {
      const a = 0.42 + ((Math.PI - 0.84) * i) / n;
      return [Math.sin(a) * r * (i % 2 ? 1.03 : 0.97), h - (Math.cos(a) * h) / Math.cos(0.42)] as const;
    }), seg, { m });
    if (o.ribs) for (const y of [-0.55, 0, 0.55]) k.at(0, h * (1 + y), 0, () => k.hoop(r * 1.03 * Math.sqrt(1 - (y * Math.cos(0.42)) ** 2), r * 0.022, { m: o.ribs, seg, sides: 4 }));
    for (const [y, way] of [[h * 2, 1], [0, -1]] as const) k.at(0, y - (way < 0 ? r * 0.2 : 0), 0, () => k.lathe([[0, 0], [r * 0.42, 0], [r * 0.48, r * 0.08], [r * 0.42, r * 0.2], [0, r * 0.2]], 8, { m: "gold" }));
    if (o.tassel !== false) k.at(0, -r * 0.92, 0, () => k.lathe([[r * 0.2, 0], [r * 0.13, r * 0.5], [r * 0.05, r * 0.74]], 5, { m: "gold" }));
  });
  k.tube([[0, 0, 0], [0, top + r * 0.05, 0]], Math.max(0.018, r * 0.05), { m: "gold", sides: 4 });
}
/** Bare bulbs strung along a line. */
export const bulbs = (k: Kit, way: readonly V3[], r: number, m = "bulb") => way.forEach(([x, y, z]) => k.at(x, y - r, z, () => k.ball(r, 6, { m })));

// ---- the old street ----

const W = 5, D = 3, FRONT = D / 2, ARCADE = 2.95;
interface Shop {
  wall: string; trim: string; sign: string; name: string; board: string; ink: string;
  /** Openings of the arcade, and windows on each floor above. */
  arches: number; windows: number; floors: number; tall: number;
  /** Windows end in a round arch. */
  round: boolean;
}

/** Wall between two piers with a round or flat arch in it, `w` wide in all, from the spring of the arch up to `h`. */
function spandrel(k: Kit, w: number, open: number, spring: number, h: number, squash: number, m: string, trim: string) {
  const half = arc(open / 2, 0, 90, 5, squash), d = 0.5;
  k.pair(() => {
    k.at((w + open) / 4, spring, 0, () => k.box((w - open) / 2, h - spring, d, { m, b: 0 }));
    for (let i = 0; i < 5; i++) {
      const [x0, y0] = half[i]!, [x1, y1] = half[i + 1]!;
      k.prism([[x1, spring + y1], [x0, spring + y0], [x0, h], [x1, h]], d, { m, b: 0 });
    }
  });
  const edge = arc(open / 2 + 0.07, 0, 180, 12, squash).map(([x, y]) => [x, spring + y, d / 2 + 0.01] as const);
  k.tube(edge, 0.085, { m: trim, sides: 6 });
  k.at(0, spring + (open / 2) * squash - 0.06, d / 2, () => k.prism([[-0.12, 0], [0.12, 0], [0.17, 0.42], [-0.17, 0.42]], 0.2, { m: trim, b: 0.02 }));
}
/** A moulding right across the front, with teeth under it. */
function moulding(k: Kit, w: number, m: string, h = 0.2, teeth = true) {
  k.at(0, 0, 0.06, () => k.box(w, h * 0.45, 0.24, { m, b: 0.02 }));
  k.at(0, h * 0.45, 0.1, () => k.box(w + 0.08, h * 0.55, 0.36, { m, b: 0.03 }));
  if (teeth) k.row(Math.round(w / 0.26), w - 0.2, () => k.at(0, -0.1, 0.06, () => k.box(0.11, 0.1, 0.16, { m, b: 0 })));
}
/** A turned stone vase. */
const urn = (k: Kit, h: number, m: string) => k.lathe([[h * 0.24, 0], [h * 0.24, h * 0.1], [h * 0.1, h * 0.2], [h * 0.3, h * 0.45], [h * 0.32, h * 0.6], [h * 0.14, h * 0.74], [h * 0.2, h * 0.8], [h * 0.05, h], [0, h]], 10, { m });
/** Balusters under a rail. */
function balusters(k: Kit, w: number, h: number, m: string) {
  k.box(w, 0.08, 0.2, { m, b: 0.015 });
  k.row(Math.max(2, Math.round(w / 0.24)), w - 0.2, () => k.at(0, 0.08, 0, () => k.lathe([[0.07, 0], [0.04, h * 0.12], [0.085, h * 0.34], [0.045, h * 0.62], [0.07, h * 0.78]], 7, { m })));
  k.at(0, h * 0.82, 0, () => k.box(w, h * 0.18, 0.24, { m, b: 0.02 }));
}
/** Tall window in a moulded frame, its sill at the origin. */
function sash(k: Kit, w: number, h: number, round: boolean, trim: string) {
  k.at(0, 0, 0.03, () => k.window(w, h, { frame: "sash", arch: round, bars: [2, 3], t: 0.06, sill: trim }));
  k.pair(() => k.at(w / 2 + 0.12, -0.05, 0.05, () => k.box(0.14, h - (round ? w / 2 : 0) + 0.05, 0.12, { m: trim, b: 0.02 })));
  if (round) {
    k.tube(arc(w / 2 + 0.12, 0, 180, 12).map(([x, y]) => [x, h - w / 2 + y, 0.08] as const), 0.075, { m: trim, sides: 6 });
    k.at(0, h - 0.02, 0.08, () => k.prism([[-0.08, 0], [0.08, 0], [0.13, 0.34], [-0.13, 0.34]], 0.16, { m: trim, b: 0.015 }));
  } else k.at(0, h + 0.02, 0.08, () => (k.box(w + 0.42, 0.14, 0.18, { m: trim, b: 0.02 }), k.at(0, 0.14, 0, () => k.prism([[-w / 2 - 0.16, 0], [w / 2 + 0.16, 0], [0, 0.26]], 0.14, { m: trim, b: 0.02 }))));
}
/** Tiled roof behind the gable: it can be seen from above. */
function loft(k: Kit, y: number) {
  for (const s of [1, -1]) k.at(0, y + 0.75, -0.25, () => k.turn(0, s > 0 ? 0 : 180, 0, () => k.turn(28, 0, 0, () => {
    k.at(0, -0.04, 0.72, () => k.box(W - 0.1, 0.06, 1.5, { m: "roof", b: 0 }));
    if (s > 0) k.row(15, W - 0.4, () => { for (let j = 0; j < 4; j++) k.tube([[0, 0.03, j * 0.36], [0, 0.045, j * 0.36 + 0.4]], 0.075, { m: "roof", sides: 6, r2: 0.09 }); });
  })));
  k.tube([[-W / 2, y + 0.82, -0.25], [W / 2, y + 0.82, -0.25]], 0.13, { m: "roof", sides: 6 });
  k.pair(() => k.at(W / 2 - 0.09, y, -0.25, () => k.turn(0, 90, 0, () => k.prism([[-1.25, 0], [1.25, 0], [0, 0.86]], 0.16, { m: "wall", b: 0 }))));
}

/** Everything but the gable. Returns the height it stands on. */
function shophouse(k: Kit, o: Shop): number {
  const top = ARCADE + o.floors * o.tall, bay = (W - 0.5) / o.arches, open = bay - 0.5;
  k.at(0, 0, 0.05, () => k.box(W, 0.12, D + 0.1, { m: "paving", b: 0.03 }));
  // Under the arcade: piers in front, a shop with its lights on behind.
  k.row(o.arches + 1, W - 0.5, () => k.at(0, 0.12, FRONT - 0.25, () => {
    k.box(0.5, ARCADE - 0.12, 0.5, { m: "wall", b: 0.02 });
    k.box(0.6, 0.4, 0.6, { m: "paving", b: 0.03 });
    k.at(0, 1.78, 0, () => k.box(0.62, 0.16, 0.62, { m: o.trim, b: 0.03 }));
  }));
  k.row(o.arches, W - 0.5 - bay, () => k.at(0, 0, FRONT - 0.25, () => spandrel(k, bay, open, 2.06, ARCADE, o.arches > 1 ? 1 : 0.36, "wall", o.trim)));
  k.at(0, 0.12, -0.6, () => k.box(W, ARCADE - 0.12, 1.8, { m: "wall", b: 0 }));
  k.at(0, ARCADE - 0.12, 0.8, () => k.box(W, 0.1, 1.2, { m: "sash", b: 0 }));
  k.at(0, 0.12, 0.31, () => {
    k.pair(() => k.at(1.55, 0.55, 0, () => k.window(1.15, 1.45, { frame: "sash", bars: [4, 3], t: 0.07, sill: "sash" })));
    k.window(1.35, 2.1, { frame: "sash", bars: [3, 1], t: 0.09, sill: "paving" });
    k.at(0, 2.2, 0.06, () => k.box(4.2, 0.34, 0.1, { m: o.board, b: 0.02 }));
  });
  // Wares on the pavement.
  k.pair((side) => k.at(1.6, 0.12, 0.72, () => {
    k.box(1.1, 0.42, 0.5, { m: "timber", b: 0.02 });
    k.row(4, 0.8, (i) => k.at(0, 0.36, 0, () => k.drum(0.12, side > 0 ? 0.2 : 0.3, 8, { m: i % 2 ? o.sign : o.ink, top: 0.1, b: 0.02 })));
  }));
  // The floors above.
  k.at(0, ARCADE, 0, () => k.box(W, top - ARCADE, D, { m: "wall", b: 0 }));
  for (let f = 0; f < o.floors; f++) k.at(0, ARCADE + f * o.tall, FRONT, () => {
    k.at(0, -0.06, 0, () => moulding(k, W, o.trim));
    k.row(o.windows + 1, W - 0.44, () => k.at(0, 0.14, 0.03, () => {
      k.box(0.36, o.tall - 0.2, 0.16, { m: o.trim, b: 0.02 });
      k.at(0, 0.3, 0.09, () => k.box(0.18, o.tall - 0.9, 0.05, { m: "wall", b: 0 }));
      k.at(0, o.tall - 0.36, 0.02, () => k.box(0.48, 0.14, 0.26, { m: o.trim, b: 0.03 }));
    }));
    const w = (W - 0.44) / o.windows;
    k.row(o.windows, W - 0.44 - w, () => k.at(0, 0.62, 0, () => sash(k, w - 0.92, o.tall - 1.12, o.round, o.trim)));
    k.row(o.windows, W - 0.44 - w, () => k.at(0, 0.14, 0.12, () => balusters(k, w - 0.4, 0.44, o.trim)));
  });
  // The name over the arches, and a tall board hung out from the pier so that it can be read from along the street.
  k.at(0, ARCADE - 0.36, FRONT + 0.1, () => {
    k.at(0, -0.36, 0, () => k.box(1.5, 0.72, 0.12, { m: "gold", b: 0.03 }));
    k.at(0, -0.31, 0.05, () => k.box(1.4, 0.62, 0.08, { m: o.board, b: 0.02 }));
    k.at(0, 0, 0.12, () => script(k, o.name, 0.52, "letters"));
  });
  k.at(-W / 2 + 0.3, ARCADE + 0.25, FRONT + 0.36, () => {
    k.at(0, 1.72, -0.14, () => k.box(0.07, 0.07, 0.6, { m: "iron", b: 0 }));
    k.box(0.56, 1.66, 0.14, { m: o.board, b: 0.03 });
    k.at(0, 0.83, 0.02, () => k.box(0.66, 0.06, 0.16, { m: "gold", b: 0 }));
    k.at(0, 0.83, 0.09, () => script(k, o.name, 0.46, "letters", { down: true, gap: 1.75, bold: 0.12 }));
  });
  k.at(W / 2 - 0.25, 2.62, FRONT + 0.3, () => lantern(k, 0.27, { drop: 0.1, seg: 10 }));
  k.at(0, top, 0, () => (k.at(0, -0.02, FRONT, () => moulding(k, W, o.trim, 0.26)), k.at(0, 0.16, FRONT - 0.12, () => k.box(W, 0.1, 0.34, { m: o.trim, b: 0.02 }))));
  loft(k, top);
  return top + 0.26;
}
/** Paints of a house: its own three, then what all of them share. */
const house = (wall: Mat, trim: Mat, roof: string, ...more: Parameters<typeof paints>): Record<string, Mat> => ({
  wall, trim, roof: { c: roof, t: T.tile, r: 0.6, s: 0.25 }, sash: { c: "#7a4a2c", t: T.wood, r: 0.6, s: 0.3 }, paving: { c: "#8b8478", t: T.stone, r: 0.85, s: 0.22 },
  ...paints("timber", "gold", "iron", "pane", "paper", "letters", "red", ...more),
});
/** Posts at the ends of a gable, each with a vase. */
const posts = (k: Kit, h: number, m: string) => k.pair(() => k.at(W / 2 - 0.24, 0, FRONT - 0.12, () => (k.box(0.44, h, 0.4, { m, b: 0.02 }), k.at(0, h, 0, () => (k.box(0.56, 0.1, 0.5, { m, b: 0.02 }), k.at(0, 0.1, 0, () => urn(k, 0.62, m)))))));
const RED: Mat = { c: "#a8452c", t: T.brick, r: 0.85, s: 0.3 };

/** 紅磚樓: brick, with a round shell over the middle and scrolls running down from it. */
const houseA: Model = {
  mats: house(RED, { c: "#d8ccb2", t: T.plaster, r: 0.8, s: 0.3 }, "#a34a2a", "green"),
  build(k) {
    k.at(0, shophouse(k, { wall: "wall", trim: "trim", sign: "green", name: "茶", board: "red", ink: "gold", arches: 1, windows: 3, floors: 1, tall: 2.75, round: true }), 0, () => {
      posts(k, 0.62, "trim");
      k.at(0, 0, FRONT - 0.12, () => {
        k.pair(() => {
          k.at(1.62, 0, 0, () => k.box(0.9, 0.5, 0.2, { m: "wall", b: 0 }));
          // A scroll leans on the middle part.
          k.prism([[0.98, 0], [1.98, 0], [1.98, 0.5], [1.66, 0.56], [1.4, 0.74], [1.2, 1.06], [0.98, 1.2]], 0.26, { m: "wall", b: 0.02 });
          k.tube([[2, 0.52, 0.12], [1.66, 0.6, 0.12], [1.42, 0.78, 0.12], [1.22, 1.1, 0.12], [0.98, 1.26, 0.12]], 0.08, { m: "trim", sides: 6 });
          k.at(1.86, 0.52, 0.02, () => k.turn(90, 0, 0, () => k.at(0, -0.15, 0, () => k.drum(0.17, 0.34, 12, { m: "trim", b: 0.03 }))));
        });
        k.prism([[-1, 0], [1, 0], ...arc(1, 0, 180, 14).map(([x, y]) => [x, y + 1.05] as const)], 0.34, { m: "wall", b: 0.02 });
        k.tube([[-1, 0.1, 0.17], ...arc(1, 180, 0, 16).map(([x, y]) => [x, y + 1.05, 0.17] as const), [1, 0.1, 0.17]], 0.1, { m: "trim", sides: 6 });
        // The shell, and the sign of the house on a medallion in front of it.
        k.at(0, 1.02, 0.16, () => {
          for (let i = 0; i < 9; i++) k.turn(0, 0, -80 + i * 20, () => k.at(0, 0.34, 0, () => k.prism([[-0.03, 0], [0.03, 0], [0.1, 0.44], [0, 0.52], [-0.1, 0.44]], 0.12, { m: "trim", b: 0.02 })));
          k.turn(90, 0, 0, () => (k.lathe([[0.42, 0], [0.42, 0.14], [0.34, 0.18], [0.3, 0.12], [0, 0.12]], 18, { m: "trim" })));
          k.at(0, 0, 0.16, () => script(k, "茶", 0.38, "gold"));
        });
        k.at(0, 0.18, 0.2, () => (k.box(1.3, 0.34, 0.08, { m: "trim", b: 0.02 }), k.at(0, 0.17, 0.05, () => k.row(5, 0.9, () => k.at(0, -0.08, 0, () => k.ball(0.08, 8, { m: "gold" }))))));
        k.at(0, 2.1, 0, () => urn(k, 0.7, "trim"));
      });
    });
  },
};

/** 洗石子樓: washed stone in pale green, three narrow arches, a sunburst between two stout pillars. */
const houseB: Model = {
  mats: house({ c: "#8fa394", t: T.plaster, r: 0.85, s: 0.3 }, { c: "#ddd3bd", t: T.plaster, r: 0.8, s: 0.3 }, "#5d5550", "blue"),
  build(k) {
    k.at(0, shophouse(k, { wall: "wall", trim: "trim", sign: "blue", name: "布", board: "blue", ink: "red", arches: 3, windows: 2, floors: 1, tall: 2.65, round: false }), 0, () => {
      posts(k, 0.72, "trim");
      k.at(0, 0, FRONT - 0.12, () => {
        k.pair(() => (k.at(1.52, 0, 0, () => balusters(k, 1.02, 0.6, "trim")), k.at(0.88, 0, 0.02, () => (k.box(0.34, 1.5, 0.42, { m: "trim", b: 0.03 }), k.at(0, 1.5, 0, () => (k.box(0.46, 0.12, 0.54, { m: "trim", b: 0.02 }), k.at(0, 0.12, 0, () => k.ball(0.17, 12, { m: "trim" }))))))));
        k.box(1.5, 1.15, 0.26, { m: "wall", b: 0 });
        k.at(0, 1.1, 0, () => {
          k.prism(arc(0.86, 0, 180, 14, 0.95), 0.24, { m: "wall", b: 0.02 });
          for (let i = 0; i < 11; i++) k.turn(0, 0, -82 + i * 16.4, () => k.at(0, 0.36, 0.13, () => k.prism([[-0.025, 0], [0.025, 0], [0.07, 0.42], [-0.07, 0.42]], 0.07, { m: i % 2 ? "gold" : "trim", b: 0 })));
          k.at(0, 0, 0.1, () => k.prism(arc(0.32, 0, 180, 10), 0.14, { m: "trim", b: 0.02 }));
          k.tube(arc(0.88, 0, 180, 16, 0.96).map(([x, y]) => [x, y, 0.1] as const), 0.09, { m: "trim", sides: 6 });
          k.at(0, 0.82, 0, () => (k.box(0.3, 0.16, 0.36, { m: "trim", b: 0.02 }), k.tube([[0, 0.16, 0], [0, 1.02, 0]], 0.03, { m: "iron", sides: 5 }), k.at(0.24, 0.72, 0, () => k.box(0.44, 0.26, 0.03, { m: "red", b: 0 }))));
        });
        k.at(0, 0.24, 0.14, () => (k.box(1.24, 0.66, 0.08, { m: "trim", b: 0.02 }), k.at(0, 0.05, 0.04, () => k.box(1.12, 0.56, 0.05, { m: "blue", b: 0 })), k.at(0, 0.33, 0.1, () => script(k, "布", 0.46, "letters"))));
      });
    });
  },
};

/** 三層洋樓: one floor higher than its neighbours, plastered in warm yellow under a broken pediment. */
const houseC: Model = {
  mats: house({ c: "#c98f4e", t: T.plaster, r: 0.85, s: 0.3 }, { c: "#e6dac0", t: T.plaster, r: 0.8, s: 0.3 }, "#8a4a36", "green", "white"),
  build(k) {
    k.at(0, shophouse(k, { wall: "wall", trim: "trim", sign: "red", name: "酒", board: "green", ink: "white", arches: 2, windows: 3, floors: 2, tall: 2.1, round: true }), 0, () => {
      posts(k, 0.5, "trim");
      k.at(0, 0, FRONT - 0.12, () => {
        k.pair(() => (k.at(1.55, 0, 0, () => balusters(k, 0.98, 0.44, "trim")), k.at(0.84, 0, 0.04, () => k.lathe([[0.16, 0], [0.16, 0.08], [0.11, 0.14], [0.1, 0.72], [0.16, 0.8], [0.16, 0.88]], 10, { m: "trim" }))));
        k.box(1.9, 0.88, 0.22, { m: "wall", b: 0 });
        k.at(0, 0.88, 0, () => {
          k.box(2.2, 0.1, 0.46, { m: "trim", b: 0.02 });
          k.pair(() => {
            k.prism([[0.28, 0.1], [1.1, 0.1], [1.1, 0.16], [0.28, 0.46]], 0.3, { m: "wall", b: 0 });
            k.tube([[1.16, 0.16, 0.12], [0.28, 0.54, 0.12], [0.2, 0.44, 0.12], [0.3, 0.38, 0.12]], 0.07, { m: "trim", sides: 6 });
          });
          k.at(0, 0.1, 0, () => urn(k, 0.95, "trim"));
        });
        k.at(0, 0.42, 0.1, () => (k.turn(90, 0, 0, () => k.lathe([[0.36, 0], [0.36, 0.1], [0.3, 0.13], [0.27, 0.08], [0, 0.08]], 18, { m: "gold" })), k.at(0, 0, 0.11, () => script(k, "酒", 0.34, "gold"))));
      });
    });
  },
};

export const HOUSES = { houseA, houseB, houseC } satisfies Record<string, Model>;
