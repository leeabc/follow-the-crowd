/** 媽祖, the girl from Meizhou whom every fisherman of the strait calls grandmother: in the robe of an empress, with a lantern for those who are still at sea. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V2, V3 } from "@leeabc/engine/kit";
import { blob, cloth, dome, DYE, held, lock, model, onHead, shine, skull, toward, toy, worn } from "../../chibi.ts";
import type { Doll } from "../../chibi.ts";
import { curl, flap, flowing, GROWN, pad, petal, ribbon, stone, tassel } from "../../prince.ts";

/** A string of beads hanging from the origin, the last of them the largest. */
const beads = (k: Kit, n: number, r: number, m: readonly string[]) => { for (let i = 0; i < n; i++) k.at(0, -r * 1.95 * (i + 1) - (i === n - 1 ? r * 0.5 : 0), 0, () => k.ball(i === n - 1 ? r * 1.25 : r, 6, { m: m[i % m.length]! })); };
/** 海水江崖: a fan of waves, ring within ring, that rises from behind a hem. */
const fan = (k: Kit, w: number, h: number) => { for (const [q, z, m] of [[1, 0, "foam"], [0.8, 0.004, "sea"], [0.48, 0.0085, "foam"]] as const) k.at(0, 0, z, () => k.scale(w * q, h * q, 0.008, () => k.turn(90, 0, 0, () => k.lathe([[1, 0], [0.86, 0.7], [0, 1]], q === 1 ? 12 : q > 0.5 ? 9 : 6, { m })))); };

