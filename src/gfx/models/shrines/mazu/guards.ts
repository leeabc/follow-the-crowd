/** 千里眼 and 順風耳: once two demons of the shore, now her eyes and ears. One looks out over a thousand miles of water, the other hears whoever calls on the wind. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { blob, onHead, skull } from "../../chibi.ts";
import { curl, flowing, pad, stone } from "../../prince.ts";
import { paints } from "../../street.ts";
import { surf } from "./temple.ts";

const glaze = (c: string, r = 0.3): Mat => ({ c, t: T.canvas, r });
const paint = (skin: string, dark: string, cloth: string, hair: string): Record<string, Mat> => ({
  ...paints("gold", "granite", "crimson"), carved: { c: "#ded6c3", t: T.plaster, r: 0.7, s: 0.4 }, jade: { c: "#bccabd", t: T.marble, r: 0.45, s: 0.3 }, skin: glaze(skin), dark: glaze(dark), cloth: glaze(cloth, 0.45), hair: glaze(hair, 0.4), sash: glaze("#ffc93a", 0.45), ribbon: glaze("#ff8a7a", 0.45), white: glaze("#fffaf0", 0.2), ink: glaze("#1a1216", 0.15), iris: glaze("#d98a1a", 0.2), ruby: glaze("#e3122d", 0.15), glint: { c: "#ffffff", t: T.glow, r: 0.3, g: 0.9 },
});

/** The stone they stand on, with the sea round it. */
function plinth(k: Kit) {
  k.box(1.5, 0.16, 1.4, { m: "granite", b: 0.03 });
  k.at(0, 0.16, 0, () => { k.box(1.26, 0.44, 1.16, { m: "granite", b: 0.03 }); k.at(0, 0.02, 0.6, () => k.row(4, 0.94, () => k.at(-0.05, 0, 0, () => k.scale(1, 1, 0.6, () => surf(k, 0.42, "jade", "carved"))))); });
  k.at(0, 0.6, 0, () => k.box(1.42, 0.12, 1.32, { m: "carved", b: 0.035 }));
}
/** A face to make friends with: great round eyes, brows raised in surprise, a wide laugh with two little tusks. */
function face(k: Kit) {
  k.lathe(Array.from({ length: 13 }, (_, i): V2 => { const y = 0.402 + 0.501 * (0.5 - 0.5 * Math.cos((i / 12) * Math.PI)); return [skull(y), y]; }), 24, { m: "skin" });
  k.pair(() => {
    onHead(k, 24, 0.635, -0.008, () => {
      pad(k, 0.076, 0.082, 0.026, "white", 16);
      k.at(-0.012, -0.004, 0.0155, () => { pad(k, 0.05, 0.055, 0.016, "iris", 14); k.at(0, 0, 0.007, () => pad(k, 0.031, 0.036, 0.013, "ink", 12)); k.at(0.013, 0.021, 0.0175, () => pad(k, 0.011, 0.013, 0.005, "glint", 7)); });
    });
    k.tube([11, 20, 30, 41].map((a, i): V3 => { const y = [0.738, 0.757, 0.757, 0.734][i]!, d = skull(y) + 0.012, t = (a * Math.PI) / 180; return [Math.sin(t) * d, y, Math.cos(t) * d]; }), 0.021, { m: "hair", sides: 7, r2: 0.011, soft: true });
    onHead(k, 45, 0.53, -0.006, () => pad(k, 0.042, 0.034, 0.01, "dark", 14));
  });
  blob(k, [0, 0.585, 0.268], [0.036, 0.029, 0.03], "skin", 14);
  onHead(k, 0, 0.505, -0.012, () => {
    k.turn(90, 0, 0, () => k.lathe([[1, 0], [0.9, 0.018], [0, 0.024]].map(([r, y]): V2 => [r! * 0.085, y!]), 20, { m: "crimson", from: -90, span: 180 }));
    k.at(0, 0.001, 0.006, () => k.box(0.124, 0.015, 0.024, { m: "white", b: 0.005 }));
    k.at(0, -0.045, 0.009, () => pad(k, 0.04, 0.022, 0.018, "ruby", 12));
    k.pair(() => { k.at(0.05, -0.036, 0.02, () => k.lathe([[0.009, 0], [0.007, 0.012], [0, 0.026]], 7, { m: "white" })); k.at(0.09, 0.003, 0.01, () => k.ball(0.012, 8, { m: "skin" })); });
  });
}
/** All of them but the arms and the ears. */
function figure(k: Kit) {
  k.pair(() => {
    k.at(0.1, 0, 0.03, () => k.scale(0.085, 0.07, 0.115, () => k.lathe([[0.95, 0], [1, 0.3], [0.8, 0.75], [0, 1]], 16, { m: "skin" })));
    for (const x of [-0.045, 0, 0.045]) blob(k, [0.1 + x, 0.026, 0.13 - Math.abs(x) * 0.25], [0.024, 0.024, 0.024], "skin", 7);
    k.at(0.095, 0, 0, () => { k.lathe([[0.056, 0.03], [0.06, 0.1]], 14, { m: "skin" }); k.lathe([[0.066, 0.056], [0.077, 0.066], [0.066, 0.078]], 16, { m: "gold" }); k.lathe([[0.075, 0.1], [0.094, 0.108], [0.1, 0.15], [0.08, 0.2]], 16, { m: "cloth" }); });
  });
  // A round belly over a girdle, a short skirt of petals under it.
  k.lathe([[0.13, 0.15], [0.17, 0.19], [0.176, 0.25], [0.15, 0.33], [0.1, 0.4]], 22, { m: "skin" });
  k.around(9, 0.158, (i) => k.at(0, 0.165, 0, () => k.turn(-20, 0, 0, () => { k.scale(0.05, 0.066, 1, () => k.turn(90, 0, 0, () => k.lathe([[1, 0], [0.8, 0.012]], 12, { m: "gold" }))); k.at(0, 0.004, 0.006, () => pad(k, 0.041, 0.054, 0.015, i % 2 ? "cloth" : "sash", 10)); })));
  k.lathe([[0.166, 0.196], [0.184, 0.202], [0.184, 0.226], [0.168, 0.232]], 24, { m: "gold" });
  k.at(0, 0.214, 0.18, () => stone(k, 0.03, "ruby", 12));
  k.at(0, 0.272, 0.171, () => pad(k, 0.009, 0.009, 0.004, "dark", 8));
  // A strap across the chest, and a mirror on it.
  k.tube(flowing([[-0.135, 0.36, 0.03], [-0.05, 0.325, 0.143], [0.07, 0.262, 0.166], [0.165, 0.225, 0.06]], 3), 0.0155, { m: "cloth", sides: 6 });
  k.at(-0.02, 0.312, 0.146, () => k.turn(-22, 0, 0, () => stone(k, 0.024, "sash", 10)));
  k.lathe([[0.112, 0.37], [0.128, 0.386], [0.108, 0.404]], 22, { m: "gold" });
}
/** Hair like fire, a golden hoop round it, two horns no longer than a thumb. */
function crest(k: Kit) {
  k.lathe([[skull(0.77) + 0.004, 0.765], [skull(0.785) + 0.018, 0.785], [skull(0.85) + 0.018, 0.85], [0.1, 0.918], [0, 0.922]], 24, { m: "hair" });
  k.at(0, 0.792, 0, () => k.hoop(0.264, 0.0175, { m: "gold", seg: 26, sides: 5 }));
  k.at(0, 0.8, 0.272, () => { stone(k, 0.03, "ruby", 12); k.pair(() => k.at(0.036, -0.014, -0.006, () => k.turn(0, 14, 0, () => curl(k, 0.06, 0.0075)))); });
  k.pair(() => k.at(0.13, 0.86, 0.12, () => k.tube(flowing([[0, 0, 0], [0.025, 0.06, 0.012], [0.02, 0.11, 0.035]], 3), 0.033, { m: "sash", sides: 8, r2: 0.012, soft: true })));
  for (let i = 0; i < 6; i++) { const a = i * 1.257, w = i ? 0.075 : 0; k.tube(flowing([[Math.sin(a) * w, 0.9, Math.cos(a) * w - 0.03], [Math.sin(a) * w * 1.7, 0.985, Math.cos(a) * w * 1.7 - 0.04], [Math.sin(a) * w * 0.9 + 0.012, 1.075 + (i % 3) * 0.02, Math.cos(a) * w * 0.9 - 0.05]], 2), 0.046, { m: "hair", sides: 6, r2: 0.009, soft: true }); }
}
/** An arm from the shoulder over the elbow to a hand, with rings of gold on it. */
function arm(k: Kit, elbow: V3, hand: V3, s: number) {
  const path = flowing([[s * 0.1, 0.365, 0], [s * 0.15, 0.345, 0.01], elbow, hand], 3);
  k.tube(path, 0.052, { m: "skin", sides: 8, r2: 0.046, soft: true });
  const [x, y, z] = path[7]!, [X, Y, Z] = path[8]!;
  const d: V3 = [X - x, Y - y, Z - z];
  k.at(x, y, z, () => k.turn((Math.acos(d[1] / Math.hypot(...d)) * 180) / Math.PI, (Math.atan2(d[0], d[2]) * 180) / Math.PI, 0, () => k.lathe([[0.05, -0.01], [0.064, 0], [0.064, 0.022], [0.05, 0.032]], 12, { m: "gold" })));
}
/** A fist on the hip, for those who are pleased with themselves. */
const akimbo = (k: Kit, s: number) => { arm(k, [s * 0.285, 0.265, 0.02], [s * 0.19, 0.2, 0.09], s); blob(k, [s * 0.18, 0.196, 0.105], [0.05, 0.047, 0.048], "skin", 12); };
/** The ribbon that all heavenly people have, in a bow over their heads. */
const halo = (k: Kit) => k.scale(1, 1, 0.35, () => k.tube(flowing([[-0.36, 0.1, -0.2], [-0.42, 0.24, -0.3], [-0.27, 0.36, -0.55], [-0.4, 0.62, -0.75], [-0.3, 0.98, -0.75], [0, 1.16, -0.75], [0.3, 0.98, -0.75], [0.4, 0.62, -0.75], [0.27, 0.36, -0.55], [0.42, 0.24, -0.3], [0.36, 0.1, -0.2]], 3), 0.03, { m: "ribbon", sides: 5, soft: true }));

