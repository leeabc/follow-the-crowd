/** Everything with a name: people, acts, fashions, troubles, secrets. Numbers that shape the game live here too. */

export type Kind = "kid" | "easy" | "plain" | "stiff" | "elder" | "rebel" | "star" | "pair" | "band" | "press" | "guard";

export interface KindDef {
  name: string;
  /** What makes them different, in one line. How many they wait for is written at their feet. */
  rule: string;
  /** Neighbours that have to dance before they do: so many cells at their feet. */
  needs: number;
  /** What they add to the crowd once they dance. */
  worth: number;
  /** Their colour: that of their clothes, and of the cells at their feet. */
  c: string;
}
export const KINDS: Record<Kind, KindDef> = {
  kid: { name: "小孩", rule: "最好帶，1 個人跳就跟", needs: 1, worth: 1, c: "#ffd21f" },
  easy: { name: "隨和的人", rule: "2 個人跳就跟", needs: 2, worth: 1, c: "#4fdc7c" },
  plain: { name: "路人", rule: "3 個人跳才跟", needs: 3, worth: 1, c: "#3fa2ff" },
  stiff: { name: "怕尷尬的人", rule: "4 個人跳才敢跟", needs: 4, worth: 1, c: "#c9d2e0" },
  elder: { name: "老頑固", rule: "5 個人跳才肯跟，人氣算 3", needs: 5, worth: 3, c: "#d9793a" },
  rebel: { name: "反骨", rule: "趁身邊只有 1、2 個人跳時帶走他，多了就不跟。人氣算 3", needs: 1, worth: 3, c: "#ff2f3d" },
  star: { name: "網紅", rule: "他一個抵 3 個人，人氣也算 3", needs: 3, worth: 3, c: "#ff6ac8" },
  pair: { name: "情侶", rule: "一個跳了，另一半在哪都會跟", needs: 3, worth: 1, c: "#ff8fa6" },
  band: { name: "街頭藝人", rule: "他一跳，身邊的人都少等 1 個", needs: 3, worth: 1, c: "#ff9a2e" },
  press: { name: "記者", rule: "帶到他，連鎖 +3", needs: 3, worth: 1, c: "#4fe3ff" },
  guard: { name: "警衛", rule: "不會跳，也不會讓開", needs: 99, worth: 0, c: "#5a6a86" },
};
export const KIND_IDS = Object.keys(KINDS) as Kind[];
/** Neighbours one of these counts for. */
export const STAR = 3;

export type MoveId = "stomp" | "crackers" | "rockets" | "drum" | "hops" | "wheel" | "lion" | "dragon" | "palanquin" | "bass" | "twin" | "lantern" | "thread";
export interface MoveDef {
  name: string;
  text: string;
}
/** What the Prince can do, as at any temple fair. */
export const MOVES: Record<MoveId, MoveDef> = {
  stomp: { name: "踩地", text: "重重一踩，震起 7 人" },
  crackers: { name: "鞭炮", text: "一整排 9 人，一路炸過去" },
  rockets: { name: "沖天炮", text: "炸向附近最好帶的 8 人" },
  drum: { name: "大鼓", text: "帶 1 人，兩圈內每人少等 1 個" },
  hops: { name: "三連跳", text: "連踩三個地方，各帶 3 人" },
  wheel: { name: "風火輪", text: "繞一大圈，圍起 12 人" },
  lion: { name: "舞獅", text: "專挑兩圈內最難帶的 7 人" },
  dragon: { name: "舞龍", text: "金龍鑽過人群，帶起 15 人" },
  palanquin: { name: "神轎", text: "從頭衝到尾，帶起一整排" },
  bass: { name: "重低音", text: "震起整整兩圈，19 人" },
  twin: { name: "分身", text: "對面也跳下一個你，各震 7 人" },
  lantern: { name: "天燈", text: "只帶 1 人，但連鎖從 5 算起" },
  thread: { name: "紅線", text: "帶 1 人，和最近 8 個同一種人" },
};
export const MOVE_IDS = Object.keys(MOVES) as MoveId[];
/** Acts that come with a whole troupe. */
export const TROUPE: readonly MoveId[] = ["lion", "dragon", "palanquin"];

