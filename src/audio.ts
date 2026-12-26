/** All sound is synthesised, so the game ships without audio files. */

import type { Cup, Kind, TroubleId } from "./content.ts";

export type Mood = "title" | "night" | "choose" | "ask" | "end" | "off";

let ctx: AudioContext | null = null;
let noise: AudioBuffer, kit: Kit, cues: Desk, sfxBus: Bus, musicBus: Bus;
/** Everything there is to hear, so that for one breath there can be nothing. */
let mix: GainNode;
/** Where the music passes on its way to its bus, so that a cue can push it aside for a moment. */
let stage: Bus;
/** What the music has to come through afterwards: wide open, or drawn when a chain is about to break. One for the sound itself and one for its echo. */
let curtains: readonly Curtain[];
/** When the heart beats next, on the audio clock; 0 as long as there is nothing to fear. */
let heart = 0;
/** Seats for cues that happen on one side of the square, or run across it. */
let left: AudioNode, right: AudioNode;
let murmur: Murmur;
let wantSfx = true, wantMusic = true, hidden = false;
/** Browsers allow sound only once the player has touched something. */
let allowed = false;
let mood: Mood = "off", night = 1, layer: Layer | null = null;
/** Semitones above G. Tuned cues read it too, which is why they always fit the music. */
let key = 0;
/** Shares of the crowd: what the game last said, and where the music has got to on its way there. */
const said = { mine: 0, rival: 0 }, crowd = { mine: 0, rival: 0 };

const SFX_LEVEL = 0.58, MUSIC_LEVEL = 0.6;
/** A lowpass up here lets everything through. */
const OPEN = 20000;

export function unlockAudio(): void {
  allowed = true;
  if (ctx && ctx.state !== "running" && !hidden) void ctx.resume();
}

/** Builds every instrument and the square. It takes a moment, so it happens while the game loads. */
export function prepareAudio(): void {
  ctx = new AudioContext();
  noise = buffer(ctx, 2, (out) => {
    for (let i = 0; i < out.length; i++) out[i] = Math.random() * 2 - 1;
  });
  kit = makeKit(ctx);

  // buses -> mix -> compressor -> trim -> ceiling -> speakers, with the square returning into mix.
  mix = ctx.createGain();
  const squash = ctx.createDynamicsCompressor(), trim = ctx.createGain(), ceiling = ctx.createWaveShaper();
  squash.threshold.value = -18;
  squash.knee.value = 20;
  squash.ratio.value = 3;
  squash.attack.value = 0.006;
  squash.release.value = 0.25;
  trim.gain.value = 0.25;
  ceiling.curve = softCeiling();
  mix.connect(squash).connect(trim).connect(ceiling).connect(ctx.destination);
  const square = ctx.createConvolver();
  square.buffer = templeSquare(ctx);
  square.connect(mix);
  sfxBus = makeBus(ctx, mix, square);
  musicBus = makeBus(ctx, mix, square);
  curtains = [makeCurtain(ctx, musicBus.dry), makeCurtain(ctx, musicBus.wet)];
  stage = makeBus(ctx, curtains[0]!.veil, curtains[1]!.veil);
  stage.dry.gain.value = stage.wet.gain.value = 1;
  left = seat(ctx, -0.65, sfxBus.dry);
  right = seat(ctx, 0.65, sfxBus.dry);
  cues = new Desk(ctx, sfxBus.dry, sfxBus.wet);
  murmur = new Murmur(ctx);

  setVolumes(wantSfx, wantMusic);
  setInterval(schedule, 60);
}

export function pauseAudio(hide: boolean): void {
  hidden = hide;
  if (hide) void ctx?.suspend();
  else if (allowed) void ctx?.resume();
}

export function setVolumes(sfx: boolean, music: boolean): void {
  wantSfx = sfx;
  wantMusic = music;
  if (!ctx) return;
  const t = ctx.currentTime;
  for (const g of [sfxBus.dry, sfxBus.wet]) g.gain.setTargetAtTime(sfx ? SFX_LEVEL : 0, t, 0.02);
  for (const g of [musicBus.dry, musicBus.wet]) g.gain.setTargetAtTime(music ? MUSIC_LEVEL : 0, t, 0.1);
  retune();
}

// ---- the square ----

interface Bus { dry: GainNode; wet: GainNode }

function makeBus(ctx: AudioContext, dryTo: AudioNode, wetTo: AudioNode): Bus {
  const dry = ctx.createGain(), wet = ctx.createGain();
  dry.gain.value = wet.gain.value = 0;
  dry.connect(dryTo);
  wet.connect(wetTo);
  return { dry, wet };
}

interface Curtain { veil: BiquadFilterNode; gain: GainNode }

function makeCurtain(ctx: AudioContext, to: AudioNode): Curtain {
  const veil = ctx.createBiquadFilter(), gain = ctx.createGain();
  veil.frequency.value = OPEN;
  veil.Q.value = 0.3;
  veil.connect(gain).connect(to);
  return { veil, gain };
}

/** Draws the music away behind the houses, or lets it back in at once. Its echo stays longer than itself: that is what distance sounds like. */
function draw(shut: boolean, t: number) {
  curtains.forEach(({ veil, gain }, i) => {
    veil.frequency.setTargetAtTime(shut ? [260, 520][i]! : OPEN, t, shut ? 0.05 : 0.02);
    gain.gain.setTargetAtTime(shut ? [0.3, 0.5][i]! : 1, t, shut ? 0.05 : 0.015);
  });
}

function seat(ctx: AudioContext, pan: number, to: AudioNode) {
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  p.connect(to);
  return p;
}

/** Linear up to 0.6, then bends so that nothing can leave above 0.96. Spans +-4 of input, undoing the trim before it; 0.72 is the master level. */
function softCeiling() {
  const curve = new Float32Array(4097);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / 2048 - 1) * 4 * 0.72, a = Math.abs(x);
    curve[i] = a < 0.6 ? x : Math.sign(x) * (0.6 + 0.36 * Math.tanh((a - 0.6) / 0.36));
  }
  return curve;
}

function buffer(ctx: AudioContext, seconds: number, fill: (out: Float32Array, rate: number) => void, channels = 1, rate = ctx.sampleRate) {
  const buf = ctx.createBuffer(channels, Math.ceil(seconds * rate), rate);
  for (let c = 0; c < channels; c++) fill(buf.getChannelData(c), rate);
  return buf;
}

/** Impulse response of an open square: the temple front and the shop houses throw a few echoes back, and the rest is lost to the night within two seconds. */
function templeSquare(ctx: AudioContext) {
  return buffer(ctx, 1.95, (out, rate) => {
    const gap = Math.round(0.022 * rate), fade = Math.exp(-6.9 / (1.9 * rate));
    let level = 0.8, soft = 0, low = 0, open = 0;
    for (let i = gap; i < out.length; i++) {
      const k = i - gap;
      if (k % 256 === 0) open = 1 - Math.exp((-2 * Math.PI * (700 + 5200 * Math.exp((-3.2 * k) / rate))) / rate);
      soft += open * (Math.random() * 2 - 1 - soft);
      low += 0.028 * (soft - low);
      out[i] = (soft - low) * level * Math.min(1, k / (0.07 * rate));
      level *= fade;
    }
    for (let i = 0; i < 7; i++) {
      const at = gap + Math.floor((i * 0.017 + Math.random() * 0.014) * rate), slap = (Math.random() < 0.5 ? -1 : 1) * 0.5 * 0.78 ** i;
      for (let k = 0; k < 40; k++) out[at + k]! += slap * Math.exp(-k / 8);
    }
  }, 2);
}

// ---- struck, plucked, blown and shouted things, rendered once so that one hit costs two nodes instead of twenty ----

/** A recording of something that sounds at `f` Hz when played at normal speed. One with `loop` can be held: it goes round from that second to its end. */
interface Sample { buf: AudioBuffer; f: number; loop?: number }
type Kit = Record<
  | "lute" | "chime" | "bell" | "gong" | "cymbal" | "block" | "wood" | "drum" | "kick" | "bass" | "hollow" | "hat" | "clap" | "claps" | "applause"
  | "suona" | "saw" | "pipe" | "choir" | "hey" | "gang" | "woo" | "wow" | "aww" | "squeal" | "grumble" | "hailer" | "meow" | "bark" | "roar" | "babble"
  | "boom" | "slab" | "cracker" | "crackle" | "jingle" | "rattle" | "coin" | "paper", Sample>;
type Mode = readonly [ratio: number, amp: number, decay: number];

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const jitter = (amount: number) => 1 + (Math.random() * 2 - 1) * amount;

function normalise(out: Float32Array) {
  let peak = 0;
  for (const x of out) peak = Math.max(peak, Math.abs(x));
  for (let i = 0; i < out.length; i++) out[i]! /= peak;
}

/** Adds one sine. `decay` is the number of samples to -60 dB; without it the sine never dies. */
function addSine(out: Float32Array, cycles: number, amp: number, phase: number, decay = Infinity) {
  const w = 2 * Math.PI * cycles, r = Math.exp(-6.9 / decay), b = 2 * r * Math.cos(w), c = r * r, end = Math.min(out.length, decay);
  let y0 = amp * Math.sin(phase), y1 = amp * r * Math.sin(phase + w);
  for (let i = 0; i < end; i++) {
    out[i]! += y0;
    const y2 = b * y1 - c * y0;
    y0 = y1;
    y1 = y2;
  }
}

/** What to add to a falling saw so that its jump makes no noise of its own; `p` is its phase and `dt` the phase per sample. */
function smoothJump(p: number, dt: number) {
  if (p < dt) return 2 * (p / dt) - (p / dt) ** 2 - 1;
  if (p > 1 - dt) return ((p - 1) / dt) ** 2 + 2 * ((p - 1) / dt) + 1;
  return 0;
}

/** Shapes of a mouth: where its three lowest resonances lie, in Hz. */
const MOUTH = { ah: [780, 1250, 2550], eh: [540, 1800, 2500], ee: [310, 2200, 2900], oh: [480, 880, 2450], oo: [340, 780, 2250], mm: [250, 1050, 2100], nya: [650, 1900, 2800] } as const;
/** One moment of an utterance. Everything glides from one to the next. */
type Sound = readonly [at: number, pitch: number, voice: number, breath: number, mouth: keyof typeof MOUTH];
/** Voices have nothing to say above 10 kHz, so they are kept at half the usual rate. */
const VOICE_RATE = 24000;

