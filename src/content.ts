/** Everything with a name: people, moves, fashions, troubles, secrets. Numbers that shape the game live here too. */

export type Kind = "kid" | "easy" | "plain" | "stiff" | "elder" | "rebel" | "star" | "pair" | "band" | "press" | "guard";

export interface KindDef {
  name: string;
  /** One line, shown when someone is looked at. */
  rule: string;
  /** Neighbours that have to follow before they do. */
  needs: number;
}
/** From light to dark: whoever is quick to follow wears bright clothes, so that a crowd can be read like a map. */
export const KINDS: Record<Kind, KindDef> = {
  kid: { name: "小孩", rule: "身邊有 1 個人跟，就跟", needs: 1 },
  easy: { name: "隨和的人", rule: "身邊有 2 個人跟，就跟", needs: 2 },
  plain: { name: "路人", rule: "身邊有 3 個人跟，才跟", needs: 3 },
  stiff: { name: "怕尷尬的人", rule: "身邊有 4 個人跟，才跟", needs: 4 },
  elder: { name: "老頑固", rule: "身邊有 5 個人跟，才跟", needs: 5 },
  rebel: { name: "反骨", rule: "只有 1、2 個人跟時才跟，多了就不跟", needs: 1 },
  star: { name: "網紅", rule: "3 個人跟才跟；他一個抵兩個", needs: 3 },
  pair: { name: "情侶", rule: "一個跟了，另一個不管在哪都會跟", needs: 3 },
  band: { name: "街頭藝人", rule: "他跟了，身邊的人都更容易跟", needs: 3 },
  press: { name: "記者", rule: "帶動他，連鎖多算 5 拍", needs: 3 },
  guard: { name: "警衛", rule: "不會跟，也不會讓開", needs: 99 },
};
export const KIND_IDS = Object.keys(KINDS) as Kind[];

export type MoveId = "clap" | "wave" | "dash" | "whisper" | "stars" | "hype" | "vow" | "call" | "horn" | "turn" | "twin" | "drum";
export interface MoveDef {
  name: string;
  text: string;
}
export const MOVES: Record<MoveId, MoveDef> = {
  clap: { name: "拍手", text: "帶動中心和身邊 6 人" },
  wave: { name: "人浪", text: "帶動一整排 9 人" },
  dash: { name: "穿場", text: "斜斜穿過人群，帶動 9 人" },
  whisper: { name: "耳語", text: "只帶動 1 人，但從第 10 拍算起" },
  stars: { name: "點火", text: "隔一個帶動一個，共 7 人" },
  hype: { name: "起鬨", text: "帶動 1 人，兩圈內的人今晚都更容易跟" },
  vow: { name: "約定", text: "帶動 7 人，他們絕不變心" },
  call: { name: "吆喝", text: "帶動 1 人，和四圈內的小孩、隨和的人" },
  horn: { name: "大聲公", text: "帶動兩圈，共 19 人" },
  turn: { name: "挖角", text: "帶動 1 人，和三圈內對手的人" },
  twin: { name: "分身", text: "場子對面同一個位置，也帶動 7 人" },
  drum: { name: "鼓點", text: "帶動 3 人，這一招熱度 3 倍" },
};
export const MOVE_IDS = Object.keys(MOVES) as MoveId[];
export const STARTERS: MoveId[] = ["clap", "clap", "clap", "wave", "wave", "dash", "whisper", "hype"];

/** Moves a night has, moves to choose from, and flops until the crowd goes home. */
export const TURNS = 5;
export const HAND = 3;
export const FLOPS = 3;
/** People in the square, night by night. */
export const SIZES = [100, 125, 150, 175, 205, 235, 265, 300, 335, 370, 405, 440] as const;
export const LAST_NIGHT = SIZES.length;
/**
 * Who comes, by night: shares of the whole crowd in percent; everyone else is plain.
 * The first crowd is only waiting for someone to begin. From the third on no single move carries a whole square, however well it is placed:
 * the crowd is just too stiff for that, and it takes a few fashions of your own until it tips.
 */
