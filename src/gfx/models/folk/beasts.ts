/** Whoever goes on four legs. Their coats are painted by the shader, by lot, and so are their faces. */
import { T } from "@leeabc/engine/kit";
import type { Kit, Mat } from "@leeabc/engine/kit";
import { SNOUT } from "../../face.ts";
import { blob, bowtie, cloth, DYE, GOLD, HINGE, model, toy } from "../chibi.ts";
import type { Doll } from "../chibi.ts";

const pet = (dye: number, collar: Mat, build: (k: Kit) => void) => model({ fur: { c: "#d9b98a", t: T.canvas, r: 0.95, s: dye }, face: { c: "#d9b98a", t: T.canvas, r: 0.9, s: DYE.snout }, pink: toy("#ff9fa0", 0.6), collar, gold: GOLD }, build);

/** Four stubs for legs, a loaf for a body, a collar with a bell, and a head that weighs as much as all of the rest. */
function loaf(k: Kit, stout: number, on: () => void) {
  blob(k, [0, 0.155, -0.035], [0.1 * stout, 0.095 * stout, 0.15], "fur", 14);
  for (const [part, s] of [["pawsA", 1], ["pawsB", -1]] as const) k.moving(part, () => {
    for (const side of [1, -1]) k.at(s * side * 0.058, 0, side * HINGE.paw * 0.66, () => k.lathe([[0.03, 0], [0.04, 0.012], [0.038, 0.05], [0.034, HINGE.paw * 1.1]], 9, { m: "fur" }));
  });
  k.at(0, 0.2, 0.055, () => k.turn(28, 0, 0, () => k.hoop(0.088, 0.018, { m: "collar", seg: 16, sides: 6 })));
  blob(k, [0, 0.142, 0.14], [0.024, 0.024, 0.02], "gold", 8);
  k.moving("head", () => (blob(k, [0, SNOUT.y, SNOUT.z], [SNOUT.r * 1.06, SNOUT.r * 0.93, SNOUT.r * 0.95], "face", 22), on()));
}
/** An ear that stands, pink inside. */
const pricked = (k: Kit, x: number, w: number, h: number, lean: number) => k.pair(() => k.at(x, SNOUT.y + 0.095, SNOUT.z - 0.005, () => k.turn(0, 0, -lean, () => {
  k.scale(1, 1, 0.55, () => k.lathe([[w, 0], [w * 0.86, h * 0.35], [w * 0.42, h * 0.8], [w * 0.16, h * 0.97], [0, h]], 10, { m: "fur" }));
  k.at(0, 0.008, w * 0.36, () => k.scale(1, 1, 0.34, () => k.lathe([[w * 0.62, 0], [w * 0.52, h * 0.33], [w * 0.2, h * 0.7], [0, h * 0.78]], 8, { m: "pink" })));
})));

export const BEASTS: Record<string, Doll> = {
  // The cat that belongs to all the stalls and to none.
  cat: pet(DYE.cat, toy("#e8413c"), (k) => {
    loaf(k, 1, () => pricked(k, 0.1, 0.066, 0.125, 16));
    k.moving("tail", () => k.tube([[0, 0.17, -0.15], [0, 0.19, -0.2], [0, 0.24, -0.235], [0, 0.3, -0.24], [0.004, 0.36, -0.222], [0.014, 0.405, -0.208], [0.03, 0.44, -0.22]], 0.03, { m: "fur", sides: 8, r2: 0.026, soft: true }));
  }),
  // Somebody combs this one every day, and it knows.
  "cat 2": pet(DYE.cat, toy("#ff86b8"), (k) => {
    loaf(k, 1.12, () => {
      pricked(k, 0.11, 0.06, 0.1, 24);
      k.pair(() => { for (const [y, l] of [[-0.03, 0.052], [-0.075, 0.044]] as const) k.tube([[0.135, SNOUT.y + y, SNOUT.z + 0.01], [0.17 + l * 0.5, SNOUT.y + y - 0.008, SNOUT.z - 0.012], [0.17 + l, SNOUT.y + y - 0.004, SNOUT.z - 0.024]], 0.042, { m: "fur", sides: 8, r2: 0.014, soft: true }); });
      bowtie(k, [0.085, 0.45, 0.13], 0.075, "collar");
    });
    for (const [x, y, z, r] of [[0, 0.15, 0.1, 0.06], [-0.05, 0.17, 0.085, 0.045], [0.05, 0.17, 0.085, 0.045]] as const) blob(k, [x, y, z], [r, r, r], "fur", 9);
    k.moving("tail", () => k.tube([[0, 0.17, -0.15], [0, 0.2, -0.205], [0, 0.255, -0.245], [0, 0.32, -0.255], [0, 0.385, -0.235], [0, 0.42, -0.215]], 0.042, { m: "fur", sides: 9, r2: 0.056, soft: true }));
  }),
  // A shiba, who smiles at everybody who carries sausages.
  dog: pet(DYE.dog, toy("#2f7fe0"), (k) => {
    loaf(k, 1.12, () => (pricked(k, 0.105, 0.052, 0.085, 20), blob(k, [0, 0.253, 0.232], [0.068, 0.05, 0.06], "face", 12)));
    k.moving("tail", () => k.tube([[0, 0.2, -0.16], [0, 0.275, -0.205], [0.01, 0.325, -0.165], [0.02, 0.3, -0.115], [0.022, 0.262, -0.13]], 0.038, { m: "fur", sides: 8, r2: 0.03, soft: true }));
  }),
  // A puppy with ears far too long for it, and a neckerchief somebody must have tied.
  "dog 2": pet(DYE.dog, cloth("#e8413c"), (k) => {
    loaf(k, 1.06, () => {
      blob(k, [0, 0.253, 0.232], [0.07, 0.052, 0.06], "face", 12);
      k.pair(() => k.scale(1, 1, 1.35, () => k.tube([[0.115, 0.415, 0.06], [0.185, 0.385, 0.062], [0.205, 0.28, 0.066], [0.198, 0.235, 0.068]], 0.034, { m: "fur", sides: 8, r2: 0.045, soft: true })));
    });
    k.at(0, 0.185, 0.115, () => k.turn(66, 0, 0, () => k.prism([[-0.075, 0], [0.075, 0], [0.012, 0.1], [-0.012, 0.1]], 0.022, { m: "collar", b: 0.006 })));
    k.moving("tail", () => k.tube([[0, 0.19, -0.16], [0, 0.26, -0.215], [0, 0.35, -0.225]], 0.028, { m: "fur", sides: 7, r2: 0.018, soft: true }));
  }),
};
