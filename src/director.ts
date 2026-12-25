/** Acts out what the rules decided, one event after another, with picture and sound in step with the music. */
import { grid, playMood, setCrowd, sfx } from "./audio.ts";
import { GLORY, gloryOf, MOVES, SHARES, TROUBLES } from "./content.ts";
import type { Kind, MoveId } from "./content.ts";
import { rgb } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";
import { almost, troubleOf } from "./rules.ts";
import type { Event, State } from "./rules.ts";
import { fmt } from "./view/hud.ts";
import type { Hud } from "./view/hud.ts";
import { confetti, hue, pop, scaled, sigh, spotlight, spray, tie } from "./view/magic.ts";
import { hueOf, RIVAL } from "./view/people.ts";
import { ease } from "./view/stage.ts";
import type { Stage } from "./view/stage.ts";

type Of<T extends Event["t"]> = Extract<Event, { t: T }>;
const css = (c: P3) => `rgb(${c.map((v) => Math.round(255 * Math.min(1, v) ** (1 / 2.2))).join(" ")})`;
/** Sixteenths of the music between one beat of a wave and the next: it starts out so that everybody can follow, and then takes off. */
const stride = (n: number) => (n < 3 ? 3 : n < 12 ? 2 : n < 34 ? 1 : 0.5);
/** Half as thick as a wooden block is: how high its middle lies, whichever side is down. */
const LIE = 0.155;

export class Director {
  /** Heat made tonight as far as it has been shown, and the steps of splendour with it. */
  private tonight = 0;
  private tier = 0;
  private goal = 1;
  /** Who follows whom on stage right now: 0 nobody, 1 you, 2 the rival. */
  private sides: number[] = [];
  private kinds: Kind[] = [];
  private mates: number[] = [];
  /** Counts performances. One that is no longer the latest leaves the stage. */
  private turnOf = 0;

  constructor(private stage: Stage, private hud: Hud) {}

  /** Takes up the count where a night stands. */
  begin(s: State, goal: number) {
    const st = this.stage;
    this.tonight = s.heat;
    this.goal = goal;
    this.tier = gloryOf(s.heat, goal);
    this.note(s);
    st.glory = this.tier;
    st.trouble = troubleOf(s);
    st.lamps = 1;
    st.chill = 0;
    st.view = "play";
    this.hud.curtain(false);
    this.hud.gauge(0, goal);
    this.hud.gauge(this.tonight, goal);
    this.weigh();
  }
  /** Remembers who stands where before anything happens to them. */
  note(s: State) {
    this.sides = s.crowd.map((p) => p.act);
    this.kinds = s.crowd.map((p) => p.kind);
    this.mates = s.crowd.map((p) => p.mate);
  }
  /** Points out whoever lacks but one neighbour. */
  hint(s: State) {
    const near = new Set(troubleOf(s) === "dark" ? [] : almost(s));
    this.stage.people.list.forEach((b, i) => {
      b.eager = near.has(i);
      b.warm = s.crowd[i]?.warm ?? 0;
    });
  }
  /** Tells music, panels and lamps how the crowd is divided. */
  private weigh() {
    let mine = 0, rival = 0, all = 0;
    this.sides.forEach((a, i) => this.kinds[i] !== "guard" && (all++, (mine += a === 1 ? 1 : 0), (rival += a === 2 ? 1 : 0)));
    mine /= all || 1;
    rival /= all || 1;
    setCrowd(mine, rival);
    this.hud.crowd(mine, rival);
    this.stage.party = mine;
    return mine;
  }

  /** Breaks off whatever is being performed: another crowd is coming. */
  halt() {
    this.turnOf++;
    this.stage.slow = 1;
    this.hud.settle();
  }
  /** `s` is the state after all of it happened. */
  async play(events: Event[], s: State) {
    const me = ++this.turnOf;
    for (let i = 0; i < events.length; i++) {
      if (me !== this.turnOf) return;
      const e = events[i]!;
      switch (e.t) {
        case "move": {
          // A move, its wave, and whatever the wave brings about belong together.
          let end = i + 1;
          while (events[end]?.t === "wave" || events[end]?.t === "capture" || events[end]?.t === "bonus") end++;
          await this.wave(e, events.slice(i + 1, end));
          i = end - 1;
          break;
        }
        case "drift": this.drift(e.who); await this.stage.wait(0.3); break;
        case "rival": await this.rival(e); break;
        case "wave": await this.follow(e); break;
        case "share": await this.share(e); break;
        case "dawn": await this.dawn(e); break;
        case "flop": await this.flop(e); break;
      }
    }
    if (me === this.turnOf) this.hint(s);
  }

