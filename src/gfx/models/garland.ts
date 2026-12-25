/** Red lanterns on a sagging rope, twelve units from post to post. The rope hangs from the height of the origin. */
import type { Model } from "@leeabc/engine/kit";
import { T } from "@leeabc/engine/kit";
import { PLAZA } from "./plaza.ts";

export const SPAN = 12;
const SAG = 1.15, on = (t: number) => [(t - 0.5) * SPAN, -SAG * 4 * t * (1 - t), 0] as const;
export const garland: Model = {
  scale: PLAZA.lantern!.scale,
  mats: { ...PLAZA.lantern!.mats, rope: { c: "#3a2a22", t: T.canvas, r: 0.9 } },
  build(k) {
    k.tube(Array.from({ length: 17 }, (_, i) => on(i / 16)), 0.022, { m: "rope", sides: 4 });
    for (let i = 0; i < 7; i++) k.at(...on((i + 0.5) / 7), () => PLAZA.lantern!.build(k));
  },
};
