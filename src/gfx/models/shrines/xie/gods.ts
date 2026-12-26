/** 七爺八爺: two friends who walk the streets at night, one as tall as a chimney and one as round as a drum. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, V2, V3 } from "@leeabc/engine/kit";
import { blob, cloth, DYE, held, lock, model, onHead, shine, skull, toward, toy, worn } from "../../chibi.ts";
import type { Doll } from "../../chibi.ts";
import { boots, flap, flowing, GROWN, pad, ribbon, stone, tassel } from "../../prince.ts";
import { script } from "../../street.ts";

/** Where the middle of a mitten is while nothing happens. */
const FIST: V3 = [0.214, 0.135, 0.045];

// ---- what both of them wear ----

/** 祥雲: a small cloud facing +z, three puffs on a long foot, with the wind curled up in the largest. */
function cloud(k: Kit, s: number, m: string, wind: string) {
  for (const [x, y, r] of [[-0.62, 0.02, 0.5], [0.08, 0.3, 0.68], [0.72, 0, 0.46]] as const) k.at(x * s, y * s, r * s * 0.04, () => pad(k, r * s, r * s, s * 0.26, m, 9));
  k.at(0.05 * s, -0.3 * s, 0, () => pad(k, s * 1.25, s * 0.24, s * 0.2, m, 8));
  k.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = -1.2 + i * 0.8, q = 0.46 * s * (1 - i * 0.09); return [0.08 * s + Math.cos(a) * q, 0.26 * s + Math.sin(a) * q, s * (0.13 + i * 0.02)]; }), s * 0.065, { m: wind, sides: 4 });
}
/** Sleeves with a broad cuff, and white or dark mittens. */
function arms(k: Kit, m: string, cuff: string, hand: string, wide: number) {
  for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    k.at(s * 0.108, 0.352, 0, () => toward(k, [s * 0.1, -0.185, 0.03], () => {
      k.lathe([[0, -0.036], [0.036, -0.03], [0.053, -0.006], [0.056, 0.05], [wide * 0.92, 0.128]], 20, { m });
      k.lathe([[wide * 0.9, 0.112], [wide, 0.12], [wide * 1.03, 0.15], [wide * 0.98, 0.168], [wide * 0.8, 0.17], [0.04, 0.13]], 20, { m: cuff });
      for (const y of [0.115, 0.16]) k.at(0, y, 0, () => k.hoop(wide * (y > 0.13 ? 1.01 : 0.97), 0.0075, { m: "gold", seg: 16, sides: 4 }));
    }));
    k.at(s * 0.2, 0.186, 0.027, () => toward(k, [s * 0.05, -0.19, 0.035], () => k.scale(1, 1, 0.86, () => k.lathe([[0.036, 0], [0.05, 0.022], [0.057, 0.05], [0.05, 0.082], [0.03, 0.101], [0, 0.107]], 16, { m: hand }))));
    k.tube(flowing([[s * 0.196, 0.158, 0.05], [s * 0.176, 0.144, 0.077], [s * 0.166, 0.122, 0.085]], 2), 0.022, { m: hand, sides: 8, r2: 0.019, soft: true });
  });
}
/** 鹹光餅: the string of round biscuits about their necks. Children who are given one of them will grow up safe and sound. */
function biscuits(k: Kit, girth: (y: number) => number) {
  const n = 9, at = (i: number) => { const a = (i / (n - 1) - 0.5) * 168, y = 0.292 + 0.078 * Math.abs((i / (n - 1) - 0.5) * 2) ** 1.8; return [a, y] as const; };
  k.tube(Array.from({ length: 17 }, (_, i): V3 => { const [a, y] = at(i / 2), t = (a * Math.PI) / 180, r = girth(y) + 0.012; return [Math.sin(t) * r, y, Math.cos(t) * r]; }), 0.008, { m: "red", sides: 5 });
  for (let i = 0; i < n; i++) { const [a, y] = at(i); k.turn(0, a, 0, () => k.at(0, y, girth(y) + 0.012, () => k.turn(-20, 0, 0, () => {
    k.turn(90, 0, 0, () => k.lathe([[0.024, -0.006], [0.031, 0.002], [0.029, 0.012], [0.018, 0.018], [0.0085, 0.012]], 12, { m: "biscuit" }));
    pad(k, 0.0095, 0.0095, 0.014, "red", 7);
  }))); }
}
/** 高錢: strips of golden paper, cut so that they swing like chains. They hang from the origin. */
function paper(k: Kit, l: number) {
  const n = 5, h = l / n;
  for (let i = 0; i < n; i++) k.at(i % 2 ? 0.008 : -0.008, -h * (i + 1), 0, () => k.box(0.052 - i * 0.003, h * 1.02, 0.009, { m: i % 2 ? "paper" : "gold", b: 0.003 }));
}
/** Wool on a spring. */
function wool(k: Kit, at: V3, d: V3, r: number, m: string) {
  k.at(...at, () => toward(k, d, () => {
    k.tube(Array.from({ length: 9 }, (_, i): V3 => [Math.cos(i * 1.5) * 0.011, i * 0.0055, Math.sin(i * 1.5) * 0.011]), 0.0048, { m: "gold", sides: 3 });
    blob(k, [0, 0.036 + r, 0], [r, r, r], m, 12);
  }));
}
/** The head both share with the Prince, and what each wears on it. */
const crowned = (k: Kit, f: () => void) => k.moving("head", () => k.at(0, 0.4 * (1 - GROWN), 0, () => k.scale(GROWN, GROWN, GROWN, () => {
  k.lathe(Array.from({ length: 14 }, (_, i): V2 => { const y = 0.4005 + 0.4 * (1 - Math.cos((i / 13) * Math.PI * 0.5)); return [skull(y), y]; }), 32, { m: "face" });
  k.pair(() => k.at(0.257, 0.615, 0.004, () => k.scale(0.032, 0.05, 0.038, () => k.at(0, -1, 0, () => k.ball(1, 10, { m: "face" })))));
  f();
})));
/** Hair close to the head, down to the nape. */
function cap(k: Kit, low: number) {
  const edge = (y: number, out: number): V2 => [skull(y) + out, y];
  k.lathe([edge(0.765, -0.004), edge(0.78, 0.014), edge(0.85, 0.02)], 32, { m: "hair" });
  k.lathe([edge(low, -0.012), edge(low + 0.02, 0.016), edge(0.6, 0.027), edge(0.7, 0.026), edge(0.8, 0.02)], 24, { m: "hair", from: 68, span: 224 });
}