function makeKit(ctx: AudioContext): Kit {
  /** Sum of decaying partials plus a noise click; decays are in seconds to -60 dB. */
  const struck = (f: number, modes: readonly Mode[], click: number, clickLen: number): Sample => ({
    f,
    buf: buffer(ctx, Math.max(...modes.map((m) => m[2])), (out, rate) => {
      for (const [ratio, amp, decay] of modes) addSine(out, (f * ratio) / rate, amp, 0, decay * rate);
      for (let i = 0; i < clickLen * rate; i++) out[i]! += click * (Math.random() * 2 - 1) * Math.exp((-6.9 * i) / (clickLen * rate));
      normalise(out);
    }),
  });

  /** A skin: the pitch drops while the slap dies. `drop` is how much, and how fast. `drive` beats it until it growls, which is how small speakers get to hear it at all. */
  const thump = (f: number, seconds: number, drop: readonly [much: number, fast: number], body: number, slap: number, drive = 1): Sample => ({
    f,
    buf: buffer(ctx, seconds, (out, rate) => {
      let phase = 0, skin = 0;
      for (let i = 0; i < out.length; i++) {
        const t = i / rate;
        phase += (2 * Math.PI * f * (1 + drop[0] * Math.exp(-t / drop[1]))) / rate;
        skin += 0.16 * (Math.random() * 2 - 1 - skin);
        out[i] = Math.tanh(
          drive * (1.4 * Math.sin(phase) * Math.exp(-t / body) + 0.7 * Math.sin(phase * 1.59) * Math.exp(-t / (body * 0.4)) + 0.3 * Math.sin(phase * 2.92) * Math.exp(-t / (body * 0.2)) +
          slap * skin * Math.exp(-t / 0.02)),
        ) * Math.min(1, (seconds - t) / (seconds * 0.25));
      }
      normalise(out);
    }),
  });

  /** Many copies of a few things, thrown over some seconds and across the square: hands, voices, rattling wood. `when` returns 0..1. A loop wraps around its seam. */
  const scatter = (what: readonly Sample[], seconds: number, count: number, lowest: number, highest: number, when: (n: number) => number, loop = false): Sample => {
    const buf = buffer(ctx, seconds, () => {}, 2, what[0]!.buf.sampleRate), l = buf.getChannelData(0), r = buf.getChannelData(1);
    for (let n = 0; n < count; n++) {
      const from = what[n % what.length]!.buf.getChannelData(0), speed = lowest * (highest / lowest) ** Math.random();
      const size = 0.25 + 0.75 * Math.random() ** 2, side = Math.random(), a = size * Math.cos((side * Math.PI) / 2), b = size * Math.sin((side * Math.PI) / 2);
      let to = Math.floor(when(n) * l.length) % l.length;
      for (let p = 0; p < from.length - 1; p += speed) {
        const j = Math.floor(p), x = from[j]! + (p - j) * (from[j + 1]! - from[j]!);
        l[to]! += x * a;
        r[to]! += x * b;
        if (++to < l.length) continue;
        if (!loop) break;
        to = 0;
      }
    }
    // The last 60 ms fade, so that whatever is still ringing is not cut.
    const tail = loop ? 0 : Math.round(0.06 * buf.sampleRate);
    for (const out of [l, r]) {
      for (let i = 0; i < tail; i++) out[out.length - 1 - i]! *= i / tail;
      normalise(out);
    }
    return loop ? { f: what[0]!.f, buf, loop: 0 } : { f: what[0]!.f, buf };
  };

  /** Someone opens their mouth: a buzzing throat and some breath, sent through four resonances that move with the vowel. `force` is 0..1 from a mutter to a shout, which is not louder but brighter. */
  const speak = (f: number, seconds: number, force: number, line: readonly Sound[]): Sample => ({
    f,
    buf: buffer(ctx, seconds, (out, rate) => {
      const gain = new Float64Array(4), back = new Float64Array(4), far = new Float64Array(4), z1 = new Float64Array(4), z2 = new Float64Array(4);
      let part = 0, phase = 0, waver = 0, pitch = 0, voice = 0, breath = 0, before = 0, rush = 0;
      for (let i = 0; i < out.length; i++) {
        if (i % 32 === 0) {
          const t = i / rate;
          while (part < line.length - 2 && line[part + 1]![0] <= t) part++;
          const a = line[part]!, b = line[part + 1]!, k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
          waver += 0.1 * ((Math.random() - 0.5) * 0.09 - waver); // no throat holds a note still
          pitch = (a[1] + k * (b[1] - a[1])) * (1 + waver);
          voice = a[2] + k * (b[2] - a[2]);
          breath = a[3] + k * (b[3] - a[3]);
          for (let j = 0; j < 4; j++) {
            const from = MOUTH[a[4]], to = MOUTH[b[4]], hz = j < 3 ? from[j]! + k * (to[j]! - from[j]!) : 3500, r = Math.exp((-Math.PI * (90 + 45 * j)) / rate);
            back[j] = 2 * r * Math.cos((2 * Math.PI * hz) / rate);
            far[j] = -r * r;
            gain[j] = 1 - back[j]! - far[j]!;
          }
        }
        const dt = pitch / rate;
        phase += dt;
        if (phase >= 1) phase -= 1;
        const buzz = 1 - 2 * phase + smoothJump(phase, dt), air = Math.random() * 2 - 1;
        let x = voice * (buzz - force * before) + breath * (air - force * rush);
        before = buzz;
        rush = air;
        for (let j = 0; j < 4; j++) {
          const y = gain[j]! * x + back[j]! * z1[j]! + far[j]! * z2[j]!;
          z2[j] = z1[j]!;
          z1[j] = x = y;
        }
        out[i] = x * Math.min(1, (out.length - i) / (0.02 * rate));
      }
      normalise(out);
    }, 1, VOICE_RATE),
  });

  /**
   * The suona: a double reed on a cone, rich in the partials just above the note. It is blown straight at first and starts to shake after a third of a second;
   * the held part is four whole shakes and a whole number of cycles, so there is no seam to hear.
   */
  const reed = (f: number): Sample => {
    const table = new Float32Array(2049), start = 0.36;
    [0.62, 0.95, 1, 0.8, 0.52, 0.33, 0.2, 0.11, 0.06, 0.035].forEach((amp, i) => addSine(table, (i + 1) / 2048, amp, i * 1.9));
    let loop = 0;
    const from = Math.round(start * ctx.sampleRate), held = Math.round((4 / 5.4) * ctx.sampleRate), cycles = Math.round((f * held) / ctx.sampleRate);
    const buf = buffer(ctx, (from + held) / ctx.sampleRate, (out) => {
      let phase = 0, breath = 0;
      for (let i = 0; i < out.length; i++) {
        const shake = Math.min(1, Math.max(0, i / from - 0.35) / 0.65) * Math.sin((2 * Math.PI * 4 * (i - from)) / held);
        phase += (cycles / held) * (1 + 0.011 * shake - 0.05 * Math.exp(-i / (0.012 * ctx.sampleRate)));
        breath += 0.3 * (Math.random() * 2 - 1 - breath);
        const p = (phase % 1) * 2048, j = Math.floor(p);
        out[i] = (table[j]! + (p - j) * (table[j + 1]! - table[j]!)) * (1 + 0.12 * shake) + breath * (0.05 + 0.5 * Math.exp(-i / (0.014 * ctx.sampleRate)));
      }
      loop = from / ctx.sampleRate;
      normalise(out);
    });
    return { f, buf, loop };
  };

  /** Ten saws that nearly agree, five on each side: the wall of sound behind the gods on their motor scooters. All of them come round after two seconds. */
  const wall = (f: number): Sample => {
    let side = 0;
    const buf = buffer(ctx, 2, (out, rate) => {
      let soft = 0;
      for (const off of side++ ? [-3, -1.5, 0, 1, 2.5] : [-2.5, -1, 0, 1.5, 3]) {
        const dt = (f + off) / rate;
        let phase = Math.random();
        for (let i = 0; i < out.length; i++) {
          phase += dt;
          if (phase >= 1) phase -= 1;
          out[i]! += 1 - 2 * phase + smoothJump(phase, dt);
        }
      }
      for (let i = -500; i < out.length; i++) {
        soft += 0.45 * (out[i < 0 ? i + out.length : i]! - soft);
        if (i >= 0) out[i] = soft;
      }
      normalise(out);
    }, 2);
    return { f, buf, loop: 0 };
  };

  /** Steady partials, each with whole cycles in the loop. */
  const blown = (f: number, partials: readonly (readonly [ratio: number, amp: number])[]): Sample => ({
    f, loop: 0,
    buf: buffer(ctx, 1, (out, rate) => {
      for (const [ratio, amp] of partials) addSine(out, Math.round(f * ratio) / rate, amp, Math.random() * 6);
      normalise(out);
    }),
  });

  /** Noise with its low end taken away, dying at once. */
  const hiss = (f: number, seconds: number, die: number): Sample => ({
    f,
    buf: buffer(ctx, seconds, (out, rate) => {
      let low = 0, lower = 0, top = 0;
      for (let i = 0; i < out.length; i++) {
        top += 0.72 * (Math.random() * 2 - 1 - top);
        low += 0.4 * (top - low);
        lower += 0.4 * (top - low - lower);
        out[i] = (top - low - lower) * Math.exp(-i / (die * rate));
      }
      normalise(out);
    }),
  });

  const lute = struck(330, Array.from({ length: 34 }, (_, i): Mode => {
    // Two strings to every course, never quite the same, plucked near the bridge of a short round body.
    const k = (i >> 1) + 1;
    return [(i & 1 ? 1.0017 : 1) * k * Math.sqrt(1 + 0.00022 * k * k), (Math.sin(k * Math.PI * 0.19) / k ** 0.92) * (i & 1 ? 0.7 : 1), 1.5 / (1 + 0.22 * k)];
  }).concat([[0.62, 0.3, 0.1], [1.41, 0.22, 0.07]]), 0.16, 0.007);
  const clang = Array.from({ length: 30 }, (_, i): Mode => [1 + i * 0.31 + Math.random() * 0.24, 0.35 + 0.65 * Math.random(), 0.75 / (1 + 0.05 * i)]);
  /** Takes the glare off a sample. */
  const dull = (what: Sample, open: number): Sample => {
    const out = what.buf.getChannelData(0);
    let soft = 0;
    for (let i = 0; i < out.length; i++) out[i] = soft += open * (out[i]! - soft);
    return what;
  };
  const hands = [880, 1120, 1450, 760].map((f) => dull(struck(f, [[1, 0.5, 0.028], [1.52, 0.35, 0.02], [2.3, 0.2, 0.012]], 1, 0.03), 0.42));
  const stone = struck(310, [[1, 1, 0.1], [1.73, 0.7, 0.07], [2.41, 0.6, 0.05], [3.63, 0.4, 0.03]], 0.8, 0.02);
  const bead = struck(2100, [[1, 1, 0.24], [1.52, 0.6, 0.16], [2.4, 0.25, 0.08]], 0.1, 0.002);
  const block = struck(560, [[1, 1, 0.16], [1.51, 0.35, 0.08], [2.62, 0.4, 0.05], [4.3, 0.16, 0.03]], 0.22, 0.005);
  const coin = struck(620, [[1, 1, 0.1], [1.83, 0.7, 0.07], [2.94, 0.5, 0.045], [4.6, 0.3, 0.025], [6.7, 0.15, 0.014]], 0.5, 0.006);
  const pop = struck(1700, [[1, 0.5, 0.012], [0.4, 0.6, 0.025]], 1, 0.02);
  const fold = struck(1100, [[1, 0.12, 0.03]], 1, 0.06);

  const hey = speak(260, 0.42, 0.93, [[0, 215, 0, 0.5, "eh"], [0.03, 245, 0.9, 0.35, "eh"], [0.1, 300, 1, 0.12, "eh"], [0.22, 262, 0.8, 0.1, "ee"], [0.4, 180, 0, 0.05, "ee"]]);
  const ah = speak(330, 0.5, 0.6, [[0, 318, 0, 0.6, "ah"], [0.035, 330, 1, 0.2, "ah"], [0.16, 330, 0.8, 0.1, "ah"], [0.48, 328, 0, 0.05, "oh"]]);
  const wow = speak(310, 0.62, 0.93, [[0, 230, 0, 0.4, "oo"], [0.05, 290, 0.9, 0.2, "oo"], [0.16, 440, 1, 0.15, "ah"], [0.36, 400, 0.8, 0.15, "ah"], [0.6, 240, 0, 0.1, "ah"]]);
  const woo = speak(440, 1.25, 0.85, [[0, 260, 0, 0.2, "oo"], [0.07, 300, 0.8, 0.12, "oo"], [0.36, 470, 1, 0.08, "oo"], [0.85, 500, 0.8, 0.08, "oh"], [1.22, 370, 0, 0.05, "oo"]]);
  const yeah = speak(350, 1.2, 0.94, [[0, 270, 0, 0.3, "ee"], [0.07, 310, 0.9, 0.15, "eh"], [0.28, 390, 1, 0.13, "ah"], [0.8, 350, 0.8, 0.13, "ah"], [1.18, 230, 0, 0.1, "ah"]]);
  const hoa = speak(300, 1.1, 0.93, [[0, 230, 0, 0.4, "oh"], [0.08, 300, 1, 0.2, "oh"], [0.4, 345, 1, 0.15, "ah"], [0.75, 300, 0.7, 0.15, "ah"], [1.08, 210, 0, 0.1, "oh"]]);
  const talk = Array.from({ length: 7 }, (_, n) => {
    const line: Sound[] = [], own = 125 + 26 * n, mouths = ["ah", "eh", "ee", "oh", "oo", "nya"] as const;
    for (let t = 0; t < 2.3;) {
      const long = 0.09 + 0.12 * Math.random(), pitch = own * jitter(0.22), mouth = mouths[Math.floor(Math.random() * 6)]!, loud = 0.4 + 0.6 * Math.random();
      line.push([t, pitch, 0.1, 0.12, "mm"], [t + long * 0.35, pitch * 1.05, loud, 0.05, mouth], [t + long * 0.8, pitch * 0.94, loud * 0.8, 0.04, mouth]);
      t += long * (Math.random() < 0.16 ? 3 : 1);
    }
    return speak(own, 2.4, 0.6, [...line, [2.4, own, 0, 0, "mm"]]);
  });

  const loud = speak(210, 0.62, 0.8, [[0, 170, 0, 0.3, "oo"], [0.05, 205, 1, 0.1, "eh"], [0.2, 235, 1, 0.08, "eh"], [0.42, 215, 1, 0.08, "ee"], [0.6, 160, 0, 0.05, "ee"]]);
  const horn = loud.buf.getChannelData(0);
  for (let i = 0, low = 0, soft = 0; i < horn.length; i++) {
    // A tin horn has neither bass nor air, and its battery is weak.
    low += 0.16 * (horn[i]! - low);
    soft += 0.5 * (Math.tanh(7 * (horn[i]! - low)) - soft);
    horn[i] = soft;
  }

  /** Forty people clapping, each at a pace of their own. */
  const pace = Array.from({ length: 40 }, () => [Math.random(), 0.21 + 0.09 * Math.random()] as const);
  return {
    lute, block, coin, hey, woo,
    /** The note of the wave: a wooden bar with a little bronze in it. */
    chime: struck(587, [[1, 1, 1], [1.003, 0.3, 0.85], [2, 0.16, 0.5], [3.01, 0.13, 0.3], [4.02, 0.13, 0.17], [6.4, 0.05, 0.06]], 0.09, 0.006),
    /** Bronze, with its minor third held back so that it can sit in a major chord. */
    bell: struck(220, [
      [0.5, 0.5, 4.2], [1, 0.8, 3.4], [1.003, 0.4, 3.2], [1.2, 0.2, 1.8], [1.5, 0.25, 1.6], [2, 0.8, 1.8], [2.52, 0.2, 0.8],
      [3.01, 0.35, 0.6], [4.17, 0.26, 0.35], [5.43, 0.16, 0.2], [6.8, 0.08, 0.1],
    ], 0.16, 0.005),
    /** The small gong of the temple band. It is played with a bend upwards. */
    gong: struck(520, [
      [1, 1, 1.2], [1.012, 0.5, 1.1], [1.49, 0.55, 0.75], [1.98, 0.5, 0.6], [2.31, 0.34, 0.45], [2.9, 0.3, 0.32], [3.55, 0.24, 0.24], [4.4, 0.16, 0.16], [5.7, 0.1, 0.1],
    ], 0.24, 0.012),
    cymbal: struck(1150, clang, 0.5, 0.22),
    wood: struck(400, [[1, 1, 0.13], [2.57, 0.4, 0.07], [4.9, 0.2, 0.04]], 0.25, 0.006),
    /** The big drum before the temple door. */
    drum: thump(86, 1, [0.8, 0.03], 0.18, 2.8),
    kick: thump(49, 0.42, [4.6, 0.02], 0.14, 1.9, 1.6),
    /** The deepest thing in the game. */
    boom: thump(41, 1.7, [2.2, 0.06], 0.5, 2, 2.6),
    /** Granite that was not laid for this. */
    slab: scatter([stone], 0.42, 26, 0.35, 1.5, () => 0.75 * Math.random() ** 2.6),
    /** One firecracker: a red paper shell and what was in it. */
    cracker: dull(struck(230, [[1, 0.9, 0.09], [1.7, 0.5, 0.05]], 1.8, 0.07), 0.5),
    /** The little bells on a god's armour. */
    jingle: scatter([bead], 0.4, 9, 0.8, 1.4, () => 0.55 * Math.random()),
    bass: struck(65, Array.from({ length: 16 }, (_, i): Mode => [i + 1, 1 / (i + 1) ** 0.85, 0.9 / (1 + 0.38 * i)]), 0.05, 0.004),
    /** What the rival plays on: a pipe with only odd partials, like something heard through a wall. */
    hollow: struck(165, Array.from({ length: 7 }, (_, i): Mode => [(2 * i + 1) * (1 + 0.0007 * i), 1 / (2 * i + 1) ** 0.9, 0.8 / (1 + 0.4 * i)]), 0.06, 0.006),
    hat: hiss(6000, 0.3, 0.06),
    clap: hands[0]!,
    claps: scatter(hands, 0.16, 22, 0.8, 1.35, () => 0.28 * Math.random() ** 1.5),
    applause: scatter(hands, 3, 480, 0.75, 1.4, (n) => {
      const [from, each] = pace[n % 40]!;
      return ((from + each * Math.floor(n / 40) * jitter(0.03)) % 3) / 3;
    }, true),
    suona: reed(440),
    saw: wall(220),
    pipe: blown(880, [[1, 1], [2, 0.07], [3, 0.03], [1.005, 0.05], [0.994, 0.05]]),
    choir: scatter([ah], 0.52, 8, 0.988, 1.013, () => 0.04 * Math.random()),
    gang: scatter([hey], 0.55, 14, 0.72, 1.4, () => 0.08 * Math.random()),
    /** What people say while both their feet are off the ground. */
    wow: scatter([wow], 0.72, 9, 0.8, 1.5, () => 0.1 * Math.random()),
    aww: scatter([speak(300, 1, 0.7, [[0, 320, 0, 0.2, "ah"], [0.08, 330, 0.9, 0.12, "ah"], [0.45, 262, 0.8, 0.1, "oh"], [0.98, 190, 0, 0.08, "oo"]])], 1.3, 12, 0.72, 1.3, () => 0.16 * Math.random()),
    squeal: speak(800, 0.9, 0.4, [[0, 560, 0, 0.2, "ee"], [0.08, 780, 0.9, 0.12, "ee"], [0.36, 960, 1, 0.12, "nya"], [0.62, 890, 0.9, 0.12, "ee"], [0.88, 700, 0, 0.1, "ee"]]),
    grumble: speak(110, 0.62, 0.4, [[0, 118, 0, 0, "mm"], [0.05, 128, 1, 0.03, "mm"], [0.2, 104, 0.8, 0.05, "oh"], [0.34, 116, 1, 0.03, "mm"], [0.6, 82, 0, 0.02, "mm"]]),
    hailer: loud,
    /** Spoken slowly and played at twice the speed, because a cat's throat is half as long. */
    meow: speak(325, 1.44, 0.93, [[0, 270, 0, 0, "mm"], [0.12, 305, 0.6, 0.01, "mm"], [0.34, 385, 1, 0.03, "nya"], [0.76, 365, 0.9, 0.03, "ah"], [1.2, 270, 0.4, 0.02, "oh"], [1.42, 230, 0, 0, "oo"]]),
    bark: speak(330, 0.17, 0.8, [[0, 300, 0, 0.6, "ah"], [0.015, 420, 1, 0.5, "ah"], [0.07, 310, 1, 0.4, "oh"], [0.16, 180, 0, 0.1, "oo"]]),
    /** Everybody at once. Most of them shout straight away; some need a moment. */
    roar: scatter([yeah, woo, hoa, yeah, hey], 2.9, 64, 0.68, 1.7, () => 0.56 * Math.random() ** 1.7),
    babble: scatter(talk, 5, 30, 0.8, 1.3, Math.random, true),
    crackle: scatter([pop], 1.4, 60, 0.6, 1.7, () => 0.95 * Math.random() ** 1.4),
    /** Two moon blocks shaken between the palms. */
    rattle: scatter([coin], 0.85, 13, 0.82, 1.2, (n) => (0.02 + n * 0.066 + 0.02 * Math.random()) / 0.85),
    paper: scatter([fold], 0.8, 36, 0.6, 1.7, () => 0.45 * (Math.random() + Math.random())),
  };
}

// ---- notes ----

/** Five notes to the octave: whatever is played on top of whatever, nothing rubs. */
const PENTA = [0, 2, 4, 7, 9] as const;
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Semitones of a step of the scale above the tonic. */
const semi = (step: number) => 12 * Math.floor(step / 5) + PENTA[mod(step, 5)]!;
/** Frequency of so many semitones above the tonic, which is G below middle C or higher, depending on the night. */
const tuned = (semis: number, k = key) => 440 * 2 ** ((55 + k + semis - 69) / 12);
const hz = (step: number, k = key) => tuned(semi(step), k);

/** A bass note in semitones, and three steps of the scale above it. */
interface Chord { bass: number; tones: readonly [number, number, number] }
const CHORDS: Record<string, Chord> = {
  1: { bass: 0, tones: [0, 2, 3] },
  2: { bass: 2, tones: [0, 1, 3] },
  4: { bass: -7, tones: [0, 3, 4] },
  5: { bass: -5, tones: [1, 3, 4] },
  6: { bass: -3, tones: [0, 2, 4] },
};
const HOME = CHORDS[1]!;
/** The n-th note of a chord, counted upwards through the octaves as steps of the scale. */
const toneOf = (chord: Chord, n: number) => 5 * Math.floor(n / 3) + chord.tones[mod(n, 3)]!;
/** The highest note of a chord below a step. */
const under = (chord: Chord, step: number) => {
  let n = 3 * Math.ceil(step / 5) + 2;
  while (toneOf(chord, n) >= step) n--;
  return toneOf(chord, n);
};

type Tune = readonly (readonly (readonly [at: number, step: number, len: number])[])[];
/**
 * Someone takes a step and leaps; the next bar does the same from one step higher, and the one after that from higher still:
 * the tune is itself a crowd that follows.
 */
const CALL: Tune = [
  [[0, 5, 3], [3, 6, 3], [6, 8, 4], [10, 9, 1], [11, 8, 1], [12, 7, 4]],
  [[0, 6, 3], [3, 7, 3], [6, 9, 4], [10, 8, 2], [12, 7, 2], [14, 6, 2]],
  [[0, 5, 3], [3, 6, 3], [6, 8, 2], [8, 9, 3], [11, 10, 5]],
  [[0, 9, 2], [2, 8, 2], [4, 9, 2], [6, 8, 2], [8, 6, 8]],
  [[0, 5, 3], [3, 6, 3], [6, 8, 4], [10, 9, 1], [11, 8, 1], [12, 7, 4]],
  [[0, 6, 3], [3, 7, 3], [6, 9, 4], [10, 8, 2], [12, 7, 2], [14, 6, 2]],
  [[0, 10, 3], [3, 9, 3], [6, 8, 2], [8, 9, 3], [11, 8, 3], [14, 7, 2]],
  [[0, 6, 3], [3, 7, 1], [4, 5, 10]],
];
/** And this is everybody answering, in the short breath of a procession. */
const ANSWER: Tune = [
  [[0, 9, 2], [2, 9, 1], [3, 10, 3], [6, 9, 2], [8, 8, 2], [10, 9, 2], [12, 7, 4]],
  [[0, 8, 2], [2, 8, 1], [3, 9, 3], [6, 8, 2], [8, 7, 2], [10, 8, 2], [12, 5, 4]],
  [[0, 7, 2], [2, 7, 1], [3, 8, 3], [6, 7, 2], [8, 6, 2], [10, 5, 2], [12, 6, 2], [14, 7, 2]],
  [[0, 6, 6], [8, 3, 2], [10, 4, 2], [12, 5, 2], [14, 6, 2]],
  [[0, 9, 2], [2, 9, 1], [3, 10, 3], [6, 9, 2], [8, 8, 2], [10, 9, 2], [12, 7, 4]],
  [[0, 8, 2], [2, 8, 1], [3, 9, 3], [6, 8, 2], [8, 9, 2], [10, 10, 2], [12, 9, 4]],
  [[0, 10, 3], [3, 11, 3], [6, 10, 2], [8, 9, 3], [11, 8, 3], [14, 9, 2]],
  [[0, 8, 3], [3, 10, 11]],
];
/** And this one was born on a motor scooter with a loudspeaker on it: the Prince's own, hammered out on one note until the note gives way. */
const RIDE: Tune = [
  [[0, 9, 1], [2, 9, 1], [3, 9, 2], [6, 8, 1], [8, 9, 2], [10, 10, 2], [12, 9, 1], [14, 8, 1]],
  [[0, 8, 1], [2, 8, 1], [3, 8, 2], [6, 6, 1], [8, 8, 2], [10, 9, 2], [12, 8, 1], [14, 6, 1]],
  [[0, 7, 1], [2, 7, 1], [3, 7, 2], [6, 6, 1], [8, 7, 2], [10, 8, 2], [12, 7, 1], [14, 5, 1]],
  [[0, 6, 3], [3, 6, 3], [6, 8, 2], [8, 6, 2], [10, 7, 2], [12, 8, 2], [14, 9, 2]],
  [[0, 9, 1], [2, 9, 1], [3, 9, 2], [6, 8, 1], [8, 9, 2], [10, 10, 2], [12, 11, 1], [14, 10, 1]],
  [[0, 10, 3], [3, 9, 3], [6, 8, 2], [8, 9, 2], [10, 10, 2], [12, 9, 2], [14, 8, 2]],
  [[0, 8, 1], [2, 8, 1], [3, 9, 3], [6, 10, 2], [8, 11, 3], [11, 10, 3], [14, 8, 2]],
  [[0, 9, 3], [3, 9, 1], [4, 9, 2], [6, 8, 2], [8, 9, 8]],
];

