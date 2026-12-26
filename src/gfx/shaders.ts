/** What only this square needs to draw: its night sky, its paving, the people, the marks at their feet and the haze between the lamps. The rest comes with the engine. */
import { DEPTH, ENGINE, FRAME, FULL, HEAD, LIGHT, library, NOISE, PAINT, SHADOW, SKY, swarmShaders } from "@leeabc/engine";
import { DIVINE, FACE, HEAD as SKULL, ROYAL, SNOUT } from "./face.ts";
import { DYE, HINGE, PALM } from "./models/chibi.ts";
import { WHO } from "./models/people.ts";

const n3 = (v: readonly number[]) => v.map((x) => x.toFixed(4)).join(", ");

/** Thin clouds over a night in summer, painted once into a cube map: cover, lit from above, lit from the town below, silver lining. */
const CLOUDS = `${HEAD}${FULL}
@group(0) @binding(2) var tile: sampler;${NOISE}
struct Face { m: mat3x3f }
@group(1) @binding(0) var<uniform> C: Face;
@fragment fn fs(u: U) -> @location(0) vec4f { let d = normalize(C.m * vec3f(u.uv * 2. - 1., 1.)); let p = d.xz / (abs(d.y) + .22); let up = ss(-.02, .25, d.y);
  let a = hills(vec3f(p * .11, .2)); let b = hills(vec3f(p * vec2f(.31, .42) + a, .6)); let c = hills(vec3f(p * .9 + b * .4, .1)); let k = saturate((a * .55 + b * .35 + c * .2 - .5) * 3.2) * up;
  let lift = hills(vec3f(p * .31 + vec2f(.05, -.08) + a, .6)); return vec4f(k * .82, saturate(.55 + (b - lift) * 3.) * k, saturate(.45 + (lift - b) * 3.) * k, k * (1. - k)) ; }`;

