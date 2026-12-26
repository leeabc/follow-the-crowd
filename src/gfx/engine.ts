/** The engine as this square uses it: with a paved floor, a night sky, haze between the lamps, and people by the hundred. */
import { Block, MANY, MESH, Renderer, Swarm } from "@leeabc/engine";
import type { Board, Buffer, Gpu, Pass, Pipeline, Scene, Sight, VertexLayout } from "@leeabc/engine";
import { norm } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";
import { VISAGES } from "./face.ts";
import { MODELS } from "./models.ts";
import { CAST } from "./models/people.ts";
import { GRAINS, OWN } from "./shaders.ts";

/** Everybody of one kind who is to be drawn, one after another. */
export interface Bin { n: number; data: Float32Array }
export interface Frame extends Scene {
  /** One bin for each of CAST. */
  bins: readonly Bin[];
  marks: Float32Array;
  markCount: number;
  floor: {
    /** Rings of light: x, z, radius, strength, and the colour of each. */
    pulses: Float32Array; tones: Float32Array;
    oval: [number, number]; wet: number; party: number;
    /** What the slabs of the square and those of the rings are tinted with. */
    stone: P3; ring: P3;
  };
  /** 1 where there is the sea behind the town. */
  sea: number;
  /** One of them alone, for a portrait, without the square. */
  solo: boolean;
}

export const FOLK_FLOATS = 28, MARK_FLOATS = 8, MAX_MARKS = 1400;
/** The most who can stand on the square, and all who are around it. */
export const MAX_FOLK = 360;
/** The sheet of light on the ground. */
export const LAMPS: Board = { cols: 56, rows: 56, width: 64, height: 64, flat: true, fade: 0.55 };
const PERSON: VertexLayout = { stride: FOLK_FLOATS * 4, instanced: true, attributes: [[4, "float32x4", 0], [5, "float32x4", 16], [6, "float32x4", 32], [7, "float32x4", 48], [8, "float32x4", 64], [9, "float32x4", 80], [10, "float32x4", 96]] };
const SPOT: VertexLayout = { stride: MARK_FLOATS * 4, instanced: true, attributes: [[0, "float32x4", 0], [1, "float32x4", 16]] };

/** Room for grains on a machine on a desk and on one in the hand. */
const DESK = 131072, HAND = 49152;
/** From this many on, nobody on the screen is large enough for their buttons to be counted. */
const MANY_FOLK = 150;
const CROWD = new Set<string>(CAST), far = (name: string) => `${name} far`;
/** The camera sinks from high over the crowd to just above their heads, but never goes round to the other side. */
const inHand = (): Sight => ({ least: 14 / (Math.min(innerWidth, innerHeight) * Math.min(2, devicePixelRatio || 1)), lean: 0.62, from: [0, 0.5, 0.866] });

export class Engine extends Renderer {
  readonly swarm: Swarm;
  private last = 0;
  private own: Record<"clouds" | "back" | "ground" | "mark" | "folk" | "god" | "folkCaster" | "haze", Pipeline>;
  private folk: Buffer[];
  private marks: Buffer;
  private ground = new Block(OWN.ground.structs.get("Floor")!);
  private back = new Block(OWN.back.structs.get("Back")!);
  /** The faces of the gods, by the names of their models. */
  private visages = new Map(CAST.filter((name) => name.startsWith("prince")).map((name) => {
    const [, id = "nezha", mate] = name.split(" "), block = new Block(OWN.god.structs.get("Visage")!);
    for (const [field, value] of Object.entries(VISAGES[(mate ? "fan" : id) as keyof typeof VISAGES])) block.set(field, typeof value === "object" ? [...value] : Number(value));
    return [name, block] as const;
  }));
  private fog = new Block(OWN.haze.structs.get("Fog")!);
  private now!: Frame;

  constructor(gpu: Gpu) {
    super(gpu, document.querySelector("#builder")!.textContent!, MODELS, matchMedia("(pointer: coarse)").matches ? inHand() : undefined);
    this.lay(LAMPS);
    this.past = -40;
    const solid = { targets: ["hdr"], samples: MANY, depth: { write: true, test: true } } as const, O = OWN;
    this.own = {
      clouds: gpu.pipeline({ shader: O.clouds, targets: ["rgba8"] }), back: gpu.pipeline({ shader: O.back, ...solid }), ground: gpu.pipeline({ shader: O.ground, ...solid, strip: true }),
      mark: gpu.pipeline({ shader: O.mark, buffers: [SPOT], ...solid, depth: { write: false, test: true }, blend: "over", strip: true }),
      folk: gpu.pipeline({ shader: O.folk, buffers: [MESH, PERSON], ...solid }), god: gpu.pipeline({ shader: O.god, buffers: [MESH, PERSON], ...solid }), folkCaster: gpu.pipeline({ shader: O.folkCaster, buffers: [MESH, PERSON], fs: null, depth: { write: true, test: true, bias: [3, 1.5] } }),
      haze: gpu.pipeline({ shader: O.haze, targets: ["rgba16f"] }),
    };
    this.swarm = new Swarm(gpu, GRAINS, this.small ? HAND : DESK);
    this.folk = CAST.map(() => gpu.buffer("vertex", MAX_FOLK * FOLK_FLOATS * 4));
    this.marks = gpu.buffer("vertex", MAX_MARKS * MARK_FLOATS * 4);
  }

