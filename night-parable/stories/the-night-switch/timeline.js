// "The Night Switch" (Glow of Wealth, how you use the evening). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. One apartment building at night, two neighbours in identical ground-
// floor flats: TV, couch, a desk with a lamp, PAY $2,500/MO each, the same free hours after 9 PM. Both watch TV. The right
// one stands up, switches the TV off and pulls the desk lamp on (gold). Night 1 to 365 he studies at the desk (books pile
// up, certificates on the wall) while the left one keeps watching. HIRED +$1,500/MO. Then the building in long shot: each
// year his gold window moves one floor up ($5,500, $7,000, $9,000 a month) while the ground-floor window keeps its blue TV
// flicker ($2,500). Top floor, then the same couch downstairs. Dawn: the top window glows in the sunrise.
// Closing: SAME NIGHTS. DIFFERENT LIVES.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 33, FEET = 1440, H = 150, FLOOR_H = 300;
export const L0 = 140, R0 = 550, FW = 390;                   // left and right flat x (flat width 390)
export const ROOMS = 3.0, STAND = 5.4, TV_OFF = 5.9, LAMP_ON = 7.0, NIGHTS = [9.6, 13.8], HIRED = 14.2;
export const WIDE = 15.6, UP = [16.8, 18.8, 20.8], TOP = 22.6, GROUND = 25.0, DAWN = 27.4, END = 28.8;
export const PAY_L = 2500, PAY_R = [4000, 5500, 7000, 9000];
export const money = n => '$' + n.toLocaleString('en-US');
export const floorAt = t => UP.filter(u => t >= u).length;          // the hero's floor (0 = ground)
export const yb = k => FEET - k * FLOOR_H;                           // floor line of floor k
export const nightAt = t => Math.round(1 + 364 * Math.min(1, Math.max(0, (t - NIGHTS[0] - 0.1) / (NIGHTS[1] - 0.3 - NIGHTS[0]))) ** 1.6);
export const yearAt = t => Math.min(4, 1 + floorAt(t));
export const booksAt = t => (t < NIGHTS[0] ? 1 : Math.min(7, 1 + Math.floor(6 * (t - NIGHTS[0]) / (NIGHTS[1] - NIGHTS[0]))));
export const certsAt = t => (t < NIGHTS[0] + 1.2 ? 0 : Math.min(3, 1 + Math.floor(3 * (t - NIGHTS[0] - 1.2) / (NIGHTS[1] - NIGHTS[0] - 1.2))));

const SOFA = { uaF: 30, faF: 40, uaB: 24, faB: 40, head: 4, lean: -4 };
const DESKP = { lean: 24, head: 20, uaF: 48, faF: 58, uaB: 40, faB: 62 };
const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const desk = (t0, t1, k = 0, x = {}) => seg(t0, t1, 'sit', R0 + 282, 1, { y0: yb(k), pose: DESKP, ...x });
export const HERO = { H, y: FEET, cap: true, segs: [
  seg(0, STAND, 'sit', R0 + 200, -1, { pose: SOFA }),
  seg(STAND, STAND + 0.25, 'stand', R0 + 205, -1),
  seg(STAND + 0.25, TV_OFF + 0.25, 'point', R0 + 205, -1),
  { t0: TV_OFF + 0.25, t1: 6.75, act: 'walk', x0: R0 + 205, x1: R0 + 300, face: 1 },
  seg(6.75, 7.3, 'reach', R0 + 300, 1, { target: [R0 + 352, yb(0) - 112] }),
  desk(7.3, HIRED),
  seg(HIRED, WIDE, 'cheer2', R0 + 290, 1),
  desk(WIDE, UP[0] - 0.3, 0, { cut: true }),
  { t0: UP[0] - 0.3, t1: UP[0] + 0.3, act: 'off' },
  desk(UP[0] + 0.3, UP[1] - 0.3, 1),
  { t0: UP[1] - 0.3, t1: UP[1] + 0.3, act: 'off' },
  desk(UP[1] + 0.3, UP[2] - 0.3, 2),
  { t0: UP[2] - 0.3, t1: UP[2] + 0.3, act: 'off' },
  desk(UP[2] + 0.3, TOP + 1.2, 3),
  seg(TOP + 1.2, 99, 'proud', R0 + 282, 1, { y0: yb(3) }),
] };
export const LEFT = { H, y: FEET, cap: true, segs: [
  seg(0, NIGHTS[0], 'sit', L0 + 200, -1, { pose: SOFA }),
  seg(NIGHTS[0], 99, 'sit', L0 + 200, -1, { pose: { ...SOFA, lean: -12, head: 10 }, ph: 1 }),
] };

export const SHOTS = [
  { id: 'wide0', t0: 0, cam: [[0, 540, 760, 0.95], [ROOMS, 540, 800, 1.0]] },
  { id: 'rooms', t0: ROOMS, cam: [[ROOMS, 540, 1170, 1.35], [WIDE, 545, 1170, 1.4]] },
  { id: 'wide', t0: WIDE, cam: [[WIDE, 540, 760, 0.95], [TOP, 540, 740, 0.97]] },
  { id: 'top', t0: TOP, cam: [[TOP, 745, yb(3) - 150, 1.9], [GROUND, 745, yb(3) - 150, 2.0]] },
  { id: 'ground', t0: GROUND, cam: [[GROUND, 335, yb(0) - 150, 1.9], [DAWN, 335, yb(0) - 150, 2.0]] },
  { id: 'dawn', t0: DAWN, cam: [[DAWN, 540, 780, 0.97], [DUR, 540, 740, 0.94]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', 0.3, 0.2));
  add(TV_OFF, 'switch', 0.3, 0.18); add(LAMP_ON, 'switch', 0.4, 0.18); add(LAMP_ON + 0.05, 'swell', 0.3, 0.14, { dur: 1.6 });
  for (let k = 0; k < 7; k++) add(NIGHTS[0] + 0.3 + k * 0.6, 'tick', 0.3, 0.1);
  add(HIRED, 'chime', 0.3, 0.16);
  UP.forEach((u, i) => { add(u - 0.3, 'whoosh', 0.3, 0.16, { dur: 0.6 }); add(u + 0.3, 'tink', 0.3, 0.14, { pitch: 1 + i * 0.12 }); });
  add(DAWN + 0.3, 'swell', 0, 0.14, { dur: 2.4 });
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
