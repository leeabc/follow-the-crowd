import { expect, test } from "bun:test";
import { ASK_EVERY, ASK_FROM, CUPS, DEBUT, FLOPS, FULL, HAND, KINDS, LAST_NIGHT, LAW_IDS, LAWS, MOVE_IDS, PUSHES, RUNGS, SIZES, STARTERS, TURNS } from "../src/content.ts";
import type { Kind, LawId } from "../src/content.ts";
import { almost, canPlay, cells, circle, clone, crewOf, glimpse, goalOf, newGame, reach, shareOf, square, step, troubleOf, turnsOf } from "../src/rules.ts";
import type { Event, State } from "../src/rules.ts";

/** Tonight's square with nobody special on it. */
function plain(night = 1, kind: Kind = "plain"): State {
  const s = newGame(1);
  s.night = night;
  s.crowd = Array.from({ length: square(s).x.length }, () => ({ kind, act: 0, warm: 0, mate: -1, boss: false }));
  s.hand = ["stomp", "stomp", "stomp"];
  s.turns = TURNS;
  s.pushes = 0;
  return s;
}
const middle = (s: State) => square(s).at.get((0 + 64) * 128 + 0 + 64)!;
const all = <T extends Event["t"]>(ev: Event[], t: T) => ev.filter((e): e is Extract<Event, { t: T }> => e.t === t);
const play = (s: State, seat: number, hand = 0) => step(s, { t: "play", hand, seat });
/** Lets every act run its course without a push. */
function whole(s: State, seat: number, hand = 0) {
  const ev = play(s, seat, hand);
  while (s.phase === "push") ev.push(...step(s, { t: "let" }));
  return ev;
}
/** The evening of any night, with whatever else is said to be so. */
function evening(night: number, seed = 1, more: Partial<State> = {}): State {
  const s = newGame(seed);
  Object.assign(s, { night: night - 1, endless: night > LAST_NIGHT, phase: "choose", offer: [{ t: "law", id: "echo" }], ...more });
  step(s, { t: "take", i: 0 });
  return s;
}
const anybody = (s: State) => s.crowd.findIndex((p) => p.kind !== "guard" && !p.boss);
/** The state a run is in when the gods may be asked. */
function asking(seed = 1, flops = 0): State {
  const s = Object.assign(evening(ASK_FROM, seed), { turns: 1, heat: 1e12, flops });
  whole(s, anybody(s));
  return s;
}

test("neighbours know each other, and nobody has more than six", () => {
  const q = square(newGame(1));
  q.near.forEach((list, i) => {
    expect(list.length).toBeLessThanOrEqual(6);
    for (const j of list) expect(q.near[j]).toContain(i);
  });
});

test("people dance exactly when the cells at their feet are full", () => {
  for (const [kind, n] of [["kid", 1], ["easy", 2], ["plain", 3], ["stiff", 4], ["elder", 5]] as const) {
    const s = plain(1, "guard"), seat = middle(s), near = square(s).near[seat]!;
    s.crowd[seat]!.kind = kind;
    for (const i of near) s.crowd[i]!.kind = "elder";
    expect(cells(s, seat)).toEqual({ need: n, have: 0 });
    s.hand = ["lantern"];
    for (let already = 0; already < 6; already++) {
      const next = clone(s);
      near.slice(0, already).forEach((i) => (next.crowd[i]!.act = 1));
      expect(cells(next, seat).have).toBe(already);
      expect(glimpse(next, { t: "play", hand: 0, seat: near[already]! })!.beats[1]?.includes(seat) ?? false, `${kind} with ${already + 1}`).toBe(already + 1 >= n);
    }
  }
});

test("once an act is over nobody is left standing with all cells lit", () => {
  for (let seed = 1; seed < 60; seed++) {
    const s = evening(1 + (seed % 14), seed, { pushes: 0 });
    s.pushes = 0;
    play(s, anybody(s));
    // The rival has had his turn by now, and those he took back do not count as standing.
    if (s.phase === "play") s.crowd.forEach((p, i) => !p.act && p.kind !== "guard" && p.kind !== "rebel" && expect(cells(s, i, 1, 0).have, KINDS[p.kind].name).toBeLessThan(cells(s, i, 1, 0).need));
  }
});

