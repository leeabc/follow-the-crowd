/**
 * The whole game without a single pixel. `step` changes the state and tells what happened, so the same
 * code drives play, the glimpse under the player's finger, the balance bots and the tests.
 *
 * People stand on a honeycomb, six neighbours each. Everyone follows once enough neighbours do, and everyone has a number of their own.
 */
import {
  ASK_EVERY, ASK_FROM, CAPTURE, CUPS, DEFECT, ENDLESS, FLOPS, gloryOf, GLORY, GOALS, HAND, KINDS, LAST_NIGHT, LAWS, LAW_IDS, mixOf, MOVE_IDS, PRESS_BEATS, RANK_STEP, RUNGS, SHARES, SIZES, STARTERS, TROUBLE_EVERY, TROUBLE_IDS, TURNS, WHISPER_BEAT,
} from "./content.ts";
import type { Cup, Kind, LawId, MoveId, SecretId, TroubleId } from "./content.ts";

/** What someone does: nothing, what you do, or what a rival does. */
export type Act = 0 | 1 | 2;
export interface Person {
  kind: Kind;
  act: Act;
  /** Neighbours fewer that it takes tonight. */
  warm: number;
  /** Never changes sides again. */
  sworn: boolean;
  /** Seat of the other half, or -1. */
  mate: number;
  /** Leads the other side. */
  boss: boolean;
}
export type Offer = { t: "law"; id: LawId } | { t: "move"; id: MoveId };
/** What is lost when the gods say no: one move of the next night, one of your fashions, or a chance. */
export type Stake = { t: "turn" } | { t: "law"; id: LawId } | { t: "flop" };
export interface Ask { stakes: Stake[]; stake: Stake | null; /** Times yes so far. */ rung: number }
export interface State {
  rng: number;
  rank: number;
  night: number;
  /** One per seat of tonight's square. */
  crowd: Person[];
  turns: number;
  played: number;
  hand: MoveId[];
  bag: MoveId[];
  deck: MoveId[];
  laws: Partial<Record<LawId, number>>;
  troubles: TroubleId[];
  /** Heat of tonight, and of the whole run. */
  heat: number;
  total: number;
  flops: number;
  /** Beats of the last wave, for whoever wants two in a row. */
  streak: number;
  phase: "play" | "ask" | "choose" | "won" | "over";
  offer: Offer[];
  ask: Ask | null;
  /** What the gods have made of all heat so far. */
  luck: number;
  /** Moves the next night has to do without. */
  owed: number;
  endless: boolean;
  tally: { swayed: number; chain: number; best: number; captured: number; full: number; wave: number; flops: number };
}
export type Action =
  | { t: "play"; hand: number; seat: number }
  /** Ends the night with moves to spare. */
  | { t: "rest" }
  | { t: "take"; i: number }
  | { t: "onward" }
  /** Puts something at stake, or leaves the gods alone. */
  | { t: "stake"; i: number | null }
  | { t: "throw" }
  | { t: "keep" };
export type Event =
  | { t: "move"; move: MoveId; seat: number; who: number[]; warmed: number[] }
  /** `beat` is what everyone in this wave counts for. */
  | { t: "wave"; beat: number; step: number; who: number[]; heat: number; act: Act }
  | { t: "capture"; seat: number; heat: number; lost: number[] }
  | { t: "drift"; who: number[] }
  | { t: "rival"; seat: number; who: number[] }
  | { t: "bonus"; why: LawId; heat: number }
  | { t: "share"; share: number; times: number; heat: number }
  | { t: "dawn"; heat: number; goal: number }
  | { t: "flop"; heat: number; goal: number; flops: number }
  | { t: "offer" }
  | { t: "ask" }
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
export const square = (s: State) => squareOf(SIZES[Math.min(s.night, LAST_NIGHT) - 1]! + 30 * has(s, "swarm"));
export const troubleOf = (s: State, night = s.night): TroubleId | null => (night % TROUBLE_EVERY || (night > LAST_NIGHT && !s.endless) ? null : s.troubles[(night / TROUBLE_EVERY - 1) % s.troubles.length]!);
export const goalOf = (s: State, night = s.night) => Math.round(GOALS[Math.min(night, LAST_NIGHT) - 1]! * RANK_STEP ** s.rank * ENDLESS ** Math.max(0, night - LAST_NIGHT));
export const turnsOf = (s: State) => TURNS + has(s, "encore") - (troubleOf(s) === "curfew" ? 2 : 0);
/** Beats that may be foreseen. */
export const sightOf = (s: State) => (troubleOf(s) === "dark" ? 0 : 2 + 3 * has(s, "foresee"));

