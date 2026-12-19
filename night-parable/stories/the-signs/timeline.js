// "The Signs" (Glow of Wealth #2, focus vs distraction). Pure data shared by story.js (picture) and ../../sfx.mjs (sound).
// One figure walks a long night street toward a lit door (GOAL). Neon signs switch on as it passes and throw glowing
// threads that hook its head and slow it down; it gets pulled into a "JUST 5 MIN" shop and loses a month; it comes
// out, snaps the threads and walks on; new signs throw threads that no longer catch; it reaches the door.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 42, FEET = 1440;

export const SIGNS = [   // x = sign centre on the facade, text, colour, time it switches on
  { x: 820, text: 'SCROLL', col: [1, 0.25, 0.32], on: 5.4, size: 66 },
  { x: 1360, text: 'PARTY', col: [0.35, 0.62, 1], on: 7.6, size: 70 },
  { x: 1900, text: 'JUST 5 MIN', col: [1, 0.32, 0.66], on: 9.6, size: 54 },
  { x: 2480, text: 'SKIP TODAY', col: [0.3, 1, 0.72], on: 25.2, size: 54 },
  { x: 3000, text: 'TOMORROW', col: [0.72, 0.42, 1], on: 27.4, size: 56 },
  { x: 3520, text: 'SLEEP IN', col: [1, 0.84, 0.25], on: 29.6, size: 62 },
];
export const SIGN_Y = 965;
// Threads: from sign i to the head. 'hook' threads attach at t and hold until snap; 'miss' threads shoot and break.
export const THREADS = [
  { sign: 0, t: 5.9, snap: 22.0 },
  { sign: 1, t: 8.1, snap: 22.65 },
  { sign: 2, t: 10.0, snap: 23.3 },
  { sign: 3, t: 25.7, miss: 26.2 },
  { sign: 4, t: 27.9, miss: 28.4 },
  { sign: 5, t: 30.1, miss: 30.6 },
];
export const DOOR_X = 4200, LAMPS = [540, 1640, 2740, 3840];
export const SHOP_DOOR = 1685;                 // the JUST 5 MIN shop door
export const DOOR_OPEN = 34.6;

