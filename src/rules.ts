/**
 * The whole game without a single pixel. `step` changes the state and tells what happened, so the same
 * code drives play, the glimpse under the player's finger, the balance bots and the tests.
 *
 * People stand on a honeycomb, six neighbours each. Everyone dances once enough neighbours do, and everyone has a number of their own.
 * An act of the Prince starts it off, and beat after beat the dance passes on. The chain of these beats lasts the whole night, and once it is long enough
 * the square boils and everybody is easier to win. A night is won when eight in ten dance. How hot it was, everybody who dances times the length of the
 * chain, act by act, decides what it is worth.
 *
 * There are two ways to travel. A run is twelve nights, each harder than the last, and ends when three of them stay cold. A procession goes from temple to
 * temple for ever: nothing ever ends it, and how much it asks for follows how well it goes.
 */
import {
  ASK_EVERY, ASK_FROM, CAPTURE, CUPS, DEBUT, ENDLESS, FEVERS, FLOPS, FULL, GLORY, gloryOf, GODS, HAND, KINDS, LANTERN, LAST_NIGHT, LAWS, LAW_IDS, LEGS, mixOf, MOVE_IDS, PARS, PASS, PRESS, PUSHES, ROUTE, RUNGS, SIZES, STAR, STAY, STEEPER, SWELL,
  TROUBLE_EVERY, TROUBLE_IDS, TROUPE, TURNS, WEARY,
} from "./content.ts";
import type { Cup, GodId, Kind, LawId, MoveId, SecretId, TroubleId } from "./content.ts";

/** What someone does: nothing, what you do, or what a rival does. */
export type Act = 0 | 1 | 2;
export interface Person {
  kind: Kind;
  act: Act;
  /** Neighbours fewer that it takes tonight. */
  warm: number;
  /** Seat of the other half, or -1. */
  mate: number;
  /** Leads the other side. */
  boss: boolean;
}
export type Offer = { t: "law"; id: LawId } | { t: "move"; id: MoveId };
/** What is lost when the gods say no: one act of the next night, one of your fashions, or a chance. */
export type Stake = { t: "turn" } | { t: "law"; id: LawId } | { t: "flop" };
export interface Ask { stakes: Stake[]; stake: Stake | null; /** Times yes so far. */ rung: number }
/** An act that is still going on. */
export interface Flow {
  move: MoveId;
  /** How long the chain is, with all that has been added to it, and how long it was when the act began. */
  chain: number;
  from: number;
  /** Beats since somebody was last pushed, or since the beginning. */
  since: number;
  pushed: boolean;
  moved: number;
  captured: number;
  swayed: Partial<Record<Kind, number>>;
}
export interface State {
  rng: number;
  rank: number;
  /** Who dances ahead, and at whose temple it began. */
  god: GodId;
  home: GodId;
  night: number;
  /** The night of a run that tonight is as hard as. */
  level: number;
  /** On a procession: temples left behind, and the night at the present one, from 0; -1 on the way there. */
  tour: { stop: number; leg: number } | null;
  /** About how many people tonight's square holds. */
  size: number;
  /** One per seat of tonight's square. */
  crowd: Person[];
  turns: number;
  played: number;
  /** How often somebody may still be pushed tonight, and what is kept for tomorrow. */
  pushes: number;
  spare: number;
  hand: MoveId[];
  bag: MoveId[];
  deck: MoveId[];
  laws: Partial<Record<LawId, number>>;
  troubles: TroubleId[];
  /** Whether enough of them have danced tonight. */
  passed: boolean;
  /** Beats of tonight, all acts together: the chain never breaks, it only waits for the next act. */
  chain: number;
  /** Heat of tonight, and of the whole run. */
  heat: number;
  total: number;
  flops: number;
  flow: Flow | null;
  phase: "play" | "push" | "ask" | "choose" | "travel" | "won" | "over";
  offer: Offer[];
  /** How many of them may be taken. */
  picks: number;
  ask: Ask | null;
  /** What the gods have made of all heat so far. */
  luck: number;
  /** Acts the next night has to do without. */
  owed: number;
  endless: boolean;
  tally: { swayed: number; chain: number; best: number; captured: number; full: number; flops: number };
}
export type Action =
  | { t: "play"; hand: number; seat: number }
  /** Somebody who lacks but one neighbour gets a push, or nobody does and the act is over. */
  | { t: "push"; seat: number }
  | { t: "let" }
  /** The night is won, and what is left of it is kept for tomorrow. */
  | { t: "rest" }
  | { t: "take"; i: number }
  | { t: "onward" }
  /** On to the next temple, with whoever is to dance ahead there. */
  | { t: "visit"; god: GodId }
  /** Puts something at stake, or leaves the gods alone. */
  | { t: "stake"; i: number | null }
  | { t: "throw" }
  | { t: "keep" };
