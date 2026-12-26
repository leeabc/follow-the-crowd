/** Those who are quick to dance: children in yellow, easy-going people in green, and in blue whoever was just passing by. */
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { BASE, body, cloth, coat, glasses, head, held, model, onHead, pack, skull, toy, worn } from "../chibi.ts";
import type { Doll } from "../chibi.ts";

const CREAM = cloth("#fff6e0"), WHITE = cloth("#f6f8ff"), INK = toy("#2b2024", 0.2);

/** Something round and smooth about a middle, with no more to it than it needs: half its width, height and depth. */
const puff = (k: Kit, at: V3, r: V3, m: string, sides = 7, n = 5) => k.at(...at, () => k.scale(...r, () => k.lathe(Array.from({ length: n + 1 }, (_, i): V2 => [Math.sin((i / n) * Math.PI), -Math.cos((i / n) * Math.PI)]), sides, { m })));

// ---- hair ----

/** Hair on top and down the back to `low`, free of the face. */
function crown(k: Kit, low = 0.55) {
  const top: V2[] = [[0.278, 0.75], [0.262, 0.82], [0.215, 0.888], [0.13, 0.938], [0, 0.958]];
  k.lathe([[skull(low) - 0.012, low - 0.014], [skull(low) + 0.02, low], [skull(low + 0.06) + 0.026, low + 0.06], [0.289, 0.67], ...top], 15, { m: "hair", from: 62, span: 236 });
  k.lathe([[skull(0.76), 0.756], [0.272, 0.768], ...top.slice(1)], 8, { m: "hair", from: -62, span: 124 });
}
/** A plump lock lying flat on the head, round at its lower end: `w` half its width, `l` half its length, `tilt` degrees askew. */
const petal = (k: Kit, a: number, y: number, { w = 0.062, l = 0.082, tilt = 0 } = {}) => onHead(k, a, y, 0.002, () => k.turn(0, 0, tilt, () => k.scale(w, l, w * 0.46, () => k.lathe([[0, -1], [0.45, -0.88], [0.84, -0.5], [1, 0], [0.86, 0.52], [0.48, 0.87], [0, 1]], 5, { m: "hair", from: -90, span: 180 }))));
/** Bangs of plump locks: each `[degrees from the nose, height, tilt, width]`. */
function fringe(k: Kit, locks: readonly (readonly [number, number, number?, number?])[]) {
  k.lathe([[skull(0.775) + 0.004, 0.768], [skull(0.79) + 0.018, 0.785], [skull(0.87) + 0.018, 0.87]], 9, { m: "hair", from: -66, span: 132 });
  for (const [a, y, tilt, w] of locks) petal(k, a, y, { tilt, w });
}
const EVEN = [[-52, 0.762, -10], [-26, 0.772, -5], [0, 0.776], [26, 0.772, 5], [52, 0.762, 10]] as const;
/** The back of the hair, for whoever hides the top of it under a hat. */
const nape = (k: Kit, low = 0.53) => k.lathe([[skull(low) - 0.012, low - 0.014], [skull(low) + 0.02, low], [skull(low + 0.06) + 0.028, low + 0.06], [0.29, 0.68], [0.262, 0.83]], 15, { m: "hair", from: 60, span: 240 });
/** A band over the hair from ear to ear, `wide` to either side. */
const alice = (k: Kit, m: string, r = 0.026, z = 0.03, wide = 0.277) => k.tube(Array.from({ length: 9 }, (_, i): V3 => { const t = ((i / 8 - 0.5) * 172 * Math.PI) / 180; return [Math.sign(t) * Math.abs(Math.sin(t)) ** 0.75 * (i % 8 ? wide : wide - 0.034), 0.655 + Math.cos(t) ** 0.75 * 0.295, z * Math.cos(t)]; }), r, { m, sides: 5 });

// ---- hats and hoods ----

/** The outline of a cap that sits close, from the rim to the top. */
const SNUG: V2[] = [[0.266, -0.03], [0.283, -0.018], [0.29, 0.04], [0.276, 0.11], [0.234, 0.175], [0.155, 0.22], [0.07, 0.24], [0, 0.243]];
/** The peak of a cap, for use inside of `worn`. */
const peak = (k: Kit, m: string, dip: number) => k.at(0, 0.012, 0.2, () => k.turn(dip, 0, 0, () => k.scale(0.215, 1, 0.2, () => k.lathe([[0.9, -0.022], [1, -0.008], [0.94, 0.012], [0, 0.05]], 14, { m, from: -90, span: 180 }))));
/** A hood drawn up round the whole face, with a thick soft edge. `tip` is how far it runs to a point behind. */
const cowl = (k: Kit, m: string, tip = 0, edge = m) => k.at(0, 0.655, 0, () => k.turn(102, 0, 0, () => {
  k.lathe([[0, -0.31 - tip], [0.1 - tip * 0.4, -0.295 - tip * 0.5], [0.2, -0.24], [0.275, -0.15], [0.311, -0.03], [0.302, 0.06], [0.262, 0.13]], 22, { m });
  k.at(0, 0.125, 0, () => k.hoop(0.254, 0.038, { m: edge, seg: 20, sides: 6 }));
}));
/** Round ears of a beast, and what is inside of them. */
const ears = (k: Kit, m: string, inner: string, r: number, x: number, y: number) => k.pair(() => k.at(x, y, -0.01, () => k.turn(0, 0, -30, () => {
  puff(k, [0, 0, 0], [r, r, r * 0.6], m, 10);
  puff(k, [0, -0.005, r * 0.36], [r * 0.62, r * 0.62, r * 0.36], inner, 8);
})));
/** A bow of puffed ribbon, facing +z. */
const ribbon = (k: Kit, at: V3, w: number, m: string) => k.at(...at, () => {
  k.pair(() => k.turn(0, 0, -82, () => k.scale(w, w, w * 0.5, () => k.lathe([[0.05, 0.02], [0.34, 0.41], [0.39, 0.54], [0.38, 0.62], [0.31, 0.69], [0.16, 0.73], [0, 0.735]], 7, { m }))));
  puff(k, [0, 0, 0], [w * 0.14, w * 0.17, w * 0.18], m, 6, 4);
});

