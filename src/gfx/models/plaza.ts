/** Everything that stands on the square, by name. The small things that belong to nobody in particular are made here. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { STALLS } from "./stalls.ts";
import { aim, arc, HOUSES, lantern, paints } from "./street.ts";
import { temple } from "./temple.ts";
import { banyan } from "./tree.ts";

/** 石獅: he sits with his head turned to the middle of the steps and holds down a ball with one paw. */
function guardian(k: Kit) {
  k.box(1.16, 0.16, 1.36, { m: "granite", b: 0.03 });
  k.at(0, 0.16, 0, () => (k.box(0.98, 0.42, 1.18, { m: "granite", b: 0.03 }), k.at(0, 0.08, 0.6, () => k.box(0.66, 0.26, 0.05, { m: "carved", b: 0.02 })), k.at(0, 0.42, 0, () => k.box(1.12, 0.1, 1.32, { m: "carved", b: 0.03 }))));
  k.at(0, 0.68, 0, () => {
    // Haunches, back and chest.
    k.at(0, 0.28, -0.18, () => k.turn(-30, 0, 0, () => k.scale(0.92, 1.35, 1, () => k.at(0, -0.3, 0, () => k.ball(0.35, 14, { m: "carved" })))));
    k.at(0, 0.3, 0.1, () => k.scale(1, 1.15, 0.9, () => k.ball(0.27, 12, { m: "carved" })));
    k.pair(() => (k.at(0.27, 0, -0.16, () => k.scale(0.62, 1, 1.1, () => k.ball(0.25, 10, { m: "carved" }))), k.at(0.3, 0, 0.12, () => k.scale(1, 0.62, 1.5, () => k.ball(0.11, 10, { m: "carved" })))));
    // One leg straight, the other on the ball.
    k.tube([[-0.2, 0.52, 0.2], [-0.24, 0.3, 0.32], [-0.23, 0.07, 0.36]], 0.125, { m: "carved", sides: 8, r2: 0.1 });
    k.at(-0.23, 0, 0.42, () => k.scale(1, 0.62, 1.25, () => k.ball(0.125, 10, { m: "carved" })));
    k.at(0.28, 0, 0.44, () => (k.ball(0.17, 12, { m: "carved" }), k.at(0, 0.17, 0, () => { for (const [x, z] of [[90, 0], [0, 0], [0, 90]] as const) k.turn(x, 0, z, () => k.hoop(0.172, 0.018, { m: "granite", seg: 14, sides: 4 })); })));
    k.tube([[0.2, 0.55, 0.18], [0.3, 0.46, 0.38], [0.29, 0.37, 0.46]], 0.12, { m: "carved", sides: 8, r2: 0.09 });
    k.at(0.29, 0.29, 0.48, () => k.scale(1, 0.6, 1.2, () => k.ball(0.115, 10, { m: "carved" })));
    // A tail like a flame.
    for (const [x, h] of [[-0.12, 0.42], [0.12, 0.42], [0, 0.6]] as const) k.at(x, 0.3, -0.5, () => k.turn(-10, 0, -x * 160, () => k.lathe([[0.06, 0], [0.13, h * 0.35], [0, h]], 7, { m: "carved" })));
    // A collar of red cloth, and a bell.
    k.at(0, 0.67, 0.1, () => k.turn(16, 0, 0, () => k.hoop(0.265, 0.042, { m: "cloth", seg: 18, sides: 6 })));
    k.at(0, 0.5, 0.385, () => (k.ball(0.075, 10, { m: "gold" }), k.at(0, 0.12, -0.03, () => k.ball(0.07, 7, { m: "cloth" }))));
    k.at(0, 0.98, 0.14, () => k.turn(6, -24, 0, () => {
      k.at(0, -0.3, 0, () => k.ball(0.3, 14, { m: "carved" }));
      // Muzzle, open jaw, a pearl behind the teeth.
      k.at(0, -0.1, 0.26, () => k.box(0.36, 0.17, 0.24, { m: "carved", b: 0.06 }));
      k.at(0, -0.27, 0.2, () => k.turn(14, 0, 0, () => k.box(0.31, 0.09, 0.26, { m: "carved", b: 0.035 })));
      k.at(0, -0.165, 0.2, () => k.box(0.26, 0.09, 0.2, { m: "crimson", b: 0 }));
      k.at(0, -0.17, 0.29, () => k.ball(0.045, 7, { m: "gold" }));
      k.at(0, 0.02, 0.37, () => k.scale(1.7, 0.85, 1, () => k.ball(0.052, 10, { m: "carved" })));
      k.pair(() => {
        k.at(0.14, -0.02, 0.33, () => k.ball(0.055, 10, { m: "carved" }));
        k.at(0.115, 0.08, 0.225, () => (k.ball(0.066, 10, { m: "carved" }), k.at(-0.016, 0.03, 0.043, () => k.ball(0.031, 8, { m: "dark" }))));
        k.at(0.125, 0.185, 0.19, () => k.turn(0, 0, -14, () => k.box(0.2, 0.075, 0.12, { m: "carved", b: 0.028 })));
        k.at(0.13, -0.13, 0.36, () => k.lathe([[0.022, 0], [0, 0.06]], 4, { m: "snow" }));
        k.at(0.27, 0.14, 0.02, () => k.turn(0, 0, -38, () => k.scale(1, 1, 0.5, () => k.lathe([[0.06, 0], [0.07, 0.07], [0, 0.18]], 6, { m: "carved" }))));
      });
      // The mane: curls in rings about the face and down the neck.
      for (const [n, r, z, s] of [[11, 0.29, 0.08, 0.082], [12, 0.32, -0.05, 0.088], [11, 0.27, -0.18, 0.085], [6, 0.13, -0.28, 0.085]] as const) for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + z * 4;
        k.at(Math.sin(a) * r, Math.cos(a) * r - 0.02, z, () => k.at(0, -s, 0, () => k.ball(s, 10, { m: "carved" })));
      }
    }));
  });
}
const LION: Record<string, Mat> = { ...paints("granite", "crimson", "gold", "cloth", "dark"), carved: { c: "#a9a494", t: T.plaster, r: 0.78, s: 0.7 }, snow: { c: "#eee6d4", t: T.plaster, r: 0.6 } };
const lion: Model = { mats: LION, scale: 1.5, build: guardian };
/** His mate, on the other side. A negative scale in `Draw.model` would turn her inside out, so she is built the other way round. */
const lionLeft: Model = { mats: LION, scale: 1.5, build: (k) => void k.scale(-1, 1, 1, () => guardian(k)) };