// ---- voices ----

interface Shape {
  /** Seconds after the desk's `t`. */
  at?: number;
  /** Seconds until the voice is 60 dB down and stops. */
  len: number;
  vol: number;
  rise?: number;
  /** Seconds after the start when the decay begins; defaults to the end of the rise. */
  hold?: number;
  /** How much goes to the square, relative to the dry sound. */
  send?: number;
  /** Replaces the desk's dry output. */
  into?: AudioNode;
}

/** Starts one-shot voices into a pair of outputs and takes them apart when they end. */
class Desk {
  /** Moment the current cue or step begins, on the audio clock. */
  t = 0;
  /** Scales everything the current cue plays. */
  level = 1;
  /** Voices started or scheduled that have not ended yet. */
  live = 0;
  /** The harmony that the current cue has to fit into. */
  chord = HOME;
  constructor(readonly ctx: AudioContext, readonly dry: AudioNode, readonly wet: AudioNode) {}

  /** Started head -> filter (if any) -> envelope -> dry, and the square through a send. */
  private run(head: AudioScheduledSourceNode, s: Shape, filter?: AudioNode) {
    const t = this.start(s), rise = s.rise ?? 0.002, hold = Math.max(rise, s.hold ?? 0);
    const env = this.ctx.createGain(), nodes: AudioNode[] = [head, env];
    env.gain.value = 0; // `t` can fall between two samples, and the head may be one sample ahead of the ramp
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(s.vol * this.level, t + rise);
    env.gain.setTargetAtTime(0, t + hold, (s.len - hold) / 6.9);
    if (filter) {
      head.connect(filter).connect(env);
      nodes.push(filter);
    } else head.connect(env);
    env.connect(s.into ?? this.dry);
    if (s.send) {
      const send = this.ctx.createGain();
      send.gain.value = s.send;
      env.connect(send).connect(this.wet);
      nodes.push(send);
    }
    head.stop(t + s.len);
    this.live++;
    head.onended = () => {
      this.live--;
      for (const n of nodes) n.disconnect();
    };
  }

  private start(s: Shape) {
    return this.t + (s.at ?? 0);
  }

  /** Slides `p` from one value to another. */
  private slide(p: AudioParam, from: number, to: number | undefined, s: Shape, over = s.len) {
    const t = this.start(s);
    p.setValueAtTime(from, t);
    if (to) p.exponentialRampToValueAtTime(to, t + over);
  }

  /** Hits, plucks, blows or quotes one of the kit's samples, tuned to `f` Hz. `cut` is a lowpass that opens or closes to `cutTo`. */
  strike(what: Sample, s: Shape & { f?: number; to?: number; over?: number; cut?: number; cutTo?: number; q?: number }) {
    const src = this.ctx.createBufferSource();
    src.buffer = what.buf;
    this.slide(src.playbackRate, (s.f ?? what.f) / what.f, s.to && s.to / what.f, s, s.over);
    if (what.loop !== undefined) {
      src.loop = true;
      src.loopStart = what.loop;
      src.loopEnd = what.buf.duration;
    }
    src.start(this.start(s), what.loop === 0 ? Math.random() * what.buf.duration : 0);
    if (!s.cut) return this.run(src, s);
    const filter = this.ctx.createBiquadFilter();
    filter.Q.value = s.q ?? 0.7;
    this.slide(filter.frequency, s.cut, s.cutTo, s, s.over);
    this.run(src, s, filter);
  }

  /** Several steps of the scale at once, sharing `vol`. */
  stack(what: Sample, steps: readonly number[], s: Shape & { cut?: number; cutTo?: number; over?: number }) {
    for (const step of steps) this.strike(what, { ...s, f: hz(step), vol: s.vol / Math.sqrt(steps.length) });
  }

  /** Steps of the scale one after another, `gap` seconds apart. */
  roll(what: Sample, steps: readonly number[], gap: number, s: Shape) {
    steps.forEach((step, i) => this.strike(what, { ...s, f: hz(step), at: (s.at ?? 0) + i * gap }));
  }

  /** So many notes of the current chord, upwards from its n-th. */
  tones(from: number, count: number) {
    return Array.from({ length: count }, (_, i) => toneOf(this.chord, from + i));
  }

  /** Sine that falls: the weight under an impact. `over` is how long the fall takes. */
  sub(s: Shape & { f: number; to: number; over?: number }) {
    const o = this.ctx.createOscillator();
    this.slide(o.frequency, s.f, s.to, s, s.over);
    o.start(this.start(s));
    this.run(o, s);
  }

  /** Filtered noise whose colour moves from `f` to `to`. */
  air(s: Shape & { f: number; to: number; over?: number; q?: number; type?: BiquadFilterType }) {
    const src = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    filter.type = s.type ?? "bandpass";
    filter.Q.value = s.q ?? 0.8;
    this.slide(filter.frequency, s.f, s.to, s, s.over);
    src.start(this.start(s), Math.random() * src.buffer.duration); // no two bursts alike
    this.run(src, s, filter);
  }
}

// ---- cues ----

/** Voices at which small things fall silent, then great ones, then what must not be missed, and at last even the wave, which is never meant to get there. */
const ROOM = 100, GREAT_ROOM = 114, MILE_ROOM = 128, WAVE_ROOM = 170;
/** Voices of a wave and its applause above which nobody would hear the small players of the band, so that they rest. */
const LOUD = 50;
/** `grid` is early by this much, so that a picture drawn one frame late can still have its sound on the beat. */
const LEAD = 0.022;

/** Wraps a cue so that it is silent when it must be, and so that a crowd of the same cue is a crowd and not a wall. */
const cue = <A extends unknown[]>(play: (d: Desk, ...args: A) => void, room = ROOM) => {
  let last = 0, load = 0;
  return (...args: A): void => {
    if (!ctx || !allowed || !wantSfx || hidden || cues.live + (layer?.live ?? 0) > room) return;
    const t = ctx.currentTime;
    load = load * Math.exp((last - t) / 0.25) + 1;
    last = t;
    cues.level = 1 / Math.sqrt(load);
    cues.t = t + 0.003; // a block of headroom, so that attacks are not cut in half
    cues.chord = layer?.chordAt(t) ?? HOME;
    play(cues, ...args);
  };
};

/** Pushes the music down to `depth` for some seconds. */
function duck(d: Desk, depth: number, seconds: number, back = 0.4) {
  for (const g of [stage.dry, stage.wet]) {
    g.gain.cancelScheduledValues(d.t);
    g.gain.setTargetAtTime(depth, d.t, 0.05);
    g.gain.setTargetAtTime(1, d.t + seconds, back);
  }
}

/** Two flat hands. `near` is how large they are. */
const slap = (d: Desk, at: number, vol: number, into?: AudioNode, near = 1) => d.strike(kit.clap, { f: 900 * near * jitter(0.08), at, len: 0.09, vol, send: 0.5, into });

/** A burst high above the roofs: thud, bloom, and the crackle that hangs in the air. */
function rocket(d: Desk, at: number, vol: number, into?: AudioNode) {
  d.strike(kit.drum, { f: 62 * jitter(0.12), at, len: 0.7, vol: 0.55 * vol, send: 1.1, into });
  d.air({ f: 1500, to: 260, at, len: 0.55, vol: 0.6 * vol, rise: 0.004, q: 0.5, send: 0.9, into });
  d.strike(kit.crackle, { f: 1500 * jitter(0.15), at: at + 0.13, len: 1.25, vol: 0.2 * vol, rise: 0.08, hold: 0.4, send: 0.8, into });
}

/** Something heavy meets the pavement: skin, stone, and a weight that is felt more than heard. `k` is 0..1. */
function slam(d: Desk, at: number, k: number) {
  d.strike(kit.kick, { f: 64 - 14 * k, at, len: 0.18 + 0.14 * k, vol: 0.55 + 0.45 * k });
  d.strike(kit.drum, { f: 108 - 36 * k, at, len: 0.22 + 0.34 * k, vol: 0.45 + 0.75 * k, send: 0.2 + 0.3 * k });
  d.strike(kit.slab, { f: 340 - 130 * k, at: at + 0.006, len: 0.2 + 0.22 * k, vol: 0.4 + 0.5 * k, send: 0.2 });
  if (k > 0.4) d.strike(kit.boom, { f: 62 - 14 * k, at, len: 0.2 + 0.5 * k, vol: 1.15 * k });
}

/** A number is stamped into the night, `up` chord notes above the last one. */
function stamp(d: Desk, up: number) {
  d.level = 1;
  d.strike(kit.kick, { f: 60 + 6 * up, len: 0.24, vol: 0.95 });
  d.strike(kit.drum, { f: 118 + 12 * up, len: 0.24, vol: 0.6, send: 0.2 });
  d.strike(kit.wood, { f: 430 + 60 * up, len: 0.08, vol: 0.7, send: 0.2 });
  d.strike(kit.cymbal, { f: 1150 + 90 * up, len: 0.2, vol: 0.2, send: 0.3 });
  d.stack(kit.saw, d.tones(3 + up, 3), { len: 0.32, vol: 0.7, rise: 0.004, hold: 0.09, cut: 3600, cutTo: 700, send: 0.35 });
  d.strike(kit.chime, { f: hz(toneOf(d.chord, 5 + up)), len: 0.5, vol: 0.4, send: 0.5 });
}

const CHIRP: Record<Kind | "cat" | "dog", (d: Desk, near: number) => void> = {
  kid(d, near) {
    d.strike(kit.hey, { f: 455 * near, to: 560 * near, over: 0.15, len: 0.28, vol: 0.32, hold: 0.12, send: 0.35 });
    d.strike(kit.chime, { f: hz(toneOf(d.chord, 7)), at: 0.05, len: 0.5, vol: 0.09, send: 0.7 });
  },
  easy: (d, near) => d.strike(kit.hey, { f: 315 * near, len: 0.4, vol: 0.34, hold: 0.2, send: 0.35 }),
  plain: (d, near) => d.strike(kit.hey, { f: 235 * near, to: 260 * near, over: 0.2, len: 0.34, vol: 0.34, hold: 0.14, send: 0.3 }),
  stiff(d, near) {
    for (const at of [0, 0.19]) d.strike(kit.choir, { f: 215 * near * (at ? 0.93 : 1), at, len: at ? 0.32 : 0.12, vol: 0.32, rise: 0.02, hold: 0.06, send: 0.25, cut: 1500 });
  },
  elder: (d, near) => d.strike(kit.grumble, { f: 116 * near, len: 0.64, vol: 0.4, hold: 0.45, send: 0.25 }),
  /** Air through the nose, and that is all you get. */
  rebel(d, near) {
    d.air({ f: 1500 * near, to: 620, len: 0.2, vol: 0.75, rise: 0.012, q: 1.2, send: 0.2 });
    d.strike(kit.grumble, { f: 150 * near, to: 95, len: 0.24, vol: 0.34, hold: 0.08, send: 0.2 });
  },
  star(d, near) {
    d.strike(kit.woo, { f: 480 * near, len: 0.8, vol: 0.24, hold: 0.35, send: 0.5 });
    d.roll(kit.chime, d.tones(7, 3), 0.07, { at: 0.12, len: 0.7, vol: 0.1, send: 0.9 });
  },
  pair(d, near) {
    d.strike(kit.hey, { f: 335 * near, len: 0.36, vol: 0.26, hold: 0.16, send: 0.4, into: left });
    d.strike(kit.hey, { f: 224 * near, at: 0.12, len: 0.38, vol: 0.28, hold: 0.18, send: 0.4, into: right });
  },
  band: (d) => d.roll(kit.lute, d.tones(1, 5), 0.022, { len: 0.9, vol: 0.3, send: 0.4 }),
  press(d, near) {
    d.strike(kit.wood, { f: 1250, len: 0.035, vol: 0.24 });
    d.strike(kit.hat, { f: 5200, at: 0.012, len: 0.06, vol: 0.12, send: 0.3 });
    d.strike(kit.hey, { f: 275 * near, at: 0.1, len: 0.3, vol: 0.26, hold: 0.1, send: 0.3 });
  },
  guard(d) {
    for (let i = 0; i < 7; i++) d.strike(kit.pipe, { f: i % 2 ? 1290 : 1370, at: i * 0.036, len: 0.06, vol: 0.13, rise: 0.008, hold: 0.03, send: 0.5 }); // the pea in the whistle
  },
  cat: (d, near) => d.strike(kit.meow, { f: 640 * near, len: 0.74, vol: 0.17, hold: 0.55, send: 0.35 }),
  dog(d, near) {
    for (const at of [0, 0.2]) d.strike(kit.bark, { f: 330 * near, at, len: 0.19, vol: 0.36, hold: 0.1, send: 0.35 });
  },
};

/** Lub, dub. It is given its moment, because it has to be ready before that. */
const pound = cue((d, at: number) => {
  d.t = at;
  d.level = 1;
  d.strike(kit.kick, { f: 47, len: 0.26, vol: 1, cut: 700 });
  d.strike(kit.drum, { f: 62, len: 0.3, vol: 0.8, cut: 900 });
  d.strike(kit.drum, { f: 74, at: 0.24, len: 0.26, vol: 0.62, cut: 900 });
});
/** All the air goes out of the square. */
const gasp = cue((d) => {
  d.air({ f: 2600, to: 240, len: 0.45, vol: 0.9, rise: 0.02, q: 1.2, send: 0.5 });
  d.strike(kit.saw, { f: hz(0), to: hz(-10), over: 0.4, len: 0.45, vol: 0.34, hold: 0.2, cut: 1600, cutTo: 160 });
}, MILE_ROOM);
/** And it comes back in, all at once. */
const relief = cue((d) => {
  d.strike(kit.kick, { len: 0.3, vol: 0.9 });
  d.strike(kit.cymbal, { len: 0.6, vol: 0.28, send: 0.5 });
  d.stack(kit.saw, d.tones(2, 4), { len: 0.55, vol: 0.5, rise: 0.006, hold: 0.15, cut: 4200, cutTo: 900, send: 0.4 });
}, MILE_ROOM);

/** Moon blocks on the table: they fall together, and each has bounces of its own. */
const BOUNCES = [0, 0.012, 0.15, 0.185, 0.27, 0.32, 0.355, 0.4, 0.425, 0.455, 0.48] as const;

