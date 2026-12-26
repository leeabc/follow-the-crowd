/** 赤兔馬, the red hare among horses: short in the leg, round in the belly, and never out of breath. */
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { blob, cloth, GOLD, toward, toy } from "../../chibi.ts";
import { flowing, pad, stone, tassel } from "../../prince.ts";

/** Middle of the barrel, and half its width, height and length. */
const BELLY: V3 = [0, -0.222, -0.03], ROUND: V3 = [0.2, 0.192, 0.33];
/** A place on the skin of the barrel, a little `off` it: `a` degrees from the belly up the side, `t` from the tail at -1 to the chest at 1. */
const side = (a: number, t: number, off: number): V3 => {
  const r = Math.sqrt(1 - t * t), b = (a * Math.PI) / 180;
  return [BELLY[0] + Math.sin(b) * r * (ROUND[0] + off), BELLY[1] - Math.cos(b) * r * (ROUND[1] + off), BELLY[2] + t * (ROUND[2] + off)];
};
/** Four legs of which two are in the air: hip, knee and hoof. */
const LEGS: readonly (readonly [V3, V3, V3])[] = [
  [[0.115, -0.3, 0.17], [0.125, -0.4, 0.3], [0.125, -0.46, 0.22]], [[-0.115, -0.3, 0.17], [-0.122, -0.42, 0.2], [-0.122, -0.53, 0.19]],
  [[0.12, -0.28, -0.2], [0.13, -0.42, -0.2], [0.13, -0.53, -0.23]], [[-0.12, -0.28, -0.2], [-0.13, -0.41, -0.24], [-0.13, -0.47, -0.36]],
];

