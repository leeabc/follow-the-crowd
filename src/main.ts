import { grid, pauseAudio, playMood, prepareAudio, setCrowd, setShrine, setVolumes, sfx, unlockAudio } from "./audio.ts";
import { ASK_EVERY, ASK_FROM, CUPS, FLOPS, GLORY, gloryOf, GODS, KIND_IDS, KINDS, LAST_NIGHT, LAWS, MAX_RANK, MOVE_IDS, MOVES, ROUTE, RUNGS, SECRETS } from "./content.ts";
import type { GodId, Kind, SecretId } from "./content.ts";
import { Director } from "./director.ts";
import { asked, firstNight, lessonOf, LESSONS } from "./lesson.ts";
import { open as openGpu } from "@leeabc/engine";
import { GLSL } from "./gfx/glsl.ts";
import { almost, balks, cells, feverAt, glimpse, newGame, parOf, shrineOf, square, step, turnout } from "./rules.ts";
import type { Action, Event, Stake, State } from "./rules.ts";
import { firstTime, persist, save, today } from "./save.ts";
import { $, fmt, Hud, nightName } from "./view/hud.ts";
import { diagram, ICON, ring } from "./view/icons.ts";
import { about } from "./view/people.ts";
import { Stage } from "./view/stage.ts";

/** The renderer needs WebGPU or at least WebGL2; without them there is no game to show. */
function needGpu(e: unknown): never {
  $("#screen").innerHTML = `<div class="boot"><h1>從眾</h1><p>這個遊戲需要 WebGPU 或 WebGL2。請換一個比較新的瀏覽器，或打開硬體加速。</p></div>`;
  throw e;
}
let stage: Stage;
try {
  const canvas = $<HTMLCanvasElement>("#stage"), only = new URLSearchParams(location.search).get("gpu");
  // `?gpu=webgl2` or `?gpu=webgpu` holds the game to one way of drawing: to compare the two, and for machines the newer one fails on.
  const gpu = await openGpu(canvas, GLSL, only === "webgl2" || only === "webgpu" ? only : undefined);
  // The run is saved, so starting over loses nothing.
  void gpu.lost.then((how) => {
    if (gpu.kind === "webgpu" && (how === "refused" || performance.now() < 20_000)) location.search = "?gpu=webgl2";
    else location.reload();
  });
  stage = new Stage(canvas, gpu);
} catch (e) {
  needGpu(e);
}
const hud = new Hud(stage), director = new Director(stage, hud);
const screen = $("#screen"), toast = $("#toast"), finger = $("#finger"), canvas = stage.canvas;

type Phase = "boot" | "title" | "play" | "push" | "busy" | "choose" | "ask" | "end";
let phase: Phase = "boot";
let run: State | null = null;
let daily: string | null = null;
/** Secrets first found during this run, listed on the end screen. */
let found: SecretId[] = [];
/** The act in hand, and the person it is aimed at. */
let held = 0;
let over: number | null = null;
/** The first dance with somebody at your side: whether the one who is meant has been looked at, and what comes after it, by its name. */
let lesson: { looked: boolean; next: string; then: () => void } | null = null;

const pause = (seconds: number) => {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, seconds * 1000);
  return promise;
};

// ---- the frame around the picture ----

function enter(p: Phase) {
  phase = p;
  document.body.dataset.phase = p;
  frame();
}
/** Tells the camera which part of the window is free. */
function frame() {
  const W = innerWidth, H = innerHeight, wide = W > H, box = (q: string) => screen.querySelector(q)?.getBoundingClientRect();
  if (phase === "title" || phase === "boot") stage.insets = wide ? { top: 0, right: 0, bottom: 0, left: W * 0.3 } : { top: (box(".pitch")?.bottom ?? H * 0.25) + 4, right: 0, bottom: H - (box(".menu")?.top ?? H * 0.6) + 4, left: 0 };
  else if (phase === "end") stage.insets = { top: 10, right: 0, bottom: H * (wide ? 0.3 : 0.42), left: 0 };
  else if (phase === "ask") stage.insets = { top: 20, right: 10, bottom: Math.min(H * 0.6, (box(".asking")?.height ?? H * 0.4) + 40), left: 10 };
  else stage.insets = hud.insets();
}
function applySettings() {
  stage.speed = save.fast ? 1.7 : 1;
  stage.calm = save.calm;
  setVolumes(save.sfx, save.music);
}
function open(kind: string, html: string) {
  screen.dataset.kind = kind;
  screen.innerHTML = html;
  screen.classList.add("on");
  hud.pictures(screen);
}
function close() {
  screen.classList.remove("on");
  screen.innerHTML = "";
}

let guide: Animation | null = null;
/** A fingertip that taps somebody, over and over, until the player does something. */
function point(seat: number | null) {
  guide?.cancel();
  guide = null;
  finger.hidden = seat === null;
  if (seat !== null) tap(...stage.spot(seat));
}
/** The same on a button. */
function tapOn(button: Element) {
  const r = button.getBoundingClientRect();
  finger.hidden = false;
  tap(r.x + r.width / 2, r.y + r.height / 2);
}
function tap(x: number, y: number) {
  const at = `translate(${x}px, ${y}px)`;
  guide = finger.animate([
    { transform: `${at} translate(3rem, 3rem) scale(1.3)`, opacity: 0 }, { transform: `${at} scale(1.15)`, opacity: 1, offset: 0.3 }, { transform: `${at} scale(0.8)`, opacity: 1, offset: 0.42 }, { transform: `${at} scale(1.15)`, opacity: 1, offset: 0.54 },
    { transform: `${at} scale(1.15)`, opacity: 1, offset: 0.85 }, { transform: `${at} scale(1.3)`, opacity: 0 },
  ], { duration: 1700, iterations: Infinity, easing: "ease-in-out" });
}

