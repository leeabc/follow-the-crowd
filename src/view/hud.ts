/** Everything written over the picture: the night, who dances and how many have to, the chain, the acts, and words that hang over the square. */
import { FLOPS, GLORY, gloryOf, GODS, LAWS, LEGS, MOVES, PASS, TROUBLE_EVERY, TROUBLES } from "../content.ts";
import type { GodId, LawId, MoveId } from "../content.ts";
import type { Who } from "../gfx/models/people.ts";
import { feverAt, parOf, shrineOf, troubleOf } from "../rules.ts";
import type { State } from "../rules.ts";
import { diagram, ICON } from "./icons.ts";
import type { Stage } from "./stage.ts";

export const $ = <T extends HTMLElement = HTMLElement>(q: string, from: ParentNode = document) => from.querySelector<T>(q)!;
/** Long numbers in the way they are said here: ten thousands and hundreds of millions. */
export function fmt(n: number): string {
  for (const [size, name] of [[1e16, "京"], [1e12, "兆"], [1e8, "億"], [1e4, "萬"]] as const) if (n >= size * 10) return `${(n / size).toLocaleString("zh-TW", { maximumFractionDigits: n >= size * 100 ? 0 : 1 })}${name}`;
  return Math.round(n).toLocaleString("zh-TW");
}

/** What a night is called: by its number in a run, by temple and number on a procession, where the last one at a temple is the great one. */
export const nightName = (s: State, on = 0) => (s.tour ? (s.tour.leg + on === LEGS - 1 ? "大醮" : `第 ${s.tour.leg + on + 1} 晚`) : `第 ${s.night + on} 晚`);
interface Tag { el: HTMLElement; x: number; y: number; z: number; born: number; life: number }

export class Hud {
  private board = $("#board");
  private cards = $("#cards");
  private float = $("#float");
  private bubble = $("#bubble");
  private chain = $("#chain");
  private tags: Tag[] = [];
  private shown = { now: 0, target: 0, par: 1, mine: 0, rival: 0, boil: 0, atMine: 0, atRival: 0, atBoil: 0 };
  private written = "";
  /** Step of splendour the gauge stands on. */
  private step = 0;
  private anchor: number | null = null;
  /** Who is lit up for somebody who learns. */
  private beacon: number | null = null;
  private clock = 0;

  constructor(private stage: Stage) {
    $("#flops").innerHTML = Array.from({ length: FLOPS }, () => `<i>${ICON.cold}</i>`).join("");
    $("#menu").innerHTML = ICON.gear;
    $("#folk").innerHTML = ICON.people;
    $("#stars").innerHTML = GLORY.map(({ c }) => `<u style="--c:${c}"></u>`).join("");
    this.board.style.setProperty("--at", `${PASS * 100}%`);
  }

