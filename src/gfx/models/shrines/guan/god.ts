/** 關公: the most upright man who ever lived, as a doll. Red as a date, bearded down to his belt, half in armour and half in a scholar's robe. */
import { T } from "@leeabc/engine/kit";
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { blob, cloth, dome, DYE, held, lock, model, shine, skull, toward, toy, worn } from "../../chibi.ts";
import type { Doll } from "../../chibi.ts";
import { boots, curl, flap, flowing, GROWN, pad, petal, ribbon, stone, tassel } from "../../prince.ts";

/** A strand of hair along a way: thin at its root, fullest at the point `at` of it, and pointed. */
function strand(k: Kit, way: readonly V3[], [r0, r1, r2]: V3, at = 2) {
  const path = flowing(way, 3), full = at * 3, a = path[full]!, b = path[full + 1]!, joint: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  k.tube([...path.slice(0, full + 1), joint], r0, { m: "hair", sides: 7, r2: r1 });
  k.tube([joint, ...path.slice(full + 1)], r1, { m: "hair", sides: 7, r2, soft: true });
}
/** One scale of gold, half as wide as `w` says and facing +z. */
const scale = (k: Kit, w: number, h: number) => k.scale(w, h, 0.0125, () => k.turn(90, 0, 0, () => k.lathe([[1, 0], [0.72, 0.8], [0, 1]], 7, { m: "scale" })));
/** Scales on a plate that faces +z: rows of them from the foot up, each over the gaps of the one below. */
const mail = (k: Kit, w: number, h: number, nx: number, ny: number) => {
  for (let j = 0; j < ny; j++) k.at(0, (h * (j + 0.5)) / ny, j % 2 ? 0.002 : 0, () => k.row(nx - (j % 2), w * (1 - (j % 2 ? 1.9 : 1) / nx), () => k.turn(-14, 0, 0, () => scale(k, (w / nx) * 0.62, (h / ny) * 0.78))));
};

/** 青龍偃月刀, standing upright and held at the origin: a pole of red lacquer, a dragon that breathes the blade, and the moon in the steel. */
export function glaive(k: Kit, down: number) {
  k.lathe([[0.0135, -down], [0.0135, 0.84]], 10, { m: "pole" });
  k.lathe([[0, -down - 0.03], [0.012, -down - 0.026], [0.024, -down], [0.02, -down + 0.03], [0.0135, -down + 0.036]], 12, { m: "gold" });
  for (const y of [0.1, 0.42, 0.72]) k.lathe([[0.0135, y - 0.012], [0.02, y - 0.006], [0.02, y + 0.006], [0.0135, y + 0.012]], 12, { m: "gold" });
  k.at(0, 0.84, 0, () => {
    k.lathe([[0.0135, -0.03], [0.034, -0.01], [0.024, 0.012], [0.046, 0.045], [0.05, 0.085], [0.03, 0.12], [0, 0.125]], 16, { m: "gold" });
    // The blade, broad and bent like a waning moon, with a gleam along its edge.
    const edge: V2[] = [[0.03, 0.06], [0.044, 0.16], [0.056, 0.22], [0.112, 0.278], [0.056, 0.29], [0.036, 0.36], [-0.02, 0.44], [-0.112, 0.5], [-0.15, 0.43], [-0.182, 0.34], [-0.184, 0.25], [-0.15, 0.16], [-0.086, 0.09], [-0.034, 0.06]];
    k.prism(edge, 0.026, { m: "silver", b: 0.011 });
    k.tube(flowing([[-0.074, 0.085, 0], [-0.15, 0.163, 0], [-0.183, 0.25, 0], [-0.181, 0.34, 0], [-0.15, 0.43, 0], [-0.113, 0.497, 0]], 2), 0.008, { m: "edge", sides: 5, r2: 0.004 });
    // 青龍 swims along the steel.
    for (const y of [0, 180]) k.turn(0, y, 0, () => k.scale(y ? -1 : 1, 1, 1, () => {
      k.tube(flowing([[-0.012, 0.1, 0.013], [-0.07, 0.15, 0.015], [-0.01, 0.21, 0.015], [-0.105, 0.27, 0.015], [-0.03, 0.33, 0.015], [-0.105, 0.4, 0.013]], 3), 0.0155, { m: "jade", sides: 6, r2: 0.004, soft: true });
    }));
    // Its eyes, its horns, and a tassel of red horsehair.
    for (const s of [1, -1]) {
      for (const z of [1, -1]) k.at(s * 0.02, 0.075, z * 0.043, () => k.turn(0, z > 0 ? 0 : 180, 0, () => pad(k, 0.013, 0.013, 0.01, "ruby", 8)));
      k.tube(flowing([[s * 0.036, 0.07, 0], [s * 0.066, 0.075, 0], [s * 0.078, 0.045, 0], [s * 0.1, 0.03, 0]], 2), 0.0115, { m: "gold", sides: 6, r2: 0.004, soft: true });
    }
    k.at(0, -0.02, 0, () => k.around(5, 0.024, () => k.turn(-14, 0, 0, () => k.at(0, -0.1, 0, () => k.lathe([[0, 0], [0.018, 0.012], [0.012, 0.07], [0, 0.1]], 7, { m: "wool" })))));
  });
}

