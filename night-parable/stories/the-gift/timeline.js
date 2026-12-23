// "The Gift That Costs More" (Glow of Wealth, giving within your means). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a hard decision. A snowy December night street with string lights: his home on the left (a jar of coins in
// the window, RENT $500), a GIFTS shop on the right. In the shop window a big glowing present, $480; his wallet holds $60.
// He walks to the shop door and the coins start to stream out of his rent jar across the street into the shop (RENT
// $500 counts down). He stops, looks back at his window and the coins fly home. He buys a small $40 gift instead. At her
// place by the tree she opens it: gold light, she lifts it high. January 1: the rent jar is still full. Closing: give
// what you can afford.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 38, FEET = 1410, DOOR_X = 180, SHOP_X = 965, SHOP = [770, 1160], RENT = 500, WALLET = 60;
export const WIN = { x: 120, y: 880, w: 130, h: 160 };            // his window above the door (the rent jar on its sill)
export const BIG = { x: 845, y: 1338 }, SMALL = { x: 1085, y: 1262 }; // big present (left window), small gift (right window)
export const IX = 3000, FEET2 = 1440;                              // her living room, far to the right of the street
export const PULL = [12.9, 15.6], BACK = [16.6, 18.0];            // rent coins stream out, then fly home
export const BUY = 20.4, HAND = 25.5, OPEN = 26.8;
export const OUT = Array.from({ length: 30 }, (_, k) => +(PULL[0] + k * 0.088).toFixed(2));    // coins leaving the jar
export const RET = Array.from({ length: 22 }, (_, k) => +(BACK[0] + k * 0.055).toFixed(2));   // coins flying home
export const FLY = 0.9;
// how full the rent jar is (0..1)
export function jarFill(t) {
  if (t < PULL[0]) return 1;
  if (t < BACK[0]) return 1 - 0.92 * OUT.filter(s => t >= s + FLY * 0.15).length / OUT.length;
  return 0.08 + 0.92 * RET.filter(s => t >= s + 0.55).length / RET.length;
}
export const rentAt = t => Math.round(RENT * jarFill(t) / 10) * 10;
export const walletAt = t => (t < BUY ? WALLET : WALLET - 40);
export const HERO = { H: 162, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 3.5, act: 'walk', x0: DOOR_X, x1: 720, face: 1 },
  { t0: 3.5, t1: 4.6, act: 'look', x0: 720, face: 1, pose: { head: -16 } },
  { t0: 4.6, t1: 12.4, act: 'admire', x0: 720, face: 1, pose: { head: -14 } },
  { t0: 12.4, t1: 14.6, act: 'walk', x0: 720, x1: 900, face: 1, cut: true },
  { t0: 14.6, t1: 15.6, act: 'reach', x0: 900, face: 1, target: [944, 1290] },
  { t0: 15.6, t1: 16.2, act: 'stand', x0: 900, face: -1 },
  { t0: 16.2, t1: 18.4, act: 'look', x0: 900, face: -1, pose: { head: -22 } },
  { t0: 18.4, t1: 19.0, act: 'walk', x0: 930, x1: 1000, face: 1, cut: true },
  { t0: 19.0, t1: 20.0, act: 'point', x0: 1000, face: 1 },
  { t0: 20.0, t1: 20.9, act: 'off' },
  { t0: 20.9, t1: 23.4, act: 'walk', x0: SHOP_X, x1: 720, face: -1, carry: true, box: true },
  { t0: 23.4, t1: 25.0, act: 'walk', x0: IX - 350, x1: IX - 60, y0: FEET2, face: 1, carry: true, box: true, cut: true },
  { t0: 25.0, t1: 26.0, act: 'give', x0: IX - 60, y0: FEET2, face: 1, target: [IX + 20, 1330], box: true },
  { t0: 26.0, t1: 30.4, act: 'admire', x0: IX - 60, y0: FEET2, face: 1, pose: { head: -6 } },
  { t0: 30.4, t1: 33.6, act: 'off' },
  { t0: 33.6, t1: 35.4, act: 'walk', x0: DOOR_X, x1: 440, face: 1, cut: true },
  { t0: 35.4, t1: 36.0, act: 'stand', x0: 440, face: -1 },
  { t0: 36.0, t1: 99, act: 'admire', x0: 440, face: -1, pose: { head: -24 } },
] };
export const HER = { H: 150, y: FEET2, segs: [
  { t0: 0, t1: 23.4, act: 'off' },
  { t0: 23.4, t1: 25.2, act: 'stand', x0: IX + 90, face: -1, cut: true },
  { t0: 25.2, t1: 26.0, act: 'take', x0: IX + 90, face: -1, target: [IX + 30, 1330] },
  { t0: 26.0, t1: 27.3, act: 'hold', x0: IX + 90, face: -1 },
  { t0: 27.3, t1: 99, act: 'cheer', x0: IX + 90, face: -1 },
] };
const C = z => 1440 - 440 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,    cam: [[0, 590, C(0.95), 0.95], [4.6, 590, C(0.98), 0.98]] },
  { id: 'window', t0: 4.6,  cam: [[4.6, 820, C(1.6), 1.6], [8.6, 830, C(1.72), 1.72]] },
  { id: 'jar',    t0: 8.6,  cam: [[8.6, 205, 1030, 2.2], [12.4, 205, 1030, 2.35]] },
  { id: 'pull',   t0: 12.4, cam: [[12.4, 590, C(0.95), 0.95], [18.4, 590, C(0.98), 0.98]] },
  { id: 'small',  t0: 18.4, cam: [[18.4, 980, C(1.55), 1.55], [23.4, 940, C(1.45), 1.45]] },
  { id: 'her',    t0: 23.4, cam: [[23.4, IX - 40, C(1.45), 1.45], [30.4, IX + 10, C(1.62), 1.62]] },
  { id: 'jan',    t0: 30.4, cam: [[30.4, 205, 1030, 2.2], [33.6, 205, 1030, 2.32]] },
  { id: 'end',    t0: 33.6, cam: [[33.6, 480, C(1.1), 1.1], [38, 520, C(0.9), 0.9]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (const c of [HERO, HER]) for (const s of c.segs) if (s.act === 'walk') for (const t of walkSteps(c, s)) add(t, 'step', (s.x0 % 1080) / 540 - 1, 0.4);
  add(0.3, 'door', -0.6, 0.3);
  add(5.4, 'tag', 0.2, 0.45); add(6.4, 'tag', -0.2, 0.4); add(9.2, 'tag', 0, 0.45);
  for (const s of OUT.filter((_, i) => i % 2 === 0)) add(s, 'coin', -0.3, 0.22, { pitch: 1.1 - (s - PULL[0]) * 0.08 });
  add(PULL[0], 'hum', 0, 0.3, { dur: 2.8 });
  add(15.7, 'thud', 0, 0.35);
  for (const s of RET) add(s + 0.55, 'coin', -0.5, 0.2, { pitch: 1 + (s - BACK[0]) * 0.2 });
  add(17.9, 'chime', -0.4, 0.35);
  add(BUY, 'register', 0.6, 0.45);
  add(HAND, 'tag', 0, 0.35);
  add(OPEN, 'popper', 0, 0.25); add(OPEN + 0.05, 'swell', 0, 0.6, { dur: 2.6 });
  add(31.0, 'tag', 0, 0.4); add(31.2, 'chime', 0, 0.35);
  add(33.6, 'door', -0.6, 0.3);
  add(34.0, 'boom', 0, 0.55);
  return E.sort((a, b) => a.t - b.t);
}
