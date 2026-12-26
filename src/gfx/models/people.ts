/**
 * Everyone who comes to the square, one unit tall, facing +z. They are seen from above and far away, so heads are large, and every kind has one colour
 * and one thing about it that nobody else has: a school cap, a hat of straw, a red crest, a heart on a string. Each kind is a model of its own; the
 * shader poses them, and no two coats of the same dye come out quite alike.
 */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { KINDS } from "../../content.ts";
import type { Kind } from "../../content.ts";
import { aim } from "./street.ts";

/** Kinds of the rules first, in no order that matters, then the rival and the player, and those who are only there. */
export const WHO = ["kid", "easy", "plain", "stiff", "elder", "rebel", "star", "pair", "band", "press", "guard", "boss", "prince", "vendor", "cat", "dog"] as const;
export type Who = (typeof WHO)[number];
/** Things held up in one hand. They are drawn like people of which nothing else can be seen. */
export const ITEMS = ["stick", "stickR", "umbrella"] as const;
export type Item = (typeof ITEMS)[number];

/** How a stuff is coloured, told to the shader through the pattern scale: as painted, a little lighter or darker by lot, or in the light its wearer carries. */
export const DYE = { none: 1, dark: 4, trousers: 5, hair: 6, blonde: 7, cat: 8, dog: 9, silk: 10, own: 11, couple: 12 } as const;
const cloth = (c: string, dye: number = DYE.none): Mat => ({ c, t: T.canvas, r: 0.9, s: dye }), shine = (c: string, g: number): Mat => ({ c, t: T.glow, r: 0.3, g });
/** Clothes in the colour a kind has in the rules, `k` as bright. */
const coat = (kind: Kind, k: number): Mat => cloth(`#${[1, 3, 5].map((i) => Math.round(parseInt(KINDS[kind].c.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`, DYE.dark);
const GOLD: Mat = { c: "#ffcf5c", t: T.metal, r: 0.28, m: 0.7 };
const BASE = { skin: { c: "#e0a67c", t: T.plaster, r: 0.7 }, shoe: cloth("#2a2528"), eyes: { c: "#120e10", t: T.crystal, r: 0.15 } } satisfies Record<string, Mat>;

/** Hinges the shader turns things about, by the names the models use. The order is the shader's. */
const PARTS = Object.fromEntries(["legL", "legR", "armL", "armR", "head", "pawsA", "pawsB", "tail"].map((name) => [name, { at: [0, 0, 0] as const }]));
/** Where legs, arms, neck and paws are hinged. */
export const HINGE = { hip: 0.28, shoulder: [0.165, 0.57], neck: 0.62, cat: 0.2, dog: 0.28 } as const;

interface Build { top?: string; bottom?: string; sleeve?: string; robe?: number; wide?: number; /** How far the hands are held in front. */ reach?: number }
/** A body: two legs, a trunk, two arms. */
function body(k: Kit, { top = "top", bottom = "bottom", sleeve = top, robe, wide = 1, reach = 0 }: Build = {}) {
  for (const [part, x] of [["legL", 0.075], ["legR", -0.075]] as const) k.moving(part, () => k.at(x, 0, 0, () => {
    k.box(0.115, 0.3, 0.125, { m: bottom, b: 0 });
    k.at(0, 0, 0.03, () => k.box(0.125, 0.07, 0.19, { m: "shoe", b: 0.014 }));
  }));
  const hem = robe ?? 0.24, h = 0.63 - hem;
  k.at(0, hem, 0, () => k.lathe([[0.165 * wide + (robe === undefined ? 0 : 0.055), 0], [0.158 * wide, h - 0.19], [0.135 * wide, h - 0.05], [0.07, h], [0, h]], 10, { m: top }));
  for (const [part, x] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    const hand: V3 = [x * (0.215 - reach * 0.4), 0.27 + reach * 0.35, reach];
    k.tube([[x * 0.15, 0.575, 0], [x * 0.2, 0.43, reach * 0.35], hand], 0.05, { m: sleeve, sides: 6, r2: 0.056 });
    k.at(hand[0], hand[1] - 0.075, hand[2], () => k.ball(0.055, 7, { m: "skin" }));
  });
}
/** Half as wide as a head. Everything worn on one is measured by it. */
const R = 0.17;
/** A head on its neck, with whatever is on it. */
function head(k: Kit, on: () => void, eyes = true) {
  k.moving("head", () => {
    k.at(0, 0.6, 0, () => k.ball(R, 12, { m: "skin" }));
    if (eyes) k.pair(() => k.at(0.066, 0.708, 0.146, () => k.scale(1, 1.35, 0.7, () => k.ball(0.026, 6, { m: "eyes" }))));
    on();
  });
}
/** Hair as a cap that is pushed far back from the face, which has to be seen from above, reaching down to `low` at the neck. */
const hair = (k: Kit, m: string, low = 0.7) => k.at(0, 0.785, -0.02, () => k.turn(-42, 0, 0, () => k.lathe([[0.16, low - 0.77], [0.188, 0], [0.182, 0.075], [0.133, 0.14], [0, 0.18]], 12, { m })));
/** Hair under a hat: only what shows below the brim, round the back from ear to ear. */
const fringe = (k: Kit, m: string, low = 0.68) => k.at(0, 0, -0.012, () => k.lathe([[0.155, low], [0.183, 0.75], [0.183, 0.85]], 9, { m, from: 72, span: 216 }));
/** Whatever is worn on a head sits well back on it. */
const worn = (k: Kit, f: () => void) => k.at(0, 0.825, -0.015, () => k.turn(-15, 0, 0, f));
/** A cap with a peak in front, `tall` above the brow. */
const cap = (k: Kit, m: string, peak: string, tall = 0.17, wide = 0) => worn(k, () => {
  k.lathe([[0.186, 0], [0.194 + wide, 0.04], [0.17 + wide, tall * 0.72], [0.085, tall * 0.98], [0, tall]], 12, { m });
  k.at(0, 0.01, 0.15, () => k.turn(6, 0, 0, () => k.at(0, 0, 0.05, () => k.box(0.27, 0.028, 0.16, { m: peak, b: 0.008 }))));
});
/** A mouth: a small dark line, wider for those who smile. */
const mouth = (k: Kit, w: number, m = "eyes") => k.at(0, 0.658, 0.15, () => k.box(w, 0.018, 0.02, { m, b: 0 }));

