/** What comes rolling in once word gets round that people are dancing: carts of sweets, a pool of goldfish, a table for the gods, a wall of lanterns. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { arc, bulbs, paints, script } from "../street.ts";

/** Wares are looked at from closer by than the square as a whole. */
const CLOSE = 1.6;
const enamel = (c: string, r = 0.2): Mat => ({ c, t: T.marble, r, s: 0.05 }), lit = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.25, g }), cloth = (c: string): Mat => ({ c, t: T.canvas, r: 0.85, s: 0.2 });

// ---- what all of them are made with ----

const ROUND: V2[] = [[0, -1], [0.59, -0.81], [0.95, -0.31], [0.95, 0.31], [0.59, 0.81], [0, 1]];
/** Something round about a middle: half its width, height and depth. */
const blob = (k: Kit, at: V3, r: V3, m: string, seg = 9) => k.at(at[0], at[1], at[2], () => k.scale(r[0], r[1], r[2], () => k.lathe(ROUND, seg, { m })));
/** A cushion that swells towards +z: half its width, half its height, how far it swells. */
const dab = (k: Kit, at: V3, r: V3, m: string, seg = 8) => k.at(at[0], at[1], at[2], () => k.scale(r[0], r[1], r[2], () => k.turn(90, 0, 0, () => k.lathe([[1, 0], [0.87, 0.5], [0.5, 0.87], [0, 1]], seg, { m }))));
/** A face on something good to eat, `w` between the eyes, looking along +z from the origin. */
function smile(k: Kit, w: number, ink = "ink", blush = "blush") {
  k.pair(() => {
    dab(k, [w / 2, 0, 0], [w * 0.15, w * 0.2, w * 0.1], ink, 8);
    dab(k, [w * 0.46, w * 0.07, w * 0.08], [w * 0.05, w * 0.06, w * 0.05], "white", 5);
    k.at(w * 0.77, -w * 0.24, -w * 0.15, () => k.turn(0, 38, 0, () => dab(k, [0, 0, 0], [w * 0.17, w * 0.11, w * 0.07], blush, 7)));
  });
  k.tube([[-w * 0.17, -w * 0.13, w * 0.04], [-w * 0.09, -w * 0.23, w * 0.06], [0, -w * 0.25, w * 0.07], [w * 0.09, -w * 0.23, w * 0.06], [w * 0.17, -w * 0.13, w * 0.04]], w * 0.042, { m: ink, sides: 4 });
}
/** A wheel with spokes that rolls along z. */
function wheel(k: Kit, r: number, m: string, rim = "iron") {
  k.turn(0, 0, 90, () => {
    k.hoop(r * 0.92, r * 0.085, { m: rim, seg: 18, sides: 5 });
    k.hoop(r * 0.78, r * 0.06, { m, seg: 16, sides: 3 });
    for (let i = 0; i < 4; i++) k.turn(0, i * 45, 0, () => k.tube([[0, 0, -r * 0.8], [0, 0, r * 0.8]], r * 0.05, { m, sides: 4 }));
    k.at(0, -r * 0.16, 0, () => k.lathe([[0, 0], [r * 0.12, 0], [r * 0.2, r * 0.08], [r * 0.2, r * 0.24], [r * 0.12, r * 0.32], [0, r * 0.32]], 8, { m: "gold" }));
  });
}
/** Half the width of a cart, the height of its counter, and its middle: whoever sells stands behind, and is seen over it. */
const X = 0.92, TOP = 0.6, Z = 0.12;
/** 推車: a chest of painted boards on two wheels, with a moulded counter, panels in front and a shaft to push. */
function chest(k: Kit, m: string, panel: string, trim: string, deep = 1) {
  k.at(0, 0.17, Z, () => k.box(X * 2 - 0.16, TOP - 0.22, deep, { m, b: 0.03 }));
  k.at(0, 0.13, Z, () => k.box(X * 2 - 0.08, 0.07, deep + 0.08, { m: trim, b: 0.02 }));
  k.at(0, TOP - 0.07, Z, () => k.box(X * 2 + 0.06, 0.07, deep + 0.16, { m: trim, b: 0.025 }));
  k.at(0, 0.24, Z + deep / 2, () => k.row(3, 1.12, () => {
    k.box(0.5, 0.25, 0.03, { m: panel, b: 0.012 });
    k.at(0, 0.125, 0.02, () => k.turn(0, 0, 45, () => k.at(0, -0.06, 0, () => k.box(0.12, 0.12, 0.02, { m: trim, b: 0.008 }))));
  }));
  k.pair(() => {
    k.at(X + 0.01, 0.27, Z - 0.12, () => wheel(k, 0.27, trim));
    k.at(X - 0.2, 0, Z + deep / 2 - 0.16, () => k.lathe([[0.03, 0], [0.045, 0.03], [0.035, 0.15]], 7, { m: "iron" }));
    k.tube([[X - 0.3, 0.42, Z - deep / 2], [X - 0.3, 0.47, Z - deep / 2 - 0.2]], 0.028, { m: trim, sides: 6, soft: true });
  });
}
/** Four posts, and between their tops a frame, from which things can hang. */
function posts(k: Kit, m: string, high: number, low = high, back = -0.4, front = 0.6) {
  k.pair(() => { for (const [z, h] of [[back, high], [front, low]] as const) k.at(X - 0.06, TOP, z, () => k.lathe([[0.042, 0], [0.042, 0.06], [0.027, 0.09], [0.027, h - TOP]], 8, { m })); });
}
/** An awning of `n` strips in two colours that bellies in the wind, from a height at the back to one in front, with a scalloped edge and bulbs along it. */
function awning(k: Kit, a: string, b: string, high: number, low: number, back: number, front: number, n = 9, wide = X * 2 + 0.3) {
  const w = wide / n, m = (i: number) => (i % 2 ? b : a), bend: V2[] = [0, 1, 2, 3].map((i) => { const t = i / 3; return [back + (front - back) * t, high + (low - high) * t ** 1.5]; });
  k.row(n, wide - w, (i) => {
    for (let j = 0; j < 3; j++) {
      const [z0, y0] = bend[j]!, [z1, y1] = bend[j + 1]!;
      k.at(0, y0, z0, () => k.turn((Math.atan2(y0 - y1, z1 - z0) * 180) / Math.PI, 0, 0, () => k.at(0, -0.015, Math.hypot(z1 - z0, y1 - y0) / 2, () => k.box(w, 0.03, Math.hypot(z1 - z0, y1 - y0) + 0.012, { m: m(i), b: 0 }))));
    }
    k.at(0, low - 0.075, front + 0.004, () => k.prism([[-w / 2, 0.085], ...arc(w / 2, 180, 360, 7, 0.8), [w / 2, 0.085]], 0.026, { m: m(i), b: 0 }));
  });
  bulbs(k, Array.from({ length: n - 1 }, (_, i): V3 => [-wide / 2 + w * (i + 1), low - 0.06, front + 0.05]), 0.036);
}
/** A great umbrella on the origin of its rim: gores in two colours, each ending in a scallop, and a knob on top. */
function parasol(k: Kit, r: number, h: number, a: string, b: string, n = 12) {
  for (let i = 0; i < n; i++) k.turn(0, (i * 360) / n, 0, () => {
    const m = i % 2 ? b : a, half = 180 / n;
    k.lathe([[r, 0], [r * 0.86, h * 0.3], [r * 0.6, h * 0.66], [r * 0.3, h * 0.91], [0.02, h]], 2, { m, from: -half, span: half * 2 });
    k.at(0, 0.012, r * Math.cos((half * Math.PI) / 180) + 0.006, () => k.turn(-6, 0, 0, () => k.prism(arc(r * Math.sin((half * Math.PI) / 180), 180, 360, 7, 0.62), 0.02, { m, b: 0 })));
  });
  k.at(0, h - 0.02, 0, () => k.ball(r * 0.055, 9, { m: "gold" }));
}
/** A board with a name on it, lit, leaning back a little so that it can be read from above. */
function board(k: Kit, text: string, h: number, m: string, frame: string, ink = "letters", down = false, bold = 0.1) {
  const long = text.length * h * 1.16 + h * 0.4, w = down ? h * 1.5 : long, t = down ? long : h * 1.44;
  k.box(w + 0.07, t + 0.07, 0.06, { m: frame, b: 0.025 });
  k.at(0, 0.035, 0.02, () => k.box(w, t, 0.05, { m, b: 0.015 }));
  k.at(0, 0.035 + t / 2, 0.05, () => script(k, text, h, ink, { gap: 1.16, bold, down }));
}
/** An egg about the origin that lies along z. */
const egg = (k: Kit, r: number, long: number, m: string, seg = 8, flat = 1) => k.scale(r, r * flat, long, () => k.turn(90, 0, 0, () => k.lathe(ROUND, seg, { m })));

const INK = { ink: enamel("#33201c", 0.25), blush: cloth("#ff8f86"), white: enamel("#fff8ea", 0.35) };

