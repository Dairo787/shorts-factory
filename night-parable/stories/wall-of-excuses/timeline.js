// "The Wall of Excuses" (Glow of Wealth, discipline). Pure data shared by story.js and ../../sfx.mjs.
// Shape: one figure against an obstacle. One room at night: a couch facing a TV on the left, a study desk with a lamp, a
// book and an EXAM calendar on the right. PASS = +$800/MO. Every night he heads for the desk and an excuse drops in front of
// him as a row of bricks (TOO TIRED, TOMORROW, ONE MORE SHOW, NEXT WEEK); he goes back to the couch. Night 5 to 89 the wall
// rises to the ceiling and the desk lamp fades behind it. Exam day: MISSED, -$9,600 A YEAR. The turn (beat drop): he
// switches the TV off, walks to the wall and pulls the first brick out in a gold flash. Night by night he pulls the wall
// down, reaches the desk and studies. Exam day again: PASSED, RAISE +$800/MO. Closing: EVERY EXCUSE HAS A PRICE.
import { walkSteps, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 34, FEET = 1440, H = 300;
export const WALL = { x0: 582, bw: 62, bh: 34, rows: 20, keep: 4 };       // two bricks wide, 20 rows up to y 760
export const COUCH_X = 400, DESK_X = 770, WALL_STAND = 545;
export const NIGHTS = [3.4, 5.9, 7.5, 9.1];                                  // the four slow excuses
export const EXCUSES = ['TOO TIRED', 'TOMORROW', 'ONE MORE SHOW', 'NEXT WEEK'];
export const MONTAGE = [10.4, 14.0], EXAM = 14.3, MISSED = 14.7, TV_OFF = 17.0, PULL0 = 18.3, PULL_DT = 0.36, PULLS = 16;
export const BURST = 24.0, AT_DESK = 24.9, PASSED = 27.6, END = 30.2;
// when each row of bricks lands: two rows per slow excuse, then one row every 0.28 s
export const ROW_T = Array.from({ length: 20 }, (_, i) => i < 8 ? +(NIGHTS[i >> 1] + 0.55).toFixed(2) : +(MONTAGE[0] + 0.1 + (i - 8) * 0.28).toFixed(2));
export const PULL_T = Array.from({ length: PULLS }, (_, k) => +(PULL0 + k * PULL_DT).toFixed(2));
export const nightAt = t => {
  if (t < NIGHTS[0]) return 0;
  if (t < MONTAGE[0]) return NIGHTS.filter(n => t >= n).length;
  if (t < EXAM) return Math.min(89, Math.round(5 + 84 * (t - MONTAGE[0]) / (MONTAGE[1] - MONTAGE[0])));
  return Math.round(1 + 89 * ss(PULL0 + 0.3, PASSED - 0.2, t));
};

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const walk = (t0, t1, x0, x1, x = {}) => ({ t0, t1, act: 'walk', x0, x1, face: x1 > x0 ? 1 : -1, ...x });
const SOFA = { uaF: 30, faF: 40, uaB: 24, faB: 40, head: 4, lean: -4 };
const segs = [
  seg(0, NIGHTS[0], 'look', 470, 1, { pose: { head: -6 } }),
  walk(NIGHTS[0], NIGHTS[0] + 0.55, 470, 520),
  seg(NIGHTS[0] + 0.55, NIGHTS[0] + 1.1, 'stand', 520, 1, { pose: { lean: -8, head: -14 } }),
  walk(NIGHTS[0] + 1.1, NIGHTS[0] + 1.8, 520, COUCH_X),
  seg(NIGHTS[0] + 1.8, NIGHTS[1], 'sit', COUCH_X, -1, { pose: SOFA }),
];
for (let k = 1; k < 4; k++) segs.push(
  seg(NIGHTS[k], NIGHTS[k] + 0.55, 'stand', COUCH_X + 20, 1),
  seg(NIGHTS[k] + 0.55, NIGHTS[k] + 1.0, 'stand', COUCH_X + 20, 1, { pose: { lean: -8, head: -14 } }),
  seg(NIGHTS[k] + 1.0, k < 3 ? NIGHTS[k + 1] : TV_OFF - 0.4, 'sit', COUCH_X, -1, { pose: SOFA }));
segs.push(
  seg(TV_OFF - 0.4, TV_OFF + 0.1, 'point', COUCH_X + 10, -1),
  walk(TV_OFF + 0.1, PULL0 - 0.45, COUCH_X + 10, WALL_STAND));
for (let k = 0; k < PULLS; k++) {
  const p = PULL_T[k];
  segs.push(seg(p - 0.45 + (k ? 0.27 : 0), p, 'take', WALL_STAND, 1, { target: [WALL.x0 + 10, FEET - 4.5 * WALL.bh] }),
    seg(p, p + 0.09, 'take', WALL_STAND, 1, { pose: { lean: -2, uaF: 40, faF: 50 } }));
}
segs.push(
  seg(PULL_T[PULLS - 1] + 0.09, BURST + 0.15, 'stand', WALL_STAND, 1),
  walk(BURST + 0.15, AT_DESK, WALL_STAND, DESK_X),
  seg(AT_DESK, PASSED + 0.1, 'sit', DESK_X, 1, { pose: { lean: 24, head: 20, uaF: 48, faF: 58, uaB: 40, faB: 62 } }),
  seg(PASSED + 0.1, 99, 'cheer2', DESK_X - 20, 1));
export const HERO = { H, y: FEET, cap: true, segs };

export const SHOTS = [
  { id: 'room', t0: 0, cam: [[0, 540, 1010, 1.0], [MISSED, 545, 1000, 1.02]] },
  { id: 'missed', t0: MISSED, cam: [[MISSED, 740, 1060, 1.3], [TV_OFF - 0.5, 745, 1060, 1.36]] },
  { id: 'turn', t0: TV_OFF - 0.5, cam: [[TV_OFF - 0.5, 540, 1010, 1.0], [BURST, 545, 1000, 1.02], [PASSED, 600, 1040, 1.12], [DUR, 600, 1030, 1.1]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', 0, 0.22));
  ROW_T.forEach((t, i) => add(t + 0.25, 'thud', 0.1, i < 8 ? 0.22 : 0.1));
  NIGHTS.forEach(t => add(t + 0.7, 'tag', 0.1, 0.14));
  add(MISSED, 'thud', 0.3, 0.2); add(TV_OFF, 'switch', -0.6, 0.18);
  PULL_T.forEach((t, k) => add(t, k ? 'brush' : 'chime', 0, k ? 0.1 : 0.16, { dur: 0.25 }));
  add(BURST, 'swell', 0, 0.16, { dur: 1.2 });
  add(PASSED, 'chime', 0.4, 0.16); add(PASSED + 0.2, 'coin', 0.4, 0.14);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
