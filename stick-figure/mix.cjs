// Sound mix for one StickFolkFacts video, plain Node (no packages). shorts-factory, 2026-12-19.
// Copied from the approved mixer comparison/eight-full/mix.js (Mac; that file stays as it is): same synths, levels and
// self-checks. Input is the video folder instead of a scene spec:
//   node stick-figure/mix.cjs stick-figure/<slug>        <dir>/work/scenes.json (cues.mjs) + <dir>/narration/{voice.wav,words.json}
//                                                       -> <dir>/work/mix.wav (48 kHz 16-bit stereo, the video's length)
//   node stick-figure/mix.cjs check stick-figure/<slug>  only checks the sound names in work/scenes.json (no voice needed)
//   node stick-figure/mix.cjs names                      lists the sound effect and ambience names
// Voice at 0 s and unity gain; music (the approved stick-figure underscore) and beds loudness-matched to the voice and
// ducked under it; SFX gain = momentary loudness re the voice, capped 6 dB under it; a whoosh on every whip transition.
const fs = require('fs'), path = require('path');
const SR = 48000, TAU = Math.PI * 2;
const MUSIC_DUCK = .5, AMB_DUCK = .5, SFX_BUS = .9, SFX_MAX_REL = -6, TP_MAX = -1;  // both ducked -6 dB under speech; SFX momentary <= voice -6 dB

// ---------- helpers ----------
let seed = 7; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const noise = n => Float32Array.from({ length: n }, () => rnd() * 2 - 1);
const len = s => Math.max(1, Math.round(s * SR));
function biquad(x, type, f, q = .707) {  // RBJ cookbook, one pass
  const w = TAU * Math.min(f, SR * .45) / SR, a = Math.sin(w) / (2 * q), c = Math.cos(w);
  let b0, b1, b2; if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = a; b1 = 0; b2 = -a; }
  const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a, y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
const lp = (x, f) => biquad(x, 'lp', f), hp = (x, f) => biquad(x, 'hp', f), bp = (x, f, q = 1) => biquad(x, 'bp', f, q);
function svf(x, fFn, q = .7, mode = 'bp') {  // time-varying state-variable filter (Simper TPT), cutoff fFn(t)
  const y = new Float32Array(x.length), k = 1 / q; let c1 = 0, c2 = 0;
  for (let i = 0; i < x.length; i++) { const g = Math.tan(Math.PI * Math.min(fFn(i / SR), SR * .45) / SR), a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
    const v3 = x[i] - c2, v1 = a1 * c1 + a2 * v3, v2 = c2 + a2 * c1 + a3 * v3; c1 = 2 * v1 - c1; c2 = 2 * v2 - c2;
    y[i] = mode === 'lp' ? v2 : mode === 'hp' ? x[i] - k * v1 - v2 : v1; }
  return y;
}
const shape = (x, fn) => { for (let i = 0; i < x.length; i++) x[i] *= fn(i / SR, i); return x; };
const norm = (x, p = 1) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < x.length; i++) x[i] *= p / m; return x; };
const tone = (n, fFn, wave = Math.sin) => { const y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { ph += fFn(i / SR) / SR; y[i] = wave(TAU * ph); } return y; };
const add = (...xs) => { const y = new Float32Array(Math.max(...xs.map(x => x.length))); for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; };
const gain = (x, g) => x.map(v => v * g);
function place(buf, x, at, g = 1) { const i0 = Math.round(at * SR); for (let i = 0; i < x.length; i++) { const j = i0 + i; if (j >= 0 && j < buf.length) buf[j] += x[i] * g; } }
const dec = k => t => Math.exp(-t * k), att = (a, k) => t => Math.min(1, t / a) * Math.exp(-Math.max(0, t - a) * k);
const hump = d => t => Math.sin(Math.PI * Math.min(1, t / d)) ** 1.5;
const fades = (a, r, d) => t => Math.max(0, Math.min(1, t / a, (d - t) / r));
const sq = duty => a => ((a / TAU) % 1) < duty ? 1 : -1, saw = a => ((a / TAU) % 1) * 2 - 1, tri = a => 4 * Math.abs((a / TAU) % 1 - .5) - 1;
const events = (d, list) => { const y = new Float32Array(len(d)); for (const [t, x, g = 1] of list) place(y, x, t, g); return y; };
function impulses(n, fFn, jit = 0) { const y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { ph += fFn(i / SR) / SR * (1 + jit * (rnd() - .5)); if (ph >= 1) { ph -= 1; y[i] = 1; } } return y; }
function dust(n, rate) { const y = new Float32Array(n); for (let i = 0; i < n; i++) if (rnd() < (typeof rate === 'function' ? rate(i / SR) : rate) / SR) y[i] = rnd() * 2 - 1; return y; }
const nb = (d, k) => shape(noise(len(d)), dec(k));  // decaying noise burst