export const mixOf = (night: number): Partial<Record<Kind, number>> => {
  const n = Math.min(night, 40), late = Math.max(0, n - 3), fresh = Math.max(0, 3 - n) / 2;
  return {
    kid: 3 + 5 * fresh, easy: 9 + 15 * fresh - Math.min(4, late * 0.3), stiff: 26 - 20 * fresh + Math.min(12, late * 0.6), elder: n > 4 ? Math.min(9, (n - 3) * 0.7) : 0,
    rebel: n > 2 ? 4 : 0, star: n > 3 ? 3 : 0, pair: n > 1 ? 4 : 0, band: n > 4 ? 2 : 0, press: n > 5 ? 2 : 0, guard: n > 6 ? 2 : 0,
  };
};
/** Share of the crowd that follows at the end, and what the night is worth then. */
export const SHARES = [
  { at: 0.25, times: 1.25, name: "有人在跟" },
  { at: 0.5, times: 1.6, name: "過半了" },
  { at: 0.75, times: 2.2, name: "擋不住了" },
  { at: 0.9, times: 3, name: "整片都是" },
  { at: 1, times: 5, name: "全場" },
] as const;
/** Taking someone from a rival counts for this much. */
export const DEFECT = 2;
/** Winning over the rival himself, in beats' worth of heat, and how large a circle of his people loses faith. */
export const CAPTURE = 60;
export const WHISPER_BEAT = 9;
export const PRESS_BEATS = 5;
/** Heat a night has to reach, measured against how bots of different skill really do. */
export const GOALS = [500, 600, 650, 800, 1400, 1900, 2400, 2800, 3600, 4900, 6800, 10500] as const;
/** How far a night went beyond what was asked. */
export const GLORY = [
  { at: 1, name: "夠熱了", c: "#ffb347" },
  { at: 2, name: "沸騰", c: "#ff6b5e" },
  { at: 4, name: "瘋了", c: "#ff5ecb" },
  { at: 8, name: "失控", c: "#8f7bff" },
  { at: 16, name: "傳說", c: "#7ff3ff" },
] as const;
export const gloryOf = (heat: number, goal: number) => GLORY.filter((g) => heat >= goal * g.at).length;
export const ENDLESS = 1.3;
export const MAX_RANK = 8;
export const RANK_STEP = 1.15;

export type LawId =
  | "echo" | "mood" | "trend" | "school" | "loud" | "defect" | "loyal" | "encore" | "wide" | "spark" | "finale" | "full" | "lovers" | "idol"
  | "party" | "revolt" | "edge" | "domino" | "boom" | "thaw" | "respect" | "early" | "roll" | "cheer" | "foresee" | "gossip" | "charm" | "swarm";
export interface LawDef { name: string; text: string; max: number }
export const LAWS: Record<LawId, LawDef> = {
  echo: { name: "回音", text: "第 10 拍以後，熱度再加一倍", max: 3 },
  mood: { name: "好心情", text: "隨和的人只要 1 個人跟就跟", max: 1 },
  trend: { name: "跟風", text: "第 24 拍以後，所有人都更容易跟（再拿提早 6 拍）", max: 3 },
  school: { name: "放學", text: "每晚多來一群小孩", max: 3 },
  loud: { name: "大嗓門", text: "你直接帶動的人，每人多算 10 拍", max: 3 },
  defect: { name: "策反", text: "帶走對手的人，熱度再加 4 倍", max: 2 },
  loyal: { name: "死忠", text: "跟了你的人不會散，也更難被搶", max: 1 },
  encore: { name: "安可", text: "每晚多一招", max: 3 },
  wide: { name: "多準備", text: "每次多一招可以選", max: 1 },
  spark: { name: "起手式", text: "每晚第一招，多算 8 拍", max: 2 },
  finale: { name: "壓軸", text: "每晚最後一招，熱度 3 倍", max: 2 },
  full: { name: "滿場", text: "全場都跟時，再乘 2", max: 2 },
  lovers: { name: "情人節", text: "情侶變多，帶動另一半多算 3 拍", max: 2 },
  idol: { name: "追星", text: "網紅變多，一個抵三個", max: 1 },
  party: { name: "街頭派對", text: "街頭藝人變多，影響到第二圈", max: 1 },
  revolt: { name: "叛逆期", text: "反骨變多，而且值 8 倍", max: 2 },
  edge: { name: "邊緣人", text: "站在最外圈的人，值 4 倍", max: 2 },
  domino: { name: "骨牌", text: "一拍只有 1、2 個人跟時，值 6 倍", max: 2 },
  boom: { name: "炸場", text: "一拍有 6 人以上跟，那拍加倍", max: 3 },
  thaw: { name: "破冰", text: "第 12 拍以後，怕尷尬的人變得跟路人一樣", max: 1 },
  respect: { name: "敬老", text: "老頑固值 15 倍", max: 2 },
  early: { name: "見好就收", text: "全場都跟時，每剩一招再加五成", max: 2 },
  roll: { name: "一氣呵成", text: "連續兩招都超過 6 拍，第二招加倍", max: 2 },
  cheer: { name: "再來一次", text: "抹掉一次冷場（整局最多兩次）", max: 2 },
  foresee: { name: "看得遠", text: "多預見 3 拍", max: 2 },
  gossip: { name: "口耳相傳", text: "每一招都多算 3 拍", max: 3 },
  charm: { name: "魅力", text: "所有熱度 +25%", max: 99 },
  swarm: { name: "人多勢眾", text: "每晚多來 30 人，小孩也多", max: 3 },
};
export const LAW_IDS = Object.keys(LAWS) as LawId[];

