// "The Lunch Box" (Glow of Wealth, everyday spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. A warehouse on night shift: two co-workers come out for the
// MIDNIGHT BREAK and sit on the same bench under a street lamp; a food truck with a red LUNCH $15 neon waits on the right.
// The one with the cap opens a lunch box he packed at home ($3, warm gold light). The other walks to the truck every
// night ($15). SHIFT 1 to 250: a heap of empty takeout bags grows by the bench while a jar on the other side fills with
// the $12 a night he keeps: ONE YEAR, SPENT $3,750 vs $750, SAVED $3,000. YEAR 1 to 5: SAVED $15,000 vs a heap of bags
// (SPENT $18,750). The friend looks at his heap, then at the jar. Next night both come out with a lunch box.
// Closing: PACK YOUR LUNCH. PAY YOURSELF.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 33, FEET = 1440, H = 250;
export const DOOR_X = 230, A_X = 470, B_X = 640, TRUCK_X = 900, WIN_X = 860, JAR_X = 340, PILE_X = 760;
export const OPEN = 3.0, BUY = [3.3, 6.2], PACKS = 6.3, SHIFTS = [9.0, 15.0], YEAR1 = 15.0, YEARS = [19.0, 24.6];
export const LOOK = 24.8, NEXT = 27.0, BOXES = 29.0, END = 29.6;
export const LUNCH = 15, PACKED = 3, N = 250;
export const money = n => '$' + Math.round(n).toLocaleString('en-US');

// shifts and years as functions of time
export const shiftAt = t => Math.max(1, Math.round(1 + (N - 1) * Math.pow(Math.min(1, Math.max(0, (t - SHIFTS[0] - 0.2) / (SHIFTS[1] - SHIFTS[0] - 0.8))), 1.6)));
export const yearAt = t => Math.max(1, Math.min(5, Math.round(1 + 4 * Math.min(1, Math.max(0, (t - YEARS[0] - 0.3) / (YEARS[1] - YEARS[0] - 0.9))))));
export const nShifts = t => (t < BUY[1] - 1.2 ? 0 : t < SHIFTS[0] ? 1 : t < SHIFTS[1] ? shiftAt(t) : t < YEARS[0] ? N : N * yearAt(t));
export const spentB = t => LUNCH * nShifts(t), spentA = t => PACKED * nShifts(t);
export const savedA = t => (LUNCH - PACKED) * nShifts(t);
// bag pops during the montage (every pop = more bags)
export const POPS = Array.from({ length: 16 }, (_, i) => +(SHIFTS[0] + 0.3 + i * 0.34).toFixed(2));

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const walk = (t0, t1, x0, x1, x = {}) => ({ t0, t1, act: 'walk', x0, x1, face: x1 > x0 ? 1 : -1, ...x });
const EAT = { uaF: 40, faF: 110, head: 14, lean: 8 };
export const HERO = { H, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  walk(0.3, 2.3, DOOR_X, A_X, { carry: true }),
  seg(2.3, OPEN, 'sit', A_X, 1, { box: 'carry' }),
  seg(OPEN, YEARS[1], 'sit', A_X, 1, { pose: EAT, ph: 0 }),
  seg(YEARS[1], NEXT, 'sit', A_X, 1),
  { t0: NEXT, t1: NEXT + 0.2, act: 'off' },
  walk(NEXT + 0.2, 28.6, DOOR_X, A_X, { carry: true, cut: true }),
  seg(28.6, 99, 'sit', A_X, 1, { pose: EAT }),
] };
export const FRIEND = { H, y: FEET, segs: [
  { t0: 0, t1: 0.55, act: 'off' },
  walk(0.55, 2.55, DOOR_X, B_X),
  seg(2.55, BUY[0], 'sit', B_X, 1, { ph: 1 }),
  walk(BUY[0], 4.3, B_X, WIN_X),
  seg(4.3, 5.1, 'take', WIN_X, 1, { target: [WIN_X + 40, 1240] }),
  walk(5.1, BUY[1], WIN_X, B_X, { bag: true }),
  seg(BUY[1], YEARS[1], 'sit', B_X, -1, { pose: EAT, ph: 1, bag: true }),
  seg(YEARS[1], LOOK, 'sit', B_X, -1, { ph: 1 }),
  seg(LOOK, 25.1, 'stand', B_X + 10, 1),
  seg(25.1, 25.9, 'look', B_X + 10, 1, { pose: { head: 26, lean: 6 } }),
  seg(25.9, NEXT, 'look', B_X + 10, -1, { pose: { head: 4 } }),
  { t0: NEXT, t1: NEXT + 0.45, act: 'off' },
  walk(NEXT + 0.45, 28.85, DOOR_X, B_X, { carry: true, cut: true }),
  seg(28.85, 99, 'sit', B_X, -1, { pose: EAT, ph: 1 }),
] };

const C = z => FEET + 70 - 640 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,        cam: [[0, 540, C(1.18), 1.18], [BUY[1], 545, C(1.22), 1.22]] },
  { id: 'packs',  t0: PACKS,    cam: [[PACKS, 560, C(1.45), 1.45], [SHIFTS[0], 560, C(1.5), 1.5]] },
  { id: 'shifts', t0: SHIFTS[0], cam: [[SHIFTS[0], 550, C(1.25), 1.25], [SHIFTS[1], 550, C(1.3), 1.3]] },
  { id: 'year',   t0: YEAR1,    cam: [[YEAR1, 565, C(1.4), 1.4], [YEARS[0], 565, C(1.45), 1.45]] },
  { id: 'years',  t0: YEARS[0], cam: [[YEARS[0], 560, C(1.2), 1.2], [YEARS[1], 560, C(1.22), 1.22]] },
  { id: 'look',   t0: YEARS[1], cam: [[YEARS[1], 600, C(1.4), 1.4], [NEXT, 610, C(1.46), 1.46]] },
  { id: 'next',   t0: NEXT,     cam: [[NEXT, 545, C(1.2), 1.2], [DUR, 550, C(1.28), 1.28]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.45, ...x });
  add(0, 'room', 0, 0.25, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const c of [HERO, FRIEND]) for (const s of c.segs) if (s.act === 'walk') walkSteps(c, s).forEach(t => add(t, 'step', 0, 0.16));
  add(0.2, 'door', -0.6, 0.1); add(NEXT + 0.1, 'door', -0.6, 0.1);
  add(OPEN, 'clink', -0.2, 0.12); add(OPEN + 0.05, 'swell', 0, 0.1, { dur: 1.0 });
  add(4.7, 'register', 0.6, 0.08); add(5.0, 'brush', 0.6, 0.08, { dur: 0.2 });
  POPS.forEach((p, i) => { add(p, 'brush', 0.4, 0.06, { dur: 0.15 }); if (i % 2) add(p + 0.1, 'coin', -0.4, 0.06); });
  add(YEAR1 + 0.3, 'chime', -0.3, 0.12);
  add(BOXES, 'clink', 0, 0.12); add(BOXES + 0.05, 'swell', 0, 0.12, { dur: 1.2 });
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
