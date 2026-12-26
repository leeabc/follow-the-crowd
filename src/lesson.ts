/**
 * The first dance, with somebody at your side: one thing to do at a time, and the reason for it. The crowd of this night is made up so that everything that
 * matters happens in it once: the dance passes on, it is about to break and somebody has to be pushed, the square boils, and the night is won.
 */
import type { Kind, MoveId } from "./content.ts";
import { newGame } from "./rules.ts";
import type { Action, State } from "./rules.ts";

/** What has been done that the rules know nothing about: whether somebody was looked at first, and the act in hand. */
export interface Before { looked: boolean; card: MoveId | undefined }
export interface Lesson {
  title: string;
  /** `at` is how long the chain has to be for the square to boil, `left` how many acts are left. A fingertip has to touch twice, a mouse only points first. */
  say: (o: { touch: boolean; at: number; left: number }) => string;
  /** Said while everybody can see what comes of it. */
  watch?: string;
  /** Who is meant, which act it takes, or that the night is to be called one. */
  seat?: number;
  card?: MoveId;
  rest?: boolean;
  done: (s: State, before: Before) => boolean;
}
/** Where it begins, who has to be pushed, and where the second act has to go. */
const FIRST = 11, PUSHED = 3, SECOND = 9;
export const LESSONS: readonly Lesson[] = [
  {
    title: "看腳下的格子", seat: FIRST, card: "stomp", done: (s, b) => b.looked || !!s.flow || s.played > 0,
    say: ({ touch }) => `腳下有幾格，就要等旁邊幾個人跳。${touch ? "先點一下發亮的人。" : "先把滑鼠移到發亮的人身上。"}`,
  },
  {
    title: "跳過去！", seat: FIRST, card: "stomp", done: (s) => !!s.flow || s.played > 0, watch: "看！格子一亮滿，他就跟著跳，再去帶動旁邊的人。",
    say: ({ touch }) => `腳下出現光圈的，就是會跟著跳的人。${touch ? "再點他一次" : "點下去"}，跳！`,
  },
  { title: "差一個，推他一把", seat: PUSHED, done: (s) => !s.pushes, watch: "接上了！連鎖又跑起來了。", say: () => "連鎖快斷了。這個人只差 1 格，點他，推一把！" },
  { title: "換一招", card: "crackers", done: (s, b) => b.card === "crackers" || s.played > 1, say: ({ at }) => `連鎖會一直累積，連到 ${at} 拍就全場沸騰，每個人都少等 1 個。選「鞭炮」。` },
  { title: "點燃它", seat: SECOND, card: "crackers", done: (s) => s.played > 1, watch: "連鎖夠長，沸騰了！每個人都少等 1 個。", say: ({ touch }) => `鞭炮一次帶走一整排。點發亮的人${touch ? "，再點一次" : ""}。` },
  { title: "過關了！", rest: true, done: () => false, say: ({ left }) => `八成的人在跳就過關。剩下 ${left} 招可以繼續拚全場一起跳，也可以留到明晚。這次先按「收工」。` },
];
/** Which of them it is the turn of. */
export const lessonOf = (s: State, before: Before) => LESSONS.findIndex((x) => !x.done(s, before));
/** Whether an action is the one that has just been asked for. */
export function asked(s: State, before: Before, a: Action): boolean {
  const { seat, card, rest } = LESSONS[lessonOf(s, before)]!;
  if (a.t === "play") return a.seat === seat && s.hand[a.hand] === card;
  return a.t === "push" ? a.seat === seat && !card : a.t === "rest" && !!rest;
}
/** Row by row: kids, easy people, plain ones, and those who are afraid of making fools of themselves. */
const CROWD = "ss ppeep ekpkkkpp epppppp epekeppe pppps ep", WHO: Record<string, Kind> = { k: "kid", e: "easy", p: "plain", s: "stiff" };
/** The night it all happens on. Whoever dances ahead in the picture, it goes by the rules of a god who changes nothing about it. */
export function firstNight(): State {
  const s = newGame(1, { god: "guan" });
  s.crowd = [...CROWD.replaceAll(" ", "")].map((c) => ({ kind: WHO[c]!, act: 0, warm: 0, mate: -1, boss: false }));
  return Object.assign(s, { hand: ["stomp", "stomp", "crackers"], bag: ["drum", "rockets"], pushes: 1 });
}
