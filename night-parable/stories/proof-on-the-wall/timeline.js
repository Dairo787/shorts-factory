// "Proof on the Wall" (Glow of Wealth, small wins and consistency). Pure data shared by story.js and ../../sfx.mjs.
// Shape: one figure against an obstacle (a setback). One room at night: a desk under a window on the left, a bare wall
// under a wall lamp. Day 1 he pins one small note to the wall (SAVED $5). Every night one more win (read 10 pages, ran a
// mile, studied an hour, applied for a job): day 1 to 60 the wall fills left to right and glows gold. Day 61: a letter
// stamped REJECTED, rain on the window, the room goes cold. He starts tearing the notes down; three fall to the floor.
// Then he looks at the wall: 60 days, 60 wins, the notes light up again in a wave. He pins the three back and adds win 61:
// TRIED AGAIN. Day 61 to 365 the notes spread over the whole wall; day 365 a new letter: HIRED. Closing: small wins, big proof.
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 38, FEET = 1440;
export const GRID = { x0: 470, y0: 990, sx: 54, sy: 44, w: 48, h: 36 }, LAMP = [740, 935], DESK = { x0: 100, x1: 340, y: 1300 }, WIN = { x0: 150, x1: 310, y0: 960, y1: 1160 };
const ROWS = [3, 2, 4, 1, 5, 0];
export const NOTE = k => { const c = Math.floor(k / 6), r = ROWS[k % 6]; return [GRID.x0 + c * GRID.sx + GRID.w / 2, GRID.y0 + r * GRID.sy + GRID.h / 2]; };
// the year wall: a finer grid over the whole wall, filled outwards from the centre
const BIG = []; for (let c = 0; c < 26; c++) for (let r = 0; r < 17; r++) { const x = 400 + c * 37, y = 770 + r * 33; if (Math.abs(x - 740) < 70 && y > 1250) continue; BIG.push([x, y]); }
BIG.sort((a, b) => Math.hypot(a[0] - 740, (a[1] - 1080) * 1.5) - Math.hypot(b[0] - 740, (b[1] - 1080) * 1.5));
export const BIGNOTE = BIG;
export const FIRST = 3.0, DAYS = [4.5, 11.6], LETTER = 12.6, TEAR = [16.5, 16.85, 17.2], WAVE = [18.2, 19.8], REPIN = [22.0, 22.3, 22.6];
export const PIN61 = 24.7, YEAR = [26.8, 31.6], HIRED = 32.2, END = 34.4;
export const dayAt = t => (t < DAYS[0] ? 1 : t < 12.2 ? Math.round(lerp(1, 60, ss(DAYS[0] + 0.1, DAYS[1], t))) : t < YEAR[0] ? 61 : Math.round(lerp(61, 365, ss(YEAR[0] + 0.1, YEAR[1], t))));
export const notesAt = t => (t < FIRST ? 0 : t < DAYS[0] ? 1 : t < 12.2 ? dayAt(t) : t < YEAR[0] ? (t >= PIN61 ? 61 : 60) : dayAt(t));
export const torn = (k, t) => k < 3 && t >= TEAR[k] && t < REPIN[k] + 0.4;           // note k is off the wall
export const cold = t => ss(12.9, 13.8, t) * (1 - ss(WAVE[0], WAVE[1] + 0.4, t));     // 0..1 the bad-day chill
export const lit = (x, t) => (t < 12.2 ? 1 : t < WAVE[0] ? 1 - 0.8 * ss(12.9, 13.8, t) : 0.2 + 0.8 * ss(0, 0.35, t - WAVE[0] - (WAVE[1] - WAVE[0]) * clamp((x - 470) / 540)));

