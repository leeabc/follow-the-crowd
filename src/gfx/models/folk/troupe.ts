/** 陣頭, the temple's own band: those who come with gongs, cymbals, horns and flags as soon as there is something to play for. */
import type { Kit, V2, V3 } from "@leeabc/engine/kit";
import { BASE, blob, body, cloth, GOLD, head, held, model, PALM, shine, skull, tail, toward, toy, worn } from "../chibi.ts";
import type { Doll } from "../chibi.ts";
import { flowing } from "../prince.ts";
import { script } from "../street.ts";
import { crown, dab, egg, fringe, knot, tool, under } from "./trade.ts";

const DRESS = { ...BASE, top: cloth("#fff1d6"), bottom: cloth("#2b2430"), wine: cloth("#9c1c38"), gold: GOLD, braid: cloth("#f2b43c"), shoe: toy("#2b2430", 0.4) };

/** What makes a troupe of them: vests of wine red with braid of gold all round, a sash, and gold about the ankles. */
function vest(k: Kit, wide = 1, ankles = true) {
  k.lathe([[0.157, 0.17], [0.168, 0.185], [0.163, 0.262], [0.137, 0.342], [0.088, 0.402]].map(([r, y]): V2 => [r! * wide, y!]), 14, { m: "wine", from: 24, span: 312 });
  k.lathe([[0.164, 0.168], [0.176, 0.178], [0.171, 0.206]].map(([r, y]): V2 => [r! * wide, y!]), 14, { m: "braid", from: 24, span: 312 });
  k.pair(() => k.tube([[0.07, 0.178, 0.156], [0.068, 0.262, 0.152], [0.058, 0.342, 0.127], [0.04, 0.4, 0.083]].map(([x, y, z]): V3 => [x! * wide, y!, z! * wide]), 0.014, { m: "braid", sides: 5 }));
  if (ankles) for (const [part, x] of [["legL", 0.072], ["legR", -0.072]] as const) k.moving(part, () => k.at(x, 0, 0, () => k.lathe([[0.064, 0.086], [0.071, 0.1], [0.064, 0.116]], 8, { m: "braid" })));
}
/** The band about their brows: wine red between two cords of gold, a boss in front, and a knot whose ends stand up at the side. Without hair it sits closer. */
function browband(k: Kit, bare = 0) {
  worn(k, () => {
    k.lathe([[0.27 - bare, -0.034], [0.287 - bare, 0.004], [0.268 - bare * 1.3, 0.05]], 18, { m: "wine" });
    for (const [r, y] of [[0.276 - bare, -0.03], [0.271 - bare * 1.3, 0.045]] as const) k.lathe([[r - 0.006, y - 0.011], [r + 0.012, y], [r - 0.008, y + 0.012]], 17, { m: "braid" });
    k.at(0, 0.008, 0.28 - bare, () => dab(k, [0, 0, 0], [0.042, 0.042, 0.022], "gold", 9));
    k.turn(0, 74, 0, () => k.at(0, 0.012, 0.285 - bare, () => knot(k, "braid", 0.036)));
  }, 9);
}

