// "The Second Handshake" (Glow of Wealth, preparation). Pure data shared by story.js and ../../sfx.mjs.
// Shape: one figure against an obstacle. He makes hot sauce in his kitchen at night (20 A WEEK). He gets one meeting
// with the MARKET buyer: he rushes in, drops a messy box on the desk, and every question gets a "?" (PRICE? COST? HOW
// MANY A WEEK?). He holds out his hand; the buyer does not take it: NO DEAL. Back home in a cold room he sits with the
// box, then switches on the desk lamp and opens a notebook (gold flash, the beat drop): NIGHT 1 to 30 the answers go up
// on the board (PRICE $6, COST $2, 500 A WEEK, NEW LABEL) and the bottles get gold labels. Second meeting: a neat box, a
// folder, an answer for every question; the buyer stands up and shakes his hand (gold): DEAL, 500 A WEEK, and his bottles
// fill the empty spot on the market shelf. MONTH 1 to 12: +$2,000 A WEEK. Closing: COME READY. LEAVE WITH A YES.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 35, FEET = 1440, H = 270, OX = 2200;
export const TABLE = { x0: 470, x1: 800, y: 1300 }, SEAT_X = 425, HDOOR_X = 950;
export const ODOOR_X = OX + 205, DESK = { x0: OX + 615, x1: OX + 835, y: 1335 }, BUYER_X = OX + 752, STAND_X = OX + 585;
export const SHELF = { x0: OX + 285, x1: OX + 535, y0: 900, y1: 1250 }, SLOT = { x0: OX + 375, x1: OX + 455, row: 1 };
export const LEAVE = 3.0, M1 = 4.6, BOX1 = 6.0, Q1 = [6.6, 7.6, 8.6], HAND1 = 9.8, NO = 10.6, HOME2 = 12.8;
export const DROP = 14.8, PREP = [16.0, 21.6], M2 = 21.8, Q2 = [24.0, 25.0, 26.0], SHAKE = 27.4, MONTHS = [29.4, 32.0], END = 32.2;
export const CARD_T = [16.5, 17.7, 18.9, 20.1];
export const CARDS = ['PRICE $6', 'COST $2', '500 A WEEK', 'NEW LABEL'];
export const ANSWERS = ['$6', '$2', '500'];
export const QUESTIONS = ['PRICE?', 'COST?', 'HOW MANY A WEEK?'];
export const money = n => '$' + Math.round(n).toLocaleString('en-US');
export const nightAt = t => Math.max(1, Math.min(30, Math.round(1 + 29 * (t - PREP[0] - 0.1) / (PREP[1] - PREP[0] - 0.5))));
export const monthAt = t => Math.max(1, Math.min(12, Math.round(1 + 11 * (t - MONTHS[0] - 0.2) / (MONTHS[1] - MONTHS[0] - 0.5))));

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const walk = (t0, t1, x0, x1, x = {}) => ({ t0, t1, act: 'walk', x0, x1, face: x1 > x0 ? 1 : -1, ...x });
const SHAKE_PT = [(STAND_X + BUYER_X) / 2, 1238];
export const HERO = { H, y: FEET, cap: true, segs: [
  seg(0, LEAVE - 0.4, 'serve', SEAT_X, 1),
  seg(LEAVE - 0.4, LEAVE, 'pick', SEAT_X + 10, 1, { target: [SEAT_X + 120, 1280] }),
  walk(LEAVE, M1, SEAT_X + 10, HDOOR_X + 20, { carry: true, box: 'messy' }),
  { t0: M1, t1: M1 + 0.05, act: 'off' },
  walk(M1 + 0.05, BOX1 - 0.4, ODOOR_X, STAND_X, { carry: true, box: 'messy', cut: true }),
  seg(BOX1 - 0.4, BOX1, 'give', STAND_X, 1, { target: [DESK.x0 + 60, 1300] }),
  seg(BOX1, HAND1, 'stand', STAND_X, 1),
  seg(HAND1, NO + 0.9, 'give', STAND_X, 1, { target: SHAKE_PT }),
  seg(NO + 0.9, HOME2, 'slump', STAND_X, 1),
  seg(HOME2, DROP - 0.5, 'sit', SEAT_X, 1, { pose: { lean: 18, head: 30, uaF: 20, faF: 30, uaB: 18, faB: 30 }, cut: true }),
  seg(DROP - 0.5, DROP, 'sit', SEAT_X, 1, { pose: { lean: 4, head: 0, uaF: 70, faF: 30 } }),
  seg(DROP, M2, 'write', SEAT_X, 1, { pose: { thF: 85, rF: -85, thB: 80, rB: -80, sit: 0.27 } }),
  walk(M2, 23.2, ODOOR_X, STAND_X, { carry: true, box: 'neat', cut: true }),
  seg(23.2, 23.7, 'give', STAND_X, 1, { target: [DESK.x0 + 60, 1300] }),
  seg(23.7, SHAKE - 0.4, 'proud', STAND_X, 1),
  seg(SHAKE - 0.4, MONTHS[0], 'give', STAND_X, 1, { target: SHAKE_PT }),
  seg(MONTHS[0], 99, 'proud', STAND_X, 1),
] };
const SITB = { pose: { lean: 2, head: 4, uaF: 40, faF: 50, uaB: 36, faB: 50 } };
export const BUYER = { H, y: FEET, segs: [
  { t0: 0, t1: M1, act: 'off' },
  seg(M1, NO - 0.3, 'sit', BUYER_X, -1, SITB),
  seg(NO - 0.3, HOME2, 'sit', BUYER_X, -1, { pose: { lean: -8, head: -4, uaF: 60, faF: 100, uaB: 60, faB: 100 } }),   // arms folded, leaning back
  { t0: HOME2, t1: M2, act: 'off' },
  seg(M2, SHAKE - 0.8, 'sit', BUYER_X, -1, { ...SITB, cut: true }),
  seg(SHAKE - 0.8, SHAKE - 0.4, 'stand', BUYER_X, -1),
  seg(SHAKE - 0.4, MONTHS[0], 'give', BUYER_X, -1, { target: SHAKE_PT }),
  seg(MONTHS[0], 99, 'proud', BUYER_X, -1),
] };
export const QTIMES = [...Q1, ...Q2];