let toasts = Promise.resolve();
/** Records new secrets at once and announces them one by one without holding up play. */
function learn(id: SecretId) {
  if (save.secrets.includes(id)) return;
  save.secrets.push(id);
  found.push(id);
  persist();
  const n = save.secrets.length;
  toasts = toasts.then(async () => {
    toast.innerHTML = `<small>發現祕密 ${n}／${Object.keys(SECRETS).length}</small><b>${SECRETS[id].name}</b><span>${SECRETS[id].done}</span>`;
    toast.classList.add("on");
    sfx.secret();
    await pause(2.4);
    toast.classList.remove("on");
    await pause(0.4);
  });
}
const reveal = (events: Event[]) => events.forEach((e) => e.t === "secret" && learn(e.id));
function remember() {
  // What is danced while learning is not a run to come back to.
  if (lesson) return;
  if (run?.tour) (save.tour = run), (save.stops = Math.max(save.stops, run.tour.stop));
  else (save.run = run && run.phase !== "over" ? run : null), (save.runDaily = daily);
  persist();
}

// ---- playing ----

/** Hands control to the player. */
function ready() {
  const s = run;
  if (!s) return;
  held = Math.min(held, s.hand.length - 1);
  applySettings();
  hud.sync(s, held);
  enter("play");
  if (lesson) return coach(s);
  if (!save.tips.includes("play")) {
    // Somebody a good act may begin with. The camera is still settling when the crowd has just come.
    const good = best(s.crowd.map((_, seat) => ({ t: "play" as const, hand: held, seat })));
    setTimeout(() => phase === "play" && over === null && !run?.played && point(good), 700);
    hud.say("點一個人，跳過去！");
  } else if (s.night === 1 && s.played === 1 && firstTime("chain")) hud.say("格子快滿的人在抖腳。從他們旁邊下手，連鎖更長。");
  else if (s.passed) hud.say("過關了！拚全場一起跳，或收工，把招留到明晚");
  else hud.say(null);
}
/** Where an act or a push would set off the most, as far as anybody can see. */
function best(of: Parameters<typeof glimpse>[1][]) {
  const s = run!, worth = of.map((a) => glimpse(s, a)?.beats.reduce((n, who, k) => n + who.length * (k + 1), 0) ?? -1);
  return of[worth.indexOf(Math.max(...worth))]!.seat;
}
// ---- the first dance ----

/** Nobody has ever played here, as far as anyone remembers. */
const newcomer = () => !save.tips.length && !save.bestNight && !save.run && !save.tour;
const before = (s: State) => ({ looked: !!lesson?.looked, card: s.hand[held] });
/** One night with somebody at your side, before the temple of whoever is to dance ahead, and then whatever was wanted in the first place. */
async function teach(god: GodId, next: string, then: () => void) {
  const s = (run = firstNight());
  s.home = god;
  lesson = { looked: false, next, then };
  daily = null;
  held = 0;
  close();
  enter("busy");
  director.halt();
  stage.cups = null;
  hud.sync(s, null);
  await Promise.all([stage.tween(0.22, (k) => (stage.fade = 1 - k)), stage.fetch(god, god)]);
  if (run !== s) return;
  setShrine(god);
  playMood("night", 1);
  void stage.tween(0.5, (k) => (stage.fade = k));
  stage.hour = 0.2;
  stage.show(s, true);
  stage.lead(god);
  director.begin(s);
  hud.herald("跟著跳一次", "六步就會", "#ffcf7a", 1.7);
  await stage.wait(1.5);
  if (run === s) ready();
}
/** Says what to do now, lights up where, and leaves everything else in the dark. */
function coach(s: State) {
  const i = lessonOf(s, before(s)), { title, say, seat, card, rest } = LESSONS[i]!, push = phase === "push";
  hud.coach({ i, n: LESSONS.length, title, text: say({ touch: stage.touched, at: feverAt(s), left: s.turns }), wants: rest ? "rest" : seat === undefined ? "card" : "seat", card: card ? s.hand.indexOf(card) : -1, seat: seat ?? null });
  // Whoever is meant has to be seen, down to their feet, so the god waits a little to the side until they are looked at.
  const at = seat === undefined ? null : stage.people.list[seat]!;
  if (at && over !== seat) Object.assign(stage.people.post, { x: at.hx + (at.hx > 0 ? -2.7 : 2.7), z: at.hz - 1.9 });
  // Many lack but one. To begin with only one of them is lit.
  if (push) stage.people.asked = new Set([seat!]);
  point(null);
  frame();
  // The camera is still settling into the frame.
  setTimeout(() => {
    if (!lesson || run !== s || !(phase === "play" || phase === "push") || lessonOf(s, before(s)) !== i) return;
    if (seat !== undefined) point(seat);
    else tapOn(rest ? $("#rest") : $("#cards").children[s.hand.indexOf(card!)]!);
  }, 800);
}
/** The first dance is over, whether it was danced to the end or not. */
function unlearn() {
  lesson = null;
  hud.coach(null);
  point(null);
}
function graduate() {
  // What has been shown need not be said again.
  for (const id of ["lesson", "play", "chain", "push"]) firstTime(id);
  hud.coach(null);
  enter("end");
  sfx.offer();
  open("card", `<div class="sheet"><h2>你會跳了！</h2><ol class="gist"><li><b>從格子少的人開始</b>讓他們先跳，再幫你帶動格子多的人。</li><li><b>越熱，拿得越多</b>人氣 × 連鎖 = 熱度。每晚結束選一樣新東西帶走。</li><li><b>隨時可以複習</b>標題有「怎麼玩」，設定裡有說明。</li></ol>
    <div class="foot"><button class="btn big" data-do="lesson">再看一次</button><button class="btn go big" data-do="learned">${lesson!.next}</button></div></div>`);
}

/** The chain is about to break, and somebody may be pushed. */
function stalled(s: State) {
  applySettings();
  over = null;
  enter("push");
  if (lesson) return coach(s);
  if (firstTime("push")) point(best(almost(s).map((seat) => ({ t: "push", seat }))));
}

