import { expect, test } from "bun:test";
import { CUTS, Kit } from "@leeabc/engine/kit";
import type { Sight } from "@leeabc/engine/kit";
import { MODELS } from "../src/gfx/models.ts";
import { KIND_IDS, MOVE_IDS, ROUTE } from "../src/content.ts";
import { CAST, LOOKS } from "../src/gfx/models/people.ts";
import { reach, square, newGame } from "../src/rules.ts";
import { fairOf, flock } from "../src/view/fair.ts";
import { layout } from "../src/view/yard.ts";
import { EMBLEMS, LENT } from "../src/view/emblems.ts";
import { diagram } from "../src/view/icons.ts";

const built = (name: string, sight?: Sight) => {
  const model = MODELS[name]!, kit = new Kit(model, sight);
  model.build(kit);
  return kit.finish();
};
const HAND: Sight = { least: 0.018, lean: 0.62, from: [0, 0.5, 0.866] };

// A model that fails to build would leave the game waiting for it for ever.
test("every model can be built, on a desk and for a phone, and refers to no corner it does not have", () => {
  for (const name of Object.keys(MODELS)) for (const sight of [undefined, HAND]) {
    const { verts, index, cuts } = built(name, sight), corners = verts.byteLength / 24;
    expect(index.length, name).toBeGreaterThan(0);
    expect(index.reduce((a, b) => Math.max(a, b), 0), name).toBeLessThan(corners);
    expect(cuts.length, name).toBe(CUTS.length);
  }
}, 300_000);

// There are more than two hundred of them at once.
test("people are light, and lighter still from afar, but everyone keeps their height", () => {
  for (const name of CAST) {
    const near = built(name), far = built(name, { least: 0.032, lean: Math.PI }), [most, few] = name.startsWith("prince") ? [24_000, 6500] : name === "boss" ? [4500, 1600] : [3450, 1300];
    expect(near.index.length / 3, name).toBeLessThanOrEqual(most);
    expect(far.index.length / 3, name).toBeLessThanOrEqual(few);
    expect(Math.abs(far.max[1] - near.max[1]), name).toBeLessThan(0.06);
  }
}, 300_000);

test("there are several people of every kind, and lovers come in twos", () => {
  for (const kind of KIND_IDS) expect(LOOKS[kind].length, kind).toBeGreaterThan(1);
  expect(LOOKS.pair.length % 2).toBe(0);
});

test("whatever an act brings along, or shows on its card, is a model", () => {
  for (const name of [...LENT, ...Object.values(EMBLEMS).flatMap((e) => e.mesh ?? [])]) expect(MODELS[name], name).toBeDefined();
});

test("whatever stands on the square is a model, and nothing stands in the crowd", () => {
  for (const god of ROUTE) for (const tall of [false, true]) for (const round of [[6.5, 5], [10.5, 8], [13.5, 10.3]] as const) {
    const [a, b] = tall ? [round[1], round[0]] : round, { props, lamps, extras } = layout([a, b], tall, god);
    for (const p of props) {
      expect(MODELS[p.mesh], p.mesh).toBeDefined();
      if (p.mesh !== "garland") expect(Math.hypot(p.x / a, p.z / b), `${p.mesh} at ${a}`).toBeGreaterThan(1.05);
    }
    for (const e of extras) expect(Math.hypot(e.x / a, e.z / b), e.who).toBeGreaterThan(1.02);
    expect(lamps.length).toBeGreaterThan(8);
  }
});

test("the more people dance the more there is of a fair, none of it stands in the crowd, and all of it goes when they stop", () => {
  for (const tall of [false, true]) for (const [a, b] of [[6.5, 5], [13.5, 10.3]] as const) {
    const round = tall ? ([b, a] as const) : ([a, b] as const), { comers, extras } = fairOf(round, tall, 4, 58), clear = (x: number, z: number) => Math.hypot(x / round[0], z / round[1]);
    for (const c of comers) expect(clear(c.home[0], c.home[2]), c.prop.mesh).toBeGreaterThan(1.05);
    for (const e of extras) expect(clear(e.x, e.z), e.who).toBeGreaterThan(1.05);
    const people = (party: number) => extras.filter((e) => party >= e.at!).length, things = (party: number) => {
      for (let i = 0; i < 200; i++) flock(comers, party, i / 8, 1 / 30);
      return comers.filter((c) => c.k === 1).length;
    };
    expect(things(0) + people(0)).toBe(0);
    const grown = [0.15, 0.35, 0.55, 0.85].map((party) => [things(party), people(party)] as const);
    for (let i = 1; i < grown.length; i++) for (const k of [0, 1] as const) expect(grown[i]![k]).toBeGreaterThan(grown[i - 1]![k]);
    expect(grown.at(-1)![0]).toBe(comers.length);
    expect(things(0)).toBe(0);
    expect(comers.every((c) => c.k === 0)).toBe(true);
  }
});

test("the little map of an act shows as many people as it sways", () => {
  const s = newGame(1);
  s.size = 143;
  s.crowd = Array.from({ length: square(s).x.length }, () => ({ kind: "plain" as const, act: 0 as const, warm: 0, mate: -1, boss: false }));
  const middle = square(s).at.get(64 * 128 + 64)!;
  for (const id of MOVE_IDS) if (id !== "twin" && id !== "palanquin") expect(diagram(id).split('class="sure"').length - 1, id).toBe(reach(s, id, middle).who.length);
});
