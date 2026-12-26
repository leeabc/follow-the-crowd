/** Those who are never alone: lovers, and whoever plays for others. */
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { bangs, BASE, blob, bob, body, bowtie, cloth, coat, dome, glasses, head, lock, model, onHead, scarf, sidelocks, skull, toy, worn } from "../chibi.ts";
import type { Doll } from "../chibi.ts";

const HEART = { heart: toy("#ff2440", 0.16), gleam: toy("#fff0ee", 0.2), string: cloth("#fff4ea") };
const FLOWER = { petal: toy("#fffaf0", 0.5), eye: toy("#ffc637") };
const BLUE = "#7fb9ff";

// ---- hair ----

/** Bangs cut in one line above the brow, thick and round like the edge of a cushion. */
const fringe = (k: Kit, low = 0.714, spread = 72) => k.lathe([[skull(low) - 0.004, low + 0.006], [skull(low) + 0.022, low], [skull(low + 0.03) + 0.034, low + 0.025], [skull(0.79) + 0.026, 0.8]], 18, { m: "hair", from: -spread, span: spread * 2 });
/** Short hair at the sides and the back, tipped so that it rises to the temples and lies low on the neck. */
const nape = (k: Kit, low: number) => k.at(0, 0.62, 0, () => k.turn(-14, 0, 0, () => k.at(0, -0.62, 0, () => bob(k, low))));
/** One curl, as round as five rings can make it. */
const curl = Array.from({ length: 6 }, (_, i): V2 => [Math.sin((i / 5) * Math.PI), 1 - Math.cos((i / 5) * Math.PI)]);

// ---- what lovers have ----