export type TroubleId = "rain" | "dark" | "patrol" | "duel" | "cold" | "curfew";
export const TROUBLES: Record<TroubleId, { name: string; text: string }> = {
  rain: { name: "下雨", text: "隨和的人躲雨，變得跟路人一樣" },
  dark: { name: "停電", text: "看不出誰會跟" },
  patrol: { name: "巡邏", text: "警衛變多了" },
  duel: { name: "對手叫陣", text: "多一個對手，搶人更兇" },
  cold: { name: "寒流", text: "身邊不到 3 個人跟的，馬上散掉" },
  curfew: { name: "宵禁", text: "今晚少兩招" },
};
export const TROUBLE_IDS = Object.keys(TROUBLES) as TroubleId[];
/** Nights that bring trouble. The last one always brings a duel. */
export const TROUBLE_EVERY = 4;

/**
 * The crowd that follows cannot grow beyond everybody, while what is asked for grows for ever. From this night on the temple offers a way out:
 * two wooden blocks are thrown, and the gods say yes, laugh, or say no. It is never the last chance that is put at stake.
 */
export const ASK_FROM = 15;
export const ASK_EVERY = 3;
/** What all heat is multiplied by, for good, after so many times yes. */
export const RUNGS = [1.6, 2.5, 4, 7, 12] as const;
/** One flat side up and one down is a yes: half of all throws. Both flat sides up are a laugh, which counts for nothing; both down are a no. */
export type Cup = "yes" | "laugh" | "no";
export const CUPS: Record<Cup, { name: string; text: string; odds: number }> = {
  yes: { name: "聖筊", text: "神明答應了", odds: 0.5 },
  laugh: { name: "笑筊", text: "神明在笑，再擲一次", odds: 0.25 },
  no: { name: "陰筊", text: "神明不答應", odds: 0.25 },
};

export type SecretId = "all" | "alone" | "long" | "late" | "both" | "clean" | "lovers" | "rebels" | "elders" | "once" | "thrice" | "cat" | "whisper" | "legend";
export const SECRETS: Record<SecretId, { name: string; hint: string; done: string }> = {
  all: { name: "一呼百應", hint: "讓所有人都跟", done: "全場都跟了你" },
  once: { name: "一招就夠", hint: "只用一招，就讓全場都跟", done: "第一招就帶動全場" },
  whisper: { name: "竊竊私語", hint: "有些事，小聲說就好", done: "一句耳語，傳了 100 個人" },
  long: { name: "停不下來", hint: "一招能傳多遠？", done: "一招連鎖 50 拍" },
  late: { name: "最後一刻", hint: "別太早放棄對手", done: "用最後一招收服對手" },
  both: { name: "一箭雙鵰", hint: "對手多的時候，機會也多", done: "一招收服兩個對手" },
  lovers: { name: "有情人", hint: "情侶不管多遠都會跟", done: "一招帶動 6 對情侶" },
  rebels: { name: "一起反骨", hint: "反骨的人湊在一起，還算反骨嗎？", done: "一招帶動 10 個反骨" },
  elders: { name: "老當益壯", hint: "最難的人，最值得等", done: "一招帶動 12 個老頑固" },
  alone: { name: "沒人理你", hint: "天亮時，只剩你一個", done: "一整晚，沒有人留下來跟你" },
  clean: { name: "從不冷場", hint: "一次都別失手", done: "十二個晚上，沒有一次冷場" },
  thrice: { name: "連三聖筊", hint: "神明連續答應三次", done: "連擲三個聖筊" },
  cat: { name: "貓不從眾", hint: "廣場上有誰，怎麼樣都不跟？", done: "你摸了那隻誰也不跟的貓" },
  legend: { name: "傳說的一晚", hint: "熱度衝到最高", done: "熱度是目標的 16 倍" },
};