/** 烤香腸: sausages over glowing coals, strings of them under the awning, and the bowl of dice in which one may win a second. */
const cartSausage: Model = {
  scale: CLOSE,
  mats: { ...paints("gold", "bulb", "letters", "iron", "steel", "bamboo"), ...INK, a: cloth("#e4472e"), b: cloth("#fff0d2"), wood: { c: "#8f3a24", t: T.wood, r: 0.55, s: 0.3 }, panel: enamel("#f0b445"), sign: enamel("#8c1a14"), coal: lit("#ff5a14", 3.4), ember: lit("#ff9a2a", 4.4), ash: { c: "#3a2c2a", t: T.stone, r: 0.9, s: 0.4 }, meat: enamel("#d4683a", 0.2), char: enamel("#8c2a1a", 0.3), leek: enamel("#6fb544"), garlic: enamel("#fbf1de") },
  build(k) {
    chest(k, "wood", "panel", "gold");
    posts(k, "gold", 2.02, 1.72);
    awning(k, "a", "b", 2.08, 1.74, -0.52, 0.84);
    // The grill: a trough of iron, coals in it, and eight sausages side by side, scored so that they burst nicely.
    k.at(-0.2, TOP, 0.32, () => {
      k.box(1.08, 0.13, 0.46, { m: "iron", b: 0.03 });
      k.at(0, 0.11, 0, () => k.box(0.98, 0.03, 0.37, { m: "ash", b: 0 }));
      for (let i = 0; i < 22; i++) k.at(-0.43 + ((i * 0.618) % 1) * 0.86, 0.12, -0.14 + ((i * 0.37) % 1) * 0.28, () => k.scale(1, 0.62, 1, () => k.ball(0.045 + (i % 3) * 0.009, 6, { m: i % 4 === 3 ? "ash" : i % 3 ? "coal" : "ember" })));
      k.pair(() => k.at(0.5, 0.13, 0, () => k.box(0.03, 0.06, 0.46, { m: "steel", b: 0.008 })));
      for (const z of [-0.12, 0.12]) k.tube([[-0.52, 0.19, z], [0.52, 0.19, z]], 0.011, { m: "steel", sides: 4 });
      k.row(6, 0.8, (i) => k.at(0, 0.242, 0.01, () => k.turn(0, k.jitter(7), 0, () => {
        egg(k, 0.066, 0.205, "meat", 9);
        for (const z of [-0.07, 0, 0.07]) k.at(0, 0.058, z, () => k.turn(0, 58, 0, () => k.box(0.012, 0.01, 0.055, { m: "char", b: 0 })));
        if (i % 2) k.tube([[0, 0, 0.16], [0, 0.006, 0.31]], 0.009, { m: "bamboo", sides: 4 });
      })));
    });
    // Eighteen wins: three dice in a china bowl.
    k.at(0.66, TOP, 0.4, () => {
      k.lathe([[0.07, 0], [0.075, 0.02], [0.15, 0.09], [0.165, 0.13], [0.15, 0.13], [0.12, 0.075], [0, 0.05]], 16, { m: "white" });
      k.lathe([[0.158, 0.098], [0.166, 0.118]], 16, { m: "sign" });
      for (const [x, z, y] of [[-0.045, 0.03, 0], [0.05, 0.02, 20], [0.0, -0.05, 50]] as const) k.at(x, 0.06, z, () => k.turn(0, y, 8, () => { k.box(0.07, 0.07, 0.07, { m: "garlic", b: 0.014 }); k.at(0, 0.07, 0, () => k.turn(-90, 0, 0, () => dab(k, [0, 0, -0.001], [0.016, 0.016, 0.006], "meat", 6))); }));
    });
    // Garlic and leek to go with it, and sauce.
    k.at(0.68, TOP, -0.05, () => {
      k.lathe([[0.12, 0], [0.16, 0.08], [0.14, 0.08], [0, 0.05]], 14, { m: "bamboo" });
      for (let i = 0; i < 7; i++) k.at(Math.cos(i * 2.4) * 0.03 * i ** 0.6, 0.05 + (i < 3 ? 0.035 : 0), Math.sin(i * 2.4) * 0.03 * i ** 0.6, () => k.lathe([[0, 0], [0.034, 0.012], [0.034, 0.034], [0.01, 0.058], [0, 0.08]], 7, { m: "garlic" }));
    });
    k.at(-0.82, TOP, -0.06, () => k.row(2, 0.13, (i) => (k.lathe([[0.045, 0], [0.05, 0.02], [0.05, 0.12], [0.02, 0.155], [0, 0.19]], 9, { m: i ? "leek" : "meat" }))));
    k.at(-0.32, 1.96, 0.28, () => k.turn(-20, 0, 0, () => board(k, "烤香腸", 0.28, "sign", "gold")));
    // The master of the house, on a stick, very pleased with himself.
    k.at(0.62, 1.84, 0.2, () => k.turn(-6, 0, -14, () => {
      k.tube([[0, -0.14, 0], [0, 0.2, 0]], 0.028, { m: "bamboo", sides: 7 });
      k.lathe([[0, 0.12], [0.1, 0.15], [0.155, 0.24], [0.16, 0.42], [0.165, 0.6], [0.14, 0.72], [0.08, 0.79], [0, 0.81]], 18, { m: "meat" });
      for (const y of [0.24, 0.35]) k.tube([-50, -20, 10, 40].map((a): V3 => [Math.sin((a * Math.PI) / 180) * 0.16, y + a * 0.0011, Math.cos((a * Math.PI) / 180) * 0.16]), 0.014, { m: "char", sides: 5, soft: true });
      k.at(0, 0.58, 0.158, () => smile(k, 0.15));
      k.at(0, 0.79, 0, () => k.lathe([[0.03, 0], [0.045, 0.035], [0, 0.06]], 8, { m: "char" }));
    }));
  },
};

/** 棉花糖: clouds on sticks in the colours of a morning sky, some of which have ears, and a drum in which the next one is being spun. */
const cartFloss: Model = {
  scale: CLOSE,
  mats: { ...paints("gold", "bulb", "steel", "iron"), ...INK, a: cloth("#ff9fc2"), b: cloth("#fff6ee"), wood: enamel("#8fd6dc", 0.4), panel: enamel("#fff3e4", 0.4), trim: enamel("#ff9fc2", 0.4), sign: enamel("#e8568c"), ink2: lit("#fff2dc", 1.3), rose: cloth("#ffb7d3"), sky: cloth("#a9dcff"), lemon: cloth("#ffeb9c"), lilac: cloth("#d3bbff"), mint: cloth("#b6efd0"), heart: lit("#ff7ab0", 1.6), stick: cloth("#fff6e6"), beak: enamel("#ff9a3a") },
  build(k) {
    chest(k, "wood", "panel", "trim");
    /** A cloud with lumps on it. */
    const puff = (m: string, r: number) => {
      blob(k, [0, 0, 0], [r, r * 0.94, r * 0.94], m, 11);
      for (const [x, y, z, q] of [[0.42, 0.42, 0.2, 0.62], [-0.45, 0.3, 0.25, 0.64], [-0.35, -0.4, -0.05, 0.6], [0.42, -0.32, 0.1, 0.62]] as const) blob(k, [x * r, y * r, z * r], [q * r, q * r, q * r], m, 10);
    };
    const beast = (kind: number, r: number) => {
      const m = ["rose", "lemon", "sky", "white"][kind]!;
      blob(k, [0, 0, 0], [r, r * 0.92, r * 0.9], m, kind === 3 ? 20 : 13);
      if (kind === 0) k.pair(() => (blob(k, [r * 0.42, r * 1.25, 0], [r * 0.24, r * 0.62, r * 0.2], m, 10), blob(k, [r * 0.42, r * 1.25, r * 0.13], [r * 0.12, r * 0.42, r * 0.12], "white", 8)));
      else if (kind === 1) (blob(k, [0, r * 0.98, 0], [r * 0.16, r * 0.24, r * 0.16], m, 7), k.at(0, -r * 0.16, r * 0.84, () => k.turn(90, 0, 0, () => k.lathe([[r * 0.18, 0], [0, r * 0.26]], 8, { m: "beak" }))), k.pair(() => blob(k, [r * 0.98, -r * 0.1, 0], [r * 0.18, r * 0.36, r * 0.3], m, 8)));
      else k.pair(() => (blob(k, [r * 0.68, r * 0.72, 0], [r * 0.34, r * 0.34, r * 0.22], m, 10), blob(k, [r * 0.68, r * 0.72, r * 0.14], [r * 0.19, r * 0.19, r * 0.14], kind === 2 ? "white" : "rose", 8)));
      k.at(0, r * 0.08, r * 0.86, () => k.scale(1, 1, 0.8, () => smile(k, r * 0.72)));
    };
    // The drum, with a wisp winding itself round the stick.
    k.at(-0.5, TOP, 0.28, () => {
      k.lathe([[0.2, 0], [0.22, 0.06], [0.34, 0.14], [0.365, 0.22], [0.34, 0.23], [0.3, 0.15], [0, 0.11]], 22, { m: "steel" });
      k.at(0, 0.11, 0, () => k.lathe([[0.09, 0], [0.09, 0.07], [0.06, 0.1], [0, 0.1]], 12, { m: "heart" }));
      k.at(0, 0.19, 0, () => k.hoop(0.25, 0.055, { m: "rose", seg: 16, sides: 6 }));
      k.at(0.1, 0.34, 0.06, () => k.turn(14, 0, -24, () => (k.tube([[0, -0.1, 0], [0, 0.36, 0]], 0.013, { m: "stick", sides: 5 }), blob(k, [0, 0, 0], [0.14, 0.11, 0.14], "rose", 11), blob(k, [0.03, 0.1, 0.02], [0.105, 0.09, 0.105], "rose", 10))));
    });
    // Those that are ready stand in a rack: beasts in front, clouds to either side, where the umbrella does not hide them.
    k.at(0.38, TOP, 0.42, () => {
      k.box(0.96, 0.07, 0.24, { m: "panel", b: 0.02 });
      for (const [x, kind] of [[-0.36, 1], [-0.07, 0], [0.33, 2]] as const) k.at(x, 0, 0, () => (k.tube([[0, 0.05, 0], [0, 0.28, 0]], 0.014, { m: "stick", sides: 5 }), k.at(0, 0.36, 0, () => beast(kind, 0.135))));
    });
    for (const [x, y, z, m] of [[-0.98, 1.2, 0.12, "mint"], [-0.86, 1.02, 0.52, "lemon"], [1.0, 1.24, 0.3, "lilac"]] as const) (k.tube([[x * 0.88, TOP - 0.02, z], [x, y, z]], 0.014, { m: "stick", sides: 5 }), k.at(x, y + 0.1, z, () => puff(m, 0.165)));
    // An umbrella, bulbs about its rim, and on top of it the largest cloud of all.
    k.tube([[0, TOP, -0.26], [0, 2.26, -0.26]], 0.03, { m: "gold", sides: 8 });
    k.at(0, 1.9, -0.26, () => k.turn(6, 0, 0, () => {
      parasol(k, 0.96, 0.34, "a", "b");
      bulbs(k, Array.from({ length: 12 }, (_, i): V3 => [Math.sin(((i + 0.5) * Math.PI) / 6) * 0.96, 0, Math.cos(((i + 0.5) * Math.PI) / 6) * 0.96]), 0.034);
    }));
    k.at(0, 2.48, -0.28, () => k.turn(-8, 0, 0, () => beast(3, 0.29)));
    k.at(0, 1.2, 0.66, () => k.turn(-14, 0, 0, () => board(k, "棉花糖", 0.23, "sign", "trim", "ink2")));
    k.pair(() => k.tube([[0.47, TOP - 0.02, 0.62], [0.47, 1.3, 0.62]], 0.02, { m: "trim", sides: 6 }));
  },
};

