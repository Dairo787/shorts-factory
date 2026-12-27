// "The Receipt Drawer" (Glow of Wealth, tracking spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: an abstract idea made physical (money you do not track is money you cannot see). A small room at night: a
// dresser with a top drawer, a table and a chair. Payday, BANK $2,000. Every receipt goes into the drawer unread. Day 1
// to 30 the receipts fly in, the drawer bulges and will not close, the bank drops to $0. Day 30: where did it go? He
// yanks the drawer out (the turn), the receipts burst into the air. At the table he sorts them into three stacks: FOOD
// $500, BILLS $600, ORDERS $900 (= $2,000): the tallest stack is the leak. Next months he sorts every receipt the same
// night, ORDERS drops to $400 and $500 a month flies into a jar on the dresser: month 6, SAVED $3,000.
// Closing: SEE IT. KEEP IT.
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 37, FEET = 1440;
export const DOOR_X = 110, LAMP = [640, 760];
export const DRESSER = { x0: 290, x1: 550, top: 1170 }, DRAWER = { x0: 312, x1: 528, y0: 1190, y1: 1252 };
export const TABLE = { x0: 660, x1: 1060, y: 1250 }, CHAIR = 610, HEAP = 712;
export const STACKS = [{ name: 'FOOD', x: 800, amt: 500 }, { name: 'BILLS', x: 900, amt: 600 }, { name: 'ORDERS', x: 1000, amt: 900, after: 400 }];
export const JAR = [470, DRESSER.top];

// the month: 24 receipts fly into the drawer between IN0 and IN1
export const IN0 = 6.8, IN1 = 13.6, NREC = 24;
export const RECEIPTS = Array.from({ length: NREC }, (_, k) => +(IN0 + k * (IN1 - IN0) / (NREC - 1)).toFixed(2));
export const PRICES = [[1, 'TAXI $24'], [5, 'SHOES $90'], [9, 'ORDER $45'], [13, 'GAME $60'], [17, 'ORDER $38'], [21, 'DRINKS $52']];
export const FIRST = 5.0;                                       // the first receipt goes in (drawer shot)
export const inDrawer = t => t >= SORT0 ? 0 : (t < FIRST + 0.35 ? 0 : 1) + RECEIPTS.filter(r => t >= r + 0.35).length;
export const dayAt = t => (t < IN0 ? 1 : Math.round(lerp(1, 30, ss(IN0, IN1 + 0.2, t))));
export const bankAt = t => (t < FIRST + 0.35 ? 2000 : Math.max(0, Math.round((2000 - 2000 * dayAt(t) / 30) / 10) * 10));
export const TURN = 17.0, SORT0 = 19.0, SORT1 = 22.6, LEAK = 22.8, MONTHS = [26.0, 31.8], END = 32.4;
// sorting: 36 slips go from the heap to the stacks, 12 each, interleaved
export const SORTS = Array.from({ length: 36 }, (_, k) => ({ t: +(SORT0 + 0.5 + k * (SORT1 - SORT0 - 0.6) / 35).toFixed(2), s: [2, 0, 1, 2, 1, 2, 0, 2, 1][k % 9] }));
export function stackAmt(i, t) {
  if (t < SORT0) return 0;
  const S = STACKS[i];
  if (t >= MONTHS[0] + 0.4) return S.after ?? S.amt;
  const mine = SORTS.filter(o => o.s === i), done = mine.filter(o => t >= o.t + 0.4).length;
  return Math.round(S.amt * done / mine.length / 10) * 10;
}
export const monthAt = t => (t < MONTHS[0] ? 0 : Math.round(lerp(1, 6, ss(MONTHS[0] + 0.3, MONTHS[1] - 0.3, t))));
export const SAVES = Array.from({ length: 6 }, (_, k) => +(MONTHS[0] + 0.8 + k * (MONTHS[1] - MONTHS[0] - 1.2) / 5).toFixed(2));
export const savedAt = t => 500 * SAVES.filter(s => t >= s + 0.5).length;

