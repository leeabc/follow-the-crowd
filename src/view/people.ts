/**
 * The crowd as it is seen: who stands where, what they do with their arms and legs, and in which light. Whoever follows does what was done
 * before them, so a wave of claps claps and a wave of drums drums. The rival's people march. Nobody here knows the rules.
 */
import { KINDS } from "../content.ts";
import type { Kind, MoveId } from "../content.ts";
import { FOLK_FLOATS, LAMPS, MARK_FLOATS, MAX_FOLK, MAX_MARKS } from "../gfx/engine.ts";
import type { Bin } from "../gfx/engine.ts";
import { CAST, WHO } from "../gfx/models/people.ts";
import type { Who } from "../gfx/models/people.ts";
import { square } from "../rules.ts";
import type { Act, State } from "../rules.ts";
import type { Sparks } from "@leeabc/engine";
import { rgb } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";

const TALL = 1.15, TAU = Math.PI * 2;
const SIZE: Partial<Record<Who, number>> = { kid: 0.74, star: 1.04, guard: 1.08, boss: 1.3, elder: 0.95, cat: 1.15, dog: 1.15 };
const between = (a: number, b: number) => a + Math.random() * (b - a);
const any = <T>(of: readonly T[]) => of[Math.floor(Math.random() * of.length)]!;
/** The colours of a wave, one after another, from its first beat on. None of them is the rival's. */
const HUES = ["#ffc24a", "#ff9a3a", "#ff6a48", "#ff4a80", "#ff86b8", "#ffd9e4", "#a5f2ff", "#48dfd2", "#66e487", "#c3ee58"].map((c) => rgb(c));
export function hueOf(beat: number): P3 {
  const t = Math.max(0, beat - 1) / 3, i = Math.floor(t), k = t - i, a = HUES[i % HUES.length]!, b = HUES[(i + 1) % HUES.length]!;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
export const RIVAL: P3 = [0.32, 0.16, 1.15];
/** A ring at the feet of those who are more than one of many, so that they can be found from far away. */
const RING: Partial<Record<Kind, P3>> = { star: [1.3, 0.35, 0.8], pair: [1.2, 0.16, 0.26], band: [1.2, 0.6, 0.15], press: [0.4, 0.95, 1.25], rebel: [1.1, 0.12, 0.1] };
/** Pictures over a head, by the number the shader knows. */
const ICONS = { heart: 0, note: 1, alarm: 2, tear: 3, star: 4, talk: 5 } as const;
export type Icon = keyof typeof ICONS;
const INK: Record<Icon, P3> = { heart: [0.95, 0.2, 0.28], note: [1, 0.74, 0.3], alarm: [1, 0.5, 0.16], tear: [0.4, 0.62, 0.95], star: [1, 0.82, 0.38], talk: [0.92, 0.86, 0.74] };

type Dance = MoveId | "march" | "idle" | "sad" | "cheer" | "flee";
/** Arms (up and out, left then right), lean forward and sideways, crouch, height of the jump, stride. */
interface Pose { lu: number; lo: number; ru: number; ro: number; lean: number; tilt: number; crouch: number; hop: number; stride: number; spin: number }
const REST: Pose = { lu: 0, lo: 0.1, ru: 0, ro: 0.1, lean: 0, tilt: 0, crouch: 0, hop: 0, stride: 0, spin: 0 };
/** One bar of every dance. `t` counts beats of the music, `x` is where in the row someone stands. */
const DANCES: Record<Dance, (o: Pose, t: number, x: number) => void> = {
  idle() {},
  clap(o, t) {
    const c = Math.abs(Math.sin(t * Math.PI));
    o.lu = o.ru = 2.75;
    o.lo = o.ro = -0.2 + c * 0.75;
    o.hop = c * 0.1;
  },
  wave(o, t, x) {
    // A stadium wave needs rows: everybody is a little behind their neighbour.
    const k = 0.5 + 0.5 * Math.sin(t * Math.PI - x * 0.55);
    o.lu = o.ru = 0.4 + 2.6 * k;
    o.lo = o.ro = 0.5;
    o.crouch = 0.55 * (1 - k);
    o.hop = k * k * 0.12;
  },
  dash(o, t) {
    const s = Math.sin(t * TAU);
    o.lu = 1 + 0.9 * s;
    o.ru = 1 - 0.9 * s;
    o.lean = 0.16;
    o.stride = 1;
    o.hop = Math.abs(s) * 0.07;
  },
  whisper(o, t) {
    const s = Math.sin(t * Math.PI * 0.5);
    o.lu = 2.15;
    o.lo = -0.42;
    o.tilt = 0.2 * s;
    o.lean = 0.12;
    o.crouch = 0.12;
  },
  stars(o, t) {
    o.lu = o.ru = 2.85 + 0.25 * Math.sin(t * Math.PI);
    o.lo = 0.35 + 0.35 * Math.cos(t * Math.PI);
    o.ro = 0.35 - 0.35 * Math.cos(t * Math.PI);
    o.tilt = 0.09 * Math.sin(t * Math.PI);
    o.hop = 0.04 * Math.abs(Math.sin(t * Math.PI));
  },
  hype(o, t) {
    const j = Math.abs(Math.sin(t * Math.PI));
    o.lu = o.ru = 2.9 - 0.5 * (1 - j);
    o.lo = o.ro = 0.4;
    o.crouch = 0.3 * (1 - j);
    o.hop = 0.34 * j;
  },
  vow(o, t) {
    o.lu = 1.25;
    o.ru = 1.35;
    o.lo = o.ro = -0.62;
    o.tilt = 0.13 * Math.sin(t * Math.PI * 0.5);
    o.lean = -0.05;
  },
  call(o, t) {
    const s = Math.max(0, Math.sin(t * Math.PI));
    o.lu = o.ru = 2.2;
    o.lo = o.ro = -0.3;
    o.lean = -0.16 + 0.3 * s;
    o.hop = 0.05 * s;
  },
  horn(o, t) {
    const s = Math.abs(Math.sin(t * Math.PI));
    o.ru = 2.1;
    o.ro = -0.15;
    o.lu = 1.6 + 1.4 * s;
    o.lo = 0.3;
    o.lean = 0.06;
    o.hop = 0.1 * s;
  },
  turn(o, t) {
    o.spin = 1;
    o.lu = 1.55;
    o.lo = 1.35;
    o.ru = 2.6 + 0.4 * Math.sin(t * TAU);
    o.ro = 0.6;
    o.hop = 0.05;
  },
  twin(o, t) {
    const s = Math.sin(t * Math.PI);
    o.lu = o.ru = 0.35;
    o.lo = 1.25 + 0.75 * s;
    o.ro = 1.25 - 0.75 * s;
    o.tilt = -0.17 * s;
    o.hop = 0.07 * Math.abs(s);
  },
  drum(o, t) {
    const s = Math.sin(t * TAU);
    o.lu = 1.45 + 0.65 * s;
    o.ru = 1.45 - 0.65 * s;
    o.lo = o.ro = -0.12;
    o.lean = 0.12;
    o.hop = 0.05 * Math.abs(s);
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
    const j = Math.abs(Math.sin(t * TAU * 0.75));
    o.lu = o.ru = 2.7;
    o.lo = o.ro = 0.25 + 0.4 * j;
    o.hop = 0.28 * j;
  },
  flee(o) {
    o.lu = o.ru = 0.6;
    o.stride = 1;
    o.lean = 0.2;
  },
};

interface Body {
  who: Who;
  kind: Kind | null;
  /** Where they belong, where they are, and the seat they came from or go to. */
  hx: number; hz: number; x: number; z: number; y: number;
  act: Act;
  dance: Dance;
  /** Seconds of a mood that passes, after which the dance goes on. */
  mood: { dance: Dance; left: number } | null;
  /** Seconds since they last changed sides. */
  since: number;
  light: number; hue: P3;
  yaw: number; face: number;
  pose: Pose;
  walk: number; delay: number; phase: number; stride: number;
  size: number; coat: number; hair: number; off: number;
  look: number; nod: number; glance: number;
  eager: boolean;
  /** How far things have become easier for them tonight. */
  warm: number;
}

/** Places of those who are only there: stall keepers behind their stalls, and beasts that go where they like. */
export interface Extra { who: Who; x: number; z: number; face: number; roam?: number }

export class People {
  readonly bins: Bin[] = CAST.map(() => ({ n: 0, data: new Float32Array(MAX_FOLK * FOLK_FLOATS) }));
  readonly marks = new Float32Array(MAX_MARKS * MARK_FLOATS);
  markCount = 0;
  list: Body[] = [];
  private extras: (Body & { roam: number; tx: number; tz: number; idle: number })[] = [];
  /** Half the size of the crowd as it stands on the ground. */
  round: [number, number] = [6, 5];
  /** Everybody has turned round by a quarter, so that a crowd wider than deep fills a screen higher than wide. */
  turned = false;
  /** Beats of the music since the beginning, and how wild it is, 0..1. */
  beat = 0;
  energy = 0;
  rain = false;
  /** What a move would set off, beat by beat, and what lights up with it. */
  hint: { seat: number; beats: number[][]; warmed: readonly number[]; ok: boolean } | null = null;
  /** Someone looked at, and the other half of a couple. */
  hover: number | null = null;
  private pose: Pose = { ...REST };
  private time = 0;

  constructor(private sparks: Sparks) {}

  /** Puts tonight's crowd on the square. With `enter` they come running from all sides. */
  settle(s: State, turned: boolean, enter: boolean) {
    const q = square(s);
    this.turned = turned;
    this.round = turned ? [q.b + 0.5, q.a + 0.5] : [q.a + 0.5, q.b + 0.5];
    this.hint = this.hover = null;
    this.list = s.crowd.map((p, i) => {
      const [hx, hz] = turned ? [q.z[i]!, -q.x[i]!] : [q.x[i]!, q.z[i]!], who: Who = p.boss ? "boss" : p.kind, far = Math.hypot(hx, hz) || 1, out = enter && !p.boss ? (this.round[0] + 6 + Math.random() * 4) / far : 1, x = hx * out, z = hz * out + (enter && !p.boss ? 2 : 0);
      const b = this.born(who, x, z);
      Object.assign(b, { kind: p.kind, hx, hz, act: p.act, walk: enter && !p.boss ? 1 : 0, delay: enter ? between(0, 0.5) : 0, warm: p.warm });
      if (p.kind === "pair" && p.mate >= 0) b.coat = p.mate > i ? 0.2 : 0.8;
      if (p.act === 1) (b.dance = "clap"), (b.light = 1), (b.hue = hueOf(1 + ((i * 7) % 24)));
      if (p.act === 2) (b.dance = "march"), (b.hue = RIVAL), (b.light = 1);
      return b;
    });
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
  invite(extras: readonly Extra[]) {
    this.extras = extras.map((e) => ({ ...this.born(e.who, e.x, e.z), yaw: e.face, face: e.face, roam: e.roam ?? 0, tx: e.x, tz: e.z, idle: between(1, 6) }));
  }
  private born(who: Who, x: number, z: number): Body {
    return {
      who, kind: null, hx: x, hz: z, x, z, y: 0, act: 0, dance: "idle", mood: null, since: 99, light: 0, hue: [1, 1, 1], yaw: between(-0.6, 0.6), face: between(-0.5, 0.5), pose: { ...REST }, walk: 0, delay: 0, phase: between(0, 6), stride: 0,
      size: TALL * (SIZE[who] ?? 1) * between(0.93, 1.07), coat: Math.random(), hair: Math.random(), off: between(-0.09, 0.09), look: 0, nod: 0, glance: between(0, 3), eager: false, warm: 0,
    };
  }

  // ---- what happens to them ----

  join(seats: readonly number[], dance: MoveId, beat: number) {
    const hue = hueOf(beat);
    for (const i of seats) {
      const b = this.list[i];
      if (!b) continue;
      Object.assign(b, { act: 1, dance, since: 0, hue, mood: null, eager: false });
      if (b.who === "boss") b.who = "plain";
    }
  }
  defect(seats: readonly number[]) {
    for (const i of seats) Object.assign(this.list[i]!, { act: 2, dance: "march", since: 0, hue: RIVAL, mood: null, eager: false });
  }
  leave(seats: readonly number[]) {
    for (const i of seats) Object.assign(this.list[i]!, { act: 0, dance: "idle", since: 0, mood: { dance: "sad", left: between(1.2, 2) } });
  }
  /** Something passes through the crowd from a place, as fast as news does. */
  react(dance: Dance, x: number, z: number, reach: number, seconds: number, share = 1) {
    for (const b of this.list) if (Math.hypot(b.x - x, b.z - z) < reach && Math.random() < share) b.mood = { dance, left: seconds * between(0.7, 1.2) };
  }
  /** Everybody goes home, those at the edge first. */
  disperse() {
    this.hint = null;
    for (const b of this.list) {
      const far = Math.hypot(b.x, b.z) || 1, out = (this.round[0] + 16) / far;
      Object.assign(b, { hx: b.x * out, hz: b.z * out, walk: 1, delay: (1 - far / this.round[0]) * 0.9, act: 0, dance: "idle", mood: null, since: 0 });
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
  near(x: number, z: number, reach: number): number | null {
    let best: number | null = null, d = reach * reach;
    this.list.forEach((b, i) => {
      const e = (b.hx - x) ** 2 + (b.hz - z) ** 2;
      if (e < d) (d = e), (best = i);
    });
    return best;
  }

  // ---- every frame ----

  /** `glow` is the light on the ground, which everyone with a light of their own adds to. */
  update(dt: number, glow: Float32Array) {
    this.time += dt;
    for (const b of this.bins) b.n = 0;
    this.markCount = 0;
    const eye = this.hint ? this.list[this.hint.seat] : null;
    for (const b of this.list) {
      this.live(b, dt, eye ?? null);
      this.write(b);
      if (b.light > 0.02) this.shine(glow, b.x, b.z, b.hue, b.light * (b.act === 2 ? 0.3 : 0.5));
    }
    for (const e of this.extras) {
      if (e.roam) this.roam(e, dt);
      this.live(e, dt, null);
      this.write(e);
    }
    this.draw();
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
  private live(b: Body, dt: number, eye: Body | null) {
    const o = this.pose, t = this.beat + b.off, beast = b.who === "cat" || b.who === "dog";
    Object.assign(o, REST);
    b.since += dt;
    if (b.mood && (b.mood.left -= dt) <= 0) b.mood = null;
    if (b.walk) this.walk(b, dt, o);
    else if (!beast) {
      const dance = b.mood?.dance ?? b.dance;
      DANCES[dance](o, t, b.x);
      const wild = b.act === 1 ? 0.75 + 0.6 * this.energy : 1;
      o.hop *= wild;
      if (dance === "idle") this.idle(b, o, t, eye);
      else if (b.act === 1 && !b.mood) b.look *= 0.9, (b.nod = -0.12);
      // The moment somebody gives in, they jump.
      if (b.act && b.since < 0.42) {
        const k = b.since / 0.42;
        o.hop = Math.max(o.hop, Math.sin(k * Math.PI) * (b.act === 1 ? 0.62 : 0.25));
        if (b.act === 1) (o.lu = o.ru = 2.9), (o.lo = o.ro = 0.35);
      }
      b.stride += (o.stride - b.stride) * Math.min(1, dt * 9);
      if (o.stride) b.phase += dt * 13;
      const way = o.spin ? b.yaw + dt * 5 : b.act === 1 ? 0.12 * Math.sin(t * 0.8 + b.coat * 6) : b.face, turn = Math.atan2(Math.sin(way - b.yaw), Math.cos(way - b.yaw));
      b.yaw += o.spin ? dt * 5 : turn * Math.min(1, dt * 6);
    } else {
      const glad = !!b.mood;
      o.crouch = b.stride < 0.2 && !glad ? 1 : 0;
      o.hop = glad ? Math.abs(Math.sin(this.time * 11)) * 0.2 : 0;
      o.lu = Math.sin(this.time * (b.who === "dog" ? (glad ? 26 : 11) : 1.9) + b.phase) * 0.45;
      b.look = Math.sin(this.time * 0.6 + b.coat * 9) * 0.6;
      b.yaw += Math.atan2(Math.sin(b.face - b.yaw), Math.cos(b.face - b.yaw)) * Math.min(1, dt * 7);
    }
    const p = b.pose, k = Math.min(1, dt * 16);
    for (const f of ["lu", "lo", "ru", "ro", "lean", "tilt", "crouch"] as const) p[f] += (o[f] - p[f]) * k;
    p.hop = o.hop;
    b.y = p.hop;
    b.light += ((b.act ? 1 : 0) - b.light) * Math.min(1, dt * (b.act ? 14 : 5));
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
  private idle(b: Body, o: Pose, t: number, eye: Body | null) {
    const s = Math.sin(this.time * 0.9 + b.coat * 20);
    o.tilt = 0.035 * s;
    if ((b.glance -= 0.016) < 0) {
      b.glance = between(1.5, 5);
      b.nod = b.kind === "stiff" ? 0.34 : between(-0.1, 0.12);
      b.look = between(-0.8, 0.8);
      b.face = Math.max(-0.9, Math.min(0.9, b.face + between(-0.5, 0.5)));
      if (Math.random() < 0.02) this.think(b, "talk", 0.8);
    }
    if (b.eager) {
      const k = Math.abs(Math.sin(t * Math.PI));
      o.hop = 0.045 * k;
      o.lu = o.ru = 0.95 + 0.25 * k;
      o.lo = o.ro = -0.35 + 0.3 * k;
      o.lean = 0.06;
    } else if (b.kind === "stiff" || b.kind === "guard" || b.kind === "elder") o.lo = o.ro = 0.04;
    if (b.warm) o.hop = Math.max(o.hop, 0.03 * Math.abs(Math.sin(t * TAU)));
    // All eyes on the one who is about to begin.
    if (eye && eye !== b) {
      const way = Math.atan2(eye.x - b.x, eye.z - b.z), near = Math.hypot(eye.x - b.x, eye.z - b.z);
      if (near < 5) b.look = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(way - b.yaw), Math.cos(way - b.yaw))));
    }
    if (b.who === "vendor") (o.ru = 1.5 + 0.8 * Math.sin(t * Math.PI)), (o.ro = 0.3);
  }
  private write(b: Body) {
    const { pose: p, hue: h } = b, main = this.bins[CAST.indexOf(b.who)]!;
    if (main.n >= MAX_FOLK) return;
    const d = main.data, o = main.n++ * FOLK_FLOATS;
    d[o] = b.x; d[o + 1] = b.y + (b.who === "boss" ? 0.35 : 0); d[o + 2] = b.z; d[o + 3] = b.size;
    d[o + 4] = b.yaw; d[o + 5] = p.lean; d[o + 6] = p.tilt; d[o + 7] = p.crouch;
    d[o + 8] = p.lu; d[o + 9] = p.lo; d[o + 10] = p.ru; d[o + 11] = p.ro;
    d[o + 12] = b.stride; d[o + 13] = b.phase; d[o + 14] = b.nod; d[o + 15] = b.look;
    d[o + 16] = b.coat; d[o + 17] = b.hair; d[o + 18] = b.light; d[o + 19] = WHO.indexOf(b.who);
    const flash = Math.max(0, 1 - b.since * 2.2);
    d[o + 20] = h[0]; d[o + 21] = h[1]; d[o + 22] = h[2]; d[o + 23] = b.act ? flash : 0;
    if (b.act === 1 && b.light > 0.1) this.hand("stick", d, o);
    if (this.rain && b.act !== 1 && b.kind !== "rebel" && b.who !== "boss" && b.who !== "cat" && b.who !== "dog" && b.hair > 0.25) this.hand("umbrella", d, o);
  }
  /** Whatever is held is posed like the one who holds it. */
  private hand(item: "stick" | "umbrella", d: Float32Array, o: number) {
    const bin = this.bins[CAST.indexOf(item)]!;
    if (bin.n < MAX_FOLK) bin.data.set(d.subarray(o, o + FOLK_FLOATS), bin.n++ * FOLK_FLOATS);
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
  /** What lies on the ground. */
  private draw() {
    const { hint } = this, beat = 0.5 + 0.5 * Math.cos((this.beat % 1) * TAU);
    for (const b of this.list) {
      if (b.walk) continue;
      if (b.act === 1) this.mark(b.x, b.z, 0.72, 0, b.hue, (0.26 + 0.12 * beat) * b.light);
      else if (b.act === 2) this.mark(b.x, b.z, 0.46, 3, RIVAL, (b.who === "boss" ? 1.6 : 0.62) * b.light);
      else if (b.eager && !hint) this.mark(b.x, b.z, 0.5, 4, [1, 0.8, 0.45], 0.34);
      const ring = b.kind && b.act !== 1 && b.who !== "boss" ? RING[b.kind] : undefined;
      if (ring) this.mark(b.x, b.z, 0.47, 2, ring, 0.6);
      if (b.who === "boss") this.mark(b.x, b.z, 0.95 + 0.08 * beat, 5, RIVAL, 0.7);
    }
    if (hint) {
      hint.warmed.forEach((i) => this.at(i, 0.5, 4, [1.2, 0.5, 0.12], 0.6));
      hint.beats.forEach((who, k) => {
        const c = hueOf(k * 2 + 1);
        for (const i of who) this.at(i, k ? 0.46 : 0.5, k ? 1 : 5, k ? c : [1.25, 0.95, 0.4], k ? Math.max(0.32, 1 - k * 0.16) : 1.5);
      });
      const b = this.list[hint.seat];
      if (b) this.mark(b.x, b.z, 0.7 + 0.06 * beat, 5, hint.ok ? [1.6, 1.4, 1] : [1.4, 0.2, 0.12], 1.5);
    }
    if (this.hover !== null && !hint) this.at(this.hover, 0.56, 1, [1.2, 1.1, 0.95], 1);
  }
  private at(i: number, size: number, look: number, c: P3, a: number) {
    const b = this.list[i];
    if (b) this.mark(b.x, b.z, size, look, c, a);
  }
  /** One of them alone, for a portrait. Whoever has something in the right hand shows it. */
  sit(who: Who) {
    for (const b of this.bins) b.n = 0;
    const b = this.born(who, 0, 0);
    Object.assign(b, { yaw: 0.32, size: who === "boss" ? 1.2 : 1, coat: 0.3, hair: 0.2, look: -0.2, nod: -0.06, y: who === "boss" ? -0.35 : 0 });
    Object.assign(b.pose, { lo: 0.16, ro: 0.16, ru: who === "star" ? 1.7 : who === "guard" || who === "easy" ? 1.2 : who === "boss" ? 1.9 : 0.1, lu: 0.1 });
    this.write(b);
  }
  /** Some of those who follow let a picture rise. */
  murmur(dt: number) {
    const b = this.list.length ? any(this.list) : null;
    if (b?.act === 1 && Math.random() < dt * (0.6 + 3 * this.energy)) this.think(b, any(["heart", "note", "star"]), 0.85);
  }
}
/** What someone says about themselves when looked at. */
export const about = (kind: Kind, boss: boolean) => (boss ? { name: "對手", rule: "身邊有 4 個人跟，他就投降" } : KINDS[kind]);
