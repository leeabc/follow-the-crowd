/**
 * Faces, painted by the shader on whatever is round. A face is only a few curves, so it stays sharp from any distance, blinks, and changes with what
 * happens to its owner. Lengths are in halves of a head: `q` runs sideways along the cheek and up, from between the eyes.
 */

/** What a face can show, by the number the shader knows. */
export const MOODS = { calm: 0, glad: 1, wow: 2, sad: 3, cross: 4, shy: 5, dazzled: 6, wink: 7, content: 8, sing: 9, dizzy: 10, sly: 11, fierce: 12 } as const;
export type Mood = keyof typeof MOODS;
const { calm, glad, wow, sad, cross, shy, dazzled, wink, content, sing, dizzy, sly, fierce } = MOODS;

/** Middle of a head above its feet and half its width: of everybody, and of the gods. */
export const HEAD = { y: 0.655, r: 0.262 } as const;
export const ROYAL = { y: 0.67, r: 0.278 } as const;
/** The same for whoever goes on four legs. */
export const SNOUT = { y: 0.3, z: 0.1, r: 0.17 } as const;

/** What makes the face of one god different from the next. Colours are linear light, 0..1. */
export interface Visage {
  /** The middle of the iris; it is darkened above and lit from below by the shader. How large the eyes are, 1 for the Prince. */
  iris: readonly [number, number, number]; eye: number;
  lip: readonly [number, number, number];
  /** Colour swept over the eyes, and how strongly, 0..1; the same for the cheeks. */
  shadow: readonly [number, number, number]; sweep: number;
  cheek: readonly [number, number, number]; flush: number;
  /** Brows: their colour, how thick (0 where they are modelled), how steep (above 0 stern, below 0 mild). */
  ink: readonly [number, number, number]; brow: number; tilt: number;
  /** Length of the lashes, 0 for none. */
  lash: number;
  /** Between the brows: 0 nothing, 1 a lotus of flames, 2 a red dot, 3 a crescent. */
  mark: 0 | 1 | 2 | 3;
  /** At rest: 0 a crooked grin with a fang, 1 a gentle smile, 2 a firm mouth, 3 the broad smile of an old man, 4 an open mouth. */
  smile: 0 | 1 | 2 | 3 | 4;
  /** Wrinkles of laughter, 0..1, and whether the eyes are closed to happy bows at rest. */
  lines: number; shut: boolean;
}
const CHILD: Visage = { iris: [0.86, 0.33, 0.045], eye: 1, lip: [0.78, 0.022, 0.04], shadow: [0.98, 0.13, 0.13], sweep: 0.6, cheek: [1, 0.22, 0.27], flush: 0.72, ink: [0.022, 0.01, 0.014], brow: 1, tilt: 0, lash: 1, mark: 1, smile: 0, lines: 0, shut: false };
/** The faces of the gods. */
export const VISAGES = {
  nezha: CHILD,
  mazu: { ...CHILD, iris: [0.3, 0.13, 0.05], lip: [0.86, 0.05, 0.07], shadow: [1, 0.42, 0.4], sweep: 0.5, cheek: [1, 0.36, 0.38], brow: 0.62, tilt: -0.12, lash: 1.2, mark: 2, smile: 1 },
  guan: { ...CHILD, iris: [0.5, 0.19, 0.03], eye: 0.94, lip: [0.3, 0.008, 0.012], sweep: 0, cheek: [0.95, 0.1, 0.055], flush: 0.75, brow: 1.5, tilt: 0.34, lash: 0, mark: 0, smile: 1 },
  tudi: { ...CHILD, iris: [0.36, 0.16, 0.06], eye: 0.86, lip: [0.72, 0.07, 0.07], sweep: 0, cheek: [1, 0.26, 0.22], flush: 0.9, brow: 0, tilt: -0.2, lash: 0, mark: 0, smile: 3, lines: 1, shut: true },
  yue: { ...CHILD, iris: [0.46, 0.12, 0.16], eye: 0.9, lip: [0.9, 0.12, 0.2], shadow: [1, 0.4, 0.5], sweep: 0.25, cheek: [1, 0.3, 0.4], flush: 0.85, brow: 0, tilt: -0.2, lash: 0, mark: 0, smile: 3, lines: 0.6 },
  xie: { ...CHILD, iris: [0.13, 0.3, 0.72], eye: 0.98, lip: [0.78, 0.04, 0.07], shadow: [0.42, 0.45, 0.92], sweep: 0.5, cheek: [1, 0.36, 0.42], flush: 0.72, brow: 0.8, tilt: -0.5, lash: 0, mark: 0, smile: 3 },
  fan: { ...CHILD, iris: [1, 0.64, 0.08], eye: 1.06, lip: [0.95, 0.13, 0.1], shadow: [0.98, 0.95, 0.9], sweep: 0.9, cheek: [0.95, 0.2, 0.2], flush: 0.6, ink: [0.85, 0.82, 0.78], brow: 1.3, tilt: 0.2, lash: 0, mark: 3, smile: 0 },
} satisfies Record<string, Visage>;

