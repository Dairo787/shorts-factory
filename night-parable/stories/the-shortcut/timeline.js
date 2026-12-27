// "The Shortcut" (Glow of Wealth, decision-making). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a hard decision. A night street corner. He holds a jar: SAVED $1,000, he needs $2,000. A signpost: LONG WAY
// points left down a dark street of unlit lamps; SHORTCUT points right into an alley where a red neon booth promises
// 2X IN 7 DAYS. He takes the shortcut and pours the jar into the slot; day 1 to 7 the screen climbs to $2,000; he presses
// CASH OUT: ERROR, the neon dies, the shutter slams: CLOSED. SAVED $0. Back at the corner he turns to the long way (the
// turn): the first lamp lights gold. He walks; every lamp he passes is a month and drops $200 into the jar. Month 10:
// SAVED $2,000, the whole street lit behind him. Closing: THE LONG WAY GETS THERE.
import { walkSteps, track, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 36, FEET = 1440, H = 210;
export const CORNER_LAMP = 520, POST = 700, BOOTH = { x0: 1010, x1: 1190, top: 1110 }, ALLEY = 790;
export const SLOT = [1066, 1300], BUTTON = [1140, 1300];
export const LAMPS = Array.from({ length: 10 }, (_, k) => 330 - 380 * k);
export const POUR = [9.2, 10.2], DAYS = [10.5, 13.2], CRASH = 13.7, TURN = 16.0;
export const WALK0 = 16.4, WALK1 = 27.8, XW0 = 600, XW1 = -3180, END = 31.6;
export const heroXRoad = t => XW0 + (XW1 - XW0) * clamp((t - WALK0) / (WALK1 - WALK0));
export const PASS = LAMPS.map(x => +(WALK0 + (XW0 - x) / (XW0 - XW1) * (WALK1 - WALK0)).toFixed(2));   // when he walks under lamp k
export const litAt = (k, t) => (k === 0 ? t >= TURN - 0.25 : t >= PASS[k] - 0.15);
export const passed = t => PASS.filter(p => t >= p + 0.45).length;              // coins in the jar (one per lamp, +$200)
export const dayAt = t => (t < DAYS[0] ? 1 : Math.min(7, 1 + Math.floor(7 * (t - DAYS[0]) / (DAYS[1] - DAYS[0]))));
export const screenAt = t => (t < POUR[1] ? 0 : 1000 + Math.round(1000 * (dayAt(t) - 1) / 6 / 10) * 10 * (t >= DAYS[0] ? 1 : 0));
export function savedAt(t) {
  if (t < POUR[0]) return 1000;
  if (t < TURN) return Math.max(0, Math.round(1000 * (1 - clamp((t - POUR[0]) / (POUR[1] - POUR[0]))) / 10) * 10);
  return 200 * passed(t);
}

export const HERO = { H, y: FEET, cap: true, segs: [
  { t0: 0, t1: 4.6, act: 'stand', x0: 600, face: 1, carry: true },
  { t0: 4.6, t1: 5.7, act: 'look', x0: 600, face: -1, carry: true },
  { t0: 5.7, t1: 7.0, act: 'look', x0: 600, face: 1, carry: true },
  { t0: 7.0, t1: 9.0, act: 'walk', x0: 600, x1: 975, face: 1, carry: true },
  { t0: 9.0, t1: 10.5, act: 'give', x0: 975, face: 1, target: SLOT },
  { t0: 10.5, t1: 13.2, act: 'stand', x0: 975, face: 1, pose: { head: -6 } },
  { t0: 13.2, t1: 13.9, act: 'reach', x0: 975, face: 1, target: BUTTON },
  { t0: 13.9, t1: 14.6, act: 'look', x0: 975, face: 1, pose: { lean: -8 } },
  { t0: 14.6, t1: 16.0, act: 'slump', x0: 975, face: 1 },
  { t0: TURN, t1: WALK0, act: 'stand', x0: XW0, face: -1, cut: true, carry: true },
  { t0: WALK0, t1: WALK1, act: 'walk', x0: XW0, x1: XW1, face: -1, carry: true },
  { t0: WALK1, t1: 28.4, act: 'stand', x0: XW1, face: -1, carry: true },
  { t0: 28.4, t1: 99, act: 'hold', x0: XW1, face: 1, pose: { uaF: 150, faF: 10, head: -18, lean: -4 } },
] };

const C = z => FEET - 520 / z;
export const SHOTS = [
  { id: 'open',  t0: 0,     cam: [[0, 820, C(1.42), 1.42], [4.4, 810, C(1.48), 1.48]] },
  { id: 'fork',  t0: 4.4,   cam: [[4.4, 650, 1230, 1.75], [7.0, 660, 1230, 1.85]] },
  { id: 'alley', t0: 7.0,   cam: [[7.0, 820, C(1.4), 1.4], [9.0, 980, C(1.6), 1.6], [13.4, 990, C(1.7), 1.7], [14.0, 990, C(1.55), 1.55]] },
  { id: 'road',  t0: TURN,  cam: [[TURN, 560, C(1.55), 1.55], [WALK0, 540, C(1.5), 1.5], ...track(WALK0, WALK1, t => [heroXRoad(t) - 110, C(1.3), 1.3])] },
  { id: 'goal',  t0: WALK1, cam: [[WALK1, XW1 - 110, C(1.3), 1.3], [31.2, XW1 + 20, C(1.45), 1.45]] },
  { id: 'end',   t0: 31.2,  cam: [[31.2, XW1 + 360, C(0.95), 0.95], [DUR, XW1 + 420, C(0.82), 0.82]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach((t, i) => { if (i % 2 === 0) add(t, 'step', 0, 0.25); });
  add(1.2, 'tag', 0, 0.2); add(4.7, 'tag', -0.3, 0.15); add(5.8, 'tag', 0.3, 0.15);
  for (let k = 0; k < 6; k++) add(POUR[0] + k * 0.16, 'clink', 0.3, 0.12, { pitch: 1 + k * 0.04 });
  for (let d = 1; d < 7; d++) add(DAYS[0] + d * (DAYS[1] - DAYS[0]) / 7, 'tick', 0.3, 0.16);
  add(CRASH, 'powerdown', 0.3, 0.06); add(CRASH + 0.35, 'thud', 0.3, 0.08);
  add(TURN, 'switch', -0.2, 0.18); add(TURN + 0.05, 'swell', 0, 0.2, { dur: 2.2 });
  PASS.forEach((p, i) => { if (i > 0) add(p - 0.15, 'switch', 0, 0.1); add(p + 0.45, 'coin', 0, 0.15, { pitch: 1 + i * 0.03 }); });
  add(28.6, 'chime', 0, 0.18); add(END + 0.2, 'boom', 0, 0.14);
  return E.sort((a, b) => a.t - b.t);
}
