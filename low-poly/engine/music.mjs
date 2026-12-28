// Poly Jitter sound mix: narration + the approved chiptune folk jig, synthesised here (nothing downloaded).
// Port of the low-poly track in comparison/eight-full/mix.js (owner-approved comparison reel, 2026-12-13): 6/8 at a dotted
// quarter of 66 (eighths at 198 bpm), D mixolydian D - C - G - D, square-wave chords on the off-eighths, a soft snare on 4,
// triangle bass, a square lead every other 4-bar phrase. Music is loudness-matched (BS.1770 K-weighting) to the voice while it
// speaks, set 16.5 dB under it (gain 0.15), ducked -6 dB under speech and dipped in longer pauses between lines; voice at unity.
// Made general: the music fades out over FADE_END s from the narration's LAST word. The chiptune end sting of the approved video
// was removed on the owner's request (2026-12-20: "loud and annoying"); sting() is kept unused for reference. Sound effects: story.js sound() cues, recorded CC0 files (SFX=<cue file>).
//   node music.mjs <voice.wav 48 kHz> <words.json> <out.wav> <duration s> [tense <cue word>]
// "tense" (low-poly/<slug>/music.txt, 2026-12-22 suspense test): a low minor drone with a pulse that speeds up to the cue word, stops just
// before it, and one low note on it. Without music.txt: the jig, unchanged.
import fs from 'node:fs';
const [vIn, wIn, out, durS, MOOD = '', CUE = ''] = process.argv.slice(2);
const SR = 48000, TAU = Math.PI * 2, GAIN = .15, DUCK = .5;
const len = s => Math.max(1, Math.round(s * SR));
const shape = (x, fn) => { for (let i = 0; i < x.length; i++) x[i] *= fn(i / SR); return x; };
const tone = (n, fFn, wave = Math.sin) => { const y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { ph += fFn(i / SR) / SR; y[i] = wave(TAU * ph); } return y; };
const add = (...xs) => { const y = new Float32Array(Math.max(...xs.map(x => x.length))); for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; };
const gain = (x, g) => x.map(v => v * g);
const place = (buf, x, at, g = 1) => { const i0 = Math.round(at * SR); for (let i = 0; i < x.length; i++) { const j = i0 + i; if (j >= 0 && j < buf.length) buf[j] += x[i] * g; } };
const dec = k => t => Math.exp(-t * k), att = (a, k) => t => Math.min(1, t / a) * Math.exp(-Math.max(0, t - a) * k);
const fades = (a, r, d) => t => Math.max(0, Math.min(1, t / a, (d - t) / r));
const saw = a => ((a / TAU) % 1) * 2 - 1, sq = duty => a => ((a / TAU) % 1) < duty ? 1 : -1, tri = a => 4 * Math.abs((a / TAU) % 1 - .5) - 1;
const lp = (x, f) => bq(x, f), hp = (x, f) => bq(x, f, true);
function bq(x, f, hp = false) { const w = TAU * Math.min(f, SR * .45) / SR, a = Math.sin(w) / (2 * .707), c = Math.cos(w), b0 = hp ? (1 + c) / 2 : (1 - c) / 2, b1 = hp ? -(1 + c) : 1 - c, a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
const midi = m => 440 * 2 ** ((m - 69) / 12);
const sine = (f, d, env) => shape(tone(len(d), typeof f === 'function' ? f : () => f), env);
function kw(x) { const st = (x, b, a) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  return st(st(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]), [1, -2, 1], [1, -1.99004745483398, .99007225036621]); }

function readWav(f) {  // 16-bit PCM, any channel count -> mono float
  const b = fs.readFileSync(f); let o = 12, fmt, data;
  while (o + 8 <= b.length) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = o + 8; if (id === 'data') { data = [o + 8, Math.min(sz, b.length - o - 8)]; break; } o += 8 + sz + (sz & 1); }
  const ch = b.readUInt16LE(fmt + 2), sr = b.readUInt32LE(fmt + 4), bits = b.readUInt16LE(fmt + 14);
  if (sr !== SR || bits !== 16) throw new Error(`${f}: ${sr} Hz ${bits}-bit; expected 48 kHz 16-bit`);
  const n = Math.floor(data[1] / (2 * ch)), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < ch; c++) s += b.readInt16LE(data[0] + (i * ch + c) * 2) / 32768; y[i] = s / ch; }
  return y;
}
function writeWav(f, x) { const N = x.length, buf = Buffer.alloc(44 + N * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const q = Math.round(Math.max(-1, Math.min(1, x[i])) * 32767); buf.writeInt16LE(q, 44 + i * 4); buf.writeInt16LE(q, 46 + i * 4); } fs.writeFileSync(f, buf); }