/** Night over a small town: stars, the moon, mountains, and windows far away. */
const BACK = `${HEAD}${FRAME}${NOISE}${SKY}${FULL}
/* 1 where the town lies by the sea. */
struct Back { sea: f32 }
@group(1) @binding(0) var<uniform> B: Back;
fn stars(w: vec3f) -> f32 { var s = 0.; for (var k = 0; k < 2; k++) { let q = w * (44. + f32(k) * 41.); let c = floor(q); let h = h21(c.xy + c.z * 17.3 + f32(k) * 5.); if (h > .80) { let d = length(fract(q) - .5 - (vec3f(h11(h * 91.), h11(h * 37.), h11(h * 53.)) - .5) * .6); s += exp(-d * d * 260.) * (.4 + pow(h11(h * 777.), 5.) * 7.) * (.7 + .3 * sin(F.time * 1.7 + h * 900.)); } } return s; }
@fragment fn fs(u: U) -> @location(0) vec4f { let a = F.inv * vec4f(u.uv.x * 2. - 1., 1. - u.uv.y * 2., 1., 1.); /* The camera always looks down, so the sky begins well below the true horizon. */
  var d = normalize(a.xyz / a.w - F.eye); d = normalize(vec3f(d.x, d.y + .2, d.z)); let k = textureSampleLevel(clouds, lin, d, 0.); let clear = 1. - k.r;
  var c = veiled(d, k) + F.stars * clear * stars(d) * vec3f(.8, .9, 1.15) * ss(.02, .10, d.y) * 1.5;
  let m = acos(clamp(dot(d, F.moonW), -1., 1.)) / .027; let r = m * m; let q = (d - F.moonW) / .027; let sea = hills(q * .16 + .3) * .6 + hills(q * .45 + .7) * .4;
  c = mix(c, vec3f(1.05, 1., .86) * (.45 + 1.2 * sea) * (1.2 - .45 * r), F.moonDisc * ss(1.03, .97, m) * (clear * .75 + .25)); c += F.moonDisc * vec3f(.42, .46, .62) * (exp(-r * .10) * .34 + exp(-m * .22) * .10) * (.4 + .6 * clear);
  /* Two ranges of hills, the nearer one with lights on its foot. */
  let az = atan2(d.x, -d.z);
  for (var i = 0; i < 2; i++) { let f = f32(i); if (i == 1 && B.sea > .5) { break; } let ridge = .085 - .045 * f - .055 * B.sea + (hills(vec3f(az * (.16 + .1 * f), .3 + f * .4, .5)) - .5) * (.24 - .06 * f) + (hills(vec3f(az * (.9 + f), .7, .2 + f)) - .5) * .035; let in_ = ss(.0025, -.0025, d.y - ridge); if (in_ <= 0.) { continue; }
    var hill = mix(mix(F.horizon, F.zenith, .5) * .55, F.nadir, .35 + .3 * f); hill += F.horizon * .5 * exp(-max(0., d.y + .02) * 26.);
    let g = vec2f(az * 150., d.y * 190.); let cell = floor(g); let h = h21(cell + f * 31.); let p = fract(g) - .5 - (vec2f(h11(h * 71.), h11(h * 43.)) - .5) * .5; let lamp = step(1. - .30 * f * ss(.05, -.02, d.y) - .02, h) * exp(-dot(p, p) * 26.) * F.stars;
    hill += mix(vec3f(1.6, .85, .32), vec3f(.8, 1., 1.4), step(.8, h11(h * 97.))) * lamp * (.55 + .45 * sin(F.time * (1. + h) + h * 80.)) * 1.3; c = mix(c, hill, in_); }
  /* The sea: the last of the sky on it, a road of broken moonlight, and boats that fish with lamps. */
  if (B.sea > .5) { let t = .046 - d.y; let in_ = ss(-.0015, .0015, t); let deep = max(t, .0015); let q = vec2f(az * 9. / (.25 + deep * 9.), 1.3 / (deep + .02)); let swell = hills(vec3f(q * .55 + vec2f(F.time * .05, F.time * .22), .4)) + .6 * hills(vec3f(q * vec2f(1.6, 1.3) - vec2f(F.time * .11, 0.), .9));
    var water = mix(F.horizon * .55, mix(F.zenith, F.nadir, .4) * .8, ss(0., .11, t)) * (.62 + .5 * swell); let off = (az - atan2(F.moonW.x, -F.moonW.z)) / (.05 + deep * .9); water += vec3f(.95, .92, .78) * exp(-off * off) * ss(.72, 1.12, swell) * .9 * (.4 + .6 * clear);
    let g = az * 13.; let h = h11(floor(g) * 7.7); let boat = (vec2f(fract(g) - .3 - .4 * h, (d.y - .0475 - .001 * sin(F.time * 1.3 + h * 9.)) * 13.)) * 26.; water += vec3f(1.6, 1.25, .7) * exp(-abs(boat.x) * 3.2) * exp(-max(0., -boat.y) * .16) * step(.45, h) * .35;
    c = mix(c, water, in_); c += vec3f(2.2, 1.7, .95) * exp(-dot(boat, boat) * 3.) * step(.45, h); }
  return vec4f(grit(enc(max(c, vec3f(0.))), u.at.xy), 1.); }`;

