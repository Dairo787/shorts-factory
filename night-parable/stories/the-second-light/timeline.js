// "The Second Light" (Glow of Wealth, income). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a system being built. One wall lamp is his JOB ($3,000 a month); the second lamp (SIDE) is dark. Every night
// from 6 PM to 10 PM he works at the kitchen table: stock fills the shelf, an OPEN sign lights, the first sales come in
// month 4 and each sale is a coin that flies from the laptop into the second lamp. Year 2: both lamps burn equally.
// Then he falls asleep at the table and the sales keep coming. Closing: one income is one light, build a second.
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 36, FEET = 1440, JOB_X = 420, SIDE_X = 780, LAMP_Y = 1040;
export const OPEN_SIGN = 10.4;
export const STOCK = Array.from({ length: 8 }, (_, k) => 9.6 + k * 0.75);           // boxes appear on the shelf
const sales = [];
for (let t = 11.0, d = 0.8; t < 16.0; t += d, d = Math.max(0.42, d * 0.9)) sales.push(+t.toFixed(2));
for (let t = 16.3; t < 20.6; t += 0.32) sales.push(+t.toFixed(2));
for (let t = 21.6; t < 26.8; t += 0.55) sales.push(+t.toFixed(2));
export const SALES = sales;
const MONTHLY = [0, 0, 0, 40, 90, 160, 250, 380, 520, 700, 900, 1200];
// SIDE income per month shown on the second lamp
export function sideAt(t) {
  if (t < 9.1) return 0;
  if (t < 16.0) return MONTHLY[Math.min(11, Math.round(lerp(0, 11, ss(9.2, 15.6, t))))];
  return Math.round(lerp(1200, 3000, ss(16.3, 19.5, t)) / 10) * 10;
}
const SIT = { thF: 85, rF: -85, thB: 80, rB: -80, sit: 0.27 };
export const HERO = { H: 172, y: FEET, cap: true, segs: [
  { t0: 0, t1: 2.9, act: 'walk', x0: 90, x1: 470, face: 1 },
  { t0: 2.9, t1: 3.4, act: 'stand', x0: 470, face: 1 },
  { t0: 3.4, t1: 21.0, act: 'write', x0: 470, face: 1, pose: SIT },
  { t0: 21.0, t1: 27.0, act: 'sit', x0: 470, face: 1, cut: true, pose: { ...SIT, lean: 60, head: 22, uaF: 72, faF: 82, uaB: 66, faB: 86 } },
  { t0: 27.0, t1: 27.6, act: 'sit', x0: 470, face: 1, cut: true, pose: { ...SIT, lean: 4, head: -10 } },
  { t0: 27.6, t1: 28.2, act: 'stand', x0: 450, face: 1 },
  { t0: 28.2, t1: 31.2, act: 'admire', x0: 450, face: 1, pose: { head: -22 } },
  { t0: 31.2, t1: 99, act: 'proud', x0: 450, face: 1 },
] };
const C = z => 1440 - 440 / z;                       // keeps the floor near screen y 1400
export const SHOTS = [
  { id: 'home',   t0: 0,    cam: [[0, 470, C(1.2), 1.2], [4.6, 480, C(1.28), 1.28]] },
  { id: 'start',  t0: 4.6,  cam: [[4.6, 560, C(1.9), 1.9], [9.0, 570, C(2.05), 2.05]] },
  { id: 'months', t0: 9.0,  cam: [[9.0, 640, C(1.3), 1.3], [16.0, 640, C(1.38), 1.38]] },
  { id: 'year2',  t0: 16.0, cam: [[16.0, 610, C(1.55), 1.55], [21.0, 610, C(1.65), 1.65]] },
  { id: 'sleep',  t0: 21.0, cam: [[21.0, 600, C(1.75), 1.75], [27.0, 600, C(1.9), 1.9]] },
  { id: 'wake',   t0: 27.0, cam: [[27.0, 600, C(1.6), 1.6], [31.2, 600, C(1.5), 1.5]] },
  { id: 'end',    t0: 31.2, cam: [[31.2, 600, C(1.1), 1.1], [36, 600, C(0.95), 0.95]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  add(0.2, 'door', -0.5, 0.4);
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', -0.2, 0.45);
  add(1.4, 'tag', -0.2, 0.5); add(2.6, 'tag', 0.3, 0.4);
  add(4.6, 'clock', 0, 0.35, { dur: 4.4, rate: 0.1 });
  for (let t = 4.8; t < 8.8; t += 0.17 + 0.08 * Math.sin(t * 7)) add(t, 'tick', 0, 0.25);
  for (const t of STOCK) add(t, 'thud', 0.4, 0.3);
  add(OPEN_SIGN, 'hum', 0, 0.35, { dur: 1.5 }); add(OPEN_SIGN, 'switch', 0, 0.5);
  SALES.forEach((t, i) => { add(t, 'ping', 0, 0.22); add(t + 0.5, 'coin', 0.3, 0.3, { pitch: 1 + (i % 5) * 0.04 }); });
  add(19.6, 'swell', 0, 0.7, { dur: 2.5 }); add(19.7, 'chime', 0, 0.45);
  add(28.4, 'swell', 0, 0.6, { dur: 2.5 });
  add(31.4, 'boom', 0, 0.6);
  return E.sort((a, b) => a.t - b.t);
}