/** The robe: scarlet silk down to the shoes, with the sea along its hem, a panel of jade in front and a stiff girdle of jade plaques. */
function robe(k: Kit) {
  for (const [part, x] of [["legL", 0.07], ["legR", -0.07]] as const) k.moving(part, () => k.at(x, 0, 0.05, () => {
    k.scale(0.062, 0.07, 0.11, () => k.lathe([[0.98, 0], [1, 0.25], [0.86, 0.64], [0, 1]], 12, { m: "deep" }));
    k.scale(0.067, 1, 0.115, () => k.lathe([[0.96, 0], [1, 0.02]], 14, { m: "pearl" }));
    blob(k, [0, 0.062, 0.088], [0.02, 0.02, 0.02], "pearl", 7);
  }));
  k.lathe([[0.2, 0.04], [0.212, 0.06], [0.207, 0.11], [0.186, 0.17], [0.16, 0.235], [0.152, 0.25]], 26, { m: "robe" });
  k.lathe([[0.212, 0.026], [0.236, 0.031], [0.236, 0.05], [0.214, 0.062]], 30, { m: "gold" });
  // The sea stands along the hem, two rows of it; what the cloak hides is left out.
  for (const [n, y, z, h] of [[6, 0.082, 0.2015, 0.058], [7, 0.066, 0.2105, 0.044]] as const) for (let i = 0; i < n; i++) k.turn(0, (i - (n - 1) / 2) * 30, 0, () => k.at(0, y, z, () => k.turn(-8, 0, 0, () => fan(k, 0.058, h))));
  k.lathe([[0.152, 0.235], [0.15, 0.28], [0.122, 0.35], [0.08, 0.4]], 26, { m: "robe" });
  k.at(0, 0.226, 0.17, () => k.turn(-15, 0, 0, () => {
    flap(k, 0.046, 0.15, "jade", 16, () => { k.at(0, 0.016, -0.003, () => stone(k, 0.0165, "ruby")); k.at(0, -0.03, -0.004, () => k.pair(() => curl(k, 0.032, 0.0048))); });
    k.at(0, -0.152, 0.004, () => tassel(k, 0.044, "ruby"));
  }));
  // The girdle stands off the body a little, as it does on the stage.
  k.at(0, 0.238, 0.006, () => k.turn(3, 0, 0, () => {
    k.lathe([[0.166, -0.014], [0.176, -0.011], [0.176, 0.011], [0.166, 0.014]], 30, { m: "gold" });
    k.around(8, 0.175, (i) => (i ? pad(k, 0.034, 0.0095, 0.007, "milk", 8) : stone(k, 0.022, "lamp", 14)));
  }));
}
/** 雲肩 and 霞帔: a collar of petals, and from it two bands of brocade down the front with bells at their ends. */
function collar(k: Kit) {
  k.pair(() => { for (const [i, m] of (["sky", "pink", "sky"] as const).entries()) k.at(0.064 + i * 0.014, 0.326 - i * 0.056, [0.15, 0.174, 0.198][i]!, () => k.turn(-14, 14, 0, () => (flap(k, 0.024, 0.05, m, 10), i === 2 && k.at(0, -0.05, 0.004, () => tassel(k, 0.036, "yellow"))))); });
  k.lathe([[0.15, 0.342], [0.08, 0.4]], 26, { m: "gold" });
  for (const i of [-1, 0, 1]) k.turn(0, i * 45, 0, () => k.at(0, 0.384, 0.1, () => k.turn(-46, 0, 0, () => {
    flap(k, 0.044, 0.102, i ? "pink" : "yellow", 14, () => pad(k, 0.0155, 0.0155, 0.012, i ? "pearl" : "ruby", 8));
    k.at(0, -0.108, 0.004, () => k.turn(46, 0, 0, () => beads(k, 2, 0.0075, ["pearl", i ? "ruby" : "sky"])));
  })));
  k.lathe([[0.108, 0.378], [0.12, 0.391], [0.1, 0.41]], 24, { m: "gold" });
}
/** Sleeves as wide as sails, white silk inside them, and small hands. The left one holds a lantern, the right one a sceptre of jade. */
function arms(k: Kit) {
  for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => {
    k.at(s * 0.108, 0.352, 0, () => toward(k, [s * 0.1, -0.185, 0.03], () => {
      k.lathe([[0, -0.036], [0.034, -0.03], [0.05, -0.006], [0.054, 0.05], [0.076, 0.11], [0.092, 0.145]], 16, { m: "robe" });
      k.lathe([[0.083, 0.118], [0.0945, 0.142]], 16, { m: "sky" });
      k.lathe([[0.091, 0.14], [0.103, 0.148], [0.096, 0.163], [0.05, 0.12]], 18, { m: "gold" });
      k.lathe([[0.05, 0.13], [0.07, 0.158], [0.062, 0.172], [0.044, 0.166]], 14, { m: "pearl" });
    }));
    k.at(s * 0.128, 0.374, 0, () => k.turn(0, s * 90, 0, () => k.turn(-34, 0, 0, () => flap(k, 0.05, 0.096, "yellow", 12, () => pad(k, 0.0165, 0.0165, 0.013, "ruby", 10)))));
    blob(k, [s * 0.205, 0.147, 0.033], [0.043, 0.047, 0.044], "skin", 11);
    k.tube([[s * 0.192, 0.158, 0.056], [s * 0.176, 0.146, 0.074], [s * 0.172, 0.13, 0.078]], 0.0165, { m: "skin", sides: 7, r2: 0.014, soft: true });
  });
  held(k, 1, () => k.at(0.205, 0.15, 0.035, () => {
    k.tube(flowing([[-0.008, -0.05, 0.035], [0.012, 0.03, 0.055], [0.05, 0.15, 0.09], [0.085, 0.19, 0.12], [0.11, 0.17, 0.135]], 2), 0.0105, { m: "gold", sides: 6, soft: true });
    k.at(0.11, 0.165, 0.135, () => {
      k.tube([[0, 0, 0], [0, -0.03, 0]], 0.004, { m: "gold", sides: 4 });
      k.at(0, -0.135, 0, () => k.lathe([[0.03, 0], [0.052, 0.018], [0.06, 0.05], [0.052, 0.082], [0.03, 0.1]], 16, { m: "moon" }));
      for (const y of [-0.142, -0.04]) k.at(0, y, 0, () => k.lathe([[0, 0], [0.033, 0], [0.036, 0.007], [0.024, 0.014], [0, 0.016]], 11, { m: "gold" }));
      k.at(0, -0.085, 0, () => k.hoop(0.0605, 0.0035, { m: "ruby", seg: 16, sides: 3 }));
      k.at(0, -0.138, 0, () => tassel(k, 0.06, "ruby"));
    });
  }));
  held(k, -1, () => k.at(-0.205, 0.15, 0.035, () => k.turn(22, 0, 38, () => {
    k.tube(flowing([[0, -0.11, 0.03], [0.004, -0.02, 0.05], [-0.004, 0.08, 0.05], [0, 0.16, 0.03]], 3), 0.0145, { m: "milk", sides: 8, r2: 0.012, soft: true });
    // Its head is a cloud, like the mushroom that lets one live for ever.
    k.at(0, 0.175, 0.045, () => { for (const [x, y, r] of [[0, 0.018, 0.034], [-0.03, -0.004, 0.026], [0.03, -0.004, 0.026]] as const) blob(k, [x, y, 0], [r, r, 0.02], "milk", 8); k.at(0, 0.004, 0.017, () => stone(k, 0.0105, "ruby")); });
    k.at(0, -0.1, 0.03, () => tassel(k, 0.07, "ruby"));
  })));
}
/** Behind her: a cloak with the moon over the sea on it, and a ribbon of sea-green silk that the wind never lets fall. */
function train(k: Kit) {
  k.lathe([[0.262, 0.055], [0.268, 0.07], [0.238, 0.17], [0.196, 0.29], [0.15, 0.365], [0.11, 0.395]], 18, { m: "cloak", from: 116, span: 128 });
  k.tube(Array.from({ length: 17 }, (_, i): V3 => { const a = ((116 + i * 8) * Math.PI) / 180; return [Math.sin(a) * 0.274, 0.06, Math.cos(a) * 0.274]; }), 0.0165, { m: "gold", sides: 6, soft: true });
  k.pair(() => k.tube([[0.262, 0.062], [0.238, 0.17], [0.196, 0.29], [0.15, 0.365]].map(([r, y]): V3 => [Math.sin(2.025) * r!, y!, Math.cos(2.025) * r!]), 0.0105, { m: "gold", sides: 6 }));
  k.turn(0, 180, 0, () => {
    k.at(0, 0.235, 0.217, () => k.turn(-19, 0, 0, () => { pad(k, 0.054, 0.054, 0.006, "gold", 16); k.at(0, 0, 0.003, () => pad(k, 0.046, 0.046, 0.007, "moon", 16)); }));
    for (let i = -3; i < 4; i++) k.turn(0, i * 17, 0, () => k.at(0, 0.1, 0.257, () => k.turn(-13, 0, 0, () => fan(k, 0.054, i % 2 ? 0.044 : 0.06))));
  });
  // The knot from which the ribbon flies.
  k.at(0, 0.322, -0.262, () => (k.pair(() => k.turn(0, 0, -90, () => k.scale(1, 1, 0.5, () => k.lathe([[0.014, 0.008], [0.046, 0.05], [0.05, 0.075], [0, 0.1]], 10, { m: "sash" })))), k.at(0, 0, -0.01, () => k.turn(0, 180, 0, () => stone(k, 0.024, "ruby", 10)))));
  k.pair(() => {
    ribbon(k, [[0.08, 0.33, -0.26], [0.26, 0.37, -0.29], [0.4, 0.5, -0.29], [0.44, 0.66, -0.28], [0.52, 0.79, -0.28], [0.65, 0.81, -0.28]], 0.022, 0.036, 2);
    ribbon(k, [[0.08, 0.31, -0.27], [0.26, 0.28, -0.29], [0.37, 0.18, -0.28], [0.48, 0.11, -0.27], [0.6, 0.14, -0.27], [0.68, 0.22, -0.27]], 0.022, 0.036, 2, false);
  });
}

