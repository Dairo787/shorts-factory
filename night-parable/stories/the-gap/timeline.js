// "The Gap Between Paydays" (Glow of Wealth, budgeting and a buffer). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a system being built. One kitchen at night: a 30-day wall calendar, a money jar on the table. Payday: $2,000
// pours into the jar. He spends about $100 a day; by day 20 the jar is empty and the last ten days of the month go cold
// and blue. Then he builds a system: four envelopes pinned on the wall (WEEK 1 to WEEK 4). Next payday the jar splits
// into $500 per envelope; one envelope a week, the room stays warm all month and $250 is left. Each month the leftover
// goes into a BUFFER jar; month 9 it holds $2,000: one month ahead. Closing: split the pay, close the gap.
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 40, FEET = 1440, PAY = 2000;
export const JAR = { x: 690, y: 1290 }, BUF = { x: 905, y: 1290 }, ENV_Y = 1000, ENV_X = [605, 715, 825, 935], HX = 500;
export const CAL = { x: 240, y: 880, cw: 45, ch: 42 };
export const PAY1 = 1.0, M1 = [4.6, 12.4], GAP = [12.4, 16.8];     // month 1: days 1-20 spend, days 21-30 cold
export const PINS = [17.6, 18.2, 18.8, 19.4], PAY2 = 20.4, SPLIT = [20.9, 22.3], M2 = [22.6, 29.4], BUFT = [29.6, 33.4];
// month 1 day (1..30)
export function day1(t) { if (t < M1[0]) return 1; if (t < M1[1]) return 1 + Math.floor(19.99 * (t - M1[0]) / (M1[1] - M1[0])); if (t < GAP[1]) return Math.min(30, 21 + Math.floor(10 * (t - GAP[0]) / (GAP[1] - GAP[0] - 0.6))); return 30; }
export function day2(t) { if (t < M2[0]) return 1; return Math.min(30, 1 + Math.floor(30 * (t - M2[0]) / (M2[1] - M2[0] - 0.4))); }
export const SPENDS1 = Array.from({ length: 20 }, (_, k) => +(M1[0] + (k + 0.5) * (M1[1] - M1[0]) / 20).toFixed(2));
// jar money
export function jarAt(t) {
  if (t < PAY1) return 0;
  if (t < M1[0]) return Math.round(PAY * ss(PAY1, PAY1 + 1.4, t) / 50) * 50;
  if (t < PAY2) return Math.max(0, PAY - 100 * SPENDS1.filter(s => t >= s).length);
  if (t < SPLIT[0]) return Math.round(PAY * ss(PAY2, PAY2 + 0.5, t) / 50) * 50;
  return Math.round(PAY * (1 - ss(SPLIT[0], SPLIT[1], t)) / 50) * 50;
}
// envelope k money (k = 0..3)
const wk = d => Math.min(3, Math.floor((d - 1) / 7));
export function envAt(k, t) {
  if (t < SPLIT[0]) return 0;
  const sk = SPLIT[0] + k * (SPLIT[1] - SPLIT[0]) / 4, full = t < sk + 0.35 ? 500 * ss(sk, sk + 0.35, t) : 500;
  if (t < M2[0]) return Math.round(full / 10) * 10;
  if (t >= BUFT[0]) return k < 3 ? 0 : Math.round(250 * (1 - ss(BUFT[0], BUFT[0] + 0.8, t)) / 10) * 10;
  const d = day2(t), w = wk(d);
  if (k < w) return 0; if (k > w) return 500;
  const days = k < 3 ? 7 : 9, used = d - 1 - 7 * k, frac = clamp((used + 1) / days);
  return Math.round(lerp(500, k < 3 ? 0 : 250, frac) / 10) * 10;
}
export const monthAt = t => (t < BUFT[0] ? 2 : Math.min(9, 2 + Math.floor(8 * ss(BUFT[0] + 0.6, BUFT[1] - 0.3, t) * 0.999)));
export const bufAt = t => (t < BUFT[0] + 0.5 ? 0 : 250 * (monthAt(t) - 1));
export const cold = t => ss(GAP[0], GAP[0] + 0.8, t) * (1 - ss(GAP[1] + 0.2, GAP[1] + 0.8, t));

// hero: month 1 he takes from the jar again and again; month 2 he takes from the envelope of the week
const segs = [
  { t0: 0, t1: 4.6, act: 'proud', x0: HX },
];
for (let k = 0; k < SPENDS1.length; k++) { const s = SPENDS1[k]; if (k % 2) continue;
  segs.push({ t0: s - 0.2, t1: s + 0.15, act: 'take', x0: HX, face: 1, target: [JAR.x - 20, JAR.y - 60] }, { t0: s + 0.15, t1: s + 0.55, act: 'stand', x0: HX, face: 1 }); }