// ---------- SFX building blocks ----------
const thud = (f0 = 70, d = .35) => add(shape(tone(len(d), t => f0 * (1 + 1.5 * Math.exp(-t * 30))), dec(12)), gain(shape(lp(noise(len(d)), 900), dec(40)), .6));
const clank = (f0 = 700, d = .5) => { const n = len(d); let y = new Float32Array(n); for (const [r, a, k] of [[1, 1, 9], [2.7, .6, 12], [5.2, .35, 18]]) y = add(y, gain(shape(tone(n, () => f0 * r), dec(k)), a)); return add(y, gain(shape(hp(noise(n), 2500), dec(80)), .5)); };
const click = () => add(shape(hp(noise(len(.03)), 3000), dec(250)), gain(shape(tone(len(.03), () => 2200), dec(180)), .5));
const tick = (f = 2600, k = 250) => add(shape(hp(noise(len(.04)), 2000), dec(k * 1.2)), gain(shape(tone(len(.04), () => f), dec(k * .7)), .6));
const wood = (f = 1100) => add(shape(tone(len(.08), () => f), dec(55)), gain(shape(tone(len(.08), () => f * 1.6), dec(80)), .4), gain(shape(hp(noise(len(.02)), 2500), dec(300)), .4));
const pop = (f = 600, up = false) => add(shape(tone(len(.09), t => up ? f * (.55 + .45 * (1 - Math.exp(-t * 60))) * 1.4 : f * (1 + 1.2 * Math.exp(-t * 80))), dec(55)), gain(shape(bp(noise(len(.02)), f * 3), dec(300)), .35));
const sine = (f, d, env) => shape(tone(len(d), typeof f === 'function' ? f : () => f), env);
const bellish = (f, d, k = 4) => add(sine(f, d, att(.002, k)), gain(sine(f * 2.76, d, dec(k * 2.5)), .3), gain(sine(f * 5.4, d, dec(k * 5)), .12));
const beep = (f, d = .055, w = Math.sin) => shape(tone(len(d), () => f, w), fades(.004, .01, d));
const swoosh = (d, f0, f1, q = .8, peak = .5) => shape(svf(noise(len(d)), t => f0 * (f1 / f0) ** (t / d), q), t => { const p = t / d; return p < peak ? Math.sin(Math.PI / 2 * p / peak) ** 2 : Math.cos(Math.PI / 2 * (p - peak) / (1 - peak)) ** 2; });
function engine(d, fFn, cut = 450, jit = .15) { const n = len(d), x = lp(lp(impulses(n, fFn, jit), cut), cut); return add(norm(x), gain(norm(tone(n, fFn)), .3)); }
function voiced(d, f0Fn, formants, jit = .05) { const src = impulses(len(d), f0Fn, jit); return add(...formants.map(([f, q, g]) => gain(norm(bp(src, f, q)), g))); }
function creak(d, rateFn, res, jit = .5) { const src = impulses(len(d), rateFn, jit); return add(...res.map(([f, q, g]) => gain(norm(bp(src, f, q)), g))); }
const bubble = (f0, d = .05) => sine(t => f0 * (1 + 1.5 * t / d), d, t => Math.min(1, t / .003) * Math.exp(-t * 4 / d));
const bubbles = (d, n, f0, f1, g = [.3, 1]) => events(d, Array.from({ length: n }, () => [rr(0, d - .1), bubble(rr(f0, f1), rr(.03, .08)), rr(...g)]));
const crunch = (d = .14) => add(shape(bp(dust(len(d), 5000), 2600, .6), dec(22)), gain(shape(lp(noise(len(d)), 500), dec(30)), .4));
const snare = () => add(shape(bp(noise(len(.12)), 1900, .7), dec(35)), gain(shape(tone(len(.12), () => 190), dec(30)), .5));
const sparkle = (d = .6, n = 7) => events(d, Array.from({ length: n }, () => [rr(0, d - .2), sine(rr(3500, 7500), .2, dec(25)), rr(.3, 1)]));
const hiss = (d, f = 3500) => add(hp(noise(len(d)), f), gain(bp(noise(len(d)), 6500, 1.5), .5));