/** A long green robe with a hem of gold, plates of mail over the thighs, and a girdle of red silk. */
function robe(k: Kit) {
  k.lathe([[0.206, 0.082], [0.192, 0.14], [0.158, 0.24]], 28, { m: "green" });
  k.lathe([[0.2, 0.07], [0.213, 0.08], [0.212, 0.092], [0.2, 0.108]], 28, { m: "gold" });
  k.lathe([[0.148, 0.075], [0.198, 0.072]], 28, { m: "yellow" });
  k.pair(() => {
    k.turn(0, 66, 0, () => k.at(0, 0.226, 0.166, () => k.turn(-17, 0, 0, () => {
      k.at(0, -0.112, 0, () => {
        k.box(0.136, 0.112, 0.014, { m: "red", b: 0.006 });
        k.at(0, 0.006, 0.008, () => mail(k, 0.126, 0.106, 4, 3));
        k.tube([[-0.068, 0.11, 0.004], [-0.068, 0.008, 0.004], [-0.048, -0.008, 0.004], [0.048, -0.008, 0.004], [0.068, 0.008, 0.004], [0.068, 0.11, 0.004]], 0.0105, { m: "gold", sides: 5 });
      });
      for (const x of [-0.03, 0.03]) k.at(x, -0.118, 0.004, () => tassel(k, 0.036, "wool"));
    })));
    k.turn(0, 33, 0, () => k.at(0, 0.128, 0.198, () => k.turn(-14, 0, 0, () => k.at(-0.02, -0.02, 0, () => curl(k, 0.046, 0.0065)))));
  });
  // The panel in front, with a jade on it.
  k.at(0, 0.232, 0.168, () => k.turn(-13, 0, 0, () => flap(k, 0.052, 0.165, "deep", 22, () => (k.at(0, -0.012, 0, () => stone(k, 0.019, "jade", 16)), k.pair(() => k.at(0.004, -0.05, 0.002, () => k.turn(0, 0, -20, () => curl(k, 0.03, 0.0048))))))));
  k.lathe([[0.166, 0.214], [0.172, 0.224], [0.172, 0.25], [0.164, 0.26]], 32, { m: "red" });
  for (const y of [0.208, 0.254]) k.lathe([[0.164, y], [0.176, y + 0.006], [0.164, y + 0.012]], 32, { m: "gold" });
  k.around(8, 0.17, (i) => i && k.at(0, 0.237, 0, () => pad(k, 0.014, 0.014, 0.012, i % 2 ? "jade" : "pearl", 8)));
}
/** Mail on the right of the chest, the robe drawn over the left. */
function chest(k: Kit) {
  k.lathe([[0.16, 0.24], [0.152, 0.28], [0.124, 0.35], [0.08, 0.4]], 28, { m: "red" });
  for (const [j, [y, r, tip, n]] of ([[0.268, 0.155, 8, 20], [0.3, 0.147, 18, 19], [0.331, 0.132, 28, 17]] as const).entries()) k.around(Math.round(n / 2) - 1, r, () => k.at(0, y, 0, () => k.turn(-tip, 0, 0, () => scale(k, 0.0265, 0.025))), 196 + (j % 2) * (180 / n), 158);
  k.lathe([[0.166, 0.245], [0.161, 0.285], [0.134, 0.352], [0.088, 0.404]], 22, { m: "green", from: 14, span: 176 });
  for (const a of [14, 190]) k.tube([[0.166, 0.245], [0.161, 0.285], [0.134, 0.352], [0.09, 0.402]].map(([r, y]): V3 => round(a, r!, y!)), 0.0105, { m: "gold", sides: 6 });
  k.lathe([[0.108, 0.382], [0.122, 0.392], [0.12, 0.404], [0.1, 0.414]], 24, { m: "gold" });
}
const round = (a: number, r: number, y: number): V3 => [Math.sin((a * Math.PI) / 180) * r, y, Math.cos((a * Math.PI) / 180) * r];
/** The right arm goes in mail, with the face of a lion on its shoulder; the left one in the wide sleeve of a man who reads. */
function arms(k: Kit) {
  for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    k.at(s * 0.108, 0.352, 0, () => toward(k, [s * 0.1, -0.185, 0.03], () => {
      if (s > 0) {
        k.lathe([[0, -0.04], [0.04, -0.034], [0.058, -0.008], [0.06, 0.05], [0.086, 0.146]], 22, { m: "green" });
        k.lathe([[0.084, 0.136], [0.095, 0.142], [0.099, 0.153], [0.094, 0.165], [0.076, 0.165], [0.048, 0.13]], 22, { m: "gold" });
        k.lathe([[0.04, 0.12], [0.058, 0.158], [0.05, 0.17], [0.036, 0.172]], 16, { m: "yellow" });
      } else {
        k.lathe([[0, -0.036], [0.034, -0.03], [0.05, -0.006], [0.05, 0.06], [0.047, 0.15]], 18, { m: "red" });
        for (const [j, y] of [0.05, 0.072].entries()) k.around(9, 0.047, () => k.at(0, y, 0, () => k.turn(180, 0, 0, () => k.turn(10, 180, 0, () => scale(k, 0.02, 0.019)))), j * 20);
        k.lathe([[0.049, 0.094], [0.06, 0.1], [0.054, 0.112], [0.056, 0.146], [0.063, 0.156], [0.05, 0.166]], 18, { m: "gold" });
        k.at(0, 0.128, 0.052, () => stone(k, 0.0125, "jade", 12));
      }
    }));
    k.at(s * 0.2, 0.186, 0.027, () => toward(k, [s * 0.05, -0.19, 0.035], () => k.scale(1, 1, 0.86, () => k.lathe([[0.036, 0], [0.05, 0.022], [0.057, 0.05], [0.05, 0.082], [0.03, 0.101], [0, 0.107]], 13, { m: "hand" }))));
    k.tube(flowing([[s * 0.196, 0.158, 0.05], [s * 0.176, 0.144, 0.077], [s * 0.166, 0.122, 0.085]], 2), 0.022, { m: "hand", sides: 6, r2: 0.019, soft: true });
  });
  k.moving("armR", () => k.at(-0.128, 0.374, 0, () => k.turn(0, -90, 0, () => k.turn(-38, 0, 0, () => {
    k.around(7, 0.045, () => k.turn(90, 0, 0, () => k.lathe([[0.022, 0], [0.02, 0.014], [0, 0.024]], 7, { m: "gold" })), 0);
    blob(k, [0, 0, 0.012], [0.06, 0.056, 0.042], "gold", 13);
    blob(k, [0, -0.016, 0.046], [0.03, 0.022, 0.02], "scale", 10);
    k.pair(() => (k.at(0.024, 0.016, 0.044, () => stone(k, 0.0095, "ruby", 10)), blob(k, [0.045, 0.044, 0.012], [0.018, 0.02, 0.014], "gold", 8)));
    blob(k, [0, -0.008, 0.066], [0.011, 0.008, 0.008], "ruby", 8);
  }))));
  // 春秋, the book he never finishes.
  held(k, 1, () => k.at(0.228, 0.158, 0.075, () => k.turn(-12, 24, -8, () => {
    k.box(0.112, 0.155, 0.034, { m: "pearl", b: 0.004 });
    k.pair(() => k.at(0, -0.004, 0, () => k.turn(0, 90, 0, () => k.at(0.0195, 0, 0, () => k.box(0.007, 0.163, 0.12, { m: "indigo", b: 0.003 })))));
    for (const z of [1, -1]) k.at(0, -0.004, z * 0.0195, () => k.box(0.12, 0.163, 0.007, { m: "indigo", b: 0.003 }));
    k.at(-0.056, -0.004, 0, () => k.box(0.009, 0.163, 0.046, { m: "indigo", b: 0.004 }));
    k.at(0.024, 0.052, 0.0235, () => k.box(0.03, 0.09, 0.003, { m: "yellow", b: 0 }));
  })));
  held(k, -1, () => k.at(-0.204, 0.15, 0.068, () => toward(k, [-0.27, 1, -0.2], () => glaive(k, 0.13))));
}
/** A cloak with a lining of red, and silk that never comes to rest. */
function cloak(k: Kit) {
  const out: V2[] = [[0.262, 0.05], [0.255, 0.12], [0.215, 0.24], [0.16, 0.34], [0.1, 0.4]];
  k.lathe(out, 18, { m: "deep", from: 112, span: 136 });
  k.lathe([...out].reverse().map(([r, y]): V2 => [r - 0.007, y]), 16, { m: "red", from: 112, span: 136 });
  k.tube(Array.from({ length: 13 }, (_, i) => round(112 + i * (136 / 12), 0.259, 0.05)), 0.0125, { m: "gold", sides: 5 });
  for (const a of [112, 248]) k.tube(out.map(([r, y]) => round(a, r - 0.003, y)), 0.0125, { m: "gold", sides: 6 });
  // The sign of long life between clouds.
  k.at(0, 0.215, -0.232, () => k.turn(0, 180, 0, () => k.turn(-20, 0, 0, () => (stone(k, 0.036, "jade", 18), k.pair(() => (k.at(0.052, -0.02, 0, () => curl(k, 0.055, 0.0085)), k.at(0.02, -0.075, 0.002, () => curl(k, 0.045, 0.0075))))))));
  k.pair(() => k.at(0.105, 0.375, -0.085, () => k.turn(0, 130, 0, () => k.turn(-30, 0, 0, () => stone(k, 0.02, "ruby", 14)))));
  ribbon(k, [[0.1, 0.35, -0.17], [0.24, 0.4, -0.22], [0.37, 0.34, -0.23], [0.42, 0.22, -0.22], [0.5, 0.16, -0.22], [0.6, 0.21, -0.22]], 0.03, 0.046, 2);
  ribbon(k, [[-0.1, 0.35, -0.17], [-0.24, 0.38, -0.23], [-0.35, 0.3, -0.24], [-0.4, 0.17, -0.23], [-0.49, 0.1, -0.23], [-0.58, 0.14, -0.23]], 0.03, 0.046, 2);
}

