/** What belongs to a temple: whom it is built for, the house itself, and everything around it that stands nowhere else. */
import type { Model } from "@leeabc/engine/kit";
import type { P3 } from "@leeabc/engine/math";
import type { Doll } from "../chibi.ts";

export interface Shrine {
  /** The god as a doll, and whoever is never seen without them. */
  god: Doll;
  mate?: Doll;
  /** What carries the god through the air, its upper side at the height of the soles, y = 0. Without one there are two wheels of fire. */
  ride?: Model;
  /** The temple: its front looks along +z, and the middle of its great door is on x = 0. */
  temple: Model;
  /** Who guards the steps, left and right as seen from the square. */
  guards?: readonly [Model, Model];
  /** Three houses of the street behind the square, five units wide each. */
  street?: readonly [Model, Model, Model];
  /** What stands where elsewhere a banyan does, and what is left standing about where elsewhere scooters are. */
  tree?: Model;
  aside?: Model;
  /** Anything else, by name, and where it stands: from the middle of the temple's front, to the right, up, and towards the square; `yaw` in radians. */
  more?: Record<string, Model>;
  set?: readonly { mesh: string; at: P3; yaw?: number; size?: number }[];
  /** How this place looks at night. Every factor is a colour that the usual one is multiplied by. */
  tone?: {
    /** The sky overhead and above the roofs, light from the lamps on their masts, slabs of the square, slabs of the rings the crowd stands in. */
    zenith?: P3; horizon?: P3; key?: P3; stone?: P3; ring?: P3;
    /** 1 where there is the sea behind the town instead of hills. */
    sea?: number;
  };
}
