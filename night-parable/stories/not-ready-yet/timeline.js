// "Not Ready Yet" (Glow of Wealth, procrastination and perfectionism). Pure data shared by story.js and ../../sfx.mjs.
// Shape: an abstract idea made physical (waiting costs money). His shop is finished: the screen on his desk shows a big
// LAUNCH button and six bundles of savings ($6,000) sit on the shelf under the wall clock. He reaches for LAUNCH, pulls
// back and keeps polishing: VERSION 2, 3, 4... Every month the clock swallows one $1,000 bundle (rent while he earns
// nothing). Month 5: one bundle left. He looks up, hits LAUNCH: the screen turns gold, sales ping, the clock stops
// eating and coins rebuild the stack. Closing: waiting is not free.
export const FPS = 30, DUR = 38, FEET = 1440, CHAIR_X = 470, CLOCK = [905, 1040], SHELF_Y = 1330, STACK_X = 905;
export const SCREEN = [548, 1236, 150, 104];            // monitor screen x, y, w, h (faces the viewer)
export const BUTTON = [623, 1300];                     // LAUNCH button centre
export const EATS = [9.9, 12.3, 14.7, 17.1, 19.5];       // the clock swallows one bundle each month
export const LAUNCH = 25.7;
export const SALES = [27.0, 27.9, 28.6, 29.2, 29.7, 30.15, 30.55, 30.9, 31.25, 31.6, 31.95, 32.3];
export const VERSIONS = [6.3, 10.4, 12.8, 15.2, 17.6, 20.0];   // V2 .. V7
export const versionAt = t => 1 + VERSIONS.filter(v => t >= v).length;
// bundles on the shelf (each $1,000): 6 at the start, one fewer per eat, one more per two sales after the launch
export function bundlesAt(t) {
  let n = 6 - EATS.filter(e => t >= e + 0.55).length;
  n += Math.floor(SALES.filter(s => t >= s + 0.55).length / 2);
  return n;
}
export const savingsAt = t => bundlesAt(t) * 1000;
const SIT = { thF: 85, rF: -85, thB: 80, rB: -80, sit: 0.27 };
const REACH = { ...SIT, lean: 22, head: 10 };
export const HERO = { H: 172, y: FEET, cap: true, segs: [
  { t0: 0, t1: 5.0, act: 'write', x0: CHAIR_X, face: 1, pose: SIT },
  { t0: 5.0, t1: 6.0, act: 'sit', x0: CHAIR_X, face: 1, pose: REACH, target: BUTTON },
  { t0: 6.0, t1: 6.5, act: 'sit', x0: CHAIR_X, face: 1, pose: { ...SIT, lean: 4, head: 14, uaF: 20, faF: 70 } },
  { t0: 6.5, t1: 20.6, act: 'write', x0: CHAIR_X, face: 1, pose: SIT },
  { t0: 20.6, t1: 24.4, act: 'sit', x0: CHAIR_X, face: 1, pose: { ...SIT, lean: -4, head: -24, uaF: 30, faF: 60 } },
  { t0: 24.4, t1: 25.3, act: 'sit', x0: CHAIR_X, face: 1, pose: { ...SIT, lean: 8, head: 16, uaF: 30, faF: 60 } },
  { t0: 25.3, t1: 26.4, act: 'sit', x0: CHAIR_X, face: 1, pose: REACH, target: BUTTON },
  { t0: 26.4, t1: 27.0, act: 'stand', x0: CHAIR_X + 10, face: 1 },
  { t0: 27.0, t1: 33.0, act: 'admire', x0: CHAIR_X + 10, face: 1, pose: { head: -6 } },
  { t0: 33.0, t1: 99, act: 'proud', x0: CHAIR_X + 10, face: 1 },
] };
const C = z => 1440 - 440 / z;                         // keeps the floor near screen y 1400
export const SHOTS = [
  { id: 'start',  t0: 0,    cam: [[0, 690, C(1.22), 1.22], [4.6, 690, C(1.3), 1.3]] },
  { id: 'hover',  t0: 4.6,  cam: [[4.6, 585, 1270, 2.5], [8.8, 590, 1272, 2.7]] },
  { id: 'months', t0: 8.8,  cam: [[8.8, 700, C(1.4), 1.4], [20.6, 700, C(1.48), 1.48]] },
  { id: 'last',   t0: 20.6, cam: [[20.6, 860, 1150, 2.2], [24.4, 865, 1150, 2.4]] },
  { id: 'press',  t0: 24.4, cam: [[24.4, 580, 1265, 2.5], [26.9, 590, 1265, 2.6]] },
  { id: 'after',  t0: 26.9, cam: [[26.9, 700, C(1.45), 1.45], [33.0, 700, C(1.38), 1.38]] },
  { id: 'end',    t0: 33.0, cam: [[33.0, 690, C(1.15), 1.15], [38, 690, C(1.0), 1.0]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (let t = 0.4; t < 4.6; t += 0.13 + 0.06 * Math.sin(t * 9)) add(t, 'tick', -0.1, 0.18);
  add(1.4, 'tag', 0.4, 0.45); add(2.4, 'tag', -0.1, 0.4);
  add(8.8, 'clock', 0.3, 0.35, { dur: 11.8, rate: 0.6 });
  for (const v of VERSIONS) add(v, 'pop', -0.1, 0.1);
  for (const e of EATS) { add(e, 'zap', 0.3, 0.2, { dur: 0.35 }); add(e + 0.5, 'crackle', 0.3, 0.12, { dur: 0.5 }); add(e + 0.55, 'thud', 0.3, 0.25); }
  add(20.8, 'clock', 0.3, 0.45, { dur: 3.6, rate: 0.3 });
  add(LAUNCH, 'switch', -0.1, 0.5); add(LAUNCH + 0.05, 'swell', 0, 0.4, { dur: 2.2 }); add(LAUNCH + 0.1, 'chime', 0, 0.3);
  SALES.forEach((s, i) => { add(s, 'ping', -0.1, 0.16); add(s + 0.5, 'coin', 0.3, 0.22, { pitch: 1 + (i % 5) * 0.04 }); });
  add(33.2, 'boom', 0, 0.42);
  return E.sort((a, b) => a.t - b.t);
}
