/** Everything written over the picture: the night, the heat still needed, who follows, the moves, and words that hang over the square. */
import { FLOPS, GLORY, gloryOf, KINDS, LAWS, MOVES, SHARES, TROUBLE_EVERY, TROUBLES } from "../content.ts";
import type { Kind, LawId } from "../content.ts";
import type { Who } from "../gfx/models/people.ts";
import { tally, troubleOf } from "../rules.ts";
import type { State } from "../rules.ts";
import { diagram, ICON } from "./icons.ts";
import type { Stage } from "./stage.ts";

export const $ = <T extends HTMLElement = HTMLElement>(q: string, from: ParentNode = document) => from.querySelector<T>(q)!;
/** Long numbers in the way they are said here: ten thousands and hundreds of millions. */
export function fmt(n: number): string {
  for (const [size, name] of [[1e16, "京"], [1e12, "兆"], [1e8, "億"], [1e4, "萬"]] as const) if (n >= size * 10) return `${(n / size).toLocaleString("zh-TW", { maximumFractionDigits: n >= size * 100 ? 0 : 1 })}${name}`;
  return Math.round(n).toLocaleString("zh-TW");
}
const pct = (k: number) => `${Math.floor(k * 100)}%`;

interface Tag { el: HTMLElement; x: number; y: number; z: number; born: number; life: number }

export class Hud {
  private board = $("#board");
  private cards = $("#cards");
  private float = $("#float");
  private bubble = $("#bubble");
  private chain = $("#chain");
  private tags: Tag[] = [];
  private shown = { now: 0, target: 0, goal: 1, may: 0, mine: 0, rival: 0, atMine: 0, atRival: 0 };
  private written = "";
  /** Step of splendour the gauge stands on. */
  private step = 0;
  private anchor: number | null = null;
  private clock = 0;
  private guests = Promise.resolve();

  constructor(private stage: Stage) {
    $("#flops").innerHTML = Array.from({ length: FLOPS }, () => `<i>${ICON.cold}</i>`).join("");
    $("#menu").innerHTML = ICON.gear;
    $("#folk").innerHTML = ICON.people;
    $("#share").insertAdjacentHTML("beforeend", SHARES.slice(0, -1).map((s) => `<s style="left:${s.at * 100}%"></s>`).join(""));
  }

  /** Redraws the panels from the state. */
  sync(s: State, goal: number, held: number | null) {
    const trouble = troubleOf(s), next = Math.ceil((s.night + 1) / TROUBLE_EVERY) * TROUBLE_EVERY, coming = troubleOf(s, next);
    $("#night").textContent = `第 ${s.night} 晚`;
    $("#trouble").innerHTML = trouble ? `<b>${TROUBLES[trouble].name}</b>${TROUBLES[trouble].text}` : coming && next - s.night <= 2 ? `第 ${next} 晚<b>${TROUBLES[coming].name}</b>${TROUBLES[coming].text}` : "";
    $("#trouble").classList.toggle("now", !!trouble);
    this.flops(s.flops);
    $("#laws").innerHTML = (s.luck > 1 ? `<li class="luck"><b>神明保佑</b><i>×${s.luck.toLocaleString("zh-TW", { maximumFractionDigits: 1 })}</i><span>所有熱度都乘上</span></li>` : "") +
      (Object.entries(s.laws) as [LawId, number][]).filter(([id, n]) => n && id !== "cheer").map(([id, n]) => `<li title="${LAWS[id].text}"><b>${LAWS[id].name}</b>${n > 1 ? `<i>×${n}</i>` : ""}<span>${LAWS[id].text}</span></li>`).join("");
    this.shown.goal = goal;
    this.cards.innerHTML = s.hand.map((id, i) => `<button class="card${held === i ? " held" : ""}" data-i="${i}">${diagram(id)}<span class="what"><b>${MOVES[id].name}</b><small>${MOVES[id].text}</small></span></button>`).join("");
    $("#turns").innerHTML = `<span>${"<i class='on'></i>".repeat(s.turns)}${"<i></i>".repeat(s.played)}</span><small>還有 ${s.turns} 招</small>`;
    this.forecast(s, goal);
  }
  /** What the night would come to if it ended now. */
  forecast(s: State, goal: number) {
    const { heat, times } = tally(s), el = $("#may");
    this.shown.may = s.played ? heat : 0;
    el.innerHTML = s.played && times > 1 ? `收場 ${fmt(heat)} <b>×${times.toLocaleString("zh-TW", { maximumFractionDigits: 2 })}</b>` : "";
    el.classList.toggle("ok", heat >= goal);
  }
  flops(n: number) {
    [...$("#flops").children].forEach((e, i) => e.classList.toggle("on", i < n));
    $("#flops").setAttribute("aria-label", `冷場 ${n} 次，第 ${FLOPS} 次就結束`);
  }
  /** Puts the moves away while the night is being counted. */
  curtain(down: boolean) {
    document.body.classList.toggle("feast", down);
  }
  rest(on: boolean) {
    $("#rest").hidden = !on;
  }
  hold(i: number | null) {
    [...this.cards.children].forEach((e, j) => e.classList.toggle("held", i === j));
  }
  /** Fills in portraits as soon as they are painted. */
  pictures(from: ParentNode) {
    for (const c of from.querySelectorAll<HTMLCanvasElement>("canvas[data-who]")) void this.stage.portrait(c.dataset.who as Who).then((p) => (c.getContext("2d")!.drawImage(p, 0, 0), c.classList.add("ready")));
  }

  // ---- heat ----

