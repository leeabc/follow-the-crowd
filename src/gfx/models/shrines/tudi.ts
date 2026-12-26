/** 土地公, who knows every field, and his small temple under the great tree. */
import type { Shrine } from "./shrine.ts";
import { cart, garden, mill, stack, terrace } from "./tudi/fields.ts";
import { god } from "./tudi/god.ts";
import { temple } from "./tudi/temple.ts";
import { guards, ride } from "./tudi/tiger.ts";
import { barn, farm, shop } from "./tudi/village.ts";

export const tudi: Shrine = {
  god, ride, temple, guards, street: [farm, barn, shop], tree: garden, aside: cart, more: { terrace, stack, mill },
  // Behind the lane the hills begin, with the wheel at the foot of one and straw at the foot of the other.
  set: [
    { mesh: "terrace", at: [-17.5, 0, -3.5], yaw: 0.2 }, { mesh: "terrace", at: [17.5, 0, -3.5], yaw: -0.2 }, { mesh: "terrace", at: [-30, 0, -7], yaw: 0.4, size: 1.35 }, { mesh: "terrace", at: [30, 0, -7], yaw: -0.4, size: 1.35 },
    { mesh: "mill", at: [-10.6, 0, -4.6], yaw: 0.15 }, { mesh: "mill", at: [11.4, 0, -4.8], yaw: -0.1 },
    { mesh: "stack", at: [-10.1, 0, 2.6] }, { mesh: "stack", at: [10.2, 0, 2.8], yaw: 1.2, size: 0.85 },
  ],
  // A clear night in the country: blue-green overhead, lamps like ripe rice, and packed earth instead of slabs.
  tone: { zenith: [0.25, 1.9, 1.05], horizon: [0.28, 2.1, 1.15], key: [1.04, 1, 0.88], stone: [1.28, 1.1, 0.8], ring: [1.08, 1.04, 0.84] },
};
