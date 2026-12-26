/** 鴛鴦: where there is one the other is not far. Porcelain ducks on plinths of lotus, and small ones for the ridges of roofs. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V3 } from "@leeabc/engine/kit";
import { blob, toy } from "../../chibi.ts";
import { heart } from "../../folk/dear.ts";
import { flowing } from "../../prince.ts";
import { paints } from "../../street.ts";

/** Names of the glazes on a duck. */
export interface Glaze { body: string; side: string; breast: string; crown: string; cheek: string; sail: string; pale: string; bill: string; eye: string }
/** One of them, about one unit long, swimming towards +z on y = 0. A drake wears his crest, his whiskers and two sails; his wife is content with a curl. */
export function duck(k: Kit, drake: boolean, g: Glaze, seg = 14) {
  // From below a roof nobody can tell its whiskers.
  const near = seg > 10, n = near ? 3 : 2, sides = near ? 8 : 5;
  blob(k, [0, 0.3, -0.06], [0.31, 0.27, 0.45], g.body, seg);
  blob(k, [0, 0.33, 0.2], [0.27, 0.27, 0.27], g.breast, seg);
  for (const [i, x] of [-0.1, 0, 0.1].entries()) k.tube(flowing([[x * 0.6, 0.36, -0.36], [x, 0.44, -0.52], [x * 1.3, 0.56 + (i % 2) * 0.05, -0.6]], n), 0.075, { m: i % 2 ? g.pale : g.body, sides, r2: 0.03, soft: true });
  k.pair(() => {
    // A folded wing in three rows, the lowest the longest.
    for (const [i, m] of [g.side, g.pale, g.crown].entries()) k.at(0.235 + i * 0.012, 0.31 + i * 0.075, -0.06 - i * 0.03, () => k.turn(-6, 7, -10, () => blob(k, [0, 0, 0], [0.095 - i * 0.012, 0.115 - i * 0.02, 0.34 - i * 0.05], m, seg - 2)));
    if (drake) {
      if (near) for (const y of [0.0, 0.085]) k.tube(flowing([[0.1, 0.2 + y * 0.2, 0.41 - y * 0.2], [0.215, 0.29 + y, 0.33 - y * 0.4], [0.235, 0.42 + y, 0.2 - y * 0.6]], 3), 0.022, { m: g.pale, sides: 6, r2: 0.012, soft: true });
      // The sails: every feather broad and curled at its end.
      for (let i = 0; i < n + 1; i++) k.at(0.16 + i * 0.012, 0.42, -0.12 - i * 0.055, () => k.turn(14 - i * 13, 14, -9, () => k.scale(0.3, 1, 1, () => k.lathe([[0.03, 0], [0.085, 0.13], [0.1, 0.24 + i * 0.02], [0.062, 0.33 + i * 0.03], [0, 0.36 + i * 0.03]], sides, { m: i % 3 === 2 ? g.pale : g.sail }))));
    }
  });
  k.at(0, 0.78, 0.27, () => {
    k.tube([[0, -0.36, -0.06], [0, -0.16, -0.02]], 0.17, { m: drake ? g.cheek : g.body, sides: seg });
    blob(k, [0, 0, 0], [0.255, 0.235, 0.245], drake ? g.pale : g.body, near ? seg + 4 : seg);
    k.scale(1.25, 0.62, 1, () => blob(k, [0, -0.09, 0.26], [0.062, 0.058, 0.1], g.bill, seg - 2));
    k.pair(() => {
      if (near && !drake) k.at(0.172, 0.035, 0.16, () => k.turn(0, 46, 0, () => k.turn(90, 0, 0, () => k.hoop(0.063, 0.0135, { m: g.pale, seg: 16, sides: 5 }))));
      k.at(0.172, 0.035, 0.162, () => (blob(k, [0, 0, 0], [0.05, 0.062, 0.05], g.eye, near ? 12 : 6), near && blob(k, [0.02, 0.028, 0.036], [0.0165, 0.0185, 0.0165], g.pale, 8)));
      if (drake) for (let i = 0; i < (near ? 5 : 2); i++) k.tube(flowing([[0.19, -0.06 - i * 0.012, 0.12 - i * 0.035], [0.25, -0.13 - i * 0.018, 0.04 - i * 0.05], [0.235, -0.24 - i * 0.012, -0.05 - i * 0.045]], 2), 0.043, { m: g.cheek, sides: near ? 6 : 4, r2: 0.012, soft: true });
    });
    if (drake) {
      for (const [x, m, up] of [[0, g.crown, 0.035], [0.085, g.sail, 0.012], [-0.085, g.sail, 0.012]] as const) k.tube(flowing([[x * 0.6, 0.12, 0.2], [x, 0.215 + up, 0.05], [x * 1.1, 0.19 + up, -0.16], [x * 0.9, 0.05, -0.33], [x * 0.7, -0.1, -0.4]], n), 0.082, { m, sides, r2: 0.03, soft: true });
    } else k.tube(flowing([[0, 0.2, 0.06], [0, 0.23, -0.12], [0, 0.12, -0.27], [0, 0.14, -0.35]], n), 0.07, { m: g.side, sides, r2: 0.016, soft: true });
  });
}