/** Shows whom an act or a push would get going if it began here, and sends the Prince there. */
function aim(seat: number | null, tapped = false) {
  const s = run, { people } = stage, push = phase === "push";
  if (seat === over && !tapped) return;
  over = seat;
  if (!s || seat === null || !(push || phase === "play") || !s.hand.length) {
    people.hint = null;
    return hud.note(null);
  }
  point(null);
  const p = s.crowd[seat]!, k = about(p.kind, p.boss), at = people.list[seat]!, seen = glimpse(s, push ? { t: "push", seat } : { t: "play", hand: held, seat }), { need, have } = cells(s, seat), shut = balks(s, seat, have);
  people.hint = { seat, beats: seen?.beats ?? [], warmed: seen?.warmed ?? [], ok: !!seen };
  people.post.x = at.hx;
  people.post.z = at.hz;
  const from = s.flow?.chain ?? s.chain, boils = !!seen && from < feverAt(s) && seen.chain >= feverAt(s), now = seen?.beats[0]?.length ?? 0, more = seen && (seen.beats.length > 1 || seen.chain > from + 1 || seen.ends);
  if (seen) sfx.hover(Math.min(1, seen.beats.slice(1).reduce((n, who) => n + who.length, 0) / 14));
  const state = p.act === 1 ? `<i>在跳了</i>` : p.kind === "guard" ? "" : stage.people.dark ? "" : shut ? `<i class="bad">太多人跳，他不跟</i>` : `<i>還差 ${Math.max(1, need - have)} 個</i>`;
  if (lesson && !push && !lesson.looked && seat === LESSONS[0]!.seat) (lesson.looked = true), coach(s);
  hud.note(`<div class="who">${p.act === 1 || p.kind === "guard" ? "" : ring(need, stage.people.dark ? 0 : have, p.boss ? "#8a6bff" : KINDS[p.kind].c)}<p><b>${k.name}</b>${state}<span>${k.rule}</span></p></div>` +
    (seen ? `<p class="now">${push ? "推他" : `${MOVES[s.hand[held]!].name}：先帶 ${now} 人`}${more ? `，連鎖 <b>+${seen.chain - from}</b>${seen.ends ? "" : " 以上"}` : ""}${boils ? "，<b>沸騰！</b>" : ""}</p>` : `<p class="down">不能從他開始</p>`) + (tapped && seen && !push ? `<p class="go">再點一次就跳</p>` : ""), seat);
}
function pick(i: number) {
  if (!run?.hand[i]) return;
  const seat = over;
  held = i;
  hud.hold(i);
  sfx.pick();
  over = null;
  aim(seat);
  if (lesson) coach(run);
}

/** Carries out one decision and shows what comes of it. */
async function act(a: Action) {
  const s = run;
  if (!s || !(phase === "play" || phase === "push")) return;
  const taught = lesson && lessonOf(s, before(s));
  if (lesson && !asked(s, before(s), a)) return void (sfx.nope(), hud.nudge());
  const left = s.turns - (a.t === "rest" ? 0 : 1), events = step(s, a);
  if (!events.length) return void sfx.nope();
  if (a.t === "play" && !lesson) firstTime("play");
  over = null;
  hud.note(null);
  hud.say(null);
  point(null);
  director.resume();
  enter("busy");
  remember();
  // It shows at once that the act is spent, but not yet what comes of it.
  hud.hold(null);
  hud.left(left, s.pushes);
  if (taught !== null) hud.watch(LESSONS[taught]!.watch ?? null), frame();
  await director.play(events, s);
  if (!lesson) reveal(events);
  if (run !== s) return;
  if (lesson && s.phase === "choose") return graduate();
  switch (s.phase) {
    case "play": return ready();
    case "push": return stalled(s);
    case "ask": return ask(s);
    case "choose": return choose(s);
    case "travel": return arrive(s);
    default: return finish(s);
  }
}

// ---- between two nights ----

function choose(s: State) {
  applySettings();
  hud.say(null);
  hud.flops(s.flops);
  enter("choose");
  playMood("choose", s.night);
  const left = FLOPS - s.flops, tier = gloryOf(s.heat, parOf(s)), n = s.picks > 1 ? ` ${s.picks} ` : "一", gift = s.tour?.leg === -1;
  const word = gift ? `${GODS[shrineOf(s)].temple}的見面禮，選${n}樣。風潮只留在一間廟，到了下一間再重新開始。` : s.passed ? `選${n}樣，帶進${nightName(s, 1)}。` : s.tour ? `沒關係，明晚再跳一次，人會好帶一點。選${n}樣。` : `再冷場 ${left} 次，就沒有人要來了。選${n}樣，帶進${nightName(s, 1)}。`;
  open("choose", `
    <h2 class="${s.passed ? "" : "bad"}">${gift ? "歡迎光臨" : !s.passed ? "冷場了" : tier ? GLORY[tier - 1]!.name : "散場了"}</h2>
    <p class="sub">${word}</p>
    <div class="choices">${s.offer.map((o, i) => (o.t === "law"
      ? `<button class="choice" data-do="take" data-i="${i}"><span class="seal" aria-hidden="true">${LAWS[o.id].name[0]}</span><small>風潮${s.laws[o.id] ? `　已有 ${s.laws[o.id]}` : ""}</small><b>${LAWS[o.id].name}</b><p>${LAWS[o.id].text}</p></button>`
      : `<button class="choice move" data-do="take" data-i="${i}"><span class="seal"><canvas width="240" height="240" data-who="${o.id}"></canvas>${diagram(o.id)}</span><small>新招式 ×2</small><b>${MOVES[o.id].name}</b><p>${MOVES[o.id].text}</p></button>`)).join("")}</div>`);
  sfx.offer();
  void stage.pace.adapt();
}
async function take(i: number) {
  const s = run;
  if (!s || phase !== "choose" || !s.offer[i]) return;
  step(s, { t: "take", i });
  sfx.take();
  close();
  remember();
  // Whoever had a glorious night may take another one.
  if (s.phase === "choose") return choose(s);
  void nightOf(s, true);
}
/** Begins the night the state is standing in, or takes it up where it was left. */
async function nightOf(s: State, fresh: boolean) {
  enter("busy");
  director.halt();
  stage.cups = null;
  held = 0;
  hud.sync(s, null);
  frame();
  // The next temple is put up while it is dark.
  await Promise.all([stage.tween(0.22, (k) => (stage.fade = 1 - k)), stage.fetch(shrineOf(s), s.god)]);
  if (run !== s) return;
  setShrine(shrineOf(s));
  playMood("night", s.night);
  void stage.tween(0.5, (k) => (stage.fade = k));
  if (fresh) await director.open(s);
  else {
    stage.show(s, false);
    director.begin(s);
  }
  if (run !== s) return;
  if (!save.led.includes(s.god)) save.led.push(s.god);
  if (save.led.length === ROUTE.length) learn("gods");
  // Whoever has never been seen before is introduced.
  for (const who of new Set<Kind | "boss">(s.crowd.map((p) => (p.boss ? "boss" : p.kind)))) if (who === "boss" ? firstTime("met-boss") : !save.met.includes(who)) {
    if (who !== "boss") save.met.push(who);
    if (s.night === 1 || run !== s) continue;
    const boss = who === "boss", k = about(boss ? "plain" : who, boss);
    director.point(s.crowd.flatMap((p, i) => (p.boss === boss && (boss || p.kind === who) ? [i] : [])));
    sfx.offer();
    await card(`<div class="face"><canvas width="240" height="240" data-who="${who}"></canvas><p><small>今晚新來的</small><b>${k.name}</b>${who === "guard" ? "" : ring(boss ? 4 : KINDS[who].needs, 0, boss ? "#8a6bff" : KINDS[who].c)}<span>${k.rule}</span></p></div>`, "知道了");
  }
  persist();
  if (run !== s) return;
  if (s.phase !== "push") return ready();
  await director.play([{ t: "stall", who: almost(s) }], s);
  stalled(s);
}
/** A card to be read before anything goes on. */
let read = () => {};
async function card(html: string, go: string) {
  const { promise, resolve } = Promise.withResolvers<void>();
  read = resolve;
  open("card", `<div class="sheet">${html}<button class="btn go big" data-do="read">${go}</button></div>`);
  await promise;
  close();
}
/** The whole game in three pictures. */
const HOW = `<ol class="how">
  <li><canvas width="240" height="240" data-who="stomp"></canvas><p><b>點一個人，跳過去</b>落地把身邊的人震起來，他們就開始跳。</p></li>
  <li><span class="rings">${ring(1, 1, KINDS.kid.c)}${ring(2, 1, KINDS.easy.c)}${ring(3, 1, KINDS.plain.c)}</span><p><b>腳下有幾格，就等幾個人</b>旁邊有人跳，格子就亮。全亮，他也跟著跳。</p></li>
  <li><span class="formula"><b>連鎖</b>→<b>沸騰</b></span><p><b>連鎖夠長，全場沸騰</b>每個人都少等 1 個。八成的人在跳，就過關。</p></li>
</ol>`;

