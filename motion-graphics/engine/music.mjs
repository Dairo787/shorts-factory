// InfoMotion Daily music bed (2026-12-19): the approved motion-graphics track from comparison/eight-full/mix.js
// ("precise curious pulse": 120 bpm, 16th square arpeggio, triangle bass, soft kick and offbeat hats, A minor, E before
// the end), synthesised here; nothing downloaded. Level as in the approved mix: matched to the voice's speech RMS, x 0.15
// (-16.5 dB), ducked x 0.5 under the voice, 0.6 s fade in, 1 s fade out. Voice stays at unity.
//   node motion-graphics/engine/music.mjs <voice.wav 48 kHz mono> <words.json> <duration s> <out mix.wav>
import fs from 'node:fs';
const SR = 48000, TAU = Math.PI * 2, GAIN = .15, DUCK = .5;
const [voicePath, wordsPath, durS, outPath] = process.argv.slice(2);
if (!outPath) { console.error('usage: node music.mjs <voice.wav> <words.json> <duration s> <out.wav>'); process.exit(2); }

let seed = 7; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const len = s => Math.max(1, Math.round(s * SR));
const noise = n => Float32Array.from({ length: n }, () => rnd() * 2 - 1);
function biquad(x, type, f, q = .707) {
  const w = TAU * Math.min(f, SR * .45) / SR, a = Math.sin(w) / (2 * q), c = Math.cos(w);
  const [b0, b1, b2] = type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -(1 + c), (1 + c) / 2];
  const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
const lp = (x, f) => biquad(x, 'lp', f), hp = (x, f) => biquad(x, 'hp', f);
const shape = (x, fn) => { for (let i = 0; i < x.length; i++) x[i] *= fn(i / SR); return x; };
const tone = (n, fFn, wave = Math.sin) => { const y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { ph += fFn(i / SR) / SR; y[i] = wave(TAU * ph); } return y; };
function place(buf, x, t, g = 1) { const i0 = Math.round(t * SR); for (let i = 0; i < x.length; i++) { const j = i0 + i; if (j >= 0 && j < buf.length) buf[j] += x[i] * g; } }
const dec = k => t => Math.exp(-t * k), fades = (a, r, d) => t => Math.max(0, Math.min(1, t / a, (d - t) / r));
const sq = duty => a => ((a / TAU) % 1) < duty ? 1 : -1, tri = a => 4 * Math.abs((a / TAU) % 1 - .5) - 1;
const midi = m => 440 * 2 ** ((m - 69) / 12);
const chip = (m, d, duty = .5, k = 6, cut = 3000) => lp(shape(tone(len(d), () => midi(m), sq(duty)), t => Math.min(1, t / .004) * Math.exp(-t * k) * Math.min(1, (d - t) / .01)), cut);
const bass = (m, d, k = 4) => shape(tone(len(d), () => midi(m), tri), t => Math.min(1, t / .005) * Math.exp(-t * k) * Math.min(1, (d - t) / .02));
const kick = () => shape(tone(len(.25), t => 50 + 90 * Math.exp(-t * 35)), dec(14)), hat = () => shape(hp(noise(len(.04)), 7000), dec(120));
const grid = (DUR, bpm, beats, tailMin = 1.6) => { const beat = 60 / bpm, B = beat * beats, endT = Math.max(B, Math.floor((DUR - tailMin) / B) * B); return { beat, B, endT, nBars: Math.ceil(endT / B - 1e-6) }; };
function cutAfter(x, t, f = .06) { const i0 = Math.round(t * SR), n = Math.round(f * SR); for (let i = i0; i < x.length; i++) x[i] *= i - i0 < n ? Math.cos(Math.PI / 2 * (i - i0) / n) ** 2 : 0; }

