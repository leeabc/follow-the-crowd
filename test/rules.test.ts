import { expect, test } from "bun:test";
import { ASK_EVERY, ASK_FROM, CUPS, DEBUT, FLOPS, FULL, GODS, HAND, KINDS, LAST_NIGHT, LAW_IDS, LAWS, LEGS, MOVE_IDS, PASS, PUSHES, ROUTE, RUNGS, SIZES, STAY, TURNS } from "../src/content.ts";
import type { GodId, Kind, LawId } from "../src/content.ts";
import { almost, canPlay, cells, circle, clone, crewOf, feverAt, glimpse, newGame, parOf, reach, revive, shrineOf, sightOf, square, step, troubleOf, turnout, turnsOf } from "../src/rules.ts";
import type { Event, State } from "../src/rules.ts";

/** Tonight's square with nobody special on it. */
function plain(night = 1, kind: Kind = "plain"): State {
  const s = newGame(1);
  Object.assign(s, { night, level: night, size: SIZES[night - 1] });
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
/** Everybody dances already, but for one, who is about to. */
function nearly(s: State) {
  const seat = anybody(s);
  s.crowd.forEach((p, i) => p.kind !== "guard" && Object.assign(p, { act: i === seat ? 0 : 1, boss: false }));
  return seat;
}
/** The state a run is in when the gods may be asked. */
function asking(seed = 1, flops = 0): State {
  const s = Object.assign(evening(ASK_FROM, seed), { turns: 1, flops });
  whole(s, nearly(s));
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

test("whoever gets everybody to dance has won the night, however little heat came of it", () => {
  for (let seed = 1; seed < 60; seed++) {
    const s = evening(1 + (seed % 20), seed), ev = whole(s, nearly(s));
    expect(all(ev, "score")[0]!.full).toBe(true);
    expect(all(ev, "dawn")).toHaveLength(1);
    expect(s.flops).toBe(0);
  }
});

test("a whole square counts double, and once more for every act that was not needed", () => {
  const s = plain(1, "kid"), n = s.crowd.length, score = all(play(s, middle(s)), "score")[0]!;
  expect(score.full).toBe(true);
  expect(score.crew).toBe(n);
  expect(score.times).toEqual([{ why: "all", by: FULL }, { why: "early", by: TURNS }]);
  expect(s.tally.full).toBe(1);
});

test("eight in ten win the night and one fewer does not, and acts that are left may be danced or kept", () => {
  for (const short of [0, 1]) {
    // Everybody who could dance stands alone, so that a lantern moves one and no more.
    const s = plain(6, "guard"), q = square(s), seats = q.x.map((_, i) => i).filter((i) => q.r[i]! % 2 === 0 && q.c[i]! % 2 === 0), line = Math.ceil(PASS * seats.length);
    seats.forEach((i, k) => Object.assign(s.crowd[i]!, { kind: "elder", act: k && k < line - short ? 1 : 0 }));
    s.hand = ["lantern", "lantern", "lantern"];
    const ev = play(s, seats[0]!);
    expect(turnout(s)).toMatchObject({ mine: line - short, line });
    expect(all(ev, "pass")).toHaveLength(short ? 0 : 1);
    expect(s.phase).toBe("play");
    const rest = step(s, { t: "rest" });
    expect(all(rest, "dawn")).toHaveLength(short ? 0 : 1);
    expect(s.phase).toBe(short ? "play" : "choose");
    if (!short) expect(s.spare).toBeGreaterThanOrEqual(2);
  }
});

test("the chain goes on from act to act, and once it is long enough everybody waits for one fewer", () => {
  const s = plain(5), seat = middle(s), far = 0;
  play(s, seat);
  const first = s.chain;
  expect(first).toBeGreaterThan(0);
  play(s, far);
  expect(s.chain).toBeGreaterThan(first);
  const t = plain(5), need = cells(t, far).need;
  t.chain = feverAt(t) - 1;
  expect(cells(t, far).need).toBe(need);
  expect(all(play(t, seat), "fever")).toHaveLength(1);
  expect(cells(t, far).need).toBe(need - 1);
  // It boils only once a night.
  if (t.phase === "play") expect(all(play(t, far), "fever")).toHaveLength(0);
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
  // Not even they can keep still when the whole square boils.
  s.chain = feverAt(s);
  expect(glimpse(s, { t: "play", hand: 0, seat: near[4]! })!.beats[1]).toEqual([seat]);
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

test("acts to spare become pushes, and a hot night brings more to choose from and more to take", () => {
  for (const [times, picks, spare, offers] of [[0, 1, 2, 3], [1, 1, 2, 4], [2, 1, 3, 4], [4, 2, 3, 4], [8, 2, 4, 4], [16, 3, 4, 4]] as const) {
    const s = plain(2);
    s.crowd.forEach((p) => (p.act = 1));
    Object.assign(s, { passed: true, turns: 2, heat: parOf(s) * times });
    expect(all(step(s, { t: "rest" }), "dawn")[0]!.spare, String(times)).toBe(spare);
    expect([s.picks, s.offer.length], String(times)).toEqual([picks, offers]);
    // Taken one after another, and then the next night begins.
    for (let k = 0; k < picks; k++) {
      expect(s.phase).toBe("choose");
      const left = s.offer.slice(1);
      step(s, { t: "take", i: 0 });
      if (k < picks - 1) expect(s.offer).toEqual(left);
    }
    expect(s.phase).toBe("play");
    expect(s.pushes).toBeGreaterThanOrEqual(PUSHES + spare);
    expect([s.chain, s.heat, s.passed]).toEqual([0, 0, false]);
  }
});

test("three cold nights end a run, and no more than three", () => {
  const s = newGame(5);
  let n = 0;
  while (s.phase !== "over") {
    if (s.phase === "choose") step(s, { t: "take", i: s.offer.findIndex((o) => o.id !== "cheer") });
    else {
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
    whole(s, nearly(s));
    for (const o of s.offer) if (o.t === "law" && LAWS[o.id].who) expect(DEBUT[LAWS[o.id].who!]!).toBeLessThanOrEqual(night + 1);
  }
});

test("the gods are asked late, never put the last chance at stake, and never end a run", () => {
  for (let seed = 1; seed < 200; seed++) {
    const early = Object.assign(evening(ASK_FROM - ASK_EVERY + (seed % ASK_EVERY), seed), { turns: 1 });
    whole(early, nearly(early));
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
  const s = evening(40, 11, { deck: [...GODS.nezha.deck, ...MOVE_IDS], laws: Object.fromEntries(LAW_IDS.map((id) => [id, id === "charm" ? 5 : LAWS[id].max])) });
  for (let k = 0; k < 6; k++) {
    whole(s, nearly(s));
    if (s.phase === "ask") step(s, { t: "stake", i: null });
    expect(s.phase).toBe("choose");
    expect(s.offer.length).toBeGreaterThan(0);
    for (let n = s.picks; n && s.phase === "choose"; n--) step(s, { t: "take", i: 0 });
    expect(s.phase).toBe("play");
    expect(s.hand.length).toBeGreaterThanOrEqual(HAND);
  }
});

test("whoever has nearly every fashion there is still gets whole things to choose from", () => {
  for (let seed = 1; seed < 40; seed++) {
    const s = evening(30, seed, { god: "tudi", laws: Object.fromEntries(LAW_IDS.map((id) => [id, id === "charm" ? 5 : LAWS[id].max - (id === "echo" ? 1 : 0)])) });
    whole(s, nearly(s));
    if (s.phase === "ask") step(s, { t: "stake", i: null });
    expect(Array.from(s.offer, (o) => o?.t)).not.toContain(undefined);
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
        s.passed ||= k % 2 === 1;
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
});

test("a fashion that asks for nothing else always helps", () => {
  const base = plain(8, "easy"), heat = (laws: Partial<Record<LawId, number>>) => {
    const t = clone(base);
    // It is about to boil, for one of them needs that.
    t.chain = feverAt(t) - 2;
    t.laws = laws;
    return all(whole(t, 3), "score")[0]!.heat;
  };
  for (const id of ["echo", "spark", "gossip", "charm", "boom", "edge", "full"] as const) expect(heat({ [id]: 1 }), id).toBeGreaterThan(heat({}));
  const kids = plain(8, "kid");
  play(kids, 3);
  kids.laws.kids = 1;
  expect(crewOf(kids)).toBeGreaterThan(kids.crowd.length * 1.9);
});

test("every god is good at something of their own", () => {
  const as = (god: GodId, kind: Kind = "plain") => Object.assign(plain(6, kind), { god });
  // 三太子 sets a square boiling sooner than anybody.
  for (const god of ROUTE) if (god !== "nezha") expect(feverAt(as("nezha"))).toBeLessThan(feverAt(as(god)));
  // 媽祖 sees further and may push once more, 七爺八爺 act once more and push once less.
  expect(sightOf(as("mazu"))).toBe(sightOf(as("guan")) + 2);
  const [usual, mazu, xie] = (["guan", "mazu", "xie"] as const).map((god) => newGame(3, { god }));
  expect([mazu!.pushes - usual!.pushes, mazu!.turns - usual!.turns]).toEqual([1, 0]);
  expect([xie!.pushes - usual!.pushes, xie!.turns - usual!.turns]).toEqual([-1, 1]);
  // Rebels follow 關公 however many already do, and nobody else.
  for (const god of ["guan", "yue"] as const) {
    const s = as(god), seat = middle(s), [a, b, c, ...rest] = square(s).near[seat]!;
    s.crowd[seat]!.kind = "rebel";
    for (const i of rest) s.crowd[i]!.kind = "guard";
    s.crowd[a!]!.act = s.crowd[b!]!.act = 1;
    s.hand = ["lantern"];
    whole(s, c!);
    expect(s.crowd[seat]!.act, god).toBe(god === "guan" ? 1 : 0);
  }
  // 月老 pulls two more of the same kind along, wherever they are.
  const seat = middle(as("yue")), more = reach(as("yue"), "stomp", seat).who;
  expect(more.slice(0, 7)).toEqual(reach(as("guan"), "stomp", seat).who);
  expect(more.length).toBe(9);
  // For 土地公 old people move sooner, and there is one thing more to choose from.
  expect(cells(as("tudi", "elder"), seat).need).toBe(cells(as("guan", "elder"), seat).need - 1);
  const offered = (god: GodId) => {
    const s = as(god);
    Object.assign(s, { passed: true, heat: 0 });
    step(s, { t: "rest" });
    return s.offer.length;
  };
  expect(offered("tudi")).toBe(offered("guan") + 1);
});

test("a run passes from temple to temple, beginning at home, and each has people of its own", () => {
  for (const home of ROUTE) {
    const s = newGame(9, { god: home }), at = Array.from({ length: STAY * ROUTE.length + 1 }, (_, i) => shrineOf(s, i + 1));
    expect(at[0]).toBe(home);
    expect(new Set(at).size).toBe(ROUTE.length);
    expect(at.at(-1)).toBe(home);
    for (let i = 1; i < at.length; i++) expect(at[i] !== at[i - 1]).toBe(i % STAY === 0);
    const [kind] = Object.keys(GODS[home].mix) as Kind[], count = (god: GodId) => Array.from({ length: 20 }, (_, i) => newGame(i, { god }).crowd.filter((p) => p.kind === kind).length).reduce((a, b) => a + b);
    for (const other of ROUTE) if (!GODS[other].mix[kind!]) expect(count(home), `${home} and ${other}`).toBeGreaterThan(count(other));
  }
});

test("a procession never ends: cold nights are tried again with an easier crowd, great ones lead on to a temple where everything begins anew", () => {
  const s = newGame(21, { tour: true, god: "mazu" }), seen = new Set<GodId>();
  let cold = 0;
  for (let k = 0; k < 400; k++) {
    seen.add(shrineOf(s));
    const { stop, leg } = s.tour!, { level, night } = s;
    if (s.phase === "travel") {
      expect(leg).toBe(LEGS - 1);
      step(s, { t: "visit", god: shrineOf(s) });
      expect(s.tour).toEqual({ stop: stop + 1, leg: -1 });
      expect([s.laws, s.picks, String(s.phase)]).toEqual([{}, 2, "choose"]);
      expect(s.deck).toEqual([...GODS[s.god].deck]);
    } else if (s.phase === "ask") step(s, { t: "stake", i: null });
    else if (s.phase === "choose") {
      const { passed } = s;
      step(s, { t: "take", i: 0 });
      if (s.phase === "choose") continue;
      expect(s.night).toBe(night + 1);
      expect(s.tour!.leg).toBe(passed ? leg + 1 : leg);
      if (passed) expect(s.level).toBeGreaterThan(level);
      else expect(s.level).toBe(Math.max(1, level - 2));
    } else {
      // Every third night nobody comes to dance.
      const fail = night % 3 === 0;
      s.turns = 1;
      if (fail) {
        s.crowd.forEach((p) => Object.assign(p, { act: 0, kind: "guard", boss: false }));
        s.crowd[0]!.kind = "plain";
        s.crowd[9]!.kind = "elder";
        cold += all(whole(s, 0), "flop").length;
      } else whole(s, nearly(s));
      expect(["choose", "ask", "travel"]).toContain(s.phase);
    }
  }
  expect(cold).toBeGreaterThan(20);
  expect(s.flops).toBe(0);
  expect(s.tour!.stop).toBeGreaterThan(ROUTE.length);
  expect(seen.size).toBe(ROUTE.length);
});

test("the crowd of a procession grows from night to night at every temple", () => {
  const s = newGame(4, { tour: true, level: 8 }), sizes: number[] = [];
  while (s.phase !== "travel") {
    if (s.phase === "choose") step(s, { t: "take", i: Math.max(0, s.offer.findIndex((o) => o.id !== "swarm")) });
    else {
      sizes.push(s.crowd.length);
      s.turns = 1;
      whole(s, nearly(s));
    }
  }
  expect(sizes.length).toBe(LEGS);
  for (let i = 1; i < sizes.length; i++) expect(sizes[i]!).toBeGreaterThan(sizes[i - 1]!);
});

test("a run saved before there were other gods can be played on", () => {
  const now = evening(6, 3, { laws: { swarm: 1 } }), { god: _g, home: _h, level: _l, tour: _t, size: _s, ...old } = now, back = revive(JSON.parse(JSON.stringify(old)) as State);
  expect(back).toEqual(now);
  whole(back, anybody(back));
  expect(back.played).toBe(1);
});