const SHARED: Record<string, Mat> = { hair: cloth("#23203c", DYE.lacquer), gold: { c: "#ffc93c", t: T.metal, r: 0.27, m: 0.55 }, pearl: toy("#fffaf0", 0.18), red: toy("#f03a34", 0.45), biscuit: { c: "#e2a04c", t: T.plaster, r: 0.6, s: 1 }, paper: toy("#ffd75a", 0.6) };

// ---- 七爺 謝必安 ----

/** Half the width of his gown at a height. */
const slim = (y: number) => (y > 0.33 ? 0.128 - (y - 0.33) * 0.62 : 0.155 - (y - 0.24) * 0.3);

/** A fan of seven white feathers whose tips the night has dyed blue. It stands on the origin. */
function feathers(k: Kit) {
  k.lathe([[0, -0.085], [0.014, -0.08], [0.011, -0.02], [0.013, 0.06]], 8, { m: "gold" });
  k.at(0, -0.085, 0, () => tassel(k, 0.085, "red"));
  for (const [i, a] of [-66, -44, -22, 0, 22, 44, 66].entries()) k.turn(0, 0, a, () => k.at(0, 0.055, (i % 2) * 0.009 - 0.0045, () => {
    const h = 0.225 - Math.abs(a) * 0.0007;
    k.scale(1, 1, 0.3, () => {
      k.lathe([[0.012, 0], [0.03, h * 0.35], [0.044, h * 0.68], [0.034, h * 0.9], [0, h]], 10, { m: "white" });
      k.lathe([[0.046, h * 0.66], [0.0465, h * 0.72], [0.0365, h * 0.91], [0.016, h * 0.99], [0, h + 0.004]], 10, { m: "moon" });
    });
    k.tube([[0, 0, 0.011], [0, h * 0.62, 0.014]], 0.0038, { m: "gold", sides: 4 });
  }));
  k.at(0, 0.06, 0.012, () => stone(k, 0.026, "red", 14));
}

