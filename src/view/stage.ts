/**
 * The square as it is seen: the camera, the hour, temple, stalls and lamps, and everything that hangs in the air. It knows nothing about the
 * rules. The director tells it what happens; here is how it moves.
 */
import { Pace, Sparks } from "@leeabc/engine";
import type { Draw, Gpu, Throw } from "@leeabc/engine";
import { trs } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";
import { GLORY } from "../content.ts";
import type { GodId, MoveId, TroubleId } from "../content.ts";
import { Engine, LAMPS, MOON } from "../gfx/engine.ts";
import type { Frame } from "../gfx/engine.ts";
import { CAST, ITEMS, LOOKS } from "../gfx/models/people.ts";
import type { Who } from "../gfx/models/people.ts";
import { MODELS } from "../gfx/models.ts";
import { dollOf, SHRINE_MODELS, SHRINES } from "../gfx/models/shrines/index.ts";
import { KEY, lightAt } from "../gfx/nightlight.ts";
import { shrineOf } from "../rules.ts";
import type { State } from "../rules.ts";
import { EMBLEMS, LENT } from "./emblems.ts";
import { fairOf, flock, procession } from "./fair.ts";
import type { Arrival, Comer } from "./fair.ts";
import { confetti, dust, firework, flame, hue, rain, skyLantern, smoke } from "./magic.ts";
import { People } from "./people.ts";
import { layout } from "./yard.ts";
import type { Lamp, Prop } from "./yard.ts";