const C = z => FEET + 70 - 640 / z;
export const SHOTS = [
  { id: 'home',    t0: 0,       cam: [[0, 610, C(1.3), 1.3], [M1, 630, C(1.34), 1.34]] },
  { id: 'office1', t0: M1,      cam: [[M1, OX + 580, C(1.3), 1.3], [HAND1, OX + 620, C(1.38), 1.38], [HOME2, OX + 650, C(1.5), 1.5]] },
  { id: 'home2',   t0: HOME2,   cam: [[HOME2, 600, C(1.45), 1.45], [DROP, 600, C(1.5), 1.5], [M2, 600, C(1.4), 1.4]] },
  { id: 'office2', t0: M2,      cam: [[M2, OX + 580, C(1.3), 1.3], [SHAKE, OX + 640, C(1.42), 1.42], [MONTHS[0], OX + 640, C(1.45), 1.45]] },
  { id: 'months',  t0: MONTHS[0], cam: [[MONTHS[0], OX + 560, C(1.25), 1.25], [DUR, OX + 560, C(1.3), 1.3]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.45, ...x });
  add(0, 'room', 0, 0.25, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', 0, 0.16));
  [0.4, 1.2, 2.0].forEach(t => add(t, 'clink', 0.1, 0.06));
  add(M1 + 0.05, 'door', -0.6, 0.1); add(M2 + 0.05, 'door', -0.6, 0.1);
  add(BOX1, 'thud', 0.1, 0.14); add(BOX1 + 0.2, 'clink', 0.2, 0.08);
  Q1.forEach(t => add(t, 'tag', 0.3, 0.08)); Q2.forEach(t => { add(t, 'tag', 0.3, 0.08); add(t + 0.4, 'tink', -0.1, 0.08); });
  add(NO, 'thud', 0, 0.1);
  add(DROP, 'switch', 0.2, 0.12); add(DROP + 0.05, 'swell', 0, 0.14, { dur: 1.4 });
  CARD_T.forEach(t => add(t, 'pop', 0, 0.08));
  add(23.5, 'thud', 0.1, 0.08);
  add(SHAKE, 'chime', 0, 0.14); add(SHAKE + 0.05, 'swell', 0, 0.12, { dur: 1.2 });
  for (let k = 0; k < 6; k++) add(MONTHS[0] + 0.3 + k * 0.4, 'coin', 0.2, 0.06);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
