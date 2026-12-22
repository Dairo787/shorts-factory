// "Looking Rich" (Glow of Wealth, status spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. Two neighbours on one night street, same pay. The left one buys the
// look: a shiny red car on a $900 a month loan. The right one puts the same $900 a month into investments: gold coin
// stacks grow on his window sill. Year 1 to 5: the car dulls and loses value, the stacks multiply. Year 5: the car dies
// (smoke, headlights out): paid $54,000, worth $9,000. The right window glows with $64,000. Closing: one looked rich,
// one got rich. (Numbers: $900 x 60 months = $54,000 paid; $900 a month at about 7% a year for 5 years is about $64,000.)
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 38, WALK_Y = 1440, STREET_Y = 1560, DOOR_A = 200, DOOR_B = 860, CAR_X = 250, LAMP = 530;
export const WIN_A = { x: 130, y: 880, w: 140, h: 150 }, WIN_B = { x: 775, y: 860, w: 180, h: 170 };
export const CAR_IN = [4.6, 6.6], BUY = 7.0, YEARS = [15.0, 23.0], DEAD = 24.4, INVEST1 = [11.4, 14.4];
export const yearAt = t => (t < YEARS[0] ? 0 : lerp(0, 5, ss(YEARS[0] + 0.1, YEARS[1], t)));
export const paidAt = t => Math.round(10800 * yearAt(t) / 100) * 100;
export const worthAt = t => Math.round(lerp(45000, 9000, yearAt(t) / 5) / 100) * 100;
export function investedAt(t) {
  if (t < INVEST1[0]) return 0;
  if (t < YEARS[0]) return Math.round(lerp(0, 11200, ss(INVEST1[0], INVEST1[1], t)) / 100) * 100;
  return Math.round(lerp(11200, 64000, ss(YEARS[0] + 0.1, YEARS[1], t)) / 100) * 100;
}
export const carX = t => (t < CAR_IN[0] ? -600 : lerp(-600, CAR_X, ss(CAR_IN[0], CAR_IN[1], t)));
export const COIN_DROPS = Array.from({ length: 8 }, (_, k) => +(11.5 + k * 0.38).toFixed(2));

export const A = { H: 168, y: WALK_Y, cap: false, segs: [
  { t0: 0, t1: 0.4, act: 'off' },
  { t0: 0.4, t1: 1.6, act: 'walk', x0: DOOR_A, x1: 310, face: 1 },
  { t0: 1.6, t1: 4.4, act: 'stand', x0: 310, face: 1 },
  { t0: 4.4, t1: 6.6, act: 'look', x0: 310, face: -1, pose: { head: 10 } },
  { t0: 6.6, t1: 7.6, act: 'walk', x0: 310, x1: 440, y0: WALK_Y, y1: STREET_Y, face: 1 },
  { t0: 7.6, t1: 14.8, act: 'proud', x0: 440, y0: STREET_Y, face: -1 },
  { t0: 14.8, t1: 23.4, act: 'wipe', x0: 440, y0: STREET_Y, face: -1, cut: true },
  { t0: 23.4, t1: 24.6, act: 'stand', x0: 440, y0: STREET_Y, face: -1, cut: true },
  { t0: 24.6, t1: 32.0, act: 'slump', x0: 440, y0: STREET_Y, face: -1 },
  { t0: 32.0, t1: 99, act: 'look', x0: 440, y0: STREET_Y, face: 1, pose: { head: -16 }, cut: true },
] };
export const B = { H: 172, y: WALK_Y, cap: true, segs: [
  { t0: 0, t1: 0.4, act: 'off' },
  { t0: 0.4, t1: 1.6, act: 'walk', x0: DOOR_B, x1: 750, face: -1 },
  { t0: 1.6, t1: 9.6, act: 'stand', x0: 750, face: -1 },
  { t0: 9.6, t1: 10.8, act: 'walk', x0: 750, x1: DOOR_B, face: 1, cut: true },
  { t0: 10.8, t1: 28.2, act: 'off' },
  { t0: 28.2, t1: 29.3, act: 'walk', x0: DOOR_B, x1: 720, face: -1, cut: true },
  { t0: 29.3, t1: 29.6, act: 'stand', x0: 720, face: 1 },
  { t0: 29.6, t1: 99, act: 'admire', x0: 720, face: 1, pose: { head: -24 } },
] };

const C = z => 1500 - 440 / z;
export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 530, C(0.95), 0.95], [4.4, 530, C(1.0), 1.0]] },
  { id: 'left',  t0: 4.4,  cam: [[4.4, 300, C(1.4), 1.4], [9.6, 310, C(1.48), 1.48]] },
  { id: 'right', t0: 9.6,  cam: [[9.6, 820, 1100, 1.5], [14.8, 830, 1095, 1.6]] },
  { id: 'years', t0: 14.8, cam: [[14.8, 530, C(0.98), 0.98], [23.4, 530, C(1.04), 1.04]] },
  { id: 'dead',  t0: 23.4, cam: [[23.4, 320, C(1.5), 1.5], [28.0, 330, C(1.62), 1.62]] },
  { id: 'glow',  t0: 28.0, cam: [[28.0, 830, 1100, 1.55], [32.0, 830, 1095, 1.65]] },
  { id: 'end',   t0: 32.0, cam: [[32.0, 530, C(1.08), 1.08], [38, 530, C(0.94), 0.94]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  add(0.4, 'door', -0.5, 0.22); add(0.45, 'door', 0.5, 0.22); add(1.6, 'tag', 0, 0.4);
  for (const c of [A, B]) for (const s of c.segs) if (s.act === 'walk') for (const t of walkSteps(c, s)) add(t, 'step', (s.x0 - 540) / 540, 0.35);
  add(CAR_IN[0], 'hum', -0.6, 0.35, { dur: 2.4 }); add(CAR_IN[0] + 0.3, 'whoosh', -0.4, 0.3, { dur: 1.6 });
  add(BUY, 'register', 0, 0.45); add(BUY + 0.1, 'tag', 0, 0.4);
  add(10.8, 'door', 0.5, 0.22);
  for (const t of COIN_DROPS) add(t, 'coin', 0.4, 0.3);
  for (let y = 1; y <= 5; y++) { const t = YEARS[0] + 0.1 + (YEARS[1] - YEARS[0] - 0.1) * (y - 0.5) / 5; add(t, 'tick', 0, 0.35); add(t + 0.1, 'coin', 0.4, 0.25); add(t + 0.2, 'coin', 0.4, 0.2, { pitch: 1.2 }); }
  add(DEAD, 'powerdown', -0.3, 0.14); add(DEAD + 0.3, 'fizz', -0.3, 0.12);
  add(28.2, 'door', 0.5, 0.22); add(28.4, 'swell', 0.3, 0.4, { dur: 2.6 }); add(29.0, 'chime', 0.3, 0.4);
  add(32.3, 'boom', 0, 0.6);
  return E.sort((a, b) => a.t - b.t);
}