/** What the ground is up to: rings of light that run over it, the oval the crowd stands in, how wet it is, how much of a party, and what the paving is like at this temple. */
const FLOOR = `
struct Floor { pulse: array<vec4f, 4>, tone: array<vec4f, 4>, oval: vec2f, wet: f32, party: f32, stone: vec4f, ring: vec4f }
@group(1) @binding(0) var<uniform> G: Floor;
`;
/** Granite slabs laid in rows, and in rings where the crowd stands, around a plum blossom in the middle. */
const GROUND = `${HEAD}${FRAME}${NOISE}${SKY}${SHADOW}${LIGHT}${FLOOR}
struct V { @builtin(position) at: vec4f, @location(0) pos: vec3f }
@vertex fn vs(@builtin(vertex_index) i: u32) -> V { let p = vec3f((f32(i & 1u) * 2. - 1.) * 62., 0., (f32(i >> 1u) * 2. - 1.) * 52. - 14.); return V(F.vp * vec4f(p, 1.), p); }
/* Distance to the nearest joint and the number of the slab. */
fn slabs(p: vec2f, size: vec2f) -> vec3f { let r = floor(p.y / size.y); let u = vec2f(p.x + md(r, 2.) * size.x * .5 + h11(r * 3.7) * .3, p.y); let e = size * .5 - abs(fract(u / size) - .5) * size; return vec3f(min(e.x, e.y), floor(u.x / size.x), r); }
@fragment fn fs(v: V) -> @location(0) vec4f { let p = v.pos.xz; let foot = max(length(dpdx(p)), length(dpdy(p))); let V_ = normalize(F.eye - v.pos); let far = 1. - saturate(foot * 3.2);
  let e = p / G.oval; let R = length(e); let an = atan2(e.y, e.x); let mean = (G.oval.x + G.oval.y) * .5; let rad = R * mean; let inside = ss(1.075, 1.07, R);
  let row = floor(rad / .92); let turns = max(6., floor(6.2832 * (row + .5) * .92 / 1.5)); let t = an / 6.2832 * turns + h11(row * 1.9); let ring = vec3f(min(.46 - abs(fract(rad / .92) - .5) * .92, (.5 - abs(fract(t) - .5)) * 1.5), md(floor(t), turns), row + 90.); let flag = slabs(p, vec2f(1.7, .85));
  let s = select(flag, ring, inside > .5); let id = h21(s.yz + 3.7); let n1 = hills(vec3f(p * .045, .3)); let n2 = hills(vec3f(p * .37, .6)); let n3 = hills(vec3f(p * 1.7, .1));
  var alb = mix(vec3f(.150, .148, .160), vec3f(.215, .20, .19), id); alb = mix(alb, mix(vec3f(.215, .125, .105), vec3f(.27, .175, .14), id), inside * step(.5, fract(row * .25)) * .9); alb *= mix(G.stone, G.ring, inside).rgb * (.72 + .34 * n2 + .22 * (n3 - .5) * far);
  /* A blossom of five petals, and a ring of brass where the crowd ends. */
  let petal = rad - 2.35 - .75 * abs(sin(an * 2.5)); let bloom = ss(.03 + foot, -.03, abs(petal) - .085) + ss(.03 + foot, -.03, abs(rad - .85) - .06); let rim = ss(.03 + foot, -.02, abs(R - 1.06) * mean - .09); let brass = saturate(bloom * inside + rim);
  alb = mix(alb, vec3f(.62, .43, .17), brass); let joint = ss(.012, .045 + foot * .8, s.x); alb *= mix(.60 + .36 * (1. - far), 1., joint);
  var N = normalize(vec3f((textureSample(noise, tile, vec3f(p * .9, .2)).xy - .5) * .16 * far + (vec2f(id, h11(id * 77.)) - .5) * .05, 1.).xzy);
  /* Rain gathers where the ground lies low, and rings where drops fall. */
  let pool = ss(.50, .62, n1 + .10 * n2) * G.wet; let damp = max(pool, G.wet * .55); if (G.wet > 0.) { let c = p * 2.6; let i = floor(c); let h = h21(i); let age = fract(F.time * (.9 + .5 * h) + h * 7.); let q = fract(c) - .5; let l = length(q); N = normalize(N + vec3f(q.x, 0., q.y) / max(l, .05) * sin((l - age * .5) * 46.) * ss(.07, 0., abs(l - age * .5)) * (1. - age) * .30 * pool * far); N = normalize(mix(N, vec3f(0., 1., 0.), pool * .7)); }
  let rough = mix(mix(.78 - .16 * id, .32, brass), .10, damp); alb *= 1. - .38 * damp; let sh = shadow(v.pos, vec3f(0., 1., 0.), v.at.xy, .0015); let lamp = glowAt(v.pos);
  var col = shade(v.pos, N, V_, alb, rough, brass * .85, 1., N, sh, 0., lamp);
  /* A wet floor shows every lamp again, drawn out towards the eye; a dry polished one a little of it. */
  let way = -normalize(V_.xz + 1e-4); let shine = .05 + .6 * damp + .22 * brass; var mirror = vec3f(0.); for (var i = 1; i < 5; i++) { let f = f32(i); mirror += textureSampleLevel(glow, lin, (p + way * f * 1.1 + N.xz * 1.8) * F.board.xy + .5, 0.).rgb * (.42 / f); }
  col += mirror * shine * (.04 + .96 * pow(1. - saturate(dot(N, V_)), 4.)) * 1.7;
  for (var i = 0; i < 4; i++) { let k = G.pulse[i]; if (k.w <= 0.) { continue; } let d = length(p - k.xy) - k.z; let wave = exp(-d * d * 2.2) + exp(-max(0., -d) * .8) * step(d, 0.) * .07; col += G.tone[i].rgb * wave * k.w * (alb * 2.4 + .10) * (.55 + .8 * step(.45, id) * joint); }
  /* When it is a real party, slabs light up on their own, never two neighbours in one colour. */
  if (G.party > 0. && inside > .5) { let beat = floor(F.time * 2.); let h = h21(s.yz + beat * 7.); let on = step(1. - .34 * G.party, h) * (1. - fract(F.time * 2.)); let hue = h11(h * 91. + 3.) * 6.2832; col += (1. + cos(vec3f(hue, hue - 2.094, hue + 2.094))) * on * joint * .42 * G.party; }
  /* The town beyond the square lies in the dark. */
  let dim = ss(46., 20., length(p * vec2f(.8, 1.) + vec2f(0., 4.))); col = mix(F.nadir * .5, col, dim);
  return vec4f(grit(enc(max(col, vec3f(0.))), v.at.xy), 1.); }`;