test("heat is the crowd times the chain, and nothing else is added", () => {
  for (let seed = 1; seed < 40; seed++) {
    const s = evening(1 + (seed % 12), seed);
    let heat = 0;
    for (const e of whole(s, anybody(s))) if (e.t === "score") {
      expect(e.heat).toBe(Math.round(e.crew * e.chain * e.times.reduce((n, x) => n * x.by, 1)));
      heat += e.heat;
    }
    expect(s.heat).toBe(heat);
  }
});

test("a whole square that dances counts double", () => {
  const s = plain(1, "kid"), n = s.crowd.length, score = all(play(s, middle(s)), "score")[0]!;
  expect(score.full).toBe(true);
  expect(score.crew).toBe(n);
  expect(score.times).toEqual([{ why: "all", by: FULL }]);
  expect(s.tally.full).toBe(1);
});

test("what is foreseen is what happens", () => {
  for (let seed = 1; seed < 40; seed++) {
    const s = evening(1 + (seed % 12), seed), seat = s.crowd.findIndex((p, i) => i > 15 && p.kind !== "guard" && !p.boss && p.act !== 1), seen = glimpse(s, { t: "play", hand: 0, seat })!, waves = all(play(s, seat), "wave").filter((w) => w.act === 1);
    seen.beats.forEach((who, i) => expect(waves[i]?.who.toSorted()).toEqual(who.toSorted()));
    if (seen.ends) expect(waves.length).toBe(seen.beats.length);
  }
});

test("a glimpse changes nothing", () => {
  const s = evening(5, 3), was = JSON.stringify(s);
  s.hand.forEach((_, hand) => glimpse(s, { t: "play", hand, seat: 40 }, 9));
  expect(JSON.stringify(s)).toBe(was);
});

test("every act gets hold of as many as its text says, nobody twice, and never of the rival", () => {
  const s = plain(8), seat = middle(s), size: Partial<Record<string, number>> = { stomp: 7, crackers: 9, rockets: 8, drum: 1, hops: 9, wheel: 12, lion: 7, dragon: 15, bass: 19, twin: 14, lantern: 1, thread: 9 };
  for (const id of MOVE_IDS) {
    const { who } = reach(s, id, id === "twin" ? 20 : seat);
    expect(new Set(who).size, id).toBe(who.length);
    if (size[id]) expect(who.length, id).toBe(size[id]!);
  }
  expect(reach(s, "drum", seat).warmed).toHaveLength(19);
  const boss = square(s).near[seat]![0]!;
  Object.assign(s.crowd[boss]!, { act: 2, boss: true });
  for (const id of MOVE_IDS) expect(reach(s, id, seat).who, id).not.toContain(boss);
  expect(canPlay(s, 0, boss)).toBe(false);
});

test("rockets look for the willing and the lion for the stubborn", () => {
  const s = plain(8, "stiff"), seat = middle(s), near = circle(square(s), seat, 2).slice(1);
  near.slice(0, 5).forEach((i) => (s.crowd[i]!.kind = "kid"));
  near.slice(5, 9).forEach((i) => (s.crowd[i]!.kind = "elder"));
  for (const i of near.slice(0, 5)) expect(reach(s, "rockets", seat).who).toContain(i);
  for (const i of near.slice(5, 9)) expect(reach(s, "lion", seat).who).toContain(i);
});

test("a couple follows across any distance", () => {
  const s = plain(4), a = middle(s), b = 0;
  Object.assign(s.crowd[a]!, { kind: "pair", mate: b });
  Object.assign(s.crowd[b]!, { kind: "pair", mate: a });
  expect(glimpse(s, { t: "play", hand: 0, seat: a })!.beats[1]).toContain(b);
});

