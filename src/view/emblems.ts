/** How the acts look on their cards, and what they need to be drawn. */
import type { P3 } from "@leeabc/engine/math";
import type { MoveId } from "../content.ts";

/** What a card shows of an act: something from its props, or the Prince himself. `turn` is how it stands. */
export const EMBLEMS: Record<MoveId, { mesh?: string; model?: { at: P3; turn: P3; size: number }[]; prince?: { dance: "slam" | "tuck" | "ride" | "float" | "summon"; x: number; y: number; yaw: number }[]; tall: number; mid: number }> = {
  stomp: { prince: [{ dance: "float", x: 0, y: 0, yaw: 0.35 }], tall: 1.42, mid: 0.62 },
  crackers: { mesh: "crackers", model: [-0.55, 0, 0.55].flatMap((x) => [-0.5, 0.5].map((y) => ({ at: [x + y * 0.14, y, 0], turn: [1.1, 0, Math.PI / 2 - 0.14], size: 1.05 }))), tall: 1.75, mid: 0 },
  rockets: { mesh: "rocket", model: [[-0.42, 0, 0.32], [0, 0.16, 0], [0.42, 0, -0.32]].map(([x, y, r]) => ({ at: [x!, y! - 0.55, 0], turn: [0, 0.3, r!], size: 1 })), tall: 1.5, mid: 0.05 },
  drum: { mesh: "taiko", model: [{ at: [0, 0, 0], turn: [0.32, 0, 0], size: 1 }], tall: 2.5, mid: 0.82 },
  hops: { prince: [{ dance: "tuck", x: 0, y: 0.1, yaw: -0.5 }], tall: 1.3, mid: 0.6 },
  wheel: { mesh: "wheel", model: [{ at: [0, 0, 0], turn: [1.15, 0, 0.2], size: 1 }], tall: 0.86, mid: 0 },
  lion: { mesh: "lionDance", model: [{ at: [0, 0, -0.6], turn: [0, 0.42, 0], size: 1 }], tall: 2, mid: 0.98 },
  dragon: { mesh: "dragonHead", model: [{ at: [0, 0, -0.6], turn: [0.12, 0.55, 0], size: 1 }], tall: 2.1, mid: 0.08 },
  palanquin: { mesh: "palanquin", model: [{ at: [0, 0, 0], turn: [0, -0.75, 0], size: 1 }], tall: 2.7, mid: 1.08 },
  bass: { mesh: "speaker", model: [{ at: [0, 0, 0], turn: [0, 0.35, 0], size: 1 }], tall: 2.9, mid: 1.32 },
  twin: { prince: [{ dance: "float", x: -0.42, y: 0, yaw: 0.5 }, { dance: "float", x: 0.42, y: 0, yaw: -0.5 }], tall: 1.6, mid: 0.6 },
  lantern: { mesh: "skyLantern", model: [{ at: [0, 0, 0], turn: [0, 0.2, 0.08], size: 1 }], tall: 1.5, mid: 0.64 },
  thread: { mesh: "spool", model: [{ at: [0, 0, 0], turn: [0.2, 0.4, 0], size: 1 }], tall: 1.3, mid: 0.5 },
};
/** Everything an act may bring along, for the loading screen. */
export const LENT = ["crackers", "rocket", "taiko", "wheel", "lionDance", "dragonHead", "dragonBody", "dragonTail", "palanquin", "speaker", "skyLantern", "spool"] as const;