export const xie: Doll = model({
  ...SHARED, face: { c: "#fbf8ff", t: T.plaster, r: 0.32, s: DYE.royal }, white: toy("#f6f5ff", 0.55), moon: toy("#8db6ee", 0.42), deep: toy("#26398f", 0.4), blue: toy("#3a55b8", 0.4), silver: { c: "#d5e2ff", t: T.metal, r: 0.3, m: 0.45 },
  sash: toy("#6f9ae6", 0.4), tongue: toy("#ff5b78", 0.25), glove: toy("#ffffff", 0.45), night: toy("#1f2a6b", 0.35), letters: shine("#ffc445", 1.1), lamp: shine("#8fd0ff", 1.3),
}, (k) => {
  boots(k);
  // A gown that falls straight to his boots, a hem like the sea under the moon, and clouds that drift round it.
  k.lathe([[0.19, 0.075], [0.186, 0.12], [0.168, 0.19], [0.156, 0.24], [0.128, 0.33], [0.082, 0.402]], 32, { m: "white" });
  k.lathe([[0.18, 0.066], [0.2, 0.07], [0.199, 0.11], [0.186, 0.118]], 32, { m: "moon" });
  for (const y of [0.07, 0.112]) k.at(0, y, 0, () => k.hoop(y > 0.1 ? 0.194 : 0.198, 0.0075, { m: "gold", seg: 28, sides: 4 }));
  for (const [a, y, s] of [[42, 0.165, 0.036], [-42, 0.158, 0.04], [100, 0.17, 0.04], [-104, 0.165, 0.036], [152, 0.16, 0.04], [-154, 0.17, 0.038]] as const) k.turn(0, a, 0, () => k.at(0, y, 0.171, () => k.turn(-12, 0, 0, () => cloud(k, s, "moon", "silver"))));
  // The long panel in front, and the girdle with a stone that keeps a little moonlight.
  k.at(0, 0.24, 0.158, () => k.turn(-9, 0, 0, () => flap(k, 0.056, 0.168, "deep", 20, () => k.at(0, 0.012, -0.002, () => cloud(k, 0.027, "white", "silver")))));
  k.lathe([[0.158, 0.222], [0.169, 0.228], [0.167, 0.258], [0.154, 0.264]], 28, { m: "deep" });
  for (const y of [0.225, 0.261]) k.at(0, y, 0, () => k.hoop(0.161, 0.0065, { m: "gold", seg: 28, sides: 5 }));
  k.at(0, 0.243, 0.17, () => stone(k, 0.028, "lamp", 20));
  // Collars crossed over the chest.
  for (const [m, d] of [["deep", 0], ["moon", 0.02]] as const) k.pair(() => k.tube([[52, 0.4], [44, 0.36], [22, 0.312], [2, 0.274]].map(([a, y]): V3 => { const t = (a! * Math.PI) / 180, r = slim(y!) + 0.002; return [Math.sin(t) * r - d * 0.5, y! + d, Math.cos(t) * r]; }), 0.018, { m, sides: 7 }));
  k.lathe([[0.1, 0.386], [0.108, 0.396], [0.092, 0.412]], 22, { m: "deep" });
  biscuits(k, slim);
  arms(k, "white", "moon", "glove", 0.084);
  held(k, 1, () => k.at(...FIST, () => k.turn(0, -8, -30, () => feathers(k))));
  // A bow at the back, whose ends the wind will not leave alone.
  k.at(0, 0.27, -0.165, () => (k.turn(0, 180, 0, () => stone(k, 0.03, "lamp", 14)), k.pair(() => k.turn(0, 0, -76, () => k.scale(1, 1, 0.5, () => k.lathe([[0.016, 0.01], [0.05, 0.055], [0.053, 0.085], [0.036, 0.104], [0, 0.11]], 16, { m: "sash" }))))));
  ribbon(k, [[0.04, 0.26, -0.19], [0.17, 0.3, -0.22], [0.29, 0.23, -0.22], [0.33, 0.12, -0.21], [0.43, 0.08, -0.22]], 0.03, 0.044, 3);
  ribbon(k, [[-0.04, 0.26, -0.19], [-0.17, 0.27, -0.22], [-0.27, 0.17, -0.22], [-0.36, 0.13, -0.21], [-0.44, 0.19, -0.22]], 0.03, 0.044, 3);

  crowned(k, () => {
    cap(k, 0.5);
    // Hair parted in the middle, and long locks before and behind the ears.
    k.pair(() => {
      lock(k, 2, 0.86, 30, 0.775, 0.045, { tip: 0.5, out: -0.012 });
      lock(k, 14, 0.87, 56, 0.72, 0.055, { tip: 0.45, out: -0.012 });
      lock(k, 48, 0.85, 72, 0.66, 0.055, { tip: 0.6, out: -0.008 });
      k.tube(flowing([[0.262, 0.7, 0.075], [0.283, 0.6, 0.085], [0.266, 0.5, 0.1], [0.262, 0.42, 0.12], [0.286, 0.37, 0.125]], 3), 0.034, { m: "hair", sides: 8, r2: 0.012, soft: true });
      k.at(0.266, 0.49, 0.102, () => k.hoop(0.031, 0.011, { m: "gold", seg: 12, sides: 5 }));
    });
    for (const a of [-72, -44, -15, 15, 44, 72]) { const t = ((180 + a) * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t); k.tube(flowing([[s * 0.21, 0.74, c * 0.21], [s * 0.245, 0.58, c * 0.245], [s * 0.225, 0.44, c * 0.225], [s * 0.235, 0.33 + Math.abs(a) * 0.0008, c * 0.255]], 2), 0.092, { m: "hair", sides: 8, r2: 0.05, soft: true }); }
    // His tongue: he has stuck it out at a child, who laughed.
    k.at(0, 0.499, 0.235, () => k.turn(4, 0, 0, () => {
      k.scale(1, 1, 0.42, () => k.tube([[0, 0.006, -0.05], [0, -0.002, 0], [0, -0.02, 0.018], [0, -0.038, 0.018]], 0.0265, { m: "tongue", sides: 12, r2: 0.03, soft: true }));
    }));
    worn(k, () => {
      const wide = (y: number) => 0.262 - y * 0.125;
      k.lathe([[wide(0), 0], ...[0.14, 0.3, 0.45, 0.58].map((y): V2 => [wide(y), y]), [0.174, 0.625], [0.144, 0.657], [0.082, 0.676], [0, 0.682]], 40, { m: "white" });
      // A rolled brim with a band of night above it.
      k.lathe([[0.262, -0.03], [0.288, -0.026], [0.299, -0.006], [0.292, 0.014], [0.266, 0.022]], 34, { m: "moon" });
      k.lathe([[wide(0.02) + 0.008, 0.018], [wide(0.07) + 0.008, 0.07]], 32, { m: "deep" });
      for (const y of [0.022, 0.072]) k.at(0, y, 0, () => k.hoop(wide(y) + 0.009, 0.0085, { m: "gold", seg: 28, sides: 4 }));
      k.around(12, wide(0.045) + 0.008, (i) => i && k.at(0, 0.045, 0, () => pad(k, 0.0135, 0.0135, 0.012, i % 2 ? "silver" : "lamp", 8)));
      // 一見大吉: whoever sees him once will have great luck.
      k.at(0, 0.105, wide(0.105) - 0.004, () => k.turn(-7.1, 0, 0, () => {
        k.box(0.154, 0.522, 0.036, { m: "gold", b: 0.016 });
        k.at(0, 0.013, 0.006, () => k.box(0.13, 0.496, 0.036, { m: "night", b: 0.012 }));
        k.at(0, 0.261, 0.027, () => script(k, "一見大吉", 0.102, "letters", { down: true, gap: 1.16, bold: 0.13 }));
      }));
      k.at(0, 0.052, wide(0.05) + 0.022, () => k.turn(-4, 0, 0, () => cloud(k, 0.062, "white", "silver")));
      k.at(0, 0.062, wide(0.05) + 0.045, () => stone(k, 0.02, "red", 14));
      // Clouds climb up its sides; wool nods on springs above them.
      k.pair(() => {
        for (const [a, y, s] of [[62, 0.2, 0.052], [94, 0.4, 0.046], [58, 0.5, 0.036], [140, 0.2, 0.05], [150, 0.46, 0.042]] as const) k.turn(0, a, 0, () => k.at(0, y, wide(y), () => k.turn(-7.1, 0, 0, () => cloud(k, s, "moon", "silver"))));
        wool(k, [0.226, 0.24, 0.05], [1, 0.75, 0.15], 0.04, "red");
        wool(k, [0.192, 0.52, 0.02], [0.8, 0.9, 0.1], 0.034, "moon");
        k.at(0.292, 0.0, 0.0, () => {
          k.turn(0, 90, 0, () => stone(k, 0.026, "lamp", 14));
          k.at(0.014, -0.03, 0, () => k.turn(0, 74, 0, () => paper(k, 0.27)));
          k.at(0.018, -0.3, 0, () => tassel(k, 0.07, "red"));
        });
      });
      wool(k, [0, 0.672, 0], [0, 1, 0], 0.046, "red");
    }, 8);
  });
});