/** 香爐: three legs, two ears, a little roof, and a forest of incense. */
const burner: Model = {
  mats: { ...paints("bronze", "gold", "granite"), hood: { c: "#b8703c", t: T.copper, r: 0.42, m: 1, s: 0.45 }, ash: { c: "#b9aea0", t: T.plaster, r: 0.95, s: 2 }, ember: { c: "#ff5a1e", t: T.glow, r: 0.3, g: 9 }, stick: { c: "#c2392c", t: T.dark, r: 0.8 }, coals: { c: "#ff7a28", t: T.glow, r: 0.4, g: 1.1 } },
  build(k) {
    k.lathe([[0.86, 0], [0.86, 0.1], [0.74, 0.16], [0.74, 0.24], [0.82, 0.3], [0, 0.3]], 8, { m: "granite", from: 22.5 });
    k.at(0, 0.3, 0, () => {
      k.around(3, 0.36, () => (k.tube([[0, 0.5, -0.02], [0, 0.34, 0.12], [0, 0.16, 0.08], [0, 0, 0.16]], 0.1, { m: "bronze", sides: 8, r2: 0.07 }), k.at(0, 0.3, 0.17, () => k.scale(1.1, 0.9, 0.7, () => k.ball(0.09, 8, { m: "gold" })))), 60);
      k.at(0, 0.36, 0, () => {
        k.lathe([[0, 0], [0.34, 0.03], [0.52, 0.16], [0.57, 0.32], [0.52, 0.44], [0.49, 0.5], [0.6, 0.55], [0.6, 0.61], [0.5, 0.61], [0.47, 0.52], [0, 0.52]], 24, { m: "bronze" });
        k.at(0, 0.5, 0, () => k.drum(0.48, 0.035, 20, { m: "ash", b: 0 }));
        for (const y of [0.18, 0.43]) k.at(0, y, 0, () => k.hoop(y < 0.3 ? 0.535 : 0.53, 0.018, { m: "gold", seg: 24, sides: 5 }));
        // A frieze of studs, and a mask in front.
        k.around(18, 0.565, () => k.at(0, 0.27, 0, () => k.ball(0.032, 6, { m: "gold" })));
        k.at(0, 0.18, 0.56, () => (k.scale(1.1, 1, 0.5, () => k.ball(0.12, 10, { m: "gold" })), k.at(0, 0.02, 0.06, () => k.turn(90, 0, 0, () => k.hoop(0.075, 0.016, { m: "bronze", seg: 12, sides: 5 })))));
        // Dragons for ears.
        k.pair(() => (k.tube([[0.54, 0.36, 0], [0.74, 0.4, 0], [0.8, 0.58, 0], [0.72, 0.78, 0], [0.56, 0.76, 0]], 0.052, { m: "gold", sides: 7, r2: 0.06 }), k.at(0.55, 0.72, 0, () => k.box(0.16, 0.1, 0.12, { m: "gold", b: 0.03 })), k.at(0.6, 0.8, 0, () => aim(k, [0.8, 1, 0], () => k.lathe([[0.03, 0], [0, 0.14]], 4, { m: "gold" })))));
        for (let i = 0; i < 30; i++) {
          const a = i * 2.39996, r = 0.38 * Math.sqrt((i + 0.5) / 30), h = 0.42 + k.rand() * 0.16;
          k.at(Math.cos(a) * r, 0.52, Math.sin(a) * r, () => k.turn(k.jitter(9), 0, k.jitter(9), () => (k.box(0.022, h, 0.022, { m: "stick", b: 0 }), k.at(0, h, 0, () => k.ball(0.024, 5, { m: "ember" })))));
        }
        // The tall ones lean out from under the roof, where their tips can be seen glowing from anywhere.
        k.around(15, 0.43, (i) => k.at(0, 0.5, 0, () => k.turn(27 + k.jitter(6), 0, 0, () => (k.box(0.03, 0.74 + (i % 3) * 0.08, 0.03, { m: "stick", b: 0 }), k.at(0, 0.74 + (i % 3) * 0.08, 0, () => k.ball(0.034, 6, { m: "ember" }))))));
        k.at(0, 0.53, 0, () => k.drum(0.2, 0.02, 12, { m: "coals", b: 0 }));
        // Four posts bear a roof like that of the temple.
        for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.at(x * 0.36, 0.58, z * 0.36, () => k.lathe([[0.045, 0], [0.03, 0.05], [0.03, 0.72], [0.05, 0.78]], 7, { m: "gold" }));
      });
      k.at(0, 1.42, 0, () => {
        k.box(0.92, 0.07, 0.92, { m: "gold", b: 0.02 });
        k.sides(0, 0, () => k.at(0, 0.06, 0, () => {
          for (const [a, b, y0, y1, w0, w1] of [[0.14, 0.34, 0.4, 0.17, 0.16, 0.38], [0.34, 0.6, 0.17, 0.05, 0.38, 0.62]] as const) for (let i = 0; i < 6; i++) {
            const u = (i - 2.5) / 2.5;
            k.tube([[u * w0, y0 + Math.abs(u) ** 3 * 0.02, a], [u * w1, y1 + Math.abs(u) ** 3 * (b > 0.5 ? 0.09 : 0.02), b]], (w1 / 5) * 0.86, { m: "hood", sides: 6, r2: (w1 / 5) * 1.02 });
          }
        }));
        for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.tube([[x * 0.12, 0.5, z * 0.12], [x * 0.38, 0.28, z * 0.38], [x * 0.62, 0.22, z * 0.62], [x * 0.74, 0.36, z * 0.74]], 0.045, { m: "gold", sides: 6, r2: 0.015 });
        k.at(0, 0.44, 0, () => k.lathe([[0.17, 0], [0.19, 0.05], [0.07, 0.1], [0.12, 0.2], [0.05, 0.28], [0, 0.42]], 10, { m: "gold" }));
      });
    });
  },
};

