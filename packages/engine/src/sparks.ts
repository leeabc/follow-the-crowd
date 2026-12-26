/** Dust, embers, streaks and rings. One pool, packed straight into the buffer the renderer uploads. */
import type { P3 } from "./math.ts";
import { SPRITE_FLOATS } from "./renderer.ts";
import type { Burst, Swarm } from "./swarm.ts";

/** Shapes the shader knows, by number. */
export const LOOK = { ember: 0, streak: 1, dust: 2, flare: 3, ring: 4, chip: 5, soft: 6, shard: 7, sigil: 8, star: 9, petal: 10, wisp: 11, beam: 12, bolt: 13, icon: 14, nova: 15, rays: 16, veil: 17, rune: 18, cone: 19 } as const;
const MAX = 3200;

interface Spark {
  p: P3; v: P3;
  age: number; life: number;
  w: number; h: number;
  /** Size gained per second, share of the starting size. */
  grow: number;
  c: P3; a: number;
  look: number;
  turn: number; spin: number;
  /** Share of gravity felt, and speed lost per second. */
  weight: number; drag: number;
  seed: number;
  /** Takes over the motion: sets the position for this share of its life. */
  path?: (k: number, p: P3) => void;
  /** Colour of the dust it sheds on the way. */
  trail?: P3;
}
export type Throw = Partial<Omit<Spark, "age" | "look">> & { look: keyof typeof LOOK };

const between = (a: number, b: number) => a + Math.random() * (b - a);
/** How bright something is after a share `k` of its life. */
function fade(look: number, k: number) {
  switch (look) {
    case LOOK.dust: case LOOK.soft: return Math.min(1, k * 8) * (1 - k) ** 1.4;
    case LOOK.sigil: return Math.min(1, k * 3.4) * Math.min(1, (1 - k) * 2.6);
    case LOOK.star: return Math.sin(Math.PI * Math.sqrt(k));
    case LOOK.petal: case LOOK.wisp: case LOOK.rune: case LOOK.icon: return Math.min(1, k * 7, (1 - k) * 5);
    case LOOK.beam: return Math.min(1, k * 9) * (1 - k) ** 1.3;
    case LOOK.nova: return (1 - k) ** 1.6;
    case LOOK.rays: case LOOK.veil: return Math.min(1, k * 5, (1 - k) * 2.6);
    default: return 1 - k * k; // Brightest at birth.
  }
}

export class Sparks {
  readonly data = new Float32Array(MAX * SPRITE_FLOATS);
  count = 0;
  private live: Spark[] = [];

  constructor(private swarm: Swarm) {}

  add(o: Throw) {
    if (this.live.length >= MAX) return;
    const { look, ...rest } = o;
    this.live.push({ p: [0, 0, 0], v: [0, 0, 0], age: 0, life: 1, w: 0.05, h: 0.05, grow: 0, c: [1, 1, 1], a: 1, turn: 0, spin: 0, weight: 0, drag: 0, seed: Math.random(), ...rest, look: LOOK[look] });
  }
  /** Thousands of grains at once, looked after by the graphics chip. */
  grains(b: Burst) {
    this.swarm.emit(b);
  }
  /** Shows something for this one frame, for things that are always there. Call it after `update`. */
  hold(look: keyof typeof LOOK, p: P3, w: number, h: number, c: P3, a: number, seed = 0.3, turn = 0) {
    if (this.count >= MAX) return;
    this.write(this.count++, p, turn, c, a, w, h, LOOK[look], seed);
  }
  private write(i: number, p: P3, turn: number, c: P3, a: number, w: number, h: number, look: number, seed: number) {
    const d = this.data, o = i * SPRITE_FLOATS;
    d[o] = p[0];
    d[o + 1] = p[1];
    d[o + 2] = p[2];
    d[o + 3] = turn;
    d[o + 4] = c[0];
    d[o + 5] = c[1];
    d[o + 6] = c[2];
    d[o + 7] = a;
    d[o + 8] = w;
    d[o + 9] = h;
    d[o + 10] = look;
    d[o + 11] = seed;
  }

  clear() {
    this.live.length = 0;
    this.swarm.clear();
  }
  update(dt: number, g: readonly [number, number]) {
    const live = this.live;
    let n = 0;
    for (let i = 0; i < live.length; i++) {
      const s = live[i]!;
      s.age += dt;
      if (s.age >= s.life) continue;
      const k = s.age / s.life, size = 1 + s.grow * s.age, { p, v } = s;
      if (s.path) s.path(k, p);
      else {
        const keep = Math.exp(-s.drag * dt), pull = 9.5 * s.weight * dt;
        v[0] = v[0] * keep + g[0] * pull;
        v[1] = v[1] * keep + g[1] * pull;
        v[2] *= keep;
        p[0] += v[0] * dt;
        p[1] += v[1] * dt;
        p[2] += v[2] * dt;
      }
      s.turn += s.spin * dt;
      if (s.trail && Math.random() < dt * 30) this.add({ look: "ember", p: [p[0], p[1], p[2]], v: [between(-0.12, 0.12), between(-0.12, 0.12), 0], w: s.w * 0.55, h: s.h * 0.55, life: between(0.25, 0.6), c: s.trail });
      this.write(n, p, s.turn, s.c, s.a * fade(s.look, k), s.w * size, s.h * size, s.look, s.seed);
      live[n++] = s;
    }
    live.length = n;
    this.count = n;
  }
}
