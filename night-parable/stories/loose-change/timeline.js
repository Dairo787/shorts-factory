// "Loose Change" (Glow of Wealth, small amounts add up). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a system being built. One room at night: the front door, a small table with a wall shelf above it, a couch under
// the window. Every night he comes in and tosses his change on the table: +$2. It rolls off, under the couch, gets spent
// (DAY 1 to 30: $60 GONE). He lifts the couch cushion: a few cold coins. $730 A YEAR. LOST. So he builds a system: one
// glass jar on the table by the door, a card EVERY NIGHT, a shelf for FULL JARS. Every night the change goes into the
// jar (gold); DAY 1 to 182 the first jar fills ($365) and goes on the shelf; YEAR 1 to 5 the shelf fills with ten glowing
// jars: 10 JARS. $3,650. Closing: KEEP THE SMALL CHANGE. IT ADDS UP. ($2 a day x 365 = $730 a year; a jar = half a year.)
export const FPS = 30, DUR = 33, FEET = 1440, H = 250;
export const DOOR = { x0: 60, x1: 200, y0: 1130 }, TABLE = { x0: 280, x1: 490, y: 1250 }, JAR = [430, 1250];
export const SHELF = { x0: 262, x1: 508, ys: [1050, 930] }, CARD = [595, 990], COUCH = { x0: 650, x1: 970, seat: 1365, back: 1235 };
export const WIN = { x: 700, y: 840, w: 220, h: 200 }, LAMP_X = 560;
export const slotPos = k => [SHELF.x0 + 26 + (k % 5) * 48.5, SHELF.ys[Math.floor(k / 5)]];

export const TOSS = 1.8, DAYS = [3.4, 8.4], GONE = 7.0, CUSH = 8.6, LIFT = 9.5, LOST = 9.9, JARIN = 12.3, CARDIN = 13.0, SHELFIN = 13.7;
export const NIGHT = 14.8, DROP1 = 16.0, FILL = [16.6, 21.0], YEARS = [21.4, 27.0], SHOW = 27.0, CLOSE = 30.0;
// jar k (0..9) is full at fullT(k) and flies to its shelf slot in 0.5 s
export const fullT = k => (k === 0 ? FILL[1] : YEARS[0] + 0.3 + (k - 1) * (YEARS[1] - YEARS[0] - 0.9) / 8);
export const jarLevel = t => {                                     // fill of the jar on the table, 0..1
  if (t < JARIN) return 0; if (t < DROP1 + 0.3) return 0; if (t < FILL[0]) return 0.03;
  if (t < FILL[1]) return 0.03 + 0.97 * (t - FILL[0]) / (FILL[1] - FILL[0]);
  for (let k = 1; k < 10; k++) { const a = fullT(k - 1) + 0.5, b = fullT(k); if (t >= fullT(k - 1) && t < a) return 0; if (t >= a && t < b) return (t - a) / (b - a); }
  return 0;
};
export const jarsOnShelf = t => { let n = 0; for (let k = 0; k < 10; k++) if (t >= fullT(k) + 0.5) n++; return n; };
export const jarOnTable = t => t >= JARIN;
export const savedAt = t => (t < DROP1 + 0.3 ? 0 : t < FILL[0] ? 2 : t < FILL[1] ? Math.round(2 + 363 * (t - FILL[0]) / (FILL[1] - FILL[0])) :
  Math.min(3650, 365 * jarsOnShelf(t) + Math.round(365 * jarLevel(t))));
