/** Grown-ups: those who would rather not, those who never have, and those who must stay where they are. */
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { BASE, blob, body, bowtie, cloth, coat, dome, glasses, GOLD, head, held, hood, lock, model, onHead, pack, PALM, shine, skull, toy, worn } from "../chibi.ts";
import type { Doll } from "../chibi.ts";

// ---- what grown-ups wear ----

/** The outline `body` gives a trunk: half its width, and where. */
const RIBS: readonly V2[] = [[0.14, 0.165], [0.152, 0.19], [0.148, 0.26], [0.122, 0.34], [0.075, 0.4]];
function girth(y: number) {
  const i = Math.max(1, RIBS.findIndex((p) => p[1] >= y)), [r, a] = RIBS[i - 1]!, [q, b] = RIBS[i]!;
  return r + ((q - r) * (y - a)) / (b - a);
}
/** Something worn over the trunk from one height to another, `open` degrees wide in front. */
function over(k: Kit, m: string, low: number, high: number, { open = 0, out = 0.012, wide = 1 } = {}) {
  const at = [low, ...RIBS.map((p) => p[1]).filter((y) => y > low + 0.005 && y < high - 0.005), high];
  k.lathe([[girth(low) * wide - 0.006, low - 0.004], ...at.map((y): V2 => [girth(y) * wide + out, y]), [girth(high) * wide - 0.006, high + 0.006]], 16, { m, from: open / 2, span: 360 - open });
}
/** A seam, a strap or a lapel: a bar laid along the trunk through places given by angle and height. */
const seam = (k: Kit, m: string, way: readonly V2[], r: number, r2 = r, out = 0.006) => k.tube(way.map(([a, y]): V3 => { const t = (a * Math.PI) / 180, d = girth(y) + out; return [Math.sin(t) * d, y, Math.cos(t) * d]; }), r, { m, sides: 5, r2, soft: true });
/** The front of a jacket: a shirt between two lapels. */
function suit(k: Kit) {
  k.at(0, 0.235, 0.139, () => k.turn(-20, 0, 0, () => k.prism([[0, 0], [0.066, 0.15], [-0.066, 0.15]], 0.036, { m: "shirt", b: 0 })));
  k.pair(() => seam(k, "lapel", [[38, 0.383], [31, 0.335], [3, 0.228]], 0.023, 0.013));
}
/** Hair at the back and over the ears, for under a hat; it begins `from` degrees beside the nose. */
const nape = (k: Kit, low = 0.55, m = "hair", puff = 0.024, from = 62) => k.lathe([[skull(low) - 0.012, low - 0.012], [skull(low) + puff * 0.7, low], [skull(low + 0.05) + puff * 1.15, low + 0.05], [skull(0.68) + puff * 1.15, 0.685], [skull(0.79) + puff, 0.787], [skull(0.85) + puff * 0.4, 0.85]], 17, { m, from, span: 360 - from * 2 });
/** All of the hair but the fringe. */
function mop(k: Kit, low: number, m = "hair", puff = 0.024) {
  nape(k, low, m, puff);
  k.lathe([[skull(0.79) + puff * 0.3, 0.763], ...dome(skull(0.79) + puff, 0.785, 0.165 + puff * 0.6)], 19, { m });
}
/** A fringe of a few thick locks with round ends, combed out of one place to those given by angle and height, and one before either ear down to `low`. */
function fringe(k: Kit, from: number, to: readonly V2[], { r = 0.056, low = 0.61, m = "hair" } = {}) {
  for (const [a, y] of to) lock(k, from + (a - from) * 0.35, 0.89, a, y, r, { m, tip: 0.62, out: -0.018, lift: 0.004 });
  k.pair(() => lock(k, 50, 0.85, 66, low, 0.056, { m, tip: 0.62, out: -0.018, lift: 0.008 }));
}
/** Wool, curls and beards are made of these: half a ball that looks out of the head at an angle and a height. */
const puff = (k: Kit, a: number, y: number, r: number, m: string, out = 0) => onHead(k, a, y, out, () => k.turn(90, 0, 0, () => k.lathe([[0.94, -0.34], [0.96, 0.28], [0.6, 0.8], [0, 1]].map(([w, h]): V2 => [w! * r, h! * r]), 7, { m })));
/** Two soft halves of a moustache, just above the mouth. */
const moustache = (k: Kit, m: string) => k.pair(() => onHead(k, 11.5, 0.558, 0.004, () => k.turn(0, 0, -13, () => k.turn(90, 0, 0, () => k.scale(0.047, 0.026, 0.0205, () => k.lathe([[0.9, -0.4], [1, 0.1], [0.68, 0.72], [0, 1]], 9, { m }))))));
/** The peak of a cap, half as wide as `w` and `d` deep. */
const peak = (k: Kit, m: string, w: number, d: number, tip: number) => k.at(0, 0.004, 0.19, () => k.turn(tip, 0, 0, () => k.scale(w, 1, d, () => k.lathe([[0, -0.02], [0.96, -0.016], [1, -0.002], [0.96, 0.01], [0, 0.028]], 14, { m, from: -90, span: 180 }))));
/** A blossom of five petals, looking along +z. */
function blossom(k: Kit, r: number, m: string, eye: string) {
  k.prism(Array.from({ length: 15 }, (_, i): V2 => { const a = (i / 15) * Math.PI * 2, d = r * (i % 3 ? 1 : 0.62); return [Math.cos(a) * d, Math.sin(a) * d]; }), r * 0.18, { m, b: 0 });
  k.turn(90, 0, 0, () => k.lathe([[r * 0.34, r * 0.2], [r * 0.3, r * 0.36], [0, r * 0.44]], 7, { m: eye }));
}
/** The stick of red light of those who guard a gate. */
function baton(k: Kit) {
  k.moving("armR", () => {
    const from: V3 = [-PALM[0], PALM[1] - 0.02, PALM[2] + 0.02], on = (t: number): V3 => [from[0] - 0.075 * t, from[1] - 0.115 * t, from[2] + 0.27 * t];
    k.tube([on(-0.16), on(0.24)], 0.025, { m: "black", sides: 8 });
    k.tube([on(0.24), on(1)], 0.031, { m: "red", sides: 8, r2: 0.028, soft: true });
  });
}
/** And their cap: high, with a shining band and a golden badge. */
function watchCap(k: Kit) {
  worn(k, () => {
    k.lathe([[0.262, -0.025], [0.277, -0.018], [0.284, 0.075]], 20, { m: "band" });
    peak(k, "black", 0.21, 0.21, 16);
    k.turn(-6, 0, 0, () => {
      k.lathe([[0.27, 0.03], [0.312, 0.065], [0.338, 0.105], [0.332, 0.14], [0.285, 0.172], [0.15, 0.192], [0, 0.198]], 22, { m: "hat" });
      k.at(0, 0.098, 0.332, () => k.turn(16, 0, 0, () => {
        k.scale(1, 1, 0.4, () => blob(k, [0, 0, 0], [0.056, 0.062, 0.05], "gold", 10));
        k.at(0, 0, 0.022, () => k.prism(Array.from({ length: 10 }, (_, i): V2 => { const a = Math.PI / 2 + (i / 10) * Math.PI * 2, d = i % 2 ? 0.016 : 0.036; return [Math.cos(a) * d, Math.sin(a) * d]; }), 0.012, { m: "hat", b: 0 }));
      }));
    });
  }, 10);
}

