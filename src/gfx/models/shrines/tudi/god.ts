/** 土地公: the grandfather of every village. He is short and round, laughs with his eyes closed, and has never yet sent anybody away. */
import { T } from "@leeabc/engine/kit";
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { blob, cloth, DYE, held, lock, model, skull, toward, toy, worn } from "../../chibi.ts";
import { boots, curl, flowing, GROWN, pad, petal, stone, tassel } from "../../prince.ts";
import { script } from "../../street.ts";

/** 元寶: a boat of gold with a dome in the middle, `s` from there to either end. Its foot is at the origin. */
export function ingot(k: Kit, s: number, m = "gold", seg = 12) {
  k.at(0, s * 0.34, 0, () => k.scale(1, 1, 0.82, () => {
    k.pair(() => k.tube(flowing([[0, 0, 0], [s * 0.36, 0, 0], [s * 0.72, s * 0.17, 0], [s * 0.93, s * 0.47, 0]], 3), s * 0.4, { m, sides: seg, r2: s * 0.13, soft: true }));
    blob(k, [0, s * 0.27, 0], [s * 0.42, s * 0.4, s * 0.43], m, seg + 4);
  }));
}
/** 銅錢: a coin with a square hole, facing +z. */
export const coin = (k: Kit, r: number, m = "gold", hole = "trim", seg = 12) => {
  k.turn(90, 0, 0, () => k.lathe([[r, 0], [r, r * 0.16], [r * 0.9, r * 0.26], [r * 0.78, r * 0.16], [0, r * 0.16]], seg, { m }));
  k.at(0, -r * 0.24, r * 0.12, () => k.box(r * 0.48, r * 0.48, r * 0.12, { m: hole, b: 0 }));
};