/** Those who dance ahead of everybody, each at home in a temple of their own. */
export type GodId = "nezha" | "mazu" | "guan" | "tudi" | "yue" | "xie";
export interface GodDef {
  name: string;
  /** Who they are, in a line for people who have never heard of them; and what they are good at. */
  who: string;
  gift: string;
  c: string;
  /** The acts they set out with. The last one is their own. */
  deck: readonly MoveId[];
  temple: string;
  /** Who lives around the temple: what is said about it, and shares of the crowd that come on top of the usual ones. */
  folk: string;
  mix: Partial<Record<Kind, number>>;
}
const BASICS = ["stomp", "stomp", "crackers", "crackers", "rockets", "drum", "hops"] as const;
export const GODS: Record<GodId, GodDef> = {
  nezha: { name: "三太子", who: "踩著風火輪的少年神", gift: "早 5 拍沸騰", c: "#ff5a3c", deck: [...BASICS, "wheel"], temple: "太子宮", folk: "這一帶小孩特別多", mix: { kid: 7 } },
  mazu: { name: "媽祖", who: "守護海上的人", gift: "出招前多看 2 拍，每晚多推 1 次", c: "#36c6b4", deck: [...BASICS, "lantern"], temple: "天后宮", folk: "漁港的人最隨和", mix: { easy: 7 } },
  guan: { name: "關公", who: "最講義氣的武神", gift: "反骨服他，對手少等 1 個就投降", c: "#3fae5a", deck: [...BASICS, "lion"], temple: "武聖宮", folk: "山城的街頭藝人多", mix: { band: 3 } },
  tudi: { name: "土地公", who: "照顧每一塊田的老人家", gift: "每次多一樣可以選，老頑固少等 1 個", c: "#ffb52e", deck: [...BASICS, "drum"], temple: "福德宮", folk: "鄉下的老頑固多", mix: { elder: 5 } },
  yue: { name: "月老", who: "替人牽紅線的老人家", gift: "每招多牽 2 個同一種人，多遠都行", c: "#ff6f9f", deck: [...BASICS, "thread"], temple: "月老宮", folk: "來求姻緣的情侶多", mix: { pair: 8 } },
  xie: { name: "七爺八爺", who: "夜裡巡街的好兄弟", gift: "每晚多一招，但少推 1 次", c: "#8f9bff", deck: [...BASICS, "twin"], temple: "城隍廟", folk: "老街的反骨多", mix: { rebel: 4 } },
};
/** The way from temple to temple. After the last of them it begins anew. */
export const ROUTE: readonly GodId[] = ["nezha", "mazu", "tudi", "guan", "yue", "xie"];
/** Nights a run of twelve stays in one place. */
export const STAY = 3;
/** Nights a procession stays: the crowd grows from one to the next, and the last of them is the great one. How much smaller or larger it is than usual, in nights of a run of twelve. */
export const SWELL = [-3, -2, -1, 1] as const;
export const LEGS = SWELL.length;

/** Acts a night has, acts to choose from, how often somebody may be pushed, and cold nights until nobody comes any more. */
export const TURNS = 4;
export const HAND = 3;
export const PUSHES = 2;
export const FLOPS = 3;
/** People in the square, night by night: few enough at first to know every one of them. */
export const SIZES = [37, 48, 61, 75, 91, 108, 125, 143, 162, 180, 199, 217] as const;
export const LAST_NIGHT = SIZES.length;
/** Night on which somebody of a kind comes for the first time: one new face at a time. */
export const DEBUT: Partial<Record<Kind | "boss", number>> = { stiff: 2, boss: 3, pair: 4, star: 5, elder: 6, band: 7, press: 8, rebel: 9, guard: 10 };
/**
 * Who comes, by night: shares of the whole crowd in percent; everyone else is plain. Before it boils a dance has to die out in a crowd like this, or
 * the first act would carry through the whole square; once everybody waits for one neighbour fewer nothing can stop it. The later the night and the
 * higher the rank, the fewer are quick to follow and the more are shy.
 */
