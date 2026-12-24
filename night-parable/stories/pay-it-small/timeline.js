// "Pay It While It's Small" (Glow of Wealth, late fees and putting off bills). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time. One room at night: front door, a table under a pendant lamp, a couch, a SAVINGS jar on a
// shelf. He comes home and drops a $60 phone bill on the table, pushes it aside and sits on the couch with his phone.
// A cold shadow seeps out of the unopened envelope. Month 1 to 4: each month a red LATE stamp, the envelope grows and the
// shadow swallows more of the room ($60 -> $145 -> $230; month 4 the phone service is cut, reconnect fee: $280, of which
// $100 is fees). He finally gets up and pays from the jar: PAID, the shadow drains away. Next month the new $60 bill is
// paid the same day and the room stays warm. Closing: pay it while it's small.
// (Numbers: $60 a month; unpaid month 1 -> month 2 bill $60 + $60 + $25 late fee = $145; month 3 $145 + $60 + $25 = $230;
// month 4 service cut, $50 reconnect fee = $280. Fees: $25 + $25 + $50 = $100.)
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 38, FEET = 1440, DOOR = 120, TABLE = { x0: 380, x1: 680, y: 1345 }, ENV = { x: 575 }, LAMP = [520, 960];
export const COUCH = { x0: 770, x1: 990 }, JAR = { x: 250, y: 1120 };
export const DROP1 = 1.9, PUSH = 5.6, SEEP = 7.4, MONTHS = [9.8, 12.6, 15.4, 18.2], CUT = 18.2;
export const PAYC = [24.6, 25.8], PAID = 26.0, NEXT_DROP = 30.3, NEXT_PAY = [30.6, 31.2], NEXT_PAID = 31.4, END = 33.0;
export const AMOUNTS = [60, 145, 230, 280], FEES = ['+$25 LATE FEE', '+$25 LATE FEE', '+$50 RECONNECT'];
export const stamps = t => MONTHS.slice(1).filter(m => t >= m).length;            // red LATE stamps 0..3
export const billAt = t => AMOUNTS[stamps(t)];
export const monthAt = t => (t < MONTHS[0] ? 1 : 1 + MONTHS.filter(m => t >= m).length - 1);
// envelope size factor and shadow radius (world px)
export function envK(t) {
  if (t >= NEXT_DROP - 2) return 1;
  let k = 1; for (let i = 1; i < 4; i++) k += 0.28 * ss(MONTHS[i], MONTHS[i] + 0.4, t);
  return t < PAID ? k : lerp(k, 1, ss(PAID, PAID + 0.8, t));
}
export function shadowR(t) {
  if (t < SEEP) return 0;
  let r = 90 * ss(SEEP, SEEP + 1.6, t); const steps = [110, 130, 140, 170];
  for (let i = 0; i < 4; i++) r += steps[i] * ss(MONTHS[i] + 0.2, MONTHS[i] + 1.4, t);
  return r * (1 - ss(23.9, PAID + 0.8, t));
}
export const dark = t => clamp(shadowR(t) / 640);                                // 0..1 how much of the room is swallowed