  /** Noise, then the clouds. */
  async open() {
    await this.volumes();
    const { gpu, clouds } = this, face = new Block(OWN.clouds.structs.get("Face")!);
    [[0, 0, -1, 0, -1, 0, 1, 0, 0], [0, 0, 1, 0, -1, 0, -1, 0, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, -1, 0, -1, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [-1, 0, 0, 0, -1, 0, 0, 0, -1]].forEach((m, side) =>
      gpu.frame((g) => g.pass({ color: [{ tex: clouds, face: side }] }, (p) => p.use(this.own.clouds).push("C", face.set("m", m)).bind("noise", this.noise).draw(3))));
    gpu.mips(clouds);
  }

  /** People are built twice: as they are, and with no more than can be made out where hundreds of them fill the screen. */
  override async load(name: string, now = false) {
    const jobs = [super.load(name, now)];
    if (CROWD.has(name)) jobs.push(this.make(far(name), name, now, { least: this.small ? 0.032 : 0.018, lean: Math.PI }));
    await Promise.all(jobs);
  }

  render(f: Frame) {
    this.now = f;
    f.bins.forEach(({ n, data }, i) => n && this.gpu.write(this.folk[i]!, data.subarray(0, n * FOLK_FLOATS)));
    if (f.markCount) this.gpu.write(this.marks, f.marks.subarray(0, f.markCount * MARK_FLOATS));
    const { pulses, tones, oval, wet, party, stone, ring } = f.floor;
    this.ground.set("pulse", pulses).set("tone", tones).set("oval", oval).set("wet", wet).set("party", party).set("stone", [...stone, 1]).set("ring", [...ring, 1]);
    this.back.set("sea", f.sea);
    this.fog.set("steps", f.solo ? 0 : this.small ? 6 : [6, 9, 14][this.quality]!);
    this.draw(f);
  }

  protected override sums(g: Gpu) {
    // Portraits are taken between two pictures of the square, and time stands still for them.
    if (this.now.solo) return;
    const dt = Math.min(0.05, Math.max(0, this.time - this.last));
    this.last = this.time;
    this.swarm.share = [0.25, 0.6, 1][this.quality]! * (this.small ? 0.4 : 1);
    this.swarm.advance(g, dt, [0, -1, 0], {});
  }
  private people(p: Pass, shadow: boolean) {
    const { folk, god, folkCaster } = this.own;
    const many = this.now.bins.reduce((sum, b) => sum + b.n, 0) > MANY_FOLK;
    this.now.bins.forEach(({ n }, i) => {
      if (!n) return;
      // Whoever has not been built yet sends the first of their kind.
      const name = CAST[i]!, holy = name.startsWith("prince"), as = (who: string) => this.meshes.get(!holy && (many || shadow) ? far(who) : who), m = as(name) ?? as(name.split(" ")[0]!);
      // Eyes and buttons cast no shadow that anybody could see.
      if (!m) return;
      p.use(shadow ? folkCaster : holy ? god : folk);
      if (holy && !shadow) p.push("Z", this.visages.get(name)!);
      p.push("P", m.paint).mesh([m.vertices, this.folk[i]!], m.index).draw(shadow ? m.cuts.at(-1)! : m.count, n);
    });
  }
  protected override shadows(p: Pass) {
    this.people(p, true);
  }
  protected override solids(p: Pass) {
    const { own, now } = this;
    this.people(p, false);
    p.mesh([]);
    if (!now.solo) p.use(own.ground).push("G", this.ground).draw(4);
    p.use(own.back).push("B", this.back).draw(3);
    if (now.markCount) p.use(own.mark).mesh([this.marks]).draw(4, now.markCount);
  }
  protected override haze(p: Pass) {
    if (!this.now.solo) p.use(this.own.haze).push("H", this.fog).draw(3);
  }
  protected override air(p: Pass) {
    if (!this.now.solo) this.swarm.draw(p);
  }
}
/** Where the moon stands: behind the temple, over its right shoulder. */
export const MOON = norm([0.262, 0.19, -0.93]);
