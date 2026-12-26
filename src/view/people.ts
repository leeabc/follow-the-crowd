/**
 * The crowd as it is seen: who stands where, what they do with their arms and legs, and in which light. Everyone dances the way the act went that got
 * them going, until so many have joined that all of them move, and shine, as one. The Prince is here as well. Nobody here knows the rules.
 */
import { KINDS } from "../content.ts";
import type { GodId, Kind, MoveId } from "../content.ts";
import { FOLK_FLOATS, LAMPS, MARK_FLOATS, MAX_FOLK, MAX_MARKS } from "../gfx/engine.ts";
import type { Bin } from "../gfx/engine.ts";
import { MOODS } from "../gfx/face.ts";
import type { Mood } from "../gfx/face.ts";
import { carry, HINGE, PALM } from "../gfx/models/chibi.ts";
import { CAST, LOOKS, PEOPLE, WHO } from "../gfx/models/people.ts";
import type { Item, Who } from "../gfx/models/people.ts";
import { dollOf } from "../gfx/models/shrines/index.ts";
import { square } from "../rules.ts";
import type { Act, State } from "../rules.ts";
import type { Sparks } from "@leeabc/engine";
import { rgb } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";

const TALL = 0.98, TAU = Math.PI * 2;
/** Whoever is thrown up falls faster than the world would have it, so that it hits harder. */
const FALL = 24;
const SIZE: Partial<Record<Who, number>> = { kid: 0.8, star: 1.04, guard: 1.08, boss: 1.36, elder: 0.96, prince: 1.66, cat: 1.2, dog: 1.3 };
const between = (a: number, b: number) => a + Math.random() * (b - a);
const any = <T>(of: readonly T[]) => of[Math.floor(Math.random() * of.length)]!;
const soft = (a: number, b: number, x: number) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** The colours of a chain, one after another, from its first beat on. None of them is the rival's. */
const HUES = ["#ffc24a", "#ff9a3a", "#ff6a48", "#ff4a80", "#ff86b8", "#ffd9e4", "#a5f2ff", "#48dfd2", "#66e487", "#c3ee58"].map((c) => rgb(c));
export function hueOf(beat: number): P3 {
  const t = Math.max(0, beat - 1) / 2, i = Math.floor(t), k = t - i, a = HUES[i % HUES.length]!, b = HUES[(i + 1) % HUES.length]!;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
export const RIVAL: P3 = [0.32, 0.16, 1.15];
/** Everybody's own colour, bright enough for a light on the ground. */
const INKS = Object.fromEntries(Object.entries(KINDS).map(([k, { c }]) => [k, rgb(c, 1.25).map((v) => v + 0.05)])) as Record<Kind, P3>;
/** Pictures over a head, by the number the shader knows. */
const ICONS = { heart: 0, note: 1, alarm: 2, tear: 3, star: 4, talk: 5 } as const;
export type Icon = keyof typeof ICONS;
const INK: Record<Icon, P3> = { heart: [0.95, 0.2, 0.28], note: [1, 0.74, 0.3], alarm: [1, 0.5, 0.16], tear: [0.4, 0.62, 0.95], star: [1, 0.82, 0.38], talk: [0.92, 0.86, 0.74] };

type Dance = MoveId | "march" | "idle" | "sad" | "cheer" | "eager" | "sulk" | "float" | "tuck" | "slam" | "summon" | "ride" | "beat";
/** Arms (up and out, left then right), lean forward and sideways, crouch, height of the jump, stride. */
interface Pose { lu: number; lo: number; ru: number; ro: number; lean: number; tilt: number; crouch: number; hop: number; stride: number; spin: number }
const REST: Pose = { lu: 0, lo: 0.1, ru: 0, ro: 0.1, lean: 0, tilt: 0, crouch: 0, hop: 0, stride: 0, spin: 0 };
const bounce = (t: number) => Math.abs(Math.sin(t * Math.PI));
/** One bar of every dance. `t` counts beats of the music, `x` is where in the row someone stands. */
const DANCES: Record<Dance, (o: Pose, t: number, x: number) => void> = {
  idle() {},
  /** Both fists down, both feet off the ground. */
  stomp(o, t) {
    const j = bounce(t);
    o.lu = o.ru = 0.7 + 2.3 * j;
    o.lo = o.ro = 0.35;
    o.crouch = 0.6 * (1 - j) ** 2;
    o.hop = 0.42 * j;
  },
  crackers(o, t) {
    const j = bounce(t * 2);
    o.lu = 2.9 * bounce(t);
    o.ru = 2.9 * (1 - bounce(t));
    o.lo = o.ro = 0.3;
    o.hop = 0.2 * j;
    o.stride = 0.7;
  },
  rockets(o, t) {
    const j = bounce(t);
    o.lu = o.ru = 3;
    o.lo = o.ro = 0.15 + 0.4 * (1 - j);
    o.crouch = 0.45 * (1 - j);
    o.hop = 0.5 * j * j;
  },
  drum(o, t) {
    const s = Math.sin(t * TAU);
    o.lu = 1.5 + 0.95 * s;
    o.ru = 1.5 - 0.95 * s;
    o.lo = o.ro = -0.1;
    o.lean = 0.16;
    o.crouch = 0.2 * Math.abs(s);
    o.hop = 0.1 * Math.abs(s);
  },
  hops(o, t) {
    const j = bounce(t * 2);
    o.lu = o.ru = 1.6;
    o.lo = o.ro = 1 + 0.4 * j;
    o.tilt = 0.32 * Math.sin(t * Math.PI);
    o.hop = 0.3 * j;
    o.crouch = 0.3 * (1 - j);
  },
  wheel(o, t) {
    o.spin = 1;
    o.lu = 1.55 + 0.35 * Math.sin(t * TAU);
    o.lo = 1.35;
    o.ru = 2.7;
    o.ro = 0.5;
    o.hop = 0.08 + 0.1 * bounce(t);
  },
  /** Low to the ground, head tossing from side to side. */
  lion(o, t) {
    const s = Math.sin(t * Math.PI);
    o.lu = o.ru = 1.9 + 0.7 * bounce(t * 2);
    o.lo = o.ro = 0.2;
    o.crouch = 0.35 + 0.35 * bounce(t);
    o.tilt = 0.42 * s;
    o.hop = 0.12 * bounce(t * 2);
  },
  dragon(o, t, x) {
    // A stadium wave needs rows: everybody is a little behind their neighbour.
    const k = 0.5 + 0.5 * Math.sin(t * Math.PI - x * 0.7);
    o.lu = o.ru = 0.4 + 2.6 * k;
    o.lo = o.ro = 0.45;
    o.crouch = 0.6 * (1 - k);
    o.hop = k * k * 0.36;
  },
  palanquin(o, t) {
    const s = bounce(t);
    o.lu = o.ru = 2.95;
    o.lo = o.ro = -0.12;
    o.tilt = 0.2 * Math.sin(t * Math.PI);
    o.stride = 0.9;
    o.hop = 0.14 * s;
  },
  bass(o, t) {
    const s = bounce(t);
    o.lean = 0.62 * (1 - s) - 0.1;
    o.ru = 2.9 - 0.8 * (1 - s);
    o.ro = 0.2;
    o.lu = 0.9;
    o.crouch = 0.4 * (1 - s);
    o.hop = 0.22 * s;
  },
  twin(o, t) {
    const s = Math.sin(t * Math.PI);
    o.lu = o.ru = 0.5;
    o.lo = 1.3 + 0.85 * s;
    o.ro = 1.3 - 0.85 * s;
    o.tilt = -0.26 * s;
    o.hop = 0.16 * Math.abs(s);
  },
  lantern(o, t) {
    const s = Math.sin(t * Math.PI * 0.5);
    o.lu = o.ru = 2.9;
    o.lo = 0.25 + 0.4 * s;
    o.ro = 0.25 - 0.4 * s;
    o.tilt = 0.24 * s;
    o.hop = 0.05 * Math.abs(s);
  },
  thread(o, t) {
    const s = Math.sin(t * Math.PI);
    o.lu = 1.2 + s;
    o.ru = 1.2 - s;
    o.lo = o.ro = 1.1;
    o.spin = 0.5;
    o.hop = 0.12 * Math.abs(s);
  },
  march(o, t) {
    const s = Math.max(0, Math.sin(t * Math.PI));
    o.ru = 2.95 - 0.7 * (1 - s);
    o.ro = 0.1;
    o.stride = 0.55;
  },
  sad(o) {
    o.lean = 0.42;
    o.crouch = 0.18;
    o.lo = o.ro = 0.02;
  },
  cheer(o, t) {
    const j = bounce(t * 1.5);
    o.lu = o.ru = 2.7;
    o.lo = o.ro = 0.25 + 0.4 * j;
    o.hop = 0.4 * j;
  },
  /** Just one more, and there is no holding them back. */
  eager(o, t) {
    const k = bounce(t * 2);
    o.hop = 0.12 * k;
    o.lu = o.ru = 1.1 + 0.5 * k;
    o.lo = o.ro = -0.3 + 0.3 * k;
    o.lean = 0.1;
    o.stride = 0.5;
  },
  /** Arms folded: far too many people do this already. */
  sulk(o) {
    o.lu = o.ru = 1.05;
    o.lo = o.ro = -0.75;
    o.lean = -0.16;
  },
  // What only the Prince does.
  float(o, t) {
    const s = Math.sin(t * Math.PI);
    o.lu = 1.5 + 1.3 * bounce(t);
    o.ru = 1.5 + 1.3 * (1 - bounce(t));
    o.lo = o.ro = 0.55;
    o.tilt = 0.2 * s;
    o.crouch = 0.25 * bounce(t * 2);
  },
  tuck(o) {
    o.lu = o.ru = 1.2;
    o.lo = o.ro = -0.5;
    o.crouch = 0.8;
    o.lean = 0.5;
  },
  slam(o) {
    o.lu = 2.7;
    o.lo = 0.9;
    o.ru = 0.55;
    o.ro = 0.05;
    o.lean = 0.75;
    o.crouch = 1;
  },
  summon(o, t) {
    o.lu = o.ru = 2.85 + 0.12 * Math.sin(t * TAU * 2);
    o.lo = o.ro = 0.65;
    o.lean = -0.22;
  },
  ride(o, t) {
    o.lu = o.ru = 0.6;
    o.lo = 1.45 + 0.15 * Math.sin(t * TAU);
    o.ro = 1.45 - 0.15 * Math.sin(t * TAU);
    o.crouch = 0.45;
    o.lean = 0.25;
  },
  beat(o, t) {
    const s = Math.sin(t * TAU);
    o.lu = 2.2 + 0.8 * s;
    o.ru = 2.2 - 0.8 * s;
    o.lo = o.ro = 0.1;
    o.lean = 0.2;
  },
};
/** What is on somebody's face while nothing happens to them, and what the dancers and the Prince show in turn. */
const FACES: Partial<Record<Who, Mood>> = { stiff: "shy", elder: "content", rebel: "sly", boss: "sly", guard: "cross", vendor: "glad", guest: "content" };
const JOY: readonly Mood[] = ["glad", "sing", "glad", "wink", "sing", "glad", "content", "glad"];
const ROYAL_FACES: Partial<Record<Dance, Mood>> = { slam: "fierce", tuck: "fierce", summon: "sing", ride: "glad", beat: "sing", sad: "sad", cheer: "glad" };
/** What a whole square dances together, eight beats each. */
const ROUTINES: readonly Dance[] = ["stomp", "dragon", "twin", "rockets", "hops", "lantern", "bass", "crackers", "lion"];
/** What a whole square shines like together: a hue and a brightness for every place in it, both 0..1. `r` and `a` are how far from the middle and in which direction, `t` counts beats. */
const PICTURES: readonly ((r: number, a: number, x: number, z: number, t: number) => [number, number])[] = [
  (r, _a, _x, _z, t) => [r * 0.55 - t * 0.12, 0.25 + 0.75 * (0.5 + 0.5 * Math.cos((r * 1.6 - t * 0.5) * TAU)) ** 2],
  (r, a, _x, _z, t) => [a / TAU + t * 0.125, 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(a * 3 + r * 4 - t * Math.PI)) ** 2],
  (_r, _a, x, _z, t) => [x * 0.05 + t * 0.06, 0.2 + 0.8 * Math.max(0, Math.sin(x * 0.55 - t * Math.PI)) ** 1.5],
  (r, _a, _x, _z, t) => [Math.floor(t) * 0.38 + (Math.floor(r * 4) % 2) * 0.5, 0.3 + 0.7 * (1 - (t % 1)) ** 1.5],
  (r, a, _x, _z, t) => [0.02 + 0.12 * Math.sin(r * 5 - t), 0.25 + 0.75 * (0.5 + 0.5 * Math.cos(a * 5 - r * 7 + t * Math.PI)) ** 3],
  (_r, _a, x, z, t) => [(x + z) * 0.045 - t * 0.1, 0.25 + 0.75 * (0.5 + 0.5 * Math.cos((x - z) * 0.8 + t * Math.PI)) ** 2],
];
const vivid = (h: number, v: number): P3 => [0, 1, 2].map((i) => (0.03 + (0.5 + 0.5 * Math.cos(h * TAU - i * 2.094)) ** 1.7) * v * 1.7) as P3;

