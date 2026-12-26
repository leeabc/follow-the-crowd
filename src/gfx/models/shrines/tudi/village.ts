/** The three houses of the lane behind the square: a farm, its barn, and the shop that sells everything. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat, Model, V2, V3 } from "@leeabc/engine/kit";
import { blob } from "../../chibi.ts";
import { arc, bulbs, lantern, paints, script, slack } from "../../street.ts";

const EARTH: Mat = { c: "#7d6248", t: T.dark, r: 0.95, s: 0.6 }, STRAW: Mat = { c: "#d9ae5c", t: T.wood, r: 0.9, s: 0.9 }, BRICK: Mat = { c: "#b04a2e", t: T.brick, r: 0.85, s: 0.28 }, LIME: Mat = { c: "#e4d8c0", t: T.plaster, r: 0.85, s: 0.3 }, ROOF: Mat = { c: "#b8512e", t: T.tile, r: 0.55, s: 0.2 }, PANE: Mat = { c: "#ffa848", t: T.glow, r: 0.4, g: 1 };

/** One slope of a farmer's roof, `w` wide, from the ridge at the origin `run` towards the viewer and `drop` down, laid with round tiles. */
function slope(k: Kit, w: number, run: number, drop: number, rows = 5) {
  const n = Math.round(w / 0.27), long = Math.hypot(run, drop), sag = (t: number) => -drop * t - Math.sin(t * Math.PI) * 0.06;
  k.turn((Math.atan2(drop, run) * 180) / Math.PI, 0, 0, () => k.at(0, -0.12, long / 2, () => k.box(w, 0.08, long, { m: "roof", b: 0 })));
  k.row(n, w - 0.16, () => { for (let j = 0; j < rows; j++) { const a = j / rows, b = (j + 1.06) / rows; k.tube([[0, sag(a), a * run], [0, sag(b) + 0.02, b * run]], 0.088, { m: "roof", sides: 6, r2: 0.102 }); } });
}
/** 馬背: a gable whose top is round like the back of a horse, its edge drawn in white. */
function gable(k: Kit, half: number, y: number, h: number, d: number) {
  const way = [[-half, y], [-half * 0.56, y + h * 0.5], ...arc(half * 0.42, 150, 30, 6, 0.9).map(([a, b]): V2 => [a, y + h * 0.62 + b]), [half * 0.56, y + h * 0.5], [half, y]] as V2[];
  k.prism([[-half, 0], [half, 0], ...way.toReversed()], d, { m: "brick", b: 0 });
  k.tube(way.map(([a, b]): V3 => [a, b, d / 2]), 0.075, { m: "lime", sides: 6 });
  k.at(0, y + h * 0.52, d / 2, () => (k.turn(90, 0, 0, () => k.lathe([[0.2, 0], [0.2, 0.05], [0.13, 0.08], [0, 0.04]], 12, { m: "lime" })), k.pair(() => k.tube([[0.2, -0.05, 0.03], [0.4, -0.12, 0.03], [0.46, 0.02, 0.03]], 0.035, { m: "lime", sides: 5, soft: true }))));
}
/** A window with bars of wood in a frame of lime, and somebody at home behind it. */
const window = (k: Kit, w: number, h: number, bars: number) => {
  k.box(w + 0.22, h + 0.22, 0.08, { m: "lime", b: 0.02 });
  k.at(0, 0.11, 0.035, () => (k.box(w, h, 0.03, { m: "pane", b: 0 }), k.row(bars, w * 0.78, () => k.at(0, 0, 0.04, () => k.box(0.055, h, 0.05, { m: "timber", b: 0 }))), k.at(0, h * 0.47, 0.05, () => k.box(w, 0.06, 0.05, { m: "timber", b: 0 }))));
};
/** A hen, and as many chicks as run after her. */
function hen(k: Kit, chicks: number) {
  blob(k, [0, 0.17, 0], [0.13, 0.12, 0.17], "lime", 12);
  k.tube([[0, 0.2, 0.09], [0, 0.31, 0.15], [0, 0.36, 0.16]], 0.075, { m: "lime", sides: 8, r2: 0.062, soft: true });
  k.tube([[0, 0.22, -0.1], [0, 0.31, -0.2], [0, 0.36, -0.22]], 0.07, { m: "lime", sides: 7, r2: 0.03, soft: true });
  for (const [y, z] of [[0.44, 0.17], [0.445, 0.13]] as const) blob(k, [0, y, z], [0.018, 0.034, 0.03], "red", 6);
  k.at(0, 0.36, 0.21, () => k.turn(90, 0, 0, () => k.lathe([[0.022, 0], [0, 0.06]], 5, { m: "gold" })));
  k.pair(() => (blob(k, [0.052, 0.385, 0.185], [0.011, 0.013, 0.011], "timber", 5), k.tube([[0.045, 0.08, 0.01], [0.045, 0, 0.02]], 0.013, { m: "gold", sides: 4 })));
  for (let i = 0; i < chicks; i++) k.at(-0.28 - (i % 2) * 0.13, 0, 0.12 - i * 0.17, () => (blob(k, [0, 0.055, 0], [0.055, 0.052, 0.06], "corn", 8), blob(k, [0, 0.12, 0.03], [0.04, 0.04, 0.04], "corn", 8)));
}
/** 稻草: a sheaf of straw, tied in the middle. */
export const sheaf = (k: Kit, h: number) => (k.lathe([[h * 0.3, 0], [h * 0.22, h * 0.25], [h * 0.12, h * 0.52], [h * 0.2, h * 0.8], [h * 0.27, h * 0.95], [0, h]], 9, { m: "straw" }), k.at(0, h * 0.48, 0, () => k.lathe([[h * 0.13, 0], [h * 0.155, h * 0.04], [h * 0.13, h * 0.08]], 9, { m: "red" })));

