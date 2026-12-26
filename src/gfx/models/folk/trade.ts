/** Those who are here on business, and those they do it with: reporters, stall keepers, and guests with their mouths full. */
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { BASE, blob, bob, body, bowtie, cap, cloth, coat, dome, glasses, GOLD, head, held, lock, model, onHead, PALM, scalp, scarf, shine, skull, toward, toy, worn } from "../chibi.ts";
import type { Doll } from "../chibi.ts";

/** Heavy locks combed from a parting over the brow, each to an angle from the nose and a height; `fan` is how far apart they begin. */
export function fringe(k: Kit, part: number, ends: readonly V2[], { r = 0.07, fan = 0.35 } = {}) {
  for (const [a, low] of ends) lock(k, part + (a - part) * fan, 0.87, a, low, r, { tip: 0.5, out: -0.006, lift: 0.008 });
}
/** The hair at the back down to `low`, and, unless there is a crown to it, the rim that shows under a hat. */
export function under(k: Kit, low = 0.52, rim = true) {
  k.lathe([[skull(low) - 0.012, low - 0.014], [skull(low) + 0.02, low], [skull(low + 0.08) + 0.032, low + 0.08], [skull(0.79) + 0.022, 0.8]], 17, { m: "hair", from: 64, span: 232 });
  if (rim) k.lathe([[skull(0.76) + 0.002, 0.763], [skull(0.79) + 0.024, 0.785], [0.2, 0.86]], 12, { m: "hair", from: -72, span: 144 });
}
/** The hair on top of a head. */
export const crown = (k: Kit) => k.lathe([[skull(0.76) + 0.004, 0.763], ...dome(skull(0.79) + 0.024, 0.785, 0.165, 4)], 18, { m: "hair" });
/** Tight round curls, each at an angle from the nose and a height. */
export function curls(k: Kit, at: readonly V2[], r: number) {
  for (const [a, y] of at) onHead(k, a, y, 0.012, () => egg(k, [0, 0, 0], [0.1, 1, 0], r, r, "hair"));
}
/** Half of something round, swelling towards +z from a place: half its width, half its height, and how far it swells. */
export const dab = (k: Kit, at: V3, r: V3, m: string, seg = 10) => k.at(at[0], at[1], at[2], () => k.scale(r[0], r[1], r[2], () => k.turn(90, 0, 0, () => k.lathe([[1, 0], [0.87, 0.5], [0.5, 0.87], [0, 1]], seg, { m }))));
/** An apron over a trunk as wide as its wearer: a bib, a skirt down to `low`, and the band that holds them. */
function apron(k: Kit, m: string, band: string, wide = 1, low = 0.1) {
  k.lathe([[0.174 * wide, low], [0.178 * wide, low + 0.012], [0.164 * wide, 0.2], [0.157 * wide, 0.262]], 14, { m, from: -84, span: 168 });
  k.lathe([[0.157 * wide, 0.255], [0.133 * wide, 0.338], [0.12 * wide, 0.362]], 8, { m, from: -36, span: 72 });
  k.lathe([[0.146 * wide, 0.238], [0.163 * wide, 0.243], [0.162 * wide, 0.266], [0.145 * wide, 0.272]], 14, { m: band });
  k.pair(() => k.tube([[0.068 * wide, 0.358, 0.104 * wide], [0.076, 0.397, 0.03], [0.05, 0.4, -0.07]], 0.012, { m: band, sides: 4 }));
}
/** Two plump ends of cloth standing up from where it is knotted, `r` wide. */
export function knot(k: Kit, m: string, r: number) {
  k.pair(() => toward(k, [0.8, 1, 0.1], () => k.scale(1, 1, 0.6, () => k.lathe([[r * 0.5, 0], [r, r * 1.3], [r * 0.94, r * 2.1], [r * 0.56, r * 2.7], [0, r * 2.9]], 7, { m }))));
  dab(k, [0, 0, r * 0.2], [r * 0.95, r * 0.9, r * 0.9], m, 8);
}
/** An egg, longest along the way it points, its middle at a place. */
export function egg(k: Kit, at: V3, way: V3, r: number, long: number, m: string) {
  k.at(at[0], at[1], at[2], () => toward(k, way, () => k.scale(r, long, r, () => k.lathe([[0, -1], [0.59, -0.81], [0.95, -0.31], [0.95, 0.31], [0.59, 0.81], [0, 1]], 6, { m }))));
}
/** A tool gripped by the right hand, with +y along the way it points: it turns with the arm that waves it. */
export const tool = (k: Kit, way: V3, f: () => void) => k.moving("armR", () => k.at(-PALM[0], PALM[1] - 0.02, PALM[2] + 0.012, () => toward(k, way, f)));
/** Something carried upright in a hand that is held `reach` before the body, with +y along the way it points. */
const carried = (k: Kit, s: 1 | -1, reach: number, way: V3, f: () => void) => held(k, s, () => k.at(s * (PALM[0] - reach * 0.55), PALM[1] + reach * 0.45 - 0.02, PALM[2] + reach + 0.012, () => toward(k, way, f)), reach);
/** A lens looking along +z, `r` wide. */
function lens(k: Kit, r: number, long: number, ring: string) {
  k.turn(90, 0, 0, () => {
    k.lathe([[r * 0.86, 0], [r * 0.86, long * 0.56], [r, long * 0.62], [r, long], [r * 0.72, long]], 12, { m: "dark" });
    k.lathe([[r * 0.93, long * 0.2], [r * 0.93, long * 0.44]], 12, { m: ring });
    k.lathe([[r * 0.76, long * 0.97], [r * 0.4, long * 1.04], [0, long * 1.07]], 10, { m: "glass" });
  });
  dab(k, [-r * 0.26, r * 0.24, long * 1.02], [r * 0.17, r * 0.17, r * 0.08], "white", 6);
}
/** A camera standing on the origin, `w` wide, its flash always at the ready. */
function camera(k: Kit, w: number, m: string, ring: string) {
  k.box(w, w * 0.6, w * 0.36, { m, b: w * 0.1 });
  k.at(0, w * 0.52, 0, () => k.box(w * 0.42, w * 0.24, w * 0.34, { m, b: w * 0.08 }));
  k.at(0, w * 0.31, w * 0.15, () => lens(k, w * 0.27, w * 0.42, ring));
  k.at(w * 0.31, w * 0.56, w * 0.02, () => k.box(w * 0.26, w * 0.19, w * 0.22, { m: "flash", b: w * 0.05 }));
}