// ---------- sound effects: every name used in the eight specs ----------
const SFX = {
  // shared / generic
  whoosh: (d = .38) => { const n = len(d), x = noise(n), lo = bp(x, 500, .8), hi = bp(x, 2600, .8); return shape(lo.map((v, i) => v * (1 - i / n) + hi[i] * i / n), hump(d)); },
  whoosh_soft: () => lp(swoosh(.55, 400, 1500, .7), 3500),
  counter_roll: () => { const ts = []; for (let t = 0; t < .9;) { ts.push(t); t += .022 + .06 * Math.abs(t - .45) ** 1.5 * 6; } return events(1, ts.map(t => [t, add(tick(rr(2600, 3200), 400), gain(shape(bp(noise(len(.02)), 1500, 2), dec(300)), .5)), rr(.6, 1)])); },
  // stick-figure
  engines_soft_ring: () => shape(add(...[28, 33, 38].map((f, i) => gain(engine(1.8, t => f * (1 + .08 * Math.sin(TAU * (.7 + i * .3) * t))), [1, .7, .5][i]))), fades(.4, .7, 1.8)),
  brake_squeak_soft: () => add(shape(tone(len(.45), t => 2450 - 250 * t + 40 * Math.sin(TAU * 35 * t), a => Math.sin(a) + .2 * Math.sin(3 * a)), hump(.45)), gain(shape(bp(noise(len(.45)), 2400, 3), hump(.45)), .2)),
  camera_click: () => events(.2, [[0, click()], [.01, shape(bp(noise(len(.05)), 1500, 1.2), dec(60)), .6], [.07, click(), .7]]),
  soft_pops_per_car: () => events(.8, [0, 1, 2, 3, 4].map(i => [i * .13, lp(pop(380 + i * 30), 3000), 1 - i * .08])),
  engine_hum_close: () => shape(add(engine(1.5, t => 42 + 2 * Math.sin(TAU * .8 * t), 700), gain(lp(noise(len(1.5)), 300), .3)), fades(.3, .5, 1.5)),
  needle_tick: () => add(tick(3200), gain(sine(4200, .15, dec(40)), .3)),
  reverse_whoosh_soft: () => lp(SFX.whoosh(.6).reverse(), 2500),
  engine_rev_soft: () => { const f = t => t < .5 ? 32 + 76 * t : 70 - 25 * Math.min(1, (t - .5) / .5); return shape(svf(engine(1.2, f, 1200), t => 500 + 700 * Math.max(0, 1 - Math.abs(t - .5) * 2), .7, 'lp'), fades(.08, .3, 1.2)); },
  soft_pop: () => lp(pop(450), 3500),
  car_pass_soft: () => { const d = 1.8, amp = t => 1 / (1 + ((t - .9) * 3) ** 2), f = t => 40 * (1 - .12 * Math.tanh((t - .9) * 3));
    return shape(svf(add(engine(d, f, 800), gain(lp(noise(len(d)), 900), .6)), t => 500 + 2000 * amp(t), .7, 'lp'), t => amp(t) * fades(.1, .2, d)(t)); },
  // kurzgesagt
  button_click_soft: () => add(lp(click(), 4000), gain(thud(200, .06), .4)),
  radio_blip_send: () => events(.3, [1200, 1600, 2000].map((f, i) => [i * .08, beep(f, .055, a => Math.sin(a) + .15 * Math.sign(Math.sin(a)))])),
  page_flip: () => add(shape(bp(noise(len(.3)), 2500, .9), t => hump(.3)(t) * (.6 + .4 * Math.sin(TAU * 30 * t))), gain(nb(.04, 200), .3)),
  whoosh_pull_out: () => swoosh(.8, 2500, 300, .8, .25),
  pill_pop: () => pop(450, true),
  dotted_line_tick: () => events(.5, [0, 1, 2, 3, 4, 5].map(i => [i * .07, tick(2800 + i * 120, 350), .8])),
  whoosh_fast: () => swoosh(.25, 800, 4000, .9, .45),
  clock_tick_fast: () => events(1.1, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i * .125, tick(i % 2 ? 2200 : 3000, 300)])),
  clock_tick_slow: () => events(1.4, [0, 1, 2].map(i => [i * .55, add(tick(i % 2 ? 2000 : 2600, 200), gain(wood(i % 2 ? 800 : 1100), .6))])),
  chime_arrive: () => events(1.4, [84, 88, 91].map((m, i) => [i * .08, bellish(midi(m), 1.2), 1 - i * .15])),
  radio_blip_reply: () => events(.25, [1800, 1400].map((f, i) => [i * .09, beep(f, .07)])),
  bulb_click_hum: () => add(click(), shape(add(sine(120, .9, () => 1), gain(sine(240, .9, () => 1), .4), gain(sine(360, .9, () => 1), .2)), t => .5 * Math.min(1, t / .15) * Math.min(1, (.9 - t) / .4))),
  signal_fade_crackle: () => { const d = 1.2; let g = 1; const gate = new Float32Array(len(d)); for (let i = 0; i < gate.length; i++) { if (i % 480 === 0) g = rnd() < .3 + .5 * i / gate.length ? 0 : 1; gate[i] = g; }
    return shape(add(beep(1500, d).map((v, i) => v * gate[i] * .6), hp(dust(len(d), 220), 2000)), t => Math.exp(-t * 2.2) * Math.min(1, t / .01)); },
  dish_servo: () => { const d = .7; return shape(add(lp(tone(len(d), t => 140 + 120 * Math.sin(Math.PI * t / d), saw), 1500), gain(tone(len(d), t => 900 + 400 * Math.sin(Math.PI * t / d)), .3), gain(events(d, Array.from({ length: 22 }, (_, i) => [i * .03, nb(.01, 400)])), .3)), fades(.05, .12, d)); },
  lock_on_chime: () => events(1.2, [[0, bellish(midi(88), 1)], [.12, bellish(midi(95), 1), .9]]),
  star_twinkle_pop: () => add(pop(900, true), gain(sparkle(.6, 8), .6)),
  // dan-koe
  pen_scratch_soft: () => { const d = .8; return add(shape(bp(noise(len(d)), 4200, 2.5), t => hump(d)(t) * Math.abs(Math.sin(TAU * 3.5 * t)) ** .5), gain(hp(dust(len(d), 60), 3000), .3)); },
  thin_glass_crack_soft: () => add(hp(nb(.02, 800), 3000), ...[[3150, 40, .5], [4720, 50, .4], [6330, 60, .3], [7900, 70, .2]].map(([f, k, a]) => gain(sine(f, .2, dec(k)), a)), gain(shape(hp(dust(len(.15), 400), 5000), dec(15)), .5)),
  tiny_tick: () => lp(tick(2600, 350), 6000),
  soft_pulse_tone: () => shape(add(tone(len(.9), () => 220), gain(tone(len(.9), () => 440), .3)), t => hump(.9)(t) * (.85 + .15 * Math.cos(TAU * 4 * t))),
  low_swell_resolve: () => shape(add(...[73.42, 110, 146.83, 185].map((f, i) => gain(tone(len(1.6), () => f), [1, .5, .4, .25][i]))), t => (t < .7 ? Math.sin(Math.PI / 2 * t / .7) : Math.cos(Math.PI / 2 * (t - .7) / .9)) ** 2),
  // minimalistic-graphics
  soft_tick_run: () => events(.7, [0, 1, 2, 3, 4, 5].map(i => [i * .09, lp(tick(2400, 300), 5000), 1 - i * .12])),
  single_ticks: () => events(1, [0, 1, 2].map(i => [i * .35, lp(tick(2400, 300), 5000)])),
  paper_fold_soft: () => events(.45, [[0, shape(bp(noise(len(.25)), 1800, .8), hump(.25)), .6], [.27, add(hp(nb(.03, 120), 2000), thud(220, .06))]]),
  pen_tick: () => add(lp(tick(2000, 300), 6000), gain(thud(180, .05), .5)),
  toggle_tick: () => events(.1, [[0, shape(bp(noise(len(.02)), 2000, 2), dec(300))], [.035, shape(bp(noise(len(.02)), 3200, 2), dec(300)), .8]]),
  ui_pop: () => pop(500, true),
  mouse_click: () => events(.15, [[0, add(shape(bp(noise(len(.02)), 2500, 2), dec(300)), gain(sine(3000, .02, dec(400)), .4))], [.085, shape(bp(noise(len(.02)), 3400, 2), dec(350)), .6]]),
  bars_rise_soft: () => add(events(.7, [0, 1, 2].map(i => [i * .15, sine(midi(69 + i * 4), .3, att(.005, 12)), .6])), gain(sine(t => 300 + 600 * t / .6, .6, hump(.6)), .3)),
  soft_chime: () => add(bellish(midi(81), 1.6, 3), gain(bellish(midi(88), 1.6, 3.5), .4)),
  // motion-graphics
  clock_tick_soft: () => events(1.7, [0, 1, 2, 3].map(i => [i * .5, lp(wood(i % 2 ? 900 : 1200), 4000)])),
  detune_blip: () => shape(add(tone(len(.35), () => 1000), tone(len(.35), t => 1000 - 80 * t / .35)), att(.004, 8)),
  signal_ping: () => events(.8, [[0, sine(1760, .5, att(.003, 8))], [.18, sine(1760, .5, att(.003, 8)), .3], [.36, sine(1760, .4, att(.003, 8)), .1]]),
  counter_tick: () => events(.8, Array.from({ length: 10 }, (_, i) => [i * .07, shape(beep(2000, .015, sq(.5)), dec(150)), .7])),
  whoosh_up: () => swoosh(.5, 300, 2500, .8, .7),
  rise_tone: () => add(sine(t => 300 + 600 * t / .8, .8, fades(.1, .15, .8)), gain(sine(t => 600 + 1200 * t / .8, .8, fades(.1, .15, .8)), .3)),
  bar_pop: () => add(pop(350, true), gain(tick(2500), .3)),
  switch_click: () => events(.2, [[0, click()], [.005, thud(140, .12), .7], [.03, click(), .6]]),
  line_settle: () => add(sine(t => 600 + 100 * Math.exp(-t * 6) * Math.cos(TAU * 5 * t), .7, att(.01, 5)), gain(lp(click(), 4000), .4)),
  // low-poly
  pig_grunt: () => events(.65, [[0, .9, 95], [.3, 1, 110]].map(([t, g, f]) => [t, shape(add(voiced(.24, s => f - 60 * s, [[350, 3, 1], [800, 4, .6], [1600, 6, .2]], .4), gain(lp(noise(len(.24)), 1200), .2)), att(.015, 9)), g])),
  rifle_pop_muffled: () => add(shape(lp(noise(len(.5)), 1200), dec(25)), gain(thud(90, .3), .8), gain(shape(lp(noise(len(.6)), 700), t => t < .05 ? 0 : Math.exp(-(t - .05) * 6)), .25)),
  soft_thud: () => thud(75, .35),
  map_blip: () => lp(events(.15, [[0, beep(880, .05, sq(.25))], [.055, beep(1320, .06, sq(.25))]]), 5000),
  flip_tick: () => add(shape(bp(noise(len(.06)), 2500, .9), dec(40)), gain(SFX_shift(tick(2600), .05), .7)),
  sheep_bleat: () => shape(voiced(.7, t => 330 + 25 * Math.sin(TAU * 7 * t) - 30 * t, [[700, 4, 1], [1150, 5, .6], [2600, 7, .25]], .08), t => att(.05, 1.5)(t) * (.75 + .25 * Math.sin(TAU * 7 * t)) * Math.min(1, (.7 - t) / .15)),
  paper_flap: () => shape(bp(noise(len(.4)), 2200, .8), t => hump(.4)(t) * (.5 + .5 * Math.sin(TAU * 22 * t)) ** 2),
  boat_scrape_pebbles: () => add(gain(thud(70, .3), .6), shape(add(bp(dust(len(1), 600), 3000, .6), gain(svf(noise(len(1)), t => 400 - 150 * t, 1.2), .6)), t => hump(1)(t))),
  boots_on_pebbles: () => events(1.3, [0, .38, .74, 1.1].map(t => [t, crunch(), rr(.8, 1)])),
  tent_pops: () => events(.5, [0, .18, .34].map(t => [t, add(shape(bp(noise(len(.08)), 900, 1.2), dec(70)), gain(thud(120, .1), .4))])),
  ship_bell: () => { const strike = () => add(...[[.5, .5], [1, 1], [1.183, .6], [1.506, .4], [2, .5], [2.514, .25], [2.662, .2], [3.011, .15]].map(([r, a]) => gain(sine(520 * r, 2.2, att(.002, 1.6 + r * .9)), a))); return events(2.7, [[0, strike()], [.45, strike(), .8]]); },
  anchor_chain: () => { const ts = []; for (let t = 0; t < 1.1; t += rr(.03, .06)) ts.push(t); return add(events(1.25, ts.map(t => [t, clank(rr(1500, 3000), .08), rr(.4, 1)])), gain(shape(lp(noise(len(1.25)), 200), hump(1.25)), .4)); },
  drum_roll_short: () => { const ts = []; for (let t = 0; t < .7; t += 1 / 22) ts.push(t); return events(1.1, [...ts.map(t => [t, snare(), .25 + .5 * t / .7]), [.75, add(snare(), thud(80, .3)), 1]]); },
  cannon_wheels: () => { const d = 1.3; return shape(add(gain(lp(noise(len(d)), 180), 1), gain(creak(d, t => 30 + 8 * Math.sin(TAU * 1.5 * t), [[600, 6, 1], [1300, 8, .4]]), .5), events(d, [0, .32, .64, .96].map(t => [t, add(thud(120, .12), gain(wood(800), .4)), .8]))), fades(.1, .3, d)); },
  telescope_click: () => events(.35, [[0, shape(svf(noise(len(.15)), t => 2000 + 7000 * t, 3), hump(.15)), .4], [.15, clank(2400, .12)]]),
  season_whoosh: () => add(swoosh(1.2, 500, 2000, .7, .5), gain(sparkle(1.2, 6), .15)),
  stamp_thump: () => add(thud(110, .25), gain(hp(nb(.05, 60), 1500), .6)),
  music_sting_stop: () => { const chip = (m, d, duty) => shape(tone(len(d), () => midi(m), sq(duty)), fades(.003, .02, d));
    const chord = shape(add(...[62, 66, 69, 74].map(m => gain(tone(len(.8), () => midi(m), sq(.5)), .3)), gain(tone(len(.8), () => midi(50), tri), .6)), att(.005, 4));
    return lp(events(1.1, [[0, chip(81, .09, .25)], [.1, chip(78, .09, .25)], [.2, chip(74, .09, .25)], [.3, chord]]), 4500); },
  // minecraft
  water_trickle_cold: () => shape(add(bubbles(1.5, 30, 1500, 4000), gain(hp(noise(len(1.5)), 3000), .08)), fades(.15, .4, 1.5)),
  bucket_pour_slosh: () => { const d = 1; return add(shape(lp(noise(len(d)), 900), t => hump(d)(t) * (.6 + .4 * Math.sin(TAU * 3 * t))), gain(bubbles(d, 25, 200, 800), .8)); },
  warm_sizzle_low: () => shape(add(bp(dust(len(1.2), 2000), 3000, .7), gain(lp(hp(noise(len(1.2)), 1500), 4000), .2)), fades(.15, .4, 1.2)),
  day_tick_whoosh: () => add(tick(2600), gain(SFX_shift(SFX.whoosh_soft(), .05), .8)),
  concrete_crack: () => add(nb(.02, 200), gain(shape(bp(dust(len(.35), 3000), 2000, .7), dec(10)), .8), gain(thud(55, .5), .6)),
  blocks_tumble: () => events(1.2, [0, .16, .3, .47, .62, .85].map((t, i) => [t, add(thud(rr(80, 140), .25), gain(shape(bp(noise(len(.08)), 1200, 1.5), dec(40)), .6)), 1 - i * .12])),
  pour_thud_soft: () => add(thud(65, .4), gain(shape(lp(noise(len(.3)), 600), dec(12)), .4)),
  build_ding: () => lp(events(.5, [[0, shape(tone(len(.06), () => midi(84), sq(.5)), fades(.003, .01, .06)), .6], [.06, shape(tone(len(.4), () => midi(91), sq(.5)), att(.003, 8))]]), 6000),
  water_flow: () => shape(add(svf(noise(len(1.6)), t => 900 + 300 * Math.sin(TAU * 1.3 * t), 1.2, 'lp'), gain(bubbles(1.6, 80, 300, 1500), .7)), fades(.2, .5, 1.6)),
  ice_crackle: () => add(hp(dust(len(1), t => 300 * Math.exp(-t * 2)), 4000), gain(events(1, Array.from({ length: 5 }, () => [rr(0, .7), sine(rr(3000, 6000), .1, dec(60))])), .4)),
  stone_creak_soft: () => shape(creak(.8, t => 25 + 20 * t, [[220, 6, 1], [520, 8, .5]]), hump(.8)),
  hose_pump_chug: () => events(1.2, [0, .28, .56, .84].map(t => [t, add(thud(60, .18), gain(shape(lp(noise(len(.15)), 400), hump(.15)), .5), gain(shape(hp(noise(len(.1)), 3000), dec(20)), .3))])),
  cement_pour_gloop: () => add(events(1, Array.from({ length: 6 }, (_, i) => [i * .15 + rr(0, .05), sine(t => 80 + 140 * t / .15, .15, hump(.15))])), gain(shape(lp(noise(len(1)), 300), hump(1)), .5)),
  deep_settle_thump: () => add(thud(42, 1), gain(shape(lp(noise(len(1)), 200), dec(3)), .5)),
  // zach-3d-films (no pop-like sound before POP)
  crack_tick_dry: () => events(.05, [[0, hp(nb(.01, 600), 1500)], [.008, hp(nb(.005, 900), 3000), .4], [.02, hp(nb(.005, 900), 3000), .3]]),
  slice_swish: () => add(swoosh(.22, 3000, 7000, 2, .5), gain(sine(5000, .2, dec(30)), .1)),
  sparkle_soft: () => sparkle(.6, 7),
  steam_hiss_soft: () => shape(hiss(1), fades(.1, .5, 1)),
  tap_wall_soft: () => events(.25, [0, .16].map(t => [t, add(shape(bp(noise(len(.05)), 600, 3), dec(50)), gain(sine(300, .05, dec(40)), .5))])),
  pressure_creak: () => shape(creak(.8, t => 60 + 100 * t, [[900, 7, 1], [1700, 9, .5]]), hump(.8)),
  whip: () => swoosh(.3, 600, 3500, .9, .7),
  squish_soft: () => add(shape(svf(lp(noise(len(.3)), 2000), t => 1200 - 2600 * t, 2), hump(.3)), gain(sine(t => 160 - 200 * t, .3, dec(12)), .6)),
  boing_soft: () => add(sine(t => 220 * (1 + .35 * Math.exp(-t * 5) * Math.sin(TAU * 9 * t)), .8, att(.005, 4)), gain(lp(click(), 3000), .2)),
  foam_puff: () => add(shape(lp(noise(len(.45)), 1400), t => att(.04, 8)(t)), gain(shape(bp(noise(len(.45)), 600), att(.04, 10)), .5)),
  POP: () => add(hp(nb(.01, 400), 500), shape(tone(len(.3), t => 110 + 70 * Math.exp(-t * 40)), dec(25)), gain(shape(bp(noise(len(.05)), 3000), dec(100)), .5), gain(shape(lp(noise(len(.2)), 800), dec(30)), .4)),
  steam_puff_hiss: () => add(shape(lp(noise(len(.15)), 1200), hump(.15)), gain(shape(hiss(.9), att(.05, 4)), .7)),
};
function SFX_shift(x, s) { const y = new Float32Array(x.length + len(s)); y.set(x, len(s)); return y; }