/** 撈金魚: a pool no higher than a child's knee, lit from below, and goldfish who have seen many a paper net melt. */
const cartFish: Model = {
  scale: CLOSE,
  mats: { ...paints("gold", "bulb", "letters", "timber"), ...INK, tub: enamel("#2f6fc4", 0.35), wave: enamel("#eaf6ff", 0.35), water: { c: "#1fc4cf", t: T.glow, r: 0.05, g: 0.62 }, shine: lit("#9ff4ee", 0.9), koi: enamel("#ff6a22"), snow: enamel("#fff4e6"), night: enamel("#3a2f4a"), sun: enamel("#ffc03a"), a: cloth("#2f7fd0"), b: cloth("#f8f3e6"), sign: enamel("#12427f"), pink: enamel("#ff8fb4"), bag: { c: "#8fe0ee", t: T.glow, r: 0.08, g: 0.36 }, lamp: lit("#ff7a2c", 0.95), lampfin: lit("#ffc05a", 0.95) },
  parts: { left: { at: [-0.46, 0, 0.34], axis: [0, 1, 0], spin: 0.06 }, right: { at: [0.46, 0, 0.34], axis: [0, 1, 0], spin: -0.075 } },
  build(k) {
    const DEEP = 0.62;
    // The tub is oval, painted with waves.
    k.at(0, 0, 0.34, () => k.scale(1, 1, DEEP, () => {
      k.lathe([[0.9, 0], [0.96, 0.03], [1.0, 0.3], [1.03, 0.33], [1.03, 0.38], [0.99, 0.4], [0.94, 0.38], [0.93, 0.28]], 40, { m: "tub" });
      k.lathe([[0.93, 0.31], [0, 0.31]], 32, { m: "water" });
      k.tube(Array.from({ length: 40 }, (_, i): V3 => { const t = (i / 40) * Math.PI * 2; return [Math.sin(t) * 0.997, 0.165 + (i % 2 ? 0.03 : -0.03), Math.cos(t) * 0.997]; }), 0.016, { m: "wave", sides: 3, closed: true });
    }));
    /** A goldfish that swims along +z: a round body with a patch on it, a veil for a tail. */
    const fish = (s: number, [m, spot]: readonly [string, string]) => k.scale(s, s, s, () => {
      egg(k, 0.5, 0.78, m, 7, 0.86);
      k.at(0.04, 0.3, 0.06, () => k.turn(-90, 0, 0, () => dab(k, [0, 0, 0], [0.24, 0.32, 0.2], spot, 6)));
      k.at(0, 0.06, -0.55, () => k.turn(-90, 0, 0, () => k.prism([[-0.12, 0], [0.12, 0], [0.5, 0.42], [0.42, 0.78], [0, 0.5], [-0.42, 0.78], [-0.5, 0.42]], 0.1, { m: spot, b: 0 })));
      k.pair(() => (k.at(0.36, 0.12, 0.42, () => k.turn(-30, 60, 0, () => (k.turn(90, 0, 0, () => (k.lathe([[0.17, 0], [0.13, 0.09], [0, 0.12]], 6, { m: "white" }), k.at(0, 0.1, 0, () => k.lathe([[0.095, 0], [0, 0.05]], 6, { m: "ink" })))))))));
    });
    const kinds = [["koi", "snow"], ["snow", "koi"], ["koi", "sun"], ["night", "sun"], ["sun", "snow"]] as const;
    for (const [part, x, way] of [["left", -0.46, 1], ["right", 0.46, -1]] as const) k.moving(part, () => k.at(x, 0.325, 0.34, () => {
      for (let i = 0; i < 5; i++) k.turn(0, i * 72 + (i % 2) * 14, 0, () => k.at(0, 0, i % 3 === 2 ? 0.17 : 0.36, () => k.turn(0, way * (92 + k.jitter(16)), 0, () => fish(0.115 + (i % 2) * 0.02, kinds[(i + (way > 0 ? 0 : 2)) % 5]!))));
    }));
    for (const [x, z, r] of [[-0.05, 0.5, 0.07], [0.02, 0.16, 0.05], [-0.72, 0.5, 0.045], [0.74, 0.18, 0.05]] as const) k.at(x, 0.313, z, () => k.lathe([[r, 0], [r + 0.012, 0.004], [r + 0.02, 0]], 14, { m: "shine" }));
    // Paper nets: one that has been left on the rim, more in a cup, and a bowl for whatever is caught.
    const net = (m: string) => (k.turn(90, 0, 0, () => k.hoop(0.075, 0.012, { m, seg: 12, sides: 4 })), k.turn(90, 0, 0, () => k.at(0, -0.003, 0, () => k.lathe([[0.07, 0], [0, 0.004]], 12, { m: "wave" }))), k.tube([[0, -0.075, 0], [0, -0.23, 0]], 0.012, { m, sides: 5, soft: true }));
    k.at(0.42, 0.42, 0.93, () => k.turn(-68, 38, 0, () => net("pink")));
    k.at(-0.96, 0.24, 0.98, () => {
      k.at(0, -0.24, 0, () => (k.box(0.36, 0.24, 0.3, { m: "timber", b: 0.02 })));
      k.at(-0.07, 0, 0, () => k.lathe([[0.06, 0], [0.075, 0.14], [0.06, 0.14]], 12, { m: "sun" }));
      for (const [i, m] of (["pink", "a", "koi"] as const).entries()) k.at(-0.07, 0.3, 0, () => k.turn(6, i * 120 + 20, 14, () => net(m)));
      k.at(0.09, 0, 0.03, () => (k.lathe([[0.05, 0], [0.09, 0.05], [0.1, 0.09], [0.088, 0.09], [0, 0.07]], 14, { m: "wave" }), k.at(0, 0.085, 0, () => fish(0.055, kinds[0]))));
    });
    // Four posts, a flat roof with a short curtain, and the day's winners in bags of water.
    k.pair(() => { for (const z of [-0.36, 0.98]) k.at(1.02, 0, z, () => k.lathe([[0.07, 0], [0.07, 0.05], [0.035, 0.09], [0.03, z < 0 ? 1.86 : 1.63]], 8, { m: "timber" })); });
    awning(k, "a", "b", 1.94, 1.66, -0.5, 1.08, 11, 2.34);
    k.tube([[-1.02, 1.55, 0.98], [1.02, 1.55, 0.98]], 0.02, { m: "timber", sides: 6 });
    for (const [i, x] of [-0.78, -0.52, 0.52, 0.78].entries()) k.at(x, 1.53, 0.99, () => {
      k.tube([[0, 0, 0], [0, -0.13, 0]], 0.008, { m: "pink", sides: 4 });
      k.at(0, -0.36, 0, () => k.lathe([[0, 0], [0.07, 0.02], [0.1, 0.08], [0.09, 0.15], [0.03, 0.21], [0.045, 0.245], [0, 0.23]], 9, { m: "bag" }));
      k.at(0, -0.28, 0.092, () => k.turn(0, i % 2 ? 90 : -90, 0, () => fish(0.05, kinds[i % 2 ? 0 : 4])));
    });
    k.at(-0.46, 1.83, 0.34, () => k.turn(-20, 0, 0, () => board(k, "撈金魚", 0.3, "sign", "gold")));
    // The largest goldfish of the island swims over the roof: a lantern of oiled paper.
    k.at(0.62, 2.16, 0.16, () => k.turn(-4, 58, 0, () => k.scale(0.4, 0.4, 0.4, () => {
      egg(k, 0.62, 0.92, "lamp", 18, 0.95);
      k.at(0, 0.06, -0.78, () => { for (const y of [-26, 26]) k.turn(y, 0, 0, () => k.turn(0, 90, 0, () => k.prism([[0, -0.1], [0.6, -0.42], [0.86, -0.2], [0.72, 0], [0.86, 0.2], [0.6, 0.42], [0, 0.1]], 0.09, { m: "lampfin", b: 0.02 }))); });
      k.at(0, 0.5, -0.12, () => k.turn(0, 90, 0, () => k.prism([[-0.34, 0], [0.4, 0], [0.42, 0.3], [0.2, 0.42], [-0.06, 0.34]], 0.08, { m: "lampfin", b: 0.02 })));
      k.pair(() => (k.at(0.44, 0.02, 0.58, () => k.ball(0.15, 12, { m: "white" })), k.at(0.52, 0.08, 0.66, () => k.ball(0.1, 10, { m: "ink" })), k.at(0.56, -0.2, 0.08, () => k.turn(0, 110, -24, () => k.prism([[-0.12, -0.04], [0.14, -0.04], [0.16, 0.42], [-0.1, 0.32]], 0.06, { m: "lampfin", b: 0 })))));
      k.at(0, -0.12, 0.88, () => k.hoop(0.075, 0.035, { m: "lampfin", seg: 10, sides: 5 }));
      for (let j = 0; j < 3; j++) k.at(0, 0, 0.12 - j * 0.3, () => k.turn(90, 0, 0, () => k.hoop(0.6 - j * 0.045 - (j === 2 ? 0.05 : 0), 0.018, { m: "gold", seg: 18, sides: 3 })));
    })));
    k.at(0.62, 1.7, 0.16, () => k.lathe([[0.05, 0], [0.025, 0.05], [0.025, 0.24]], 8, { m: "gold" }));
  },
};

