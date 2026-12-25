/**
 * Everyone who comes to the square, one unit tall, facing +z. They are seen from above and far away, so heads are large, and what is on a head
 * says who it is: a school cap, a grey flat cap, a red crest. Each kind is a model of its own; the shader poses them and dyes their clothes.
 */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model } from "@leeabc/engine/kit";

/** Kinds of the rules first, in no order that matters, then the rival, and those who are only there. */
export const WHO = ["kid", "easy", "plain", "stiff", "elder", "rebel", "star", "pair", "band", "press", "guard", "boss", "vendor", "cat", "dog"] as const;
export type Who = (typeof WHO)[number];
/** Things held up in one hand. They are drawn like people of which nothing else can be seen. */
export const ITEMS = ["stick", "umbrella"] as const;
export type Item = (typeof ITEMS)[number];

/** How a stuff is coloured, told to the shader through the pattern scale: as painted, dyed by lot, or in the light its wearer carries. */
export const DYE = { none: 1, bright: 2, mid: 3, dark: 4, trousers: 5, hair: 6, blonde: 7, cat: 8, dog: 9, silk: 10, own: 11, couple: 12 } as const;
const cloth = (c: string, dye: number = DYE.none): Mat => ({ c, t: T.canvas, r: 0.9, s: dye });
const SKIN: Mat = { c: "#d79c74", t: T.plaster, r: 0.7 }, SHOE: Mat = cloth("#2a2528"), EYES: Mat = { c: "#120e10", t: T.crystal, r: 0.15 };
const BASE = { skin: SKIN, shoe: SHOE, eyes: EYES };

/** Hinges the shader turns things about, by the names the models use. The order is the shader's. */
const PARTS = Object.fromEntries(["legL", "legR", "armL", "armR", "head", "pawsA", "pawsB", "tail"].map((name) => [name, { at: [0, 0, 0] as const }]));
/** Where legs, arms, neck and paws are hinged. */
export const HINGE = { hip: 0.28, shoulder: [0.165, 0.57], neck: 0.62, cat: 0.2, dog: 0.28 } as const;

interface Build { top?: string; bottom?: string; sleeve?: string; robe?: number; wide?: number }
/** A body: two legs, a trunk, two arms. */
function body(k: Kit, { top = "top", bottom = "bottom", sleeve = top, robe, wide = 1 }: Build = {}) {
  for (const [part, x] of [["legL", 0.07], ["legR", -0.07]] as const) k.moving(part, () => k.at(x, 0, 0, () => {
    k.box(0.1, 0.3, 0.11, { m: bottom, b: 0.012 });
    k.at(0, 0, 0.025, () => k.box(0.11, 0.055, 0.17, { m: "shoe", b: 0.012 }));
  }));
  const hem = robe ?? 0.25;
  k.at(0, hem, 0, () => k.lathe([[0.15 * wide + (robe === undefined ? 0 : 0.05), 0], [0.145 * wide, 0.62 - hem - 0.2], [0.13 * wide, 0.62 - hem - 0.06], [0.07, 0.62 - hem + 0.02], [0, 0.62 - hem + 0.02]], 10, { m: top }));
  for (const [part, x] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => k.at(x * 0.175, 0.33, 0, () => {
    k.at(0, -0.09, 0, () => k.box(0.082, 0.36, 0.092, { m: sleeve, b: 0.018 }));
    k.at(0, -0.16, 0, () => k.ball(0.052, 7, { m: "skin" }));
  }));
}
/** A head on its neck, with whatever is on it. */
function head(k: Kit, on: () => void, eyes = true) {
  k.moving("head", () => {
    k.at(0, 0.62, 0, () => k.ball(0.16, 12, { m: "skin" }));
    if (eyes) k.pair(() => k.at(0.06, 0.708, 0.14, () => k.ball(0.023, 5, { m: "eyes" })));
    on();
  });
}
/** Hair as a cap that is pushed back from the face, reaching down to `low` at the neck. */
const hair = (k: Kit, m: string, low = 0.72) => k.at(0, 0.78, -0.008, () => k.turn(-24, 0, 0, () => k.lathe([[0.15, low - 0.78], [0.176, 0], [0.17, 0.07], [0.125, 0.135], [0, 0.178]], 12, { m })));
/** Hair under a hat: only what shows below the brim. */
const fringe = (k: Kit, m: string, low = 0.7) => k.at(0, 0, -0.02, () => k.lathe([[0.146, low], [0.166, 0.76], [0.166, 0.84], [0, 0.85]], 12, { m }));
/** A cap with a peak in front. */
function cap(k: Kit, m: string, peak: string, flat = 0) {
  k.at(0, 0.83, 0, () => k.lathe([[0.172, 0], [0.178, 0.03], [0.15 + flat, 0.11 - flat * 0.4], [0.07, 0.15 - flat * 0.6], [0, 0.155 - flat * 0.6]], 12, { m }));
  k.at(0, 0.835, 0.13, () => k.turn(8, 0, 0, () => k.at(0, 0, 0.05, () => k.box(0.22, 0.02, 0.17, { m: peak, b: 0.006 }))));
}
const pants = (dye: number = DYE.trousers) => cloth("#33323c", dye);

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

