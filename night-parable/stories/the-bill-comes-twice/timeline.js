// "The Bill Comes Twice" (Glow of Wealth, debt). Pure data shared by story.js and ../../sfx.mjs.
// Shape: one figure against an obstacle. On the couch he taps BUY four times on a card: $450, $0 paid today. A month
// later the first bill slides under the door; he drops it and goes back to the phone. Every month another, bigger bill
// slides in and the pile grows into a wall that blocks the door and its warm light: $450 has become $570 (24% a year).
// He snaps the card and pays the wall down, $95 at a time, until the door opens on gold light.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 36, FEET = 1440, DOOR_X = 900;
export const BUYS = [1.1, 1.9, 2.7, 3.5];                                              // four taps on BUY
export const PRICES = [40, 120, 90, 200];
export const BILLS = [5.7, ...Array.from({ length: 11 }, (_, k) => 11.0 + k * 0.55)];  // one envelope a month
export const OWED = [450, 459, 468, 477, 487, 497, 507, 517, 527, 538, 548, 570];       // balance printed on each bill
export const SNAP = 21.0;
export const PAYS = [22.4, 23.3, 24.2, 25.1, 26.0, 26.9];                               // $95 each = $570
export const OPEN = 27.8;
const SIT_PHONE = { uaF: 28, faF: 104, head: 26, lean: 10 };

export const HERO = { H: 172, y: FEET, cap: true, segs: [
  { t0: 0, t1: 6.2, act: 'sit', x0: 330, face: 1, pose: SIT_PHONE },
  { t0: 6.2, t1: 6.6, act: 'stand', x0: 330, face: 1 },
  { t0: 6.6, t1: 7.9, act: 'walk', x0: 330, x1: 760, face: 1 },
  { t0: 7.9, t1: 8.4, act: 'pick', x0: 760, face: 1 },
  { t0: 8.4, t1: 9.6, act: 'hold', x0: 760, face: 1 },
  { t0: 9.6, t1: 9.9, act: 'stand', x0: 760, face: -1 },
  { t0: 9.9, t1: 11.2, act: 'walk', x0: 760, x1: 330, face: -1 },
  { t0: 11.2, t1: 11.4, act: 'stand', x0: 330, face: 1 },
  { t0: 11.4, t1: 17.4, act: 'sit', x0: 330, face: 1, pose: SIT_PHONE },
  { t0: 17.4, t1: 17.8, act: 'stand', x0: 330, face: 1, cut: true },
  { t0: 17.8, t1: 18.9, act: 'walk', x0: 330, x1: 720, face: 1 },
  { t0: 18.9, t1: 20.4, act: 'look', x0: 720, face: 1, pose: { head: -14 } },
  { t0: 20.4, t1: 21.8, act: 'hold', x0: 720, face: 1, cut: true, pose: { head: 26, uaF: 34, faF: 72, uaB: 30, faB: 76 } },
  ...[0, 1, 2, 3, 4, 5].flatMap(k => [
    { t0: 21.8 + k * 0.9, t1: 22.2 + k * 0.9, act: 'stand', x0: 730, face: 1 },
    { t0: 22.2 + k * 0.9, t1: 22.7 + k * 0.9, act: 'give', x0: 730, face: 1, target: [DOOR_X, 1350 + k * 8] },
  ]),
  { t0: 27.2, t1: 28.6, act: 'proud', x0: 730, face: 1 },
  { t0: 28.6, t1: 29.7, act: 'walk', x0: 730, x1: DOOR_X, face: 1 },
  { t0: 29.7, t1: 99, act: 'proud', x0: DOOR_X, face: 1 },
] };

export const SHOTS = [
  { id: 'buy',    t0: 0,    cam: [[0, 470, 1196, 1.8], [5.2, 480, 1208, 1.9]] },
  { id: 'mail',   t0: 5.2,  cam: [[5.2, 780, 1196, 1.8], [9.6, 770, 1214, 1.95]] },
  { id: 'months', t0: 9.6,  cam: [[9.6, 600, 1057, 1.15], [17.4, 610, 1079, 1.22]] },
  { id: 'wall',   t0: 17.4, cam: [[17.4, 790, 1165, 1.6], [20.4, 805, 1202, 1.85]] },
  { id: 'snap',   t0: 20.4, cam: [[20.4, 740, 1240, 2.2], [21.8, 740, 1253, 2.35]] },
  { id: 'pay',    t0: 21.8, cam: [[21.8, 810, 1173, 1.65], [27.6, 820, 1189, 1.75]] },
  { id: 'door',   t0: 27.6, cam: [[27.6, 840, 1173, 1.65], [31.4, 860, 1126, 1.4]] },
  { id: 'end',    t0: 31.4, cam: [[31.4, 640, 1021, 1.05], [36, 640, 977, 0.95]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  BUYS.forEach((t, i) => { add(t, 'tick', -0.2, 0.5); add(t + 0.12, 'register', 0.1, 0.35 + 0.05 * i); add(t + 0.3, 'thud', 0.2, 0.35); });
  BILLS.forEach((t, i) => add(t, 'unroll', 0.4, i ? 0.18 : 0.3, { dur: 0.4 }));
  add(8.6, 'tag', 0, 0.5); add(9.7, 'thud', 0.3, 0.3);
  add(19.0, 'boom', 0, 0.45);
  add(SNAP, 'snap', 0, 0.4); add(SNAP + 0.05, 'zap', 0, 0.2);
  PAYS.forEach((t, i) => { add(t, 'coin', 0.2, 0.55, { pitch: 1 + i * 0.05 }); add(t + 0.15, 'tink', 0.3, 0.4, { pitch: 1 + i * 0.06 }); });
  add(OPEN, 'door', 0.2, 0.3); add(OPEN + 0.1, 'swell', 0, 0.8, { dur: 3 }); add(OPEN + 0.3, 'chime', 0, 0.45);
  add(31.6, 'boom', 0, 0.6);
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', 0, 0.45);
  return E.sort((a, b) => a.t - b.t);
}
