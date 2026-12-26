/** Every model by name. */
import type { Model } from "@leeabc/engine/kit";
import { ACTS } from "./models/acts.ts";
import { garland } from "./models/garland.ts";
import { PEOPLE } from "./models/people.ts";
import { PLAZA } from "./models/plaza.ts";

export const MODELS: Record<string, Model> = { ...PEOPLE, ...PLAZA, ...ACTS, garland };