function track(m, DUR) {   // verbatim from mix.js MUSIC['motion-graphics']
  const g = grid(DUR, 120, 4), PROG = [[45, [57, 60, 64, 69]], [41, [57, 60, 65, 69]], [48, [55, 60, 64, 67]], [43, [55, 59, 62, 67]]], E = [40, [56, 59, 64, 68]], ARP = [0, 1, 2, 3, 2, 1, 2, 3];
  for (let b = 0; b < g.nBars; b++) { const t = b * g.B, [root, ch] = b === g.nBars - 1 ? E : PROG[b % 4];
    for (let s = 0; s < 16; s++) place(m, chip(ch[ARP[s % 8]] + 12, .09, .5, 30, 2500), t + s * g.beat / 4, s % 4 === 0 ? .35 : .22);
    for (let q = 0; q < 4; q++) { place(m, bass(root, .2, 12), t + q * g.beat, .7); if (q % 2 === 0) place(m, kick(), t + q * g.beat, .5); place(m, hat(), t + (q + .5) * g.beat, .15); } }
  cutAfter(m, g.endT + .02, .1);
  for (const n of [57, 60, 64, 69]) place(m, chip(n + 12, DUR - g.endT, .5, 1.5, 2500), g.endT, .2); place(m, bass(33, DUR - g.endT, 1.2), g.endT, .8); place(m, kick(), g.endT, .5);
}

function readWav(f) {   // 16-bit PCM, any channel count -> mono float
  const b = fs.readFileSync(f); let o = 12, fmt, data;
  while (o + 8 <= b.length) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = o + 8; if (id === 'data') { data = [o + 8, Math.min(sz, b.length - o - 8)]; break; } o += 8 + sz + (sz & 1); }
  const ch = b.readUInt16LE(fmt + 2), sr = b.readUInt32LE(fmt + 4), bits = b.readUInt16LE(fmt + 14);
  if (bits !== 16 || sr !== SR) throw new Error(`${f}: ${bits}-bit ${sr} Hz; expected 16-bit ${SR} Hz`);
  const n = Math.floor(data[1] / (2 * ch)), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < ch; c++) s += b.readInt16LE(data[0] + (i * ch + c) * 2) / 32768; y[i] = s / ch; }
  return y;
}
function writeWav(f, x) { const N = x.length, buf = Buffer.alloc(44 + N * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const q = Math.round(Math.max(-1, Math.min(1, x[i])) * 32767); buf.writeInt16LE(q, 44 + i * 4); buf.writeInt16LE(q, 46 + i * 4); } fs.writeFileSync(f, buf); }

const DUR = Number(durS), N = len(DUR), v = readWav(voicePath), VO = new Float32Array(N); VO.set(v.subarray(0, N));
const words = JSON.parse(fs.readFileSync(wordsPath, 'utf8')).words;
const rms = (x, mask) => { let s = 0, n = 0; for (let i = 0; i < x.length; i++) if (!mask || mask[i]) { s += x[i] * x[i]; n++; } return Math.sqrt(s / Math.max(1, n)); };
const mask = new Uint8Array(N); for (const w of words) for (let i = Math.round(w.s * SR); i < Math.min(N, Math.round(w.e * SR)); i++) mask[i] = 1;
const env = new Float32Array(N); let e = 0;   // voice envelope: 10 ms attack, 300 ms release
for (let i = 0; i < N; i++) { const a = Math.abs(VO[i]), c = a > e ? 1 - Math.exp(-1 / (.01 * SR)) : 1 - Math.exp(-1 / (.3 * SR)); e += (a - e) * c; env[i] = Math.min(1, e / .05); }
const music = new Float32Array(N); track(music, DUR);
const k = GAIN * rms(VO, mask) / rms(music);
const fd = fades(.6, 1.0, DUR);
let out = new Float32Array(N), pk = 0;
for (let i = 0; i < N; i++) { out[i] = VO[i] + music[i] * k * fd(i / SR) * (1 - (1 - DUCK) * env[i]); pk = Math.max(pk, Math.abs(out[i])); }
const scale = pk > .89 ? .89 / pk : 1; if (scale < 1) out = out.map(x => x * scale);
if (!out.every(Number.isFinite)) throw new Error('NaN in the mix');
const m = new Float32Array(N); for (let i = 0; i < N; i++) m[i] = music[i] * k * fd(i / SR) * (1 - (1 - DUCK) * env[i]);
const under = 20 * Math.log10(rms(VO, mask) / rms(m, mask));
if (under < 15 || under > 30) throw new Error(`music sits ${under.toFixed(1)} dB under the voice; expected about 20-23`);
writeWav(outPath, out);
console.log(`wrote ${outPath}: ${DUR.toFixed(2)} s, music ${under.toFixed(1)} dB under the voice in speech, peak scale ${scale.toFixed(3)}`);
