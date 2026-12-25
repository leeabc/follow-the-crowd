import { expect, test } from "bun:test";
import { ASK_EVERY, ASK_FROM, CUPS, FLOPS, HAND, LAST_NIGHT, LAW_IDS, MOVE_IDS, RUNGS, SHARES, SIZES, STARTERS, TURNS } from "../src/content.ts";
import type { Kind, LawId } from "../src/content.ts";
import { canPlay, canRest, circle, clone, glimpse, goalOf, needs, newGame, reach, shareOf, square, step, tally, turnsOf } from "../src/rules.ts";
import type { Event, State } from "../src/rules.ts";

/** Tonight's square with nobody special on it. */
function plain(night = 1, kind: Kind = "plain"): State {
  const s = newGame(1);
  s.night = night;
  const n = square(s).x.length;
  s.crowd = Array.from({ length: n }, () => ({ kind, act: 0, warm: 0, sworn: false, mate: -1, boss: false }));
  s.hand = ["clap", "clap", "clap"];
  s.turns = TURNS;
  return s;
}
const middle = (s: State) => square(s).at.get((0 + 64) * 128 + 0 + 64)!;
const all = <T extends Event["t"]>(ev: Event[], t: T) => ev.filter((e): e is Extract<Event, { t: T }> => e.t === t);
/** The evening of any night, with whatever else is said to be so. */
function evening(night: number, seed = 1, more: Partial<State> = {}): State {
  const s = newGame(seed);
  Object.assign(s, { night: night - 1, endless: night > LAST_NIGHT, phase: "choose", offer: [{ t: "law", id: "echo" }], ...more });
  step(s, { t: "take", i: 0 });
  return s;
}
/** The state a run is in when the gods may be asked. */
function asking(seed = 1, flops = 0): State {
  const s = Object.assign(evening(ASK_FROM, seed), { turns: 1, heat: 1e12, flops });
  step(s, { t: "play", hand: 0, seat: s.crowd.findIndex((p) => p.kind !== "guard") });
  return s;
}

test("neighbours know each other, and nobody has more than six", () => {
  const q = square(newGame(1));
  q.near.forEach((list, i) => {
    expect(list.length).toBeLessThanOrEqual(6);
    for (const j of list) expect(q.near[j]).toContain(i);
  });
});

test("people follow exactly when enough neighbours do", () => {
  for (const [kind, n] of [["kid", 1], ["easy", 2], ["plain", 3], ["stiff", 4], ["elder", 5]] as const) {
    const s = plain(1, "guard"), seat = middle(s), near = square(s).near[seat]!;
    s.crowd[seat]!.kind = kind;
    for (const i of near) s.crowd[i]!.kind = "elder";
    expect(needs(s, seat)).toBe(n);
    s.hand = ["whisper"];
    for (let already = 0; already < 6; already++) {
      const next = clone(s);
      near.slice(0, already).forEach((i) => (next.crowd[i]!.act = 1));
      expect(glimpse(next, 0, near[already]!)[1]?.includes(seat) ?? false, `${kind} with ${already + 1}`).toBe(already + 1 >= n);
    }
  }
});

test("later beats are worth more, and all the heat of a night is accounted for", () => {
  const s = plain(1, "kid"), before = clone(s), ev = step(s, { t: "play", hand: 0, seat: middle(s) }), waves = all(ev, "wave");
  expect(waves.length).toBeGreaterThan(3);
  waves.forEach((w, i) => i > 1 && expect(w.heat / w.who.length).toBeGreaterThan(waves[i - 1]!.heat / waves[i - 1]!.who.length));
  expect(waves.reduce((n, w) => n + w.who.length, 0)).toBe(before.crowd.length);
  const more = all(ev, "share")[0]!.heat;
  expect(waves.reduce((n, w) => n + w.heat, 0) + more).toBe(s.total);
  expect(all(ev, "share")[0]!.times).toBe(SHARES.at(-1)!.times);
});

test("what is foreseen is what happens", () => {
  for (let seed = 1; seed < 30; seed++) {
    const s = newGame(seed), seat = s.crowd.findIndex((p, i) => i > 30 && p.kind !== "guard"), seen = glimpse(s, 0, seat), was = clone(s), waves = all(step(s, { t: "play", hand: 0, seat }), "wave").filter((w) => w.act === 1);
    expect(was.crowd.every((p) => p.act !== 1)).toBe(true);
    seen.forEach((who, i) => who.length && expect(waves[i]?.who.toSorted()).toEqual(who.toSorted()));
  }
});