/** 糖葫蘆: a tricycle older than its rider, and on its back a sheaf of straw stuck full of candied fruit. */
const cartHaw: Model = {
  scale: CLOSE,
  mats: { ...paints("gold", "bulb", "letters", "iron", "steel", "bamboo", "timber"), ...INK, a: cloth("#d92e22"), b: cloth("#ffd35c"), green: enamel("#2f8f6a", 0.3), panel: enamel("#fff0cf", 0.4), sign: enamel("#a5161a"), haw: enamel("#e2202a", 0.1), mango: enamel("#ffb020", 0.1), kiwi: enamel("#8ccb3a", 0.1), grape: enamel("#8a48b8", 0.1), candy: { c: "#e8141c", t: T.glow, r: 0.1, g: 0.42 }, straw: { c: "#dcb660", t: T.wood, r: 0.9, s: 1 }, saddle: cloth("#6a3c28"), leaf: enamel("#5fae3a") },
  build(k) {
    const skewer = (n: number, r: number, m: string) => (k.tube([[0, -0.08, 0], [0, r * 1.3 + n * r * 1.7, 0]], r * 0.17, { m: "bamboo", sides: 4 }), [...Array(n).keys()].forEach((i) => k.at(0, r * 0.7 + i * r * 1.72, 0, () => k.ball(r, 6, { m }))));
    // The tricycle stands sidelong, its nose to the left.
    k.at(0, 0, 0.12, () => {
      const side = (x: number, z: number) => k.at(x, 0.3, z, () => k.turn(0, 90, 0, () => wheel(k, 0.3, "steel")));
      side(-0.92, 0);
      for (const z of [-0.45, 0.45]) side(0.5, z);
      const bar = (way: V3[], r = 0.026, m = "green") => k.tube(way, r, { m, sides: 7 });
      bar([[-0.92, 0.3, 0], [-0.82, 0.66, 0], [-0.77, 0.86, 0]]);
      bar([[-0.8, 0.6, 0], [-0.6, 0.4, 0], [-0.36, 0.26, 0], [0.1, 0.3, 0]]);
      bar([[-0.36, 0.26, 0], [-0.27, 0.64, 0]]);
      bar([[-0.28, 0.6, 0], [0.1, 0.36, 0]]);
      bar([[-0.6, 0.93, 0.24], [-0.76, 0.88, 0.17], [-0.79, 0.86, 0], [-0.76, 0.88, -0.17], [-0.6, 0.93, -0.24]], 0.019, "steel");
      for (const z of [-0.24, 0.24]) k.tube([[-0.64, 0.92, z], [-0.52, 0.945, z * 1.06]], 0.028, { m: "saddle", sides: 6, soft: true });
      k.at(-0.84, 0.74, 0, () => k.turn(0, 0, 90, () => k.lathe([[0.03, -0.02], [0.07, 0.03], [0.07, 0.08], [0, 0.085]], 12, { m: "steel" })));
      k.at(-0.93, 0.74, 0, () => k.turn(0, -90, 0, () => dab(k, [0, 0, 0], [0.058, 0.058, 0.025], "bulb", 10)));
      k.at(-0.26, 0.66, 0, () => k.scale(1.35, 0.55, 1, () => k.ball(0.09, 10, { m: "saddle" })));
      k.at(-0.36, 0.26, 0.03, () => k.turn(90, 0, 0, () => k.lathe([[0.075, 0], [0.075, 0.015], [0, 0.015]], 12, { m: "gold" })));
      for (const s of [-1, 1]) k.at(-0.36 + s * 0.09, 0.26 + s * 0.06, s * 0.1, () => k.box(0.08, 0.025, 0.09, { m: "iron", b: 0.008 }));
      // The box behind, with its name on it.
      k.at(0.5, 0.34, 0, () => {
        k.box(0.94, 0.34, 0.8, { m: "green", b: 0.03 });
        k.at(0, 0.32, 0, () => k.box(1.0, 0.05, 0.86, { m: "gold", b: 0.02 }));
        k.at(0, 0.05, 0.4, () => (k.box(0.78, 0.24, 0.03, { m: "panel", b: 0.012 }), k.row(3, 0.5, (i) => k.at(0, 0.12, 0.016, () => { dab(k, [0, 0, 0], [0.075, 0.075, 0.03], i % 2 ? "mango" : "haw", 12); k.at(0.01, 0.07, 0.012, () => k.turn(0, 0, -30, () => dab(k, [0, 0.025, 0], [0.018, 0.035, 0.012], "leaf", 7))); }))));
      });
    });
    // The sheaf: everybody on the square can see it.
    k.at(0.36, 0.7, 0.1, () => {
      k.drum(0.05, 0.36, 8, { m: "timber" });
      k.at(0, 0.24, 0, () => k.lathe([[0, 0], [0.15, 0.02], [0.2, 0.16], [0.185, 0.3], [0.2, 0.44], [0.185, 0.58], [0.19, 0.7], [0.13, 0.84], [0, 0.88]], 16, { m: "straw" }));
      for (const y of [0.54, 0.82]) k.at(0, y, 0, () => k.hoop(0.19, 0.018, { m: "a", seg: 16, sides: 5 }));
      for (let i = 0; i < 14; i++) k.at(0, 0.34 + (i / 14) * 0.66, 0, () => k.turn(0, i * 137.5 + 20, 0, () => k.at(0, 0, 0.15, () => k.turn(58 - (i / 14) * 26, 0, 0, () => skewer(3, 0.055, i % 5 === 4 ? "mango" : i % 7 === 3 ? "kiwi" : i % 9 === 7 ? "grape" : "haw")))));
      k.at(0, 1.06, 0, () => k.around(3, 0.04, () => k.turn(15, 0, 0, () => skewer(3, 0.055, "haw"))));
    });
    // A tray of those with strawberries, on the corner of the box.
    k.at(0.8, 0.71, 0.32, () => (k.box(0.3, 0.04, 0.32, { m: "steel", b: 0.012 }), k.row(3, 0.18, (i) => k.at(0, 0.07, 0.12, () => k.turn(-90, 0, 0, () => skewer(3, 0.036, ["haw", "grape", "mango"][i]!))))));
    // An umbrella over the saddle, with bulbs, and the name hung out behind.
    k.tube([[-0.24, 0.5, -0.1], [-0.36, 2.2, -0.06]], 0.024, { m: "gold", sides: 7 });
    k.at(-0.4, 1.84, 0.0, () => k.turn(12, 0, 8, () => {
      parasol(k, 0.74, 0.34, "a", "b", 10);
      bulbs(k, Array.from({ length: 10 }, (_, i): V3 => [Math.sin(((i + 0.5) * Math.PI) / 5) * 0.74, 0, Math.cos(((i + 0.5) * Math.PI) / 5) * 0.74]), 0.033);
    }));
    k.at(1.04, 0.72, -0.2, () => (k.tube([[-0.14, 0, 0], [-0.14, 1.72, 0], [0.22, 1.72, 0]], 0.022, { m: "gold", sides: 6 }), k.at(0.08, 0.5, 0.03, () => board(k, "糖葫蘆", 0.3, "sign", "gold", "letters", true, 0.085))));
    // One has grown a face.
    k.at(0.36, 1.92, 0.1, () => k.turn(0, 0, 9, () => {
      k.tube([[0, -0.2, 0], [0, 0.84, 0]], 0.024, { m: "bamboo", sides: 6 });
      for (const [i, r] of [0.15, 0.155, 0.16].entries()) k.at(0, 0.02 + i * 0.255, 0, () => k.ball(r, 12, { m: "candy" }));
      k.at(0, 0.72, 0.145, () => smile(k, 0.14, "ink", "mango"));
    }));
  },
};