/** Where the arms of those are who hold something before them, unless they raise them. */
const HOLDS = CAST.map((name) => (PEOPLE[name]!.reach ? carry(PEOPLE[name]!.reach) : null));
/** Everybody in the crowd looks up a little: that is where the Prince is, and whoever looks at them. Nobody hides their face when they lean forward, either. */
const CHIN = -0.17;
/** How far an arm and the stick in its hand reach. */
const ARM = Math.hypot(PALM[0] - HINGE.shoulder[0], HINGE.shoulder[1] - PALM[1]) + 0.3;
/** Places a glowstick has been in, for the bow of light behind it: two hands, so many places each. */
const TRAIL = 4;
export interface Body {
  who: Who;
  /** Which of the people of their kind they are, as a number in CAST. */
  as: number;
  kind: Kind | null;
  /** Where they belong, where they are, and the seat they came from or go to. */
  hx: number; hz: number; x: number; z: number; y: number;
  act: Act;
  dance: Dance;
  /** Seconds of a mood that passes, after which the dance goes on. */
  mood: { dance: Dance; left: number } | null;
  /** Seconds since they last changed sides. */
  since: number;
  /** How much light they carry, the colour they were given, and the one that is seen. */
  light: number; hue: P3; glow: P3;
  yaw: number; face: number;
  pose: Pose;
  walk: number; delay: number; phase: number; stride: number;
  size: number; coat: number; hair: number; off: number;
  look: number; nod: number; glance: number;
  /** Cells at their feet, how many are lit, and when the last one was. */
  need: number; have: number; lit: number;
  /** While they are in the air: speed upwards, and how fast and how far they turn over. */
  rise: number; flip: number; whirl: number;
  /** Squashed or drawn out, and how fast that changes. */
  give: number; spring: number;
  dull: number;
  /** Height of the stage they stand on, 0 for the ground. */
  lift: number;
  trail: Float32Array;
}