  gauge(now: number, goal: number) {
    this.shown.target = now;
    this.shown.goal = goal;
    if (now === 0) this.shown.now = this.step = 0;
  }
  /** Share of the crowd that follows, and the rival's. */
  crowd(mine: number, rival: number) {
    this.shown.mine = mine;
    this.shown.rival = rival;
    const now = SHARES.filter((x) => mine >= x.at).at(-1), next = SHARES.find((x) => mine < x.at);
    $("#mine").innerHTML = `<b>${pct(mine)}</b> 的人在跟${now ? `　<b>×${now.times}</b>` : ""}`;
    $("#next").textContent = next ? `${pct(next.at)} 就 ×${next.times}` : "";
  }
  private cheer() {
    this.board.classList.remove("cheer");
    void this.board.offsetWidth;
    this.board.classList.add("cheer");
  }

  // ---- the wave ----

  /** The count in the middle of the screen while a wave runs: beats, people, heat. */
  count(n: number, people: number, heat: number, c: string) {
    const el = this.chain;
    el.classList.add("on");
    el.style.setProperty("--c", c);
    el.style.setProperty("--size", String(Math.min(1.7, 0.85 + n * 0.022)));
    $("b", el).textContent = String(n);
    $("small", el).textContent = `${people} 人`;
    $("span", el).textContent = `+${fmt(heat)}`;
    const digit = $("b", el);
    digit.classList.toggle("beat");
    if (n % 10 === 0) {
      el.classList.remove("mile");
      void el.offsetWidth;
      el.classList.add("mile");
    }
  }
  settle() {
    this.chain.classList.remove("on", "mile");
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
  /** Someone of a new kind has come tonight: who that is and what they do. */
  guest(who: Kind | "boss") {
    const k = who === "boss" ? { name: "對手", rule: "他每招之後都會搶人。身邊有 4 個人跟你，他就投降" } : KINDS[who];
    this.guests = this.guests.then(async () => {
      const el = $("#guest");
      el.innerHTML = `<canvas width="240" height="240" data-who="${who}"></canvas><div><small>今晚新來的</small><b>${k.name}</b><p>${k.rule}</p></div>`;
      this.pictures(el);
      el.classList.add("on");
      const { promise, resolve } = Promise.withResolvers<void>();
      setTimeout(resolve, 3400);
      await promise;
      el.classList.remove("on");
      const { promise: gone, resolve: done } = Promise.withResolvers<void>();
      setTimeout(done, 350);
      await gone;
    });
  }
  /** A note tied to somebody. */
  note(html: string | null, seat: number | null = null) {
    this.anchor = html ? seat : null;
    this.bubble.classList.toggle("on", !!html);
    if (html && this.bubble.innerHTML !== html) this.bubble.innerHTML = html;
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
    if (this.anchor !== null) {
      const [x, y] = st.spot(this.anchor, 1.5), low = st.spot(this.anchor, 0)[1], w = this.bubble.offsetWidth, h = this.bubble.offsetHeight, top = st.insets.top, above = y - h - 14 > top;
      this.bubble.style.transform = `translate(${Math.min(innerWidth - w - 8, Math.max(8, x - w / 2))}px, ${above ? y - h - 14 : Math.min(innerHeight - h - 8, low + 26)}px)`;
    }
    const s = this.shown, d = s.target - s.now, soft = Math.min(1, dt * 9);
    s.now = Math.abs(d) < Math.max(0.6, s.target * 0.001) ? s.target : s.now + d * soft;
    s.atMine += (s.mine - s.atMine) * soft;
    s.atRival += (s.rival - s.atRival) * soft;
    // Touching the page only when a number has changed leaves the frame to the picture.
    const seen = `${s.now},${s.goal},${s.may},${s.atMine.toFixed(3)},${s.atRival.toFixed(3)}`;
    if (seen === this.written) return;
    this.written = seen;
    $("#now").textContent = fmt(s.now);
    $("#goal").textContent = `／${fmt(s.goal)}`;
    $("#ours").style.transform = `scaleX(${s.atMine.toFixed(4)})`;
    $("#theirs").style.transform = `scaleX(${s.atRival.toFixed(4)})`;
    // The bar fills towards the next step, then begins again in that step's colour.
    const step = gloryOf(s.now, s.goal), next = GLORY[step], from = step ? GLORY[step - 1]!.at * s.goal : 0, to = next ? next.at * s.goal : from * 2, part = (v: number) => Math.max(0, Math.min(1, (v - from) / (to - from))).toFixed(4);
    $("#got").style.transform = `scaleX(${part(s.now)})`;
    $("#maybe").style.transform = `scaleX(${part(Math.max(s.may, s.now))})`;
    this.board.style.setProperty("--g", step ? GLORY[step - 1]!.c : "");
    if (step > this.step) this.cheer();
    this.step = step;
  }

  /** Parts of the window the panels cover, for the camera to stay clear of. */
  insets(): Stage["insets"] {
    const W = innerWidth, H = innerHeight, b = this.board.getBoundingClientRect(), h = $("#hand").getBoundingClientRect();
    if (W < H) return { top: b.bottom + 6, bottom: H - h.top + 10, left: 5, right: 5 };
    // A low screen has the moves at its side. The crowd is an oval, so what stands in the corners hardly gets in its way.
    if (H < 560) return { top: 8, bottom: 4, left: b.right - 18, right: W - h.left + 2 };
    return { top: 14, bottom: H - h.top - 6, left: b.width * 0.5, right: b.width * 0.5 };
  }
}
