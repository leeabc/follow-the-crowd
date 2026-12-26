/** Acts out what the rules decided, one event after another, with picture and sound in step with the music. */
import { grid, playMood, setCrowd, sfx } from "./audio.ts";
import { GLORY, gloryOf, GODS, LAWS, LEGS, MOVES, STAY, TROUBLES } from "./content.ts";
import type { LawId, MoveId } from "./content.ts";
import { rgb } from "@leeabc/engine/math";
import type { P3 } from "@leeabc/engine/math";
import { cells, clone, crewOf, feverAt, parOf, shrineOf, square, troubleOf, turnout } from "./rules.ts";
import type { Event, State, Why } from "./rules.ts";
import { ACTS, GOLD, impact } from "./view/acts.ts";
import { fmt, nightName } from "./view/hud.ts";
import type { Hud } from "./view/hud.ts";
import { arc, confetti, hue, pillar, pop, scaled, sigh, skyLantern, spray, tie } from "./view/magic.ts";
import { hueOf, RIVAL } from "./view/people.ts";
import { ease } from "./view/stage.ts";
import type { Stage } from "./view/stage.ts";

type Of<T extends Event["t"]> = Extract<Event, { t: T }>;
const css = (c: P3) => `rgb(${c.map((v) => Math.round(255 * Math.min(1, v) ** (1 / 2.2))).join(" ")})`;
/** Sixteenths of the music between one beat and the next, by how long the chain is and how many of its beats are this act's own: every act starts out so that everybody can follow, and then takes off. */
const stride = (n: number, own: number) => (own < 3 ? 4 : own < 6 ? 3 : n < 16 ? 2 : n < 40 ? 1 : 0.5);
/** What a factor is called when the crowd is counted. */
const REASONS: Record<Exclude<Why, LawId>, string> = { press: "記者", boss: "收服對手", lantern: "天燈", all: "全場一起跳", early: "提早滿場", luck: "神明保佑" };
const reason = (why: Why) => (why in REASONS ? REASONS[why as keyof typeof REASONS] : LAWS[why as LawId].name);
/** Half as thick as a wooden block is: how high its middle lies, whichever side is down. */
const LIE = 0.155;

export class Director {
  /** Tonight as far as it has been shown: the rules are always a whole act ahead of the picture. */
  private seen!: State;
  private heat = 0;
  /** Heat of a good night. */
  private par = 1;
  /** The act that is being shown, and when its next beat is due. */
  private move: MoveId = "stomp";
  private due = 0;
  /** Counts performances. One that is no longer the latest leaves the stage. */
  private turnOf = 0;

  constructor(private stage: Stage, private hud: Hud) {}

  /** Takes up the count where a night stands. */
  begin(s: State) {
    const st = this.stage;
    this.note(s);
    this.heat = s.heat;
    this.par = parOf(s);
    this.shine();
    st.trouble = troubleOf(s);
    st.lamps = 1;
    st.chill = 0;
    st.view = "play";
    this.hud.curtain(false);
    this.hud.gauge(0, this.par);
    this.hud.gauge(this.heat, this.par);
    this.count();
    this.weigh();
  }
  /** Remembers who stands where before anything happens to them. */
  note(s: State) {
    this.seen = clone(s);
  }
  /** How splendid the night is: as hot as it has become, and never dull while it boils. */
  private shine() {
    const { seen, stage: st } = this;
    st.people.boil = (seen.flow?.chain ?? seen.chain) >= feverAt(seen);
    st.glory = Math.max(gloryOf(this.heat, this.par), st.people.boil ? 2 : 0);
  }