/** 三合院: red brick under a roof like the back of a horse, one wing of it reaching out towards the yard, where corn is drying and the hens are still up. */
export const farm: Model = {
  mats: { ...paints("timber", "gold", "red", "paper", "bulb", "letters", "granite"), brick: BRICK, lime: LIME, roof: ROOF, pane: PANE, earth: EARTH, straw: STRAW, clay: { c: "#8a4a2c", t: T.marble, r: 0.35, s: 0.4 }, corn: { c: "#ffb82e", t: T.leaf, r: 0.6, s: 0.4 } },
  build(k) {
    k.at(0, 0, 0.3, () => k.box(5, 0.12, 3.8, { m: "earth", b: 0.02 }));
    k.at(-0.75, 0.1, -0.35, () => {
      k.box(3.5, 0.6, 2.1, { m: "granite", b: 0.02 });
      k.at(0, 0.58, 0, () => k.box(3.46, 1.95, 2.06, { m: "brick", b: 0 }));
      k.at(0, 1.72, 1.03, () => k.box(3.48, 0.72, 0.05, { m: "lime", b: 0 }));
      // The door, with red paper on either side and 福 over it, and two windows.
      k.at(0.05, 0, 1.05, () => {
        k.box(1.18, 1.95, 0.1, { m: "lime", b: 0.02 });
        k.at(0, 0, 0.04, () => k.box(0.94, 1.82, 0.05, { m: "pane", b: 0 }));
        k.pair(() => k.at(0.47, 0.03, 0.08, () => k.turn(0, -62, 0, () => k.at(-0.22, 0, 0, () => k.box(0.44, 1.76, 0.05, { m: "red", b: 0.01 })))));
        // A short curtain, and behind it the table where they are having supper.
        k.pair(() => k.at(0.235, 1.3, 0.08, () => k.box(0.45, 0.52, 0.03, { m: "clay", b: 0 })));
        k.at(-0.02, 0.05, 0.07, () => (k.at(0, 0.6, 0, () => k.box(0.6, 0.05, 0.02, { m: "timber", b: 0 })), k.pair(() => k.at(0.24, 0, 0, () => k.box(0.05, 0.6, 0.02, { m: "timber", b: 0 }))), k.at(0, 0.65, 0, () => k.scale(1, 1, 0.2, () => k.lathe([[0.06, 0], [0.13, 0.1], [0.05, 0.16], [0, 0.2]], 8, { m: "timber" })))));
        k.pair(() => k.at(0.72, 0.4, 0.02, () => k.box(0.17, 1.3, 0.03, { m: "paper", b: 0 })));
        k.at(0, 2.14, 0.04, () => k.turn(0, 0, 45, () => k.at(0, -0.17, 0, () => (k.box(0.34, 0.34, 0.03, { m: "paper", b: 0 }), k.at(0, 0.17, 0.02, () => k.turn(0, 0, -45, () => script(k, "福", 0.26, "letters", { bold: 0.13 })))))));
      });
      k.at(-1.16, 0.78, 1.03, () => window(k, 0.62, 0.72, 4));
      k.at(0, 3.32, 0, () => {
        k.at(0, 0, 0.02, () => slope(k, 3.8, 1.42, 0.9));
        k.tube([[-1.9, 0.1, 0], [-0.95, 0.03, 0], [0.95, 0.03, 0], [1.9, 0.1, 0]], 0.13, { m: "lime", sides: 7 });
        k.tube([[-1.92, 0.22, 0], [-0.95, 0.15, 0], [0.95, 0.15, 0], [1.92, 0.22, 0]], 0.09, { m: "roof", sides: 6 });
      });
      k.at(-1.78, 0, 0, () => k.turn(0, -90, 0, () => gable(k, 1.16, 2.5, 0.98, 0.14)));
      // Corn and garlic under the eaves.
      for (const [x, m, n] of [[-1.62, "corn", 5], [-0.68, "corn", 6], [0.88, "lime", 5]] as const) k.at(x, 2.34, 1.28, () => { k.tube([[0, 0.12, 0], [0, -n * 0.13, 0]], 0.014, { m: "straw", sides: 4 }); for (let i = 0; i < n; i++) for (const s of [-1, 1]) k.at(s * 0.055, -i * 0.13, 0.02 * s, () => k.turn(0, 0, s * 28, () => k.lathe([[0, -0.13], [0.04, -0.09], [0.045, 0], [0.012, 0.05]], 6, { m }))); });
      k.at(1.35, 2.5, 1.36, () => lantern(k, 0.24, { drop: 0.1, seg: 11, ribs: "red" }));
    });
    // The wing, whose gable looks at the square.
    k.at(1.62, 0.1, 0.35, () => {
      k.box(1.6, 0.5, 2.8, { m: "granite", b: 0.02 });
      k.at(0, 0, 1.36, () => gable(k, 0.8, 1.9, 0.78, 0.12));
      k.at(0, 0.48, 0, () => k.box(1.56, 1.42, 2.7, { m: "brick", b: 0 }));
      k.at(0, 0.72, 1.42, () => window(k, 0.66, 0.66, 4));
      k.pair(() => k.at(0, 2.62, 0, () => k.turn(0, 90, 0, () => slope(k, 2.7, 0.92, 0.72, 4))));
      k.tube([[0, 2.7, -1.3], [0, 2.68, 1.2]], 0.1, { m: "roof", sides: 6 });
    });
    k.at(-1.95, 0.12, 1.55, () => { k.lathe([[0.2, 0], [0.3, 0.14], [0.31, 0.32], [0.22, 0.46], [0.25, 0.5], [0.2, 0.5], [0, 0.42]], 14, { m: "clay" }); k.at(0.02, 0.5, 0, () => k.turn(6, 0, 8, () => k.lathe([[0.32, 0], [0.16, 0.12], [0, 0.18]], 12, { m: "straw" }))); });
    k.at(-1.2, 0.12, 1.75, () => k.turn(0, 40, 0, () => hen(k, 4)));
    k.at(0.52, 0.12, 1.72, () => k.turn(0, 0, 0, () => { k.lathe([[0.5, 0], [0.54, 0.02], [0.54, 0.09], [0.5, 0.09], [0.47, 0.03], [0, 0.03]], 18, { m: "straw" }); for (let i = 0; i < 16; i++) k.at(Math.cos(i * 2.4) * 0.1 * Math.sqrt(i), 0.02, Math.sin(i * 2.4) * 0.1 * Math.sqrt(i), () => k.ball(0.065, 6, { m: i % 4 ? "corn" : "red" })); }));
    bulbs(k, slack([-2.35, 2.35, 1.3], [0.8, 2.3, 1.75], 0.18, 9), 0.05);
  },
};