const PRESS = { ...BASE, top: cloth("#fdf8ee"), cyan: coat("press"), deep: coat("press", 0.72), white: cloth("#fffaf0"), dark: toy("#30343f", 0.4), glass: toy("#2b3f86", 0.08), flash: shine("#ffffff", 2) };

export const TRADE: Record<string, Doll> = {
  // The cub reporter, who has a pocket for everything and has never yet missed a picture.
  press: model({ ...PRESS, bottom: cloth("#c9a877"), shoe: toy("#fffaf0") }, (k) => {
    body(k, { short: true });
    k.lathe([[0.158, 0.165], [0.17, 0.185], [0.164, 0.262], [0.137, 0.342], [0.09, 0.4]], 16, { m: "cyan", from: 26, span: 308 });
    k.pair(() => {
      k.turn(0, 62, 0, () => k.at(0, 0.18, 0.164, () => k.box(0.09, 0.075, 0.03, { m: "deep", b: 0.014 })));
      k.tube([[0.04, 0.398, 0.075], [0.075, 0.34, 0.135], [0.075, 0.29, 0.17]], 0.011, { m: "dark", sides: 5 });
    });
    k.at(0, 0.2, 0.185, () => camera(k, 0.2, "dark", "cyan"));
    head(k, () => {
      under(k, 0.55);
      fringe(k, 10, [[-50, 0.7], [-18, 0.715], [16, 0.705], [48, 0.715]]);
      cap(k, "cyan", { tall: 0.25, wide: 0.004, back: 15, peak: "deep" });
      blob(k, [0, 1.024, -0.075], [0.03, 0.02, 0.03], "deep", 6);
      // The pass that opens every door is tucked into the band.
      worn(k, () => k.turn(0, 52, 0, () => k.at(0, 0.0, 0.3, () => k.turn(-6, 0, 14, () => (k.box(0.1, 0.14, 0.014, { m: "white", b: 0.006 }), k.at(0, 0.085, 0.004, () => k.box(0.066, 0.026, 0.014, { m: "dark", b: 0 })))))), 15);
    }, { ears: false });
  }, 0.15),
  // The lady from the evening news, whose microphone is as fluffy as a kitten and gets everything out of everybody.
  "press 2": model({ ...PRESS, bottom: coat("press", 0.9), shoe: toy("#2f8fae") }, (k) => {
    body(k, { skirt: 0.1, flare: 0.215 });
    k.lathe([[0.158, 0.215], [0.158, 0.262], [0.14, 0.32]], 14, { m: "cyan" });
    k.pair(() => k.tube([[0.045, 0.39, 0.08], [0.062, 0.33, 0.145], [0.045, 0.285, 0.172]], 0.008, { m: "dark", sides: 4 }));
    k.at(0, 0.21, 0.185, () => camera(k, 0.13, "white", "deep"));
    carried(k, -1, 0.12, [-0.35, 1, 0.5], () => {
      k.tube([[0, -0.05, 0], [0, 0.05, 0]], 0.022, { m: "dark", sides: 5 });
      k.at(0, 0.07, 0, () => (k.ball(0.078, 10, { m: "cyan" }), k.at(0, -0.006, 0, () => k.leaves(0.083, 46, { m: "cyan", size: 0.028 }))));
    });
    head(k, () => {
      under(k, 0.5);
      fringe(k, -24, [[-52, 0.67], [-6, 0.72], [42, 0.69]], { r: 0.082 });
      k.pair(() => {
        blob(k, [0.265, 0.505, -0.06], [0.054, 0.05, 0.054], "cyan", 7);
        k.at(0.305, 0.25, -0.05, () => k.turn(4, 0, 6, () => k.lathe([[0, 0], [0.034, 0.012], [0.066, 0.06], [0.088, 0.13], [0.08, 0.2], [0.05, 0.25], [0, 0.265]], 10, { m: "hair" })));
      });
      worn(k, () => k.turn(0, 0, -9, () => {
        k.lathe([[0.262, -0.03], [0.292, -0.02], [0.292, 0.008], [0.272, 0.016]], 18, { m: "deep" });
        k.lathe([[0.272, 0.005], [0.33, 0.045], [0.352, 0.1], [0.325, 0.165], [0.22, 0.225], [0.1, 0.25], [0, 0.254]], 18, { m: "cyan" });
        k.tube([[0, 0.24, 0], [0.012, 0.285, 0], [0.04, 0.3, 0]], 0.018, { m: "deep", sides: 4, soft: true });
      }), 14);
      onHead(k, 88, 0.625, 0.03, () => k.turn(90, 0, 0, () => k.lathe([[0.062, -0.02], [0.066, 0.01], [0.04, 0.032], [0, 0.036]], 10, { m: "white" })));
      k.tube([[84, 0.6], [62, 0.53], [44, 0.485]].map(([a, y]): V3 => { const d = skull(y!) + 0.026, t = (a! * Math.PI) / 180; return [Math.sin(t) * d, y!, Math.cos(t) * d]; }), 0.01, { m: "white", sides: 4 });
      onHead(k, 43, 0.482, 0.026, () => blob(k, [0, 0, 0], [0.024, 0.024, 0.024], "dark", 6));
    }, { ears: false });
  }, 0.12),
  // The big quiet man behind every live broadcast, who has carried the camera for so long that it has grown on him.
  "press 3": model({ ...PRESS, top: coat("press"), bottom: cloth("#5b5148"), shoe: toy("#fffaf0") }, (k) => {
    body(k, { wide: 1.26, short: true });
    k.at(-0.35, 0.385, 0, () => {
      blob(k, [0.13, -0.005, -0.01], [0.13, 0.035, 0.075], "deep", 10);
      k.box(0.135, 0.15, 0.3, { m: "dark", b: 0.035 });
      k.at(-0.06, 0.035, -0.01, () => k.box(0.03, 0.085, 0.2, { m: "cyan", b: 0.012 }));
      k.at(0, 0.075, 0.13, () => lens(k, 0.07, 0.14, "cyan"));
      k.tube([[-0.025, 0.14, -0.11], [-0.025, 0.2, -0.09], [-0.025, 0.2, 0.03], [-0.025, 0.14, 0.05]], 0.016, { m: "cyan", sides: 6 });
      k.at(-0.01, 0.145, 0.11, () => k.box(0.11, 0.075, 0.06, { m: "flash", b: 0.018 }));
    });
    head(k, () => {
      scalp(k, 0.54);
      fringe(k, 0, [[-44, 0.73], [-15, 0.74], [15, 0.74], [44, 0.73]]);
      k.scale(1, 1, 1.9, () => k.tube(Array.from({ length: 9 }, (_, i): V3 => { const t = (i / 8 - 0.5) * Math.PI; return [Math.sin(t) * 0.295, 0.66 + Math.cos(t) * 0.31, 0]; }), 0.04, { m: "cyan", sides: 8 }));
      k.pair(() => k.at(0.25, 0.64, 0, () => k.turn(0, 0, -90, () => (k.lathe([[0.1, -0.02], [0.112, 0.012], [0.1, 0.045], [0.06, 0.062], [0, 0.064]], 14, { m: "cyan" }), k.lathe([[0.055, 0.058], [0.045, 0.074], [0, 0.076]], 10, { m: "white" })))));
    }, { ears: false });
  }, 0.05),

  // He was here before the temple had electric light, and fans his coals under the same straw hat.
  vendor: model({ ...BASE, top: cloth("#f6ecd6"), bottom: cloth("#6b5240"), apron: cloth("#23595c"), band: cloth("#17403f"), straw: cloth("#e6c583"), rim: cloth("#b98d4c"), towel: cloth("#fffaf0"), hair: cloth("#7d7577"), shoe: toy("#4a3a36") }, (k) => {
    body(k, { wide: 1.1, short: true });
    apron(k, "apron", "band", 1.1);
    scarf(k, "towel", 0.042, 0.16);
    tool(k, [-1, 0.35, 1], () => {
      k.tube([[0, -0.06, 0], [0, 0.09, 0]], 0.015, { m: "rim", sides: 6 });
      k.at(0, 0.17, 0, () => k.scale(1, 1, 0.16, () => blob(k, [0, 0, 0], [0.105, 0.1, 0.1], "straw", 12)));
    });
    head(k, () => {
      under(k, 0.53);
      fringe(k, 0, [[-40, 0.735], [0, 0.74], [40, 0.735]]);
      worn(k, () => {
        k.lathe([[0.27, 0.02], [0.41, -0.035], [0.425, -0.025], [0.415, -0.01], [0.3, 0.085], [0.17, 0.18], [0.06, 0.245], [0, 0.262]], 24, { m: "straw" });
        for (const [r, y] of [[0.42, -0.026], [0.292, 0.092], [0.17, 0.181]] as const) k.lathe([[r - 0.002, y - 0.012], [r + 0.011, y + 0.002], [r - 0.016, y + 0.018]], 24, { m: "rim" });
      }, 13);
    }, { ears: false });
  }),
  // Everybody's favourite auntie: her curls are set every New Year, and her ladle is always a little too full.
  "vendor 2": model({ ...BASE, top: cloth("#f3e4cc"), bottom: cloth("#4d3b46"), apron: cloth("#7f3247"), band: cloth("#5c2233"), scarf: cloth("#256a6b"), dot: cloth("#fff3dc"), steel: toy("#dfe5ea", 0.2), hair: cloth("#3a2620"), shoe: toy("#c98a8a") }, (k) => {
    body(k, { wide: 1.14, short: true });
    apron(k, "apron", "band", 1.14);
    k.at(0, 0.132, 0.196, () => k.box(0.15, 0.08, 0.026, { m: "scarf", b: 0.012 }));
    tool(k, [-1, 0.35, 1], () => {
      k.tube([[0, -0.06, 0], [0, 0.2, 0]], 0.015, { m: "steel", sides: 5 });
      k.at(0, 0.23, 0.03, () => k.turn(50, 0, 0, () => k.lathe([[0, -0.055], [0.05, -0.038], [0.074, 0], [0.074, 0.012], [0.05, 0], [0, -0.012]], 8, { m: "steel" })));
    });
    head(k, () => {
      under(k, 0.52, false);
      curls(k, [[-64, 0.725], [-38, 0.755], [-13, 0.768], [13, 0.768], [38, 0.755], [64, 0.725], [86, 0.635], [-86, 0.635], [104, 0.55], [-104, 0.55], [152, 0.53], [-152, 0.53]], 0.064);
      worn(k, () => {
        k.lathe([[0.27, -0.052], [0.29, -0.032], [0.286, 0.055], [0.236, 0.125], [0.135, 0.163], [0, 0.174]], 17, { m: "scarf" });
        k.lathe([[0.28, -0.12], [0.302, -0.08], [0.288, 0]], 12, { m: "scarf", from: 106, span: 148 });
        for (const [a, y, r, up] of [[-38, 0.03, 0.288, 5], [38, 0.03, 0.288, 5], [92, 0.03, 0.288, 5], [-92, 0.03, 0.288, 5], [-68, 0.125, 0.23, 45], [68, 0.125, 0.23, 45], [180, 0.05, 0.286, 5]] as const) k.turn(0, a, 0, () => k.at(0, y, r, () => k.turn(-up, 0, 0, () => dab(k, [0, 0, -0.004], [0.026, 0.026, 0.012], "dot", 7))));
        k.at(0, 0.09, 0.266, () => k.turn(-14, 0, 0, () => knot(k, "scarf", 0.05)));
      }, 13);
    }, { ears: false });
  }),
  // Took over the grill from his father last week and means to make it famous by the end of this one.
  "vendor 3": model({ ...BASE, top: cloth("#2b5f63"), bottom: cloth("#d8c7a6"), apron: cloth("#7a5236"), band: cloth("#5b3b26"), white: cloth("#fffaf0"), steel: toy("#dfe5ea", 0.2), shoe: toy("#f3ead8") }, (k) => {
    body(k, { short: true });
    k.lathe([[0.17, 0.09], [0.174, 0.102], [0.166, 0.2], [0.158, 0.235]], 12, { m: "apron", from: -100, span: 200 });
    k.lathe([[0.146, 0.216], [0.169, 0.222], [0.168, 0.246], [0.144, 0.253]], 14, { m: "band" });
    for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => k.at(s * 0.172, 0.268, 0.002, () => toward(k, [s * 0.36, 1, -0.05], () => k.hoop(0.05, 0.017, { m: "white", seg: 9, sides: 4 }))));
    tool(k, [-1, 0.35, 1], () => {
      k.pair(() => k.tube([[0.006, -0.05, 0], [0.034, 0.08, 0], [0.012, 0.2, 0]], 0.012, { m: "steel", sides: 5, soft: true }));
      k.at(0, 0.19, 0, () => k.scale(1, 1, 0.8, () => blob(k, [0, 0.01, 0], [0.042, 0.05, 0.042], "apron", 8)));
    });
    head(k, () => {
      under(k, 0.52, false);
      crown(k);
      fringe(k, 30, [[-48, 0.7], [-16, 0.72], [46, 0.71]]);
      // What is too long for a cook is tied up on top, like the leaves of a pineapple.
      for (let i = 0; i < 4; i++) k.turn(0, 20 + i * 90, 0, () => egg(k, [0, 1.035, 0.055], [0, 1, 0.9], 0.054, 0.09, "hair"));
      blob(k, [0, 0.962, 0], [0.062, 0.03, 0.062], "white", 9);
      worn(k, () => {
        k.lathe([[0.255, -0.034], [0.282, -0.026], [0.291, 0.004], [0.28, 0.034], [0.245, 0.044]], 20, { m: "white" });
        k.turn(0, 34, 0, () => k.at(0, 0.006, 0.292, () => knot(k, "white", 0.046)));
      }, 9);
    }, { ears: false });
  }),
  // She has pulled sugar for fifty years, and slips one piece more into every bag than was paid for.
  "vendor 4": model({ ...BASE, top: cloth("#7d5a6b"), bottom: cloth("#7d5a6b"), apron: cloth("#fff3dc"), band: cloth("#e8cfa6"), shawl: cloth("#a8806a"), bag: cloth("#d9b98a"), rose: toy("#e9a5b0"), mint: toy("#a9d8c4"), gold: GOLD, hair: cloth("#e2dde4"), shoe: toy("#6a4a44") }, (k) => {
    body(k, { skirt: 0.085, flare: 0.203, wide: 1.1 });
    apron(k, "apron", "band", 1.13, 0.115);
    k.lathe([[0.168, 0.3], [0.16, 0.325], [0.1, 0.408]], 14, { m: "shawl", from: 38, span: 284 });
    carried(k, 1, 0, [0.15, 1, 0.25], () => {
      k.at(0, -0.04, 0.03, () => k.lathe([[0, 0], [0.05, 0.002], [0.058, 0.012], [0.066, 0.12], [0, 0.105]], 10, { m: "bag" }));
      for (const [x, z, m] of [[0.028, 0.045, "rose"], [-0.03, 0.04, "mint"], [0, 0.005, "apron"]] as const) blob(k, [x, 0.09, z], [0.032, 0.032, 0.032], m, 6);
    });
    tool(k, [-1, 0.35, 1], () => {
      k.tube([[0, -0.05, 0], [0, 0.12, 0]], 0.01, { m: "apron", sides: 4 });
      k.at(0, 0.18, 0, () => k.turn(90, 0, 0, () => k.lathe([[0, -0.028], [0.05, -0.022], [0.074, 0], [0.05, 0.022], [0, 0.028]], 12, { m: "rose" })));
    });
    head(k, () => {
      under(k, 0.52, false);
      crown(k);
      fringe(k, 0, [[-62, 0.64], [-30, 0.725], [30, 0.725], [62, 0.64]], { r: 0.08, fan: 0.48 });
      blob(k, [0, 0.98, -0.05], [0.115, 0.095, 0.11], "hair", 12);
      k.at(0, 0.915, -0.035, () => k.hoop(0.088, 0.022, { m: "shawl", seg: 11, sides: 4 }));
      k.tube([[-0.16, 0.95, -0.03], [0.16, 1.02, -0.05]], 0.01, { m: "gold", sides: 4 });
      blob(k, [0.165, 1.022, -0.05], [0.026, 0.026, 0.026], "rose", 6);
      glasses(k, "gold", 0.07);
    }, { ears: false });
  }),

  // A cutlet larger than his face, and not a thought in his head beyond it.
  guest: model({ ...BASE, top: cloth("#d9a7ac"), bottom: cloth("#e9dcc3"), white: cloth("#fff6e6"), bag: cloth("#fff3dc"), crust: cloth("#b8712f"), crisp: cloth("#cf8c3e"), shoe: toy("#a99bc4") }, (k) => {
    body(k, { wide: 1.08 });
    k.at(0, 0.385, 0, () => k.hoop(0.1, 0.022, { m: "white", seg: 14, sides: 6 }));
    k.at(0, 0.13, 0.235, () => k.turn(-7, 0, 0, () => {
      // One bite is gone already.
      k.prism([[0.1, 0.05], [0.17, 0.14], [0.175, 0.22], [0.13, 0.285], [0.095, 0.262], [0.055, 0.268], [0.04, 0.305], [-0.05, 0.322], [-0.13, 0.295], [-0.172, 0.23], [-0.165, 0.14], [-0.1, 0.05]], 0.06, { m: "crust", b: 0.02 });
      for (const [x, y, r] of [[-0.12, 0.225, 0.036], [-0.05, 0.28, 0.028], [-0.03, 0.21, 0.042], [0.05, 0.225, 0.026], [0.12, 0.23, 0.034], [-0.09, 0.27, 0.016], [0.085, 0.19, 0.02]] as const) dab(k, [x, y, 0.028], [r, r * 0.8, 0.013], "crisp", 8);
      k.box(0.25, 0.17, 0.09, { m: "bag", b: 0.03 });
      k.at(0, 0.035, 0, () => k.box(0.256, 0.035, 0.096, { m: "top", b: 0.03 }));
    }));
    head(k, () => {
      under(k, 0.56, false);
      crown(k);
      fringe(k, 0, [[-62, 0.665], [-37, 0.69], [-12, 0.7], [12, 0.7], [37, 0.69], [62, 0.665]], { r: 0.068, fan: 0.6 });
    }, { ears: false });
  }, 0.2),
  // She was told that it is only sugar and air, and has decided that so is she.
  "guest 2": model({ ...BASE, top: cloth("#fff3e2"), bottom: cloth("#c9b6e6"), lilac: cloth("#c9b6e6"), floss: cloth("#fbe6f1"), swirl: cloth("#ead9f7"), stick: cloth("#fff6e6"), shoe: toy("#fff3e2") }, (k) => {
    body(k, { skirt: 0.1, flare: 0.22 });
    k.lathe([[0.157, 0.226], [0.154, 0.266]], 14, { m: "lilac" });
    carried(k, -1, 0.06, [-0.85, 1, 0.12], () => {
      k.tube([[0, -0.07, 0], [0, 0.2, 0]], 0.014, { m: "stick", sides: 6 });
      k.at(0, 0.34, 0, () => {
        blob(k, [0, 0, 0], [0.175, 0.17, 0.165], "floss", 12);
        for (const [x, y, z, r, m] of [[0.075, 0.085, 0.03, 0.118, "swirl"], [-0.08, 0.055, 0.045, 0.122, "floss"], [0.02, -0.01, 0.085, 0.112, "swirl"], [-0.04, -0.06, -0.045, 0.122, "swirl"]] as const) blob(k, [x, y, z], [r, r, r], m, 10);
      });
    });
    head(k, () => {
      crown(k);
      k.lathe([[0.2, 0.235], [0.262, 0.225], [0.297, 0.27], [0.287, 0.42], [0.298, 0.66], [skull(0.79) + 0.022, 0.79]], 15, { m: "hair", from: 68, span: 224 });
      fringe(k, 0, [[-62, 0.58], [-21, 0.71], [21, 0.71], [62, 0.58]], { r: 0.082, fan: 0.6 });
      k.at(0, 0.93, -0.06, () => k.turn(-20, 0, 0, () => bowtie(k, [0, 0.03, 0], 0.3, "lilac")));
    }, { ears: false });
  }, 0.06),
  // First in her class, and since six o'clock also first in the queue for grilled squid.
  "guest 3": model({ ...BASE, top: cloth("#fff8ea"), bottom: cloth("#8a6b58"), vest: cloth("#b3bf9f"), bag: cloth("#cdb78c"), flap: cloth("#b89d6e"), squid: toy("#e3b088", 0.4), glaze: toy("#b3704a", 0.3), frame: toy("#5b4038"), stick: cloth("#f0d9ab"), shoe: toy("#5b4038") }, (k) => {
    body(k, { skirt: 0.115, flare: 0.2 });
    k.lathe([[0.157, 0.2], [0.164, 0.212], [0.158, 0.265], [0.132, 0.34], [0.112, 0.366]], 14, { m: "vest" });
    k.tube([[-0.09, 0.39, 0.04], [0, 0.33, 0.145], [0.12, 0.25, 0.13], [0.19, 0.2, 0.0]], 0.014, { m: "flap", sides: 5 });
    k.tube([[-0.09, 0.39, 0.04], [-0.03, 0.36, -0.11], [0.1, 0.27, -0.14], [0.19, 0.2, 0.0]], 0.014, { m: "flap", sides: 5 });
    k.at(0.205, 0.07, -0.06, () => k.turn(0, 90, 0, () => (k.box(0.2, 0.15, 0.075, { m: "bag", b: 0.025 }), k.at(0, 0.07, 0.005, () => k.box(0.208, 0.085, 0.082, { m: "flap", b: 0.025 })))));
    carried(k, -1, 0.07, [-0.6, 1, 0.3], () => {
      k.tube([[0, -0.07, 0], [0, 0.17, 0]], 0.012, { m: "stick", sides: 6 });
      k.at(0, 0.15, 0, () => k.scale(1, 1, 0.45, () => {
        k.lathe([[0.045, 0], [0.07, 0.03], [0.075, 0.12], [0.055, 0.19], [0, 0.25]], 12, { m: "squid" });
        k.pair(() => k.tube([[0.02, 0.21, 0], [0.085, 0.165, 0]], 0.035, { m: "squid", sides: 6, r2: 0.022, soft: true }));
        for (const y of [0.05, 0.1]) k.at(0, y, 0, () => k.hoop(0.073, 0.012, { m: "glaze", seg: 10, sides: 4 }));
      }));
      for (const x of [-0.05, -0.018, 0.018, 0.05]) k.tube([[x * 0.8, 0.165, 0], [x * 1.3, 0.11, 0.008], [x * 1.9, 0.09, 0.02]], 0.017, { m: "glaze", sides: 5, r2: 0.012, soft: true });
    });
    head(k, () => {
      crown(k);
      bob(k, 0.47);
      fringe(k, 34, [[-58, 0.62], [-22, 0.72], [6, 0.735], [58, 0.64]], { fan: 0.5 });
      onHead(k, 44, 0.8, 0.055, () => k.box(0.07, 0.022, 0.02, { m: "vest", b: 0.008 }));
      glasses(k, "frame", 0.072);
    }, { ears: false });
  }, 0.07),
  // Out for the first evening in three months, with the reason for it asleep on her chest.
  "guest 4": model({ ...BASE, top: cloth("#fff3e2"), bottom: cloth("#cf9aa2"), rose: cloth("#cf9aa2"), sling: cloth("#b9ab92"), hat: cloth("#cbbce6"), ink: toy("#3a2a2c"), cheek: cloth("#f59a94"), shoe: toy("#8a6b58") }, (k) => {
    body(k, { skirt: 0.07, flare: 0.2 });
    k.lathe([[0.146, 0.234], [0.158, 0.242], [0.156, 0.264], [0.144, 0.272]], 14, { m: "rose" });
    k.pair(() => k.tube([[0.05, 0.24, 0.2], [0.095, 0.33, 0.13], [0.09, 0.392, 0.01], [0.05, 0.36, -0.1]], 0.02, { m: "sling", sides: 6 }));
    blob(k, [0, 0.215, 0.165], [0.1, 0.1, 0.09], "sling", 10);
    k.pair(() => blob(k, [0.075, 0.14, 0.215], [0.028, 0.032, 0.036], "hat", 8));
    k.at(0, 0.335, 0.215, () => k.turn(-14, 0, 6, () => {
      blob(k, [0, 0, 0], [0.09, 0.08, 0.082], "skin", 12);
      k.at(0, 0.012, -0.006, () => k.turn(-20, 0, 0, () => k.lathe([[0.09, -0.004], [0.099, 0.004], ...dome(0.097, 0.012, 0.075, 4)], 14, { m: "hat" })));
      k.pair(() => {
        blob(k, [0.062, 0.078, -0.03], [0.028, 0.028, 0.02], "hat", 8);
        dab(k, [0.032, -0.012, 0.072], [0.01, 0.013, 0.008], "ink", 6);
        dab(k, [0.052, -0.034, 0.056], [0.015, 0.011, 0.012], "cheek", 6);
      });
    }));
    head(k, () => {
      under(k, 0.5, false);
      crown(k);
      fringe(k, -6, [[-62, 0.57], [-30, 0.7], [24, 0.71], [62, 0.57]], { r: 0.082, fan: 0.6 });
      blob(k, [0, 0.985, -0.09], [0.125, 0.105, 0.12], "hair", 12);
      k.at(0, 0.915, -0.07, () => k.turn(-14, 0, 0, () => k.hoop(0.1, 0.032, { m: "rose", seg: 14, sides: 6 })));
    }, { ears: false });
  }, 0.2),
  // Forty coins into the claw machine, and the bear has been carrying him home ever since.
  "guest 5": model({ ...BASE, top: cloth("#bfaee0"), bottom: cloth("#a99c8c"), knit: cloth("#fff3e2"), bear: cloth("#d6b48e"), cream: cloth("#fff3e2"), ribbon: cloth("#c98d9a"), ink: toy("#3a2a2c"), shoe: toy("#fff3e2") }, (k) => {
    body(k);
    dab(k, [0, 0.165, 0.17], [0.155, 0.14, 0.17], "bear", 10);
    dab(k, [0, 0.155, 0.3], [0.1, 0.095, 0.052], "cream", 9);
    k.pair(() => {
      egg(k, [0.125, 0.075, 0.33], [0.5, -0.1, 1], 0.062, 0.1, "bear");
      k.tube([[0.12, 0.235, 0.25], [0.225, 0.2, 0.285]], 0.045, { m: "bear", sides: 7, r2: 0.05, soft: true });
      blob(k, [0.13, 0.425, 0.25], [0.056, 0.054, 0.04], "bear", 8);
      dab(k, [0.06, 0.352, 0.388], [0.017, 0.02, 0.016], "ink", 6);
    });
    blob(k, [0, 0.335, 0.28], [0.172, 0.112, 0.125], "bear", 11);
    dab(k, [0, 0.305, 0.38], [0.062, 0.045, 0.042], "cream", 10);
    dab(k, [0, 0.322, 0.412], [0.022, 0.015, 0.018], "ink", 6);
    k.pair(() => dab(k, [0.05, 0.23, 0.33], [0.048, 0.036, 0.036], "ribbon", 7));
    dab(k, [0, 0.227, 0.345], [0.022, 0.026, 0.03], "ribbon", 6);
    head(k, () => {
      under(k, 0.54);
      fringe(k, -14, [[-46, 0.69], [2, 0.715], [46, 0.69]], { r: 0.082 });
      worn(k, () => {
        k.lathe([[0.278, 0.03], [0.274, 0.125], [0.2, 0.215], [0.1, 0.257], [0, 0.266]], 18, { m: "top" });
        k.lathe([[0.268, -0.035], [0.302, -0.022], [0.31, 0.014], [0.302, 0.05], [0.268, 0.062]], 18, { m: "knit" });
        blob(k, [0, 0.3, 0], [0.074, 0.068, 0.074], "knit", 10);
      }, 14);
    }, { ears: false });
  }, 0.26),
  // Eleven countries on her back, and she says that none of them has a night like this one: here, look, she is filming it.
  "guest 6": model({ ...BASE, top: cloth("#fff3e2"), bottom: cloth("#b9ab92"), hat: cloth("#b3bf9f"), band: cloth("#8f9c80"), pack: cloth("#cf9aa2"), flap: cloth("#b98089"), roll: cloth("#e9dcc3"), cover: toy("#a9d8c4"), dark: toy("#30343f", 0.3), screen: shine("#cfe6ff", 1.5), shoe: toy("#8a6b58") }, (k) => {
    body(k, { short: true });
    k.at(0, 0.11, -0.235, () => {
      k.box(0.32, 0.34, 0.18, { m: "pack", b: 0.06 });
      k.at(0, 0.03, -0.09, () => k.box(0.22, 0.15, 0.07, { m: "flap", b: 0.03 }));
      k.at(0, 0.24, -0.01, () => k.box(0.335, 0.12, 0.2, { m: "flap", b: 0.05 }));
      egg(k, [0, 0.405, -0.01], [1, 0, 0], 0.068, 0.2, "roll");
    });
    k.pair(() => k.tube([[0.1, 0.36, -0.14], [0.095, 0.405, -0.02], [0.092, 0.35, 0.115], [0.115, 0.23, 0.13], [0.15, 0.17, 0]], 0.02, { m: "flap", sides: 5 }));
    carried(k, -1, 0.17, [0, 1, 0.08], () => k.at(0.02, 0, 0.012, () => {
      k.box(0.125, 0.21, 0.022, { m: "cover", b: 0.009 });
      k.at(0, 0.012, -0.007, () => k.box(0.108, 0.186, 0.016, { m: "screen", b: 0.004 }));
      k.at(0.026, 0.135, 0.01, () => (k.box(0.056, 0.056, 0.012, { m: "dark", b: 0.005 }), dab(k, [0, 0.028, 0.011], [0.016, 0.016, 0.006], "screen", 6)));
    }));
    head(k, () => {
      under(k, 0.52);
      fringe(k, 12, [[-50, 0.68], [-14, 0.715], [20, 0.71], [50, 0.69]]);
      k.pair(() => {
        for (const [y, r] of [[0.46, 0.058], [0.375, 0.053], [0.295, 0.045]] as const) egg(k, [0.245 - (0.46 - y) * 0.2, y, 0.04 + (0.46 - y) * 0.35], [0, 1, 0], r, 0.052, "hair");
      });
      worn(k, () => {
        k.lathe([[0.27, -0.02], [0.372, -0.075], [0.382, -0.064], [0.285, 0.02]], 20, { m: "hat" });
        k.lathe([[0.284, 0.015], [0.281, 0.055]], 18, { m: "band" });
        k.lathe([[0.28, 0.05], [0.268, 0.13], [0.22, 0.18], [0.12, 0.205], [0, 0.21]], 18, { m: "hat" });
      }, 19);
    }, { ears: false });
  }, 0.17),
  // From up there one sees everything, says the smaller one. From down here one sees two small shoes, and is content.
  "guest 7": model({ ...BASE, top: cloth("#c4b49a"), bottom: cloth("#8d8276"), shirt: cloth("#fff6e6"), coat: cloth("#cbbce6"), knit: cloth("#a9c4b4"), ink: toy("#3a2a2c"), cheek: cloth("#f59a94"), boot: toy("#fff3e2"), shoe: toy("#6a4a44") }, (k) => {
    body(k, { wide: 1.08 });
    dab(k, [0, 0.3, 0.115], [0.055, 0.1, 0.03], "shirt", 8);
    head(k, () => {
      under(k, 0.53, false);
      crown(k);
      fringe(k, 22, [[-42, 0.725], [-8, 0.735], [40, 0.725]], { r: 0.075 });
      // The child belongs to his head for tonight, and nods when he does.
      k.lathe([[0.13, 0.9], [0.142, 0.97], [0.12, 1.06], [0.06, 1.12]], 11, { m: "coat" });
      k.pair(() => {
        k.tube([[0.07, 0.95, 0.03], [0.165, 0.95, 0.15], [0.235, 0.86, 0.185], [0.262, 0.75, 0.165]], 0.05, { m: "knit", sides: 6, r2: 0.041 });
        egg(k, [0.272, 0.705, 0.18], [0.35, -0.25, 1], 0.046, 0.064, "boot");
        k.tube([[0.09, 1.08, 0.01], [0.15, 1.0, 0.09], [0.1, 0.945, 0.17]], 0.036, { m: "coat", sides: 5 });
        blob(k, [0.09, 0.945, 0.18], [0.032, 0.03, 0.032], "skin", 6);
      });
      k.at(0, 1.215, 0.012, () => {
        blob(k, [0, 0, 0], [0.15, 0.132, 0.14], "skin", 12);
        k.at(0, 0.014, -0.012, () => k.turn(-14, 0, 0, () => k.lathe([[0.148, -0.012], [0.166, 0.002], [0.162, 0.04], [0.12, 0.115], [0, 0.145]], 13, { m: "coat" })));
        k.pair(() => {
          egg(k, [0.095, 0.13, -0.035], [0.45, 1, 0], 0.042, 0.055, "coat");
          dab(k, [0.054, -0.018, 0.125], [0.017, 0.022, 0.012], "ink", 6);
          dab(k, [0.09, -0.056, 0.092], [0.024, 0.017, 0.016], "cheek", 6);
        });
        k.tube([[-0.02, -0.046, 0.136], [0, -0.054, 0.139], [0.02, -0.046, 0.136]], 0.006, { m: "ink", sides: 3 });
      });
    }, { ears: false });
  }),
  // She has brought her own chair, her own breeze, and an opinion on every dancer.
  "guest 8": model({ ...BASE, top: cloth("#b9a8d6"), bottom: cloth("#a58a92"), collar: cloth("#fff3e2"), paper: cloth("#fff3dc"), rose: cloth("#d9a7ac"), wood: cloth("#a87c55"), canvas: cloth("#a9c4b4"), gold: GOLD, hair: cloth("#dcd5de"), shoe: toy("#7a5a62") }, (k) => {
    body(k, { skirt: 0.09, flare: 0.195, wide: 1.06 });
    k.lathe([[0.167, 0.222], [0.162, 0.262]], 14, { m: "top" });
    k.lathe([[0.135, 0.335], [0.142, 0.342], [0.092, 0.408]], 14, { m: "collar" });
    for (const y of [0.22, 0.27]) dab(k, [0, y, 0.152], [0.014, 0.014, 0.012], "gold", 6);
    carried(k, -1, 0.1, [0, 1, 0.12], () => k.turn(0, 0, 20, () => {
      k.tube([[0, -0.06, 0], [0, 0.05, 0]], 0.014, { m: "wood", sides: 5 });
      // The fan: pleats of paper, a rosy border, and ribs that meet in the hand.
      for (let i = 0; i < 9; i++) k.at(0, 0.02, 0, () => k.turn(0, 0, -72 + i * 18, () => k.turn(0, i % 2 ? 16 : -16, 0, () => (k.prism([[-0.008, 0.02], [0.008, 0.02], [0.031, 0.175], [-0.031, 0.175]], 0.007, { m: "paper", b: 0 }), k.prism([[-0.031, 0.172], [0.031, 0.172], [0.037, 0.215], [-0.037, 0.215]], 0.008, { m: "rose", b: 0 })))));
    }));
    carried(k, 1, 0, [0, 1, 0], () => k.at(0.03, -0.12, 0.02, () => k.turn(0, 74, 0, () => {
      k.at(0, 0.115, 0, () => k.box(0.21, 0.045, 0.075, { m: "canvas", b: 0.018 }));
      k.pair(() => k.tube([[0.085, 0, 0.012], [-0.085, 0.13, 0.012]], 0.013, { m: "wood", sides: 5 }));
    })));
    head(k, () => {
      under(k, 0.52, false);
      crown(k);
      curls(k, [[-62, 0.73], [-37, 0.765], [-12, 0.775], [13, 0.775], [38, 0.765], [63, 0.73], [84, 0.62], [-84, 0.62], [50, 0.86], [-50, 0.86], [0, 0.875], [118, 0.57], [-118, 0.57], [160, 0.56], [-160, 0.56]], 0.066);
      onHead(k, 52, 0.79, 0.07, () => k.turn(0, 0, 20, () => bowtie(k, [0, 0, 0], 0.1, "rose")));
    }, { ears: false });
  }, 0.1),
  // His ears shine, his sword shines, and the dark side of the night market does not stand a chance.
  "guest 9": model({ ...BASE, top: cloth("#fff3e2"), bottom: cloth("#a99cc0"), stripe: cloth("#c9b6e6"), ears: shine("#d8c4ff", 1.15), inner: shine("#ffd9ee", 1.5), blade: shine("#c4aaff", 2.6), grip: toy("#6f6a78", 0.35), shoe: toy("#fff6e6") }, (k) => {
    body(k);
    k.lathe([[0.1535, 0.205], [0.1535, 0.25]], 14, { m: "stripe" });
    k.at(0, 0.39, -0.03, () => k.turn(-14, 0, 0, () => k.hoop(0.115, 0.036, { m: "stripe", seg: 14, sides: 6 })));
    carried(k, -1, 0.12, [-0.85, 1, 0.3], () => {
      k.lathe([[0.024, -0.08], [0.027, 0.055], [0.034, 0.062], [0.03, 0.08]], 8, { m: "grip" });
      k.lathe([[0.023, 0.075], [0.023, 0.5], [0.014, 0.535], [0, 0.545]], 8, { m: "blade" });
    });
    head(k, () => {
      under(k, 0.55, false);
      crown(k);
      fringe(k, -20, [[-58, 0.655], [-30, 0.7], [4, 0.715], [32, 0.705], [58, 0.66]], { fan: 0.5 });
      k.tube(Array.from({ length: 9 }, (_, i): V3 => { const t = (i / 8 - 0.5) * 2.7; return [Math.sin(t) * 0.284, 0.655 + Math.cos(t) * 0.302, 0]; }), 0.017, { m: "grip", sides: 5 });
      k.pair((s) => k.at(0.105, 0.93, 0, () => k.turn(0, 0, s > 0 ? -10 : -20, () => {
        k.scale(1, 1, 0.55, () => k.lathe([[0.034, 0], [0.058, 0.09], [0.06, 0.17], [0.038, 0.25], [0, 0.275]], 9, { m: "ears" }));
        k.at(0, 0.13, 0.026, () => dab(k, [0, 0, 0], [0.033, 0.09, 0.014], "inner", 8));
      })));
    }, { ears: false });
  }, 0.12),
  // One more delivery, he has told them. That was an hour ago, and the soup is on his back.
  "guest 10": model({ ...BASE, top: cloth("#b5a99a"), bottom: cloth("#6f675f"), light: cloth("#f3ead8"), box: cloth("#efe2cb"), lid: cloth("#b7a8cf"), shell: toy("#f3ead8", 0.2), trim: toy("#a9a0c4", 0.3), pane: toy("#4a4a58", 0.1), collar: cloth("#d9c9b4"), shoe: toy("#4a4038") }, (k) => {
    body(k, { hand: "lid" });
    for (const [y, r] of [[0.196, 0.1545], [0.272, 0.149]] as const) k.lathe([[r, y], [r - 0.002, y + 0.026]], 14, { m: "light" });
    k.at(0, 0.392, 0, () => k.hoop(0.105, 0.036, { m: "collar", seg: 14, sides: 6 }));
    k.at(0, 0.09, -0.275, () => {
      k.box(0.4, 0.36, 0.26, { m: "box", b: 0.04 });
      k.at(0, 0.3, 0, () => k.box(0.42, 0.075, 0.28, { m: "lid", b: 0.03 }));
      k.at(0, 0.09, -0.13, () => k.box(0.24, 0.12, 0.012, { m: "lid", b: 0.005 }));
      k.pair(() => k.at(0.2, 0.17, 0, () => k.box(0.012, 0.03, 0.2, { m: "lid", b: 0.004 })));
    });
    k.pair(() => k.tube([[0.1, 0.37, -0.12], [0.095, 0.41, -0.02], [0.092, 0.35, 0.115], [0.12, 0.23, 0.125], [0.15, 0.17, 0]], 0.02, { m: "lid", sides: 5 }));
    // The helmet, upside up, on his hip.
    carried(k, 1, 0.09, [0.12, 1, 0], () => k.at(0.075, 0.035, 0.02, () => k.turn(0, 24, 0, () => {
      k.lathe([[0.1, -0.075], [0.128, -0.07], [0.138, 0], [0.12, 0.075], [0.07, 0.125], [0, 0.14]], 14, { m: "shell" });
      k.at(0, 0, 0.0, () => k.lathe([[0.141, -0.022], [0.137, 0.05], [0.115, 0.084]], 8, { m: "pane", from: -62, span: 124 }));
      k.lathe([[0.139, -0.052], [0.142, -0.036], [0.14, -0.024]], 14, { m: "trim" });
    })));
    head(k, () => {
      under(k, 0.54, false);
      crown(k);
      fringe(k, -30, [[-54, 0.69], [-20, 0.725], [16, 0.715], [50, 0.69]]);
      // What a helmet leaves behind.
      for (const [a, up, r] of [[30, 1, 0.05], [150, 1.25, 0.055], [260, 0.9, 0.05]] as const) k.turn(0, a, 0, () => egg(k, [0, 0.95, 0.05], [0, up, 0.9], r, 0.1, "hair"));
    }, { ears: false });
  }, 0.09),
};