test("a glimpse changes nothing", () => {
  const s = newGame(3), was = JSON.stringify(s);
  s.hand.forEach((_, i) => glimpse(s, i, 40, 9));
  expect(JSON.stringify(s)).toBe(was);
});

test("every move sways whom its text says, and nobody twice", () => {
  const s = plain(8), seat = middle(s), size: Partial<Record<string, number>> = { clap: 7, vow: 7, wave: 9, dash: 9, whisper: 1, hype: 1, stars: 7, horn: 19, drum: 3, call: 1, turn: 1 };
  for (const id of MOVE_IDS) {
    const who = reach(s, id, seat);
    expect(new Set(who).size, id).toBe(who.length);
    if (size[id]) expect(who.length, id).toBe(size[id]!);
  }
  expect(reach(s, "twin", 3).length).toBeGreaterThan(8);
  s.crowd[circle(square(s), seat, 4).at(-1)!]!.kind = "kid";
  expect(reach(s, "call", seat).length).toBe(2);
});

test("a couple follows across any distance", () => {
  const s = plain(3), a = middle(s), b = 0;
  Object.assign(s.crowd[a]!, { kind: "pair", mate: b });
  Object.assign(s.crowd[b]!, { kind: "pair", mate: a });
  step(s, { t: "play", hand: 0, seat: a });
  expect(s.crowd[b]!.act === 1 || shareOf(s) < 1).toBe(true);
  const s2 = plain(3);
  Object.assign(s2.crowd[a]!, { kind: "pair", mate: b });
  Object.assign(s2.crowd[b]!, { kind: "pair", mate: a });
  expect(glimpse(s2, 0, a)[1]).toContain(b);
});

test("rebels follow the few and not the many", () => {
  const s = plain(3, "guard"), seat = middle(s), near = square(s).near[seat]!;
  s.crowd[seat]!.kind = "rebel";
  for (const i of near) s.crowd[i]!.kind = "elder";
  s.hand = ["whisper"];
  expect(glimpse(s, 0, near[0]!)[1]).toEqual([seat]);
  for (const i of near.slice(0, 3)) s.crowd[i]!.act = 1;
  expect(glimpse(s, 0, near[4]!)[1]).toBeUndefined();
});

test("winning over the rival sets his people free", () => {
  const s = plain(3, "kid"), seat = middle(s);
  Object.assign(s.crowd[seat]!, { kind: "plain", act: 2, boss: true });
  for (const i of square(s).near[seat]!) s.crowd[i]!.act = 2;
  const ev = step(s, { t: "play", hand: 0, seat });
  expect(all(ev, "capture")).toHaveLength(1);
  expect(s.crowd.some((p) => p.boss || p.act === 2)).toBe(false);
  expect(s.tally.captured).toBe(1);
});

test("a night may end early only once there is heat enough", () => {
  const s = plain(3);
  expect(canRest(s)).toBe(false);
  expect(step(s, { t: "rest" })).toEqual([]);
  s.played = 1;
  s.heat = goalOf(s);
  const { heat } = tally(s);
  expect(all(step(s, { t: "rest" }), "dawn")[0]!.heat).toBe(heat);
  expect(s.phase).toBe("choose");
});

test("three cold nights end a run, and no more than three", () => {
  const s = newGame(5);
  let n = 0;
  while (s.phase !== "over") {
    if (s.phase === "choose") step(s, { t: "take", i: s.offer.findIndex((o) => o.id !== "cheer") });
    else {
      s.heat = 0;
      s.turns = 1;
      s.crowd.forEach((p) => (p.act = 0));
      s.crowd.forEach((p) => (p.kind = "elder"));
      s.hand[0] = "whisper";
      n += all(step(s, { t: "play", hand: 0, seat: 0 }), "flop").length;
    }
  }
  expect(n).toBe(FLOPS);
  expect(step(s, { t: "play", hand: 0, seat: 0 })).toEqual([]);
});

test("the gods are asked late, never put the last chance at stake, and never end a run", () => {
  for (let seed = 1; seed < 200; seed++) {
    const early = Object.assign(evening(ASK_FROM - ASK_EVERY + (seed % ASK_EVERY), seed), { turns: 1, heat: 1e12 });
    step(early, { t: "play", hand: 0, seat: early.crowd.findIndex((p) => p.kind !== "guard") });
    expect(early.phase).not.toBe("ask");
    const a = asking(seed, seed % FLOPS), { stakes } = a.ask!, i = seed % stakes.length;
    expect(stakes.length).toBeGreaterThan(1);
    expect(stakes.some((x) => x.t === "flop")).toBe(a.flops < FLOPS - 1);
    step(a, { t: "stake", i });
    for (let k = 0; k < 60 && a.phase === "ask" && a.ask!.rung < RUNGS.length; k++) step(a, { t: "throw" });
    step(a, { t: "keep" });
    expect(["choose"]).toContain(a.phase);
    expect(a.flops).toBeLessThan(FLOPS);
  }
});