export const HERO = { H: 280, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 1.9, act: 'walk', x0: 150, x1: 455, face: 1 },
  { t0: 1.9, t1: FIRST + 0.3, act: 'reach', x0: 455, face: 1, target: NOTE(0) },
  { t0: FIRST + 0.3, t1: 4.3, act: 'admire', x0: 455, face: 1 },
  { t0: 4.3, t1: 12.2, act: 'proud', x0: 400, face: 1, cut: true },
  { t0: 12.2, t1: 14.5, act: 'hold', x0: 300, face: 1, cut: true },
  { t0: 14.5, t1: 16.0, act: 'slump', x0: 300, face: 1 },
  { t0: 16.0, t1: 17.5, act: 'reach', x0: 455, face: 1, cut: true, target: NOTE(1) },
  { t0: 17.5, t1: 21.7, act: 'look', x0: 455, face: 1, pose: { head: -16 } },
  { t0: 21.7, t1: 23.0, act: 'reach', x0: 455, face: 1, target: NOTE(1) },
  { t0: 23.0, t1: 23.9, act: 'walk', x0: 455, x1: 640, face: 1 },
  { t0: 23.9, t1: PIN61 + 0.3, act: 'reach', x0: 640, face: 1, target: [740, 1300] },
  { t0: PIN61 + 0.3, t1: 26.6, act: 'admire', x0: 640, face: 1 },
  { t0: 26.6, t1: HIRED - 0.2, act: 'proud', x0: 640, face: 1, cut: true },
  { t0: HIRED - 0.2, t1: 33.3, act: 'hold', x0: 640, face: 1 },
  { t0: 33.3, t1: 99, act: 'cheer2', x0: 640, face: 1 },
] };

const C = z => 1440 - 540 / z;
export const SHOTS = [
  { id: 'first',  t0: 0,     cam: [[0, 430, C(1.7), 1.7], [1.9, 470, C(1.9), 1.9], [4.3, 480, C(2.05), 2.05]] },
  { id: 'days',   t0: 4.3,   cam: [[4.3, 690, C(1.3), 1.3], [12.2, 700, C(1.22), 1.22]] },
  { id: 'bad',    t0: 12.2,  cam: [[12.2, 420, C(1.75), 1.75], [16.0, 430, C(1.85), 1.85]] },
  { id: 'quit',   t0: 16.0,  cam: [[16.0, 560, C(1.55), 1.55], [17.5, 560, C(1.6), 1.6]] },
  { id: 'proof',  t0: 17.5,  cam: [[17.5, 690, C(1.15), 1.15], [21.7, 700, C(1.25), 1.25]] },
  { id: 'win61',  t0: 21.7,  cam: [[21.7, 640, C(1.45), 1.45], [26.6, 660, C(1.55), 1.55]] },
  { id: 'year',   t0: 26.6,  cam: [[26.6, 740, C(1.25), 1.25], [31.8, 760, C(0.95), 0.95], [DUR, 760, C(0.92), 0.92]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.4, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', (s.x0 - 540) / 700, 0.32);
  add(FIRST, 'clink', 0, 0.3); add(FIRST + 0.1, 'tag', 0, 0.25);
  for (let d = 2; d <= 60; d++) { const t = DAYS[0] + 0.1 + (DAYS[1] - DAYS[0] - 0.1) * Math.acos(1 - 2 * (d - 1) / 59) / Math.PI; if (d % 2 === 0) add(t, 'tick', 0.1, 0.24); }
  add(11.0, 'chime', 0, 0.22);
  add(LETTER - 0.2, 'unroll', -0.2, 0.25); add(LETTER + 0.3, 'thud', 0, 0.3); add(LETTER + 0.4, 'boom', 0, 0.16);
  add(12.9, 'rain', -0.3, 0.16, { dur: 6.2 });
  TEAR.forEach(t => add(t, 'brush', 0.1, 0.16));
  add(WAVE[0], 'swell', 0, 0.3, { dur: 2.6 }); for (let k = 0; k < 6; k++) add(WAVE[0] + k * 0.3, 'tink', -0.3 + k * 0.12, 0.14, { pitch: 1 + k * 0.06 });
  add(20.0, 'tag', 0, 0.3);
  REPIN.forEach(t => add(t + 0.3, 'clink', 0, 0.26));
  add(PIN61, 'clink', 0.1, 0.32); add(PIN61 + 0.05, 'tink', 0.1, 0.18, { big: true });
  for (let k = 0; k < 16; k++) add(YEAR[0] + 0.15 + k * (YEAR[1] - YEAR[0]) / 16.5, 'tick', 0, 0.24);
  add(HIRED - 0.1, 'unroll', 0, 0.22); add(HIRED + 0.4, 'chime', 0, 0.28); add(HIRED + 0.4, 'swell', 0, 0.3, { dur: 2.4 });
  add(END + 0.3, 'boom', 0, 0.22);
  return E.sort((a, b) => a.t - b.t);
}