export const SHOTS = [
  { id: 'goal',   t0: 0,    cam: [[0, 4200, 1170, 1.55], [2.6, 4200, 1190, 1.72]] },
  { id: 'start',  t0: 2.6,  cam: [[2.6, 380, 1270, 2.0], [5.0, 520, 1250, 1.65]] },
  { id: 'walk1',  t0: 5.0,  cam: null },          // tracking, filled in below
  { id: 'inside', t0: 11.6, cam: [[11.6, 1960, 1290, 2.5], [15.4, 1950, 1285, 2.75]] },
  { id: 'dim',    t0: 15.4, cam: [[15.4, 4200, 1170, 1.55], [17.4, 4200, 1175, 1.6]] },
  { id: 'exit',   t0: 17.4, cam: [[17.4, 1760, 1180, 1.45], [20.6, 1770, 1205, 1.62]] },
  { id: 'snap',   t0: 20.6, cam: [[20.6, 1770, 1335, 2.3], [24.4, 1770, 1330, 2.5]] },
  { id: 'walk2',  t0: 24.4, cam: null },
  { id: 'arrive', t0: 34.2, cam: [[34.2, 4080, 1190, 1.3], [38.0, 4180, 1180, 1.5]] },
  { id: 'end',    t0: 38.0, cam: [[38.0, 3880, 1110, 0.95], [42, 3700, 1080, 0.78]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export const YOU = { H: 200, y: FEET, segs: [
  { t0: 0, t1: 2.6, act: 'off', x0: 320, face: 1 },
  { t0: 2.6, t1: 4.4, act: 'look', x0: 320, face: 1 },
  { t0: 4.4, t1: 6.0, act: 'walk', x0: 320, x1: 736, face: 1 },
  { t0: 6.0, t1: 8.4, act: 'walk', x0: 736, x1: 1240, face: 1 },
  { t0: 8.4, t1: 10.2, act: 'walk', x0: 1240, x1: 1528, face: 1 },
  { t0: 10.2, t1: 11.6, act: 'walk', x0: 1528, x1: 1685, face: 1 },
  { t0: 11.6, t1: 17.4, act: 'off', x0: SHOP_DOOR, face: 1 },
  { t0: 17.4, t1: 18.6, act: 'walk', x0: SHOP_DOOR, x1: 1760, face: 1 },
  { t0: 18.6, t1: 20.9, act: 'slump', x0: 1760, face: 1 },
  { t0: 20.9, t1: 23.7, act: 'reach', x0: 1760, face: 1 },
  { t0: 23.7, t1: 24.4, act: 'proud', x0: 1760, face: 1 },
  { t0: 24.4, t1: 34.2, act: 'walk', x0: 1760, x1: 4060, face: 1 },
  { t0: 34.2, t1: 35.6, act: 'walk', x0: 4060, x1: 4200, face: 1 },
  { t0: 35.6, t1: 99, act: 'proud', x0: 4200, face: 1 },
] };
// inside the shop: seated on a stool behind the window, on the phone
export const YOU_IN = { H: 150, y: 1332, segs: [
  { t0: 0, t1: 11.6, act: 'off', x0: 1930, face: 1 },
  { t0: 11.6, t1: 15.4, act: 'sit', x0: 1930, face: 1, pose: { uaF: 28, faF: 104, head: 26, lean: 10 } },
  { t0: 15.4, t1: 99, act: 'off', x0: 1930, face: 1 },
] };
const yx = t => { for (const s of YOU.segs) if (t >= s.t0 && t <= s.t1 && s.act === 'walk') return s.x0 + (s.x1 - s.x0) * (t - s.t0) / (s.t1 - s.t0); return null; };
const trackKeys = (t0, t1, lead, cy, z) => { const out = []; for (let t = t0; t < t1 + 1e-6; t += 0.25) out.push([Math.min(t, t1), (yx(Math.min(t, t1)) ?? 0) + lead, cy, z]); return out; };
SHOTS[2].cam = trackKeys(5.0, 11.6, 150, 1160, 1.15);
SHOTS[7].cam = trackKeys(24.4, 34.2, 190, 1150, 1.1);

// goal door brightness
export function goalLv(t) {
  if (t < 15.4) return 1;
  if (t < 24.4) return 0.32 + 0.06 * Math.sin(t * 23) * Math.sin(t * 7);
  if (t < DOOR_OPEN) return 0.55 + 0.45 * (t - 24.4) / (DOOR_OPEN - 24.4);
  return 1 + 0.9 * Math.min(1, (t - DOOR_OPEN) / 0.6);
}

// Sound events: { t, k, pan, gain, ... } (kinds live in ../../sfx.mjs)
export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'swell', 0, 0.8, { dur: 2.6 });
  add(0.3, 'tag', 0, 0.6); add(2.75, 'tag', 0, 0.6);
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, t === 24.4 ? 0.9 : 0.5, { dur: 0.45 });
  SIGNS.forEach((s, i) => { add(s.on, 'zap', 0.3, 0.55, { dur: 0.22 }); add(s.on + 0.25, 'hum', 0.25, 0.7, { dur: i < 3 ? 11.3 - s.on : 34.1 - s.on }); });
  for (const th of THREADS) {
    add(th.t, 'ping', 0.2, th.miss ? 0.55 : 0.85, { hi: th.sign === 1 });
    if (th.snap) add(th.snap, 'snap', 0, 1);
    if (th.miss) add(th.miss, 'snap', 0.15, 0.55);
  }
  add(11.6, 'room', 0, 0.8, { dur: 3.8 });
  add(11.6, 'clock', 0.1, 0.55, { dur: 3.8, rate: 0.12 });
  for (let k = 0; k < 9; k++) add(11.9 + k * 0.38, 'tag', 0.2, 0.25);
  add(15.4, 'crackle', 0, 0.5); add(16.1, 'crackle', 0, 0.4);
  add(20.95, 'tag', 0, 0.3);
  add(23.75, 'swell', 0, 0.5, { dur: 1.2 });
  add(DOOR_OPEN, 'door', 0, 0.9);
  add(DOOR_OPEN + 0.25, 'swell', 0, 0.9, { dur: 3.2 });
  add(35.6, 'chime', 0, 0.6);
  add(38.2, 'boom', 0, 0.7);
  for (const s of YOU.segs) if (s.act === 'walk') for (const t of walkSteps(YOU, s)) add(t, 'step', 0, s.t0 >= 24.4 ? 0.85 : 0.7, { wet: true });
  return E.sort((a, b) => a.t - b.t);
}