const lamp: Model = { mats: paints("gold", "paper"), scale: 1.5, build: (k) => lantern(k, 0.25, { drop: 0.06, seg: 11 }) };

/** 燈篙: a red pole with three crowns of lanterns, the widest one lowest. */
const pole: Model = {
  mats: { ...paints("red", "gold", "granite", "paper", "cloth"), amber: { c: "#ffa02c", t: T.glow, r: 0.4, g: 1.5 } },
  build(k) {
    k.lathe([[0.42, 0], [0.42, 0.14], [0.32, 0.2], [0.34, 0.4], [0.24, 0.46], [0, 0.46]], 8, { m: "granite", from: 22.5 });
    k.at(0, 0.44, 0, () => k.lathe([[0.16, 0], [0.13, 0.1], [0.09, 0.2], [0.075, 4.1]], 10, { m: "red" }));
    for (const y of [0.62, 1.5, 2.3]) k.at(0, y, 0, () => k.lathe([[0.1, 0], [0.13, 0.05], [0.1, 0.1]], 10, { m: "gold" }));
    // A streamer with a golden hem.
    k.at(0.02, 1.0, 0.1, () => (k.box(0.36, 1.25, 0.025, { m: "cloth", b: 0 }), k.at(0, 0, 0.01, () => k.box(0.38, 0.07, 0.03, { m: "gold", b: 0 })), k.at(0, 1.22, 0.01, () => k.box(0.42, 0.07, 0.05, { m: "gold", b: 0 })), k.at(0, 0.55, 0.02, () => k.turn(0, 0, 45, () => k.box(0.17, 0.17, 0.02, { m: "gold", b: 0 }))), k.pair(() => k.at(0.12, -0.2, 0, () => k.lathe([[0.035, 0], [0.012, 0.2]], 5, { m: "gold" })))));
    for (const [y, n, r, size, m, turn] of [[3.05, 6, 0.72, 0.205, "paper", 0], [3.85, 5, 0.52, 0.175, "amber", 20], [4.5, 4, 0.32, 0.14, "paper", 45]] as const) k.at(0, y, 0, () => {
      k.hoop(r * 0.62, 0.022, { m: "gold", seg: 20, sides: 4 });
      k.around(n, 0, () => {
        k.tube([[0, -0.14, 0.06], [0, 0, r * 0.5], [0, 0.1, r * 0.85], [0, 0.04, r]], 0.03, { m: "red", sides: 5, r2: 0.022 });
        k.at(0, 0.06, r, () => lantern(k, size, { drop: 0.08, seg: 9, m }));
      }, turn);
    });
    k.at(0, 4.52, 0, () => k.lathe([[0.3, 0], [0.24, 0.05], [0.08, 0.2], [0.05, 0.24], [0.11, 0.32], [0.03, 0.44], [0, 0.58]], 8, { m: "gold" }));
  },
};

