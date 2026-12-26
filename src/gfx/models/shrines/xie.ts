/** 七爺 and 八爺, who walk the streets at night, and the temple they set out from. */
import type { Shrine } from "./shrine.ts";
import { fan, xie as god } from "./xie/gods.ts";
import { cloud } from "./xie/ride.ts";
import { keepers } from "./xie/statues.ts";
import { more, rickshaw, street, willow } from "./xie/street.ts";
import { temple } from "./xie/temple.ts";

export const xie: Shrine = {
  god, mate: fan, ride: cloud, temple, guards: keepers, street, tree: willow, aside: rickshaw, more,
  set: [{ mesh: "mast", at: [-6.1, 0, 0.6], yaw: 0.12 }, { mesh: "mast", at: [6.1, 0, 0.6], yaw: -0.12 }, { mesh: "furnace", at: [10.3, 0, 0.5], yaw: -0.2 }],
  // Indigo and moonlight, with a wisp of green over the roofs. Lamps stay bright, so that everybody finds his way home.
  tone: { zenith: [0.5, 0.72, 1.3], horizon: [0.5, 0.86, 1.12], key: [0.9, 0.97, 1.12], stone: [0.8, 0.94, 1.12], ring: [0.72, 0.88, 1.2] },
};
