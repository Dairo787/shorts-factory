// Zany Experiments (zach-3d-films) sound mix, plain Node (no packages): node zany-mix.js <mix-spec.json>
// Zany-only copy of comparison/eight-full/mix.js (that shared file stays as it is; other styles use it). Owner 2026-12-21 (ADR-040):
// no music at all, only recorded sound effects (CC0 library assets/sfx/, see LICENSES.md) that match what is on screen,
// quiet but audible; the narration is always the loudest thing.
// Spec (paths relative to the spec file):
//   { voice, words, contacts?, out, master?,                       master = whole-mix trim in dB (default 0)
//     beds:  [{ sfx, from, to, lu, fade? }]                         looped recording, lu = loudness over the bed re the voice
//     cues:  [{ sfx, at: s | { line, word, offset? }, lu, dur?, start?, fade? }]   one recording slice at a time or word
//     steps: [{ shot, actor, sfx, lu, ref?, from?, to? }] }           one-shot per touchdown from contacts.json (src/contacts.js)
//   sfx = a name in assets/sfx/sfx.json; lu = loudness re the voice's speech loudness (BS.1770 K-weighted; cues/steps:
//   momentary max, beds: mean). Steps get louder / quieter with camera distance (ref m) and -4 dB when the foot is off screen.
// Output: 48 kHz 16-bit stereo (dual mono), exactly the voice's length, voice at 0 s and unity gain. Self-check asserts run on
// every mix: length, NaN, clipping, true peak, no music, every sample CC0 in the manifest, each element under the voice
// (<= SFX_MAX_REL) and audible (>= SFX_MIN_REL), the whole effects stem under the voice, cue count.
const fs = require('fs'), path = require('path');
const SR = 48000, LIB = path.join(__dirname, 'assets/sfx');
const SFX_MAX_REL = -10, SFX_MIN_REL = -34, STEM_MAX_REL = -8, BED_DUCK = .6, TP_MAX = -1;  // dB / LU re voice speech loudness

// ---------- helpers (from mix.js) ----------
let seed = 7; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const len = s => Math.max(1, Math.round(s * SR));
const add = (...xs) => { const y = new Float32Array(Math.max(...xs.map(x => x.length))); for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; };
const gain = (x, g) => x.map(v => v * g);
function place(buf, x, at, g = 1) { const i0 = Math.round(at * SR); for (let i = 0; i < x.length; i++) { const j = i0 + i; if (j >= 0 && j < buf.length) buf[j] += x[i] * g; } }
const fades = (a, r, d) => t => Math.max(0, Math.min(1, a > 0 ? t / a : 1, r > 0 ? (d - t) / r : 1));
const shape = (x, fn) => { for (let i = 0; i < x.length; i++) x[i] *= fn(i / SR, i); return x; };

// ---------- loudness (BS.1770 K-weighting at 48 kHz) ----------
function kw(x) { const st = (x, b, a) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  return st(st(x, [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]), [1, -2, 1], [1, -1.99004745483398, .99007225036621]); }
const LU = p => -.691 + 10 * Math.log10(p + 1e-20);
function integratedLufs(x, ch = 2) {  // dual mono -> ch=2 (identical channels add 3 dB)
  const k = kw(x), W = .4 * SR, H = .1 * SR, z = []; for (let i = 0; i + W <= k.length; i += H) { let s = 0; for (let j = i; j < i + W; j++) s += k[j] * k[j]; z.push(ch * s / W); }
  const a = z.filter(p => LU(p) > -70), rel = LU(a.reduce((s, p) => s + p, 0) / a.length) - 10, r = a.filter(p => LU(p) > rel); return LU(r.reduce((s, p) => s + p, 0) / r.length); }
function truePeakDb(x) { const T = 16, taps = []; for (let p = 1; p < 4; p++) { const f = p / 4, h = []; for (let k = -T + 1; k <= T; k++) { const u = k - f, w = .5 + .5 * Math.cos(Math.PI * u / T); h.push(u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u) * w); } taps.push(h); }
  let m = 0; for (let i = 0; i < x.length; i++) { m = Math.max(m, Math.abs(x[i])); if (i < T || i + T >= x.length) continue;
    for (const h of taps) { let s = 0; for (let k = 0; k < h.length; k++) s += h[k] * x[i - T + 1 + k]; m = Math.max(m, Math.abs(s)); } } return 20 * Math.log10(m); }