/** 機車: parked at an angle on its stand, the helmet left on the mirror. It faces +x. */
const scooter: Model = {
  mats: { ...paints("steel", "dark"), body: { c: "#1fa39a", t: T.marble, r: 0.18, s: 0.1 }, cream: { c: "#efe4cc", t: T.marble, r: 0.2, s: 0.1 }, seat: { c: "#4a2c20", t: T.canvas, r: 0.8 }, tyre: { c: "#1c1c20", t: T.dark, r: 0.9 }, helmet: { c: "#ffb81c", t: T.marble, r: 0.14, s: 0.1 }, head: { c: "#fff0c4", t: T.glow, r: 0.2, g: 2 }, tail: { c: "#ff2418", t: T.glow, r: 0.2, g: 2 } },
  scale: 1.6,
  build(k) {
    k.turn(-5, 0, 0, () => {
      const wheel = (x: number) => k.at(x, 0.17, 0, () => k.turn(90, 0, 0, () => (k.hoop(0.125, 0.048, { m: "tyre", seg: 16, sides: 6 }), k.at(0, -0.035, 0, () => k.drum(0.088, 0.07, 10, { m: "steel" })))));
      wheel(0.5);
      wheel(-0.43);
      // Mudguard, leg shield, floor, and the bulge of the engine under the seat.
      k.at(0.5, 0.17, 0, () => { for (let i = 0; i < 5; i++) k.turn(0, 0, 62 - i * 30, () => k.at(0, 0.18, 0, () => k.box(0.115, 0.03, 0.15, { m: "body", b: 0.008 }))); });
      k.at(0.36, 0.2, 0, () => k.turn(0, 0, 17, () => (k.box(0.075, 0.6, 0.36, { m: "body", b: 0.03 }), k.at(0.045, 0.14, 0, () => k.box(0.03, 0.4, 0.13, { m: "cream", b: 0.01 })))));
      k.at(0.08, 0.17, 0, () => k.box(0.52, 0.07, 0.3, { m: "body", b: 0.02 }));
      k.at(0.08, 0.235, 0, () => k.box(0.42, 0.015, 0.25, { m: "dark", b: 0 }));
      k.at(-0.32, 0.2, 0, () => (k.at(0, 0.03, 0, () => k.box(0.6, 0.24, 0.33, { m: "body", b: 0.1 })), k.at(0.03, 0.18, 0, () => k.box(0.5, 0.21, 0.28, { m: "body", b: 0.06 }))));
      for (const z of [0.176, -0.176]) k.at(-0.34, 0.3, z, () => k.box(0.32, 0.08, 0.02, { m: "cream", b: 0.008 }));
      k.at(-0.22, 0.58, 0, () => (k.box(0.36, 0.08, 0.27, { m: "seat", b: 0.03 }), k.at(-0.27, 0.02, 0, () => k.box(0.26, 0.09, 0.24, { m: "seat", b: 0.035 }))));
      k.at(-0.62, 0.42, 0, () => (k.box(0.05, 0.08, 0.16, { m: "tail", b: 0.012 }), k.at(-0.01, -0.13, 0, () => k.box(0.015, 0.1, 0.17, { m: "cream", b: 0 }))));
      k.tube([[-0.36, 0.19, -0.17], [-0.56, 0.21, -0.18], [-0.68, 0.25, -0.18]], 0.045, { m: "steel", sides: 7, r2: 0.052 });
      // Handlebars with lamp, mirrors, grips.
      k.at(0.22, 0.78, 0, () => {
        k.box(0.16, 0.16, 0.24, { m: "body", b: 0.045 });
        k.at(0.075, 0.08, 0, () => k.turn(0, 0, -90, () => k.drum(0.068, 0.03, 12, { m: "head" })));
        k.tube([[0, 0.1, 0.12], [-0.03, 0.13, 0.22], [-0.06, 0.12, 0.34]], 0.024, { m: "dark", sides: 6 });
        k.tube([[0, 0.1, -0.12], [-0.03, 0.13, -0.22], [-0.06, 0.12, -0.34]], 0.024, { m: "dark", sides: 6 });
        for (const z of [0.18, -0.18]) k.tube([[-0.02, 0.13, z], [0.01, 0.28, z * 1.25], [0, 0.33, z * 1.35]], 0.012, { m: "steel", sides: 4 });
        k.at(0, 0.3, -0.25, () => k.turn(0, 0, 90, () => k.scale(1, 1, 1.4, () => k.drum(0.055, 0.02, 10, { m: "steel" }))));
        k.at(-0.01, 0.17, 0.27, () => k.turn(0, 0, -12, () => (k.lathe([[0.13, 0], [0.142, 0.06], [0.13, 0.13], [0.085, 0.195], [0, 0.22]], 13, { m: "helmet" }), k.at(0.07, 0.035, 0, () => k.box(0.15, 0.022, 0.2, { m: "dark", b: 0.006 })))));
      });
      k.tube([[-0.1, 0.17, 0.12], [-0.13, 0.02, 0.2]], 0.018, { m: "steel", sides: 4 });
    });
  },
};

