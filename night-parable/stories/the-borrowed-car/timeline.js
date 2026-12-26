// "The Borrowed Car" (Glow of Wealth, trust and reliability). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. One night street: a neighbour's door, his blue car parked on the
// street (TANK FULL), a dark shop front further right. Two friends. He lends the keys to the first: the car comes back
// washed with a full tank and the key is handed back politely (TRUSTED). He lends them to the second: the car comes back
// dented, muddy, one headlight out, TANK EMPTY, and the key is tossed on the sidewalk. A year later the neighbour opens a
// shop and holds out the SHOP KEYS. He looks at the second friend, then gives them to the first: MANAGER $4,000/MO. The
// first walks into the warm shop; the second stays outside in the cold. Closing: BE THE ONE THEY TRUST.
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 36, FEET = 1440, STREET_Y = 1560, CAR_X = 330, DOOR = 760, LAMPS = [120, 880];
export const SHOP = { x0: 1010, x1: 1520, door: 1420, win: [1040, 1300] };
// car trips: [leave start, leave end, return start, return end, damaged on return]
export const TRIPS = [[5.9, 6.8, 7.4, 8.6, false], [13.8, 14.5, 15.1, 16.3, true]];
export const KEY_A = 4.75, KEY_A_BACK = 11.2, KEY_B = 12.55, TOSS = 17.55, PICK = 18.3, SHOP_ON = 20.5, KEYS_GIVE = 26.2, DOOR_OPEN = 28.6, END = 30.6;
export function carX(t) {
  if (t >= 20.0) return -2000;
  for (const [a, b, c, d] of TRIPS) {
    if (t >= a && t < b) return lerp(CAR_X, -900, ss(a, b, t) * ss(a, b, t));
    if (t >= b && t < c) return -2000;
    if (t >= c && t < d) return lerp(-900, CAR_X, 1 - (1 - ss(c, d, t)) ** 2);
  }
  return CAR_X;
}
export const damaged = t => t >= TRIPS[1][2];
export const washed = t => t >= TRIPS[0][2] && t < TRIPS[1][0];

const DOWN = { y0: FEET, y1: STREET_Y }, UP = { y0: STREET_Y, y1: FEET };
export const OWNER = { H: 176, y: FEET, segs: [
  { t0: 0, t1: 0.2, act: 'stand', x0: 690, face: -1 },
  { t0: 0.2, t1: 4.4, act: 'stand', x0: 690, face: -1 },
  { t0: 4.4, t1: 5.2, act: 'give', x0: 620, face: -1, cut: true },
  { t0: 5.2, t1: 10.9, act: 'stand', x0: 620, face: -1 },
  { t0: 10.9, t1: 11.7, act: 'take', x0: 620, face: -1 },
  { t0: 11.7, t1: 12.0, act: 'proud', x0: 620, face: -1 },
  { t0: 12.0, t1: 12.2, act: 'stand', x0: 700, face: -1, cut: true },
  { t0: 12.2, t1: 13.0, act: 'give', x0: 700, face: -1 },
  { t0: 13.0, t1: 17.6, act: 'stand', x0: 700, face: -1 },
  { t0: 17.6, t1: 18.0, act: 'look', x0: 700, face: -1, pose: { head: 22 } },
  { t0: 18.0, t1: 18.8, act: 'pick', x0: 700, face: -1 },
  { t0: 18.8, t1: 20.0, act: 'slump', x0: 700, face: -1 },
  { t0: 20.0, t1: 21.0, act: 'off' },
  { t0: 21.0, t1: 22.4, act: 'walk', x0: DOOR, x1: 1160, face: 1, cut: true },
  { t0: 22.4, t1: 24.4, act: 'hold', x0: 1160, face: 1 },
  { t0: 24.4, t1: 25.6, act: 'hold', x0: 1160, face: -1 },
  { t0: 25.6, t1: 26.0, act: 'hold', x0: 1160, face: 1 },
  { t0: 26.0, t1: 26.8, act: 'give', x0: 1160, face: 1 },
  { t0: 26.8, t1: 99, act: 'proud', x0: 1160, face: 1 },
] };
export const A = { H: 170, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 1.8, act: 'walk', x0: 230, x1: 470, face: 1 },
  { t0: 1.8, t1: 4.4, act: 'stand', x0: 470, face: 1 },
  { t0: 4.4, t1: 5.2, act: 'take', x0: 520, face: 1, cut: true },
  { t0: 5.2, t1: 5.9, act: 'walk', x0: 520, x1: 400, ...DOWN, face: -1 },
  { t0: 5.9, t1: 8.7, act: 'off' },
  { t0: 8.7, t1: 9.1, act: 'walk', x0: 380, x1: 430, y0: STREET_Y, face: 1 },
  { t0: 9.1, t1: 10.1, act: 'wipe', x0: 430, y0: STREET_Y, face: -1 },
  { t0: 10.1, t1: 10.9, act: 'walk', x0: 430, x1: 520, ...UP, face: 1 },
  { t0: 10.9, t1: 11.7, act: 'give', x0: 520, face: 1 },
  { t0: 11.7, t1: 12.0, act: 'proud', x0: 520, face: 1 },
  { t0: 12.0, t1: 21.0, act: 'off' },
  { t0: 21.0, t1: 22.6, act: 'walk', x0: 1600, x1: 1330, face: -1, cut: true },
  { t0: 22.6, t1: 26.0, act: 'stand', x0: 1330, face: -1 },
  { t0: 26.0, t1: 26.8, act: 'take', x0: 1330, face: -1 },
  { t0: 26.8, t1: 27.8, act: 'proud', x0: 1330, face: -1 },
  { t0: 27.8, t1: 28.3, act: 'walk', x0: 1330, x1: 1405, face: 1 },
  { t0: 28.3, t1: 29.4, act: 'reach', x0: 1405, face: 1, target: [1440, 1290] },
  { t0: 29.4, t1: 30.4, act: 'walk', x0: 1405, x1: 1430, face: 1 },
  { t0: 30.4, t1: 99, act: 'off' },
] };
export const B = { H: 168, y: FEET, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 1.8, act: 'walk', x0: 1180, x1: 965, face: -1 },
  { t0: 1.8, t1: 4.4, act: 'stand', x0: 965, face: -1 },
  { t0: 4.4, t1: 12.0, act: 'stand', x0: 965, face: -1, cut: true },
  { t0: 12.0, t1: 12.2, act: 'stand', x0: 590, face: 1, cut: true },
  { t0: 12.2, t1: 13.0, act: 'take', x0: 590, face: 1 },
  { t0: 13.0, t1: 13.8, act: 'walk', x0: 590, x1: 400, ...DOWN, face: -1 },
  { t0: 13.8, t1: 16.4, act: 'off' },
  { t0: 16.4, t1: 17.3, act: 'walk', x0: 400, x1: 560, ...UP, face: 1 },
  { t0: 17.3, t1: 17.9, act: 'give', x0: 560, face: 1, pose: { uaF: 95, faF: 10 } },
  { t0: 17.9, t1: 18.5, act: 'stand', x0: 560, face: 1 },
  { t0: 18.5, t1: 20.0, act: 'walk', x0: 560, x1: 250, face: -1 },
  { t0: 20.0, t1: 21.0, act: 'off' },
  { t0: 21.0, t1: 22.6, act: 'walk', x0: 700, x1: 990, face: 1, cut: true },
  { t0: 22.6, t1: 24.6, act: 'stand', x0: 990, face: 1 },
  { t0: 24.6, t1: 26.0, act: 'reach', x0: 990, face: 1, target: [1100, 1300] },
  { t0: 26.0, t1: 26.6, act: 'look', x0: 990, face: 1 },
  { t0: 26.6, t1: 99, act: 'slump', x0: 990, face: 1 },
] };