/** Rings, discs and arrows on the ground at people's feet. */
const MARK = `${HEAD}${FRAME}${NOISE}
struct V { @builtin(position) at: vec4f, @location(0) q: vec2f, @location(1) @interpolate(flat, either) c: vec4f, @location(2) @interpolate(flat, either) k: vec2f }
/* place: x, z, half width, look. From 8 on a look is a ring of cells: eight for each there is, and one for each that is lit. */
@vertex fn vs(@builtin(vertex_index) i: u32, @location(0) at: vec4f, @location(1) c: vec4f) -> V { let q = vec2f(f32(i & 1u), f32(i >> 1u)) * 2. - 1.; return V(F.vp * vec4f(at.x + q.x * at.z, .015 + .004 * min(at.w, 6.), at.y + q.y * at.z, 1.), q, c, vec2f(at.w, at.x + at.y)); }
@fragment fn fs(v: V) -> @location(0) vec4f { let r = length(v.q); let w = fwidth(r) * 1.2; let k = i32(v.k.x + .5); var a = 0.; let T = F.time;
  /* Cells lie on a dark band of their own, or nobody could tell their colours on a lit floor. */
  if (k >= 8) { let n = f32(k / 8 - 1); let lit = f32(k % 8); let turn = fract(atan2(v.q.x, v.q.y) / 6.2832 + .5) * n; let i = floor(turn); let on = step(i + .5, lit); let along = (abs(fract(turn) - .5) - .5) / n * 6.2832 * .8; let gap = .10 * step(1.5, n);
    let edge = max(abs(r - .79) - .13, along + gap); let fill = ss(w, -w, edge); let band = ss(.21 + w, .21 - w, abs(r - .79)); let beat = select(1., .7 + .5 * sin(T * 7.), n - lit < 1.5 && lit > .5);
    let c = v.c.rgb * v.c.a * beat; return vec4f(enc(c * (fill * mix(.38, 1.4, on) + exp(-max(edge, 0.) * 14.) * .12 * on)), band * .72 * min(1., v.c.a)); }
  switch k {
    case 0: { a = exp(-r * r * 3.2) * ss(1., .6, r); }
    case 1: { a = ss(.10 + w, .10, abs(r - .84)) + exp(-r * r * 3.) * .22; }
    case 2: { let an = atan2(v.q.y, v.q.x); a = ss(.09 + w, .09, abs(r - .84)) * ss(-.2, .2, sin(an * 4. + T * 2.4)) + exp(-r * r * 4.) * .10; }
    case 3: { let l = max(abs(v.q.x), abs(v.q.y)); a = ss(.08 + w, .08, abs(l - .78)) * step(.36, min(abs(v.q.x), abs(v.q.y)) / .78) + exp(-r * r * 3.) * .12; }
    case 4: { a = ss(.05 + w, .05, abs(r - .5 - .42 * fract(T * .9 + v.k.y * .37))) * (1. - fract(T * .9 + v.k.y * .37)); }
    case 6: { /* the ground has been broken open, and still glows */
      let an = atan2(v.q.y, v.q.x) + v.k.y; let n = 13.; let j = floor(an / 6.2832 * n + .5); let h = h11(md(j, n) * 7.31 + v.k.y); let bend = ((h - .5) * .6 + (hills(vec3f(r * .8 + h * 5., h * 9., .3)) - .5) * 1.5 * r) / n * 6.2832; let off = abs(an - j / n * 6.2832 - bend) * r; let long = .35 + .62 * h;
      a = ss(.030 * (1. - r / long) + w, 0., off) * step(r, long) * 1.2 + exp(-r * r * 26.) * .3; }
    default: { a = ss(.055 + w, .055, abs(r - .90)) + ss(.05 + w, .05, abs(r - .66 - .05 * sin(T * 5.))) * .6 + exp(-r * r * 2.) * .35; }
  }
  return vec4f(enc(v.c.rgb * v.c.a * a), 0.); }`;

