/**
 * What the Prince does, blow by blow. Every act is told whom it gets hold of, and says when it has them: what becomes of them then is not its business.
 * Things that come and go with an act (a dragon, a drum, a string of crackers) are lent to the stage for as long as it lasts.
 */
import { MAX_PARTS } from "@leeabc/engine";
import type { Draw } from "@leeabc/engine";
import { about, ident, trs } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";
import { sfx } from "../audio.ts";
import type { MoveId } from "../content.ts";
import { MODELS } from "../gfx/models.ts";
import { arc, dust, flame, hue, papers, pillar, rubble, scaled, skyLantern, spray, tie } from "./magic.ts";
import type { Body } from "./people.ts";
import { ease } from "./stage.ts";
import type { Stage } from "./stage.ts";

export interface Act {
  st: Stage;
  /** Seats the act gets hold of, in the order it reaches them, and those the Prince comes down on. */
  who: readonly number[];
  spots: readonly number[];
  /** Whoever waits for one neighbour fewer from now on. */
  warmed: readonly number[];
  /** Has these people now. They fly the higher the greater `power` is, away from x, z. */
  hit: (seats: readonly number[], power: number, x: number, z: number) => void;
  /** Lets the cells of those who are warmed go out. */
  warm: () => void;
}
export const GOLD: P3 = [2.4, 1.35, 0.3], FIRE: P3 = [2.6, 0.8, 0.14], RED: P3 = [2.4, 0.2, 0.12], CYAN: P3 = [0.3, 1.6, 2.4], PINK: P3 = [2.4, 0.4, 1.5];

// ---- tools ----

/** Lends the stage something to draw until the returned function is called. */
function lend(st: Stage, f: () => Draw[]) {
  st.lent.add(f);
  return () => void st.lent.delete(f);
}
/** Matrices of a model's moving parts: turned by `turns` about their axes, or shifted by `shifts`. */
function posed(mesh: string, turns: Record<string, number>, shifts: Record<string, P3> = {}) {
  const out = new Float32Array(MAX_PARTS * 16);
  for (let i = 0; i < MAX_PARTS; i++) out.set(ident(), i * 16);
  Object.entries(MODELS[mesh]!.parts ?? {}).forEach(([name, { at, axis = [0, 0, 1] }], i) => {
    const a = turns[name], s = shifts[name];
    if (a) out.set(about(trs([0, 0, 0], [axis[0] * a, axis[1] * a, axis[2] * a]), at), (i + 1) * 16);
    if (s) out.set(trs(s, [0, 0, 0]), (i + 1) * 16);
  });
  return out;
}
/** Something heavy meets the ground, and everybody is to feel it. */
export function impact(st: Stage, x: number, z: number, power: number, c: P3) {
  const { sparks: sp } = st, bright = 1 / (0.75 + 0.45 * power);
  st.freeze(0.05 + 0.06 * power);
  st.shake(0.3 + 0.4 * power);
  st.punch(0.5 + 0.8 * power);
  st.strike(0.15 + 0.35 * power);
  st.shock(x, z, 0.35 + 0.55 * power);
  st.ring(x, z, c, 0.8 + 0.35 * power, 9 + 9 * power);
  st.people.scar(x, z, 1 + 1.3 * power, c);
  sp.add({ look: "flare", p: [x, 0.5, z], w: 1.4 + 1.8 * power, h: 1.4 + 1.8 * power, life: 0.18, c: scaled(c, 0.7 * bright, 0.05) });
  sp.add({ look: "nova", p: [x, 0.3, z], w: 0.8, h: 0.5, grow: 5 + 3 * power, life: 0.55, c: scaled(c, bright) });
  dust(sp, x, z, power);
  rubble(sp, x, z, power);
  spray(sp, x, z, scaled(c, bright), 500 + 900 * power, 0.7 + 0.5 * power);
  if (!st.calm) navigator.vibrate?.(20 + 30 * power);
}
/** The Prince goes up, turns over once, hangs there for a moment, and comes down like a stone. */
async function leap(st: Stage, b: Body, x: number, z: number, time = 0.46, high = 4.6) {
  const { people, sparks } = st, { x: x0, y: y0, z: z0 } = b;
  people.post.free = false;
  b.dance = "tuck";
  people.bump(b, 0.3);
  await st.tween(time, (k) => {
    const up = Math.min(1, k / 0.62), down = Math.max(0, (k - 0.7) / 0.3), way = ease.both(Math.min(1, k / 0.75));
    b.x = x0 + (x - x0) * way;
    b.z = z0 + (z - z0) * way;
    b.y = (y0 + (high - y0) * (1 - (1 - up) ** 2.4)) * (1 - down * down);
    b.flip = Math.PI * 2 * ease.both(up);
    if (k > 0.7) (b.dance = "slam"), (b.give = 0.3);
    flame(sparks, b.x, b.y + 0.2, b.z, k > 0.7 ? 3 : 1);
  }, ease.line);
  b.flip = b.y = 0;
  b.dance = "slam";
  people.bump(b, 0.5);
}
/** Back up into the air, where he is out of everybody's way. */
function rise(st: Stage, seat: number, after = 0.2) {
  const at = st.people.list[seat]!;
  void st.wait(after).then(() => Object.assign(st.people.post, { x: at.hx, z: at.hz, free: true }));
}
/** A line through places, bent smoothly, and how to find what lies `s` steps along it. */
function curve(points: readonly P3[]) {
  const way: P3[] = [], at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))]!;
  for (let i = 0; i + 1 < points.length; i++) for (let j = 0; j < 12; j++) {
    const t = j / 12, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    way.push([0, 1, 2].map((k) => 0.5 * (2 * b[k]! + (c[k]! - a[k]!) * t + (2 * a[k]! - 5 * b[k]! + 4 * c[k]! - d[k]!) * t * t + (3 * b[k]! - a[k]! - 3 * c[k]! + d[k]!) * t ** 3)) as P3);
  }
  way.push([...points.at(-1)!]);
  const far = [0];
  for (let i = 1; i < way.length; i++) far.push(far[i - 1]! + Math.hypot(...([0, 1, 2] as const).map((k) => way[i]![k] - way[i - 1]![k])));
  const find = (s: number): P3 => {
    let i = 1;
    while (i < way.length - 1 && far[i]! < s) i++;
    const k = (s - far[i - 1]!) / (far[i]! - far[i - 1]! || 1);
    return [0, 1, 2].map((v) => way[i - 1]![v]! + (way[i]![v]! - way[i - 1]![v]!) * k) as P3;
  };
  return { long: far.at(-1)!, find };
}
/** Turns something that faces +z into the way from a to b. */
const facing = (a: P3, b: P3): P3 => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
  return [-Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(d[0], d[2]), 0];
};