// ---------- ambience beds (length d seconds) ----------
const slow = (d, rates) => t => rates.reduce((a, [f, p, g]) => a + g * Math.sin(TAU * f * t + p), 1);
const AMB = {
  open_air_engines_ring: d => add(...[24, 29, 33, 37].map((f, i) => shape(engine(d, t => f * (1 + .05 * Math.sin(TAU * .09 * t + i)), 350, .2), t => .5 + .5 * Math.sin(TAU * (.08 + .03 * i) * t + i * 1.7) ** 2)), gain(norm(lp(noise(len(d)), 250)), .5)),
  motorway_hum: d => shape(add(lp(noise(len(d)), 700), gain(bp(noise(len(d)), 250), .7)), slow(d, [[.07, 0, .3], [.13, 1, .2]])),
  deep_space_hush: d => add(norm(lp(noise(len(d)), 180)), gain(shape(add(tone(len(d), () => 55), tone(len(d), () => 82.6)), slow(d, [[.05, 0, .5]])), .1)),
  ground_station_hum: d => add(gain(tone(len(d), () => 60), .5), gain(tone(len(d), () => 120), .3), gain(tone(len(d), () => 180), .15), gain(norm(bp(noise(len(d)), 400, .8)), .4), gain(norm(lp(noise(len(d)), 200)), .3)),
  near_silent_room_air: d => add(gain(norm(lp(noise(len(d)), 1200)), .5), norm(lp(noise(len(d)), 200))),
  space_hum_low: d => add(shape(add(tone(len(d), () => 48), gain(tone(len(d), () => 72), .6)), slow(d, [[.1, 0, .3]])), gain(norm(lp(noise(len(d)), 150)), .4)),
  farm_birds: d => { const chirps = []; for (let t = rr(.2, .8); t < d - .5; t += rr(.5, 1.6)) { const f0 = rr(2500, 4500), up = rnd() < .5, n = 2 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) { const cd = rr(.04, .08); chirps.push([t + k * rr(.08, .12), sine(s => f0 * (up ? 1 + 2.5 * s : 1.4 - 2.5 * s), cd, hump(cd)), rr(.2, .6)]); } }
    return add(gain(norm(lp(noise(len(d)), 900)), .4), events(d, chirps)); },
  sea_waves_gulls: d => { const wave = t => { const p = (t % 5.5) / 5.5; return .3 + .7 * (p < .35 ? Math.sin(Math.PI / 2 * p / .35) ** 2 : Math.cos(Math.PI / 2 * (p - .35) / .65) ** 2); };
    const sea = shape(add(lp(noise(len(d)), 600), gain(bp(noise(len(d)), 1500), .3)), wave), cries = [];
    for (let t = rr(.5, 2); t < d - 1; t += rr(3, 6)) for (let k = 0; k < 2 + (rnd() < .5); k++) cries.push([t + k * .42, bp(shape(tone(len(.35), s => (s < .12 ? 1300 + 3300 * s : 1700 - 2600 * (s - .12)) * (1 + .01 * Math.sin(TAU * 30 * s)), a => Math.sin(a) + .4 * Math.sin(2 * a) + .2 * Math.sin(3 * a)), hump(.35)), 2500, .5), rr(.25, .4)]);
    return add(norm(sea), events(d, cries)); },
  wind_soft: d => shape(add(gain(lp(noise(len(d)), 400), .6), svf(noise(len(d)), t => 700 + 200 * Math.sin(TAU * .17 * t), 1.2)), slow(d, [[.11, 0, .25], [.23, 2, .15]])),
  room_tone_paper: d => { const rustle = []; for (let t = rr(.5, 1.5); t < d - .3; t += rr(1.5, 3)) rustle.push([t, shape(bp(noise(len(.2)), 2500, .8), hump(.2)), rr(.1, .2)]); return add(norm(lp(noise(len(d)), 500)), events(d, rustle)); },
  canyon_wind_light: d => add(shape(norm(lp(noise(len(d)), 500)), slow(d, [[.09, 0, .3]])), gain(norm(svf(noise(len(d)), t => 700 + 150 * Math.sin(TAU * .07 * t), 12)), .3)),
  what_if_low_hum: d => add(shape(add(tone(len(d), () => 65.4), gain(tone(len(d), () => 98), .5), gain(tone(len(d), () => 130.8), .25)), slow(d, [[.2, 0, .25]])), gain(norm(lp(noise(len(d)), 120)), .3)),
  plant_hum_cold: d => add(gain(tone(len(d), () => 50), .5), gain(tone(len(d), () => 100), .35), gain(tone(len(d), () => 150), .2), gain(norm(hp(noise(len(d)), 4000)), .1), gain(norm(bp(noise(len(d)), 1250, 25)), .15)),
  pan_sizzle: d => shape(add(hp(dust(len(d), 1200), 2500), gain(hp(noise(len(d)), 5000), .15)), slow(d, [[.3, 0, .2], [.7, 1, .15]])),
  inside_kernel_hum: d => shape(add(norm(lp(noise(len(d)), 140)), gain(tone(len(d), () => 55), .5)), t => .55 + .45 * Math.sin(Math.PI * 1.1 * t) ** 4),
};