/** Black hair parted in the middle, drawn back behind the ears and tied in a low knot with flowers in it. */
function hair(k: Kit) {
  const edge = (y: number, out: number): V2 => [skull(y) + out, y];
  k.lathe([edge(0.772, -0.004), edge(0.787, 0.012), edge(0.85, 0.022)], 32, { m: "hair" });
  k.lathe([edge(0.47, -0.012), edge(0.485, 0.014), edge(0.56, 0.026), edge(0.69, 0.024), edge(0.79, 0.02)], 26, { m: "hair", from: 97, span: 166 });
  k.pair(() => {
    lock(k, 1, 0.872, 39, 0.758, 0.05, { tip: 0.7, out: -0.014 });
    lock(k, 14, 0.872, 60, 0.712, 0.056, { tip: 0.7, out: -0.014 });
    lock(k, 36, 0.86, 80, 0.665, 0.06, { tip: 0.8, out: -0.012 });
    lock(k, 60, 0.83, 100, 0.62, 0.062, { tip: 0.9, out: -0.012 });
    lock(k, 99, 0.72, 101, 0.52, 0.05, { tip: 0.7, out: -0.018, lift: 0 });
    // One thin lock has come loose before each ear.
    onHead(k, 69, 0.66, 0, () => k.tube(flowing([[0, 0.02, 0.004], [0.004, -0.06, 0.016], [-0.004, -0.13, 0.018], [0.008, -0.18, 0.012]], 2), 0.0165, { m: "hair", sides: 6, r2: 0.007, soft: true }));
    blob(k, [0.262, 0.6, 0.004], [0.026, 0.042, 0.032], "face", 9);
    k.at(0.278, 0.568, 0.012, () => beads(k, 3, 0.0105, ["gold", "pearl", "jade"]));
  });
  blob(k, [0, 0.545, -0.305], [0.125, 0.092, 0.082], "hair", 14);
  k.at(0, 0.545, -0.3, () => {
    k.pair(() => k.at(0.1, 0.045, -0.02, () => k.turn(0, 0, -62, () => (k.tube([[0, -0.07, 0], [0, 0.07, 0]], 0.0075, { m: "gold", sides: 6 }), blob(k, [0, 0.085, 0], [0.018, 0.018, 0.018], "pearl", 10)))));
    k.at(0, 0.085, -0.03, () => k.turn(-60, 180, 0, () => { for (let i = 0; i < 5; i++) k.turn(0, 0, i * 72, () => k.at(0, 0.026, 0, () => pad(k, 0.0195, 0.025, 0.012, "pink", 6))); k.at(0, 0, 0.007, () => pad(k, 0.015, 0.015, 0.011, "yellow", 8)); k.pair(() => k.at(0.066, 0, 0, () => pad(k, 0.018, 0.018, 0.016, "pearl", 9))); }));
  });
}
/** A phoenix of gold with spread wings, seen from the front, its tail an open fan behind it and a pearl in its beak. */
function phoenix(k: Kit) {
  for (const a of [-58, -30, 0, 30, 58]) k.turn(0, 0, a, () => k.at(0, 0.035, Math.abs(a) * -0.0001, () => {
    const tall = a ? 0.112 : 0.118;
    k.tube(petal(0.03, tall, 12), 0.0068, { m: "gold", sides: 4, closed: true });
    k.at(0, tall * 0.56, -0.004, () => pad(k, 0.02, tall * 0.36, 0.008, a % 58 ? "sky" : a ? "jade" : "ruby", 9));
    k.at(0, tall * 0.68, 0.003, () => pad(k, 0.0095, 0.0095, 0.007, "lamp", 7));
  }));
  k.pair(() => { for (let i = 0; i < 3; i++) k.tube(flowing([[0.012, 0.022 - i * 0.008, 0.012], [0.05, 0.03 - i * 0.012, 0.024], [0.092 - i * 0.008, 0.052 - i * 0.021, 0.012]], 2), 0.0115, { m: i % 2 ? "sky" : "gold", sides: 6, r2: 0.0055, soft: true }); });
  blob(k, [0, 0.022, 0.022], [0.026, 0.034, 0.026], "gold", 14);
  k.tube(flowing([[0, 0.034, 0.03], [0, 0.062, 0.05], [0, 0.084, 0.046]], 3), 0.0145, { m: "gold", sides: 8, r2: 0.012, soft: true });
  blob(k, [0, 0.092, 0.05], [0.0175, 0.0175, 0.0195], "gold", 12);
  k.at(0, 0.09, 0.066, () => k.turn(100, 0, 0, () => k.lathe([[0.0085, 0], [0, 0.022]], 6, { m: "yellow" })));
  for (const a of [-24, 0, 24]) k.at(0, 0.104, 0.046, () => k.turn(0, 0, a, () => k.lathe([[0.004, 0], [0.0065, 0.014], [0, 0.03]], 5, { m: "ruby" })));
  k.pair(() => blob(k, [0.0125, 0.096, 0.062], [0.004, 0.004, 0.004], "deep", 5));
  k.at(0, 0.082, 0.088, () => beads(k, 3, 0.0085, ["pearl"]));
}
/** 冕旒: the crown of an emperor, given to her by one. Phoenixes stand round it, and beads hang from the board on top, too short to hide her eyes. */
const crown = (k: Kit) => worn(k, () => {
  k.lathe(dome(0.272, 0.01, 0.15, 4), 26, { m: "robe" });
  k.lathe([[0.268, -0.024], [0.288, -0.02], [0.294, -0.007], [0.284, 0.008]], 30, { m: "gold" });
  k.lathe([[0.284, 0.006], [0.286, 0.036]], 30, { m: "jade" });
  k.lathe([[0.282, 0.034], [0.293, 0.038], [0.295, 0.048], [0.274, 0.058]], 30, { m: "gold" });
  k.around(14, 0.285, (i) => k.at(0, 0.021, 0, () => pad(k, 0.0115, 0.0115, 0.011, i % 2 ? "pearl" : "ruby", 6)));
  for (const [a, w, h, m] of [[52, 0.044, 0.098, "ruby"], [80, 0.04, 0.084, "sky"], [180, 0.05, 0.1, "ruby"]] as const) for (const s of a === 180 ? [1] : [1, -1]) k.turn(0, a * s, 0, () => k.at(0, 0.052, 0.284, () => {
    k.tube(petal(w, h, 14), 0.0092, { m: "gold", sides: 4, closed: true });
    k.at(0, h * 0.42, 0.001, () => stone(k, 0.018, m, 8));
    k.at(0, h * 1.1, 0, () => k.ball(0.0145, 7, { m: "pearl" }));
  }));
  k.at(0, 0.048, 0.294, () => k.turn(4, 0, 0, () => k.scale(1.16, 1.16, 1.16, () => phoenix(k))));
  // The board: heaven is round and earth is square, so it is curved in front and straight behind. On it stand the seven stars that ships steer by.
  k.at(0, 0.158, 0, () => k.lathe([[0.14, 0], [0.13, 0.014], [0.06, 0.03], [0.06, 0.12]], 16, { m: "gold" }));
  k.at(0, 0.272, 0.015, () => k.turn(5, 0, 0, () => {
    const rim: V2[] = [[-0.165, 0.19], [-0.175, -0.25], ...Array.from({ length: 8 }, (_, i): V2 => { const a = ((-160 + i * 20) * Math.PI) / 180; return [Math.cos(a) * 0.186, -0.25 + Math.sin(a) * 0.15]; }), [0.175, -0.25], [0.165, 0.19]];
    k.turn(-90, 0, 0, () => k.prism(rim, 0.018, { m: "deep", b: 0.004 }));
    k.tube(rim.map(([x, z]): V3 => [x, 0, -z]), 0.0135, { m: "gold", sides: 6, closed: true });
    const dipper: V3[] = [[0.1, 0.012, 0.3], [0.045, 0.012, 0.255], [0.02, 0.012, 0.18], [-0.015, 0.012, 0.1], [0.045, 0.012, 0.035], [-0.02, 0.012, -0.06], [-0.095, 0.012, 0.005], [-0.015, 0.012, 0.1]];
    k.tube(dipper, 0.0035, { m: "gold", sides: 4 });
    for (const [x, y, z] of dipper.slice(0, 7)) k.at(x, y - 0.002, z, () => k.lathe([[0.0165, 0], [0.012, 0.009], [0, 0.012]], 9, { m: "lamp" }));
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.05; k.at(x, -0.008, 0.248 + Math.sqrt(1 - (x / 0.186) ** 2) * 0.147, () => beads(k, 4, 0.0095, ["pearl", "ruby", "jade", "pearl"])); }
    for (let i = 0; i < 3; i++) k.at((i - 1) * 0.12, -0.008, -0.187, () => beads(k, 3, 0.0105, ["ruby", "jade", "pearl"]));
  }));
  // Pins to either side, with what trembles at every step.
  k.pair(() => k.at(0.288, 0.018, 0.04, () => {
    k.at(0.006, 0, 0, () => k.turn(0, 78, 0, () => stone(k, 0.02, "lamp", 14)));
    for (const [i, m] of (["gold", "sky"] as const).entries()) k.tube(flowing([[0, 0.006, 0.01 - i * 0.02], [0.04, 0.02 + i * 0.012, 0.006 - i * 0.022], [0.072, 0.055 + i * 0.01, -0.006 - i * 0.026]], 2), 0.0155, { m, sides: 6, r2: 0.007, soft: true });
    k.at(0.03, -0.004, 0.014, () => (beads(k, 4, 0.0105, ["pearl", "ruby", "pearl", "jade"]), k.at(0, -0.108, 0, () => tassel(k, 0.05, "ruby"))));
  }));
}, 9);

