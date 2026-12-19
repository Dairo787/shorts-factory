// "The Umbrella" (Glow of Wealth, emergency fund). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time. On a clear night a man buys an umbrella (tagged SAVINGS) and carries it every day.
// Two neighbours by the lamp laugh at him ("IT'S NOT EVEN RAINING") and spend everything. Day 200: a storm (JOB LOST).
// They crouch in the cold rain; he opens the umbrella and stands dry in its warm gold light.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 37, FEET = 1440, SHOP = [180, 470], LAMPS = [640, 1150];
export const BUY = 5.4, STORM = 18.3, LIGHTNING = [18.3, 19.9, 24.6, 29.3], JOBLOST = 19.6, OPEN = 20.9;
export const HERO_X = 820, PALS = [940, 1040];

export const HERO = { H: 172, y: FEET, cap: true, segs: [
  { t0: 0, t1: 4.3, act: 'walk', x0: -60, x1: 520, face: 1 },
  { t0: 4.3, t1: 5.0, act: 'stand', x0: 520, face: -1 },
  { t0: 5.0, t1: 5.9, act: 'take', x0: 520, face: -1, target: [450, 1320] },
  { t0: 5.9, t1: 8.6, act: 'proud', x0: 520, face: -1 },
  { t0: 8.6, t1: 12.0, act: 'walk', x0: 500, x1: HERO_X, face: 1 },
  { t0: 12.0, t1: 20.6, act: 'proud', x0: HERO_X, face: 1 },
  { t0: 20.6, t1: 99, act: 'umbrella', x0: HERO_X, face: 1 },
] };
const pal = (x, ph, bag) => ({ H: 166 + ph * 6, y: FEET, bag, segs: [
  { t0: 0, t1: 9.6, act: 'stand', x0: x, face: -1 },
  { t0: 9.6, t1: 13.5, act: 'laugh', x0: x, face: -1, ph },
  { t0: 13.5, t1: 19.2, act: 'stand', x0: x, face: -1, pose: { uaB: 10, faB: 4 } },
  { t0: 19.2, t1: 99, act: 'slump', x0: x, face: -1, pose: { head: 30, lean: 18, uaF: 38, faF: 118, uaB: 30, faB: 122 } },   // hunched, arms wrapped, soaked
] });
export const PAL_A = pal(PALS[0], 0, 'NEW PHONE'), PAL_B = pal(PALS[1], 2, 'NEW CAR');

export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 520, 1180, 0.86], [4.3, 500, 1190, 0.9]] },
  { id: 'buy',   t0: 4.3,  cam: [[4.3, 400, 1290, 1.55], [8.6, 410, 1290, 1.65]] },
  { id: 'laugh', t0: 8.6,  cam: [[8.6, 660, 1235, 1.1], [13.5, 700, 1235, 1.16]] },
  { id: 'bags',  t0: 13.5, cam: [[13.5, 900, 1265, 1.5], [18.3, 910, 1270, 1.58]] },
  { id: 'storm', t0: 18.3, cam: [[18.3, 720, 1150, 0.82], [23.0, 760, 1190, 0.92]] },
  { id: 'dry',   t0: 23.0, cam: [[23.0, 830, 1280, 1.7], [28.5, 830, 1270, 1.85]] },
  { id: 'pull',  t0: 28.5, cam: [[28.5, 880, 1230, 1.2], [32.0, 820, 1180, 0.95]] },
  { id: 'end',   t0: 32.0, cam: [[32.0, 780, 1120, 0.82], [37.0, 780, 1110, 0.78]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: STORM });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, t === STORM ? 0.8 : 0.35, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', 0, 0.5);
  add(BUY, 'register', -0.3, 0.6); add(BUY + 0.6, 'tag', 0, 0.5);
  add(9.7, 'laugh', 0.4, 0.6, { dur: 1.6 }); add(10.9, 'laugh', 0.5, 0.5, { dur: 1.4, pitch: 1.2 }); add(10.6, 'tag', 0.3, 0.4);
  add(13.8, 'tag', 0.4, 0.4); add(14.2, 'cup', 0.4, 0.4); add(15.0, 'cup', 0.5, 0.4);
  add(STORM, 'rain', 0, 1, { dur: DUR - STORM });
  for (const t of LIGHTNING) add(t + 0.08, 'thunder', 0, t < 21 ? 0.6 : 0.3);
  add(JOBLOST, 'thud', 0, 0.6);
  add(OPEN, 'unroll', 0, 0.6); add(OPEN + 0.35, 'swell', 0, 0.9, { dur: 3 }); add(OPEN + 0.4, 'tink', 0, 0.5, { pitch: 1.2 });
  add(23.4, 'tag', 0, 0.4);
  add(32.2, 'boom', 0, 0.7);
  return E.sort((a, b) => a.t - b.t);
}