  /** Lights the cells at everybody's feet. A light flies there from whoever has just begun to dance beside them. */
  private count(from: readonly number[] = []) {
    const { seen, stage: { people, sparks } } = this, q = square(seen), near = new Set(from);
    let filled = 0, flying = 0;
    people.list.forEach((b, i) => {
      const p = seen.crowd[i];
      if (!p || p.act === 1 || p.kind === "guard") return;
      const { need, have } = cells(seen, i);
      if (have > b.have || need < b.need) (b.lit = 0), filled++;
      if (have > b.have && flying < 70) for (const j of q.near[i]!) if (near.has(j) && flying++ < 70) {
        const a = people.list[j]!;
        arc(sparks, [a.x, 1.1, a.z], [b.x, 0.1, b.z], scaled(a.hue, 0.8), 0.2, 0.5, 0.13);
      }
      b.need = need;
      b.have = have;
    });
    if (filled && from.length) sfx.fill();
  }
  /** Tells music, panels and lamps how the crowd is divided. */
  private weigh() {
    const { mine, all, line } = turnout(this.seen), rival = this.seen.crowd.filter((p) => p.act === 2).length;
    setCrowd(mine / all, rival / all);
    this.hud.crowd(mine, rival, all, line);
    this.stage.party = mine / all;
  }
  /** These have begun to dance. */
  private join(who: readonly number[], beat: number) {
    for (const i of who) this.seen.crowd[i]!.act = 1;
    this.stage.people.join(who, this.move, beat);
    this.weigh();
    this.count(who);
  }

  /** Breaks off whatever is being performed: another crowd is coming. */
  halt() {
    const st = this.stage;
    this.turnOf++;
    this.resume();
    st.lent.clear();
    st.people.double = null;
    st.people.post.free = true;
    st.bend(null);
    this.hud.settle();
  }
  /** `s` is the state after all of it happened. */
  async play(events: Event[], s: State) {
    const me = ++this.turnOf, st = this.stage;
    for (const [i, e] of events.entries()) {
      if (me !== this.turnOf) return;
      switch (e.t) {
        case "move": await this.act(e, events[i + 1]); break;
        // The first beat of an act belongs to the act itself.
        case "wave": if (events[i - 1]?.t !== "move") await (e.act === 1 ? this.beat(e, events[i - 1]?.t === "push") : this.follow(e)); break;
        case "boost": await this.boost(e); break;
        case "capture": await this.capture(e); break;
        case "stall": await this.stall(e); break;
        case "push": await this.shove(e); break;
        case "fever": await this.fever(); break;
        case "score": await this.score(e); break;
        case "pass": await this.pass(events[i + 1]?.t === "dawn", s.turns); break;
        case "drift": this.drift(e.who); await st.wait(0.3); break;
        case "rival": await this.rival(e); break;
        case "dawn": await this.dawn(e); break;
        case "flop": await this.flop(e); break;
        case "travel": await this.depart(); break;
      }
    }
    if (me !== this.turnOf || s.phase === "push") return;
    this.note(s);
    this.count();
  }

  // ---- an act and its chain ----

