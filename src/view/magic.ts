/** Light in the air: what a wave leaves behind it, fireworks, sky lanterns, rain. Light only; the rules never look here. Heights are above the square. */
import type { Sparks } from "@leeabc/engine";
import type { P3 } from "@leeabc/engine/math";

const between = (a: number, b: number) => a + Math.random() * (b - a);
export const scaled = (c: P3, k: number, add = 0): P3 => [c[0] * k + add, c[1] * k + add, c[2] * k + add];
/** Any colour at all, bright. */
export const hue = (h: number, k = 1.2): P3 => [(1.05 + Math.cos(h)) * k, (1.05 + Math.cos(h - 2.094)) * k, (1.05 + Math.cos(h + 2.094)) * k];

/** Somebody gives in: a star over their head, and a little of their colour thrown into the air. */
export function pop(sp: Sparks, x: number, z: number, c: P3, big: number) {
  sp.add({ look: "star", p: [x, 1.7, z], v: [0, 1.4, 0], w: 0.55 + 0.3 * big, h: 0.55 + 0.3 * big, life: 0.45, c: scaled(c, 1.15, 0.03) });
  for (let i = 0; i < 2 + 2 * big; i++) sp.add({ look: "ember", p: [x + between(-0.3, 0.3), 1.2, z], v: [between(-1.8, 1.8), between(2.4, 5), between(-1.2, 1.2)], w: 0.12, h: 0.12, life: between(0.5, 0.9), c: scaled(c, 1.2), weight: 0.6, drag: 1 });
}
/** Grains thrown up from the ground under many who join at once. */
export const spray = (sp: Sparks, x: number, z: number, c: P3, n: number, power = 1) =>
  sp.grains({ at: [x, 0.6, z], n, spread: 1.2, way: [0, 1], cone: 0.75, depth: 0.7, slow: 2 * power, fast: 8 * power, life: 1.6, c: scaled(c, 0.5), to: scaled(c, 1.1, 0.2), size: 0.035, weight: 0.65, drag: 0.9, bounce: 0.35 });