export const sfx = {
  click: cue((d) => {
    d.strike(kit.block, { f: 1150 * jitter(0.03), len: 0.07, vol: 0.55 });
    d.strike(kit.lute, { f: hz(toneOf(d.chord, 6)), len: 0.3, vol: 0.24, send: 0.4 });
  }),
  pick: cue((d) => {
    d.strike(kit.block, { f: 980 * jitter(0.03), len: 0.08, vol: 0.45 });
    d.roll(kit.lute, d.tones(5, 2), 0.045, { len: 0.55, vol: 0.36, send: 0.4 });
  }),
  /** An act is put down where it shall happen. */
  place: cue((d) => {
    d.strike(kit.block, { f: 620 * jitter(0.03), len: 0.12, vol: 0.55, send: 0.2 });
    d.strike(kit.lute, { f: hz(toneOf(d.chord, 4)), len: 0.45, vol: 0.34, send: 0.4 });
  }),
  /** A muted string and a dull block. */
  nope: cue((d) => {
    for (const at of [0, 0.1]) {
      d.strike(kit.block, { f: at ? 235 : 270, at, len: 0.12, vol: 0.34, send: 0.15 });
      d.strike(kit.hollow, { f: hz(at ? -1 : 0), at, len: 0.16, vol: 0.24 });
    }
  }),
  page: cue((d) => {
    d.air({ f: 1100, to: 3300, len: 0.24, vol: 0.4, rise: 0.09, q: 0.9, send: 0.2 });
    d.strike(kit.paper, { f: 1100, len: 0.26, vol: 0.12, rise: 0.04 });
  }),
  /** The finger moves to another person; the more willing they are, the higher. */
  hover: cue((d, soft: number) => {
    d.strike(kit.lute, { f: hz(toneOf(d.chord, 5 + Math.round(5 * clamp(soft, 0, 1)))), len: 0.24, vol: 0.24, send: 0.3 });
    d.strike(kit.block, { f: 1300, len: 0.03, vol: 0.12 });
  }),

  /** The Prince pushes himself off. It ends in mid-air, because what follows is the ground. */
  leap: cue((d) => {
    d.strike(kit.drum, { f: 150, len: 0.13, vol: 0.4 });
    d.air({ f: 340, to: 2300, over: 0.4, len: 0.43, vol: 0.95, rise: 0.33, hold: 0.39, q: 1.3 });
    d.strike(kit.suona, { f: hz(0), to: hz(9), over: 0.38, len: 0.42, vol: 0.2, rise: 0.12, hold: 0.38, cut: 1200, cutTo: 3000 });
    d.strike(kit.jingle, { f: 2100, to: 2900, at: 0.04, len: 0.36, vol: 0.2 });
  }, MILE_ROOM),
  /** Both feet. The music flinches. */
  land: cue((d, power: number) => {
    const k = clamp(power, 0, 1);
    duck(d, 0.75 - 0.5 * k, 0.05 + 0.1 * k, 0.09);
    slam(d, 0, k);
    d.strike(kit.jingle, { at: 0.012, len: 0.24, vol: 0.12 + 0.08 * k });
    d.sub({ f: 118 - 20 * k, to: 38, over: 0.07 + 0.09 * k, len: 0.2 + 0.4 * k, vol: 0.5 + 0.4 * k });
    if (k > 0.7) d.air({ f: 2600, to: 300, len: 0.32, vol: 0.8 * k, rise: 0.002, q: 0.6, send: 0.4 }); // dust
  }, MILE_ROOM),
  /** So many people leave the ground against their will. */
  launch: cue((d, n: number) => {
    const many = clamp(Math.log2(1 + n) / 4.3, 0, 1);
    d.strike(kit.wow, { f: 335 * (1.1 - 0.15 * many) * jitter(0.07), len: 0.48, vol: 0.6 + 0.4 * many, hold: 0.24, send: 0.3 });
    if (n > 5) d.strike(kit.wow, { f: 420 * jitter(0.07), at: 0.045, len: 0.42, vol: 0.5 * many, hold: 0.2, send: 0.3, into: n % 2 ? left : right });
    d.air({ f: 480, to: 1900, over: 0.24, len: 0.44, vol: 0.3 + 0.35 * many, rise: 0.12, hold: 0.18, q: 1.1 });
    d.strike(kit.paper, { f: 900, len: 0.45, vol: 0.14 + 0.1 * many, rise: 0.04, hold: 0.2 }); // sleeves
  }, MILE_ROOM),

  fuse: cue((d) => {
    d.air({ f: 2300, to: 3700, len: 0.37, vol: 0.34, rise: 0.02, hold: 0.33, q: 1.3 });
    d.strike(kit.crackle, { f: 2100, len: 0.37, vol: 0.7, hold: 0.33 });
    d.air({ f: 500, to: 1500, len: 0.36, vol: 0.4, rise: 0.3, hold: 0.33, q: 2 });
  }, MILE_ROOM),
  /** The i-th of a string of firecrackers, counted from 0. The last one was packed by somebody who meant it. */
  bang: cue((d, i: number, of: number) => {
    d.level = Math.max(d.level, 0.55);
    d.strike(kit.cracker, { f: 190 * jitter(0.24), len: 0.17, vol: 2.3 + 0.6 * (i / of), send: 0.35, into: i % 2 ? left : right });
    if (i % 3 === 0) d.strike(kit.drum, { f: 128 * jitter(0.1), len: 0.16, vol: 0.6 });
    if (i < of - 1) return;
    d.level = 1;
    duck(d, 0.4, 0.14, 0.18);
    slam(d, 0, 0.7);
    d.strike(kit.cracker, { f: 120, len: 0.3, vol: 1.6, send: 0.8 });
    d.air({ f: 3400, to: 420, len: 0.4, vol: 1, rise: 0.002, q: 0.5, send: 0.6 });
  }, MILE_ROOM),
  /** Three strokes on the big drum, counted from 0. */
  taiko: cue((d, i: number) => {
    const at = clamp(Math.round(i), 0, 2), k = at / 2;
    d.level = 1;
    duck(d, 0.6 - 0.35 * k, 0.12 + 0.1 * k, 0.16);
    d.strike(kit.drum, { f: 100 - 17 * at, len: 0.5 + 0.5 * k, vol: 1, send: 0.45 + 0.2 * k });
    d.strike(kit.drum, { f: 158 - 22 * at, len: 0.26, vol: 0.5, send: 0.2 });
    d.strike(kit.kick, { f: 60 - 5 * at, len: 0.28, vol: 0.6 + 0.3 * k });
    d.strike(kit.wood, { f: 300, len: 0.07, vol: 0.3 });
    if (at < 2) return;
    slam(d, 0, 0.85);
    d.strike(kit.gong, { f: 240, to: 225, len: 1.2, vol: 0.32, send: 0.6 });
    d.strike(kit.gang, { at: 0.02, len: 0.5, vol: 0.5, hold: 0.2, send: 0.5 });
  }, MILE_ROOM),
  whistle: cue((d, i: number) => {
    const into = i % 2 ? left : right;
    d.strike(kit.pipe, { f: 640 * jitter(0.12), to: 1750 * jitter(0.12), over: 0.3, len: 0.34, vol: 0.24, rise: 0.02, hold: 0.27, send: 0.3, into });
    d.air({ f: 800, to: 2700, over: 0.3, len: 0.33, vol: 0.6, rise: 0.03, hold: 0.24, q: 1.6, into });
  }, MILE_ROOM),
  burst: cue((d, i: number) => {
    const into = i % 2 ? left : right;
    d.level = Math.max(d.level, 0.5);
    d.strike(kit.cracker, { f: 150 * jitter(0.2), len: 0.2, vol: 1.6, send: 0.5, into });
    d.strike(kit.kick, { f: 84 * jitter(0.14), len: 0.17, vol: 0.6 });
    if (i % 3 === 0) d.strike(kit.crackle, { f: 1500 * jitter(0.1), at: 0.03, len: 0.45, vol: 0.3, hold: 0.1, send: 0.5, into });
  }, MILE_ROOM),
  /** Boing, counted from 0. A god may be funny, but he still weighs what he weighs. */
  hop: cue((d, i: number) => {
    const at = clamp(Math.round(i), 0, 2), f = hz(toneOf(d.chord, 3 + 2 * at));
    d.level = 1;
    duck(d, 0.6, 0.06, 0.1);
    slam(d, 0, 0.35 + 0.12 * at);
    d.strike(kit.hollow, { f: f * 0.55, to: f * 1.12, over: 0.14, at: 0.01, len: 0.36, vol: 0.75, hold: 0.1, send: 0.3 });
    d.strike(kit.pipe, { f: f * 1.1, to: f * 2.24, over: 0.14, at: 0.01, len: 0.2, vol: 0.13, rise: 0.01, hold: 0.12, send: 0.3 });
    d.strike(kit.chime, { f: f * 2, at: 0.1, len: 0.4, vol: 0.18, send: 0.5 });
    d.strike(kit.jingle, { f: 1900 + 250 * at, len: 0.25, vol: 0.16 });
  }, MILE_ROOM),
  /** Fire and iron go round, faster every time, until they meet the ground. */
  wheels: cue((d, seconds: number) => {
    const turns = Math.max(4, Math.round(seconds / 0.14));
    d.level = 1;
    duck(d, 0.6, seconds + 0.12, 0.2);
    d.air({ f: 420, to: 1500, over: seconds, len: seconds + 0.02, vol: 1.1, rise: seconds * 0.5, hold: seconds - 0.03, type: "lowpass", q: 1.5, send: 0.2 });
    d.strike(kit.saw, { f: hz(-5), to: hz(3), over: seconds, len: seconds + 0.02, vol: 0.3, rise: seconds * 0.6, hold: seconds - 0.03, cut: 400, cutTo: 2600, q: 3 });
    for (let i = 0; i < turns; i++) {
      const at = seconds * Math.sqrt(i / turns), k = i / turns, into = i % 2 ? left : right;
      d.air({ f: 420 + 500 * k, to: 1500 + 1100 * k, at, len: 0.24, vol: 0.9, rise: 0.08, q: 1.1, into });
      d.strike(kit.gong, { f: 560 + 260 * k, at, len: 0.22, vol: 0.13 + 0.1 * k, rise: 0.02, into });
    }
    slam(d, seconds, 0.75);
    d.strike(kit.gong, { f: 440, to: 520, over: 0.3, at: seconds, len: 1, vol: 0.3, send: 0.5 });
    d.air({ f: 3000, to: 400, at: seconds, len: 0.4, vol: 0.9, rise: 0.002, q: 0.6, send: 0.5 });
  }, MILE_ROOM),
  /** The lion's drummer walks beside it and tells it what to feel. */
  lion: cue((d) => {
    const step = 0.9 / 16;
    d.level = 1;
    duck(d, 0.5, 0.75, 0.2);
    [..."X.x.X.xxX.X.X..."].forEach((c, i) => {
      if (c === ".") return;
      d.strike(kit.drum, { f: i % 4 ? 122 : 96, at: i * step, len: i === 12 ? 0.6 : 0.24, vol: 0.9 * FORCE[c]!, send: 0.25 });
      d.strike(kit.kick, { f: i % 4 ? 88 : 62, at: i * step, len: 0.15, vol: 0.5 * FORCE[c]! });
    });
    for (const [i, vol] of [[2, 0.18], [6, 0.18], [8, 0.24], [12, 0.34]] as const) d.strike(kit.cymbal, { at: i * step, len: i === 12 ? 0.5 : 0.16, vol, send: 0.3 });
    d.strike(kit.gong, { f: 430, to: 520, over: 0.2, at: 12 * step, len: 0.7, vol: 0.32, send: 0.4 });
    d.strike(kit.grumble, { f: 72, to: 96, over: 0.3, at: 8 * step, len: 0.6, vol: 0.7, rise: 0.08, hold: 0.34, send: 0.3 });
  }, MILE_ROOM),
  /** Jaws of papier-mâché, and the bells on them. */
  chomp: cue((d, i: number) => {
    d.level = Math.max(d.level, 0.6);
    const into = i % 2 ? left : right;
    slap(d, 0, 1.1, into, 0.7);
    d.strike(kit.block, { f: 300 + 26 * i, len: 0.1, vol: 0.9 });
    d.strike(kit.kick, { f: 78 + 4 * i, len: 0.15, vol: 0.7 });
    d.strike(kit.jingle, { f: 2100 + 90 * i, len: 0.16, vol: 0.18, into });
    d.strike(kit.lute, { f: hz(toneOf(d.chord, 3 + i)), len: 0.35, vol: 0.4, send: 0.3 });
  }, MILE_ROOM),
  /** It wakes, it climbs, and it is gone exactly when it should be. */
  dragon: cue((d, seconds: number) => {
    const top = seconds * 0.6, rolls = Math.round(seconds / 0.09);
    d.level = 1;
    duck(d, 0.35, seconds, 0.2);
    d.strike(kit.saw, { f: hz(-10), to: hz(-5), over: seconds * 0.5, len: seconds, vol: 0.6, rise: 0.12, hold: seconds * 0.85, cut: 260, cutTo: 1900, q: 5, send: 0.3 });
    d.strike(kit.grumble, { f: 48, to: 74, over: 0.6, len: 0.95, vol: 0.9, rise: 0.05, hold: 0.7, send: 0.5 });
    const run = [5, 6, 7, 6, 7, 8, 7, 8, 9, 8, 9];
    run.forEach((step, i) => d.strike(kit.suona, { f: hz(step), at: seconds * 0.16 + (i * (top - seconds * 0.16)) / run.length, len: 0.1, vol: 0.3, rise: 0.006, hold: 0.06, send: 0.3 }));
    for (const [step, vol] of [[10, 0.32], [8, 0.18]] as const) d.strike(kit.suona, { f: hz(step) * 0.92, to: hz(step), over: 0.06, at: top, len: seconds - top, vol, rise: 0.012, hold: (seconds - top) * 0.8, send: 0.3 });
    for (let i = 0; i < rolls; i++) {
      const at = (i * seconds) / rolls, k = i / rolls;
      d.strike(kit.drum, { f: i % 2 ? 92 : 108, at, len: 0.2, vol: 0.2 + 0.45 * k });
      if (i % 2) d.strike(kit.cymbal, { at, len: Math.min(0.2, seconds - at), vol: 0.07 + 0.2 * k });
      else d.strike(kit.gong, { f: 460 + 90 * k, at, len: Math.min(0.24, seconds - at), vol: 0.08 + 0.16 * k });
    }
  }, MILE_ROOM),
  /** Eight bearers and a god who is in a hurry: from the far left, past your nose, and away. */
  charge: cue((d, seconds: number) => {
    const here = seconds * 0.6, feet = Math.round(seconds / 0.085);
    const near = (at: number) => (at < here ? 0.2 + 0.8 * (at / here) ** 1.6 : 1 - 0.75 * ((at - here) / (seconds - here)));
    const side = (at: number) => (at < here * 0.75 ? left : at > here * 1.2 ? right : undefined);
    d.level = 1;
    duck(d, 0.45, here + 0.1, 0.3);
    d.air({ f: 300, to: 2200, over: here, len: seconds + 0.1, vol: 1.3, rise: here, q: 0.8, send: 0.2 });
    for (let i = 0; i < feet; i++) {
      const at = (i * seconds) / feet;
      d.strike(kit.drum, { f: (i % 2 ? 132 : 112) * jitter(0.05), at, len: 0.17, vol: 0.75 * near(at), send: 0.2, into: side(at) });
      if (i % 2) d.strike(kit.jingle, { f: 2000 * jitter(0.08), at, len: 0.24, vol: 0.4 * near(at), into: side(at) });
    }
    [0.08, 0.34, 0.6, 0.82].forEach((part, i) => d.strike(kit.gang, { f: i % 2 ? 285 : 225, at: seconds * part, len: 0.36, vol: 0.75 * near(seconds * part), hold: 0.15, send: 0.3, into: side(seconds * part) }));
    slam(d, here, 0.7);
    d.strike(kit.cymbal, { at: here, len: 0.5, vol: 0.28, send: 0.4, into: right });
  }, MILE_ROOM),
  /** Everything climbs, everything stops, and then the ground opens. */
  drop: cue((d) => {
    const hush = 0.9, go = 0.98;
    d.level = 1;
    for (const g of [stage.dry, stage.wet]) {
      g.gain.cancelScheduledValues(d.t);
      g.gain.setTargetAtTime(0.4, d.t, 0.3);
      g.gain.setTargetAtTime(0.35, d.t + go, 0.01);
      g.gain.setTargetAtTime(1, d.t + go + 0.5, 0.25);
    }
    // Not only the music: the echoes of the square hold their breath as well.
    mix.gain.cancelScheduledValues(d.t);
    mix.gain.setValueAtTime(1, d.t + hush - 0.008);
    mix.gain.linearRampToValueAtTime(0, d.t + hush);
    mix.gain.setValueAtTime(0, d.t + go - 0.004);
    mix.gain.linearRampToValueAtTime(1, d.t + go);
    d.air({ f: 300, to: 4600, over: hush, len: hush + 0.02, vol: 1.3, rise: hush * 0.95, q: 1.3, send: 0.3 });
    for (const n of [0, 2]) d.strike(kit.saw, { f: hz(toneOf(d.chord, n)), to: hz(toneOf(d.chord, n) + 10), over: hush, len: hush + 0.02, vol: 0.34, rise: hush * 0.7, hold: hush * 0.98, cut: 500, cutTo: 4200, q: 2 });
    for (let i = 0; i < 14; i++) d.strike(kit.drum, { f: 100 + 5 * i, at: hush * Math.sqrt(i / 14), len: 0.14, vol: 0.18 + 0.035 * i });
    slam(d, go, 1);
    d.strike(kit.boom, { f: 39, to: 31, at: go, len: 1.7, vol: 1.15, hold: 0.25 });
    d.sub({ f: 96, to: 28, over: 0.5, at: go, len: 1.8, vol: 1, hold: 0.3 });
    for (let i = 0; i < 4; i++) d.strike(kit.saw, { f: tuned(d.chord.bass - 12), at: go + 0.02 + 0.23 * i, len: 0.26, vol: 1 - 0.18 * i, rise: 0.01, hold: 0.1, cut: 2200, cutTo: 130, q: 7 });
    d.strike(kit.cymbal, { at: go, len: 0.75, vol: 0.34, send: 0.6 });
    d.air({ f: 4200, to: 240, at: go, len: 0.9, vol: 1.1, rise: 0.002, q: 0.5, send: 0.7 });
    d.strike(kit.roar, { at: go + 0.06, len: 1.5, vol: 0.5, rise: 0.05, hold: 0.5, send: 0.4 });
  }, MILE_ROOM),
  /** One becomes two, a hair apart. */
  split: cue((d) => {
    d.level = 1;
    [left, right].forEach((into, i) => {
      d.air({ f: i ? 600 : 900, to: i ? 3300 : 2700, len: 0.3, vol: 1.1, rise: 0.12, hold: 0.16, q: 1.3, into });
      d.strike(kit.chime, { f: hz(toneOf(d.chord, 6)) * (i ? 1.012 : 1), at: 0.05 * i, len: 0.4, vol: 0.4, send: 0.6, into });
      d.strike(kit.saw, { f: hz(toneOf(d.chord, 3)), to: hz(toneOf(d.chord, 3) + (i ? 5 : -5)), over: 0.24, len: 0.3, vol: 0.34, rise: 0.02, hold: 0.18, cut: 1100, cutTo: 3000, into });
    });
    d.strike(kit.jingle, { len: 0.3, vol: 0.24, send: 0.4 });
  }, MILE_ROOM),
  /** A paper lantern fills with warm air; when it lets go of the hands, the sky answers. */
  lantern: cue((d) => {
    const free = 1;
    d.level = 1;
    duck(d, 0.18, 1.5, 0.6);
    d.stack(kit.saw, d.tones(0, 3), { len: 1.25, vol: 0.45, rise: 0.75, hold: free, cut: 320, cutTo: 1300, send: 0.7 });
    d.strike(kit.pipe, { f: hz(toneOf(d.chord, 3)), len: 1.2, vol: 0.09, rise: 0.6, hold: free, send: 0.9 });
    d.strike(kit.paper, { f: 640, len: 0.8, vol: 0.14, rise: 0.15, hold: 0.4 });
    d.roll(kit.chime, d.tones(3, 5), 0.18, { at: 0.12, len: 0.9, vol: 0.14, send: 0.9 });
    d.stack(kit.saw, d.tones(1, 5), { at: free, len: 1.5, vol: 0.34, rise: 0.05, hold: 0.45, cut: 900, cutTo: 2600, send: 0.8 });
    d.stack(kit.choir, d.tones(3, 3), { at: free, len: 0.6, vol: 0.34, rise: 0.04, hold: 0.25, send: 0.9 });
    d.strike(kit.bell, { f: hz(toneOf(d.chord, 3)), at: free, len: 2, vol: 0.3, send: 0.9 });
    d.roll(kit.lute, d.tones(3, 6), 0.035, { at: free, len: 1.1, vol: 0.32, send: 0.6 });
  }, MILE_ROOM),
  /** So many red threads leave the hand, and every one of them is a string. */
  thread: cue((d, n: number) => {
    d.level = 1;
    d.air({ f: 1300, to: 3900, len: 0.22, vol: 0.5, rise: 0.05, q: 1.4, send: 0.3 });
    for (let i = 0; i < clamp(Math.round(n), 1, 12); i++) {
      const f = hz(toneOf(d.chord, 2 + i)), into = i % 2 ? left : right;
      d.strike(kit.lute, { f, at: i * 0.05, len: 0.85, vol: 0.85 - 0.02 * i, send: 0.5, into });
      if (i % 2 === 0) d.strike(kit.chime, { f: f * 2, at: i * 0.05, len: 0.4, vol: 0.13 - 0.007 * i, send: 0.7, into });
    }
  }, MILE_ROOM),

  /**
   * The n-th beat of a wave that `who` people join. It climbs in earnest for eleven notes; from there on every note is played in
   * several octaves, of which the highest fades out while the lowest comes in, so that it can go on climbing for ever and never gets shrill.
   */
  beat: cue((d, n: number, who: number, rival: boolean) => {
    d.t = onGrid(d.t);
    const far = 1 - Math.exp(-n / 14), many = clamp(Math.log2(1 + who) / 5, 0, 1), side = n % 2 ? left : right;
    if (rival) {
      const step = 5 - mod(n - 1, 10), low = mod(n - 1, 10) / 10;
      d.strike(kit.hollow, { f: hz(step), len: 0.5, vol: 0.34 * (1 - 0.7 * low), send: 0.5 });
      d.strike(kit.hollow, { f: hz(step + 5), len: 0.4, vol: 0.3 * low, send: 0.5 });
      d.strike(kit.saw, { f: hz(under(d.chord, step)), len: 0.3, vol: 0.14 + 0.12 * many, rise: 0.008, hold: 0.06, cut: 900, cutTo: 260, q: 2, send: 0.4 });
      d.strike(kit.drum, { f: 74, len: 0.3, vol: 0.2 + 0.25 * many, send: 0.3 });
      return;
    }
    const up = n + 2, round = up < 13 ? up : 13 + mod(up - 13, 5), top = up < 13 ? 1 : 1 - (round - 13) / 5, power = 0.27 + 0.08 * far + 0.07 * many, ring = 0.4 + 0.5 * d.level; // a fast wave has no time to ring
    d.strike(kit.chime, { f: hz(round), len: ring, vol: power * (0.25 + 0.75 * top), send: 0.6 });
    if (up > 5) d.strike(kit.chime, { f: hz(round - 5), len: 0.7 * ring, vol: power * Math.min(1, (up - 5) / 8), send: 0.4 });
    if (up > 13 && top < 1) d.strike(kit.chime, { f: hz(round - 10), len: 0.6 * ring, vol: power * (1 - top), send: 0.3 });
    // A foot under every note: short, dry, and tighter the longer it goes on.
    d.strike(kit.kick, { f: 58 + 26 * far, len: 0.2 - 0.06 * far, vol: 0.5 + 0.2 * many + 0.2 * far });
    d.strike(kit.block, { f: 420 + 260 * far, len: 0.05, vol: 0.2 + 0.15 * far });
    // The crowd sings along a chord note below, a few at first.
    d.strike(kit.choir, { f: hz(under(d.chord, round > 9 ? round - 5 : round)), len: 0.4 * ring + 0.04, vol: 0.1 + 0.13 * far + 0.16 * many, hold: 0.08, send: 0.5, into: side });
    const slow = d.level > 0.65; // hands and drum take turns once there is no room between them
    if (slow || n % 2 === 0) slap(d, 0.004, 0.12 + 0.3 * many, side);
    if (who > 5 && (slow || n % 2 === 0)) d.strike(kit.claps, { at: 0.005, len: 0.15, vol: 0.34 * many, send: 0.3 });
    if (n % 2 || (slow && who > 11)) d.strike(kit.drum, { f: 92 + 26 * far, len: 0.24, vol: 0.16 + 0.24 * many + 0.12 * far, send: 0.15 });
  }, WAVE_ROOM),

  /** Every fifth beat of one wave, each greater than the one before. */
  milestone: cue((d, n: number) => {
    d.t = onGrid(d.t);
    d.level = Math.max(d.level, 0.72);
    const at = clamp(Math.round(n / 5), 1, 8), k = (at - 1) / 7;
    d.strike(kit.gong, { f: 400 + 24 * at, to: 450 + 27 * at, over: 0.35, len: 0.7 + 0.8 * k, vol: 0.2 + 0.1 * k, send: 0.5 });
    d.strike(kit.drum, { f: 84 - 14 * k, len: 0.45 + 0.5 * k, vol: 0.55 + 0.35 * k, send: 0.4 });
    d.roll(kit.lute, d.tones(2 + (at >> 1), 4), 0.028, { len: 0.8, vol: 0.24, send: 0.5 });
    d.strike(kit.gang, { f: 245 + 7 * at, at: 0.01, len: 0.45, vol: 0.32 + 0.24 * k, hold: 0.18, send: 0.5 });
    if (at > 1) d.stack(kit.saw, d.tones(3, 3), { len: 0.5 + 0.7 * k, vol: 0.2 + 0.2 * k, rise: 0.01, hold: 0.1 + 0.2 * k, send: 0.5, cut: 1600 + 1800 * k, cutTo: 500 });
    if (at > 2) d.strike(kit.cymbal, { len: 0.7, vol: 0.12 + 0.06 * k, send: 0.5 });
    if (at > 3) rocket(d, 0.12, 0.35 + 0.4 * k, at % 2 ? left : right);
  }, MILE_ROOM),

  /** One of the cells at somebody's feet lights up. */
  fill: cue((d) => d.strike(kit.chime, { f: hz(toneOf(d.chord, 11)), len: 0.13, vol: 0.17 })),
  /** The chain is about to break. The party moves away behind the houses, and what is left is your own heart, until `unstall` or the next mood. */
  stall(): void {
    if (!ctx || heart) return;
    heart = layer?.beatAfter(ctx.currentTime + 0.08) ?? ctx.currentTime + 0.08;
    draw(true, ctx.currentTime);
    gasp();
  },
  unstall(): void {
    if (!ctx || !heart) return;
    heart = 0;
    draw(false, ctx.currentTime);
    relief();
  },
  shove: cue((d) => {
    d.level = 1;
    duck(d, 0.55, 0.1, 0.12);
    d.air({ f: 420, to: 2200, over: 0.12, len: 0.2, vol: 1.3, rise: 0.05, q: 0.9 });
    slam(d, 0.03, 0.5);
    d.strike(kit.hey, { f: 250, to: 300, over: 0.1, at: 0.02, len: 0.34, vol: 0.9, hold: 0.16, send: 0.3 });
    d.strike(kit.claps, { at: 0.03, len: 0.16, vol: 0.5, send: 0.3 });
  }, MILE_ROOM),

  /** Two numbers are thrown at each other: first the crowd, */
  tallyA: cue((d) => stamp(d, 0), MILE_ROOM),
  /** then the chain, a little higher, */
  tallyB: cue((d) => stamp(d, 2), MILE_ROOM),
  /** and this is what is left of them. `k` is 1 when one act has made the whole night. */
  smash: cue((d, k: number) => {
    const size = clamp(k, 0, 1);
    d.level = 1;
    duck(d, 0.3 - 0.15 * size, 0.2 + 0.5 * size, 0.3);
    slam(d, 0, 0.5 + 0.5 * size);
    d.strike(kit.gong, { f: 380, to: 430 + 60 * size, over: 0.3, len: 0.8 + 0.9 * size, vol: 0.24 + 0.1 * size, send: 0.6 });
    d.strike(kit.cymbal, { len: 0.45 + 0.3 * size, vol: 0.2 + 0.14 * size, send: 0.5 });
    d.stack(kit.saw, d.tones(2, 4 + Math.round(size)), { len: 0.6 + 1.1 * size, vol: 0.55 + 0.35 * size, rise: 0.004, hold: 0.12 + 0.45 * size, cut: 3400 + 1400 * size, cutTo: 600, send: 0.6 });
    d.roll(kit.chime, d.tones(6, 3 + Math.round(3 * size)), 0.045, { at: 0.03, len: 0.8, vol: 0.24, send: 0.7 });
    d.strike(kit.crackle, { f: 1600, at: 0.02, len: 0.4 + 0.7 * size, vol: 0.2 + 0.25 * size, hold: 0.15, send: 0.5 });
    if (size > 0.35) d.strike(kit.gang, { at: 0.02, len: 0.55, vol: 0.3 + 0.3 * size, hold: 0.25, send: 0.5 });
    if (size > 0.7) rocket(d, 0.2, 0.9);
  }, MILE_ROOM),
  /** The heat flies off and is caught. */
  bank: cue((d) => {
    const home = 0.36;
    d.level = 1;
    d.air({ f: 700, to: 3000, over: home, len: home + 0.03, vol: 0.55, rise: home * 0.8, q: 1.6 });
    d.roll(kit.chime, d.tones(4, 7), home / 7, { len: 0.4, vol: 0.24, send: 0.4 });
    d.strike(kit.kick, { f: 74, at: home, len: 0.18, vol: 0.55 });
    d.strike(kit.jingle, { f: 1900, at: home, len: 0.35, vol: 0.3, send: 0.4 });
    d.strike(kit.lute, { f: hz(toneOf(d.chord, 6)), at: home, len: 0.7, vol: 0.45, send: 0.5 });
  }, MILE_ROOM),
  /** Nobody is standing still any more. There is nothing greater in this game. */
  full: cue((d) => {
    const step = paceOf(mood), held = 2.1 - 6 * step;
    d.level = 1;
    duck(d, 0.04, 2.2, 0.35);
    slam(d, 0, 1);
    d.strike(kit.boom, { f: 40, to: 33, len: 1.5, vol: 1, hold: 0.2 });
    d.sub({ f: 110, to: 30, over: 0.5, len: 1.6, vol: 0.8 });
    d.stack(kit.saw, d.tones(0, 7), { len: 2.6, vol: 1.2, rise: 0.006, hold: 1.7, cut: 5200, cutTo: 1500, send: 0.7 });
    [[0, 3], [3, 4], [6, 6]].forEach(([at, n], i) => {
      const long = i < 2 ? 3 * step : held;
      d.strike(kit.suona, { f: hz(toneOf(d.chord, n!)) * 0.95, to: hz(toneOf(d.chord, n!)), over: 0.035, at: at! * step, len: long + 0.1, vol: 0.4, rise: 0.01, hold: long * 0.85, send: 0.6 });
      d.strike(kit.suona, { f: hz(toneOf(d.chord, n! - 1)), at: at! * step, len: long + 0.1, vol: 0.2, rise: 0.015, hold: long * 0.85, send: 0.6, into: right });
      d.strike(kit.drum, { f: 80, at: at! * step, len: 0.5, vol: 0.8, send: 0.5 });
      d.strike(kit.cymbal, { at: at! * step, len: i < 2 ? 0.3 : 0.75, vol: 0.32, send: 0.6 });
    });
    for (const beat of [8, 12, 16]) {
      d.strike(kit.kick, { at: beat * step, len: 0.35, vol: 0.95 });
      d.strike(kit.gang, { f: 255 + beat * 3, at: beat * step, len: 0.5, vol: 0.75, hold: 0.22, send: 0.5 });
    }
    d.strike(kit.gong, { f: 400, to: 540, over: 0.6, len: 2.2, vol: 0.38, send: 0.7 });
    d.roll(kit.chime, d.tones(5, 7), step / 2, { at: 6 * step, len: 1, vol: 0.24, send: 0.8 });
    d.strike(kit.roar, { at: 0.05, len: 2.8, vol: 1.1, rise: 0.08, hold: 1.5, send: 0.5 });
    d.strike(kit.applause, { at: 0.5, len: 2.4, vol: 0.5, rise: 0.4, hold: 1.1, send: 0.3 });
    [4, 10, 14].forEach((at, i) => rocket(d, at * step, 1, i % 2 ? right : left));
  }, WAVE_ROOM),

  /** Shutter, and the flash that has to load again. */
  press: cue((d) => {
    d.strike(kit.wood, { f: 1250, len: 0.04, vol: 0.6 });
    d.strike(kit.hat, { f: 5200, at: 0.004, len: 0.07, vol: 0.4, send: 0.4 });
    d.strike(kit.wood, { f: 860, at: 0.075, len: 0.05, vol: 0.5, send: 0.3 });
    d.strike(kit.pipe, { f: 900, to: 2300, at: 0.12, len: 0.6, over: 0.55, vol: 0.05, rise: 0.05, hold: 0.35, send: 0.5 });
    d.roll(kit.chime, d.tones(7, 2), 0.05, { at: 0.03, len: 0.8, vol: 0.2, send: 0.8 });
  }, GREAT_ROOM),
  band: cue((d) => {
    for (const [at, from, vol] of [[0, 0, 0.33], [0.17, 1, 0.21], [0.25, 0, 0.31]] as const) d.roll(kit.lute, d.tones(from, 4), at ? 0.01 : 0.018, { at, len: at === 0.25 ? 1 : 0.25, vol, send: 0.4 });
    d.strike(kit.wood, { f: 210, at: 0.25, len: 0.12, vol: 0.3, send: 0.2 }); // the palm on the wood
  }, GREAT_ROOM),
  star: cue((d) => {
    d.strike(kit.squeal, { f: 720, len: 0.9, vol: 0.2, hold: 0.55, send: 0.6, into: left, cut: 3600 });
    d.strike(kit.squeal, { f: 610, at: 0.11, len: 0.95, vol: 0.18, hold: 0.55, send: 0.6, into: right, cut: 3600 });
    d.strike(kit.woo, { f: 520, at: 0.05, len: 0.9, vol: 0.2, hold: 0.45, send: 0.5 });
    d.roll(kit.chime, d.tones(5, 6), 0.045, { len: 0.9, vol: 0.14, send: 0.9 });
  }, GREAT_ROOM),
  /** The rival's music loses its footing, falls, and lands as yours. */
  capture: cue((d) => {
    const land = 0.62;
    duck(d, 0.18, land, 0.12);
    for (const n of [0, 1, 2]) d.strike(kit.saw, { f: hz(toneOf(d.chord, n)), to: hz(toneOf(d.chord, n) - 10), over: land, len: land + 0.08, vol: 0.24, hold: land * 0.8, cut: 2200, cutTo: 200, q: 3, send: 0.4 });
    d.strike(kit.hailer, { f: 220, to: 70, over: land, len: land + 0.1, vol: 0.22, hold: 0.4, send: 0.5 });
    for (let i = 0; i < 4; i++) d.strike(kit.hollow, { f: hz(4 - i), at: 0.06 + 0.12 * i, len: 0.2, vol: 0.24, send: 0.3 });
    d.sub({ f: 120, to: 32, over: 0.3, at: land, len: 1, vol: 0.75 });
    d.strike(kit.drum, { at: land, len: 1, vol: 0.7, send: 0.7 });
    d.strike(kit.gong, { f: 390, to: 470, over: 0.4, at: land, len: 1.5, vol: 0.3, send: 0.8 });
    d.strike(kit.cymbal, { at: land, len: 0.75, vol: 0.2, send: 0.6 });
    d.stack(kit.saw, d.tones(1, 5), { at: land, len: 1.6, vol: 0.62, rise: 0.012, hold: 0.5, send: 0.7, cut: 3200, cutTo: 700 });
    d.strike(kit.suona, { f: hz(toneOf(d.chord, 5)) * 0.94, to: hz(toneOf(d.chord, 5)), over: 0.05, at: land, len: 1.2, vol: 0.2, rise: 0.02, hold: 0.75, send: 0.7 });
    d.strike(kit.roar, { at: land + 0.05, len: 2, vol: 0.5, rise: 0.06, hold: 0.7, send: 0.5 });
  }, MILE_ROOM),
  drift: cue((d, n: number) => {
    const many = clamp(Math.log2(1 + n) / 5, 0, 1);
    d.strike(kit.aww, { f: 270, len: 0.8, vol: 0.28 + 0.3 * many, rise: 0.05, hold: 0.25, send: 0.5, cut: 2200 });
    [7, 6, 4].forEach((n, i) => d.strike(kit.lute, { f: hz(toneOf(d.chord, n)), at: i * 0.1, len: 0.5, vol: 0.34 - 0.05 * i, send: 0.5 }));
  }),
  rival: cue((d) => {
    duck(d, 0.55, 0.7);
    d.strike(kit.wood, { f: 900, len: 0.05, vol: 0.2 });
    d.strike(kit.hailer, { f: 150, at: 0.05, len: 0.66, vol: 0.3, hold: 0.45, send: 0.7 });
    d.strike(kit.hailer, { f: 172, at: 0.36, len: 0.8, vol: 0.27, hold: 0.5, send: 0.9 });
    d.stack(kit.saw, [-6, -3, -1], { at: 0.05, len: 0.9, vol: 0.4, rise: 0.02, hold: 0.35, send: 0.5, cut: 1100, cutTo: 220 });
    for (const at of [0.05, 0.36]) d.strike(kit.drum, { f: 64, at, len: 0.6, vol: 0.5, send: 0.5 });
  }, GREAT_ROOM),
  /** A few friends, or the whole square. */
  cheer: cue((d, k: number) => {
    const size = clamp(k, 0, 1), few = 1 - size;
    d.strike(kit.roar, { f: 350 * jitter(0.06), len: 1.1 + 2 * size, vol: 0.2 + 0.68 * size, rise: 0.05 + 0.1 * size, hold: 0.35 + size, send: 0.5 });
    d.strike(kit.applause, { f: 880 * jitter(0.05), at: 0.08, len: 1.2 + 2.4 * size, vol: 0.26 + 0.75 * size, rise: 0.25, hold: 0.45 + 1.1 * size, send: 0.35 });
    if (size > 0.4) d.strike(kit.roar, { f: 300 * jitter(0.05), at: 0.16, len: 2.6 * size, vol: 0.45 * size, rise: 0.15, hold: 1.1 * size, send: 0.6 });
    for (let i = 0; i < 2 + 3 * size; i++) {
      const into = i % 2 ? left : right;
      d.strike(i % 3 ? kit.woo : kit.hey, { f: (i % 3 ? 430 : 290) * jitter(0.18), at: 0.03 + Math.random() * (0.25 + 0.7 * size), len: 0.95, vol: 0.12 + 0.05 * few, hold: 0.4, send: 0.5, into });
    }
    if (size > 0.7) for (const at of [0.35, 0.95]) d.strike(kit.pipe, { f: 1150 * jitter(0.05), to: 1750, over: 0.2, at: at * jitter(0.2), len: 0.36, vol: 0.06, rise: 0.03, hold: 0.24, send: 0.8 });
  }, GREAT_ROOM),

  goal: cue((d) => {
    duck(d, 0.5, 1.1, 0.5);
    d.level = 1;
    d.roll(kit.lute, d.tones(0, 9), 0.042, { len: 1.3, vol: 0.2, send: 0.6 });
    d.stack(kit.saw, d.tones(1, 5), { len: 2, vol: 0.5, rise: 0.2, hold: 0.9, send: 0.7, cut: 900, cutTo: 2600 });
    d.strike(kit.bell, { f: hz(toneOf(d.chord, 3)), at: 0.36, len: 2.6, vol: 0.3, send: 0.9 });
    [4, 6].forEach((n, i) => d.strike(kit.suona, { f: hz(toneOf(d.chord, n)), at: 0.2 + 0.16 * i, len: i ? 1.3 : 0.2, vol: 0.17, rise: 0.012, hold: i ? 0.8 : 0.14, send: 0.8 }));
    d.strike(kit.drum, { at: 0.36, len: 0.9, vol: 0.55, send: 0.6 });
    d.strike(kit.gong, { f: 430, to: 500, over: 0.4, at: 0.36, len: 1.4, vol: 0.22, send: 0.7 });
    d.strike(kit.gang, { at: 0.37, len: 0.55, vol: 0.36, hold: 0.25, send: 0.6 });
  }, MILE_ROOM),
  /** The night grows more splendid; every step stands higher than the one before. */
  ascend: cue((d, n: number) => {
    const at = clamp(Math.round(n), 2, 5), k = (at - 2) / 3, low = at - 2;
    duck(d, 0.4, 1 + 0.5 * k, 0.5);
    d.level = 1;
    d.air({ f: 500, to: 3800, len: 0.7, vol: 0.4 + 0.2 * k, rise: 0.2, q: 1.1, send: 0.7 });
    d.sub({ f: 112, to: 36, over: 0.3, len: 1.2, vol: 0.55 + 0.25 * k });
    d.strike(kit.drum, { f: 80, len: 1, vol: 0.5 + 0.2 * k, send: 0.8 });
    d.stack(kit.saw, d.tones(low, 5), { len: 1.6 + 0.8 * k, vol: 0.55 + 0.15 * k, rise: 0.03, hold: 0.8, send: 0.7, cut: 1800 + 1400 * k, cutTo: 700 });
    d.roll(kit.chime, d.tones(low + 2, 6), 0.05, { len: 1.3, vol: 0.2, send: 0.8 });
    d.strike(kit.gong, { f: 400 + 30 * at, to: 460 + 36 * at, over: 0.4, len: 1.6, vol: 0.22 + 0.06 * k, send: 0.8 });
    if (at > 2) d.strike(kit.gang, { f: 240 + 14 * at, at: 0.02, len: 0.55, vol: 0.3 + 0.12 * k, hold: 0.25, send: 0.7 });
    if (at > 3) d.strike(kit.suona, { f: hz(toneOf(d.chord, low + 4)) * 0.94, to: hz(toneOf(d.chord, low + 4)), over: 0.06, at: 0.05, len: 1.6, vol: 0.2, rise: 0.02, hold: 1.05, send: 0.8 });
    for (let i = 0; i < at - 2; i++) rocket(d, 0.3 + 0.27 * i, 0.5 + 0.25 * k, i % 2 ? left : right);
  }, MILE_ROOM),
  /** The sky turns pale, the drums stop, and the lute is still there. */
  dawn: cue((d) => {
    const up = 1.05;
    duck(d, 0.25, 2, 0.9);
    d.stack(kit.saw, [0, 2, 3, 5], { len: 3.2, vol: 0.5, rise: up, hold: 1.6, send: 0.8, cut: 420, cutTo: 2200, over: 2 });
    d.air({ f: 400, to: 3600, over: 1.8, len: 2.4, vol: 0.3, rise: up, q: 0.7, send: 0.6 });
    for (let i = 0; i < 12; i++) d.strike(kit.lute, { f: hz(i), at: up * Math.sqrt(i / 11), len: 1.4, vol: 0.14 + 0.006 * i, send: 0.7 });
    d.strike(kit.bell, { f: hz(0), at: up, len: 3.2, vol: 0.36, send: 1 });
    d.strike(kit.drum, { at: up, len: 1, vol: 0.45, send: 0.8 });
    d.roll(kit.chime, [10, 12, 13, 15], 0.14, { at: up, len: 1.3, vol: 0.17, send: 1 });
    d.strike(kit.roar, { f: 320, at: up, len: 1.8, vol: 0.22, rise: 0.2, hold: 0.6, send: 0.7 });
  }, GREAT_ROOM),
  /** The reed runs out of breath; lower each time, and the third time the drum agrees. */
  flop: cue((d, n: number) => {
    const at = clamp(Math.round(n), 1, 3), low = 5 - at;
    duck(d, 0.15, 1.5 + 0.2 * at, 0.8);
    [4, 3, 2].forEach((up, i) => {
      const f = hz(low + up - 2);
      d.strike(kit.suona, { f, to: f * (i < 2 ? 0.965 : 0.8), at: 0.27 * i, len: i < 2 ? 0.26 : 1, vol: 0.24, rise: 0.02, hold: i < 2 ? 0.17 : 0.55, cut: 1500, cutTo: 700, send: 0.5 });
    });
    d.strike(kit.aww, { f: 300 - 24 * at, at: 0.5, len: 1.25, vol: 0.42, rise: 0.05, hold: 0.5, send: 0.6 });
    d.strike(kit.gong, { f: 330 - 30 * at, to: 270 - 30 * at, at: 0.54, len: 1.4, vol: 0.18, send: 0.7 });
    d.strike(kit.drum, { f: 76 - 6 * at, at: 0.54, len: 0.9, vol: 0.35 + 0.12 * at, send: 0.6 });
    if (at > 2) d.strike(kit.bell, { f: hz(-6), at: 0.8, len: 3, vol: 0.32, send: 1 });
  }, GREAT_ROOM),
  /** Everyone goes home. The lute begins its tune once more and does not finish. */
  over: cue((d) => {
    duck(d, 0.02, 4.2, 1);
    d.sub({ f: 100, to: 28, over: 0.6, len: 1.6, vol: 0.75 });
    d.strike(kit.drum, { f: 58, len: 1.1, vol: 0.55, send: 0.8 });
    d.strike(kit.gong, { f: 230, to: 205, len: 2.4, vol: 0.28, send: 1 });
    d.strike(kit.aww, { f: 235, at: 0.1, len: 1.5, vol: 0.5, rise: 0.06, hold: 0.6, send: 0.7 });
    d.strike(kit.babble, { f: 118, at: 0.5, len: 3.2, vol: 0.3, rise: 0.6, hold: 1, cut: 1300, cutTo: 240, send: 0.5 });
    d.stack(kit.saw, [-6, -3, -1], { at: 0.4, len: 4.4, vol: 0.4, rise: 1, hold: 2.2, cut: 700, cutTo: 300, send: 0.8 });
    [1.5, 1.9, 2.3, 3.05].forEach((at, i) => d.strike(kit.lute, { f: hz([5, 6, 8, 7][i]!), at, len: 1.6, vol: 0.27 - 0.035 * i, send: 0.9 }));
    d.strike(kit.bell, { f: hz(-1), at: 3.1, len: 3.2, vol: 0.24, send: 1 });
  }, GREAT_ROOM),
  /** The end of the tune, at last with everybody in it. */
  win: cue((d) => {
    const step = 0.125, bar = 16 * step, home = bar + 4 * step;
    duck(d, 0.06, 5.6, 1.4);
    d.level = 1;
    for (let i = 0; i < 13; i++) d.strike(kit.drum, { f: i % 2 ? 100 : 92, at: 0.04 * i * (2 - i / 13), len: 0.26, vol: 0.14 + 0.03 * i, send: 0.3 }); // the drums call everyone together
    d.t += 0.62;
    [...CALL[6]!, ...CALL[7]!.map(([at, s, len]) => [at + 16, s, len] as const)].forEach(([at, s, len]) => {
      const last = at === 20, long = last ? 3 : len * step;
      d.strike(kit.suona, { f: hz(s) * 0.96, to: hz(s), over: 0.035, at: at * step, len: long + 0.12, vol: 0.24, rise: 0.012, hold: long * 0.8, send: 0.6 });
      d.strike(kit.suona, { f: hz(under(last ? HOME : CHORDS[at < 8 ? 4 : 5]!, s)), at: at * step + 0.008, len: long + 0.1, vol: 0.13, rise: 0.015, hold: long * 0.8, send: 0.6, into: right });
      d.strike(kit.lute, { f: hz(s - 5), at: at * step, len: 0.9, vol: 0.2, send: 0.4 });
    });
    for (const [at, chord] of [[0, 4], [8, 5], [16, 5]] as const) {
      d.stack(kit.saw, [0, 1, 2].map((n) => toneOf(CHORDS[chord]!, n)), { at: at * step, len: 8 * step, vol: 0.4, rise: 0.02, hold: 5 * step, cut: 1500, cutTo: 2400, send: 0.5 });
      d.strike(kit.bass, { f: tuned(CHORDS[chord]!.bass - 12), at: at * step, len: 0.8, vol: 0.55 });
    }
    for (let i = 0; i < 5; i++) d.strike(kit.kick, { at: i * 4 * step, len: 0.35, vol: 0.6 });
    d.stack(kit.saw, [-5, 0, 2, 3, 5, 7], { at: home, len: 4, vol: 0.75, rise: 0.02, hold: 1.8, cut: 3000, cutTo: 800, send: 0.8 });
    d.sub({ f: 125, to: 31, over: 0.5, at: home, len: 1.8, vol: 0.85 });
    d.strike(kit.gong, { f: 430, to: 520, over: 0.5, at: home, len: 2.2, vol: 0.3, send: 0.9 });
    d.strike(kit.cymbal, { at: home, len: 0.75, vol: 0.2, send: 0.7 });
    d.strike(kit.bell, { f: hz(0), at: home, len: 3.6, vol: 0.32, send: 1 });
    d.roll(kit.chime, [5, 7, 8, 10, 12, 13, 15], 0.07, { at: home + 0.1, len: 1.4, vol: 0.18, send: 0.9 });
    d.strike(kit.roar, { at: home + 0.05, len: 2.9, vol: 0.55, rise: 0.1, hold: 1.4, send: 0.6 });
    d.strike(kit.applause, { at: home + 0.3, len: 3.6, vol: 0.45, rise: 0.4, hold: 1.8, send: 0.4 });
    [0.1, 0.7, 1.15].forEach((at, i) => rocket(d, home + at, 0.75, i % 2 ? right : left));
  }, GREAT_ROOM),

  /** Cards fan out over a chord that asks. */
  offer: cue((d) => {
    for (let i = 0; i < 3; i++) d.air({ f: 950 + 200 * i, to: 3000, at: i * 0.11, len: 0.2, vol: 0.4, rise: 0.06, send: 0.3 });
    d.roll(kit.lute, [3, 5, 6, 8], 0.11, { len: 1.2, vol: 0.32, send: 0.6 });
    d.strike(kit.chime, { f: hz(11), at: 0.44, len: 1.1, vol: 0.2, send: 0.9 });
  }),
  take: cue((d) => {
    d.strike(kit.drum, { f: 110, len: 0.3, vol: 0.45, send: 0.3 });
    d.strike(kit.block, { f: 420, len: 0.12, vol: 0.26, send: 0.3 });
    d.roll(kit.lute, [3, 5, 7, 10], 0.065, { at: 0.03, len: 1.3, vol: 0.32, send: 0.6 });
    d.strike(kit.gong, { f: 470, to: 510, at: 0.03, len: 1, vol: 0.12, send: 0.6 });
  }),
  secret: cue((d) => {
    duck(d, 0.4, 1.8, 0.6);
    d.air({ f: 600, to: 3400, len: 1, vol: 0.24, rise: 0.7, q: 2, send: 0.8 });
    d.roll(kit.chime, [5, 6, 8, 9, 11, 13, 15], 0.125, { at: 0.08, len: 1.4, vol: 0.19, send: 1 });
    d.stack(kit.choir, [5, 7, 8], { at: 0.85, len: 0.65, vol: 0.3, rise: 0.08, hold: 0.3, send: 1.1 });
    d.stack(kit.saw, [0, 3, 6], { at: 0.2, len: 2.4, vol: 0.32, rise: 0.8, hold: 1.2, cut: 600, cutTo: 1700, send: 0.9 });
    d.strike(kit.bell, { f: hz(5), at: 0.85, len: 2.4, vol: 0.2, send: 1 });
  }),

  /** A low gong first; then each trouble has a voice of its own. */
  trouble: cue((d, id: TroubleId) => {
    duck(d, 0.25, 1.8, 0.9);
    d.strike(kit.gong, { f: 205, to: 190, len: 2.6, vol: 0.3, send: 1 });
    d.strike(kit.bell, { f: hz(-6), len: 3, vol: 0.24, send: 1 });
    switch (id) {
      case "rain":
        d.strike(kit.applause, { f: 1500, at: 0.15, len: 2.7, vol: 0.24, rise: 0.9, hold: 1.4, cut: 3600, send: 0.5 }); // seen from below, rain claps too
        d.air({ f: 900, to: 1500, at: 0.1, len: 2.7, vol: 0.42, rise: 1, hold: 1.4, q: 0.6, send: 0.4 });
        d.air({ f: 210, to: 70, at: 0.5, len: 1.9, vol: 1.1, type: "lowpass", rise: 0.08, send: 0.7 });
        break;
      case "dark":
        d.stack(kit.saw, [0, 3, 5], { at: 0.05, len: 0.3, vol: 0.34, hold: 0.2, cut: 1500 });
        for (const n of [0, 3, 5]) d.strike(kit.saw, { f: hz(n), to: hz(n) / 7, over: 1.1, at: 0.33, len: 1.2, vol: 0.2, hold: 0.7, cut: 1500, cutTo: 130, send: 0.4 }); // the current goes
        [0.33, 0.6, 0.74].forEach((at) => d.strike(kit.wood, { f: 260 * jitter(0.1), at, len: 0.1, vol: 0.32, send: 0.7 }));
        break;
      case "patrol":
        for (const from of [0.1, 0.5]) for (let i = 0; i < 9; i++) d.strike(kit.pipe, { f: i % 2 ? 1230 : 1310, at: from + i * 0.034, len: 0.06, vol: 0.12, rise: 0.008, hold: 0.03, send: 0.6 });
        for (let i = 0; i < 6; i++) d.strike(kit.drum, { f: 130, at: 0.95 + i * 0.24, len: 0.16, vol: 0.4 - 0.03 * i, send: 0.4, into: i % 2 ? left : right });
        break;
      case "duel":
        [left, right, left, right].forEach((into, i) => {
          d.strike(kit.hailer, { f: i % 2 ? 232 : 165, at: 0.1 + 0.33 * i, len: 0.55, vol: 0.26, hold: 0.32, send: 0.6, into });
          d.strike(kit.drum, { f: i % 2 ? 105 : 78, at: 0.1 + 0.33 * i, len: 0.5, vol: 0.5, send: 0.5, into });
        });
        d.strike(kit.cymbal, { at: 1.42, len: 0.7, vol: 0.18, send: 0.6 });
        break;
      case "cold":
        d.air({ f: 420, to: 760, over: 1.3, at: 0.1, len: 2.6, vol: 1, rise: 0.9, hold: 1.2, q: 3.2, send: 0.7 });
        [0.75, 1.15, 1.95].forEach((at, i) => slap(d, at, 0.6 - 0.12 * i, right)); // one single person claps, and thinks better of it
        break;
      case "curfew":
        [0.55, 1.1].forEach((at) => d.strike(kit.bell, { f: hz(-6), at, len: 2.2, vol: 0.28, send: 1 }));
        for (let i = 0; i < 14; i++) d.strike(kit.wood, { f: 190 + 9 * i, at: 1.05 + 0.045 * i, len: 0.07, vol: 0.18, send: 0.4 }); // a shutter comes down
        d.strike(kit.drum, { f: 90, at: 1.72, len: 0.5, vol: 0.5, send: 0.6 });
    }
  }, GREAT_ROOM),

  shake: cue((d) => {
    d.strike(kit.rattle, { f: 540 * jitter(0.04), len: 0.85, vol: 1.05, rise: 0.02, hold: 0.62, cut: 2600, send: 0.2 });
    d.strike(kit.paper, { f: 700, len: 0.75, vol: 0.09, rise: 0.05, hold: 0.45 }); // palms
  }),
  toss: cue((d) => {
    BOUNCES.forEach((at, i) => {
      const own = i % 2 ? 1.09 : 1, vol = 0.78 * 0.82 ** i;
      d.strike(kit.coin, { f: 600 * own * jitter(0.05), at: at * jitter(0.04), len: 0.12, vol, send: 0.45, into: i % 2 ? left : right });
      if (i < 4) d.strike(kit.drum, { f: 205 * own, at, len: 0.13, vol: vol * 0.7, send: 0.2 }); // the table
    });
  }),
  /** The answer lies on the table. */
  cup: cue((d, cup: Cup, rung: number) => {
    if (cup === "laugh") {
      // Someone up there finds it funny.
      [6, 5, 6, 5, 3].forEach((step, i) => d.strike(kit.lute, { f: hz(step) * 0.96, to: hz(step), over: 0.05, at: i * 0.1, len: 0.32, vol: 0.32, send: 0.5 }));
      for (let i = 0; i < 5; i++) d.strike(kit.choir, { f: 300 - 14 * i, at: 0.08 + i * 0.125, len: 0.13, vol: 0.5 - 0.05 * i, hold: 0.05, send: 0.6 });
      return d.strike(kit.gong, { f: 560, to: 640, over: 0.2, at: 0.6, len: 0.8, vol: 0.13, send: 0.7 });
    }
    if (cup === "no") {
      d.strike(kit.drum, { f: 60, len: 0.9, vol: 0.6, send: 0.7 });
      d.strike(kit.gong, { f: 235, to: 205, len: 1.7, vol: 0.24, send: 0.8 });
      d.stack(kit.saw, [-6, -3, -1], { len: 1.4, vol: 0.38, rise: 0.05, hold: 0.45, cut: 800, cutTo: 200, send: 0.7 });
      return [4, 2, -1].forEach((step, i) => d.strike(kit.lute, { f: hz(step), at: 0.05 + 0.15 * i, len: 0.8, vol: 0.18, send: 0.6 }));
    }
    const at = clamp(Math.round(rung), 1, 5) - 1;
    d.strike(kit.bell, { f: hz(at), len: 2.4, vol: 0.34, send: 1 });
    d.strike(kit.drum, { len: 0.7, vol: 0.4 + 0.05 * at, send: 0.6 });
    d.stack(kit.saw, d.tones(at, 4), { len: 1.4 + 0.1 * at, vol: 0.32 + 0.04 * at, rise: 0.04, hold: 0.5, cut: 1000 + 350 * at, cutTo: 700, send: 0.8 });
    d.roll(kit.chime, [0, 2, 3, 5, 7].map((step) => step + 5 + at).slice(0, 3 + (at >> 1)), 0.08, { at: 0.05, len: 1.3, vol: 0.21, send: 0.9 });
    if (at > 1) d.stack(kit.choir, d.tones(3 + at, 3), { at: 0.05, len: 0.6, vol: 0.26 + 0.05 * at, rise: 0.04, hold: 0.25, send: 0.9 });
  }),
  /** The gods have said yes, and firecrackers are lit before the door. */
  blessed: cue((d, rung: number) => {
    const at = clamp(Math.round(rung), 1, 5), k = (at - 1) / 4;
    duck(d, 0.3, 1.6 + k, 0.7);
    d.level = 1;
    d.sub({ f: 115, to: 33, over: 0.35, len: 1.3, vol: 0.6 + 0.2 * k });
    d.strike(kit.drum, { f: 74, len: 1.1, vol: 0.6, send: 0.8 });
    d.strike(kit.gong, { f: 390 + 20 * at, to: 470 + 24 * at, over: 0.5, len: 1.9, vol: 0.27, send: 0.9 });
    d.stack(kit.saw, [0, 2, 3, 5, 7], { len: 2 + k, vol: 0.55 + 0.12 * k, rise: 0.03, hold: 1 + 0.4 * k, cut: 1700 + 1200 * k, cutTo: 700, send: 0.8 });
    d.strike(kit.bell, { f: hz(5), at: 0.12, len: 3, vol: 0.3, send: 1 });
    [5, 7, 8, 10].slice(3 - Math.min(3, at)).forEach((step, i, all) => {
      const last = i === all.length - 1;
      d.strike(kit.suona, { f: hz(step), at: 0.14 * i, len: last ? 1.5 : 0.18, vol: 0.19, rise: 0.012, hold: last ? 0.95 : 0.12, send: 0.7 });
    });
    d.strike(kit.crackle, { f: 1200, at: 0.25, len: 1.35, vol: 0.32, hold: 0.9, send: 0.6 });
    d.strike(kit.roar, { at: 0.3, len: 1.7 + k, vol: 0.24 + 0.26 * k, rise: 0.1, hold: 0.8, send: 0.6 });
  }, GREAT_ROOM),
  cursed: cue((d) => {
    duck(d, 0.08, 2, 1);
    d.sub({ f: 82, to: 26, over: 0.9, len: 1.9, vol: 0.85 });
    d.strike(kit.drum, { f: 54, len: 1.1, vol: 0.6, send: 0.9 });
    d.strike(kit.gong, { f: 190, to: 150, len: 2.6, vol: 0.32, send: 1.1 });
    for (const rub of [1, 1.06, 1.5]) d.strike(kit.saw, { f: hz(-6) * rub, len: 2.3, vol: 0.2, rise: 0.12, hold: 0.8, cut: 900, cutTo: 160, q: 2, send: 0.8 });
    d.air({ f: 900, to: 180, len: 1.6, vol: 0.5, rise: 0.02, q: 1.2, send: 0.8 }); // the incense goes out
    d.strike(kit.aww, { f: 225, at: 0.25, len: 1.4, vol: 0.34, rise: 0.08, hold: 0.5, send: 0.8 });
  }, GREAT_ROOM),
  /** Someone is touched and answers. */
  chirp: cue((d, who: Kind | "cat" | "dog") => CHIRP[who](d, jitter(0.07))),
  firework: cue((d) => {
    const up = 0.5, into = Math.random() < 0.5 ? left : right;
    d.strike(kit.pipe, { f: 640, to: 1500 * jitter(0.1), over: up, len: up + 0.05, vol: 0.05, rise: 0.12, hold: 0.42, send: 0.8, into });
    d.air({ f: 700, to: 2600, over: up, len: up + 0.05, vol: 0.12, rise: 0.3, hold: 0.4, q: 2, send: 0.6, into });
    rocket(d, up, 0.8, into);
    d.strike(kit.chime, { f: hz(toneOf(d.chord, 7)), at: up, len: 1.1, vol: 0.07, send: 1, into });
  }),
};