/**
 * A sheet no thicker than paint, facing +z: half its width at every height. People are drawn from both sides, so one does for flags and patches.
 * Where it is broad it stands forward a little, like a leaf.
 */
const sheet = (k: Kit, outline: readonly V2[], m: string) => k.lathe(outline.map(([w, y]) => [w / 0.866, y] as const), 1, { m, from: -60, span: 120 });

const model = (mats: Record<string, Mat>, build: (k: Kit) => void): Model => ({ mats, parts: PARTS, scale: 1.15, loose: true, build });

/** Beasts have their noses towards +z as well, and are large for their kind, or nobody would see them. */
function beast(k: Kit, m: "cat" | "dog") {
  const dog = m === "dog", hip = HINGE[m], y = dog ? 0.36 : 0.27, r = dog ? 0.125 : 0.105;
  k.at(0, y - r, -0.01, () => k.scale(0.85, 0.92, 1.75, () => k.ball(r, 9, { m: "fur" })));
  for (const [part, s] of [["pawsA", 1], ["pawsB", -1]] as const) k.moving(part, () => {
    for (const side of [1, -1]) k.at(s * side * (dog ? 0.06 : 0.048), 0, side * (dog ? 0.145 : 0.12), () => k.box(dog ? 0.054 : 0.04, hip * 1.38, dog ? 0.062 : 0.046, { m: "fur", b: 0.006 }));
  });
  k.moving("tail", () => k.tube(dog ? [[0, 0.41, -0.2], [0, 0.52, -0.29], [0, 0.63, -0.28]] : [[0, 0.3, -0.16], [0, 0.4, -0.25], [0, 0.54, -0.26], [0.02, 0.64, -0.2]], 0.026, { m: "fur", sides: 6, r2: 0.015 }));
  k.moving("head", () => k.at(0, dog ? 0.42 : 0.29, dog ? 0.23 : 0.18, () => {
    k.ball(dog ? 0.102 : 0.09, 9, { m: "fur" });
    if (dog) {
      k.at(0, 0.047, 0.1, () => k.box(0.075, 0.06, 0.1, { m: "fur", b: 0.014 }));
      k.at(0, 0.085, 0.152, () => k.ball(0.021, 5, { m: "eyes" }));
      k.pair(() => k.at(0.1, 0.027, -0.01, () => k.turn(0, 0, 10, () => k.box(0.026, 0.125, 0.07, { m: "fur", b: 0.009 }))));
    } else k.pair(() => k.at(0.05, 0.14, 0, () => k.prism([[-0.035, 0], [0.035, 0], [0.012, 0.075]], 0.026, { m: "fur", b: 0 })));
    k.pair(() => k.at(0.038, dog ? 0.115 : 0.09, 0.08, () => k.ball(0.016, 5, { m: "eyes" })));
    k.at(0, 0.02, -0.05, () => k.turn(55, 0, 0, () => k.hoop(dog ? 0.088 : 0.07, 0.015, { m: "collar", seg: 9, sides: 4 })));
  }));
}

/** The Prince's face is as round as a peach: how far out it is at a height. */
const cheek = (y: number) => 0.25 * Math.max(0, 1 - (Math.abs(y - 0.665) / (y < 0.665 ? 0.212 : 0.3)) ** 2.4) ** 0.476;
/** Builds `f` on that face, `a` degrees round from the nose, with +z looking straight out of it. */
const onFace = (k: Kit, a: number, y: number, f: () => void) => k.turn(0, a, 0, () => k.at(0, y, cheek(y), () => k.turn((Math.atan2(cheek(y + 0.005) - cheek(y - 0.005), 0.01) * 180) / Math.PI, 0, 0, f)));
/** A drop of enamel swelling towards +z. */
const drop = (k: Kit, r: number, h: number, m: string, seg: number) => k.turn(90, 0, 0, () => k.lathe([[r, -0.008], [r * 0.84, h * 0.7], [0, h]], seg, { m }));
/** A dab of paint on something round, hardly raised. */
const dab = (k: Kit, r: number, h: number, m: string, seg: number) => k.turn(90, 0, 0, () => k.lathe([[r, h * 0.6], [0, h]], seg, { m }));
/** A tassel hanging from the origin. */
const tassel = (k: Kit, l: number, m: string) => k.at(0, -l, 0, () => k.lathe([[l * 0.2, 0], [l * 0.13, l * 0.68], [0, l]], 5, { m }));
/** A pennant on its pole, in the wind: the cloth is cut in strips that follow the wave, and hemmed with gold cord. */
function pennant(k: Kit, m: string, top: number, phase: number) {
  k.lathe([[0.013, 0.05], [0.013, top + 0.03]], 5, { m: "gold" });
  k.at(0, top + 0.025, 0, () => k.lathe([[0.027, 0], [0, 0.07]], 5, { m: "gold" }));
  k.at(0.01, top - 0.18, 0, () => k.turn(0, 0, -78, () => {
    const n = 6, long = 0.34, step = long / n, half = (i: number) => 0.18 * (1 - i / n), wave = (i: number) => 0.08 * (i / n) * Math.sin((i / n) * 5.4 + phase);
    for (let i = 0; i < n; i++) k.at(0, i * step, wave(i), () => {
      // A sheet stands forward where it is broad. Each strip is tipped back by as much, so that together they make one smooth cloth.
      const l = Math.hypot(step, wave(i + 1) - wave(i)), out = 0.577 * half(i), tip = 0.577 * (0.18 / n);
      k.turn(((Math.atan2(wave(i + 1) - wave(i), step) + Math.asin(tip / l)) * 180) / Math.PI, 0, 0, () => k.at(0, 0, -out, () => sheet(k, [[half(i), 0], [half(i + 1), Math.sqrt(l * l - tip * tip)]], m)));
    });
    const hem = (side: number) => Array.from({ length: n }, (_, i): V3 => [side * half(i), i * step, wave(i)]);
    k.tube([...hem(1), [0, long, wave(n)], ...hem(-1).reverse()], 0.0105, { m: "gold", sides: 3, closed: true });
    for (const y of [0, 180]) k.at(0, long * 0.27, wave(n * 0.27), () => k.turn((Math.atan2(wave(n * 0.4) - wave(n * 0.14), n * 0.26 * step) * 180) / Math.PI, 0, 0, () => k.turn(0, y, 0, () => k.at(0, 0, 0.004, () => dab(k, 0.042, 0.006, "gold", 9)))));
  }));
}

