// Code-generated sound effects for "Lights On". Every sound is synthesised here (no samples, no downloads) and placed
// at the exact times in timeline.js, so it stays in sync with the picture. Output: 48 kHz stereo 16-bit WAV.
//   node sfx.mjs out/sfx.wav [story dir, e.g. stories/the-signs]   (no dir = "Lights On")
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const { sfxEvents, DUR } = await import(process.argv[3] ? pathToFileURL(path.resolve(process.argv[3], 'timeline.js')).href : './timeline.js');

const SR = 48000, N = Math.ceil((DUR + 1) * SR);
const Lc = new Float32Array(N), Rc = new Float32Array(N);
let seed = 20261215;
const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296 * 2 - 1; };
const sin = (f, t) => Math.sin(2 * Math.PI * f * t);
const gen = (dur, fn) => { const n = Math.round(dur * SR), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = fn(i / SR, i, n); return b; };
function svf(q = 0.7) { let lo = 0, bp = 0; return (x, fc) => { const f = 2 * Math.sin(Math.PI * Math.min(fc, SR / 6) / SR); lo += f * bp; const hp = x - lo - q * bp; bp += f * hp; return { lo, bp, hp }; }; }
const lp = (fc, q) => { const s = svf(q); return x => s(x, fc).lo; };
const bpf = (fc, q) => { const s = svf(q); return x => s(x, fc).bp; };
const hpf = (fc, q) => { const s = svf(q); return x => s(x, fc).hp; };
function put(t, b, pan = 0, gain = 1) {
  const i0 = Math.round(t * SR), gl = Math.cos((pan + 1) * Math.PI / 4) * gain * 1.41, gr = Math.sin((pan + 1) * Math.PI / 4) * gain * 1.41;
  for (let i = 0; i < b.length; i++) { const j = i0 + i; if (j >= 0 && j < N) { Lc[j] += b[i] * gl; Rc[j] += b[i] * gr; } }
}
const fadeEdges = (b, a = 0.01, r = 0.03) => { const na = a * SR, nr = r * SR; for (let i = 0; i < b.length; i++) b[i] *= Math.min(1, i / na, (b.length - i) / nr); return b; };
function bell(f, decay, parts = [[1, 1, 1], [2.76, 0.35, 2.2], [5.4, 0.14, 4]]) { return (t) => parts.reduce((v, [m, a, k]) => v + a * sin(f * m, t) * Math.exp(-t * decay * k), 0); }