// ---- music ----

/**
 * Groups of players that come and go together. Each has a seat, a share of the echo, and the part of the crowd that has to dance
 * before it is first heard and until it plays at full strength; those that start below nobody are always there. `until` is where a group
 * begins to make room for greater ones, and `pump` says whether it bows to the kick.
 */
const STEMS: Record<Stem, { seat: -1 | 0 | 1; echo: number; from: number; to: number; until?: number; pump?: boolean }> = {
  kick: { seat: 0, echo: 0, from: -0.45, to: 0.42 },
  bass: { seat: 0, echo: 0, from: -0.45, to: 0.42, pump: true },
  /** These two have the quieter moods to themselves. */
  lute: { seat: -1, echo: 0.3, from: -1, to: 0 },
  block: { seat: 1, echo: 0, from: -1, to: 0 },
  drum: { seat: 0, echo: 0, from: 0.02, to: 0.16 },
  gong: { seat: 1, echo: 0, from: 0.08, to: 0.24 },
  hat: { seat: 1, echo: 0, from: 0.14, to: 0.32 },
  pad: { seat: 0, echo: 0, from: 0.22, to: 0.5, pump: true },
  riff: { seat: -1, echo: 0.25, from: 0.3, to: 0.42, until: 0.68 },
  pluck: { seat: -1, echo: 0.3, from: 0.38, to: 0.55, pump: true },
  stab: { seat: 0, echo: 0.2, from: 0.48, to: 0.66, pump: true },
  lead: { seat: 0, echo: 0.2, from: 0.58, to: 0.78, pump: true },
  suona: { seat: 0, echo: 0.22, from: 0.72, to: 0.92 },
  gang: { seat: -1, echo: 0.1, from: 0.84, to: 0.96 },
  /** The other side's music, which follows the rival's share instead. */
  foe: { seat: 1, echo: 0.2, from: 0.04, to: 0.4 },
};
type Stem = "kick" | "bass" | "lute" | "block" | "drum" | "gong" | "hat" | "pad" | "riff" | "pluck" | "stab" | "lead" | "suona" | "gang" | "foe";
const STEM_IDS = Object.keys(STEMS) as Stem[];

