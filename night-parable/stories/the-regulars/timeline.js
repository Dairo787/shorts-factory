// "The Regulars" (Glow of Wealth, repeat income). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a system being built. A small barber shop at night: door, shop window, barber pole, one chair in front of a
// mirror, an empty REGULARS board and a tip jar on the counter. First he chases the crowd: a red 50% OFF neon, a rush of
// customers, fast cuts ($20 each, 40 CUSTOMERS). Week 2: the door stays shut, NONE CAME BACK. He pulls the neon's plug and
// pins the first card on the board (gold). One customer, one careful cut; a card on the board: NEXT: 4 WEEKS. Four weeks
// later he is back with a friend. Month 1 to 12 the board fills with gold cards (56 REGULARS) and the jar fills:
// $2,240 EVERY MONTH. Closing: HYPE BRINGS THEM ONCE. CARE BRINGS THEM BACK.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 35, FEET = 1440, H = 300;
export const DOOR_X = 100, CHAIR_X = 600, BARBER_X = 705, BOARD_STAND = 735, PLUG = [520, 1400];
export const BOARD = { x0: 760, x1: 1050, y0: 880, y1: 1222, cols: 8, rows: 7 };
export const HYPE = 3.0, RUSH = [3.3, 8.6], QUIET = 9.0, UNPLUG = 12.75, PIN0 = 14.3;
export const A_IN = 14.6, A_SIT = 16.2, A_UP = 19.0, CARD1 = 19.7, LATER = 21.0, CARD2 = 23.0;
export const MONTAGE = [24.2, 29.0], FULL = 29.0, END = 31.0;
export const PRICE = 40, FULL_N = 56;
export const money = n => '$' + n.toLocaleString('en-US');

// cards on the board: 1 at PIN0 (blank, the first), then customer A, the friend, then the montage fills the rest
export const CARD_T = [PIN0, CARD1, CARD2, ...Array.from({ length: FULL_N - 3 }, (_, i) => +(MONTAGE[0] + 0.25 + i * (MONTAGE[1] - MONTAGE[0] - 0.6) / (FULL_N - 4)).toFixed(3))];
export const cardsAt = t => CARD_T.filter(c => t >= c).length;
export const regularsAt = t => Math.max(0, cardsAt(t) - 1 + (t >= FULL ? 1 : 0));   // the first blank card is not a person
export const monthAt = t => Math.min(12, Math.max(1, Math.round(1 + 11 * (t - MONTAGE[0] - 0.2) / (MONTAGE[1] - MONTAGE[0] - 0.5))));

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const walk = (t0, t1, x0, x1, x = {}) => ({ t0, t1, act: 'walk', x0, x1, face: x1 > x0 ? 1 : -1, ...x });
const SEAT = { lean: -2, head: 2, uaF: 30, faF: 40, uaB: 24, faB: 40 };
const SLUMP = { lean: 14, head: 26, uaF: 20, faF: 30, uaB: 18, faB: 30 };
// one customer: in through the door, sit, out again
function customer(tIn, wIn, sit, wOut, ph = 0) {
  return { H, y: FEET, segs: [
    { t0: 0, t1: tIn, act: 'off' },
    walk(tIn, tIn + wIn, DOOR_X, CHAIR_X),
    seg(tIn + wIn, tIn + wIn + sit, 'sit', CHAIR_X, -1, { pose: SEAT, ph, chair: true }),
    seg(tIn + wIn + sit, tIn + wIn + sit + 0.15, 'stand', CHAIR_X, -1),
    walk(tIn + wIn + sit + 0.15, tIn + wIn + sit + 0.15 + wOut, CHAIR_X, DOOR_X),
    { t0: tIn + wIn + sit + 0.15 + wOut, t1: 99, act: 'off' },
  ] };
}
export const RUSH_IN = Array.from({ length: 7 }, (_, k) => +(RUSH[0] + k * 0.75).toFixed(2));
const rushers = RUSH_IN.map((t, k) => customer(t, 0.5, 0.45, 0.5, k));
const custA = { H, y: FEET, segs: [
  { t0: 0, t1: A_IN, act: 'off' },
  walk(A_IN, A_SIT, DOOR_X, CHAIR_X),
  seg(A_SIT, A_UP, 'sit', CHAIR_X, -1, { pose: SEAT, chair: true }),
  seg(A_UP, A_UP + 0.25, 'stand', CHAIR_X, -1),
  walk(A_UP + 0.25, A_UP + 1.75, CHAIR_X, DOOR_X),
  { t0: A_UP + 1.75, t1: LATER, act: 'off' },
  walk(LATER, LATER + 1.4, DOOR_X, CHAIR_X),
  seg(LATER + 1.4, MONTAGE[0], 'sit', CHAIR_X, -1, { pose: SEAT, chair: true }),
  seg(MONTAGE[0], MONTAGE[0] + 0.15, 'stand', CHAIR_X, -1),
  walk(MONTAGE[0] + 0.15, MONTAGE[0] + 0.75, CHAIR_X, DOOR_X),
  { t0: MONTAGE[0] + 0.75, t1: 99, act: 'off' },
] };
const friend = { H, y: FEET, segs: [
  { t0: 0, t1: LATER + 0.4, act: 'off' },
  walk(LATER + 0.4, LATER + 1.3, DOOR_X, 330),
  seg(LATER + 1.3, MONTAGE[0] + 0.15, 'wait', 330, 1, { ph: 2 }),
  walk(MONTAGE[0] + 0.15, MONTAGE[0] + 0.75, 330, CHAIR_X),
  seg(MONTAGE[0] + 0.75, MONTAGE[0] + 1.3, 'sit', CHAIR_X, -1, { pose: SEAT, chair: true }),
  seg(MONTAGE[0] + 1.3, MONTAGE[0] + 1.45, 'stand', CHAIR_X, -1),
  walk(MONTAGE[0] + 1.45, MONTAGE[0] + 1.95, CHAIR_X, DOOR_X),
  { t0: MONTAGE[0] + 1.95, t1: 99, act: 'off' },
] };
export const MONTAGE_IN = Array.from({ length: 4 }, (_, k) => +(MONTAGE[0] + 1.6 + k * 0.75).toFixed(2));
const regulars = MONTAGE_IN.map((t, k) => customer(t, 0.5, 0.45, 0.5, k + 3));
export const CUSTOMERS = [...rushers, custA, friend, ...regulars];