/** 古亭畚: the round barn of mud and bamboo under its hat of straw, and beside it a roof on posts with this year's sheaves and sacks. */
export const barn: Model = {
  mats: { ...paints("timber", "bamboo", "red", "gold", "paper", "bulb", "granite", "letters"), straw: STRAW, thatch: { c: "#b98c48", t: T.wood, r: 0.95, s: 1.2 }, mud: { c: "#c9a470", t: T.plaster, r: 0.95, s: 0.5 }, earth: EARTH, sack: { c: "#d9c39a", t: T.canvas, r: 0.9, s: 0.5 }, pane: PANE },
  build(k) {
    k.at(0, 0, 0.1, () => k.box(5, 0.12, 3.4, { m: "earth", b: 0.02 }));
    /** A cone of straw, laid from the eaves upwards so that every bundle covers the head of the one below. */
    const hat = (r: number, h: number, rings: number) => {
      k.lathe([[r * 0.95, -0.02], [r, 0.02], [0.05, h]], 24, { m: "thatch" });
      const pitch = 90 + (Math.atan2(h, r) * 180) / Math.PI;
      for (let j = 0; j < rings; j++) { const t = (j + 0.25) / rings, n = Math.round(r * (1 - t) * 20) + 4; k.around(n, r * (1 - t), () => k.at(0, h * t + 0.05, 0, () => k.turn(pitch + k.jitter(4), k.jitter(7), 0, () => k.lathe([[0.1, -0.34], [0.095, 0], [0, 0.2 + k.rand() * 0.07]], 5, { m: k.rand() > 0.45 ? "straw" : "thatch" }))), j * 7); }
      k.at(0, h - 0.12, 0, () => (k.lathe([[0.16, 0], [0.2, 0.1], [0.08, 0.22], [0.13, 0.4], [0, 0.44]], 10, { m: "straw" }), k.at(0, 0.18, 0, () => k.hoop(0.09, 0.04, { m: "red", seg: 10, sides: 5 }))));
    };
    k.at(-1.18, 0.1, -0.1, () => {
      k.around(6, 0.86, () => k.box(0.3, 0.34, 0.3, { m: "granite", b: 0.05 }), 30);
      k.at(0, 0.32, 0, () => k.lathe([[0, 0], [1.02, 0], [1.1, 0.1], [1.14, 1.0], [1.04, 2.0], [0.9, 2.2]], 24, { m: "mud" }));
      for (const y of [0.42, 1.0, 1.6, 2.2]) k.at(0, y, 0, () => k.hoop(1.1 + (y > 0.5 && y < 2 ? 0.035 : -0.03), 0.04, { m: "bamboo", seg: 26, sides: 5 }));
      k.around(18, 1.115, () => k.at(0, 0.42, 0, () => k.box(0.05, 1.75, 0.03, { m: "bamboo", b: 0 })));
      // The hatch high up in the wall, a ladder to it, and red paper with 米 on it.
      k.at(0, 1.3, 1.1, () => (k.box(0.66, 0.74, 0.1, { m: "timber", b: 0.02 }), k.at(0, 0.09, 0.04, () => k.box(0.5, 0.56, 0.05, { m: "pane", b: 0 })), k.row(3, 0.3, () => k.at(0, 0.09, 0.08, () => k.box(0.045, 0.56, 0.04, { m: "timber", b: 0 })))));
      k.at(0.62, 1.28, 0.99, () => k.turn(0, 32, 45, () => k.at(0, -0.2, 0, () => (k.box(0.42, 0.42, 0.03, { m: "paper", b: 0 }), k.at(0, 0.21, 0.02, () => k.turn(0, 0, -45, () => script(k, "米", 0.32, "letters", { bold: 0.13 })))))));
      k.at(-0.02, 0, 1.55, () => k.turn(-14, 0, 0, () => { k.pair(() => k.at(0.2, 0, 0, () => k.tube([[0, 0, 0], [0, 1.6, 0]], 0.04, { m: "bamboo", sides: 6 }))); for (let i = 0; i < 5; i++) k.tube([[-0.24, 0.24 + i * 0.29, 0], [0.24, 0.24 + i * 0.29, 0]], 0.028, { m: "bamboo", sides: 5 }); }));
      k.at(0, 2.42, 0, () => hat(1.72, 1.35, 5));
    });
    k.at(1.35, 0.1, -0.1, () => {
      for (const [x, z] of [[1.0, 0.95], [-0.75, 0.95], [1.0, -0.9], [-0.75, -0.9]] as const) k.tube([[x, 0, z], [x, 2.3 - (z > 0 ? 0.35 : 0), z]], 0.075, { m: "timber", sides: 7 });
      k.at(0.12, 2.3, -0.95, () => k.turn(11, 0, 0, () => {
        k.at(0, 0, 1.05, () => k.box(2.3, 0.14, 2.5, { m: "thatch", b: 0.05 }));
        for (const z of [0.4, 1.1, 1.75, 2.32]) k.row(16, 2.2, () => k.at(0, 0.12, z, () => k.turn(97 + k.jitter(4), k.jitter(8), 0, () => k.lathe([[0.1, -0.5], [0.09, 0], [0, 0.2 + k.rand() * 0.07]], 5, { m: k.rand() > 0.5 ? "straw" : "thatch" }))));
      }));
      // Sheaves stand in rows, and lie on top of one another where there is no room to stand.
      for (const [x, y, z, h] of [[-0.35, 0, 0.1, 0.85], [0.1, 0, 0.25, 0.9], [0.55, 0, 0.12, 0.85], [-0.1, 0, -0.4, 0.95], [0.4, 0, -0.45, 0.95], [0.78, 0, -0.3, 0.9]] as const) k.at(x, y, z, () => k.turn(k.jitter(5), k.jitter(60), k.jitter(5), () => sheaf(k, h)));
      for (const [x, z, a] of [[-0.32, 0.92, 0], [0.12, 1.02, 14], [-0.1, 0.96, -8]] as const) k.at(x, x === -0.1 ? 0.36 : 0, z, () => k.turn(0, a, 0, () => { k.scale(1, 1, 0.72, () => k.lathe([[0.15, 0], [0.21, 0.06], [0.22, 0.22], [0.16, 0.36], [0.07, 0.42], [0.1, 0.5], [0, 0.46]], 12, { m: "sack" })); k.at(0, 0.2, 0.155, () => script(k, "米", 0.17, "red", { bold: 0.13 })); }));
      k.at(0.62, 1.86, 1.05, () => lantern(k, 0.24, { drop: 0.08, seg: 11, ribs: "red" }));
      k.at(0.72, 0, 0.85, () => { k.lathe([[0.26, 0], [0.32, 0.26], [0.3, 0.28], [0, 0.24]], 14, { m: "bamboo" }); for (let i = 0; i < 9; i++) k.at(Math.cos(i * 2.4) * 0.075 * Math.sqrt(i), 0.22, Math.sin(i * 2.4) * 0.075 * Math.sqrt(i), () => k.ball(0.075, 6, { m: i % 3 ? "gold" : "red" })); });
    });
    bulbs(k, slack([0.1, 2.35, 1.1], [2.4, 1.95, 1.3], 0.16, 7), 0.05);
  },
};