/** A robe the colour of ripe rice with coins sewn on it, a girdle of jade over the belly, and 福 where the belly is roundest. */
function robe(k: Kit) {
  k.scale(1, 1, 1.14, () => {
    k.lathe([[0.196, 0.052], [0.207, 0.06], [0.2, 0.1], [0.189, 0.15], [0.184, 0.2], [0.17, 0.27], [0.132, 0.345], [0.08, 0.405]], 32, { m: "robe" });
    k.lathe([[0.2, 0.05], [0.2125, 0.056], [0.2095, 0.088], [0.203, 0.09]], 32, { m: "trim" });
    k.lathe([[0.2045, 0.084], [0.2115, 0.091], [0.2035, 0.099]], 32, { m: "gold" });
    // 玉帶, which is worn as low as such a belly allows.
    k.lathe([[0.185, 0.196], [0.194, 0.2], [0.194, 0.226], [0.18, 0.23]], 32, { m: "red" });
    for (const y of [0.194, 0.225]) k.lathe([[0.188, y], [0.197, y + 0.004], [0.187, y + 0.009]], 32, { m: "gold" });
    k.around(12, 0.194, (i) => i && k.at(0, 0.213, 0, () => pad(k, 0.018, 0.0105, 0.008, "jade", 10)));
  });
  k.at(0, 0.14, 0.219, () => k.turn(-6, 0, 0, () => {
    k.turn(90, 0, 0, () => k.lathe([[0.064, -0.01], [0.064, 0.006], [0.057, 0.013], [0.05, 0.007], [0, 0.007]], 30, { m: "gold" }));
    k.at(0, 0, 0.005, () => k.turn(90, 0, 0, () => k.lathe([[0.053, 0], [0.05, 0.006], [0, 0.008]], 30, { m: "red" })));
    k.at(0, 0, 0.0145, () => script(k, "福", 0.07, "gold", { bold: 0.11 }));
  }));
  for (const [a, y, r] of [[52, 0.142, 0.03], [98, 0.128, 0.032], [142, 0.14, 0.03], [180, 0.13, 0.036], [218, 0.14, 0.03], [262, 0.128, 0.032], [308, 0.142, 0.03]] as const) {
    const t = (a * Math.PI) / 180;
    k.at(Math.sin(t) * 0.1895, y, Math.cos(t) * 0.216, () => k.turn(0, a, 0, () => k.turn(-9, 0, 0, () => coin(k, r))));
  }
  for (const a of [150, 210]) k.turn(0, a, 0, () => k.at(0, 0.292, 0.17, () => k.turn(-26, 0, 0, () => coin(k, 0.026))));
  k.lathe([[0.108, 0.374], [0.122, 0.386], [0.104, 0.41]], 24, { m: "trim" });
}
/** Sleeves as wide as they are long, lined with white, and small rosy hands. */
function sleeves(k: Kit) {
  for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    k.at(s * 0.108, 0.352, 0, () => toward(k, [s * 0.1, -0.185, 0.03], () => {
      k.lathe([[0, -0.04], [0.036, -0.033], [0.054, -0.008], [0.06, 0.05], [0.086, 0.138]], 24, { m: "robe" });
      k.lathe([[0.0785, 0.112], [0.0905, 0.142], [0.093, 0.154]], 24, { m: "trim" });
      k.lathe([[0.076, 0.105], [0.083, 0.11], [0.081, 0.12]], 24, { m: "gold" });
      k.lathe([[0.091, 0.15], [0.0985, 0.156], [0.097, 0.165], [0.086, 0.166]], 24, { m: "gold" });
      k.lathe([[0.089, 0.163], [0.074, 0.166], [0.05, 0.13], [0.03, 0.12]], 20, { m: "beard" });
    }));
    k.at(s * 0.2, 0.186, 0.027, () => toward(k, [s * 0.05, -0.19, 0.035], () => k.scale(1, 1, 0.86, () => k.lathe([[0.034, 0], [0.05, 0.022], [0.057, 0.05], [0.05, 0.082], [0.03, 0.101], [0, 0.107]], 16, { m: "skin" }))));
    k.tube(flowing([[s * 0.196, 0.158, 0.05], [s * 0.176, 0.144, 0.077], [s * 0.166, 0.122, 0.085]], 2), 0.022, { m: "skin", sides: 8, r2: 0.019, soft: true });
  });
}
/** 龍頭拐杖: a staff out of one crooked root, whose upper end has always looked like a dragon; the carver only helped. A gourd and a string of coins hang from it. */
const staff = (k: Kit) => held(k, -1, () => {
  const way = flowing([[-0.258, 0.004, 0.11], [-0.24, 0.13, 0.095], [-0.272, 0.27, 0.105], [-0.35, 0.42, 0.1], [-0.355, 0.58, 0.11], [-0.405, 0.74, 0.095], [-0.392, 0.9, 0.1], [-0.42, 1.0, 0.11]], 4);
  k.tube(way, 0.0215, { m: "wood", sides: 9, r2: 0.031 });
  k.at(-0.258, 0, 0.11, () => k.lathe([[0, 0], [0.026, 0.002], [0.028, 0.03], [0.022, 0.036]], 12, { m: "gold" }));
  for (const [i, r] of [[9, 0.034], [14, 0.036], [19, 0.037], [24, 0.036]] as const) blob(k, way[i]!, [r, r * 0.72, r], "wood", 10);
  k.at(-0.42, 1.0, 0.11, () => k.turn(0, -34, 0, () => {
    k.lathe([[0.034, -0.03], [0.041, -0.022], [0.034, -0.01]], 14, { m: "gold" });
    k.tube(flowing([[0, -0.02, 0], [0, 0.05, -0.012], [0, 0.1, 0.02], [0, 0.112, 0.06]], 3), 0.036, { m: "wood", sides: 12, r2: 0.05, soft: true });
    // Snout, jaw and the pearl between them.
    k.at(0, 0.108, 0.1, () => k.scale(1.05, 0.72, 1.5, () => blob(k, [0, 0, 0], [0.036, 0.036, 0.036], "wood", 12)));
    k.at(0, 0.128, 0.142, () => k.pair(() => blob(k, [0.015, 0, 0], [0.016, 0.013, 0.014], "wood", 8)));
    k.tube([[0, 0.078, 0.06], [0, 0.066, 0.1], [0, 0.072, 0.134]], 0.024, { m: "wood", sides: 8, r2: 0.017, soft: true });
    blob(k, [0, 0.092, 0.125], [0.014, 0.014, 0.014], "red", 8);
    k.pair(() => {
      blob(k, [0.036, 0.142, 0.07], [0.0175, 0.0175, 0.0175], "beard", 10);
      blob(k, [0.041, 0.145, 0.083], [0.0085, 0.0095, 0.0085], "ink", 8);
      k.tube(flowing([[0.024, 0.146, 0.045], [0.046, 0.19, 0.01], [0.04, 0.215, -0.045], [0.062, 0.25, -0.068]], 3), 0.0135, { m: "gold", sides: 7, r2: 0.007, soft: true });
      k.tube(flowing([[0.03, 0.112, 0.14], [0.07, 0.122, 0.16], [0.085, 0.088, 0.18]], 3), 0.0062, { m: "gold", sides: 5, r2: 0.004, soft: true });
      for (const [y, l] of [[0.12, 0.066], [0.09, 0.07], [0.058, 0.06]] as const) k.tube(flowing([[0.03, y, 0.03], [0.055, y - 0.004, -0.005], [0.06, y + 0.012, -l]], 2), 0.017, { m: "gold", sides: 6, r2: 0.005, soft: true });
    });
  }));
  // 葫蘆 on a red cord.
  k.tube(flowing([[-0.405, 0.92, 0.1], [-0.448, 0.89, 0.135], [-0.458, 0.8, 0.14]], 3), 0.006, { m: "red", sides: 5 });
  k.at(-0.458, 0.66, 0.14, () => {
    k.lathe([[0, 0], [0.024, 0.003], [0.041, 0.016], [0.0475, 0.034], [0.043, 0.053], [0.029, 0.068], [0.022, 0.078], [0.027, 0.09], [0.0305, 0.104], [0.025, 0.119], [0.013, 0.13], [0.0085, 0.148], [0, 0.15]], 16, { m: "gourd" });
    k.lathe([[0.019, 0.07], [0.027, 0.078], [0.019, 0.087]], 14, { m: "red" });
    k.at(0, 0.004, 0, () => tassel(k, 0.06, "red"));
  });
});

