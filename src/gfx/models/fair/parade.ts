/** What a temple sends out when a night becomes a great one: giants, puppets, a lorry full of lights, banners, gongs. */
import type { Model } from "@leeabc/engine/kit";
import { arch } from "./parade/arch.ts";
import { banner, flag } from "./parade/cloth.ts";
import { float } from "./parade/float.ts";
import { giantGreen, giantRed } from "./parade/giants.ts";
import { gongs } from "./parade/gongs.ts";
import { puppets } from "./parade/puppets.ts";
import { joss, rice } from "./parade/small.ts";

export const PARADE: Record<string, Model> = { float, puppets, giantRed, giantGreen, banner, flag, arch, gongs, joss, rice };
