/** Everything remembered between visits. */
import type { GodId, Kind, SecretId } from "./content.ts";
import { revive } from "./rules.ts";
import type { State } from "./rules.ts";

export interface Save {
  /** Best run: nights stood and heat made. */
  bestNight: number;
  bestHeat: number;
  /** Highest difficulty available, and the one picked last. */
  open: number;
  rank: number;
  secrets: SecretId[];
  /** Kinds of people seen, and tips already given. */
  met: Kind[];
  tips: string[];
  sfx: boolean;
  music: boolean;
  fast: boolean;
  calm: boolean;
  /** Whoever danced ahead last time, and all who ever have. */
  god: GodId;
  led: GodId[];
  run: State | null;
  runDaily: string | null;
  /** The procession, which goes on for ever, and most temples one of them has been to. */
  tour: State | null;
  stops: number;
  daily: { date: string; night: number; heat: number; won: boolean } | null;
}

const KEY = "crowd.v2";
const fresh: Save = { bestNight: 0, bestHeat: 0, open: 0, rank: 0, secrets: [], met: [], tips: [], sfx: true, music: true, fast: false, calm: false, god: "nezha", led: [], run: null, runDaily: null, tour: null, stops: 0, daily: null };

function load(): Save {
  const base = structuredClone(fresh);
  base.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const kept = { ...base, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Save>) };
    // A night begun when heat still decided it cannot be finished now that people do.
    if (kept.run && !("passed" in kept.run)) return { ...kept, run: null, runDaily: null };
    return { ...kept, run: kept.run && revive(kept.run) };
  } catch {
    return base; // corrupt or blocked storage: start clean
  }
}
export const save = load();

export function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Private windows may refuse storage; the run still plays, it just is not remembered.
  }
}
/** Marks a tip as given. True the first time. */
export function firstTime(id: string): boolean {
  if (save.tips.includes(id)) return false;
  save.tips.push(id);
  persist();
  return true;
}
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