// ---- asking the gods ----

const stakeText = (x: Stake) => (x.t === "turn" ? ["少一招", "明天晚上少一招"] : x.t === "flop" ? ["一次冷場", "馬上多一次冷場"] : [`「${LAWS[x.id].name}」`, "這個風潮會少一份"]) as [string, string];
function ask(s: State) {
  hud.flops(s.flops);
  director.ask();
  playMood("ask", s.night);
  asking(s);
  enter("ask");
  frame();
}
/** The panel under the table: first what to put up, then throw after throw. */
function asking(s: State, last = "") {
  const { stake, stakes, rung } = s.ask!, ladder = `<ol class="ladder">${RUNGS.map((r, i) => `<li class="${i < rung ? "on" : i === rung ? "next" : ""}">×${r}</li>`).join("")}</ol>`;
  open("ask", `<div class="asking">
    <h2>${last || "擲筊問神明"}</h2>
    ${ladder}
    ${stake
      ? `<p class="sub">${rung ? `已經連續 ${rung} 次聖筊。` : ""}擲到陰筊，就會${stakeText(stake)[1]}。</p><div class="ends">${rung < RUNGS.length ? `<button class="btn go big" data-do="throw">擲筊</button>` : ""}${rung ? `<button class="btn big" data-do="keep">收下 ×${RUNGS[rung - 1]}</button>` : ""}</div>`
      : `<p class="sub">聖筊就往上一格。收下以後，熱度永久加倍，每晚能拿的更多。<br>陰筊就輸掉押上的東西。先選要押什麼：</p>
         <div class="stakes">${stakes.map((x, i) => `<button class="btn" data-do="stake" data-i="${i}"><b>${stakeText(x)[0]}</b><small>${stakeText(x)[1]}</small></button>`).join("")}</div><button class="btn plain" data-do="pass">這次不問</button>`}
    <p class="odds">${(["yes", "laugh", "no"] as const).map((c) => `<span class="${c}">${CUPS[c].name} ${CUPS[c].odds * 100}%${c === "laugh" ? "（重擲）" : ""}</span>`).join("")}</p></div>`);
}
/** One more thing the player wants of the gods. */
async function plead(a: Action) {
  const s = run;
  if (!s || phase !== "ask") return;
  const rung = s.ask?.rung ?? 0, events = step(s, a);
  remember();
  if (a.t === "stake" && s.phase === "ask") return sfx.pick(), asking(s), frame();
  // Nobody can ask for more while the blocks are in the air, but the panels of the night stay away.
  phase = "busy";
  screen.classList.add("away");
  let answer = "";
  for (const e of events) {
    if (e.t === "cups") {
      await director.cast(e);
      answer = CUPS[e.cup].name;
      hud.herald(CUPS[e.cup].name, CUPS[e.cup].text, e.cup === "yes" ? "#ffd76a" : e.cup === "no" ? "#8fb4ff" : "#ffa9c4", 1.5);
      await stage.wait(e.cup === "no" ? 1.2 : 0.7);
    } else if (e.t === "blessed") {
      hud.herald("神明保佑", `從今以後，所有熱度 ×${e.luck.toLocaleString("zh-TW", { maximumFractionDigits: 1 })}`, "#ffd76a", 2.2);
      await director.blessed(rung);
    } else if (e.t === "cursed") {
      sfx.cursed();
      hud.herald("沒有保佑", stakeText(e.stake)[1], "#8fb4ff", 1.8);
      await stage.wait(1.4);
    }
  }
  reveal(events);
  screen.classList.remove("away");
  if (run !== s) return;
  if (s.phase === "ask") return asking(s, answer), enter("ask");
  stage.chill = 0;
  stage.cups = null;
  stage.view = "play";
  stage.show(s, false);
  stage.people.list = [];
  stage.people.post.seen = false;
  choose(s);
}