/** Everyone within `far` steps, nearest first. */
export function circle(q: Square, seat: number, far: number): number[] {
  const seen = new Set([seat]), out = [seat];
  for (let i = 0, end = 1; far > 0; far--, end = out.length) for (; i < end; i++) for (const j of q.near[out[i]!]!) if (!seen.has(j)) seen.add(j), out.push(j);
  return out;
}
/** Whom a move sways right away. */
export function reach(s: State, move: MoveId, seat: number): number[] {
  const q = square(s), c = q.c[seat]!, r = q.r[seat]!;
  switch (move) {
    case "clap": case "vow": return circle(q, seat, 1);
    case "horn": return circle(q, seat, 2);
    case "wave": return Array.from({ length: 9 }, (_, i) => q.at.get(key(c + (i & 1 ? (i + 1) / 2 : -i / 2), r)) ?? -1).filter((i) => i >= 0);
    case "dash": {
      const out = [seat];
      for (const way of [0, 1]) for (let i = 0, x = c, y = r; i < 4; i++) {
        [x, y] = around(x, y)[way ? 4 : 1]!;
        const next = q.at.get(key(x, y));
        if (next !== undefined) out.push(next);
      }
      return out;
    }
    case "stars": return [seat, ...circle(q, seat, 2).slice(1).filter((i) => q.near[i]!.every((j) => j !== seat) && q.near[seat]!.filter((j) => q.near[i]!.includes(j)).length === 1)];
    case "drum": return [seat, ...q.near[seat]!.slice(0, 2)];
    case "whisper": case "hype": return [seat];
    case "call": return [seat, ...circle(q, seat, 4).filter((i) => i !== seat && (s.crowd[i]!.kind === "kid" || s.crowd[i]!.kind === "easy"))];
    case "turn": return [seat, ...circle(q, seat, 3).filter((i) => i !== seat && s.crowd[i]!.act === 2 && !s.crowd[i]!.boss)];
    case "twin": {
      // The place across the middle, or whoever stands nearest to it.
      let far = seat, best = Infinity;
      q.x.forEach((x, i) => {
        const d = (x + q.x[seat]!) ** 2 + (q.z[i]! + q.z[seat]!) ** 2;
        if (d < best) (best = d), (far = i);
      });
      return [...new Set([...circle(q, seat, 1), ...circle(q, far, 1)])];
    }
  }
}

// ---- following ----

/** Neighbours it takes for someone to do as they do, on a given beat. */
export function needs(s: State, seat: number, beat = 0): number {
  const p = s.crowd[seat]!, q = square(s);
  if (p.kind === "guard") return 99;
  let n = KINDS[p.kind].needs;
  if (p.kind === "easy") n = troubleOf(s) === "rain" ? 3 : has(s, "mood") ? 1 : n;
  if (p.kind === "stiff" && beat >= 12) n -= has(s, "thaw");
  if (p.boss) n = 4;
  if (has(s, "trend") && beat >= 30 - 6 * has(s, "trend")) n--;
  // At the edge there are fewer to wait for.
  return Math.max(1, Math.min(n - p.warm, q.near[seat]!.filter((j) => s.crowd[j]!.kind !== "guard").length));
}
/** Whether a seat goes over to `act` as things stand. */
function sways(s: State, near: readonly number[], seat: number, act: Act, beat: number, star: number) {
  const p = s.crowd[seat]!;
  if (p.act === act || p.kind === "guard" || p.sworn) return false;
  let with_ = 0, own = 0;
  for (const j of near) {
    const o = s.crowd[j]!, n = o.kind === "star" ? star : 1;
    if (o.act === act) with_ += n;
    else if (o.act && o.act === p.act) own += n;
  }
  if (act === 1 && p.kind === "rebel" && !p.boss) return with_ >= 1 && with_ <= 2 && with_ > own;
  // Those who are devoted take one more to win back.
  return with_ >= needs(s, seat, beat) + (act === 2 && p.act === 1 ? has(s, "loyal") : 0) && with_ > own;
}
/** Goes round after round until nobody else follows. `each` hears of every round and may stop it by returning false. */
function spread(s: State, from: readonly number[], act: Act, first: number, each: (who: number[], step: number, jumped: number[]) => boolean | void) {
  const q = square(s), star = 2 + has(s, "idol"), idle = (i: number) => s.crowd[i]!;
  let edge = new Set<number>(), jumps: number[] = [];
  const stir = (who: readonly number[]) => {
    edge = new Set();
    jumps = [];
    for (const i of who) {
      for (const j of q.near[i]!) edge.add(j);
      const m = idle(i).mate;
      if (act === 1 && m >= 0 && idle(m).act !== act) jumps.push(m);
    }
  };
  stir(from);
  for (let step = 1; ; step++) {
    const next = [...edge].filter((i) => !jumps.includes(i) && sways(s, q.near[i]!, i, act, first + step, star));
    next.push(...jumps);
    if (!next.length) return;
    for (const i of next) idle(i).act = act;
    if (each(next, step, jumps) === false) return;
    stir(next);
  }
}
const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);

