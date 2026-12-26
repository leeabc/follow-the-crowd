/** 電子花車: a small lorry that is a stage. It drives up, folds out its steps, and there is a night-club on the temple square. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V2, V3 } from "@leeabc/engine/kit";
import { bend, fabric, lacquer, lit } from "../../acts.ts";
import { arc, paints, script } from "../../street.ts";
import { along, flower, GILT, plate, studs } from "./trim.ts";

/** The deck: its height, how far it reaches to the left and right, to the back and to the front. */
const DECK = 0.95, LEFT = -2.72, RIGHT = 1.78, BACK = -1.02, FRONT = 0.6, MID = (BACK + FRONT) / 2;
/** A gateway on the deck: legs as far apart as `r` says on either side, a bow from `spring` to `top`. */
const gate = (r: number, spring: number, top: number, n: number): V2[] => [[r, DECK], ...arc(r, 0, 180, n, (top - spring) / r).map(([x, y]): V2 => [x, y + spring]), [-r, DECK]];
const on = (way: readonly V2[], z: number): V3[] => way.map(([x, y]) => [x, y, z]);
/** Places at even distances along a line, not quite from its beginning. */
function spaced(way: readonly V2[], step: number): V2[] {
  const out: V2[] = [];
  let rest = step / 2;
  way.slice(1).forEach((b, i) => {
    const a = way[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; rest < l; rest += step) out.push([a[0] + ((b[0] - a[0]) * rest) / l, a[1] + ((b[1] - a[1]) * rest) / l]);
    rest -= l;
  });
  return out;
}

/** 霓虹鳳凰: a phoenix of bent glass tubes with its wings spread, its breast at the origin. */
function neonPhoenix(k: Kit) {
  const pipe = (way: V3[], m: string, r = 0.02, n = 3) => k.tube(bend(way, n), r, { m, sides: 4 });
  // Head to the left, neck, breast, and a crest of three plumes.
  pipe([[0.02, -0.28, 0], [0.17, -0.06, 0], [0.1, 0.16, 0], [0.02, 0.3, 0], [0.05, 0.45, 0], [-0.03, 0.53, 0], [-0.12, 0.47, 0], [-0.25, 0.42, 0], [-0.12, 0.39, 0], [-0.08, 0.26, 0], [-0.13, 0.08, 0], [-0.14, -0.1, 0], [0.02, -0.28, 0]], "amber", 0.024);
  for (const [i, m] of (["pink", "amber", "cyan"] as const).entries()) pipe([[0.0, 0.53, 0], [0.04 + i * 0.05, 0.63 - i * 0.03, 0], [0.13 + i * 0.05, 0.66 - i * 0.07, 0]], m, 0.016);
  k.at(-0.06, 0.45, 0.005, () => plate(k, 0.022, 0.02, "white", 8));
  k.pair(() => {
    // The bow of the wing, and five feathers that hang from it.
    pipe([[0.12, 0.04, 0], [0.34, 0.24, 0], [0.66, 0.52, 0], [1.0, 0.68, 0], [1.3, 0.66, 0]], "pink", 0.026);
    for (let i = 0; i < 6; i++) {
      const x = 0.28 + i * 0.185, y = 0.19 + Math.sin(i * 0.33) * 0.5, a = -1.5 + i * 0.27, l = 0.36 + i * 0.03, at = (s: number, w: number): V3 => [x + Math.cos(a) * l * s - Math.sin(a) * w, y - 0.03 + Math.sin(a) * l * s + Math.cos(a) * w, 0];
      pipe([at(0, 0), at(0.72, 0.066), at(1.05, 0), at(0.72, -0.066), at(0, 0)], (["amber", "pink", "violet", "cyan", "violet", "cyan"] as const)[i]!, 0.017, 2);
    }
    // Plumes of the tail, each with an eye.
    for (const [x, y, m] of [[0.3, -0.72, "cyan"], [0.62, -0.5, "lime"]] as const) (pipe([[0.05, -0.24, 0], [x * 0.35, y * 0.72, 0], [x, y, 0], [x * 1.4, y + 0.1, 0], [x * 1.35, y + 0.24, 0], [x * 1.1, y + 0.2, 0]], m, 0.02, 2), k.at(x * 1.22, y + 0.15, 0, () => plate(k, 0.035, 0.02, "amber", 8)));
  });
}