  // ---- your wave ----

  private async wave(m: Of<"move">, rest: Event[]) {
    const me = this.turnOf, st = this.stage, { people, sparks } = st, b = people.list[m.seat]!, tone = hueOf(1), home = { x: b.x, z: b.z };
    st.bend(null);
    people.hint = null;
    spotlight(sparks, home.x, home.z, [2, 1.6, 0.9], 0.9);
    sfx.move(m.move);
    this.hud.word(m.seat, MOVES[m.move].name, "move", 1.1);
    for (const i of m.warmed) people.list[i]!.warm++;
    // The first beat falls on a beat of the music.
    const { step, wait } = grid();
    await st.wait(0.3 + ((wait + step * 4 - 0.3) % step));
    if (me !== this.turnOf) return;
    st.ring(home.x, home.z, tone, 1.1);
    st.punch(0.5);
    let at = st.time, swayed = 0, heat = 0, n = 0;
    for (const [i, e] of rest.entries()) {
      if (me !== this.turnOf) return;
      if (e.t === "wave") {
        n = e.step;
        swayed += e.who.length;
        heat += e.heat;
        this.beat(e, m.move, swayed, heat);
        const next = rest[i + 1];
        if (next?.t !== "wave") continue;
        at += stride(n) * step;
        if (at > st.time) await st.wait(at - st.time);
      } else if (e.t === "capture") {
        heat += e.heat;
        await this.capture(e);
        at = st.time;
      } else if (e.t === "bonus") {
        heat += e.heat;
        this.gain(e.heat);
        this.hud.count(Math.max(1, n), swayed, heat, css(hueOf(n)));
        this.hud.word(m.seat, "一氣呵成", "good", 1.4);
        await st.wait(0.3);
      }
    }
    await st.wait(n > 8 ? 0.75 : 0.45);
    if (me === this.turnOf) this.hud.settle();
  }
  /** One beat: everyone who gives in on it, their sound and their light. */
  private beat(e: Of<"wave">, move: MoveId, total: number, heat: number) {
    const st = this.stage, { people, sparks } = st, tone = hueOf(e.beat), many = e.who.length;
    let x = 0, z = 0;
    people.join(e.who, move, e.beat);
    for (const i of e.who) {
      const b = people.list[i]!, mate = this.mates[i]!;
      this.sides[i] = 1;
      x += b.x / many;
      z += b.z / many;
      if (many < 12 || Math.random() < 12 / many) pop(sparks, b.x, b.z, tone, many < 5 ? 1 : 0);
      if (e.step) this.special(this.kinds[i]!, i);
      if (this.kinds[i] === "pair" && mate >= 0 && this.sides[mate] === 1 && !e.who.includes(mate)) {
        tie(sparks, people.list[mate]!, b, [2.4, 0.4, 0.8]);
        people.think(b, "heart", 1.3);
      }
    }
    if (many > 5) spray(sparks, x, z, tone, Math.min(1400, many * 60));
    this.weigh();
    this.gain(e.heat);
    this.hud.count(Math.max(1, e.beat), total, heat, css(tone));
    if (!e.step) return;
    sfx.beat(e.beat, many, false);
    if (many > 12) st.shake(0.12);
    if (e.beat % 10) return;
    sfx.milestone(e.beat);
    st.ring(x, z, tone, 1.2, 16);
    st.punch(0.35 + e.beat * 0.012);
    st.shake(0.16 + e.beat * 0.004);
    if (e.beat > 19) st.strike(0.35);
  }
  private special(kind: Kind, seat: number) {
    const { people, sparks } = this.stage, b = people.list[seat]!;
    switch (kind) {
      case "press":
        sfx.press();
        sparks.add({ look: "flare", p: [b.x, 1.1, b.z], w: 3.4, h: 3.4, life: 0.32, c: [2.6, 2.8, 3.2] });
        return this.hud.word(seat, "連鎖 +5", "good", 1.1);
      case "band":
        sfx.band();
        for (let i = 0; i < 3; i++) people.think({ x: b.x + (i - 1) * 0.5, z: b.z, size: b.size }, "note", 1.2);
        return this.stage.ring(b.x, b.z, [1.4, 0.7, 0.2], 0.6, 6);
      case "star":
        sfx.star();
        return people.think(b, "star", 1.4);
    }
  }
  /** The rival comes over. Everything holds its breath, and then his people look about them. */
  private async capture(e: Of<"capture">) {
    const st = this.stage, { people, sparks } = st, b = people.list[e.seat]!;
    st.freeze(0.12);
    st.punch(1.1);
    st.shake(0.5);
    st.strike(0.9);
    st.shock(b.x, b.z, 0.9);
    st.ring(b.x, b.z, [0.9, 0.4, 2.2], 1.6, 20);
    st.ring(b.x, b.z, [2, 1.3, 0.4], 1.4, 14);
    spotlight(sparks, b.x, b.z, [1.3, 0.8, 2.8], 1.5, 8);
    spray(sparks, b.x, b.z, [1.2, 0.7, 2.6], 2600, 1.6);
    sfx.capture();
    for (const i of e.lost) this.sides[i] = 0;
    this.stage.people.leave(e.lost);
    for (const i of e.lost.slice(0, 12)) people.think(people.list[i]!, "alarm");
    this.hud.herald("收服對手", `他的人都不知道該跟誰了　+${fmt(e.heat)}`, "#b79bff", 1.9);
    this.gain(e.heat);
    this.weigh();
    st.slow = 0.45;
    await st.wait(0.5);
    st.slow = 1;
    await st.wait(0.25);
  }
  private gain(heat: number) {
    this.tonight += heat;
    this.hud.gauge(this.tonight, this.goal);
    const tier = gloryOf(this.tonight, this.goal);
    if (tier <= this.tier) return;
    const from = this.tier;
    this.tier = tier;
    for (let n = from + 1; n <= tier; n++) this.ascend(n, n === tier);
  }
  /** The night reaches its next step of splendour. */
  private ascend(n: number, top: boolean) {
    const st = this.stage, c = st.gloryColour(n);
    st.glory = n;
    st.ring(0, 0, c, 1.5, 22);
    if (!top) return;
    if (n === 1) sfx.goal();
    else sfx.ascend(n);
    this.hud.herald(GLORY[n - 1]!.name, n === 1 ? "今晚的熱度夠了" : `熱度是目標的 ${GLORY[n - 1]!.at} 倍`, GLORY[n - 1]!.c, 1.8);
    for (let i = 0; i < n * 2; i++) void st.wait(0.1 + i * 0.16).then(() => (sfx.firework(), st.rocket(i % 2 || n < 5 ? c : hue(i * 1.7), 0.8 + n * 0.1)));
    if (n > 2) confetti(st.sparks, 0, 0, n * 26, st.people.round[0]);
  }