const CUT_FAST = { per: 0.25 }, CUT = {};
export const HERO = { H, y: FEET, cap: true, segs: [
  seg(0, RUSH[0] + 0.5, 'proud', BARBER_X, -1),
  seg(RUSH[0] + 0.5, RUSH[1] + 0.3, 'paint', BARBER_X, -1, CUT_FAST),
  walk(RUSH[1] + 0.3, QUIET + 0.2, BARBER_X, CHAIR_X + 10),
  seg(QUIET + 0.2, 12.0, 'sit', CHAIR_X, -1, { pose: SLUMP }),
  seg(12.0, 12.15, 'stand', CHAIR_X - 10, -1),
  walk(12.15, 12.4, CHAIR_X - 10, 545),
  seg(12.4, 12.95, 'pick', 545, -1, { target: PLUG }),
  walk(12.95, 13.85, 545, BOARD_STAND),
  seg(13.85, PIN0 + 0.25, 'reach', BOARD_STAND, 1, { target: [800, 900] }),
  walk(PIN0 + 0.25, A_SIT - 0.3, BOARD_STAND, BARBER_X),
  seg(A_SIT - 0.3, A_SIT + 0.1, 'stand', BARBER_X, -1),
  seg(A_SIT + 0.1, A_UP - 0.1, 'paint', BARBER_X, -1, CUT),
  walk(A_UP - 0.1, A_UP + 0.25, BARBER_X, BOARD_STAND),
  seg(A_UP + 0.25, CARD1 + 0.25, 'reach', BOARD_STAND, 1, { target: [830, 905] }),
  walk(CARD1 + 0.25, LATER + 1.1, BOARD_STAND, BARBER_X),
  seg(LATER + 1.1, LATER + 1.5, 'stand', BARBER_X, -1),
  seg(LATER + 1.5, MONTAGE[1], 'paint', BARBER_X, -1, CUT),
  walk(MONTAGE[1], MONTAGE[1] + 0.35, BARBER_X, BOARD_STAND - 15),
  seg(MONTAGE[1] + 0.35, 99, 'proud', BOARD_STAND - 15, 1),
] };

export const SHOTS = [
  { id: 'shop', t0: 0, cam: [[0, 540, 1010, 1.0], [QUIET, 545, 1005, 1.02]] },
  { id: 'quiet', t0: QUIET, cam: [[QUIET, 330, 1150, 1.45], [12.0, 335, 1150, 1.5]] },
  { id: 'build', t0: 12.0, cam: [[12.0, 540, 1010, 1.0], [A_SIT, 545, 1005, 1.02]] },
  { id: 'care', t0: A_SIT, cam: [[A_SIT, 610, 1190, 1.6], [A_UP, 615, 1185, 1.68]] },
  { id: 'build2', t0: A_UP, cam: [[A_UP, 540, 1010, 1.0], [MONTAGE[0], 545, 1005, 1.02], [FULL, 560, 1010, 1.04]] },
  { id: 'board', t0: FULL, cam: [[FULL, 800, 1110, 1.5], [DUR, 805, 1105, 1.56]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.42, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', 0.2, 0.12));
  add(HYPE, 'zap', -0.5, 0.06, { dur: 0.4 });
  RUSH_IN.forEach(t => { add(t, 'ping', -0.7, 0.04); add(t + 1.0, 'register', 0.6, 0.04); });
  add(UNPLUG, 'powerdown', -0.5, 0.09);
  CARD_T.slice(0, 3).forEach(t => add(t, 'tink', 0.6, 0.08));
  CARD_T.slice(3).forEach((t, i) => { if (i % 4 === 0) add(t, 'tick', 0.6, 0.05); });
  add(LATER, 'ping', -0.7, 0.06);
  add(PIN0, 'swell', 0.3, 0.14, { dur: 1.4 });
  add(FULL, 'chime', 0.5, 0.09); add(FULL + 0.2, 'coin', 0.6, 0.07);
  add(END + 0.2, 'boom', 0, 0.08);
  return E.sort((a, b) => a.t - b.t);
}
