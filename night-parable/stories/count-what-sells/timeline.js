// "Count What Sells" (Glow of Wealth, inventory). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a hard decision. A small clothes shop at night: a rack of shiny purple JACKETS $200 (his favourite) on the
// left, a wall shelf of folded TEES $20 in the middle, the counter on the right. Month 1 the tees sell out (one customer
// leaves with nothing) while nobody buys a jacket. Months 2 to 6 he orders the same again: the tees sell out every month,
// jacket boxes pile up under the rack (58 JACKETS, $5,800 IN BOXES). He counts by hand: JACKETS 60 IN, 2 SOLD; TEES 180
// IN, 180 SOLD. The next order form: JACKETS x10, TEES x30. He looks back at his favourite, then crosses the jackets out
// and writes TEES x100 (gold flash, the beat drop). Sale: the jackets go at $60 (+$3,480 BACK). Month 1 to 6 the tees
// keep selling: SALES $2,000/MO, $0 STUCK. Closing: COUNT WHAT SELLS. STOP WHAT SITS.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 34, FEET = 1440, H = 300;
export const DOOR_X = 100, RACK_X = 350, TEE_X = 700, DESK_X = 830;
export const MONTH1 = 3.0, SOLDOUT = 6.3, MONTHS = [8.4, 12.0], COUNT = 12.0, ORDER = 15.6, DROP = 17.4, TEES100 = 17.9;
export const SALE = 18.6, NEW = [22.0, 27.6], FINAL = 27.6, END = 30.0;
export const money = n => '$' + n.toLocaleString('en-US');
export const MONTH_T = [0, 1, 2, 3, 4].map(k => +(MONTHS[0] + k * 0.72).toFixed(2));   // months 2 to 6 start
export const monthAt = t => (t < MONTHS[0] ? 1 : t < MONTHS[1] ? 2 + MONTH_T.filter(m => t >= m).length - 1 : Math.min(6, Math.max(1, Math.round(1 + 5 * (t - NEW[0] - 0.2) / (NEW[1] - NEW[0] - 0.6)))));

// tee stock: number of folded stacks on the shelf (0 to 9)
export const TAKE1 = [];   // filled below from the month-1 customers
export function teeStock(t) {
  if (t < MONTH1) return 9;
  if (t < MONTHS[0]) { const n = TAKE1.filter(x => t >= x).length; return t >= SOLDOUT ? 0 : Math.max(1, 9 - 2 * n); }
  if (t < MONTHS[1]) { const u = ((t - MONTHS[0]) % 0.72) / 0.72; return u < 0.12 ? 9 : Math.max(0, Math.round(9 * (1 - (u - 0.12) / 0.5))); }
  if (t < SALE + 0.6) return 0;
  if (t < NEW[0]) return 9;
  return 7 + Math.round(2 * Math.abs(Math.sin(t * 3)));
}
// jacket boxes piled under the rack: one per month 2 to 6, gone one by one in the sale
export const SALE_GONE = [19.4, 19.9, 20.4, 20.9, 21.4];
export const boxesAt = t => (t < SALE ? MONTH_T.filter(m => t >= m + 0.15).length : 5 - SALE_GONE.filter(s => t >= s).length);
export const jacketsOnRack = t => (t < SALE ? 5 : Math.max(0, 5 - [19.3, 19.95, 20.6].filter(s => t >= s).length - (t >= 21.4 ? 2 : 0)));

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const walk = (t0, t1, x0, x1, x = {}) => ({ t0, t1, act: 'walk', x0, x1, face: x1 > x0 ? 1 : -1, ...x });
const TEE_TARGET = [TEE_X + 20, 1120], RACK_TARGET = [RACK_X, 1080];
// a customer: door -> spot, take (or not), back out; got = what they carry out ('tee', 'jacket', null)
function customer(tIn, x, wIn, stay, wOut, act, got, look) {
  const segs = [{ t0: 0, t1: tIn, act: 'off' }];
  let t = tIn;
  if (look) { segs.push(walk(t, t + 0.6, DOOR_X, RACK_X), seg(t + 0.6, t + 1.2, 'look', RACK_X, 1, { pose: { head: -16 } })); t += 1.2; segs.push(walk(t, t + wIn, RACK_X, x)); }
  else segs.push(walk(t, t + wIn, DOOR_X, x));
  t += wIn;
  const target = x === RACK_X ? RACK_TARGET : TEE_TARGET;
  segs.push(seg(t, t + stay, act, x, 1, act === 'take' ? { target } : {}));
  t += stay;
  segs.push(walk(t, t + wOut, x, DOOR_X, { got }), { t0: t + wOut, t1: 99, act: 'off' });
  return { H, y: FEET, segs, takeAt: act === 'take' ? t - stay * 0.4 : null };
}
const m1 = [customer(3.1, TEE_X, 1.2, 0.45, 1.2, 'take', 'tee'), customer(3.7, TEE_X, 0.7, 0.45, 1.2, 'take', 'tee', true),
  customer(4.5, TEE_X, 1.0, 0.45, 1.1, 'take', 'tee'), customer(5.1, TEE_X, 0.9, 0.45, 1.1, 'take', 'tee'),
  customer(6.4, TEE_X, 1.0, 0.7, 1.0, 'slump', null)];