/** Places of those who are only there: stall keepers behind their stalls, beasts that go where they like, and whoever comes from somewhere once so many of the crowd dance. */
export interface Extra { who: Who; x: number; z: number; face: number; roam?: number; at?: number; from?: readonly [number, number]; /** Height of the stage they dance on. */ lift?: number }
type Bystander = Body & { roam: number; tx: number; tz: number; idle: number; at: number; here: boolean; home: readonly [number, number]; from: readonly [number, number] };
/** How hard somebody comes down, for whoever wants to see dust. */
export type Landing = (x: number, z: number) => void;

export class People {
  readonly bins: Bin[] = CAST.map(() => ({ n: 0, data: new Float32Array(MAX_FOLK * FOLK_FLOATS) }));
  readonly marks = new Float32Array(MAX_MARKS * MARK_FLOATS);
  markCount = 0;
  list: Body[] = [];
  /** Whose turn it is among the people of a kind, so that all of them are seen. */
  private turns = Object.fromEntries(WHO.map((who) => [who, Math.floor(Math.random() * LOOKS[who].length)])) as Record<Who, number>;
  /** You; and once in a while there are two of you. */
  readonly prince = this.born("prince", 0, 0);
  double: Body | null = null;
  /** Who is never seen without him. */
  mate: Body | null = null;
  god: GodId = "nezha";
  /** Where the Prince hovers when nobody else moves him. */
  post = { x: 0, z: 0, free: true, seen: true, size: 1 };
  private extras: Bystander[] = [];
  /** Half the size of the crowd as it stands on the ground. */
  round: [number, number] = [6, 5];
  /** Everybody has turned round by a quarter, so that a crowd wider than deep fills a screen higher than wide. */
  turned = false;
  /** Beats of the music since the beginning, how wild it is, 0..1, and how many of all are dancing. */
  beat = 0;
  energy = 0;
  party = 0;
  rain = false;
  /** Nobody can stand still any more. */
  boil = false;
  /** Even rebels do as they are told. */
  tame = false;
  /** Whether anybody can see what stands at people's feet. */
  dark = false;
  /** Places of a stick its light is seen in. */
  bows = TRAIL;
  /** What an act would set off, beat by beat, and what else it does. */
  hint: { seat: number; beats: number[][]; warmed: readonly number[]; ok: boolean } | null = null;
  /** Those who could be pushed, and the one a pointer is on. */
  asked: ReadonlySet<number> | null = null;
  landed: Landing = () => {};
  /** Where the ground has been hit, and how long ago. */
  private scars: { x: number; z: number; size: number; c: P3; age: number }[] = [];
  private pose: Pose = { ...REST };
  private time = 0;
  /** Seconds since the places of the sticks were last noted, and whether they are to be noted now. */
  private lapse = 0;
  private note = false;

  constructor(private sparks: Sparks) {}

