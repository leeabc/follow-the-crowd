/** 電音三太子, the player himself: the great doll that dances at temple fairs, made as small and as round as everybody else, and a hundred times as rich. */
import { T } from "@leeabc/engine/kit";
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { blob, cloth, dome, DYE, lock, model, shine, skull, toward, toy, worn } from "./chibi.ts";
import type { Doll } from "./chibi.ts";

/** His head is a little larger still than anybody else's. All that is on it is made in the common size and grows with it. */
export const GROWN = 1.06;

// ---- goldsmith's work ----

/** A cushion facing +z: half its width, half its height, how far it swells. */
export const pad = (k: Kit, x: number, y: number, h: number, m: string, seg = 14) => k.scale(x, y, h, () => k.turn(90, 0, 0, () => k.lathe([[1, 0], [0.9, 0.44], [0.58, 0.82], [0, 1]], seg, { m })));
/** A stone in a setting of gold, facing +z. */
export const stone = (k: Kit, r: number, m: string, seg = 12) => {
  k.turn(90, 0, 0, () => k.lathe([[r * 1.45, 0], [r * 1.34, r * 0.34], [r * 0.95, r * 0.5]], seg, { m: "gold" }));
  k.at(0, 0, r * 0.4, () => pad(k, r, r, r * 0.55, m, seg));
};
/** A curl of gold wire in the plane of the front that begins at the origin, runs along +x and winds itself up. */
export const curl = (k: Kit, size: number, r: number) => k.tube(Array.from({ length: 13 }, (_, i): V3 => {
  const t = i / 12, a = -Math.PI / 2 + t * Math.PI * 2.2, q = size * 0.42 * (1 - t * 0.72);
  return [size * 0.62 * Math.min(1, t * 5) + Math.cos(a) * q, size * 0.42 + Math.sin(a) * q, 0];
}), r, { m: "gold", sides: 4, r2: r * 1.4 });
/** The outline of a lotus petal standing on the origin, `w` to either side and `h` tall. */
export const petal = (w: number, h: number, n: number): V3[] => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, y = 0.5 - 0.5 * Math.cos(a);
  return [w * Math.sin(a) * (1.12 - 0.42 * y * y), h * (y + 0.1 * y ** 6), 0];
});
/** A tongue of padded silk on a plate of gold that hangs from the origin and faces +z. Those at the back are cut more simply. */
export function flap(k: Kit, w: number, h: number, m: string, seg: number, sew?: () => void) {
  k.at(0, -h * 0.5, 0, () => {
    k.scale(w * 1.14, h * 0.5 + w * 0.14, 1, () => k.turn(90, 0, 0, () => k.lathe([[1, 0], [0.8, 0.0125]], seg, { m: "gold" })));
    k.at(0, 0, 0.0095, () => pad(k, w * 0.9, h * 0.5 - w * 0.1, 0.018, m, seg));
    if (sew) k.at(0, -h * 0.12, 0.025, sew);
  });
}
/** A tassel hanging from the origin by a pearl. */
export function tassel(k: Kit, l: number, m: string) {
  k.at(0, -l * 0.32, 0, () => k.ball(l * 0.19, 6, { m: "pearl" }));
  k.at(0, -l, 0, () => k.lathe([[0, 0], [l * 0.22, l * 0.05], [l * 0.12, l * 0.6], [0, l * 0.74]], 7, { m }));
}
/** A smooth way through all of the points, with `n` steps from each to the next. */
export const flowing = (way: readonly V3[], n: number): V3[] => way.flatMap((b, i) => {
  if (i === way.length - 1) return [b];
  const a = way[Math.max(0, i - 1)]!, c = way[i + 1]!, d = way[Math.min(way.length - 1, i + 2)]!, on = (t: number, q: 0 | 1 | 2) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3);
  return Array.from({ length: n }, (_, j): V3 => [on(j / n, 0), on(j / n, 1), on(j / n, 2)]);
});
/** A ribbon of silk, broad as seen from the front, along a way, and round at its end. A hem of gold cord runs along both of its edges. */
export const ribbon = (k: Kit, way: readonly V3[], r: number, r2: number, n = 4, hem = true) => k.scale(1, 1, 0.3, () => {
  const path = flowing(way, n).map(([x, y, z]): V3 => [x, y, z / 0.3]), last = path.length - 1;
  k.tube(path, r, { m: "sash", sides: 8, r2, soft: true });
  if (hem) for (const s of [1, -1]) k.tube(path.map(([x, y, z], i): V3 => {
    const a = path[Math.max(0, i - 1)]!, b = path[Math.min(last, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, wide = (r + ((r2 - r) * i) / last) * 0.95 * s;
    return [x - ((b[1] - a[1]) / l) * wide, y + ((b[0] - a[0]) / l) * wide, z];
  }), 0.0085, { m: "gold", sides: 3 });
});

// ---- what he wears ----

/** Boots of blue satin with thick white soles, whose toes turn up. */
export const boots = (k: Kit) => {
  for (const [part, x] of [["legL", 0.074], ["legR", -0.074]] as const) k.moving(part, () => k.at(x, 0, 0, () => {
    k.lathe([[0.064, 0.06], [0.066, 0.2]], 14, { m: "blue" });
    k.at(0, 0.012, 0.026, () => k.scale(0.071, 0.086, 0.102, () => k.lathe([[0.98, 0], [1, 0.25], [0.86, 0.64], [0.5, 0.92], [0, 1]], 16, { m: "blue" })));
    k.at(0, 0, 0.027, () => k.scale(0.076, 1, 0.108, () => k.lathe([[0.96, 0], [1, 0.02], [0.92, 0.03]], 18, { m: "pearl" })));
    k.tube(flowing([[0, 0.045, 0.105], [0, 0.056, 0.144], [0, 0.09, 0.146]], 2), 0.023, { m: "gold", sides: 7, r2: 0.014, soft: true });
  }));
};
/** A gown, and over it the skirt of an armour: two rows of padded petals, with tassels on the lower one. */
function skirt(k: Kit) {
  k.lathe([[0.2, 0.09], [0.187, 0.14], [0.156, 0.24]], 32, { m: "crimson" });
  k.lathe([[0.198, 0.078], [0.208, 0.09], [0.196, 0.104]], 30, { m: "gold" });
  const row = (n: number, y: number, tip: number, f: (i: number) => void) => k.around(n, 0, (i) => i && k.at(0, y, 0.163, () => k.turn(-tip, 0, 0, () => f(i))));
  row(9, 0.215, 17, (i) => {
    flap(k, 0.052, 0.112, i % 2 ? "sky" : "yellow", i < 3 || i > 6 ? 18 : 10);
    if (i < 3 || i > 6) k.at(0, -0.146, 0.004, () => k.lathe([[0, 0], [0.0095, 0.004], [0.004, 0.032]], 7, { m: "red" }));
  });
  k.turn(0, 20, 0, () => row(9, 0.234, 22, (i) => i < 8 && flap(k, 0.05, 0.082, i % 2 ? "jade" : "pink", i < 2 || i > 6 ? 16 : 10)));
  // The long panel in front.
  k.at(0, 0.232, 0.17, () => k.turn(-13, 0, 0, () => {
    flap(k, 0.052, 0.15, "red", 20, () => { for (const [y, r, m] of [[0.022, 0.011, "pearl"], [-0.012, 0.0165, "sky"], [-0.044, 0.0105, "pearl"]] as const) k.at(0, y, -0.003, () => stone(k, r, m)); });
    for (const x of [-0.025, 0, 0.025]) k.at(x, x ? -0.145 : -0.153, 0.004, () => tassel(k, 0.042, x ? "yellow" : "red"));
  }));
  // The girdle, which is a band of light, and its clasp.
  k.lathe([[0.1635, 0.224], [0.1635, 0.258]], 28, { m: "neon" });
  for (const y of [0.215, 0.252]) k.lathe([[0.162, y], [0.171, y + 0.0065], [0.162, y + 0.013]], 28, { m: "gold" });
  k.around(8, 0.162, (i) => i && k.at(0, 0.24, 0, () => pad(k, 0.0115, 0.0115, 0.011, "pearl", 8)));
  k.at(0, 0.241, 0.17, () => (stone(k, 0.03, "lamp", 22), k.pair(() => k.at(0.036, -0.018, 0, () => curl(k, 0.042, 0.0068)))));
}
/** The jacket with clouds of gold on it, and the collar that is cut like a cloud itself. */
function jacket(k: Kit) {
  k.lathe([[0.158, 0.24], [0.151, 0.28], [0.122, 0.35]], 24, { m: "red" });
  k.at(0, 0.284, 0.151, () => k.turn(-18, 0, 0, () => k.pair(() => k.at(0.012, -0.014, 0, () => curl(k, 0.05, 0.0072)))));
  k.lathe([[0.15, 0.342], [0.08, 0.4]], 28, { m: "yellow" });
  for (let i = 0; i < 8; i++) if (i % 4 !== 2) k.turn(0, i * 45, 0, () => k.at(0, 0.38, 0.106, () => k.turn(-44, 0, 0, () => {
    flap(k, 0.045, 0.106, i % 4 ? (i % 2 ? "pink" : "jade") : "sky", i % 7 < 2 ? 16 : 10, () => pad(k, 0.0165, 0.0165, 0.013, i % 4 ? "pearl" : "ruby", 10));
    if (i % 7 < 2) k.at(0, -0.112, 0.004, () => k.turn(44, 0, 0, () => tassel(k, 0.036, i % 2 ? "yellow" : "red")));
  })));
  k.lathe([[0.11, 0.38], [0.12, 0.392], [0.1, 0.41]], 22, { m: "gold" });
}
/** Wide sleeves with golden cuffs, a petal on either shoulder, white mittens, and in the left hand the ring of heaven and earth. */
function arms(k: Kit) {
  for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    k.at(s * 0.108, 0.352, 0, () => toward(k, [s * 0.1, -0.185, 0.03], () => {
      k.lathe([[0, -0.036], [0.034, -0.03], [0.05, -0.006], [0.053, 0.05], [0.073, 0.14]], 20, { m: "red" });
      k.lathe([[0.066, 0.106], [0.0735, 0.132]], 20, { m: "sky" });
      k.lathe([[0.073, 0.128], [0.083, 0.134], [0.088, 0.146], [0.083, 0.158], [0.066, 0.158], [0.044, 0.13]], 20, { m: "gold" });
      // The mitten has a rolled cuff of gold of its own.
      k.lathe([[0.034, 0.142], [0.046, 0.15], [0.05, 0.162], [0.044, 0.174]], 14, { m: "gold" });
    }));
    k.at(s * 0.128, 0.372, 0, () => k.turn(0, s * 90, 0, () => k.turn(-34, 0, 0, () => flap(k, 0.05, 0.092, "sky", 20, () => pad(k, 0.0165, 0.0165, 0.013, "ruby")))));
    k.at(s * 0.2, 0.186, 0.027, () => toward(k, [s * 0.05, -0.19, 0.035], () => k.scale(1, 1, 0.86, () => k.lathe([[0.036, 0], [0.05, 0.022], [0.057, 0.05], [0.05, 0.082], [0.03, 0.101], [0, 0.107]], 16, { m: "glove" }))));
    k.tube(flowing([[s * 0.196, 0.158, 0.05], [s * 0.176, 0.144, 0.077], [s * 0.166, 0.122, 0.085]], 2), 0.022, { m: "glove", sides: 8, r2: 0.019, soft: true });
  });
  k.moving("armL", () => k.at(0.268, 0.108, 0.036, () => k.turn(78, 0, 20, () => {
    k.hoop(0.098, 0.0175, { m: "ring", seg: 30, sides: 7 });
    k.around(4, 0.098, () => k.turn(0, 0, 90, () => k.at(0, -0.013, 0, () => k.lathe([[0.022, 0], [0.022, 0.026]], 10, { m: "gold" }))), 45);
  })));
}
/** A pennant for the back: a pole, and on it a triangle with all of its corners rounded off, like a cushion. */
export function pennant(k: Kit, m: string, long: number) {
  k.lathe([[0.0105, 0.03], [0.0105, long]], 8, { m: "gold" });
  k.lathe([[0.0105, long - 0.012], [0.022, long + 0.002], [0.024, long + 0.016], [0.015, long + 0.034], [0, long + 0.042]], 8, { m: "gold" });
  const corners: V2[] = [[0.008, -0.022], [0.008, -0.225], [0.215, -0.085]], edge = corners.flatMap(([x, y], i): V2[] => {
    const a = corners[(i + 2) % 3]!, b = corners[(i + 1) % 3]!;
    // Every corner is a bow between two points, one on either of its sides.
    return [0, 0.25, 0.5, 0.75, 1].map((t): V2 => { const p = 0.36 * (1 - t) ** 2, q = 0.36 * t * t; return [x + (a[0] - x) * p + (b[0] - x) * q, y + (a[1] - y) * p + (b[1] - y) * q]; });
  });
  k.at(0, long, 0, () => {
    k.prism(edge, 0.018, { m, b: 0 });
    k.tube(edge.map(([x, y]): V3 => [x, y, 0]), 0.0115, { m: "gold", sides: 4, closed: true });
    for (const y of [0, 180]) k.at(0.072, -0.11, 0, () => k.turn(90, 0, y, () => k.lathe([[0.031, 0.008], [0, 0.018]], 12, { m: "gold" })));
  });
}
/** On his back: five small pennants that stand round his head like petals, and 混天綾, the sash that never comes to rest. */
function train(k: Kit) {
  k.at(0, 0.32, -0.18, () => {
    k.turn(-29, 0, 0, () => pennant(k, "red", 1.03));
    k.turn(-18, 0, 0, () => k.pair((s) => (k.turn(0, 0, -43, () => pennant(k, s > 0 ? "sky" : "yellow", 0.72)), k.turn(0, 0, -74, () => pennant(k, s > 0 ? "violet" : "jade", 0.62)))));
  });
  k.at(0, 0.3, -0.16, () => (k.turn(0, 180, 0, () => stone(k, 0.034, "ruby", 16)), k.pair(() => k.turn(0, 0, -90, () => k.scale(1, 1, 0.5, () => k.lathe([[0.016, 0.01], [0.05, 0.055], [0.053, 0.085], [0.036, 0.104], [0, 0.11]], 16, { m: "sash" }))))));
  ribbon(k, [[0.05, 0.3, -0.2], [0.2, 0.37, -0.23], [0.34, 0.34, -0.23], [0.39, 0.23, -0.21], [0.36, 0.13, -0.21], [0.43, 0.06, -0.22], [0.54, 0.1, -0.22]], 0.034, 0.05);
  ribbon(k, [[-0.05, 0.3, -0.2], [-0.2, 0.34, -0.23], [-0.33, 0.27, -0.23], [-0.36, 0.17, -0.21], [-0.43, 0.12, -0.21], [-0.52, 0.13, -0.22], [-0.57, 0.2, -0.22]], 0.034, 0.05);
}

