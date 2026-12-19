// Explainer Atlas sound mix: narration + the approved "calm curious space pad" music bed, synthesised here (nothing downloaded).
// Port of the kurzgesagt track in comparison/eight-full/mix.js (owner-approved comparison reel, 2026-12-13): 72 bpm, D lydian
// chords two bars each (saw pad + sine bass), sparse bell arpeggio, a final chord when the last line lands. Music is
// loudness-matched (BS.1770 K-weighting) to the voice while it speaks, set 16.5 dB under it (gain 0.15) and ducked -6 dB under
// speech; voice at unity. Not ported: the per-scene ambience beds and sound effects (they were cued to that one video's scenes).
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
const saw = a => ((a / TAU) % 1) * 2 - 1;
function lp(x, f) { const w = TAU * Math.min(f, SR * .45) / SR, a = Math.sin(w) / (2 * .707), c = Math.cos(w), b0 = (1 - c) / 2, b1 = 1 - c, a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
const midi = m => 440 * 2 ** ((m - 69) / 12);
const sine = (f, d, env) => shape(tone(len(d), typeof f === 'function' ? f : () => f), env);
const bellish = (f, d, k = 4) => add(sine(f, d, att(.002, k)), gain(sine(f * 2.76, d, dec(k * 2.5)), .3), gain(sine(f * 5.4, d, dec(k * 5)), .12));
const pad = (ms, d, a = 1.2, r = 1.5, cut = 1200) => lp(add(...ms.flatMap(m => [-7, 7].map(c => gain(tone(len(d), () => midi(m) * 2 ** (c / 1200), saw), .3)))).map((v, i) => v * fades(a, r, d)(i / SR)), cut);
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
// music: chords from 0, bells on every third eighth; cut and a final chord when the last line starts
const lastLine = Math.max(...words.map(w => w.line)), endT = Math.min(DUR - 1.2, words.find(w => w.line === lastLine).s), beat = 60 / 72, B = 4 * beat;
const CH = [[50, 57, 61, 64, 66], [47, 54, 57, 62, 64], [43, 55, 59, 62, 66], [45, 52, 57, 59, 61]];
let music = new Float32Array(N);
for (let c = 0; c * 2 * B < endT; c++) { const t = c * 2 * B, ch = CH[c % 4];
  place(music, pad(ch.slice(1), 2 * B + 1.5, 1.5, 1.5, 1100), t, .5); place(music, sine(midi(ch[0] - 12), 2 * B + 1.5, fades(1.5, 1.5, 2 * B + 1.5)), t, .5);
  for (let e = 0; e < 16; e++) { const te = t + e * beat / 2; if (te < endT - .3 && e % 3 === 0) place(music, bellish(midi(ch[(e * 7 + c) % 5] + 24), 1.2, 3), te, .12); } }
{ const i0 = Math.round(endT * SR), n = Math.round(.4 * SR); for (let i = i0; i < N; i++) music[i] *= i - i0 < n ? Math.cos(Math.PI / 2 * (i - i0) / n) ** 2 : 0; }
const tail = DUR - endT;
place(music, pad([62, 66, 69, 73, 76], tail, .05, 1.2, 1500), endT, .6); place(music, sine(midi(38), tail, fades(.05, 1.2, tail)), endT, .5); place(music, bellish(midi(86), 2, 2), endT, .2);
// loudness match to the voice while it speaks, then gain, ducking and fades
const mask = new Uint8Array(N); for (const w of words) for (let i = Math.round(w.s * SR); i < Math.min(N, Math.round(w.e * SR)); i++) mask[i] = 1;
const pw = (x, m) => { const k = kw(x); let s = 0, n = 0; for (let i = 0; i < k.length; i++) if (!m || m[i]) { s += k[i] * k[i]; n++; } return s / n; };
const Pv = pw(VO, mask); music = gain(music, Math.sqrt(Pv / pw(music)));
const env = new Float32Array(N); let e = 0;
for (let i = 0; i < N; i++) { const a = Math.abs(VO[i]), c = a > e ? 1 - Math.exp(-1 / (.01 * SR)) : 1 - Math.exp(-1 / (.3 * SR)); e += (a - e) * c; env[i] = Math.min(1, e / .05); }
shape(music, fades(.6, 1.0, DUR));
const mix = new Float32Array(N); let pk = 0;
for (let i = 0; i < N; i++) { mix[i] = VO[i] + music[i] * GAIN * (1 - (1 - DUCK) * env[i]); pk = Math.max(pk, Math.abs(mix[i])); }
if (pk > .89) for (let i = 0; i < N; i++) mix[i] *= .89 / pk;  // keep headroom; the final mux normalises loudness anyway
const under = 10 * Math.log10(Pv / pw(music.map((x, i) => x * GAIN * (1 - (1 - DUCK) * env[i])), mask));
if (!mix.every(Number.isFinite) || !(under > 15 && under < 30)) throw new Error(`mix self-check failed: music ${under.toFixed(1)} dB under the voice`);
writeWav(out, mix);
console.log(`mix ${DUR.toFixed(2)} s: music ${under.toFixed(1)} dB under the voice while it speaks, final chord at ${endT.toFixed(2)} s`);