  /** Redraws the panels from the state. */
  sync(s: State, held: number | null) {
    const trouble = troubleOf(s), next = Math.ceil((s.night + 1) / TROUBLE_EVERY) * TROUBLE_EVERY, coming = s.tour ? null : troubleOf(s, next);
    $("#night").innerHTML = s.tour ? `${GODS[shrineOf(s)].temple}<small>${nightName(s)}</small>` : nightName(s);
    $("#flops").hidden = !!s.tour;
    $("#trouble").innerHTML = trouble ? `<b>${TROUBLES[trouble].name}</b>${TROUBLES[trouble].text}` : coming && next - s.night <= 2 ? `第 ${next} 晚<b>${TROUBLES[coming].name}</b>${TROUBLES[coming].text}` : "";
    $("#trouble").classList.toggle("now", !!trouble);
    this.flops(s.flops);
    $("#laws").innerHTML = (s.luck > 1 ? `<li class="luck"><b>神明保佑</b><i>×${s.luck.toLocaleString("zh-TW", { maximumFractionDigits: 1 })}</i><span>所有熱度都乘上</span></li>` : "") +
      (Object.entries(s.laws) as [LawId, number][]).filter(([id, n]) => n && id !== "cheer").map(([id, n]) => `<li title="${LAWS[id].text}"><b>${LAWS[id].name}</b>${n > 1 ? `<i>×${n}</i>` : ""}<span>${LAWS[id].text}</span></li>`).join("");
    this.shown.par = parOf(s);
    this.simmer(s.chain, feverAt(s));
    this.won(s.passed);
    this.cards.innerHTML = s.hand.map((id, i) => `<button class="card${held === i ? " held" : ""}" data-i="${i}"><span class="art"><canvas data-who="${id}"></canvas>${diagram(id)}</span><span class="what"><b>${MOVES[id].name}</b><small>${MOVES[id].text}</small></span></button>`).join("");
    this.pictures(this.cards);
    this.left(s.turns, s.pushes);
  }
  /** Acts tonight still has, and how often somebody may be pushed. */
  left(turns: number, pushes: number) {
    $("#turns").innerHTML = `<small>還有 <b>${turns}</b> 招</small>`;
    $("#pushes").innerHTML = pushes ? `${ICON.push}<small>推一把 <b>${pushes}</b></small>` : "";
  }
  flops(n: number) {
    [...$("#flops").children].forEach((e, i) => e.classList.toggle("on", i < n));
    $("#flops").setAttribute("aria-label", `冷場 ${n} 次，第 ${FLOPS} 次就結束`);
  }
  /** Puts the moves away while the night is being counted. */
  curtain(down: boolean) {
    document.body.classList.toggle("feast", down);
  }
  hold(i: number | null) {
    [...this.cards.children].forEach((e, j) => e.classList.toggle("held", i === j));
  }
  /** Fills in portraits as soon as they are painted. Where there are many of a kind, one after another comes to the window. */
  pictures(from: ParentNode) {
    for (const c of from.querySelectorAll<HTMLCanvasElement>("canvas[data-who]")) void this.sitters(c, c.dataset.who as Who | MoveId | `god ${GodId}`);
  }
  private async sitters(c: HTMLCanvasElement, of: Who | MoveId | `god ${GodId}`) {
    const g = c.getContext("2d")!;
    for (let look = 0; ; look++) {
      const p = await this.stage.portrait(of, look);
      c.width = p.width;
      c.height = p.height;
      g.drawImage(p, 0, 0);
      c.classList.add("ready");
      if (!("many" in c.dataset)) return;
      if (look) c.animate([{ transform: "scale(0.9)" }, { transform: "scale(1.06)" }, { transform: "none" }], 260);
      const { promise, resolve } = Promise.withResolvers<void>();
      setTimeout(resolve, 1600 + Math.random() * 1400);
      await promise;
      if (!c.isConnected) return;
    }
  }

  // ---- heat ----

  gauge(now: number, par: number) {
    this.shown.target = now;
    this.shown.par = par;
    if (now === 0) this.shown.now = this.step = 0;
  }
  /** How many dance with you and with the rival, and how many it takes. */
  crowd(mine: number, rival: number, all: number, line: number) {
    this.shown.mine = mine / all;
    this.shown.rival = rival / all;
    $("#mine").innerHTML = `<b>${mine}</b>／${all} 人在跳`;
    if (!this.board.classList.contains("won")) $("#line").textContent = `${line} 人過關`;
  }
  /** How long the chain is, and how far from setting the square boiling. */
  simmer(chain: number, at: number) {
    const hot = chain >= at;
    this.shown.boil = Math.min(1, chain / at);
    this.board.classList.toggle("hot", hot);
    $("#fever").innerHTML = hot ? "沸騰！每人少等 1 個" : `連鎖 <b>${chain}</b>／${at} 沸騰`;
  }
  /** Whether enough of them have danced. */
  won(yes: boolean) {
    const { classList } = this.board;
    if (yes && !classList.contains("won")) this.cheer();
    classList.toggle("won", yes);
    document.body.classList.toggle("won-tonight", yes);
    if (yes) $("#line").textContent = "過關了！";
  }
  private cheer() {
    this.board.classList.remove("cheer");
    void this.board.offsetWidth;
    this.board.classList.add("cheer");
  }

  // ---- an act ----