const FOLK: Record<Who, Model> = {
  // The yellow cap every school child in Taiwan has worn, and a satchel.
  kid: model({ ...BASE, top: cloth("#fff3d6"), bottom: cloth("#3f78c9"), hat: cloth("#ffc21f"), bag: cloth("#e2574c"), hair: cloth("#1d1512", DYE.hair) }, (k) => {
    body(k);
    k.at(0, 0.34, -0.17, () => k.box(0.22, 0.24, 0.1, { m: "bag", b: 0.02 }));
    head(k, () => (fringe(k, "hair"), cap(k, "hat", "hat")));
  }),
  // Summer clothes, a sun hat, a cup of tea.
  easy: model({ ...BASE, top: cloth("#ffd9a0", DYE.bright), bottom: cloth("#e9dcc0"), hat: cloth("#fff2d2", DYE.bright), hair: cloth("#4a2c1a", DYE.hair), cup: { c: "#e9b98a", t: T.plaster, r: 0.3 }, straw: cloth("#ff6f91") }, (k) => {
    body(k);
    head(k, () => {
      fringe(k, "hair", 0.67);
      k.at(0, 0.82, 0, () => k.lathe([[0.245, -0.035], [0.24, -0.02], [0.172, 0.02], [0.15, 0.125], [0.09, 0.15], [0, 0.152]], 12, { m: "hat" }));
    });
    k.moving("armR", () => k.at(-0.175, 0.19, 0.08, () => (k.turn(90, 0, 0, () => k.drum(0.042, 0.11, 8, { m: "cup", top: 0.052 })), k.at(0, 0, 0.1, () => k.box(0.012, 0.012, 0.09, { m: "straw", b: 0 })))));
  }),
  plain: model({ ...BASE, top: cloth("#7f9dbd", DYE.mid), bottom: pants(), hair: cloth("#1d1512", DYE.hair) }, (k) => {
    body(k);
    head(k, () => hair(k, "hair", 0.68));
  }),
  // A grey suit, a mask over the face, a case held tight.
  stiff: model({ ...BASE, top: cloth("#4c5160", DYE.dark), bottom: cloth("#2f323d"), hair: cloth("#17120f"), white: cloth("#e4e9ee"), tie: cloth("#7c2430"), dark: cloth("#241d1a") }, (k) => {
    body(k, { wide: 0.94 });
    k.at(0, 0.42, 0.13, () => k.box(0.085, 0.17, 0.02, { m: "white", b: 0.004 }));
    k.at(0, 0.4, 0.142, () => k.box(0.03, 0.17, 0.014, { m: "tie", b: 0.003 }));
    head(k, () => {
      hair(k, "hair", 0.72);
      k.at(0, 0.645, 0.135, () => k.box(0.17, 0.095, 0.05, { m: "white", b: 0.02 }));
    });
    k.moving("armR", () => k.at(-0.18, 0.0, 0.02, () => k.box(0.06, 0.18, 0.25, { m: "dark", b: 0.012 })));
  }),
  // White hair under a flat cap, a waistcoat, a stick.
  elder: model({ ...BASE, top: cloth("#54413a"), sleeve: cloth("#b9a98c"), bottom: cloth("#3a332e"), hair: cloth("#dcd8d0"), hat: cloth("#4f4236"), wood: { c: "#6a4022", t: T.wood, r: 0.6 } }, (k) => {
    body(k, { sleeve: "sleeve", wide: 1.06 });
    head(k, () => {
      fringe(k, "hair", 0.66);
      cap(k, "hat", "hat", 0.05);
      k.at(0, 0.665, 0.14, () => k.box(0.12, 0.05, 0.05, { m: "hair", b: 0.015 }));
    });
    k.moving("armR", () => k.at(-0.175, 0, 0.03, () => (k.tube([[0, 0.015, 0.05], [0, 0.315, 0.02]], 0.017, { m: "wood", sides: 5 }), k.at(0, 0.29, 0, () => k.box(0.03, 0.03, 0.13, { m: "wood", b: 0.01 })))));
  }),
  // Black leather and a red crest that nobody overlooks.
  rebel: model({ ...BASE, top: { c: "#1d1b22", t: T.canvas, r: 0.45 }, bottom: cloth("#23222b"), crest: cloth("#ff2f3d"), hair: cloth("#2a1a1a"), steel: { c: "#c9ced6", t: T.metal, r: 0.3, m: 1 } }, (k) => {
    body(k);
    k.pair(() => k.at(0.12, 0.575, 0, () => k.turn(0, 0, -25, () => k.box(0.12, 0.035, 0.13, { m: "steel", b: 0.008 }))));
    head(k, () => {
      hair(k, "hair", 0.78);
      for (let i = 0; i < 6; i++) {
        const a = 1.0 - i * 0.44, y = 0.79 + Math.cos(a) * 0.15, z = Math.sin(a) * 0.15;
        k.at(0, y, z, () => k.turn((a * 180) / Math.PI, 0, 0, () => k.prism([[-0.032, 0], [0.032, 0], [0.012, 0.13], [-0.012, 0.13]], 0.085, { m: "crest", b: 0 })));
      }
    });
  }),
  // Long bright hair, dark glasses, white and gold, a telephone held up on a rod.
  star: model({ ...BASE, top: cloth("#fdf6ff"), bottom: cloth("#fdf6ff"), hair: cloth("#ff8ec7", DYE.blonde), gold: { c: "#ffcf5c", t: T.metal, r: 0.25, m: 1 }, dark: { c: "#0f0d14", t: T.crystal, r: 0.05 }, screen: { c: "#bfe6ff", t: T.glow, r: 0.2, g: 2.4 } }, (k) => {
    body(k, { robe: 0.2 });
    k.at(0, 0.33, 0, () => k.hoop(0.145, 0.02, { m: "gold", seg: 10, sides: 5 }));
    head(k, () => {
      hair(k, "hair", 0.62);
      k.at(0, 0.4, -0.13, () => k.scale(1, 1, 0.5, () => k.lathe([[0.09, 0], [0.16, 0.12], [0.17, 0.36], [0, 0.44]], 9, { m: "hair" })));
      k.at(0, 0.755, 0.145, () => k.box(0.23, 0.065, 0.045, { m: "dark", b: 0.012 }));
    }, false);
    k.moving("armR", () => (k.tube([[-0.175, 0.2, 0.02], [-0.175, -0.08, 0.05]], 0.011, { m: "gold", sides: 4 }), k.at(-0.175, -0.15, 0.05, () => (k.box(0.075, 0.11, 0.02, { m: "dark", b: 0.004 }), k.at(0, 0.008, 0.012, () => k.box(0.062, 0.092, 0.004, { m: "screen", b: 0 }))))));
  }),
  // One of two: a scarf, and a heart on a string, so that both can be found from anywhere.
  pair: model({ ...BASE, top: cloth("#ff9db4", DYE.couple), bottom: cloth("#f3e7e0"), hair: cloth("#2a1712", DYE.hair), heart: { c: "#ff3358", t: T.canvas, r: 0.35 }, string: cloth("#e8dede") }, (k) => {
    body(k);
    k.at(0, 0.585, 0, () => k.hoop(0.095, 0.035, { m: "heart", seg: 9, sides: 5 }));
    head(k, () => hair(k, "hair", 0.62));
    k.tube([[0.2, 0.42, 0.03], [0.21, 0.9, 0.02], [0.19, 1.26, 0]], 0.007, { m: "string", sides: 3 });
    k.at(0.19, 1.24, 0, () => k.turn(-22, 0, 0, () => {
      k.pair(() => k.at(0.07, 0.085, 0, () => k.scale(1, 1, 0.72, () => k.ball(0.092, 9, { m: "heart" }))));
      k.prism([[0.145, 0.135], [0, 0.14], [-0.145, 0.135], [0, -0.035]], 0.11, { m: "heart", b: 0.02 });
    }));
  }),
  // A beret and a guitar.
  band: model({ ...BASE, top: cloth("#c9622d"), bottom: cloth("#39424f"), hair: cloth("#2a1712", DYE.hair), hat: cloth("#7a2036"), wood: { c: "#d88a3a", t: T.wood, r: 0.4 }, dark: cloth("#2a1a12") }, (k) => {
    body(k);
    head(k, () => {
      fringe(k, "hair", 0.64);
      k.at(0.03, 0.85, -0.01, () => k.turn(0, 0, -10, () => k.scale(1, 0.42, 1, () => k.ball(0.2, 11, { m: "hat" }))));
    });
    k.at(-0.03, 0.36, 0.175, () => k.turn(0, 0, 62, () => {
      k.scale(1, 1, 0.42, () => (k.ball(0.115, 10, { m: "wood" }), k.at(0, 0.14, 0, () => k.ball(0.085, 9, { m: "wood" }))));
      k.at(0, 0.09, 0.05, () => k.ball(0.03, 6, { m: "dark" }));
      k.at(0, 0.24, 0.02, () => k.box(0.036, 0.36, 0.026, { m: "dark", b: 0.004 }));
      k.at(0, 0.58, 0.02, () => k.box(0.06, 0.075, 0.03, { m: "wood", b: 0.006 }));
    }));
  }),
  // A waistcoat full of pockets and a camera with a flash.
  press: model({ ...BASE, top: cloth("#b9a06a"), sleeve: cloth("#4d6a86"), bottom: cloth("#3a4048"), hair: cloth("#1d1512", DYE.hair), hat: cloth("#4d6a86"), dark: { c: "#17161a", t: T.canvas, r: 0.4 }, lens: { c: "#9fd8ff", t: T.crystal, r: 0.05 }, flash: { c: "#ffffff", t: T.glow, r: 0.2, g: 1.6 } }, (k) => {
    body(k, { sleeve: "sleeve" });
    head(k, () => (fringe(k, "hair"), cap(k, "hat", "hat")));
    k.at(0, 0.41, 0.2, () => {
      k.box(0.21, 0.14, 0.09, { m: "dark", b: 0.014 });
      k.at(0, 0.065, 0.045, () => k.turn(90, 0, 0, () => k.drum(0.055, 0.09, 10, { m: "dark" })));
      k.at(0, 0.065, 0.137, () => k.turn(90, 0, 0, () => k.drum(0.042, 0.006, 10, { m: "lens", b: 0 })));
      k.at(0, 0.14, 0, () => k.box(0.1, 0.055, 0.06, { m: "flash", b: 0.008 }));
    });
  }),
  // Navy blue, a badge, a vest that shines, a red lamp to wave people on with.
  guard: model({ ...BASE, top: cloth("#20304f"), bottom: cloth("#18233c"), hat: cloth("#1b2946"), gold: { c: "#ffd36b", t: T.metal, r: 0.3, m: 1 }, vest: { c: "#d8ff3a", t: T.glow, r: 0.7, g: 0.42 }, dark: cloth("#101014"), lamp: { c: "#ff2d1a", t: T.glow, r: 0.2, g: 3.4 } }, (k) => {
    body(k, { wide: 1.08 });
    for (const y of [0.33, 0.47]) k.at(0, y, 0, () => k.hoop(0.152, 0.019, { m: "vest", seg: 10, sides: 4 }));
    head(k, () => {
      k.at(0, 0.83, 0, () => k.lathe([[0.172, 0], [0.176, 0.05], [0.225, 0.1], [0.215, 0.125], [0, 0.135]], 12, { m: "hat" }));
      k.at(0, 0.83, 0.13, () => k.turn(14, 0, 0, () => k.at(0, 0, 0.045, () => k.box(0.24, 0.018, 0.12, { m: "dark", b: 0.005 }))));
      k.at(0, 0.885, 0.178, () => k.turn(-20, 0, 0, () => k.box(0.055, 0.06, 0.02, { m: "gold", b: 0.006 })));
    });
    k.moving("armR", () => k.at(-0.175, -0.13, 0.02, () => k.box(0.045, 0.32, 0.045, { m: "lamp", b: 0.012 })));
  }),
  // A violet coat to the ground, a tall hat, a loudhailer.
  boss: model({ ...BASE, top: cloth("#5b2aa8"), bottom: cloth("#241440"), hair: cloth("#120c1c"), velvet: cloth("#3c1a78"), gold: { c: "#ffcf5c", t: T.metal, r: 0.25, m: 1 }, dark: { c: "#0f0d14", t: T.crystal, r: 0.05 }, horn: cloth("#f4f0ff"), rim: { c: "#b06cff", t: T.glow, r: 0.3, g: 2.6 } }, (k) => {
    body(k, { robe: 0.06, wide: 1.12 });
    k.at(0, 0.36, 0, () => k.hoop(0.165, 0.022, { m: "gold", seg: 12, sides: 5 }));
    head(k, () => {
      fringe(k, "hair", 0.66);
      k.at(0, 0.85, 0, () => k.lathe([[0.27, 0], [0.27, 0.02], [0.17, 0.03], [0.165, 0.25], [0.185, 0.36], [0, 0.36]], 14, { m: "velvet" }));
      k.at(0, 0.9, 0, () => k.hoop(0.172, 0.02, { m: "rim", seg: 14, sides: 5 }));
      k.at(0, 0.755, 0.145, () => k.box(0.23, 0.05, 0.045, { m: "dark", b: 0.012 }));
      k.at(0, 0.69, 0.15, () => k.box(0.15, 0.025, 0.04, { m: "hair", b: 0.008 }));
    }, false);
    k.moving("armR", () => k.at(-0.175, 0.19, 0.05, () => k.turn(180, 0, 0, () => k.lathe([[0.03, -0.08], [0.045, 0.02], [0.14, 0.24], [0.15, 0.25], [0, 0.12]], 12, { m: "horn" }))));
  }),
  // A hat of straw, an apron, a towel round the neck.
  vendor: model({ ...BASE, top: cloth("#4f8a6a", DYE.mid), bottom: cloth("#3d3a44"), hat: { c: "#e0bd6e", t: T.canvas, r: 0.9 }, apron: cloth("#f0e6cf"), towel: cloth("#f7f7f2") }, (k) => {
    body(k, { wide: 1.08 });
    k.at(0, 0.22, 0.14, () => k.box(0.21, 0.3, 0.025, { m: "apron", b: 0.006 }));
    k.at(0, 0.585, 0, () => k.hoop(0.1, 0.03, { m: "towel", seg: 9, sides: 5 }));
    head(k, () => k.at(0, 0.82, 0, () => k.lathe([[0.31, -0.02], [0.3, 0], [0.12, 0.12], [0, 0.19]], 12, { m: "hat" })));
  }),
  cat: model({ fur: cloth("#d9822b", DYE.cat), eyes: EYES, collar: cloth("#d8343a") }, (k) => beast(k, "cat")),
  dog: model({ fur: cloth("#b98a52", DYE.dog), eyes: EYES, collar: cloth("#2f6fd0") }, (k) => beast(k, "dog")),
};

const THINGS: Record<Item, Model> = {
  // A stick of light in the colour of the beat its bearer followed on.
  stick: model({ light: { c: "#ffffff", t: T.glow, r: 0.3, g: 1, s: DYE.own } }, (k) => k.moving("armL", () => k.at(0.175, 0.2, 0.02, () => k.turn(180, 0, 0, () => k.box(0.055, 0.42, 0.055, { m: "light", b: 0.016 }))))),
  umbrella: model({ silk: cloth("#e0503a", DYE.silk), rod: cloth("#3a3236") }, (k) => {
    k.tube([[-0.16, 0.5, 0.05], [-0.1, 1.12, 0]], 0.012, { m: "rod", sides: 4 });
    k.at(-0.1, 0.98, 0, () => k.lathe([[0.44, 0], [0.35, 0.09], [0.19, 0.165], [0.02, 0.2]], 10, { m: "silk" }));
  }),
};

export const PEOPLE: Record<Who | Item, Model> = { ...FOLK, ...THINGS };
/** Everything drawn by the crowd, by number. */
export const CAST = [...WHO, ...ITEMS] as const;
