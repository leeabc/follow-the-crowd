/** Plays many runs with players of different skill, to see where the difficulty really is. Usage: bun sim.ts [runs] [skill,skill] */
import { LAST_NIGHT, ROUTE } from "../src/content.ts";
import type { GodId, LawId, MoveId } from "../src/content.ts";
import { almost, cells, clone, glimpse, newGame, parOf, square, step } from "../src/rules.ts";
import type { Action, State } from "../src/rules.ts";

export type Bot = (s: State) => Action;
/**
 * novice: plays anywhere, though not where nobody new would dance, and pushes whoever comes first. casual: reads the crowd half of the time.
 * reader: weighs what the game shows (the first beats) and how willing people look around there. oracle: knows how every chain ends.
 */
export type Skill = "novice" | "casual" | "reader" | "oracle";
const LIKED: LawId[] = ["trend", "gossip", "mood", "encore", "thaw", "echo", "finale", "hand", "charm", "full", "swarm", "school", "idol", "respect", "spark", "heave", "boom", "quake", "powder", "kids", "revolt", "wide", "troupe", "scoop", "party", "lovers", "edge", "defect", "loyal", "foresee"];
const STRONG: MoveId[] = ["bass", "dragon", "wheel", "twin", "palanquin", "lion", "thread", "lantern"];
export function lottery(seed: number) {
  let x = seed | 1;
  return () => ((x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0) / 4294967296;
}
/** How willing the people around a seat look: those still to be won, by how many cells are empty. */
function ground(s: State) {
  const q = square(s), own = s.crowd.map((p, i) => (p.act === 1 || p.kind === "guard" ? 0 : [0, 2.2, 1.5, 0.8, 0.25, 0.1][Math.max(0, Math.min(5, cells(s, i).need - cells(s, i).have))]!));
  let soft = own;
  for (let k = 0; k < 4; k++) soft = soft.map((v, i) => (own[i]! > 0 ? v * 0.4 + (0.6 * q.near[i]!.reduce((n, j) => n + soft[j]!, 0)) / 6 : 0));
  return soft;
}
export const player = (who: Skill, rand: () => number): Bot => (s) => {
  const skill = who === "casual" ? (rand() < 0.5 ? "novice" : "reader") : who, any = <T>(of: readonly T[]) => of[Math.floor(rand() * of.length)]!;
  switch (s.phase) {
    case "won": return { t: "onward" };
    case "travel": return { t: "visit", god: (process.env.GOD as GodId) ?? any(ROUTE) };
    case "ask": {
      // How many times yes this player wants before leaving it at that; with none, the gods are left alone.
      const want = Number(process.env.ASK ?? 2), { stake, stakes, rung } = s.ask!;
      return !want ? { t: "stake", i: null } : !stake ? { t: "stake", i: Math.max(0, stakes.findIndex((x) => x.t === (process.env.STAKE ?? "turn"))) } : rung < want ? { t: "throw" } : { t: "keep" };
    }
    case "choose": {
      if (skill === "novice") return { t: "take", i: Math.floor(rand() * s.offer.length) };
      const worth = s.offer.map((o) => (o.t === "move" ? 24 - 3 * STRONG.indexOf(o.id) : o.id === "cheer" ? 40 : 30 - LIKED.indexOf(o.id)));
      return { t: "take", i: worth.indexOf(Math.max(...worth)) };
    }
  }
  const soft = skill === "reader" ? ground(s) : null, value = (a: Extract<Action, { t: "play" | "push" }>) => {
    if (!soft) {
      const next = clone(s);
      step(next, a);
      while (next.phase === "push" && next.night === s.night) step(next, { t: "let" });
      return next.night === s.night ? next.heat + next.total : next.total;
    }
    const seen = glimpse(s, a);
    return seen?.beats.length ? seen.beats.reduce((n, w, k) => n + w.length * (k + 1), 0) * (seen.ends ? 0.6 : 1) + seen.beats.at(-1)!.reduce((n, i) => n + soft[i]!, 0) * 3 + seen.warmed.reduce((n, i) => n + soft[i]! * 0.4, 0) : -1;
  };
  const pick = (of: Extract<Action, { t: "play" | "push" }>[]) => of.map((a) => ({ a, v: value(a) })).reduce((a, b) => (b.v > a.v ? b : a)).a;
  if (s.phase === "push") {
    if (process.env.PUSH === "0") return { t: "let" };
    const near = almost(s);
    // Whoever can wait keeps a push for when it takes the chain further than a beat or two.
    if (skill === "novice") return { t: "push", seat: any(near) };
    const a = pick(near.slice(0, 30).map((seat) => ({ t: "push" as const, seat })));
    return s.pushes > s.turns || !glimpse(s, a)?.ends ? a : { t: "let" };
  }
  const seats = s.crowd.flatMap((p, i) => (p.kind === "guard" || p.boss ? [] : [i])), hands = [...new Set(s.hand)].map((m) => s.hand.indexOf(m));
  if (skill === "novice") {
    for (let i = 0; i < 20; i++) {
      const a = { t: "play" as const, hand: Math.floor(rand() * s.hand.length), seat: any(seats) };
      if (glimpse(s, a, 1)!.beats[0]?.length) return a;
    }
    return { t: "play", hand: 0, seat: any(seats) };
  }
  // People look at some places, not at all of them.
  const looks = soft ? Array.from({ length: 24 }, () => any(seats)) : seats;
  return pick(hands.flatMap((hand) => looks.map((seat) => ({ t: "play" as const, hand, seat }))));
};

if (import.meta.main) {
  const runs = Number(process.argv[2] ?? 40), rank = Number(process.env.RANK ?? 0), end = Number(process.env.END ?? LAST_NIGHT);
  for (const name of (process.argv[3]?.split(",") ?? ["novice", "casual", "reader"]) as Skill[]) {
    const rand = lottery(7), bot = player(name, rand), by = Array.from({ length: end + 1 }, () => ({ heat: [] as number[], share: 0, chain: [] as number[], acts: 0, n: 0, full: 0, won: 0, boil: 0, pass: [] as number[], level: [] as number[] })), ends: number[] = [];
    let wins = 0;
    for (let i = 0; i < runs; i++) {
      const s = newGame(1000 + i * 77, { rank, god: (process.env.GOD as GodId) ?? ROUTE[i % ROUTE.length], tour: !!process.env.TOUR });
      while (s.phase !== "over" && !(s.phase === "won" && end <= LAST_NIGHT) && s.night <= end) {
        by[s.night]!.level.push(s.level);
        const night = s.night, par = parOf(s), all = s.crowd.filter((p) => p.kind !== "guard").length, mine = () => s.crowd.filter((p) => p.act === 1).length;
        let dancing = mine(), heat = s.heat;
        for (const e of step(s, bot(s))) {
          const b = by[night]!;
          if (e.t === "score") heat += e.heat;
          if (e.t === "wave" && e.act === 1) dancing = Math.min(all, dancing + e.who.length);
          else if (e.t === "score") b.acts++, b.chain.push(e.chain), (b.full += e.full ? 1 : 0);
          else if (e.t === "fever") b.boil++;
          else if (e.t === "pass") b.pass.push(s.played || 4);
          else if (e.t === "dawn" || e.t === "flop") (b.won += e.t === "dawn" ? 1 : 0), b.heat.push(process.env.RAW ? heat : heat / par), (b.share += dancing / all), b.n++;
        }
      }
      wins += s.phase === "won" || s.endless ? 1 : 0;
      ends.push(s.night);
    }
    ends.sort((a, b) => a - b);
    const mid = (a: number[], p = 0.5) => (a.length ? a.sort((x, y) => x - y)[Math.floor((a.length - 1) * p)]! : 0), show = (n: number) => (n >= 100 ? n.toFixed(0) : n.toFixed(1)).padStart(6), line = (title: string, f: (b: (typeof by)[number]) => number) => console.log(`   ${title.padEnd(14)}${by.slice(1).map((b) => show(b.n ? f(b) : 0)).join("")}`);
    console.log(`${name.padEnd(7)} win ${((wins / runs) * 100).toFixed(0).padStart(3)}%  ends ${mid(ends, 0.1)}/${mid(ends)}/${mid(ends, 0.9)}${end > LAST_NIGHT ? `  after winning ${[0.1, 0.25, 0.5, 0.75, 0.9].map((p) => mid(ends.filter((n) => n > LAST_NIGHT), p)).join("/")}` : ""}`);
    for (const p of [0.25, 0.5, 0.75]) line(`heat p${p * 100}`, (b) => mid(b.heat, p));
    line("nights won %", (b) => (b.won / b.n) * 100);
    line("boiling %", (b) => (b.boil / b.n) * 100);
    line("acts to pass", (b) => b.pass.reduce((x, y) => x + y, 0) / b.pass.length);
    line("dancing %", (b) => (b.share / b.n) * 100);
    line("full houses %", (b) => (b.full / b.n) * 100);
    line("chain p50", (b) => mid(b.chain));
    line("chain p90", (b) => mid(b.chain, 0.9));
    line("level", (b) => mid(b.level));
    line("acts", (b) => b.acts / b.n);
  }
}
