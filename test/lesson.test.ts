import { expect, test } from "bun:test";
import { asked, firstNight, lessonOf, LESSONS } from "../src/lesson.ts";
import type { Before } from "../src/lesson.ts";
import { almost, feverAt, step, turnout } from "../src/rules.ts";
import type { Action, Event } from "../src/rules.ts";

test("whoever does what the first night asks for sees the dance pass on, break, go on after a push, boil, and win the night", () => {
  const s = firstNight(), before: Before = { looked: false, card: "stomp" }, dancing: number[] = [], waves = (ev: Event[]) => ev.filter((e) => e.t === "wave").length;
  const take = (a: Action) => {
    const ev = step(s, a);
    expect(ev.length).toBeGreaterThan(0);
    dancing.push(turnout(s).mine);
    return ev;
  };
  for (const [i, { seat, card, rest }] of LESSONS.entries()) {
    expect(lessonOf(s, before)).toBe(i);
    // Neither somebody else nor another act nor calling it a night is what was asked for.
    if (seat !== undefined) expect(asked(s, before, s.phase === "push" ? { t: "push", seat: almost(s).find((j) => j !== seat)! } : { t: "play", hand: s.hand.indexOf(card!), seat: seat + 1 })).toBe(false);
    if (!rest) expect(asked(s, before, { t: "rest" })).toBe(false);
    if (s.phase === "push") expect(asked(s, before, { t: "let" })).toBe(false);
    if (i === 0) before.looked = true;
    else if (i === 1 || i === 4) {
      const a = { t: "play", hand: s.hand.indexOf(card!), seat: seat! } as const;
      expect(asked(s, before, a)).toBe(true);
      expect(asked(s, before, { ...a, hand: s.hand.findIndex((x) => x !== card) })).toBe(false);
      const ev = take(a);
      // It goes on for a few beats by itself, the second time because the square has begun to boil.
      expect(waves(ev.slice(i === 4 ? ev.findIndex((e) => e.t === "fever") : 0))).toBeGreaterThan(2);
    } else if (i === 2) {
      expect(asked(s, before, { t: "push", seat: seat! })).toBe(true);
      expect(waves(take({ t: "push", seat: seat! }))).toBeGreaterThan(2);
      expect(s.chain).toBeLessThan(feverAt(s));
    } else if (i === 3) before.card = card;
  }
  expect(dancing).toEqual([...dancing].sort((a, b) => a - b));
  expect(s.passed).toBe(true);
  // There is something left to call it a night for.
  expect(turnout(s).mine).toBeLessThan(turnout(s).all);
  expect(asked(s, before, { t: "rest" })).toBe(true);
  step(s, { t: "rest" });
  expect(s.phase).toBe("choose");
});