  /** Puts tonight's crowd on the square. With `enter` they come running from all sides. */
  settle(s: State, turned: boolean, enter: boolean) {
    const q = square(s);
    this.turned = turned;
    this.round = turned ? [q.b + 0.5, q.a + 0.5] : [q.a + 0.5, q.b + 0.5];
    this.hint = this.asked = this.double = null;
    this.list = s.crowd.map((p, i) => {
      const [hx, hz] = turned ? [q.z[i]!, -q.x[i]!] : [q.x[i]!, q.z[i]!], who: Who = p.boss ? "boss" : p.kind, far = Math.hypot(hx, hz) || 1, out = enter && !p.boss ? (this.round[0] + 6 + Math.random() * 4) / far : 1, x = hx * out, z = hz * out + (enter && !p.boss ? 2 : 0);
      const b = this.born(who, x, z);
      Object.assign(b, { kind: p.kind, hx, hz, act: p.act, walk: enter && !p.boss ? 1 : 0, delay: enter ? between(0, 0.5) : 0 });
      // Those who came together wear the same, she in pink and he in blue.
      if (p.kind === "pair" && p.mate >= 0) (b.coat = p.mate > i ? 0.2 : 0.8), (b.as = CAST.indexOf(LOOKS.pair[(Math.min(i, p.mate) * 2 + (p.mate > i ? 0 : 1)) % LOOKS.pair.length]!));
      if (p.act === 1) (b.dance = "stomp"), (b.light = 1), (b.hue = hueOf(1 + ((i * 7) % 16)));
      if (p.act === 2) (b.dance = "march"), (b.hue = RIVAL), (b.light = 1);
      return b;
    });
    Object.assign(this.post, { x: 0, z: 0, free: true, seen: true, size: 1 });
    Object.assign(this.prince, { x: 0, z: 0, y: enter ? 9 : 1.3, flip: 0, whirl: 0, give: 0, size: TALL * SIZE.prince! });
  }
  /** Turns the crowd when the screen has been turned. */
  reseat(s: State, turned: boolean) {
    if (turned === this.turned || this.list.length !== s.crowd.length) return;
    const q = square(s);
    this.turned = turned;
    this.round = turned ? [q.b + 0.5, q.a + 0.5] : [q.a + 0.5, q.b + 0.5];
    this.list.forEach((b, i) => {
      [b.hx, b.hz] = turned ? [q.z[i]!, -q.x[i]!] : [q.x[i]!, q.z[i]!];
      [b.x, b.z] = [b.hx, b.hz];
    });
  }
  /** Who dances ahead of them all from now on. */
  follow(god: GodId) {
    this.god = god;
    this.prince.as = CAST.indexOf(dollOf(god));
    const as = CAST.indexOf(dollOf(god, true));
    this.mate = as < 0 ? null : { ...this.born("prince", this.prince.x, this.prince.z), as };
  }
  invite(extras: readonly Extra[]) {
    this.extras = extras.map((e) => ({ ...this.born(e.who, ...(e.from ?? ([e.x, e.z] as const))), yaw: e.face, face: e.face, roam: e.roam ?? 0, tx: e.x, tz: e.z, idle: between(1, 6), lift: e.lift ?? 0, at: e.at ?? 0, here: !e.at, home: [e.x, e.z], from: e.from ?? [e.x, e.z] }));
  }
  /** Everybody who came to look on goes away to the right, and does not come back. */
  trail(away: number) {
    for (const e of this.extras) if (e.at) (e.from = [away, e.home[1] * 0.6]), (e.at = 2);
  }
  /** The models of everybody who is here. */
  get faces(): string[] {
    return [...this.list, ...this.extras, this.prince, ...(this.mate ? [this.mate] : [])].map((b) => CAST[b.as]!);
  }
  private guise(who: Who) {
    const looks = LOOKS[who];
    return CAST.indexOf(looks[this.turns[who]++ % looks.length]!);
  }
  private born(who: Who, x: number, z: number): Body {
    return {
      who, as: this.guise(who), kind: null, hx: x, hz: z, x, z, y: 0, act: 0, dance: who === "prince" ? "float" : "idle", mood: null, since: 99, light: 0, hue: [1, 1, 1], glow: [1, 1, 1], yaw: between(-0.6, 0.6), face: between(-0.5, 0.5), pose: { ...REST }, walk: 0, delay: 0,
      phase: between(0, 6), stride: 0, size: TALL * (SIZE[who] ?? 1) * between(0.95, 1.05), coat: Math.random(), hair: Math.random(), off: between(-0.05, 0.05), look: 0, nod: 0, glance: between(0, 3), need: 0, have: 0, lit: 9,
      rise: 0, flip: 0, whirl: 0, give: 0, spring: 0, dull: 0, lift: 0, trail: new Float32Array(TRAIL * 6),
    };
  }

  // ---- what happens to them ----

  join(seats: readonly number[], dance: MoveId, beat: number) {
    const hue = hueOf(beat);
    for (const i of seats) {
      const b = this.list[i];
      if (!b) continue;
      Object.assign(b, { act: 1, dance, since: 0, hue, mood: null });
      if (b.who === "boss") Object.assign(b, { who: "plain", as: this.guise("plain") });
    }
  }
  defect(seats: readonly number[]) {
    for (const i of seats) Object.assign(this.list[i]!, { act: 2, dance: "march", since: 0, hue: RIVAL, mood: null });
  }
  leave(seats: readonly number[]) {
    for (const i of seats) Object.assign(this.list[i]!, { act: 0, dance: "idle", since: 0, mood: { dance: "sad", left: between(1.2, 2) } });
  }
  /** Throws people into the air, away from a place, the higher the nearer they stand to it. */
  launch(seats: readonly number[], x: number, z: number, power: number) {
    for (const i of seats) {
      const b = this.list[i]!, dx = b.x - x, dz = b.z - z, far = Math.hypot(dx, dz);
      b.rise = Math.sqrt(2 * FALL * power * between(0.85, 1.25) * (1.15 - 0.12 * Math.min(4, far)));
      b.walk = b.flip = 0;
      // Whole turns only, so that everybody lands on their feet.
      b.whirl = (TAU * (power > 1.2 && Math.random() < 0.6 ? 1 : 0)) / ((2 * b.rise) / FALL);
      if (far > 0.1) b.yaw = Math.atan2(dx, dz);
      b.mood = null;
    }
  }
  /** Breaks the paving open at a place. */
  scar(x: number, z: number, size: number, c: P3) {
    if (this.scars.length > 24) this.scars.shift();
    this.scars.push({ x, z, size, c, age: 0 });
  }
  /** Squashes somebody for a moment. */
  bump(b: Body, power: number) {
    b.give = -power;
    b.spring = 0;
  }
  /** Something passes through the crowd from a place, as fast as news does. */
  react(dance: Dance, x: number, z: number, reach: number, seconds: number, share = 1) {
    for (const b of this.list) if (Math.hypot(b.x - x, b.z - z) < reach && Math.random() < share) b.mood = { dance, left: seconds * between(0.7, 1.2) };
  }
  /** Everybody goes home, those at the edge first. */
  disperse() {
    this.hint = this.asked = null;
    this.post.free = false;
    for (const b of this.list) {
      // Whoever stands in the very middle goes whichever way they like.
      const far = Math.hypot(b.x, b.z), way = far > 0.1 ? Math.atan2(b.z, b.x) : between(0, TAU), out = this.round[0] + 16;
      Object.assign(b, { hx: Math.cos(way) * out, hz: Math.sin(way) * out, walk: 1, delay: (1 - far / this.round[0]) * 0.9, act: 0, dance: "idle", mood: null, since: 0 });
    }
  }
  think(b: { x: number; z: number; size: number }, icon: Icon, big = 1) {
    const s = 0.3 * big;
    this.sparks.add({ look: "icon", seed: (ICONS[icon] + 0.5) / 6, p: [b.x, b.size + 0.55, b.z], v: [0, 0.55, 0], w: s, h: s, life: between(1, 1.5), c: INK[icon] });
  }
  /** Whoever walks the square on four legs near a place. */
  beastAt(x: number, z: number): "cat" | "dog" | null {
    const b = this.extras.find((e) => (e.who === "cat" || e.who === "dog") && Math.hypot(e.x - x, e.z - z) < 1);
    if (!b) return null;
    this.think(b, "heart", 1.2);
    b.mood = { dance: "cheer", left: 1 };
    b.idle = 3;
    return b.who as "cat" | "dog";
  }
  /** The person standing nearest to a place on the ground, within `reach`. */
  near(x: number, z: number, reach: number, of: ReadonlySet<number> | null = null): number | null {
    let best: number | null = null, d = reach * reach;
    this.list.forEach((b, i) => {
      const e = (b.hx - x) ** 2 + (b.hz - z) ** 2;
      if (e < d && (!of || of.has(i))) (d = e), (best = i);
    });
    return best;
  }