const PH = { uaF: 28, faF: 100, head: 24, lean: 9 };              // seated, looking at his phone
export const HERO = { H: 170, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.4, act: 'off' },
  { t0: 0.4, t1: 1.6, act: 'walk', x0: DOOR, x1: 440, face: 1 },
  { t0: 1.6, t1: DROP1 + 0.3, act: 'give', x0: 440, face: 1, target: [ENV.x, 1300] },
  { t0: DROP1 + 0.3, t1: 4.6, act: 'look', x0: 440, face: 1, pose: { head: 22 } },
  { t0: 4.6, t1: PUSH - 0.3, act: 'look', x0: 440, face: 1, cut: true, pose: { head: 22 } },
  { t0: PUSH - 0.3, t1: PUSH + 0.3, act: 'give', x0: 440, face: 1, target: [ENV.x + 30, 1320] },
  { t0: PUSH + 0.3, t1: 6.9, act: 'walk', x0: 440, x1: 860, face: 1 },
  { t0: 6.9, t1: CUT, act: 'sit', x0: 860, face: 1, pose: PH },
  { t0: CUT, t1: 23.6, act: 'sit', x0: 860, face: 1, pose: { uaF: 20, faF: 30, head: 30, lean: 14 } },
  { t0: 23.6, t1: 24.3, act: 'stand', x0: 450, face: 1, cut: true },
  { t0: 24.3, t1: PAID + 0.4, act: 'reach', x0: 450, face: -1, target: [JAR.x, JAR.y - 40] },
  { t0: PAID + 0.4, t1: 29.0, act: 'admire', x0: 450, face: 1, pose: { head: 4 } },
  { t0: 29.0, t1: 30.1, act: 'walk', x0: DOOR, x1: 440, face: 1, cut: true },
  { t0: 30.1, t1: 30.5, act: 'give', x0: 440, face: 1, target: [ENV.x, 1300] },
  { t0: 30.5, t1: NEXT_PAID + 0.3, act: 'reach', x0: 440, face: -1, target: [JAR.x, JAR.y - 40] },
  { t0: NEXT_PAID + 0.3, t1: END, act: 'proud', x0: 440, face: 1 },
  { t0: END, t1: 99, act: 'sit', x0: 860, face: 1, cut: true, pose: PH },
] };

const C = z => 1500 - 440 / z;
export const SHOTS = [
  { id: 'home',   t0: 0,     cam: [[0, 400, C(1.6), 1.6], [4.6, 430, C(1.65), 1.65]] },
  { id: 'later',  t0: 4.6,   cam: [[4.6, 610, C(1.4), 1.4], [8.6, 620, C(1.45), 1.45]] },
  { id: 'months', t0: 8.6,   cam: [[8.6, 560, C(1.15), 1.15], [20.0, 560, C(1.2), 1.2]] },
  { id: 'dark',   t0: 20.0,  cam: [[20.0, 575, 1235, 2.0], [23.6, 575, 1235, 2.15]] },
  { id: 'pay',    t0: 23.6,  cam: [[23.6, 440, C(1.6), 1.6], [29.0, 450, C(1.65), 1.65]] },
  { id: 'next',   t0: 29.0,  cam: [[29.0, 400, C(1.45), 1.45], [END, 420, C(1.5), 1.5]] },
  { id: 'end',    t0: END,   cam: [[END, 560, C(1.15), 1.15], [DUR, 560, C(1.1), 1.1]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.4, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  add(0.3, 'door', -0.6, 0.2); add(29.0, 'door', -0.6, 0.2);
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', (s.x0 - 540) / 700, 0.32);
  add(DROP1 + 0.1, 'brush', 0.1, 0.35); add(DROP1 + 0.5, 'tag', 0, 0.35);
  add(PUSH, 'brush', 0.1, 0.35);
  add(SEEP, 'swell', 0, 0.25, { dur: 2.0 });
  MONTHS.forEach((m, i) => { add(m, 'tick', 0, 0.35); if (i) { add(m + 0.05, 'thud', 0.1, 0.22); add(m + 0.3, 'tag', 0.1, 0.3); } });
  add(CUT + 0.1, 'powerdown', 0.4, 0.16);
  add(20.2, 'clock', 0, 0.25, { dur: 3.0, rate: 0.5 });
  for (let k = 0; k < 10; k++) add(PAYC[0] + k * 0.12, 'coin', -0.3, 0.26, { pitch: 1 + k * 0.03 });
  add(PAID, 'register', 0.1, 0.2); add(PAID + 0.1, 'thud', 0.1, 0.18); add(PAID + 0.3, 'swell', 0, 0.3, { dur: 2.4 }); add(PAID + 0.6, 'chime', 0, 0.25);
  add(NEXT_DROP, 'brush', 0.1, 0.3);
  for (let k = 0; k < 3; k++) add(NEXT_PAY[0] + k * 0.15, 'coin', -0.3, 0.26, { pitch: 1.1 + k * 0.04 });
  add(NEXT_PAID, 'register', 0.1, 0.2); add(NEXT_PAID + 0.2, 'chime', 0, 0.22);
  add(33.4, 'boom', 0, 0.25);
  return E.sort((a, b) => a.t - b.t);
}