test("rebels follow the few and not the many", () => {
  const s = plain(3, "guard"), seat = middle(s), near = square(s).near[seat]!;
  s.crowd[seat]!.kind = "rebel";
  for (const i of near) s.crowd[i]!.kind = "elder";
  s.hand = ["lantern"];
  expect(glimpse(s, { t: "play", hand: 0, seat: near[0]! })!.beats[1]).toEqual([seat]);
  for (const i of near.slice(0, 3)) s.crowd[i]!.act = 1;
  expect(glimpse(s, { t: "play", hand: 0, seat: near[4]! })!.beats[1]).toBeUndefined();
});

test("the rival gives up once four around him dance with you, and his people are free", () => {
  const s = plain(3), seat = middle(s), near = square(s).near[seat]!;
  Object.assign(s.crowd[seat]!, { act: 2, boss: true });
  for (const i of near.slice(0, 3)) s.crowd[i]!.act = 1;
  s.crowd[near[4]!]!.act = 2;
  s.hand = ["lantern"];
  const ev = play(s, near[3]!), [capture] = all(ev, "capture");
  expect(capture).toEqual({ t: "capture", seat, lost: [near[4]!] });
  expect(all(ev, "boost").some((b) => b.why === "boss")).toBe(true);
  expect(s.crowd.some((p) => p.boss)).toBe(false);
});

test("a push is offered only where one neighbour is missing, carries the chain on, and is used up", () => {
  let pushed = 0;
  for (let seed = 1; seed < 80; seed++) {
    const s = evening(2 + (seed % 8), seed);
    expect(s.pushes).toBe(PUSHES);
    play(s, anybody(s));
    if (s.phase !== "push") continue;
    pushed++;
    const after: State = s, who = almost(s), chain = s.flow!.chain, dancing = s.crowd.filter((p) => p.act === 1).length;
    expect(who.length).toBeGreaterThan(0);
    for (const i of who) expect(cells(s, i).need - cells(s, i).have).toBe(1);
    expect(step(clone(s), { t: "push", seat: s.crowd.findIndex((p) => p.act === 1) })).toEqual([]);
    const next = clone(s), ev = step(next, { t: "push", seat: who[0]! });
    expect(all(ev, "wave")[0]).toMatchObject({ beat: chain + 1, who: [who[0]!] });
    if (next.night === s.night && next.phase !== "choose") expect(next.pushes).toBe(PUSHES - 1);
    // Whoever lets it be keeps the push, and what has been won.
    step(s, { t: "let" });
    if (after.phase === "play") expect(s.pushes).toBe(PUSHES);
    expect(s.crowd.filter((p) => p.act === 1).length).toBeLessThanOrEqual(dancing);
  }
  expect(pushed).toBeGreaterThan(20);
});

test("a night is over as soon as it is hot enough, and acts to spare become pushes", () => {
  const s = plain(2);
  s.heat = goalOf(s) - 1;
  const ev = play(s, middle(s));
  expect(all(ev, "dawn")[0]).toMatchObject({ spare: 2 });
  expect(all(ev, "rival")).toHaveLength(0);
  expect(s.phase).toBe("choose");
  step(s, { t: "take", i: s.offer.findIndex((o) => o.id !== "hand" && o.id !== "cheer") });
  expect(s.pushes).toBe(PUSHES + 2);
});

test("three cold nights end a run, and no more than three", () => {
  const s = newGame(5);
  let n = 0;
  while (s.phase !== "over") {
    if (s.phase === "choose") step(s, { t: "take", i: s.offer.findIndex((o) => o.id !== "cheer") });
    else {
      s.heat = 0;
      s.turns = 1;
      s.crowd.forEach((p) => Object.assign(p, { act: 0, kind: "elder", boss: false }));
      s.hand[0] = "lantern";
      n += all(whole(s, 0), "flop").length;
    }
  }
  expect(n).toBe(FLOPS);
  expect(play(s, 0)).toEqual([]);
});