/** 哪吒's hair, a small boy's: a fringe of plump locks tumbled to either side of the mark on his brow, short round the ears, and two buns tied up with red ribbon. */
function hair(k: Kit) {
  const edge = (y: number, out: number): V2 => [skull(y) + out, y];
  // What lies close to the head under all of the locks, so that no skin shows between them.
  k.lathe([edge(0.785, -0.004), edge(0.798, 0.012), edge(0.85, 0.022)], 36, { m: "hair" });
  k.lathe([edge(0.705, -0.006), edge(0.722, 0.014), edge(0.8, 0.02)], 26, { m: "hair", from: 44, span: 272 });
  k.lathe([edge(0.5, -0.012), edge(0.52, 0.016), edge(0.6, 0.027), edge(0.69, 0.024), edge(0.79, 0.02)], 24, { m: "hair", from: 100, span: 160 });
  for (const [i, a] of [122, 151, 180, 209, 238].entries()) lock(k, a, 0.6, a + (a - 180) * 0.06, i % 2 ? 0.475 : 0.49, 0.062, { tip: 0.45, out: -0.026, lift: 0.004 });
  lock(k, -5, 0.86, 13, 0.772, 0.05, { tip: 0.5, out: -0.012 });
  k.pair(() => {
    k.at(0.257, 0.615, 0.004, () => k.scale(0.032, 0.05, 0.038, () => k.at(0, -1, 0, () => k.ball(1, 10, { m: "face" }))));
    lock(k, 9, 0.87, 27, 0.752, 0.058, { tip: 0.5, out: -0.012 });
    lock(k, 24, 0.87, 43, 0.722, 0.062, { tip: 0.48, out: -0.012 });
    lock(k, 42, 0.86, 60, 0.69, 0.06, { tip: 0.46, out: -0.01 });
    lock(k, 60, 0.83, 74, 0.655, 0.054, { tip: 0.44, out: -0.008, lift: 0.016 });
    lock(k, 84, 0.82, 95, 0.66, 0.056, { tip: 0.5, out: -0.012, lift: 0.014 });
    lock(k, 106, 0.8, 104, 0.55, 0.058, { tip: 0.45, out: -0.016, lift: 0.012 });
    k.at(0.228, 0.962, -0.07, () => toward(k, [0.62, 0.78, -0.1], () => {
      blob(k, [0, 0.042, 0], [0.095, 0.088, 0.095], "hair", 16);
      k.lathe([[0.066, -0.046], [0.088, -0.026], [0.078, -0.008]], 18, { m: "sash" });
      k.lathe([[0.08, -0.012], [0.093, -0.001], [0.084, 0.01]], 18, { m: "gold" });
    }));
    // The ends of the ribbon fly out behind.
    ribbon(k, [[0.25, 0.94, -0.13], [0.33, 0.965, -0.15], [0.38, 0.92, -0.16], [0.45, 0.935, -0.16]], 0.018, 0.034, 3, false);
    ribbon(k, [[0.25, 0.92, -0.14], [0.32, 0.89, -0.17], [0.34, 0.81, -0.18], [0.4, 0.77, -0.18]], 0.018, 0.034, 3, false);
  });
}
/** The crown: a cap of red velvet under ribs of gold, a band of lit enamel, and before it a screen of lotus petals drawn in wire, with wool on springs over it. */
const crown = (k: Kit) => worn(k, () => {
  k.lathe(dome(0.274, 0.01, 0.175, 4), 28, { m: "crimson" });
  k.lathe([[0.27, -0.024], [0.29, -0.02], [0.296, -0.006], [0.286, 0.012]], 36, { m: "gold" });
  k.lathe([[0.286, 0.01], [0.288, 0.05]], 36, { m: "band" });
  k.lathe([[0.284, 0.048], [0.295, 0.052], [0.297, 0.064], [0.276, 0.075]], 36, { m: "gold" });
  k.around(18, 0.287, (i) => k.at(0, 0.031, 0, () => pad(k, 0.0145, 0.0145, 0.014, i % 3 ? "pearl" : "ruby", i > 4 && i < 14 ? 7 : 10)));
  k.around(8, 0, () => k.tube(Array.from({ length: 5 }, (_, i): V3 => { const a = 0.25 + (i / 4) * 1.15; return [0, 0.013 + 0.177 * Math.sin(a), 0.278 * Math.cos(a) ** 0.82]; }), 0.0115, { m: "gold", sides: 4 }), 22.5);
  k.at(0, 0.18, 0, () => (k.lathe([[0.074, 0.002], [0.066, 0.016], [0.028, 0.034], [0.036, 0.048], [0, 0.056]], 20, { m: "gold" }), blob(k, [0, 0.085, 0], [0.048, 0.048, 0.048], "wool", 12)));

  // Petals from ear to ear, the tallest in the middle.
  for (const [a, w, h, m] of [[0, 0.064, 0.165, "lamp"], [31, 0.056, 0.135, "sky"], [-31, 0.056, 0.135, "sky"], [60, 0.05, 0.106, "ruby"], [-60, 0.05, 0.106, "ruby"]] as const) k.turn(0, a, 0, () => k.at(0, 0.066, 0.289, () => k.turn(-3, 0, 0, () => {
    k.tube(petal(w, h, 24), 0.012, { m: "gold", sides: 6, closed: true });
    if (Math.abs(a) < 40) k.at(0, h * 0.13, -0.002, () => k.tube(petal(w * 0.66, h * 0.62, 16), 0.0066, { m: "gold", sides: 4, closed: true }));
    k.at(0, h * 0.4, 0.002, () => stone(k, a ? 0.023 : 0.03, m, a ? 14 : 20));
    // The wool stands on a spring.
    const r = a ? (Math.abs(a) > 40 ? 0.036 : 0.043) : 0.052, up = h * 1.08;
    k.tube(Array.from({ length: 9 }, (_, i): V3 => [Math.cos(i * 1.5) * 0.0115, up + i * 0.004, Math.sin(i * 1.5) * 0.0115]), 0.0048, { m: "gold", sides: 3 });
    blob(k, [0, up + 0.026 + r, 0], [r, r, r], "wool", 14);
  })));
  // Wings over the ears, and pearls and tassels under them.
  k.pair(() => k.at(0.29, 0.045, 0.015, () => {
    for (const [i, m] of (["gold", "sky"] as const).entries()) k.tube(flowing([[0, 0, 0.012 - i * 0.02], [0.034, 0.03 + i * 0.012, -i * 0.02], [0.05 + i * 0.004, 0.075 + i * 0.008, -0.025 - i * 0.03], [0.044 + i * 0.012, 0.115 - i * 0.012, -0.055 - i * 0.034]], 2), 0.021, { m, sides: 6, r2: 0.012, soft: true });
    k.at(0.012, -0.004, 0.012, () => k.turn(0, 80, 0, () => stone(k, 0.021, "ruby", 14)));
    for (let i = 0; i < 2; i++) k.at(0.012, -0.056 - i * 0.021, 0.002, () => k.ball(0.0115, 10, { m: i ? "sky" : "pearl" }));
    k.at(0.012, -0.08, 0.002, () => tassel(k, 0.062, "red"));
  }));
}, 13);

