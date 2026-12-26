/** 媽祖, who looks after everybody at sea, and her temple by the harbour. */
import { goddess, wave } from "./mazu/goddess.ts";
import { guards } from "./mazu/guards.ts";
import { boat, lighthouse, sampan, street } from "./mazu/harbour.ts";
import { temple } from "./mazu/temple.ts";
import type { Shrine } from "./shrine.ts";

export const mazu: Shrine = {
  god: goddess, ride: wave, temple, guards, street, tree: lighthouse, aside: sampan,
  more: { boat },
  // The fleet lies behind the houses, so that its masts and lamps stand over their roofs.
  set: [{ mesh: "boat", at: [-15.5, 0, -4.6], yaw: 0.1 }, { mesh: "boat", at: [16.5, 0, -5.2], yaw: Math.PI - 0.14 }, { mesh: "boat", at: [-22.5, 0, -7.6], yaw: -0.2, size: 0.9 }, { mesh: "boat", at: [23, 0, -7.8], yaw: 0.25, size: 0.92 }],
  tone: { zenith: [0.35, 1.45, 1.25], horizon: [0.32, 1.6, 1.3], key: [0.96, 1.02, 1.04], stone: [0.86, 1.02, 1.08], ring: [0.8, 1.05, 1.12], sea: 1 },
};