// ---------- music: instruments ----------
const midi = m => 440 * 2 ** ((m - 69) / 12);
let ksCache = {};
function pluck(m, d, bright = 2500, k = 5) { const key = [m, d, bright, k].join(); if (ksCache[key]) return ksCache[key]; const n = len(d), p = Math.round(SR / midi(m)), b = noise(p), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const j = i % p; y[i] = b[j]; b[j] = .5 * (b[j] + b[(j + 1) % p]) * .996; } return ksCache[key] = norm(shape(lp(y, bright), dec(k)), .8); }
const glock = (m, d = 1) => shape(add(tone(len(d), () => midi(m)), gain(shape(tone(len(d), () => midi(m) * 2.76), dec(8)), .3)), t => Math.min(1, t / .002) * Math.exp(-t * 3.5) * .4);
const felt = (m, d = .5, k = 9) => shape(add(tone(len(d), () => midi(m)), gain(tone(len(d), () => midi(m) * 2), .15)), att(.006, k));
const chip = (m, d, duty = .5, k = 6, cut = 3000) => lp(shape(tone(len(d), () => midi(m), sq(duty)), t => Math.min(1, t / .004) * Math.exp(-t * k) * Math.min(1, (d - t) / .01)), cut);
const bass = (m, d, k = 4) => shape(tone(len(d), () => midi(m), tri), t => Math.min(1, t / .005) * Math.exp(-t * k) * Math.min(1, (d - t) / .02));
const pad = (ms, d, a = 1.2, r = 1.5, cut = 1200) => lp(add(...ms.flatMap(m => [-7, 7].map(c => gain(tone(len(d), () => midi(m) * 2 ** (c / 1200), saw), .3)))).map((v, i) => v * fades(a, r, d)(i / SR)), cut);
const kick = () => shape(tone(len(.25), t => 50 + 90 * Math.exp(-t * 35)), dec(14)), hat = () => shape(hp(noise(len(.04)), 7000), dec(120)), clap = () => shape(bp(noise(len(.12)), 1500, .8), dec(30));
// grid: bar length and where the closing chord lands (a bar line leaving >= tailMin s, or a fixed time)
const grid = (DUR, bpm, beats, tailMin = 1.6, endT) => { const beat = 60 / bpm, B = beat * beats; endT ??= Math.floor((DUR - tailMin) / B) * B; return { beat, B, endT, nBars: Math.ceil(endT / B - 1e-6) }; };
function cutAfter(x, t, f = .06) { const i0 = Math.round(t * SR), n = Math.round(f * SR); for (let i = i0; i < x.length; i++) x[i] *= i - i0 < n ? Math.cos(Math.PI / 2 * (i - i0) / n) ** 2 : 0; return x; }