  private async act(e: Of<"move">, next: Event | undefined) {
    const me = this.turnOf, st = this.stage, { people } = st, fresh = new Set(next?.t === "wave" ? next.who : []);
    this.move = e.move;
    this.seen.flow = { move: e.move, chain: this.seen.chain, from: this.seen.chain, since: 0, pushed: false, moved: 0, captured: 0, swayed: {} };
    people.hint = null;
    this.hud.cry(MOVES[e.move].name);
    let warm = false;
    // The square holds its breath, and grows a little darker around him.
    void st.tween(0.16, (k) => (st.hush = Math.max(st.hush, 0.4 * k)));
    await ACTS[e.move]({
      st, who: e.who, spots: e.spots, warmed: e.warmed,
      hit: (seats, power, x, z) => {
        if (me !== this.turnOf || !seats.length) return;
        const now = seats.filter((i) => fresh.delete(i));
        people.launch(seats, x, z, power);
        sfx.launch(seats.length);
        for (const i of now) pop(st.sparks, people.list[i]!.x, people.list[i]!.z, hueOf(1), 1);
        this.join(now, 1);
      },
      warm: () => {
        if (warm || me !== this.turnOf) return;
        warm = true;
        for (const i of e.warmed) this.seen.crowd[i]!.warm++;
        this.count();
      },
    });
    if (me !== this.turnOf) return;
    void st.tween(0.35, (k) => (st.hush = Math.min(st.hush, 0.4 * (1 - k))));
    if (next?.t === "wave") {
      if (fresh.size) {
        // Whom no blow has reached 月老 has on a thread.
        if (this.seen.god === "yue") for (const i of fresh) tie(st.sparks, people.prince, people.list[i]!, [2.4, 0.3, 0.7]);
        this.join([...fresh], 1);
      }
      this.seen.flow.chain = next.beat;
      this.tell(next.beat, next.crew);
      sfx.beat(next.beat, next.who.length, false);
      this.specials(next.who);
      this.heed(next.warmed);
    }
    st.bend(null);
    // The next beat falls on a beat of the music.
    const { step, wait } = grid();
    this.due = st.time + ((wait + step) % (step * 2)) + step;
  }
  /** One beat of the chain: everyone whose cells are full gives in, with their sound and their light. */
  private async beat(e: Of<"wave">, pushed: boolean) {
    const me = this.turnOf, st = this.stage, { people, sparks } = st, many = e.who.length, n = e.beat, c = hueOf(n);
    if (!pushed && this.due > st.time) await st.wait(this.due - st.time);
    if (me !== this.turnOf) return;
    this.due = Math.max(this.due, st.time) + stride(n, n - this.seen.flow!.from) * grid().step;
    let x = 0, z = 0;
    for (const i of e.who) {
      const b = people.list[i]!;
      x += b.x / many;
      z += b.z / many;
    }
    if (!pushed) people.launch(e.who, x, z, Math.min(1.15, 0.42 + n * 0.02));
    for (const i of e.who) {
      const b = people.list[i]!, mate = this.seen.crowd[i]!.mate;
      if (many < 16 || Math.random() < 16 / many) pop(sparks, b.x, b.z, c, many < 7 ? 1 : 0);
      if (this.move === "lantern" && Math.random() < 0.5) skyLantern(sparks, b.x, b.z);
      if (mate >= 0 && this.seen.crowd[mate]!.act === 1 && !e.who.includes(mate)) {
        tie(sparks, people.list[mate]!, b, [2.4, 0.4, 0.8]);
        people.think(b, "heart", 1.3);
      }
    }
    this.seen.flow!.chain = n;
    this.join(e.who, n);
    this.heed(e.warmed);
    st.ring(x, z, c, 0.55 + Math.min(0.7, many * 0.05), 11 + Math.min(9, n * 0.5));
    if (many > 3) spray(sparks, x, z, c, Math.min(1500, many * 70), 0.8 + Math.min(0.6, n * 0.03));
    this.tell(n, e.crew);
    sfx.beat(n, many, false);
    st.shake(Math.min(0.3, 0.05 + many * 0.012));
    st.punch(Math.min(0.6, 0.1 + n * 0.025));
    this.specials(e.who);
    if (n % 5) return;
    sfx.milestone(n);
    st.strike(0.16 + Math.min(0.4, n * 0.015));
    st.shock(x, z, 0.3 + Math.min(0.5, n * 0.02));
    st.shake(0.25);
    for (let i = 0; i < Math.min(5, n / 5); i++) void st.wait(i * 0.12).then(() => (sfx.firework(), st.rocket(hue(n + i * 1.4), 0.9 + n * 0.015)));
    confetti(sparks, x, z, 10 + n * 2, 3);
  }
  /** How long the chain is by now, and how far from boiling. */
  private tell(chain: number, crew: number) {
    this.hud.count(chain, crew, css(hueOf(chain)));
    this.hud.simmer(chain, feverAt(this.seen));
  }
  /** The square boils: a light goes on at everybody's feet, and there is no holding them back. */
  private async fever() {
    const me = this.turnOf, st = this.stage, { people, sparks } = st;
    this.shine();
    sfx.ascend(4);
    sfx.cheer(1);
    this.hud.herald("沸騰！", "每個人都少等 1 個", "#ff8a3a", 1.9);
    st.freeze(0.08);
    st.punch(1);
    st.shake(0.5);
    st.strike(0.35);
    st.slow = 0.35;
    for (let i = 0; i < 3; i++) void st.wait(i * 0.05).then(() => st.ring(0, 0, [2.6, 0.8 + i * 0.3, 0.2], 0.85, 26));
    this.count();
    for (const b of people.list) if (b.act !== 1) (b.lit = 0), Math.random() < 0.3 && people.think(b, "alarm");
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * 6.283, k = Math.sqrt(Math.random());
      pillar(sparks, Math.cos(a) * st.people.round[0] * k, Math.sin(a) * st.people.round[1] * k, [2.6, 0.8, 0.16], 0.7 + Math.random() * 0.6, 4 + Math.random() * 3);
    }
    await st.wait(0.34);
    if (me !== this.turnOf) return;
    st.slow = 1;
    await st.wait(0.3);
    this.due = st.time;
  }
  /** Some have to wait for one neighbour fewer from now on. */
  private heed(warmed: readonly number[]) {
    if (!warmed.length) return;
    for (const i of warmed) this.seen.crowd[i]!.warm++;
    this.count();
  }
  private specials(who: readonly number[]) {
    const { people, sparks } = this.stage;
    for (const i of who) {
      const b = people.list[i]!;
      switch (this.seen.crowd[i]!.kind) {
        case "press":
          sfx.press();
          sparks.add({ look: "flare", p: [b.x, 1.1, b.z], w: 4.4, h: 4.4, life: 0.34, c: [2.6, 2.8, 3.2] });
          break;
        case "band":
          sfx.band();
          for (let k = 0; k < 4; k++) people.think({ x: b.x + (k - 1.5) * 0.5, z: b.z, size: b.size }, "note", 1.3);
          this.stage.ring(b.x, b.z, [2, 0.9, 0.2], 0.9, 6);
          break;
        case "star":
          sfx.star();
          people.think(b, "star", 1.8);
          pillar(sparks, b.x, b.z, [2.4, 0.6, 1.6], 1.1, 5);
      }
    }
  }
  /** Beats that come on top. */
  private async boost(e: Of<"boost">) {
    const st = this.stage, flow = this.seen.flow!;
    flow.chain = e.chain;
    this.hud.word(e.seat, `${reason(e.why)}　連鎖 +${e.by}`, "good", 1.2);
    this.tell(e.chain, crewOf(this.seen));
    sfx.milestone(e.chain);
    st.punch(0.3);
    this.count();
    await st.wait(0.22);
    this.due = Math.max(this.due, st.time);
  }
  /** The rival comes over. Everything holds its breath, and then his people look about them. */
  private async capture(e: Of<"capture">) {
    const st = this.stage, { people, sparks } = st, b = people.list[e.seat]!;
    impact(st, b.x, b.z, 1.3, [1.3, 0.7, 2.8]);
    st.ring(b.x, b.z, GOLD, 1.8, 14);
    pillar(sparks, b.x, b.z, [1.3, 0.8, 2.8], 1.5, 8);
    spray(sparks, b.x, b.z, [1.2, 0.7, 2.6], 2600, 1.6);
    sfx.capture();
    this.seen.crowd[e.seat]!.boss = false;
    for (const i of e.lost) Object.assign(this.seen.crowd[i]!, { act: 0, warm: this.seen.crowd[i]!.warm + 1 });
    people.leave(e.lost);
    for (const i of e.lost.slice(0, 12)) people.think(people.list[i]!, "alarm");
    this.hud.herald("收服對手", "他的人都不知道該跟誰了", "#b79bff", 1.7);
    this.weigh();
    this.count();
    st.slow = 0.4;
    await st.wait(0.42);
    st.slow = 1;
    await st.wait(0.2);
    this.due = st.time;
  }

  // ---- a push ----

  /** The chain is about to break. Time all but stops, and whoever lacks but one stands in the light. */
  private async stall(e: Of<"stall">) {
    const st = this.stage;
    await st.wait(0.25);
    sfx.stall();
    st.people.asked = new Set(e.who);
    st.slow = 0.35;
    st.hush = 0.55;
    for (const i of e.who) pillar(st.sparks, st.people.list[i]!.x, st.people.list[i]!.z, [0.7, 0.42, 0.1], 0.45, 3);
  }
  /** Lets time go on. */
  resume() {
    const st = this.stage;
    if (!st.people.asked) return;
    st.people.asked = st.people.hint = null;
    st.slow = 1;
    st.hush = 0;
    sfx.unstall();
  }
  /** The Prince swoops down and gives somebody a kick in the right direction. */
  private async shove(e: Of<"push">) {
    const st = this.stage, { people, sparks } = st, b = people.list[e.seat]!, p = people.prince, { x, y, z } = p;
    this.resume();
    people.post.free = false;
    p.dance = "tuck";
    await st.tween(0.15, (k) => ((p.x = x + (b.x - 0.7 - x) * k), (p.z = z + (b.z - 0.2 - z) * k), (p.y = y + (0.5 - y) * k), (p.flip = -6.283 * k)), ease.in);
    p.flip = 0;
    p.dance = "slam";
    sfx.shove();
    st.freeze(0.07);
    st.punch(0.9);
    st.shake(0.45);
    st.shock(b.x, b.z, 0.5);
    st.ring(b.x, b.z, [2.6, 1.6, 0.5], 1.4, 14);
    sparks.add({ look: "nova", p: [b.x, 0.8, b.z], w: 0.5, h: 0.5, grow: 7, life: 0.4, c: [2.6, 1.6, 0.5] });
    people.launch([e.seat], b.x - 0.7, b.z - 0.1, 1.9);
    this.hud.word(e.seat, "推！", "move", 0.8);
    void st.wait(0.22).then(() => Object.assign(people.post, { x: b.hx, z: b.hz, free: true }));
  }

  // ---- counting the crowd ----

  /** Two numbers run into each other. */
  private async score(e: Of<"score">) {
    const me = this.turnOf, st = this.stage, { hud } = this, k = Math.min(1, e.heat / this.par);
    this.resume();
    if (!e.heat) return hud.settle();
    if (e.full) await this.full();
    else await st.wait(0.35);
    if (me !== this.turnOf) return;
    const sum = hud.sum(e.crew, e.chain, css(hueOf(e.chain)));
    sum.show("a");
    sfx.tallyA();
    st.punch(0.2);
    await st.wait(0.24);
    sum.show("b");
    sfx.tallyB();
    st.punch(0.25);
    await st.wait(0.3);
    for (const x of e.times) {
      sum.factor(`${reason(x.why)} ×${x.by.toLocaleString("zh-TW", { maximumFractionDigits: 2 })}`);
      sfx.milestone(5);
      st.punch(0.3);
      await st.wait(0.24);
    }
    sum.smash(fmt(e.heat));
    sfx.smash(k);
    st.freeze(0.05);
    st.punch(0.5 + k);
    st.shake(0.25 + 0.55 * k);
    st.strike(0.12 + 0.3 * k);
    st.ring(0, 0, hueOf(e.chain), 1 + k, 20);
    await st.wait(0.55 + 0.3 * k);
    await sum.bank();
    sfx.bank();
    this.heat += e.heat;
    this.shine();
    hud.gauge(this.heat, this.par);
    hud.settle();
    await st.wait(0.25);
    this.seen.chain = this.seen.flow!.chain;
    this.seen.flow = null;
  }
  /** Eight in ten dance, and the night is won. Whoever got everybody at once has been told already. */
  private async pass(over: boolean, left: number) {
    const st = this.stage;
    this.hud.won(true);
    if (over) return;
    sfx.goal();
    this.hud.herald("過關！", `還有 ${left} 招，盡情跳`, "#ffd76a", 1.9);
    for (let i = 0; i < 5; i++) void st.wait(i * 0.14).then(() => (sfx.firework(), st.rocket(hue(i * 1.3), 1.05)));
    confetti(st.sparks, 0, 0, 120, st.people.round[0]);
    await st.wait(1.3);
  }
  /** Not one of them is left standing. */
  private async full() {
    const st = this.stage, { hud } = this;
    hud.settle();
    hud.curtain(true);
    sfx.full();
    st.freeze(0.1);
    st.shake(0.9);
    st.punch(1.2);
    st.strike(1);
    st.view = "feast";
    hud.herald("全場一起跳", "一個都沒漏掉", "#ffd76a", 2.4);
    for (let i = 0; i < 10; i++) void st.wait(i * 0.16).then(() => (sfx.firework(), st.rocket(hue(i * 0.9), 1.25)));
    for (let i = 0; i < 4; i++) void st.wait(i * 0.2).then(() => st.ring(0, 0, hue(i * 2), 1.7, 24));
    confetti(st.sparks, 0, 0, 260, st.people.round[0]);
    await st.wait(2.3);
  }

  // ---- the other side ----

  private drift(who: readonly number[]) {
    const { people, sparks } = this.stage;
    people.leave(who);
    for (const i of who) {
      this.seen.crowd[i]!.act = 0;
      const b = people.list[i]!;
      if (Math.random() < 0.6) sigh(sparks, b.x, b.z);
    }
    sfx.drift(who.length);
    this.weigh();
    this.count();
  }
  private async rival(e: Of<"rival">) {
    const st = this.stage, b = st.people.list[e.seat]!;
    if (!e.who.length) return;
    sfx.rival();
    st.punch(0.3);
    st.shake(0.2);
    st.ring(b.x, b.z, scaled(RIVAL, 1.6), 1.3, 9);
    pillar(st.sparks, b.x, b.z, [0.8, 0.45, 2.4], 0.9, 4);
    this.hud.word(e.seat, "搶人！", "bad", 0.9);
    for (const i of e.who.slice(0, 12)) arc(st.sparks, [b.x, 2, b.z], [st.people.list[i]!.x, 0.8, st.people.list[i]!.z], [0.9, 0.5, 2.6], 0.26, 1.2, 0.26);
    await st.wait(0.26);
    this.turn(e.who);
    await st.wait(0.16);
  }
  private async follow(e: Of<"wave">) {
    this.turn(e.who);
    sfx.beat(e.beat, e.who.length, true);
    await this.stage.wait(0.12);
  }
  private turn(who: readonly number[]) {
    this.stage.people.defect(who);
    for (const i of who) {
      this.seen.crowd[i]!.act = 2;
      const b = this.stage.people.list[i]!;
      this.stage.people.bump(b, 0.3);
      if (Math.random() < 0.5) pop(this.stage.sparks, b.x, b.z, [0.6, 0.35, 2], 0);
    }
    this.weigh();
    this.count();
  }

  // ---- the end of a night ----

  /** The night is won: whoever still stood about cannot help it any more, and the whole square goes off together. */
  private async dawn(e: Of<"dawn">) {
    const st = this.stage, { people } = st, { tier } = e, { name, c } = GLORY[tier - 1] ?? { name: "過關", c: "#ffd76a" }, rest = people.list.flatMap((b, i) => (b.act !== 1 && b.kind !== "guard" && b.who !== "boss" ? [i] : []));
    this.hud.curtain(true);
    this.hud.won(true);
    st.view = "feast";
    if (tier > 1) sfx.ascend(tier);
    else sfx.goal();
    sfx.cheer(0.6 + tier * 0.1);
    for (const i of rest) void st.wait(Math.hypot(people.list[i]!.x, people.list[i]!.z) * 0.05).then(() => (people.join([i], "rockets", 3 + (i % 9)), people.launch([i], 0, 0, 0.8)));
    void st.tween(0.8, (k) => (st.party = Math.max(st.party, k)));
    this.hud.herald(name, [tier > 4 ? "可以拿三樣" : tier > 2 ? "可以拿兩樣" : tier ? "多一樣可以選" : "", e.spare ? `明晚多推 ${e.spare} 次` : ""].filter(Boolean).join("　"), c, 2.4);
    for (let i = 0; i < 3 + tier * 2; i++) void st.wait(0.1 + i * 0.2).then(() => (sfx.firework(), st.rocket(i % 2 || tier < 4 ? st.gloryColour(tier) : hue(i * 1.7), 0.9 + tier * 0.1)));
    confetti(st.sparks, 0, 0, 60 + tier * 40, people.round[0]);
    await st.wait(2.5);
    sfx.dawn();
    people.disperse();
    await st.wait(0.7);
  }
  private async flop(e: Of<"flop">) {
    const st = this.stage;
    sfx.flop(Math.max(1, e.flops));
    this.hud.curtain(true);
    this.hud.herald("冷場了", `還差 ${e.short} 個人`, "#8fb4ff", 2);
    st.people.react("sad", 0, 0, 60, 3);
    void st.tween(0.8, (k) => ((st.chill = 0.75 * k), (st.lamps = 1 - 0.45 * k)));
    await st.wait(1.4);
    st.people.disperse();
    await st.wait(0.7);
  }
  /** 起駕: three salutes, and everybody who came sets out behind the god for the next temple. */
  private async depart() {
    const st = this.stage;
    sfx.depart();
    st.view = "feast";
    this.hud.curtain(true);
    this.hud.herald("起駕！", "鑼鼓開路，往下一間廟走", "#ffcf6a", 3.4);
    for (let i = 0; i < 3; i++) void st.wait(0.1 + i * 0.35).then(() => (st.shake(0.3), st.strike(0.2), pillar(st.sparks, (i - 1) * 4, -st.people.round[1] - 2, GOLD, 1.2, 7)));
    for (let i = 0; i < 8; i++) void st.wait(0.8 + i * 0.22).then(() => (sfx.firework(), st.rocket(hue(i * 0.9), 1.1)));
    await st.wait(0.7);
    await st.depart();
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
    st.party = 1;
    this.hud.herald("整座城都在跳", "十二個晚上，都成功了", "#ffd76a", 3.4);
    for (let i = 0; i < 16; i++) void st.wait(i * 0.2).then(() => (sfx.firework(), st.rocket(hue(i * 0.8), 1.3)));
    confetti(st.sparks, 0, 0, 300, st.people.round[0]);
    await st.wait(3);
  }

  // ---- the start of a night ----

  /** Tonight's crowd comes running, and the night says what it wants. */
  async open(s: State) {
    const st = this.stage, trouble = troubleOf(s), here = GODS[shrineOf(s)], fresh = s.tour ? s.tour.leg === 0 : (s.night - 1) % STAY === 0, great = s.tour?.leg === LEGS - 1, goal = `${s.turns} 招內，讓 ${turnout(s).line} 個人跳起來`;
    st.hour = s.tour ? 0.12 + s.tour.leg * 0.24 : Math.min(0.9, 0.1 + s.night * 0.06);
    st.show(s, true);
    this.begin(s);
    this.hud.herald(fresh ? `${here.temple}` : great ? "大醮！" : nightName(s), trouble ? `${TROUBLES[trouble].name}：${TROUBLES[trouble].text}` : fresh ? `${here.folk}。${goal}` : goal, trouble ? "#9fb6ff" : fresh ? here.c : "#ffcf7a", trouble || fresh ? 2.4 : 1.8);
    if (trouble) sfx.trouble(trouble);
    await st.wait(1);
  }
  /** Points out everybody of a kind. */
  point(who: readonly number[]) {
    const { people, sparks } = this.stage;
    for (const i of who) {
      const b = people.list[i]!;
      pillar(sparks, b.hx, b.hz, [2.2, 1.5, 0.6], 2.2, 5);
      people.launch([i], b.hx, b.hz + 0.1, 0.7);
    }
  }

  // ---- asking the gods ----

  /** The blocks are put on the table. */
  ask() {
    const st = this.stage;
    st.people.list = [];
    st.people.post.seen = false;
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
    for (let i = 0; i < 3 + rung * 2; i++) void st.wait(i * 0.1).then(() => pillar(st.sparks, (Math.random() - 0.5) * 6, st.altar + (Math.random() - 0.5) * 3, scaled(rgb("#ffcf6a"), 2), 1.1, 5));
    spray(st.sparks, 0, st.altar, [2.4, 1.6, 0.5], 2400, 1.2);
    await st.wait(1.3);
  }
}