/** Everything on his head that is white: whiskers from ear to ear, a beard down to the girdle in two tiers of heavy waves, a moustache, and brows as long as his patience. */
function whiskers(k: Kit) {
  const wave = (way: readonly V3[], r: number, r2: number, n = 3, sides = 9) => k.tube(flowing(way, n), r, { m: "beard", sides, r2, soft: true });
  // The lower tier runs together in a point that curls up.
  for (const [x, end] of [[-0.1, 0.27], [0.1, 0.27], [-0.054, 0.232], [0.054, 0.232]] as const) wave([[x * 0.7, 0.455, 0.13], [x * 1.16, 0.36, 0.25 - Math.abs(x) * 0.4], [x * 1.02, 0.29, 0.262 - Math.abs(x) * 0.4], [x * 0.7, end, 0.262 - Math.abs(x) * 0.2]], 0.068, 0.03);
  wave([[0, 0.44, 0.2], [0.006, 0.34, 0.262], [-0.01, 0.255, 0.268], [0, 0.222, 0.262], [0.026, 0.2, 0.278]], 0.07, 0.026, 3);
  wave([[-0.03, 0.452, 0.2], [-0.036, 0.39, 0.274], [-0.03, 0.32, 0.302], [-0.012, 0.285, 0.303]], 0.05, 0.016);
  wave([[0.032, 0.452, 0.2], [0.04, 0.4, 0.276], [0.036, 0.35, 0.3], [0.052, 0.31, 0.3]], 0.048, 0.016);
  k.pair(() => {
    // The upper one follows the jaw up to the ears, every wave turned outwards at its end.
    for (const [a, y, x, end, r] of [[32, 0.437, 0.1, 0.345, 0.054], [54, 0.452, 0.165, 0.37, 0.056]] as const) {
      const t = (a * Math.PI) / 180, d = skull(y) - 0.04, p: V3 = [Math.sin(t) * d, y, Math.cos(t) * d];
      wave([p, [(p[0] + x) / 2 + 0.012, (y + end) / 2 + 0.016, (p[2] + 0.27 - x * 0.5) / 2 + 0.03], [x + 0.004, end + 0.01, 0.294 - x * 0.62], [x + 0.034, end - 0.004, 0.296 - x * 0.62]], r, 0.026);
    }
    lock(k, 80, 0.79, 76, 0.51, 0.05, { m: "beard", tip: 0.8, out: -0.006 });
    lock(k, 90, 0.8, 80, 0.44, 0.06, { m: "beard", tip: 0.5, out: -0.012 });
    // The moustache parts under the nose and runs out into two curls; the smile stays free.
    const at = (a: number, y: number, out: number): V3 => { const t = (a * Math.PI) / 180, d = skull(y) + out; return [Math.sin(t) * d, y, Math.cos(t) * d]; };
    wave([at(1, 0.553, -0.003), at(9, 0.55, 0.008), at(20, 0.522, 0.018), at(30, 0.484, 0.03), at(38, 0.481, 0.05), at(41, 0.503, 0.058)], 0.024, 0.009, 3, 8);
    // 長壽眉: a cushion of wool, and one long tip that hangs down past the eye.
    wave([at(49, 0.65, 0.042), at(46, 0.686, 0.026), at(39, 0.732, 0.014), at(29, 0.757, 0.008), at(18, 0.755, 0.003), at(11, 0.738, -0.002)], 0.006, 0.034, 3, 9);
    // Ears whose lobes promise a long life.
    k.at(0.262, 0.61, 0.012, () => (blob(k, [0, 0.012, 0], [0.036, 0.058, 0.044], "skin", 14), blob(k, [0.006, -0.054, 0.008], [0.029, 0.038, 0.031], "skin", 12)));
  });
  const edge = (y: number, out: number): V2 => [skull(y) + out, y];
  k.lathe([edge(0.47, -0.012), edge(0.49, 0.016), edge(0.58, 0.028), edge(0.69, 0.026), edge(0.8, 0.02)], 22, { m: "beard", from: 88, span: 184 });
  for (const a of [108, 144, 180, 216, 252]) lock(k, a, 0.82, a + (a - 180) * 0.05, a % 72 ? 0.425 : 0.44, 0.088, { m: "beard", tip: 0.42, out: -0.05, lift: 0.006 });
}
/** 員外帽: a soft square cap of yellow silk with a rolled brim, a stone of jade, a wing on either side and a high flap behind. */
const cap = (k: Kit) => worn(k, () => {
  // Round where it sits, and squarer the higher it gets.
  const seg = 36, rows: [number, number, number][] = [[0.272, 0.0, 0], [0.284, 0.05, 0.05], [0.292, 0.11, 0.12], [0.288, 0.158, 0.16], [0.262, 0.184, 0.16], [0.18, 0.2, 0.1]];
  k.lathe(rows.map(([r, y]): V2 => [r, y]), seg, { m: "hat" });
  k.lathe([[0.182, 0.199], [0.1, 0.212], [0, 0.216]], 28, { m: "hat" });
  k.lathe([[0.266, -0.034], [0.29, -0.032], [0.304, -0.014], [0.304, 0.012], [0.29, 0.03], [0.27, 0.034]], seg, { m: "trim" });
  for (const y of [-0.034, 0.026]) k.lathe([[0.284, y - 0.004], [0.299, y + 0.002], [0.296, y + 0.011], [0.28, y + 0.014]], seg, { m: "gold" });
  k.around(16, 0.304, (i) => i && k.at(0, -0.001, 0, () => pad(k, 0.0125, 0.0125, 0.01, i % 2 ? "jade" : "pearl", 9)));
  // Ribs of gold cord run up to the button.
  k.around(6, 0, () => k.tube(rows.slice(1).map(([r, y]): V3 => [0, y + 0.001, r + 0.001]).concat([[0, 0.214, 0.09], [0, 0.218, 0]]), 0.0072, { m: "gold", sides: 4 }), 30);
  k.at(0, 0.21, 0, () => (k.lathe([[0.05, 0], [0.044, 0.014], [0.02, 0.022]], 18, { m: "gold" }), blob(k, [0, 0.044, 0], [0.032, 0.032, 0.032], "red", 14)));
  // The stone in front, between two clouds.
  k.at(0, 0.1, 0.291, () => k.turn(-4, 0, 0, () => {
    k.at(0, -0.058, 0.004, () => k.tube(petal(0.062, 0.138, 26), 0.0105, { m: "gold", sides: 6, closed: true }));
    k.at(0, 0.004, 0.004, () => k.scale(1, 1.16, 1, () => stone(k, 0.036, "jade", 24)));
    k.pair(() => k.at(0.062, -0.052, -0.006, () => k.turn(0, 14, 0, () => curl(k, 0.082, 0.0095))));
  }));
  const leaf = (w: number, h: number, r: number, n: number) => {
    k.prism(petal(w, h, n).map(([x, y]): V2 => [x, y]), 0.03, { m: "hat", b: 0.008 });
    k.tube(petal(w, h, n), r, { m: "gold", sides: 6, closed: true });
  };
  k.at(0, 0, -0.318, () => k.turn(6, 0, 0, () => (leaf(0.17, 0.34, 0.014, 26), k.at(0, 0.17, 0, () => { for (const y of [0, 180]) k.turn(0, y, 0, () => k.at(0, 0, 0.014, () => coin(k, 0.05, "gold", "trim", 20))); }))));
  k.pair(() => k.at(0.284, 0.058, -0.02, () => k.turn(0, 0, -62, () => {
    k.at(0, -0.01, 0, () => leaf(0.05, 0.158, 0.0105, 18));
    k.at(0, 0.075, 0.014, () => pad(k, 0.019, 0.019, 0.011, "red", 12));
  })));
}, 12);