// ---------- music: the approved stick-figure underscore (comparison/eight-full/mix.js), made general ----------
// curious plucked underscore 100 bpm in C; tension (A minor to E, semitone rub, eighth ostinato) inside T.tense; release on the last line
function music(m, T) {
  const g = grid(T.DUR, 100, 4), REL = T.lastLine;
  const PROG = [[36, [60, 64, 67]], [33, [57, 60, 64]], [29, [57, 60, 65]], [31, [59, 62, 67]]], TENSE = [[33, [57, 60, 64]], [29, [56, 60, 65]], [28, [56, 59, 64]], [28, [56, 59, 62]]];
  const MOTIF = [[0, 76], [.5, 79], [1.5, 77], [2, 76], [3, 72]];
  let tb = 0;
  for (let b = 0; b < g.nBars; b++) { const t = b * g.B, last = b === g.nBars - 1, tense = T.tense && t >= T.tense[0] - g.B / 2 && t < T.tense[1], rel = t >= REL - g.B / 2;
    const [root, ch] = last ? [31, [59, 62, 67]] : tense ? TENSE[tb++ % 4] : PROG[b % 4];
    place(m, pluck(root + 12, .6), t, .9); place(m, pluck(root + 19, .5), t + 2 * g.beat, .6);
    for (const bt of rel ? [1, 2, 3] : [1, 3]) for (const n of ch) place(m, pluck(n - 12, .3), t + bt * g.beat, .2);
    if (tense) for (let e = 0; e < 8; e++) { place(m, pluck(root + 12, .15, 1800, 12), t + e * g.beat / 2, .35); if (e % 2) place(m, pluck(e % 4 === 1 ? 76 : 75, .2, 3000, 10), t + e * g.beat / 2, .25); }
    else if (rel || (b % 2 === 1 && (!T.tense || t < T.tense[0]))) for (const [bt, n] of MOTIF) place(m, glock(n), t + bt * g.beat, .5); }
  [72, 76, 79, 84].forEach((n, i) => place(m, glock(n), REL + i * .12, .45));  // the release lands on the last line
  cutAfter(m, g.endT + .02, .3);
  for (const n of [36, 48, 55, 60, 64, 67]) place(m, pluck(n, 2.5, 2500, 1.6), g.endT, .5); place(m, glock(84, 2.5), g.endT, .6);
  place(m, pad([60, 64, 67], T.DUR - g.endT, .05, 1.5, 1500), g.endT, .25);
}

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
function maxMomentary(x) { const k = kw(add(x, new Float32Array(len(.4)))), W = .4 * SR; let s = 0, m = 0; for (let i = 0; i < k.length; i++) { s += k[i] * k[i]; if (i >= W) s -= k[i - W] * k[i - W]; m = Math.max(m, s / W); } return m; }