// ---- 八爺 范無救 ----

/** Half the width of his gown at a height. */
const stout = (y: number) => (y > 0.3 ? 0.182 - (y - 0.3) * 1.02 : 0.205 - Math.max(0, y - 0.2) * 0.23);

export const fan: Doll = model({
  ...SHARED, face: { c: "#435a9e", t: T.plaster, r: 0.32, s: DYE.royal }, black: toy("#20263f", 0.4), blue: toy("#20263f", 0.4), crimson: toy("#c4202c", 0.45), sash: toy("#e8323a", 0.4), jade: toy("#21a884", 0.4), white: toy("#fff6e8", 0.5), glove: toy("#5c76ba", 0.4), lamp: shine("#ffb84a", 1.7), night: toy("#5a1420", 0.4), letters: shine("#ffc445", 1.1),
}, (k) => {
  boots(k);
  k.lathe([[0.17, 0.115], [0.176, 0.13], [0.16, 0.2]], 26, { m: "crimson" });
  k.scale(1, 1, 1.08, () => {
    k.lathe([[0.18, 0.112], [0.202, 0.122], [0.209, 0.16], [0.205, 0.2], [0.182, 0.3], [0.14, 0.35], [0.082, 0.402]], 32, { m: "black" });
    k.at(0, 0.124, 0, () => k.hoop(0.202, 0.011, { m: "gold", seg: 32, sides: 6 }));
    k.lathe([[0.2, 0.196], [0.216, 0.201], [0.213, 0.238], [0.196, 0.243]], 30, { m: "crimson" });
    for (const y of [0.199, 0.24]) k.at(0, y, 0, () => k.hoop(0.208, 0.0075, { m: "gold", seg: 30, sides: 5 }));
  });
  // Petals of an armour under the belt, and the coin on his belly that children rub for luck.
  for (const [a, m] of [[-62, "jade"], [-32, "crimson"], [32, "crimson"], [62, "jade"], [110, "crimson"], [145, "jade"], [180, "crimson"], [-145, "jade"], [-110, "crimson"]] as const) k.turn(0, a, 0, () => k.at(0, 0.2, 0.208 + 0.016 * Math.cos((a * Math.PI) / 180) ** 2, () => k.turn(-10, 0, 0, () => flap(k, 0.052, 0.094, m, Math.abs(a) < 90 ? 16 : 10, () => pad(k, 0.015, 0.015, 0.012, "pearl", 8)))));
  k.at(0, 0.203, 0.226, () => k.turn(-6, 0, 0, () => flap(k, 0.058, 0.116, "crimson", 18, () => stone(k, 0.018, "lamp"))));
  k.at(0, 0.222, 0.232, () => stone(k, 0.036, "lamp", 20));
  k.lathe([[0.1, 0.384], [0.112, 0.395], [0.094, 0.412]], 22, { m: "gold" });
  k.pair(() => k.tube([[50, 0.392], [42, 0.35], [20, 0.29], [4, 0.252]].map(([a, y]): V3 => { const t = (a! * Math.PI) / 180, r = stout(y!) + 0.002; return [Math.sin(t) * r, y!, Math.cos(t) * r * 1.08]; }), 0.017, { m: "gold", sides: 7 }));
  k.scale(1, 1, 1.07, () => biscuits(k, stout));
  arms(k, "black", "crimson", "glove", 0.086);
  // 善惡分明: the tablet on which good and evil are told apart. So far there has mostly been good to write down.
  held(k, -1, () => k.at(-FIST[0], FIST[1], FIST[2] + 0.02, () => k.turn(0, 6, 25, () => {
    k.lathe([[0, -0.09], [0.018, -0.084], [0.014, -0.05], [0.014, 0.07]], 8, { m: "crimson" });
    k.at(0, -0.088, 0, () => tassel(k, 0.07, "red"));
    k.at(0, 0.075, 0, () => {
      k.box(0.25, 0.262, 0.036, { m: "gold", b: 0.016 });
      k.at(0, 0.015, 0, () => k.box(0.218, 0.232, 0.05, { m: "night", b: 0.012 }));
      // A little roof, and a pearl on it.
      k.at(0, 0.255, 0, () => k.prism([[-0.145, 0.014], [-0.12, -0.002], [0.12, -0.002], [0.145, 0.014], [0.06, 0.046], [0, 0.058], [-0.06, 0.046]], 0.05, { m: "gold", b: 0.012 }));
      wool(k, [0, 0.3, 0], [0, 1, 0], 0.024, "red");
      for (const [i, c] of [..."善惡分明"].entries()) k.at(i < 2 ? 0.054 : -0.054, i % 2 ? 0.078 : 0.184, 0.0275, () => script(k, c, 0.092, "letters", { bold: 0.1 }));
    });
  })));
  k.at(0, 0.3, -0.19, () => (k.turn(0, 180, 0, () => stone(k, 0.034, "lamp", 14)), k.pair(() => k.turn(0, 0, -80, () => k.scale(1, 1, 0.5, () => k.lathe([[0.016, 0.01], [0.055, 0.055], [0.06, 0.09], [0.04, 0.112], [0, 0.12]], 16, { m: "sash" }))))));
  ribbon(k, [[0.04, 0.29, -0.21], [0.15, 0.24, -0.25], [0.24, 0.16, -0.25], [0.36, 0.14, -0.24], [0.44, 0.2, -0.24]], 0.032, 0.046);
  ribbon(k, [[-0.04, 0.29, -0.21], [-0.13, 0.2, -0.25], [-0.24, 0.12, -0.25], [-0.34, 0.14, -0.24], [-0.43, 0.09, -0.24]], 0.032, 0.046);

  crowned(k, () => {
    cap(k, 0.52);
    // Curls that no comb has ever got the better of.
    k.pair(() => { for (const [a, y, r] of [[78, 0.72, 0.056], [84, 0.62, 0.062], [92, 0.52, 0.058], [108, 0.66, 0.07], [118, 0.55, 0.068], [140, 0.63, 0.074], [148, 0.51, 0.07], [168, 0.58, 0.074]] as const) onHead(k, a, y, 0.012, () => blob(k, [0, 0, 0], [r, r, r * 0.85], "hair", 10)); });
    worn(k, () => {
      k.lathe([[0.262, -0.03], [0.29, -0.026], [0.302, -0.004], [0.294, 0.018], [0.262, 0.028]], 34, { m: "gold" });
      // 方帽: square, as he is himself.
      k.at(0, 0.0, 0, () => k.box(0.55, 0.19, 0.53, { m: "black", b: 0.055 }));
      k.at(0, 0.165, 0, () => k.box(0.61, 0.058, 0.59, { m: "gold", b: 0.024 }));
      k.at(0, 0.2, 0, () => k.box(0.56, 0.05, 0.54, { m: "crimson", b: 0.022 }));
      k.at(0, 0.246, 0, () => (k.lathe([[0.1, 0], [0.09, 0.016], [0.04, 0.03]], 18, { m: "gold" })));
      wool(k, [0, 0.27, 0], [0, 1, 0], 0.055, "red");
      for (const x of [0.25, -0.25]) for (const z of [0.24, -0.24]) wool(k, [x, 0.215, z], [x, 0.5, z], 0.034, z > 0 ? "jade" : "red");
      k.at(0, 0.03, 0.27, () => {
        k.box(0.27, 0.13, 0.03, { m: "gold", b: 0.013 });
        k.at(0, 0.013, 0.006, () => k.box(0.244, 0.104, 0.03, { m: "night", b: 0.008 }));
        k.at(0, 0.065, 0.0245, () => script(k, "太平", 0.09, "letters", { gap: 1.25, bold: 0.12 }));
      });
      k.pair(() => {
        k.at(0.2, 0.09, 0.268, () => stone(k, 0.02, "jade", 12));
        k.at(0.292, 0.005, 0.03, () => {
          k.turn(0, 90, 0, () => stone(k, 0.026, "lamp", 14));
          k.at(0.02, -0.03, 0, () => k.turn(0, 74, 0, () => paper(k, 0.2)));
          k.at(0.024, -0.23, 0, () => tassel(k, 0.07, "red"));
        });
      });
    }, 11);
  });
});