const words = JSON.parse(fs.readFileSync(wIn, 'utf8')).words, v = readWav(vIn), DUR = Number(durS), N = len(DUR);
const VO = new Float32Array(N); VO.set(v.subarray(0, N));
let seed = 7; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const noise = n => Float32Array.from({ length: n }, () => rnd() * 2 - 1);
function bp(x, f, q) { const w = TAU * f / SR, a = Math.sin(w) / (2 * q), c = Math.cos(w), y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (a * x[i] - a * x2 + 2 * c * y1 - (1 - a) * y2) / (1 + a); x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
const chip = (m, d, duty = .5, k = 6, cut = 3000) => lp(shape(tone(len(d), () => midi(m), sq(duty)), t => Math.min(1, t / .004) * Math.exp(-t * k) * Math.min(1, (d - t) / .01)), cut);
const bass = (m, d, k = 4) => shape(tone(len(d), () => midi(m), tri), t => Math.min(1, t / .005) * Math.exp(-t * k) * Math.min(1, (d - t) / .02));
const snare = () => add(shape(bp(noise(len(.12)), 1900, .7), dec(35)), gain(shape(tone(len(.12), () => 190), dec(30)), .5));
const events = (d, list) => { const y = new Float32Array(len(d)); for (const [t, x, g = 1] of list) place(y, x, t, g); return y; };
const sting = () => { const c = (m, d, duty) => shape(tone(len(d), () => midi(m), sq(duty)), fades(.003, .02, d));   // = mix.js music_sting_stop
  const chord = shape(add(...[62, 66, 69, 74].map(m => gain(tone(len(.8), () => midi(m), sq(.5)), .3)), gain(tone(len(.8), () => midi(50), tri), .6)), att(.005, 4));
  return lp(events(1.1, [[0, c(81, .09, .25)], [.1, c(78, .09, .25)], [.2, c(74, .09, .25)], [.3, chord]]), 4500); };

// the jig until the last word, then a gentle fade (no end sting)
const endT = Math.min(DUR - 1.1, words[words.length - 1].s), beat = 60 / 198, B = 6 * beat, nBars = Math.ceil(endT / B);
const CH = [[50, [62, 66, 69]], [48, [60, 64, 67]], [43, [62, 67, 71]], [50, [62, 66, 69]]];
const MEL = [[74, 74, 76, 78, 76, 74], [72, 74, 76, 79, 76, 72], [71, 74, 79, 78, 76, 74], [76, 78, 74, 69, 0, 0]];
let music = new Float32Array(N);
if (MOOD === 'tense') {
  const cw = words.find(w => w.w.toLowerCase().replace(/[^a-z]/g, '') === CUE); if (!cw) throw new Error(`music cue word not in the narration: ${CUE}`);
  const C = cw.s, pad = (m, d, g) => gain(lp(shape(tone(len(d), t => midi(m) * (1 + .002 * Math.sin(TAU * .3 * t)), saw), fades(1.2, 1.2, d)), 700), g);
  const thump = () => add(shape(tone(len(.35), t => 52 + 60 * Math.exp(-t * 30)), att(.004, 11)), gain(shape(tone(len(.2), () => 110, tri), att(.004, 20)), .5));
  const tick = () => hp(shape(bp(noise(len(.05)), 3200, 2), dec(90)), 1500);
  const NOTES = [[38, 45, 53], [38, 45, 53], [36, 43, 51], [37, 45, 52]];                                  // D minor, slipping down a half step
  for (let t = 0, b = 0; t < endT; t += 5, b++) NOTES[b % 4].forEach((n, k) => place(music, pad(n + 12 * (k === 0 ? 0 : 0), 6.2, [.5, .3, .22][k]), t));
  for (let t = .4; t < C - .7;) { const p = t / C, gap = 1.15 - .65 * p * p; place(music, thump(), t, .7 + .3 * p); place(music, thump(), t + gap * .28, .4); if (p > .4) place(music, tick(), t + gap * .5, .25 + .5 * p); t += gap; }
  const i0 = Math.round((C - .7) * SR), i1 = Math.round(C * SR); for (let i = i0; i < i1 && i < N; i++) music[i] *= Math.max(.08, 1 - (i - i0) / (i1 - i0) * 1.6);   // the floor drops out before the cue
  place(music, add(shape(tone(len(2.4), t => 48 + 40 * Math.exp(-t * 9)), att(.006, 1.8)), gain(shape(tone(len(2.4), () => midi(38), tri), att(.006, 1.6)), .7)), C, 1);
  for (let t = C + 2.4; t < endT - .5; t += 1.6) place(music, thump(), t, .5);
} else for (let b = 0; b < nBars; b++) { const t = b * B, [root, ch] = CH[b % 4];
  place(music, bass(root - 12, .5, 5), t, .8); place(music, bass(root - 5, .5, 5), t + 3 * beat, .6);
  for (let e = 0; e < 6; e++) { if (e !== 0 && e !== 3) place(music, chip(ch[e % 3], .12, .5, 18, 3500), t + e * beat, .18); if (e === 3) place(music, lp(snare(), 4000), t + e * beat, .15); }
  if (Math.floor(b / 4) % 2 === 1) MEL[b % 4].forEach((n, e) => n && place(music, chip(n, .26, .25, 6, 4000), t + e * beat, .3)); }
const FADE_END = 1.0;
{ const i0 = Math.round(endT * SR), n = Math.round(FADE_END * SR); for (let i = i0; i < N; i++) music[i] *= i - i0 < n ? Math.cos(Math.PI / 2 * (i - i0) / n) ** 2 : 0; }
// loudness match to the voice while it speaks
const mask = new Uint8Array(N); for (const w of words) for (let i = Math.round(w.s * SR); i < Math.min(N, Math.round(w.e * SR)); i++) mask[i] = 1;
const pw = (x, m) => { const k = kw(x); let s = 0, n = 0; for (let i = 0; i < k.length; i++) if (!m || m[i]) { s += k[i] * k[i]; n++; } return s / n; };
const Pv = pw(VO, mask), Pm = pw(music.subarray(0, Math.round(endT * SR)));
music = gain(music, Math.sqrt(Pv / Pm));
// no pause dips any more (owner 2026-12-21: dead air between sentences "quickly destroys the engagement"): the music keeps
// playing through every gap and only ducks under speech. The gaps are still counted for the log line.
const gaps = []; for (let l = 1; l <= Math.max(...words.map(w => w.line)); l++) { const a = words.filter(w => w.line === l - 1), b = words.filter(w => w.line === l);
  if (a.length && b.length) gaps.push([a[a.length - 1].e, b[0].s]); }
const med = gaps.map(([a, b]) => b - a).sort((x, y) => x - y)[gaps.length >> 1] ?? 0, dips = gaps.filter(([a, b]) => b - a > med + .2);
const env = new Float32Array(N); let e = 0;
for (let i = 0; i < N; i++) { const a = Math.abs(VO[i]), c = a > e ? 1 - Math.exp(-1 / (.01 * SR)) : 1 - Math.exp(-1 / (.3 * SR)); e += (a - e) * c; env[i] = Math.min(1, e / .05); }
shape(music, fades(.6, .3, DUR));
const bed = music.map((x, i) => x * GAIN * (1 - (1 - DUCK) * env[i]));
const mix = new Float32Array(N); let pk = 0;
for (let i = 0; i < N; i++) { mix[i] = VO[i] + bed[i]; pk = Math.max(pk, Math.abs(mix[i])); }
// story.js sound() cues (render.mjs writes them next to the frames; SFX = that file): each scaled to the same quiet peak
if (process.env.SFX) { const cues = JSON.parse(fs.readFileSync(process.env.SFX, 'utf8'));
  for (const [name, t, g] of cues) { const x = readWav(new URL(`../../bloxtown-engine/sfx/${name}.wav`, import.meta.url)), top = x.reduce((m, s) => Math.max(m, Math.abs(s)), 1e-6);
    place(mix, x, t, .16 * g / top); }
  for (const s of mix) pk = Math.max(pk, Math.abs(s));
  console.log(`sfx: ${cues.length} cues`); }
if (pk > .89) for (let i = 0; i < N; i++) mix[i] *= .89 / pk;  // keep headroom; the final mux normalises loudness anyway
const under = 10 * Math.log10(Pv / pw(bed, mask));
if (!mix.every(Number.isFinite) || !(under > 15 && under < 30)) throw new Error(`mix self-check failed: music ${under.toFixed(1)} dB under the voice`);
writeWav(out, mix);
console.log(`mix ${DUR.toFixed(2)} s: music ${under.toFixed(1)} dB under the voice while it speaks, no pause dips (${dips.length} longer gaps keep the music), music fades from the last word at ${endT.toFixed(2)} s, no end sting`);