function finish(s: State) {
  hud.say(null);
  const won = s.phase === "won";
  void (won ? director.triumph() : director.close()).then(() => {
    if (run !== s) return;
    enter("end");
    const best = s.night > save.bestNight || (s.night === save.bestNight && s.total > save.bestHeat);
    if (best) (save.bestNight = s.night), (save.bestHeat = s.total);
    const opened = won && !daily && s.rank === save.open && save.open < MAX_RANK ? `<p class="sub">難度 ${++save.open} 開放了。</p>` : "";
    if (daily && (!save.daily || save.daily.date !== daily || s.total > save.daily.heat)) save.daily = { date: daily, night: s.night, heat: s.total, won };
    persist();
    playMood(won ? "title" : "end");
    open("end", `
      <h2>${won ? "整座城都在跳" : s.night > LAST_NIGHT ? `第 ${s.night} 晚，大家回家了` : `第 ${s.night} 晚，沒有人來了`}</h2>
      ${opened || (won ? `<p class="sub">接下來沒有終點。大家看膩了，一晚比一晚難帶。第 ${ASK_FROM} 晚起，每 ${ASK_EVERY} 晚可以擲筊。</p>` : `<p class="sub">最後一晚，差 ${turnout(s).line - turnout(s).mine} 個人</p>`)}
      <div class="tally"><div><b>${fmt(s.total)}</b><span>一共的熱度</span></div><div><b>${s.tally.chain}</b><span>最長的連鎖</span></div><div><b>${fmt(s.tally.swayed)}</b><span>帶動的人</span></div><div><b>${s.tally.full}</b><span>全場一起跳</span></div></div>
      ${found.length ? `<p class="sub">這局發現：${found.map((id) => SECRETS[id].name).join("、")}</p>` : ""}
      <div class="ends">${won ? `<button class="btn go big" data-do="onward">繼續下去</button>` : `<button class="btn go big" data-do="again">再來一次</button>`}<button class="btn big" data-do="title">回標題</button></div>`);
  });
}
function onward() {
  const s = run;
  if (!s) return;
  close();
  stage.view = "play";
  step(s, { t: "onward" });
  remember();
  stage.people.disperse();
  choose(s);
}

/** Sets out: on a run of twelve nights, on the one everybody plays today, or on a procession. */
function begin(god: GodId, date: string | null, tour = false) {
  unlearn();
  daily = date;
  found = [];
  const seed = date ? dayOf(date) : (Math.random() * 2 ** 31) | 0;
  // Whoever has come far already need not begin among the easiest crowds.
  run = newGame(seed, { god, tour, rank: date || tour ? 0 : save.rank, level: tour ? Math.max(1, Math.floor(save.bestNight / 2)) : 1 });
  remember();
  close();
  void nightOf(run, true);
}
/** The same, but whoever has never been here is shown first how to dance. */
function start(god: GodId, date: string | null, tour = false) {
  if (newcomer()) void teach(god, "開始玩", () => begin(god, date, tour));
  else begin(god, date, tour);
}
const dayOf = (date: string) => [...`從眾${date}`].reduce((h, c) => Math.imul(h ^ c.codePointAt(0)!, 16777619), 2166136261);
/** Every day it is another god's turn. */
const godOf = (date: string) => ROUTE[(dayOf(date) >>> 0) % ROUTE.length]!;
/** Takes up a run that was left. */
function resume(s: State | null) {
  if (!s) return;
  run = s;
  daily = s.tour ? null : save.runDaily;
  found = [];
  close();
  director.halt();
  if (s.phase === "play" || s.phase === "push") return void nightOf(s, false);
  if (s.phase === "travel") return void arrive(s);
  setShrine(shrineOf(s));
  void stage.fetch(shrineOf(s), s.god);
  stage.view = "play";
  stage.show(s, false);
  hud.sync(s, null);
  director.begin(s);
  if (s.phase === "ask") return ask(s);
  if (s.phase === "choose") return (stage.people.list = []), (stage.people.post.seen = false), choose(s);
  finish(s);
}

// ---- title ----

/** Nobody plays on the title, but whoever is touched there begins, and everybody follows. */
let idle: State = newGame(5, { god: save.tour ? shrineOf(save.tour) : save.god });
/** A square full of willing people before a temple, with a god in front of them all: to be looked at, and to be stirred up. */
function vista(shrine: GodId, god: GodId) {
  idle = newGame((Math.random() * 1e6) | 0, { god: shrine });
  idle.god = god;
  // Willing people only, so that every touch is a celebration.
  idle.crowd.forEach((p, i) => p.mate < 0 && (p.kind = (["easy", "plain", "kid", "stiff", "star", "plain", "band", "easy", "elder", "press", "rebel", "kid"] as const)[i % 12]!));
  stage.cups = null;
  stage.view = "title";
  stage.show(idle, false);
  Object.assign(stage.people.post, { x: 0, z: stage.people.round[1] + 1.2, size: 1.75 });
  stage.trouble = null;
  stage.hour = 0.12;
  stage.lamps = stage.fade = 1;
  stage.chill = 0;
  setCrowd(0, 0);
  setShrine(shrine);
}
/** Goes to look at another temple. Whoever is in a hurry sees only the last of them. */
let looks = 0;
async function look(shrine: GodId, god: GodId) {
  const me = ++looks;
  await Promise.all([stage.fetch(shrine, god), stage.tween(0.16, (k) => (stage.fade = 1 - k))]);
  if (me !== looks || phase !== "title") return;
  vista(shrine, god);
  void stage.tween(0.4, (k) => (stage.fade = k));
}
function title() {
  unlearn();
  director.halt();
  run = null;
  over = null;
  hud.say(null);
  hud.note(null);
  hud.settle();
  hud.curtain(false);
  point(null);
  const kept = save.tour;
  if (kept) vista(shrineOf(kept), kept.god);
  else vista(save.god, save.god);
  enter("title");
  playMood("title");
  welcome();
}
function welcome() {
  const done = save.daily?.date === today() ? save.daily : null, { tour, run: kept } = save;
  open("title", `
    <div><h1 class="logo">從眾</h1><p class="pitch">請一尊神，跳進人群，<br>帶全場一起跳。</p></div>
    <div><div class="menu">
      <button class="btn go big" data-do="tour"><span>${tour ? "繼續遶境" : "遶境"}<small>${tour ? `第 ${tour.tour!.stop + 1} 站　${GODS[shrineOf(tour)].temple}` : "一間廟接一間廟，沒有終點"}</small></span></button>
      <button class="btn" data-do="twelve"><span>${kept ? "繼續十二晚" : "十二晚"}<small>${kept ? `第 ${kept.night} 晚　${GODS[shrineOf(kept)].temple}` : "一晚比一晚難，你能撐到第幾晚？"}</small></span></button>
      <button class="btn" data-do="daily"><span>今日挑戰<small>${done ? `最好：${done.won ? "撐過十二晚" : `第 ${done.night} 晚`}` : `今天是${GODS[godOf(today())].name}`}</small></span></button>
      <div class="three"><button class="btn" data-do="lesson">怎麼玩</button><button class="btn" data-do="folk">${ICON.book}圖鑑</button><button class="btn" data-do="settings">${ICON.gear}設定</button></div>
    </div>
    <p class="best">${[save.stops ? `遶境走過 <b>${save.stops}</b> 間廟` : "", tour?.tally.swayed ? `帶動 <b>${fmt(tour.tally.swayed)}</b> 人次` : "", save.bestNight ? `十二晚最遠 <b>第 ${save.bestNight} 晚</b>` : ""].filter(Boolean).join("　") || "點一下廣場上的人試試看。"}</p></div>`);
  frame();
}