/** What someone counts for, apart from the beat they follow on. */
function worth(s: State, seat: number, was: Act) {
  const p = s.crowd[seat]!, q = square(s);
  let n = was === 2 ? DEFECT + 4 * has(s, "defect") : 1;
  if (p.kind === "rebel") n *= 1 + 7 * has(s, "revolt");
  if (p.kind === "elder") n *= 1 + 14 * has(s, "respect");
  if (q.near[seat]!.length < 6) n *= 1 + 3 * has(s, "edge");
  return n;
}

/** Plays a move: whom it sways, and everyone who follows after. */
function perform(s: State, move: MoveId, seat: number, ev: Event[]) {
  const q = square(s), who = reach(s, move, seat).filter((i) => s.crowd[i]!.kind !== "guard");
  const warmed = move === "hype" ? circle(q, seat, 2).filter((i) => s.crowd[i]!.kind !== "guard") : [];
  for (const i of warmed) s.crowd[i]!.warm++;
  ev.push({ t: "move", move, seat, who, warmed });
  let start = (move === "whisper" ? WHISPER_BEAT : 0) + (s.played ? 0 : 8 * has(s, "spark")) + 3 * has(s, "gossip"), times = s.luck * (1 + 0.25 * has(s, "charm")) * (move === "drum" ? 3 : 1), beats = 0, gained = 0;
  if (s.turns === 1) times *= 1 + 2 * has(s, "finale");
  const swayed: Partial<Record<Kind, number>> = {};
  let captured = 0, moved = 0;
  /** Counts a wave, and lets those in it who are more than followers have their effect. */
  const count = (list: readonly number[], was: readonly Act[], step: number, jumped: readonly number[]) => {
    start += jumped.length ? 3 * has(s, "lovers") : 0;
    const beat = Math.max(1, start + step + (step ? 0 : 10 * has(s, "loud")));
    let mult = times * (beat >= 10 ? 1 + has(s, "echo") : 1);
    if (list.length <= 2 && step) mult *= 1 + 5 * has(s, "domino");
    if (list.length >= 6) mult *= 1 + has(s, "boom");
    const heat = Math.round(sum(list.map((i, k) => worth(s, i, was[k]!))) * beat * mult);
    gained += heat;
    s.heat += heat;
    s.tally.swayed += list.length;
    s.tally.wave = Math.max(s.tally.wave, list.length);
    ev.push({ t: "wave", beat, step, who: [...list], heat, act: 1 });
    moved += list.length;
    list.forEach((i) => {
      const p = s.crowd[i]!;
      swayed[p.kind] = (swayed[p.kind] ?? 0) + 1;
      if (p.kind === "band") for (const j of circle(q, i, 1 + has(s, "party")).slice(1)) s.crowd[j]!.warm++;
      if (p.kind === "press") start += PRESS_BEATS;
      if (!p.boss) return;
      // The rival comes over, and his people no longer know what to do.
      p.boss = false;
      const lost = s.crowd.flatMap((o, j) => (o.act === 2 ? [j] : [])), prize = Math.round(CAPTURE * beat * times);
      for (const j of lost) (s.crowd[j]!.act = 0), s.crowd[j]!.warm++;
      s.heat += prize;
      gained += prize;
      s.tally.captured++;
      captured++;
      ev.push({ t: "capture", seat: i, heat: prize, lost });
    });
  };
  const fresh = who.filter((i) => s.crowd[i]!.act !== 1), before = fresh.map((i) => s.crowd[i]!.act);
  for (const i of who) {
    s.crowd[i]!.act = 1;
    if (move === "vow") s.crowd[i]!.sworn = true;
  }
  if (fresh.length) count(fresh, before, 0, []);
  // Who did what is needed after they have changed their minds, so it is kept from before.
  let acts = s.crowd.map((p) => p.act);
  spread(s, who, 1, start, (list, step, jumped) => {
    count(list, list.map((i) => acts[i]!), step, jumped);
    acts = s.crowd.map((p) => p.act);
    beats = step;
  });
  if (has(s, "roll") && s.streak > 6 && beats > 6) {
    const heat = Math.round(gained * has(s, "roll"));
    s.heat += heat;
    ev.push({ t: "bonus", why: "roll", heat });
  }
  s.streak = beats;
  s.tally.chain = Math.max(s.tally.chain, beats);
  const learn = (id: SecretId, when: boolean) => when && ev.push({ t: "secret", id });
  learn("long", beats >= 50);
  learn("whisper", move === "whisper" && moved >= 100);
  learn("both", captured > 1);
  learn("late", captured > 0 && s.turns === 1);
  learn("lovers", (swayed.pair ?? 0) >= 12);
  learn("rebels", (swayed.rebel ?? 0) >= 10);
  learn("elders", (swayed.elder ?? 0) >= 12);
}

