// "The Tax Envelope" (Glow of Wealth, tax discipline). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time (the same year lived twice). One room at night: front door with a mail slot, a
// 12-month calendar strip on the wall. He works for himself: every month a payment envelope (+$3,000) drops through the
// slot. Year 1: every payment turns into a purchase (TV, boxes, bags) and the pile grows (SPENT $36,000). April: a red
// envelope, TAX DUE $9,000, BANK $0; the room goes cold and he sells it all, item by item out of the door. Year 2: he
// pins a gold TAX envelope on the wall (the turn); every payment, $750 (a quarter) goes into it first: TAX $9,000. April
// again: the red envelope comes, he pays it from the gold envelope: PAID, the room stays warm.
// Closing: SAVE THE TAX BEFORE YOU SPEND.
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 37, FEET = 1440, H = 250;
export const DOOR = 130, SLOT = [130, 1300], LAMP = [600, 860], ENV = [500, 1095];
export const CAL = { x0: 120, y: 890, w: 46 };                 // 12 boxes, J..D
export const ITEMS = [['tv', 770, 1440, 150, 96, '#3a3f4a'], ['box', 890, 1440, 80, 62, '#8a5a3a'], ['bag', 985, 1440, 64, 78, '#b84a5a'], ['box', 1070, 1440, 70, 90, '#6a5a8a'],
  ['bag', 690, 1440, 56, 66, '#4a6ab8'], ['box', 770, 1344, 110, 54, '#9a6a40'], ['box', 890, 1378, 66, 44, '#5a7a5a'], ['bag', 990, 1362, 54, 62, '#c8a050'],
  ['box', 1070, 1350, 60, 50, '#7a4a3a'], ['box', 780, 1290, 80, 46, '#4a5a7a'], ['bag', 880, 1334, 50, 56, '#a85a8a'], ['box', 1000, 1300, 70, 40, '#8a7a50']];
export const PAY0 = 1.0, Y1 = [3.8, 10.8], APRIL = 11.0, RED1 = 11.4, PICK1 = 12.6, SELL = [14.4, 16.2];
export const TURN = 17.1, HITS = [16.85, 17.1], Y2 = [19.2, 27.6], APRIL2 = 28.0, RED2 = 28.4, TAKE = 29.0, PAID = 30.6, END = 32.6;
export const M1 = Array.from({ length: 12 }, (_, k) => Y1[0] + k * (Y1[1] - Y1[0]) / 12);   // month k payment arrives (year 1)
export const M2 = Array.from({ length: 12 }, (_, k) => Y2[0] + k * (Y2[1] - Y2[0]) / 12);   // year 2
export const SOLD = ITEMS.map((_, k) => SELL[0] + (11 - k) * (SELL[1] - SELL[0]) / 12);       // last bought, first sold
export const money = n => '$' + n.toLocaleString('en-US');
export const boughtN = t => M1.filter(m => t >= m + 0.5).length;
export const taxN = t => M2.filter(m => t >= m + 0.55).length;
export const monthLit = t => (t < APRIL ? boughtN(t) : t < TURN ? 4 : t < Y2[0] ? 0 : t < APRIL2 ? taxN(t) : 4);