const SKIN = "#ffe3d0";
export const goddess: Doll = model({
  face: { c: SKIN, t: T.plaster, r: 0.32, s: DYE.royal }, skin: { c: SKIN, t: T.plaster, r: 0.32 }, hair: cloth("#2c1822", DYE.lacquer), gold: { c: "#ffc93c", t: T.metal, r: 0.27, m: 0.55 }, pearl: toy("#fff8ee", 0.18), ruby: toy("#e3122d", 0.12),
  robe: toy("#e8231f", 0.5), cloak: toy("#c4152e", 0.55), sash: toy("#2fd0b4", 0.4), sky: toy("#17a3d6", 0.42), deep: toy("#17337f", 0.4), sea: toy("#12a89c", 0.35), foam: toy("#f2fbf6", 0.45), jade: toy("#27bd86", 0.4), milk: toy("#a6ecc6", 0.16), yellow: toy("#ffcb2e", 0.5), pink: toy("#ff8fb6", 0.4),
  lamp: shine("#ffb84a", 1.7), moon: shine("#ffd98c", 1.35),
}, (k) => {
  robe(k);
  collar(k);
  arms(k);
  train(k);
  k.moving("head", () => k.at(0, 0.4 * (1 - GROWN), 0, () => k.scale(GROWN, GROWN, GROWN, () => {
    k.lathe(Array.from({ length: 13 }, (_, i): V2 => { const y = 0.4005 + 0.4 * (1 - Math.cos((i / 12) * Math.PI * 0.5)); return [skull(y), y]; }), 25, { m: "face" });
    hair(k);
    crown(k);
  })));
});