export const prince: Doll = model({
  face: { c: "#fff1ea", t: T.plaster, r: 0.32, s: DYE.royal }, hair: cloth("#3a1e2a", DYE.lacquer), gold: { c: "#ffc93c", t: T.metal, r: 0.27, m: 0.55 }, pearl: toy("#fffaf0", 0.18), ruby: toy("#e3122d", 0.12), glove: toy("#ffffff", 0.45),
  red: toy("#ee2a1c", 0.5), crimson: cloth("#a80f1f"), wool: cloth("#ff2a2e"), sash: toy("#ff3355", 0.35), sky: toy("#12a5d8", 0.42), blue: toy("#2440c8", 0.35), violet: toy("#7a35e0", 0.5), jade: toy("#1fbf74", 0.45), yellow: toy("#ffc91a", 0.5), pink: toy("#ff86b4", 0.35),
  lamp: shine("#ffb84a", 1.7), ring: shine("#ffbe2e", 1.7), neon: shine("#ff2fb0", 0.5), band: shine("#0a9cff", 0.3),
}, (k) => {
  boots(k);
  skirt(k);
  jacket(k);
  arms(k);
  train(k);
  k.moving("head", () => k.at(0, 0.4 * (1 - GROWN), 0, () => k.scale(GROWN, GROWN, GROWN, () => {
    k.lathe(Array.from({ length: 14 }, (_, i): V2 => { const y = 0.4005 + 0.4 * (1 - Math.cos((i / 13) * Math.PI * 0.5)); return [skull(y), y]; }), 32, { m: "face" });
    hair(k);
    crown(k);
  })));
});