const VANES: V3[] = [[-0.76, 0.98, 0.5], [-0.5, 1.12, 0.46], [-0.24, 0.96, 0.52], [0.72, 2.0, 0.34]];
/** 氣球與玩具: every balloon wants to go home with somebody, and the pinwheels cannot keep still. */
const cartToys: Model = {
  scale: CLOSE,
  mats: { ...paints("gold", "bulb", "letters", "iron", "bamboo"), ...INK, wood: enamel("#5a48b8", 0.35), panel: enamel("#ffcf4a", 0.35), sign: enamel("#3a1f7a"), ...Object.fromEntries(["#ff4f5e", "#ffc22e", "#36b6ff", "#62d65a", "#ff86c4", "#b07aff"].map((c, i) => [`air${i}`, lit(c, 0.34)])), string: cloth("#f3ead8"), neon0: lit("#29f0ff", 3.4), neon1: lit("#ff4ad4", 3.4), neon2: lit("#8dff3a", 3) },
  parts: Object.fromEntries(VANES.map((at, i) => [`vane${i}`, { at, axis: [0, 0, 1], spin: (i % 2 ? -1 : 1) * (0.3 + i * 0.08) }])),
  build(k) {
    chest(k, "wood", "panel", "gold");
    const vane = (r: number, [m, n]: readonly [string, string]) => {
      for (let i = 0; i < 8; i++) k.turn(0, 0, i * 45, () => k.at(0, 0, 0.01, () => k.turn(0, 24, 0, () => k.prism([[0, 0], [r * 0.42, r * 0.42], [r * 0.16, r], [0, r * 0.82]], 0.012, { m: i % 2 ? n : m, b: 0 }))));
      dab(k, [0, 0, 0.02], [r * 0.15, r * 0.15, 0.03], "gold", 8);
    };
    const tints = [["air0", "white"], ["air2", "air1"], ["air4", "white"], ["air1", "air0"]] as const;
    VANES.forEach(([x, y, z], i) => {
      k.moving(`vane${i}`, () => k.at(x, y, z, () => vane(i === 3 ? 0.3 : 0.17, tints[i]!)));
      k.tube([[x, i === 3 ? 1.55 : TOP, z - 0.03], [x, y, z - 0.03]], 0.013, { m: "bamboo", sides: 5 });
    });
    k.at(-0.5, TOP, 0.45, () => k.box(0.76, 0.1, 0.13, { m: "sign", b: 0.02 }));
    // Two posts and a bow of bulbs between them, from which the name hangs.
    k.pair(() => k.at(0.86, TOP, 0.3, () => k.lathe([[0.045, 0], [0.045, 0.06], [0.026, 0.09], [0.026, 1.04]], 8, { m: "gold" })));
    const bow = arc(0.86, 0, 180, 12, 0.42).map(([x, y]): V3 => [x, y + 1.62, 0.3]);
    k.tube(bow, 0.026, { m: "gold", sides: 6 });
    bulbs(k, bow.map(([x, y, z]): V3 => [x, y + 0.03, z + 0.04]), 0.036);
    k.at(0, 1.44, 0.34, () => k.turn(-10, 0, 0, () => board(k, "氣球", 0.3, "sign", "gold")));
    // Tubs of light, and rings of it.
    k.at(0.2, TOP, 0.42, () => {
      k.lathe([[0.1, 0], [0.13, 0.2], [0.11, 0.2], [0, 0.1]], 12, { m: "air1" });
      for (let i = 0; i < 9; i++) k.at(0, 0.06, 0, () => k.turn(8 + (i % 3) * 7, i * 137.5, 0, () => k.at(0, 0.06, 0, () => k.lathe([[0.017, 0], [0.017, 0.34 + (i % 4) * 0.03], [0, 0.36 + (i % 4) * 0.03]], 6, { m: `neon${i % 3}` }))));
    });
    k.at(0.46, TOP, 0.5, () => { for (let i = 0; i < 3; i++) k.at(0, 0.02 + i * 0.036, 0, () => k.hoop(0.085, 0.017, { m: `neon${i}`, seg: 16, sides: 5 })); });
    // A hare that shines, on wheels: the lantern every child pulls behind it once a year.
    k.at(0.7, TOP + 0.05, 0.42, () => {
      k.pair(() => { for (const z of [-0.07, 0.09]) k.at(0.075, 0, z, () => k.turn(0, 0, -90, () => k.lathe([[0.045, 0], [0.045, 0.02], [0, 0.026]], 10, { m: "air0" }))); });
      blob(k, [0, 0.1, 0], [0.09, 0.085, 0.13], "white", 12);
      blob(k, [0, 0.23, 0.08], [0.085, 0.078, 0.08], "white", 12);
      k.pair(() => (k.at(0.035, 0.29, 0.06, () => k.turn(-14, 0, -10, () => blob(k, [0, 0.075, 0], [0.026, 0.09, 0.02], "white", 8))), k.at(0.035, 0.29, 0.06, () => k.turn(-14, 0, -10, () => blob(k, [0, 0.075, 0.012], [0.013, 0.062, 0.014], "air4", 7)))));
      k.at(0, 0.235, 0.155, () => smile(k, 0.07));
    });
    // The bunch.
    k.at(-0.02, 0, -0.02, () => {
      const knot: V3 = [0, 1.0, -0.12], round = (r: number, m: string) => (k.lathe([[0, -1.08], [0.13, -1.1], [0.05, -0.97], [0.42, -0.72], [0.8, -0.26], [0.96, 0.2], [0.84, 0.62], [0.5, 0.9], [0, 1]].map(([x, y]): V2 => [x! * r, y! * r]), 10, { m }), dab(k, [-r * 0.4, r * 0.42, r * 0.7], [r * 0.12, r * 0.17, r * 0.04], "white", 5));
      const all: [number, number, number, number, number, string][] = [[-0.62, 2.14, -0.05, 0.21, 0, "air0"], [-0.24, 2.3, 0.02, 0.22, 1, "air4"], [0.2, 2.26, 0.0, 0.21, 0, "air2"], [-0.44, 2.44, -0.22, 0.2, 0, "air1"], [0.02, 2.56, -0.18, 0.21, 2, "air1"], [0.4, 2.46, -0.24, 0.2, 0, "air5"], [-0.72, 2.4, -0.32, 0.19, 0, "air3"], [-0.2, 2.62, -0.42, 0.2, 0, "air5"], [0.28, 2.66, -0.44, 0.2, 0, "air0"], [-0.48, 2.12, -0.46, 0.19, 0, "air2"], [0.12, 2.1, -0.42, 0.19, 0, "air3"], [0.5, 2.18, -0.3, 0.17, 0, "air4"]];
      for (const [x, y, z, r, kind, m] of all) {
        k.tube([knot, [x * 0.45, (y + 1) * 0.5, z * 0.6 - 0.06], [x, y - r, z]], 0.006, { m: "string", sides: 3 });
        k.at(x, y, z, () => k.turn(0, 0, -x * 14, () => {
          round(r, m);
          if (kind === 1) k.pair(() => (blob(k, [r * 0.42, r * 1.35, 0], [r * 0.23, r * 0.62, r * 0.2], m, 10), blob(k, [r * 0.42, r * 1.33, r * 0.1], [r * 0.12, r * 0.44, r * 0.14], "white", 8)));
          if (kind === 2) k.pair(() => blob(k, [r * 0.68, r * 0.85, 0], [r * 0.32, r * 0.32, r * 0.22], m, 10));
          if (kind) k.at(0, r * 0.2, r * 0.95, () => smile(k, r * 0.7));
        }));
      }
      k.tube([[0, TOP - 0.02, -0.12], knot], 0.03, { m: "gold", sides: 7, r2: 0.022 });
    });
  },
};

