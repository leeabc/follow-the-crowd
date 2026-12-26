/**
 * What everybody on the square is made of. They are dolls: more than half of each is head, hands and feet are round, and nothing about them is sharp.
 * One unit tall, facing +z, feet on y = 0. Faces are painted by the shader; here are bodies, hair in locks, and things to wear.
 */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { KINDS } from "../../content.ts";
import type { Kind } from "../../content.ts";
import { HEAD } from "../face.ts";

/** How a stuff is coloured, told to the shader through the pattern scale: as painted, a little lighter or darker by lot, by lot from a few colours, or in the light its wearer carries. */
export const DYE = { none: 1, dark: 4, trousers: 5, hair: 6, blonde: 7, cat: 8, dog: 9, silk: 10, own: 11, couple: 12, face: 13, royal: 14, skin: 15, lacquer: 16, snout: 17 } as const;
/** Hinges the shader turns things about, by the names the models use. The order is the shader's. What is in a `hold` goes where the hand goes but stays upright: nobody spills their tea. */
const PARTS = Object.fromEntries(["legL", "legR", "armL", "armR", "head", "pawsA", "pawsB", "tail", "holdL", "holdR"].map((name) => [name, { at: [0, 0, 0] as const }]));
/** Where legs, arms, neck and paws are hinged. */
export const HINGE = { hip: 0.15, shoulder: [0.125, 0.365], neck: 0.4, paw: 0.13 } as const;
/** Where a hand is at rest, on the left. */
export const PALM: V3 = [0.2, 0.17, 0.03];

export const cloth = (c: string, dye: number = DYE.none): Mat => ({ c, t: T.canvas, r: 0.9, s: dye });
/** Something that shines by itself, `g` as strongly. */
export const shine = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.3, g });
/** Smooth and glossy, like a toy. */
export const toy = (c: string, r = 0.3): Mat => ({ c, t: T.canvas, r });
export const GOLD: Mat = { c: "#ffcf5c", t: T.metal, r: 0.28, m: 0.7 };
/** Clothes in the colour a kind has in the rules, `k` as bright. */
export const coat = (kind: Kind, k = 1): Mat => cloth(`#${[1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(KINDS[kind].c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, "0")).join("")}`, DYE.dark);
/** Everybody has a face and skin, and most have hair and shoes. */
export const BASE = { face: { c: "#ffd9bd", t: T.plaster, r: 0.6, s: DYE.face }, skin: { c: "#ffd9bd", t: T.plaster, r: 0.6, s: DYE.skin }, hair: cloth("#2a1c18", DYE.hair), shoe: toy("#3a2c30", 0.45) } satisfies Record<string, Mat>;

/** A person, and how far before the body the hands are held while nothing happens. */
export type Doll = Model & { reach: number };
export const model = (mats: Record<string, Mat>, build: (k: Kit) => void, reach = 0): Doll => ({ mats, parts: PARTS, scale: 1.15, loose: true, build, reach });

// ---- tools ----

/** Turns +y into a direction. */
export const toward = (k: Kit, d: V3, f: () => void) => k.turn((Math.acos(d[1] / Math.hypot(...d)) * 180) / Math.PI, (Math.atan2(d[0], d[2]) * 180) / Math.PI, 0, f);
/** Something round about a middle: half its width, height and depth. */
export const blob = (k: Kit, at: V3, r: V3, m: string, seg = 12) => k.at(at[0], at[1] - r[1], at[2], () => k.scale(r[0], r[1], r[2], () => k.ball(1, seg, { m })));
/** Half the width of a head at a height: a rice cake, broadest at the cheeks. */
export function skull(y: number) {
  const d = y - HEAD.y + 0.02;
  return HEAD.r * Math.max(0, 1 - Math.abs(d / (d < 0 ? 0.235 : 0.27)) ** 2.5) ** 0.44;
}
/** Builds `f` on the head, `a` degrees round from the nose at a height, with +z looking straight out of it. */
export const onHead = (k: Kit, a: number, y: number, out: number, f: () => void) => k.turn(0, a, 0, () => k.at(0, y, skull(y) + out, () => k.turn((Math.atan2(skull(y + 0.01) - skull(y - 0.01), 0.02) * 180) / Math.PI, 0, 0, f)));

/** The outline of something round and puffy that begins `r` wide at `y` and closes `tall` above it. */
export const dome = (r: number, y: number, tall: number, n = 6): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 0.5; return [r * Math.cos(a) ** 0.82, y + tall * Math.sin(a)]; });