const bench: Model = {
  mats: paints("timber", "granite", "carved"),
  build(k) {
    k.pair(() => k.at(0.72, 0, 0, () => (k.box(0.2, 0.36, 0.42, { m: "carved", b: 0.03 }), k.box(0.28, 0.07, 0.5, { m: "granite", b: 0.02 }))));
    for (let i = 0; i < 4; i++) k.at(0, 0.36, -0.195 + i * 0.13, () => k.box(1.9, 0.07, 0.115, { m: "timber", b: 0.015 }));
  },
};

/** 大鼓: red, as wide as a man can reach, tilted towards the drummer. */
const drum: Model = {
  mats: { ...paints("red", "crimson", "gold", "timber", "teal"), hide: { c: "#cfb98e", t: T.plaster, r: 0.7, s: 0.4 }, worn: { c: "#a88c5e", t: T.plaster, r: 0.75, s: 0.4 }, ribbon: { c: "#d6261c", t: T.canvas, r: 0.8 } },
  // Seen from close by when the picture swoops down.
  scale: 2,
  build(k) {
    // The stand: two crossed frames with turned-up feet.
    k.pair(() => {
      k.at(0.72, 0, 0, () => (k.box(0.16, 0.14, 1.5, { m: "crimson", b: 0.03 }), k.at(0, 0.1, 0.72, () => k.turn(90, 0, 0, () => k.drum(0.1, 0.06, 10, { m: "gold" })))));
      for (const z of [0.5, -0.5]) k.tube([[0.72, 0.1, z], [0.76, 0.7, z * 0.9], [0.68, 1.15, z * 0.72]], 0.075, { m: "crimson", sides: 8 });
      k.tube([[0.75, 0.62, 0.46], [0.75, 0.62, -0.46]], 0.05, { m: "gold", sides: 6 });
    });
    for (const z of [0.44, -0.44]) k.tube([[-0.75, 0.42, z], [0.75, 0.42, z]], 0.055, { m: "crimson", sides: 6 });
    k.at(0, 1.18, 0, () => k.turn(62, 0, 0, () => k.at(0, -0.62, 0, () => {
      k.lathe([[0.62, 0], [0.7, 0.16], [0.76, 0.42], [0.78, 0.62], [0.76, 0.82], [0.7, 1.08], [0.62, 1.24]], 32, { m: "red" });
      for (const [y, way] of [[1.24, 1], [0, -1]] as const) {
        k.at(0, way > 0 ? 1.2 : 0, 0, () => k.lathe([[0.63, 0], [0.655, 0.02], [0.64, 0.06], [0, 0.065]], 32, { m: "hide" }));
        k.around(30, way > 0 ? 0.66 : 0.66, () => k.at(0, y - way * 0.09, 0, () => k.ball(0.028, 6, { m: "gold" })));
        k.at(0, y - way * 0.17, 0, () => k.hoop(0.69, 0.016, { m: "gold", seg: 32, sides: 4 }));
      }
      // The middle is worn by the sticks. Around it, a ring and three commas chasing one another.
      k.at(0, 1.262, 0, () => (k.drum(0.2, 0.008, 20, { m: "worn", b: 0 }), k.hoop(0.44, 0.012, { m: "crimson", seg: 32, sides: 4 }), k.around(3, 0.31, () => (k.drum(0.07, 0.012, 12, { m: "crimson", b: 0 }), k.tube([[0.03, 0.004, 0.03], [0.14, 0.004, 0.02], [0.2, 0.004, -0.06]], 0.04, { m: "crimson", sides: 4, r2: 0.008 })))));
      // Gilt clouds and rings on the belly.
      k.around(6, 0.775, (i) => k.at(0, 0.62, 0, () => (k.turn(90, 0, 0, () => k.hoop(0.1, 0.018, { m: "gold", seg: 14, sides: 5 })), k.at(0, 0, 0.01, () => k.turn(90, 0, 0, () => k.drum(0.05, 0.03, 8, { m: i % 2 ? "teal" : "gold" }))))));
      k.at(0.1, 1.29, -0.1, () => k.pair(() => k.turn(0, 24, 0, () => (k.tube([[0.12, 0.02, -0.3], [0.12, 0.05, 0.4]], 0.026, { m: "timber", sides: 6 }), k.at(0.12, 0.01, -0.34, () => k.ball(0.05, 8, { m: "timber" }))))));
    })));
    k.pair(() => k.at(0.8, 1.0, 0.1, () => (k.ball(0.09, 8, { m: "ribbon" }), k.pair(() => k.at(0.05, -0.48, 0, () => k.turn(0, 0, 5, () => k.box(0.08, 0.52, 0.02, { m: "ribbon", b: 0 })))))));
  },
};

