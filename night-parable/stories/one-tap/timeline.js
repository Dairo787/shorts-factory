// "One Tap" (Glow of Wealth, frictionless spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: an abstract idea made physical. One room at night: front door on the left, an armchair under a pendant lamp,
// a side table with his SAVINGS jar ($1,200), a dresser on the right. Every tap on his phone pulls a gold coin out of the
// jar and through the air into the phone, and a parcel lands by the door (FOOD $24, SHOES $60...). Night 1 to 30 the
// coins stream, the parcels pile up: 30 NIGHTS, $1,140 IN TAPS, SAVINGS $60. He stands, pulls the saved card out of the
// phone (the turn, the beat drop, gold) and locks it in the far drawer. Next night he taps: ENTER CARD; the coin rises,
// hesitates and drops back. +$24 KEPT. Month 1 to 6 he reads in the chair while the jar refills: $5,460 KEPT.
// Closing: MAKE BUYING HARD. MAKE SAVING EASY.
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 33, FEET = 1440;
export const DOOR = 250, WIN = [340, 880, 170, 200], SEAT = 640;
export const TABLE = { x0: 760, x1: 840, top: 1330 }, JAR = [800, 1330];
export const DRESSER = { x0: 880, x1: 1010, top: 1240 }, DRAWER_Y = 1262;
export const PILE_X = [345, 410, 475, 380, 540, 445, 510, 412, 477, 345, 445];
export const PILE_Y = [1440, 1440, 1440, 1387, 1440, 1387, 1387, 1334, 1334, 1387, 1281];
export const MONT = [5.6, 9.9], BROKE = 9.9, STAND = 12.0, DROP = 13.2, TO_DRESSER = [13.7, 14.7];
export const DRAWER = [14.7, 15.5], BACK = [15.5, 16.6], TEST = 17.0, TAP2 = 17.9, DOWN = 19.3;
export const MONTHS = [21.5, 26.8], FINAL = 27.0, END = 29.6;
export const SAVE0 = 1200, AFTER = 60, PER_MONTH = 900, FINAL_SAVED = 5460;
// taps: when the coin leaves the jar; the parcel lands 0.55 s later
const LABELS = ['FOOD $24', 'SHOES $60', 'GAME $15', 'FOOD $24', 'UPGRADE $9', 'HOODIE $40', 'FOOD $24', 'GADGET $45', 'FOOD $24', 'CASE $18', 'FOOD $24'];
const KINDS = ['bag', 'box', 'small', 'bag', 'small', 'box', 'bag', 'box', 'bag', 'small', 'bag'];
export const TAPS = [1.7, 3.4, ...Array.from({ length: 9 }, (_, i) => +(MONT[0] + 0.25 + i * 0.44).toFixed(2))]
  .map((t, i) => ({ t, land: +(t + 0.55).toFixed(2), label: LABELS[i], kind: KINDS[i], x: PILE_X[i], y: PILE_Y[i] }));
export const PILE_GONE = TEST;
export const REFILLS = Array.from({ length: 6 }, (_, i) => +(MONTHS[0] + 0.4 + i * 0.82).toFixed(2));

export const money = n => '$' + n.toLocaleString('en-US');
export const nightAt = t => Math.round(lerp(1, 30, ss(MONT[0] + 0.1, MONT[1] - 0.3, t)));
export const monthAt = t => Math.round(lerp(1, 6, ss(MONTHS[0] + 0.1, MONTHS[1] - 0.3, t)));
export function savedAt(t) {
  if (t < 2.25) return SAVE0;
  if (t < MONT[0]) return t < 3.95 ? SAVE0 - 24 : SAVE0 - 84;
  if (t < MONTHS[0]) return Math.round(lerp(SAVE0 - 84, AFTER, ss(MONT[0] + 0.2, MONT[1] - 0.3, t)));
  const n = REFILLS.filter(r => t >= r + 0.35).length; return AFTER + n * PER_MONTH;
}