/** A heart as plump as a cushion, standing on its tip and a little wider than one. */
export function heart(k: Kit, m = "heart", seg = 12) {
  const half: V2[] = [[0, 0], [0.11, 0.08], [0.235, 0.27], [0.315, 0.47], [0.325, 0.62], [0.27, 0.79], [0.15, 0.9], [0, 0.94]];
  k.scale(1, 1, 0.76, () => k.pair(() => k.turn(0, 0, -25, () => k.lathe(half, seg, { m }))));
}
/** A balloon tied on behind, where no arm gets into its way, floating over one shoulder. */
function balloon(k: Kit, s: 1 | -1) {
  k.tube(Array.from({ length: 8 }, (_, i): V3 => { const t = i / 7; return [s * (0.07 + 0.26 * t + 0.13 * Math.sin(t * Math.PI)), 0.24 + 0.83 * t, -0.13 + 0.03 * t - 0.12 * Math.sin(t * Math.PI)]; }), 0.0065, { m: "string", sides: 4 });
  k.at(s * 0.33, 1.06, -0.1, () => k.turn(-18, 0, -s * 8, () => k.scale(0.36, 0.36, 0.36, () => {
    heart(k);
    k.at(-0.32, 0.66, 0.205, () => k.turn(-14, -24, -28, () => blob(k, [0, 0, 0], [0.045, 0.1, 0.03], "gleam", 8)));
  })));
}
/** A heart knitted into the front of a jumper. */
function badge(k: Kit) {
  const outline = Array.from({ length: 14 }, (_, i): V2 => { const t = -((i + 0.5) / 14) * Math.PI * 2; return [0.0036 * 16 * Math.sin(t) ** 3, 0.0036 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
  k.at(0, 0.272, 0.146, () => k.turn(-11, 0, 0, () => k.prism(outline, 0.03, { m: "white", b: 0.01 })));
}
/** A knitted hat with a broad turn-up and a bobble. */
const beanie = (k: Kit) => worn(k, () => {
  k.lathe(dome(0.292, 0.05, 0.19, 4), 20, { m: "hat" });
  k.lathe([[0.272, -0.05], [0.302, -0.04], [0.32, -0.005], [0.318, 0.035], [0.298, 0.066], [0.27, 0.072]], 20, { m: "white" });
  blob(k, [0, 0.285, 0], [0.095, 0.09, 0.095], "white", 10);
}, 14);
/** A frangipani: five petals round a yellow heart, facing +z. */
function flower(k: Kit, r: number) {
  for (let i = 0; i < 5; i++) k.turn(0, 0, i * 72, () => k.scale(r, r, r * 0.45, () => k.lathe([[0.1, 0.05], [0.33, 0.4], [0.4, 0.68], [0.28, 0.95], [0, 1.04]], 7, { m: "petal" })));
  k.at(0, 0, r * 0.12, () => k.turn(90, 0, 0, () => k.lathe([[r * 0.28, 0], [r * 0.24, r * 0.12], [r * 0.14, r * 0.2], [0, r * 0.23]], 9, { m: "eye" })));
}
/** A skirt from `waist` down to `low` like a bell, with a hem of another colour. */
function skirt(k: Kit, m: string, hem: string, low: number, flare: number, waist = 0.25) {
  k.lathe([[flare, low + 0.03], [flare * 0.94, low + 0.06], [0.155 + (flare - 0.155) * 0.35, (low + waist) / 2 + 0.02], [0.157, waist], [0.145, waist + 0.008]], 16, { m });
  k.lathe([[flare * 0.86, low], [flare * 1.05, low - 0.002], [flare * 1.08, low + 0.018], [flare * 0.98, low + 0.038]], 16, { m: hem });
}
/** The suit of a beast: a plump hood with nothing but the face free of it, a pale belly, and a tail. */
function beast(k: Kit, wide: number, tail: number, fur: string, on: () => void) {
  body(k, { bottom: "top", hand: "white", wide });
  blob(k, [0, 0.24, 0.138 * wide], [0.095 * wide, 0.09, 0.046], "white", 12);
  blob(k, [0, 0.2, -0.15 * wide - tail * 0.4], [tail, tail, tail], fur, 10);
  head(k, () => {
    k.lathe([[0.2, 0.42], [0.262, 0.455], [0.3, 0.53], [0.312, 0.62], [0.307, 0.7], [0.302, 0.76]], 16, { m: "top", from: 54, span: 252 });
    k.lathe([[0.285, 0.742], [0.302, 0.76], [0.285, 0.822], [0.235, 0.89], [0.16, 0.935], [0.08, 0.955], [0, 0.96]], 24, { m: "top" });
    k.tube(Array.from({ length: 16 }, (_, i): V3 => {
      const t = (i / 16) * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), a = Math.sign(s) * Math.abs(s) ** 0.45, y = 0.606 + Math.sign(c) * Math.abs(c) ** 0.45 * 0.17, d = skull(Math.min(y, 0.62)) + 0.04;
      return [Math.sin(a) * d, y, Math.cos(a) * d];
    }), 0.034, { m: "top", sides: 6, closed: true });
    on();
  }, { ears: false });
}

// ---- what musicians have ----

/** Something with strings, its neck along +x and its face to +z. */
function strings(k: Kit, size: number) {
  const hit = (a: number, c: number, r: number) => c * Math.cos(a) + Math.sqrt(Math.max(0, r * r - (c * Math.sin(a)) ** 2));
  const waist = Array.from({ length: 22 }, (_, i): V2 => { const a = (i / 22) * Math.PI * 2, r = Math.max(hit(a, -0.085, 0.108), hit(a, 0.062, 0.084)); return [Math.cos(a) * r, Math.sin(a) * r]; });
  k.scale(size, size, size, () => {
    k.prism(waist, 0.07, { m: "wood", b: 0.014 });
    k.at(0.03, 0, 0.034, () => k.turn(90, 0, 0, () => k.drum(0.034, 0.005, 12, { m: "dark", b: 0 })));
    k.at(-0.1, -0.03, 0.036, () => k.box(0.022, 0.06, 0.014, { m: "dark", b: 0.004 }));
    k.at(0.2, -0.016, 0.034, () => k.box(0.24, 0.032, 0.024, { m: "dark", b: 0.006 }));
    k.at(0.35, -0.029, 0.03, () => k.box(0.075, 0.058, 0.026, { m: "wood", b: 0.01 }));
    k.at(0.1, -0.007, 0.043, () => k.box(0.42, 0.014, 0.006, { m: "ivory", b: 0 }));
  });
}

export const DEAR: Record<string, Doll> = {
  // She knitted two of everything in the winter she could not stop thinking of him.
  pair: model({ ...BASE, ...HEART, top: coat("pair"), hat: coat("pair"), white: cloth("#fff6ee"), shoe: toy("#b5475f") }, (k) => {
    body(k, { bottom: "white" });
    skirt(k, "white", "top", 0.115, 0.185, 0.2);
    k.at(0, 0.385, 0, () => k.hoop(0.1, 0.03, { m: "white", seg: 10, sides: 5 }));
    badge(k);
    head(k, () => {
      nape(k, 0.5);
      fringe(k);
      k.pair(() => {
        blob(k, [0.335, 0.5, 0], [0.088, 0.1, 0.088], "hair", 10);
        blob(k, [0.275, 0.56, 0.015], [0.036, 0.036, 0.036], "hat", 6);
      });
      beanie(k);
    }, { ears: false });
    balloon(k, 1);
  }),
  // He wears whatever she knits, whatever the weather.
  "pair 2": model({ ...BASE, ...HEART, top: cloth(BLUE), hat: cloth(BLUE), white: cloth("#fff6ee"), bottom: cloth("#4a5f8f"), rim: toy("#3b3340"), shoe: toy("#fff6ee") }, (k) => {
    body(k, { wide: 1.05 });
    k.at(0, 0.385, 0, () => k.hoop(0.1, 0.03, { m: "white", seg: 10, sides: 5 }));
    badge(k);
    head(k, () => {
      nape(k, 0.54);
      bangs(k, { n: 2, low: 0.735, spread: 26, sweep: 34, r: 0.1 });
      glasses(k, "rim");
      beanie(k);
    }, { ears: false });
    balloon(k, -1);
  }),
  // A summer dress, a flower behind her ear, and her sandals in the grass.
  "pair 3": model({ ...BASE, ...HEART, ...FLOWER, top: coat("pair"), white: cloth("#fff6ee"), shoe: toy("#e8607c") }, (k) => {
    body(k, { bottom: "skin", sleeve: "white", short: true });
    skirt(k, "top", "white", 0.1, 0.225);
    head(k, () => {
      k.lathe([[0.276, 0.763], ...dome(0.281, 0.785, 0.178, 5)], 20, { m: "hair" });
      k.at(0, 0, -0.018, () => k.lathe([[0.17, 0.235], [0.235, 0.25], [0.262, 0.31], [0.272, 0.4], [0.305, 0.54], [0.305, 0.68], [0.281, 0.79]], 18, { m: "hair", from: 82, span: 196 }));
      fringe(k, 0.714, 78);
      k.scale(1, 1, 1.7, () => k.tube(Array.from({ length: 9 }, (_, i): V3 => { const t = ((i - 4) / 4) * 1.62; return [Math.sin(t) * 0.297, 0.675 + Math.cos(t) * 0.292, 0]; }), 0.042, { m: "top", sides: 6 }));
      k.at(0, 0.47, -0.3, () => k.turn(0, 180, 0, () => bowtie(k, [0, 0, 0], 0.22, "top")));
      onHead(k, -42, 0.8, 0.075, () => k.turn(-4, 0, 0, () => flower(k, 0.145)));
    }, { ears: false });
    balloon(k, 1);
  }),
  // He has pinned the other flower to his cap, since she said he would never dare.
  "pair 4": model({ ...BASE, ...HEART, ...FLOWER, top: cloth(BLUE), hat: cloth(BLUE), white: cloth("#fff6ee"), bottom: cloth("#fff0da"), shoe: toy("#4f86d8") }, (k) => {
    body(k, { short: true, wide: 1.03 });
    k.pair(() => k.at(0.048, 0.352, 0.098, () => k.turn(-30, 22, 32, () => k.box(0.1, 0.045, 0.022, { m: "white", b: 0.008 }))));
    head(k, () => {
      nape(k, 0.54);
      bangs(k, { n: 3, low: 0.735, spread: 46, sweep: -22, r: 0.1 });
      worn(k, () => {
        k.lathe([[0.27, -0.03], [0.294, -0.022], [0.3, 0.03], ...dome(0.3, 0.05, 0.18, 5)], 18, { m: "hat" });
        k.turn(0, 118, 0, () => k.at(0, 0.0, 0.2, () => k.turn(10, 0, 0, () => k.scale(0.21, 1, 0.24, () => k.lathe([[0, -0.02], [0.97, -0.014], [1, 0.002], [0, 0.03]], 14, { m: "hat", from: -90, span: 180 })))));
        k.turn(0, -34, 0, () => k.at(0, 0.075, 0.31, () => k.turn(-14, 0, 0, () => flower(k, 0.13))));
      }, 10);
    });
    balloon(k, -1);
  }),
  // One of her ears never stands up, and he says it is the nicer one.
  "pair 5": model({ ...BASE, ...HEART, top: coat("pair"), white: cloth("#fff3f0"), inner: cloth("#ffd3dc"), shoe: coat("pair", 0.9) }, (k) => {
    beast(k, 1.08, 0.065, "white", () => {
      fringe(k, 0.708, 50);
      k.at(-0.1, 0.915, -0.02, () => k.turn(-6, 0, 12, () => {
        k.scale(1, 1, 0.6, () => k.lathe([[0.055, 0], [0.084, 0.09], [0.088, 0.17], [0.068, 0.245], [0.035, 0.285], [0, 0.295]], 10, { m: "top" }));
        blob(k, [0, 0.15, 0.044], [0.052, 0.1, 0.028], "inner", 10);
      }));
      k.tube([[0.1, 0.9, -0.02], [0.13, 1.0, -0.015], [0.185, 1.055, 0.005], [0.25, 1.04, 0.03], [0.29, 0.97, 0.05], [0.305, 0.89, 0.06]], 0.058, { m: "top", sides: 8, r2: 0.064, soft: true });
    });
    balloon(k, 1);
  }),
  // A bear who has found his honey.
  "pair 6": model({ ...BASE, ...HEART, top: cloth(BLUE), white: cloth("#f6f8ff"), inner: cloth("#dcebff"), shoe: cloth("#6ea6ee") }, (k) => {
    beast(k, 1.16, 0.045, "top", () => {
      lock(k, 26, 0.79, -22, 0.708, 0.062, { tip: 0.5, out: -0.012 });
      k.pair(() => k.at(0.195, 0.93, -0.01, () => {
        blob(k, [0, 0, 0], [0.1, 0.1, 0.058], "top", 12);
        blob(k, [0, 0, 0.044], [0.062, 0.062, 0.03], "inner", 10);
      }));
    });
    balloon(k, -1);
  }),
  // He has three songs, and all of them are about the same girl.
  band: model({ ...BASE, top: coat("band"), hat: coat("band"), scarf: cloth("#fff3df"), bottom: cloth("#4b3a3a"), wood: toy("#ffd795", 0.35), dark: toy("#5a3324", 0.5), ivory: cloth("#fff9ec"), shoe: toy("#7a4630") }, (k) => {
    body(k);
    scarf(k, "scarf", 0.044, 0);
    // The strap it hangs on goes over the left shoulder and round the back.
    k.tube([[-0.15, 0.2, 0.09], [-0.03, 0.3, 0.145], [0.085, 0.385, 0.075], [0.095, 0.39, -0.055], [0, 0.31, -0.15], [-0.13, 0.21, -0.11]], 0.015, { m: "dark", sides: 5, closed: true });
    k.at(-0.02, 0.215, 0.185, () => k.turn(-6, 0, 20, () => strings(k, 1)));
    head(k, () => {
      nape(k, 0.48);
      bangs(k, { n: 4, low: 0.73, spread: 52, sweep: 24, r: 0.09 });
      sidelocks(k, 0.52, 0.055);
      worn(k, () => k.turn(0, 0, 9, () => {
        k.lathe([[0.27, -0.035], [0.292, -0.028], [0.292, 0.02]], 20, { m: "hat" });
        k.at(0.03, 0, -0.025, () => k.lathe([[0.26, 0.0], [0.33, 0.03], [0.358, 0.085], [0.345, 0.145], [0.285, 0.2], [0.18, 0.235], [0, 0.25]], 22, { m: "hat" }));
        k.tube([[0.03, 0.235, -0.025], [0.035, 0.29, -0.03]], 0.02, { m: "hat", sides: 6, soft: true });
      }), 10);
    }, { ears: false });
  }, 0.05),
  // She learnt it on a beach in Taitung and has had sand in it ever since.
  "band 2": model({ ...BASE, top: cloth("#fff3df"), dress: coat("band"), hat: coat("band"), wood: toy("#ffdf9a", 0.35), dark: toy("#6b3a26", 0.5), ivory: cloth("#fff9ec"), shoe: toy("#e07b2c") }, (k) => {
    body(k, { bottom: "skin", short: true });
    skirt(k, "dress", "top", 0.1, 0.215);
    k.at(0.0, 0.235, 0.175, () => k.turn(-6, 0, 24, () => strings(k, 0.74)));
    head(k, () => {
      nape(k, 0.5);
      fringe(k);
      k.pair(() => k.at(0.275, 0.56, 0.05, () => k.turn(0, 0, 192, () => {
        k.lathe(Array.from({ length: 11 }, (_, i): V2 => [(0.06 - i * 0.0014) * (0.87 + 0.15 * Math.sin(i * 1.571 + 0.6)), i * 0.028]), 8, { m: "hair" });
        blob(k, [0, 0.29, 0], [0.042, 0.03, 0.042], "hat", 8);
        blob(k, [0, 0.33, 0], [0.034, 0.04, 0.034], "hair", 6);
      })));
      worn(k, () => {
        k.lathe([[0.278, -0.045], [0.302, -0.035], [0.31, 0.02], ...dome(0.302, 0.055, 0.15, 4)], 20, { m: "hat" });
        k.at(0, 0.2, 0.16, () => k.turn(-30, 0, 0, () => bowtie(k, [0, 0, 0], 0.26, "hat")));
      }, 10);
    }, { ears: false });
  }, 0.05),
  // The whole alley hears by his drum that it is evening.
  "band 3": model({ ...BASE, top: coat("band"), hat: coat("band"), white: cloth("#fff3df"), brown: cloth("#7a4326"), bottom: cloth("#fff3df"), wood: toy("#b06c3c", 0.45), shoe: toy("#7a4326") }, (k) => {
    body(k, { wide: 1.05 });
    k.at(0, 0.03, 0.25, () => {
      k.lathe([[0, 0], [0.075, 0], [0.08, 0.02], [0.056, 0.065], [0.07, 0.1], [0.115, 0.135]], 14, { m: "wood" });
      k.lathe([[0.115, 0.13], [0.13, 0.135], [0.134, 0.165]], 14, { m: "hat" });
      k.lathe([[0.13, 0.163], [0.14, 0.17], [0.14, 0.186], [0.126, 0.198], [0, 0.2]], 14, { m: "white" });
    });
    head(k, () => {
      nape(k, 0.5);
      fringe(k, 0.745);
      for (const [a, y, r] of [[70, 0.695, 0.09], [80, 0.55, 0.112], [132, 0.55, 0.135], [-70, 0.695, 0.09], [-80, 0.55, 0.112], [-132, 0.55, 0.135], [30, 0.75, 0.076], [0, 0.755, 0.076], [-30, 0.75, 0.076]] as const) onHead(k, a, y, 0.01, () => k.scale(r, r, r * 0.72, () => k.at(0, -1, 0, () => k.lathe(curl, 8, { m: "hair" }))));
      worn(k, () => k.turn(0, 0, 7, () => {
        k.lathe([[0.275, -0.04], [0.316, -0.015], [0.296, 0.045]], 20, { m: "hat" });
        k.at(0, 0, -0.035, () => {
          k.lathe([[0.33, 0.035], [0.352, 0.1]], 20, { m: "white" });
          k.lathe([[0.352, 0.1], [0.348, 0.155]], 20, { m: "hat" });
          k.lathe([[0.348, 0.155], [0.326, 0.21]], 20, { m: "brown" });
          k.lathe([[0.326, 0.21], [0.265, 0.27], [0.17, 0.307], [0, 0.325]], 20, { m: "hat" });
        });
      }), 11);
    }, { ears: false });
  }, 0.13),
  // He takes off his hat to the ladies and holds it out to the gentlemen.
  "band 4": model({ ...BASE, top: cloth("#fff6e6"), vest: coat("band"), brown: cloth("#6b3a2c"), bottom: cloth("#4b3a3a"), pearl: toy("#fff1dc", 0.25), dark: toy("#3d2a2c", 0.4), shoe: toy("#4a2c26") }, (k) => {
    body(k);
    k.lathe([[0.146, 0.155], [0.158, 0.19], [0.154, 0.26], [0.13, 0.335]], 14, { m: "vest", from: 38, span: 284 });
    bowtie(k, [0, 0.375, 0.11], 0.13, "vest");
    // Its bellows open like a fan.
    k.at(0, -0.12, 0.2, () => {
      for (let i = -3; i < 4; i++) k.turn(0, 0, i * -4.6, () => k.at(0, 0.25 + (i & 1) * 0.007, 0, () => k.box(0.027, 0.17 - (i & 1) * 0.014, 0.11 - (i & 1) * 0.014, { m: i & 1 ? "pearl" : "dark", b: 0 })));
      k.pair(() => k.turn(0, 0, -21, () => k.at(0, 0.236, 0, () => k.box(0.06, 0.2, 0.13, { m: "vest", b: 0.016 }))));
      k.turn(0, 0, 21, () => k.at(0, 0.252, 0.064, () => k.box(0.04, 0.165, 0.014, { m: "pearl", b: 0.004 })));
    });
    head(k, () => {
      nape(k, 0.52);
      bangs(k, { n: 4, low: 0.735, spread: 50, sweep: -26, r: 0.085 });
      sidelocks(k, 0.58, 0.05);
      worn(k, () => k.turn(0, 0, -7, () => {
        k.lathe([[0.25, -0.016], [0.36, 0.008], [0.388, 0.028], [0.372, 0.044], [0.262, 0.026]], 22, { m: "vest" });
        k.lathe([[0.264, 0.02], [0.264, 0.09]], 20, { m: "brown" });
        k.lathe([[0.257, 0.085], [0.258, 0.16], [0.27, 0.215], [0.261, 0.248], [0.21, 0.266], [0, 0.27]], 20, { m: "vest" });
      }), 12);
    });
  }, 0.08),
};