interface Player {
  what: keyof Kit;
  stem: Stem;
  vol: number;
  /** Seconds a struck note rings, or a held one takes to die. */
  ring: number;
  /** Tuned players take semitones above the tonic; the others above their own pitch. */
  tuned?: boolean;
  /** Seconds a held note takes to speak. Players without it are struck. */
  rise?: number;
  /** Lowpass, and where it moves to. */
  cut?: readonly [from: number, to: number];
  /** Seconds by which a human hand may be late. */
  loose?: number;
  /** Rests while a great wave drowns it anyway. */
  small?: boolean;
}
/** The players. Their level is fixed; the notes say how hard they play. */
const PARTS = {
  lute: { what: "lute", stem: "lute", vol: 0.37, ring: 1, tuned: true, loose: 0.009, small: true },
  block: { what: "block", stem: "block", vol: 0.25, ring: 0.13, loose: 0.006, small: true },
  drum: { what: "drum", stem: "drum", vol: 0.42, ring: 0.45, loose: 0.004 },
  gong: { what: "gong", stem: "gong", vol: 0.4, ring: 0.8, small: true },
  /** Two brass plates between the beats: without them it would be a discotheque and not a procession. */
  cymbal: { what: "cymbal", stem: "hat", vol: 0.26, ring: 0.2, small: true },
  crash: { what: "cymbal", stem: "hat", vol: 0.3, ring: 0.75 },
  bass: { what: "bass", stem: "bass", vol: 0.62, ring: 0.26, tuned: true },
  /** The same bass on a cheap loudspeaker, for ears that hold a phone. */
  growl: { what: "saw", stem: "bass", vol: 0.2, ring: 0.07, tuned: true, rise: 0.004, cut: [1500, 220] },
  pad: { what: "saw", stem: "pad", vol: 0.1, ring: 0.5, tuned: true, rise: 0.25, cut: [650, 950] },
  bell: { what: "bell", stem: "pad", vol: 0.17, ring: 3.4, tuned: true },
  kick: { what: "kick", stem: "kick", vol: 0.8, ring: 0.34 },
  riff: { what: "suona", stem: "riff", vol: 0.24, ring: 0.06, tuned: true, rise: 0.008, cut: [2800, 2800] },
  pluck: { what: "lute", stem: "pluck", vol: 0.36, ring: 0.42, tuned: true, small: true },
  hat: { what: "hat", stem: "hat", vol: 0.36, ring: 0.13 },
  claps: { what: "claps", stem: "hat", vol: 0.36, ring: 0.17 },
  stab: { what: "saw", stem: "stab", vol: 0.19, ring: 0.16, tuned: true, rise: 0.006, cut: [4200, 900] },
  suona: { what: "suona", stem: "suona", vol: 0.26, ring: 0.09, tuned: true, rise: 0.014 },
  second: { what: "suona", stem: "suona", vol: 0.13, ring: 0.09, tuned: true, rise: 0.02, small: true },
  lead: { what: "saw", stem: "lead", vol: 0.27, ring: 0.09, tuned: true, rise: 0.005, cut: [5600, 2600] },
  /** One bar of something coming. */
  climb: { what: "saw", stem: "stab", vol: 0.14, ring: 0.05, tuned: true, rise: 1.4, cut: [300, 5000] },
  gang: { what: "gang", stem: "gang", vol: 0.3, ring: 0.5 },
  foe: { what: "hollow", stem: "foe", vol: 0.27, ring: 0.34, tuned: true },
  snarl: { what: "saw", stem: "foe", vol: 0.15, ring: 0.3, tuned: true, rise: 0.05, cut: [700, 220] },
} as const satisfies Record<string, Player>;
type Part = keyof typeof PARTS;

