// "The Loop" (Glow of Wealth, habit loops and impulse spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: one figure against an obstacle (a habit loop). Every night he walks out of his door, along the sidewalk to the
// SNACKS shop, buys a $20 bag, walks back on the near side, throws the packaging in the bin by his door and goes in.
// The walk wears a red loop into the sidewalk. Laps speed up through the month: DAY 30, wallet $0, the bin overflows
// ($600 in packaging). Next night he steps out, looks at the bin, turns round and goes back in: the loop cracks with gold
// sparks and fades. Next month the door stays shut, the jar in his window fills: SAVED $600. Closing: break one loop.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 38, BACK = 1405, FRONT = 1470, DOOR_X = 180, SHOP_X = 960, BIN_X = 420, PRICE = 20;
export const WIN = { x: 120, y: 880, w: 130, h: 160 };           // his window above the door (the jar stands on its sill)

// one lap: out of the door on the far lane, into the shop, back on the near lane with a bag, toss it, back inside
function lap(t, v, segs, laps) {
  const p = 80 / v, L = { buy: 0, toss: 0 };
  segs.push({ t0: t, t1: t + (SHOP_X - DOOR_X) / v, act: 'walk', x0: DOOR_X, x1: SHOP_X, y0: BACK, face: 1, cut: true }); t += (SHOP_X - DOOR_X) / v;
  segs.push({ t0: t, t1: t + 2.2 * p, act: 'off' }); L.buy = t + p; t += 2.2 * p;
  segs.push({ t0: t, t1: t + (SHOP_X - BIN_X - 40) / v, act: 'walk', x0: SHOP_X, x1: BIN_X + 40, y0: FRONT, face: -1, carry: true, bag: true }); t += (SHOP_X - BIN_X - 40) / v;
  segs.push({ t0: t, t1: t + 2.4 * p, act: 'give', x0: BIN_X + 40, y0: FRONT, face: -1, target: [BIN_X, 1300] }); L.toss = t + 0.4 * p; t += 2.4 * p;
  segs.push({ t0: t, t1: t + (BIN_X + 40 - DOOR_X) / v, act: 'walk', x0: BIN_X + 40, x1: DOOR_X, y0: FRONT, face: -1 }); t += (BIN_X + 40 - DOOR_X) / v;
  segs.push({ t0: t, t1: t + p, act: 'off' }); t += p;
  laps.push(L); return t;
}
const segs = [{ t0: 0, t1: 0.3, act: 'off' }], LAPS = [];
let tt = lap(0.3, 200, segs, LAPS);
for (let v = 800; tt < 17.2; v = Math.min(2400, v * 1.4)) tt = lap(Math.max(tt, 10.0), v, segs, LAPS);
export const LOOP_END = tt;                                     // the last montage lap ends here
segs.push({ t0: tt, t1: 19.2, act: 'off' });
export const STOP_X = 320, SNAP = 22.6;
segs.push(
  { t0: 19.2, t1: 20.0, act: 'walk', x0: DOOR_X, x1: STOP_X, y0: BACK, face: 1, cut: true },
  { t0: 20.0, t1: 21.2, act: 'look', x0: STOP_X, y0: BACK, face: 1, pose: { head: 26, lean: 6 } },
  { t0: 21.2, t1: 22.1, act: 'look', x0: STOP_X, y0: BACK, face: 1, pose: { head: -4 } },
  { t0: 22.1, t1: 22.6, act: 'stand', x0: STOP_X, y0: BACK, face: -1 },
  { t0: 22.6, t1: 23.5, act: 'walk', x0: STOP_X, x1: DOOR_X, y0: BACK, face: -1 },
  { t0: 23.5, t1: 31.4, act: 'off' },
  { t0: 31.4, t1: 33.8, act: 'walk', x0: DOOR_X, x1: 580, y0: BACK, face: 1, cut: true },
  { t0: 33.8, t1: 34.4, act: 'stand', x0: 580, y0: BACK, face: -1 },
  { t0: 34.4, t1: 99, act: 'admire', x0: 580, y0: BACK, face: -1, pose: { head: -20 } },
);
export const HERO = { H: 162, y: BACK, cap: true, segs };
export { LAPS };
export const MONTH2 = [24.2, 31.0];
export const SAVES = Array.from({ length: 10 }, (_, k) => +(MONTH2[0] + 0.5 + k * 0.62).toFixed(2));   // a coin into the jar every 3 days
// money: the wallet drops $20 per day over days 1..30 (lap 1 is day 1, the montage covers days 2..30)
export function dayAt(t) {
  if (t < 10.0) return 1;
  if (t < LOOP_END) return Math.min(30, 2 + Math.floor(28 * (t - 10.0) / (LOOP_END - 10.0)));
  return 30;
}
export const walletAt = t => 600 - PRICE * (t < LAPS[0].buy ? 0 : dayAt(t));
export const bagsAt = t => LAPS.filter(l => t >= l.toss + 0.45).length;
export const savedAt = t => 60 * SAVES.filter(s => t >= s + 0.4).length;
const C = z => 1440 - 440 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,    cam: [[0, 560, C(0.82), 0.82], [2.6, 560, C(0.86), 0.86]] },
  { id: 'shop',   t0: 2.6,  cam: [[2.6, 860, C(1.45), 1.45], [6.0, 880, C(1.52), 1.52]] },
  { id: 'bin',    t0: 6.0,  cam: [[6.0, 400, C(1.45), 1.45], [10.0, 390, C(1.52), 1.52]] },
  { id: 'loop',   t0: 10.0, cam: [[10.0, 570, C(0.8), 0.8], [19.0, 570, C(0.86), 0.86]] },
  { id: 'stop',   t0: 19.0, cam: [[19.0, 380, C(1.5), 1.5], [22.1, 380, C(1.62), 1.62]] },
  { id: 'break',  t0: 22.1, cam: [[22.1, 420, C(1.2), 1.2], [24.2, 420, C(1.14), 1.14]] },
  { id: 'month2', t0: 24.2, cam: [[24.2, 560, C(0.82), 0.82], [27.6, 560, C(0.84), 0.84]] },
  { id: 'jar',    t0: 27.6, cam: [[27.6, 230, 1040, 2.2], [31.2, 230, 1040, 2.35]] },
  { id: 'end',    t0: 31.2, cam: [[31.2, 480, C(1.1), 1.1], [38, 520, C(0.9), 0.9]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') { const st = walkSteps(HERO, s), fast = (s.t1 - s.t0) < 1.2;
    st.forEach((t, i) => { if (!fast || i % 2 === 0) add(t, 'step', (s.x0 + s.x1) / 1080 - 1, fast ? 0.25 : 0.4); }); }
  LAPS.forEach((l, i) => { add(l.buy, 'register', 0.6, i ? 0.3 : 0.5); add(l.toss + 0.4, 'thud', -0.4, i ? 0.3 : 0.45); });
  add(0.3, 'door', -0.6, 0.35); add(1.0, 'tag', 0, 0.4);
  add(10.0, 'tick', 0, 0.3);
  add(19.2, 'door', -0.4, 0.35); add(20.3, 'tag', -0.2, 0.45);
  add(SNAP, 'snap', -0.2, 0.2); add(SNAP + 0.05, 'swell', 0, 0.6, { dur: 2.4 });
  for (const s of SAVES) add(s + 0.4, 'coin', -0.4, 0.3);
  add(30.6, 'chime', 0, 0.4);
  add(33.8, 'boom', 0, 0.6);
  return E.sort((a, b) => a.t - b.t);
}