const SNOW = cloth("#f6f1e8"), SILVER = cloth("#d3cdd0"), CREAM = cloth("#fff3dc"), INK = toy("#33363f", 0.4);
const WATCH = { ...BASE, top: coat("guard"), bottom: coat("guard", 0.72), hat: coat("guard"), vest: shine("#d8ff3a", 0.6), tape: toy("#f4f8ff", 0.25), band: shine("#d8ff3a", 0.35), red: shine("#ff2412", 3), black: toy("#23252e", 0.25), glove: cloth("#ffffff"), gold: GOLD };

export const GROWN: Record<string, Doll> = {
  // He came straight from the office, and wears a mask in case somebody else from the office is here.
  stiff: model({ ...BASE, top: coat("stiff"), bottom: coat("stiff", 0.84), lapel: coat("stiff", 0.8), hat: coat("stiff", 1.06), tie: cloth("#434a5e"), shirt: cloth("#ffffff"), bag: toy("#8a5a42", 0.45), gold: GOLD, shoe: INK }, (k) => {
    body(k);
    suit(k);
    seam(k, "tie", [[0, 0.345], [0, 0.262], [0, 0.236]], 0.015, 0.025, 0.017);
    held(k, -1, () => {
      k.at(-0.222, 0.002, 0.035, () => k.box(0.07, 0.135, 0.23, { m: "bag", b: 0.024 }));
      k.at(-0.222, 0.092, 0.035, () => k.box(0.078, 0.032, 0.044, { m: "gold", b: 0 }));
    });
    head(k, () => {
      nape(k, 0.56);
      fringe(k, 30, [[-36, 0.715], [-11, 0.737], [13, 0.752]]);
      k.lathe([[skull(0.43) - 0.004, 0.428], [skull(0.44) + 0.012, 0.438], [skull(0.5) + 0.026, 0.5], [skull(0.55) + 0.014, 0.556], [skull(0.56) - 0.004, 0.564]], 12, { m: "shirt", from: -45, span: 90 });
      k.pair(() => lock(k, 42, 0.525, 86, 0.6, 0.008, { m: "shirt", out: 0.004, lift: 0, tip: 1 }));
      worn(k, () => {
        k.lathe([[0.25, -0.02], [0.33, -0.022], [0.37, -0.004], [0.374, 0.012], [0.362, 0.018], [0.33, 0.004], [0.26, 0.004]], 22, { m: "hat" });
        k.lathe([[0.273, 0], [0.275, 0.05]], 20, { m: "tie" });
        k.lathe(dome(0.27, 0.048, 0.19), 20, { m: "hat" });
      }, 15);
    });
  }),
  // She has finished everything on her list except enjoying herself.
  "stiff 2": model({ ...BASE, top: coat("stiff"), skirt: coat("stiff", 0.78), lapel: coat("stiff", 0.8), band: coat("stiff", 1.1), bottom: cloth("#5b5f70"), shirt: cloth("#ffffff"), frame: INK, file: cloth("#fff0cf"), clip: toy("#ff9c8c"), shoe: INK }, (k) => {
    body(k);
    k.lathe([[0.13, 0.082], [0.143, 0.088], [0.156, 0.15], [0.156, 0.2]], 14, { m: "skirt" });
    suit(k);
    held(k, 1, () => k.at(0, 0.2, 0.215, () => k.turn(-14, 0, 6, () => {
      k.box(0.17, 0.175, 0.03, { m: "file", b: 0.01 });
      k.at(0, 0.145, 0.004, () => k.box(0.06, 0.03, 0.034, { m: "clip", b: 0 }));
    })), 0.2);
    head(k, () => {
      mop(k, 0.5);
      fringe(k, -24, [[33, 0.71], [3, 0.735]], { r: 0.057, low: 0.56 });
      k.tube([[0.09, 0.5, -0.23], [0.2, 0.45, -0.245], [0.268, 0.38, -0.12], [0.25, 0.3, 0.03], [0.225, 0.215, 0.09]], 0.074, { m: "hair", sides: 7, r2: 0.036, soft: true });
      blob(k, [0.165, 0.468, -0.245], [0.086, 0.09, 0.086], "band", 10);
      glasses(k, "frame", 0.075);
      k.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = (i - 4) * 0.45, d = Math.abs(i - 4) === 4 ? 0.215 : 0.294; return [Math.sin(a) * d, 0.655 + Math.cos(a) * 0.312, -0.02]; }), 0.036, { m: "band", sides: 5 });
      k.at(0.155, 0.945, 0.01, () => k.turn(-14, 0, -29, () => bowtie(k, [0, 0, 0], 0.27, "band")));
    }, { ears: false });
  }, 0.2),
  // It is not that cold. It is only that somebody might look.
  "stiff 3": model({ ...BASE, top: coat("stiff", 0.62), bottom: cloth("#4c5061"), wool: coat("stiff", 1.08), hat: coat("stiff", 0.96), dark: coat("stiff", 0.7), white: cloth("#ffffff"), shoe: cloth("#5c4a48") }, (k) => {
    body(k, { hand: "wool", wide: 1.1 });
    k.at(0, 0.35, 0.012, () => k.turn(-5, 0, 4, () => k.hoop(0.172, 0.07, { m: "wool", seg: 17, sides: 7 })));
    k.at(0, 0.428, 0.004, () => k.turn(7, 0, -5, () => k.hoop(0.2, 0.068, { m: "wool", seg: 19, sides: 7 })));
    // Both ends of it hang down in front, and that is where the hands are.
    k.at(0, 0.135, 0.222, () => k.turn(-12, 0, 0, () => {
      k.box(0.17, 0.235, 0.075, { m: "wool", b: 0.028 });
      for (const y of [0.034, 0.076]) k.at(0, y, 0, () => k.box(0.177, 0.022, 0.082, { m: "dark", b: 0 }));
      for (const x of [-0.052, 0, 0.052]) k.tube([[x, 0.02, 0], [x * 1.08, -0.024, 0.004]], 0.026, { m: "wool", sides: 6, soft: true });
    }));
    head(k, () => {
      nape(k, 0.56);
      fringe(k, 0, [[-37, 0.7], [-13, 0.722], [12, 0.708], [37, 0.722]], { r: 0.052 });
      worn(k, () => {
        k.lathe(dome(0.284, 0.02, 0.24), 18, { m: "hat" });
        k.lathe([[0.26, -0.035], [0.3, -0.03], [0.318, 0.005], [0.314, 0.045], [0.28, 0.065]], 20, { m: "wool" });
        blob(k, [0, 0.3, 0], [0.098, 0.09, 0.098], "white", 12);
      }, 12);
    }, { ears: false });
  }, 0.17),
  // Under the hood, under the headphones, behind the telephone: nobody is at home.
  "stiff 4": model({ ...BASE, top: coat("stiff", 0.96), bottom: cloth("#3f4658"), hood: coat("stiff"), white: cloth("#ffffff"), dark: INK, pad: toy("#ffffff"), light: shine("#9fdcff", 2.6), shoe: toy("#ffffff") }, (k) => {
    body(k, { wide: 1.05 });
    pack(k, "dark", "dark", 0.22, 0.2);
    k.pair(() => k.tube([[0.045, 0.385, 0.15], [0.05, 0.33, 0.165], [0.05, 0.285, 0.172]], 0.01, { m: "white", sides: 5, soft: true }));
    held(k, 1, () => k.at(0, 0.315, 0.33, () => k.turn(-112, 0, 0, () => {
      k.box(0.104, 0.16, 0.018, { m: "dark", b: 0.006 });
      k.at(0, 0.01, 0.003, () => k.box(0.088, 0.14, 0.018, { m: "light", b: 0 }));
    })), 0.2);
    head(k, () => {
      hood(k, "hood", 0.05);
      for (const [a, y] of [[-27, 0.688], [-2, 0.705], [25, 0.695]] as const) lock(k, a * 0.7, 0.86, a, y, 0.056, { tip: 0.62, out: -0.016, lift: 0.004 });
      k.pair(() => lock(k, 44, 0.84, 55, 0.69, 0.056, { tip: 0.8, out: 0.006, lift: 0 }));
      k.tube(Array.from({ length: 11 }, (_, i): V3 => { const a = -1.6 + i * 0.32; return [Math.sin(a) * 0.335, 0.65 + Math.cos(a) * 0.35, -0.01]; }), 0.028, { m: "dark", sides: 6 });
      k.pair(() => k.at(0.285, 0.635, -0.01, () => k.turn(0, 0, -90, () => {
        k.lathe([[0.1, 0], [0.108, 0.02], [0.1, 0.05], [0.07, 0.056]], 14, { m: "pad" });
        k.lathe([[0.088, 0.05], [0.086, 0.075], [0.06, 0.09], [0, 0.092]], 14, { m: "dark" });
      })));
    }, { ears: false });
  }, 0.2),

  // He has seen dances come and go, and this one, he says, will go.
  elder: model({ ...BASE, top: CREAM, vest: coat("elder"), hat: coat("elder", 1.04), line: cloth("#ffd9a0"), dark: cloth("#8a4526"), bottom: cloth("#6a4a3c"), snow: SNOW, wood: toy("#8c5a34"), shoe: toy("#5a3626", 0.45) }, (k) => {
    body(k);
    over(k, "vest", 0.175, 0.375, { open: 34 });
    k.pair(() => seam(k, "dark", [[34, 0.378], [20, 0.32], [17, 0.18]], 0.011, 0.011, 0.01));
    bowtie(k, [0, 0.372, 0.112], 0.12, "dark");
    held(k, -1, () => k.tube([[-0.262, 0.016, 0.15], [-0.224, 0.15, 0.088], [-0.206, 0.235, 0.09], [-0.202, 0.262, 0.118], [-0.2, 0.25, 0.15], [-0.2, 0.218, 0.158]], 0.018, { m: "wood", sides: 6, soft: true }));
    head(k, () => {
      nape(k, 0.54, "snow", 0.036);
      k.pair(() => { lock(k, 60, 0.82, 74, 0.585, 0.055, { m: "snow", tip: 0.85, out: 0 }); });
      moustache(k, "snow");
      worn(k, () => k.scale(1, 1, 1.1, () => {
        const R = 0.306, H = 0.19;
        k.lathe([[0.25, -0.03], [0.285, -0.02], [0.304, 0.008], ...dome(R, 0.03, H)], 20, { m: "hat" });
        // Two threads of the plaid each way are enough.
        for (const c of [-0.1, 0.1]) for (const across of [false, true]) k.tube(Array.from({ length: 9 }, (_, i): V3 => { const z = Math.sin(((i - 4) / 4) * 1.57) * Math.sqrt(R * R - c * c), y = Math.abs(i - 4) === 4 ? 0.006 : 0.034 + H * Math.sqrt(1 - Math.min(1, Math.hypot(c, z) / R) ** (2 / 0.82)); return across ? [z, y, c] : [c, y, z]; }), 0.011, { m: across ? "dark" : "line", sides: 4 });
        blob(k, [0, H + 0.036, 0], [0.032, 0.02, 0.032], "dark", 8);
        peak(k, "dark", 0.2, 0.17, 14);
      }), 8);
    }, { ears: false });
  }),
  // She knows what a cabbage has cost in every year since the war.
  "elder 2": model({ ...BASE, top: coat("elder"), bottom: cloth("#71463c"), band: coat("elder", 1.06), snow: SILVER, petal: CREAM, red: toy("#e8402e"), jade: toy("#5fc79a"), gold: GOLD, white: cloth("#ffffff"), leaf: cloth("#5aa845"), shoe: toy("#8f2f2c", 0.4) }, (k) => {
    body(k, { wide: 1.08 });
    for (const [a, y, r] of [[-22, 0.305, 0.037], [20, 0.245, 0.04], [-32, 0.21, 0.032], [175, 0.27, 0.044]] as const) k.turn(0, a, 0, () => k.at(0, y, girth(y) * 1.08 + 0.009, () => k.turn(-14, 0, 0, () => blossom(k, r, "petal", "red"))));
    seam(k, "petal", [[-60, 0.386], [0, 0.372], [60, 0.386]], 0.017);
    held(k, 1, () => k.at(0.236, 0.004, 0.03, () => {
      k.box(0.1, 0.13, 0.16, { m: "white", b: 0.02 });
      k.at(0, 0.034, 0, () => k.box(0.106, 0.042, 0.166, { m: "red", b: 0 }));
      for (const [x, y, z] of [[0.008, 0.26, 0.1], [0.07, 0.24, 0.06]] as const) k.tube([[x * 0.3, 0.1, 0.045], [x * 0.6, 0.19, z * 0.75], [x, y, z]], 0.02, { m: "leaf", sides: 5, r2: 0.014, soft: true });
    }));
    head(k, () => {
      mop(k, 0.53, "snow", 0.03);
      k.pair(() => { lock(k, 3, 0.86, 58, 0.735, 0.062, { m: "snow", tip: 0.8, out: 0.0, lift: 0.01 }); lock(k, 34, 0.86, 74, 0.58, 0.056, { m: "snow", tip: 0.75, out: 0.002, lift: 0.01 }); blob(k, [0.284, 0.548, 0.01], [0.021, 0.026, 0.021], "jade", 8); });
      k.at(0, 0.93, -0.045, () => k.turn(-14, 0, 0, () => {
        // A ribbon gathered into a ring.
        k.tube(Array.from({ length: 15 }, (_, i): V3 => { const t = (i / 15) * Math.PI * 2, d = 0.128 + (i % 3 ? 0.008 : -0.014); return [Math.sin(t) * d, 0, Math.cos(t) * d]; }), 0.054, { m: "band", sides: 5, closed: true });
        blob(k, [0, 0.08, 0], [0.125, 0.105, 0.125], "snow", 12);
        k.tube([[-0.17, 0.15, 0.03], [0.17, 0.06, 0.06]], 0.013, { m: "gold", sides: 5 });
        blob(k, [-0.172, 0.152, 0.03], [0.036, 0.036, 0.036], "red", 10);
      }));
    }, { ears: false });
  }),
  // It was hotter in his day, and one had a fan and did not complain.
  "elder 3": model({ ...BASE, top: SNOW, vest: coat("elder"), band: coat("elder", 1.08), shorts: cloth("#7a5a48"), leaf: cloth("#f4d794"), rib: cloth("#c08a3e"), blue: toy("#3d7fd6"), white: toy("#ffffff") }, (k) => {
    body(k, { short: true, wide: 1.14, bottom: "skin", shoe: "skin" });
    for (const [part, s] of [["legL", 1], ["legR", -1]] as const) k.moving(part, () => k.at(s * 0.072, 0, 0, () => {
      k.lathe([[0.066, 0.086], [0.08, 0.092], [0.078, 0.19]], 10, { m: "shorts" });
      k.at(0, 0, 0.022, () => k.scale(0.078, 1, 0.11, () => k.lathe([[0.95, 0], [1, 0.012], [0.95, 0.026]], 10, { m: "white" })));
      k.tube([[-0.066, 0.02, 0.06], [-0.046, 0.072, 0.055], [0, 0.094, 0.05], [0.046, 0.072, 0.055], [0.066, 0.02, 0.06]], 0.022, { m: "blue", sides: 5 });
    }));
    k.lathe([[0.12, 0.118], [0.162, 0.145], [0.17, 0.19]], 14, { m: "shorts" });
    over(k, "vest", 0.18, 0.365, { open: 56, wide: 1.14 });
    held(k, 1, () => k.at(PALM[0] + 0.01, PALM[1] - 0.02, PALM[2] + 0.035, () => k.turn(12, 12, -30, () => {
      k.tube([[0, -0.06, 0], [0, 0.12, 0]], 0.017, { m: "rib", sides: 5 });
      k.at(0, 0.205, 0, () => {
        k.prism(Array.from({ length: 16 }, (_, i): V2 => { const a = (i / 16) * Math.PI * 2; return [Math.cos(a) * 0.15, Math.sin(a) * 0.128]; }), 0.024, { m: "leaf", b: 0.008 });
        for (const a of [-48, 0, 48]) k.tube([[0, -0.1, 0], [Math.sin((a * Math.PI) / 180) * 0.12, -0.02 + Math.cos((a * Math.PI) / 180) * 0.11, 0]], 0.018, { m: "rib", sides: 4, r2: 0.0145 });
      });
    })));
    head(k, () => {
      k.lathe([[skull(0.8) + 0.002, 0.8], [skull(0.84) + 0.004, 0.84], [skull(0.87) + 0.005, 0.872], [0.09, 0.904], [0, 0.913]], 20, { m: "face" });
      for (const s of [1, -1]) for (const [a, y, r] of [[75, 0.71, 0.066], [88, 0.61, 0.08], [112, 0.655, 0.104], [146, 0.645, 0.11]] as const) puff(k, s * a, y, r, "top");
      puff(k, 180, 0.65, 0.106, "top");
      k.at(0, 0.793, -0.004, () => k.turn(-6, 0, 0, () => k.hoop(0.244, 0.043, { m: "band", seg: 20, sides: 7 })));
      onHead(k, 38, 0.835, 0.062, () => k.turn(24, 0, -8, () => bowtie(k, [0, 0, 0], 0.2, "band")));
    });
  }),
  // Whoever stands still beside her for long enough gets a pullover.
  "elder 4": model({ ...BASE, top: CREAM, bottom: coat("elder", 0.62), apron: coat("elder"), scarf: coat("elder", 1.05), snow: SILVER, gold: GOLD, needle: toy("#c98a4a"), shoe: toy("#6d3a2c", 0.45) }, (k) => {
    body(k, { skirt: 0.075, flare: 0.205 });
    over(k, "apron", 0.2, 0.34, { out: 0.018 });
    held(k, 1, () => {
      k.tube([[0.14, 0.2, 0.17], [-0.05, 0.375, 0.28]], 0.013, { m: "needle", sides: 5, soft: true });
      k.at(0, 0.1, 0.25, () => k.turn(-6, 0, 0, () => {
        k.box(0.13, 0.2, 0.035, { m: "top", b: 0.014 });
        for (const y of [0.035, 0.095]) k.at(0, y, 0, () => k.box(0.136, 0.028, 0.041, { m: "scarf", b: 0 }));
      }));
    }, 0.17);
    held(k, -1, () => k.tube([[-0.14, 0.2, 0.17], [0.05, 0.375, 0.295]], 0.013, { m: "needle", sides: 5, soft: true }), 0.17);
    head(k, () => {
      k.lathe([[0.236, 0.54], [0.29, 0.64], [0.266, 0.8]], 12, { m: "snow", from: 72, span: 216 });
      for (const s of [1, -1]) for (const [a, y, r] of [[27, 0.815, 0.086], [53, 0.78, 0.086], [73, 0.695, 0.086], [85, 0.585, 0.088], [111, 0.65, 0.108], [143, 0.62, 0.122]] as const) puff(k, s * a, y, r, "snow", 0.012);
      puff(k, 0, 0.825, 0.086, "snow", 0.012);
      puff(k, 180, 0.6, 0.116, "snow", 0.012);
      worn(k, () => {
        k.lathe([[0.27, 0.02], [0.3, 0.03], ...dome(0.304, 0.05, 0.19, 5)], 18, { m: "scarf" });
        for (const [a, l] of [[-68, 42], [68, 42], [140, 44], [-140, 44]] as const) k.turn(0, a, 0, () => { const t = (l * Math.PI) / 180; k.at(0, 0.05 + 0.19 * Math.sin(t), 0.304 * Math.cos(t) ** 0.82, () => k.turn(90 - l - 4, 0, 0, () => k.lathe([[0.034, -0.012], [0.03, 0.008], [0, 0.014]], 7, { m: "top" }))); });
        // The knot is on top, and its ends stand up like the ears of a hare.
        k.at(0, 0.165, 0.2, () => {
          k.pair(() => k.turn(-6, 0, -38, () => k.scale(1, 1, 0.55, () => k.lathe([[0.022, 0], [0.052, 0.06], [0.056, 0.1], [0.036, 0.135], [0, 0.146]], 8, { m: "scarf" }))));
          blob(k, [0, 0.005, 0.015], [0.046, 0.04, 0.04], "scarf", 8);
        });
      }, 20);
      glasses(k, "gold", 0.07);
    }, { ears: false });
  }, 0.17),
  // He came down from the mountain for tea, and says that the tea was better there.
  "elder 5": model({ ...BASE, top: coat("elder"), hat: coat("elder", 1.06), fur: cloth("#8f4a2a"), bottom: cloth("#5d4a44"), snow: SNOW, clay: toy("#9c4630", 0.35), shoe: cloth("#4b342c") }, (k) => {
    body(k, { wide: 1.08 });
    k.lathe([[0.14, 0.142], [0.182, 0.158], [0.188, 0.194], [0.168, 0.218], [0.184, 0.262], [0.156, 0.292], [0.158, 0.33], [0.085, 0.394]], 14, { m: "top" });
    held(k, -1, () => {
      const [x, y, z]: V3 = [-0.205, 0.165, 0.13];
      blob(k, [x, y, z], [0.074, 0.06, 0.074], "clay", 10);
      k.at(x, y, z, () => k.lathe([[0.046, 0.045], [0.034, 0.066], [0.01, 0.072], [0.018, 0.088], [0, 0.1]], 8, { m: "clay" }));
      k.tube([[x, y - 0.01, z + 0.05], [x, y + 0.005, z + 0.095], [x, y + 0.05, z + 0.118]], 0.022, { m: "clay", sides: 6, r2: 0.013 });
    });
    head(k, () => {
      nape(k, 0.54, "snow", 0.03, 80);
      moustache(k, "snow");
      k.at(0, 0.18, 0.246, () => k.turn(-17, 0, 0, () => k.scale(1, 1, 0.68, () => k.lathe([[0, 0], [0.036, 0.006], [0.062, 0.04], [0.106, 0.13], [0.128, 0.21], [0.118, 0.27], [0, 0.325]], 12, { m: "snow" }))));
      for (const s of [1, -1]) for (const [a, y, r] of [[25, 0.45, 0.062], [48, 0.478, 0.068], [68, 0.56, 0.068]] as const) puff(k, s * a, y, r, "snow", -0.006);
      worn(k, () => {
        k.lathe([[0.262, -0.02], [0.288, -0.01], [0.3, 0.03], ...dome(0.302, 0.05, 0.21)], 18, { m: "hat" });
        // The front is turned up, and the fur comes out.
        k.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = (i - 4) * 0.27; return [Math.sin(a) * 0.29, 0.045 - Math.abs(i - 4) * 0.004, Math.cos(a) * 0.29]; }), 0.062, { m: "fur", sides: 8, soft: true });
      }, 10);
      k.pair(() => onHead(k, 92, 0.645, 0.022, () => k.turn(90, 0, 0, () => k.scale(0.1, 0.06, 0.18, () => {
        k.lathe([[1, -0.3], [0.96, 0.34], [0.6, 0.82], [0, 1]], 12, { m: "hat" });
        k.lathe([[0, -0.62], [0.95, -0.6], [1.16, -0.3], [1.14, 0.05], [0.96, 0.2]], 12, { m: "fur" });
      }))));
    }, { ears: false });
  }),

  // Nothing gets past him, and so far nothing has tried.
  guard: model({ ...WATCH, shoe: toy("#23252e", 0.3) }, (k) => {
    body(k, { hand: "glove", wide: 1.12 });
    k.at(0, 0, 0.014, () => k.scale(1.1, 1, 1.22, () => {
      k.lathe([[0.12, 0.146], [0.158, 0.156], [0.174, 0.2], [0.168, 0.26], [0.142, 0.33], [0.108, 0.376], [0.07, 0.386]], 18, { m: "vest" });
      k.lathe([[0.168, 0.19], [0.18, 0.194], [0.1785, 0.226], [0.168, 0.23]], 18, { m: "tape" });
      k.pair(() => k.tube([[0.075, 0.215, 0.162], [0.075, 0.27, 0.152], [0.07, 0.335, 0.122], [0.064, 0.378, 0.07]], 0.014, { m: "tape", sides: 5 }));
    }));
    baton(k);
    head(k, () => {
      nape(k, 0.59);
      k.pair(() => lock(k, 58, 0.84, 70, 0.63, 0.05, { tip: 0.7, out: -0.008 }));
      moustache(k, "hair");
      watchCap(k);
    });
  }),
  // One blow of her whistle and even the pigeons queue.
  "guard 2": model({ ...WATCH, shoe: toy("#ffffff", 0.3) }, (k) => {
    body(k, { hand: "glove", skirt: 0.105, flare: 0.19 });
    over(k, "vest", 0.2, 0.375, { out: 0.014 });
    k.lathe([[0.152, 0.226], [0.169, 0.228], [0.1665, 0.256], [0.152, 0.258]], 16, { m: "tape" });
    k.pair(() => seam(k, "black", [[60, 0.39], [22, 0.34], [2, 0.296]], 0.008, 0.008, 0.018));
    k.at(0.018, 0.278, 0.172, () => k.turn(0, 0, 90, () => k.drum(0.027, 0.036, 9, { m: "gold", b: 0 })));
    baton(k);
    head(k, () => {
      nape(k, 0.5);
      fringe(k, 28, [[-36, 0.7], [-11, 0.727], [13, 0.748]], { low: 0.53 });
      k.tube([[0.13, 0.66, -0.21], [0.27, 0.71, -0.29], [0.38, 0.6, -0.27], [0.39, 0.44, -0.2], [0.44, 0.34, -0.19]], 0.082, { m: "hair", sides: 7, r2: 0.036, soft: true });
      blob(k, [0.19, 0.682, -0.243], [0.104, 0.108, 0.104], "band", 10);
      watchCap(k);
    }, { ears: false });
  }),
};