segs.push(
  { t0: GAP[0], t1: GAP[1], act: 'sit', x0: HX, face: 1, cut: true, pose: { lean: 26, head: 34, uaF: 60, faF: 70, uaB: 50, faB: 70 } },
  { t0: GAP[1], t1: 17.4, act: 'stand', x0: HX, face: 1, cut: true },
);
for (const p of PINS) segs.push({ t0: p - 0.3, t1: p + 0.25, act: 'reach', x0: HX + 10, face: 1, target: [ENV_X[PINS.indexOf(p)] - 10, ENV_Y - 10] });
segs.push({ t0: PINS[3] + 0.25, t1: M2[0], act: 'admire', x0: HX + 10, face: 1, pose: { head: -16 } });
for (let w = 0; w < 4; w++) { const t0 = M2[0] + (M2[1] - M2[0] - 0.4) * (w * 7) / 30;
  segs.push({ t0, t1: t0 + 0.5, act: 'reach', x0: HX + 10, face: 1, target: [ENV_X[w] - 15, ENV_Y + 10] }, { t0: t0 + 0.5, t1: t0 + 1.4, act: 'stand', x0: HX + 10, face: 1 }); }
segs.push(
  { t0: BUFT[0], t1: 33.6, act: 'admire', x0: HX + 10, face: 1, pose: { head: -6 } },
  { t0: 33.6, t1: 99, act: 'sit', x0: HX, face: 1, cut: true, pose: { lean: -2, head: -8 } },
);
segs.sort((a, b) => a.t0 - b.t0);
export const HERO = { H: 170, y: FEET, cap: true, segs };
const C = z => 1440 - 440 / z;
export const SHOTS = [
  { id: 'pay',    t0: 0,    cam: [[0, 615, C(1.5), 1.5], [4.6, 615, C(1.55), 1.55]] },
  { id: 'month1', t0: 4.6,  cam: [[4.6, 615, C(1.36), 1.36], [12.4, 615, C(1.4), 1.4]] },
  { id: 'gap',    t0: 12.4, cam: [[12.4, 500, C(1.5), 1.5], [16.8, 500, C(1.6), 1.6]] },
  { id: 'build',  t0: 16.8, cam: [[16.8, 625, 1100, 1.4], [20.3, 625, 1100, 1.42]] },
  { id: 'split',  t0: 20.3, cam: [[20.3, 860, 1110, 1.6], [22.6, 860, 1110, 1.62]] },
  { id: 'month2', t0: 22.6, cam: [[22.6, 615, C(1.36), 1.36], [29.5, 615, C(1.4), 1.4]] },
  { id: 'buffer', t0: 29.5, cam: [[29.5, 850, 1130, 1.8], [33.6, 860, 1150, 1.95]] },
  { id: 'end',    t0: 33.6, cam: [[33.6, 680, C(1.5), 1.5], [40, 640, C(1.3), 1.3]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (let k = 0; k < 10; k++) add(PAY1 + k * 0.13, 'coin', 0.2, 0.28, { pitch: 1 + k * 0.03 });
  add(PAY1 + 1.4, 'chime', 0, 0.4);
  for (const s of SPENDS1) add(s, 'tick', 0.2, 0.3);
  add(GAP[0], 'powerdown', 0, 0.3);
  add(GAP[0] + 0.5, 'clock', 0, 0.3, { dur: 4.0, rate: 0.5 });
  PINS.forEach(p => add(p, 'thud', 0.2, 0.35));
  for (let k = 0; k < 10; k++) add(PAY2 + k * 0.05, 'coin', 0.2, 0.25, { pitch: 1 + k * 0.03 });
  for (let k = 0; k < 4; k++) add(SPLIT[0] + k * (SPLIT[1] - SPLIT[0]) / 4 + 0.3, 'tag', -0.3 + 0.2 * k, 0.4);
  for (let w = 0; w < 4; w++) add(M2[0] + (M2[1] - M2[0] - 0.4) * (w * 7) / 30 + 0.3, 'brush', 0.2, 0.35);
  for (let m = 3; m <= 9; m++) add(BUFT[0] + 0.6 + (m - 2.5) * (BUFT[1] - 0.9 - BUFT[0]) / 8, 'coin', 0.4, 0.3, { pitch: 1 + m * 0.03 });
  add(BUFT[1] - 0.2, 'swell', 0, 0.6, { dur: 2.4 }); add(BUFT[1], 'chime', 0, 0.4);
  add(34.0, 'boom', 0, 0.55);
  return E.sort((a, b) => a.t - b.t);
}