/** The people and their animals, posed here from a handful of numbers each. */
const FOLK = `${HEAD}${FRAME}
struct V { @builtin(position) at: vec4f, @location(0) pos: vec3f, @location(1) nrm: vec3f, @location(2) rest: vec3f, @location(3) @interpolate(flat, either) mat: u32, @location(4) @interpolate(flat, either) look: vec4f, @location(5) @interpolate(flat, either) own: vec4f, @location(6) @interpolate(flat, either) dull: f32, @location(7) @interpolate(flat, either) mood: f32 }
fn rx(a: f32) -> mat3x3f { let s = sin(a); let c = cos(a); return mat3x3f(1., 0., 0., 0., c, s, 0., -s, c); }
fn ry(a: f32) -> mat3x3f { let s = sin(a); let c = cos(a); return mat3x3f(c, 0., -s, 0., 1., 0., s, 0., c); }
fn rz(a: f32) -> mat3x3f { let s = sin(a); let c = cos(a); return mat3x3f(c, s, 0., -s, c, 0., 0., 0., 1.); }
/* at: place, size. turn: yaw, lean forward, lean sideways, crouch. arms: left up and out, right up and out. gait: stride, phase, nod, head turned. look: two lots, how lit, who. own: light carried. air: thrown over forwards, the mood on their face, stretched, how much they stand back. */
@vertex fn vs(@location(0) pos: vec3f, @location(1) nrm: vec4f, @location(2) uv: vec2f, @location(3) tag: vec4f, @location(4) at: vec4f, @location(5) turn: vec4f, @location(6) arms: vec4f, @location(7) gait: vec4f, @location(8) look: vec4f, @location(9) own: vec4f, @location(10) air: vec4f) -> V {
  var p = pos; var n = nrm.xyz; let part = u32(tag.y * 255. + .5); let who = u32(look.w + .5); let w = sin(gait.y) * gait.x;
  var h = vec3f(0.); var m = mat3x3f(1., 0., 0., 0., 1., 0., 0., 0., 1.);
  if (who == ${WHO.indexOf("cat")}u || who == ${WHO.indexOf("dog")}u) { let hip = ${HINGE.paw.toFixed(2)}; let paw = part == 6u || part == 7u;
    if (paw) { h = vec3f(0., hip, select(-.09, .09, p.z > 0.)); m = rx(select(-w, w, part == 6u) * .42); } else if (part == 8u) { h = vec3f(0., hip + .06, -.13); m = ry(arms.x); } else if (part == 5u) { h = vec3f(0., hip + .06, .07); m = ry(gait.w) * rx(gait.z); }
    p = m * (p - h) + h; n = m * n; if (!paw || p.z < 0.) { p.y = max(p.y - turn.w * select(saturate(.6 - p.z * 2.), 1., paw) * hip * .62, 0.); } }
  else { switch part {
      case 1u, 2u: { h = vec3f(0., ${HINGE.hip.toFixed(2)}, 0.); m = rx(select(w, -w, part == 1u) * .75); }
      case 3u: { h = vec3f(${n3(HINGE.shoulder)}, 0.); m = rx(-arms.x) * rz(arms.y); }
      case 4u: { h = vec3f(-${n3(HINGE.shoulder)}, 0.); m = rx(-arms.z) * rz(-arms.w); }
      case 5u: { h = vec3f(0., ${HINGE.neck.toFixed(2)}, 0.); m = ry(gait.w) * rx(gait.z); }
      case 9u: { let palm = vec3f(${n3(PALM)}) - vec3f(${n3(HINGE.shoulder)}, 0.); p += rx(-arms.x) * rz(arms.y) * palm - palm; }
      case 10u: { let palm = (vec3f(${n3(PALM)}) - vec3f(${n3(HINGE.shoulder)}, 0.)) * vec3f(-1., 1., 1.); p += rx(-arms.z) * rz(-arms.w) * palm - palm; }
      default: {} }
    p = m * (p - h) + h; n = m * n; if (part != 1u && part != 2u) { let b = rz(turn.z) * rx(turn.y); let q = vec3f(0., ${HINGE.hip.toFixed(2)}, 0.); p = b * (p - q) + q; n = b * n; } p.y *= 1. - .3 * turn.w; }
  /* Whoever is thrown into the air turns over about their middle, and is squashed when they land. */
  let c = vec3f(0., .5, 0.); let tumble = rx(air.x); p = tumble * (p - c) + c; n = tumble * n; p *= vec3f(1. - air.z * .5, 1. + air.z, 1. - air.z * .5);
  let M = ry(turn.x); let q = at.xyz + M * p * at.w; return V(F.vp * vec4f(q, 1.), q, M * n, pos, u32(nrm.w * 127. + .5), look, own, air.w, air.y); }
`;
const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return `vec3f(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => ((v / 255) ** 2.2).toFixed(3)).join(", ")})`;
};
/** Picks one of a few dyes by lot. */
const dyes = (name: string, colours: readonly string[]) => `fn ${name}(h: f32) -> vec3f { ${colours.slice(0, -1).map((c, i) => `if (h < ${((i + 1) / colours.length).toFixed(3)}) { return ${hex(c)}; }`).join(" ")} return ${hex(colours.at(-1)!)}; }`;
/** How people are lit and coloured. `faces` is what is needed to paint the faces, and `cases` where that is done. */
const dressed = (faces: string, cases: string) => `${FOLK}${NOISE}${SKY}${SHADOW}${LIGHT}${PAINT}
${dyes("legs", ["#2f3b55", "#4a4038", "#23242c", "#5a5a60", "#3b4a3f"])}
${dyes("locks", ["#2b1f1c", "#3a2620", "#5b3626", "#25222e", "#7d4a2a", "#a8693a", "#4a2430"])}
${dyes("tan", ["#ffdcc0", "#f8c9a4", "#efb68c", "#ffd2b8", "#eab58c"])}
${dyes("silk", ["#e8452f", "#f2b134", "#2f8fc4", "#48b07a", "#c0417f", "#f3ead7"])}
${faces}
/* Coats of fur by lot. Most are pale about the mouth and below. */
fn fur(dog: bool, h: f32, p: vec3f) -> vec3f { let patchy = ss(.08, .22, sin(p.z * 17. + h * 40.) * sin(p.x * 19. + p.y * 13. + h * 17.)); let q = (p - vec3f(0., ${SNOUT.y}, ${SNOUT.z})) / ${SNOUT.r}; let cream = vec3f(.94, .86, .74);
  let muzzle = ss(.12, -.12, length(vec2f(max(0., abs(atan2(q.x, q.z)) - .22), q.y + .52) * vec2f(1.2, 1.)) - .36) * step(.15, q.z) * step(-1.1, q.y); let under = max(muzzle, ss(.115, .075, p.y) * step(q.y, -1.05));
  if (dog) { if (h < .5) { return mix(vec3f(.90, .50, .17), cream, under); } if (h < .75) { return mix(cream, vec3f(.55, .28, .12), patchy * (1. - under)); } return mix(vec3f(.10, .085, .085), vec3f(.92, .58, .26), max(under, ss(.10, .06, length(vec2f(abs(q.x) - .34, q.y - .28)) - .02) * step(.2, q.z))); }
  let bars = ss(.15, .55, sin(p.z * 52. + 1.) * step(q.y, -.7) + ss(.45, .75, q.y) * sin(q.x * 13. + 1.57) * step(.0, q.z));
  if (h < .35) { return mix(mix(vec3f(.98, .56, .18), vec3f(.80, .34, .06), bars), cream, under); } if (h < .5) { return mix(vec3f(.075, .07, .085), cream, under); } if (h < .72) { return mix(mix(vec3f(.60, .60, .64), vec3f(.30, .30, .36), bars), cream, under); }
  return mix(cream, mix(vec3f(.96, .50, .14), vec3f(.10, .085, .10), step(0., q.x + q.y * .4)), patchy * (1. - under) * step(-9., q.y)); }
@fragment fn fs(v: V, @builtin(front_facing) front: bool) -> @location(0) vec4f { let N = normalize(v.nrm) * select(-1., 1., front); let V_ = normalize(F.eye - v.pos); let A = P.a[v.mat]; let B = P.b[v.mat]; let ty = u32(B.y + .5); let dye = u32(B.w + .5); var alb = A.rgb; var emi = vec3f(0.); var rough = A.a; var gleam = vec3f(0.); var flesh = 0.;
  if (v.pos.y < 0.) { discard; }
  switch dye {
    case ${DYE.dark}u: { alb = A.rgb * (.84 + .32 * v.look.x); } case ${DYE.trousers}u: { alb = legs(v.look.y); } case ${DYE.hair}u: { alb = locks(v.look.y); }
    case ${DYE.blonde}u: { alb = select(select(vec3f(.95, .62, .20), vec3f(1., .28, .55), v.look.y < .66), vec3f(.32, .75, .95), v.look.y < .33); } case ${DYE.cat}u: { alb = fur(false, v.look.y, v.rest); } case ${DYE.dog}u: { alb = fur(true, v.look.y, v.rest); }
    case ${DYE.silk}u: { alb = silk(v.look.x); emi = alb * v.own.rgb * v.look.z * .10; } case ${DYE.couple}u: { alb = select(vec3f(.40, .62, .95), vec3f(1., .42, .55), v.look.x < .5); }
    case ${DYE.skin}u: { alb = tan(h11(v.look.x * 53.)); flesh = 1.; }
    ${cases}
    default: {}
  }
  if (ty == 9u) { emi += select(A.rgb * B.z, v.own.rgb * v.own.rgb * 1.1 + v.own.rgb * (.45 + 1.6 * v.own.a), dye == ${DYE.own}u); }
  var lamp = glowAt(v.pos + N * .25); let up = saturate(N.y * .5 + .5); let fr = pow(1. - saturate(dot(N, V_)), 2.5);
  /* Right under a lamp pale clothes would lose their folds. */
  lamp /= 1. + most(lamp) * .45;
  /* Those who dance stand in a light of their own. */
  let own = mix(v.own.rgb, vec3f(dot(v.own.rgb, vec3f(.33))), .30); emi += v.look.z * (v.own.rgb * (.03 + .55 * fr) + own * alb * (.32 + .24 * saturate(N.y)));
  /* Light goes a little way into skin and comes out again warmer; hair wears a ring of it. */
  emi += flesh * alb * (F.keyCol * vec3f(.085, .058, .048) + lamp * .14 + F.ambUp * .30) * (.7 + .3 * up);
  if (dye == ${DYE.hair}u || dye == ${DYE.blonde}u || dye == ${DYE.lacquer}u) { let a = atan2(v.rest.x, v.rest.z); let y = N.y + .05 * sin(a * 11.) + .03 * sin(a * 23. + 1.); emi += (alb * 1.6 + .035) * (F.keyCol * .16 + lamp * .22) * exp(-sq((y - .56) * 8.5)); rough = min(rough, .55); }
  var col = shade(v.pos, N, V_, alb, rough, B.x, .92, N, shadow(v.pos, N, v.at.xy, .0012), select(.25, 1.2, ty == 12u && dye == ${DYE.silk}u), lamp); col = mix(col, vec3f(dot(col, vec3f(.3, .5, .2))), v.dull * .4) * (1. - .42 * v.dull) + emi + gleam * (1. - .4 * v.dull);
  return vec4f(enc(max(col, vec3f(0.))), 1.); }`;