/** From the shoulder to the hand. */
const LIMB: V3 = [PALM[0] - HINGE.shoulder[0], PALM[1] - HINGE.shoulder[1], PALM[2]];
/** How arms have to be lifted and spread to bring both hands together `reach` before the body. */
export function carry(reach: number) {
  const [x, y, z] = LIMB, to: V3 = [x - reach * 0.55, y + reach * 0.45, z + reach], long = Math.hypot(x, y, z), out = Math.asin((to[0] * long) / Math.hypot(...to) / Math.hypot(x, y)) - Math.atan2(x, -y);
  return { up: Math.atan2(to[2], -to[1]) - Math.atan2(z, -(x * Math.sin(out) + y * Math.cos(out))), out };
}
/** Something in the left hand if `s` is 1, in the right if it is -1, built where it is while the hands are held `reach` before the body. */
export function held(k: Kit, s: 1 | -1, f: () => void, reach = 0) {
  const { up, out } = carry(reach), [x, y, z] = LIMB, across = x * Math.cos(out) - y * Math.sin(out), down = x * Math.sin(out) + y * Math.cos(out);
  k.moving(s > 0 ? "holdL" : "holdR", () => k.at(s * (x - across), y - down * Math.cos(up) - z * Math.sin(up), z + down * Math.sin(up) - z * Math.cos(up), f));
}

// ---- bodies ----

export interface Build {
  top?: string; bottom?: string; sleeve?: string; shoe?: string; hand?: string;
  /** Girth, 1 for most. */
  wide?: number;
  /** A skirt or gown instead of trousers: how far down it falls, how far out it stands. */
  skirt?: number; flare?: number;
  /** Bare arms from the elbow down. */
  short?: boolean;
}
/** Two legs, a trunk like a pear, two arms, mittens for hands. */
export function body(k: Kit, { top = "top", bottom = "bottom", sleeve = top, shoe = "shoe", hand = "skin", wide = 1, skirt, flare = 0.2, short = false }: Build = {}) {
  for (const [part, x] of [["legL", 0.072], ["legR", -0.072]] as const) k.moving(part, () => {
    k.at(x, 0, 0, () => k.lathe([[0.056, 0.02], [0.062, 0.19]], 10, { m: bottom }));
    k.at(x, 0, 0.022, () => k.scale(0.068, 0.085, 0.098, () => k.lathe([[0.94, 0], [1, 0.18], [0.86, 0.62], [0.45, 0.93], [0, 1]], 12, { m: shoe })));
  });
  if (skirt === undefined) k.lathe([[0, 0.115], [0.09 * wide, 0.12], [0.137 * wide, 0.15], [0.146 * wide, 0.2]], 14, { m: bottom });
  else k.lathe([[flare * 0.9, skirt], [flare, skirt + 0.012], [0.146 * wide, 0.245]], 16, { m: bottom });
  k.lathe([[0.14 * wide, 0.165], [0.152 * wide, 0.19], [0.148 * wide, 0.26], [0.122 * wide, 0.34], [0.075, 0.4], [0, 0.41]], 14, { m: top });
  for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    const palm: V3 = [s * PALM[0], PALM[1], PALM[2]], elbow: V3 = [s * 0.178, 0.268, 0.004];
    if (short) k.tube([elbow, palm], 0.034, { m: hand, sides: 7 });
    k.tube([[s * 0.092, 0.366, 0], [s * 0.142, 0.336, 0], elbow, ...(short ? [] : [palm])], 0.047, { m: sleeve, sides: 8, r2: 0.052 });
    blob(k, [palm[0], palm[1] - 0.022, palm[2]], [0.049, 0.05, 0.049], hand, 10);
    // A thumb is all it takes to make a hand of it.
    blob(k, [palm[0] - s * 0.03, palm[1] - 0.008, palm[2] + 0.032], [0.02, 0.024, 0.02], hand, 6);
  });
}

// ---- heads ----

/** A head on its neck with its painted face, two ears, and whatever is on it. */
export function head(k: Kit, on: () => void, { ears = true, m = "face", skin = "skin" } = {}) {
  k.moving("head", () => {
    k.lathe(Array.from({ length: 13 }, (_, i): V2 => { const y = 0.402 + 0.501 * (0.5 - 0.5 * Math.cos((i / 12) * Math.PI)); return [skull(y), y]; }), 24, { m });
    if (ears) k.pair(() => blob(k, [0.256, 0.625, 0], [0.03, 0.046, 0.036], skin, 8));
    on();
  });
}

