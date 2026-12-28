// "Ask for It" (Glow of Wealth, cash flow). Pure data shared by story.js and ../../sfx.mjs.
// Shape: one figure against an obstacle. A cutaway night street: his small room on the left, a client's office on the
// right, a lamp-lit gap between the two windows. He finishes a job and sends the invoice ($2,000) across as a paper
// plane; it lands on the client's desk and gets buried under more paper (UNPAID). Day 1 to 30 he waits and checks his
// phone while his own bills slide under the door (RENT $900, POWER $120, PHONE $60), BANK $60; he lifts the phone to
// call, then puts it down. $2,000 EARNED, $0 PAID. The turn: he stands and stamps a REMINDER (gold) and sends it. The
// client finds the buried invoice and stamps PAID; gold coins fly back across the gap and turn his bills gold (PAID).
// Month 1 to 6 he sends every invoice and asks: PAID $12,000. Closing: YOU EARNED IT. ASK FOR IT.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 36, FEET = 1440, H = 230;
export const ROOM = { x0: 60, x1: 690 }, OFFICE = { x0: 1040, x1: 1660 }, WIN = { y0: 1080, y1: 1260 };
export const DOOR = 160, CHAIR = 336, DESK = { x0: 385, x1: 585, y: 1335 }, LAPTOP = 455, PAPER = [520, 1333];
export const ODESK = { x0: 1210, x1: 1450, y: 1335 }, PILE = [1300, 1335], OCHAIR = 1530, LAMP = [430, 900], OLAMP = [1330, 900], STREET = 865;
export const THROW1 = 4.0, LAND1 = 5.3, BURY = [5.95, 6.55];
export const WAIT = [8.2, 14.9], BILLS = [{ t: 9.0, label: 'RENT', n: 900 }, { t: 10.6, label: 'POWER', n: 120 }, { t: 12.0, label: 'PHONE', n: 60 }];
export const CALL = [13.0, 14.2], TURN = 17.0, THROW2 = 18.2, LAND2 = 19.5, DIG = 20.75, STAMP2 = 21.55;
export const COINS = [22.0, 23.4], PAIDS = [24.2, 24.7, 25.2], MONTHS = [26.6, 30.8], END = 31.2;
export const CYCLES = Array.from({ length: 5 }, (_, k) => 26.9 + k * 0.84);     // months 2 to 6: plane out, coins back
export const money = n => '$' + n.toLocaleString('en-US');
export const billsAt = t => BILLS.filter(b => t >= b.t + 0.5).reduce((s, b) => s + b.n, 0);
export const paidAt = t => 2000 * (1 + CYCLES.filter(c => t >= c + 0.8).length);
export const monthAt = t => 1 + CYCLES.filter(c => t >= c + 0.8).length;

const SIT = { thF: 85, rF: -85, thB: 80, rB: -80, sit: 0.27 };
const SIT_PHONE = { ...SIT, uaF: 28, faF: 104, head: 26, lean: 10 };
export const HERO = { H, y: FEET, cap: true, segs: [
  { t0: 0, t1: 3.0, act: 'write', x0: CHAIR, face: 1, pose: SIT },
  { t0: 3.0, t1: 3.35, act: 'stand', x0: 352, face: 1 },
  { t0: 3.35, t1: 3.95, act: 'walk', x0: 352, x1: 560, face: 1, carry: true },
  { t0: 3.95, t1: 4.5, act: 'give', x0: 560, face: 1, target: [760, 1130] },
  { t0: 4.5, t1: 8.0, act: 'look', x0: 560, face: 1 },
  { t0: 8.0, t1: CALL[0], act: 'sit', x0: CHAIR, face: 1, cut: true, pose: SIT_PHONE },
  { t0: CALL[0], t1: CALL[1], act: 'sit', x0: CHAIR, face: 1, pose: { ...SIT, uaF: 30, faF: 140, head: -2, lean: 2 } },
  { t0: CALL[1], t1: 14.8, act: 'give', x0: CHAIR, face: 1, target: [440, 1330], pose: SIT },
  { t0: 14.8, t1: 16.6, act: 'sit', x0: CHAIR, face: 1, pose: { ...SIT, lean: 20, head: 30, uaF: 40, faF: 50 } },
  { t0: 16.6, t1: 16.95, act: 'reach', x0: 405, face: 1, cut: true },
  { t0: 16.95, t1: 17.7, act: 'take', x0: 405, face: 1, target: [PAPER[0], PAPER[1] - 4] },
  { t0: 17.7, t1: 18.15, act: 'walk', x0: 405, x1: 560, face: 1, carry: true },
  { t0: 18.15, t1: 18.7, act: 'give', x0: 560, face: 1, target: [760, 1130] },
  { t0: 18.7, t1: 23.0, act: 'look', x0: 560, face: 1 },
  { t0: 23.0, t1: 23.8, act: 'cheer2', x0: 560, face: 1 },
  { t0: 23.8, t1: 26.4, act: 'proud', x0: 420, face: -1, cut: true },
  { t0: 26.4, t1: CYCLES[0] - 0.1, act: 'look', x0: 560, face: 1, cut: true },
  ...CYCLES.flatMap(c => [{ t0: c - 0.1, t1: c + 0.25, act: 'give', x0: 560, face: 1, target: [760, 1130] }, { t0: c + 0.25, t1: c + 0.74, act: 'look', x0: 560, face: 1 }]),
  { t0: CYCLES[4] + 0.74, t1: 99, act: 'proud', x0: 560, face: 1 },
] };
export const CLIENT = { H, y: FEET, cap: false, segs: [
  { t0: 0, t1: 5.75, act: 'sit', x0: OCHAIR, face: -1, pose: SIT_PHONE },
  { t0: 5.75, t1: 6.15, act: 'give', x0: OCHAIR, face: -1, target: [PILE[0], PILE[1] - 30], pose: SIT },
  { t0: 6.15, t1: 6.35, act: 'sit', x0: OCHAIR, face: -1, pose: SIT_PHONE },
  { t0: 6.35, t1: 6.75, act: 'give', x0: OCHAIR, face: -1, target: [PILE[0], PILE[1] - 30], pose: SIT },
  { t0: 6.75, t1: 19.6, act: 'sit', x0: OCHAIR, face: -1, pose: SIT_PHONE },
  { t0: 19.6, t1: 20.2, act: 'sit', x0: OCHAIR, face: -1, pose: { ...SIT, head: -8, lean: -2 } },
  { t0: 20.2, t1: 21.15, act: 'give', x0: OCHAIR, face: -1, target: [PILE[0], PILE[1] - 40], pose: SIT },
  { t0: 21.15, t1: 21.5, act: 'reach', x0: OCHAIR, face: -1, pose: SIT },
  { t0: 21.5, t1: 22.4, act: 'give', x0: OCHAIR, face: -1, target: [1380, 1250], pose: SIT },
  { t0: 22.4, t1: 99, act: 'sit', x0: OCHAIR, face: -1, pose: SIT },
] };

