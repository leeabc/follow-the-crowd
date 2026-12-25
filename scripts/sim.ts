/** Plays many runs with players of different skill, to see where the difficulty really is. Usage: bun sim.ts [runs] [skill,skill] */
import { LAST_NIGHT } from "../src/content.ts";
import type { LawId } from "../src/content.ts";
import { clone, glimpse, goalOf, needs, newGame, square, step } from "../src/rules.ts";
import type { Action, State } from "../src/rules.ts";

export type Bot = (s: State) => Action;
/**
 * novice: plays anywhere, though not where nobody new would follow. casual: reads the crowd half of the time.
 * reader: weighs what the game shows (the first beats) and how willing people look around there. oracle: knows how every wave ends.
 */
export type Skill = "novice" | "casual" | "reader" | "oracle";
const LIKED: LawId[] = ["trend", "mood", "thaw", "encore", "gossip", "echo", "school", "charm", "boom", "wide", "domino", "swarm", "finale", "loud", "defect", "revolt", "spark", "roll", "lovers", "respect", "edge", "loyal", "party", "idol", "full", "early", "foresee"];
export function lottery(seed: number) {
  let x = seed | 1;
  return () => ((x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0) / 4294967296;
}
/** How willing the people around a seat look: those still to be won, by how few it takes. */
function ground(s: State) {
  const q = square(s), own = s.crowd.map((p, i) => (p.act === 1 || p.kind === "guard" ? 0 : [0, 2.2, 1.5, 0.8, 0.25, 0.1][Math.min(5, needs(s, i))]!));
  let soft = own;
  for (let k = 0; k < 4; k++) soft = soft.map((v, i) => (own[i]! > 0 ? v * 0.4 + (0.6 * q.near[i]!.reduce((n, j) => n + soft[j]!, 0)) / 6 : 0));
  return soft;
}
export const player = (who: Skill, rand: () => number): Bot => (s) => {
  const skill = who === "casual" ? (rand() < 0.5 ? "novice" : "reader") : who;
  if (s.phase === "won") return { t: "onward" };
  if (s.phase === "ask") {
    // How many times yes this player wants before leaving it at that; with none, the gods are left alone.
    const want = Number(process.env.ASK ?? 2), { stake, stakes, rung } = s.ask!;
    return !want ? { t: "stake", i: null } : !stake ? { t: "stake", i: Math.max(0, stakes.findIndex((x) => x.t === (process.env.STAKE ?? "turn"))) } : rung < want ? { t: "throw" } : { t: "keep" };
  }
  if (s.phase === "choose") {
    if (skill === "novice") return { t: "take", i: Math.floor(rand() * s.offer.length) };
    const worth = s.offer.map((o) => (o.t === "move" ? 12 : o.id === "cheer" ? 40 : 30 - LIKED.indexOf(o.id)));
    return { t: "take", i: worth.indexOf(Math.max(...worth)) };
  }
  const seats = s.crowd.flatMap((p, i) => (p.kind === "guard" ? [] : [i])), any = () => seats[Math.floor(rand() * seats.length)]!, hands = [...new Set(s.hand)].map((m) => s.hand.indexOf(m));
  if (skill === "novice") {
    for (let i = 0; i < 20; i++) {
      const hand = Math.floor(rand() * s.hand.length), seat = any();
      if (glimpse(s, hand, seat, 0)[0]!.length > (s.hand[hand] === "whisper" || s.hand[hand] === "hype" ? 0 : 3)) return { t: "play", hand, seat };
    }
    return { t: "play", hand: 0, seat: any() };
  }
  let best: { a: Action; v: number } | null = null;
  const soft = skill === "reader" ? ground(s) : null;
  // People look at some places, not at all of them.
  const looks = skill === "reader" ? Array.from({ length: 26 }, any) : seats;
  for (const hand of hands) for (const seat of looks) {
    const a: Action = { t: "play", hand, seat };
    let v: number;
    if (soft) {
      const seen = glimpse(s, hand, seat), last = seen.at(-1)!;
      v = seen.reduce((n, w, k) => n + w.length * (k + 1), 0) + last.reduce((n, i) => n + soft[i]!, 0) * 3;
    } else {
      const next = clone(s);
      step(next, a);
      v = next.phase === "play" ? next.heat : next.total - s.total;
    }
    if (v > (best?.v ?? -1)) best = { a, v };
  }
  return best!.a;
};

if (import.meta.main) {
  const runs = Number(process.argv[2] ?? 40), rank = Number(process.env.RANK ?? 0), end = Number(process.env.END ?? LAST_NIGHT);
  for (const name of (process.argv[3]?.split(",") ?? ["novice", "casual", "reader"]) as Skill[]) {
    const rand = lottery(7), bot = player(name, rand), by = Array.from({ length: end + 1 }, () => ({ heat: [] as number[], share: 0, chain: 0, n: 0, lost: 0 })), ends: number[] = [];
    let wins = 0;
    for (let i = 0; i < runs; i++) {
      const s = newGame(1000 + i * 77, rank);
      while (s.phase !== "over" && !(s.phase === "won" && end <= LAST_NIGHT) && s.night <= end) {
        const night = s.night, goal = goalOf(s);
        for (const e of step(s, bot(s))) {
          const b = by[night]!;
          if (e.t === "share") (b.share += e.share), b.n++;
          else if (e.t === "wave" && e.act === 1) b.chain = Math.max(b.chain, e.step);
          else if (e.t === "dawn" || e.t === "flop") b.heat.push(process.env.RAW ? e.heat : e.heat / goal), (b.lost += e.t === "flop" ? 1 : 0);
        }
      }
      wins += s.phase === "won" || s.endless ? 1 : 0;
      ends.push(s.night);
    }
    ends.sort((a, b) => a - b);
    const mid = (a: number[], p = 0.5) => (a.length ? a.sort((x, y) => x - y)[Math.floor((a.length - 1) * p)]! : 0), show = (n: number) => (n >= 100 ? n.toFixed(0) : n.toFixed(1));
    console.log(`${name.padEnd(7)} win ${((wins / runs) * 100).toFixed(0).padStart(3)}%  ends ${mid(ends, 0.1)}/${mid(ends)}/${mid(ends, 0.9)}${end > LAST_NIGHT ? `  after winning ${[0.1, 0.25, 0.5, 0.75, 0.9].map((p) => mid(ends.filter((n) => n > LAST_NIGHT), p)).join("/")}` : ""}`);
    console.log(`   heat/goal p25  ${by.slice(1).map((b) => show(mid(b.heat, 0.25))).join(" ")}\n   heat/goal p50  ${by.slice(1).map((b) => show(mid(b.heat))).join(" ")}\n   heat/goal p75  ${by.slice(1).map((b) => show(mid(b.heat, 0.75))).join(" ")}`);
    console.log(`   share          ${by.slice(1).map((b) => (b.n ? ((b.share / b.n) * 100).toFixed(0) : "-")).join(" ")}\n   longest chain  ${by.slice(1).map((b) => b.chain).join(" ")}`);
  }
}