const maskPower = (k, mask) => { let s = 0, n = 0; for (let i = 0; i < k.length; i++) if (mask[i]) { s += k[i] * k[i]; n++; } return s / n; };
const meanPower = x => { const k = kw(x); let s = 0; for (const q of k) s += q * q; return s / k.length; };
function maxMomentary(x) { const k = kw(add(x, new Float32Array(len(.4)))), W = .4 * SR; let s = 0, m = 0; for (let i = 0; i < k.length; i++) { s += k[i] * k[i]; if (i >= W) s -= k[i - W] * k[i - W]; m = Math.max(m, s / W); } return m; }

// ---------- wav io (from mix.js) ----------
function readWav(f) {
  const b = fs.readFileSync(f); if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE') throw new Error(f + ' is not a WAV file');
  let o = 12, fmt, data; while (o + 8 <= b.length) { const id = b.toString('ascii', o, o + 4), sz = b.readUInt32LE(o + 4); if (id === 'fmt ') fmt = o + 8; if (id === 'data') { data = [o + 8, Math.min(sz, b.length - o - 8)]; break; } o += 8 + sz + (sz & 1); }
  let tag = b.readUInt16LE(fmt); const ch = b.readUInt16LE(fmt + 2), sr = b.readUInt32LE(fmt + 4), bits = b.readUInt16LE(fmt + 14);
  if (tag === 0xFFFE) tag = b.readUInt16LE(fmt + 24);
  const bps = bits / 8, frames = Math.floor(data[1] / (bps * ch)), y = new Float32Array(frames);
  for (let i = 0; i < frames; i++) { let s = 0; for (let c = 0; c < ch; c++) { const p = data[0] + (i * ch + c) * bps;
    s += tag === 3 ? (bits === 64 ? b.readDoubleLE(p) : b.readFloatLE(p)) : bits === 16 ? b.readInt16LE(p) / 32768 : bits === 24 ? b.readIntLE(p, 3) / 8388608 : bits === 32 ? b.readInt32LE(p) / 2147483648 : (b[p] - 128) / 128; }
    y[i] = s / ch; }
  return { y, sr, ch, frames };
}
function writeWav(f, x) { const N = x.length, buf = Buffer.alloc(44 + N * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const q = Math.round(Math.max(-1, Math.min(1, x[i])) * 32767); buf.writeInt16LE(q, 44 + i * 4); buf.writeInt16LE(q, 46 + i * 4); } fs.writeFileSync(f, buf); }

// ---------- sample library: assets/sfx/sfx.json { name: { files: [lib/*.wav], license: 'CC0', source } } ----------
const MANIFEST = JSON.parse(fs.readFileSync(path.join(LIB, 'sfx.json'), 'utf8')), wavCache = {};
function sample(name) {  // one file of the named sound; one-shot groups never repeat the same file twice in a row
  const e = MANIFEST[name]; if (!e) throw new Error(`no sound "${name}" in assets/sfx/sfx.json`);
  if (e.license !== 'CC0') throw new Error(`${name}: license ${e.license}, only CC0 is allowed`);
  let k = Math.floor(rnd() * e.files.length); if (e.files.length > 1 && k === e.last) k = (k + 1) % e.files.length; e.last = k;
  const f = path.join(LIB, e.files[k]), w = wavCache[f] ??= readWav(f);
  if (w.sr !== SR) throw new Error(`${f} is ${w.sr} Hz; run node zany-sfx-prep.js`);
  return w.y;
}
const loop = (x, n, xf = len(.25)) => { const y = new Float32Array(n); if (x.length <= 2 * xf) { for (let i = 0; i < n; i++) y[i] = x[i % x.length]; return y; }
  for (let o = 0, first = true; o < n; o += x.length - xf, first = false) for (let i = 0; i < x.length && o + i < n; i++) { const w = !first && i < xf ? Math.sin(Math.PI / 2 * i / xf) ** 2 : 1; y[o + i] = y[o + i] * (1 - w) + x[i] * w; } return y; };