/** What a rival stands on: violet lacquer, gold, and a rim of light. */
const crate: Model = {
  mats: { ...paints("gold", "violet"), deep: { c: "#33165e", t: T.dark, r: 0.5, s: 0.3 }, rim: { c: "#c46bff", t: T.glow, r: 0.3, g: 4 }, star: { c: "#ffc24d", t: T.glow, r: 0.3, g: 1.6 } },
  scale: 3,
  build(k) {
    const oct = (r: number, h: number, m: string, b = 0.015) => k.lathe([[r, 0], [r, h - b], [r - b, h], [0, h]], 8, { m, from: 22.5 });
    oct(0.6, 0.05, "gold");
    k.at(0, 0.05, 0, () => oct(0.55, 0.22, "violet"));
    k.at(0, 0.262, 0, () => oct(0.585, 0.03, "rim", 0.004));
    k.at(0, 0.29, 0, () => oct(0.6, 0.06, "gold"));
    k.at(0, 0.345, 0, () => k.drum(0.5, 0.012, 24, { m: "deep", b: 0 }));
    k.at(0, 0.355, 0, () => (k.hoop(0.42, 0.012, { m: "gold", seg: 28, sides: 4 }), k.turn(-90, 0, 0, () => k.prism(Array.from({ length: 10 }, (_, i) => arc(i % 2 ? 0.14 : 0.33, 90 + i * 36, 90 + i * 36, 1)[0]!), 0.012, { m: "star", b: 0 }))));
    k.around(8, 0.512, (i) => k.at(0, 0.16, 0, () => (k.turn(90, 0, 0, () => k.drum(0.055, 0.02, 10, { m: i % 2 ? "star" : "gold" })), k.pair(() => k.at(0.19, -0.1, -0.005, () => k.box(0.03, 0.2, 0.02, { m: "gold", b: 0 }))))));
  },
};

