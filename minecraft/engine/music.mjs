// Cubic Curious sound mix: narration + the approved warm chiptune build loop, synthesised here (nothing downloaded).
// Port of the minecraft track in comparison/eight-full/mix.js (owner-approved comparison reel, 2026-12-13): 100 bpm, F - Dm - Bb - C,
// a square-wave arpeggio from bar 0, triangle bass from bar 2, a square lead from bar 6, a soft kick and hat from bar 10; it stops on
// a whole bar and an F chord rings out to the end. Mixing as low-poly/engine/music.mjs: music loudness-matched (BS.1770 K-weighting)
// to the voice while it speaks, set 16.5 dB under it (gain 0.15), ducked -6 dB under speech and dipped in longer pauses between
// lines; voice at unity. Not ported: the ambience beds and sound effects (they were cued to that video's scenes).
//   node music.mjs <voice.wav 48 kHz> <words.json> <out.wav> <duration s>
import fs from 'node:fs';
const [vIn, wIn, out, durS] = process.argv.slice(2);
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
const kick = () => shape(tone(len(.25), t => 50 + 90 * Math.exp(-t * 35)), dec(14)), hat = () => shape(hp(noise(len(.04)), 7000), dec(120));
// the loop on whole bars until about 1.6 s before the end, then the F chord tail (= mix.js MUSIC.minecraft)
const beat = 60 / 100, B = 4 * beat, endT = Math.max(B, Math.floor((DUR - 1.6) / B) * B), nBars = Math.ceil(endT / B - 1e-6);
const PROG = [[41, [65, 69, 72]], [38, [62, 65, 69]], [46, [62, 65, 70]], [48, [64, 67, 72]]], LEAD = [[0, 77], [1, 76], [1.5, 72], [2.5, 74], [3, 72]];
let music = new Float32Array(N);
for (let b = 0; b < nBars; b++) { const t = b * B, [root, ch] = b === nBars - 1 ? PROG[3] : PROG[b % 4];
  for (let e = 0; e < 8; e++) place(music, chip(ch[[0, 1, 2, 1][e % 4]], .25, .5, 7, 1800), t + e * beat / 2, .25);
  if (b >= 2) for (let q = 0; q < 4; q++) place(music, bass(root - (q % 2 ? 5 : 12) + (q % 2 ? 12 : 0), .5, 4), t + q * beat, .6);
  if (b >= 6 && b % 2 === 0) for (const [bt, n] of LEAD) place(music, chip(n + (b % 4 ? -2 : 0), .45, .25, 4, 2500), t + bt * beat, .22);
  if (b >= 10) for (let q = 0; q < 4; q++) { place(music, kick(), t + q * beat, q % 2 ? .15 : .35); place(music, hat(), t + (q + .5) * beat, .08); } }
{ const i0 = Math.round((endT + .02) * SR), n = Math.round(.15 * SR); for (let i = i0; i < N; i++) music[i] *= i - i0 < n ? Math.cos(Math.PI / 2 * (i - i0) / n) ** 2 : 0; }
const tail = DUR - endT; [65, 69, 72, 77].forEach((n, i) => place(music, chip(n, tail - i * .08, .5, 1.6, 1800), endT + i * .08, .25)); place(music, bass(29, tail, 1.3), endT, .7);
// loudness match to the voice while it speaks (the loop part; the tail chord keeps its level relative to it)
const mask = new Uint8Array(N); for (const w of words) for (let i = Math.round(w.s * SR); i < Math.min(N, Math.round(w.e * SR)); i++) mask[i] = 1;
const pw = (x, m) => { const k = kw(x); let s = 0, n = 0; for (let i = 0; i < k.length; i++) if (!m || m[i]) { s += k[i] * k[i]; n++; } return s / n; };
const Pv = pw(VO, mask), Pm = pw(music.subarray(0, Math.round(endT * SR)));
music = gain(music, Math.sqrt(Pv / Pm));
// near-silent beat in pauses clearly longer than the usual gap between lines (a <pause> in the script; the approved video
// dipped the pause after L07 to 0.12)
const gaps = []; for (let l = 1; l <= Math.max(...words.map(w => w.line)); l++) { const a = words.filter(w => w.line === l - 1), b = words.filter(w => w.line === l);
  if (a.length && b.length) gaps.push([a[a.length - 1].e, b[0].s]); }
const med = gaps.map(([a, b]) => b - a).sort((x, y) => x - y)[gaps.length >> 1] ?? 0, dips = gaps.filter(([a, b]) => b - a > med + .2);
const dipAt = t => dips.reduce((g, [a, b]) => { const r = .15, k = t < a - r || t > b + r ? 0 : t < a ? (t - a + r) / r : t > b ? (b + r - t) / r : 1; return g * (1 - .88 * Math.sin(Math.PI / 2 * k) ** 2); }, 1);
const env = new Float32Array(N); let e = 0;
for (let i = 0; i < N; i++) { const a = Math.abs(VO[i]), c = a > e ? 1 - Math.exp(-1 / (.01 * SR)) : 1 - Math.exp(-1 / (.3 * SR)); e += (a - e) * c; env[i] = Math.min(1, e / .05); }
shape(music, fades(.6, .3, DUR));
const bed = music.map((x, i) => x * GAIN * dipAt(i / SR) * (1 - (1 - DUCK) * env[i]));
const mix = new Float32Array(N); let pk = 0;
for (let i = 0; i < N; i++) { mix[i] = VO[i] + bed[i]; pk = Math.max(pk, Math.abs(mix[i])); }
if (pk > .89) for (let i = 0; i < N; i++) mix[i] *= .89 / pk;  // keep headroom; the final mux normalises loudness anyway
const under = 10 * Math.log10(Pv / pw(bed, mask));
if (!mix.every(Number.isFinite) || !(under > 15 && under < 30)) throw new Error(`mix self-check failed: music ${under.toFixed(1)} dB under the voice`);
writeWav(out, mix);
console.log(`mix ${DUR.toFixed(2)} s: music ${under.toFixed(1)} dB under the voice while it speaks, ${dips.length} pause dips, loop to ${endT.toFixed(2)} s, then the F chord`);