/** 美髯公: hair to the nape, and a beard in five strands for which an emperor once had a silken bag made. */
function beard(k: Kit) {
  const edge = (y: number, out: number): V2 => [skull(y) + out, y];
  k.lathe([edge(0.745, -0.006), edge(0.76, 0.014), edge(0.83, 0.02)], 28, { m: "hair" });
  k.lathe([edge(0.48, -0.012), edge(0.5, 0.014), edge(0.6, 0.026), edge(0.7, 0.024), edge(0.79, 0.018)], 26, { m: "hair", from: 88, span: 184 });
  for (const [i, a] of [132, 180, 228].entries()) lock(k, a, 0.6, a + (a - 180) * 0.06, i % 2 ? 0.45 : 0.468, 0.078, { tip: 0.45, out: -0.026, lift: 0.004 });
  strand(k, [[0, 0.466, 0.186], [0, 0.442, 0.23], [0, 0.38, 0.256], [0, 0.31, 0.262], [0.008, 0.222, 0.25]], [0.034, 0.05, 0.008]);
  k.pair(() => {
    k.at(0.257, 0.615, 0.004, () => k.scale(0.032, 0.05, 0.038, () => k.at(0, -1, 0, () => k.ball(1, 10, { m: "face" }))));
    lock(k, 76, 0.8, 78, 0.6, 0.034, { tip: 0.7, out: -0.008 });
    strand(k, [[0.045, 0.464, 0.18], [0.066, 0.44, 0.22], [0.078, 0.385, 0.24], [0.084, 0.32, 0.246], [0.074, 0.25, 0.24]], [0.028, 0.038, 0.007]);
    strand(k, [[0.236, 0.62, 0.07], [0.231, 0.52, 0.09], [0.182, 0.435, 0.16], [0.164, 0.365, 0.194], [0.186, 0.292, 0.2]], [0.02, 0.035, 0.007]);
    // The moustache leaves the mouth alone.
    strand(k, [[0.014, 0.549, 0.26], [0.052, 0.545, 0.256], [0.092, 0.51, 0.238], [0.117, 0.458, 0.227], [0.154, 0.424, 0.238]], [0.0105, 0.017, 0.005], 1);
  });
}
/** 夫子盔: green silk between ribs of gold, a plaque with a fire in it, three rows of red wool, wings, and long ribbons beside the ears. */
const helm = (k: Kit) => worn(k, () => {
  k.lathe(dome(0.274, 0.01, 0.2, 5), 24, { m: "green" });
  k.lathe([[0.268, -0.03], [0.29, -0.026], [0.299, -0.01], [0.288, 0.01]], 24, { m: "gold" });
  k.lathe([[0.288, 0.008], [0.29, 0.046]], 28, { m: "band" });
  k.lathe([[0.286, 0.044], [0.298, 0.048], [0.3, 0.06], [0.278, 0.072]], 24, { m: "gold" });
  k.around(12, 0.289, (i) => k.at(0, 0.027, 0, () => pad(k, 0.014, 0.014, 0.013, i % 3 ? "pearl" : "ruby", 9)));
  k.around(10, 0, () => k.tube(Array.from({ length: 5 }, (_, i): V3 => { const a = 0.22 + (i / 4) * 1.2; return [0, 0.012 + 0.2 * Math.sin(a), 0.279 * Math.cos(a) ** 0.82]; }), 0.0105, { m: "gold", sides: 4 }), 18);
  // The high crown behind, folded like the cap of a minister.
  k.at(0, 0.15, -0.075, () => k.turn(-7, 0, 0, () => {
    k.scale(1, 1, 0.72, () => k.lathe([[0.172, -0.03], [0.176, 0.06], [0.166, 0.14], [0.13, 0.19], [0.07, 0.21], [0, 0.214]], 20, { m: "deep" }));
    k.scale(1, 1, 0.72, () => k.lathe([[0.17, 0.022], [0.187, 0.03], [0.187, 0.042], [0.17, 0.05]], 26, { m: "gold" }));
    for (const x of [-0.09, 0, 0.09]) k.tube([-1, -0.7, 0, 0.7, 1].map((t): V3 => [x * (1 - 0.1 * Math.abs(t)), 0.215 - (x / 0.09) ** 2 * 0.026 - 0.175 * Math.abs(t) ** 2.6, t * 0.13 * (x ? 0.86 : 1)]), 0.0115, { m: "gold", sides: 5 });
    k.at(0, 0.21, 0, () => (k.lathe([[0.05, -0.006], [0.044, 0.012], [0.02, 0.024], [0.026, 0.036], [0, 0.042]], 16, { m: "gold" }), blob(k, [0, 0.078, 0], [0.05, 0.05, 0.05], "wool", 12)));
  }));
  // The plaque in front.
  k.at(0, 0.062, 0.292, () => k.turn(-6, 0, 0, () => {
    k.tube(petal(0.078, 0.17, 22), 0.0135, { m: "gold", sides: 5, closed: true });
    k.at(0, 0.082, -0.004, () => pad(k, 0.066, 0.078, 0.014, "jade", 18));
    k.at(0, 0.076, 0.012, () => stone(k, 0.032, "lamp", 18));
    k.pair(() => k.at(0.03, 0.012, 0.008, () => curl(k, 0.04, 0.0065)));
  }));
  // Wool on short stems, in two bows from ear to ear.
  for (const [a, y, r] of [[27, 0.115, 0.038], [50, 0.11, 0.036], [73, 0.1, 0.033]] as const) for (const s of [1, -1]) k.turn(0, a * s, 0, () => (k.at(0, y - 0.02, 0.272, () => k.lathe([[0.02, -0.02], [0.028, 0], [0.012, 0.02]], 10, { m: "gold" })), blob(k, [0, y + 0.03, 0.276], [r, r, r], "wool", 10)));
  for (const [a, y, r] of [[0, 0.268, 0.046], [31, 0.226, 0.036]] as const) for (const s of a ? [1, -1] : [1]) k.turn(0, a * s, 0, () => (k.tube([[0, y - 0.09, a ? 0.2 : 0.262], [0, y, a ? 0.205 : 0.255]], 0.0085, { m: "gold", sides: 5 }), blob(k, [0, y + 0.012, a ? 0.207 : 0.254], [r, r, r], a === 31 ? "yellow" : "wool", 10)));
  // Wings like flames over the ears, and what hangs from them.
  k.pair(() => k.at(0.288, 0.04, -0.01, () => {
    for (const [i, m] of (["gold", "jade", "gold"] as const).entries()) k.tube(flowing([[0, -0.01, 0.02 - i * 0.024], [0.04 + i * 0.006, 0.02 + i * 0.012, -i * 0.024], [0.06 + i * 0.012, 0.078 + i * 0.02, -0.024 - i * 0.032], [0.05 + i * 0.022, 0.13 + i * 0.018, -0.05 - i * 0.038]], 3), 0.02, { m, sides: 7, r2: 0.01, soft: true });
    k.at(0.014, -0.004, 0.022, () => k.turn(0, 70, 0, () => stone(k, 0.022, "ruby", 16)));
    for (let i = 0; i < 2; i++) k.at(0.016, -0.054 - i * 0.022, 0.02, () => k.ball(0.012, 10, { m: i ? "jade" : "pearl" }));
    k.at(0.016, -0.08, 0.02, () => tassel(k, 0.07, "wool"));
  }));
  ribbon(k, [[0.28, 0.02, -0.06], [0.35, -0.03, -0.09], [0.36, -0.14, -0.1], [0.39, -0.24, -0.1], [0.46, -0.28, -0.1]], 0.022, 0.036, 3, false);
  ribbon(k, [[-0.28, 0.02, -0.06], [-0.34, -0.04, -0.12], [-0.35, -0.14, -0.15], [-0.38, -0.23, -0.16], [-0.45, -0.25, -0.16]], 0.022, 0.036, 3, false);
}, 12);