/** Light in the haze over a night market: whatever shines below is seen in the air above it. */
const HAZE = `${HEAD}${FRAME}${NOISE}${SHADOW}${DEPTH}${FULL}
@group(0) @binding(8) var glow: texture_2d<f32>;
struct Fog { steps: f32, party: f32 }
@group(1) @binding(2) var<uniform> H: Fog;
@fragment fn fs(u: U) -> @location(0) vec4f { let ray = place(u.uv, deep(u.uv)) - F.eye; let L = min(length(ray), 88.); let d = ray / length(ray); let top = 6.5; let steps = i32(H.steps);
  /* Only the layer near the ground is worth looking into. */
  var n = 0.; if (F.eye.y > top) { if (d.y > -.005) { return vec4f(0., 0., 0., 1.); } n = (top - F.eye.y) / d.y; } if (n >= L || steps == 0) { return vec4f(0., 0., 0., 1.); }
  let st = (L - n) / H.steps; var t = n + st * ign(u.at.xy); var T = 1.; var acc = vec3f(0.);
  for (var i = 0; i < 14; i++) { if (i >= steps) { break; } let p = F.eye + d * t; let den = F.mist * exp(-max(p.y, 0.) * .42) * (.45 + 1.1 * textureSampleLevel(noise, tile, p * .035 + vec3f(F.time * .006, 0., F.time * .004), 0.).w); let a = 1. - exp(-den * st);
    let g = textureSampleLevel(glow, lin, p.xz * F.board.xy + .5, 0.).rgb; let c = cover(p); let sh = textureSampleCompareLevel(shade_map, cmp, saturate(c.xy), c.z - .001); acc += T * a * (F.keyCol * .05 * sh + F.ambUp * .30 + g * .38); T *= 1. - a; t += st; }
  return vec4f(acc, T); }`;

