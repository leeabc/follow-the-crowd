/** Everyone who comes to the square. Each kind has one colour, one thing about it that nobody else has, and several people who look nothing alike. */
import { body, BASE, cloth, DYE, head, model, PALM, scalp, shine } from "./chibi.ts";
import type { Doll } from "./chibi.ts";
import { BEASTS } from "./folk/beasts.ts";
import { DEAR } from "./folk/dear.ts";
import { GROWN } from "./folk/grown.ts";
import { LOUD } from "./folk/loud.ts";
import { TRADE } from "./folk/trade.ts";
import { YOUNG } from "./folk/young.ts";
import { TROUPE } from "./folk/troupe.ts";
import { GODS_AS_DOLLS } from "./shrines/index.ts";

/** Kinds of the rules first, in no order that matters, then the rival and the player, and those who are only there. */
export const WHO = ["kid", "easy", "plain", "stiff", "elder", "rebel", "star", "pair", "band", "press", "guard", "boss", "prince", "vendor", "guest", "player", "cat", "dog"] as const;
export type Who = (typeof WHO)[number];
/** Things held up in one hand. They are drawn like people of which nothing else can be seen. */
export const ITEMS = ["stick", "stickR", "umbrella"] as const;
export type Item = (typeof ITEMS)[number];

const FOLK: Record<string, Doll> = { ...YOUNG, ...GROWN, ...LOUD, ...DEAR, ...TRADE, ...TROUPE, ...GODS_AS_DOLLS, ...BEASTS };
// Until everybody has been made anew somebody stands in for them.
for (const who of WHO) FOLK[who] ??= model({ ...BASE, top: cloth("#888888"), bottom: cloth("#555555") }, (k) => (body(k), head(k, () => scalp(k))));
/** The people there are of every kind, by the names of their models. */
export const LOOKS = Object.fromEntries(WHO.map((who) => [who, Object.keys(FOLK).filter((name) => name.split(" ")[0] === who)])) as unknown as Record<Who, readonly string[]>;

/** A stick of light in the colour of the beat its bearer followed on. */
const stick = (part: "armL" | "armR", s: number) => model({ light: { ...shine("#ffffff", 1), s: DYE.own } }, (k) => k.moving(part, () => k.at(s * PALM[0], PALM[1] + 0.02, PALM[2], () => k.turn(180, 0, 0, () => k.lathe([[0.026, 0], [0.03, 0.03], [0.03, 0.3], [0, 0.325]], 8, { m: "light" })))));
const THINGS: Record<Item, Doll> = {
  stick: stick("armL", 1),
  stickR: stick("armR", -1),
  umbrella: model({ silk: cloth("#e0503a", DYE.silk), rod: cloth("#3a3236") }, (k) => {
    k.tube([[-0.2, 0.2, 0.05], [-0.16, 1.2, 0]], 0.012, { m: "rod", sides: 5 });
    k.at(-0.12, 1.06, 0, () => k.lathe([[0.46, 0], [0.38, 0.09], [0.21, 0.165], [0.02, 0.2]], 12, { m: "silk" }));
  }),
};

export const PEOPLE: Record<string, Doll> = { ...FOLK, ...THINGS };
/** Everything drawn by the crowd, by number. */
export const CAST: readonly string[] = [...Object.keys(FOLK), ...ITEMS];