const C = z => FEET + 40 - 560 / z;
const WIDE = (t0, t1, z0 = 0.66, z1 = 0.69) => [[t0, 860, C(z0), z0], [t1, 860, C(z1), z1]];
export const SHOTS = [
  { id: 'work',   t0: 0,     cam: [[0, 430, C(1.45), 1.45], [3.6, 440, C(1.5), 1.5]] },
  { id: 'send',   t0: 3.6,   cam: WIDE(3.6, 5.6) },
  { id: 'office', t0: 5.6,   cam: [[5.6, 1340, C(1.7), 1.7], [8.0, 1345, C(1.8), 1.8]] },
  { id: 'wait',   t0: 8.0,   cam: [[8.0, 380, C(1.3), 1.3], [15.0, 380, C(1.38), 1.38]] },
  { id: 'broke',  t0: 15.0,  cam: [[15.0, 330, C(1.9), 1.9], [16.6, 330, C(2.0), 2.0]] },
  { id: 'turn',   t0: 16.6,  cam: [[16.6, 470, C(1.75), 1.75], [18.1, 480, C(1.65), 1.65]] },
  { id: 'send2',  t0: 18.1,  cam: WIDE(18.1, 19.6) },
  { id: 'found',  t0: 19.6,  cam: [[19.6, 1340, C(1.7), 1.7], [22.0, 1340, C(1.8), 1.8]] },
  { id: 'pay',    t0: 22.0,  cam: WIDE(22.0, 23.8) },
  { id: 'bills',  t0: 23.8,  cam: [[23.8, 380, C(1.45), 1.45], [26.4, 385, C(1.5), 1.5]] },
  { id: 'always', t0: 26.4,  cam: WIDE(26.4, END, 0.68, 0.7) },
  { id: 'end',    t0: END,   cam: WIDE(END, DUR, 0.7, 0.62) },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.22, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', -0.2, 0.25));
  add(1.0, 'tag', -0.2, 0.15);
  for (const t of [THROW1, THROW2]) add(t, 'whoosh', 0, 0.25, { dur: 0.8 });
  for (const t of [LAND1, ...BURY]) add(t, 'brush', 0.4, 0.15);
  for (const b of BILLS) add(b.t + 0.4, 'thud', -0.4, 0.12);
  add(TURN, 'hammer', -0.1, 0.16); add(TURN + 0.02, 'swell', 0, 0.16, { dur: 2 });
  add(STAMP2, 'hammer', 0.4, 0.14); add(STAMP2 + 0.1, 'chime', 0.3, 0.12);
  for (let k = 0; k < 8; k++) add(COINS[0] + k * 0.17, 'coin', 0, 0.1, { pitch: 1 + k * 0.03 });
  PAIDS.forEach((p, i) => add(p, 'tag', -0.3, 0.14, { pitch: 1 + i * 0.06 }));
  CYCLES.forEach((c, i) => { add(c, 'whoosh', 0, 0.12, { dur: 0.4 }); add(c + 0.8, 'coin', 0, 0.12, { pitch: 1 + i * 0.04 }); });
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