// ---- gods ----

/** Who is to dance ahead, and what for: a procession, a run of twelve nights, or the next temple of the procession that is under way. */
let chosen: GodId = save.god, bound: "tour" | "twelve" | "visit" = "tour";
function gods(why: typeof bound, god: GodId = save.god) {
  bound = why;
  chosen = god;
  idols();
  if (why !== "visit" && (stage.shrine !== god || stage.people.god !== god)) void look(god, god);
}
function idols() {
  const g = GODS[chosen], next = run?.tour ? GODS[ROUTE[(ROUTE.indexOf(run.home) + run.tour.stop + 1) % ROUTE.length]!] : null;
  open("title", `
    <div><h2 class="where">${next ? `${next.temple}到了` : "請哪一尊神？"}</h2><p class="pitch">${next ? `${next.folk}。這一站請誰帶頭？` : `${g.temple}：${g.folk}`}</p></div>
    <div><div class="menu gods">
      <div class="idols">${ROUTE.map((id) => `<button class="idol" data-do="god" data-id="${id}" aria-pressed="${id === chosen}" style="--c:${GODS[id].c}"><canvas width="240" height="240" data-who="god ${id}"></canvas><b>${GODS[id].name}</b></button>`).join("")}</div>
      <p class="gift"><b>${g.name}</b><span>${g.who}</span>${g.gift}</p>
      ${bound === "twelve" && save.open ? `<div class="rank"><button class="btn round" data-do="easier" aria-label="降低難度">−</button><span>難度 <b>${save.rank}</b><small>${save.rank ? "人更難帶，也更慢沸騰" : "原本的樣子"}</small></span><button class="btn round" data-do="harder" aria-label="提高難度">＋</button></div>` : ""}
      <div class="off">${next ? "" : `<button class="btn" data-do="title">返回</button>`}<button class="btn go big" data-do="go">${next ? "進廟" : "出發"}</button></div>
    </div></div>`);
  frame();
}
function god(id: GodId) {
  if (id === chosen) return;
  chosen = id;
  sfx.bless();
  idols();
  if (bound !== "visit") return void look(id, id);
  void stage.fetch(stage.shrine, id).then(() => chosen === id && phase === "title" && stage.lead(id));
}
function setOut() {
  save.god = chosen;
  if (bound !== "visit") return start(chosen, null, bound === "tour");
  const s = run;
  if (!s) return;
  step(s, { t: "visit", god: chosen });
  if (s.tour!.stop >= ROUTE.length) learn("round");
  remember();
  stage.view = "play";
  stage.people.disperse();
  choose(s);
}
/** The procession has come to the next temple: the people there are waiting, and somebody has to dance ahead of them. */
async function arrive(s: State) {
  const next = ROUTE[(ROUTE.indexOf(s.home) + s.tour!.stop + 1) % ROUTE.length]!;
  hud.say(null);
  enter("title");
  screen.classList.remove("on");
  await look(next, next);
  if (run !== s || phase !== "title") return;
  playMood("title");
  sfx.goal();
  for (let i = 0; i < 5; i++) void stage.wait(i * 0.2).then(() => (sfx.firework(), stage.rocket([1.6, 0.8 + i * 0.3, 0.6 + i * 0.4], 1)));
  gods("visit", next);
}
/** One touch on the title is the whole idea of the game. */
let stirring = false;
async function stir(px: number, py: number) {
  if (stirring || phase !== "title") return;
  const s = idle, { people } = stage, seat = stage.seatAt(px, py, true) ?? square(s).at.get(64 * 128 + 64)!;
  if (s.crowd[seat]!.act === 1) return;
  stirring = true;
  s.hand = [MOVE_IDS[Math.floor(Math.random() * MOVE_IDS.length)]!];
  s.turns = 9;
  s.pushes = 0;
  director.note(s);
  const events = step(s, { t: "play", hand: 0, seat });
  await director.play(events.filter((e) => e.t === "move" || (e.t === "wave" && e.act === 1)), s);
  hud.settle();
  sfx.cheer(0.8);
  if (phase === "title") for (let i = 0; i < 4; i++) void stage.wait(i * 0.25).then(() => (sfx.firework(), stage.rocket([1.6, 0.8 + i * 0.3, 0.6 + i * 0.4], 1)));
  await pause(4);
  if (phase === "title" && idle === s) {
    people.leave(s.crowd.map((_, i) => i));
    s.crowd.forEach((p) => Object.assign(p, { act: 0, warm: 0 }));
    s.phase = "play";
    s.chain = 0;
    s.passed = stage.people.boil = false;
    stage.party = stage.glory = 0;
    setCrowd(0, 0);
  }
  stirring = false;
}