/** 花生捲冰淇淋: a block of peanut brittle as large as a pillow, shaved with a carpenter's plane over balls of ice. */
const cartPeanut: Model = {
  scale: CLOSE,
  mats: { ...paints("gold", "bulb", "letters", "iron", "steel", "timber"), ...INK, a: cloth("#f0a53a"), b: cloth("#fff3dc"), wood: enamel("#c9713a", 0.4), panel: enamel("#fff0d0", 0.4), sign: enamel("#7a3a1c"), brittle: { c: "#d9963e", t: T.plaster, r: 0.35, s: 2 }, nut: enamel("#f0c987", 0.4), shell: { c: "#e3b06a", t: T.plaster, r: 0.7, s: 1.4 }, dent: { c: "#c98f49", t: T.plaster, r: 0.75, s: 1.4 }, taro: enamel("#b79ae0", 0.35), pine: enamel("#ffe07a", 0.35), milk: enamel("#fff2d8", 0.35), wrap: cloth("#fdf1d6"), leaf: enamel("#5fae3a"), tub: enamel("#dfeef2", 0.25) },
  build(k) {
    chest(k, "wood", "panel", "gold");
    posts(k, "gold", 1.98, 1.7);
    awning(k, "a", "b", 2.04, 1.72, -0.52, 0.84);
    // The block, the plane on it, and curls of what it takes off.
    k.at(-0.5, TOP, 0.3, () => {
      k.box(0.72, 0.05, 0.5, { m: "timber", b: 0.015 });
      k.at(-0.04, 0.05, -0.02, () => {
        k.box(0.5, 0.26, 0.32, { m: "brittle", b: 0.045 });
        for (let i = 0; i < 16; i++) k.at(-0.2 + ((i * 0.618) % 1) * 0.4, 0.045 + ((i * 0.29) % 1) * 0.17, 0.155, () => k.turn(0, 0, i * 50, () => dab(k, [0, 0, 0], [0.032, 0.022, 0.016], "nut", 5)));
        for (let i = 0; i < 8; i++) k.at(-0.2 + ((i * 0.618) % 1) * 0.4, 0.245, -0.1 + ((i * 0.37) % 1) * 0.22, () => k.turn(0, i * 50, 0, () => k.turn(-90, 0, 0, () => dab(k, [0, 0, 0.012], [0.032, 0.022, 0.016], "nut", 5))));
        k.at(0.03, 0.262, 0, () => k.turn(0, 14, 0, () => (k.box(0.3, 0.075, 0.12, { m: "timber", b: 0.02 }), k.at(0.03, 0.05, 0, () => k.turn(0, 0, 30, () => k.box(0.018, 0.11, 0.085, { m: "steel", b: 0 }))), k.at(-0.1, 0.06, 0, () => k.turn(0, 0, 16, () => blob(k, [0, 0.04, 0], [0.026, 0.055, 0.03], "timber", 8))))));
      });
      for (let i = 0; i < 12; i++) k.at(-0.28 + ((i * 0.618) % 1) * 0.58, 0.06, 0.17 + ((i * 0.41) % 1) * 0.07, () => k.scale(1.2, 0.8, 1, () => k.ball(0.02 + (i % 3) * 0.006, 5, { m: i % 2 ? "nut" : "brittle" })));
    });
    // Three tubs of ice: taro, pineapple, peanut.
    k.at(0.4, TOP, 0.04, () => {
      k.box(0.94, 0.14, 0.34, { m: "steel", b: 0.025 });
      k.row(3, 0.6, (i) => k.at(0, 0.1, 0, () => {
        k.lathe([[0.12, 0], [0.135, 0.11], [0.118, 0.11]], 14, { m: "tub" });
        const m = ["taro", "pine", "milk"][i]!;
        for (const [x, z, y] of [[-0.045, 0.03, 0.09], [0.05, 0.02, 0.095], [0, -0.05, 0.1], [0.005, 0.0, 0.17]] as const) blob(k, [x, y, z], [0.07, 0.066, 0.07], m, 8);
      }));
    });
    // Rolls that are ready, two of them open at the end, so that one sees what one will get.
    k.at(0.42, TOP, 0.42, () => {
      k.box(0.8, 0.035, 0.26, { m: "white", b: 0.012 });
      k.row(4, 0.6, (i) => k.at(0, 0.09, 0, () => k.turn(0, k.jitter(8), 0, () => {
        k.turn(90, 0, 0, () => k.lathe([[0.03, -0.115], [0.055, -0.1], [0.06, 0], [0.058, 0.1], [0.045, 0.115]], 11, { m: "wrap" }));
        for (const [x, y, m] of [[-0.02, 0.012, "taro"], [0.022, 0.012, "pine"], [0, -0.022, i % 2 ? "leaf" : "milk"]] as const) blob(k, [x, y, 0.108], [0.026, 0.026, 0.022], m, 7);
      })));
    });
    k.at(-0.02, TOP, 0.52, () => (k.lathe([[0.05, 0], [0.075, 0.07], [0.06, 0.07], [0, 0.05]], 11, { m: "tub" }), k.at(0, 0.03, 0, () => k.leaves(0.055, 16, { m: "leaf", size: 0.05 }))));
    k.at(-0.32, 1.92, 0.3, () => k.turn(-20, 0, 0, () => board(k, "花生捲", 0.28, "sign", "gold")));
    // The peanut. It has a waist, dimples in rows, and somebody has given it a leaf for a hat.
    k.at(0.6, 1.8, 0.16, () => k.turn(-6, 0, -12, () => {
      k.lathe([[0, 0], [0.13, 0.03], [0.205, 0.13], [0.21, 0.26], [0.165, 0.38], [0.165, 0.45], [0.195, 0.56], [0.185, 0.68], [0.11, 0.78], [0, 0.81]], 20, { m: "shell" });
      for (const [y, r] of [[0.1, 0.19], [0.2, 0.212], [0.3, 0.2], [0.4, 0.164]] as const) k.around(9, r - 0.004, () => k.at(0, y, 0, () => k.scale(1.3, 0.9, 1, () => k.turn(90, 0, 0, () => k.lathe([[0.024, 0], [0.014, 0.01], [0, 0.011]], 6, { m: "dent" })))), y === 0.2 || y === 0.4 ? 20 : 0);
      k.at(0, 0.6, 0.186, () => smile(k, 0.16));
      k.at(0, 0.8, 0, () => (k.tube([[0, -0.01, 0], [0.01, 0.06, 0]], 0.014, { m: "leaf", sides: 5 }), k.pair(() => k.at(0.075, 0.07, 0, () => k.turn(0, 0, 18, () => blob(k, [0, 0, 0], [0.075, 0.02, 0.04], "leaf", 9))))));
    }));
  },
};