const PLINTH: Record<string, Mat> = {
  ...paints("granite", "carved", "gold"), petal: { c: "#ff9dbb", t: T.marble, r: 0.3, s: 0.1 }, tip: { c: "#ffd6e2", t: T.marble, r: 0.3, s: 0.1 }, thread: { c: "#ff2236", t: T.glow, r: 0.3, g: 1.2 }, ruby: toy("#ee1238", 0.12), eye: toy("#1c0e14", 0.08), pale: toy("#fff6ea", 0.3), bill: toy("#ff5a4a", 0.3),
};
/** He or she on a lotus, with one end of the thread about the neck; the other end hangs where the other can see it. */
function guard(k: Kit, drake: boolean) {
  k.lathe([[0.66, 0], [0.66, 0.1], [0.56, 0.16], [0.56, 0.3], [0.62, 0.36], [0, 0.36]], 8, { m: "granite", from: 22.5 });
  k.around(8, 0.53, () => k.at(0, 0.19, 0, () => k.box(0.24, 0.085, 0.05, { m: "carved", b: 0.02 })), 0);
  k.at(0, 0.36, 0, () => {
    for (const [n, r, tall, lean, from, m] of [[12, 0.4, 0.3, 58, 0, "petal"], [12, 0.36, 0.34, 34, 15, "tip"]] as const) k.around(n, r, () => k.at(0, 0.02, 0, () => k.turn(lean, 0, 0, () => k.scale(0.13, tall, 0.05, () => k.lathe([[0.35, 0], [0.85, 0.3], [1, 0.52], [0.72, 0.8], [0, 1]], 8, { m })))), from);
    k.lathe([[0.36, 0], [0.46, 0.18], [0.43, 0.24], [0, 0.245]], 24, { m: "gold" });
  });
  k.at(0, 0.56, -0.02, () => k.turn(0, 22, 0, () => k.scale(1.08, 1.08, 1.08, () => {
    duck(k, drake, { body: "body", side: "side", breast: "breast", crown: "crown", cheek: "cheek", sail: "sail", pale: "pale", bill: "bill", eye: "eye" }, 16);
    k.at(0, 0.51, 0.235, () => k.turn(14, 0, 0, () => k.hoop(0.205, 0.024, { m: "thread", seg: 24, sides: 6 })));
    k.at(0, 0.34, 0.49, () => k.turn(-12, 0, 0, () => k.scale(0.14, 0.14, 0.12, () => heart(k, "ruby", 14))));
    k.tube(flowing([[0.18, 0.5, 0.33], [0.34, 0.3, 0.42], [0.5, 0.14, 0.3], [0.56, -0.12, 0.34], [0.5, -0.34, 0.3]].map(([x, y, z]): V3 => [x!, y!, z!]), 4), 0.014, { m: "thread", sides: 5 });
  })));
}
export const DUCKS: readonly [Model, Model] = [
  { scale: 1.5, mats: { ...PLINTH, body: toy("#8a4a34", 0.3), side: toy("#e9b45c", 0.3), breast: toy("#6a3a9c", 0.25), crown: toy("#1f9a7c", 0.2), cheek: toy("#f08a35", 0.35), sail: toy("#ff8f2e", 0.3) }, build: (k) => guard(k, true) },
  { scale: 1.5, mats: { ...PLINTH, body: toy("#c79a86", 0.35), side: toy("#a87864", 0.35), breast: toy("#e6c2ae", 0.35), crown: toy("#4a86c8", 0.25) }, build: (k) => void k.scale(-1, 1, 1, () => guard(k, false)) },
];