  // ---- the other side ----

  private drift(who: readonly number[]) {
    const { people, sparks } = this.stage;
    people.leave(who);
    for (const i of who) {
      this.sides[i] = 0;
      const b = people.list[i]!;
      if (Math.random() < 0.6) sigh(sparks, b.x, b.z);
    }
    sfx.drift(who.length);
    this.weigh();
  }
  private async rival(e: Of<"rival">) {
    const st = this.stage, b = st.people.list[e.seat]!;
    sfx.rival();
    st.ring(b.x, b.z, scaled(RIVAL, 1.6), 1.1, 9);
    spotlight(st.sparks, b.x, b.z, [0.8, 0.45, 2.4], 0.8, 4);
    await st.wait(0.2);
    this.turn(e.who);
    await st.wait(0.16);
  }
  private async follow(e: Of<"wave">) {
    this.turn(e.who);
    sfx.beat(e.step, e.who.length, true);
    await this.stage.wait(0.1);
  }
  private turn(who: readonly number[]) {
    this.stage.people.defect(who);
    for (const i of who) {
      this.sides[i] = 2;
      const b = this.stage.people.list[i]!;
      if (Math.random() < 0.4) pop(this.stage.sparks, b.x, b.z, [0.6, 0.35, 2], 0);
    }
    this.weigh();
  }

  // ---- the end of a night ----