const S = {
  tink: e => { const f = 1568 * (e.pitch || 1), b = bell(f, e.big ? 2.6 : 7), d = e.big ? 2 : 0.7;
    return gen(d, t => (0.45 * b(t) + (e.big ? 0.35 * sin(f / 2, t) * Math.exp(-t * 1.8) : 0) + (t < 0.003 ? rnd() * 0.25 : 0)) * Math.min(1, t / 0.001)); },
  pop: () => { const h = hpf(2200, 0.7), sh = [4200, 5300, 6100, 7300].map(f => f * (1 + 0.1 * rnd()));
    return gen(0.4, t => h(rnd()) * Math.exp(-t * 80) * 0.8 + sh.reduce((v, f) => v + 0.07 * sin(f, t) * Math.exp(-t * 28), 0) + 0.45 * sin(120, t) * Math.exp(-t * 55)); },
  hum: e => { const n = lp(900, 0.7); return fadeEdges(gen(e.dur, t => 0.05 * (sin(120, t) + 0.6 * sin(240, t) + 0.35 * sin(360, t) + 0.2 * sin(480, t)) * (0.85 + 0.15 * sin(0.7, t)) + 0.01 * n(rnd())), 0.3, 0.05); },
  zap: e => { const h = hpf(1500, 0.7); return gen(e.dur + 0.3, (t, i) => { const on = t < e.dur ? (Math.floor(t * 33) * 7919 % 11 > 4 ? 1 : 0.1) : 0;
    return on * (0.25 * Math.sign(sin(120, t)) * 0.4 + 0.15 * h(rnd())) + (t >= e.dur ? 0.3 * h(rnd()) * Math.exp(-(t - e.dur) * 18) : 0); }); },
  cheer: e => { const vs = Array.from({ length: 8 }, (_, k) => ({ f: bpf(350 + k * 110, 1.2), r: 2 + k * 0.7, p: k })); const cl = Array.from({ length: 80 }, () => (rnd() + 1) / 2 * 4.6).sort((a, b) => a - b);
    const cb = bpf(1600, 1.5); const out = gen(e.dur, t => { let v = 0; for (const o of vs) v += o.f(rnd()) * (0.5 + 0.5 * sin(o.r, t + o.p)); return v * 0.22 * (1 - Math.min(1, Math.max(0, (t - 4.2) / 1.2))); });
    for (const c of cl) { const i0 = Math.round(c * SR); for (let i = 0; i < 0.03 * SR && i0 + i < out.length; i++) out[i0 + i] += cb(rnd()) * Math.exp(-i / SR * 120) * 1.3 * (1 - Math.min(1, c / 5)); }
    return fadeEdges(out, 0.05, 0.3); },
  popper: () => { const b = bpf(900, 0.8), h = hpf(4000, 0.7); return gen(0.9, t => b(rnd()) * Math.exp(-t * 60) * 2 + 0.4 * sin(90, t) * Math.exp(-t * 40) + h(rnd()) * 0.25 * Math.exp(-t * 4) * (t > 0.05 ? 1 : 0)); },
  tag: () => gen(0.12, t => 0.35 * Math.sin(2 * Math.PI * (900 * t + 2500 * t * t)) * Math.exp(-t * 35)),
  tick: () => { const h = hpf(3000, 0.7); return gen(0.05, t => 0.4 * sin(2600, t) * Math.exp(-t * 160) + 0.3 * h(rnd()) * Math.exp(-t * 400)); },
  whoosh: e => { const s = svf(0.9); return gen(e.dur, (t, i, n) => { const u = i / n; return s(rnd(), 250 + 2200 * u * u).bp * Math.pow(Math.sin(Math.PI * u), 1.6) * 0.9; }); },
  brush: () => { const b = bpf(3600, 0.8); return gen(0.34, (t, i, n) => b(rnd()) * Math.sin(Math.PI * i / n) * (0.6 + 0.4 * Math.abs(sin(23, t))) * 1.1); },
  rain: e => { const l = lp(5000, 0.6), d = []; for (let k = 0; k < e.dur * 22; k++) d.push([(rnd() + 1) / 2 * e.dur, 2500 + (rnd() + 1) * 1800]);
    const out = gen(e.dur, t => l(rnd()) * 0.22); for (const [tt, f] of d) { const i0 = Math.round(tt * SR); for (let i = 0; i < 0.025 * SR && i0 + i < out.length; i++) out[i0 + i] += 0.08 * sin(f, i / SR) * Math.exp(-i / SR * 160); }
    return fadeEdges(out, 0.08, 0.02); },
  cup: () => { const l = lp(1500, 0.8); return gen(0.25, t => 0.5 * sin(640, t) * Math.exp(-t * 40) + l(rnd()) * 0.4 * Math.exp(-t * 70)); },
  clock: e => { const h = hpf(2500, 0.7), out = new Float32Array(Math.round(e.dur * SR)), per = e.rate || 0.5;
    for (let k = 0; k * per < e.dur; k++) { const i0 = Math.round(k * per * SR), f = k % 2 ? 2400 : 1900; for (let i = 0; i < 0.03 * SR && i0 + i < out.length; i++) out[i0 + i] += (0.3 * sin(f, i / SR) + 0.3 * h(rnd())) * Math.exp(-i / SR * 220); }
    return out; },
  scribble: e => { const b = bpf(4200, 1.2); return fadeEdges(gen(e.dur, t => b(rnd()) * (0.4 + 0.6 * Math.max(0, sin(6.5, t))) * (0.7 + 0.3 * sin(41, t)) * 0.9), 0.05, 0.08); },
  thud: () => { const l = lp(500, 0.7); return gen(0.3, t => 0.6 * sin(95, t) * Math.exp(-t * 25) + l(rnd()) * 0.6 * Math.exp(-t * 45)); },
  hammer: () => { const h = hpf(2500, 0.7); return gen(0.35, t => 0.6 * sin(185, t) * Math.exp(-t * 28) + 0.25 * sin(640, t) * Math.exp(-t * 40) + 0.5 * h(rnd()) * Math.exp(-t * 300)); },
  unroll: () => { const l = lp(1400, 0.8), h = hpf(1200, 0.7); return gen(0.7, (t, i, n) => l(rnd()) * Math.sin(Math.PI * Math.min(1, t / 0.5)) * (0.6 + 0.4 * sin(17, t)) * 1.1 + (t > 0.48 ? h(rnd()) * 0.6 * Math.exp(-(t - 0.48) * 50) : 0)); },
  switch: () => { const h = hpf(1800, 0.7); return gen(0.6, t => 0.5 * h(rnd()) * Math.exp(-t * 400) + 0.12 * sin(110, t) * Math.min(1, t / 0.1) * Math.exp(-t * 3)); },
  room: e => { const l = lp(300, 0.7); return fadeEdges(gen(e.dur, t => l(rnd()) * 0.25 + 0.015 * sin(50, t)), 0.05, 0.05); },
  crackle: () => { const h = hpf(1500, 0.7); return gen(0.16, t => (Math.floor(t * 120) % 3 === 0 ? 1 : 0.2) * (0.25 * h(rnd()) + 0.12 * Math.sign(sin(120, t))) * Math.exp(-t * 12)); },
  fizz: () => { const h = hpf(3500, 0.7); return gen(0.8, t => (t < 0.18 ? 0.2 * Math.sign(sin(120, t)) * (Math.floor(t * 60) % 2) : 0) + 0.35 * h(rnd()) * Math.exp(-t * 6) * Math.min(1, t / 0.05) + (Math.abs(t - 0.18) < 0.01 ? 0.5 * rnd() : 0)); },
  cafe: e => { const vs = Array.from({ length: 6 }, (_, k) => ({ f: bpf(280 + k * 95, 1.6), r: 3.5 + k * 0.6 })); const l = lp(250, 0.7);
    const out = gen(e.dur, t => { let v = 0; for (const o of vs) v += o.f(rnd()) * Math.max(0, sin(o.r, t + o.r)); return v * 0.12 + l(rnd()) * 0.06; });
    for (let tt = 0.6; tt < e.dur; tt += 0.9 + (rnd() + 1) * 0.8) { const f = 3000 + (rnd() + 1) * 900, b = bell(f, 18), i0 = Math.round(tt * SR); for (let i = 0; i < 0.2 * SR && i0 + i < out.length; i++) out[i0 + i] += 0.05 * b(i / SR); }
    return fadeEdges(out, 0.4, 0.5); },
  chime: () => { const a = bell(1318, 2.2), b = bell(1046, 2.2); return gen(1.6, t => 0.3 * a(t) + (t > 0.2 ? 0.3 * b(t - 0.2) : 0)); },
  register: () => { const b = bpf(1200, 0.8), c = bell(2637, 3.5); return gen(1.0, t => (t < 0.14 ? b(rnd()) * 0.5 : 0) + (t > 0.12 ? 0.3 * c(t - 0.12) : 0) + (t > 0.14 && t < 0.4 ? 0.04 * sin(5000 + 800 * Math.sin(t * 90), t) * Math.exp(-(t - 0.14) * 9) : 0)); },
  clink: () => { const b = bell(3100, 14, [[1, 1, 1], [1.48, 0.6, 1.3]]); return gen(0.3, t => 0.4 * b(t)); },
  handover: () => gen(1.4, t => (0.22 * sin(880, t) + 0.16 * sin(1320, t) + 0.1 * sin(1760, t)) * Math.min(1, t / 0.04) * Math.exp(-t * 2.6)),
  screw: e => { const out = new Float32Array(Math.round(0.6 * SR)); for (const t0 of [0, 0.17, 0.34]) { const i0 = Math.round(t0 * SR); for (let i = 0; i < 0.07 * SR; i++) { const t = i / SR; out[i0 + i] += 0.18 * Math.sin(2 * Math.PI * (2200 * t + 3000 * t * t)) * Math.sin(Math.PI * t / 0.07) + 0.05 * rnd(); } } return out; },
  boom: () => { const l = lp(180, 0.7); let ph = 0; return gen(2.6, t => { ph += 2 * Math.PI * (38 + 34 * Math.exp(-t * 3)) / SR; return 0.8 * Math.sin(ph) * Math.exp(-t * 1.4) * Math.min(1, t / 0.008) + l(rnd()) * 0.5 * Math.exp(-t * 4); }); },
  ping: e => { const f = e.hi ? 1760 : 1318; return gen(0.5, t => 0.32 * sin(f, t) * Math.exp(-t * 9) + (t > 0.09 ? 0.28 * sin(f * 1.5, t - 0.09) * Math.exp(-(t - 0.09) * 9) : 0)); },
  snap: () => { const h = hpf(2000, 0.7); let ph = 0; return gen(0.6, t => { ph += 2 * Math.PI * (420 * Math.exp(-t * 6) + 90) / SR; return 0.35 * Math.sin(ph) * Math.exp(-t * 7) + 0.6 * h(rnd()) * Math.exp(-t * 90) + 0.2 * Math.sign(sin(60, t)) * Math.exp(-t * 40); }); },
  door: () => { const b = bpf(700, 3); let ph = 0; return gen(1.2, t => { ph += 2 * Math.PI * (55 + 30 * Math.sin(t * 7)) / SR; const saw = (ph / (2 * Math.PI)) % 1 - 0.5; return b(saw) * 0.9 * Math.sin(Math.PI * Math.min(1, t / 0.9)) + (t < 0.06 ? 0.4 * rnd() * Math.exp(-t * 60) : 0); }); },
  swell: e => { const l = lp(900, 0.7); return fadeEdges(gen(e.dur, (t, i, n) => { const u = i / n, env = Math.sin(Math.PI * Math.min(1, u * 1.4)) ** 2; return env * (0.12 * (sin(110, t) + 0.7 * sin(164.8, t) + 0.5 * sin(220, t) + 0.3 * sin(277.2, t)) + 0.04 * l(rnd())); }), 0.05, 0.2); },
  coin: e => { const p = e.pitch || 1, b = bell(2400 * p, 10, [[1, 1, 1], [1.53, 0.7, 1.2], [2.3, 0.4, 1.6]]); return gen(0.5, t => 0.35 * b(t) + (t > 0.07 ? 0.25 * bell(2900 * p, 14)(t - 0.07) : 0)); },
  thunder: () => { const l = lp(160, 0.6), m = lp(700, 0.7); return gen(3.5, t => (t < 0.05 ? 0.6 * rnd() : 0) + l(rnd()) * 1.4 * Math.exp(-t * 0.9) * (0.7 + 0.3 * Math.sin(t * 11)) + m(rnd()) * 0.35 * Math.exp(-t * 3)); },
  powerdown: () => { let ph = 0; const h = hpf(2500, 0.7); return gen(1.4, t => { ph += 2 * Math.PI * (120 * Math.exp(-t * 2.5) + 20) / SR; return 0.3 * Math.sign(Math.sin(ph)) * Math.exp(-t * 2) * 0.5 + (t < 0.04 ? 0.5 * h(rnd()) : 0) + 0.3 * Math.sin(ph) * Math.exp(-t * 1.5); }); },
  laugh: e => { const b1 = bpf(750, 3), b2 = bpf(1150, 3), p = e.pitch || 1, f0 = 165 * p, r = 5.2 * p; let ph0 = 0;
    return gen(e.dur || 1.4, t => { const ph = (t * r) % 1, env = (ph < 0.55 ? Math.sin(Math.PI * ph / 0.55) : 0) * Math.exp(-t * 0.8); ph0 += f0 * (1 - 0.12 * t) / SR;
      const src = 2 * (ph0 % 1) - 1 + 0.35 * rnd(); return (b1(src) + 0.7 * b2(src)) * env * 0.55; }); },
  step: e => { const l = lp(600, 0.7), h = hpf(3000, 0.7); return gen(0.16, t => l(rnd()) * Math.exp(-t * 55) * 0.9 + 0.3 * sin(80, t) * Math.exp(-t * 70) + (e.wet ? 0.18 * h(rnd()) * Math.exp(-t * 22) : 0)); },
};