m1.slice(0, 4).forEach(c => TAKE1.push(c.takeAt));
const mm = [8.5, 9.25, 10.0, 10.75].map(t => customer(t, TEE_X, 0.5, 0.3, 0.5, 'take', 'tee'));
const sale = [18.75, 19.4, 20.05].map(t => customer(t, RACK_X, 0.4, 0.4, 0.5, 'take', 'jacket'));
const nw = [22.2, 23.1, 24.0, 24.9, 25.8, 26.7].map(t => customer(t, TEE_X, 0.5, 0.3, 0.5, 'take', 'tee'));
export const CUSTOMERS = [...m1, ...mm, ...sale, ...nw];

export const HERO = { H, y: FEET, cap: true, segs: [
  seg(0, MONTH1, 'proud', DESK_X, -1),
  seg(MONTH1, COUNT, 'wait', DESK_X, -1),
  walk(COUNT, COUNT + 1.0, DESK_X, 540),
  seg(COUNT + 1.0, 13.9, 'kneel', 540, -1),
  walk(13.9, 14.3, 540, 610),
  seg(14.3, 15.0, 'look', 610, 1, { pose: { head: -14 } }),
  walk(15.0, ORDER, 610, DESK_X),
  seg(ORDER, 16.3, 'write', DESK_X, 1),
  seg(16.3, 17.0, 'look', DESK_X - 5, -1, { pose: { head: -6 } }),
  seg(17.0, 18.4, 'write', DESK_X, 1),
  seg(18.4, NEW[0], 'stand', DESK_X, -1),
  seg(NEW[0], FINAL, 'wait', DESK_X, -1),
  seg(FINAL, 99, 'proud', DESK_X, -1),
] };

export const SHOTS = [
  { id: 'shop', t0: 0, cam: [[0, 540, 1010, 1.0], [COUNT, 545, 1005, 1.02]] },
  { id: 'count', t0: COUNT, cam: [[COUNT, 520, 1120, 1.25], [ORDER, 525, 1115, 1.3]] },
  { id: 'order', t0: ORDER, cam: [[ORDER, 540, 1010, 1.0], [SALE, 545, 1005, 1.02]] },
  { id: 'after', t0: SALE, cam: [[SALE, 540, 1010, 1.0], [FINAL, 545, 1005, 1.02], [DUR, 545, 1020, 1.06]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.42, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', 0.3, 0.18));
  CUSTOMERS.forEach(c => { add(c.segs[1].t0, 'ping', -0.7, 0.06); if (c.takeAt) add(c.takeAt, 'brush', 0.1, 0.08, { dur: 0.2 }); });
  MONTH_T.forEach(t => add(t + 0.15, 'thud', -0.3, 0.12));
  add(13.4, 'scribble', -0.1, 0.1, { dur: 0.6 }); add(14.6, 'scribble', 0.2, 0.1, { dur: 0.6 });
  add(DROP, 'scribble', 0.4, 0.14, { dur: 0.4 }); add(DROP + 0.05, 'swell', 0, 0.16, { dur: 1.4 }); add(TEES100, 'tink', 0.4, 0.14);
  SALE_GONE.forEach(t => add(t, 'register', -0.4, 0.07));
  add(FINAL, 'chime', 0.3, 0.15); add(FINAL + 0.2, 'coin', 0.4, 0.12);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