/**
 * 電音三太子: the Prince himself, as the great dolls that dance at temple fairs: nearly half of him is head.
 * There is only one of him, and he is looked at from close by, so he is given five times what anybody else gets.
 */
const prince = model({
  face: { c: "#fbe3d6", t: T.plaster, r: 0.35 }, blush: cloth("#ff9c9c"), ink: { c: "#120e10", t: T.crystal, r: 0.12 }, iris: { c: "#8a4520", t: T.crystal, r: 0.12 }, white: cloth("#fffaf2"), red: cloth("#e8231c"), robe: cloth("#f2441a"), gold: GOLD, hair: cloth("#17121c"), collar: cloth("#1d9ad6"),
  boot: cloth("#2338a8"), lamp: shine("#ffd86a", 2.6), ring: shine("#ffc02e", 2), blue: cloth("#2f8bff"), yellow: cloth("#ffd21f"), jade: cloth("#25c46a"), violet: cloth("#8a3df0"),
}, (k) => {
  for (const [part, x] of [["legL", 0.085], ["legR", -0.085]] as const) k.moving(part, () => k.at(x, 0, 0, () => {
    // Boots with a white sole, a turned-up toe and a band of gold.
    k.lathe([[0.072, 0.03], [0.09, 0.27]], 14, { m: "boot" });
    k.lathe([[0.09, 0.115], [0.094, 0.15]], 14, { m: "gold" });
    k.at(0, 0.016, 0.04, () => k.scale(0.072, 0.075, 0.118, () => k.lathe([[1, 0], [0.96, 0.42], [0.62, 0.88], [0, 1.05]], 14, { m: "boot" })));
    k.at(0, 0, 0.04, () => k.scale(0.077, 1, 0.123, () => k.lathe([[0.97, 0], [1, 0.022]], 14, { m: "white" })));
  }));

  // Robe: flaring towards the hem, a border of gold, a sash.
  k.lathe([[0.238, 0.17], [0.194, 0.29], [0.166, 0.43]], 24, { m: "robe" });
  k.lathe([[0.24, 0.153], [0.25, 0.16], [0.238, 0.204]], 24, { m: "gold" });
  k.lathe([[0.19, 0.325], [0.184, 0.37]], 20, { m: "violet" });
  for (const y of [0, 180]) k.turn(0, y, 0, () => k.at(0, 0.118, 0.247, () => k.turn(-15, 0, 0, () => {
    // A panel in front and one behind, edged with cord, with a jewel on it, and tassels under the one that is seen.
    k.box(0.14, 0.245, 0.016, { m: "collar", b: 0 });
    k.tube([[-0.07, 0, 0.004], [0.07, 0, 0.004], [0.07, 0.24, 0.004], [-0.07, 0.24, 0.004]], 0.009, { m: "gold", sides: 4, closed: true });
    k.at(0, 0.105, 0.008, () => (dab(k, 0.038, 0.012, "gold", 12), k.at(0, 0, 0.008, () => drop(k, 0.024, 0.012, "red", 9))));
    if (!y) k.row(3, 0.1, () => tassel(k, 0.055, "red"));
  })));
  // The collar, cut like a cloud: one cord runs round all of its lobes, and from between them hang tassels.
  k.lathe([[0.268, 0.405], [0.232, 0.446], [0.15, 0.505]], 24, { m: "collar" });
  k.tube(Array.from({ length: 40 }, (_, i): V3 => { const a = (i / 40) * Math.PI * 2, c = Math.abs(Math.cos(a * 4)) ** 0.7, r = 0.262 + 0.02 * c; return [Math.sin(a) * r, 0.418 - 0.028 * c, Math.cos(a) * r]; }), 0.0125, { m: "gold", sides: 3, closed: true });
  k.around(8, 0.243, (i) => k.at(0, 0.434, 0, () => k.turn(-48, 0, 0, () => (dab(k, 0.024, 0.012, "gold", 8), k.at(0, 0, 0.007, () => dab(k, 0.014, 0.009, i % 2 ? "red" : "white", 6))))));
  k.around(12, 0.268, (i) => k.at(0, 0.402, 0, () => tassel(k, 0.066, i % 2 ? "red" : "yellow")), 15);

  for (const [part, x] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    k.at(x * 0.15, 0.49, 0, () => aim(k, [x * 0.125, -0.17, 0.05], () => {
      k.lathe([[0.058, -0.01], [0.072, 0.07], [0.088, 0.205]], 16, { m: "robe" });
      k.lathe([[0.092, 0.195], [0.103, 0.215], [0.085, 0.241]], 16, { m: "gold" });
      k.lathe([[0.083, 0.148], [0.086, 0.162]], 16, { m: "yellow" });
    }));
    // A white glove, all roundness: a fist, a thumb towards the front, a rolled cuff, two seams on the back.
    k.at(x * 0.32, 0.18, 0.07, () => {
      k.ball(0.077, 12, { m: "white" });
      k.at(-x * 0.04, 0.05, 0.062, () => aim(k, [-x * 0.3, 0.5, 0.8], () => k.lathe([[0.028, -0.02], [0.024, 0.034], [0, 0.054]], 8, { m: "white" })));
      k.at(-x * 0.03, 0.135, -0.012, () => aim(k, [-x * 0.125, 0.17, -0.05], () => k.lathe([[0.05, 0], [0.065, 0.012], [0.052, 0.028]], 12, { m: "white" })));
      for (const z of [-0.016, 0.016]) k.tube([[x * 0.063, 0.108, z], [x * 0.0735, 0.055, z * 1.12]], 0.005, { m: "blush", sides: 3 });
    });
  });
  // 乾坤圈 about the left hand, bound with darker gold in four places.
  k.moving("armL", () => k.at(0.32, 0.27, 0.07, () => k.turn(70, 0, 0, () => (k.hoop(0.149, 0.021, { m: "ring", seg: 24, sides: 4 }), k.around(4, 0.149, () => k.turn(0, 0, 90, () => k.at(0, -0.016, 0, () => k.lathe([[0.027, 0], [0.027, 0.032]], 7, { m: "gold" }))), 45)))));
  // Five pennants fan out behind him.
  (["blue", "yellow", "red", "violet", "jade"] as const).forEach((m, i) => k.at(0, 0.36, -0.17, () => k.turn(-9, 0, 62 - i * 31, () => pennant(k, m, i === 2 ? 0.86 : 0.8, i * 1.3))));

  k.moving("head", () => {
    k.lathe(Array.from({ length: 7 }, (_, i) => { const y = 0.454 + 0.336 * (i / 6) ** 1.8; return [cheek(y), y] as const; }), 28, { m: "face" });
    k.pair(() => {
      onFace(k, 23, 0.652, () => {
        // An eye like black lacquer: brown where the light comes in from below, a great highlight and a small one, a lid drawn in ink.
        k.scale(1, 1.32, 1, () => drop(k, 0.044, 0.011, "ink", 18));
        k.at(0, -0.014, 0.0075, () => k.scale(1, 1.1, 1, () => dab(k, 0.03, 0.006, "iris", 13)));
        k.at(0, 0.002, 0.0115, () => k.scale(1, 1.2, 1, () => dab(k, 0.022, 0.004, "ink", 14)));
        k.at(0.015, 0.024, 0.0115, () => dab(k, 0.0135, 0.0055, "white", 12));
        k.at(-0.013, -0.025, 0.0115, () => dab(k, 0.007, 0.004, "white", 8));
        k.tube(Array.from({ length: 8 }, (_, i): V3 => { const a = Math.PI * (0.92 - (i / 7) * 0.88); return [Math.cos(a) * 0.05, Math.sin(a) * 0.063 + 0.002, 0.001 - Math.abs(Math.cos(a)) * 0.006]; }), 0.0062, { m: "ink", sides: 3, r2: 0.0085 });
        for (const [x, y, u, v] of [[0.047, 0.018, 0.026, 0.008], [0.042, 0.036, 0.022, 0.018], [0.031, 0.052, 0.013, 0.022]] as const) k.tube([[x, y, 0], [x + u, y + v, 0.002]], 0.0058, { m: "ink", sides: 3, r2: 0.0014 });
      });
      // Brows with a swing to them, cheeks like peaches, and a dimple where the smile ends.
      onFace(k, 24, 0.746, () => k.tube([[-0.044, -0.008, 0.002], [-0.018, 0.007, 0.003], [0.014, 0.01, 0.002], [0.05, -0.004, -0.004]], 0.0105, { m: "ink", sides: 4, r2: 0.0035 }));
      onFace(k, 42, 0.588, () => k.scale(1.1, 0.86, 1, () => drop(k, 0.04, 0.006, "blush", 14)));
      onFace(k, 19.5, 0.594, () => k.tube([[-0.006, 0.014, 0], [0.005, 0.006, 0.001], [0.006, -0.006, 0.001], [-0.003, -0.014, 0]], 0.0036, { m: "blush", sides: 3 }));
      // Ears, with a tassel in each, and a bun tied with red over either.
      k.at(0.247, 0.597, -0.005, () => k.scale(0.5, 1.15, 0.85, () => k.ball(0.036, 6, { m: "face" })));
      k.at(0.258, 0.606, 0.004, () => tassel(k, 0.07, "red"));
      k.at(0.236, 0.853, -0.03, () => {
        k.at(0, -0.068, 0, () => k.ball(0.074, 9, { m: "hair" }));
        aim(k, [0.75, 0.65, 0], () => (k.lathe([[0.064, -0.054], [0.078, -0.028]], 12, { m: "red" }), k.at(0, 0.066, 0, () => k.lathe([[0.02, 0], [0, 0.016]], 8, { m: "gold" }))));
      });
    });
    k.at(0, 0.622, cheek(0.622) - 0.004, () => k.scale(1.25, 0.9, 1, () => drop(k, 0.013, 0.012, "face", 8)));
    // The smile runs round the curve of the face; under it, the shade of a lip.
    k.tube(Array.from({ length: 11 }, (_, i): V3 => { const t = i / 5 - 1, y = 0.571 + 0.024 * Math.abs(t) ** 1.8, a = t * 0.29, r = cheek(y) + 0.002; return [Math.sin(a) * r, y, Math.cos(a) * r]; }), 0.0075, { m: "red", sides: 4 });
    k.tube([-1, 0, 1].map((t): V3 => { const r = cheek(0.548) + 0.0005; return [t * 0.019, 0.548 + 0.004 * t * t, r - Math.abs(t) * 0.001]; }), 0.0045, { m: "blush", sides: 3 });
    onFace(k, 0, 0.752, () => (drop(k, 0.0215, 0.011, "red", 12), k.at(0, 0.036, 0, () => k.scale(0.55, 1, 1, () => dab(k, 0.0125, 0.008, "red", 8)))));
    // Hair: a cap down to the nape, parted into locks along the brow.
    k.at(0, 0.712, -0.034, () => k.turn(-27, 0, 0, () => k.lathe([[0.2, -0.17], [0.248, -0.07], [0.256, 0.03], [0.2, 0.155], [0, 0.21]], 28, { m: "hair" })));
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 19;
      onFace(k, a, 0.803, () => k.tube([[0, 0.03, 0.004], [a * 0.0003, -0.002, 0.011], [a * 0.0007, -0.022 - Math.abs(a) * 0.0004, 0.004]], 0.021, { m: "hair", sides: 3, r2: 0.005 }));
    }

    // The crown: a band with pearls, a screen of gold leaves set with enamel, balls of red wool, lamps that burn.
    k.at(0, 0.8, 0.005, () => k.turn(-8, 0, 0, () => {
      k.lathe([[0.24, -0.012], [0.254, 0], [0.254, 0.06], [0.23, 0.076]], 24, { m: "gold" });
      k.around(12, 0.2535, () => k.at(0, 0.03, 0, () => dab(k, 0.0125, 0.013, "white", 7)), -88, 176);
      for (const [a, h] of [[0, 0.23], [40, 0.18], [-40, 0.18], [80, 0.13], [-80, 0.13]] as const) k.turn(0, a, 0, () => k.at(0, 0.045, 0.232, () => k.turn(-4, 0, 0, () => {
        const w = 0.082, leaf: V2[] = [[-w * 0.8, 0], [w * 0.8, 0], [w * 1.05, h * 0.38], [w * 0.62, h * 0.75], [0, h * 1.03], [-w * 0.62, h * 0.75], [-w * 1.05, h * 0.38]];
        k.prism(leaf, 0.018, { m: "gold", b: h > 0.15 ? 0.005 : 0 });
        k.at(0, h * 0.09, 0.006, () => k.scale(0.74, 0.74, 1, () => k.prism(leaf, 0.012, { m: "collar", b: 0 })));
        if (h > 0.15) k.at(0, h * 0.68, 0.011, () => dab(k, h * 0.06, 0.012, "red", 8));
        k.at(0, h * 0.4, 0.012, () => (k.turn(90, 0, 0, () => k.lathe([[0.038, 0], [0.024, 0.013]], 10, { m: "gold" })), drop(k, 0.027, 0.02, "lamp", 9)));
      })));
      for (const [a, y, z, r] of [[0, 0.275, 0.2, 0.058], [40, 0.225, 0.2, 0.05], [-40, 0.225, 0.2, 0.05], [80, 0.178, 0.205, 0.04], [-80, 0.178, 0.205, 0.04]] as const) k.turn(0, a, 0, () => k.at(0, y - r, z, () => k.ball(r, r > 0.045 ? 12 : 9, { m: "red" })));
    }));
  });
});