const DATE = "#b95a40";
export const lord: Doll = model({
  face: { c: DATE, t: T.plaster, r: 0.32, s: DYE.royal }, hand: toy(DATE, 0.42), hair: cloth("#17121a", DYE.lacquer), gold: { c: "#ffc93c", t: T.metal, r: 0.27, m: 0.55 }, scale: { c: "#ffb52e", t: T.metal, r: 0.34, m: 0.5 }, pearl: toy("#fffaf0", 0.18), ruby: toy("#e3122d", 0.12),
  green: toy("#17a04e", 0.45), deep: toy("#0c6b3c", 0.45), jade: toy("#4fe0a0", 0.2), red: toy("#d92318", 0.5), sash: toy("#1fb85c", 0.38), wool: cloth("#ff2a2e"), yellow: toy("#ffc91a", 0.5), indigo: toy("#2440a8", 0.45), blue: toy("#24202e", 0.3), pole: toy("#a81420", 0.25),
  silver: { c: "#e9f0f6", t: T.metal, r: 0.22, m: 0.4 }, edge: shine("#d6f6ff", 0.9), lamp: shine("#ffb84a", 1.7), band: shine("#12c070", 0.3),
}, (k) => {
  boots(k);
  robe(k);
  chest(k);
  arms(k);
  cloak(k);
  k.moving("head", () => k.at(0, 0.4 * (1 - GROWN), 0, () => k.scale(GROWN, GROWN, GROWN, () => {
    k.lathe(Array.from({ length: 14 }, (_, i): V2 => { const y = 0.4005 + 0.4 * (1 - Math.cos((i / 13) * Math.PI * 0.5)); return [skull(y), y]; }), 32, { m: "face" });
    beard(k);
    helm(k);
  })));
});