  // ---- every frame ----

  /** `glow` is the light on the ground, which everyone with a light of their own adds to. */
  update(dt: number, glow: Float32Array) {
    this.time += dt;
    // Thirty places a second, however many pictures are drawn of them.
    this.note = (this.lapse += dt) > 0.03;
    if (this.note) this.lapse = 0;
    this.clear();
    this.markCount = 0;
    this.scars = this.scars.filter((s) => (s.age += dt) < 2.6);
    const eye = this.hint ? this.list[this.hint.seat] : null, one = soft(0.3, 0.55, this.party), bar = Math.floor(this.beat / 8);
    for (const [i, b] of this.list.entries()) {
      this.live(b, dt, eye ?? null, one > 0.5 ? ROUTINES[bar % ROUTINES.length]! : null);
      // Those who may be pushed stand in the light, and everybody else who only stands about does not.
      if (this.asked && !b.act) b.dull = this.asked.has(i) ? 0 : 1;
      if (this.asked?.has(i)) this.shine(glow, b.x, b.z, [2.6, 1.7, 0.7], 1.5);
      this.paint(b, one, bar);
      this.write(b);
      if (b.light > 0.02) this.shine(glow, b.x, b.z, b.glow, b.light * (b.act === 2 ? 0.3 : 1.15));
    }
    for (const e of this.extras) {
      if (e.roam) this.roam(e, dt);
      const here = !e.at || this.party >= e.at - (e.here ? 0.12 : 0);
      if (here !== e.here) {
        e.here = here;
        [e.hx, e.hz] = here ? e.home : e.from;
        e.walk = 1;
        e.delay = between(0, 0.7);
        // Whoever dances on a stage leaps onto it, and is gone with it.
        if (e.lift) (e.walk = 0), here && ((e.y = 3), (e.rise = 0.01));
      }
      if (!here && !e.walk) continue;
      this.live(e, dt, null, null);
      this.write(e);
    }
    for (const b of [this.prince, this.double]) if (b && this.post.seen) this.star(b, dt, glow);
    if (this.mate && this.post.seen) this.tag(this.mate, dt);
    this.draw();
  }
  /** The Prince: left to himself he hovers over the place that is meant, always in time. */
  private star(b: Body, dt: number, glow: Float32Array) {
    if (this.post.free) {
      const k = 1 - Math.exp(-dt * 9), dx = this.post.x - b.x, dz = this.post.z - 0.45 - b.z;
      b.dance = "float";
      b.x += dx * k;
      b.z += dz * k;
      b.y += (1.3 + 0.14 * Math.sin(this.beat * Math.PI) - b.y) * k;
      b.face = Math.max(-0.9, Math.min(0.9, dx * 0.5)) + 0.35 * Math.sin(this.beat * 0.5);
      b.flip *= 1 - k;
    }
    const o = this.pose;
    Object.assign(o, REST);
    DANCES[b.dance](o, this.beat, 0);
    this.ease(b, o, dt, 24);
    b.size += (TALL * SIZE.prince! * this.post.size - b.size) * Math.min(1, dt * 7);
    b.yaw += Math.atan2(Math.sin(b.face - b.yaw), Math.cos(b.face - b.yaw)) * Math.min(1, dt * 12);
    this.recoil(b, dt);
    this.write(b);
    this.shine(glow, b.x, b.z, [1.5, 0.75, 0.2], 1.6);
  }
  /** The friend does as he does, a step behind and half a beat late. */
  private tag(b: Body, dt: number) {
    const { prince: a, pose: o } = this, k = 1 - Math.exp(-dt * 10), side = a.size * 0.72;
    b.x += (a.x - side * Math.cos(a.yaw) - b.x) * k;
    b.z += (a.z + side * Math.sin(a.yaw) - 0.2 - b.z) * k;
    b.y += (Math.max(0, a.y - 0.1 + (this.post.free ? 0.12 * Math.sin(this.beat * Math.PI + 2) : 0)) - b.y) * (1 - Math.exp(-dt * 18));
    Object.assign(b, { dance: a.dance, yaw: a.yaw + 0.12, flip: a.flip, size: a.size * 0.94 });
    Object.assign(o, REST);
    DANCES[b.dance](o, this.beat - 0.25, 0);
    this.ease(b, o, dt, 20);
    this.recoil(b, dt);
    this.write(b);
  }
  private roam(e: Body & { roam: number; tx: number; tz: number; idle: number }, dt: number) {
    if ((e.idle -= dt) > 0) return void (e.stride = Math.max(0, e.stride - dt * 6));
    const dx = e.tx - e.x, dz = e.tz - e.z, l = Math.hypot(dx, dz), pace = e.who === "dog" ? 1.9 : 1.3;
    if (l < 0.15) {
      // They keep to the edge of things, all the way round.
      const a = Math.atan2(e.z / this.round[1], e.x / this.round[0]) + between(0.25, 0.8) * (Math.random() < 0.5 ? -1 : 1), k = 1 + e.roam / this.round[0];
      e.tx = Math.cos(a) * this.round[0] * k;
      e.tz = Math.sin(a) * this.round[1] * k;
      e.idle = Math.random() < 0.6 ? between(1, 6) : 0;
      return;
    }
    e.x += (dx / l) * pace * dt;
    e.z += (dz / l) * pace * dt;
    e.face = Math.atan2(dx, dz);
    e.stride = 1;
    e.phase += pace * dt * 7;
  }
  /** Nobody lets go of what they hold before they throw their arms up. */
  private keep(b: Body, o: Pose) {
    const hold = HOLDS[b.as];
    if (!hold) return;
    const l = soft(hold.up, hold.up + 0.8, o.lu), r = soft(hold.up, hold.up + 0.8, o.ru);
    o.lu = Math.max(o.lu, hold.up);
    o.ru = Math.max(o.ru, hold.up);
    o.lo = hold.out + (o.lo - hold.out) * l;
    o.ro = hold.out + (o.ro - hold.out) * r;
  }
  private ease(b: Body, o: Pose, dt: number, pace: number) {
    const p = b.pose, k = Math.min(1, dt * pace);
    // With a head like that a hand can only be raised beside it.
    o.lo = Math.max(o.lo, 0.72 * soft(1.2, 2.3, o.lu));
    o.ro = Math.max(o.ro, 0.72 * soft(1.2, 2.3, o.ru));
    this.keep(b, o);
    for (const f of ["lu", "lo", "ru", "ro", "lean", "tilt", "crouch"] as const) p[f] += (o[f] - p[f]) * k;
    p.hop = o.hop;
  }
  private recoil(b: Body, dt: number) {
    b.spring += (-b.give * 420 - b.spring * 17) * dt;
    b.give = Math.max(-0.6, Math.min(0.6, b.give + b.spring * dt));
  }
  /** Too many dance for a rebel's taste. */
  private balks(b: Body) {
    return b.kind === "rebel" && b.have > 2 && !this.boil && !this.tame;
  }
  private live(b: Body, dt: number, eye: Body | null, routine: Dance | null) {
    const o = this.pose, far = Math.hypot(b.hx, b.hz), t = this.beat + b.off, beast = b.who === "cat" || b.who === "dog";
    Object.assign(o, REST);
    b.since += dt;
    b.lit += dt;
    if (b.mood && (b.mood.left -= dt) <= 0) b.mood = null;
    if (b.rise) this.fly(b, dt, o);
    else if (b.walk) this.walk(b, dt, o);
    else if (!beast) {
      const mine = b.act === 1 && !b.mood, dance = b.mood?.dance ?? (mine && routine ? routine : b.dance);
      // Together a dance runs through the crowd from the middle outwards.
      DANCES[dance](o, mine && routine ? t - far * 0.11 : t, b.x);
      if (b.act === 1) o.hop *= 0.8 + 0.7 * this.energy;
      if (dance === "idle") this.idle(b, o, t, dt, eye);
      else if (mine) (b.look *= Math.exp(-dt * 6.3)), (b.nod = -0.12);
      b.stride += (o.stride - b.stride) * Math.min(1, dt * 9);
      if (o.stride) b.phase += dt * 13;
      const way = b.act === 1 ? 0.3 * Math.sin(t * 0.8 + b.coat * 6) : b.face, turn = Math.atan2(Math.sin(way - b.yaw), Math.cos(way - b.yaw));
      b.yaw += o.spin ? dt * 6 * o.spin : turn * Math.min(1, dt * 6);
    } else {
      const glad = !!b.mood;
      o.crouch = b.stride < 0.2 && !glad ? 1 : 0;
      o.hop = glad ? Math.abs(Math.sin(this.time * 11)) * 0.2 : 0;
      o.lu = Math.sin(this.time * (b.who === "dog" ? (glad ? 26 : 11) : 1.9) + b.phase) * 0.45;
      b.look = Math.sin(this.time * 0.6 + b.coat * 9) * 0.6;
      b.yaw += Math.atan2(Math.sin(b.face - b.yaw), Math.cos(b.face - b.yaw)) * Math.min(1, dt * 7);
    }
    this.ease(b, o, dt, 18);
    this.recoil(b, dt);
    if (!b.rise) b.y = b.pose.hop;
    b.light += ((b.act ? 1 : 0) - b.light) * Math.min(1, dt * (b.act ? 16 : 5));
    // The more of them dance, the more everybody else is left standing in the dark.
    const dull = b.act ? 0 : b.kind ? Math.min(0.8, this.party * 2.4) : b.who === "guest" ? 0.25 : 0;
    b.dull += (dull - b.dull) * Math.min(1, dt * 5);
  }
  /** Up in the air, arms and legs everywhere, and down again with a thud. */
  private fly(b: Body, dt: number, o: Pose) {
    b.rise -= FALL * dt;
    b.y += b.rise * dt;
    b.flip += b.whirl * dt;
    o.lu = 2.4 + 0.7 * Math.sin(this.time * 31 + b.phase);
    o.ru = 2.4 - 0.7 * Math.sin(this.time * 31 + b.phase);
    o.lo = o.ro = 0.9;
    b.stride = 1;
    b.phase += dt * 24;
    if (b.y > 0) return;
    b.y = b.rise = b.flip = b.whirl = 0;
    b.stride = 0;
    this.bump(b, 0.42);
    this.landed(b.x, b.z);
  }
  private walk(b: Body, dt: number, o: Pose) {
    if ((b.delay -= dt) > 0) return;
    const dx = b.hx - b.x, dz = b.hz - b.z, l = Math.hypot(dx, dz), step = Math.min(l, Math.max(2.5, l * 2.6) * dt);
    if (l < 0.04) return void ((b.x = b.hx), (b.z = b.hz), (b.walk = 0), (b.stride = 0));
    b.x += (dx / l) * step;
    b.z += (dz / l) * step;
    b.yaw += Math.atan2(Math.sin(Math.atan2(dx, dz) - b.yaw), Math.cos(Math.atan2(dx, dz) - b.yaw)) * Math.min(1, dt * 12);
    b.phase += dt * 17;
    b.stride = Math.min(1, l * 1.5);
    o.lu = 0.7 * Math.sin(b.phase);
    o.ru = -0.7 * Math.sin(b.phase);
    o.hop = Math.abs(Math.sin(b.phase)) * 0.05;
  }
  /** Waiting: shifting from foot to foot, looking about, talking. Whoever lacks but one neighbour can hardly stand still. */
  private idle(b: Body, o: Pose, t: number, dt: number, eye: Body | null) {
    const s = Math.sin(this.time * 0.9 + b.coat * 20);
    o.tilt = 0.035 * s;
    if ((b.glance -= dt) < 0) {
      b.glance = between(1.5, 5);
      b.nod = b.kind === "stiff" ? 0.34 : between(-0.1, 0.12);
      b.look = between(-0.8, 0.8);
      // Those who only look on keep looking the way they came to look.
      if (b.kind) b.face = Math.max(-0.9, Math.min(0.9, b.face + between(-0.5, 0.5)));
      if (Math.random() < 0.02) this.think(b, "talk", 0.8);
    }
    if (this.balks(b)) DANCES.sulk(o, t, 0);
    else if (this.boil || (!this.dark && b.have && b.need - b.have === 1)) DANCES.eager(o, t, 0);
    else if (b.kind === "stiff" || b.kind === "guard" || b.kind === "elder") o.lo = o.ro = 0.04;
    // All eyes on the one who is about to begin.
    if (eye && eye !== b) {
      const way = Math.atan2(eye.x - b.x, eye.z - b.z), near = Math.hypot(eye.x - b.x, eye.z - b.z);
      if (near < 5) b.look = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(way - b.yaw), Math.cos(way - b.yaw))));
    }
    if (b.who === "vendor") (o.ru = 1.5 + 0.8 * Math.sin(t * Math.PI)), (o.ro = 0.3);
    // Once the square is wild nobody at the stalls can keep still either.
    if (!b.kind && this.party > 0.3) (o.hop = 0.13 * bounce(t)), (o.tilt = 0.14 * Math.sin(t * Math.PI));
    if (b.who === "player") (o.lu = 1.1 + 0.5 * Math.sin(t * TAU)), (o.ru = 1.1 - 0.5 * Math.sin(t * TAU)), (o.lo = o.ro = 0.35), (o.hop = 0.1 * bounce(t));
    // They clap, wave, or throw up their arms, each in turn.
    if ((b.who === "guest" || b.lift) && this.party > 0.45 && (Math.floor(t / 8) + Math.floor(b.coat * 5)) % 3) (o.lu = o.ru = 2.1 + 0.5 * Math.sin(t * Math.PI + b.coat)), (o.lo = o.ro = 0.55);
  }
  /** The light somebody carries: their own while there are few, one lamp in a great picture once there are many. */
  private paint(b: Body, one: number, bar: number) {
    if (!b.act) return;
    const beat = 0.72 + 0.4 * (1 - (this.beat % 1)) ** 2, { hue, glow } = b;
    for (const i of [0, 1, 2] as const) glow[i] = hue[i] * beat;
    if (b.act !== 1 || one < 0.01) return;
    const [h, v] = PICTURES[bar % PICTURES.length]!(Math.hypot(b.hx / this.round[0], b.hz / this.round[1]), Math.atan2(b.hz, b.hx), b.hx, b.hz, this.beat), c = vivid(h, v);
    for (const i of [0, 1, 2] as const) glow[i] += (c[i] - glow[i]) * one;
  }
  /** What is to be read in their faces. */
  private mood(b: Body): Mood {
    if (b.who === "prince") return ROYAL_FACES[b.dance] ?? (this.energy > 0.35 ? JOY[Math.floor(this.beat / 8) % JOY.length]! : Math.floor(this.beat / 4) % 6 === 5 ? "wink" : "calm");
    if (b.rise) return "wow";
    if (b.mood) return b.mood.dance === "sad" ? "sad" : b.mood.dance === "sulk" ? "cross" : "glad";
    // Whoever follows the other one is no longer quite there.
    if (b.act === 2) return b.who === "boss" ? "sly" : "dizzy";
    if (b.act === 1) return b.since < 0.9 ? "dazzled" : JOY[(Math.floor(this.beat / 8 + b.phase) + Math.floor(b.coat * 8)) % JOY.length]!;
    if (this.balks(b)) return "cross";
    if (!this.dark && b.have && b.need - b.have === 1) return "dazzled";
    if (!b.kind && this.party > 0.3) return JOY[(Math.floor(this.beat / 8) + Math.floor(b.coat * 8)) % JOY.length]!;
    return b.dull > 0.4 && b.hair < 0.5 ? "shy" : FACES[b.who] ?? "calm";
  }
  private write(b: Body, mood = this.mood(b)) {
    const { pose: p, glow: h } = b, main = this.bins[b.as]!;
    if (main.n >= MAX_FOLK) return;
    const d = main.data, o = main.n++ * FOLK_FLOATS;
    d[o] = b.x; d[o + 1] = b.y + (b.who === "boss" ? 0.35 : b.lift); d[o + 2] = b.z; d[o + 3] = b.size;
    d[o + 4] = b.yaw; d[o + 5] = p.lean; d[o + 6] = p.tilt; d[o + 7] = p.crouch;
    d[o + 8] = p.lu; d[o + 9] = p.lo; d[o + 10] = p.ru; d[o + 11] = p.ro;
    d[o + 12] = b.stride; d[o + 13] = b.phase; d[o + 14] = b.nod + (b.kind ? CHIN : 0) - 0.6 * Math.max(0, p.lean); d[o + 15] = b.look;
    d[o + 16] = b.coat; d[o + 17] = b.hair; d[o + 18] = b.light; d[o + 19] = WHO.indexOf(b.who);
    const flash = Math.max(0, 1 - b.since * 2.2);
    d[o + 20] = h[0]; d[o + 21] = h[1]; d[o + 22] = h[2]; d[o + 23] = b.act ? flash : 0;
    d[o + 24] = b.flip; d[o + 25] = MOODS[mood]; d[o + 26] = b.give; d[o + 27] = b.dull;
    if (b.act === 1 && b.light > 0.1) {
      this.hand("stick", d, o);
      this.hand("stickR", d, o);
      this.wave(b);
    }
    if (this.rain && b.act !== 1 && b.kind && b.kind !== "rebel" && b.who !== "boss" && b.hair > 0.25) this.hand("umbrella", d, o);
  }
  /** Whatever is held is posed like the one who holds it. */
  private hand(item: Item, d: Float32Array, o: number) {
    const bin = this.bins[CAST.indexOf(item)]!;
    if (bin.n < MAX_FOLK) bin.data.set(d.subarray(o, o + FOLK_FLOATS), bin.n++ * FOLK_FLOATS);
  }
  /** Bows of light behind both sticks. */
  private wave(b: Body) {
    const { trail, pose: p, glow, size } = b, s = Math.sin(b.yaw) * size, c = Math.cos(b.yaw) * size;
    for (const side of [0, 1]) {
      const at = side * TRAIL * 3, up = side ? p.ru : p.lu, out = side ? p.ro : p.lo, long = ARM * Math.cos(out), z = long * Math.sin(up), x = (side ? -1 : 1) * (HINGE.shoulder[0] + ARM * Math.sin(out + 0.36)), y = HINGE.shoulder[1] - long * Math.cos(up);
      if (this.note) trail.copyWithin(at + 3, at, at + TRAIL * 3 - 3);
      trail[at] = b.x + c * x + s * z;
      trail[at + 1] = b.y + y * (1 - 0.3 * p.crouch) * size;
      trail[at + 2] = b.z - s * x + c * z;
      for (let i = 0; i < this.bows; i++) {
        const k = 1 - i / TRAIL, o = at + i * 3;
        // Somebody who has only just begun has not been anywhere yet.
        if (Math.abs(trail[o]! - b.x) + Math.abs(trail[o + 2]! - b.z) < 3) this.sparks.hold("wisp", [trail[o]!, trail[o + 1]!, trail[o + 2]!], 0.17 * k, 0.17 * k, glow, 0.62 * k * k * b.light, 0.5);
      }
    }
  }
  /** Adds a light to the sheet on the ground. */
  shine(glow: Float32Array, x: number, z: number, c: P3, power: number) {
    const { cols, rows, width, height } = LAMPS, u = (x / width + 0.5) * cols - 0.5, v = (z / height + 0.5) * rows - 0.5, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    if (i < 0 || j < 0 || i >= cols - 1 || j >= rows - 1) return;
    for (let k = 0; k < 4; k++) {
      const w = (k & 1 ? fu : 1 - fu) * (k & 2 ? fv : 1 - fv) * power, o = ((j + (k >> 1)) * cols + i + (k & 1)) * 4;
      glow[o]! += c[0] * w;
      glow[o + 1]! += c[1] * w;
      glow[o + 2]! += c[2] * w;
    }
  }

  private mark(x: number, z: number, size: number, look: number, c: P3, a: number) {
    if (this.markCount >= MAX_MARKS) return;
    const d = this.marks, o = this.markCount++ * MARK_FLOATS;
    d[o] = x; d[o + 1] = z; d[o + 2] = size; d[o + 3] = look; d[o + 4] = c[0]; d[o + 5] = c[1]; d[o + 6] = c[2]; d[o + 7] = a;
  }
  /** What lies on the ground: a pool of light under everyone who dances, and at everybody else's feet the cells they wait for. */
  private draw() {
    const { hint, asked } = this, beat = 0.5 + 0.5 * Math.cos((this.beat % 1) * TAU);
    for (const s of this.scars) this.mark(s.x, s.z, s.size, 6, s.c, 1.5 * Math.max(0, 1 - s.age / 2.6) ** 1.6);
    this.list.forEach((b, i) => {
      if (b.walk) return;
      if (b.act === 1) this.mark(b.x, b.z, 0.92, 0, b.glow, (0.34 + 0.34 * beat) * b.light);
      else if (b.act === 2) this.mark(b.x, b.z, 0.46, 3, RIVAL, (b.who === "boss" ? 0 : 0.62) * b.light);
      if (b.act !== 1 && b.need && b.kind && b.kind !== "guard" && !this.dark && (!b.act || b.who === "boss")) {
        const c = b.who === "boss" ? RIVAL : INKS[b.kind], fresh = Math.max(0, 1 - b.lit * 3), shut = this.balks(b);
        this.mark(b.x, b.z, (b.who === "boss" ? 0.95 : 0.5) * (1 + 0.16 * fresh), 8 + 8 * b.need + (shut ? 0 : Math.min(7, b.have, b.need)), c, (shut ? 0.2 : b.who === "boss" ? 1.6 : 1) * (1 + 0.9 * fresh));
      }
      if (asked?.has(i)) this.mark(b.x, b.z, 0.62 + 0.1 * beat, 5, [1.6, 0.85, 0.12], 0.55);
    });
    if (!hint) return;
    hint.warmed.forEach((i) => this.at(i, 0.56, 4, [1.4, 0.6, 0.1], 0.6));
    hint.beats.forEach((who, k) => {
      const c = hueOf(k * 2 + 1);
      for (const i of who) this.at(i, k ? 0.6 : 0.62, k ? 1 : 5, k ? c : [1.5, 0.8, 0.14], k ? Math.max(0.35, 0.75 - k * 0.12) : 0.62);
    });
    const b = this.list[hint.seat];
    if (b) this.mark(b.x, b.z, 0.86 + 0.08 * beat, 5, hint.ok ? [1.7, 1.1, 0.4] : [1.4, 0.2, 0.12], 0.8);
  }
  private at(i: number, size: number, look: number, c: P3, a: number) {
    const b = this.list[i];
    if (b) this.mark(b.x, b.z, size, look, c, a);
  }
  /** One or two of them alone, for a portrait. Whoever has something in the right hand shows it. */
  sit(who: Who, dance: Dance | null = null, x = 0, y = 0, yaw = 0.32, look = 0) {
    const b = this.born(who, x, 0), o: Pose = { ...REST };
    Object.assign(b, { as: CAST.indexOf(LOOKS[who][look]!), yaw, size: who === "boss" ? 1.2 : 1, coat: 0.3, hair: 0.2, look: -0.2, nod: -0.06, y: who === "boss" ? -0.35 : y });
    Object.assign(b.pose, { lo: 0.16, ro: 0.16, ru: who === "star" ? 1.7 : who === "guard" || who === "easy" ? 1.2 : who === "boss" ? 1.9 : 0.1, lu: 0.1 });
    this.keep(b, b.pose);
    if (dance) (DANCES[dance](o, 0.3, 0), this.ease(b, o, 1, 1), (b.dance = dance));
    this.write(b, dance ? undefined : who === "rebel" || who === "boss" || who === "stiff" ? FACES[who] : who === "star" ? "wink" : "glad");
  }
  clear() {
    for (const b of this.bins) b.n = 0;
  }
  /** Some of those who dance let a picture rise. */
  murmur(dt: number) {
    const b = this.list.length ? any(this.list) : null;
    if (b?.act === 1 && Math.random() < dt * (0.6 + 3 * this.energy)) this.think(b, any(["heart", "note", "star"]), 0.85);
  }
}
/** What someone says about themselves when looked at. */
export const about = (kind: Kind, boss: boolean) => (boss ? { name: "對手", rule: "招式打不動他。身邊 4 個人跟你跳，他就投降" } : KINDS[kind]);