/** 供桌: what a neighbourhood puts before its god, and eats itself afterwards: fruit in towers, tortoises of red rice, and a pig of dough who does not mind. */
const altar: Model = {
  scale: CLOSE,
  mats: { ...paints("gold", "letters", "timber"), ...INK, red: cloth("#c9241c"), deep: cloth("#8f1420"), fringe: { c: "#ffc84a", t: T.canvas, r: 0.6, s: 0.2 }, plate: enamel("#fff6e6", 0.2), orange: enamel("#ff9222", 0.35), apple: enamel("#e4313a", 0.2), dragon: enamel("#ec3f7c", 0.35), pineapple: enamel("#eda32c", 0.45), leaf: enamel("#5da83c", 0.4), cake: enamel("#d8222e", 0.18), stamp: enamel("#ff6a5e", 0.25), peach: enamel("#ffc9c0", 0.4), blushy: enamel("#ff8fa0", 0.4), dough: enamel("#ffcfb0", 0.35), snout: enamel("#ff9f94", 0.35), wax: enamel("#e01f22", 0.25), flame: lit("#ffb23a", 6), ember: lit("#ff4a1a", 4), ash: { c: "#cfc4b2", t: T.stone, r: 0.9, s: 0.4 } },
  build(k) {
    const L = 4.6, D = 1.05, H = 0.72, F = D / 2;
    k.at(0, H - 0.06, 0, () => k.box(L, 0.06, D, { m: "red", b: 0.02 }));
    k.at(0, 0, 0, () => k.box(L - 0.1, H - 0.05, D - 0.1, { m: "deep", b: 0 }));
    // The cloth hangs in soft folds all along the front and down both ends, over it a border with tassels.
    k.row(23, L - 0.2, (i) => k.at(0, 0.02, F - 0.05, () => k.scale(1.16, 1, 0.5, () => k.lathe([[0.1, 0], [0.093, H - 0.08]], 4, { m: i % 2 ? "red" : "deep", from: -90, span: 180 }))));
    k.pair(() => k.at(L / 2 - 0.05, 0.02, 0, () => k.turn(0, 90, 0, () => k.row(5, D - 0.2, (i) => k.scale(1.16, 1, 0.5, () => k.lathe([[0.1, 0], [0.093, H - 0.08]], 4, { m: i % 2 ? "red" : "deep", from: -90, span: 180 }))))));
    k.at(0, H - 0.2, F + 0.012, () => {
      k.row(10, L - L / 10, (i) => (k.prism([[-L / 20, 0.18], [-L / 20, 0.05], ...arc(L / 20, 200, 340, 5, 0.55).map(([x, y]): V2 => [x, y + 0.04]), [L / 20, 0.05], [L / 20, 0.18]], 0.03, { m: i % 2 ? "deep" : "red", b: 0 }), k.at(0, 0.085, 0.012, () => k.turn(90, 0, 0, () => k.lathe([[0.042, 0], [0.03, 0.016], [0, 0.022]], 7, { m: "gold" }))), k.at(0, -0.155, 0.0, () => k.lathe([[0.03, 0], [0.008, 0.085]], 5, { m: "fringe" }))));
      k.at(0, 0.17, 0.004, () => k.box(L + 0.02, 0.026, 0.04, { m: "fringe", b: 0.008 }));
    });
    k.at(0, 0.27, F + 0.05, () => script(k, "合境平安", 0.34, "letters", { gap: 1.85, bold: 0.08 }));
    const dish = (r: number, foot = 0.07) => k.lathe([[r * 0.42, 0], [r, foot + 0.015], [r * 0.93, foot + 0.02], [0, foot + 0.01]], 11, { m: "plate" });
    /** Fruit in a tower: rings of it, one upon the other. */
    const tower = (r: number, m: string, rings: readonly number[]) => {
      dish(0.27);
      rings.forEach((n, j) => k.at(0, 0.075 + j * r * 1.52, 0, () => k.around(n, n > 1 ? r / Math.sin(Math.PI / n) : 0, () => blob(k, [0, r, 0], [r, r * 0.96, r], m, 6), j * 26)));
    };
    k.at(0, H, 0, () => {
      // In the middle the censer, with three great sticks and many small ones.
      k.at(0, 0, 0.12, () => {
        k.around(3, 0.13, () => k.lathe([[0.03, 0], [0.045, 0.06], [0.03, 0.1]], 6, { m: "gold" }), 60);
        k.lathe([[0.12, 0.06], [0.2, 0.1], [0.225, 0.19], [0.19, 0.27], [0.235, 0.32], [0.215, 0.33], [0.18, 0.29]], 16, { m: "gold" });
        k.at(0, 0.27, 0, () => k.lathe([[0.19, 0.02], [0, 0.03]], 14, { m: "ash" }));
        k.pair(() => k.tube([[0.2, 0.2, 0], [0.29, 0.25, 0], [0.29, 0.36, 0], [0.24, 0.39, 0]], 0.022, { m: "gold", sides: 6, soft: true }));
        k.row(3, 0.18, (i) => k.at(0, 0.28, 0, () => k.turn(0, 0, (1 - i) * 5, () => (k.tube([[0, 0, 0], [0, 0.52, 0]], 0.014, { m: "timber", sides: 5 }), k.at(0, 0.5, 0, () => k.lathe([[0.02, 0], [0.018, 0.04], [0, 0.05]], 5, { m: "ember" }))))));
        for (let i = 0; i < 6; i++) k.at(Math.cos(i * 2.4) * 0.045 * Math.sqrt(i + 1), 0.28, Math.sin(i * 2.4) * 0.045 * Math.sqrt(i + 1), () => k.turn(k.jitter(9), 0, k.jitter(9), () => (k.tube([[0, 0, 0], [0, 0.26, 0]], 0.006, { m: "wax", sides: 3 }), k.at(0, 0.255, 0, () => k.lathe([[0.012, 0], [0, 0.03]], 4, { m: "ember" })))));
      });
      // Candles as thick as an arm.
      k.pair(() => k.at(0.52, 0, 0.08, () => {
        k.lathe([[0.13, 0], [0.13, 0.03], [0.045, 0.08], [0.045, 0.17], [0.11, 0.21], [0.11, 0.235], [0, 0.235]], 12, { m: "gold" });
        k.at(0, 0.23, 0, () => k.lathe([[0.062, 0], [0.078, 0.42], [0.066, 0.44], [0, 0.42]], 12, { m: "wax" }));
        k.lathe([[0.07, 0.38], [0.086, 0.4], [0.07, 0.42]], 12, { m: "gold" });
        k.at(0, 0.67, 0, () => k.lathe([[0, 0], [0.036, 0.035], [0.03, 0.075], [0, 0.15]], 8, { m: "flame" }));
      }));
      // 麵豬, the pig of dough, on its own tray with a bow, and a pineapple for luck between its ears.
      k.at(1.18, 0, 0.12, () => {
        k.box(0.86, 0.05, 0.62, { m: "gold", b: 0.02 });
        blob(k, [0, 0.27, -0.03], [0.31, 0.225, 0.27], "dough", 14);
        k.pair(() => {
          k.at(0.2, 0.05, 0.16, () => k.lathe([[0.072, 0.034], [0.065, 0.12]], 8, { m: "dough" }));
          k.at(0.2, 0.05, 0.16, () => k.lathe([[0.062, 0], [0.076, 0.036]], 8, { m: "snout" }));
        });
        k.at(0, 0.36, 0.17, () => {
          blob(k, [0, 0, 0], [0.205, 0.18, 0.165], "dough", 15);
          k.pair(() => k.at(0.13, 0.13, 0.02, () => k.turn(28, 0, -30, () => (k.scale(1, 1, 0.42, () => k.lathe([[0.03, -0.02], [0.075, 0.03], [0.06, 0.09], [0, 0.13]], 10, { m: "dough" })), k.at(0, 0.008, 0.02, () => k.scale(0.62, 0.66, 0.3, () => k.lathe([[0.03, -0.02], [0.075, 0.03], [0.06, 0.09], [0, 0.13]], 9, { m: "snout" })))))));
          k.at(0, -0.02, 0.145, () => (k.scale(1.25, 1, 1, () => k.turn(90, 0, 0, () => k.lathe([[0.055, 0], [0.06, 0.03], [0.045, 0.05], [0, 0.05]], 14, { m: "snout" }))), k.pair(() => dab(k, [0.024, 0, 0.049], [0.011, 0.018, 0.006], "cake", 7))));
          k.at(0, 0.045, 0.148, () => k.pair(() => (dab(k, [0.085, 0, 0], [0.02, 0.026, 0.014], "ink", 9), dab(k, [0.08, 0.009, 0.011], [0.007, 0.008, 0.005], "white", 6), dab(k, [0.13, -0.05, -0.035], [0.028, 0.018, 0.012], "blush", 8))));
          k.at(0, -0.115, 0.13, () => k.tube([[-0.04, 0.012, 0], [0, -0.006, 0.006], [0.04, 0.012, 0]], 0.008, { m: "cake", sides: 4, soft: true }));
        });
        k.at(0, 0.31, 0.02, () => k.turn(84, 0, 0, () => k.scale(1.36, 1, 1, () => k.hoop(0.185, 0.028, { m: "cake", seg: 16, sides: 5 }))));
        k.at(0, 0.53, 0.14, () => pine(0.62));
      });
      function pine(s: number) {
        k.scale(s, s, s, () => {
          k.lathe([[0, 0], [0.11, 0.02], [0.15, 0.12], [0.145, 0.24], [0.1, 0.34], [0, 0.36]], 11, { m: "pineapple" });
          for (let j = 0; j < 3; j++) k.around(6, [0.137, 0.148, 0.126][j]!, () => k.at(0, 0.075 + j * 0.095, 0, () => k.turn(90, 0, 0, () => k.lathe([[0.036, -0.01], [0, 0.022]], 3, { m: "orange" }))), j * 26);
          for (let j = 0; j < 2; j++) k.at(0, 0.33 + j * 0.045, 0, () => k.around(6 - j * 2, 0.02, () => k.turn(42 - j * 26, 0, 0, () => k.lathe([[0.028, 0], [0.03, 0.05], [0, 0.18]], 3, { m: "leaf" })), j * 30));
        });
      }
      // To the left of the censer three great pineapples, tortoises of red rice in two heaps, and peaches of long life.
      k.at(-1.0, 0, -0.18, () => (dish(0.3), [-0.13, 0.13].forEach((x) => k.at(x, 0.08, 0, () => pine(0.82)))));
      const tortoise = () => {
        k.scale(1, 0.62, 1.16, () => k.lathe([[0.1, 0], [0.118, 0.04], [0.09, 0.098], [0, 0.12]], 10, { m: "cake" }));
        k.at(0, 0.071, 0, () => k.scale(1, 0.4, 1.16, () => k.hoop(0.055, 0.01, { m: "stamp", seg: 8, sides: 3 })));
      };
      for (const [x, z] of [[-1.08, 0.27], [-1.6, 0.27]] as const) k.at(x, 0, z, () => { dish(0.25, 0.05); k.at(0, 0.055, 0, () => (k.at(-0.115, 0, 0, tortoise), k.at(0.115, 0, 0, tortoise), k.at(0, 0.075, 0, tortoise))); });
      k.at(-1.6, 0, -0.2, () => {
        dish(0.29);
        [4, 1].forEach((n, j) => k.around(n, [0.125, 0][j]!, () => k.at(0, 0.075 + j * 0.17, 0, () => k.scale(1.32, 1.32, 1.32, () => (k.lathe([[0, 0], [0.06, 0.015], [0.084, 0.06], [0.062, 0.115], [0, 0.165]], 8, { m: "peach" }), k.at(0, 0.115, 0, () => k.lathe([[0.066, -0.004], [0, 0.056]], 8, { m: "blushy" }))))), 45));
      });
      k.at(-2.02, 0, 0.12, () => tower(0.102, "apple", [5, 3, 1]));
      k.at(1.98, 0, 0.16, () => tower(0.102, "orange", [5, 3, 1]));
      // Dragon fruit with their little flames, and tea in three cups.
      k.at(1.66, 0, -0.24, () => (dish(0.24), k.around(2, 0.105, () => k.at(0, 0.075, 0, () => (blob(k, [0, 0.1, 0], [0.1, 0.1, 0.1], "dragon", 8), k.around(4, 0.09, () => k.at(0, 0.1, 0, () => k.turn(34, 0, 0, () => k.lathe([[0.022, 0], [0, 0.07]], 3, { m: "leaf" }))))))), blob(k, [0, 0.33, 0], [0.1, 0.1, 0.1], "dragon", 8)));
      k.at(0, 0, 0.42, () => k.row(3, 0.3, () => (k.lathe([[0.03, 0], [0.05, 0.05], [0, 0.036]], 7, { m: "plate" }))));
      // Flowers at both ends of the back row.
      k.pair(() => k.at(0.42, 0, -0.32, () => {
        k.lathe([[0.06, 0], [0.095, 0.1], [0.05, 0.2], [0.07, 0.24], [0.055, 0.24]], 9, { m: "plate" });
        k.at(0, 0.2, 0, () => k.leaves(0.13, 14, { m: "leaf", size: 0.09 }));
        for (const [x, y, z, m] of [[0, 0.47, 0.04, "fringe"], [-0.1, 0.38, 0.06, "dragon"], [0.09, 0.37, 0.08, "peach"]] as const) blob(k, [x, y, z], [0.076, 0.064, 0.076], m, 8);
      }));
    });
  },
};