const C = z => 1500 - 440 / z;
export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 590, C(0.95), 0.95], [4.4, 590, C(1.0), 1.0]] },
  { id: 'a',     t0: 4.4,  cam: [[4.4, 500, C(1.4), 1.4], [12.0, 480, C(1.5), 1.5]] },
  { id: 'b',     t0: 12.0, cam: [[12.0, 520, C(1.4), 1.4], [20.0, 500, C(1.5), 1.5]] },
  { id: 'year',  t0: 20.0, cam: [[20.0, 1000, C(0.95), 0.95], [23.6, 1060, C(1.05), 1.05]] },
  { id: 'keys',  t0: 23.6, cam: [[23.6, 1160, C(1.45), 1.45], [28.0, 1170, C(1.55), 1.55]] },
  { id: 'end',   t0: 28.0, cam: [[28.0, 1150, C(1.05), 1.05], [DUR, 1120, C(0.95), 0.95]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.3, { dur: 0.45 });
  for (const c of [OWNER, A, B]) for (const s of c.segs) if (s.act === 'walk') for (const t of walkSteps(c, s)) add(t, 'step', clamp((s.x0 - 540) / 700, -1, 1), 0.3);
  for (const t of [KEY_A, KEY_A_BACK, KEY_B]) add(t, 'clink', 0, 0.25);
  for (const [a, , c, d, bad] of TRIPS) { add(a - 0.1, 'hum', -0.4, 0.3, { dur: 1.2 }); add(a + 0.1, 'whoosh', -0.5, 0.25, { dur: 0.9 }); add(c, 'hum', -0.4, 0.3, { dur: d - c + 0.4 }); if (bad) add(d, 'thud', -0.2, 0.22); }
  add(9.3, 'brush', -0.2, 0.16); add(9.6, 'tag', 0, 0.22); add(10.0, 'tag', 0, 0.22); add(11.4, 'chime', 0, 0.2);
  add(16.6, 'tag', 0, 0.22); add(17.0, 'tag', 0, 0.22); add(TOSS + 0.35, 'clink', 0, 0.2, { pitch: 0.8 });
  add(SHOP_ON, 'switch', 0.3, 0.22); add(SHOP_ON + 0.1, 'crackle', 0.3, 0.12);
  add(KEYS_GIVE + 0.2, 'clink', 0.2, 0.3); add(KEYS_GIVE + 0.6, 'tag', 0, 0.25); add(KEYS_GIVE + 0.6, 'swell', 0, 0.25, { dur: 2.4 });
  add(DOOR_OPEN, 'door', 0.5, 0.2); add(END + 0.3, 'boom', 0, 0.2);
  return E.sort((a, b) => a.t - b.t);
}
