/** Small things that turn up everywhere about 月老: hearts tied of thread, crescents, and clouds. */
import type { Kit, V3 } from "@leeabc/engine/kit";
import { blob } from "../../chibi.ts";

/** A thread laid as a heart about the origin, `size` to either side: it begins and ends at the tip. */
export const heartLine = (size: number, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => {
  const t = Math.PI + (i / n) * Math.PI * 2;
  return [size * Math.sin(t) ** 3, (size / 16) * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 0];
});
/** A new moon that lies on its back like a boat: its spine bends round the origin at a distance of `R`, `r` thick in the middle, each horn `span` degrees up from the foot. */
export const crescent = (k: Kit, R: number, r: number, m: string, { span = 125, deep = 0.7, sides = 10, n = 14 } = {}) => k.scale(1, 1, deep, () => k.pair(() => k.tube(Array.from({ length: n + 1 }, (_, i): V3 => {
  const a = ((i / n) * span * Math.PI) / 180;
  return [Math.sin(a) * R, -Math.cos(a) * R, 0];
}), r, { m, sides, r2: r * 0.08, soft: true })));
/** A cloud as it is embroidered: three humps on a flat foot, `w` to either side. */
export function cloud(k: Kit, w: number, m: string, deep = 0.3, seg = 10) {
  blob(k, [0, w * 0.34, 0], [w * 0.52, w * 0.5, w * deep * 1.15], m, seg);
  blob(k, [w * 0.55, w * 0.16, 0], [w * 0.45, w * 0.34, w * deep], m, seg);
  blob(k, [-w * 0.58, w * 0.14, 0], [w * 0.42, w * 0.31, w * deep], m, seg);
}