  /** Heads are counted: the light runs through the steps one by one. */
  private async share(e: Of<"share">) {
    const st = this.stage, steps = SHARES.filter((x) => e.share >= x.at), full = e.share === 1;
    st.view = "feast";
    this.hud.curtain(true);
    await st.wait(0.35);
    for (const [i, x] of steps.entries()) {
      sfx.share(i);
      st.ring(0, 0, hueOf(1 + i * 4), 0.9 + i * 0.2, 18);
      st.people.react("cheer", 0, 0, 40 * x.at, 1.4, x.at);
      this.hud.herald(x.name, `×${x.times}`, css(hueOf(1 + i * 4)), 1.1);
      await st.wait(0.24 + i * 0.05);
    }
    sfx.cheer(e.share);
    if (steps.length) this.hud.herald(steps.at(-1)!.name, `${Math.floor(e.share * 100)}% 的人在跟，熱度 ×${e.times.toLocaleString("zh-TW", { maximumFractionDigits: 2 })}`, full ? "#ffd76a" : css(hueOf(1 + (steps.length - 1) * 4)), full ? 2.8 : 1.8);
    this.gain(e.heat);
    if (full) {
      st.shake(0.7);
      st.punch(1);
      st.strike(1);
      for (let i = 0; i < 9; i++) void st.wait(i * 0.18).then(() => (sfx.firework(), st.rocket(hue(i * 0.9), 1.2)));
      confetti(st.sparks, 0, 0, 240, st.people.round[0]);
      for (let i = 0; i < 3; i++) void st.wait(i * 0.22).then(() => st.ring(0, 0, hue(i * 2), 1.6, 24));
      st.people.react("cheer", 0, 0, 60, 4);
      await st.wait(1.6);
    }
    await st.wait(steps.length ? 1 : 0.4);
  }
  private async dawn(e: Of<"dawn">) {
    const st = this.stage;
    sfx.dawn();
    st.people.react("cheer", 0, 0, 60, 2.4, 0.9);
    this.hud.herald("今晚成功了", `${fmt(e.heat)} 熱度`, GLORY[Math.max(0, this.tier - 1)]!.c, 1.9);
    await st.wait(1.3);
    st.people.disperse();
    await st.wait(0.6);
  }
  private async flop(e: Of<"flop">) {
    const st = this.stage;
    sfx.flop(e.flops);
    this.hud.herald("冷場了", `還差 ${fmt(e.goal - e.heat)} 熱度`, "#8fb4ff", 2);
    st.people.react("sad", 0, 0, 60, 3);
    void st.tween(0.8, (k) => ((st.chill = 0.75 * k), (st.lamps = 1 - 0.45 * k)));
    await st.wait(1.4);
    st.people.disperse();
    await st.wait(0.7);
  }
  /** The run is over: the lamps go out one after another, and somebody sweeps the square. */
  async close() {
    const st = this.stage, l = st.lamps;
    sfx.over();
    playMood("end");
    st.view = "title";
    await st.tween(1.6, (k) => (st.lamps = l * (1 - 0.7 * k)));
  }
  async triumph() {
    const st = this.stage;
    sfx.win();
    st.view = "feast";
    st.glory = 5;
    st.party = 1.1;
    this.hud.herald("整座城都在跟你", "十二個晚上，都成功了", "#ffd76a", 3.4);
    for (let i = 0; i < 16; i++) void st.wait(i * 0.2).then(() => (sfx.firework(), st.rocket(hue(i * 0.8), 1.3)));
    confetti(st.sparks, 0, 0, 300, st.people.round[0]);
    await st.wait(3);
  }

  // ---- the start of a night ----

  /** Tonight's crowd comes running, and the night is given its name. */
  async open(s: State) {
    const st = this.stage, trouble = troubleOf(s);
    st.hour = Math.min(0.9, 0.1 + s.night * 0.06);
    st.show(s, true);
    this.begin(s, this.goal);
    this.hud.herald(`第 ${s.night} 晚`, trouble ? `${TROUBLES[trouble].name}：${TROUBLES[trouble].text}` : `廣場上來了 ${s.crowd.length} 個人`, trouble ? "#9fb6ff" : "#ffcf7a", trouble ? 2.4 : 1.5);
    if (trouble) sfx.trouble(trouble);
    await st.wait(0.9);
    this.hint(s);
  }
  aimFor(goal: number) {
    this.goal = goal;
  }

  // ---- asking the gods ----

