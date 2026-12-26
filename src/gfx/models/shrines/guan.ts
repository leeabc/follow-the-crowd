/** 關公, who keeps his word, and his temple on the hill. */
import { lord } from "./guan/god.ts";
import { ride } from "./guan/ride.ts";
import { street } from "./guan/street.ts";
import { temple } from "./guan/temple.ts";
import { guards, more, pine, rack } from "./guan/yard.ts";
import type { Shrine } from "./shrine.ts";

export const guan: Shrine = {
  god: lord, ride, temple, guards, street, tree: pine, aside: rack, more,
  set: [
    { mesh: "banner", at: [-10.5, 0, -0.6], yaw: 0.12 }, { mesh: "banner", at: [10.5, 0, -0.6], yaw: -0.12 }, { mesh: "kettle", at: [7.9, 0, 0.8], yaw: -0.3 },
    { mesh: "lamp", at: [-6.3, 0, 0.8] }, { mesh: "lamp", at: [-2.75, 0, 1.1] }, { mesh: "lamp", at: [2.75, 0, 1.1] }, { mesh: "lamp", at: [6.3, 0, 0.8] },
  ],
  // Red and gold, as if behind the hill the sun had only just gone down.
  tone: { zenith: [1.2, 0.86, 0.8], horizon: [1.5, 0.92, 0.66], key: [1.08, 0.98, 0.86], stone: [1.14, 1.0, 0.86], ring: [1.16, 0.96, 0.84] },
};