/** Length of the arc the blocks are bent along, from the middle to a horn, its radius, and half their width. */
const BEND = 1.02, SPINE = 0.83, BROAD = 0.36, THICK = 0.31, HORN = 2.3;
/**
 * 筊杯: a crescent, flat on one side and round on the other. The two that are thrown are alike: the second only has to be turned half round.
 * It is swept from horn to horn in slices as thin as a hair, closer together where the horns round off, so that no edge shows but the one about the flat side.
 */
const cup: Model = {
  mats: { lacquer: { c: "#a80f0c", t: T.dark, r: 0.2, s: 0.14 }, wood: { c: "#e6b47c", t: T.wood, r: 0.6, s: 0.8 }, edge: { c: "#7c120e", t: T.dark, r: 0.22, s: 0.3 } },
  loose: true,
  // It fills half the screen.
  scale: 12,
  build(k) {
    const n = 190, wide = (t: number) => BROAD * Math.max(0, 1 - Math.abs(t) ** HORN) ** 0.5, bow = (t: number) => (t * BEND * (1 + 0.1 * t * t)) / 1.1;
    const on = (t: number, out: number): V2 => [Math.sin(bow(t)) * (SPINE + out), Math.cos(bow(t)) * (SPINE + out) - 0.8], steps = (n: number, ends: number) => Array.from({ length: n + 1 }, (_, i) => -Math.cos((i / n) * Math.PI) * ends + ((2 * i) / n - 1) * (1 - ends)), ts = steps(n, 0.5);
    k.at(0, THICK / 2, 0, () => {
      ts.slice(0, -1).forEach((a, i) => {
        const b = ts[i + 1]!, c = ts[Math.min(n, i + 2)]!, [x0, z0] = on(a, 0), [x1, z1] = on(b, 0), long = Math.hypot(x1 - x0, z1 - z0), more = (1.2 * wide(b) * long) / SPINE;
        // Another lies a hair's breadth below every joint, or the outside of the bend would gape.
        const inner = (r: number) => Math.max(0, r - 0.0012), under = wide(b) + (wide(c) - wide(b)) * Math.min(1, more / long);
        k.at(x0, 0, z0, () => aim(k, [x1 - x0, 0, z1 - z0], () => k.scale(1, 1, THICK / BROAD, () => {
          k.lathe([[wide(a), 0], [wide(b), long]], 28, { m: "lacquer", from: -90, span: 180 });
          k.lathe([[inner((wide(a) + wide(b)) / 2), long / 2], [inner(under), long + more]], 28, { m: "lacquer", from: -90, span: 180 });
        })));
      });
      const rim = (share: number, n: number) => {
        const ts = steps(n, 1);
        return [...ts.map((t) => on(t, wide(t) * share)), ...ts.slice(1, -1).reverse().map((t) => on(t, -wide(t) * share))];
      };
      k.turn(-90, 0, 0, () => k.at(0, 0, 0.001, () => k.prism(rim(0.98, 36).map(([x, z]): V2 => [x, -z]), 0.012, { m: "wood", b: 0 })));
      k.tube(rim(0.985, 120).map(([x, z]): V3 => [x, -0.004, z]), 0.0135, { m: "edge", sides: 8, closed: true });
    });
  },
};