const GLOW = ["#ff3a2a", "#ff9a2a", "#ffd24a", "#58d684", "#3ec6e8", "#6f8cff", "#c07aff", "#ff7ab8"] as const;
/** 花燈牆: lanterns that school children have painted, every one in a colour of its own, and under some of them a riddle on a slip of paper. */
const lanternWall: Model = {
  scale: CLOSE,
  mats: { ...paints("red", "crimson", "gold", "bulb", "letters", "tile"), ...Object.fromEntries(GLOW.map((c, i) => [`glow${i}`, lit(c, 0.78)])), paint: cloth("#8c1216"), snow: lit("#fff3da", 0.85), leaf: cloth("#1f7a4a"), petal: cloth("#e8387a"), slip: { c: "#ffe9b0", t: T.glow, r: 0.6, g: 0.4 }, ink: cloth("#2a1a1c") },
  parts: Object.fromEntries([0, 1, 2].map((j) => [`row${j}`, { at: [0, 2.72 - j * 0.86, 0.06], axis: [1, 0, 0], swing: 0.3 }])),
  build(k) {
    // Three posts of red lacquer on stones, with rails between them and a roof of tiles.
    for (const x of [-2.36, 2.36]) k.at(x, 0, 0, () => (k.lathe([[0.1, 0.1], [0.09, 3.02]], 12, { m: "red" }), k.lathe([[0.2, 0], [0.21, 0.07], [0.12, 0.17]], 14, { m: "gold" })));
    for (const [y, h] of [[2.86, 0.16], [0.05, 0.08]] as const) k.at(0, y, 0, () => k.box(4.72, h, 0.12, { m: "crimson", b: 0.02 }));
    for (const j of [1, 2]) k.at(0, 2.74 - j * 0.86, -0.02, () => k.box(4.68, 0.05, 0.06, { m: "red", b: 0.012 }));
    for (const s of [1, -1]) k.at(0, 3.28, 0, () => k.turn(0, s > 0 ? 0 : 180, 0, () => k.turn(32, 0, 0, () => (k.at(0, -0.03, 0.2, () => k.box(4.98, 0.04, 0.42, { m: "crimson", b: 0 })), s > 0 && k.row(19, 4.84, () => k.tube([[0, 0, 0], [0, 0, 0.42]], 0.058, { m: "tile", sides: 6 }))))));
    k.tube([[-2.5, 3.38, 0], [-2.2, 3.31, 0], [2.2, 3.31, 0], [2.5, 3.38, 0]], 0.055, { m: "gold", sides: 7, soft: true });
    k.pair(() => k.tube([[0.42, 2.9, 0.06], [0.42, 2.6, 0.08]], 0.014, { m: "gold", sides: 4 }));
    k.at(0, 2.02, 0.06, () => board(k, "燈謎", 0.44, "crimson", "gold"));
    // What they have painted: a word for luck, a blossom, a carp, a hare, bamboo.
    const picture = (kind: number, r: number, x: number, y: number) => k.at(0, 0, r * 1.0, () => {
      if (kind === 0) script(k, "吉平安"[(x + y) % 3]!, r * 0.86, "paint", { bold: 0.105 });
      else if (kind === 1) ([0, 1, 2, 3, 4].forEach((i) => k.turn(0, 0, i * 72, () => dab(k, [0, r * 0.27, -r * 0.05], [r * 0.17, r * 0.19, r * 0.07], "petal", 6))), dab(k, [0, 0, 0], [r * 0.12, r * 0.12, r * 0.08], "snow", 8), k.at(-r * 0.4, -r * 0.42, -r * 0.14, () => k.turn(0, 0, 50, () => dab(k, [0, 0, 0], [r * 0.09, r * 0.24, r * 0.05], "leaf", 7))));
      else if (kind === 2) (k.turn(0, 0, 24, () => (dab(k, [r * 0.08, 0, 0], [r * 0.36, r * 0.21, r * 0.08], "paint", 9), k.prism([[-r * 0.2, 0], [-r * 0.6, r * 0.26], [-r * 0.5, 0], [-r * 0.6, -r * 0.26]], r * 0.05, { m: "paint", b: 0 }), dab(k, [r * 0.26, r * 0.05, r * 0.06], [r * 0.05, r * 0.05, r * 0.04], "snow", 6))));
      else if (kind === 3) (k.at(0, -r * 0.08, 0, () => (dab(k, [0, 0, -r * 0.04], [r * 0.36, r * 0.32, r * 0.1], "snow", 11), k.pair(() => k.turn(0, 0, -14, () => dab(k, [r * 0.12, r * 0.45, -r * 0.1], [r * 0.09, r * 0.27, r * 0.06], "snow", 6))), k.pair(() => (dab(k, [r * 0.14, r * 0.03, r * 0.05], [r * 0.045, r * 0.06, r * 0.03], "ink", 5), dab(k, [r * 0.23, -r * 0.09, r * 0.03], [r * 0.055, r * 0.035, r * 0.02], "petal", 5))))));
      else for (const [px, a, h] of [[-0.18, 8, 1.2], [0.14, -6, 1.0]] as const) k.at(px * r, -r * 0.55, -r * 0.03, () => k.turn(0, 0, a, () => (k.tube([[0, 0, -r * 0.08], [0, r * h * 0.5, r * 0.05], [0, r * h, -r * 0.1]], r * 0.045, { m: "leaf", sides: 4 }), [0.45, 0.8].forEach((t, i) => k.at(0, r * h * t, r * 0.02, () => k.turn(0, 0, i % 2 ? 62 : -58, () => dab(k, [0, r * 0.17, 0], [r * 0.06, r * 0.19, r * 0.03], "leaf", 6)))))));
    });
    for (let j = 0; j < 3; j++) k.moving(`row${j}`, () => k.row(7, 4.02, (i) => {
      if (!j && i > 1 && i < 5) return;
      const r = 0.27, m = `glow${(i * 3 + j * 2) % 8}`, tall = (i + j) % 3 === 1 ? 1.12 : 0.88;
      k.at(0, 2.72 - j * 0.86, 0.06, () => {
        k.lathe([[0.01, -0.09], [0.01, 0]], 4, { m: "gold" });
        k.at(0, -0.08 - r * tall, 0, () => {
          k.lathe(Array.from({ length: 6 }, (_, q): V2 => { const a = 0.36 + ((Math.PI - 0.72) * q) / 5; return [Math.sin(a) * r, -Math.cos(a) * r * tall]; }), 14, { m });
          for (const s of [1, -1]) k.at(0, s * r * tall * 0.93 - 0.02, 0, () => k.lathe([[r * 0.4, 0], [r * 0.42, 0.04], ...(s > 0 ? [[0, 0.05] as const] : [])], 7, { m: "gold" }));
          k.turn(-4, 0, 0, () => picture((i * 2 + j * 3) % 5, r * 0.98, i, j));
          if ((i + j) % 2) k.at(0, -r * tall - 0.09, 0, () => k.lathe([[0.034, -0.1], [0.026, 0], [0.012, 0.05]], 7, { m: "paint" }));
          else k.at(0, -r * tall - 0.2, 0.02, () => (k.box(0.13, 0.17, 0.01, { m: "slip", b: 0 }), k.at(0, 0.03, 0.007, () => k.box(0.014, 0.11, 0.006, { m: "ink", b: 0 }))));
        });
      });
    }));
    bulbs(k, Array.from({ length: 10 }, (_, i): V3 => [-2.16 + i * 0.48, 2.98, 0.34]), 0.036);
  },
};

export const CARTS: Record<string, Model> = { cartSausage, cartFloss, cartFish, cartHaw, cartToys, cartPeanut, altar, lanternWall };