// ---- clothes ----

/** A star to be sewn on. */
const STAR = Array.from({ length: 10 }, (_, i): V2 => { const t = (i / 10 + 0.25) * Math.PI * 2, d = i % 2 ? 0.029 : 0.052; return [Math.cos(t) * d, Math.sin(t) * d]; });
/** A round collar lying on the shoulders. */
const collar = (k: Kit, m: string, r = 0.137, low = 0.336) => k.lathe([[r - 0.01, low - 0.004], [r, low + 0.006], [0.086, 0.402]], 14, { m });
/** The bib and braces of dungarees, and two buttons that hold them. */
function bib(k: Kit, m: string, button: string) {
  k.lathe([[0.144, 0.152], [0.159, 0.185], [0.152, 0.268]], 14, { m });
  k.lathe([[0.158, 0.23], [0.155, 0.27], [0.137, 0.322], [0.128, 0.326]], 7, { m, from: -36, span: 72 });
  k.pair(() => {
    k.tube([[0.066, 0.322, 0.118], [0.074, 0.372, 0.074], [0.066, 0.4, -0.03], [0.068, 0.33, -0.116], [0.06, 0.24, -0.146]], 0.017, { m, sides: 4 });
    puff(k, [0.064, 0.312, 0.126], [0.016, 0.016, 0.011], button, 6, 4);
  });
}
/** Buttons down the front, at heights and how far out. */
const buttons = (k: Kit, m: string, at: readonly V2[], r: number) => { for (const [y, z] of at) puff(k, [0, y, z], [r, r, r * 0.6], m, 6, 4); };
/** The outline of a flower with five round petals. */
const PETALS = Array.from({ length: 15 }, (_, i): V2 => { const t = ((i + 0.5) / 7.5 + 0.1) * Math.PI, d = i % 3 === 2 ? 0.52 : 1; return [Math.cos(t) * d, Math.sin(t) * d]; });
/** A flower on a round body, `a` degrees from the front. */
const flower = (k: Kit, a: number, y: number, out: number, r: number, m: string) => k.turn(0, a, 0, () => k.at(0, y, out, () => k.turn(-12, 0, a, () => k.scale(r, r, 1, () => k.prism(PETALS, 0.012, { m, b: 0 })))));

// ---- things in the hand ----

/** Something held upright before a hand, leaning out by `out` degrees: the left if `s` is 1, the right if it is -1. */
const treat = (k: Kit, s: 1 | -1, f: () => void, out = 14, front = 14) => held(k, s, () => k.at(s * 0.205, 0.148, 0.075, () => k.turn(front, 0, -s * out, f)));
/** A beaker of something with milk, a fat straw in it and pearls at the bottom. */
function tea(k: Kit, pearl: string) {
  k.at(0, -0.045, 0, () => {
    k.lathe([[0, 0], [0.05, 0.004], [0.065, 0.145]], 11, { m: "tea" });
    k.around(5, 0.046, (i) => puff(k, [0, 0.024 + (i % 2) * 0.016, 0], [0.018, 0.018, 0.014], pearl, 5, 4));
    k.lathe([[0.066, 0.138], [0.071, 0.15], [0.052, 0.18], [0, 0.188]], 11, { m: "white" });
    k.tube([[0.006, 0.17, 0], [0.026, 0.265, 0.004]], 0.0145, { m: "straw", sides: 6 });
  });
}