export const god = model({
  face: { c: "#ffdcc8", t: T.plaster, r: 0.32, s: DYE.royal }, skin: { c: "#ffcfb8", t: T.plaster, r: 0.4, s: DYE.none }, beard: cloth("#fffaf2"), gold: { c: "#ffc93c", t: T.metal, r: 0.27, m: 0.55 }, pearl: toy("#fffaf0", 0.18),
  robe: toy("#eb9a1e", 0.55), trim: toy("#8a3a12", 0.5), hat: toy("#ffc01f", 0.5), red: toy("#e8281e", 0.35), jade: toy("#1fbf7a", 0.14), blue: toy("#33407e", 0.4), wood: { c: "#8a5426", t: T.canvas, r: 0.45, s: DYE.none }, gourd: toy("#e2a24a", 0.3), ink: toy("#1c1214", 0.15),
}, (k) => {
  boots(k);
  robe(k);
  sleeves(k);
  staff(k);
  held(k, 1, () => k.at(0.232, 0.168, 0.1, () => k.turn(0, 14, 10, () => ingot(k, 0.108, "gold", 14))));
  k.moving("head", () => k.at(0, 0.4 * (1 - GROWN), 0, () => k.scale(GROWN, GROWN, GROWN, () => {
    k.lathe(Array.from({ length: 14 }, (_, i): V2 => { const y = 0.4005 + 0.4 * (1 - Math.cos((i / 13) * Math.PI * 0.5)); return [skull(y), y]; }), 32, { m: "face" });
    whiskers(k);
    cap(k);
  })));
});