const seg = (t0, t1, act, x0, face, extra = {}) => ({ t0, t1, act, x0, face, ...extra });
const PHONE = { lean: 9, head: 24, uaF: 28, faF: 100, uaB: 22, faB: 96 };
export const HERO = { H: 250, y: FEET, cap: true, segs: [
  seg(0, BROKE, 'sit', SEAT, 1, { pose: PHONE }),
  seg(BROKE, STAND, 'sit', SEAT, 1, { pose: { lean: 30, head: 30, uaF: 30, faF: 40, uaB: 20, faB: 30 } }),
  seg(STAND, 12.6, 'stand', SEAT, 1, { pose: { uaF: 30, faF: 95, head: 22 } }),
  seg(12.6, DROP, 'hold', SEAT, 1),
  seg(DROP, TO_DRESSER[0], 'take', SEAT, 1, { pose: { uaF: 60, faF: 40, head: 6, lean: -2 } }),
  { t0: TO_DRESSER[0], t1: TO_DRESSER[1], act: 'walk', x0: SEAT, x1: 855, face: 1 },
  seg(DRAWER[0], DRAWER[1], 'give', 855, 1, { target: [930, DRAWER_Y + 14] }),
  { t0: BACK[0], t1: BACK[1], act: 'walk', x0: 855, x1: SEAT, face: -1 },
  seg(BACK[1], TEST, 'sit', SEAT, 1),
  seg(TEST, 17.4, 'sit', SEAT, 1, { cut: true }),
  seg(17.4, 18.6, 'sit', SEAT, 1, { pose: PHONE }),
  seg(18.6, DOWN, 'sit', SEAT, 1, { pose: { ...PHONE, head: -6, lean: 2, faF: 90 } }),
  seg(DOWN, 19.9, 'sit', SEAT, 1, { target: [TABLE.x0 + 12, TABLE.top - 6] }),
  seg(19.9, MONTHS[0], 'sit', SEAT, 1, { pose: { lean: -4, head: -4 } }),
  seg(MONTHS[0], 99, 'sit', SEAT, 1, { pose: { lean: 8, head: 26, uaF: 30, faF: 80, uaB: 26, faB: 80 }, cut: true }),
] };

const C = z => FEET + 60 - 600 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,         cam: [[0, 610, C(1.42), 1.42], [MONT[0], 615, C(1.5), 1.5]] },
  { id: 'mont',   t0: MONT[0],   cam: [[MONT[0], 605, C(1.42), 1.42], [BROKE, 605, C(1.46), 1.46]] },
  { id: 'broke',  t0: BROKE,     cam: [[BROKE, 540, C(1.72), 1.72], [STAND, 545, C(1.8), 1.8]] },
  { id: 'turn',   t0: STAND,     cam: [[STAND, 760, C(1.6), 1.6], [DROP, 760, C(1.7), 1.7], [16.9, 770, C(1.64), 1.64]] },
  { id: 'test',   t0: TEST,      cam: [[TEST, 725, C(1.95), 1.95], [MONTHS[0], 730, C(2.05), 2.05]] },
  { id: 'months', t0: MONTHS[0], cam: [[MONTHS[0], 610, C(1.42), 1.42], [FINAL, 615, C(1.48), 1.48]] },
  { id: 'final',  t0: FINAL,     cam: [[FINAL, 610, C(1.4), 1.4], [DUR, 615, C(1.46), 1.46]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.26, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', (s.x0 - 540) / 700, 0.24);
  for (const p of TAPS) { add(p.t, 'tick', 0.2, 0.14); add(p.t + 0.3, 'coin', 0.2, 0.08); add(p.land, 'thud', -0.5, 0.1); }
  add(DROP, 'swell', 0, 0.15, { dur: 2 }); add(DROP, 'tag', 0, 0.14);
  add(DRAWER[0] + 0.1, 'clink', 0.4, 0.1); add(DRAWER[1] - 0.25, 'thud', 0.4, 0.1);
  add(TAP2, 'tick', 0.2, 0.14); add(TAP2 + 0.2, 'ping', 0.2, 0.08);
  for (const r of REFILLS) add(r + 0.35, 'coin', 0.2, 0.1);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
