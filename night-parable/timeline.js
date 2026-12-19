// Shared timing data for the "Lights On" test. Pure data: the renderer (story.js) and the SFX generator (sfx.mjs)
// both import this file, so every sound lands on the frame its action happens.
export const FPS = 30, DUR = 42;
export const FEET = 1425;          // feet line for people behind counters
export const STEP = 0.42;          // walk: one footstep per 0.42 x body height travelled

// Camera keys per shot: [t, centre x, centre y, zoom]. Hard cuts between shots.
export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 540, 1010, 1.0], [4.6, 540, 1000, 1.07]] },
  { id: 'fade',  t0: 4.6,  cam: [[4.6, 540, 1000, 1.07], [8.6, 330, 1150, 1.45]] },
  { id: 'paint', t0: 8.6,  cam: [[8.6, 945, 1235, 2.25], [11.6, 952, 1225, 2.35]] },
  { id: 'rain',  t0: 11.6, cam: [[11.6, 860, 1230, 2.1], [14.6, 870, 1228, 2.2]] },
  { id: 'night', t0: 14.6, cam: [[14.6, 830, 1250, 2.45], [17.6, 830, 1232, 2.3]] },
  { id: 'build', t0: 17.6, cam: [[17.6, 790, 1160, 1.65], [20.4, 790, 1150, 1.58]] },
  { id: 'dark',  t0: 20.4, cam: [[20.4, 270, 1215, 2.2], [24.6, 262, 1208, 2.36]] },
  { id: 'year2', t0: 24.6, cam: [[24.6, 540, 820, 1.32], [27.6, 540, 1000, 1.02], [31.6, 540, 1004, 1.0]] },
  { id: 'gift',  t0: 31.6, cam: [[31.6, 700, 1232, 1.58], [36.6, 698, 1226, 1.64]] },
  { id: 'end',   t0: 36.6, cam: [[36.6, 360, 1185, 1.75], [38.3, 355, 1185, 1.78], [40.4, 540, 1010, 1.0], [42, 540, 1006, 1.0]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);
export function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; }

// Right shop string-light bulbs: time each one switches on. 0 = the cart bulb from day one.
export const BULB_ON = [0, 10.95, 13.35, 17.05, 19.45, 19.55, 19.65, 19.75, 19.85, 19.95, 20.05, 20.15];
for (let i = 0; i < 14; i++) BULB_ON.push(22.0 + i * 0.05);           // off screen, between DAY 180 and YEAR 2
export const PLUS1 = [[1, 10.95], [2, 13.35], [3, 17.05], [4, 19.45], [7, 19.75], [10, 20.05]];

// Left shop: marquee of 36 bulbs around the GRAND OPENING board.
export const MARQ_N = 36;
export const POPS = [[5, 6.85], [22, 7.1], [11, 7.32], [29, 7.55], [14, 7.8], [33, 8.05], [8, 8.3]];
export const LPOLE_POP = 6.55, LPOLE_ON = 37.75;  // HYPE's counter lamp: pops on day ~6, relit with the gift bulb
export const LAST = 20, LAST_DIE = 23.3, OTHERS_DIE = 8.6;
export const NEON_FLICK = 7.9, NEON_OFF = 8.35;
export const HAMMER_HITS = [17.95, 18.35, 18.75];
export const AWNING = 18.95;
export const QUEUE_DEP = [26.1, 29.3];