/** Share of all who could follow that does. */
export function shareOf(s: State) {
  let mine = 0, all = 0;
  for (const p of s.crowd) if (p.kind !== "guard") all++, (mine += p.act === 1 ? 1 : 0);
  return mine / all;
}
/** Those who lack but one neighbour to follow you. */
export function almost(s: State): number[] {
  const q = square(s), star = 2 + has(s, "idol");
  return s.crowd.flatMap((p, i) => (p.act !== 1 && p.kind !== "guard" && p.kind !== "rebel" && !p.sworn && needs(s, i) - sum(q.near[i]!.map((j) => (s.crowd[j]!.act === 1 ? (s.crowd[j]!.kind === "star" ? star : 1) : 0))) === 1 ? [i] : []));
}
/** What the other side does once your wave has come to rest. */
function answer(s: State, ev: Event[]) {
  const q = square(s), cold = troubleOf(s) === "cold" ? 3 : 2;
  if (!has(s, "loyal")) {
    // Nobody likes to be the only one.
    const alone = s.crowd.flatMap((p, i) => (p.act === 1 && !p.sworn && q.near[i]!.filter((j) => s.crowd[j]!.act === 1).length < cold ? [i] : []));
    for (const i of alone) s.crowd[i]!.act = 0;
    if (alone.length) ev.push({ t: "drift", who: alone });
  }
  s.crowd.forEach((p, seat) => {
    if (!p.boss) return;
    const who = circle(q, seat, 1).filter((i) => s.crowd[i]!.kind !== "guard" && !s.crowd[i]!.sworn && s.crowd[i]!.act !== 2);
    // Around his own circle he looks for one more to start from.
    const rim = shuffle(s, circle(q, seat, 4).filter((i) => !who.includes(i) && s.crowd[i]!.act !== 2 && s.crowd[i]!.kind !== "guard" && !s.crowd[i]!.sworn && q.near[i]!.some((j) => s.crowd[j]!.act === 2)));
    who.push(...rim.slice(0, 2 + (troubleOf(s) === "duel" ? 2 : 0) + Math.floor(s.night / 6)));
    for (const i of who) s.crowd[i]!.act = 2;
    ev.push({ t: "rival", seat, who });
    spread(s, [...who, seat], 2, 0, (list, step) => {
      ev.push({ t: "wave", beat: 0, step, who: list, heat: 0, act: 2 });
      return step < 6;
    });
  });
}

// ---- nights ----