export const mixOf = (night: number, rank = 0): Partial<Record<Kind, number>> => {
  const hard = Math.min(1.7, Math.max(0, Math.min(1.12, (night - 2) / 9) + 0.09 * rank + 0.03 * Math.max(0, night - LAST_NIGHT))), on = (k: Kind, share: number) => (night >= DEBUT[k]! ? share : 0);
  return {
    kid: night < 3 ? 8 : 6, easy: night < 3 ? 14 : Math.max(1, 12 - 7 * hard), stiff: on("stiff", 15 + 29 * hard), elder: on("elder", 3 + Math.min(8, (night - 6) * 0.5)),
    pair: on("pair", 5), star: on("star", 2), band: on("band", 2.5), press: on("press", 2), rebel: on("rebel", 4), guard: on("guard", 2),
  };
};
/** Beats a chain gains by a reporter, and by winning over the rival. */
export const PRESS = 3;
export const CAPTURE = 5;
/** Beats a sky lantern starts out with. */
export const LANTERN = 4;
/** Share of the crowd that has to dance before the acts run out. Nothing else is asked of anybody. */
export const PASS = 0.8;
/** Beats of the chain, night by night, after which the square boils: from then on everybody waits for one neighbour fewer, and even rebels give in. */
export const FEVERS = [12, 18, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const;
/** What an act is multiplied by when nobody is left standing; every act not needed for it counts once more. */
export const FULL = 2;
/** Heat of a good night. It decides what a night is worth, never whether it is won. */
export const PARS = [2000, 4000, 7000, 10000, 15000, 20000, 28000, 36000, 50000, 62000, 75000, 90000] as const;
/** How hot a night was, by how many times the heat of a good one, and what everybody brings along for it. Later gifts come on top of earlier ones. */
export const GLORY = [
  { at: 1, name: "熱場", c: "#ffb347", gift: "多一樣可以選" },
  { at: 2, name: "發燙", c: "#ff6b5e", gift: "明晚多推 1 次" },
  { at: 4, name: "瘋了", c: "#ff5ecb", gift: "可以拿兩樣" },
  { at: 8, name: "失控", c: "#8f7bff", gift: "明晚多推 2 次" },
  { at: 16, name: "傳說", c: "#7ff3ff", gift: "可以拿三樣" },
] as const;
export const gloryOf = (heat: number, par: number) => GLORY.filter((g) => heat >= par * g.at).length;
/** After the last night a good night is hotter every night, and every night a little more than that; and more and more people have seen it all and wait for one more. */
export const ENDLESS = 1.08;
export const STEEPER = 1.006;
export const WEARY = 0.05;
export const MAX_RANK = 8;

export type LawId =
  | "school" | "swarm" | "kids" | "idol" | "respect" | "revolt" | "edge" | "lovers" | "spark" | "finale" | "gossip" | "boom" | "scoop" | "encore" | "echo"
  | "mood" | "thaw" | "trend" | "party" | "hand" | "heave" | "wide" | "quake" | "powder" | "troupe" | "defect" | "loyal" | "full" | "cheer" | "foresee" | "charm";
export interface LawDef { name: string; text: string; max: number; /** Kind it is about, who has to have been seen before. */ who?: Kind | "boss" }
export const LAWS: Record<LawId, LawDef> = {
  school: { name: "放學", text: "每晚多來一群小孩", max: 3 },
  swarm: { name: "人多勢眾", text: "每晚多來 25 人", max: 3 },
  kids: { name: "孩子王", text: "每個小孩，人氣 +1", max: 3 },
  idol: { name: "追星", text: "網紅變多，每個人氣 +3", max: 2, who: "star" },
  respect: { name: "敬老", text: "每個老頑固，人氣 +4", max: 2, who: "elder" },
  revolt: { name: "叛逆期", text: "反骨變多，每個人氣 +4", max: 2, who: "rebel" },
  edge: { name: "邊緣人", text: "站在最外圈的人，人氣 +1", max: 2 },
  lovers: { name: "情人節", text: "情侶變多，每個人氣 +2", max: 2, who: "pair" },
  spark: { name: "起手式", text: "每晚第一招，連鎖 +3", max: 3 },
  finale: { name: "壓軸", text: "每晚最後一招，熱度 ×2", max: 2 },
  gossip: { name: "口耳相傳", text: "每一招，連鎖 +1", max: 4 },
  boom: { name: "炸場", text: "一拍有 8 人以上跟，連鎖多 +1", max: 2 },
  scoop: { name: "頭條", text: "記者變多，連鎖再 +2", max: 2, who: "press" },
  encore: { name: "安可", text: "每晚多一招", max: 2 },
  echo: { name: "回音", text: "沸騰的時候，熱度 ×1.5", max: 3 },
  mood: { name: "好心情", text: "隨和的人少等 1 個", max: 1 },
  thaw: { name: "破冰", text: "怕尷尬的人少等 1 個", max: 2, who: "stiff" },
  trend: { name: "跟風", text: "早 4 拍沸騰", max: 3 },
  party: { name: "街頭派對", text: "街頭藝人變多，影響到第二圈", max: 1, who: "band" },
  hand: { name: "貴人", text: "每晚多推 1 次", max: 3 },
  heave: { name: "用力推", text: "每推一把，連鎖多 +2", max: 2 },
  wide: { name: "多準備", text: "每次多一招可以選", max: 1 },
  quake: { name: "地震", text: "踩地、分身：震到的人，身邊的人都少等 1 個", max: 1 },
  powder: { name: "加料", text: "鞭炮、沖天炮多帶 4 人", max: 2 },
  troupe: { name: "大陣頭", text: "舞龍、舞獅、神轎，熱度 ×2", max: 2 },
  defect: { name: "策反", text: "收服對手時，連鎖再 +5", max: 2, who: "boss" },
  loyal: { name: "死忠", text: "對手搶不走已經在跳的人", max: 1, who: "boss" },
  full: { name: "滿場", text: "全場一起跳時，熱度再 ×2", max: 2 },
  cheer: { name: "再來一次", text: "抹掉一次冷場（整局最多兩次）", max: 2 },
  foresee: { name: "看得遠", text: "出招前，多看到 2 拍", max: 2 },
  charm: { name: "魅力", text: "所有熱度 +30%", max: 99 },
};
export const LAW_IDS = Object.keys(LAWS) as LawId[];

export type TroubleId = "rain" | "dark" | "patrol" | "duel" | "cold" | "curfew";
export const TROUBLES: Record<TroubleId, { name: string; text: string }> = {
  rain: { name: "下雨", text: "隨和的人躲雨，要多等 1 個" },
  dark: { name: "停電", text: "看不到誰還差幾個人" },
  patrol: { name: "巡邏", text: "警衛變多了" },
  duel: { name: "對手叫陣", text: "多一個對手，搶人更兇" },
  cold: { name: "寒流", text: "落單的人，跳一下就停" },
  curfew: { name: "宵禁", text: "今晚少一招" },
};
export const TROUBLE_IDS = Object.keys(TROUBLES) as TroubleId[];
/** Nights that bring trouble. The last one always brings a duel. */
export const TROUBLE_EVERY = 4;

/**
 * People get harder to please for ever. From this night on the temple offers help: two wooden blocks are thrown, and the gods say yes, laugh, or say no.
 * It is never the last chance that is put at stake.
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

export type SecretId = "all" | "alone" | "long" | "late" | "both" | "clean" | "lovers" | "rebels" | "elders" | "once" | "thrice" | "cat" | "lantern" | "shove" | "legend" | "round" | "gods";
export const SECRETS: Record<SecretId, { name: string; hint: string; done: string }> = {
  all: { name: "一呼百應", hint: "讓所有人都跳", done: "全場一起跳" },
  once: { name: "一招就夠", hint: "只用一招，就讓全場都跳", done: "第一招就帶動全場" },
  lantern: { name: "星星之火", hint: "一盞燈，能點亮多少人？", done: "一盞天燈，帶起 40 個人" },
  long: { name: "停不下來", hint: "一招能傳多遠？", done: "一招連了 20 拍" },
  shove: { name: "臨門一腳", hint: "快斷的時候，別太早放棄", done: "推一把，又連了 6 拍" },
  late: { name: "最後一刻", hint: "別太早放棄對手", done: "用最後一招收服對手" },
  both: { name: "一箭雙鵰", hint: "對手多的時候，機會也多", done: "一招收服兩個對手" },
  lovers: { name: "有情人", hint: "情侶不管多遠都會跟", done: "一招帶動 4 對情侶" },
  rebels: { name: "一起反骨", hint: "反骨的人湊在一起，還算反骨嗎？", done: "一招帶動 5 個反骨" },
  elders: { name: "老當益壯", hint: "最難的人，最值得等", done: "一招帶動 8 個老頑固" },
  alone: { name: "沒人理你", hint: "天亮時，只剩你一個", done: "一整晚，沒有人跟你跳" },
  clean: { name: "從不冷場", hint: "一次都別失手", done: "十二個晚上，沒有一次冷場" },
  thrice: { name: "連三聖筊", hint: "神明連續答應三次", done: "連擲三個聖筊" },
  cat: { name: "貓不從眾", hint: "廣場上有誰，怎麼樣都不跟？", done: "你摸了那隻誰也不跟的貓" },
  round: { name: "六廟走透透", hint: "路沒有盡頭，但會繞回來", done: "遶境走完六間廟" },
  gods: { name: "眾神雲集", hint: "每尊神都想出來走走", done: "請過每一尊神帶頭" },
  legend: { name: "傳說的一晚", hint: "熱度衝到最高", done: "一個晚上，熱度衝到「傳說」" },
};
