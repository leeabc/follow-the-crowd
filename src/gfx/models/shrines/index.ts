/** All temples there are, and every model that belongs to one, by name: `temple mazu`, `ride mazu`, `guard mazu 1` and so on. */
import type { Model } from "@leeabc/engine/kit";
import type { GodId } from "../../../content.ts";
import type { Doll } from "../chibi.ts";
import { guan } from "./guan.ts";
import { mazu } from "./mazu.ts";
import { nezha } from "./nezha.ts";
import type { Shrine } from "./shrine.ts";
import { tudi } from "./tudi.ts";
import { xie } from "./xie.ts";
import { yue } from "./yue.ts";

export const SHRINES: Record<GodId, Shrine> = { nezha, mazu, guan, tudi, yue, xie };
/** The gods as dolls. The first of them goes by the plain name. */
export const dollOf = (id: GodId, mate = false) => (id === "nezha" && !mate ? "prince" : `prince ${id}${mate ? " mate" : ""}`);
export const GODS_AS_DOLLS: Record<string, Doll> = Object.fromEntries(Object.entries(SHRINES).flatMap(([id, { god, mate }]) => [[dollOf(id as GodId), god], ...(mate ? [[dollOf(id as GodId, true), mate]] : [])]));
export const SHRINE_MODELS: Record<string, Model> = Object.fromEntries(Object.entries(SHRINES).flatMap(([id, s]): [string, Model][] => [
  [`temple ${id}`, s.temple], ...(s.ride ? [[`ride ${id}`, s.ride] as [string, Model]] : []), ...(s.guards ?? []).map((m, i): [string, Model] => [`guard ${id} ${i + 1}`, m]), ...(s.street ?? []).map((m, i): [string, Model] => [`street ${id} ${i + 1}`, m]),
  ...(s.tree ? [[`tree ${id}`, s.tree] as [string, Model]] : []), ...(s.aside ? [[`aside ${id}`, s.aside] as [string, Model]] : []), ...Object.entries(s.more ?? {}).map(([name, m]): [string, Model] => [`${name} ${id}`, m]),
]));