interface Note {
  /** Sixteenths after the start of the bar. */
  at: number;
  part: Part;
  /** Semitones. */
  up: number;
  vol: number;
  /** Sixteenths a held note lasts. */
  len?: number;
  /** Semitones from which the note is reached. */
  scoop?: number;
}

/** What the next eight bars have in common. */
interface Plan {
  /** Two to the bar. */
  chords: readonly Chord[];
  tune: Tune;
  /** Whether the tune is heard in this round, where a mood does not play it all the time. */
  sung: boolean;
  groove: (typeof GROOVES)[number];
  picks: string;
}

interface Score {
  /** Beats per minute. */
  tempo(): number;
  level: number;
  /** Where the lowpass over the whole band sits, in Hz. */
  veil(): number;
  send: number;
  /** Which part of the crowd the band believes to be following in this round; null means everyone in the score plays. */
  share(round: number): number | null;
  plan(round: number, last: Plan | null): Plan;
  write(bar: number, plan: Plan): Note[];
}

const BAR = 16, BARS = 8;
const pick = <T>(from: readonly T[]) => from[Math.floor(Math.random() * from.length)]!;
const other = <T>(from: readonly T[], last: T | undefined) => pick(from.filter((x) => x !== last));
/** "1 6 45" are three bars; the third changes in the middle. */
const bars = (text: string) => text.split(" ").flatMap((bar) => [CHORDS[bar[0]!]!, CHORDS[bar.at(-1)!]!]);

/** The harmony that belongs to each tune, and others to wander over. */
const CALL_CHORDS = bars("1 6 4 5 1 6 45 1"), ANSWER_CHORDS = bars("6 4 1 5 6 4 5 1"), RIDE_CHORDS = bars("6 4 1 5 6 4 5 6");
const ROADS = [bars("1 1 6 6 4 4 2 5"), bars("6 6 4 4 1 1 5 5"), bars("4 5 6 6 4 5 1 1"), bars("1 4 6 5 1 4 25 1")] as const;

/** X is a blow, x half of one, and a comma hardly more than a touch. */
const FORCE: Record<string, number> = { X: 1, x: 0.6, ",": 0.28 };
const beats = (part: Part, line: string, vol = 1, up = 0): Note[] =>
  [...line].flatMap((c, at) => (FORCE[c] ? [{ at, part, up, vol: vol * FORCE[c]! * jitter(0.07) }] : []));

/** Four ways to ride, all of them on a kick that never argues. The bass sits between its beats; in it, 0 is the root, 1 the octave and 2 the fifth. */
const GROOVES = [
  { drum: "X..x..x.X..x..x.", gong: "x.......x.......", cymbal: "..X...X...X...X.", bass: "..0...0...0...01", hat: "..X...X...X...X.", stab: "X..X..X...X..X.." },
  { drum: "X..X..X.X..X.xxx", gong: "x.....x.....x...", cymbal: "..X...X...X..xX.", bass: "..00..00..00..12", hat: "..X...X...X..xX.", stab: "..X..X....X..X.." },
  { drum: "X.xxX.x.X.xxX.X.", gong: "x...x...x...x...", cymbal: "..X..xX...X..xX.", bass: "..0..00...0..02.", hat: "..X..,X...X..,X.", stab: "X.....X..X..X..." },
  { drum: "X..X..X.X..X.X.X", gong: "x..x..x.x.......", cymbal: "..X...X...X...X.", bass: ".000.000.000.012", hat: "..X...X.x.X...X.", stab: "..X...X...X...X." },
] as const;
const FILL = "X.x.X.xxXxXxXXXX";
/** What the suona throws in between while nobody lets it play the tune: a question and its answer, as chord notes. */
const TAUNTS = ["........554.5.6.", "..5.4...665.4.3."] as const;

/** Chord notes for the lute, one per sixteenth. */
const PICKS = ["0.3.4.3.5.3.4.3.", "0..3..4.5..4..3.", "0.34.35.0.34.65.", "03.43.53.43.03.4"] as const;

const tuneOn = (part: Part, line: Tune[number], down: number, vol: number): Note[] =>
  line.map(([at, step, len]) => ({ at, part, up: semi(step - down), len, vol: vol * (at % 4 ? 0.88 : 1), scoop: len > 2 ? -1.2 : 0 }));

/** Someone tries the tune in their own way: its rhythm, but steps from one chord to the next. */
function wander(chords: readonly Chord[]): Tune {
  let step = 7;
  return Array.from({ length: BARS }, (_, bar) => pick([CALL, ANSWER])[bar]!.map(([at, , len], i, all) => {
    const chord = chords[bar * 2 + (at >> 3)]!;
    step += pick(step < 6 ? [1, 1, 2] : step > 9 ? [-1, -1, -2] : [1, -1, 1, -1, 2]);
    const home = step > 7 ? -1 : 1;
    if (!i || i === all.length - 1) while (!chord.tones.includes(mod(step, 5))) step += home;
    return [at, step, len] as const;
  }));
}