// Characters: segments hold an action from t0 to t1; walk segments move x0 -> x1.
export const CHAR = {
  hype: { H: 196, y: FEET, segs: [
    { t0: 0, t1: 5.2, act: 'showman', x0: 250, face: 1 },
    { t0: 5.2, t1: 6.1, act: 'stand', x0: 250, face: 1 },
    { t0: 6.1, t1: 20.4, act: 'phone', x0: 250, face: 1, prop: 'phone' },
    { t0: 20.4, t1: 27.2, act: 'sleep', x0: 250, face: 1, prop: 'phoneDown' },
    { t0: 27.2, t1: 27.9, act: 'wake', x0: 250, face: 1 },
    { t0: 27.9, t1: 28.6, act: 'look', x0: 250, face: 1 },
    { t0: 28.6, t1: 31.4, act: 'walk', x0: 250, x1: 598, face: 1 },
    { t0: 31.4, t1: 33.15, act: 'slump', x0: 598, face: 1 },
    { t0: 33.15, t1: 34.0, act: 'take', x0: 598, face: 1, target: [646, 1302] },
    { t0: 34.0, t1: 34.75, act: 'hold', x0: 598, face: 1 },
    { t0: 34.75, t1: 36.95, act: 'walk', x0: 598, x1: 372, face: -1, carry: true },
    { t0: 36.95, t1: 38.0, act: 'reach', x0: 372, face: -1, target: [342, 1214] },
    { t0: 38.0, t1: 99, act: 'proud', x0: 372, face: -1 },
  ] },
  habits: { H: 190, y: FEET, cap: true, segs: [
    { t0: 0, t1: 8.6, act: 'wipe', x0: 800, face: -1 },
    { t0: 8.6, t1: 10.55, act: 'paint', x0: 948, face: 1, prop: 'brush' },
    { t0: 10.55, t1: 11.6, act: 'admire', x0: 948, x1: 925, face: 1, prop: 'brush' },
    { t0: 11.6, t1: 12.75, act: 'umbrella', x0: 800, face: 1, prop: 'umbrella' },
    { t0: 12.75, t1: 13.4, act: 'umbrellaGive', x0: 800, face: 1, prop: 'umbrella' },
    { t0: 13.4, t1: 14.6, act: 'umbrella', x0: 800, face: 1, prop: 'umbrella' },
    { t0: 14.6, t1: 16.3, act: 'write', x0: 790, face: 1, prop: 'pen' },
    { t0: 16.3, t1: 16.7, act: 'stand', x0: 790, face: 1 },
    { t0: 16.7, t1: 17.6, act: 'stretch', x0: 790, face: 1 },
    { t0: 17.6, t1: 19.0, act: 'hammer', x0: 650, face: 1, prop: 'hammer', crate: true },
    { t0: 19.0, t1: 20.4, act: 'cheer2', x0: 650, face: 1, crate: true },
    { t0: 20.4, t1: 31.6, act: 'serve', x0: 800, face: -1 },
    { t0: 31.6, t1: 32.2, act: 'pick', x0: 800, face: -1, target: [764, 1322] },
    { t0: 32.2, t1: 33.0, act: 'walk', x0: 800, x1: 694, face: -1, carry: true },
    { t0: 33.0, t1: 34.0, act: 'give', x0: 694, face: -1, target: [646, 1302] },
    { t0: 34.0, t1: 34.8, act: 'stand', x0: 694, face: -1 },
    { t0: 34.8, t1: 35.6, act: 'walk', x0: 694, x1: 800, face: 1 },
    { t0: 35.6, t1: 99, act: 'serve', x0: 800, face: -1 },
  ] },
  rainCust: { H: 182, y: 1462, segs: [
    { t0: 0, t1: 11.7, act: 'off', x0: 1300, face: -1 },
    { t0: 11.7, t1: 12.75, act: 'walk', x0: 1160, x1: 905, face: -1 },
    { t0: 12.75, t1: 13.45, act: 'take', x0: 905, face: -1, target: [868, 1300] },
    { t0: 13.45, t1: 14.7, act: 'walk', x0: 905, x1: 1150, face: 1, carry: true, prop: 'cup' },
    { t0: 14.7, t1: 99, act: 'off', x0: 1300, face: 1 },
  ] },
};

// Day-one crowd in front of the left shop.
export const CROWD = [
  { x: 58, y: 1462, H: 178, ph: 0.3, leave: 5.0, dir: -1 },
  { x: 104, y: 1474, H: 186, ph: 1.9, leave: 5.7, dir: -1 },
  { x: 146, y: 1456, H: 170, ph: 3.1, leave: 6.4, dir: -1 },
  { x: 392, y: 1468, H: 182, ph: 0.9, leave: 5.35, dir: 1 },
  { x: 438, y: 1456, H: 174, ph: 2.6, leave: 6.05, dir: 1 },
  { x: 484, y: 1478, H: 188, ph: 4.2, leave: 6.75, dir: 1 },
];
export const CROWD_SPEED = 150;

