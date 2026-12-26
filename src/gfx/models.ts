/** Every model by name. */
import type { Model } from "@leeabc/engine/kit";
import { ACTS } from "./models/acts.ts";
import { CARTS } from "./models/fair/carts.ts";
import { PARADE } from "./models/fair/parade.ts";
import { garland } from "./models/garland.ts";
import { PEOPLE } from "./models/people.ts";
import { PLAZA } from "./models/plaza.ts";
import { SHRINE_MODELS } from "./models/shrines/index.ts";

export const MODELS: Record<string, Model> = { ...PEOPLE, ...PLAZA, ...SHRINE_MODELS, ...CARTS, ...PARADE, ...ACTS, garland };