// ---- collection and settings ----

const tabs = (on: "folk" | "deities" | "secrets") => `<div class="tabs">${([["folk", "人物"], ["deities", "神明"], ["secrets", `祕密 ${save.secrets.length}／${Object.keys(SECRETS).length}`]] as const).map(([id, name]) => `<button class="btn"${id === on ? ` aria-selected="true"` : ` data-do="${id}"`}>${name}</button>`).join("")}</div>`;
function deities() {
  open("sheet", `<div class="sheet"><button class="btn round x" data-do="back" aria-label="關閉">${ICON.close}</button>${tabs("deities")}
    <p>每尊神有自己的廟，也有自己的本事。</p>
    <ul class="folk">${ROUTE.map((id) => `<li><canvas width="240" height="240" data-who="god ${id}"></canvas><div><b>${GODS[id].name}<i>${GODS[id].temple}</i></b>${GODS[id].gift}<br>${GODS[id].folk}</div></li>`).join("")}</ul></div>`);
}
function folk() {
  const here = run ? new Map<string, number>() : null;
  run?.crowd.forEach((p) => here!.set(p.boss ? "boss" : p.kind, (here!.get(p.boss ? "boss" : p.kind) ?? 0) + 1));
  const known = (id: Kind | "boss") => (id === "boss" ? save.tips.includes("met-boss") : save.met.includes(id)), list = ([...KIND_IDS, "boss"] as const).filter((id) => !here || here.has(id));
  open("sheet", `<div class="sheet"><button class="btn round x" data-do="back" aria-label="關閉">${ICON.close}</button>
    ${run ? `<h2>今晚有誰</h2>` : `${tabs("folk")}`}
    <p>腳下有幾格，就要等幾個人跳。</p>
    <ul class="folk">${list.map((id) => (known(id) || here
      ? `<li><canvas width="240" height="240" data-who="${id}"${save.calm ? "" : " data-many"}></canvas><div><b>${about(id === "boss" ? "plain" : id, id === "boss").name}${here ? `<i>${here.get(id)} 人</i>` : ""}</b>${about(id === "boss" ? "plain" : id, id === "boss").rule}</div>${id === "guard" ? "" : ring(id === "boss" ? 4 : KINDS[id].needs, 0, id === "boss" ? "#8a6bff" : KINDS[id].c)}</li>`
      : `<li class="no"><span></span><div><b>？</b>還沒遇過</div></li>`)).join("")}</ul></div>`);
}
function secrets() {
  open("sheet", `<div class="sheet"><button class="btn round x" data-do="back" aria-label="關閉">${ICON.close}</button>${tabs("secrets")}
    <ul class="secrets">${(Object.keys(SECRETS) as SecretId[]).map((id) => (save.secrets.includes(id) ? `<li class="got"><b>${SECRETS[id].name}</b>${SECRETS[id].done}</li>` : `<li><b>？</b>${SECRETS[id].hint}</li>`)).join("")}</ul></div>`);
}
const SWITCHES = { sfx: "音效", music: "音樂", fast: "動作快一點", calm: "減少晃動" } as const;
function settings() {
  open("sheet", `<div class="sheet"><button class="btn round x" data-do="back" aria-label="關閉">${ICON.close}</button><h2>設定</h2>
    <div>${(Object.keys(SWITCHES) as (keyof typeof SWITCHES)[]).map((id) => `<button class="toggle" data-do="switch" data-id="${id}" aria-pressed="${save[id]}">${SWITCHES[id]}</button>`).join("")}</div>
    ${HOW}
    <ul class="more"><li>連鎖整晚累積，不會歸零。快斷時可以推人一把，讓它接下去。</li><li>人氣 × 連鎖 = 熱度。越熱，隔天能拿的越多。全場一起跳，熱度最高。</li><li>紫色的對手會搶人，招式打不動他。讓他身邊 4 個人跟你跳，他就投降。</li><li>跳的人不到八成就冷場。「十二晚」冷場三次就結束；「遶境」不會結束，冷場後的下一晚會好帶一點。</li><li>遶境時，一間廟跳四晚，第四晚是大醮。跳完就起駕，往下一間廟走，風潮重新開始。</li><li>越多人跳，路人、攤販和陣頭就來得越多。</li></ul>
    ${lesson ? `<div class="foot"><button class="btn" data-do="title">離開教學，回標題</button></div>` : run ? `<div class="foot"><button class="btn" data-do="title">存檔，回標題</button><button class="btn" data-do="again">放棄，重新開始</button></div>` : ""}</div>`);
}

const DO: Record<string, (e: HTMLElement) => void> = {
  tour: () => (save.tour ? resume(save.tour) : gods("tour")),
  twelve: () => (save.run ? resume(save.run) : gods("twelve")),
  daily: () => start(godOf(today()), today()),
  lesson: () => (lesson ? void teach(stage.people.god, lesson.next, lesson.then) : void teach(stage.people.god, "回標題", title)),
  learned: () => (firstTime("lesson"), lesson!.then()),
  god: (e) => god(e.dataset.id as GodId),
  go: setOut,
  again: () => (daily ? begin(godOf(daily), daily) : begin(run!.god, null, !!run!.tour)),
  read: () => read(),
  title,
  onward,
  folk,
  deities,
  secrets,
  settings,
  back: () => (run ? close() : welcome()),
  easier: () => ((save.rank = Math.max(0, save.rank - 1)), persist(), idols()),
  harder: () => ((save.rank = Math.min(save.open, save.rank + 1)), persist(), idols()),
  take: (e) => void take(Number(e.dataset.i)),
  stake: (e) => void plead({ t: "stake", i: Number(e.dataset.i) }),
  pass: () => void plead({ t: "stake", i: null }),
  throw: () => void plead({ t: "throw" }),
  keep: () => void plead({ t: "keep" }),
  switch: (e) => {
    const id = e.dataset.id as keyof typeof SWITCHES;
    save[id] = !save[id];
    e.setAttribute("aria-pressed", String(save[id]));
    persist();
    applySettings();
  },
};