const FOLK: Record<Who, Model> = {
  // The yellow cap every school child in Taiwan has worn, and a satchel.
  kid: model({ ...BASE, top: coat("kid", 0.92), white: cloth("#fff6dc"), bottom: cloth("#c8860f"), hat: coat("kid", 1), bag: cloth("#e8402f"), hair: cloth("#1d1512", DYE.hair), blush: cloth("#ff9c86") }, (k) => {
    body(k);
    k.at(0, 0.27, -0.2, () => (k.box(0.29, 0.32, 0.13, { m: "bag", b: 0.03 }), k.at(0, 0.06, -0.06, () => k.box(0.19, 0.12, 0.04, { m: "white", b: 0 }))));
    k.at(0, 0.565, 0, () => k.lathe([[0.15, 0], [0.09, 0.06]], 9, { m: "white" }));
    head(k, () => {
      fringe(k, "hair");
      cap(k, "hat", "hat", 0.21, 0.035);
      worn(k, () => k.at(0, 0.055, 0.218, () => k.box(0.085, 0.075, 0.03, { m: "bag", b: 0 })));
      k.pair(() => k.at(0.112, 0.655, 0.115, () => k.ball(0.022, 5, { m: "blush" })));
      mouth(k, 0.075, "bag");
    });
  }),
  // Summer clothes, a hat as wide as a table, a cup of tea.
  easy: model({ ...BASE, top: coat("easy", 0.8), bottom: cloth("#1f7a44"), hat: cloth("#f2d487"), band: coat("easy", 0.7), hair: cloth("#4a2c1a", DYE.hair), cup: { c: "#e9b98a", t: T.plaster, r: 0.3 }, straw: cloth("#ff6f91"), white: cloth("#f6f3e2") }, (k) => {
    body(k);
    k.at(0, 0.29, 0.172, () => k.turn(-5, 0, 0, () => k.box(0.055, 0.28, 0.025, { m: "white", b: 0 })));
    head(k, () => {
      fringe(k, "hair", 0.65);
      worn(k, () => {
        k.lathe([[0.355, -0.03], [0.35, -0.01], [0.19, 0.02], [0.165, 0.15], [0.1, 0.185], [0, 0.187]], 14, { m: "hat" });
        k.lathe([[0.197, 0.02], [0.186, 0.082]], 14, { m: "band" });
      });
      mouth(k, 0.07);
    });
    k.moving("armR", () => k.at(-0.215, 0.235, 0.075, () => (k.turn(90, 0, 0, () => k.lathe([[0.048, -0.03], [0.064, 0.13], [0, 0.135]], 8, { m: "cup" })), k.at(0, 0, 0.1, () => k.box(0.02, 0.02, 0.15, { m: "straw", b: 0 })))));
  }),
  plain: model({ ...BASE, top: coat("plain", 0.82), bottom: cloth("#1f3a6e"), white: cloth("#e8f1fb"), hair: cloth("#1d1512", DYE.hair) }, (k) => {
    body(k);
    k.at(0, 0.36, 0, () => k.lathe([[0.166, 0], [0.163, 0.07]], 10, { m: "white" }));
    head(k, () => (hair(k, "hair", 0.66), mouth(k, 0.05)));
  }),
  // A pale suit, a mask over the face, a case held in front of him with both hands. It hangs from a strap, for whenever they are needed.
  stiff: model({ ...BASE, top: coat("stiff", 0.86), bottom: cloth("#6d7482"), hair: cloth("#17120f"), white: cloth("#ffffff"), tie: cloth("#b0263a"), case: cloth("#6b3a1c"), lock: GOLD }, (k) => {
    body(k, { wide: 0.96, reach: 0.2 });
    k.at(0, 0.41, 0.135, () => k.box(0.1, 0.18, 0.024, { m: "white", b: 0 }));
    k.at(0, 0.41, 0.15, () => k.box(0.04, 0.17, 0.014, { m: "tie", b: 0 }));
    k.at(0, 0.18, 0.215, () => (k.box(0.31, 0.225, 0.085, { m: "case", b: 0.02 }), k.at(0, 0.13, 0.045, () => k.box(0.31, 0.03, 0.014, { m: "lock", b: 0 }))));
    k.pair(() => k.tube([[0.14, 0.38, 0.19], [0.1, 0.6, 0.06]], 0.013, { m: "case", sides: 3 }));
    head(k, () => {
      hair(k, "hair", 0.7);
      k.at(0, 0.61, 0.125, () => k.box(0.225, 0.115, 0.085, { m: "white", b: 0.03 }));
      k.pair(() => k.at(0.066, 0.775, 0.158, () => k.turn(0, 0, -16, () => k.box(0.06, 0.016, 0.016, { m: "hair", b: 0 }))));
    });
  }),
  // A flat cap, a white beard, a bent back, a stick.
  elder: model({ ...BASE, top: coat("elder", 0.8), sleeve: cloth("#efe0c2"), bottom: cloth("#4d3527"), beard: cloth("#f7f4ee"), hat: coat("elder", 0.52), wood: { c: "#7a4a22", t: T.wood, r: 0.6 } }, (k) => {
    body(k, { sleeve: "sleeve", wide: 1.12 });
    k.at(0, 0.36, -0.1, () => k.scale(1.1, 1, 0.8, () => k.ball(0.14, 9, { m: "top" })));
    k.moving("head", () => k.at(0, -0.05, 0.075, () => {
      k.at(0, 0.6, 0, () => k.ball(R, 12, { m: "skin" }));
      k.pair(() => (k.at(0.066, 0.712, 0.146, () => k.ball(0.023, 5, { m: "eyes" })), k.at(0.066, 0.775, 0.155, () => k.turn(0, 0, 10, () => k.box(0.08, 0.03, 0.035, { m: "beard", b: 0 })))));
      fringe(k, "beard", 0.64);
      cap(k, "hat", "hat", 0.12, 0.05);
      // The beard falls down to his chest.
      k.at(0, 0.45, 0.118, () => k.scale(1, 1, 0.62, () => k.lathe([[0.02, 0], [0.09, 0.1], [0.125, 0.2], [0.09, 0.245], [0, 0.25]], 9, { m: "beard" })));
      k.at(0, 0.7, 0.175, () => k.ball(0.026, 5, { m: "skin" }));
    }));
    k.moving("armR", () => (k.tube([[-0.22, 0.012, 0.13], [-0.215, 0.36, 0.07]], 0.024, { m: "wood", sides: 5 }), k.tube([[-0.215, 0.34, 0.02], [-0.215, 0.38, 0.07], [-0.215, 0.35, 0.14]], 0.026, { m: "wood", sides: 5 })));
  }),
  // Black leather, studs, and a red crest that nobody overlooks.
  rebel: model({ ...BASE, top: { c: "#26232e", t: T.canvas, r: 0.42 }, bottom: cloth("#1b1a22"), crest: coat("rebel", 1), hair: cloth("#3a1d20"), steel: { c: "#d6dbe4", t: T.metal, r: 0.28, m: 0.8 } }, (k) => {
    body(k, { wide: 1.03 });
    k.pair(() => k.at(0.135, 0.565, 0, () => k.turn(0, 0, -26, () => (k.box(0.14, 0.04, 0.16, { m: "steel", b: 0 }), k.at(0.02, 0.04, 0, () => k.lathe([[0.03, 0], [0, 0.07]], 4, { m: "steel" }))))));
    k.at(0, 0.3, 0.158, () => k.turn(4, 0, 24, () => k.box(0.03, 0.27, 0.02, { m: "steel", b: 0 })));
    k.at(0, 0.245, 0, () => k.lathe([[0.176, 0], [0.174, 0.05]], 10, { m: "crest" }));
    head(k, () => {
      hair(k, "hair", 0.76);
      for (let i = 0; i < 7; i++) {
        const a = 0.72 - i * 0.4, h = 0.31 - Math.abs(i - 1.6) * 0.026;
        k.at(0, 0.77 + Math.cos(a) * 0.15, Math.sin(a) * 0.15, () => k.turn((a * 180) / Math.PI, 0, 0, () => k.prism([[-0.044, 0], [0.044, 0], [0.028, h * 0.8], [0, h], [-0.028, h * 0.8]], 0.1, { m: "crest", b: 0 })));
      }
      k.pair(() => k.at(0.066, 0.768, 0.158, () => k.turn(0, 0, 20, () => k.box(0.075, 0.022, 0.018, { m: "eyes", b: 0 }))));
      mouth(k, 0.05);
    });
  }),
  // Long fair hair, dark glasses, pink sequins, and a telephone on a rod with a ring of light about it.
  star: model({ skin: BASE.skin, shoe: BASE.shoe, top: { ...coat("star", 0.9), r: 0.4 }, bottom: cloth("#ffd9ef"), hair: cloth("#ffd873"), gold: GOLD, sequin: shine("#ffc4ec", 1.1), dark: { c: "#0f0d14", t: T.crystal, r: 0.05 }, screen: shine("#bfe6ff", 1.8), light: shine("#fff4e4", 4) }, (k) => {
    body(k, { robe: 0.19 });
    for (let i = 0; i < 9; i++) k.turn(0, i * 137.5, 0, () => k.at(0, 0.215 + (i % 3) * 0.09, 0.195 - (i % 3) * 0.017, () => sheet(k, [[0, 0], [0.028, 0.028], [0, 0.056]], "sequin")));
    head(k, () => {
      hair(k, "hair");
      k.at(0, 0.29, -0.1, () => k.scale(1.12, 1, 0.62, () => k.lathe([[0.09, 0], [0.19, 0.13], [0.2, 0.36], [0.17, 0.55]], 8, { m: "hair", from: 66, span: 228 })));
      k.pair(() => k.at(0.172, 0.4, 0.02, () => k.lathe([[0.02, 0], [0.056, 0.14], [0.03, 0.36]], 6, { m: "hair" })));
      k.at(0, 0.698, 0.142, () => k.box(0.27, 0.085, 0.075, { m: "dark", b: 0.02 }));
      mouth(k, 0.06, "top");
    }, false);
    // The rod points ahead at rest and rises over the crowd with the arm, and the ring can be seen from in front either way.
    k.moving("armR", () => (k.tube([[-0.215, 0.24, 0], [-0.25, 0.19, 0.27]], 0.016, { m: "gold", sides: 4 }), k.at(-0.255, 0.2, 0.31, () => k.turn(38, 0, 0, () => (k.hoop(0.13, 0.027, { m: "light", seg: 13, sides: 4 }), k.box(0.08, 0.024, 0.145, { m: "dark", b: 0 }), k.at(0, 0.02, 0, () => k.box(0.068, 0.008, 0.125, { m: "screen", b: 0 })))))));
  }),
  // One of two: a scarf, and a heart as large as a head on a string, so that both can be found from anywhere.
  pair: model({ ...BASE, top: cloth("#ff9db4", DYE.couple), bottom: cloth("#f7dfe2"), hair: cloth("#2a1712", DYE.hair), heart: { c: "#ff3b62", t: T.canvas, r: 0.3 }, string: cloth("#ffffff"), blush: cloth("#ff8d92") }, (k) => {
    body(k);
    k.at(0, 0.565, 0, () => k.hoop(0.12, 0.045, { m: "heart", seg: 9, sides: 4 }));
    k.at(0.07, 0.35, 0.135, () => k.turn(-3, 0, 6, () => sheet(k, [[0.045, 0], [0.036, 0.23]], "heart")));
    head(k, () => (hair(k, "hair"), fringe(k, "hair", 0.57), k.pair(() => k.at(0.112, 0.655, 0.115, () => k.ball(0.022, 5, { m: "blush" }))), mouth(k, 0.065)));
    k.tube([[0.23, 0.26, 0.03], [0.24, 1.22, 0]], 0.009, { m: "string", sides: 3 });
    k.at(0.24, 1.21, 0, () => k.turn(-22, 0, 0, () => {
      k.pair(() => k.at(0.092, 0.115, 0, () => k.scale(1, 1, 0.75, () => k.ball(0.125, 10, { m: "heart" }))));
      k.prism([[0, -0.05], [0.2, 0.19], [0, 0.22], [-0.2, 0.19]], 0.15, { m: "heart", b: 0.03 });
    }));
  }),
  // A beret and a guitar as broad as he is.
  band: model({ ...BASE, top: coat("band", 0.85), bottom: cloth("#6b3410"), hair: cloth("#2a1712", DYE.hair), hat: coat("band", 0.6), wood: { c: "#f0b254", t: T.wood, r: 0.35 }, dark: cloth("#3a1c0c"), white: cloth("#fff3dc") }, (k) => {
    body(k, { reach: 0.08 });
    head(k, () => {
      hair(k, "hair");
      k.at(0.04, 0.85, -0.03, () => k.turn(-14, 0, -12, () => k.lathe([[0.12, 0], [0.235, 0.075], [0.205, 0.145], [0.03, 0.195], [0, 0.235]], 12, { m: "hat" })));
      mouth(k, 0.08);
    });
    k.at(0.05, 0.22, 0.2, () => k.turn(0, 0, 46, () => {
      k.scale(1, 1, 0.42, () => (k.ball(0.15, 10, { m: "wood" }), k.at(0, 0.19, 0, () => k.ball(0.112, 8, { m: "wood" }))));
      k.at(0, 0.125, 0.052, () => k.turn(90, 0, 0, () => k.lathe([[0.05, 0], [0.05, 0.014], [0, 0.015]], 8, { m: "dark" })));
      k.at(0, 0.32, 0.03, () => k.box(0.05, 0.28, 0.035, { m: "dark", b: 0 }));
      k.at(0, 0.58, 0.03, () => k.box(0.085, 0.11, 0.04, { m: "wood", b: 0 }));
      k.at(0, 0.03, 0.06, () => k.box(0.1, 0.03, 0.02, { m: "dark", b: 0 }));
    }));
    k.tube([[-0.14, 0.5, 0.11], [0.06, 0.62, 0.02], [0.14, 0.5, -0.11]], 0.018, { m: "white", sides: 4 });
  }),
  // A waistcoat full of pockets, and a camera half the size of its owner, with a flash on top.
  press: model({ ...BASE, top: coat("press", 0.72), sleeve: cloth("#e9f6f8"), bottom: cloth("#1f5561"), hair: cloth("#1d1512", DYE.hair), hat: coat("press", 0.72), dark: { c: "#1b1a20", t: T.canvas, r: 0.35 }, steel: { c: "#c9d2da", t: T.metal, r: 0.3, m: 0.8 }, lens: { c: "#9fd8ff", t: T.crystal, r: 0.05 }, flash: shine("#ffffff", 2) }, (k) => {
    body(k, { sleeve: "sleeve", wide: 1.05, reach: 0.17 });
    head(k, () => (fringe(k, "hair"), cap(k, "hat", "hat", 0.16, 0.02), mouth(k, 0.06)));
    k.at(0, 0.29, 0.235, () => {
      k.box(0.3, 0.19, 0.12, { m: "dark", b: 0.02 });
      k.at(0, 0.09, 0.05, () => k.turn(90, 0, 0, () => (k.lathe([[0.084, 0], [0.084, 0.09], [0.096, 0.1], [0.096, 0.16], [0.078, 0.165]], 11, { m: "dark" }), k.at(0, 0.15, 0, () => k.lathe([[0.08, 0], [0, 0.03]], 11, { m: "lens" })), k.at(0, 0.095, 0, () => k.lathe([[0.1, 0], [0.1, 0.025]], 11, { m: "steel" })))));
      k.at(0, 0.19, 0, () => (k.box(0.09, 0.05, 0.07, { m: "steel", b: 0 }), k.at(0, 0.045, 0.01, () => k.box(0.185, 0.105, 0.085, { m: "flash", b: 0.016 }))));
    });
    k.pair(() => k.tube([[0.14, 0.44, 0.2], [0.09, 0.6, 0.05]], 0.013, { m: "dark", sides: 3 }));
  }),
  // Navy blue, a vest that shines, a red baton to wave people on with.
  guard: model({ ...BASE, top: coat("guard", 0.62), bottom: coat("guard", 0.45), hat: coat("guard", 0.55), gold: GOLD, vest: shine("#d8ff3a", 0.6), bar: shine("#ffffff", 0.7), dark: cloth("#101014"), lamp: shine("#ff2412", 3) }, (k) => {
    body(k, { wide: 1.12 });
    k.lathe([[0.194, 0.27], [0.188, 0.42], [0.168, 0.54]], 10, { m: "vest" });
    k.lathe([[0.197, 0.33], [0.195, 0.39]], 10, { m: "bar" });
    k.pair(() => k.at(0.085, 0.4, 0, () => { for (const z of [0.162, -0.162]) k.at(0, 0, z, () => k.turn(z > 0 ? -9 : 9, 0, 0, () => k.box(0.045, 0.17, 0.02, { m: "bar", b: 0 }))); }));
    head(k, () => {
      worn(k, () => {
        k.lathe([[0.184, 0], [0.188, 0.06], [0.265, 0.125], [0.25, 0.16], [0, 0.175]], 12, { m: "hat" });
        k.at(0, 0.005, 0.145, () => k.turn(14, 0, 0, () => k.at(0, 0, 0.05, () => k.box(0.27, 0.024, 0.13, { m: "dark", b: 0 }))));
        k.at(0, 0.06, 0.205, () => k.turn(28, 0, 0, () => k.box(0.08, 0.085, 0.024, { m: "gold", b: 0 })));
      });
      k.at(0, 0, -0.012, () => k.lathe([[0.155, 0.7], [0.183, 0.75], [0.183, 0.84]], 9, { m: "hat", from: 72, span: 216 }));
      mouth(k, 0.06);
    });
    k.moving("armR", () => k.at(-0.215, 0.16, 0.02, () => (k.box(0.05, 0.08, 0.05, { m: "dark", b: 0 }), k.at(0, -0.36, 0, () => k.box(0.075, 0.37, 0.075, { m: "lamp", b: 0.018 })))));
  }),
  // A violet coat to the ground, a tall hat, a loudhailer.
  boss: model({ skin: BASE.skin, shoe: BASE.shoe, top: cloth("#6a30c4"), bottom: cloth("#241440"), hair: cloth("#120c1c"), velvet: cloth("#46208c"), gold: GOLD, dark: { c: "#0f0d14", t: T.crystal, r: 0.05 }, horn: cloth("#f4f0ff"), rim: shine("#b06cff", 2.6) }, (k) => {
    body(k, { robe: 0.06, wide: 1.14 });
    k.lathe([[0.204, 0.33], [0.199, 0.38]], 10, { m: "gold" });
    k.lathe([[0.21, 0.5], [0.15, 0.58], [0.19, 0.68]], 10, { m: "velvet" });
    head(k, () => {
      fringe(k, "hair", 0.64);
      worn(k, () => (k.lathe([[0.3, 0], [0.3, 0.025], [0.182, 0.035], [0.176, 0.26], [0.2, 0.39], [0, 0.39]], 12, { m: "velvet" }), k.lathe([[0.19, 0.04], [0.188, 0.1]], 12, { m: "rim" })));
      k.at(0, 0.73, 0.155, () => k.box(0.25, 0.06, 0.045, { m: "dark", b: 0 }));
      k.at(0, 0.665, 0.16, () => k.box(0.17, 0.028, 0.04, { m: "hair", b: 0 }));
    }, false);
    k.moving("armR", () => k.at(-0.215, 0.2, 0.05, () => k.turn(180, 0, 0, () => k.lathe([[0.035, -0.08], [0.05, 0.02], [0.17, 0.27], [0, 0.13]], 9, { m: "horn" }))));
  }),
  prince,
  // A hat of straw, an apron, a towel round the neck.
  vendor: model({ ...BASE, top: cloth("#4f8a6a", DYE.dark), bottom: cloth("#3d3a44"), hat: cloth("#e0bd6e"), apron: cloth("#f0e6cf"), towel: cloth("#f7f7f2") }, (k) => {
    body(k, { wide: 1.08 });
    k.at(0, 0.2, 0.2, () => k.turn(-7, 0, 0, () => k.box(0.23, 0.32, 0.03, { m: "apron", b: 0 })));
    k.at(0, 0.585, 0, () => k.hoop(0.115, 0.036, { m: "towel", seg: 9, sides: 5 }));
    head(k, () => (worn(k, () => k.lathe([[0.33, -0.02], [0.32, 0], [0.13, 0.12], [0, 0.2]], 12, { m: "hat" })), mouth(k, 0.07)));
  }),
  cat: model({ fur: cloth("#d9822b", DYE.cat), eyes: BASE.eyes, collar: cloth("#d8343a") }, (k) => beast(k, "cat")),
  dog: model({ fur: cloth("#b98a52", DYE.dog), eyes: BASE.eyes, collar: cloth("#2f6fd0") }, (k) => beast(k, "dog")),
};

/** A stick of light in the colour of the beat its bearer followed on. */
const stick = (part: "armL" | "armR", x: number) => model({ light: { ...shine("#ffffff", 1), s: DYE.own } }, (k) => k.moving(part, () => k.at(x, 0.2, 0.02, () => k.turn(180, 0, 0, () => k.box(0.055, 0.42, 0.055, { m: "light", b: 0.016 })))));
const THINGS: Record<Item, Model> = {
  stick: stick("armL", 0.215),
  stickR: stick("armR", -0.215),
  umbrella: model({ silk: cloth("#e0503a", DYE.silk), rod: cloth("#3a3236") }, (k) => {
    k.tube([[-0.16, 0.5, 0.05], [-0.1, 1.12, 0]], 0.012, { m: "rod", sides: 4 });
    k.at(-0.1, 0.98, 0, () => k.lathe([[0.44, 0], [0.35, 0.09], [0.19, 0.165], [0.02, 0.2]], 10, { m: "silk" }));
  }),
};

export const PEOPLE: Record<Who | Item, Model> = { ...FOLK, ...THINGS };
/** Everything drawn by the crowd, by number. */
export const CAST = [...WHO, ...ITEMS] as const;