/** The Prince's own music. Everything is always written down; which of it can be heard is up to the crowd. */
const party = {
  plan(round: number, last: Plan | null): Plan {
    const [chords, tune] = round % 2 ? (round % 4 === 1 ? [CALL_CHORDS, CALL] : [ANSWER_CHORDS, ANSWER]) : [RIDE_CHORDS, RIDE];
    return { chords, tune, sung: round % 2 === 0, groove: GROOVES[(night - 1 + round) % GROOVES.length]!, picks: other(PICKS, last?.picks) };
  },
  write(bar: number, { chords, tune, groove, picks }: Plan): Note[] {
    const last = bar === BARS - 1, line = tune[bar]!, notes: Note[] = [
      ...beats("kick", last ? "X...X...X......." : "X...X...X...X..."), ...beats("drum", last ? FILL : groove.drum), ...beats("gong", groove.gong),
      ...beats("cymbal", groove.cymbal), ...beats("hat", groove.hat), ...beats("hat", ",,.,,,.,,,.,,,.,", night > 3 ? 1 : 0.6), ...beats("claps", "....X.......X..."),
      ...beats("gang", bar % 4 === 3 ? "X...X...X.X.X..." : bar % 2 ? "....X.......X..." : ""),
    ];
    if (!bar) notes.push({ at: 0, part: "crash", up: 0, vol: 1 });
    [...groove.bass].forEach((c, at) => {
      if (c === ".") return;
      const up = chords[bar * 2 + (at >> 3)]!.bass + [0, 12, 7][Number(c)]!, vol = at % 4 === 2 ? 1 : 0.75;
      notes.push({ at, part: "bass", up: up - 12, vol }, { at, part: "growl", up, vol, len: 1 });
    });
    [...picks].forEach((c, at) => {
      if (c !== ".") notes.push({ at, part: "pluck", up: semi(toneOf(chords[bar * 2 + (at >> 3)]!, Number(c))), vol: (at % 4 ? 0.65 : 0.9) * jitter(0.1) });
    });
    [...TAUNTS[bar % 2]!].forEach((c, at) => {
      if (c !== ".") notes.push({ at, part: "riff", up: semi(toneOf(chords[bar * 2 + (at >> 3)]!, Number(c))), vol: 1, len: 1 });
    });
    for (const half of [0, 1]) {
      const chord = chords[bar * 2 + half]!, whole = chord === chords[bar * 2 + 1 - half];
      if (!half || !whole) for (const n of [0, 1, 2, 4]) notes.push({ at: half * 8, part: "pad", up: semi(toneOf(chord, n)), vol: 1, len: whole ? BAR : BAR / 2 });
      [...groove.stab.slice(half * 8, half * 8 + 8)].forEach((c, i) => {
        if (FORCE[c]) for (const n of [2, 3, 4]) notes.push({ at: half * 8 + i, part: "stab", up: semi(toneOf(chord, n)), vol: FORCE[c]!, len: 1 });
      });
      // The rival's people march to the same chords, two octaves down and with their fists closed.
      notes.push(...beats("foe", "X..x..x.", 1, chord.bass).map((n) => ({ ...n, at: n.at + half * 8, up: n.up + (n.at === 6 ? 7 : 0) })));
      notes.push({ at: half * 8, part: "snarl", up: chord.bass - 12, vol: 1, len: 6 }, { at: half * 8, part: "snarl", up: chord.bass - 5, vol: 0.6, len: 6 });
    }
    if (last) for (const up of [0, 7]) notes.push({ at: 0, part: "climb", up: chords.at(-1)!.bass + up, vol: 1, len: BAR });

    notes.push(...tuneOn("suona", line, 0, 1), ...tuneOn("lead", line, 0, 1), ...tuneOn("lead", line, 5, 0.7));
    if (bar > 3) for (const [at, step, len] of line) if (len > 1) notes.push({ at, part: "second", up: semi(under(chords[bar * 2 + (at >> 3)]!, step)), vol: 1, len });
    return notes;
  },
};

const SCORES: Record<Exclude<Mood, "off">, Score> = {
  /** The fair from the next street, and somebody on this side of it who plays along on a lute. */
  title: {
    ...party, tempo: () => 120, level: 0.8, veil: () => 3600, send: 0.75, share: (round) => [0.2, 0.45, 0.9, 0.35][round % 4]!,
    write: (bar, plan) => [...party.write(bar, plan), ...tuneOn("lute", plan.tune[bar]!, 5, 0.95)],
  },
  /** As long as nobody dances, the party is somebody else's and has a wall in front of it. */
  night: { ...party, tempo: () => 128 + (4 * (Math.min(night, 12) - 1)) / 11, level: 0.8, veil: () => 420 * 33 ** Math.min(1, crowd.mine / 0.45) * 0.4 ** crowd.rival, send: 0.28, share: () => null },

  /** Between two nights. It never comes home: the tune is turned into a question. */
  choose: {
    tempo: () => 96, level: 1.15, veil: () => 7000, send: 0.6, share: () => 1,
    plan(_, last) {
      const chords = other<readonly Chord[]>(ROADS, last?.chords);
      return { chords, tune: wander(chords), sung: !last?.sung, groove: GROOVES[1], picks: other(PICKS, last?.picks) };
    },
    write(bar, { chords, tune, sung, picks }) {
      const chord = chords[bar * 2]!, notes = [...beats("block", "x..x..x...x.x...", 0.8), ...beats("drum", bar % 2 ? "x.....,...,....." : "x.........x.....", 0.45)];
      [...picks].forEach((c, at) => {
        if (c !== ".") notes.push({ at, part: "lute", up: semi(toneOf(chords[bar * 2 + (at >> 3)]!, Number(c) - 2)), vol: (at % 4 ? 0.45 : 0.65) * jitter(0.15) });
      });
      for (const n of [0, 1, 2, 3]) notes.push({ at: 0, part: "pad", up: semi(toneOf(chord, n)), vol: 1, len: BAR });
      notes.push({ at: 0, part: "bass", up: chord.bass - 12, vol: 0.5 }, { at: 6, part: "bass", up: chord.bass - 12, vol: 0.3 });
      if (sung && bar % 2 === 0) notes.push(...tuneOn("lute", tune[bar]!, 0, 0.7));
      return notes;
    },
  },

  /** Before the altar: the wooden fish does not hurry, and smoke hangs in the chords. */
  ask: {
    tempo: () => 76, level: 1.15, veil: () => 3800, send: 0.9, share: () => 1,
    plan: (round) => ({ chords: round % 2 ? bars("4 4 6 6 2 2 5 5") : bars("6 6 4 4 6 6 2 5"), tune: CALL, sung: round % 2 === 1, groove: GROOVES[0], picks: PICKS[1] }),
    write(bar, { chords, tune, sung }) {
      const chord = chords[bar * 2]!, notes = [...beats("block", "x...x...x...x...", 1.1, -5), ...beats("drum", bar % 2 ? "" : "X..x............", 0.6, -4)];
      for (const n of [-3, -1, 1, 2]) notes.push({ at: 0, part: "pad", up: semi(toneOf(chord, n)), vol: 1.25, len: BAR });
      notes.push({ at: 0, part: "bass", up: chord.bass - 12, vol: 0.5 });
      if (bar % 4 === 0) notes.push({ at: 0, part: "bell", up: -3, vol: 0.9 });
      if (sung ? bar % 2 === 0 : bar % 4 === 2) notes.push(...tuneOn("lute", tune[bar]!.slice(0, 3), 5, 0.6));
      return notes;
    },
  },

  /** The morning after. The tune finds its last note. */
  end: {
    tempo: () => 88, level: 1.05, veil: () => 7500, send: 0.7, share: () => 1,
    plan: (round) => ({ chords: round % 2 ? ANSWER_CHORDS : CALL_CHORDS, tune: round % 2 ? ANSWER : CALL, sung: round % 4 > 1, groove: GROOVES[0], picks: PICKS[round % 2]! }),
    write(bar, { chords, tune, sung, picks }) {
      const notes = [...tuneOn("lute", tune[bar]!, 0, 0.75), ...beats("block", "....x.......x...", 0.7), ...beats("drum", "x.........,.....", 0.5)];
      for (const half of [0, 1]) {
        const chord = chords[bar * 2 + half]!, whole = chord === chords[bar * 2 + 1 - half];
        if (!half || !whole) for (const n of [0, 1, 2, 4]) notes.push({ at: half * 8, part: "pad", up: semi(toneOf(chord, n)), vol: 1.15, len: whole ? BAR : BAR / 2 });
        notes.push({ at: half * 8, part: "bass", up: chord.bass - 12, vol: 0.55 });
      }
      [...picks].forEach((c, at) => {
        if (c !== "." && at % 2 === 0) notes.push({ at, part: "lute", up: semi(toneOf(chords[bar * 2 + (at >> 3)]!, Number(c) - 3)), vol: 0.36 * jitter(0.15) });
      });
      if (sung) notes.push(...tuneOn("suona", tune[bar]!, 5, 0.42));
      return notes;
    },
  },
};

const paceOf = (name: Mood) => 15 / (name === "off" ? 128 : SCORES[name].tempo());

const FADE = 0.45; // time constant: a crossfade is done after about 2 s
const LOOKAHEAD = 0.3;

/** One running piece of music. Changing mood fades this one out and starts another. */
class Layer {
  /** Seconds per sixteenth. */
  readonly pace: number;
  /** When the next sixteenth falls that has not been scheduled yet. */
  next: number;
  private readonly desk: Desk;
  private readonly score: Score;
  private readonly out: GainNode;
  /** Bows to the kick: what makes the square breathe. */
  private readonly pump: GainNode;
  private readonly veil: BiquadFilterNode;
  private readonly nodes: AudioNode[];
  private readonly stems: Record<Stem, GainNode>;
  /** What each stem was last told to play at. */
  private readonly levels: Record<Stem, number>;
  private plan: Plan | null = null;
  private notes: readonly Note[] = [];
  private bar = 0;
  private step = 0;
  /** The last two harmonies, because the music is written a little ahead of what is heard. */
  private before = HOME;
  private chord = HOME;
  private since = 0;

  constructor(private readonly ctx: AudioContext, readonly name: Exclude<Mood, "off">, readonly key: number) {
    const score = (this.score = SCORES[name]), t = ctx.currentTime, pace = (this.pace = paceOf(name));
    this.next = t + 0.1;
    // stems -> pump (some) -> seats -> out (the fade) -> veil -> stage, and the square through a send.
    const out = (this.out = ctx.createGain()), veil = (this.veil = ctx.createBiquadFilter()), send = ctx.createGain(), pump = (this.pump = ctx.createGain());
    out.gain.setValueAtTime(0, t);
    out.gain.setTargetAtTime(score.level, t, FADE * 0.4);
    veil.frequency.value = score.veil();
    veil.Q.value = 0.3;
    send.gain.value = score.send;
    out.connect(veil).connect(stage.dry);
    veil.connect(send).connect(stage.wet);
    pump.connect(out);
    const seats = [seat(ctx, -0.32, out), out, seat(ctx, 0.32, out)];
    // An echo three sixteenths later, duller every time.
    const echo = ctx.createDelay(1), dull = ctx.createBiquadFilter(), again = ctx.createGain();
    echo.delayTime.value = 3 * pace;
    dull.frequency.value = 2300;
    again.gain.value = 0.36;
    echo.connect(dull).connect(again).connect(echo);
    dull.connect(seats[2]!);
    this.nodes = [out, veil, send, pump, seats[0]!, seats[2]!, echo, dull, again];
    const stems: Partial<Record<Stem, GainNode>> = {}, levels: Partial<Record<Stem, number>> = {};
    for (const id of STEM_IDS) {
      const g = (stems[id] = ctx.createGain()), stem = STEMS[id];
      g.gain.value = levels[id] = this.wanted(id);
      g.connect(stem.pump ? pump : seats[stem.seat + 1]!);
      this.nodes.push(g);
      if (!stem.echo) continue;
      const part = ctx.createGain();
      part.gain.value = stem.echo;
      g.connect(part).connect(echo);
      this.nodes.push(part);
    }
    this.stems = stems as Record<Stem, GainNode>;
    this.levels = levels as Record<Stem, number>;
    this.desk = new Desk(ctx, out, stage.wet);
  }

  get live() {
    return this.desk.live;
  }

  /** The first quarter note after a moment. */
  beatAfter(t: number) {
    return t + mod(this.next + mod(-this.step, 4) * this.pace - t, 4 * this.pace);
  }

  chordAt(t: number) {
    return t < this.since ? this.before : this.chord;
  }

  /** Schedules everything that falls before `until`. */
  advance(until: number) {
    this.balance();
    // The timer slept while the clock ran: carry on from here instead of playing what was missed all at once.
    this.next = Math.max(this.next, this.ctx.currentTime);
    while (this.next < until) {
      if (this.step === 0) {
        if (this.bar % BARS === 0) this.plan = this.score.plan(this.bar / BARS, this.plan);
        this.notes = this.score.write(this.bar % BARS, this.plan!);
        this.bar++;
      }
      if (this.step % 8 === 0) {
        this.before = this.chord;
        this.chord = this.plan!.chords[((this.bar - 1) % BARS) * 2 + this.step / 8]!;
        this.since = this.next;
      }
      this.desk.t = this.next;
      for (const n of this.notes) if (n.at === this.step) this.play(n);
      this.step = (this.step + 1) % BAR;
      this.next += this.pace;
    }
  }

  stop() {
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setTargetAtTime(0, this.ctx.currentTime, FADE);
    setTimeout(() => this.nodes.forEach((n) => n.disconnect()), FADE * 8000);
  }

  private wanted(id: Stem) {
    const { from, to, until } = STEMS[id];
    if (id === "foe") return this.name === "night" ? clamp((crowd.rival - from) / (to - from), 0, 1) : 0;
    const mine = this.score.share(Math.max(0, Math.ceil(this.bar / BARS) - 1)) ?? crowd.mine;
    return clamp((mine - from) / (to - from), 0, 1) * (until ? 1 - clamp((mine - until) / 0.14, 0, 1) : 1);
  }

  /** Follows the crowd. */
  private balance() {
    const t = this.ctx.currentTime;
    for (const id of STEM_IDS) {
      const want = this.wanted(id);
      if (Math.abs(want - this.levels[id]) < 0.01 && (want > 0 || !this.levels[id])) continue;
      this.levels[id] = want;
      this.stems[id].gain.setTargetAtTime(want, t, 0.12);
    }
    if (this.name === "night") this.veil.frequency.setTargetAtTime(this.score.veil(), t, 0.15);
  }

  private play(n: Note) {
    const part: Player = PARTS[n.part], into = this.stems[part.stem], sample = kit[part.what], level = this.levels[part.stem];
    if (level < 0.01 || (part.small && cues.live > LOUD)) return;
    const at = part.loose ? Math.random() * part.loose : 0, vol = n.vol * part.vol, f = part.tuned ? tuned(n.up, this.key) : sample.f * 2 ** (n.up / 12);
    if (part.rise === undefined) this.desk.strike(sample, { f, at, len: part.ring, vol, into });
    else {
      const held = n.len! * this.pace, rise = Math.min(part.rise, held * 0.5), slide = n.scoop ? { f: f * 2 ** (n.scoop / 12), to: f, over: 0.045 } : { f };
      this.desk.strike(sample, { ...slide, len: held + part.ring, vol, rise, hold: held * 0.92, into, ...(part.cut && { cut: part.cut[0], cutTo: part.cut[1], over: n.scoop ? 0.045 : held }) });
    }
    if (n.part !== "kick") return;
    this.pump.gain.setTargetAtTime(1 - 0.6 * level, this.next, 0.006);
    this.pump.gain.setTargetAtTime(1, this.next + 0.05, 0.075);
  }
}

/** People talking under everything, and louder the more there is to talk about. It never stops; it is only not heard. */
class Murmur {
  private readonly calm: GainNode;
  private readonly keen: GainNode;
  constructor(private readonly ctx: AudioContext) {
    // Two speeds of the same crowd: together they take minutes to repeat.
    [this.calm, this.keen] = [[0.86, 900], [1.17, 1900]].map(([speed, open]) => {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = kit.babble.buf;
      src.loop = true;
      src.playbackRate.value = speed!;
      filter.frequency.value = open!;
      g.gain.value = 0;
      src.connect(filter).connect(g).connect(sfxBus.dry);
      src.start();
      return g;
    }) as [GainNode, GainNode];
  }

  follow() {
    const t = this.ctx.currentTime, near = mood === "night" ? 1 : mood === "title" ? 0.7 : 0;
    this.calm.gain.setTargetAtTime(near * 0.09, t, 0.5);
    this.keen.gain.setTargetAtTime(near * (0.02 + 0.13 * Math.max(crowd.mine, crowd.rival)), t, 0.5);
  }
}

/** A night begins in an empty square: tell `setCrowd` who follows after this, not before. */
export function playMood(name: Mood, onNight?: number): void {
  if (name === "night" && (mood !== "night" || (onNight ?? night) !== night)) said.mine = said.rival = crowd.mine = crowd.rival = 0;
  if (ctx && heart) draw(false, ctx.currentTime);
  heart = 0;
  mood = name;
  night = name === "title" ? 1 : Math.max(1, onNight ?? night);
  // Every third night the band tunes to another key.
  key = [0, 2, 5, 3][Math.floor((night - 1) / 3) % 4]!;
  retune();
}

/** Share of the crowd that follows, 0..1, and how much belongs to the rival: which layers play. Glides, so it can be called often. */
export function setCrowd(mine: number, rival: number): void {
  said.mine = clamp(mine, 0, 1);
  said.rival = clamp(rival, 0, 1);
}

const pulse = { step: 0, wait: 0 };
/**
 * Seconds per sixteenth of the running music and until the next one, so that waves can run in time.
 * It is the same object every time, so read it at once.
 */
export function grid(): { step: number; wait: number } {
  pulse.step = layer?.pace ?? paceOf(mood);
  pulse.wait = ctx?.state === "running" && layer ? mod(layer.next - LEAD - ctx.currentTime, pulse.step) : mod(-performance.now() / 1000, pulse.step);
  return pulse;
}

/** A beat that comes just ahead of the music's next thirty-second waits for it. */
function onGrid(t: number) {
  if (!layer) return t;
  const ahead = mod(layer.next - t, layer.pace / 2);
  return ahead < LEAD ? t + ahead : t;
}

/** Brings the running layer in line with the wanted mood, key, tempo and mute. */
function retune() {
  if (!ctx) return;
  const want = wantMusic ? mood : "off";
  if (layer ? layer.name === want && layer.key === key && layer.pace === paceOf(want) : want === "off") return;
  layer?.stop();
  layer = want === "off" ? null : new Layer(ctx, want, key);
}

function schedule() {
  if (!ctx || ctx.state !== "running") return;
  crowd.mine += 0.14 * (said.mine - crowd.mine);
  crowd.rival += 0.14 * (said.rival - crowd.rival);
  murmur.follow();
  // Not far ahead, so that it falls silent the moment it may.
  if (heart && heart < ctx.currentTime + 0.12) {
    heart = Math.max(heart, ctx.currentTime);
    pound(heart);
    heart += 8 * (layer?.pace ?? paceOf(mood));
  }
  layer?.advance(ctx.currentTime + LOOKAHEAD);
}