/** 供桌: where the blocks fall. A cloth with clouds stitched on it, a gold rim, red lacquer under it. The cloth lies at y = 0. */
const tray: Model = {
  mats: { ...paints("gold"), lacquer: { c: "#8f1713", t: T.dark, r: 0.2, s: 0.1 }, cloth: { c: "#a3201b", t: T.canvas, r: 0.85, s: 0.35 }, thread: { c: "#e3aa42", t: T.canvas, r: 0.6, s: 1 }, inner: { c: "#7a1316", t: T.canvas, r: 0.9, s: 0.35 }, azure: { c: "#2f6f9e", t: T.canvas, r: 0.7, s: 1 } },
  scale: 6,
  build(k) {
    k.at(0, -0.42, 0, () => k.lathe([[0, 0], [2.1, 0], [2.36, 0.1], [2.42, 0.2], [2.42, 0.34], [2.36, 0.42], [0, 0.42]], 72, { m: "cloth" }));
    k.lathe([[2.4, -0.14], [2.45, -0.14], [2.5, -0.1], [2.5, 0.03], [2.47, 0.06], [2.39, 0.06], [2.36, 0.035], [2.36, -0.03]], 96, { m: "gold" });
    k.at(0, -0.3, 0, () => k.hoop(2.43, 0.04, { m: "lacquer", seg: 72, sides: 6 }));
    k.around(48, 2.505, () => k.at(0, -0.075, 0, () => k.ball(0.028, 7, { m: "gold" })));
    // Stitching lies on the cloth hardly thicker than a thread, or the blocks would seem to float.
    const thread = (way: readonly V3[], m = "thread", r = 0.014) => k.scale(1, 0.4, 1, () => k.tube(way, r, { m, sides: 5 }));
    k.drum(1.32, 0.003, 72, { m: "inner", b: 0 });
    for (const [r, t] of [[2.2, 0.018], [2.13, 0.012], [1.34, 0.018], [1.27, 0.012], [0.36, 0.016]] as const) k.scale(1, 0.4, 1, () => k.hoop(r, t, { m: "thread", seg: 96, sides: 5 }));
    const curl = (x: number, z: number, r: number, way: 1 | -1, turns = 1.35): V3[] => Array.from({ length: 22 }, (_, i) => {
      const t = i / 21, a = t * turns * Math.PI * 2, R = r * (1 - t * 0.8);
      return [x + way * (Math.cos(a) * R - r), 0, z - Math.sin(a) * R];
    });
    k.around(12, 1.74, (i) => {
      const m = i % 2 ? "azure" : "thread";
      k.pair(() => (thread(curl(0.0, 0.02, 0.13, -1), m, 0.017), thread(curl(0.02, -0.13, 0.085, -1), m, 0.014), thread(Array.from({ length: 19 }, (_, j): V3 => { const a = (j / 18) * Math.PI * 0.5; return [0.29 * Math.cos(a) ** 0.8 * (1 + 0.06 * Math.sin(a * 6)), 0, 0.02 + 0.19 * Math.sin(a) + 0.03 * Math.sin(a * 6)]; }), m, 0.017)));
      k.at(0, 0, 0.27, () => k.drum(0.024, 0.006, 10, { m: "thread", b: 0 }));
    });
    // A lotus in the middle, seen from above.
    for (const [petals, from, r0, r1, w, m] of [[12, 15, 0.62, 1.18, 0.17, "azure"], [12, 0, 0.42, 0.96, 0.16, "thread"]] as const) k.around(petals, 0, () => k.pair(() => thread(Array.from({ length: 17 }, (_, i): V3 => [w * Math.sin(((i / 16) ** 0.85) * Math.PI) ** 0.8 * (1 - (i / 16) ** 4 * 0.4), 0, r0 + (r1 - r0) * (i / 16)]), m)), from);
    for (let i = 0; i < 19; i++) k.at(Math.cos(i * 2.39996) * 0.07 * Math.sqrt(i), 0, Math.sin(i * 2.39996) * 0.07 * Math.sqrt(i), () => k.drum(0.024, 0.006, 8, { m: "thread", b: 0 }));
    // Fringe, long enough to hide what the table stands on.
    k.around(120, 2.4, () => k.at(0, -0.62, 0, () => k.box(0.05, 0.3, 0.03, { m: "thread", b: 0 })));
  },
};

export const PLAZA: Record<string, Model> = { temple, lion, lionLeft, burner, lantern: lamp, pole, ...STALLS, banyan, ...HOUSES, scooter, bench, drum, crate, cup, tray };