export const HERO = { H, y: FEET, cap: true, segs: [
  { t0: 0, t1: PAY0, act: 'look', x0: 330, face: -1 },
  { t0: PAY0, t1: 1.9, act: 'take', x0: 330, face: -1, target: [230, 1250] },
  { t0: 1.9, t1: Y1[0] - 0.2, act: 'proud', x0: 330, face: 1 },
  { t0: Y1[0] - 0.2, t1: APRIL, act: 'admire', x0: 400, face: 1 },
  { t0: APRIL, t1: 12.0, act: 'look', x0: 420, face: -1, cut: true },
  { t0: 12.0, t1: 12.5, act: 'walk', x0: 420, x1: 300, face: -1 },
  { t0: 12.5, t1: 13.0, act: 'pick', x0: 300, face: -1, target: [225, 1425] },
  { t0: 13.0, t1: 14.3, act: 'hold', x0: 300, face: -1 },
  { t0: 14.3, t1: 16.5, act: 'slump', x0: 360, face: 1 },
  { t0: 16.5, t1: 17.6, act: 'hammer', x0: 425, face: 1, cut: true, hits: HITS },
  { t0: 17.6, t1: Y2[0] - 0.2, act: 'proud', x0: 425, face: 1 },
  ...M2.flatMap(m => [{ t0: m - 0.05, t1: m + 0.3, act: 'look', x0: 400, face: 1 }, { t0: m + 0.3, t1: m + 0.65, act: 'give', x0: 400, face: 1, target: [ENV[0], ENV[1] + 10] }]),
  { t0: Y2[1] + 0.05, t1: TAKE - 0.1, act: 'look', x0: 430, face: -1, cut: true },
  { t0: TAKE - 0.1, t1: TAKE + 0.4, act: 'take', x0: 430, face: 1, target: ENV },
  { t0: TAKE + 0.4, t1: 30.0, act: 'walk', x0: 430, x1: 300, face: -1, carry: true },
  { t0: 30.0, t1: 31.0, act: 'give', x0: 300, face: -1, target: [225, 1400] },
  { t0: 31.0, t1: 99, act: 'proud', x0: 300, face: 1 },
] };
// the first segment of year 2 starts at Y2[0]-0.2 with 'proud'; make sure the montage starts cleanly
HERO.segs.find(s => s.t0 === M2[0] - 0.05).t0 = Y2[0] - 0.2;

const C = z => FEET + 40 - 560 / z;
export const SHOTS = [
  { id: 'intro',  t0: 0,      cam: [[0, 420, C(1.35), 1.35], [Y1[0], 430, C(1.4), 1.4]] },
  { id: 'year1',  t0: Y1[0],  cam: [[Y1[0], 600, C(1.0), 1.0], [APRIL, 600, C(1.05), 1.05]] },
  { id: 'april',  t0: APRIL,  cam: [[APRIL, 360, C(1.55), 1.55], [SELL[0] - 0.1, 350, C(1.7), 1.7]] },
  { id: 'sell',   t0: SELL[0] - 0.1, cam: [[SELL[0] - 0.1, 600, C(1.0), 1.0], [16.5, 600, C(1.03), 1.03]] },
  { id: 'turn',   t0: 16.5,   cam: [[16.5, 420, C(1.7), 1.7], [Y2[0], 425, C(1.6), 1.6]] },
  { id: 'year2',  t0: Y2[0],  cam: [[Y2[0], 520, C(1.25), 1.25], [Y2[1] + 0.05, 520, C(1.3), 1.3]] },
  { id: 'april2', t0: Y2[1] + 0.05, cam: [[Y2[1] + 0.05, 380, C(1.5), 1.5], [END, 360, C(1.6), 1.6]] },
  { id: 'end',    t0: END,    cam: [[END, 560, C(1.15), 1.15], [DUR, 580, C(1.0), 1.0]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.4, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.12, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', -0.2, 0.25));
  add(PAY0, 'brush', -0.5, 0.05); add(PAY0 + 0.5, 'tag', -0.3, 0.14);
  M1.forEach((m, i) => { add(m, 'brush', -0.5, 0.04); add(m + 0.5, 'tag', 0.4, 0.1, { pitch: 1 + i * 0.03 }); });
  add(RED1, 'thud', -0.5, 0.07);
  SOLD.forEach(s => add(s, 'whoosh', -0.3, 0.1, { dur: 0.35 }));
  for (const h of HITS) add(h, 'hammer', 0, 0.07); add(TURN + 0.02, 'swell', 0, 0.16, { dur: 2 });
  M2.forEach((m, i) => { add(m, 'brush', -0.5, 0.04); add(m + 0.55, 'coin', 0, 0.12, { pitch: 1 + i * 0.03 }); });
  add(RED2, 'thud', -0.5, 0.07); add(PAID + 0.1, 'chime', 0, 0.1);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