// ---------- wav io ----------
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


// ---------- one video ----------
const MUSIC_GAIN = .15;  // approved stick-figure spec: music gain 0.15, ducked under the voice
function checkNames(sc) {
  const bad = [...sc.cues.filter(c => !SFX[c.name]).map(c => `no sound effect "${c.name}"`), ...sc.beds.filter(b => !AMB[b.name]).map(b => `no ambience "${b.name}"`)];
  if (bad.length) throw new Error(bad.join('; ') + ' (names: node stick-figure/mix.cjs names)');
}
function mixVideo(dir) {
  seed = 7; ksCache = {};
  const sc = JSON.parse(fs.readFileSync(path.join(dir, 'work', 'scenes.json'), 'utf8')); checkNames(sc);
  const W = JSON.parse(fs.readFileSync(path.join(dir, 'narration', 'words.json'), 'utf8'));
  if (fs.existsSync(path.join(dir, 'narration', 'ESTIMATE'))) throw new Error('narration is the silent stand-in; make the real narration first');
  const v = readWav(path.join(dir, 'narration', 'voice.wav')), assert = (c, msg) => { if (!c) throw new Error(`self-check failed: ${msg}`); };
  if (v.sr !== SR) throw new Error(`voice.wav is ${v.sr} Hz; expected ${SR}`);  // shortcut: no resampler, narrate.py always writes 48 kHz
  const N = Math.round(sc.dur * SR), DUR = N / SR;
  assert(v.frames <= N + Math.round(.05 * SR), `voice (${(v.frames / SR).toFixed(2)} s) is longer than the video (${DUR.toFixed(2)} s)`);
  const VO = new Float32Array(N); VO.set(v.y.subarray(0, N));
  const nLines = Math.max(...W.words.map(w => w.line)) + 1, lastLine = Math.min(...W.words.filter(w => w.line === nLines - 1).map(w => w.s));

  // voice envelope (10 ms attack, 300 ms release) -> duck curves; speech mask from word times
  const env = new Float32Array(N); let e = 0;
  for (let i = 0; i < N; i++) { const a = Math.abs(VO[i]), c = a > e ? 1 - Math.exp(-1 / (.01 * SR)) : 1 - Math.exp(-1 / (.3 * SR)); e += (a - e) * c; env[i] = Math.min(1, e / .05); }
  const mask = new Uint8Array(N); for (const w of W.words) for (let i = Math.round(w.s * SR); i < Math.min(N, Math.round(w.e * SR)); i++) mask[i] = 1;
  const kVO = kw(VO), Pv = maskPower(kVO, mask), Lv = LU(Pv), matchVoice = x => { const k = kw(x); let s = 0; for (const q of k) s += q * q; return gain(x, Math.sqrt(Pv / (s / x.length))); };
  assert(Pv > 0, 'the voice is silent');

  // sfx: the cues plus a whoosh at each whip (unless a whoosh or whip cue is already within .35 s of the cut)
  const cuesIn = [...sc.cues];
  sc.shots.forEach((s, i) => { if (s.tr === 'whip' && i < sc.shots.length - 1 && !sc.cues.some(c => /whoosh|whip/.test(c.name) && Math.abs(c.t - s.end) < .35)) cuesIn.push({ name: 'whoosh', t: s.end - .2, gain: .35, auto: true }); });
  const sfx = new Float32Array(N), cues = [], warn = [];
  for (const c of cuesIn.sort((a, b) => a.t - b.t)) {
    const t = c.t, x = norm(SFX[c.name]()); let g = c.gain * SFX_BUS;
    const room = DUR - t; if (x.length / SR > room) { const n = Math.round(room * SR), f = Math.min(n, Math.round(.4 * SR)); for (let i = n - f; i < n; i++) x[i] *= Math.cos(Math.PI / 2 * (i - n + f) / f) ** 2; warn.push(`${c.name} runs past the end; faded`); }
    const L1 = LU(maxMomentary(x.subarray(0, Math.round(room * SR)))) - Lv; g = Math.min(g, 10 ** ((20 * Math.log10(c.gain) - L1) / 20));
    let rel = L1 + 20 * Math.log10(g); if (rel > SFX_MAX_REL + 1e-9) { g *= 10 ** ((SFX_MAX_REL - rel) / 20); warn.push(`${c.name} @${t.toFixed(2)} capped ${rel.toFixed(1)} -> ${SFX_MAX_REL} dB re voice`); rel = SFX_MAX_REL; }
    place(sfx, x, t, g); cues.push({ t, name: c.name + (c.auto ? ' (whip)' : ''), gain: c.gain, rel });
  }
  // ambience beds: loudness-matched to the voice then x gain; .25 s fades (1 s at the end)
  const amb = new Float32Array(N);
  for (const b of sc.beds) { const t1 = Math.min(b.t1, DUR), d = t1 - b.t0, fo = t1 >= DUR - 1e-6 ? 1 : .25;
    place(amb, shape(matchVoice(AMB[b.name](d)), fades(b.t0 === 0 ? .5 : .25, fo, d)), b.t0, b.gain); cues.push({ t: b.t0, name: `ambience ${b.name} to ${t1.toFixed(2)}`, gain: b.gain }); }
  // music
  let mus = new Float32Array(N); music(mus, { DUR, lastLine, tense: sc.music && sc.music.tense }); mus = matchVoice(mus);
  shape(mus, fades(.6, 1.0, DUR)); for (let i = 0; i < N; i++) mus[i] *= MUSIC_GAIN * (1 - (1 - MUSIC_DUCK) * env[i]);
  for (let i = 0; i < N; i++) amb[i] *= 1 - (1 - AMB_DUCK) * env[i];

  // mix: voice at unity; only if the sum's true peak passes -1 dBTP is everything scaled down together
  let out = new Float32Array(N); for (let i = 0; i < N; i++) out[i] = VO[i] + mus[i] + amb[i] + sfx[i];
  let tp = truePeakDb(out), scale = 1; if (tp > TP_MAX) { scale = 10 ** ((TP_MAX - .05 - tp) / 20); out = gain(out, scale); tp = truePeakDb(out); }
  const outPath = path.join(dir, 'work', 'mix.wav'); writeWav(outPath, out);

  // measurements + self-check
  const rel = p => 10 * Math.log10(Pv / p), R = { lufs: integratedLufs(out), music: rel(maskPower(kw(mus), mask)), bed: rel(maskPower(kw(add(mus, amb)), mask)) };
  const back = readWav(outPath);
  assert(back.frames === N && back.sr === SR && back.ch === 2, `mix.wav is ${back.frames} frames/${back.sr} Hz/${back.ch} ch, video is ${N} frames`);
  assert(out.every(Number.isFinite), 'NaN or infinite samples');
  let pk = 0; for (const s of out) pk = Math.max(pk, Math.abs(s)); assert(pk < 1, `sample peak ${pk} clips`);
  assert(tp <= TP_MAX + .05, `true peak ${tp.toFixed(2)} dBTP > ${TP_MAX}`);
  assert(R.music >= 18 && R.music <= 24.5, `music sits ${R.music.toFixed(1)} dB under the voice`);
  assert(Math.abs(scale - 1) < .2, `mix had to be scaled by ${scale.toFixed(2)}; voice no longer at unity`);
  for (const c of cues) console.log(`  ${c.t.toFixed(2).padStart(6)}  ${c.name} ${c.gain}${c.rel !== undefined ? `  (${c.rel.toFixed(1)} dB re voice)` : ''}`);
  for (const w of warn) console.log('  note: ' + w);
  console.log(`wrote ${outPath}: ${DUR.toFixed(3)} s, ${R.lufs.toFixed(1)} LUFS, ${tp.toFixed(1)} dBTP, music -${R.music.toFixed(1)} dB, bed -${R.bed.toFixed(1)} dB under the voice; scale ${scale.toFixed(3)}; self-check ok`);
}

// ---------- main ----------
const [a, b] = process.argv.slice(2);
if (a === 'names') { console.log('sound effects: ' + Object.keys(SFX).join(' ') + '\nambience: ' + Object.keys(AMB).join(' ')); }
else if (a === 'check' && b) { checkNames(JSON.parse(fs.readFileSync(path.join(b, 'work', 'scenes.json'), 'utf8'))); console.log('sound names ok'); }
else if (a) mixVideo(a);
else { console.error('usage: node stick-figure/mix.cjs <video dir> | check <video dir> | names'); process.exit(2); }