/** A wheel of light with eight sails, about the origin. */
function pinwheel(k: Kit, r: number) {
  for (let i = 0; i < 8; i++) k.turn(0, 0, i * 45, () => k.prism([[0, r * 0.12], [r * 0.3, r * 0.42], [r * 0.24, r * 0.84], [0, r * 0.97], [r * 0.02, r * 0.5]], 0.03, { m: i % 2 ? "pink" : "amber", b: 0 }));
  k.at(0, 0, -0.02, () => k.turn(90, 0, 0, () => k.lathe([[r * 0.2, 0], [r * 0.2, 0.05], [r * 0.1, 0.09], [0, 0.1]], 12, { m: "gold" })));
}
/** The ring it turns in, with bulbs all round. */
function ring(k: Kit, r: number) {
  k.turn(90, 0, 0, () => (k.hoop(r * 1.2, r * 0.05, { m: "cyan", seg: 24, sides: 4 }), k.at(0, -0.05, 0, () => k.lathe([[0, 0], [r * 1.16, 0], [r * 1.16, 0.03], [0, 0.03]], 18, { m: "night" }))));
  studs(k, along(12, (t) => t).slice(1).map((t): V3 => [Math.cos(t * Math.PI * 2) * r * 1.07, Math.sin(t * Math.PI * 2) * r * 1.07, -0.02]), r * 0.055, "bulb");
}
/** A lorry's wheel, its hub towards the viewer if he is on that side. */
function tyre(k: Kit, r: number, near: boolean) {
  k.turn(90, 0, 0, () => k.lathe([[r * 0.92, 0], [r, 0.04], [r, 0.16], [r * 0.9, 0.2], [0, 0.2]], near ? 22 : 14, { m: "rubber" }));
  if (!near) return void k.at(0, 0, 0.17, () => plate(k, r * 0.62, 0.05, "chrome", 12));
  k.at(0, 0, 0.17, () => (plate(k, r * 0.62, 0.05, "chrome", 18), k.at(0, 0, 0.05, () => plate(k, r * 0.2, 0.05, "gold", 10)), studs(k, along(6, (t) => t).slice(1).map((t): V3 => [Math.cos(t * Math.PI * 2) * r * 0.42, Math.sin(t * Math.PI * 2) * r * 0.42, 0.05]), r * 0.07, "rubber")));
}
const BLOOMS = [["rose", "white"], ["sun", "rose"], ["blush", "sun"], ["white", "blush"]] as const;
/** A garland of plastic flowers and leaves between two places on the front. */
const garland = (k: Kit, way: readonly V3[], r: number) => way.forEach(([x, y, z], i) => k.at(x, y, z, () => {
  const [m, inner] = BLOOMS[i % 4]!;
  k.turn(0, 0, i * 50, () => (k.at(0, 0, -r * 0.25, () => k.prism([[r * 1.5, 0], [r * 0.3, r * 0.6], [-r * 1.5, 0.01], [-r * 0.3, -r * 0.6]], r * 0.2, { m: "leaf", b: 0 })), flower(k, r * (i % 2 ? 0.86 : 1), m, inner, "gold", 5)));
}));

