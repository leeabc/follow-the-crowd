/** Where everything stands around the crowd, whichever temple it is. The square grows with the crowd, and all of it moves outwards. */
import { MAX_PARTS } from "@leeabc/engine";
import { about, ident, trs } from "@leeabc/engine/math";
import type { M4, P3 } from "@leeabc/engine/math";
import type { GodId } from "../content.ts";
import { MODELS } from "../gfx/models.ts";
import { SHRINES } from "../gfx/models/shrines/index.ts";
import type { Extra } from "./people.ts";

export interface Prop {
  mesh: string; model: M4; x: number; z: number;
  /** Matrices of what turns or swings, by the clock. */
  move?: (time: number) => Float32Array;
  /** Share of the lamps' light it has. */
  dim?: number;
  smoke?: { at: P3; rate: number; c: P3 };
}
/** Matrices for whatever turns or swings on a model, the still part first; one place in memory for each model is enough. */
export function idling(mesh: string): Prop["move"] {
  const parts = Object.values(MODELS[mesh]?.parts ?? {});
  if (!parts.length) return undefined;
  const out = new Float32Array(MAX_PARTS * 16);
  for (let i = 0; i < MAX_PARTS; i++) out.set(ident(), i * 16);
  return (time) => {
    parts.forEach(({ at, axis = [0, 0, 1], spin = 0, swing = 0 }, i) => {
      const a = time * spin * Math.PI * 2 + swing * 0.16 * Math.sin(time * 1.7 + i * 1.9);
      out.set(about(trs([0, 0, 0], [axis[0] * a, axis[1] * a, axis[2] * a]), at), (i + 1) * 16);
    });
    return out;
  };
}
/** A pool of light on the ground. */
export interface Lamp { x: number; z: number; r: number; c: P3 }
const WARM: P3 = [2.6, 1.2, 0.38], RED: P3 = [2.6, 0.5, 0.18], WHITE: P3 = [1.9, 1.65, 1.3];

export function layout([a, b]: readonly [number, number], tall: boolean, god: GodId): { props: Prop[]; lamps: Lamp[]; extras: Extra[] } {
  const props: Prop[] = [], lamps: Lamp[] = [], extras: Extra[] = [], back = -b - 6;
  const put = (mesh: string, x: number, z: number, yaw = 0, y = 0, more: Partial<Prop> = {}) => props.push({ mesh, x, z, model: trs([x, y, z], [0, yaw, 0]), move: idling(mesh), ...more });
  /** A place around the crowd: angle from the right-hand side towards the viewer, and how far outside. */
  const round = (deg: number, out: number): [number, number] => [Math.cos((deg * Math.PI) / 180) * (a + out), Math.sin((deg * Math.PI) / 180) * (b + out)];
  /** What this temple has of its own, and what stands there elsewhere. */
  const own = (mesh: string, else_: string) => (MODELS[mesh] ? mesh : else_), shrine = SHRINES[god], front = back - 0.5;
  put(`temple ${god}`, 0, back - 4);
  for (const { mesh, at, yaw, size } of shrine.set ?? []) props.push({ mesh: `${mesh} ${god}`, x: at[0], z: front + at[2], model: trs([at[0], at[1], front + at[2]], [0, yaw ?? 0, 0], size), move: idling(`${mesh} ${god}`) });
  for (const s of [-1, 1]) {
    put(s < 0 ? own(`guard ${god} 1`, "lion") : own(`guard ${god} 2`, "lionLeft"), s * 4.4, back + 0.6);
    lamps.push({ x: s * 6, z: back - 1.2, r: 3.8, c: RED });
  }
  put("burner", 0, back + 1.6, 0, 0, { smoke: { at: [0, 1.9, 0], rate: 3, c: [0.62, 0.58, 0.62] } });
  lamps.push({ x: 0, z: back + 0.5, r: 4.6, c: WARM });
  // Stalls stand along the sides, with their keepers behind them, and look in on the crowd.
  const stalls: [string, number, number][] = tall ? [["stallA", 214, 2.6], ["stallB", 326, 2.6]] : [["stallA", 207, 2.7], ["stallB", 183, 2.7], ["stallC", 333, 2.7], ["stallD", 357, 2.7], ["stallE", 159, 2.8]];
  for (const [i, [mesh, deg, out]] of stalls.entries()) {
    const [x, z] = round(deg, out), yaw = Math.atan2(-x * 0.8, -z * 0.5 + 5), back_ = 0.75;
    put(mesh, x, z, yaw, 0, mesh === "stallB" ? { smoke: { at: [0, 1.5, 0], rate: 5, c: [0.7, 0.66, 0.6] } } : {});
    lamps.push({ x: x + Math.sin(yaw) * 1.4, z: z + Math.cos(yaw) * 1.4, r: 2.6, c: mesh === "stallD" ? WHITE : WARM });
    extras.push({ who: "vendor", x: x - Math.sin(yaw) * back_, z: z - Math.cos(yaw) * back_, face: yaw });
    // Whoever has bought something stays beside the stall to eat it and to watch.
    for (const s of i % 2 ? [-1] : [-1, 1]) extras.push({ who: "guest", x: x + Math.sin(yaw) * 0.45 + s * 1.75 * Math.cos(yaw), z: z + Math.cos(yaw) * 0.45 - s * 1.75 * Math.sin(yaw), face: yaw - s * 0.3 });
  }
  // Masts at the four corners carry the ropes of lanterns.
  const mast = tall ? { x: a + 1.4, z: b * 0.62 } : { x: a * 0.86 + 1.6, z: b * 0.74 + 1 };
  for (const x of [-mast.x, mast.x]) for (const z of [-mast.z, mast.z]) {
    put("pole", x, z);
    lamps.push({ x, z, r: 3.2, c: WARM });
  }
  for (const s of [-1, 1]) {
    const from: P3 = [s * mast.x, 4.7, -mast.z], to: P3 = [s * 5.2, 6.4, back - 1.5], dx = to[0] - from[0], dz = to[2] - from[2], long = Math.hypot(dx, dz);
    props.push({ mesh: "garland", x: 0, z: 0, model: trs([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], [0, -Math.atan2(dz, dx), Math.atan2(to[1] - from[1], long)], [long / 12, 1, 1]) });
  }
  const street = back - 3.5, houses = ["houseA", "houseB", "houseC"].map((mesh, i) => own(`street ${god} ${i + 1}`, mesh));
  houses.forEach((mesh, i) => {
    put(mesh, -12.8 - i * 5.05, street + i * 0.9, 0.12 + i * 0.05);
    put(houses[(i + 2) % 3]!, 12.8 + i * 5.05, street + i * 0.9, -0.12 - i * 0.05);
  });
  if (!tall) {
    const [bx, bz] = round(28, 3.4);
    put(own(`tree ${god}`, "banyan"), bx, bz, 0.4);
    lamps.push({ x: bx, z: bz, r: 2.6, c: [0.5, 0.75, 0.4] });
    const [sx, sz] = round(146, 2.8), aside = own(`aside ${god}`, "scooter");
    for (let i = 0; i < 3; i++) put(aside, sx - i * 0.15, sz + i * 1.05, 1.2);
  }
  put("drum", tall ? -a * 0.62 : -7.4, back + 0.8, 0.35);
  extras.push({ who: "cat", x: a + 1.4, z: b * 0.3, face: 0, roam: 1.3 }, { who: "dog", x: -a - 1.4, z: b * 0.4, face: 0, roam: 1.5 }, { who: "cat", x: 2, z: back + 2.6, face: 0, roam: 1.7 });
  return { props, lamps, extras };
}
