// "One Good Hour" (Glow of Wealth, time and discipline). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a hard decision. 6 PM: he gets home and the wall clock's evening half (6 to 12) glows amber, six free hours.
// He scrolls on the couch and every hour goes dark as the hand passes. 11 PM: one amber hour is left. He looks at the
// clock, puts the phone face down, walks to the desk, switches on the lamp and writes one page; the last hour turns
// gold. Day 1 to day 100: the page stack grows and more evening hours glow gold again. Closing: you don't need more
// time, just one good hour.
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 36, FEET = 1440, CLOCK = [560, 1060], CR = 110, DESK = [660, 900], LAMP = [700, 1286], TABLE = [380, 440];
export const SCROLL = [4.6, 12.2], PHONE_DOWN = 19.0, LAMP_ON = 22.6, PAGE1 = 25.6, DAYS = [26.9, 30.6];
export const RECLAIM = [28.0, 29.4];                    // during the day montage the 10 PM and 9 PM hours light up gold again

// clock hour shown by the hour hand
export function hourAt(t) {
  if (t < SCROLL[0]) return 6 + t * 0.02;
  if (t < SCROLL[1]) return lerp(6.09, 11, (t - SCROLL[0]) / (SCROLL[1] - SCROLL[0]));
  if (t < LAMP_ON + 0.4) return 11 + (t - SCROLL[1]) * 0.004;
  if (t < DAYS[0]) return lerp(11.05, 11.95, ss(LAMP_ON + 0.4, DAYS[0] - 0.3, t));
  return 12;
}
const SIT_PHONE = { uaF: 28, faF: 104, head: 26, lean: 10 };
const SIT = { thF: 85, rF: -85, thB: 80, rB: -80, sit: 0.27 };
export const HERO = { H: 172, y: FEET, cap: true, segs: [
  { t0: 0, t1: 2.2, act: 'walk', x0: 60, x1: 236, face: 1 },
  { t0: 2.2, t1: 2.7, act: 'stand', x0: 236, face: 1 },
  { t0: 2.7, t1: 16.8, act: 'sit', x0: 240, face: 1, pose: SIT_PHONE },
  { t0: 16.8, t1: 17.8, act: 'sit', x0: 240, face: 1, pose: { ...SIT_PHONE, head: -16, lean: -2, faF: 90 } },
  { t0: 17.8, t1: 18.4, act: 'stand', x0: 300, face: 1 },
  { t0: 18.4, t1: 19.3, act: 'give', x0: 310, face: 1, target: [404, 1360] },
  { t0: 19.3, t1: 20.2, act: 'proud', x0: 310, face: 1 },
  { t0: 20.2, t1: 22.2, act: 'walk', x0: 310, x1: 600, face: 1 },
  { t0: 22.2, t1: 22.9, act: 'take', x0: 600, face: 1, target: [LAMP[0] - 6, LAMP[1] + 8] },
  { t0: 22.9, t1: 31.4, act: 'write', x0: 612, face: 1, pose: SIT },
  { t0: 31.4, t1: 32.0, act: 'stand', x0: 600, face: 1 },
  { t0: 32.0, t1: 99, act: 'admire', x0: 600, face: 1, pose: { head: -14 } },
] };
const C = z => 1440 - 440 / z;                       // keeps the floor near screen y 1400
export const SHOTS = [
  { id: 'home',   t0: 0,    cam: [[0, 480, C(1.0), 1.0], [4.4, 470, C(1.06), 1.06]] },
  { id: 'scroll', t0: 4.4,  cam: [[4.4, 380, C(1.6), 1.6], [12.6, 390, C(1.7), 1.7]] },
  { id: 'last',   t0: 12.6, cam: [[12.6, 560, 1080, 2.5], [16.6, 560, 1072, 2.75]] },
  { id: 'choice', t0: 16.6, cam: [[16.6, 405, C(1.75), 1.75], [20.2, 410, C(1.8), 1.8]] },
  { id: 'walk',   t0: 20.2, cam: [[20.2, 470, C(1.4), 1.4], [23.0, 560, C(1.45), 1.45]] },
  { id: 'work',   t0: 23.0, cam: [[23.0, 700, C(1.85), 1.85], [26.8, 710, C(1.98), 1.98]] },
  { id: 'days',   t0: 26.8, cam: [[26.8, 620, C(1.3), 1.3], [31.2, 620, C(1.36), 1.36]] },
  { id: 'end',    t0: 31.2, cam: [[31.2, 560, C(1.12), 1.12], [36, 540, C(0.98), 0.98]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);
// pages on the desk stack
export function pagesAt(t) { if (t < PAGE1) return 0; if (t < DAYS[0]) return 1; return Math.round(lerp(1, 100, ss(DAYS[0] + 0.1, DAYS[1], t))); }
export const SWIPES = Array.from({ length: 9 }, (_, k) => +(4.9 + k * 0.85).toFixed(2));

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  add(0.15, 'door', -0.5, 0.4);
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', 0, 0.45);
  add(0.4, 'chime', 0.1, 0.35);
  for (const t of SWIPES) add(t, 'tick', -0.2, 0.3);
  for (let h = 7; h <= 11; h++) add(SCROLL[0] + (h - 6.09) / (11 - 6.09) * (SCROLL[1] - SCROLL[0]), 'switch', 0.1, 0.35);
  add(12.7, 'clock', 0.1, 0.45, { dur: 3.8, rate: 0.5 });
  add(PHONE_DOWN, 'thud', 0, 0.45);
  add(LAMP_ON, 'switch', 0.2, 0.6); add(LAMP_ON + 0.1, 'swell', 0.2, 0.6, { dur: 2.5 });
  add(23.2, 'scribble', 0.2, 0.4, { dur: 2.2 });
  add(PAGE1, 'tag', 0.2, 0.5);
  for (let t = DAYS[0] + 0.2; t < DAYS[1]; t += 0.3) add(t, 'tick', 0, 0.25);
  for (const t of RECLAIM) add(t, 'tink', 0, 0.5, { pitch: 1.2 });
  add(DAYS[1] - 0.1, 'chime', 0, 0.45);
  add(31.4, 'boom', 0, 0.6);
  return E.sort((a, b) => a.t - b.t);
}
