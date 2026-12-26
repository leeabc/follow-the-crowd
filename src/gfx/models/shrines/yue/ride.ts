/** 月舟: the new moon he sails in, with a cloud about it that is as pink as the sky before sunrise. */
import type { Model, V3 } from "@leeabc/engine/kit";
import { blob, GOLD, shine, toy } from "../../chibi.ts";
import { heart } from "../../folk/dear.ts";
import { flowing } from "../../prince.ts";
import { crescent } from "./charms.ts";

/** Puffs of the cloud: place, half their width, and their stuff. */
const PUFFS: [number, number, number, number, string][] = [
  [0, -0.26, 0.12, 0.2, "cloud"], [-0.26, -0.21, 0.15, 0.165, "blush"], [0.27, -0.22, 0.14, 0.17, "cloud"], [-0.47, -0.14, 0.1, 0.135, "cloud"], [0.48, -0.14, 0.1, 0.13, "blush"], [-0.62, -0.055, 0.04, 0.085, "blush"], [0.63, -0.06, 0.04, 0.085, "cloud"],
  [0.02, -0.25, -0.15, 0.2, "blush"], [-0.27, -0.2, -0.15, 0.165, "cloud"], [0.28, -0.2, -0.15, 0.165, "blush"], [-0.49, -0.12, -0.1, 0.125, "blush"], [0.5, -0.12, -0.1, 0.125, "cloud"],
  [0.15, -0.36, 0.05, 0.155, "blush"], [-0.14, -0.37, 0.04, 0.16, "cloud"], [0.01, -0.46, 0, 0.12, "blush"], [-0.36, -0.28, 0.03, 0.12, "cloud"], [0.38, -0.28, 0.03, 0.12, "cloud"],
];
export const moonboat: Model = {
  mats: { moon: shine("#ffdc86", 1.2), rim: shine("#fff3cf", 1.7), cloud: toy("#ffdce6", 0.7), blush: toy("#ffb0cb", 0.7), thread: shine("#ff2236", 1.25), ruby: toy("#ee1238", 0.12), gold: GOLD },
  loose: true,
  scale: 1.5,
  build(k) {
    k.at(0, 0.605, 0, () => {
      crescent(k, 0.745, 0.142, "moon", { span: 68, deep: 1.25, sides: 16, n: 18 });
      // A line of brighter light along the edge that is turned to the viewer.
      k.at(0, 0, 0.168, () => k.pair(() => k.tube(Array.from({ length: 15 }, (_, i): V3 => { const t = i / 14, a = (t * 61 * Math.PI) / 180; return [Math.sin(a) * 0.752, -Math.cos(a) * 0.752, -0.15 * t * t]; }), 0.0115, { m: "rim", sides: 5, r2: 0.004, soft: true })));
    });
    for (const [x, y, z, r, m] of PUFFS) blob(k, [x, y, z], [r, r * 0.9, r], m, 14);
    // Threads trail from it, each to somebody; stars of gold ride along.
    for (const [way, size] of [[[[-0.4, -0.2, -0.1], [-0.52, -0.32, -0.2], [-0.42, -0.44, -0.24], [-0.56, -0.5, -0.28]], 0.075], [[[0.38, -0.22, -0.12], [0.5, -0.3, -0.22], [0.46, -0.42, -0.26], [0.62, -0.47, -0.3]], 0.085], [[[0.16, -0.4, 0.08], [0.24, -0.48, 0.12], [0.34, -0.45, 0.14]], 0.06], [[[-0.14, -0.42, 0.08], [-0.24, -0.49, 0.12], [-0.33, -0.44, 0.14]], 0.05]] as [V3[], number][]) {
      k.tube(flowing(way, 5), 0.0095, { m: "thread", sides: 5 });
      k.at(...way.at(-1)!, () => k.turn(0, 0, way[0]![0] < 0 ? 24 : -24, () => k.at(0, -size * 0.45, 0, () => k.scale(size, size, size, () => heart(k, "ruby", 10)))));
    }
    k.pair(() => blob(k, [0.692, 0.327, 0], [0.021, 0.021, 0.021], "gold", 10));
  },
};