/** The horse with its harness, its back at y = 0, looking along +z. */
export function steed(k: Kit) {
  blob(k, BELLY, ROUND, "coat", 20);
  blob(k, [0, -0.2, 0.19], [0.168, 0.175, 0.16], "coat", 14);
  k.pair(() => blob(k, [0.075, -0.2, -0.24], [0.125, 0.15, 0.14], "coat", 12));
  for (const [hip, knee, hoof] of LEGS) {
    const d: V3 = [hoof[0] - knee[0], hoof[1] - knee[1], hoof[2] - knee[2]];
    k.tube(flowing([hip, knee, hoof], 2), 0.082, { m: "coat", sides: 10, r2: 0.058 });
    k.at(...hoof, () => toward(k, d, () => (k.lathe([[0.058, -0.03], [0.07, -0.014], [0.07, 0.002], [0.056, 0.012]], 12, { m: "white" }), k.lathe([[0.058, 0.006], [0.074, 0.05], [0.066, 0.062], [0, 0.064]], 12, { m: "gold" }))));
  }
  // Neck and head, as large as a foal's.
  k.tube(flowing([[0, -0.2, 0.2], [0, -0.08, 0.3], [0, 0.06, 0.37]], 3), 0.15, { m: "coat", sides: 14, r2: 0.115 });
  k.at(0, 0.095, 0.42, () => k.turn(16, 0, 0, () => {
    blob(k, [0, 0.01, 0], [0.132, 0.128, 0.142], "coat", 18);
    blob(k, [0, -0.045, 0.125], [0.1, 0.082, 0.1], "muzzle", 14);
    k.pair(() => {
      // An eye like a drop of lacquer, with two lights in it, a rosy cheek, an ear that listens.
      k.at(0.103, 0.032, 0.073, () => k.turn(0, 52, 0, () => (pad(k, 0.034, 0.045, 0.022, "black", 14), k.at(-0.009, 0.016, 0.016, () => pad(k, 0.0125, 0.0145, 0.008, "white", 10)), k.at(0.011, -0.017, 0.0165, () => pad(k, 0.0065, 0.0065, 0.006, "white", 8)))));
      k.at(0.112, -0.03, 0.066, () => k.turn(6, 58, 0, () => pad(k, 0.026, 0.018, 0.012, "blush", 10)));
      k.at(0.042, -0.02, 0.212, () => k.turn(-20, 24, 0, () => pad(k, 0.0115, 0.015, 0.006, "black", 10)));
      k.at(0.07, 0.105, -0.03, () => k.turn(6, 14, -20, () => (k.scale(1, 1, 0.55, () => k.lathe([[0.03, -0.02], [0.044, 0.03], [0.034, 0.075], [0.012, 0.112], [0, 0.118]], 12, { m: "coat" })), k.at(0, 0.012, 0.013, () => k.scale(1, 1, 0.5, () => k.lathe([[0.022, 0], [0.028, 0.025], [0.02, 0.058], [0, 0.084]], 10, { m: "blush" }))))));
      // The bridle.
      k.tube(flowing([[0.108, -0.04, 0.09], [0.134, 0.0, 0.035], [0.128, 0.07, -0.01], [0.06, 0.13, -0.02], [0, 0.142, -0.022]], 2), 0.0115, { m: "gold", sides: 5 });
      k.at(0.112, -0.045, 0.096, () => k.turn(0, 74, 0, () => stone(k, 0.0165, "ruby", 12)));
      k.at(0.118, -0.064, 0.09, () => tassel(k, 0.07, "red"));
    });
    k.at(0, -0.043, 0.112, () => k.turn(72, 0, 0, () => k.scale(1, 1, 0.82, () => k.hoop(0.104, 0.0115, { m: "gold", seg: 18, sides: 5 }))));
    k.tube([[-0.018, -0.082, 0.214], [0, -0.087, 0.218], [0.018, -0.082, 0.214]], 0.0045, { m: "black", sides: 5 });
    k.at(0, 0.085, 0.118, () => k.turn(-38, 0, 0, () => stone(k, 0.022, "jade", 16)));
    // A forelock that will not stay combed.
    for (const [x, z, l, r] of [[0, 0.075, 0.06, 0.04], [0.045, 0.05, 0.045, 0.033], [-0.045, 0.05, 0.045, 0.033]] as const) k.tube(flowing([[x * 0.4, 0.12, -0.04], [x * 0.8, 0.158, 0.015], [x * 1.2, 0.15, z], [x * 1.3, 0.15 - l, z + 0.035]], 2), r, { m: "mane", sides: 6, r2: r * 0.3, soft: true });
  }));
  // Mane and tail stream like fire.
  for (let i = 0; i < 5; i++) {
    const t = i / 4, y = 0.2 - t * 0.27, z = 0.36 - t * 0.17, s = i % 2 ? 1 : -1;
    k.tube(flowing([[0, y - 0.04, z + 0.03], [s * 0.015, y + 0.035, z - 0.045], [s * 0.04, y + 0.03, z - 0.12], [s * 0.055, y + 0.075, z - 0.175]].map((p): V3 => [p[0]!, Math.min(p[1]!, 0.3), p[2]!]), 2), 0.056 - t * 0.008, { m: "mane", sides: 6, r2: 0.012, soft: true });
  }
  for (const [x, y, l] of [[0, 0, 1], [0.06, -0.05, 0.86], [-0.06, -0.05, 0.86]] as const) k.tube(flowing([[x * 0.3, -0.13, -0.32], [x, -0.05 + y * 0.6, -0.32 - 0.12 * l], [x * 1.5, -0.12 + y, -0.32 - 0.24 * l], [x * 1.7, -0.24 + y, -0.32 - 0.3 * l], [x * 2.2, -0.24 + y, -0.32 - 0.41 * l]], 2), 0.052, { m: "mane", sides: 6, r2: 0.014, soft: true });
  // A cloth of green silk over the back with a hem of gold, and on it the saddle.
  const drape = (a: number, off: number) => [-0.52, -0.3, 0, 0.3, 0.46].map((t) => side(a, t, off));
  k.at(...BELLY, () => k.scale(ROUND[0] + 0.012, ROUND[1] + 0.012, ROUND[2] + 0.012, () => k.turn(90, 0, 0, () => k.lathe([-0.52, -0.35, -0.17, 0, 0.17, 0.33, 0.46].map((t): V2 => [Math.sqrt(1 - t * t), t]), 20, { m: "silk", from: 76, span: 208 }))));
  for (const a of [76, 284]) k.tube(drape(a, 0.012), 0.013, { m: "gold", sides: 5 });
  for (const t of [-0.52, 0.46]) k.tube(Array.from({ length: 15 }, (_, i) => side(76 + (i * 208) / 14, t, 0.012)), 0.013, { m: "gold", sides: 5 });
  for (const a of [92, 268]) for (const t of [-0.28, 0.22]) k.at(...side(a, t, 0.012), () => k.turn(0, a < 180 ? 90 : -90, 0, () => stone(k, 0.025, t < 0 ? "ruby" : "jade", 10)));
  k.pair(() => { for (const t of [-0.3, 0.28]) k.at(...side(77, t, 0.016), () => tassel(k, 0.058, "red")); });
  blob(k, [0, -0.032, -0.02], [0.112, 0.03, 0.15], "red", 10);
  // Breast strap with a bell.
  k.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = (-90 + i * 15) * (Math.PI / 180); return [Math.sin(a) * 0.182, -0.185 - Math.cos(a) * 0.055, 0.16 + Math.cos(a) * 0.182]; }), 0.013, { m: "gold", sides: 5 });
  k.at(0, -0.262, 0.348, () => (k.ball(0.034, 10, { m: "gold" }), k.at(0, -0.055, 0, () => tassel(k, 0.06, "red"))));
}

/** What the harness is made of, wherever the horse goes. */
const HARNESS = { gold: GOLD, red: toy("#e02a1c", 0.45), ruby: toy("#e3122d", 0.12), jade: toy("#4fe0a0", 0.2), pearl: toy("#fffaf0", 0.18), silk: toy("#17a04e", 0.45) } satisfies Record<string, Mat>;
export const ride: Model = {
  loose: true,
  mats: { ...HARNESS, coat: toy("#d8321f", 0.4), muzzle: toy("#f08a68", 0.45), mane: toy("#ff9a24", 0.4), white: toy("#fff8ee", 0.35), black: toy("#1a1014", 0.12), blush: toy("#ff8f8a", 0.5), cloud: cloth("#f4ecff") },
  build(k) {
    steed(k);
    // A cloud under every hoof that touches the sky, and a few that were left behind.
    for (const [x, y, z, r] of [[-0.12, -0.53, 0.19, 1], [0.13, -0.53, -0.23, 1], [0.14, -0.55, 0.26, 0.8], [-0.14, -0.55, -0.42, 0.85]] as const) {
      for (const [dx, dz, q, seg] of [[0, 0, 0.115, 12], [0.1, 0.03, 0.078, 9], [-0.1, 0.02, 0.082, 9], [0.02, 0.1, 0.072, 8]] as const) blob(k, [x + dx * r, Math.max(y, -0.6 + q * r * 0.62), z + dz * r], [q * r, q * r * 0.62, q * r], "cloud", seg);
    }
  },
};