export const YOUNG: Record<string, Doll> = {
  // The yellow cap every school child in Taiwan has worn, a smock with a flower on it, and a satchel that was bought to grow into.
  kid: model({ ...BASE, top: coat("kid"), hat: coat("kid"), bottom: cloth("#3d5a9e"), bag: toy("#ef4a3c"), white: CREAM, shoe: toy("#ef4a3c") }, (k) => {
    body(k, { sleeve: "white" });
    pack(k, "bag", "bag", 0.27, 0.24);
    k.pair(() => k.tube([[0.07, 0.4, -0.06], [0.092, 0.375, 0.07], [0.112, 0.28, 0.122], [0.142, 0.2, 0.05]], 0.016, { m: "bag", sides: 5 }));
    collar(k, "white");
    flower(k, 0, 0.27, 0.149, 0.036, "white");
    head(k, () => {
      nape(k);
      fringe(k, EVEN);
      worn(k, () => {
        k.lathe(SNUG, 20, { m: "hat" });
        peak(k, "hat", 24);
        puff(k, [0, 0.245, 0], [0.04, 0.03, 0.04], "hat");
      }, 14);
    }, { ears: false });
  }),
  // She was promised one sweet if she stayed close, and has not decided yet what it will cost to be found.
  "kid 2": model({ ...BASE, dress: coat("kid"), top: CREAM, sweet: toy("#ff5f7d"), white: toy("#fff6f0"), shoe: toy("#ff6f61"), sock: CREAM }, (k) => {
    body(k, { bottom: "sock", short: true });
    k.lathe([[0.2, 0.108], [0.222, 0.12], [0.206, 0.17], [0.16, 0.25]], 18, { m: "dress" });
    bib(k, "dress", "white");
    treat(k, -1, () => {
      k.tube([[0, -0.07, 0], [0, 0.15, 0]], 0.011, { m: "white", sides: 5 });
      k.at(0, 0.215, 0, () => k.turn(78, 0, 0, () => {
        k.at(0, -0.018, 0, () => k.lathe([[0, 0], [0.066, 0], [0.08, 0.018], [0.066, 0.036], [0, 0.036]], 12, { m: "sweet" }));
        k.tube(Array.from({ length: 11 }, (_, i): V3 => { const t = i * 1.05, d = 0.008 + i * 0.0051; return [Math.cos(t) * d, 0.018, Math.sin(t) * d]; }), 0.009, { m: "white", sides: 3 });
      }));
    }, 24);
    head(k, () => {
      crown(k, 0.53);
      fringe(k, [[-50, 0.76, -22, 0.07], [-20, 0.785, -42, 0.074], [20, 0.785, 42, 0.074], [50, 0.76, 22, 0.07]]);
      alice(k, "dress", 0.028, 0.02);
      k.pair(() => {
        k.at(0.365, 0.77, -0.03, () => k.turn(0, 0, 14, () => k.lathe([[0, -0.2], [0.034, -0.185], [0.074, -0.12], [0.098, -0.03], [0.09, 0.05], [0.05, 0.105], [0, 0.12]], 9, { m: "hair" })));
        k.at(0.272, 0.915, 0.05, () => k.turn(-18, 14, -34, () => ribbon(k, [0, 0, 0], 0.25, "dress")));
      });
    }, { ears: false });
  }),
  // The last of the dinosaurs, up past its bedtime.
  "kid 3": model({ ...BASE, top: coat("kid"), belly: CREAM, crest: cloth("#ff8d6b"), white: toy("#ffffff"), ink: INK }, (k) => {
    body(k, { bottom: "top", shoe: "top", wide: 1.08 });
    puff(k, [0, 0.245, 0.09], [0.105, 0.105, 0.093], "belly", 12, 6);
    k.tube([[0, 0.21, -0.07], [0, 0.155, -0.19], [0.02, 0.125, -0.28], [0.06, 0.15, -0.36], [0.085, 0.21, -0.39]], 0.105, { m: "top", sides: 9, r2: 0.036, soft: true });
    const spike = (s: number) => k.scale(s * 0.55, s, s, () => k.lathe([[0.62, -0.2], [0.6, 0.1], [0.3, 0.72], [0, 0.95]], 8, { m: "crest" }));
    k.at(0.004, 0.245, -0.2, () => k.turn(-50, 0, 0, () => spike(0.055)));
    k.at(0.03, 0.185, -0.315, () => k.turn(-20, 0, 0, () => spike(0.042)));
    head(k, () => {
      cowl(k, "top");
      fringe(k, [[-26, 0.772, -14], [0, 0.778, 8], [26, 0.772, 20]]);
      puff(k, [0, 0.885, 0.165], [0.165, 0.066, 0.15], "top", 12, 6);
      k.pair(() => {
        puff(k, [0.042, 0.917, 0.288], [0.013, 0.011, 0.012], "ink", 5, 4);
        puff(k, [0.135, 0.985, 0.095], [0.062, 0.066, 0.058], "white", 10, 6);
        puff(k, [0.137, 0.99, 0.138], [0.034, 0.041, 0.022], "ink", 9);
      });
      for (const [t, s] of [[2, 0.085], [32, 0.105], [62, 0.095], [92, 0.08]] as const) k.at(0, 0.655, 0, () => k.turn(-t, 0, 0, () => k.at(0, 0.305, 0, () => spike(s))));
    }, { ears: false });
  }),
  // It has not rained for a week, but the wellingtons are new.
  "kid 4": model({ ...BASE, top: { ...coat("kid"), r: 0.38 }, hem: toy("#fffaf0"), shoe: { ...coat("kid", 0.94), r: 0.25 }, red: toy("#ff5a4e"), blue: toy("#4aa8ff"), white: toy("#ffffff"), stick: cloth("#c98f5a") }, (k) => {
    body(k, { bottom: "top", skirt: 0.17, flare: 0.19 });
    for (const [part, x] of [["legL", 0.072], ["legR", -0.072]] as const) k.moving(part, () => k.at(x, 0, 0, () => k.lathe([[0.067, 0.05], [0.07, 0.1], [0.081, 0.108], [0.081, 0.128], [0.058, 0.134]], 10, { m: "shoe" })));
    k.lathe([[0.215, 0.146], [0.228, 0.158], [0.208, 0.22], [0.17, 0.31], [0.125, 0.365], [0.08, 0.405]], 18, { m: "top" });
    k.lathe([[0.227, 0.168], [0.222, 0.186]], 18, { m: "hem" });
    buttons(k, "red", [[0.325, 0.162], [0.275, 0.186], [0.225, 0.208]], 0.018);
    treat(k, -1, () => {
      k.tube([[0, -0.08, 0], [0, 0.2, 0]], 0.011, { m: "stick", sides: 5 });
      k.at(0, 0.21, 0.022, () => {
        for (let i = 0; i < 4; i++) k.turn(0, 0, i * 90 + 12, () => k.turn(0, 24, 0, () => k.prism([[0, 0], [0.096, 0.006], [0.1, 0.034], [0.062, 0.066], [0.022, 0.05]], 0.014, { m: i % 2 ? "blue" : "red", b: 0.004 })));
        puff(k, [0, 0, 0.014], [0.02, 0.02, 0.014], "white", 7, 4);
      });
    }, 22);
    head(k, () => {
      cowl(k, "top", 0, "hem");
      k.tube([[0, 0.83, -0.02], [0, 0.94, -0.055], [0, 1.03, -0.11], [0, 1.08, -0.18], [0, 1.08, -0.25]], 0.24, { m: "top", sides: 16, r2: 0.036, soft: true });
      fringe(k, [[-26, 0.77, 18], [0, 0.778, 22], [26, 0.774, 26]]);
    }, { ears: false });
  }),
  // Grandmother knitted the tiger; the sugared tomatoes were his own idea.
  "kid 5": model({ ...BASE, hat: coat("kid"), bottom: coat("kid", 0.96), top: WHITE, stripe: cloth("#7a4a22"), cream: CREAM, sweet: toy("#f0322e", 0.12), stick: cloth("#e2b77c"), shoe: toy("#8a5a34") }, (k) => {
    body(k);
    k.lathe([[0.1385, 0.306], [0.132, 0.324]], 14, { m: "stripe" });
    bib(k, "bottom", "stripe");
    treat(k, -1, () => {
      k.tube([[0, -0.08, 0], [0, 0.285, 0]], 0.01, { m: "stick", sides: 4 });
      for (let i = 0; i < 4; i++) puff(k, [0, 0.072 + i * 0.06, 0], [0.038, 0.034, 0.038], "sweet", 6);
    }, 22);
    head(k, () => {
      nape(k, 0.56);
      fringe(k, EVEN.slice(1, 4));
      worn(k, () => {
        k.lathe([[0.288, 0.035], [0.28, 0.115], [0.225, 0.195], [0.12, 0.238], [0, 0.25]], 17, { m: "hat" });
        k.lathe([[0.262, -0.032], [0.291, -0.022], [0.303, 0.008], [0.297, 0.038], [0.276, 0.052]], 18, { m: "cream" });
        for (const a of [-1, 0, 1]) k.turn(0, a * 24, 0, () => k.at(0, 0.128, 0.263, () => k.turn(-32, 0, 0, () => puff(k, [0, 0, 0], [0.019, a ? 0.042 : 0.058, 0.014], "stripe", 6, 4))));
      }, 13);
      ears(k, "hat", "cream", 0.088, 0.2, 0.97);
      k.pair(() => {
        puff(k, [0.278, 0.665, -0.005], [0.036, 0.125, 0.082], "hat", 7);
        puff(k, [0.274, 0.522, 0.005], [0.046, 0.046, 0.046], "cream", 6);
      });
    }, { ears: false });
  }),

  // Nothing has ever been so urgent that it could not wait until the tea was finished.
  easy: model({ ...BASE, hat: cloth("#e4f4c2"), green: coat("easy"), top: CREAM, tea: toy("#d99a5e", 0.2), ink: INK, straw: toy("#ff7f9a"), white: toy("#ffffff"), shoe: toy("#ffffff") }, (k) => {
    body(k, { bottom: "green", short: true });
    bib(k, "green", "white");
    treat(k, -1, () => tea(k, "ink"));
    head(k, () => {
      nape(k);
      fringe(k, EVEN);
      k.pair(() => k.at(0.246, 0.5, 0.07, () => k.turn(0, 0, 6, () => {
        k.lathe([[0, -0.2], [0.034, -0.185], [0.02, -0.15], [0.044, -0.112], [0.034, -0.078], [0.052, -0.035], [0.038, 0.005], [0.05, 0.05], [0, 0.09]], 7, { m: "hair" });
        puff(k, [0, -0.15, 0], [0.036, 0.022, 0.036], "green", 6, 4);
      })));
      worn(k, () => {
        k.lathe([[0.26, -0.02], [0.384, -0.03], [0.392, -0.01], [0.285, 0.012]], 22, { m: "green" });
        k.lathe([[0.29, 0], [0.29, 0.07], [0.272, 0.13]], 18, { m: "green" });
        k.lathe([[0.262, 0.125], [0.226, 0.175], [0.13, 0.21], [0, 0.22]], 18, { m: "hat" });
        k.turn(0, -38, 0, () => ribbon(k, [0, 0.055, 0.31], 0.22, "green"));
      }, 20);
    }, { ears: false });
  }),
  // He has been a frog since Tuesday and sees no reason to stop.
  "easy 2": model({ ...BASE, top: coat("easy"), hat: coat("easy", 1.04), dark: cloth("#1f7a48"), belly: CREAM, bottom: cloth("#4a6fa5"), white: toy("#ffffff"), ink: INK, meat: cloth("#d98a35"), crumb: cloth("#f0b45a"), bag: toy("#fff4dc"), blush: cloth("#ff9aa8") }, (k) => {
    body(k, { shoe: "white" });
    k.at(0, 0.385, -0.03, () => k.turn(-10, 0, 0, () => k.hoop(0.125, 0.05, { m: "top", seg: 12, sides: 6 })));
    puff(k, [0, 0.225, 0.095], [0.098, 0.056, 0.075], "belly", 10);
    treat(k, -1, () => {
      k.prism([[-0.06, 0], [0.06, 0], [0.105, 0.08], [0.122, 0.15], [0.09, 0.205], [0.05, 0.2], [0.012, 0.238], [-0.05, 0.232], [-0.086, 0.19], [-0.118, 0.16], [-0.1, 0.08]], 0.056, { m: "meat", b: 0.02 });
      for (const [x, y, s] of [[-0.05, 0.17, 1], [0.05, 0.155, 1], [0.005, 0.2, 1], [-0.02, 0.185, -1], [0.05, 0.17, -1]] as const) puff(k, [x, y, s * 0.026], [0.024, 0.018, 0.01], "crumb", 5, 3);
      k.at(0, -0.055, 0, () => k.scale(1, 1, 0.5, () => k.lathe([[0, 0], [0.05, 0.01], [0.092, 0.1], [0.098, 0.13]], 10, { m: "bag" })));
    }, 24);
    head(k, () => {
      nape(k);
      fringe(k, [[-46, 0.765, 14], [-20, 0.775, 18], [6, 0.78, 22], [34, 0.772, 30]]);
      worn(k, () => {
        k.lathe([[0.272, -0.03], [0.294, -0.02], [0.302, 0.045], [0.286, 0.12], [0.24, 0.18], [0.155, 0.222], [0, 0.238]], 20, { m: "hat" });
        k.tube([-34, -17, 0, 17, 34].map((a): V3 => { const t = (a * Math.PI) / 180; return [Math.sin(t) * 0.3, 0.048 + 0.03 * (a / 34) ** 2, Math.cos(t) * 0.3]; }), 0.011, { m: "dark", sides: 5, soft: true });
        k.pair(() => k.turn(0, 46, 0, () => puff(k, [0, 0.055, 0.298], [0.032, 0.021, 0.01], "blush", 7, 4)));
      }, 13);
      k.pair(() => {
        puff(k, [0.148, 0.995, 0.045], [0.092, 0.092, 0.084], "hat", 9);
        puff(k, [0.152, 1.008, 0.088], [0.067, 0.069, 0.056], "white", 9);
        puff(k, [0.146, 1.01, 0.129], [0.038, 0.045, 0.022], "ink", 8);
      });
    }, { ears: false });
  }),
  // On holiday wherever he is, provided there is melon.
  "easy 3": model({ ...BASE, top: coat("easy"), hat: coat("easy", 1.04), white: toy("#ffffff"), bottom: cloth("#f3e3bd"), ink: INK, melon: toy("#ff4b55"), rind: toy("#2f9e54"), shoe: toy("#8a5a3a") }, (k) => {
    body(k, { wide: 1.24, short: true });
    k.lathe([[0.176, 0.16], [0.194, 0.172], [0.19, 0.25], [0.158, 0.335], [0.09, 0.405]], 16, { m: "top" });
    for (const [a, y, out, r] of [[-30, 0.22, 0.188, 0.046], [26, 0.265, 0.178, 0.042], [150, 0.235, 0.187, 0.046], [-140, 0.28, 0.176, 0.044]] as const) flower(k, a, y, out, r, "white");
    collar(k, "white", 0.12, 0.36);
    treat(k, -1, () => k.at(0, 0.03, 0.01, () => {
      const slice = (r: number, d: number, m: string) => k.prism([[0, -0.02], ...Array.from({ length: 7 }, (_, i): V2 => { const t = ((i / 6) * 100 + 40) * (Math.PI / 180); return [Math.cos(t) * r, Math.sin(t) * r]; })], d, { m, b: 0.006 });
      slice(0.15, 0.052, "melon");
      k.tube(Array.from({ length: 7 }, (_, i): V3 => { const t = ((i / 6) * 100 + 40) * (Math.PI / 180); return [Math.cos(t) * 0.152, Math.sin(t) * 0.152, 0]; }), 0.028, { m: "rind", sides: 6 });
      for (const [x, y] of [[-0.034, 0.092], [0.034, 0.094], [0, 0.058]] as const) puff(k, [x, y, 0.026], [0.008, 0.012, 0.006], "ink", 5, 4);
    }), 20);
    head(k, () => {
      nape(k);
      fringe(k, [[-30, 0.775, 10], [0, 0.782, 0], [30, 0.775, -10]]);
      glasses(k, "ink", 0.08);
      worn(k, () => {
        k.lathe([[0.27, -0.03], [0.355, -0.065], [0.368, -0.052], [0.302, 0.028], [0.292, 0.06], [0.272, 0.17], [0.235, 0.205], [0, 0.222]], 22, { m: "hat" });
        k.lathe([[0.306, 0.03], [0.297, 0.075]], 22, { m: "white" });
      }, 15);
    }, { ears: false });
  }),
  // She knows every stall, every price and what it was last year.
  "easy 4": model({ ...BASE, top: coat("easy"), visor: { ...coat("easy", 1.04), r: 0.16 }, white: toy("#ffffff"), pink: toy("#ff8fb0"), bottom: cloth("#37604c"), fan: coat("easy", 0.9), tea: toy("#d98236", 0.1), shoe: toy("#ff8fb0") }, (k) => {
    body(k, { wide: 1.22, short: true });
    for (const [a, y, out, r, m] of [[-26, 0.225, 0.183, 0.044, "white"], [26, 0.265, 0.179, 0.044, "pink"]] as const) flower(k, a, y, out, r, m);
    treat(k, -1, () => {
      k.tube([[0, -0.07, 0], [0, 0.1, 0]], 0.013, { m: "white", sides: 5 });
      k.at(0, 0.185, 0, () => k.turn(84, 0, 0, () => {
        k.at(0, -0.009, 0, () => k.lathe([[0, 0], [0.103, 0], [0.112, 0.009], [0.103, 0.018], [0, 0.018]], 14, { m: "fan" }));
      }));
      k.at(0, 0.185, 0.011, () => k.scale(0.066, 0.066, 1, () => k.prism(PETALS, 0.01, { m: "white", b: 0 })));
    }, 26);
    treat(k, 1, () => {
      puff(k, [0, -0.025, 0.012], [0.066, 0.068, 0.05], "tea", 9);
      k.at(0, 0.035, 0.012, () => k.lathe([[0.022, 0], [0.018, 0.016], [0.05, 0.05]], 7, { m: "white" }));
      k.tube([[0, 0.03, 0.012], [-0.02, 0.14, 0.02]], 0.011, { m: "pink", sides: 5 });
    });
    head(k, () => {
      k.lathe([[0.27, 0.78], [0.235, 0.87], [0, 0.945]], 12, { m: "hair" });
      k.lathe([[0.22, 0.5], [0.28, 0.53], [0.31, 0.6], [0.264, 0.82]], 12, { m: "hair", from: 66, span: 228 });
      for (const a of [-44, 0, 44]) petal(k, a, 0.795, { w: 0.095, l: 0.06 });
      for (const [a, y, d] of [[96, 0.61, 0.26], [264, 0.61, 0.26], [74, 0.82, 0.22], [180, 0.76, 0.24], [286, 0.82, 0.22]] as const) k.turn(0, a, 0, () => puff(k, [0, y, d], [0.1, 0.1, 0.1], "hair", 6));
      for (const x of [-0.13, 0, 0.13]) k.at(x, 0.965 - Math.abs(x) * 0.35, 0.1, () => k.turn(-90, 0, -x * 160, () => k.lathe([[0, 0.02], [0.04, 0], [0.062, 0.014], [0.062, 0.2], [0.04, 0.214], [0, 0.194]], 7, { m: "fan" })));
      worn(k, () => k.lathe([[0.262, -0.012], [0.385, -0.052], [0.392, -0.04], [0.29, 0.012], [0.284, 0.06]], 12, { m: "visor", from: -76, span: 152 }), 17);
    }, { ears: false });
  }),
  // A bear who drinks nothing but matcha, and that very slowly.
  "easy 5": model({ ...BASE, top: coat("easy", 0.96), cream: CREAM, bottom: cloth("#fff0d2"), tea: toy("#8fce5c", 0.2), white: toy("#ffffff"), straw: toy("#2f8a4c"), shoe: toy("#a5714a") }, (k) => {
    body(k, { skirt: 0.12, flare: 0.17, sleeve: "cream" });
    k.lathe([[0.2, 0.2], [0.218, 0.21], [0.2, 0.27], [0.155, 0.35], [0.08, 0.41]], 16, { m: "top" });
    k.lathe([[0.207, 0.194], [0.224, 0.202], [0.212, 0.224]], 16, { m: "cream" });
    k.pair(() => puff(k, [0.036, 0.315, 0.186], [0.03, 0.03, 0.03], "cream", 6));
    treat(k, -1, () => tea(k, "white"));
    head(k, () => {
      cowl(k, "top");
      ears(k, "top", "cream", 0.105, 0.215, 0.925);
      fringe(k, [[-34, 0.765, -26, 0.066], [-10, 0.785, -40, 0.06], [20, 0.78, 38, 0.072], [40, 0.765, 24, 0.056]]);
      k.pair(() => k.tube([[0.16, 0.8, 0.12], [0.222, 0.58, 0.16], [0.205, 0.44, 0.18], [0.165, 0.35, 0.195]], 0.05, { m: "hair", sides: 6, r2: 0.03, soft: true }));
    }, { ears: false });
  }),

  // Whoever was just passing by: a blue jersey, a crop of hair that will not lie down.
  plain: model({ ...BASE, top: coat("plain", 0.96), bottom: cloth("#2f4a86"), white: WHITE, band: coat("plain", 1.05), shoe: toy("#f4f6fb") }, (k) => {
    body(k);
    k.lathe([[0.1555, 0.225], [0.1525, 0.262]], 14, { m: "white" });
    k.at(0, 0.385, 0, () => k.hoop(0.098, 0.022, { m: "white", seg: 14, sides: 6 }));
    head(k, () => {
      crown(k, 0.53);
      fringe(k, [[-54, 0.75, 4], [-30, 0.758, 14], [-6, 0.764, 20], [18, 0.76, 26], [44, 0.75, 34]]);
      worn(k, () => k.lathe([[0.262, -0.012], [0.28, 0], [0.287, 0.034], [0.279, 0.07], [0.24, 0.092]], 20, { m: "band" }), 9);
      for (const [lean, side, l] of [[24, -38, 0.19], [8, 30, 0.21], [-40, 0, 0.17]] as const) k.at(0, 0.915, -0.02, () => k.turn(lean, 0, side, () => k.lathe([[0.03, 0], [0.052, l * 0.3], [0.052, l * 0.55], [0.034, l * 0.82], [0, l]], 7, { m: "hair" })));
    }, { ears: false });
  }),
  // She came for the music and pretends to be on her way home.
  "plain 2": model({ ...BASE, top: WHITE, dress: coat("plain"), bow: coat("plain", 1.05), sock: WHITE, shoe: toy("#2d4c9c") }, (k) => {
    body(k, { bottom: "sock", short: true });
    k.lathe([[0.2, 0.108], [0.222, 0.12], [0.2, 0.18], [0.158, 0.25], [0.15, 0.3]], 18, { m: "dress" });
    collar(k, "top");
    ribbon(k, [0, 0.36, 0.13], 0.12, "bow");
    head(k, () => {
      crown(k, 0.55);
      fringe(k, EVEN);
      k.lathe([[0.2, 0.25], [0.262, 0.262], [0.296, 0.32], [0.29, 0.42], [0.3, 0.54], [0.293, 0.68], [0.268, 0.8]], 14, { m: "hair", from: 74, span: 212 });
      k.pair(() => k.tube([[0.218, 0.8, 0.09], [0.276, 0.6, 0.095], [0.262, 0.42, 0.115], [0.225, 0.31, 0.12]], 0.046, { m: "hair", sides: 6, r2: 0.03, soft: true }));
      k.at(0, 0.99, 0.0, () => k.turn(-14, 0, 0, () => ribbon(k, [0, 0, 0], 0.38, "bow")));
      alice(k, "bow", 0.026, 0);
    }, { ears: false });
  }),
  // Nobody can see him in there, he thinks, and moves his shoulders a little.
  "plain 3": model({ ...BASE, top: coat("plain"), bottom: cloth("#e9edf6"), white: WHITE, pocket: coat("plain", 0.86), shoe: toy("#ffffff") }, (k) => {
    body(k, { wide: 1.06 });
    puff(k, [0, 0.215, 0.09], [0.112, 0.055, 0.086], "pocket", 12);
    k.pair(() => { k.tube([[0.045, 0.4, 0.13], [0.056, 0.35, 0.15], [0.058, 0.285, 0.168]], 0.0115, { m: "white", sides: 5 }); puff(k, [0.058, 0.275, 0.168], [0.019, 0.026, 0.019], "white", 6, 4); });
    head(k, () => {
      cowl(k, "top", 0.07);
      fringe(k, [[-40, 0.76, 26, 0.06], [-16, 0.765, 34, 0.074], [14, 0.778, 38, 0.07], [38, 0.785, 40, 0.054]]);
    }, { ears: false });
  }, 0.1),
  // He has read about dancing and would like to see whether it is true.
  "plain 4": model({ ...BASE, top: coat("plain", 0.94), hat: coat("plain"), cuff: coat("plain", 1.12), white: CREAM, bottom: cloth("#54483f"), ink: INK, bag: toy("#8a5a3a"), flap: toy("#a87048"), shoe: toy("#a87048") }, (k) => {
    body(k);
    pack(k, "bag", "flap", 0.29, 0.26);
    k.pair(() => k.tube([[0.07, 0.4, -0.06], [0.092, 0.375, 0.07], [0.112, 0.28, 0.122], [0.142, 0.2, 0.05]], 0.017, { m: "flap", sides: 5 }));
    k.at(0, 0.393, 0, () => k.hoop(0.112, 0.036, { m: "white", seg: 14, sides: 6 }));
    buttons(k, "white", [[0.3, 0.143], [0.245, 0.154], [0.19, 0.156]], 0.016);
    head(k, () => {
      nape(k);
      fringe(k, [[-44, 0.765, -14], [-16, 0.775, -28, 0.07], [16, 0.775, 28, 0.07], [44, 0.765, 14]]);
      glasses(k, "ink", 0.08);
      worn(k, () => {
        k.lathe([[0.29, 0.04], [0.28, 0.12], [0.242, 0.19], [0.165, 0.238], [0, 0.262]], 18, { m: "hat" });
        k.lathe([[0.272, -0.03], [0.297, -0.018], [0.304, 0.015], [0.298, 0.05], [0.276, 0.062]], 20, { m: "cuff" });
        puff(k, [0, 0.29, 0], [0.09, 0.084, 0.09], "white", 11, 6);
      }, 14);
    }, { ears: false });
  }),
  // The cardigan belonged to somebody taller, and is never coming back.
  "plain 5": model({ ...BASE, top: WHITE, knit: coat("plain"), cuff: coat("plain", 1.12), bottom: cloth("#f3dcc0"), white: toy("#ffffff"), shoe: toy("#e8697d") }, (k) => {
    body(k, { sleeve: "knit" });
    k.lathe([[0.18, 0.118], [0.196, 0.13], [0.19, 0.2], [0.168, 0.29], [0.135, 0.355], [0.088, 0.402]], 18, { m: "knit", from: 20, span: 320 });
    k.pair(() => k.tube([[0.066, 0.128, 0.182], [0.064, 0.2, 0.178], [0.056, 0.29, 0.158], [0.045, 0.36, 0.122], [0.05, 0.4, 0.06]], 0.016, { m: "cuff", sides: 5 }));
    for (const y of [0.16, 0.22, 0.28]) puff(k, [0.066, y, 0.196 - Math.max(0, y - 0.18) * 0.23], [0.015, 0.015, 0.01], "white", 6, 4);
    for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => k.tube([[s * 0.186, 0.24, 0.012], [s * 0.196, 0.185, 0.026]], 0.06, { m: "cuff", sides: 9, r2: 0.058 }));
    head(k, () => {
      crown(k, 0.53);
      fringe(k, [[-52, 0.75, -26, 0.066], [-24, 0.78, -46, 0.076], [24, 0.78, 46, 0.076], [52, 0.75, 26, 0.066]]);
      k.pair(() => k.tube([[0.225, 0.74, 0.125], [0.262, 0.62, 0.115], [0.245, 0.5, 0.12]], 0.026, { m: "hair", sides: 6, r2: 0.013, soft: true }));
      k.at(0, 0.94, -0.02, () => k.turn(-6, 0, 0, () => {
        k.hoop(0.118, 0.06, { m: "knit", seg: 12, sides: 6 });
        puff(k, [0, 0.09, 0], [0.138, 0.115, 0.134], "hair", 12, 6);
      }));
    }, { ears: false });
  }),
  // He only nods to his own music, but his foot has already changed sides.
  "plain 6": model({ ...BASE, top: coat("plain"), hat: coat("plain", 1.04), white: WHITE, bottom: cloth("#39415c"), phone: toy("#f7f9ff"), pad: toy("#28304a"), shoe: toy("#ffffff") }, (k) => {
    body(k, { sleeve: "white" });
    for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => k.tube([[s * 0.08, 0.37, 0], [s * 0.142, 0.336, 0], [s * 0.172, 0.285, 0.002]], 0.055, { m: "top", sides: 9, r2: 0.063 }));
    k.at(0, 0.25, 0.147, () => k.turn(-8, 0, 0, () => k.prism(STAR, 0.012, { m: "white", b: 0 })));
    k.tube(Array.from({ length: 9 }, (_, i): V3 => { const t = ((i / 8) * 250 + 55) * (Math.PI / 180); return [Math.sin(t) * 0.152, 0.4 - Math.cos(t) * 0.022, Math.cos(t) * 0.152 - 0.01]; }), 0.018, { m: "phone", sides: 6 });
    k.pair(() => k.at(0.118, 0.372, 0.112, () => k.turn(0, 40, -72, () => {
      k.at(0, -0.026, 0, () => k.lathe([[0, 0], [0.05, 0], [0.058, 0.02], [0.056, 0.04]], 12, { m: "pad" }));
      k.at(0, 0.01, 0, () => k.lathe([[0.062, 0], [0.062, 0.022], [0.045, 0.036], [0, 0.038]], 12, { m: "phone" }));
    })));
    head(k, () => {
      nape(k);
      fringe(k, [[-50, 0.765, -8], [-24, 0.79, -34, 0.07], [4, 0.8, 20, 0.074], [30, 0.785, 30, 0.07], [54, 0.765, 14]]);
      worn(k, () => {
        k.lathe(SNUG, 20, { m: "hat" });
        // The gap above the strap, through which the hair looks out.
        k.at(0, -0.02, 0.258, () => k.scale(0.105, 0.1, 0.046, () => k.lathe([[1, 0], [0.92, 0.38], [0.7, 0.72], [0.38, 0.93], [0, 1]], 10, { m: "hair" })));
        k.tube([-26, -13, 0, 13, 26].map((a): V3 => { const t = (a * Math.PI) / 180; return [Math.sin(t) * 0.3, -0.018, Math.cos(t) * 0.306]; }), 0.016, { m: "hat", sides: 5 });
        k.turn(0, 180, 0, () => peak(k, "hat", 24));
        puff(k, [0, 0.244, 0], [0.036, 0.026, 0.036], "white");
      }, 17);
    }, { ears: false });
  }),
  // One goldfish, won honestly, and nobody at home knows yet.
  "plain 7": model({ ...BASE, dress: coat("plain"), top: coat("plain"), white: WHITE, band: coat("plain", 1.08), water: toy("#bfe6ff", 0.08), fish: toy("#ff6a2e"), string: toy("#ff5a6e"), shoe: toy("#2d4c9c"), sock: WHITE }, (k) => {
    body(k, { bottom: "sock" });
    k.lathe([[0.205, 0.108], [0.228, 0.12], [0.204, 0.185], [0.158, 0.265]], 18, { m: "dress" });
    k.lathe([[0.2295, 0.13], [0.224, 0.148]], 18, { m: "white" });
    collar(k, "white", 0.15, 0.325);
    k.lathe([[0.166, 0.228], [0.182, 0.236], [0.165, 0.3], [0.13, 0.36], [0.088, 0.402]], 8, { m: "white", from: 132, span: 96 });
    ribbon(k, [0, 0.335, 0.145], 0.13, "string");
    treat(k, -1, () => {
      k.tube([[0, 0.05, -0.02], [0, -0.01, 0.02]], 0.008, { m: "string", sides: 4 });
      k.at(0, -0.005, 0.03, () => k.lathe([[0, -0.135], [0.05, -0.122], [0.07, -0.08], [0.052, -0.035], [0.014, -0.004], [0.036, 0.028]], 10, { m: "water" }));
      puff(k, [0.004, -0.078, 0.09], [0.034, 0.022, 0.018], "fish", 7, 4);
      puff(k, [0.038, -0.074, 0.084], [0.018, 0.024, 0.009], "fish", 5, 4);
    }, 10, 0);
    head(k, () => {
      crown(k, 0.62);
      k.lathe([[0.222, 0.47], [0.276, 0.5], [0.308, 0.57], [0.302, 0.7], [skull(0.79) + 0.024, 0.8]], 20, { m: "hair", from: 58, span: 244 });
      k.lathe([[skull(0.715) + 0.004, 0.708], [skull(0.72) + 0.022, 0.716], [skull(0.79) + 0.026, 0.8]], 14, { m: "hair", from: -62, span: 124 });
      alice(k, "band", 0.034, 0.05, 0.294);
      k.at(0.21, 0.92, 0.06, () => k.turn(-18, 24, -40, () => ribbon(k, [0, 0, 0], 0.19, "band")));
    }, { ears: false });
  }),
  // He won the squeaking hammer at the third stall and is looking for something to be brave about.
  "plain 8": model({ ...BASE, top: WHITE, stripe: coat("plain"), hat: coat("plain"), white: WHITE, toy: { ...coat("plain", 1.05), r: 0.15 }, yellow: toy("#fff0b8"), bottom: coat("plain", 0.72), shoe: toy("#ffd9a0") }, (k) => {
    body(k, { wide: 1.26, short: true });
    treat(k, -1, () => {
      k.tube([[0, -0.08, 0], [0, 0.2, 0]], 0.015, { m: "yellow", sides: 6 });
      k.at(-0.12, 0.225, 0, () => k.turn(0, 0, -90, () => {
        k.lathe([[0, 0], [0.05, 0.006], [0.07, 0.03], [0.062, 0.07], [0.062, 0.17], [0.07, 0.21], [0.05, 0.234], [0, 0.24]], 10, { m: "toy" });
        for (const y of [0.075, 0.147]) k.at(0, y, 0, () => k.lathe([[0.066, 0], [0.066, 0.018]], 10, { m: "white" }));
      }));
    }, 26);
    const tee: V2[] = [[0.185, 0.15], [0.203, 0.165], [0.206, 0.2], [0.204, 0.235], [0.197, 0.27], [0.182, 0.305], [0.158, 0.345], [0.09, 0.408]];
    tee.slice(1).forEach((p, i) => k.lathe([tee[i]!, p], 16, { m: i % 2 ? "stripe" : "top" }));
    head(k, () => {
      k.lathe([[0.246, 0.7], [0.284, 0.706], [0.296, 0.74], [0.27, 0.82]], 24, { m: "hair" });
      nape(k, 0.6);
      worn(k, () => {
        k.lathe([[0.27, -0.01], [0.36, -0.05], [0.372, -0.036], [0.304, 0.036], [0.296, 0.07], [0.274, 0.17], [0.238, 0.2], [0, 0.216]], 22, { m: "hat" });
        k.lathe([[0.31, 0.034], [0.299, 0.082]], 22, { m: "white" });
      }, 17);
    }, { ears: false });
  }),
};