// ---- the acts ----

export const ACTS: Record<MoveId, (a: Act) => Promise<void>> = {
  /** Up, and down on both feet. */
  async stomp({ st, who, spots, hit, warm }) {
    const { people } = st, at = people.list[spots[0]!]!;
    sfx.leap();
    st.bend(at, 0.95);
    await leap(st, people.prince, at.hx, at.hz);
    sfx.land(1);
    impact(st, at.hx, at.hz, 1, GOLD);
    hit(who, 1.7, at.hx, at.hz);
    warm();
    rise(st, spots[0]!, 0.3);
    await st.wait(0.5);
  },

  /** A string of them through the whole row, lit at one end. */
  async crackers({ st, who, spots, hit }) {
    const { people, sparks } = st, line = who.map((i) => people.list[i]!), a = line[0]!, b = line.at(-1)!, yaw = -Math.atan2(b.hz - a.hz, b.hx - a.hx), long = Math.hypot(b.hx - a.hx, b.hz - a.hz) + 1, n = Math.ceil(long), hero = people.prince;
    let laid = 0, gone = 0;
    const back = lend(st, () => Array.from({ length: Math.max(0, laid - gone) }, (_, j) => {
      const i = gone + j, k = (((i + 0.5) * long) / n - 0.5) / (long - 1 || 1);
      return { mesh: "crackers", model: trs([a.hx + (b.hx - a.hx) * k, 0.03 + 0.02 * Math.sin(i * 9 + st.time * 40), a.hz + (b.hz - a.hz) * k], [0, yaw, 0], [long / n, 1.3, 1.5]), lit: 1 };
    }));
    people.post.free = false;
    hero.dance = "summon";
    st.bend(people.list[spots[0]!]!, 0.6);
    sfx.fuse();
    await st.tween(0.34, (k) => ((laid = Math.ceil(n * k)), (hero.x += (a.hx - hero.x) * 0.2), (hero.z += (a.hz - hero.z) * 0.2), (hero.y = 2.4), Math.random() < 0.7 && sparks.add({ look: "star", p: [a.hx, 0.4, a.hz], w: 0.5, h: 0.5, life: 0.15, c: GOLD })));
    for (const [i, p] of line.entries()) {
      const last = i === line.length - 1;
      sfx.bang(i, line.length);
      gone = Math.round((n * (i + 1)) / line.length);
      sparks.add({ look: "flare", p: [p.hx, 0.5, p.hz], w: last ? 4 : 2.1, h: last ? 4 : 2.1, life: 0.16, c: i % 2 ? GOLD : FIRE });
      sparks.grains({ at: [p.hx, 0.4, p.hz], n: last ? 1300 : 420, rays: 26, spread: 0.2, way: [0, 1], cone: 2, depth: 1, slow: 4, fast: last ? 13 : 9, life: 0.7, c: GOLD, to: RED, size: 0.035, weight: 0.5, drag: 2.4 });
      papers(sparks, p.hx, p.hz, last ? 26 : 10);
      st.shake(last ? 0.6 : 0.16);
      st.strike(last ? 0.5 : 0.12);
      people.scar(p.hx, p.hz, 0.7, FIRE);
      Object.assign(hero, { x: p.hx, z: p.hz - 0.5, dance: "ride" });
      hit([who[i]!], last ? 1.5 : 1.05, p.hx - (b.hx - a.hx) * 0.1, p.hz + 0.4);
      await st.wait(0.062);
    }
    back();
    st.ring(b.hx, b.hz, FIRE, 1.3, 14);
    rise(st, spots[0]!, 0.1);
    await st.wait(0.42);
  },

  /** He calls them out of the sky, one for each. */
  async rockets({ st, who, spots, hit }) {
    const { people, sparks } = st, hero = people.prince, x0 = hero.x, z0 = hero.z, up: { x: number; z: number; k: number }[] = [];
    people.post.free = false;
    hero.dance = "summon";
    st.bend(people.list[spots[0]!]!, 0.5);
    const back = lend(st, () => up.filter((r) => r.k < 1).map((r) => {
      const at = (k: number): P3 => [x0 + (r.x - x0) * k, 2.2 + 22 * k * (1 - k) * (1 - k * 0.15) - 2 * k, z0 + (r.z - z0) * k], p = at(r.k), [rx, ry] = facing(p, at(r.k + 0.02));
      flame(sparks, p[0], p[1], p[2], 1);
      return { mesh: "rocket", model: trs(p, [rx + Math.PI / 2, ry, 0], 1.1), lit: 1 };
    }));
    const flights = who.map(async (i, n) => {
      const b = people.list[i]!, r = { x: b.hx, z: b.hz, k: 0 };
      await st.wait(0.07 * n);
      sfx.whistle(n);
      st.shake(0.08);
      people.bump(hero, 0.2);
      up.push(r);
      await st.tween(0.62, (k) => (r.k = k), ease.line);
      sfx.burst(n);
      const c = hue(n * 0.9, 1.3);
      sparks.add({ look: "flare", p: [b.hx, 0.7, b.hz], w: 2.8, h: 2.8, life: 0.2, c });
      sparks.add({ look: "nova", p: [b.hx, 0.5, b.hz], w: 0.4, h: 0.3, grow: 7, life: 0.4, c });
      sparks.grains({ at: [b.hx, 0.7, b.hz], n: 900, rays: 34, spread: 0.15, way: [0, 1], cone: 2.2, depth: 1, slow: 4, fast: 11, life: 1, c, to: scaled(c, 1.1, 0.3), size: 0.04, weight: 0.35, drag: 2 });
      people.scar(b.hx, b.hz, 0.9, c);
      st.ring(b.hx, b.hz, c, 0.8, 9);
      st.shake(0.2);
      st.strike(0.14);
      hit([i], 1.35, b.hx + 0.2, b.hz + 0.3);
    });
    await Promise.all(flights);
    back();
    rise(st, spots[0]!, 0);
    await st.wait(0.4);
  },

  /** Three blows on a drum as large as a house, and nobody stands as firmly as before. */
  async drum({ st, who, spots, warmed, hit, warm }) {
    const { people, sparks } = st, hero = people.prince, at = people.list[spots[0]!]!, { hx: x, hz: z } = at;
    let y = 9, press = 0, size = 0.72, on = 1;
    const back = lend(st, () => [{ mesh: "taiko", model: trs([x, y, z - 0.25], [0, 0, 0], [size * on, size * on * (1 - press * 0.12), size * on]), parts: posed("taiko", {}, { skin: [0, -0.09 * press, -0.02 * press] }), lit: 1, flash: [press * 0.35, press * 0.2, press * 0.06] }]);
    sfx.leap();
    people.post.free = false;
    st.bend(at, 0.85);
    hero.dance = "summon";
    const high = 1.15 + 1.38 * size;
    await st.tween(0.3, (k) => ((y = 9 + (1.15 - 9) * k), (hero.x += (x - hero.x) * 0.3), (hero.z += (z - 0.3 - hero.z) * 0.3), (hero.y = high + 2.4)), ease.in);
    st.shake(0.3);
    dust(sparks, x, z, 0.5);
    for (let i = 0; i < 3; i++) {
      const top = high + 1.5 + i * 0.7, y0 = hero.y;
      hero.dance = "tuck";
      await st.tween(0.13, (k) => (hero.y = y0 + (top - y0) * k), ease.out);
      hero.dance = "slam";
      await st.tween(0.12, (k) => (hero.y = top + (high - top) * k), ease.in);
      sfx.taiko(i);
      press = 1;
      void st.tween(0.24, (k) => (press = 1 - k), ease.out);
      people.bump(hero, 0.4);
      st.freeze(0.03 + 0.03 * i);
      st.shake(0.3 + 0.2 * i);
      st.punch(0.4 + 0.3 * i);
      st.shock(x, z, 0.35 + 0.25 * i);
      st.ring(x, z, i < 2 ? RED : GOLD, 1 + 0.4 * i, 11 + 3 * i);
      sparks.add({ look: "nova", p: [x, high, z], w: 0.7, h: 0.4, grow: 6 + i * 2, life: 0.5, c: i < 2 ? RED : GOLD });
      for (const j of warmed) people.bump(people.list[j]!, 0.16 + 0.1 * i);
    }
    warm();
    for (const j of warmed) sparks.add({ look: "star", p: [people.list[j]!.hx, 0.2, people.list[j]!.hz], v: [0, 2.4, 0], w: 0.34, h: 0.34, life: 0.6, c: GOLD });
    hit(who, 1.5, x, z + 0.3);
    void st.tween(0.3, (k) => ((on = 1 - k), (y = 1.15 + k * 3)), ease.in).then(back);
    spray(sparks, x, z, GOLD, 900, 1.1);
    rise(st, spots[0]!, 0.05);
    await st.wait(0.45);
  },

  /** Once is not enough. */
  async hops({ st, who, spots, hit }) {
    const { people } = st, hero = people.prince;
    let from = 0;
    st.bend(people.list[spots[Math.floor(spots.length / 2)]!]!, 0.6);
    for (const [i, seat] of spots.entries()) {
      const at = people.list[seat]!, to = i + 1 < spots.length ? who.indexOf(spots[i + 1]!) : who.length;
      if (!i) sfx.leap();
      await leap(st, hero, at.hx, at.hz, i ? 0.34 : 0.4, 3.2 + i * 0.7);
      sfx.hop(i);
      sfx.land(0.4 + 0.2 * i);
      impact(st, at.hx, at.hz, 0.4 + 0.25 * i, [GOLD, PINK, CYAN][i]!);
      // A spot between two others may have nobody of its own.
      hit(who.slice(from, to < 0 ? from : to), 1.2 + 0.25 * i, at.hx, at.hz);
      from = Math.max(from, to);
    }
    rise(st, spots.at(-1)!, 0.2);
    await st.wait(0.45);
  },

  /** Once round on wheels of fire. */
  async wheel({ st, who, spots, hit }) {
    const { people, sparks } = st, hero = people.prince, c = people.list[spots[0]!]!, turn = (b: Body) => (Math.atan2(b.hz - c.hz, b.hx - c.hx) + Math.PI * 2.5) % (Math.PI * 2), left = [...who].sort((a, b) => turn(people.list[a]!) - turn(people.list[b]!));
    people.post.free = false;
    st.bend(c, 0.85);
    sfx.wheels(1.15);
    const { x: x0, y: y0, z: z0 } = hero;
    await st.tween(0.16, (k) => ((hero.x = x0 + (c.hx - x0) * k), (hero.z = z0 + (c.hz - 2.1 - z0) * k), (hero.y = y0 + (0.5 - y0) * k)), ease.in);
    hero.dance = "ride";
    let old = 0;
    await st.tween(0.99, (k) => {
      const a = k * Math.PI * 2;
      hero.x = c.hx + Math.cos(a - Math.PI / 2) * 2.05;
      hero.z = c.hz + Math.sin(a - Math.PI / 2) * 2.05;
      hero.y = 0.45;
      hero.face = hero.yaw = -a + Math.PI / 2;
      // Fire stands where he has been.
      for (let j = old; j < a; j += 0.09) {
        const x = c.hx + Math.cos(j - Math.PI / 2) * 2.05, z = c.hz + Math.sin(j - Math.PI / 2) * 2.05;
        flame(sparks, x, 0.15, z, 1, 1.2);
        sparks.add({ look: "wisp", p: [x, 0.12, z], w: 0.3, h: 0.3, life: 0.8, c: scaled(FIRE, 0.7), a: 0.55 });
      }
      old = a;
      while (left.length && turn(people.list[left[0]!]!) <= a) {
        const i = left.shift()!;
        hit([i], 1.25, c.hx, c.hz);
        st.shake(0.12);
      }
    }, ease.line);
    hit(left, 1.25, c.hx, c.hz);
    sparks.grains({ at: [c.hx, 0.3, c.hz], n: 2600, spread: 2.1, way: [0, 1], cone: 0.5, depth: 0.5, slow: 2, fast: 8, life: 1.3, c: FIRE, to: GOLD, size: 0.045, weight: -0.05, drag: 1.4 });
    impact(st, c.hx, c.hz - 2.05, 0.5, FIRE);
    hero.face = 0;
    rise(st, spots[0]!, 0.1);
    await st.wait(0.4);
  },

  /** The lion pounces on those who least expect it. */
  async lion({ st, who, spots, hit }) {
    const { people, sparks } = st, hero = people.prince, at = people.list[spots[0]!]!, seat = who.map((i) => people.list[i]!);
    let x = at.hx - 7, y = 4, z = at.hz - 1, yaw = 1.2, pitch = 0, bite = 0.5, size = 1.3;
    const back = lend(st, () => [{ mesh: "lionDance", model: trs([x, y, z], [pitch, yaw, 0], size), parts: posed("lionDance", { head: -0.3 * bite, jaw: 0.55 * bite }), lit: 1 }]);
    people.post.free = false;
    st.bend(at, 0.85);
    sfx.lion();
    const pounce = async (tx: number, tz: number, time: number, high: number) => {
      const x0 = x, y0 = y, z0 = z, w0 = yaw, w1 = w0 + Math.atan2(Math.sin(Math.atan2(tx - x, tz - z) - w0), Math.cos(Math.atan2(tx - x, tz - z) - w0));
      await st.tween(time, (k) => {
        x = x0 + (tx - x0) * k;
        z = z0 + (tz - z0) * k;
        y = y0 * (1 - k) + high * 4 * k * (1 - k);
        yaw = w0 + (w1 - w0) * Math.min(1, k * 2);
        pitch = -0.6 * Math.cos(k * Math.PI);
        bite = Math.max(0, Math.sin(k * Math.PI));
        // The Prince rides on its back.
        Object.assign(hero, { x, y: y + 1.85, z: z - 0.1, dance: "ride", face: yaw });
      }, ease.line);
    };
    await pounce(at.hx, at.hz, 0.4, 1.6);
    for (const [i, b] of seat.entries()) {
      if (i) await pounce(b.hx, b.hz, 0.13, 0.9);
      sfx.chomp(i);
      st.shake(0.24);
      st.punch(0.25);
      st.ring(b.hx, b.hz, i % 2 ? RED : GOLD, 0.8, 8);
      dust(sparks, b.hx, b.hz, 0.35);
      papers(sparks, b.hx, b.hz, 9);
      hit([who[i]!], 1.5, b.hx + 0.2, b.hz + 0.4);
    }
    sfx.land(0.7);
    impact(st, x, z, 0.7, RED);
    void st.tween(0.42, (k) => ((y = 5 * k), (size = 1.3 * (1 - k * k)), (pitch = -0.7)), ease.in).then(back);
    hero.face = 0;
    rise(st, spots[0]!, 0);
    await st.wait(0.4);
  },

  /** Nineteen steps of gold, in at one side and out at the other. */
  async dragon({ st, who, spots, hit }) {
    const { people, sparks } = st, hero = people.prince, seats = who.map((i) => people.list[i]!), a = seats[0]!, b = seats.at(-1)!, d = Math.hypot(b.hx - a.hx, b.hz - a.hz) || 1, ux = (b.hx - a.hx) / d, uz = (b.hz - a.hz) / d;
    const way = curve([[a.hx - ux * 11, 7, a.hz - uz * 11], [a.hx - ux * 5, 3.4, a.hz - uz * 5], ...seats.map((s, i): P3 => [s.hx, 2 + 0.4 * Math.sin(i * 1.3), s.hz]), [b.hx + ux * 4, 3.4, b.hz + uz * 4], [b.hx + ux * 9, 9, b.hz + uz * 6 - 4], [b.hx + ux * 12, 17, b.hz - 10]]);
    const LINKS = 19, GAP = 0.56 * 1.35, time = 2, near = seats.map((s) => {
      // The step of its way at which the head is over each of them.
      let best = 0, least = Infinity;
      for (let q = 0; q < way.long; q += 0.25) {
        const p = way.find(q), l = Math.hypot(p[0] - s.hx, p[2] - s.hz) + (p[1] > 3 ? 9 : 0);
        if (l < least) (least = l), (best = q);
      }
      return best;
    });
    let head = 0, next = 0;
    const back = lend(st, () => {
      const out: Draw[] = [], put = (mesh: string, s: number, size: number, parts?: Float32Array) => {
        if (s < 0 || s > way.long) return;
        const p = way.find(s), [rx, ry] = facing(way.find(s - 0.2), way.find(s + 0.2));
        out.push({ mesh, model: trs(p, [rx, ry, 0.22 * Math.sin(s * 1.1 + st.time * 7)], size), parts, lit: 1, rim: [0.2, 0.12, 0.03] });
      };
      put("dragonHead", head, 1.4, posed("dragonHead", { jaw: 0.25 + 0.25 * Math.sin(st.time * 14) }));
      for (let i = 0; i < LINKS; i++) put("dragonBody", head - 0.42 - i * GAP, 1.38 - 0.03 * i);
      put("dragonTail", head - 0.42 - LINKS * GAP, 0.85);
      return out;
    });
    people.post.free = false;
    hero.dance = "summon";
    st.bend(people.list[spots[0]!]!, 0.35);
    sfx.dragon(1.6);
    // The first part of the way is over before anybody has looked up.
    const end = way.long + LINKS * GAP + 1;
    void st.tween(time * (end / (way.long + 1)), (k) => {
      head = end * k;
      const p = way.find(Math.min(way.long, head)), q = way.find(Math.min(way.long, Math.max(0, head - 5.2)));
      Object.assign(hero, { x: q[0], y: q[1] + 0.55, z: q[2], dance: "ride" });
      if (head < way.long) {
        flame(sparks, p[0], p[1], p[2], 2);
        for (let i = 0; i < 3; i++) sparks.add({ look: "star", p: [p[0] + Math.random() - 0.5, p[1] + Math.random() - 0.5, p[2] + Math.random() - 0.5], v: [0, -0.8, 0], w: 0.3, h: 0.3, life: 0.8, c: GOLD });
      }
      while (next < who.length && near[next]! <= head) {
        const s = seats[next]!;
        st.shake(0.14);
        st.ring(s.hx, s.hz, GOLD, 0.6, 7);
        sparks.add({ look: "nova", p: [s.hx, 0.4, s.hz], w: 0.4, h: 0.3, grow: 6, life: 0.4, c: GOLD });
        hit([who[next]!], 1.5, s.hx - ux, s.hz - uz);
        next++;
      }
    }, ease.line).then(back);
    await st.wait(time * (Math.max(...near) / (way.long + 1)) + 0.08);
    hit(who.slice(next), 1.5, b.hx, b.hz);
    next = who.length;
    sfx.land(0.8);
    impact(st, b.hx, b.hz, 0.7, GOLD);
    void st.wait(0.55).then(() => ((hero.y = 5), rise(st, spots[0]!, 0)));
    await st.wait(0.5);
  },

  /** Make way for the god. */
  async palanquin({ st, who, spots, hit }) {
    const { people, sparks } = st, hero = people.prince, seats = who.map((i) => people.list[i]!), a = seats[0]!, b = seats.at(-1)!, d = Math.hypot(b.hx - a.hx, b.hz - a.hz) || 1, ux = (b.hx - a.hx) / d, uz = (b.hz - a.hz) / d, from = -9, to = d + 10;
    let s = from, next = 0;
    const back = lend(st, () => {
      const run = st.time * 26, swing = 0.65 * Math.sin(run);
      return [{ mesh: "palanquin", model: trs([a.hx + ux * s, 0.12 * Math.abs(Math.sin(run)), a.hz + uz * s], [0.05 * Math.sin(run), -Math.atan2(uz, ux), 0.07 * Math.sin(run * 0.5)], 1.4), parts: posed("palanquin", { legsA: swing, legsB: -swing, legsC: swing, legsD: -swing }), lit: 1 }];
    });
    people.post.free = false;
    hero.dance = "ride";
    st.bend(people.list[spots[0]!]!, 0.4);
    sfx.charge(1.1);
    await st.tween(1.1, (k) => {
      s = from + (to - from) * k;
      const x = a.hx + ux * s, z = a.hz + uz * s;
      Object.assign(hero, { x, y: 2.95 + 0.12 * Math.abs(Math.sin(st.time * 26)), z });
      dust(sparks, x - ux, z - uz, 0.12);
      if (Math.random() < 0.7) sparks.add({ look: "wisp", p: [x, 1.4, z], w: 0.5, h: 0.5, life: 0.5, c: GOLD, a: 0.6 });
      while (next < who.length && s >= Math.hypot(seats[next]!.hx - a.hx, seats[next]!.hz - a.hz) - 0.7) {
        const p = seats[next]!, side = next % 2 ? 1 : -1;
        st.shake(0.2);
        papers(sparks, p.hx, p.hz, 5);
        // Thrown to either side, out of its way.
        hit([who[next]!], 1.6, p.hx - ux * 0.4 + uz * side, p.hz - uz * 0.4 - ux * side);
        next++;
      }
    }, ease.line);
    back();
    st.ring((a.hx + b.hx) / 2, (a.hz + b.hz) / 2, RED, 1.2, 16);
    hero.y = 4;
    rise(st, spots[0]!, 0);
    await st.wait(0.35);
  },

  /** Silence first. */
  async bass({ st, who, spots, hit }) {
    const { people, sparks } = st, hero = people.prince, at = people.list[spots[0]!]!, { hx: x, hz: z } = at;
    let size = 0, cone = 0, y = 1.25;
    const back = lend(st, () => [{ mesh: "speaker", model: trs([x, y, z - 0.6], [-0.18, 0, 0], size), parts: posed("speaker", {}, { cone: [0, 0, 0.16 * cone] }), lit: 1 + cone, flash: [cone * 0.12, cone * 0.2, cone * 0.3] }]);
    people.post.free = false;
    st.bend(at, 0.9);
    sfx.drop();
    hero.dance = "summon";
    const { x: x0, y: y0, z: z0 } = hero;
    await st.tween(0.9, (k) => {
      size = 0.85 * ease.back(Math.min(1, k * 2.5));
      cone = 0.5 * Math.sin(k * k * 90);
      st.hush = k;
      hero.x = x0 + (x - x0) * Math.min(1, k * 3);
      hero.z = z0 + (z - 0.6 - z0) * Math.min(1, k * 3);
      hero.y = y0 + (1.25 + 2.64 * 0.85 - y0) * Math.min(1, k * 3) + 0.4 * k;
      // Everything is drawn in.
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * 6.283, r = 3 + Math.random() * 4;
        arc(sparks, [x + Math.cos(a) * r, 0.2, z + Math.sin(a) * r], [x, 2, z - 0.4], i % 2 ? CYAN : PINK, 0.45, 0.6);
      }
    }, ease.line);
    hero.dance = "tuck";
    await st.wait(0.08);
    st.hush = 0;
    hero.dance = "slam";
    cone = 1.6;
    impact(st, x, z, 1.5, CYAN);
    st.shake(1);
    for (const [i, c] of [CYAN, PINK, GOLD].entries()) void st.wait(i * 0.09).then(() => st.ring(x, z, c, 1.2, 20 - i * 3));
    hit(who, 2.6, x, z);
    void st.tween(0.8, (k) => ((cone = 1.6 * Math.cos(k * 40) * (1 - k)), (size = 0.85 * (1 - Math.max(0, k * 2 - 1))), (y = 1.25 + Math.max(0, k * 2 - 1) * 2))).then(back);
    rise(st, spots[0]!, 0.35);
    await st.wait(0.7);
  },

  /** Two of him, at both ends of the square, at the same moment. */
  async twin({ st, who, spots, hit, warm }) {
    const { people, sparks } = st, hero = people.prince, other = (people.double = { ...hero, pose: { ...hero.pose }, trail: hero.trail.slice() }), half = who.indexOf(spots[1]!), sides = half < 0 ? [who, []] : [who.slice(0, half), who.slice(half)];
    people.post.free = false;
    sfx.split();
    sparks.add({ look: "flare", p: [hero.x, hero.y + 0.8, hero.z], w: 3, h: 3, life: 0.3, c: PINK });
    const x0 = hero.x;
    await st.tween(0.26, (k) => ((hero.x = x0 - 0.9 * k), (other.x = x0 + 0.9 * k)), ease.out);
    sfx.leap();
    await Promise.all([hero, other].map((b, i) => leap(st, b, people.list[spots[i]!]!.hx, people.list[spots[i]!]!.hz, 0.5, 5)));
    sfx.land(1);
    spots.forEach((seat, i) => {
      const at = people.list[seat]!;
      impact(st, at.hx, at.hz, 0.9, i ? PINK : GOLD);
      hit(sides[i]!, 1.7, at.hx, at.hz);
    });
    warm();
    void st.wait(0.35).then(() => {
      sparks.add({ look: "flare", p: [other.x, 1, other.z], w: 2.6, h: 2.6, life: 0.3, c: PINK });
      people.double = null;
    });
    rise(st, spots[0]!, 0.3);
    await st.wait(0.5);
  },

  /** One paper lantern, let go in the dark. */
  async lantern({ st, who, spots, hit }) {
    const { people, sparks } = st, hero = people.prince, at = people.list[spots[0]!]!, { hx: x, hz: z } = at;
    let y = 2, size = 0;
    const back = lend(st, () => [{ mesh: "skyLantern", model: trs([x + 0.12 * Math.sin(st.time * 1.3), y, z + 0.2], [0, st.time * 0.5, 0.05 * Math.sin(st.time * 1.7)], size), lit: 1.3 }]);
    people.post.free = false;
    st.bend(at, 1);
    sfx.lantern();
    hero.dance = "summon";
    const { x: x0, z: z0 } = hero;
    await st.tween(1, (k) => {
      size = 1.1 * ease.back(k);
      st.hush = 0.85 * Math.min(1, k * 2);
      hero.x = x0 + (x - x0) * k;
      hero.z = z0 + (z - 0.9 - z0) * k;
      y = 1.9 + 0.5 * k;
      if (Math.random() < 0.5) arc(sparks, [x + (Math.random() - 0.5) * 5, 0.2, z + (Math.random() - 0.5) * 4], [x, y + 0.4, z], GOLD, 0.7, 0.4);
    });
    void st.tween(3.4, (k) => ((y = 2.4 + 15 * k), (st.hush = 0.85 * Math.max(0, 1 - k * 5))), ease.in).then(back);
    pillar(sparks, x, z, GOLD, 1.4, 6);
    st.ring(x, z, GOLD, 1.6, 9);
    st.strike(0.3);
    spray(sparks, x, z, GOLD, 1100, 0.9);
    for (let i = 0; i < 5; i++) skyLantern(sparks, x + (Math.random() - 0.5) * 4, z + (Math.random() - 0.5) * 3);
    hit(who, 1.3, x, z + 0.3);
    rise(st, spots[0]!, 0.4);
    await st.wait(0.55);
  },

  /** Whoever is of one kind is of one mind. */
  async thread({ st, who, spots, hit }) {
    const { people, sparks } = st, hero = people.prince, at = people.list[spots[0]!]!;
    let size = 0;
    const back = lend(st, () => [{ mesh: "spool", model: trs([hero.x + 0.1, hero.y + 2.1, hero.z + 0.2], [0.3, st.time * 9, 0], size), lit: 1 }]);
    people.post.free = false;
    st.bend(at, 0.35);
    hero.dance = "summon";
    const { x: x0, z: z0 } = hero;
    await st.tween(0.26, (k) => ((size = 0.85 * ease.back(k)), (hero.x = x0 + (at.hx - x0) * k), (hero.z = z0 + (at.hz - 0.4 - z0) * k)));
    sfx.thread(who.length);
    const ropes = who.map((i) => people.list[i]!), hold = lend(st, () => {
      for (const b of ropes) st.rope("streak", [hero.x, hero.y + 1.5, hero.z], [b.x, b.y + 0.8, b.z], 0.09, RED, 0.9);
      return [];
    });
    for (const b of ropes) tie(sparks, hero, b, RED);
    await st.wait(0.42);
    hero.dance = "slam";
    st.shake(0.4);
    st.punch(0.6);
    for (const [i, b] of ropes.entries()) {
      st.ring(b.hx, b.hz, RED, 0.8, 8);
      sparks.add({ look: "icon", seed: 0.08, p: [b.hx, 2, b.hz], v: [0, 0.9, 0], w: 0.4, h: 0.4, life: 1, c: [0.95, 0.16, 0.2] });
      hit([who[i]!], 1.5, b.hx, b.hz + 0.4);
      sfx.fill();
      await st.wait(0.035);
    }
    hold();
    void st.tween(0.2, (k) => (size = 0.85 * (1 - k))).then(back);
    rise(st, spots[0]!, 0.1);
    await st.wait(0.4);
  },
};