/** The wave that carries her: it stands still under her feet and curls over all round, higher behind her than before. */
export const wave: Model = {
  scale: 1.5, loose: true,
  mats: {
    sea: { c: "#0fa79b", t: T.marble, r: 0.12, s: 0.2 }, deep: { c: "#0b5f86", t: T.marble, r: 0.14, s: 0.2 }, light: { c: "#35d9bd", t: T.marble, r: 0.14, s: 0.2 }, foam: { c: "#f3fffa", t: T.plaster, r: 0.5, s: 0.2 }, glow: { c: "#5ff0dc", t: T.glow, r: 0.3, g: 1.1 },
  },
  build(k) {
    // Streams of water run round her, each a little higher than the last, and heave together in seven crests.
    const N = 7, swell = (a: number) => (0.5 + 0.5 * Math.cos(a * N)) ** 1.6, back = (a: number) => 0.5 - 0.5 * Math.cos(a);
    const at = (a: number, R: number, y: number, rise: number): V3 => { const r = R + rise * 0.35 * swell(a); return [Math.sin(a) * r, y + rise * swell(a) * (0.62 + 0.5 * back(a)) + rise * 0.3 * back(a), Math.cos(a) * r]; };
    for (const [R, y, rise, r, m, n] of [[0.05, -0.45, 0, 0.05, "deep", 12], [0.13, -0.385, 0.01, 0.062, "sea", 21], [0.225, -0.32, 0.03, 0.066, "deep", 35], [0.33, -0.255, 0.055, 0.068, "light", 49], [0.42, -0.18, 0.09, 0.066, "sea", 56], [0.475, -0.085, 0.14, 0.056, "light", 56], [0.4, -0.055, 0.08, 0.052, "deep", 35]] as const) {
      k.tube(Array.from({ length: n }, (_, i) => at((i / n) * Math.PI * 2 + y * 0.8, R, y, rise)), r, { m, sides: 7, closed: true });
    }
    k.lathe([[0.42, -0.075], [0.3, -0.028], [0.15, -0.008], [0, -0.004]], 28, { m: "sea" });
    k.lathe([[0, -0.58], [0.03, -0.54], [0.05, -0.47]], 9, { m: "light" });
    // White water runs between the streams, and drops fall out of them.
    k.tube(Array.from({ length: 49 }, (_, i) => at((i / 49) * Math.PI * 2 - 0.13, 0.435, -0.235, 0.07)), 0.016, { m: "foam", sides: 4, closed: true });
    for (const [r, y, m] of [[0.2, -0.013, "foam"], [0.31, -0.03, "glow"]] as const) k.at(0, y, 0, () => k.hoop(r, 0.01, { m, seg: 30, sides: 5 }));
    // Foam along the highest line, and on every crest a scroll that breaks into drops.
    k.tube(Array.from({ length: 63 }, (_, i) => at((i / 63) * Math.PI * 2 - 0.06, 0.47, -0.02, 0.155)), 0.024, { m: "foam", sides: 5, closed: true });
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, [x, y, z] = at(a, 0.49, -0.035, 0.15), s = 0.86 + 0.18 * back(a);
      k.at(x, y, z, () => k.turn(-14, (a * 180) / Math.PI, 0, () => k.scale(s, s, s, () => {
        const scroll = (q: number, r: number, n: number): V3[] => Array.from({ length: n }, (_, j) => { const t = j / (n - 1), b = -2.5 + t * 6.6, w = q * (1 - 0.74 * t); return [Math.sin(b) * w + 0.03, 0.045 + Math.cos(b) * w, 0.012 + r * t]; });
        k.tube(scroll(0.105, 0.03, 15), 0.036, { m: "sea", sides: 6, r2: 0.015, soft: true });
        k.tube(scroll(0.132, 0.03, 15), 0.0165, { m: "foam", sides: 4, r2: 0.012, soft: true });
        for (const [dx, dy, r] of [[0.15, 0.07, 0.027], [0.125, 0.135, 0.02]] as const) k.at(dx, dy, 0.02, () => k.ball(r, 8, { m: "foam" }));
      })));
    }
  },
};