const BALL: V3 = [0, 2.98, 0.3], LEFTWHEEL: V3 = [-2.24, 1.86, 0.22], CABWHEEL: V3 = [2.18, 2.34, 0.1];
export const float: Model = {
  mats: {
    ...paints("bulb"), gold: GILT, body: lacquer("#e8327c", 0.22), cream: lacquer("#fff0dc", 0.28), chrome: { c: "#c9d2e2", t: T.metal, r: 0.18, m: 0.85, s: 0.3 }, rubber: lacquer("#17151c", 0.6), night: lacquer("#231046", 0.4), deck: lacquer("#3a1c5e", 0.18), cabin: lit("#ffcf86", 0.85), grille: lacquer("#2c2838", 0.7), cone: lacquer("#55506c", 0.5),
    pink: lit("#ff2f9e", 2.3), cyan: lit("#22d0ff", 2.3), amber: lit("#ffae22", 2.1), lime: lit("#6dff4a", 1.8), violet: lit("#a455ff", 2.3), white: lit("#fff0e0", 1.3), hot: lit("#ff3a24", 2), dusk: lit("#5a22d8", 0.55), dawn: lit("#ff3f9a", 0.45),
    mirror: { c: "#cfe4ff", t: T.crystal, r: 0.05, g: 1.4 }, rose: fabric("#ff2c4c"), sun: fabric("#ffc41f"), blush: fabric("#ff8cc0"), leaf: fabric("#2f9c44"),
  },
  parts: { ball: { at: BALL, axis: [0, 1, 0], spin: 0.12 }, left: { at: LEFTWHEEL, axis: [0, 0, 1], spin: 0.16 }, cab: { at: CABWHEEL, axis: [0, 0, 1], spin: -0.2 } },
  loose: true,
  build(k) {
    // ---- the lorry ----
    k.at(0, 0.38, MID, () => k.box(5.0, 0.16, 1.1, { m: "rubber", b: 0.03 }));
    for (const x of [-1.72, 2.16]) for (const y of [0, 180]) k.at(x, 0.36, MID, () => k.turn(0, y, 0, () => k.at(0, 0, 0.6, () => tyre(k, 0.36, !y))));
    const cab: V2[] = [[RIGHT + 0.06, 0.42], [2.7, 0.42], [2.75, 0.5], [2.74, 1.02], [2.66, 1.14], [2.5, 1.74], [2.38, 1.86], [RIGHT + 0.06, 1.86]];
    k.at(0, 0, MID, () => {
      k.prism(cab, 1.5, { m: "body", b: 0.07 });
      for (const y of [0, 180]) k.turn(0, y, 0, () => k.scale(y ? -1 : 1, 1, 1, () => k.at(0, 0, 0.752, () => {
        // Its side: a lit window, a cream band that swings down to the nose, the arch over the wheel.
        k.prism([[1.92, 1.2], [2.53, 1.2], [2.39, 1.7], [1.92, 1.7]], 0.03, { m: "cabin", b: 0 });
        k.tube([[1.92, 1.2, 0.01], [2.53, 1.2, 0.01], [2.39, 1.7, 0.01], [1.92, 1.7, 0.01]], 0.026, { m: "chrome", sides: 5, closed: true });
        k.prism([[1.86, 0.9], [2.72, 0.82], [2.72, 0.95], [1.86, 1.06]], 0.03, { m: "cream", b: 0 });
        if (!y) k.tube(arc(0.42, 8, 172, 12).map(([x, y]): V3 => [x + 2.16, y + 0.36, 0]), 0.045, { m: "gold", sides: 6 });
        k.at(2.02, 0.7, 0.02, () => k.scale(1, 1, 0.3, () => flower(k, 0.13, "sun", "rose", "gold", 6)));
        k.at(1.98, 1.1, 0.02, () => k.box(0.13, 0.035, 0.03, { m: "chrome", b: 0.01 }));
      })));
      // Its face looks along +x: windscreen, lamps like eyes, a smiling grille.
      k.at(2.595, 1.17, 0, () => k.turn(0, 0, 14.5, () => k.box(0.03, 0.53, 1.24, { m: "cabin", b: 0 })));
      k.at(2.745, 0, 0, () => k.turn(0, 90, 0, () => {
        k.pair(() => k.at(0.52, 0.82, 0, () => (plate(k, 0.14, 0.05, "chrome", 16), k.at(0, 0, 0.03, () => plate(k, 0.11, 0.05, "white", 14)))));
        for (const y of [0.62, 0.72, 0.82]) k.tube([[-0.3, y + 0.03, 0.01], [0, y, 0.03], [0.3, y + 0.03, 0.01]], 0.018, { m: "chrome", sides: 5 });
        k.at(0, 0.4, 0, () => k.box(1.5, 0.13, 0.1, { m: "chrome", b: 0.04 }));
      }));
    });
    // Flowers over the brow of the cab, and lights along the edge of its roof.
    garland(k, along(4, (t): V3 => [1.94 + t * 0.52, 1.88 + Math.sin(t * Math.PI) * 0.03, FRONT - 0.12]), 0.11);
    // ---- the deck ----
    k.at((LEFT + RIGHT) / 2, 0.5, MID, () => k.box(RIGHT - LEFT, DECK - 0.5, FRONT - BACK, { m: "night", b: 0.02 }));
    k.at((LEFT + RIGHT) / 2, DECK - 0.03, MID, () => k.box(RIGHT - LEFT + 0.06, 0.05, FRONT - BACK + 0.06, { m: "deck", b: 0.015 }));
    k.tube([[LEFT, DECK - 0.07, FRONT + 0.03], [RIGHT, DECK - 0.07, FRONT + 0.03]], 0.024, { m: "cyan", sides: 5 });
    k.tube([[LEFT, 0.5, FRONT + 0.01], [-2.18, 0.5, FRONT + 0.01]], 0.022, { m: "pink", sides: 5 });
    k.tube([[-1.26, 0.3, FRONT + 0.01], [1.62, 0.3, FRONT + 0.01]], 0.022, { m: "pink", sides: 5 });
    k.at(0.18, 0.28, FRONT - 0.05, () => k.box(2.9, 0.4, 0.1, { m: "night", b: 0 }));
    // A floor of glass squares with light under them.
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) k.at((i - 2.5) * 0.4, DECK + 0.018, -0.62 + j * 0.42, () => k.box(0.37, 0.012, 0.39, { m: (i + j) % 2 ? "dusk" : "dawn", b: 0 }));
    // Its side is one screen of coloured lamps, over which a wave runs.
    const lamps: V3[] = [], tint: string[] = [];
    for (let i = 0; i < 45; i++) for (let j = 0; j < 6; j++) {
      const x = LEFT + 0.1 + i * 0.099, y = 0.38 + j * 0.079, on = Math.sin(i * 0.42) * 1.5 + 2.4;
      if (y < 0.55 && (x < -1.24 || x > 1.6) || Math.abs(x) < 0.52 || Math.abs(j - on) > 1.35) continue;
      lamps.push([x, y, FRONT + 0.003]), tint.push(Math.abs(j - on) < 0.5 ? "amber" : j > on ? "pink" : "violet");
    }
    studs(k, lamps, 0.028, (i) => tint[i]!);
    k.tube(arc(0.43, 10, 170, 12).map(([x, y]): V3 => [x - 1.72, y + 0.36, FRONT + 0.01]), 0.04, { m: "gold", sides: 6 });
    // The back of the lorry has a tail-board, red lamps and the same strip of light.
    k.at(LEFT, 0, MID, () => k.turn(0, -90, 0, () => (k.pair(() => k.at(0.62, 0.68, 0, () => plate(k, 0.07, 0.03, "hot", 12))), k.at(0, 0.38, 0, () => k.box(1.5, 0.1, 0.08, { m: "chrome", b: 0.03 })), k.tube([[-0.78, DECK - 0.07, 0.03], [0.78, DECK - 0.07, 0.03]], 0.024, { m: "cyan", sides: 5 }))));
    // Steps, their edges alight.
    for (const [h, z] of [[0.63, 0.72], [0.32, 0.96]] as const) k.at(0, 0, z, () => (k.box(0.98 + (z - 0.72) * 0.7, h, 0.25, { m: "deck", b: 0.012 }), k.at(0, h - 0.045, 0.125, () => k.box(0.98 + (z - 0.72) * 0.7, 0.045, 0.02, { m: h > 0.5 ? "pink" : "amber", b: 0 }))));
    // ---- the stage ----
    const wall = gate(1.74, 1.9, 3.28, 26);
    k.at(0, 0, BACK + 0.1, () => k.prism(wall, 0.08, { m: "night", b: 0 }));
    // Little stars all over the wall, except where the phoenix flies.
    const stars: V3[] = Array.from({ length: 30 }, (_, i): V3 => { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / 30); return [Math.cos(a) * q * 1.55, 2.02 + Math.sin(a) * q * 1.18, BACK + 0.14]; }).filter(([, y]) => y > 1.02);
    studs(k, stars, 0.017, (i) => (["cyan", "white", "violet"] as const)[i % 3]!);
    k.at(0, 2.06, BACK + 0.19, () => k.scale(0.86, 0.95, 1, () => neonPhoenix(k)));
    // Seen from behind it is a plain board in a frame, with luck written on it in lamps.
    k.at(0, 0, BACK + 0.06, () => (k.tube(on(wall, 0), 0.035, { m: "gold", sides: 4 }), k.at(0, 2.1, -0.05, () => k.turn(0, 180, 0, () => (k.turn(0, 0, 45, () => k.at(0, -0.55, 0, () => (k.box(1.1, 1.1, 0.03, { m: "gold", b: 0 }), k.at(0, 0.05, 0.01, () => k.box(1, 1, 0.03, { m: "rose", b: 0 }))))), k.at(0, 0, 0.04, () => script(k, "福", 0.72, "amber")))))));
    // Gates of light, each smaller than the one before it.
    for (const [r, top, z, m] of [[1.64, 3.16, -0.05, "cyan"], [1.68, 3.2, -0.35, "violet"], [1.7, 3.24, -0.65, "pink"]] as const) k.tube(on(gate(r, 1.9, top, 22), z), 0.03, { m, sides: 4 });
    const outer = gate(1.98, 1.9, 3.56, 22), inner = gate(1.72, 1.9, 3.3, 22);
    k.at(0, 0, 0.38, () => {
      outer.slice(1).forEach((b, i) => { const a = outer[i]!, c = inner[i + 1]!, d = inner[i]!; k.prism([a, b, c, d], 0.16, { m: i % 2 ? "body" : "night", b: 0 }); });
      k.tube(on(outer, 0.06).map(([x, y, z]): V3 => [x, y - 0.03, z]), 0.032, { m: "pink", sides: 5 });
      k.tube(on(inner, 0.07), 0.026, { m: "amber", sides: 5 });
      studs(k, spaced(gate(1.85, 1.9, 3.45, 22), 0.19).map(([x, y]): V3 => [x, y, 0.08]), 0.042, "bulb");
    });
    k.at(0, 3.3, 0.5, () => flower(k, 0.17, "rose", "sun", "gold", 8));
    k.tube([[0, 3.32, 0.34], [0, 3.1, BALL[2]]], 0.012, { m: "chrome", sides: 4 });
    k.moving("ball", () => k.at(...BALL, () => {
      k.at(0, -0.19, 0, () => k.ball(0.19, 10, { m: "chrome" }));
      for (let j = 0; j < 5; j++) {
        const a = ((j - 2) * 30 * Math.PI) / 180, n = Math.max(5, Math.round(12 * Math.cos(a)));
        k.around(n, 0, (i) => k.turn((-a * 180) / Math.PI, 0, 0, () => k.at(0, -0.04, 0.184, () => k.box(0.078, 0.08, 0.018, { m: (i * 5 + j * 3) % 4 === 1 ? "white" : "mirror", b: 0 }))), j * 14);
      }
    }));
    // 喇叭: a tower of sound at either side, a little turned towards the crowd.
    k.pair(() => k.at(1.43, DECK, 0.2, () => k.turn(0, -6, 0, () => {
      k.box(0.44, 1.12, 0.42, { m: "grille", b: 0.03 });
      for (const [y, r, m] of [[0.27, 0.17, "cyan"], [0.68, 0.17, "pink"], [0.98, 0.075, "amber"]] as const) k.at(0, y, 0.21, () => (k.turn(90, 0, 0, () => (k.hoop(r, 0.014, { m, seg: 16, sides: 4 }), k.lathe([[r * 0.95, 0.03], [r * 0.4, 0.008], [0, 0.045]], 12, { m: "cone" })))));
      garland(k, [[0, 1.18, 0.13]], 0.13);
    })));
    // At its end stands a wheel of light in a basket of flowers, and there is another on the cab.
    k.at(LEFTWHEEL[0], DECK, LEFTWHEEL[2] - 0.1, () => (k.lathe([[0.2, 0], [0.3, 0.26], [0.26, 0.26]], 12, { m: "gold" }), k.tube([[0, 0.2, 0], [0, 0.9, 0]], 0.03, { m: "chrome", sides: 6 }), garland(k, along(4, (t): V3 => [(t - 0.5) * 0.6, 0.29 + Math.sin(t * Math.PI) * 0.06, 0.2 + Math.sin(t * Math.PI) * 0.1]), 0.11)));
    k.at(CABWHEEL[0], 1.82, CABWHEEL[2] - 0.08, () => k.tube([[0, 0, 0], [0, 0.5, 0]], 0.03, { m: "chrome", sides: 6 }));
    for (const [name, at, r] of [["left", LEFTWHEEL, 0.39], ["cab", CABWHEEL, 0.33]] as const) k.at(...at, () => ring(k, r)), k.moving(name, () => k.at(at[0], at[1], at[2] + 0.02, () => pinwheel(k, r)));
    // Flowers all along the edge of the deck, with a gap for the steps.
    k.pair((s) => garland(k, along(s > 0 ? 3 : 6, (t): V3 => [0.7 + t * (s > 0 ? 0.94 : 1.9), DECK + 0.02, FRONT]), 0.1));
  },
};
