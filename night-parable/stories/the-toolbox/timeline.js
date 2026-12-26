// "The Toolbox" (Glow of Wealth, asset building). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a system being built. A bare garage at night: a workbench and a pegboard with six painted tool outlines, all
// empty. He has $100. On the bench two boxes: SNEAKERS $100 and DRILL $100. He reaches for the sneakers, stops, takes the
// drill: its outline on the board lights gold (the turn). He drills at the bench, small jobs pay (+$40, +$60, +$80...).
// Month 1 to 12: every few months the earnings buy the next tool (saw, hammer, wrench, level, tape) and each one fills
// its outline in gold while EARNS $/MO climbs from $400 to $3,000. Year 1: the board glows, TOOLS $500, EARNED $20,000.
// Closing: BUY TOOLS, NOT STATUS. (12 months at 400, 400, 900, 900, 1,400, 1,400, 1,900, 1,900, 2,400, 2,400, 3,000,
// 3,000 = $20,000; tools 100 + 250 + 30 + 40 + 60 + 20 = $500.)
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 35, FEET = 1440, BENCH = { x0: 130, x1: 680, y: 1262 }, BOARD = { x0: 190, x1: 890, y0: 850, y1: 1180 };
export const LAMP = [540, 770], DOOR = 960, JAR = [628, 1262];
export const TOOLS = [
  { name: 'DRILL', x: 320, y: 960, cost: 100 }, { name: 'SAW', x: 560, y: 960, cost: 250 }, { name: 'HAMMER', x: 790, y: 975, cost: 30 },
  { name: 'WRENCH', x: 320, y: 1105, cost: 40 }, { name: 'LEVEL', x: 560, y: 1110, cost: 60 }, { name: 'TAPE', x: 790, y: 1105, cost: 20 }];
export const BOX = { shoe: 300, drill: 520 };
export const TURN = 6.6, BUY = [TURN, 15.3, 17.0, 18.7, 20.4, 22.1], JOBS = [8.4, 9.6, 10.8, 12.0], MONTHS = [13.9, 23.2], END = 29.6;
export const RATES = [400, 900, 1400, 1900, 2400, 3000];
export const owned = t => BUY.filter(b => t >= b).length;
export const monthAt = t => (t < MONTHS[0] ? 1 : Math.round(lerp(1, 12, ss(MONTHS[0] + 0.1, MONTHS[1], t))));
export const rateAt = t => (t < TURN ? 0 : RATES[owned(t) - 1]);
const JOBPAY = [40, 60, 80, 120];
export function earnedAt(t) {
  if (t < MONTHS[0]) { let s = 0; JOBS.forEach((j, i) => { if (t >= j) s += JOBPAY[i]; }); return s; }
  const m = lerp(1, 12, ss(MONTHS[0] + 0.1, MONTHS[1], t)), monthly = [400, 400, 900, 900, 1400, 1400, 1900, 1900, 2400, 2400, 3000, 3000];
  let s = 0; for (let k = 0; k < 12; k++) s += monthly[k] * clamp(m - k); return Math.round(s / 100) * 100;
}

export const HERO = { H: 250, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 2.2, act: 'walk', x0: DOOR, x1: 560, face: -1 },
  { t0: 2.2, t1: 3.6, act: 'stand', x0: 560, face: -1 },
  { t0: 3.6, t1: 4.3, act: 'stand', x0: 410, face: -1, cut: true },
  { t0: 4.3, t1: 5.2, act: 'reach', x0: 410, face: -1, target: [BOX.shoe, 1230], pose: { uaF: 80 } },
  { t0: 5.2, t1: 5.7, act: 'look', x0: 410, face: 1, pose: { head: 10 } },
  { t0: 5.7, t1: 6.3, act: 'take', x0: 410, face: 1, target: [BOX.drill, 1220] },
  { t0: 6.3, t1: 7.3, act: 'hold', x0: 410, face: 1, pose: { uaF: 60, faF: 70, head: -6 } },
  { t0: 7.3, t1: 13.4, act: 'paint', x0: 380, face: 1, cut: true },
  { t0: 13.4, t1: 23.4, act: 'paint', x0: 380, face: 1, cut: true },
  { t0: 23.4, t1: 25.0, act: 'proud', x0: 420, face: 1, cut: true },
  { t0: 25.0, t1: 99, act: 'cheer2', x0: 420, face: 1 },
] };
export const holdsDrill = t => t >= 6.0 && t < 23.4;

const C = z => 1440 - 540 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,    cam: [[0, 560, C(1.05), 1.05], [3.6, 560, C(1.1), 1.1]] },
  { id: 'choice', t0: 3.6,  cam: [[3.6, 420, 1150, 1.9], [TURN, 430, 1130, 2.0], [7.3, 470, 1080, 1.75]] },
  { id: 'work',   t0: 7.3,  cam: [[7.3, 460, C(1.45), 1.45], [13.4, 470, C(1.55), 1.55]] },
  { id: 'months', t0: 13.4, cam: [[13.4, 540, C(1.12), 1.12], [23.4, 540, C(1.18), 1.18]] },
  { id: 'year',   t0: 23.4, cam: [[23.4, 540, C(1.22), 1.22], [DUR, 540, C(1.05), 1.05]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.3, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', (s.x0 - 540) / 700, 0.3);
  add(0.3, 'door', 0.5, 0.2); add(1.8, 'tag', 0, 0.22); add(3.9, 'tag', -0.2, 0.2); add(4.2, 'tag', 0.2, 0.2);
  BUY.forEach((b, i) => { add(b, 'clink', 0, 0.2); add(b + 0.05, 'tink', 0, 0.12, { pitch: 1 + i * 0.08, big: i === 0 }); });
  add(TURN, 'swell', 0, 0.2, { dur: 2.2 });
  for (let k = 0; k < 6; k++) add(7.6 + k * 0.9, 'screw', 0.1, 0.12);
  JOBS.forEach((j, i) => { add(j, 'coin', 0.2, 0.16, { pitch: 1 + i * 0.05 }); add(j + 0.05, 'tag', 0, 0.18); });
  for (let k = 0; k < 11; k++) add(MONTHS[0] + 0.3 + k * (MONTHS[1] - MONTHS[0]) / 11.5, 'tick', 0, 0.2);
  add(24.0, 'register', 0, 0.2); add(24.6, 'chime', 0, 0.22); add(END + 0.3, 'boom', 0, 0.16);
  return E.sort((a, b) => a.t - b.t);
}