// ---- input ----

/** A finger put down on the square: whether it has moved, and whether it touched the very person already shown. */
let press: { x: number; y: number; moved: boolean; sure: boolean } | null = null;
/** Neighbours closer than this many pixels are hard to tell apart with a fingertip. */
const FINE = 44;
const playing = () => (phase === "play" || phase === "push") && !screen.classList.contains("on");
/** Under a fingertip nothing can be seen, so what is dragged floats above it. */
const under = (e: PointerEvent, dragged: boolean) => stage.seatAt(e.clientX, e.clientY - (dragged && e.pointerType !== "mouse" ? 46 : 0), e.pointerType !== "mouse" || phase === "push", phase === "push" ? stage.people.asked : null);
const go = (seat: number) => void act(phase === "push" ? { t: "push", seat } : { t: "play", hand: held, seat });

$("#cards").addEventListener("pointerdown", (e) => {
  const card = (e.target as HTMLElement).closest<HTMLElement>(".card");
  if (card && phase === "play" && playing()) pick(Number(card.dataset.i));
});
window.addEventListener("pointermove", (e) => {
  if (!playing()) return;
  if (press) {
    if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 12) return;
    press.moved = true;
    return aim(under(e, true), true);
  }
  if (e.pointerType === "mouse") aim(e.target === canvas ? under(e, false) : null);
});
canvas.addEventListener("pointerdown", (e) => {
  if (phase === "title") return void stir(e.clientX, e.clientY);
  // Whoever has seen enough may hurry things along.
  if (phase === "busy" && run) stage.speed = (save.fast ? 1.7 : 1) * 2.4;
  if (!playing()) return;
  hud.say(null);
  point(null);
  const seat = under(e, false);
  if (e.pointerType === "mouse") return aim(seat);
  press = { x: e.clientX, y: e.clientY, moved: false, sure: seat !== null && seat === over };
  if (press.sure) return;
  aim(seat, true);
  // Where people stand close together the camera bends over them, and stays there until the act is on.
  if (phase === "play") stage.bend(seat !== null && stage.grain < FINE ? stage.people.list[seat]! : null);
});
canvas.addEventListener("pointerup", (e) => {
  const p = press, at = stage.g.pick(e.clientX, e.clientY, 0.4, true);
  press = null;
  if (!playing()) return;
  // Those who may be pushed are few and stand in the light, so one tap will do.
  if (phase === "push") return void (over !== null && under(e, false) === over && go(over));
  const beast = under(e, false) === null || e.pointerType === "mouse" ? stage.people.beastAt(at[0], at[2]) : null;
  if (beast) {
    sfx.chirp(beast);
    if (beast === "cat") learn("cat");
    if (under(e, false) === null) return;
  }
  // There is no taking back an act, so a tap first shows what it would do.
  if (over !== null && (e.pointerType === "mouse" ? under(e, false) === over : p?.sure && !p.moved)) go(over);
});
window.addEventListener("pointercancel", () => (press = null));
screen.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-do]");
  if (!el) return void (phase === "title" && screen.dataset.kind === "title" && stir(e.clientX, e.clientY));
  sfx.click();
  DO[el.dataset.do!]!(el);
});
$("#menu").addEventListener("click", () => playing() && (sfx.page(), settings()));
$("#folk").addEventListener("click", () => playing() && (sfx.page(), folk()));
$("#coach").addEventListener("click", (e) => (e.target as HTMLElement).closest("button") && (sfx.click(), DO.learned!(screen)));
$("#rest").addEventListener("click", () => phase === "play" && playing() && (sfx.click(), void act({ t: "rest" })));
$("#let").addEventListener("click", () => phase === "push" && playing() && (sfx.click(), void act({ t: "let" })));

/** Someone steered to with the arrow keys. */
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (screen.classList.contains("on")) return void (["sheet"].includes(screen.dataset.kind!) && DO.back!(screen));
    if (phase === "push" && playing()) void act({ t: "let" });
    else if (playing()) settings();
    return;
  }
  const s = run;
  if (!playing() || !s) return;
  const way = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key], n = Number(e.key);
  if (phase === "play" && n >= 1 && n <= s.hand.length) return pick(n - 1);
  if ((e.key === "Enter" || e.key === " ") && document.activeElement?.tagName !== "BUTTON") return void (over !== null && go(over));
  if (!way) return;
  e.preventDefault();
  if (phase === "push") {
    const all = almost(s), i = over === null ? -1 : all.indexOf(over);
    return aim(all[(i + (way[0] + way[1] > 0 ? 1 : all.length - 1)) % all.length]!);
  }
  const { list } = stage.people, from = over === null ? null : list[over]!;
  if (!from) return aim(square(s).at.get(64 * 128 + 64) ?? 0);
  // Whoever stands nearest in that direction.
  let best = over, near = Infinity;
  for (const j of square(s).near[over!]!) {
    const b = list[j]!, dx = b.hx - from.hx, dz = b.hz - from.hz, off = -(dx * way[0] + dz * way[1]);
    if (off < -0.3 && off < near) (near = off), (best = j);
  }
  aim(best);
});
window.addEventListener("resize", () => {
  stage.resize();
  frame();
  stage.turn(run && phase !== "title" ? run : idle);
});
window.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("visibilitychange", () => pauseAudio(document.hidden));
for (const t of ["pointerdown", "pointerup", "keydown"] as const) window.addEventListener(t, unlockAudio);

// ---- opening ----

stage.onFrame = (dt) => hud.place(dt);
stage.clock = grid;
stage.arrives = sfx.arrive;
applySettings();
stage.resize();
stage.show(idle, false);
if (save.tour) stage.lead(save.tour.god);
{
  const bar = $("#load i"), all = stage.needs;
  let built = 0;
  await Promise.all([stage.g.open(), ...all.map((m) => stage.g.load(m).then(() => (bar.style.width = `${(++built / all.length) * 100}%`)))]);
}
prepareAudio();
// Measuring takes a moment and looks odd, so the loading screen stays until it is over: whoever sees the title can play.
stage.view = "title";
stage.update(0);
await stage.tune();
title();
stage.update(0);
stage.start();
stage.invite();
