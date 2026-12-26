/** 月老, who ties the threads, and his temple in the lanes where people meet. */
import type { Shrine } from "./shrine.ts";
import { DUCKS } from "./yue/ducks.ts";
import { elder } from "./yue/god.ts";
import { bridge, cherry, LANE, loom, tandem } from "./yue/lane.ts";
import { moonboat } from "./yue/ride.ts";
import { temple } from "./yue/temple.ts";

export const yue: Shrine = {
  god: elder, ride: moonboat, temple, guards: DUCKS, street: LANE, tree: cherry, aside: tandem, more: { bridge, loom },
  // The bridge leads into the lane on one side, on the other somebody has set up the wall of threads; trees flower behind the walls and further out.
  set: [{ mesh: "bridge", at: [-16.2, 0, 2.1], yaw: 0.22 }, { mesh: "loom", at: [15.4, 0, 1.3], yaw: -0.28 }, { mesh: "tree", at: [-11.4, 0, -8.4], yaw: 1.4, size: 1.35 }, { mesh: "tree", at: [11.4, 0, -8.4], yaw: 3.5, size: 1.35 }, { mesh: "tree", at: [-22, 0, 2.4], yaw: 0.6 }, { mesh: "tree", at: [21.2, 0, 2.2], yaw: 2.4 }],
  tone: { zenith: [1.25, 0.82, 1.4], horizon: [1.5, 0.78, 1.25], key: [1.08, 0.96, 1.03], stone: [1.12, 0.95, 1.08], ring: [1.15, 0.92, 1.05] },
};