  /** The blocks are put on the table. */
  ask() {
    const st = this.stage;
    st.people.list = [];
    st.view = "table";
    st.party = st.glory = 0;
    st.cups = { on: 1, at: [[-0.95, LIE, 0.35], [0.95, LIE, 0.35]], turn: [[0, 0.3, 0], [0, -0.3, 0]] };
  }
  async cast(e: Of<"cups">) {
    const st = this.stage, c = st.cups;
    if (!c) return;
    // One flat side up and one down is a yes, two up a laugh, two down a no.
    const up = e.cup === "yes" ? (Math.random() < 0.5 ? [true, false] : [false, true]) : e.cup === "laugh" ? [true, true] : [false, false];
    const from = c.at.map((p) => [...p] as P3), held = c.turn.map((t) => [...t] as P3);
    sfx.shake();
    await st.tween(0.3, (k) => [0, 1].forEach((i) => {
      const s = i ? 1 : -1;
      c.at[i] = [from[i]![0] + (s * 0.12 - from[i]![0]) * k, from[i]![1] + (2.1 - from[i]![1]) * k, from[i]![2] * (1 - k)];
      c.turn[i] = [held[i]![0] * (1 - k) + (i ? Math.PI : 0) * k, held[i]![1] * (1 - k), 0];
    }));
    await st.tween(0.65, (k) => [0, 1].forEach((i) => (c.at[i] = [(i ? 0.12 : -0.12) + Math.sin(k * 70 + i * 2) * 0.05, 2.1 + Math.abs(Math.sin(k * 26)) * 0.12, Math.cos(k * 61 + i) * 0.04])), ease.line);
    sfx.toss();
    const land = [0, 1].map((i) => ({ x: (i ? 1 : -1) * (0.85 + Math.random() * 0.4), z: 0.1 + (Math.random() - 0.5) * 0.9, yaw: (Math.random() - 0.5) * 2.4, spins: 2 + Math.floor(Math.random() * 2), down: up[i] ? 0 : Math.PI }));
    await st.tween(0.95, (k) => land.forEach((l, i) => {
      // Up, down, and two small hops before it lies still.
      const t = Math.min(1, k / 0.55), hop = k > 0.55 ? Math.abs(Math.sin(((k - 0.55) / 0.45) * Math.PI * 2)) * 0.34 * (1 - (k - 0.55) / 0.45) : 0, fly = k < 0.55 ? 2.1 + 1.1 * Math.sin(t * Math.PI) - (2.1 - LIE) * t * t : LIE + hop, roll = Math.min(1, k / 0.8), start = i ? Math.PI : 0;
      c.at[i] = [(i ? 0.12 : -0.12) + (l.x - (i ? 0.12 : -0.12)) * Math.min(1, k * 1.25), fly, l.z * Math.min(1, k * 1.25)];
      c.turn[i] = [start + (l.down - start + l.spins * Math.PI * 2) * (1 - (1 - roll) ** 2), l.yaw * roll, (1 - roll) * 0.8 * (i ? 1 : -1)];
    }), ease.line);
    c.turn = land.map((l) => [l.down, l.yaw, 0] as P3) as [P3, P3];
    sfx.cup(e.cup, e.rung);
    if (e.cup === "yes") {
      st.punch(0.6);
      for (const l of land) st.sparks.add({ look: "nova", p: [l.x, 1.2, l.z + st.altar], w: 0.5, h: 0.4, grow: 5, life: 0.7, c: [2.4, 1.6, 0.5] });
      spray(st.sparks, 0, st.altar, [2.2, 1.4, 0.4], 500 * e.rung, 0.6 + e.rung * 0.1);
    } else if (e.cup === "no") {
      st.shake(0.5);
      st.strike(0.6);
      void st.tween(0.3, (k) => (st.chill = 0.8 * k));
    }
    await st.wait(0.35);
  }
  async blessed(rung: number) {
    const st = this.stage;
    sfx.blessed(rung);
    for (let i = 0; i < 3 + rung * 2; i++) void st.wait(i * 0.1).then(() => spotlight(st.sparks, (Math.random() - 0.5) * 6, st.altar + (Math.random() - 0.5) * 3, scaled(rgb("#ffcf6a"), 2), 1.1, 5));
    spray(st.sparks, 0, st.altar, [2.4, 1.6, 0.5], 2400, 1.2);
    await st.wait(1.3);
  }
}