const events = sfxEvents();
for (const e of events) { const f = S[e.k]; if (!f) throw new Error('no sound ' + e.k); put(e.t, f(e), e.pan, e.gain); }

// light room reverb: three feedback combs per channel, low-passed, mixed in quietly
for (const ch of [Lc, Rc]) {
  const dry = Float32Array.from(ch), out = new Float32Array(N);
  for (const [ms, fb] of [[37, 0.45], [43, 0.42], [53, 0.4]]) { const d = Math.round(ms * SR / 1000 * (ch === Rc ? 1.07 : 1)), buf = new Float32Array(N); let z = 0;
    for (let i = 0; i < N; i++) { const y = dry[i] + (i >= d ? buf[i - d] * fb : 0); z += 0.35 * (y - z); buf[i] = z; out[i] += z; } }
  for (let i = 0; i < N; i++) ch[i] = dry[i] + out[i] * 0.06;
}
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(Lc[i]), Math.abs(Rc[i]));
const g = 1 / peak, DRV = 2.2, lim = x => Math.tanh(DRV * x) / Math.tanh(DRV) * 0.76, n = Math.round(DUR * SR), wav = Buffer.alloc(44 + n * 4);
wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 4, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) { wav.writeInt16LE(Math.round(lim(Lc[i] * g) * 32767), 44 + i * 4); wav.writeInt16LE(Math.round(lim(Rc[i] * g) * 32767), 46 + i * 4); }
writeFileSync(process.argv[2] || 'sfx.wav', wav);
console.log(`sfx: ${events.length} events, peak gain ${g.toFixed(2)}, ${DUR}s`);