export const ease = {
  out: (k: number) => 1 - (1 - k) ** 3,
  in: (k: number) => k * k * k,
  both: (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
  back: (k: number) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,
  line: (k: number) => k,
};
interface Tween { t: number; time: number; f: (k: number) => void; done: () => void; ease: (k: number) => number }
/** What a god leaves behind in the air: a colour, and whether it rises like fire or hangs like dust. */
const WAKE: Record<GodId, P3 | null> = { nezha: null, mazu: [0.3, 1.5, 1.3], guan: [1.9, 0.9, 0.25], tudi: [2, 1.4, 0.35], yue: [2.2, 0.5, 1], xie: [0.45, 0.8, 2.4] };
/** From high over the crowd to play, low among them for the title, and from the far side of the square with temple and sky for a feast. */
export type View = "play" | "title" | "feast" | "table";
const PITCH: Record<View, number> = { play: 0.8, title: 0.2, feast: 0.31, table: 0.27 };
/** Half the angle the shorter side of the picture spans. */
const HALF = Math.tan(0.235);
const spring = (v: number, x: number, goal: number, w: number, dt: number): [number, number] => {
  const f = 1 + 2 * dt * w, oo = w * w, q = dt * oo, det = 1 / (f + dt * q);
  return [(f * x + dt * v + dt * q * goal) * det, (v + q * (goal - x)) * det];
};
interface Shot { pitch: number; d: number; x: number; y: number; z: number }

export class Stage {
  readonly g: Engine;
  readonly sparks: Sparks;
  readonly people: People;
  readonly pace: Pace;

  view: View = "play";
  /** Whose temple stands behind the square, and how many a procession has left behind. */
  shrine: GodId = "nezha";
  private stops = 0;
  /** 0 at dusk, 1 deep in the night. */
  hour = 0.3;
  trouble: TroubleId | null = null;
  /** How much of a party it is, and the step of splendour the night stands on. */
  party = 0;
  glory = 0;
  fade = 1;
  chill = 0;
  /** Lamps burn at this share. */
  lamps = 1;
  calm = false;
  /** How dark it gets around what is about to happen. */
  hush = 0;
  /** What an act has brought along, for as long as it is needed. */
  readonly lent = new Set<() => Draw[]>();
  insets = { top: 0, right: 0, bottom: 0, left: 0 };
  speed = 1; slow = 1;
  time = 0;
  /** The two wooden blocks over their table: place, turn, and whether they are there. */
  cups: { on: number; at: [P3, P3]; turn: [P3, P3] } | null = null;
  onFrame: (dt: number) => void = () => {};
  /** Something has come to join the fair. */
  arrives: (kind: Arrival) => void = () => {};
  /** Seconds per sixteenth of the music and until the next one. */
  clock: () => { step: number; wait: number } = () => ({ step: 0.125, wait: 0 });

  private tweens: Tween[] = [];
  private props: Prop[] = [];
  private comers: Comer[] = [];
  /** Seconds since something was last heard to come. */
  private quiet = 0;
  private lights: Lamp[] = [];
  private glow = new Float32Array(LAMPS.cols * LAMPS.rows * 4);
  private base = new Float32Array(LAMPS.cols * LAMPS.rows * 4);
  private cam: Shot & { v: Shot } = { pitch: 0.86, d: 40, x: 0, y: 0, z: 0, v: { pitch: 0, d: 0, x: 0, y: 0, z: 0 } };
  /** How closely the camera bends over one place, and which. */
  private lean = { k: 0, v: 0, to: 0, x: 0, z: 0 };
  private pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  private trauma = 0;
  private push = 0;
  private hit = 0;
  private frozen = 0;
  private shocks: { x: number; z: number; t: number; p: number }[] = [];
  private rings: { x: number; z: number; r: number; v: number; a: number; c: P3 }[] = [];
  private pulses = new Float32Array(16);
  private tones = new Float32Array(16);
  private snapped = true;
  private running = false;
  private set = 0;
  /** The beat of the music that was heard last. */
  private last = 0;
  private air: TroubleId | null = null;
  private solo = false;
  readonly touched = matchMedia("(pointer: coarse)").matches;

  constructor(readonly canvas: HTMLCanvasElement, gpu: Gpu) {
    this.g = new Engine(gpu);
    this.pace = new Pace(this.g);
    this.sparks = new Sparks(this.g.swarm);
    this.people = new People(this.sparks);
    this.people.landed = (x, z) => dust(this.sparks, x, z, 0.05);
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      this.pointer.x = (e.clientX / innerWidth) * 2 - 1;
      this.pointer.y = (e.clientY / innerHeight) * 2 - 1;
    });
  }

  // ---- the crowd ----

  /** An upright screen has the long side of the crowd running into the depth. */
  private get turned() {
    return innerWidth < innerHeight;
  }
  show(s: State, enter: boolean) {
    this.shrine = shrineOf(s);
    this.stops = s.tour?.stop ?? 0;
    this.people.settle(s, this.turned, enter);
    this.lead(s.god);
    this.furnish();
    this.sparks.clear();
    this.rings = [];
    this.lean.to = this.hush = 0;
    this.lent.clear();
    this.party = this.glory = 0;
    if (!enter) this.snapped = true;
  }
  /** Puts a god at the head of the crowd. */
  lead(god: GodId) {
    this.people.follow(god);
    this.people.tame = god === "guan";
  }
  /** Fetches a temple with all that stands around it, and whoever is to dance there. */
  async fetch(shrine: GodId, god: GodId) {
    await Promise.all([...Object.keys(SHRINE_MODELS).filter((name) => name.split(" ")[1] === shrine || name === `ride ${god}`), dollOf(god), dollOf(god, true)].filter((name) => MODELS[name]).map((name) => this.g.load(name)));
  }
  /** The screen has been turned, and the crowd turns with it. */
  turn(s: State) {
    if (this.people.turned === this.turned) return;
    this.people.reseat(s, this.turned);
    this.furnish();
    this.snapped = true;
  }
  private furnish() {
    const { round } = this.people, { props, lamps, extras } = layout(round, this.turned, this.shrine), fair = fairOf(round, this.turned, this.stops, this.touched ? 26 : 58);
    this.props = props;
    this.lights = lamps;
    this.comers = fair.comers;
    this.people.invite([...extras, ...fair.extras]);
    this.base.fill(0);
    for (const l of lamps) this.pour(l);
  }
  /** Adds a lamp to the light that is always on the ground. */
  private pour({ x, z, r, c }: Lamp) {
    const { cols, rows, width, height } = LAMPS;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const d = ((((i + 0.5) / cols - 0.5) * width - x) ** 2 + (((j + 0.5) / rows - 0.5) * height - z) ** 2) / (r * r);
      if (d > 9) continue;
      const w = Math.exp(-d) * 0.75 + 0.25 / (1 + d * 3), o = (j * cols + i) * 4;
      for (const k of [0, 1, 2] as const) this.base[o + k]! += c[k] * w;
    }
  }
  /** Seat under a point of the screen. A fingertip is allowed to miss by more than a mouse. */
  seatAt(px: number, py: number, finger: boolean, of: ReadonlySet<number> | null = null): number | null {
    // People are touched on the chest rather than on their feet.
    const [x, , z] = this.g.pick(px, py, 0.6, true);
    return this.people.near(x, z, finger ? 2.2 : 1.1, of);
  }
  /** Screen position of somebody on the square. */
  spot(seat: number, y = 0.6): [number, number] {
    const b = this.people.list[seat], [px, py] = b ? this.g.project([b.x, y, b.z]) : [innerWidth / 2, innerHeight / 2];
    return [px, py];
  }
  /** Pixels between two neighbours. */
  get grain() {
    const a = this.g.project([0, 0, 0]), b = this.g.project([1, 0, 0]);
    return Math.abs(b[0] - a[0]);
  }
  /** Bends over somebody, all the way or a share of it. Their place does not move on the screen. */
  bend(b: { hx: number; hz: number } | null, share = 1) {
    const l = this.lean;
    l.to = b ? share : 0;
    if (b && l.k < 0.02) (l.x = b.hx), (l.z = b.hz);
  }

  // ---- shaking ----

  shake(power: number) {
    this.trauma = Math.min(1, this.trauma + power * (this.calm ? 0.2 : 1));
  }
  /** Camera lunges in and springs back. */
  punch(power: number) {
    this.push = Math.max(this.push, power * (this.calm ? 0.25 : 1));
  }
  strike(power: number) {
    this.hit = Math.max(this.hit, this.calm ? 0 : power);
  }
  /** Time stops for a blink, so that the blow is felt. */
  freeze(seconds: number) {
    this.frozen = Math.max(this.frozen, this.calm ? seconds * 0.4 : seconds);
  }
  shock(x: number, z: number, power: number) {
    if (!this.calm) this.shocks.push({ x, z, t: 0, p: power });
  }
  /** A ring of light runs over the ground. */
  ring(x: number, z: number, c: P3, power = 1, speed = 13) {
    if (this.rings.length > 3) this.rings.shift();
    this.rings.push({ x, z, r: 0.2, v: speed, a: power, c });
  }

  // ---- time ----

  tween(time: number, f: (k: number) => void, e: (k: number) => number = ease.both): Promise<void> {
    const { promise, resolve } = Promise.withResolvers<void>();
    this.tweens.push({ t: 0, time, f, done: resolve, ease: e });
    return promise;
  }
  wait(time: number) {
    return this.tween(time, () => {});
  }
  /** A rocket over the roofs. */
  async rocket(c: P3, power = 1) {
    const { d } = this.cam, x = (Math.random() * 2 - 1) * d * 0.34 + this.cam.x, z = -this.people.round[1] - 9 - Math.random() * 7, burst = firework(this.sparks, x, 10 + Math.random() * 8, z, c, power);
    await this.wait(0.7);
    burst();
    this.party = Math.min(1.2, this.party + 0.05);
  }
  start() {
    if (this.running) return;
    this.running = true;
    const frame = (now: number) => {
      requestAnimationFrame(frame);
      const real = this.pace.tick(now);
      if (real === null || document.hidden) return;
      this.studio.shift()?.();
      this.update(real);
      this.render();
      this.onFrame(real);
    };
    requestAnimationFrame(frame);
  }
  async tune() {
    await this.pace.tune(() => this.render());
    // Whatever is drawn for the first time makes the graphics chip stop and prepare. Sparks get that over with here.
    this.sparks.add({ look: "wisp", a: 0 });
    this.sparks.grains({ at: [0, 1, 0], n: 256, slow: 0, fast: 1, life: 1, c: [0, 0, 0], size: 0.01 });
    this.sparks.update(0, [0, -1]);
    this.render();
    this.sparks.clear();
  }
  resize() {
    this.g.resize(innerWidth, innerHeight);
  }

  update(real: number) {
    if (this.frozen > 0) {
      this.frozen -= real;
      real *= 0.05;
    }
    const dt = real * this.speed * this.slow, { people, sparks } = this;
    this.time += dt;
    this.g.time = this.time;
    // Acts scatter their sparks step by step, sixty steps a second, however few pictures are drawn of them.
    for (let i = 0, steps = Math.max(1, Math.round(real * 60)); i < steps; i++) {
      // Tweens may start others while they run; those begin with the next step.
      const now = this.tweens;
      this.tweens = [];
      for (const w of now) {
        w.t += dt / steps;
        const k = Math.min(1, w.t / Math.max(1e-6, w.time));
        w.f(w.ease(k));
        if (k < 1) this.tweens.push(w);
        else w.done();
      }
    }
    // Everybody dances to the music that is playing, and not to a clock of their own.
    const { step, wait } = this.clock(), four = people.beat * 4, off = 1 - wait / step - (four % 1), drift = off > 0.5 ? off - 1 : off < -0.5 ? off + 1 : off;
    people.beat += real / (step * 4) + drift * Math.min(1, real * 1.8);
    const beat = Math.floor(people.beat);
    people.energy = Math.min(1, this.party + this.glory * 0.1);
    people.party = this.party;
    people.dark = this.view === "title" || (this.air === "dark" && this.set > 0.5);
    people.bows = this.g.quality ? (people.list.length > 190 ? 3 : 4) : 2;
    people.rain = this.air === "rain" && this.set > 0.4;
    sparks.update(dt, [0, -1]);
    this.weather(dt);
    this.kindle();
    people.update(dt, this.glow);
    people.murmur(dt);
    if (!this.solo && !this.cups) this.dazzle(beat !== this.last, dt);
    this.last = beat;
    this.swell(dt);
    this.wonders(dt);
    this.trauma = Math.max(0, this.trauma - real * 1.7);
    this.push *= Math.exp(-real * 7);
    this.hit *= Math.exp(-real * 5);
    this.shocks = this.shocks.filter((s) => (s.t += real) < 0.6);
    for (const r of this.rings) (r.r += r.v * dt), (r.a -= dt * 0.75);
    this.rings = this.rings.filter((r) => r.a > 0);
    this.aim(real);
  }
  /** All who have come leave together, to the right: first the god, then the temple's own, and everybody after them. */
  async depart() {
    const { people } = this, [a, b] = people.round, away = a + 26, { post } = people, { x, z } = people.prince;
    for (const c of this.comers) (c.from = [away - c.home[0] * 0.4, 1.5]), (c.pace = 2.8), (c.at = 2);
    this.comers.push(...procession(people.round));
    people.trail(away);
    this.party = 0;
    post.free = true;
    await this.tween(6, (k) => ((post.x = x + (away - x) * k * k), (post.z = z + (-b - 0.4 - z) * Math.min(1, k * 5))), ease.line);
  }
  /** Lets the fair grow and shrink with the number of those who dance. */
  private swell(dt: number) {
    if (this.cups) return;
    const { comers, people, sparks: sp } = this, news = flock(comers, this.party, people.beat, dt);
    this.quiet += dt;
    if (news && this.quiet > 0.35) (this.quiet = 0), this.arrives(news.kind);
    for (const { k, here, glow, home: [x, , z], yaw, prop, from } of comers) {
      if (!k) continue;
      if (glow) people.shine(this.glow, x + Math.sin(yaw) * 1.3, z + Math.cos(yaw) * 1.3, glow, 1.5 * k);
      if (here && k < 1 && Math.random() < dt * 14) dust(sp, x + from[0] * (1 - k) ** 3, z + from[1] * (1 - k) ** 3, 0.3);
      if (prop.mesh === "joss" && k === 1 && Math.random() < dt * 9) sp.add({ look: "wisp", p: [x + Math.random() * 0.4 - 0.2, 1, z + 0.6], v: [Math.random() * 0.6 - 0.3, 1.5 + Math.random(), 0.2], w: 0.07, h: 0.07, life: 1.4, c: [2.4, 0.9, 0.2], a: 0.9 });
      if (prop.mesh === "cartSausage" && k === 1 && Math.random() < dt * 4) smoke(sp, x, 1.4, z, [0.7, 0.66, 0.6], 0.3);
    }
  }
  /** The lamps' light, a little uneasy, and out when the power is. */
  private kindle() {
    const on = this.lamps * (1 - 0.8 * Math.max(this.hush, 0.75 * Math.min(1, this.party * 1.25))) * (this.air === "dark" ? 1 - 0.94 * this.set : 1) * (0.97 + 0.03 * Math.sin(this.time * 7)), { glow, base } = this;
    for (let i = 0; i < glow.length; i++) glow[i] = base[i]! * on;
    if (this.cups) for (const x of [-1.6, 0, 1.6]) for (const z of [-0.8, 1.2]) this.people.shine(glow, x, this.altar + z, [1.5, 0.95, 0.5], 0.9);
  }
  private weather(dt: number) {
    if (this.air !== this.trouble) {
      this.set = Math.max(0, this.set - dt * 1.4);
      if (!this.set) this.air = this.trouble;
    } else if (this.air) this.set = Math.min(1, this.set + dt * 0.8);
    const [w, d] = this.people.round;
    if (this.air === "rain") rain(this.sparks, w + 4, d + 6, this.set, dt);
    if (this.air === "cold" && Math.random() < dt * 14 * this.set) this.sparks.add({ look: "dust", p: [-w - 6, Math.random() * 2, (Math.random() * 2 - 1) * d], v: [3.4, 0, 0], w: 1.8, h: 0.6, life: 5, c: [0.55, 0.66, 0.85], a: 0.12 });
    if (this.air === "patrol") for (const [k, c] of [[0, [2.6, 0.12, 0.08]], [1, [0.1, 0.3, 2.8]]] as const) {
      const a = this.time * 2.6 + k * Math.PI;
      this.beacon(Math.cos(a) * (w + 1), Math.sin(a) * (d + 1), [...c], this.set);
    }
  }
  /** A light that sweeps over the ground for this frame only. */
  private beacon(x: number, z: number, c: P3, a: number) {
    this.sparks.hold("soft", [x, 0.4, z], 3.4, 2, c, 0.16 * a);
  }
  /** A light drawn out between two places, whichever way it is looked at. */
  rope(look: Throw["look"], from: P3, to: P3, wide: number, c: P3, a: number, seed = 0.5) {
    const { g } = this, p = g.project(from), q = g.project(to), dx = p[0] - q[0], dy = q[1] - p[1], deep = (p[2] + q[2]) / 2;
    if (p[2] > 0.1 && q[2] > 0.1) this.sparks.hold(look, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], wide, (Math.hypot(dx, dy) * deep * Math.tan(g.fov / 2)) / innerHeight, c, a, seed, Math.atan2(-dx, dy));
  }
  /** Lamps, lasers and fire: the more people dance, the more of them, and always in time. */
  private dazzle(struck: boolean, dt: number) {
    const { people, sparks: sp, party, glory } = this, [w, d] = people.round, t = people.beat, wild = Math.min(1, party + glory * 0.06), hush = 1 - this.hush, b = people.prince;
    if (people.post.seen) for (const x of [b, people.double, people.mate]) if (x) {
      const wake = WAKE[people.god];
      if (!wake) flame(sp, x.x, x.y, x.z, Math.random() < dt * 50 ? 1 : 0, -1.2);
      else if (Math.random() < dt * 26) sp.add({ look: "wisp", p: [x.x + Math.random() * 1.2 - 0.6, Math.max(0.05, x.y - 0.3 + Math.random() * 0.3), x.z + Math.random() * 0.8 - 0.4], v: [Math.random() * 0.5 - 0.25, 0.25 - Math.random() * 0.7, 0.1], w: 0.09, h: 0.09, life: 0.9 + Math.random() * 0.6, c: wake, a: 0.8 });
      sp.hold("soft", [x.x, x.y + 0.2, x.z], 1.5, 1.2, wake ?? [1.6, 0.7, 0.16], wake ? 0.09 : 0.16);
    }
    if (this.air === "dark" || party < 0.1) return;
    const lamps = Math.floor(2 + 7 * wild), still = this.calm ? 0.25 : 1;
    for (let i = 0; i < lamps; i++) {
      const k = lamps > 1 ? i / (lamps - 1) - 0.5 : 0, sway = still * Math.sin(t * Math.PI * 0.25 + i * 1.7), from: P3 = [k * w * 2.3, 13, -d - 5], to: P3 = [k * w * 1.5 + sway * w * 0.75, 0, d * (0.1 + 0.75 * Math.sin(t * Math.PI * 0.125 * still + i * 2.4))];
      this.rope("cone", from, to, 2.7, hue(i * 1.3 + Math.floor(t / 4) * 0.9, 0.8), (0.1 + 0.2 * wild) * hush * (0.7 + 0.5 * (1 - (t % 1))), (i * 0.37) % 1);
    }
    // Lasers fan out from the temple once half the square is up.
    if (wild > 0.45) for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1, a = 0.5 * Math.sin(t * Math.PI * 0.25 * still + i) + (i - 4.5) * 0.16;
      this.rope("streak", [side * (w * 0.7 + 1), 5.5, -d - 5], [side * w * 0.7 - side * Math.sin(a + 0.5) * w * 2.2, 0.4 + 2.6 * Math.abs(Math.sin(t * 0.7 + i)), d * 1.3 * Math.cos(a)], 0.07, i % 2 ? [0.2, 2.6, 1] : [2.6, 0.25, 1.6], (wild - 0.4) * 0.75 * hush);
    }
    if (!struck) return;
    if (party > 0.4) this.punch(0.07 + 0.1 * party);
    // On the first beat of a bar fire shoots up all round.
    if (party > 0.55 && !people.asked && Math.floor(t) % 4 === 0) for (const x of [-1, -0.5, 0.5, 1]) for (const z of Math.abs(x) < 1 ? [-1] : [-0.45, 0.5]) {
      const p: P3 = [x * (w + 0.9), 0.2, z * (d + 0.9)];
      sp.grains({ at: p, n: 900, spread: 0.2, way: [0, 1], cone: 0.13, depth: 0.15, slow: 4, fast: 9 + 5 * party, life: 0.75, c: [1.5, 0.55, 0.1], to: [1.2, 0.16, 0.02], size: 0.06, weight: -0.15, drag: 2.2 });
      sp.add({ look: "flare", p: [p[0], 1.2, p[2]], w: 1.6, h: 2.2, life: 0.35, c: [1.6, 0.5, 0.1], a: 0.4 });
    }
  }
  /** What goes on by itself around the square, and more of it the better the night is. */
  private wonders(dt: number) {
    if (this.solo || this.cups) return;
    const { sparks: sp, glory, party } = this, often = (n: number) => Math.random() < n * dt;
    for (const p of this.props) if (p.smoke && often(p.smoke.rate)) smoke(sp, p.x + p.smoke.at[0], p.smoke.at[1], p.z + p.smoke.at[2], p.smoke.c, 0.32);
    // Moths and dust in the light of the lamps.
    if (often(7) && this.lights.length) {
      const l = this.lights[Math.floor(Math.random() * this.lights.length)]!;
      sp.add({ look: "wisp", p: [l.x + Math.random() * 3 - 1.5, 1 + Math.random() * 4, l.z + Math.random() * 3 - 1.5], v: [Math.random() * 0.6 - 0.3, Math.random() * 0.3, 0], w: 0.07, h: 0.07, life: 3, c: [1.5, 0.9, 0.35], a: 0.6 });
    }
    if (glory > 1 && often(glory * 0.32)) void this.rocket(glory > 4 || Math.random() < 0.4 ? hue(Math.random() * 6.28) : this.gloryColour(glory), 0.8 + glory * 0.08);
    if (glory > 2 && often(glory * 0.7)) skyLantern(sp, (Math.random() * 2 - 1) * this.people.round[0], (Math.random() * 2 - 1.2) * this.people.round[1]);
    if (party > 0.7 && often(4)) confetti(sp, (Math.random() * 2 - 1) * this.people.round[0], (Math.random() * 2 - 1) * this.people.round[1], 6, 3);
  }
  gloryColour(n: number): P3 {
    const h = parseInt(GLORY[Math.max(0, n - 1)]!.c.slice(1), 16), f = (v: number) => (v / 255) ** 2.2 * 1.7 + 0.08;
    return [f(h >> 16), f((h >> 8) & 255), f(h & 255)];
  }

  // ---- camera ----

  /** Finds the shot that puts the given points into the part of the window the interface leaves free. */
  private fit(pitch: number, points: readonly P3[], air: number, { top, right, bottom, left } = this.insets): Shot {
    const W = innerWidth, H = innerHeight, tan = Math.tan(this.g.fov / 2), s = Math.sin(pitch), c = Math.cos(pitch), k = H / (2 * tan);
    let d = 40, x = 0, y = 0, z = 0;
    for (let turn = 0; turn < 14; turn++) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const [px, py, pz] of points) {
        const a = px - x, b = py - y, e = pz - z, deep = Math.max(1, d - b * s - e * c), u = W / 2 + (a / deep) * k, v = H / 2 - ((b * c - e * s) / deep) * k;
        (x0 = Math.min(x0, u)), (x1 = Math.max(x1, u)), (y0 = Math.min(y0, v)), (y1 = Math.max(y1, v));
      }
      // The camera slides along the picture until all of it sits in the middle, and then steps back or forth.
      const w = W - left - right, h = H - top - bottom, unit = d / k, down = ((y0 + y1) / 2 - (top + h / 2)) * unit;
      x += ((x0 + x1) / 2 - (left + w / 2)) * unit;
      y -= down * c;
      z += down * s;
      d *= Math.max((x1 - x0) / w, (y1 - y0) / h) * air;
    }
    return { pitch, d, x, y, z };
  }
  private goal(): Shot {
    const [a, b] = this.people.round, rim = (n: number, k: number, y: number) => Array.from({ length: n }, (_, i): P3 => [Math.cos((i / n) * 6.283) * a * k, y, Math.sin((i / n) * 6.283) * b * k]);
    const tall = innerHeight > innerWidth;
    switch (this.view) {
      // Behind the last of them there has to be room for the Prince as well.
      case "play": return this.fit(tall ? 0.95 : PITCH.play, [...rim(16, 1, 0), ...rim(16, 0.96, 1.2), [-1.5, 2.7, -b * 0.92], [1.5, 2.7, -b * 0.92],
        // The more there is going on behind them, the more of it comes into the picture.
        ...(tall ? [] : [[0, 1.2, -b - 4.6 * Math.max(0, Math.min(0.9, this.party) - 0.25)] as P3])], 1.02);
      case "title": return this.fit(tall ? 0.34 : PITCH.title, [[-a * (tall ? 0.8 : 1), 0, b * 0.7], [a * (tall ? 0.8 : 1), 0, b * 0.7], [-6, 10.6, -b - 10], [6, 10.6, -b - 10], [0, 0, b + 0.5]], 1);
      case "feast": return this.fit(tall ? 0.42 : PITCH.feast, [...rim(12, tall ? 0.9 : 0.94, 0), [-3, 8, -b - 10], [3, 8, -b - 10]], 1, { top: tall ? this.insets.top : 0, right: 0, bottom: innerHeight * 0.05, left: 0 });
      case "table": return this.fit(tall ? 0.62 : PITCH.table, [[-2.4, 0.7, this.altar], [2.4, 0.7, this.altar], [0, 0.3, this.altar + 2.6], [0, 3.6, this.altar - 1]], 1.02);
    }
  }
  private aim(dt: number) {
    const { cam: c, g, lean: l } = this;
    // The shorter side of the screen always spans the same angle.
    g.fov = 2 * Math.atan(HALF * Math.max(1, (innerHeight / innerWidth) * 1.02));
    if (this.solo) return;
    const to = this.goal(), quick = this.view === "play" ? 3.6 : 2.2;
    if (this.snapped) Object.assign(c, to, { v: { pitch: 0, d: 0, x: 0, y: 0, z: 0 } });
    this.snapped = false;
    for (const f of ["pitch", "d", "x", "y", "z"] as const) [c[f], c.v[f]] = spring(c.v[f], c[f], to[f], quick, dt);
    [l.k, l.v] = spring(l.v, l.k, l.to, 8, dt);
    const p = this.pointer, soft = Math.min(1, dt * 4);
    p.sx += (p.x - p.sx) * soft;
    p.sy += (p.y - p.sy) * soft;
    const q = this.trauma ** 2, t = this.time * 31, slow = this.calm ? 0 : 1, wander = this.view === "title" ? 0.16 * Math.sin(this.time * 0.09) : 0;
    const sx = Math.sin(t * 1.1) * q * 0.5, sy = Math.sin(t * 1.37 + 2) * q * 0.5, d = c.d * (1 - this.push * 0.05), pitch = c.pitch + slow * (p.sy * 0.012 + Math.sin(this.time * 0.31) * 0.004), yaw = slow * (p.sx * 0.03 + wander);
    const target: P3 = [c.x + sx, c.y + sy, c.z], eye: P3 = [target[0] + Math.sin(yaw) * Math.cos(pitch) * d, target[1] + Math.sin(pitch) * d, target[2] + Math.cos(yaw) * Math.cos(pitch) * d], near = 1 - 0.46 * Math.max(0, l.k);
    // Everything moves towards the place bent over, eye and target alike, and so that place stays where it is on the screen.
    const pull = (v: P3): P3 => [l.x + (v[0] - l.x) * near, v[1] * near, l.z + (v[2] - l.z) * near];
    g.target = pull(target);
    g.eye = pull(eye);
    g.roll = Math.sin(t * 0.9) * q * 0.01;
    // In focus is the middle of the crowd, or whatever lies on the table, wherever on the screen that may be.
    const f: P3 = this.view === "table" ? [0, 0.9, this.altar] : pull([0, 0.5, 0]), way = [0, 1, 2].map((i) => g.target[i]! - g.eye[i]!), long = Math.hypot(...way);
    g.focus = way.reduce((sum, v, i) => sum + (v / long) * (f[i]! - g.eye[i]!), 0);
    g.aperture = this.view === "play" ? 0.1 : this.view === "table" ? 0.3 : 0.17;
    g.bounds = this.view === "play" ? [this.people.round[0] + 5, 3, this.people.round[1] + 5] : [this.people.round[0] + 7, 11, this.people.round[1] + 12];
    g.aim();
  }

  // ---- picture ----

  render() {
    this.g.render(this.compose());
  }
  private compose(): Frame {
    const { people, time } = this, draws: Draw[] = [], light = lightAt(this.hour, this.air, this.set, Math.min(1, this.party)), lit = this.lamps * (1 - 0.7 * this.hush) * (this.air === "dark" ? 1 - 0.97 * this.set : 1), still = 1 - 0.8 * Math.max(this.hush, 0.8 * Math.min(1, this.party * 1.25));
    const tone = this.solo ? undefined : SHRINES[this.shrine].tone, tint = (c: P3, by?: P3): P3 => (by ? [c[0] * by[0], c[1] * by[1], c[2] * by[2]] : c);
    for (const f of ["key", "up", "fill"] as const) light[f] = light[f].map((v) => v * still) as P3;
    light.key = tint(light.key, tone?.key);
    light.zenith = tint(light.zenith, tone?.zenith);
    light.horizon = tint(light.horizon, tone?.horizon);
    this.pulses.fill(0);
    this.rings.forEach((r, i) => {
      this.pulses.set([r.x, r.z, r.r, r.a], i * 4);
      this.tones.set(r.c, i * 4);
    });
    const base = {
      light, sun: MOON, moon: MOON, spin: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), key: KEY, up: [0, 1, 0] as P3, draws, glow: this.glow, hit: this.hit, fade: this.fade, chill: this.chill, bins: people.bins,
      floor: { pulses: this.pulses, tones: this.tones, oval: people.round, wet: this.air === "rain" ? this.set : 0, party: Math.max(0, this.party - 0.45), stone: tone?.stone ?? [1, 1, 1], ring: tone?.ring ?? [1, 1, 1] },
      sea: tone?.sea ?? 0,
    };
    if (this.solo) return { ...base, draws: this.still, light: { ...light, stars: 0, moon: 0, horizon: [0.12, 0.06, 0.2], zenith: [0.12, 0.06, 0.2], nadir: [0.12, 0.06, 0.2], key: [4.6, 4, 3.7] }, marks: people.marks, markCount: 0, sprites: this.sparks.data, spriteCount: 0, shocks: [], motion: "cut", solo: true };
    if (this.cups) this.table(draws);
    for (const p of this.props) draws.push({ mesh: p.mesh, model: p.model, parts: p.move?.(time), lit: lit * (p.dim ?? 1) * (1 + 0.5 * Math.min(1, this.party)) });
    if (!this.cups) {
      for (const { prop: p, k } of this.comers) if (k) draws.push({ mesh: p.mesh, model: p.model, parts: p.move?.(time), lit: 1 });
      for (const b of people.list) if (b.who === "boss") draws.push({ mesh: "crate", model: trs([b.x, 0, b.z], [0, 0.3, 0]), lit: 1 });
      // Under the Prince's feet there is a wheel of fire each. Whatever carries the others grows small when they come down, so that it does not sink into the ground.
      const ride = `ride ${people.god}`;
      if (people.post.seen) for (const b of [people.prince, people.double, people.mate]) if (b) {
        if (MODELS[ride]) {
          const k = Math.min(1, Math.max(0, b.y) / (0.62 * b.size));
          if (k > 0.12) draws.push({ mesh: ride, model: trs([b.x, b.y, b.z], [0, b.yaw, 0.05 * Math.sin(time * 2.3)], b.size * k), lit: 1.2 });
        } else for (const s of [-1, 1]) draws.push({ mesh: "wheel", model: trs([b.x + s * 0.19 * b.size * Math.cos(b.yaw), b.y - 0.04, b.z - s * 0.19 * b.size * Math.sin(b.yaw)], [0.12, time * 15 * s, 0], 0.52 * b.size), lit: 1.4 });
      }
    }
    for (const f of this.lent) draws.push(...f());
    // Same meshes side by side save the renderer from switching.
    draws.sort((a, b) => (a.mesh < b.mesh ? -1 : a.mesh > b.mesh ? 1 : 0));
    return {
      ...base, marks: people.marks, markCount: this.cups ? 0 : people.markCount, sprites: this.sparks.data, spriteCount: this.sparks.count, motion: "some", solo: false,
      shocks: this.shocks.map((s) => {
        const [x, y] = this.g.project([s.x, 0.5, s.z]);
        return [x / innerWidth, y / innerHeight, s.t * 0.95, s.p * (1 - s.t / 0.6)];
      }),
    };
  }
  /** The blocks and the table they fall on. */
  private table(draws: Draw[]) {
    const { at, turn } = this.cups!, z = this.altar;
    draws.push({ mesh: "tray", model: trs([0, 0.7, z], [0, 0, 0]), lit: 1 });
    at.forEach((p, i) => draws.push({ mesh: "cup", model: trs([p[0], p[1] + 0.76, p[2] + z], turn[i]!) }));
  }

  // ---- portraits ----

  private portraits = new Map<string, Promise<HTMLCanvasElement>>();
  /** Portraits waiting to be painted, one at the start of each frame: the frame itself then covers it up. */
  private studio: (() => void)[] = [];
  /** What stands before the painter instead of a person. */
  private still: Draw[] = [];
  /** Somebody, a god, or the emblem of an act, in front of the night. `look` is which of the people of that kind, as often round as is asked for. */
  portrait(of: Who | MoveId | `god ${GodId}`, look = 0): Promise<HTMLCanvasElement> {
    const god = of.startsWith("god ") ? (of.slice(4) as GodId) : of in EMBLEMS ? this.people.god : null;
    if (god) {
      const key = `${of} ${god}`, kept = this.portraits.get(key) ?? (of in EMBLEMS ? this.emblem(of as MoveId, god) : this.idol(god));
      this.portraits.set(key, kept);
      return kept;
    }
    const looks = of === "pair" ? LOOKS.pair.length / 2 : LOOKS[of as Who].length, key = `${of} ${look % looks}`, kept = this.portraits.get(key) ?? this.paint(of as Who, look % looks);
    this.portraits.set(key, kept);
    return kept;
  }
  private async paint(of: Who, look: number) {
    const both = of === "pair" ? [look * 2, look * 2 + 1] : [look];
    await Promise.all(both.map((i) => this.g.load(LOOKS[of][i]!)));
    return this.pose(() => {
      both.forEach((i, side) => this.people.sit(of, null, both.length > 1 ? side * 0.72 - 0.36 : 0, 0, both.length > 1 ? 0.2 - side * 0.4 : 0.32, i));
      return of === "pair" ? [1.62, 0.75] : of === "boss" ? [1.7, 0.84] : [1.24, 0.6];
    });
  }
  /** What an act looks like, with whoever dances ahead. */
  private async emblem(of: MoveId, god: GodId) {
    const { mesh, model, prince, tall, mid } = EMBLEMS[of];
    await Promise.all([...(mesh ? [mesh] : []), ...(prince ? [dollOf(god)] : [])].map((name) => this.g.load(name)));
    return this.pose(() => {
      for (const p of prince ?? []) this.people.sit("prince", p.dance, p.x, p.y, p.yaw, LOOKS.prince.indexOf(dollOf(god)));
      this.still = (model ?? []).map((m) => ({ mesh: mesh!, model: trs(m.at, m.turn, m.size), lit: 1 }));
      return [tall, mid];
    });
  }
  /** One of the gods, together with whoever is never seen without them. */
  private async idol(god: GodId) {
    const both = [dollOf(god), dollOf(god, true)].filter((name) => MODELS[name]);
    await Promise.all(both.map((name) => this.g.load(name)));
    return this.pose(() => {
      both.forEach((name, i) => this.people.sit("prince", null, both.length > 1 ? i * 0.84 - 0.42 : 0, 0, both.length > 1 ? 0.22 - i * 0.44 : 0.3, LOOKS.prince.indexOf(name)));
      return both.length > 1 ? [1.86, 0.84] : [1.56, 0.7];
    });
  }
  /** Waits until the painter is free. `f` puts everybody in their place and tells how much is to be seen, and around which height. */
  private pose(f: () => [number, number]) {
    const { promise, resolve } = Promise.withResolvers<HTMLCanvasElement>();
    this.studio.push(() => {
      this.people.clear();
      resolve(this.sitting(...f()));
    });
    return promise;
  }
  /** Paints what is there, `tall` units of it around the height `mid`, seen a little from above. */
  private sitting(tall: number, mid: number) {
    const { g, fade, chill, party, hush } = this, size = 360, out = document.createElement("canvas"), kept = { eye: g.eye, target: g.target, fov: g.fov, focus: g.focus, bounds: g.bounds, time: g.time, roll: g.roll };
    const { w, h } = g, side = Math.min(w, h);
    this.solo = true;
    this.fade = 1;
    this.chill = this.party = this.hush = g.roll = 0;
    this.glow.fill(0.12);
    g.fov = 0.5;
    const d = ((tall / 2) * (h / side)) / Math.tan(g.fov / 2) + 0.15;
    g.target = [0, mid, 0];
    g.eye = [0, mid + d * 0.12, d * 0.993];
    g.focus = d;
    g.bounds = [2.6, 2.6, 2.6];
    g.aim();
    this.render();
    out.width = out.height = size;
    out.getContext("2d")!.drawImage(this.canvas, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
    this.solo = false;
    this.still = [];
    Object.assign(this, { fade, chill, party, hush });
    Object.assign(g, kept);
    g.aim();
    // It stays a canvas: turning it into a file would hold everything up until the graphics chip had caught up.
    return out;
  }
  /** How far back the table with the blocks stands: right before the temple. */
  get altar() {
    return -this.people.round[1] - 0.6;
  }
  /** Everything this scene is made of and somebody of every kind, for the loading screen. */
  get needs(): string[] {
    return [...new Set([...this.people.faces.filter((name) => !name.startsWith("guest") && !name.startsWith("player")), ...Object.values(LOOKS).map((looks) => looks[0]!), ...ITEMS, ...this.props.map((p) => p.mesh), ...LENT, ...(MODELS[`ride ${this.people.god}`] ? [`ride ${this.people.god}`] : []), "crate", "cup", "tray"])];
  }
  /** Fetches everybody else while the title is being looked at. */
  invite() {
    // Of the gods only those who are here: the others come when they are asked for.
    for (const name of [...CAST.filter((who) => !who.startsWith("prince ")), ...new Set(this.comers.map((c) => c.prop.mesh))]) void this.g.load(name);
  }
}
