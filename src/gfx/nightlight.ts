/** The light of a festival night, from the last glow in the sky to the small hours, and what trouble makes of it. */
import type { Light } from "@leeabc/engine";
import { norm, rgb } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";
import type { TroubleId } from "../content.ts";

type Tone = Omit<Light, "zenith" | "horizon" | "nadir"> & { zenith: string; horizon: string; nadir: string };
const L = (o: Tone): Light => ({ ...o, zenith: rgb(o.zenith), horizon: rgb(o.horizon), nadir: rgb(o.nadir) });
const DUSK = L({
  zenith: "#24387e", horizon: "#b0647c", nadir: "#1c1832", glare: [0.3, 0.15, 0.1], cloudLit: [0.42, 0.24, 0.3], cloudDark: [0.09, 0.08, 0.17],
  key: [2.7, 2.15, 1.95], up: [0.24, 0.25, 0.5], down: [0.13, 0.09, 0.12], fill: [0.42, 0.34, 0.38], low: 0.8, stars: 0.45, sun: 0, moon: 0.8, mist: 0.016, gain: 1.04, hi: [1.04, 1, 0.96], lo: [0.96, 0.96, 1.1],
});
const NIGHT = L({
  zenith: "#0a1238", horizon: "#3d3268", nadir: "#0d0c1e", glare: [0.06, 0.07, 0.12], cloudLit: [0.2, 0.2, 0.34], cloudDark: [0.03, 0.03, 0.07],
  key: [3.1, 2.8, 3.0], up: [0.27, 0.29, 0.55], down: [0.1, 0.09, 0.14], fill: [0.46, 0.4, 0.48], low: 0.6, stars: 1, sun: 0, moon: 1, mist: 0.02, gain: 1.12, hi: [1.04, 1, 0.95], lo: [0.92, 0.95, 1.14],
});
/** Main light from the lamps on their masts, in front and to the right. */
export const KEY: P3 = norm([0.42, 0.78, 0.48]);

const mix = (a: Light, b: Light, k: number): Light => {
  const o = {} as Record<string, number | P3>;
  for (const f of Object.keys(a) as (keyof Light)[]) {
    const x = a[f], y = b[f];
    o[f] = typeof x === "number" ? x + ((y as number) - x) * k : (x.map((v, i) => v + ((y as P3)[i]! - v) * k) as P3);
  }
  return o as unknown as Light;
};
const by = (c: P3, k: P3): P3 => [c[0] * k[0], c[1] * k[1], c[2] * k[2]];
/** How much is left of lamps and sky, and how thick the air is, on a night with trouble. */
const WEATHER: Record<TroubleId, { key: P3; sky: P3; mist: number }> = {
  rain: { key: [0.6, 0.68, 0.82], sky: [0.75, 0.8, 0.95], mist: 0.022 },
  dark: { key: [0.34, 0.4, 0.58], sky: [0.75, 0.82, 1.1], mist: 0 },
  patrol: { key: [0.85, 0.85, 1.05], sky: [0.9, 0.9, 1.1], mist: 0.006 },
  duel: { key: [1, 0.86, 1.02], sky: [1, 0.8, 1.05], mist: 0.006 },
  cold: { key: [0.72, 0.86, 1.12], sky: [0.8, 0.95, 1.2], mist: 0.016 },
  curfew: { key: [0.62, 0.55, 0.62], sky: [0.8, 0.7, 0.85], mist: 0.004 },
};
/** `hour` runs from 0 at dusk to 1 deep in the night; `set` is how far trouble has set in; `party` warms everything. */
export function lightAt(hour: number, trouble: TroubleId | null, set: number, party: number): Light {
  const l = mix(DUSK, NIGHT, hour), glad: P3 = [1 + 0.16 * party, 1 + 0.03 * party, 1 + 0.1 * party];
  l.up = by(l.up, glad);
  if (!trouble) return l;
  const w = WEATHER[trouble], part = (c: P3): P3 => [1 + (c[0] - 1) * set, 1 + (c[1] - 1) * set, 1 + (c[2] - 1) * set], key = part(w.key), sky = part(w.sky);
  return { ...l, key: by(l.key, key), up: by(l.up, sky), fill: by(l.fill, key), zenith: by(l.zenith, sky), horizon: by(l.horizon, sky), mist: l.mist + w.mist * set };
}