export const HERO = { H: 230, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.4, act: 'off' },
  { t0: 0.4, t1: 2.6, act: 'walk', x0: DOOR_X, x1: 640, face: 1 },
  { t0: 2.6, t1: 3.8, act: 'stand', x0: 640, face: -1 },
  { t0: 3.8, t1: 4.5, act: 'stand', x0: 640, face: -1, cut: true },
  { t0: 4.5, t1: 5.8, act: 'give', x0: 640, face: -1, target: [430, 1200] },
  { t0: 5.8, t1: 6.6, act: 'stand', x0: 640, face: -1 },
  { t0: 6.6, t1: 14.0, act: 'give', x0: 640, face: -1, target: [430, 1205], cut: true },
  { t0: 14.0, t1: 15.4, act: 'look', x0: 640, face: -1, pose: { head: 16 }, cut: true },
  { t0: 15.4, t1: 16.5, act: 'slump', x0: 640, face: -1 },
  { t0: 16.5, t1: 17.0, act: 'take', x0: 640, face: -1, target: [520, 1228] },
  { t0: 17.0, t1: 19.0, act: 'hold', x0: 660, face: -1, pose: { lean: -12, head: -14, uaF: 70, faF: 10 } },
  { t0: 19.0, t1: 26.0, act: 'drop', x0: CHAIR, face: 1, cut: true },
  { t0: 26.0, t1: 32.2, act: 'drop', x0: CHAIR, face: 1, cut: true },
  { t0: 32.2, t1: 33.0, act: 'stand', x0: CHAIR + 10, face: -1, cut: true },
  { t0: 33.0, t1: 99, act: 'admire', x0: CHAIR + 10, face: -1, pose: { head: -10 } },
] };

const C = z => FEET - 540 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,      cam: [[0, 430, C(1.3), 1.3], [3.8, 450, C(1.36), 1.36]] },
  { id: 'drawer', t0: 3.8,    cam: [[3.8, 500, 1150, 1.9], [6.6, 490, 1150, 2.0]] },
  { id: 'month',  t0: 6.6,    cam: [[6.6, 520, C(1.35), 1.35], [14.0, 520, C(1.45), 1.45]] },
  { id: 'empty',  t0: 14.0,   cam: [[14.0, 520, 1170, 1.75], [TURN, 530, 1160, 1.85], [SORT0, 560, 1130, 1.6]] },
  { id: 'sort',   t0: SORT0,  cam: [[SORT0, 860, C(1.65), 1.65], [MONTHS[0], 870, C(1.75), 1.75]] },
  { id: 'months', t0: MONTHS[0], cam: [[MONTHS[0], 760, C(1.38), 1.38], [32.2, 760, C(1.44), 1.44]] },
  { id: 'end',    t0: 32.2,   cam: [[32.2, 730, C(1.45), 1.45], [DUR, 730, C(1.3), 1.3]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', (s.x0 - 540) / 700, 0.3);
  add(0.4, 'door', -0.6, 0.2); add(1.6, 'tag', 0, 0.2); add(FIRST, 'brush', -0.2, 0.05);
  RECEIPTS.forEach((r, i) => { if (i % 2 === 0) add(r + 0.3, 'brush', -0.2, 0.05); });
  for (const [i] of PRICES) add(RECEIPTS[i] + 0.3, 'tag', 0, 0.14);
  add(15.4, 'thud', -0.2, 0.15); add(TURN, 'unroll', -0.1, 0.05); add(TURN + 0.05, 'swell', 0, 0.2, { dur: 2.0 });
  SORTS.forEach((o, i) => { if (i % 3 === 0) add(o.t + 0.35, 'brush', 0.3, 0.05); });
  add(LEAK, 'chime', 0.4, 0.16);
  SAVES.forEach((s, i) => add(s + 0.5, 'coin', -0.2, 0.16, { pitch: 1 + i * 0.05 }));
  add(END + 0.2, 'boom', 0, 0.14);
  return E.sort((a, b) => a.t - b.t);
}
