/** 大榕樹: the banyan that was there before the temple, before the village and, some say, before the fields. The temple stands under it as under an umbrella. */
import type { Kit, V3 } from "@leeabc/engine/kit";
import { flowing } from "../../prince.ts";
import { bulbs, lantern, slack } from "../../street.ts";

/** Where the great boughs run: from the fork of the old trunk outwards, over the roof, to where they end. */
const FORK: V3 = [-6.9, 5.6, -1.1];
const BOUGHS: readonly (readonly V3[])[] = [
  [[-5.6, 7.7, -0.9], [-2.6, 9.1, -0.6], [1.0, 9.7, -0.5], [4.4, 9.4, -0.3], [7.6, 8.7, 0.1]],
  [[-5.9, 7.6, -0.5], [-3.9, 9.0, 0.5], [-1.6, 9.5, 0.9], [1.6, 9.2, 1.0]],
  [[-7.6, 7.2, -0.5], [-8.4, 8.2, 0.3], [-9.3, 8.6, 0.5]],
  [[-7.2, 7.8, -1.2], [-6.6, 9.4, -0.8], [-5.4, 10.6, -0.3]],
  [[-7.9, 6.6, -0.2], [-8.9, 7.0, 0.7], [-9.5, 7.0, 1.0]],
];
/** Clumps of the crown: place, radius. The outline is a hill with a few knolls on it. */
const CROWN: readonly (readonly [number, number, number, number])[] = [
  [-8.5, 8.7, 0, 1.55], [-8.9, 7.5, 0.7, 1.05], [-7.0, 10.0, -0.2, 1.6], [-6.4, 8.9, 0.9, 1.25], [-4.9, 10.9, -0.2, 1.55], [-4.4, 9.5, 0.9, 1.3], [-2.7, 11.0, -0.3, 1.45], [-2.3, 9.9, 0.9, 1.25],
  [-0.6, 11.3, -0.2, 1.4], [0.1, 10.2, 0.9, 1.3], [1.7, 11.0, -0.3, 1.45], [2.5, 9.9, 0.8, 1.25], [4.0, 10.6, -0.2, 1.5], [4.9, 9.4, 0.8, 1.2], [6.2, 9.9, -0.2, 1.55], [7.2, 8.7, 0.7, 1.15], [8.4, 9.0, -0.1, 1.45], [8.9, 7.8, 0.5, 1.0],
];
/** Lanterns in the branches: where they are tied, and how large they are. Those of the temple sway with them. */
export const LAMPS: readonly (readonly [number, number, number, number])[] = [[-9.1, 6.9, 1.7, 0.4], [-5.5, 8.35, 1.9, 0.36], [-3.0, 8.75, 2.0, 0.42], [3.2, 8.75, 2.0, 0.4], [5.9, 8.2, 1.9, 0.44], [8.6, 7.2, 1.6, 0.36]];

/** A trunk of many stems that grew into one another, winding up from spreading roots. */
function stems(k: Kit, [x, y, z]: V3, foot: V3, n: number, r: number) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + k.jitter(0.25), wind = 0.7 + k.rand() * 0.6, thick = r * (0.36 + k.rand() * 0.16);
    k.tube(flowing(([[1.75, -0.04], [1.1, 0.05], [0.72, 0.2], [0.6, 0.48], [0.62, 0.78], [0.5, 1]] as const).map(([out, t]): V3 => {
      const b = a + t * wind;
      return [foot[0] + (x - foot[0]) * t + Math.cos(b) * out * r * (1 + k.jitter(0.1)), foot[1] + (y - foot[1]) * t, foot[2] + (z - foot[2]) * t + Math.sin(b) * out * r * 0.72 * (1 + k.jitter(0.1))];
    }), 2), thick, { m: "bark", sides: 8, r2: thick * 0.8 });
  }
}
/** 紅布條: broad bands of red cloth round a trunk, tied in front with a knot whose ends hang down. */
function girdle(k: Kit, [x, y, z]: V3, r: number) {
  k.at(x, y, z, () => {
    k.scale(1, 1, 0.76, () => { for (const [i, out] of [1, 1.02, 0.99].entries()) k.at(0, i * 0.26, 0, () => k.turn(i * 3 - 3, 0, 3 - i * 2, () => k.lathe([[r * out, 0], [r * out + 0.06, 0.08], [r * out + 0.06, 0.2], [r * out, 0.29]], 28, { m: "cloth" }))); });
    k.at(r * 0.2, 0.36, r * 0.8, () => {
      k.scale(1, 1, 0.6, () => k.ball(0.17, 10, { m: "cloth" }));
      k.pair(() => (k.at(0.3, 0.14, 0, () => k.turn(0, 0, 14, () => k.box(0.46, 0.28, 0.1, { m: "cloth", b: 0.045 }))), k.at(0.17, -0.95, 0.06, () => k.turn(0, 0, 9, () => k.box(0.2, 1.05, 0.035, { m: "cloth", b: 0.01 })))));
    });
  });
}

