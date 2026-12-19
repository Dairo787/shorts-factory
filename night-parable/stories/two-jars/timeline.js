// "Two Jars" (Glow of Wealth #3, saving). Pure data shared by story.js and ../../sfx.mjs.
// Two neighbours, same pay, same $5 a day. One drops it in a jar every night; the other taps "buy". Years pass: the
// jars multiply and glow, the other room fills with boxes and a big TV. In year 10 a storm cuts the power to the whole
// street: one room goes black, the other is lit by its jars. Money is plain saving, no interest: $5 x 365 = $1,825 a year.
import { walkSteps, ss, lerp } from '../../lib/night.js';
export const FPS = 30, DUR = 42, FLOOR = 1150;
export const BLACKOUT = 23.2, LIGHTNING = [21.0, 22.55, 25.4, 31.2];
export const OPEN_JAR = 29.9;

export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 540, 1010, 0.98], [4, 540, 975, 1.06]] },
  { id: 'n1L',   t0: 4,    cam: [[4, 285, 1005, 1.95], [6.6, 295, 1000, 2.1]] },
  { id: 'n1R',   t0: 6.6,  cam: [[6.6, 790, 1005, 1.95], [9, 780, 1000, 2.1]] },
  { id: 'month', t0: 9,    cam: [[9, 540, 965, 1.16], [13, 540, 960, 1.22]] },
  { id: 'y3',    t0: 13,   cam: [[13, 285, 985, 1.9], [16.5, 285, 975, 2.05]] },
  { id: 'y5',    t0: 16.5, cam: [[16.5, 795, 990, 1.9], [20, 790, 985, 2.0]] },
  { id: 'storm', t0: 20,   cam: [[20, 540, 905, 0.9], [24, 540, 925, 0.98]] },
  { id: 'darkR', t0: 24,   cam: [[24, 800, 1010, 1.9], [27, 800, 1005, 2.02]] },
  { id: 'glowL', t0: 27,   cam: [[27, 300, 1005, 1.8], [33, 285, 1000, 2.15]] },
  { id: 'pull',  t0: 33,   cam: [[33, 540, 965, 1.2], [38, 540, 905, 0.86]] },
  { id: 'end',   t0: 38,   cam: [[38, 540, 905, 0.86], [42, 540, 890, 0.8]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

// coins dropped into the jar (left) and things bought (right)
export const COINS = [5.15, ...Array.from({ length: 12 }, (_, k) => 9.35 + k * 0.3)];
export const BUYS = [7.45, ...Array.from({ length: 10 }, (_, k) => 9.5 + k * 0.34)];
export const SHELF_JARS = [13.3, 14.4, 15.3, 18.0, 19.0];       // a new full jar appears on the shelf
export const TV_ON = 16.9;

const SIT_PHONE = { uaF: 28, faF: 104, head: 26, lean: 10 };
export const SAVER = { H: 170, y: FLOOR, cap: true, segs: [
  { t0: 0, t1: 1.6, act: 'walk', x0: 110, x1: 230, face: 1 },
  { t0: 1.6, t1: 4.9, act: 'sit', x0: 230, face: 1 },
  { t0: 4.9, t1: 5.6, act: 'sit', x0: 230, face: 1, target: [318, 1068] },
  { t0: 5.6, t1: 9.2, act: 'sit', x0: 230, face: 1 },
  { t0: 9.2, t1: 13, act: 'drop', x0: 230, face: 1 },
  { t0: 13, t1: 23.2, act: 'sit', x0: 230, face: 1 },
  { t0: 23.2, t1: 24.6, act: 'sit', x0: 230, face: 1, pose: { head: -14, lean: -2 } },
  { t0: 24.6, t1: 29.2, act: 'stand', x0: 230, face: 1 },
  { t0: 29.2, t1: 30.2, act: 'take', x0: 230, face: 1, target: [318, 1068] },
  { t0: 30.2, t1: 33, act: 'hold', x0: 250, face: 1 },
  { t0: 33, t1: 99, act: 'proud', x0: 250, face: 1 },
] };
export const SPENDER = { H: 170, y: FLOOR, segs: [
  { t0: 0, t1: 1.6, act: 'walk', x0: 970, x1: 870, face: -1 },
  { t0: 1.6, t1: 23.2, act: 'sit', x0: 870, face: -1, pose: SIT_PHONE },
  { t0: 23.2, t1: 24.4, act: 'sit', x0: 870, face: -1, pose: { ...SIT_PHONE, head: -10, lean: -2 } },
  { t0: 24.4, t1: 27.6, act: 'look', x0: 860, face: -1, pose: { uaF: 30, faF: 100, head: 8 } },
  { t0: 27.6, t1: 33, act: 'slump', x0: 860, face: -1 },
  { t0: 33, t1: 99, act: 'look', x0: 860, face: -1 },
] };

export const money = n => '$' + n.toLocaleString('en-US');
// saved total shown on the jar label at time t
export function savedAt(t) {
  if (t < 5.2) return 0; if (t < 9.2) return 5; if (t < 13) { const m = Math.round(lerp(1, 12, ss(9.2, 12.6, t))); return Math.round(1825 * m / 12 / 5) * 5; }   // follows the MONTH counter
  if (t < 16.5) return 5475; if (t < 20) return 9125; return 18250;
}

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.5, { dur: 20 });
  add(0.3, 'tag', 0, 0.6);
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, t === 20 ? 0.9 : 0.45, { dur: 0.45 });
  COINS.forEach((t, i) => add(t, 'coin', -0.4, i ? 0.55 : 0.9, { pitch: 1 + i * 0.03 }));
  BUYS.forEach((t, i) => { add(t - 0.1, 'tag', 0.4, i ? 0.25 : 0.5); add(t + 0.25, 'cup', 0.4, i ? 0.4 : 0.7); });
  add(7.3, 'chime', 0.4, 0.5);
  for (const t of SHELF_JARS) add(t, 'tink', -0.3, 0.5, { pitch: 1.2 });
  add(20, 'rain', 0, 1, { dur: 22 });
  for (const t of LIGHTNING) add(t + 0.08, 'thunder', 0, t < 24 ? 0.7 : 0.45);
  add(BLACKOUT, 'powerdown', 0, 0.8);
  add(OPEN_JAR, 'swell', -0.3, 0.9, { dur: 3 }); add(OPEN_JAR, 'tink', -0.3, 0.6, { pitch: 0.8, big: true });
  add(38.2, 'boom', 0, 0.7);
  for (const c of [SAVER, SPENDER]) for (const s of c.segs) if (s.act === 'walk') for (const t of walkSteps(c, s)) add(t, 'step', c === SAVER ? -0.4 : 0.4, 0.5);
  return E.sort((a, b) => a.t - b.t);
}