/** Grains bounce off the ground and off nothing else. */
const WORLD = `fn meet(p: ptr<function, vec3f>, v: ptr<function, vec3f>, bounce: f32) { let a = *p; if (a.y < .02) { *p = vec3f(a.x, .02, a.z); let b = *v; *v = vec3f(b.x * .7, abs(b.y) * bounce, b.z * .7); } }`;
const CROWD = dressed(FACE, `case ${DYE.face}u, ${DYE.snout}u: { let beast = dye == ${DYE.snout}u; let p = select((v.rest - vec3f(0., ${SKULL.y}, 0.)) / ${SKULL.r}, (v.rest - vec3f(0., ${SNOUT.y}, ${SNOUT.z})) / ${SNOUT.r}, beast);
      let f = face(p, select(tan(h11(v.look.x * 53.)), fur(u32(v.look.w + .5) == ${WHO.indexOf("dog")}u, v.look.y, v.rest), beast), v.look.x + select(v.look.y * .37, 0., beast), i32(v.mood + .5), beast); alb = f.c; gleam = f.light; rough = mix(rough, .12, f.gloss); flesh = select(1. - f.gloss, 0., beast); }`);
const GOD = dressed(DIVINE, `case ${DYE.royal}u: { let f = divine((v.rest - vec3f(0., ${ROYAL.y}, 0.)) / ${ROYAL.r}, A.rgb, v.look.x, i32(v.mood + .5)); alb = f.c; gleam = f.light; rough = mix(rough, .12, f.gloss); flesh = 1. - f.gloss; }`);

export const GRAINS = swarmShaders(WORLD);

export const OWN = library({ clouds: CLOUDS, back: BACK, ground: GROUND, mark: MARK, folk: CROWD, god: GOD, folkCaster: FOLK, haze: HAZE });
/** Everything the game draws with, for `bun run shaders`. */
export const SHADERS = { ...ENGINE, ...OWN, ...GRAINS };