export const TROUPE: Record<string, Doll> = {
  // 鑼: he strikes once, and the whole street knows who is coming.
  player: model({ ...DRESS, bronze: { ...GOLD, c: "#f0b44a", r: 0.34 }, rod: toy("#5a2a22"), pad: cloth("#e8d3b0") }, (k) => {
    body(k, { wide: 1.12 });
    vest(k, 1.12);
    held(k, 1, () => {
      k.tube([[0.15, 0.17, 0.142], [0.21, 0.4, 0.15], [0.29, 0.605, 0.15], [0.4, 0.645, 0.15], [0.47, 0.62, 0.15]], 0.016, { m: "rod", sides: 6, soft: true });
      for (const x of [0.355, 0.475]) k.tube([[0.415, 0.64, 0.15], [x, 0.525, 0.15]], 0.007, { m: "wine", sides: 3 });
      k.at(0.415, 0.42, 0.15, () => k.turn(90, 0, 0, () => (k.lathe([[0.15, -0.022], [0.158, 0], [0.146, 0.018], [0.075, 0.018], [0.055, 0.036], [0, 0.044]], 20, { m: "bronze" }), k.lathe([[0, -0.02], [0.15, -0.02]], 16, { m: "bronze" }))));
    }, 0.1);
    tool(k, [-0.5, 0.45, 1], () => (k.tube([[0, -0.05, 0], [0, 0.13, 0]], 0.014, { m: "rod", sides: 5 }), egg(k, [0, 0.17, 0], [0, 1, 0], 0.05, 0.06, "pad"), k.lathe([[0.04, 0.115], [0.046, 0.128], [0.036, 0.14]], 8, { m: "wine" })));
    head(k, () => {
      under(k, 0.53, false);
      crown(k);
      fringe(k, 0, [[-52, 0.7], [-18, 0.72], [18, 0.72], [52, 0.7]]);
      browband(k);
    }, { ears: false });
  }, 0.1),
  // 鈸: two suns of brass, and between them, now and then, a thunderclap.
  "player 2": model({ ...DRESS, bronze: { ...GOLD, c: "#ffca5a", r: 0.26 } }, (k) => {
    body(k, { skirt: 0.12, flare: 0.195 });
    vest(k);
    for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => k.at(s * (PALM[0] - 0.045), PALM[1] - 0.005, PALM[2] + 0.02, () => k.turn(0, s * 48, 0, () => k.turn(0, 0, s * 90, () => {
      k.lathe([[0.142, -0.004], [0.146, 0.004], [0.075, 0.018], [0.05, 0.042], [0, 0.05]], 18, { m: "bronze" });
      k.lathe([[0, 0.006], [0.142, -0.004]], 16, { m: "bronze" });
      k.tube([[0, -0.03, 0], [0.03, -0.075, 0.01], [0.034, -0.12, 0.0]], 0.014, { m: "wine", sides: 4, r2: 0.024, soft: true });
    }))));
    head(k, () => {
      under(k, 0.5, false);
      crown(k);
      fringe(k, 0, [[-58, 0.63], [0, 0.715], [58, 0.63]], { r: 0.088, fan: 0.5 });
      k.pair(() => (blob(k, [0.205, 0.955, -0.05], [0.098, 0.092, 0.098], "hair", 10), k.at(0.168, 0.9, -0.045, () => k.turn(0, 0, -38, () => k.lathe([[0.062, -0.014], [0.082, 0], [0.062, 0.014]], 7, { m: "braid" })))));
      browband(k);
    }, { ears: false });
  }, 0.13),
  // 嗩吶: his father blew it before him, and one of the two has never yet stopped for breath.
  "player 3": model({ ...DRESS, wood: toy("#7a3b26", 0.3), hair: cloth("#8d858a") }, (k) => {
    body(k, { short: true });
    vest(k);
    head(k, () => {
      under(k, 0.53, false);
      crown(k);
      fringe(k, -36, [[-56, 0.7], [-26, 0.735], [10, 0.745], [48, 0.72]], { r: 0.066 });
      browband(k);
      k.at(0, 0.492, 0.222, () => toward(k, [0, -0.52, 0.85], () => {
        k.lathe([[0.02, 0.018], [0.036, 0.026], [0.02, 0.034]], 9, { m: "gold" });
        k.lathe([[0.01, 0], [0.012, 0.03], [0.018, 0.045], [0.03, 0.265]], 8, { m: "wood" });
        for (const y of [0.09, 0.14, 0.19]) k.lathe([[0.02 + y * 0.03, y - 0.008], [0.03 + y * 0.03, y], [0.02 + y * 0.03, y + 0.008]], 8, { m: "gold" });
        k.lathe([[0.032, 0.25], [0.042, 0.29], [0.072, 0.35], [0.112, 0.392], [0.104, 0.398], [0.056, 0.35], [0, 0.32]], 15, { m: "gold" });
      }));
    });
  }, 0.27),
  // 通鼓: she is no larger than her drum, and louder.
  "player 4": model({ ...DRESS, skin2: cloth("#fff0d0"), barrel: toy("#b3202c", 0.3), rod: toy("#e8c48a", 0.5) }, (k) => {
    body(k, { short: true });
    vest(k, 1, false);
    k.pair(() => k.tube([[0.11, 0.24, 0.2], [0.085, 0.35, 0.12], [0.085, 0.405, 0], [0.05, 0.36, -0.12]], 0.018, { m: "braid", sides: 5 }));
    k.at(0, 0.07, 0.29, () => k.turn(20, 0, 0, () => {
      k.lathe([[0.1, 0], [0.128, 0.012], [0.158, 0.07], [0.158, 0.13], [0.134, 0.192]], 16, { m: "barrel" });
      k.lathe([[0.137, 0.186], [0.132, 0.204], [0, 0.208]], 16, { m: "skin2" });
      k.lathe([[0.149, 0.164], [0.153, 0.174], [0.14, 0.188]], 18, { m: "gold" });
      dab(k, [0, 0.1, 0.156], [0.045, 0.045, 0.016], "gold", 10);
    }));
    for (const [part, s] of [["armL", 1], ["armR", -1]] as const) k.moving(part, () => k.at(s * PALM[0], PALM[1] - 0.02, PALM[2] + 0.012, () => toward(k, [-s * 0.42, 0.5, 1], () => (k.tube([[0, -0.05, 0], [0, 0.17, 0]], 0.014, { m: "rod", sides: 5 }), k.lathe([[0.016, 0.15], [0.026, 0.175], [0, 0.205]], 6, { m: "wine" })))));
    head(k, () => {
      under(k, 0.52, false);
      crown(k);
      fringe(k, 24, [[-52, 0.67], [-10, 0.72], [52, 0.68]], { r: 0.08, fan: 0.45 });
      tail(k, [0, 0.93, -0.13], 0.34, 0.17, 0.088, { band: "braid" });
      browband(k);
    }, { ears: false });
  }, 0.1),
  // 龍虎旗: the flag is twice as tall as he is, and it is the flag that leans on him.
  "player 5": model({ ...DRESS, deep: cloth("#6e1027"), silk: cloth("#a81c36"), rod: toy("#d9a54a", 0.4), pearl: shine("#ffd98a", 1.2) }, (k) => {
    body(k);
    vest(k, 1, false);
    k.at(0, 0, -0.2, () => {
      k.lathe([[0.03, 0.16], [0.042, 0.17], [0.042, 0.29], [0.03, 0.3]], 8, { m: "deep" });
      k.lathe([[0.018, 0.12], [0.015, 2.12]], 7, { m: "rod" });
      k.at(0, 2.1, 0, () => k.lathe([[0.018, 0], [0.036, 0.04], [0, 0.17]], 7, { m: "gold" }));
      // The cloth is cut in strips that follow the wind, with tongues of flame along the edge.
      const n = 3, long = 1.0, foot = 1.08, high = 2.04, at = (i: number): V3 => [0.012 + (i / n) * long, 0, 0.075 * (i / n) * Math.sin((i / n) * 6.2 + 0.4)], low = (t: number) => foot + (high - 0.2 - foot) * t, top = (t: number) => high - 0.13 * t;
      for (let i = 0; i < n; i++) {
        const a = at(i), b = at(i + 1), w = Math.hypot(b[0] - a[0], b[2] - a[2]), t = i / n, u = (i + 1) / n;
        k.at(a[0], 0, a[2], () => k.turn(0, (-Math.atan2(b[2] - a[2], b[0] - a[0]) * 180) / Math.PI, 0, () => {
          k.prism([[0, low(t)], [w + 0.004, low(u)], [w + 0.004, top(u)], [0, top(t)]], 0.014, { m: "silk", b: 0 });
          k.prism([[0, low(t) + 0.045], [0, low(t)], [w * 0.62, low(t + 0.62 / n) - 0.105], [w + 0.004, low(u)], [w + 0.004, low(u) + 0.045]], 0.02, { m: "braid", b: 0 });
        }));
      }
      const end = at(n);
      k.tube(Array.from({ length: n + 1 }, (_, i): V3 => [at(i)[0], top(i / n), at(i)[2]]), 0.016, { m: "braid", sides: 3 });
      k.at(end[0], 1.87, end[2], () => k.prism([[0, -0.06], [0.16, 0.0], [0, 0.06]], 0.018, { m: "braid", b: 0 }));
      // The dragon is laid through the cloth, so that it is the same from either side.
      const wave = (x: number) => 0.075 * x * Math.sin(x * 6.2 + 0.4), on = (x: number, y: number, f: () => void) => k.at(x, y, wave(x), f);
      const way = flowing([[0.74, 1.88, 0], [0.57, 1.82, 0], [0.4, 1.8, 0], [0.24, 1.9, 0], [0.11, 1.78, 0], [0.19, 1.6, 0], [0.14, 1.44, 0]], 4).map(([x, y]): V3 => [x, y, wave(x)]);
      k.tube(way, 0.016, { m: "braid", sides: 4, r2: 0.05 });
      for (const [x, y, a] of [[0.36, 1.81, 175], [0.17, 1.66, -70]] as const) on(x, y, () => k.turn(0, 0, a, () => k.prism([[-0.024, 0], [0.024, 0], [0.045, 0.11], [-0.03, 0.1]], 0.036, { m: "gold", b: 0 })));
      on(0.76, 1.87, () => k.prism([[-0.03, 0], [0.04, -0.045], [0.04, 0.05]], 0.03, { m: "gold", b: 0 }));
      on(0.15, 1.4, () => k.turn(0, 0, -20, () => {
        // Mane, horns and a jaw make a dragon of what would else be an eel.
        for (const a of [105, 165]) k.turn(0, 0, a - 90, () => k.prism([[-0.035, 0.03], [0.035, 0.03], [0.014, 0.125]], 0.036, { m: "gold", b: 0 }));
        k.scale(1, 1, 0.7, () => egg(k, [0.0, 0, 0], [1, 0.1, 0], 0.066, 0.075, "braid"));
        k.prism([[0.03, -0.045], [0.125, -0.036], [0.13, 0.008], [0.03, 0.034]], 0.052, { m: "braid", b: 0 });
        for (const y of [0, 180]) k.turn(0, y, 0, () => dab(k, [y ? -0.028 : 0.028, 0.024, 0.036], [0.018, 0.02, 0.012], "deep", 5));
      }));
      blob(k, [0.36, 1.5, wave(0.36)], [0.04, 0.04, 0.03], "pearl", 6);
    });
    head(k, () => {
      under(k, 0.54, false);
      crown(k);
      fringe(k, 40, [[-40, 0.705]], { r: 0.08, fan: 0.5 });
      browband(k);
    }, { ears: false });
  }),
  // 燈籠: peace in the one, and peace in the other, and between them somebody who takes care that neither goes out.
  "player 6": model({ ...DRESS, rod: toy("#c79a55", 0.5), paper: shine("#ff5a34", 0.95), word: cloth("#5a0c1c") }, (k) => {
    body(k, { wide: 1.06, short: true });
    vest(k, 1.06);
    k.tube([[-0.66, 0.415, -0.12], [-0.3, 0.43, -0.165], [0.3, 0.43, -0.165], [0.66, 0.415, -0.12]], 0.018, { m: "rod", sides: 6, soft: true });
    for (const s of [1, -1]) k.at(s * 0.6, 0.41, -0.125, () => {
      k.lathe([[0.009, -0.06], [0.009, 0.01]], 4, { m: "gold" });
      k.lathe([[0.05, -0.375], [0.11, -0.345], [0.158, -0.26], [0.162, -0.18], [0.12, -0.09], [0.055, -0.055]], 15, { m: "paper" });
      k.lathe([[0.058, -0.07], [0.064, -0.05], [0, -0.04]], 9, { m: "gold" });
      k.lathe([[0.045, -0.395], [0.062, -0.365]], 9, { m: "gold" });
      k.at(0, -0.215, 0.156, () => script(k, s > 0 ? "安" : "平", 0.15, "word", { bold: 0.13 }));
    });
    // Nothing has been left on his head but the one tuft that every little boy used to wear.
    head(k, () => {
      browband(k, 0.026);
      k.lathe([[skull(0.878) + 0.006, 0.878], [skull(0.89) + 0.018, 0.89], [0.07, 0.923], [0, 0.93]], 12, { m: "hair" });
      k.lathe([[0.034, 0.92], [0.044, 0.94], [0.034, 0.958]], 8, { m: "braid" });
      egg(k, [0, 1.0, 0.01], [0, 1, 0.2], 0.046, 0.066, "hair");
    });
  }),
};