/** All of it but the lanterns. */
export function banyan(k: Kit) {
  stems(k, FORK, [-7.5, 0, -1.2], 12, 1.12);
  k.tube([[-7.5, 0, -1.2], [-7.3, 2.6, -1.2], FORK], 0.8, { m: "bark", sides: 12, r2: 0.62 });
  girdle(k, [-7.36, 1.75, -1.1], 1.36);
  for (const [i, way] of BOUGHS.entries()) k.tube(flowing([FORK, ...way], 3), i < 2 ? 0.52 : 0.4, { m: "bark", sides: 9, r2: 0.12, soft: true });
  // Where a root has reached the ground it has become a trunk itself: this one holds the far end of the great bough.
  stems(k, [7.0, 8.7, -0.7], [7.7, 0, -1.4], 7, 0.52);
  girdle(k, [7.58, 1.9, -1.27], 0.66);
  for (const [x, z, r] of [[-9.4, -0.6, 0.13], [-5.75, -2.3, 0.15], [9.2, -0.9, 0.12], [6.3, -2.4, 0.12]] as const) k.tube(flowing([[x * 0.985, 8.3, z * 0.6], [x + k.jitter(0.15), 5.6, z], [x + k.jitter(0.2), 2.8, z], [x, -0.05, z]], 3), r, { m: "bark", sides: 7, r2: r * 1.5 });
  // Beards of roots let down from every bough, short over the roof and long beside it.
  for (let i = 0; i < 96; i++) {
    const way = BOUGHS[i % 4]!, path = way[1 + (i % (way.length - 1))]!, next = way[i % (way.length - 1)]!, t = k.rand(), x = path[0] + (next[0] - path[0]) * t + k.jitter(0.5), y = path[1] + (next[1] - path[1]) * t, z = path[2] + (next[2] - path[2]) * t + k.jitter(0.5);
    const long = Math.abs(x) > 6 ? 1.6 + k.rand() * 3 : 0.7 + k.rand() * 0.9;
    k.tube([[x, y, z], [x + k.jitter(0.08), y - long * 0.55, z + k.jitter(0.08)], [x + k.jitter(0.14), Math.max(Math.abs(x) > 6 ? 2.6 : 7.7, y - long), z + k.jitter(0.12)]], 0.045, { m: "bark", sides: 4, r2: 0.014 });
  }
  for (const [i, [x, y, z, r]] of CROWN.entries()) k.at(x, y - r * 0.8, z, () => k.leaves(r, Math.round(r * r * 330), { m: i % 5 === 3 ? "young" : "leaf", size: 0.42, squash: 0.8 }));
  // What hangs lowest is lit from below by the lanterns.
  for (const [x, y, z] of LAMPS) for (const [dx, dy, r] of [[-0.55, 0.42, 0.5], [0.5, 0.55, 0.55]] as const) k.at(x + dx, y + dy - 0.35, z - 0.45, () => k.leaves(r, 90, { m: "young", size: 0.34, squash: 0.7 }));
  for (const [a, b, n] of [[[-9.7, 7.3, 1.5], [-5.9, 8.5, 2.1], 12], [[-5.9, 8.5, 2.1], [0, 9.0, 2.35], 17], [[0, 9.0, 2.35], [5.8, 8.4, 2.1], 17], [[5.8, 8.4, 2.1], [9.6, 7.5, 1.5], 12], [[-8.2, 9.9, 1.3], [-3.2, 11.1, 1.35], 13], [[-3.2, 11.1, 1.35], [2.6, 11.2, 1.3], 14], [[2.6, 11.2, 1.3], [8.4, 9.8, 1.3], 14]] as const) bulbs(k, slack(a, b, 0.3, n), 0.06);
  // Wishes on strips of red.
  for (let i = 0; i < 22; i++) {
    const x = (i % 2 ? 1 : -1) * (5.6 + k.rand() * 3.9), y = 7.0 - (Math.abs(x) - 5.6) * 0.18 + k.jitter(0.3), long = 0.6 + k.rand() * 0.5;
    k.at(x, y - long, 0.95 + k.jitter(0.45), () => k.turn(k.jitter(6), k.jitter(40), k.jitter(5), () => (k.box(0.13, long, 0.02, { m: "red", b: 0 }), k.at(0, long, 0, () => k.box(0.03, 1.5, 0.02, { m: "red", b: 0 })))));
  }
}
/** One of the lanterns, from the place it is tied to. */
export const lamp = (k: Kit, [x, y, z, r]: (typeof LAMPS)[number]) => k.at(x, y, z, () => lantern(k, r, { drop: 0.35, seg: 14, ribs: "crimson" }));