  /** The name of an act, shouted. */
  cry(name: string) {
    const el = $("#cry");
    el.innerHTML = [...name].map((c, i) => `<b style="--i:${i}">${c}</b>`).join("");
    el.classList.remove("on");
    void el.offsetWidth;
    el.classList.add("on");
  }
  /** The count while a chain runs: how long it is, and what the crowd counts for by now. */
  count(chain: number, crew: number, c: string) {
    const el = this.chain, digit = $("b", el);
    el.classList.add("on");
    el.style.setProperty("--c", c);
    el.style.setProperty("--size", String(Math.min(1.3, 0.85 + chain * 0.01)));
    digit.textContent = String(chain);
    $("small", el).innerHTML = `人氣 ${fmt(crew)}`;
    digit.classList.toggle("beat");
    if (chain % 5) return;
    el.classList.remove("mile");
    void el.offsetWidth;
    el.classList.add("mile");
  }
  settle() {
    this.chain.classList.remove("on", "mile");
  }
  /** What the act was worth: the crowd from one side, the chain from the other, and what comes of it when they meet. */
  sum(crew: number, chain: number, c: string) {
    const el = $("#sum");
    this.settle();
    el.className = "";
    el.style.cssText = `--c:${c}`;
    el.innerHTML = `<div class="pair"><p class="a"><small>人氣</small><b>${fmt(crew)}</b></p><i>×</i><p class="b"><small>連鎖</small><b>${chain}</b></p></div><div class="factors"></div><strong></strong>`;
    return {
      show: (side: "a" | "b") => el.classList.add(side),
      factor: (text: string) => $(".factors", el).insertAdjacentHTML("beforeend", `<span>${text}</span>`),
      smash: (heat: string) => {
        $("strong", el).innerHTML = `+${heat}<small>熱度</small>`;
        el.classList.add("smash");
      },
      /** The heat flies to where it is kept. */
      bank: async () => {
        const from = $("strong", el).getBoundingClientRect(), to = $("#now").getBoundingClientRect();
        await $("strong", el).animate([{ transform: "none", opacity: 1 }, { transform: `translate(${to.x + to.width / 2 - from.x - from.width / 2}px, ${to.y + to.height / 2 - from.y - from.height / 2}px) scale(0.3)`, opacity: 0.7 }], { duration: 300 / this.stage.speed, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" }).finished;
        el.className = "";
        el.innerHTML = "";
      },
    };
  }

  // ---- words ----

  /** A great word over the middle of the picture, and what it means under it. */
  herald(title: string, text: string, c: string, life: number) {
    const el = document.createElement("div");
    el.id = "herald";
    el.style.cssText = `--c: ${c}; --life: ${life}s`;
    el.innerHTML = `<b>${title}</b>${text ? `<span>${text}</span>` : ""}`;
    el.addEventListener("animationend", (e) => e.target === el && el.remove());
    document.querySelector("#herald")?.remove();
    document.body.append(el);
  }
  word(seat: number, text: string, look: string, life = 1.3) {
    const b = this.stage.people.list[seat];
    if (!b) return;
    const el = document.createElement("div");
    el.className = `word ${look}`;
    el.innerHTML = `<b>${text}</b>`;
    this.float.append(el);
    this.tags.push({ el, x: b.x, y: 1.9, z: b.z, born: this.clock, life });
  }
  /** A note tied to somebody. */
  note(html: string | null, seat: number | null = null) {
    this.anchor = html ? seat : null;
    this.bubble.classList.toggle("on", !!html);
    if (html && this.bubble.innerHTML !== html) this.bubble.innerHTML = html;
  }
  /** Somebody at your side says what to do, and lights up the one thing it takes. `card` is a place in the hand. */
  coach(o: { i: number; n: number; title: string; text: string; wants: "seat" | "card" | "rest"; card: number; seat: number | null } | null) {
    const el = $("#coach");
    this.beacon = o?.seat ?? null;
    $("#beacon").hidden = this.beacon === null;
    el.hidden = !o;
    document.body.dataset.lesson = o?.wants ?? "";
    [...this.cards.children].forEach((e, i) => e.classList.toggle("wanted", i === o?.card));
    if (o) el.innerHTML = `<div><b>${o.title}</b><span class="steps" aria-label="第 ${o.i + 1} 步，共 ${o.n} 步">${Array.from({ length: o.n }, (_, i) => `<i class="${i < o.i ? "done" : i === o.i ? "now" : ""}"></i>`).join("")}</span></div><p>${o.text}</p><button>跳過教學</button>`;
  }
  /** That was something else than what was asked for. */
  nudge() {
    $("#coach").animate([{ translate: "0" }, { translate: "-0.6rem" }, { translate: "0.6rem" }, { translate: "-0.3rem" }, { translate: "0" }], 320);
  }
  /** While what was asked for takes its course, the same voice says what there is to see. */
  watch(text: string | null) {
    this.beacon = null;
    $("#beacon").hidden = true;
    document.body.dataset.lesson = "watch";
    if (text) $("#coach p").textContent = text;
    else $("#coach").hidden = true;
  }
  say(text: string | null) {
    const el = $("#say");
    el.classList.toggle("on", !!text);
    if (text) el.textContent = text;
  }

  /** Runs every frame: whatever hangs over the square follows the camera. */
  place(dt: number) {
    this.clock += dt;
    const st = this.stage;
    this.tags = this.tags.filter((t) => {
      const k = (this.clock - t.born) / t.life;
      if (k >= 1) return t.el.remove(), false;
      const [x, y] = st.g.project([t.x, t.y, t.z]), pop = k < 0.12 ? 0.6 + (k / 0.12) * 0.55 : k < 0.24 ? 1.15 - ((k - 0.12) / 0.12) * 0.15 : 1;
      t.el.style.transform = `translate(${x}px, ${y - 40 * (1 - (1 - k) ** 3)}px) translate(-50%, -50%) scale(${pop})`;
      t.el.style.opacity = String(Math.min(1, (1 - k) * 3.2));
      return true;
    });
    // Beside whoever it is about, for the Prince hovers right above them. An upright phone has no room there and keeps it by the acts.
    if (this.anchor !== null && innerWidth > innerHeight) {
      const [x, y] = st.spot(this.anchor, 0.8), w = this.bubble.offsetWidth, h = this.bubble.offsetHeight, off = st.grain * 1.1 + 16, right = x + off + w < innerWidth - 8;
      this.bubble.style.transform = `translate(${right ? x + off : x - off - w}px, ${Math.max(8, Math.min(innerHeight - h - 8, y - h / 2))}px)`;
    }
    if (this.beacon !== null) {
      const [x, y] = st.spot(this.beacon, 0.5), size = st.grain * 1.5, el = $("#beacon");
      el.style.width = el.style.height = `${size}px`;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
    const s = this.shown, d = s.target - s.now, soft = Math.min(1, dt * 9);
    s.now = Math.abs(d) < Math.max(0.6, s.target * 0.001) ? s.target : s.now + d * soft;
    s.atMine += (s.mine - s.atMine) * soft;
    s.atRival += (s.rival - s.atRival) * soft;
    s.atBoil += (s.boil - s.atBoil) * soft;
    // Touching the page only when a number has changed leaves the frame to the picture.
    const seen = `${s.now},${s.par},${s.atMine.toFixed(3)},${s.atRival.toFixed(3)},${s.atBoil.toFixed(3)}`;
    if (seen === this.written) return;
    this.written = seen;
    $("#now").textContent = fmt(s.now);
    $("#ours").style.transform = `scaleX(${s.atMine.toFixed(4)})`;
    $("#theirs").style.transform = `scaleX(${s.atRival.toFixed(4)})`;
    $("#boil").style.transform = `scaleX(${s.atBoil.toFixed(4)})`;
    const step = gloryOf(s.now, s.par);
    if (step === this.step) return;
    if (step > this.step) this.cheer();
    this.step = step;
    this.board.style.setProperty("--g", step ? GLORY[step - 1]!.c : "");
    [...$("#stars").children].forEach((e, i) => e.classList.toggle("on", i < step));
  }

  /** Parts of the window the panels cover, for the camera to stay clear of. */
  insets(): Stage["insets"] {
    const W = innerWidth, H = innerHeight, b = this.board.getBoundingClientRect(), h = $("#hand").getBoundingClientRect(), coach = $("#coach"), voice = coach.hidden ? 0 : coach.offsetHeight + 8;
    document.body.style.setProperty("--board", `${b.bottom}px`);
    document.body.style.setProperty("--under", `${b.bottom + voice}px`);
    if (W < H) return { top: b.bottom + voice + 6, bottom: H - h.top + 10, left: 5, right: 5 };
    // A low screen has the moves at its side. The crowd is an oval, so what stands in the corners hardly gets in its way.
    if (H < 560) return { top: 8 + voice, bottom: 4, left: b.right - 18, right: W - h.left + 2 };
    return { top: 14 + voice, bottom: H - h.top - 6, left: b.width * 0.5, right: b.width * 0.5 };
  }
}