/** Where a factor or a few extra beats come from. */
export type Why = LawId | "press" | "boss" | "lantern" | "all" | "early" | "luck";
export type Event =
  | { t: "move"; move: MoveId; seat: number; spots: number[]; who: number[]; warmed: number[] }
  /** One beat: `who` joins `act`. `beat` is how long the chain is by then, and `crew` what the crowd counts for. */
  | { t: "wave"; beat: number; who: number[]; act: Act; crew: number; warmed: number[] }
  | { t: "boost"; why: Why; by: number; chain: number; seat: number }
  | { t: "capture"; seat: number; lost: number[] }
  /** The chain is long enough to set the whole square boiling. */
  | { t: "fever" }
  /** The chain is about to break, and these lack but one. */
  | { t: "stall"; who: number[] }
  | { t: "push"; seat: number }
  | { t: "score"; crew: number; chain: number; heat: number; full: boolean; times: { why: Why; by: number }[] }
  /** Enough of them dance: the night is won, and whatever is left of it is for fun. */
  | { t: "pass" }
  | { t: "drift"; who: number[] }
  | { t: "rival"; seat: number; who: number[] }
  /** Acts to spare become pushes for tomorrow. */
  | { t: "dawn"; heat: number; tier: number; spare: number }
  /** So many too few have danced. */
  | { t: "flop"; short: number; flops: number }
  | { t: "offer" }
  | { t: "ask" }
  /** The last night at this temple was a great one: time to move on. */
  | { t: "travel" }
  | { t: "cups"; cup: Cup; rung: number }
  | { t: "blessed"; times: number; luck: number }
  | { t: "cursed"; stake: Stake }
  | { t: "secret"; id: SecretId }
  | { t: "taken"; offer: Offer }
  | { t: "night"; night: number; trouble: TroubleId | null }
  | { t: "won" }
  | { t: "over" };

// ---- chance ----