const c01 = u => Math.max(0, Math.min(1, u));
export const dayA = t => Math.round(1 + 29 * c01((t - DAYS[0] - 0.1) / (GONE - 0.3 - DAYS[0])));
export const dayB = t => Math.round(1 + 181 * c01((t - FILL[0]) / (FILL[1] - FILL[0])));
export const yearAt = t => Math.round(1 + 4 * c01((t - YEARS[0] - 0.2) / (YEARS[1] - YEARS[0] - 0.7)));
export const money = n => '$' + Math.round(n).toLocaleString('en-US');
// the nightly coin throws: [t, into the jar?]
export const NIGHTS_A = Array.from({ length: 7 }, (_, k) => 3.5 + k * 0.5);
export const DROPS_B = [DROP1, ...Array.from({ length: 9 }, (_, k) => FILL[0] + 0.15 + k * 0.48)];

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const SIT = { sit: 0.3 };
const segs = [
  seg(0, 0.3, 'off', 130, 1),
  seg(0.3, 1.5, 'walk', 130, 1, { x1: 350 }),
  seg(1.5, 2.3, 'give', 350, 1),
  seg(2.3, 3.3, 'walk', 350, 1, { x1: 800 }),
  seg(3.3, CUSH, 'sit', 800, -1, { pose: { ...SIT, head: 18, uaF: 30, faF: 100, uaB: 22, faB: 96, lean: 9 } }),
  seg(CUSH, LIFT - 0.3, 'stand', 760, -1, { cut: true }),
  seg(LIFT - 0.3, LIFT + 0.2, 'pick', 760, -1),
  seg(LIFT + 0.2, 11.4, 'slump', 760, -1, { pose: { lean: 18, head: 26 } }),
  seg(11.4, JARIN - 0.1, 'walk', 760, -1, { x1: 350 }),
  seg(JARIN - 0.1, CARDIN - 0.1, 'give', 350, 1),
  seg(CARDIN - 0.1, CARDIN + 0.5, 'reach', 470, 1, { cut: true }),
  seg(CARDIN + 0.5, NIGHT, 'proud', 470, 1),
  seg(NIGHT, DROP1 - 0.3, 'walk', 130, 1, { x1: 350, cut: true }),
];
for (const d of DROPS_B) segs.push(seg(d - 0.2, d + 0.2, 'give', 350, 1), seg(d + 0.2, d + 0.28, 'stand', 350, 1));
segs.push(seg(YEARS[0], SHOW, 'give', 350, 1, { cut: true, pose: { uaF: 62 } }));
segs.push(seg(SHOW, 99, 'admire', 580, -1, { cut: true }));
export const HERO = { H, y: FEET, cap: true, segs: segs.sort((a, b) => a.t0 - b.t0) };

const C = z => FEET - 460 / z;
export const SHOTS = [
  { id: 'room',   t0: 0,      cam: [[0, 520, C(1.12), 1.12], [DAYS[0], 520, C(1.15), 1.15]] },
  { id: 'days',   t0: DAYS[0], cam: [[DAYS[0], 530, C(1.16), 1.16], [CUSH, 540, C(1.19), 1.19]] },
  { id: 'couch',  t0: CUSH,   cam: [[CUSH, 780, C(1.5), 1.5], [11.4, 770, C(1.56), 1.56]] },
  { id: 'system', t0: 11.4,   cam: [[11.4, 470, C(1.3), 1.3], [NIGHT, 430, C(1.36), 1.36]] },
  { id: 'night',  t0: NIGHT,  cam: [[NIGHT, 400, C(1.28), 1.28], [YEARS[0], 410, C(1.3), 1.3]] },
  { id: 'years',  t0: YEARS[0], cam: [[YEARS[0], 500, C(1.15), 1.15], [SHOW, 490, C(1.18), 1.18]] },
  { id: 'shelf',  t0: SHOW,   cam: [[SHOW, 420, C(1.35) - 80, 1.35], [CLOSE, 420, C(1.42) - 80, 1.42]] },
  { id: 'end',    t0: CLOSE,  cam: [[CLOSE, 520, C(1.1), 1.1], [DUR, 520, C(1.07), 1.07]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.38, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const c of CUTS) add(c - 0.12, 'whoosh', 0, 0.12, { dur: 0.45 });
  add(0.25, 'door', -0.7, 0.1); add(NIGHT, 'door', -0.7, 0.1);
  add(TOSS, 'clink', -0.2, 0.08); for (const t of NIGHTS_A) add(t, 'clink', -0.1, 0.05);
  add(LIFT, 'brush', 0.4, 0.06);
  add(JARIN, 'chime', 0, 0.2); add(JARIN + 0.05, 'swell', 0, 0.18, { dur: 1.6 }); add(CARDIN + 0.3, 'tag', 0.2, 0.1);
  for (const d of DROPS_B) add(d + 0.25, 'coin', -0.1, 0.05);
  for (let k = 0; k < 10; k++) add(fullT(k) + 0.5, 'tink', -0.2, 0.05);
  add(SHOW, 'swell', 0, 0.18, { dur: 2 });
  add(CLOSE + 0.2, 'boom', 0, 0.1);
  return E.sort((a, b) => a.t - b.t);
}