const guard = (mats: Record<string, Mat>, rest: (k: Kit) => void): Model => ({
  mats, scale: 1.4,
  build(k) {
    plinth(k);
    k.at(0, 0.72, 0, () => k.scale(1.62, 1.62, 1.62, () => { figure(k); halo(k); rest(k); }));
  },
});
const headed = (k: Kit, lean: number, tilt: number, f: () => void) => k.at(0, 0.4, 0, () => k.turn(lean, 0, tilt, () => k.at(0, -0.4, 0, () => { face(k); crest(k); f(); })));

/** 千里眼, green as deep water, shades his eyes with one hand. */
const farSight = guard(paint("#3fae78", "#ef8f6a", "#e0402e", "#e2592a"), (k) => {
  akimbo(k, 1);
  arm(k, [-0.335, 0.46, 0.13], [-0.265, 0.7, 0.245], -1);
  // The palm lies flat over his brow.
  k.at(-0.17, 0.735, 0.31, () => k.turn(12, 24, 10, () => { k.scale(1, 0.36, 0.72, () => k.at(0, -0.09, 0, () => k.ball(0.09, 14, { m: "skin" }))); for (const z of [-0.036, -0.004, 0.028]) k.tube([[0.03, 0, z], [0.125 - Math.abs(z) * 0.4, 0.004, z]], 0.0185, { m: "skin", sides: 8, r2: 0.016, soft: true }); }));
  headed(k, 4, 0, () => k.pair(() => { k.scale(0.6, 1, 0.8, () => blob(k, [0.44, 0.62, 0], [0.07, 0.066, 0.045], "skin", 14)); k.at(0.29, 0.555, 0.01, () => k.hoop(0.026, 0.008, { m: "gold", seg: 14, sides: 5 })); }));
});
/** 順風耳, red as a lantern, holds a hand behind an ear that is larger than anybody's. */
const farHearing = guard(paint("#dc5140", "#ff9a78", "#1c8fa6", "#2c3a78"), (k) => {
  akimbo(k, -1);
  arm(k, [0.345, 0.42, 0.02], [0.395, 0.6, -0.045], 1);
  k.at(0.4, 0.66, -0.055, () => k.turn(0, 62, -8, () => { k.scale(0.9, 1.05, 0.4, () => k.at(0, -0.075, 0, () => k.ball(0.075, 12, { m: "skin" }))); for (const x of [-0.045, -0.015, 0.015, 0.045]) k.tube([[x, 0.03, 0], [x * 1.25, 0.115 - Math.abs(x) * 0.5, 0.022]], 0.0175, { m: "skin", sides: 8, r2: 0.015, soft: true }); }));
  headed(k, 0, -7, () => k.pair(() => {
    k.at(0.3, 0.64, 0, () => k.turn(0, 24, -14, () => { k.scale(1, 1, 0.42, () => blob(k, [0, 0, 0], [0.075, 0.115, 0.075], "skin", 12)); k.at(0.004, 0.004, 0.022, () => pad(k, 0.047, 0.08, 0.014, "dark", 12)); }));
    k.at(0.315, 0.52, 0.012, () => k.hoop(0.03, 0.009, { m: "gold", seg: 14, sides: 5 }));
  }));
});
export const guards = [farSight, farHearing] as const;