export function roll(s: { rng: number }) {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle<T>(s: State, list: T[]) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(roll(s) * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

// ---- the square ----

/** Seats of a square: where each is, in rows of a honeycomb, and who stands next to whom. */
export interface Square {
  /** Column and row; odd rows stand half a step to the right. */
  c: readonly number[];
  r: readonly number[];
  /** Place on the ground, one step between neighbours. */
  x: readonly number[];
  z: readonly number[];
  near: readonly (readonly number[])[];
  /** Half the width and the depth of it all. */
  a: number;
  b: number;
  at: ReadonlyMap<number, number>;
}
const ROW = Math.sqrt(3) / 2, WIDER = 1.16;
const key = (c: number, r: number) => (c + 64) * 128 + r + 64;
/** The six ways out of a seat, by row being even or odd. */
const around = (c: number, r: number): [number, number][] => {
  const o = r & 1;
  return [[c + 1, r], [c + o, r + 1], [c + o - 1, r + 1], [c - 1, r], [c + o - 1, r - 1], [c + o, r - 1]];
};
const squares = new Map<number, Square>();
/** The square that holds about `n` people: an oval, a little wider than deep. */
export function squareOf(n: number): Square {
  const old = squares.get(n);
  if (old) return old;
  const R = Math.sqrt((n * ROW) / Math.PI), a = R * WIDER, b = R / WIDER, seats: [number, number][] = [];
  for (let r = -32; r <= 32; r++) for (let c = -32; c <= 32; c++) if (((c + (r & 1) / 2) / a) ** 2 + ((r * ROW) / b) ** 2 <= 1) seats.push([c, r]);
  const at = new Map(seats.map(([c, r], i) => [key(c, r), i]));
  const made: Square = {
    c: seats.map(([c]) => c), r: seats.map(([, r]) => r), x: seats.map(([c, r]) => c + (r & 1) / 2), z: seats.map(([, r]) => r * ROW),
    near: seats.map(([c, r]) => around(c, r).flatMap(([x, y]) => at.get(key(x, y)) ?? [])), a, b, at,
  };
  squares.set(n, made);
  return made;
}
export const has = (s: State, id: LawId) => s.laws[id] ?? 0;
export const square = (s: State) => squareOf(s.size);
/** The night of a run whose crowd is as large as tonight's. */
const gradeOf = (s: State) => Math.max(1, Math.min(LAST_NIGHT, s.level + (s.tour ? SWELL[Math.max(0, s.tour.leg)]! : 0)));
/** Whose temple it is tonight, or on some other night of a run. */
export const shrineOf = (s: State, night = s.night): GodId => ROUTE[(ROUTE.indexOf(s.home) + (s.tour ? s.tour.stop : Math.floor((night - 1) / STAY))) % ROUTE.length]!;
/** What is wrong tonight: on every fourth night of a run, and on the great night of a temple as soon as there is enough going on besides. */
export function troubleOf(s: State, night = s.night): TroubleId | null {
  if (s.tour) return s.tour.leg === LEGS - 1 && s.level >= TROUBLE_EVERY ? s.troubles[s.tour.stop % s.troubles.length]! : null;
  return night % TROUBLE_EVERY || (night > LAST_NIGHT && !s.endless) ? null : s.troubles[(night / TROUBLE_EVERY - 1) % s.troubles.length]!;
}
/** Heat of a good night, by which the present one is measured. */
export function parOf(s: State) {
  const past = Math.max(0, s.level - LAST_NIGHT);
  return Math.round(PARS[gradeOf(s) - 1]! * ENDLESS ** past * STEEPER ** (past ** 2));
}
export const turnsOf = (s: State) => TURNS + has(s, "encore") + (s.god === "xie" ? 1 : 0) - (troubleOf(s) === "curfew" ? 1 : 0);
/** Beats it takes until the square boils. */
export const feverAt = (s: State) => Math.max(5, Math.round(FEVERS[gradeOf(s) - 1]! * (1 + 0.05 * s.rank + 0.04 * Math.max(0, s.level - LAST_NIGHT))) - 4 * has(s, "trend") - (s.god === "nezha" ? 5 : 0));
/** Beats that may be foreseen, counting the one the act itself makes. */
export const sightOf = (s: State) => (troubleOf(s) === "dark" ? 1 : 3 + 2 * has(s, "foresee") + (s.god === "mazu" ? 2 : 0));

/** Everyone within `far` steps, nearest first. */
export function circle(q: Square, seat: number, far: number): number[] {
  const seen = new Set([seat]), out = [seat];
  for (let i = 0, end = 1; far > 0; far--, end = out.length) for (; i < end; i++) for (const j of q.near[out[i]!]!) if (!seen.has(j)) seen.add(j), out.push(j);
  return out;
}
/** The seat next to one in one of six directions, counted round; -1 where the crowd ends. */
function beside(q: Square, seat: number, way: number) {
  const [c, r] = around(q.c[seat]!, q.r[seat]!)[((way % 6) + 6) % 6]!;
  return q.at.get(key(c, r)) ?? -1;
}
function ray(q: Square, seat: number, way: number, n: number): number[] {
  const out: number[] = [];
  for (let at = beside(q, seat, way); at >= 0 && out.length < n; at = beside(q, at, way)) out.push(at);
  return out;
}
/** Both ways from a seat, in the order somebody comes past. */
const row = (q: Square, seat: number, way: number, n: number) => [...ray(q, seat, way + 3, n).reverse(), seat, ...ray(q, seat, way, n)];
/** A dragon never goes straight on: it bends one way, then the other, and turns off where the crowd ends. */
function wind(q: Square, seat: number, way: number): number[] {
  const seen = new Set([seat]), half = (to: number, sign: number) => {
    const out: number[] = [];
    let at = seat;
    for (const bend of [0, 1, 1, 0, -1, -1, 0]) {
      const next = [0, 1, -1, 2, -2].map((off) => beside(q, at, to + sign * bend + off)).find((j) => j >= 0 && !seen.has(j));
      if (next === undefined) break;
      seen.add(next);
      out.push((at = next));
    }
    return out;
  };
  const front = half(way, 1), back = half(way + 3, -1);
  return [...back.reverse(), seat, ...front];
}
/** Everybody else of somebody's kind, nearest first. */
const alike = (s: State, q: Square, seat: number) => s.crowd.flatMap((p, i) => (i !== seat && p.kind === s.crowd[seat]!.kind ? [[i, Math.hypot(q.x[i]! - q.x[seat]!, q.z[i]! - q.z[seat]!)] as const] : [])).sort((a, b) => a[1] - b[1]).map(([i]) => i);
export interface Reach {
  /** Everyone the act sways at once, in the order it gets to them. */
  who: number[];
  /** Where the Prince comes down. */
  spots: number[];
  /** Those who wait for one neighbour fewer from now on. */
  warmed: number[];
}
/** Whom an act gets hold of. Where it could go several ways, it goes where most are still to be won. The rival is beyond the reach of any. */
export function reach(s: State, move: MoveId, seat: number): Reach {
  const q = square(s), idle = (i: number) => s.crowd[i]!.act !== 1 && s.crowd[i]!.kind !== "guard" && !s.crowd[i]!.boss, lack = (i: number) => cells(s, i).need - cells(s, i).have;
  const best = <T>(of: T[], list: (x: T) => readonly number[]) => of.map((x) => [x, list(x).filter(idle).length] as const).reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  let who: number[], spots = [seat], warmed: number[] = [];
  switch (move) {
    case "stomp": who = circle(q, seat, 1); break;
    case "bass": who = circle(q, seat, 2); break;
    case "wheel": who = circle(q, seat, 2).slice(1).filter((i) => !q.near[seat]!.includes(i)); break;
    case "crackers": who = best([0, 1, 2].map((way) => row(q, seat, way, 4 + 2 * has(s, "powder"))), (x) => x); break;
    case "palanquin": who = best([0, 1, 2].map((way) => row(q, seat, way, 99)), (x) => x); break;
    case "dragon": who = best([0, 1, 2].map((way) => wind(q, seat, way)), (x) => x); break;
    case "rockets": who = [seat, ...circle(q, seat, 4).slice(1).filter(idle).map((i, k) => [i, lack(i) * 100 + k] as const).sort((a, b) => a[1] - b[1]).slice(0, 7 + 4 * has(s, "powder")).map(([i]) => i)]; break;
    case "lion": who = circle(q, seat, 2).filter(idle).map((i, k) => [i, k - lack(i) * 100] as const).sort((a, b) => a[1] - b[1]).slice(0, 7).map(([i]) => i); break;
    case "hops": {
      const land = (i: number) => [i, ...q.near[i]!.filter(idle).map((j, k) => [j, lack(j) * 10 + k] as const).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([j]) => j)];
      spots = best([0, 1, 2, 3, 4, 5].map((way) => [seat, ...ray(q, seat, way, 6).filter((_, i) => i % 3 === 2)]), (x) => x.flatMap(land));
      who = spots.flatMap(land);
      break;
    }
    case "twin": {
      // The place across the middle, or whoever stands nearest to it.
      const far = q.x.map((x, i) => [i, (x + q.x[seat]!) ** 2 + (q.z[i]! + q.z[seat]!) ** 2] as const).reduce((a, b) => (b[1] < a[1] ? b : a))[0];
      spots = [seat, far];
      who = spots.flatMap((i) => circle(q, i, 1));
      break;
    }
    case "thread": who = [seat, ...alike(s, q, seat).filter(idle).slice(0, 8)]; break;
    case "drum": who = [seat]; warmed = circle(q, seat, 2); break;
    case "lantern": who = [seat];
  }
  // 月老 has threads to spare: two more people like the one it begins with, wherever they are.
  if (s.god === "yue") who.push(...alike(s, q, seat).filter((i) => idle(i) && !who.includes(i)).slice(0, 2));
  who = [...new Set(who)].filter((i) => s.crowd[i]!.kind !== "guard" && !s.crowd[i]!.boss);
  if (has(s, "quake") && (move === "stomp" || move === "twin")) warmed = [...new Set(who.flatMap((i) => q.near[i]!))].filter((i) => !who.includes(i));
  return { who, spots, warmed: warmed.filter((i) => s.crowd[i]!.kind !== "guard") };
}

// ---- following ----

/** Neighbours it takes for someone to dance once the chain is `chain` beats long. */
function needs(s: State, seat: number, chain: number): number {
  const p = s.crowd[seat]!, q = square(s);
  if (p.kind === "guard") return 99;
  let n = p.boss ? (s.god === "guan" ? 3 : 4) : KINDS[p.kind].needs - p.warm;
  if (p.kind === "easy" && !p.boss) n += (troubleOf(s) === "rain" ? 1 : 0) - has(s, "mood");
  if (p.kind === "stiff") n -= has(s, "thaw");
  if (p.kind === "elder" && s.god === "tudi") n--;
  if (chain >= feverAt(s)) n--;
  // At the edge there are fewer to wait for.
  return Math.max(1, Math.min(n, q.near[seat]!.filter((j) => s.crowd[j]!.kind !== "guard").length));
}
/** The cells at somebody's feet: how many neighbours have to do as `act`, and how many already do. Whoever stands with one side takes more of the other to come over. */
export function cells(s: State, seat: number, act: Act = 1, chain = s.flow?.chain ?? s.chain): { need: number; have: number } {
  let have = 0, own = 0;
  const p = s.crowd[seat]!;
  for (const j of square(s).near[seat]!) {
    const o = s.crowd[j]!, n = o.kind === "star" ? STAR : 1;
    if (o.act === act) have += n;
    else if (o.act && o.act === p.act) own += n;
  }
  return { need: Math.max(needs(s, seat, chain), own + 1), have };
}
/** Whether somebody stays put just because so many dance: rebels do, unless the square boils or it is 關公 who asks. */
export const balks = (s: State, seat: number, have: number, chain = s.flow?.chain ?? s.chain) => s.crowd[seat]!.kind === "rebel" && have > 2 && s.god !== "guan" && chain < feverAt(s);
function sways(s: State, seat: number, act: Act, chain: number) {
  const p = s.crowd[seat]!;
  if (p.act === act || p.kind === "guard" || (act === 2 && p.act === 1 && has(s, "loyal"))) return false;
  const { need, have } = cells(s, seat, act, chain);
  return have >= need && !(act === 1 && balks(s, seat, have, chain));
}
/** What someone adds to the crowd. */
export function worth(s: State, seat: number): number {
  const p = s.crowd[seat]!;
  let n = KINDS[p.kind].worth;
  if (p.kind === "kid") n += has(s, "kids");
  if (p.kind === "star") n += 3 * has(s, "idol");
  if (p.kind === "elder") n += 4 * has(s, "respect");
  if (p.kind === "rebel") n += 4 * has(s, "revolt");
  if (p.kind === "pair") n += 2 * has(s, "lovers");
  return square(s).near[seat]!.length < 6 ? n + has(s, "edge") : n;
}
/** The whole crowd that dances with you, as it counts. */
export const crewOf = (s: State) => s.crowd.reduce((sum, p, i) => sum + (p.act === 1 ? worth(s, i) : 0), 0);
/** How many dance, of all who could, and how many of them it takes to win the night. */
export function turnout(s: State) {
  let mine = 0, all = 0;
  for (const p of s.crowd) if (p.kind !== "guard") all++, (mine += p.act === 1 ? 1 : 0);
  return { mine, all, line: Math.ceil(all * PASS) };
}
/** Those with somebody dancing at their side who lack but one more. */
export const almost = (s: State): number[] => s.crowd.flatMap((p, i) => {
  if (p.act === 1 || p.kind === "guard" || p.kind === "rebel") return [];
  const { need, have } = cells(s, i);
  return have && need - have === 1 ? [i] : [];
});

/** The chain grows, and once it is long enough there is no holding anybody back. */
function grow(s: State, ev: Event[], e: Extract<Event, { t: "boost" | "wave" }>, by: number) {
  const f = s.flow!, at = feverAt(s), cool = f.chain < at;
  f.chain += by;
  ev.push(e.t === "boost" ? { ...e, chain: f.chain } : { ...e, beat: f.chain });
  if (cool && f.chain >= at) ev.push({ t: "fever" });
}
/** A few beats more for the chain, with the reason. */
function boost(s: State, ev: Event[], why: Why, by: number, seat: number) {
  if (by) grow(s, ev, { t: "boost", why, by, chain: 0, seat }, by);
}
/** The chain grows by one beat, on which all of `who` begin to dance, and those among them who are more than one of many have their effect. */
function beat(s: State, who: readonly number[], ev: Event[]) {
  const f = s.flow!, q = square(s), warmed = new Set<number>(), bosses: number[] = [];
  f.since++;
  f.moved += who.length;
  s.tally.swayed += who.length;
  for (const i of who) {
    const p = s.crowd[i]!;
    p.act = 1;
    f.swayed[p.kind] = (f.swayed[p.kind] ?? 0) + 1;
    if (p.kind === "band") for (const j of circle(q, i, 1 + has(s, "party")).slice(1)) if (s.crowd[j]!.kind !== "guard") s.crowd[j]!.warm++, warmed.add(j);
    if (p.boss) bosses.push(i);
  }
  grow(s, ev, { t: "wave", beat: 0, who: [...who], act: 1, crew: crewOf(s), warmed: [...warmed] }, 1);
  if (who.length >= 8) boost(s, ev, "boom", has(s, "boom"), who[0]!);
  for (const i of who) if (s.crowd[i]!.kind === "press") boost(s, ev, "press", PRESS + 2 * has(s, "scoop"), i);
  for (const i of bosses) {
    // The rival comes over, and his people no longer know what to do.
    s.crowd[i]!.boss = false;
    const lost = s.crowd.some((p) => p.boss) ? circle(q, i, 3).filter((j) => s.crowd[j]!.act === 2 && !s.crowd[j]!.boss) : s.crowd.flatMap((o, j) => (o.act === 2 ? [j] : []));
    for (const j of lost) (s.crowd[j]!.act = 0), s.crowd[j]!.warm++;
    s.tally.captured++;
    f.captured++;
    ev.push({ t: "capture", seat: i, lost });
    boost(s, ev, "boss", CAPTURE + 5 * has(s, "defect"), i);
  }
}
/** The Prince begins. */
function begin(s: State, move: MoveId, seat: number, ev: Event[]) {
  const { who, spots, warmed } = reach(s, move, seat), fresh = who.filter((i) => s.crowd[i]!.act !== 1);
  s.flow = { move, chain: s.chain, from: s.chain, since: 0, pushed: false, moved: 0, captured: 0, swayed: {} };
  for (const i of warmed) s.crowd[i]!.warm++;
  ev.push({ t: "move", move, seat, spots, who, warmed });
  if (fresh.length) beat(s, fresh, ev);
  if (move === "lantern") boost(s, ev, "lantern", LANTERN, seat);
  if (!s.played) boost(s, ev, "spark", 3 * has(s, "spark"), seat);
  boost(s, ev, "gossip", has(s, "gossip"), seat);
}
/** Beat after beat, everybody whose cells are full begins to dance, until nobody's are. Stops short once the chain has grown for `beats`. */
function spread(s: State, ev: Event[], beats = Infinity) {
  const f = s.flow!;
  for (let n = 0; n < beats; n++) {
    const next = new Set(s.crowd.flatMap((p, i) => (sways(s, i, 1, f.chain) || (p.act !== 1 && p.mate >= 0 && s.crowd[p.mate]!.act === 1) ? [i] : [])));
    if (!next.size) return true;
    beat(s, [...next], ev);
  }
  return false;
}
/** Lets the dance pass on, and offers a push where it would come to rest. */
function flow(s: State, ev: Event[]) {
  spread(s, ev);
  const who = s.pushes > 0 && s.flow!.moved ? almost(s) : [];
  if (who.length) (s.phase = "push"), ev.push({ t: "stall", who });
  else settle(s, ev);
}
/** The act is over, and the crowd is counted. */
function settle(s: State, ev: Event[]) {
  const f = s.flow!, { mine, all, line } = turnout(s), full = mine === all, crew = crewOf(s), chain = f.moved ? f.chain : 0, boils = f.chain >= feverAt(s), times: { why: Why; by: number }[] = [], learn = (id: SecretId, when: boolean) => when && ev.push({ t: "secret", id });
  const by = (why: Why, n: number) => n !== 1 && times.push({ why, by: n });
  s.turns--;
  s.played++;
  s.phase = "play";
  if (f.moved) {
    by("echo", boils ? 1.5 ** has(s, "echo") : 1);
    by("troupe", TROUPE.includes(f.move) ? 1 + has(s, "troupe") : 1);
    by("finale", s.turns ? 1 : 1 + has(s, "finale"));
    by("all", full ? FULL : 1);
    by("early", full ? 1 + s.turns : 1);
    by("full", full ? 1 + has(s, "full") : 1);
    by("charm", 1 + 0.3 * has(s, "charm"));
    by("luck", s.luck);
  }
  const heat = Math.round(crew * chain * times.reduce((n, x) => n * x.by, 1));
  s.heat += heat;
  s.tally.best = Math.max(s.tally.best, heat);
  s.tally.chain = Math.max(s.tally.chain, chain);
  s.chain = f.chain;
  s.flow = null;
  ev.push({ t: "score", crew, chain, heat, full, times });
  if (full) s.tally.full++;
  learn("all", full);
  learn("once", full && s.played === 1 && s.night > 1);
  learn("long", f.chain - f.from >= 20);
  learn("lantern", f.move === "lantern" && f.moved >= 40);
  learn("shove", f.pushed && f.since > 6);
  learn("both", f.captured > 1);
  learn("late", f.captured > 0 && !s.turns);
  learn("lovers", (f.swayed.pair ?? 0) >= 8);
  learn("rebels", (f.swayed.rebel ?? 0) >= 5);
  learn("elders", (f.swayed.elder ?? 0) >= 8);
  if (!s.passed && mine >= line) (s.passed = true), ev.push({ t: "pass" });
  if (full || !s.turns) return finish(s, ev);
  answer(s, ev);
  s.hand.push(draw(s));
}
/** What the other side does once your act is over. */
function answer(s: State, ev: Event[]) {
  const q = square(s);
  if (troubleOf(s) === "cold") {
    const alone = s.crowd.flatMap((p, i) => (p.act === 1 && q.near[i]!.filter((j) => s.crowd[j]!.act === 1).length < 2 ? [i] : []));
    for (const i of alone) s.crowd[i]!.act = 0;
    if (alone.length) ev.push({ t: "drift", who: alone });
  }
  s.crowd.forEach((p, seat) => {
    if (!p.boss) return;
    const free = (i: number) => s.crowd[i]!.kind !== "guard" && s.crowd[i]!.act !== 2 && !(s.crowd[i]!.act === 1 && has(s, "loyal"));
    const who = circle(q, seat, 1).filter(free);
    // Around his own circle he looks for one more to start from.
    who.push(...shuffle(s, circle(q, seat, 4).filter((i) => !who.includes(i) && free(i) && q.near[i]!.some((j) => s.crowd[j]!.act === 2))).slice(0, 1 + (troubleOf(s) === "duel" ? 1 : 0) + Math.floor(s.level / 8)));
    for (const i of who) s.crowd[i]!.act = 2;
    ev.push({ t: "rival", seat, who });
    for (let n = 0; n < 3; n++) {
      const next = s.crowd.flatMap((_, i) => (sways(s, i, 2, 0) ? [i] : []));
      if (!next.length) break;
      for (const i of next) s.crowd[i]!.act = 2;
      ev.push({ t: "wave", beat: n + 1, who: next, act: 2, crew: crewOf(s), warmed: [] });
    }
  });
}

// ---- nights ----

function draw(s: State) {
  if (!s.bag.length) s.bag = shuffle(s, [...s.deck]);
  return s.bag.pop()!;
}
function gather(s: State) {
  const q = square(s), n = q.x.length, mix = mixOf(s.level, s.rank), trouble = troubleOf(s);
  for (const [k, share] of Object.entries(GODS[shrineOf(s)].mix) as [Kind, number][]) mix[k] = (mix[k] ?? 0) + share;
  mix.kid = (mix.kid ?? 0) + 7 * has(s, "school") + 2 * has(s, "swarm");
  mix.pair = (mix.pair ?? 0) + 6 * has(s, "lovers");
  mix.star = (mix.star ?? 0) + 3 * has(s, "idol");
  mix.band = (mix.band ?? 0) + 3 * has(s, "party");
  mix.press = (mix.press ?? 0) + 2 * has(s, "scoop");
  mix.rebel = (mix.rebel ?? 0) + 5 * has(s, "revolt");
  if (trouble === "patrol") mix.guard = (mix.guard ?? 0) + 5;
  // Whoever is new tonight comes at least twice, or nobody would notice.
  const kinds = Object.entries(mix).flatMap(([k, share]) => Array<Kind>(Math.max(share! > 0 ? 2 : 0, Math.round((n * share!) / 100))).fill(k as Kind)).slice(0, n);
  while (kinds.length < n) kinds.push("plain");
  s.crowd = shuffle(s, kinds).map((kind) => ({ kind, act: 0, warm: 0, mate: -1, boss: false }));
  const pairs = s.crowd.flatMap((p, i) => (p.kind === "pair" ? [i] : []));
  if (pairs.length & 1) s.crowd[pairs.pop()!]!.kind = "plain";
  for (let i = 0; i < pairs.length; i += 2) (s.crowd[pairs[i]!]!.mate = pairs[i + 1]!), (s.crowd[pairs[i + 1]!]!.mate = pairs[i]!);
  // Rivals stand where they have room, away from the edge and from each other.
  const bosses = (s.level >= DEBUT.boss! ? 1 : 0) + (s.level > 8 ? 1 : 0) + (s.level > 16 ? 1 : 0) + (trouble === "duel" ? 1 : 0), taken: number[] = [];
  for (const i of shuffle(s, q.x.map((_, i) => i))) {
    if (taken.length >= bosses) break;
    if (circle(q, i, 2).length < 19 || taken.some((j) => Math.hypot(q.x[i]! - q.x[j]!, q.z[i]! - q.z[j]!) < 6)) continue;
    taken.push(i);
    s.crowd[i] = { kind: "plain", act: 2, warm: 0, mate: -1, boss: true };
    for (const j of q.near[i]!) if (s.crowd[j]!.kind !== "guard") s.crowd[j]!.act = 2;
  }
  for (const p of s.crowd) if (p.mate >= 0 && s.crowd[p.mate]!.kind !== "pair") p.mate = -1;
  // Later than late there is always somebody who has seen it all before.
  const weary = WEARY * Math.max(0, s.level - LAST_NIGHT);
  if (weary) for (const p of s.crowd) if (p.kind !== "guard" && !p.boss) p.warm -= Math.floor(weary + roll(s));
}
/** On a procession a night that was won leads on to the next, which asks for more; after a cold one the same is tried again, and asks for less. */
function march(s: State, tour: NonNullable<State["tour"]>) {
  if (s.passed) tour.leg++, (s.level += gloryOf(s.heat, parOf(s)) > 2 ? 2 : 1);
  else s.level = Math.max(1, s.level - 2);
}
function dusk(s: State, ev: Event[]) {
  s.night++;
  if (s.tour) march(s, s.tour);
  else s.level = s.night;
  s.size = SIZES[gradeOf(s) - 1]! + 25 * has(s, "swarm");
  s.heat = s.played = s.chain = 0;
  s.passed = false;
  s.offer = [];
  s.phase = "play";
  s.turns = Math.max(1, turnsOf(s) - s.owed);
  s.pushes = Math.max(0, PUSHES + has(s, "hand") + s.spare + (s.god === "mazu" ? 1 : s.god === "xie" ? -1 : 0));
  s.owed = s.spare = 0;
  gather(s);
  s.hand = [];
  while (s.hand.length < HAND + has(s, "wide")) s.hand.push(draw(s));
  ev.push({ t: "night", night: s.night, trouble: troubleOf(s) });
}
/** Three things to choose from, a fourth after a good night, and one more from 土地公. */
function offers(s: State): Offer[] {
  const known = (id: LawId) => !LAWS[id].who || s.level + 1 >= (DEBUT[LAWS[id].who!] ?? 1);
  const laws = shuffle(s, LAW_IDS.filter((id) => has(s, id) < LAWS[id].max && known(id) && (id !== "cheer" || s.flops > 0) && (id !== "troupe" || s.deck.some((m) => TROUPE.includes(m)))));
  // After a second flop there is always a way to make up for one.
  if (s.flops > 1 && laws.includes("cheer")) laws.unshift(...laws.splice(laws.indexOf("cheer"), 1));
  const n = (gloryOf(s.heat, parOf(s)) ? 4 : 3) + (s.god === "tudi" ? 1 : 0), out: Offer[] = laws.slice(0, n).map((id) => ({ t: "law", id })), moves = shuffle(s, MOVE_IDS.filter((id) => !s.deck.includes(id)));
  if (moves.length && (s.level < 3 || s.tour?.leg === -1 || roll(s) < 0.6)) out[Math.min(n - 1, out.length)] = { t: "move", id: moves[0]! };
  return out;
}
function finish(s: State, ev: Event[]) {
  const tier = gloryOf(s.heat, parOf(s)), { mine, line } = turnout(s);
  if (!crewOf(s)) ev.push({ t: "secret", id: "alone" });
  s.total += s.heat;
  s.picks = tier > 4 ? 3 : tier > 2 ? 2 : 1;
  if (s.passed) {
    s.spare = Math.min(2, s.turns) + (tier > 3 ? 2 : tier > 1 ? 1 : 0);
    ev.push({ t: "dawn", heat: s.heat, tier, spare: s.spare });
    if (tier === GLORY.length) ev.push({ t: "secret", id: "legend" });
  } else {
    s.tally.flops++;
    // On a procession nobody counts them.
    if (!s.tour) s.flops++;
    ev.push({ t: "flop", short: line - mine, flops: s.flops });
    if (s.flops >= FLOPS) {
      s.phase = "over";
      ev.push({ t: "over" });
      return;
    }
  }
  s.turns = 0;
  if (s.tour && s.passed && s.tour.leg === LEGS - 1) {
    s.phase = "travel";
    ev.push({ t: "travel" });
    return;
  }
  if (!s.tour && s.night === LAST_NIGHT && !s.endless) {
    s.phase = "won";
    ev.push({ t: "won" });
    if (!s.tally.flops) ev.push({ t: "secret", id: "clean" });
    return;
  }
  // The gods are asked before the great night of a temple, or every third night of a run that would not end.
  if (s.tour ? s.tour.stop > 0 && s.passed && s.tour.leg === LEGS - 2 : s.night >= ASK_FROM && s.night % ASK_EVERY === 0) {
    const own = LAW_IDS.filter((id) => has(s, id) && id !== "cheer"), stakes: Stake[] = [{ t: "turn" }];
    if (own.length) stakes.push({ t: "law", id: own[Math.floor(roll(s) * own.length)]! });
    // The last chance is never at stake: a throw of wood does not end a run.
    if (!s.tour && s.flops < FLOPS - 1) stakes.push({ t: "flop" });
    s.ask = { stakes, stake: null, rung: 0 };
    s.phase = "ask";
    ev.push({ t: "ask" });
  } else present(s, ev);
}
function present(s: State, ev: Event[]) {
  s.ask = null;
  s.phase = "choose";
  s.offer = offers(s);
  ev.push({ t: "offer" });
}

/** Who sets out, how hard a run is to be, and whether it is a procession; `level` is what the first night of one is like. */
export interface Start { god?: GodId; rank?: number; tour?: boolean; level?: number }
export function newGame(seed: number, { god = "nezha", rank = 0, tour = false, level = 1 }: Start = {}): State {
  const s: State = {
    rng: seed | 0, rank, god, home: god, night: 0, level: level - 1, tour: tour ? { stop: 0, leg: -1 } : null, size: SIZES[0], crowd: [], turns: 0, played: 0, pushes: 0, spare: 0, hand: [], bag: [], deck: [...GODS[god].deck], laws: {}, troubles: [], passed: true, chain: 0,
    heat: 0, total: 0, flops: 0, flow: null, phase: "play", offer: [], picks: 1, ask: null, luck: 1, owed: 0, endless: false, tally: { swayed: 0, chain: 0, best: 0, captured: 0, full: 0, flops: 0 },
  };
  const troubles = shuffle(s, TROUBLE_IDS.filter((t) => t !== "duel"));
  s.troubles = [troubles[0]!, troubles[1]!, "duel", ...troubles.slice(2)];
  dusk(s, []);
  return s;
}
/** Takes up a run from the days when there was but one god, and one temple. */
export const revive = (old: State): State => ("god" in old ? old : { ...(old as State), god: "nezha", home: "nezha", level: (old as State).night, tour: null, size: SIZES[Math.min((old as State).night, LAST_NIGHT) - 1]! + 25 * has(old, "swarm") });
export const clone = (s: State): State => ({
  ...s, crowd: s.crowd.map((p) => ({ ...p })), hand: [...s.hand], bag: [...s.bag], deck: [...s.deck], laws: { ...s.laws }, tour: s.tour && { ...s.tour }, offer: [...s.offer], ask: s.ask && { ...s.ask }, flow: s.flow && { ...s.flow, swayed: { ...s.flow.swayed } }, tally: { ...s.tally },
});
export const canPlay = (s: State, hand: number, seat: number) => s.phase === "play" && s.turns > 0 && hand < s.hand.length && !!s.crowd[seat] && s.crowd[seat]!.kind !== "guard" && !s.crowd[seat]!.boss;

/** Applies one action. Illegal ones change nothing and return no events. */
export function step(s: State, a: Action): Event[] {
  const ev: Event[] = [];
  switch (a.t) {
    case "play": {
      if (!canPlay(s, a.hand, a.seat)) return ev;
      const [move] = s.hand.splice(a.hand, 1);
      begin(s, move!, a.seat, ev);
      flow(s, ev);
      break;
    }
    case "push":
      if (s.phase !== "push" || !almost(s).includes(a.seat)) return ev;
      shove(s, a.seat, ev);
      flow(s, ev);
      break;
    case "let":
      if (s.phase === "push") settle(s, ev);
      break;
    case "rest":
      if (s.phase === "play" && s.passed) finish(s, ev);
      break;
    case "take": {
      const offer = s.offer[a.i];
      if (s.phase !== "choose" || !offer) return ev;
      if (offer.t === "move") {
        s.deck.push(offer.id, offer.id);
        s.bag = shuffle(s, [...s.bag, offer.id, offer.id]);
      } else {
        s.laws[offer.id] = has(s, offer.id) + 1;
        if (offer.id === "cheer") s.flops--;
      }
      ev.push({ t: "taken", offer });
      s.offer.splice(a.i, 1);
      if (!--s.picks || !s.offer.length) dusk(s, ev);
      break;
    }
    case "onward":
      if (s.phase !== "won") return ev;
      s.endless = true;
      // Whoever got this far sets out again with every chance there is.
      s.flops = 0;
      present(s, ev);
      break;
    case "visit":
      if (s.phase !== "travel" || !s.tour) return ev;
      // Fashions stay behind with the people who made them. At a new temple everything begins anew, with two gifts to start from.
      Object.assign(s, { god: a.god, laws: {}, deck: [...GODS[a.god].deck], bag: [], luck: 1, picks: 2, level: Math.max(0, s.level - 3) });
      s.tour = { stop: s.tour.stop + 1, leg: -1 };
      present(s, ev);
      break;
    case "stake": {
      const { ask } = s;
      if (!ask || ask.stake) return ev;
      if (a.i === null) present(s, ev);
      else ask.stake = ask.stakes[a.i] ?? null;
      break;
    }
    case "throw": {
      const { ask } = s;
      if (!ask?.stake || ask.rung === RUNGS.length) return ev;
      const luck = roll(s), cup: Cup = luck < CUPS.yes.odds ? "yes" : luck < CUPS.yes.odds + CUPS.laugh.odds ? "laugh" : "no";
      if (cup === "yes") ask.rung++;
      ev.push({ t: "cups", cup, rung: ask.rung });
      if (ask.rung === 3 && cup === "yes") ev.push({ t: "secret", id: "thrice" });
      if (cup === "no") {
        const { stake } = ask;
        if (stake.t === "turn") s.owed = 1;
        else if (stake.t === "flop") s.flops++, s.tally.flops++;
        else s.laws[stake.id] = has(s, stake.id) - 1;
        ev.push({ t: "cursed", stake });
        present(s, ev);
      }
      break;
    }
    case "keep": {
      if (!s.ask?.rung) return ev;
      const times = RUNGS[s.ask.rung - 1]!;
      s.luck *= times;
      ev.push({ t: "blessed", times, luck: s.luck });
      present(s, ev);
    }
  }
  return ev;
}
/** Somebody who lacked but one neighbour is pushed onto the floor. */
function shove(s: State, seat: number, ev: Event[]) {
  s.pushes--;
  s.flow!.since = 0;
  s.flow!.pushed = true;
  ev.push({ t: "push", seat });
  beat(s, [seat], ev);
  boost(s, ev, "heave", 2 * has(s, "heave"), seat);
}
/** What an act or a push would set off, as far as it can be seen: who begins to dance, beat by beat, and whether that is all. */
export interface Glimpse extends Reach { beats: number[][]; chain: number; ends: boolean }
export function glimpse(s: State, a: { t: "play"; hand: number; seat: number } | { t: "push"; seat: number }, beats = sightOf(s)): Glimpse | null {
  if (a.t === "play" ? !canPlay(s, a.hand, a.seat) : s.phase !== "push" || !almost(s).includes(a.seat)) return null;
  const next = clone(s), ev: Event[] = [];
  if (a.t === "play") begin(next, next.hand[a.hand]!, a.seat, ev);
  else shove(next, a.seat, ev);
  const ends = spread(next, ev, beats - 1), move = ev[0]!;
  return { ...(move.t === "move" ? move : { who: [a.seat], spots: [a.seat], warmed: [] }), beats: ev.flatMap((e) => (e.t === "wave" ? [e.who] : [])), chain: next.flow!.chain, ends };
}