/** 柑仔店: the shop of the village. Sweets in jars, tops, balls, matches, gossip; closed only when nobody has come for an hour. */
export const shop: Model = {
  mats: { ...paints("timber", "gold", "red", "crimson", "teal", "paper", "bulb", "letters", "warm"), brick: BRICK, lime: LIME, roof: ROOF, earth: EARTH, straw: STRAW, glass: { c: "#e8f2ee", t: T.marble, r: 0.1, s: 0.2 }, pink: { c: "#ff6f9a", t: T.glow, r: 0.3, g: 0.55 }, lemon: { c: "#ffd23a", t: T.glow, r: 0.3, g: 0.55 }, lime2: { c: "#6fd65a", t: T.glow, r: 0.3, g: 0.5 }, azure: { c: "#4ab4ff", t: T.glow, r: 0.3, g: 0.5 }, plum: { c: "#b05cff", t: T.glow, r: 0.3, g: 0.5 } },
  build(k) {
    const SWEETS = ["pink", "lemon", "lime2", "azure", "plum"] as const;
    k.at(0, 0, 0.2, () => k.box(5, 0.12, 3.6, { m: "earth", b: 0.02 }));
    k.at(0, 0.1, -0.35, () => {
      // Three walls, and a room full of light between them.
      k.at(0, 0, -0.95, () => k.box(4.7, 2.7, 0.2, { m: "brick", b: 0 }));
      k.pair(() => k.at(2.2, 0, 0, () => (k.box(0.42, 2.7, 2.1, { m: "brick", b: 0 }), k.at(0, 0, 1.06, () => k.box(0.44, 2.7, 0.06, { m: "timber", b: 0.02 })))));
      k.at(0, 0.02, -0.82, () => k.box(4, 2.6, 0.05, { m: "warm", b: 0 }));
      k.at(0, 2.5, 0.05, () => k.box(4.6, 0.2, 2.2, { m: "timber", b: 0.02 }));
      for (const y of [0.95, 1.45, 1.95]) k.at(0, y, -0.62, () => {
        k.box(3.9, 0.05, 0.34, { m: "timber", b: 0 });
        k.row(13, 3.6, (i) => k.at(0, 0.05, 0, () => (i + Math.round(y * 2)) % 3 ? k.box(0.2, 0.24 + ((i * 7) % 3) * 0.04, 0.2, { m: ["red", "teal", "gold", "lime"][(i + Math.round(y * 2)) % 4]!, b: 0.01 }) : k.lathe([[0.09, 0], [0.1, 0.2], [0.04, 0.26], [0.045, 0.34], [0, 0.34]], 8, { m: "teal" })));
      });
      // Steps before the counter, and on every one of them jars with something bright in them.
      for (const [j, [y, z]] of ([[0.86, 0.72], [0.56, 1.04], [0.26, 1.36]] as const).entries()) {
        k.at(-0.62, 0, z, () => k.box(2.5, y, 0.34, { m: "timber", b: 0.02 }));
        k.at(-0.62, y, z, () => k.row(7, 2.16, (i) => {
          k.lathe([[0, 0], [0.125, 0.005], [0.14, 0.04], [0.14, 0.19], [0, 0.23]], 12, { m: SWEETS[(i * 2 + j) % 5]! });
          k.lathe([[0.143, 0.17], [0.143, 0.25], [0.1, 0.3], [0.1, 0.315]], 12, { m: "glass" });
          k.lathe([[0.112, 0.31], [0.118, 0.33], [0.112, 0.36], [0.03, 0.375], [0.035, 0.41], [0, 0.42]], 12, { m: "red" });
        }));
      }
      // At the other side the door, a bench, and a crate of lemonade.
      k.at(1.3, 0, 1.25, () => { k.box(1.0, 0.06, 0.3, { m: "timber", b: 0 }); for (const x of [-0.4, 0.4]) k.at(x, 0, 0, () => k.box(0.07, 0.36, 0.26, { m: "timber", b: 0 })); k.at(0, 0.36, 0, () => k.box(1.05, 0.06, 0.34, { m: "timber", b: 0.015 })); k.at(-0.2, 0.42, 0, () => (k.scale(1, 0.8, 1, () => blob(k, [0, 0.16, 0], [0.13, 0.15, 0.22], "lime", 12)), blob(k, [0, 0.25, 0.18], [0.115, 0.1, 0.1], "lime", 12), k.pair(() => k.at(0.06, 0.32, 0.18, () => k.lathe([[0.04, 0], [0, 0.07]], 4, { m: "lime" }))), k.tube([[0.05, 0.08, -0.2], [0.2, 0.05, -0.16], [0.24, 0.05, 0.02]], 0.035, { m: "crimson", sides: 6, soft: true }), k.pair(() => k.tube([[0.03, 0.25, 0.277], [0.05, 0.235, 0.276], [0.075, 0.25, 0.268]], 0.007, { m: "timber", sides: 3 })))); });
      k.at(1.62, 0.42, 1.25, () => { k.box(0.44, 0.2, 0.3, { m: "red", b: 0.02 }); for (let i = 0; i < 6; i++) k.at((i % 3) * 0.13 - 0.13, 0.05, i > 2 ? 0.07 : -0.07, () => k.lathe([[0.05, 0], [0.05, 0.2], [0.02, 0.27], [0.024, 0.32], [0, 0.32]], 7, { m: i % 2 ? "teal" : "lime2" })); });
      // Whatever can hang hangs: balls in nets, paper fans, packets, a string of small lanterns.
      for (let i = 0; i < 11; i++) k.at(-1.85 + i * 0.37, 2.5, 1.12, () => {
        const l = 0.24 + ((i * 5) % 4) * 0.08, m = SWEETS[(i * 3) % 5]!;
        k.tube([[0, 0, 0], [0, -l, 0]], 0.01, { m: "straw", sides: 3 });
        if (i % 3 === 0) blob(k, [0, -l - 0.12, 0], [0.13, 0.13, 0.13], m, 12);
        else if (i % 3 === 1) k.at(0, -l - 0.12, 0, () => k.turn(90, 0, 0, () => (k.lathe([[0, 0], [0.13, 0], [0.13, 0.015], [0, 0.015]], 14, { m }), k.at(0, 0.012, 0, () => k.lathe([[0.075, 0], [0, 0.01]], 10, { m: "lime" })))));
        else for (let j = 0; j < 3; j++) k.at(0, -l - 0.12 - j * 0.12, 0, () => k.box(0.15, 0.1, 0.03, { m: j % 2 ? "lime" : m, b: 0 }));
      });
      k.at(0, 3.55, -0.1, () => (slope(k, 5, 1.55, 0.8), k.tube([[-2.5, 0.08, 0], [2.5, 0.08, 0]], 0.12, { m: "lime", sides: 7 }), k.pair(() => k.at(2.42, -1.05, -0.05, () => k.turn(0, 90, 0, () => k.prism([[-1.1, 0], [1.1, 0], [0, 1.0]], 0.14, { m: "brick", b: 0 }))))));
      k.at(0, 2.68, -0.1, () => k.box(4.7, 0.24, 1.4, { m: "brick", b: 0 }));
      // The board leans on the edge of the roof.
      k.at(-0.2, 2.86, 1.42, () => k.turn(7, 0, 0, () => (k.box(2.9, 0.84, 0.1, { m: "gold", b: 0.03 }), k.at(0, 0.07, 0.04, () => k.box(2.72, 0.7, 0.09, { m: "teal", b: 0.01 })), k.at(0, 0.42, 0.1, () => script(k, "柑仔店", 0.58, "letters", { gap: 1.42 })))));
      k.at(1.9, 2.62, 1.4, () => lantern(k, 0.27, { drop: 0.1, seg: 11, ribs: "crimson" }));
      k.at(-2.15, 2.62, 1.4, () => lantern(k, 0.27, { drop: 0.1, seg: 11, ribs: "crimson" }));
      bulbs(k, Array.from({ length: 13 }, (_, i): V3 => [-1.55 + i * 0.225, 2.84, 1.52]), 0.045);
    });
  },
};