test("the blocks fall as often as they say, a yes raises all heat for good, and a no costs what was put up", () => {
  const seen = { yes: 0, laugh: 0, no: 0 };
  let blessed = 0, cursed = 0;
  for (let seed = 1; seed < 1500; seed++) {
    const s = asking(seed), laws = { ...s.laws }, i = seed % 3;
    step(s, { t: "stake", i });
    const stake = s.ask!.stakes[i]!, [first] = all(step(s, { t: "throw" }), "cups");
    seen[first!.cup]++;
    if (first!.cup === "no") {
      cursed++;
      expect(s.luck).toBe(1);
      if (stake.t === "flop") expect(s.flops).toBe(1);
      if (stake.t === "law") expect(s.laws[stake.id]).toBe(laws[stake.id]! - 1);
      step(s, { t: "take", i: 0 });
      if (stake.t === "turn") expect(s.turns).toBe(turnsOf(s) - 1);
    } else if (first!.cup === "yes") {
      blessed++;
      step(s, { t: "keep" });
      expect(s.luck).toBe(RUNGS[0]);
      expect(s.flops).toBe(0);
    } else {
      expect(step(s, { t: "keep" })).toEqual([]);
      expect(s.ask!.rung).toBe(0);
    }
  }
  const n = seen.yes + seen.laugh + seen.no;
  for (const cup of ["yes", "laugh", "no"] as const) expect(Math.abs(seen[cup] / n - CUPS[cup].odds)).toBeLessThan(0.04);
  expect(blessed && cursed).toBeTruthy();
});

test("a run never gets stuck, however many fashions it has", () => {
  const s = evening(40, 11, { deck: [...STARTERS, ...MOVE_IDS], laws: Object.fromEntries(LAW_IDS.map((id) => [id, id === "charm" ? 5 : 3])) });
  for (let k = 0; k < 6; k++) {
    s.heat = 1e15;
    s.turns = 1;
    step(s, { t: "play", hand: 0, seat: s.crowd.findIndex((p) => p.kind !== "guard") });
    if (s.phase === "ask") step(s, { t: "stake", i: null });
    expect(s.phase).toBe("choose");
    expect(s.offer.length).toBeGreaterThan(0);
    step(s, { t: "take", i: 0 });
    expect(["play"]).toContain(s.phase);
    expect(s.hand.length).toBeGreaterThanOrEqual(HAND);
  }
});

test("runs are the same for the same seed, survive being saved, and winning leads on into endless nights", () => {
  const play = (save: boolean) => {
    let s = newGame(77);
    for (let k = 0; k < 400 && s.phase !== "over" && s.night < LAST_NIGHT + 3; k++) {
      if (save) s = JSON.parse(JSON.stringify(s)) as State;
      if (s.phase === "won") step(s, { t: "onward" });
      else if (s.phase === "choose") step(s, { t: "take", i: k % s.offer.length });
      else if (s.phase === "ask") step(s, { t: "stake", i: null });
      else {
        const seat = s.crowd.findIndex((p, i) => i > (k * 37) % s.crowd.length && p.act !== 1 && p.kind !== "guard");
        s.heat += 1e9;
        step(s, { t: "play", hand: 0, seat: canPlay(s, 0, seat) ? seat : s.crowd.findIndex((p) => p.kind !== "guard") });
      }
    }
    return s;
  };
  const a = play(false);
  expect(JSON.stringify(play(true))).toBe(JSON.stringify(a));
  expect(a.endless).toBe(true);
  expect(a.night).toBeGreaterThan(LAST_NIGHT);
  expect(a.crowd.length).toBeGreaterThan(SIZES.at(-1)! * 0.9);
});

test("a fashion that asks for nothing else always helps", () => {
  // Off the centre, so that the wave grows unevenly and reaches the edge late.
  const base = plain(8, "kid"), seat = 3, heat = (laws: Partial<Record<LawId, number>>) => {
    const t = clone(base);
    t.laws = laws;
    return all(step(t, { t: "play", hand: 0, seat }), "wave").reduce((n, w) => n + w.heat, 0);
  };
  for (const id of ["echo", "loud", "spark", "gossip", "charm", "boom", "edge"] as const) expect(heat({ [id]: 1 }), id).toBeGreaterThan(heat({}));
});
