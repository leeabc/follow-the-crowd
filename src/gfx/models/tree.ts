/** 榕樹: the old banyan that everybody meets under. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Model, V3 } from "@leeabc/engine/kit";
import { bulbs, lantern, paints, slack } from "./street.ts";

/** Clumps of the crown: place, radius, leaves. The low ones hang over the bench, the high ones make the outline. */
const CROWN: [number, number, number, number, number][] = [
  [0, 5.15, 0, 1.55, 520], [1.65, 4.55, 0.5, 1.2, 380], [-1.7, 4.6, 0.35, 1.2, 380], [0.3, 4.35, 1.35, 1.1, 340], [-0.2, 4.6, -1.3, 1.15, 240], [2.1, 3.95, -0.45, 0.85, 220], [-2.15, 4.0, -0.5, 0.85, 220],
  [1.0, 5.75, 0.35, 0.95, 280], [-0.95, 5.85, 0.1, 1.0, 280], [-0.95, 3.95, 1.45, 0.72, 200], [1.5, 3.85, 1.35, 0.7, 200],
];
/** Where the great boughs end. */
const BOUGHS: V3[] = [[1.9, 4.3, 0.35], [-1.95, 4.35, 0.25], [0.55, 4.5, 1.3], [-0.9, 4.2, 1.15], [0.1, 5.2, -0.1], [-0.5, 4.5, -1.2], [1.5, 4.2, -0.8]];
const LAMPS: V3[] = [[1.75, 3.55, 0.95], [-1.7, 3.6, 0.95], [0.3, 3.45, 1.85], [2.3, 3.4, -0.1], [-2.35, 3.45, -0.1]];

function trunk(k: Kit) {
  // Stems that grew into one another, winding upwards.
  for (let i = 0; i < 11; i++) {
    const a = i * 0.571 + k.jitter(0.2), wind = 0.9 + k.rand() * 0.5, thick = 0.2 + k.rand() * 0.1;
    k.tube([[1.25, 0], [0.72, 0.28], [0.5, 0.8], [0.4, 1.5], [0.38, 2.2], [0.52, 2.8]].map(([r, y]): V3 => {
      const b = a + (y! / 2.8) * wind;
      return [Math.cos(b) * r! * (1 + k.jitter(0.12)), y! - 0.05, Math.sin(b) * r! * (1 + k.jitter(0.12))];
    }), thick * 0.8, { m: "bark", sides: 8, r2: thick * 0.75 });
  }
  k.lathe([[0.5, 0], [0.42, 1], [0.42, 2.6], [0.3, 3]], 10, { m: "bark" });
  for (const [x, y, z] of BOUGHS) k.tube([[x * 0.12, 2.35, z * 0.12], [x * 0.3, 3.0, z * 0.3], [x * 0.62, y * 0.82, z * 0.66], [x, y, z]], 0.24, { m: "bark", sides: 8, r2: 0.07 });
  // Roots let down from the boughs; a few have reached the ground and become pillars.
  for (let i = 0; i < 34; i++) {
    const [x, y, z] = BOUGHS[i % BOUGHS.length]!, t = 0.45 + k.rand() * 0.5, X = x * t + k.jitter(0.16), Z = z * t + k.jitter(0.16), top = 2.9 + (y - 2.9) * t, foot = i % 9 === 0 ? 0.45 : top - 0.7 - k.rand() * 1.5;
    k.tube([[X, top, Z], [X + k.jitter(0.05), (top + foot) / 2, Z + k.jitter(0.05)], [X + k.jitter(0.08), foot, Z + k.jitter(0.08)]], i % 9 === 0 ? 0.055 : 0.028, { m: "root", sides: 5, r2: i % 9 === 0 ? 0.045 : 0.01 });
  }
}

export const banyan: Model = {
  mats: { ...paints("granite", "carved", "gold", "paper", "bulb", "leaf"), bark: { c: "#7d6248", t: T.wood, r: 0.9, s: 0.22 }, root: { c: "#94785a", t: T.wood, r: 0.9, s: 0.3 }, young: { c: "#6fa03c", t: T.leaf, r: 0.7, s: 0.3 }, shade: { c: "#2f5c2c", t: T.leaf, r: 0.8, s: 0.3 }, soil: { c: "#4a3a2a", t: T.dark, r: 0.95, s: 0.5 }, ribbon: { c: "#e0261c", t: T.canvas, r: 0.8, s: 0.3 } },
  build(k) {
    // A round bench of stone about the foot, open to every side.
    k.drum(1.3, 0.3, 28, { m: "soil", b: 0 });
    k.around(16, 1.36, (i) => k.box(0.5, 0.36, 0.2, { m: i % 2 ? "granite" : "carved", b: 0.02 }));
    k.at(0, 0.36, 0, () => k.around(16, 1.46, () => k.box(0.6, 0.12, 0.52, { m: "carved", b: 0.03 }), 11));
    k.at(0, 0.18, 0, () => trunk(k));
    // The ribbon that says that somebody lives in here, and wishes on strips of red.
    k.at(0, 1.42, 0, () => { for (const [y, r] of [[0, 0.66], [0.13, 0.65], [0.26, 0.65]] as const) k.at(0, y, 0, () => k.lathe([[r, 0], [r + 0.02, 0.06], [r, 0.12]], 18, { m: "ribbon" })); });
    k.at(0.12, 1.5, 0.68, () => {
      k.scale(1, 1, 0.6, () => k.ball(0.11, 8, { m: "ribbon" }));
      k.pair(() => (k.at(0.17, 0.02, 0, () => k.turn(0, 0, 14, () => k.box(0.26, 0.17, 0.06, { m: "ribbon", b: 0.03 }))), k.at(0.1, -0.55, 0.04, () => k.turn(0, 0, 9, () => k.box(0.12, 0.6, 0.02, { m: "ribbon", b: 0 })))));
    });
    for (const [i, [x, y, z, r, n]] of CROWN.entries()) k.at(x, y - r * 0.82, z, () => k.leaves(r, n, { m: y < 4.2 ? "shade" : i % 3 === 2 ? "leaf" : y > 5.5 ? "young" : "leaf", size: 0.34, squash: 0.82 }));
    for (let i = 0; i < 16; i++) {
      const [x, y, z] = BOUGHS[i % 4]!, t = 0.6 + k.rand() * 0.55, long = 0.4 + k.rand() * 0.35;
      k.at(x * t + k.jitter(0.3), y - 1.05 - long - k.rand() * 0.3, z * t + 0.25 + k.jitter(0.3), () => k.turn(k.jitter(6), k.jitter(50), k.jitter(5), () => (k.box(0.09, long, 0.014, { m: "ribbon", b: 0 }), k.at(0, long * 0.96, 0, () => k.box(0.02, 0.75, 0.014, { m: "ribbon", b: 0 })))));
    }
    for (const [x, y, z] of LAMPS) k.at(x, y + 0.45, z, () => lantern(k, 0.24, { drop: 0.45, seg: 10 }));
    // Small lights wound through the leaves.
    for (const [a, b] of [[[-2.95, 4.3, 0.75], [0, 4.5, 2.65]], [[0, 4.5, 2.65], [2.95, 4.25, 0.75]], [[-2.3, 5.6, 0.9], [0.05, 6.1, 1.55]], [[0.05, 6.1, 1.55], [2.35, 5.5, 0.9]]] as [V3, V3][]) bulbs(k, slack(a, b, 0.22, 9), 0.05);
  },
};