/** A lock of hair laid over the head from one place to another, thick in the middle and pointed at its end. Angles are from the nose, heights above the feet. */
export function lock(k: Kit, a0: number, y0: number, a1: number, y1: number, r = 0.034, { m = "hair", out = 0.012, lift = 0.012, tip = 0.22 } = {}) {
  const at = (t: number): V3 => { const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180, y = y0 + (y1 - y0) * t, d = skull(Math.max(0.46, Math.min(0.88, y))) + out + lift * Math.sin(t * Math.PI); return [Math.sin(a) * d, y, Math.cos(a) * d]; };
  k.tube([0, 0.3, 0.62, 1].map(at), r, { m, sides: 7, r2: r * tip, soft: true });
}
/** The hair on top and at the back, down to `low`: a cap that leaves the face free above the brow. */
export function scalp(k: Kit, low = 0.55, m = "hair", puff = 0.024) {
  const brow = skull(0.79) + puff;
  k.lathe([[brow - puff * 0.7, 0.763], ...dome(brow, 0.785, 0.165 + puff * 0.6)], 24, { m });
  k.lathe([[skull(low) - 0.012, low - 0.012], [skull(low) + puff * 0.7, low], [skull(low + 0.05) + puff * 1.15, low + 0.05], [skull(0.68) + puff * 1.15, 0.685], [brow, 0.787]], 20, { m, from: 64, span: 232 });
}
/** Bangs: `n` thick locks fanned out along the brow, falling to `low`, all of them swept `sweep` degrees to one side. */
export function bangs(k: Kit, { n = 5, low = 0.725, spread = 56, sweep = 0, r = 0.07, m = "hair", ragged = 0.016 } = {}) {
  k.lathe([[skull(low + 0.03) + 0.004, low + 0.03], [skull(low + 0.045) + 0.02, low + 0.04], [skull(0.79) + 0.024, 0.8]], 12, { m, from: -spread - 8, span: spread * 2 + 16 });
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) - 0.5 : 0, a = t * 2 * spread;
    lock(k, a * 0.72 - sweep * 0.5, 0.885, a + sweep * 0.5, low - (i % 2 ? ragged : 0) - Math.abs(t) * 0.06, r, { m, tip: 0.42, out: -0.022, lift: 0.002 });
  }
}
/** One lock that stands up on top whatever is done about it. */
export const tuft = (k: Kit, m = "hair", size = 1, side = 1) => k.tube([[0, 0.93, 0.02], [side * 0.02 * size, 0.93 + 0.07 * size, 0.03], [side * 0.075 * size, 0.93 + 0.085 * size, 0.045], [side * 0.11 * size, 0.93 + 0.05 * size, 0.05]], 0.03 * size, { m, sides: 6, r2: 0.009, soft: true });
/** Locks in front of the ears. */
export const sidelocks = (k: Kit, low = 0.55, r = 0.046, m = "hair") => k.pair(() => lock(k, 62, 0.83, 76, low, r, { m, tip: 0.45, out: 0 }));
/** Straight hair to the chin or lower, all round the back, its ends turned in. */
export function bob(k: Kit, low = 0.47, m = "hair", span = 236) {
  k.lathe([[0.222, low], [0.272, low + 0.028], [0.3, low + 0.1], [0.295, 0.7], [skull(0.79) + 0.022, 0.79]], 20, { m, from: 180 - span / 2, span });
}
/** Long hair down the back as a few heavy locks. */
export function mane(k: Kit, low = 0.24, n = 5, m = "hair") {
  for (let i = 0; i < n; i++) {
    const a = ((180 + (i - (n - 1) / 2) * 34) * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a), end = low + 0.03 * Math.abs(i - (n - 1) / 2);
    k.tube([[s * 0.24, 0.8, c * 0.24], [s * 0.3, 0.62, c * 0.29], [s * 0.27, 0.42, c * 0.27], [s * 0.25, end, c * 0.29]], 0.075, { m, sides: 7, r2: 0.03, soft: true });
  }
}
/** A tail of hair from a place on the head, curling out and down. `s` is the side. */
export function tail(k: Kit, at: V3, drop: number, out: number, r = 0.058, { m = "hair", band = "" } = {}) {
  const l = Math.hypot(at[0], at[2] || 0.001), x = at[0] / l, z = at[2] / l;
  k.tube([at, [at[0] + x * out, at[1] + 0.03, at[2] + z * out], [at[0] + x * out * 1.5, at[1] - drop * 0.5, at[2] + z * out * 1.5], [at[0] + x * out * 1.2, at[1] - drop, at[2] + z * out * 1.2]], r, { m, sides: 8, r2: r * 0.4, soft: true });
  if (band) blob(k, at, [r * 0.86, r * 0.86, r * 0.86], band, 8);
}
/** A bow of ribbon, facing +z. */
export function bowtie(k: Kit, at: V3, w: number, m: string) {
  k.at(at[0], at[1], at[2], () => {
    k.pair(() => k.turn(0, 0, -90, () => k.scale(1, 1, 0.45, () => k.lathe([[w * 0.1, 0], [w * 0.36, w * 0.38], [w * 0.4, w * 0.58], [w * 0.28, w * 0.7], [0, w * 0.72]], 8, { m }))));
    blob(k, [0, 0, 0], [w * 0.15, w * 0.17, w * 0.13], m, 8);
  });
}
/** Whatever is worn on top: its rim lies round the brow and is tipped back, so that the face can be seen from above. */
export const worn = (k: Kit, f: () => void, back = 12) => k.at(0, 0.785, -0.012, () => k.turn(-back, 0, 0, f));
/** A cap, `tall` above the brow and as puffy as `wide`, with a peak in front unless there is none. */
export const cap = (k: Kit, m: string, { peak = m, tall = 0.2, wide = 0.01, back = 12 }: { peak?: string | null; tall?: number; wide?: number; back?: number } = {}) => worn(k, () => {
  k.lathe([[0.262, -0.025], [0.276, -0.02], [0.28 + wide * 0.4, 0.02], ...dome(0.284 + wide, 0.045, tall - 0.045)], 22, { m });
  if (peak) k.at(0, 0.004, 0.19, () => k.turn(16, 0, 0, () => k.scale(0.21, 1, 0.21, () => k.lathe([[0, -0.02], [0.96, -0.016], [1, -0.002], [0.96, 0.01], [0, 0.026]], 18, { m: peak, from: -90, span: 180 }))));
}, back);
/** A hood round the face, soft and thick, with nothing but the face free of it. */
export function hood(k: Kit, m: string, puff = 0.045) {
  k.lathe([[0.2, 0.43], [0.262 + puff * 0.7, 0.5], [0.268 + puff, 0.62], [0.262 + puff, 0.76]], 22, { m, from: 56, span: 248 });
  k.lathe(dome(0.262 + puff, 0.755, 0.17 + puff), 24, { m });
  // Its rim has blunt corners, or skin would show between it and the shell.
  const blunt = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72, rim = Array.from({ length: 24 }, (_, i): V3 => { const t = (i / 24) * Math.PI * 2, x = blunt(Math.sin(t)) * 0.226, y = 0.607 - blunt(Math.cos(t)) * 0.172; return [x, y, Math.sqrt(Math.max(0.002, (skull(Math.max(0.45, y)) + 0.014) ** 2 - x * x))]; });
  k.tube(rim, 0.042, { m, sides: 7, closed: true });
}
/** Round ears of a beast on a hood or a hat, and what is inside of them. */
export const roundEars = (k: Kit, m: string, inner: string, r = 0.075, x = 0.19, y = 0.93) => k.pair(() => k.at(x, y, -0.01, () => k.turn(0, 0, -30, () => {
  k.scale(1, 1, 0.55, () => blob(k, [0, 0, 0], [r, r, r], m, 12));
  k.scale(1, 1, 0.5, () => blob(k, [0, -0.005, r * 0.55], [r * 0.62, r * 0.62, r * 0.62], inner, 10));
})));
/** Glasses: two rings and what is between them. */
export function glasses(k: Kit, m: string, r = 0.072) {
  k.pair(() => onHead(k, 23.5, 0.628, 0.012, () => k.turn(90, 0, 0, () => k.hoop(r, 0.0095, { m, seg: 18, sides: 5 }))));
  k.tube([-10, 0, 10].map((a): V3 => { const d = skull(0.635) + 0.02, t = (a * Math.PI) / 180; return [Math.sin(t) * d, 0.638, Math.cos(t) * d]; }), 0.0085, { m, sides: 4 });
}
/** A scarf wound once round the neck, with an end hanging in front. */
export function scarf(k: Kit, m: string, r = 0.044, end = 0.15) {
  k.at(0, 0.398, 0, () => k.hoop(0.128, r, { m, seg: 16, sides: 7 }));
  if (end) k.tube([[0.05, 0.385, 0.135], [0.062, 0.33, 0.16], [0.066, 0.385 - end, 0.165]], r * 0.85, { m, sides: 6, r2: r * 0.95, soft: true });
}
/** A bag on the back. */
export const pack = (k: Kit, m: string, flap: string, w = 0.25, h = 0.23) => k.at(0, 0.15, -0.175, () => {
  k.box(w, h, 0.11, { m, b: 0.045 });
  k.at(0, h * 0.52, -0.012, () => k.box(w * 1.04, h * 0.5, 0.115, { m: flap, b: 0.045 }));
});