export function walkSteps(c, s) {              // footstep times for one walk segment
  const d = Math.abs(s.x1 - s.x0), v = d / (s.t1 - s.t0), sd = STEP * c.H, out = [];
  for (let k = 0; (k + 0.5) * sd < d; k++) out.push(s.t0 + (k + 0.5) * sd / v);
  return out;
}

// Sound events: [time, kind, pan(-1..1), gain, extra]
export function sfxEvents() {
  const E = [];
  const add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'cheer', -0.45, 1.8, { dur: 5.4 });
  add(0.32, 'popper', -0.4, 0.9);
  add(0, 'hum', -0.45, 1, { dur: 8.35 });
  add(1.4, 'tag', -0.3, 0.6); add(2.0, 'tag', 0.3, 0.6);
  for (let k = 0; k < 6; k++) add(4.9 + k * 0.42, 'tick', 0, 0.7);
  add(LPOLE_POP, 'pop', -0.25, 0.9);
  for (const [, t] of POPS) add(t, 'pop', -0.35, 0.75);
  add(NEON_FLICK, 'zap', -0.4, 0.9, { dur: NEON_OFF - NEON_FLICK });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, t === 24.6 ? 0.9 : 0.55, { dur: 0.45 });
  for (const t of [8.85, 9.3, 9.75, 10.2]) add(t, 'brush', 0.2, 0.8);
  for (const [, t] of PLUS1) add(t, 'tink', 0.25, 0.95, { pitch: 1 });
  for (let i = 4; i < 12; i++) add(BULB_ON[i], 'tink', 0.1, 0.55, { pitch: 1 + (i - 4) * 0.09 });
  add(11.6, 'rain', 0, 1, { dur: 3.0 });
  add(13.05, 'cup', 0.3, 0.8);
  add(14.6, 'clock', 0.1, 0.5, { dur: 3.0 });
  add(14.75, 'scribble', 0.15, 0.8, { dur: 1.5 });
  add(16.32, 'thud', 0.1, 0.8);
  for (const t of HAMMER_HITS) add(t, 'hammer', -0.1, 1);
  add(AWNING, 'unroll', -0.1, 0.9);
  add(19.8, 'switch', -0.1, 0.6);
  add(20.4, 'room', -0.3, 0.7, { dur: 4.2 });
  for (const t of [21.2, 21.85, 22.4, 22.85, 23.1]) add(t, 'crackle', -0.3, 0.7);
  add(LAST_DIE, 'fizz', -0.3, 0.9);
  add(24.6, 'cafe', 0.3, 1, { dur: 17.4 });
  add(25.85, 'chime', 0.35, 0.8); add(QUEUE_DEP[0] - 0.2, 'register', 0.3, 0.75); add(QUEUE_DEP[1] - 0.2, 'register', 0.3, 0.7);
  add(31.85, 'clink', 0.15, 0.8); add(33.6, 'handover', 0, 0.8);
  add(37.15, 'screw', -0.25, 0.8, { dur: 0.5 });
  add(LPOLE_ON, 'tink', -0.25, 0.5, { pitch: 0.8, big: true });
  add(38.1, 'tag', -0.25, 0.7);
  add(38.35, 'whoosh', 0, 0.5, { dur: 2.0 });
  add(39.4, 'boom', 0, 0.7);
  for (const [name, c] of Object.entries(CHAR)) for (const s of c.segs) if (s.act === 'walk')
    for (const t of walkSteps(c, s)) add(t, 'step', ((s.x0 + s.x1) / 2 - 540) / 700, name === 'rainCust' ? 0.55 : 0.75, { wet: t > 11.6 && t < 14.6 });
  for (const m of CROWD) for (let k = 0; k < 6; k++) add(m.leave + 0.25 + k * STEP * m.H / CROWD_SPEED, 'step', m.dir * 0.5, 0.3);
  return E.sort((a, b) => a.t - b.t);
}