// ---------- one mix ----------
function mix(specPath) {
  const dir = path.dirname(path.resolve(specPath)), spec = JSON.parse(fs.readFileSync(specPath, 'utf8')), P = p => path.resolve(dir, p);
  const assert = (c, msg) => { if (!c) throw new Error(`${specPath}: self-check failed: ${msg}`); };
  assert(spec.music === undefined, 'spec has a music block; Zany Experiments has no music (owner 2026-12-21)');
  const v = readWav(P(spec.voice)); if (v.sr !== SR) throw new Error(`voice is ${v.sr} Hz; expected ${SR}`);  // shortcut: no resampler, narration is 48 kHz
  const W = JSON.parse(fs.readFileSync(P(spec.words), 'utf8')), VO = v.y, N = VO.length, DUR = N / SR;
  const C = spec.contacts ? JSON.parse(fs.readFileSync(P(spec.contacts), 'utf8')) : null;
  const wordAt = ({ line, word, offset = 0 }) => { const ws = W.words.filter(w => w.line === line); if (!ws[word]) throw new Error(`no word ${word} in line ${line}`); return ws[word].s + offset; };
  const T = at => typeof at === 'number' ? at : wordAt(at);

  // voice envelope (10 ms attack, 300 ms release) for the bed duck; speech mask from word times; speech loudness Pv
  const env = new Float32Array(N); let e = 0;
  for (let i = 0; i < N; i++) { const a = Math.abs(VO[i]), c = a > e ? 1 - Math.exp(-1 / (.01 * SR)) : 1 - Math.exp(-1 / (.3 * SR)); e += (a - e) * c; env[i] = Math.min(1, e / .05); }
  const mask = new Uint8Array(N); for (const w of W.words) for (let i = Math.round(w.s * SR); i < Math.min(N, Math.round(w.e * SR)); i++) mask[i] = 1;
  const Pv = maskPower(kw(VO), mask), Lv = LU(Pv), rows = [];
  const gainFor = (x, lu, mean = false) => 10 ** ((Lv + lu - LU(mean ? meanPower(x) : maxMomentary(x))) / 20);  // gain that puts x at lu re voice

  // beds: looped, loudness-matched (mean over the bed) to lu re voice, faded, ducked under speech
  const beds = new Float32Array(N);
  for (const b of spec.beds || []) {
    const t0 = T(b.from ?? 0), t1 = Math.min(DUR, T(b.to ?? DUR)), d = t1 - t0, fd = b.fade ?? .5;
    const x = shape(loop(sample(b.sfx), len(d)), fades(t0 === 0 ? .3 : fd, t1 >= DUR - 1e-6 ? 1 : fd, d));
    place(beds, x, t0, gainFor(x, b.lu, true)); rows.push({ t: t0, kind: 'bed', name: b.sfx, lu: b.lu, end: t1 });
  }
  for (let i = 0; i < N; i++) beds[i] *= 1 - (1 - BED_DUCK) * env[i];

  // cues and steps go to the effects bus; each element is measured on its own after gain
  const fx = new Float32Array(N), el = [];
  const put = (x, t, lu, row) => { const g = gainFor(x, lu); place(fx, x, t, g); el.push(LU(maxMomentary(gain(x, g))) - Lv); rows.push({ t, ...row, rel: el[el.length - 1] }); };
  for (const c of spec.cues || []) {
    const t = T(c.at), s = sample(c.sfx), a = Math.round((c.start ?? 0) * SR), n = c.dur ? len(c.dur) : s.length - a;
    const x = shape(c.dur && n > s.length - a ? loop(s.subarray(a), n) : s.slice(a, a + n), fades(c.fadeIn ?? .01, c.fade ?? .05, n / SR));
    put(x, t, c.lu, { kind: 'cue', name: c.sfx });
  }
  for (const st of spec.steps || []) {
    assert(C, 'steps need contacts.json (node contacts.mjs <shots file> <out>)');
    const shot = C[st.shot], a = shot.actors[st.actor], seen = {}, ref = st.ref ?? 6, from = st.from ?? shot.start, to = st.to ?? shot.end;
    // animals: only the bones named like feet (FF*) when there are any; same foot again within 0.2 s = heel then toe, one step
    const feet = a.events.some(e => /^FF/.test(e.foot)) ? a.events.filter(e => /^FF/.test(e.foot)) : a.events;
    for (const ev of feet) {
      if (ev.t < from || ev.t >= to || ev.t - (seen[ev.foot] ?? -1) < .2) continue; seen[ev.foot] = ev.t;
      const near = Math.max(-10, Math.min(3, -20 * Math.log10(ev.dist / ref))) + (ev.onScreen ? 0 : -4);
      put(sample(st.sfx), ev.t + (st.offset ?? 0), Math.max(SFX_MIN_REL + 1, st.lu + near + (rnd() - .5) * 2), { kind: 'step', name: st.sfx, shot: st.shot });
    }
  }

  // mix: voice at unity; only if the sum's true peak passes -1 dBTP is everything scaled down together
  const mg = 10 ** ((spec.master ?? 0) / 20);  // master trim: same gain on voice, beds and effects, so every ratio stays
  let out = new Float32Array(N); for (let i = 0; i < N; i++) out[i] = (VO[i] + beds[i] + fx[i]) * mg;
  let tp = truePeakDb(out), scale = 1; if (tp > TP_MAX) { scale = 10 ** ((TP_MAX - .05 - tp) / 20); out = gain(out, scale); tp = truePeakDb(out); }
  const outPath = P(spec.out); writeWav(outPath, out);
  // stems for measuring / listening
  if (spec.stems) for (const [k, x] of Object.entries({ voice: VO, beds, fx })) writeWav(P(spec.stems + '.' + k + '.wav'), gain(x, scale * mg));

  // measurements + self-check
  const stem = add(beds, fx), g = scale * mg, R = { dur: DUR, lufs: integratedLufs(out), tp, voiceLufs: Lv + 3.01, voiceI: integratedLufs(gain(VO, g)),
    bedsI: rows.some(r => r.kind === 'bed') ? integratedLufs(gain(beds, g)) : null, fxI: el.length ? integratedLufs(gain(fx, g)) : null,
    stemMax: LU(maxMomentary(stem)) - Lv, elMax: Math.max(...el), elMin: Math.min(...el), n: el.length, scale };
  const back = readWav(outPath), nWant = (spec.cues || []).length;
  assert(back.frames === v.frames && back.sr === SR && back.ch === 2, `mix is ${back.frames} frames/${back.sr} Hz/${back.ch} ch, voice is ${v.frames} frames`);
  assert(out.every(Number.isFinite), 'NaN or infinite samples');
  let pk = 0; for (const s of out) pk = Math.max(pk, Math.abs(s)); assert(pk < 1, `sample peak ${pk} clips`);
  assert(tp <= TP_MAX + .05, `true peak ${tp.toFixed(2)} dBTP > ${TP_MAX}`);
  assert(rows.filter(r => r.kind === 'cue').length === nWant, `placed ${rows.filter(r => r.kind === 'cue').length} cues, spec has ${nWant}`);
  assert(R.elMax <= SFX_MAX_REL + .01, `an effect is ${R.elMax.toFixed(1)} LU re voice (max ${SFX_MAX_REL})`);
  assert(R.elMin >= SFX_MIN_REL - .01, `an effect is ${R.elMin.toFixed(1)} LU re voice: too quiet to hear (min ${SFX_MIN_REL})`);
  assert(R.stemMax <= STEM_MAX_REL + .01, `all effects together reach ${R.stemMax.toFixed(1)} LU re voice (max ${STEM_MAX_REL}); voice must be loudest`);
  assert(Math.abs(scale - 1) < .2, `mix had to be scaled by ${scale.toFixed(2)}; voice no longer at unity`);
  for (const r of rows.filter(r => r.kind !== 'step')) console.log(`  ${r.t.toFixed(2).padStart(6)}  ${r.kind.padEnd(4)} ${r.name}${r.rel !== undefined ? `  ${r.rel.toFixed(1)} LU re voice` : `  ${r.lu} LU re voice to ${r.end.toFixed(2)} s`}`);
  const steps = rows.filter(r => r.kind === 'step'); if (steps.length) console.log(`  ${steps.length} steps (${[...new Set(steps.map(r => r.name))].join(', ')}), ${Math.min(...steps.map(r => r.rel)).toFixed(1)} to ${Math.max(...steps.map(r => r.rel)).toFixed(1)} LU re voice`);
  const f = x => x === null ? '-' : x.toFixed(1);
  console.log(`wrote ${path.relative(process.cwd(), outPath)}: ${DUR.toFixed(3)} s, mix ${f(R.lufs)} LUFS, ${f(tp)} dBTP | voice ${f(R.voiceI)} LUFS-I | beds ${f(R.bedsI)} | effects ${f(R.fxI)} | loudest effect ${f(R.elMax)} LU re voice speech, quietest ${f(R.elMin)}, all effects at once max ${f(R.stemMax)}; no music; self-check ok`);
  return R;
}

if (!process.argv[2]) { console.error('usage: node zany-mix.js <mix-spec.json>'); process.exit(1); }
mix(process.argv[2]);