function draw(s: State) {
  if (!s.bag.length) s.bag = shuffle(s, [...s.deck]);
  return s.bag.pop()!;
}
function gather(s: State) {
  const q = square(s), n = q.x.length, mix = { ...mixOf(s.night) }, trouble = troubleOf(s);
  mix.kid = (mix.kid ?? 0) + 7 * has(s, "school") + 3 * has(s, "swarm");
  mix.pair = (mix.pair ?? 0) + 6 * has(s, "lovers");
  mix.star = (mix.star ?? 0) + 4 * has(s, "idol");
  mix.band = (mix.band ?? 0) + 3 * has(s, "party");
  mix.rebel = (mix.rebel ?? 0) + 5 * has(s, "revolt");
  if (trouble === "patrol") mix.guard = (mix.guard ?? 0) + 6;
  const kinds = Object.entries(mix).flatMap(([k, share]) => Array<Kind>(Math.round((n * share!) / 100)).fill(k as Kind)).slice(0, n);
  while (kinds.length < n) kinds.push("plain");
  s.crowd = shuffle(s, kinds).map((kind) => ({ kind, act: 0, warm: 0, sworn: false, mate: -1, boss: false }));
  const pairs = s.crowd.flatMap((p, i) => (p.kind === "pair" ? [i] : []));
  if (pairs.length & 1) s.crowd[pairs.pop()!]!.kind = "plain";
  for (let i = 0; i < pairs.length; i += 2) (s.crowd[pairs[i]!]!.mate = pairs[i + 1]!), (s.crowd[pairs[i + 1]!]!.mate = pairs[i]!);
  // Rivals stand where they have room, away from the edge and from each other.
  const bosses = (s.night > 2 ? 1 : 0) + (s.night > 8 ? 1 : 0) + (s.night > 16 ? 1 : 0) + (trouble === "duel" ? 1 : 0), taken: number[] = [];
  for (const i of shuffle(s, q.x.map((_, i) => i))) {
    if (taken.length >= bosses) break;
    if (circle(q, i, 2).length < 19 || taken.some((j) => Math.hypot(q.x[i]! - q.x[j]!, q.z[i]! - q.z[j]!) < 6)) continue;
    taken.push(i);
    s.crowd[i] = { kind: "plain", act: 2, warm: 0, sworn: false, mate: -1, boss: true };
    for (const j of q.near[i]!) if (s.crowd[j]!.kind !== "guard") s.crowd[j]!.act = 2;
  }
  for (const p of s.crowd) if (p.mate >= 0 && s.crowd[p.mate]!.kind !== "pair") p.mate = -1;
}
function dusk(s: State, ev: Event[]) {
  s.night++;
  s.heat = s.played = s.streak = 0;
  s.offer = [];
  s.phase = "play";
  s.turns = turnsOf(s) - s.owed;
  s.owed = 0;
  gather(s);
  s.hand = [];
  while (s.hand.length < HAND + has(s, "wide")) s.hand.push(draw(s));
  ev.push({ t: "night", night: s.night, trouble: troubleOf(s) });
}
function offers(s: State): Offer[] {
  const laws = shuffle(s, LAW_IDS.filter((id) => has(s, id) < LAWS[id].max && (id !== "cheer" || s.flops > 0)));
  // After a second flop there is always a way to make up for one.
  if (s.flops > 1 && laws.includes("cheer")) laws.unshift(...laws.splice(laws.indexOf("cheer"), 1));
  const out: Offer[] = laws.slice(0, 3).map((id) => ({ t: "law", id })), moves = shuffle(s, MOVE_IDS.filter((id) => !s.deck.includes(id)));
  if (moves.length && (s.night === 1 || roll(s) < 0.5)) out[2] = { t: "move", id: moves[0]! };
  return out;
}
/** What the crowd would be worth if the night ended now: the share that follows, what that multiplies all heat by, and the heat it comes to. */
export function tally(s: State) {
  const share = shareOf(s);
  let times = SHARES.filter((x) => share >= x.at).at(-1)?.times ?? 1;
  if (share === 1) times *= (1 + has(s, "full")) * (1 + 0.5 * has(s, "early") * s.turns);
  return { share, times, heat: Math.round(s.heat * times) };
}
function finish(s: State, ev: Event[]) {
  const { share, times, heat } = tally(s), more = heat - s.heat;
  s.heat = heat;
  if (share === 1) {
    s.tally.full++;
    ev.push({ t: "secret", id: "all" });
    if (s.played === 1 && s.night > 1) ev.push({ t: "secret", id: "once" });
  }
  if (!share) ev.push({ t: "secret", id: "alone" });
  ev.push({ t: "share", share, times, heat: more });
  const goal = goalOf(s);
  s.turns = 0;
  s.total += s.heat;
  s.tally.best = Math.max(s.tally.best, s.heat);
  if (s.heat >= goal) {
    ev.push({ t: "dawn", heat: s.heat, goal });
    if (gloryOf(s.heat, goal) === GLORY.length) ev.push({ t: "secret", id: "legend" });
  } else {
    s.flops++;
    s.tally.flops++;
    ev.push({ t: "flop", heat: s.heat, goal, flops: s.flops });
    if (s.flops >= FLOPS) {
      s.phase = "over";
      ev.push({ t: "over" });
      return;
    }
  }
  if (s.night === LAST_NIGHT && !s.endless) {
    s.phase = "won";
    ev.push({ t: "won" });
    if (!s.tally.flops) ev.push({ t: "secret", id: "clean" });
    return;
  }
  if (s.night >= ASK_FROM && s.night % ASK_EVERY === 0) {
    const own = LAW_IDS.filter((id) => has(s, id) && id !== "cheer"), stakes: Stake[] = [{ t: "turn" }];
    if (own.length) stakes.push({ t: "law", id: own[Math.floor(roll(s) * own.length)]! });
    // The last chance is never at stake: a throw of wood does not end a run.
    if (s.flops < FLOPS - 1) stakes.push({ t: "flop" });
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

export function newGame(seed: number, rank = 0): State {
  const s: State = {
    rng: seed | 0, rank, night: 0, crowd: [], turns: 0, played: 0, hand: [], bag: [], deck: [...STARTERS], laws: {}, troubles: [], heat: 0, total: 0, flops: 0, streak: 0,
    phase: "play", offer: [], ask: null, luck: 1, owed: 0, endless: false, tally: { swayed: 0, chain: 0, best: 0, captured: 0, full: 0, wave: 0, flops: 0 },
  };
  const troubles = shuffle(s, TROUBLE_IDS.filter((t) => t !== "duel"));
  s.troubles = [troubles[0]!, troubles[1]!, "duel", ...troubles.slice(2)];
  dusk(s, []);
  return s;
}
export const clone = (s: State): State => ({ ...s, crowd: s.crowd.map((p) => ({ ...p })), hand: [...s.hand], bag: [...s.bag], deck: [...s.deck], laws: { ...s.laws }, offer: [...s.offer], ask: s.ask && { ...s.ask }, tally: { ...s.tally } });
export const canRest = (s: State) => s.phase === "play" && s.played > 0 && tally(s).heat >= goalOf(s);
export const canPlay = (s: State, hand: number, seat: number) => s.phase === "play" && s.turns > 0 && hand < s.hand.length && !!s.crowd[seat] && s.crowd[seat]!.kind !== "guard";

/** Applies one action. Illegal ones change nothing and return no events. */
export function step(s: State, a: Action): Event[] {
  const ev: Event[] = [];
  switch (a.t) {
    case "play": {
      if (!canPlay(s, a.hand, a.seat)) return ev;
      const [move] = s.hand.splice(a.hand, 1);
      perform(s, move!, a.seat, ev);
      s.turns--;
      s.played++;
      if (shareOf(s) === 1) return finish(s, ev), ev;
      answer(s, ev);
      if (!s.turns) finish(s, ev);
      else s.hand.push(draw(s));
      break;
    }
    case "rest":
      if (canRest(s)) finish(s, ev);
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
      dusk(s, ev);
      break;
    }
    case "onward":
      if (s.phase !== "won") return ev;
      s.endless = true;
      // Whoever got this far on the last chance sets out again with one to spare.
      s.flops = Math.min(s.flops, FLOPS - 2);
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
/** The first few beats of what a move would set off: whom it sways itself, and then who follows, beat by beat. */
export function glimpse(s: State, hand: number, seat: number, beats = sightOf(s)): number[][] {
  if (!canPlay(s, hand, seat)) return [];
  const next = clone(s), who = reach(next, next.hand[hand]!, seat).filter((i) => next.crowd[i]!.kind !== "guard"), out = [who.filter((i) => next.crowd[i]!.act !== 1)];
  if (next.hand[hand] === "hype") for (const i of circle(square(next), seat, 2)) next.crowd[i]!.warm++;
  for (const i of who) next.crowd[i]!.act = 1;
  if (beats) spread(next, who, 1, 0, (list, step) => {
    out.push([...list]);
    return step < beats;
  });
  return out;
}