/** A pillar of light on one place, seen from above as well. */
export const pillar = (sp: Sparks, x: number, z: number, c: P3, life: number, h = 5) => sp.add({ look: "beam", p: [x, h * 0.9, z], w: 0.9, h, life, c, a: 0.9 });
/** A light that flies from one place to another in a bow, and is there after `time` seconds. */
export function arc(sp: Sparks, a: P3, b: P3, c: P3, time: number, high: number, size = 0.2) {
  sp.add({ look: "wisp", p: [...a], w: size, h: size, life: time, c, trail: scaled(c, 0.5), path: (k, p) => {
    for (const i of [0, 1, 2] as const) p[i] = a[i] + (b[i] - a[i]) * k;
    p[1] += high * 4 * k * (1 - k);
  } });
}
/** Dust driven outwards along the ground by something heavy. */
export function dust(sp: Sparks, x: number, z: number, power: number) {
  for (let i = 0, n = 5 + 14 * power; i < n; i++) {
    const a = (i / n) * 6.283 + between(-0.2, 0.2), f = between(3.5, 7) * (0.5 + power * 0.7);
    sp.add({ look: "dust", p: [x + Math.cos(a) * 0.4, 0.2, z + Math.sin(a) * 0.4], v: [Math.cos(a) * f, between(0.3, 1.2), Math.sin(a) * f], w: 0.34, h: 0.28, grow: 2.2, drag: 3.6, life: between(0.6, 1.1), c: [0.78, 0.64, 0.56], a: 0.5, spin: between(-1, 1) });
  }
}
/** Bits of paving that jump out of the ground. */
export function rubble(sp: Sparks, x: number, z: number, power: number) {
  for (let i = 0, n = 6 + 18 * power; i < n; i++) {
    const a = between(0, 6.283), f = between(1.5, 5) * (0.6 + power * 0.5), s = between(0.05, 0.13);
    sp.add({ look: "chip", p: [x + Math.cos(a) * 0.5, 0.2, z + Math.sin(a) * 0.5], v: [Math.cos(a) * f, between(4, 9) * (0.6 + power * 0.4), Math.sin(a) * f], w: s, h: s, life: between(0.6, 1.1), c: [0.42, 0.34, 0.33], weight: 2, turn: between(0, 6), spin: between(-14, 14) });
  }
}
/** A breath of fire that is left behind. */
export function flame(sp: Sparks, x: number, y: number, z: number, n: number, up = 0) {
  for (let i = 0; i < n; i++) {
    const s = between(0.14, 0.34);
    sp.add({ look: "wisp", p: [x + between(-0.2, 0.2), y + between(-0.15, 0.15), z + between(-0.2, 0.2)], v: [between(-0.5, 0.5), up + between(-0.6, 0.6), between(-0.5, 0.5)], w: s, h: s, life: between(0.25, 0.6), c: i % 2 ? [2.6, 0.7, 0.1] : [2.6, 1.5, 0.35], a: 0.85 });
  }
}
/** Red and gold paper from firecrackers. */
export function papers(sp: Sparks, x: number, z: number, n: number) {
  for (let i = 0; i < n; i++) sp.add({ look: "petal", p: [x, 0.5, z], v: [between(-3.4, 3.4), between(3, 8), between(-2.6, 2.6)], w: 0.09, h: 0.12, life: between(1, 2.2), c: Math.random() < 0.75 ? [1.1, 0.07, 0.05] : [1.2, 0.75, 0.15], weight: 0.45, drag: 1.9, turn: between(0, 6), spin: between(-9, 9) });
}
/** A rope of light between the two halves of a couple. */
export function tie(sp: Sparks, a: { x: number; z: number }, b: { x: number; z: number }, c: P3) {
  for (let i = 0; i < 14; i++) {
    const at = i / 14;
    sp.add({ look: "wisp", p: [a.x, 1.4, a.z], w: 0.2 * (1 - at * 0.6), h: 0.2 * (1 - at * 0.6), life: 0.5 + at * 0.3, c, path: (k, p) => {
      const t = Math.max(0, Math.min(1, k * 1.5 - at * 0.5));
      p[0] = a.x + (b.x - a.x) * t;
      p[1] = 1.4 + Math.sin(t * Math.PI) * 2.6;
      p[2] = a.z + (b.z - a.z) * t;
    } });
  }
}
/** A rocket climbs and bursts into a flower of fire that hangs, sinks and goes out. */
export function firework(sp: Sparks, x: number, y: number, z: number, c: P3, power = 1) {
  sp.add({ look: "wisp", p: [x, 2, z], w: 0.26, h: 0.26, life: 0.7, c: [2, 1.4, 0.7], trail: [1.3, 0.8, 0.3], path: (k, p) => ((p[0] = x + Math.sin(k * 9) * 0.15), (p[1] = 2 + (y - 2) * (1 - (1 - k) ** 2)), (p[2] = z)) });
  return () => {
    sp.add({ look: "flare", p: [x, y, z], w: 4.5 * power, h: 4.5 * power, life: 0.3, c: scaled(c, 0.8) });
    sp.grains({ at: [x, y, z], n: 2600, rays: 54, slow: 4.5 * power, fast: 14 * power, depth: 1, life: 2.6, c: scaled(c, 0.5), to: scaled(c, 1.2, 0.35), size: 0.055, weight: 0.24, drag: 1.7 });
    sp.grains({ at: [x, y, z], n: 700, slow: 8 * power, fast: 15 * power, depth: 1, life: 3, c: scaled(c, 0.9, 0.2), to: [1.8, 1.6, 1.3], size: 0.045, weight: 0.18, drag: 1.7 });
    for (let i = 0; i < 18; i++) {
      const a = between(0, 6.283), f = between(5, 11) * power, s = between(0.16, 0.3);
      sp.add({ look: "wisp", p: [x, y, z], v: [Math.cos(a) * f, Math.sin(a) * f, between(-2, 2)], w: s, h: s, life: between(0.9, 1.7), c, drag: 1.9, weight: 0.2, ...(i % 3 ? {} : { trail: scaled(c, 0.5) }) });
    }
  };
}
/** A paper lantern let go into the sky. */
export function skyLantern(sp: Sparks, x: number, z: number) {
  const s = between(0.2, 0.34), sway = between(0, 6);
  sp.add({ look: "wisp", p: [x, 1.6, z], w: s * 2.2, h: s * 2.6, life: between(6, 10), c: [2.4, 1.05, 0.3], a: 0.85, path: (k, p) => {
    p[0] = x + Math.sin(sway + k * 6) * 0.9 + k * 3;
    p[1] = 1.6 + k * 20;
    p[2] = z - k * 4;
  } });
}
export function confetti(sp: Sparks, x: number, z: number, n: number, wide: number) {
  for (let i = 0; i < n; i++) sp.add({ look: "petal", p: [x + between(-wide, wide), between(5, 10), z + between(-wide, wide) * 0.7], v: [between(-0.8, 0.8), between(-0.4, 0.6), between(-0.5, 0.5)], w: 0.1, h: 0.16, life: between(2.4, 4.4), c: hue(between(0, 6.283), 0.55), weight: 0.045, drag: 0.7, turn: between(0, 6), spin: between(-5, 5) });
}
/** Smoke of incense, or of a pan. */
export const smoke = (sp: Sparks, x: number, y: number, z: number, c: P3, a: number) =>
  sp.add({ look: "dust", p: [x + between(-0.1, 0.1), y, z], v: [between(-0.1, 0.25), between(0.5, 0.9), 0], w: 0.28, h: 0.28, grow: 0.7, life: between(2, 3.4), c, a, spin: between(-0.4, 0.4) });
/** Somebody loses heart. */
export const sigh = (sp: Sparks, x: number, z: number) => sp.add({ look: "dust", p: [x, 1.5, z], v: [0, 0.6, 0], w: 0.26, h: 0.26, grow: 1.2, life: 0.9, c: [0.5, 0.5, 0.6], a: 0.5 });
/** `dt` seconds of rain over a square of half size `w` by `d`. */
export function rain(sp: Sparks, w: number, d: number, share: number, dt: number) {
  for (let n = 260 * dt * share + Math.random(); n >= 1; n--) sp.add({ look: "streak", p: [between(-w, w), between(9, 12), between(-d, d)], v: [1, -21, 0], w: 0.035, h: 0.55, turn: 0.05, life: 0.5, c: [0.55, 0.68, 0.95], a: 0.42 });
}
