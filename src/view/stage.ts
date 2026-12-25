/**
 * The square as it is seen: the camera, the hour, temple, stalls and lamps, and everything that hangs in the air. It knows nothing about the
 * rules. The director tells it what happens; here is how it moves.
 */
import { Pace, Sparks } from "@leeabc/engine";
import type { Draw, Gpu } from "@leeabc/engine";
import { trs } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";
import { GLORY } from "../content.ts";
import type { TroubleId } from "../content.ts";
import { Engine, LAMPS, MOON } from "../gfx/engine.ts";
import type { Frame } from "../gfx/engine.ts";
import { CAST } from "../gfx/models/people.ts";
import type { Who } from "../gfx/models/people.ts";
import { KEY, lightAt } from "../gfx/nightlight.ts";
import type { State } from "../rules.ts";
import { confetti, firework, hue, rain, skyLantern, smoke } from "./magic.ts";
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
/** From high over the crowd to play, low among them for the title, and from the far side of the square with temple and sky for a feast. */
export type View = "play" | "title" | "feast" | "table";
const PITCH: Record<View, number> = { play: 0.86, title: 0.2, feast: 0.31, table: 0.27 };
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
  insets = { top: 0, right: 0, bottom: 0, left: 0 };
  speed = 1; slow = 1;
  time = 0;
  /** The two wooden blocks over their table: place, turn, and whether they are there. */
  cups: { on: number; at: [P3, P3]; turn: [P3, P3] } | null = null;
  onFrame: (dt: number) => void = () => {};
  /** Seconds per sixteenth of the music and until the next one. */
  clock: () => { step: number; wait: number } = () => ({ step: 0.125, wait: 0 });

  private tweens: Tween[] = [];
  private props: Prop[] = [];
  private lights: Lamp[] = [];
  private glow = new Float32Array(LAMPS.cols * LAMPS.rows * 4);
  private base = new Float32Array(LAMPS.cols * LAMPS.rows * 4);
  private cam: Shot & { v: Shot } = { pitch: 0.86, d: 40, x: 0, y: 0, z: 0, v: { pitch: 0, d: 0, x: 0, y: 0, z: 0 } };
  /** How closely the camera bends over one place, and which. */
  private lean = { k: 0, v: 0, on: false, x: 0, z: 0 };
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
  private air: TroubleId | null = null;
  private solo = false;
  readonly touched = matchMedia("(pointer: coarse)").matches;

  constructor(readonly canvas: HTMLCanvasElement, gpu: Gpu) {
    this.g = new Engine(gpu);
    this.pace = new Pace(this.g);
    this.sparks = new Sparks(this.g.swarm);
    this.people = new People(this.sparks);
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
    this.people.settle(s, this.turned, enter);
    this.furnish();
    this.sparks.clear();
    this.rings = [];
    this.lean.on = false;
    this.party = this.glory = 0;
    if (!enter) this.snapped = true;
  }
  /** The screen has been turned, and the crowd turns with it. */
  turn(s: State) {
    if (this.people.turned === this.turned) return;
    this.people.reseat(s, this.turned);
    this.furnish();
    this.snapped = true;
  }
  private furnish() {
    const { props, lamps, extras } = layout(this.people.round, this.turned);
    this.props = props;
    this.lights = lamps;
    this.people.invite(extras);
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
  seatAt(px: number, py: number, finger: boolean): number | null {
    // People are touched on the chest rather than on their feet.
    const [x, , z] = this.g.pick(px, py, 0.6, true);
    return this.people.near(x, z, finger ? 2.2 : 1.1);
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
  /** Bends over one place so that a fingertip can tell people apart. That place does not move on the screen. */
  bend(seat: number | null) {
    const b = seat === null ? null : this.people.list[seat];
    if (!b) return void (this.lean.on = false);
    if (!this.lean.on && this.lean.k < 0.02) (this.lean.x = b.x), (this.lean.z = b.z);
    this.lean.on = true;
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
    // Tweens may start others while they run; those begin next frame.
    const now = this.tweens;
    this.tweens = [];
    for (const w of now) {
      w.t += dt;
      const k = Math.min(1, w.t / Math.max(1e-6, w.time));
      w.f(w.ease(k));
      if (k < 1) this.tweens.push(w);
      else w.done();
    }
    // Everybody dances to the music that is playing, and not to a clock of their own.
    const { step, wait } = this.clock(), four = people.beat * 4, off = 1 - wait / step - (four % 1), drift = off > 0.5 ? off - 1 : off < -0.5 ? off + 1 : off;
    people.beat += real / (step * 4) + drift * 0.03;
    people.energy = Math.min(1, this.party + this.glory * 0.1);
    people.rain = this.air === "rain" && this.set > 0.4;
    sparks.update(dt, [0, -1]);
    this.weather(dt);
    this.kindle();
    people.update(dt, this.glow);
    people.murmur(dt);
    this.wonders(dt);
    this.trauma = Math.max(0, this.trauma - real * 1.7);
    this.push *= Math.exp(-real * 7);
    this.hit *= Math.exp(-real * 5);
    this.shocks = this.shocks.filter((s) => (s.t += real) < 0.6);
    for (const r of this.rings) (r.r += r.v * dt), (r.a -= dt * 0.75);
    this.rings = this.rings.filter((r) => r.a > 0);
    this.aim(real);
  }
  /** The lamps' light, a little uneasy, and out when the power is. */
  private kindle() {
    const on = this.lamps * (this.air === "dark" ? 1 - 0.94 * this.set : 1) * (0.97 + 0.03 * Math.sin(this.time * 7)), { glow, base } = this;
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
    if (party > 0.9 && often(3)) confetti(sp, (Math.random() * 2 - 1) * this.people.round[0], (Math.random() * 2 - 1) * this.people.round[1], 5, 3);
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
      case "play": return this.fit(tall ? 0.95 : PITCH.play, [...rim(16, 1, 0), ...rim(16, 0.96, 1.2)], 1.03);
      case "title": return this.fit(tall ? 0.34 : PITCH.title, [[-a * (tall ? 0.8 : 1), 0, b * 0.7], [a * (tall ? 0.8 : 1), 0, b * 0.7], [-7, 12.5, -b - 10], [7, 12.5, -b - 10], [0, 0, b + 0.5]], 1);
      case "feast": return this.fit(tall ? 0.42 : PITCH.feast, [...rim(12, tall ? 0.94 : 1.04, 0), [-3, 11.5, -b - 10], [3, 11.5, -b - 10]], 1, { top: tall ? this.insets.top : 0, right: 0, bottom: innerHeight * 0.05, left: 0 });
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
    [l.k, l.v] = spring(l.v, l.k, l.on ? 1 : 0, 9, dt);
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
    const { people, time } = this, draws: Draw[] = [], light = lightAt(this.hour, this.air, this.set, Math.min(1, this.party)), lit = this.lamps * (this.air === "dark" ? 1 - 0.97 * this.set : 1);
    this.pulses.fill(0);
    this.rings.forEach((r, i) => {
      this.pulses.set([r.x, r.z, r.r, r.a], i * 4);
      this.tones.set(r.c, i * 4);
    });
    const base = {
      light, sun: MOON, moon: MOON, spin: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), key: KEY, up: [0, 1, 0] as P3, draws, glow: this.glow, hit: this.hit, fade: this.fade, chill: this.chill, bins: people.bins,
      floor: { pulses: this.pulses, tones: this.tones, oval: people.round, wet: this.air === "rain" ? this.set : 0, party: Math.max(0, this.party - 0.45) },
    };
    if (this.solo) return { ...base, light: { ...light, stars: 0, moon: 0, horizon: [0.12, 0.06, 0.2], zenith: [0.12, 0.06, 0.2], nadir: [0.12, 0.06, 0.2], key: [4.6, 4, 3.7] }, marks: people.marks, markCount: 0, sprites: this.sparks.data, spriteCount: 0, shocks: [], motion: "cut", solo: true };
    if (this.cups) this.table(draws);
    for (const p of this.props) draws.push({ mesh: p.mesh, model: p.model, parts: p.move?.(time), lit: lit * (p.dim ?? 1) });
    if (!this.cups) for (const b of people.list) if (b.who === "boss") draws.push({ mesh: "crate", model: trs([b.x, 0, b.z], [0, 0.3, 0]), lit: 1 });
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

  private portraits = new Map<Who, Promise<HTMLCanvasElement>>();
  /** Portraits waiting to be painted, one at the start of each frame: the frame itself then covers it up. */
  private studio: (() => void)[] = [];
  portrait(who: Who): Promise<HTMLCanvasElement> {
    const kept = this.portraits.get(who) ?? this.paint(who);
    this.portraits.set(who, kept);
    return kept;
  }
  private async paint(who: Who) {
    await this.g.load(who);
    const { promise, resolve } = Promise.withResolvers<HTMLCanvasElement>();
    this.studio.push(() => resolve(this.sitting(who)));
    return promise;
  }
  /** One of them alone in front of the night, seen a little from above. */
  private sitting(who: Who) {
    const { g, people, fade, chill, party } = this, size = 240, out = document.createElement("canvas"), kept = { eye: g.eye, target: g.target, fov: g.fov, focus: g.focus, bounds: g.bounds, time: g.time };
    const { w, h } = g, side = Math.min(w, h), tall = who === "pair" ? 1.5 : who === "boss" ? 1.66 : 1.02;
    this.solo = true;
    this.fade = 1;
    this.chill = this.party = 0;
    this.glow.fill(0.12);
    people.sit(who);
    g.fov = 0.5;
    const d = ((tall / 2) * (h / side)) / Math.tan(g.fov / 2) + 0.15, mid = tall * 0.49;
    g.target = [0, mid, 0];
    g.eye = [0, mid + d * 0.12, d * 0.993];
    g.focus = d;
    g.bounds = [2, 2, 2];
    g.aim();
    this.render();
    out.width = out.height = size;
    out.getContext("2d")!.drawImage(this.canvas, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
    this.solo = false;
    Object.assign(this, { fade, chill, party });
    Object.assign(g, kept);
    g.aim();
    // It stays a canvas: turning it into a file would hold everything up until the graphics chip had caught up.
    return out;
  }
  /** How far back the table with the blocks stands: right before the temple. */
  get altar() {
    return -this.people.round[1] - 0.6;
  }
  /** Everything this scene is made of, for the loading screen. */
  get needs(): string[] {
    return [...new Set([...CAST, ...this.props.map((p) => p.mesh), "crate", "cup", "tray"])];
  }
}