const STROKES = `
fn oval(p: vec2f, r: vec2f) -> f32 { return (length(p / r) - 1.) * min(r.x, r.y); }
/* Distance to a bow: so far to either side, hanging or arching. */
fn bow(p: vec2f, wide: f32, k: f32) -> f32 { let x = clamp(p.x, -wide, wide); return length(vec2f(p.x - x, (p.y - k * x * x) / sqrt(1. + 4. * k * k * x * x))); }
fn star5(p: vec2f, r: f32) -> f32 { let m = 1.2566; let a = abs(md(atan2(p.x, p.y) + m * .5, m) - m * .5); return dot(length(p) * vec2f(cos(a), sin(a)) - vec2f(r, 0.), vec2f(.588, .809)); }
struct Face { c: vec3f, light: vec3f, gloss: f32 }
/* A stroke of the brush from one point to another, as thick as it is pressed at either end. */
fn stroke(p: vec2f, a: vec2f, b: vec2f, ra: f32, rb: f32) -> f32 { let d = b - a; let h = saturate(dot(p - a, d) / dot(d, d)); return length(p - a - d * h) - mix(ra, rb, h); }
`;
/** The faces of the gods are painted by a shader of their own: whatever a shader could do costs time even where it does not do it, and there are hundreds in the crowd. */
export const DIVINE = `${STROKES}
struct Visage { iris: vec3f, eye: f32, lip: vec3f, sweep: f32, shadow: vec3f, flush: f32, cheek: vec3f, brow: f32, ink: vec3f, tilt: f32, lash: f32, lines: f32, mark: f32, smile: f32, shut: f32 }
@group(1) @binding(3) var<uniform> Z: Visage;
/* The face of a god: that of a temple doll, rosy, with colour swept over the eyes. It is looked at from close by. */
fn divine(p: vec3f, skin: vec3f, lot: f32, mood: i32) -> Face {
  var o = Face(skin, vec3f(0.), 0.); if (p.z < .05) { return o; }
  let q = vec2f(atan2(p.x, p.z), p.y); let w = max(fwidth(q.y), fwidth(p.x)) * .8 + .003; let big = min(.04, w * .3); let T = F.time;
  let side = select(-1., 1., q.x > 0.); let u = vec2f((q.x - side * .41) * side, q.y + .175); /* u: from the middle of an eye outwards, and up */
  let ink = vec3f(.022, .010, .014); o.c = skin * mix(vec3f(1.), vec3f(1., .925, .865), ss(.05, .45, p.z)); let rouge = vec3f(.80, .030, .050); let gold = vec3f(.95, .56, .10);
  let shut = fract(T * .21 + lot * 17.) < .03 || (Z.shut > 0. && mood != ${sad} && mood != ${wink}); var lid = mood; if (mood == ${wink}) { lid = select(${calm}, ${glad}, side > 0.); } if (mood == ${sing} || mood == ${shy} || mood == ${sad}) { lid = ${calm}; } if (shut && (lid == ${calm} || lid == ${dazzled})) { lid = select(${content}, ${glad}, Z.shut > 0.); }
  let narrow = lid == ${cross} || lid == ${sly} || lid == ${fierce}; let open = lid == ${calm} || lid == ${dazzled} || lid == ${wow} || narrow;

  /* Rosy cheeks, round as coins and soft at the edge, with a gleam on them. */
  let ch = vec2f(abs(q.x) - .68, q.y + .555); let flush = min(1., Z.flush * select(1., 1.28, mood == ${shy} || mood == ${glad} || mood == ${sing})); o.c = mix(o.c, Z.cheek, flush * ss(.200, .07, length(ch * vec2f(1., 1.18))));
  o.c = mix(o.c, vec3f(1., .93, .92), .75 * Z.flush * ss(w, -w, stroke(ch, vec2f(-.055, .035), vec2f(-.03, .066), .0125, .0125))); o.c = mix(o.c, vec3f(1., .93, .92), .75 * Z.flush * ss(w, -w, stroke(ch, vec2f(.008, .055), vec2f(.022, .072), .010, .010)));
  o.c = mix(o.c, o.c * vec3f(1., .60, .56), .55 * ss(w * 2. + .012, -w, oval(q - vec2f(0., -.385), vec2f(.030, .018))));

  /* Colour, laid over the lid and swept up and outwards. */
  let eyelid = u + vec2f(0., select(.075, 0., open)); let sweep = min(stroke(eyelid, vec2f(-.06, .205), vec2f(.17, .215), .030, .070), stroke(eyelid, vec2f(.12, .200), vec2f(.355, .300), .072, .014)); o.c = mix(o.c, Z.shadow, Z.sweep * ss(.050, -.055, sweep) * ss(-.12, .06, u.y));

  let r = vec2f(.212, .272) * Z.eye + big;
  if (open) {
    let wide = select(1., 1.10, lid == ${wow}); let slope = select(-.30, .22, lid == ${sly}); let brim = u.y - select(.070, .045, lid == ${sly}) - slope * -u.x; let cut = select(1., ss(w, -w, brim), narrow);
    let d = oval(u, r * wide); let in_ = ss(w, -w, d) * cut; let e = vec2f(u.x * side, u.y); let v = e / (r * wide); let far = length(v);
    /* An iris like amber: dark above, where the lid throws its shade, aglow below, with rays, a ring round it and a pupil in it. */
    let a = atan2(v.y, v.x); let rays = .5 + .5 * sin(a * 23. + 2. * sin(a * 5.)); let low = ss(.45, -.85, v.y);
    var c = mix(Z.iris * .10 + vec3f(.006, .003, .003), Z.iris, low); c = mix(c, mix(Z.iris, vec3f(1., .82, .36), .45), low * low * ss(.42, .80, far) * (.35 + .55 * rays));
    c = mix(c, ink, ss(.80, .97, far) * .92); c = mix(c, ink, ss(.06, -.06, length((v - vec2f(0., .06)) * vec2f(1., .92)) - .40)); c = mix(c, ink, ss(.15, .80, v.y) * .85);
    if (lid == ${fierce}) { c = mix(c, vec3f(1., .20, .02), low * .55); }
    if (lid == ${wow}) { let ball = oval(e, r * .62); c = mix(mix(vec3f(.97, .96, 1.), vec3f(.80, .80, .92), ss(-.1, .9, v.y)), c, ss(w, -w, ball)); o.light += vec3f(.16, .15, .19) * ss(-w, w, ball) * in_; c = mix(c, ink, ss(w, -w, abs(ball) - .010)); }
    o.c = mix(o.c, c, in_); o.gloss = in_;
    var shine_ = vec3f(0.);
    if (lid == ${dazzled}) { shine_ += vec3f(1.7, 1.15, .30) * ss(w, -w, star5(e, r.x * (.74 + .06 * sin(T * 7.)))); shine_ += vec3f(1.) * ss(w, -w, star5(e - vec2f(.095, .135), .036)); }
    else {
      let k = select(1., .62, lid == ${wow}); shine_ += vec3f(1.05) * ss(w, -w, oval(e - r * k * vec2f(.34, .42), r * k * vec2f(.33, .30))); shine_ += vec3f(.95) * ss(w, -w, oval(e - r * k * vec2f(-.36, -.44), r * k * vec2f(.17, .15))); shine_ += vec3f(.85) * ss(w, -w, length(e - r * k * vec2f(-.40, .20)) - r.x * k * .085);
      /* What is reflected of the ground lies as a crescent at the foot of the iris. */
      if (lid != ${wow}) { shine_ += Z.iris * .75 * select(1., 1.6, lid == ${fierce}) * ss(.05, -.05, length(v - vec2f(0., -.02)) - .80) * ss(-.05, .05, length((v - vec2f(0., .22)) * vec2f(.94, 1.)) - .84); }
      if (mood == ${sad}) { shine_ += vec3f(.55, .60, .70) * ss(w, -w, abs(v.y + .62 + .05 * sin(e.x * 40. + T * 5.)) - .07) * ss(.95, .7, far); }
    }
    o.light += shine_ * in_;
    /* The lid is one stroke of ink that swells outwards and ends in two short flicks, with a breath of a line below. */
    let press = mix(.010, .027, ss(-.15, .16, u.x)) + big * .5; var line = bow(u - vec2f(0., r.y * wide * .985), r.x * wide * .97, -r.y * .74 / (r.x * r.x * wide)) - press;
    if (narrow) { line = max(abs(brim) - .021 - big * .4, abs(u.x) - r.x * 1.06); }
    let root = vec2f(r.x * wide * .90, select(r.y * wide * .38, .045 + slope * -r.x * -.9, narrow)); if (Z.lash > 0.) { line = min(line, stroke(u, root, root + vec2f(.062, .042) * Z.lash, .025, .005)); line = min(line, stroke(u, root + vec2f(.004, -.055), root + vec2f(.004, -.055) + vec2f(.052, .015) * Z.lash, .017, .004)); }
    o.c = mix(o.c, ink, ss(w, -w, line)); o.light *= ss(-w, w, line); o.c = mix(o.c, o.c * vec3f(.60, .22, .20), .8 * ss(w, -w, bow(u + vec2f(-.02, r.y * wide * 1.03), .085, r.y * .74 / (r.x * r.x)) - .006));
  } else if (lid == ${dizzy}) {
    let d = length(u) - .168; let a = atan2(u.y, u.x * side); let t = length(u) * 58. - a - T * 5. * side; o.c = mix(o.c, vec3f(1., .95, .88), ss(w, -w, d)); o.c = mix(o.c, vec3f(.78, .10, .16), ss(w, -w, d) * ss(-.25, .25, sin(t))); o.c = mix(o.c, ink, ss(w, -w, abs(d) - .013));
  } else {
    /* Closed for joy, or at peace. */
    let up = lid == ${glad}; let h = select(-.055, .045, up); let press = mix(.013, .029, ss(-.17, .14, u.x)) + big * .5; var line = bow(u - vec2f(0., h), r.x * 1.02, select(3.1, -4.9, up)) - press; let root = vec2f(r.x * .98, select(.040, -.095, up));
    if (Z.lash > 0.) { line = min(line, stroke(u, root, root + select(vec2f(.060, .022), vec2f(.058, .012), up) * Z.lash, .024, .005)); line = min(line, stroke(u, root + vec2f(-.022, select(-.032, .050, up)), root + select(vec2f(.040, -.044), vec2f(.040, .072), up), .017, .004)); } o.c = mix(o.c, ink, ss(w, -w, line));
  }

  /* Brows like two short strokes of a brush, one of them always a little higher. */
  var lift = 0.; var tilt = 0.; switch mood { case ${wow}, ${dazzled}: { lift = .055; } case ${glad}, ${sing}: { lift = .025; } case ${sad}, ${shy}: { tilt = -.42; lift = .005; } case ${cross}: { tilt = .50; lift = -.045; } case ${fierce}: { tilt = .62; lift = -.030; } case ${sly}: { tilt = .25 * side; lift = .035 * side; } default: { lift = .016 + .016 * side; tilt = .05 * side; } } tilt += Z.tilt;
  let b = u - vec2f(-.005, .355 + lift); let by = b.y - b.x * tilt; let brow = bow(vec2f(b.x, by), .098, -3.) - Z.brow * mix(.040, .019, ss(-.10, .13, b.x)); if (Z.brow > 0.) { o.c = mix(o.c, Z.ink, .95 * ss(w, -w, brow)); }
  /* Whoever has laughed for a thousand years shows it. */
  if (Z.lines > 0.) { let k = vec2f(abs(q.x), q.y); var fold = min(stroke(u, vec2f(.285, .020), vec2f(.350, .062), .008, .002), stroke(u, vec2f(.290, -.030), vec2f(.360, -.026), .008, .002)); fold = min(fold, bow((k - vec2f(.335, -.50)).yx * vec2f(1., -1.), .085, 2.6) - .0075); o.c = mix(o.c, o.c * vec3f(.74, .46, .38), Z.lines * .85 * ss(w, -w, fold)); }

  /* The mouth, with a thin rim of red. At rest everybody has a smile of their own. */
  let m = (q - vec2f(0., -.545)) / 1.22; let deep = vec3f(.26, .008, .022); let lip = Z.lip;
  switch mood {
    case ${glad}, ${sing}, ${dazzled}: { let k = select(1., .78 + .30 * abs(sin(T * 9.)), mood == ${sing}); let r2 = vec2f(.130, .150 * k); let top = m.y - .045 - .9 * m.x * m.x; let d = max(oval(m - vec2f(0., .040), r2), top); let in_ = ss(w, -w, d); o.c = mix(o.c, lip, ss(w, -w, d - .013)); o.c = mix(o.c, deep, in_); o.c = mix(o.c, vec3f(1., .30, .34), in_ * ss(w, -w, oval(m + vec2f(0., .100 * k), vec2f(.082, .055)))); o.c = mix(o.c, vec3f(1.), in_ * ss(w, -w, min(abs(top + .006) - .020, select(1., stroke(m, vec2f(.066, .036), vec2f(.069, .000), .018, .004), Z.smile == 0.)))); }
    case ${wow}: { let d = oval(m, vec2f(.056, .076)); o.c = mix(o.c, lip, ss(w, -w, d - .013)); o.c = mix(o.c, deep, ss(w, -w, d)); o.c = mix(o.c, vec3f(1., .30, .34), ss(w, -w, d) * ss(w, -w, oval(m + vec2f(0., .060), vec2f(.040, .035)))); }
    case ${sad}: { o.c = mix(o.c, lip, ss(w, -w, bow(m - vec2f(0., .020 + .004 * sin(m.x * 90. + T * 9.)), .070, -5.5) - .017)); }
    case ${cross}: { o.c = mix(o.c, lip, ss(w, -w, bow(m - vec2f(0., .012), .062, -4.) - .019)); }
    case ${shy}, ${dizzy}: { o.c = mix(o.c, lip, ss(w, -w, length(vec2f(max(0., abs(m.x) - .078), (m.y - .017 * sin(m.x * 50.)) * .78)) - .015)); }
    case ${fierce}: { let top = m.y - .055 - 1.1 * m.x * m.x; let d = max(max(oval(m - vec2f(0., .030), vec2f(.150, .100)), top), -(m.y + .040)); let in_ = ss(w, -w, d); o.c = mix(o.c, lip, ss(w, -w, d - .018)); o.c = mix(o.c, vec3f(1.), in_); o.c = mix(o.c, deep, in_ * .8 * max(ss(w, -w, abs(m.y - .010 - .4 * m.x * m.x) - .003), ss(w, -w, abs(fract(m.x * 15.) - .5) / 15. - .002))); }
    case ${content}: { o.c = mix(o.c, lip, ss(w, -w, bow(m - vec2f(0., -.004), .072, 5.) - .012 - big * .3)); }
    default: { switch i32(Z.smile) {
      case 1: { o.c = mix(o.c, lip, ss(w, -w, min(bow(m - vec2f(0., -.006), .072, 4.6) - .013 - big * .3, max(oval(m + vec2f(0., .012), vec2f(.046, .026)), m.y - 4.6 * m.x * m.x + .004)))); }
      case 2: { o.c = mix(o.c, lip, ss(w, -w, bow(m - vec2f(0., .004), .085, .9) - .017 - big * .3)); }
      case 3: { let top = m.y - .040 - 1.5 * m.x * m.x; let d = max(oval(m - vec2f(0., .035), vec2f(.140, .098)), top); let in_ = ss(w, -w, d); o.c = mix(o.c, lip, ss(w, -w, d - .012)); o.c = mix(o.c, deep, in_); o.c = mix(o.c, vec3f(1., .34, .36), in_ * ss(w, -w, oval(m + vec2f(0., .052), vec2f(.078, .034)))); o.c = mix(o.c, vec3f(.98), in_ * ss(w, -w, abs(top + .006) - .017)); }
      case 4: { let d = max(oval(m - vec2f(0., .03), vec2f(.085, .066)), m.y - .044); o.c = mix(o.c, lip, ss(w, -w, d - .012)); o.c = mix(o.c, deep, ss(w, -w, d)); }
      default: { let t = vec2f(m.x - .010, m.y - m.x * select(.20, .34, mood == ${sly})); let roof = t.y - .004 - 1.6 * t.x * t.x; let d = max(roof, 5.6 * t.x * t.x - .046 - t.y) * .9; let in_ = ss(w, -w, d);
      o.c = mix(o.c, lip, ss(w, -w, min(d - .010 - big * .3, bow(t - vec2f(0., .002), .108, 1.9) - .010 - big * .3))); o.c = mix(o.c, deep, in_ * .9); o.c = mix(o.c, vec3f(1., .36, .38), in_ * ss(w, -w, oval(t + vec2f(.012, .050), vec2f(.040, .022)))); o.c = mix(o.c, vec3f(1.), ss(w, -w, max(stroke(t, vec2f(.050, .002), vec2f(.054, -.026), .017, .004), roof))); } } }
  }
  if (mood == ${sad}) { let t = fract(T * .5 + lot + .25 * side); let d = min(oval(u - vec2f(.045, -.30 - t * .20), vec2f(.034, .042)), stroke(u, vec2f(.045, -.29 - t * .20), vec2f(.045, -.21 - t * .20), .024, .003)); o.c = mix(o.c, vec3f(.45, .75, 1.), ss(w, -w, d) * (1. - t * t)); o.light += (vec3f(.10, .20, .32) + vec3f(.6) * ss(w, -w, length(u - vec2f(.034, -.285 - t * .20)) - .009)) * ss(w, -w, d) * (1. - t * t); }

  /* A lotus of three flames between the brows, rimmed with gold, that kindles when he is in earnest; or a dot of cinnabar, or a crescent. */
  if (Z.mark == 2.) { let d = length(q - vec2f(0., .275)) - .026; o.c = mix(o.c, rouge, ss(w, -w, d)); o.light += vec3f(.35, .06, .05) * ss(w, -w, length(q - vec2f(-.007, .283)) - .007); }
  if (Z.mark == 3.) { let d = max(length(q - vec2f(0., .290)) - .062, .050 - length(q - vec2f(0., .318))); o.c = mix(o.c, vec3f(1., .80, .30), ss(w, -w, d)); }
  if (Z.mark == 1.) {
  let f = vec2f(abs(q.x), q.y - .245); let mark = min(stroke(f, vec2f(0., .010), vec2f(0., .125), .036, .003), stroke(f, vec2f(.026, .000), vec2f(.092, .058), .026, .003)); let bead = length(f + vec2f(0., .052)) - .016;
  o.c = mix(o.c, gold, ss(w, -w, mark - .012)); o.c = mix(o.c, rouge, ss(w, -w, mark)); o.c = mix(o.c, vec3f(1., .55, .16), .85 * ss(w, -w, stroke(f, vec2f(0., .006), vec2f(0., .060), .014, .002))); o.c = mix(o.c, rouge, ss(w, -w, bead));
  if (mood == ${fierce} || mood == ${dazzled}) { o.light += vec3f(1.1, .30, .05) * (.55 + .25 * sin(T * 11.)) * ss(w, -w, mark); } }
  return o; }
`;
export const FACE = `${STROKES}
/* \`lot\` tells one face from the next, \`beast\` is a cat or a dog. */
fn face(p: vec3f, skin: vec3f, lot: f32, mood_: i32, beast: bool) -> Face {
  var o = Face(skin, vec3f(0.), 0.); let w = max(fwidth(p.y), fwidth(p.x)) * .9 + .004; if (p.z < .05) { return o; }
  let q = vec2f(atan2(p.x, p.z), p.y); let big = min(.05, w * .35); let T = F.time; var mood = mood_;
  let h1 = h11(lot * 91.7 + .3); let h2 = h11(lot * 37.1 + .7); let h3 = select(h11(lot * 13.9 + .1), .2, beast); let lashes = h2 > .5 && !beast;
  /* Now and then everybody blinks. */
  let shut = fract(T * (.17 + .1 * h1) + lot * 17.) < .035; let side = select(-1., 1., q.x > 0.); let apart = .42 + .05 * h3; let e = vec2f(q.x - side * apart, q.y + .135); let inner = vec2f(-e.x * side, e.y);
  var lid = mood; if (mood == ${wink}) { lid = select(${calm}, ${glad}, side > 0.); } if (mood == ${sing} || mood == ${shy} || mood == ${sad} || mood == ${sly} || mood == ${fierce}) { lid = ${calm}; } if (shut && (lid == ${calm} || lid == ${cross} || lid == ${dazzled})) { lid = ${content}; }
  let ink = vec3f(.030, .016, .018);
  /* Cheeks. */
  let blush = exp(-dot((vec2f(abs(q.x), q.y) - vec2f(.72, -.43)) * vec2f(1., 1.35), (vec2f(abs(q.x), q.y) - vec2f(.72, -.43)) * vec2f(1., 1.35)) * 34.); o.c = mix(o.c, vec3f(1., .27, .27), blush * .55 * select(1., 1.35, mood == ${shy} || mood == ${glad}));
  for (var i = -1; i < 2; i++) { if (h3 > .62) { let l = vec2f(abs(q.x) - .72 - f32(i) * .055, q.y + .43); o.c = mix(o.c, vec3f(.85, .16, .16), .55 * ss(w, -w, bow(vec2f(l.y * .9 + l.x * .5, l.x - l.y * .35), .03, 0.) - .007)); } }
  /* A nose is hardly more than a hint, unless it is wet and black. */
  if (beast) { o.c = mix(o.c, vec3f(.10, .03, .04), ss(w, -w, oval(q - vec2f(0., -.30), vec2f(.060, .040)))); }
  o.c = mix(o.c, o.c * vec3f(.86, .58, .50), .7 * ss(w * 1.5, -w, oval(q - vec2f(0., -.305), vec2f(.038, .024))));

  /* Eyes. */
  var r = select(vec2f(.140, .200), vec2f(.162, .180), h1 > .5); if (h1 > .84) { r = vec2f(.098, .122); } r += big;
  switch lid {
    case ${glad}: { let d = bow(e - vec2f(0., .05), r.x * 1.05, -6.2) - .026 - big * .5; o.c = mix(o.c, ink, ss(w, -w, d)); if (lashes) { let l = inner - vec2f(-r.x * 1.12, -.02); o.c = mix(o.c, ink, ss(w, -w, bow(l * mat2x2f(.8, .6, -.6, .8), .035, 0.) - .012)); } }
    case ${content}: { let d = bow(e + vec2f(0., .06), r.x * 1.05, 4.6) - .021 - big * .5; o.c = mix(o.c, ink, ss(w, -w, d)); if (lashes) { let l = inner - vec2f(-r.x * 1.1, -.01); o.c = mix(o.c, ink, ss(w, -w, bow(l * mat2x2f(.8, -.6, .6, .8), .03, 0.) - .010)); } }
    case ${wow}: { let d = oval(e, r * 1.18); o.c = mix(o.c, ink, ss(w, -w, d - .016)); o.c = mix(o.c, vec3f(.95, .95, .97), ss(w, -w, d)); o.c = mix(o.c, ink, ss(w, -w, length(e) - .052 - big)); o.light += vec3f(.6) * ss(w, -w, length(e - vec2f(.018, .02)) - .014); }
    case ${dizzy}: { let d = oval(e, vec2f(.15)); let a = atan2(e.y, e.x); let t = length(e) * 62. - a - T * 5. * side; o.c = mix(o.c, vec3f(.92, .90, 1.), ss(w, -w, d)); o.c = mix(o.c, vec3f(.20, .04, .62), ss(w, -w, d) * ss(-.25, .25, sin(t))); o.c = mix(o.c, ink, ss(w, -w, abs(d) - .010)); }
    default: {
      let cut = select(1., ss(w, -w, e.y - .045 - .25 * inner.x * select(1., -1., mood == ${sly})), mood == ${cross} || mood == ${sly} || mood == ${fierce}); let d = oval(e, r); let in_ = ss(w, -w, d) * cut; let v = e / r;
      /* Dark as lacquer above, and lit from below in a colour of its own. */
      var hue = select(vec3f(.36, .13, .05), vec3f(.10, .16, .34), h2 > .72); hue = select(hue, vec3f(.12, .28, .14), h2 > .93);
      var c = mix(ink, hue, ss(.25, -.95, v.y) * .95);
      if (lid == ${dazzled}) { c = mix(c, vec3f(.10, .03, .12), .5); }
      o.c = mix(o.c, c, in_); o.gloss = in_;
      /* The light in them is what makes them alive. It lies on the same side in both. */
      if (lid == ${dazzled}) { let s = star5(e * 1. , r.x * .82); o.light += vec3f(1.5, 1.05, .30) * ss(w, -w, s) * in_; }
      else { let a = ss(w, -w, oval(e - r * vec2f(.30, .40), r * vec2f(.36, .32))); let b = ss(w, -w, length(e - r * vec2f(-.34, -.46)) - r.x * .17); o.light += vec3f(.95) * max(a, b * .8) * in_; }
      /* A lid drawn in ink, and lashes to it. */
      let top = bow(e - vec2f(0., r.y * .98), r.x * .98, -r.y * .72 / (r.x * r.x)) - .014 - big * .4; o.c = mix(o.c, ink, ss(w, -w, top) * cut); if (cut < 1. || mood == ${cross}) { let l = abs(e.y - .045 - .25 * inner.x * select(1., -1., mood == ${sly})) - .016; o.c = mix(o.c, ink, ss(w, -w, max(l, abs(e.x) - r.x * 1.1))); }
      if (lashes) { for (var i = 0; i < 2; i++) { let l = inner - vec2f(-r.x * (1.02 - .16 * f32(i)), r.y * (.34 + .34 * f32(i))); o.c = mix(o.c, ink, ss(w, -w, bow(l * mat2x2f(.86, .5, -.5, .86), .036, 0.) - .010)); } } }
  }
  /* Brows say the rest. */
  if (!beast) { var lift = 0.; var slant = 0.; switch mood { case ${wow}: { lift = .07; } case ${glad}, ${dazzled}, ${sing}: { lift = .035; } case ${sad}, ${shy}: { slant = -.42; lift = .01; } case ${cross}: { slant = .55; lift = -.035; } case ${fierce}: { slant = .62; lift = -.01; } case ${sly}: { slant = .35; } default: {} }
    let y = .275 + lift; let b = inner - vec2f(.0, y); let d = bow(vec2f(b.x, b.y + b.x * slant), .075, -2.4) - (.012 + .010 * h1) * (1. - .5 * ss(.02, -.12, b.x)); o.c = mix(o.c, o.c * vec3f(.26, .17, .15), ss(w, -w, d) * .92); }

  /* A mouth. */
  let m = q - vec2f(0., -.47); let red = vec3f(.30, .018, .03);
  switch mood {
    case ${glad}, ${sing}, ${dazzled}: { let r2 = vec2f(.125, .15) * select(1., .75 + .35 * abs(sin(T * 9. + lot * 9.)), mood == ${sing}); let d = max(oval(m - vec2f(0., .035), r2), m.y - .035 - .8 * m.x * m.x); let in_ = ss(w, -w, d); o.c = mix(o.c, ink, ss(w, -w, d - .012)); o.c = mix(o.c, red, in_); o.c = mix(o.c, vec3f(.95, .26, .28), in_ * ss(w, -w, oval(m + vec2f(0., .105), vec2f(.085, .06)))); o.c = mix(o.c, vec3f(.95), in_ * ss(w, -w, abs(m.y - .03 - .8 * m.x * m.x) - .020)); }
    case ${wow}: { let d = oval(m, vec2f(.062, .085)); o.c = mix(o.c, ink, ss(w, -w, d - .012)); o.c = mix(o.c, red, ss(w, -w, d)); }
    case ${sad}: { o.c = mix(o.c, ink, ss(w, -w, bow(m - vec2f(0., .02), .062, -6.) - .012)); }
    case ${cross}: { o.c = mix(o.c, ink, ss(w, -w, bow(m, .068, -3.2) - .013)); }
    case ${shy}, ${dizzy}: { o.c = mix(o.c, ink, ss(w, -w, abs(m.y - .018 * sin(m.x * 52.)) * .75 + max(0., abs(m.x) - .082) - .011)); }
    case ${sly}, ${fierce}: { o.c = mix(o.c, ink, ss(w, -w, bow(m * mat2x2f(.96, .26, -.26, .96), .10, 2.6) - .013)); }
    default: { if (h3 < .34) { let t = vec2f(abs(m.x) - .042, m.y - .01); o.c = mix(o.c, ink, ss(w, -w, bow(t * .84, .042, 11.) - .012)); } else if (h3 < .86) { o.c = mix(o.c, ink, ss(w, -w, bow(m, .088, 4.6) - .013)); } else { o.c = mix(o.c, red, ss(w, -w, oval(m, vec2f(.034, .028)))); } }
  }
  if (mood == ${sad}) { let t = fract(T * .5 + lot); let d = oval(vec2f(abs(q.x) - apart - .06, q.y + .30 + t * .22), vec2f(.026, .040)); o.c = mix(o.c, vec3f(.45, .75, 1.), ss(w, -w, d) * (1. - t)); o.light += vec3f(.2, .35, .5) * ss(w, -w, d) * (1. - t); }
  return o; }
`;
