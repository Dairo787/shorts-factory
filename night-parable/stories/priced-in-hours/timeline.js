// "Priced in Hours" (Glow of Wealth, spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: an abstract idea made physical. He earns $25 an hour at a desk. In a phone shop window a $1,200 phone; the price
// card flips to 48 HOURS. Back at the desk the clock spins through 48 hours and six hourglasses fill the shelf (6 work
// days). He looks again, turns away and walks home with one glowing hourglass in his hand: 48 HOURS KEPT.
import { walkSteps, track, clamp, lerp } from '../../lib/night.js';
export const FPS = 30, DUR = 35, FEET = 1440, FLIP = 11.0, TURN = 23.4;
export const GLASSES = [15.3, 16.4, 17.5, 18.6, 19.7, 20.8];        // one hourglass per 8-hour work day
export const OFFICE = ['desk', 'hours'];

// office (desk) figure and street figure are the same man in two sets
export const DESK = { H: 172, y: FEET, cap: true, segs: [
  { t0: 0, t1: 99, act: 'write', x0: 470, face: 1, pose: { thF: 85, rF: -85, thB: 80, rB: -80, sit: 0.27 } },   // seated at the desk
] };
export const WALK_X = t => lerp(520, -260, clamp((t - 23.9) / 6.1));
export const HERO = { H: 172, y: FEET, cap: true, segs: [
  { t0: 0, t1: 5.0, act: 'off', x0: 100 },
  { t0: 5.0, t1: 8.6, act: 'walk', x0: 120, x1: 520, face: 1 },
  { t0: 8.6, t1: 14.0, act: 'look', x0: 520, face: 1, pose: { head: 4 } },
  { t0: 14.0, t1: 21.5, act: 'off', x0: 520 },
  { t0: 21.5, t1: TURN, act: 'look', x0: 520, face: 1, cut: true, pose: { head: 6 } },
  { t0: TURN, t1: 23.9, act: 'stand', x0: 520, face: -1 },
  { t0: 23.9, t1: 30.0, act: 'walk', x0: 520, x1: -260, face: -1, ease: false },
  { t0: 30.0, t1: 99, act: 'proud', x0: -260, face: -1 },
] };

export const SHOTS = [
  { id: 'desk',   t0: 0,    cam: [[0, 560, 1250, 1.55], [5, 560, 1255, 1.7]] },
  { id: 'street', t0: 5.0,  cam: [[5.0, 480, 1200, 1.05], [9.6, 540, 1215, 1.15]] },
  { id: 'tag',    t0: 9.6,  cam: [[9.6, 690, 1235, 2.0], [14.0, 700, 1240, 2.2]] },
  { id: 'hours',  t0: 14.0, cam: [[14.0, 600, 1220, 1.45], [21.5, 600, 1230, 1.6]] },
  { id: 'choice', t0: 21.5, cam: [[21.5, 560, 1230, 1.35], [24.5, 500, 1230, 1.3]] },
  { id: 'kept',   t0: 24.5, cam: track(24.5, 30.0, t => [WALK_X(t) + 40, 1260, 1.6]) },
  { id: 'end',    t0: 30.0, cam: [[30.0, -40, 1150, 0.95], [35.0, -10, 1130, 0.86]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (let t = 0.4; t < 4.8; t += 0.17 + 0.08 * Math.sin(t * 7)) add(t, 'tick', 0.1, 0.25);           // typing
  add(0, 'clock', 0.3, 0.35, { dur: 5, rate: 1 });
  add(0.9, 'tag', 0, 0.5); add(1.4, 'register', 0, 0.35);
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', 0, 0.45);
  add(FLIP, 'whoosh', 0, 0.4, { dur: 0.3 }); add(FLIP + 0.15, 'snap', 0, 0.6); add(FLIP + 0.3, 'thud', 0, 0.5);
  add(14.0, 'clock', 0.3, 0.45, { dur: 7.4, rate: 0.08 });
  for (const t of GLASSES) add(t, 'tink', -0.2, 0.5, { pitch: 1.1 });
  add(20.9, 'tag', 0, 0.45);
  add(TURN, 'ping', 0, 0.5); add(24.3, 'swell', 0, 0.8, { dur: 3 }); add(24.4, 'chime', 0, 0.5);
  add(30.2, 'boom', 0, 0.7);
  return E.sort((a, b) => a.t - b.t);
}