test("nobody is met, and nothing offered about them, before the night they first come", () => {
  for (let seed = 1; seed < 30; seed++) for (let night = 1; night < LAST_NIGHT; night++) {
    const s = evening(night, seed);
    // Only a patrol brings its guards along before their time.
    for (const p of s.crowd) if (p.kind !== "guard" || troubleOf(s) !== "patrol") expect(DEBUT[p.boss ? "boss" : p.kind] ?? 1).toBeLessThanOrEqual(night);
    for (const k of Object.keys(DEBUT) as (Kind | "boss")[]) if (DEBUT[k] === night) expect(s.crowd.filter((p) => (k === "boss" ? p.boss : p.kind === k)).length, k).toBeGreaterThan(0);
    s.heat = goalOf(s);
    whole(s, anybody(s));
    for (const o of s.offer) if (o.t === "law" && LAWS[o.id].who) expect(DEBUT[LAWS[o.id].who!]!).toBeLessThanOrEqual(night + 1);
  }
});

test("the gods are asked late, never put the last chance at stake, and never end a run", () => {
  for (let seed = 1; seed < 200; seed++) {
    const early = Object.assign(evening(ASK_FROM - ASK_EVERY + (seed % ASK_EVERY), seed), { turns: 1, heat: 1e12 });
    whole(early, anybody(early));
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
  const s = evening(40, 11, { deck: [...STARTERS, ...MOVE_IDS], laws: Object.fromEntries(LAW_IDS.map((id) => [id, id === "charm" ? 5 : LAWS[id].max])) });
  for (let k = 0; k < 6; k++) {
    s.heat = 1e15;
    whole(s, anybody(s));
    if (s.phase === "ask") step(s, { t: "stake", i: null });
    expect(s.phase).toBe("choose");
    expect(s.offer.length).toBeGreaterThan(0);
    step(s, { t: "take", i: 0 });
    expect(s.phase).toBe("play");
    expect(s.hand.length).toBeGreaterThanOrEqual(HAND);
  }
});

test("runs are the same for the same seed, survive being saved at any moment, and winning leads on into endless nights", () => {
  const go = (save: boolean) => {
    let s = newGame(77);
    for (let k = 0; k < 900 && s.phase !== "over" && s.night < LAST_NIGHT + 3; k++) {
      if (save) s = JSON.parse(JSON.stringify(s)) as State;
      if (s.phase === "won") step(s, { t: "onward" });
      else if (s.phase === "choose") step(s, { t: "take", i: k % s.offer.length });
      else if (s.phase === "ask") step(s, { t: "stake", i: null });
      else if (s.phase === "push") step(s, k % 3 ? { t: "push", seat: almost(s)[0]! } : { t: "let" });
      else {
        s.heat += k % 2 ? 1e9 : 0;
        play(s, s.crowd.findIndex((_, i) => i >= (k * 37) % s.crowd.length && canPlay(s, 0, i)));
      }
    }
    return s;
  };
  const a = go(false);
  expect(JSON.stringify(go(true))).toBe(JSON.stringify(a));
  expect(a.endless).toBe(true);
  expect(a.night).toBeGreaterThan(LAST_NIGHT);
  expect(a.crowd.length).toBeGreaterThan(SIZES.at(-1)! * 0.9);
  expect(shareOf(a)).toBeGreaterThanOrEqual(0);
});

test("a fashion that asks for nothing else always helps", () => {
  const base = plain(8, "easy"), heat = (laws: Partial<Record<LawId, number>>) => {
    const t = clone(base);
    t.laws = laws;
    return all(whole(t, 3), "score")[0]!.heat;
  };
  for (const id of ["echo", "spark", "gossip", "charm", "boom", "edge", "full"] as const) expect(heat({ [id]: 1 }), id).toBeGreaterThan(heat({}));
  const kids = plain(8, "kid");
  play(kids, 3);
  kids.laws.kids = 1;
  expect(crewOf(kids)).toBeGreaterThan(kids.crowd.length * 1.9);
});
