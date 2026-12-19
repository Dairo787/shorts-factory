// "The Machine" (Glow of Wealth #9, systems). Pure data shared by story.js and ../../sfx.mjs.
// One night street. Left (JOB): a man turns a crank, one coin per turn. Right (SYSTEM): a man builds a machine for
// months and earns $0 while the first laughs. He pulls the lever: gears spin, coins pour. The crank man tires and
// stops, and his money stops; the builder sleeps while his machine keeps paying. Closing: BUILD A SYSTEM.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 42, FEET = 1440;
export const CRANK = { x: 554, y: 1372, r: 24 }, A_X = 480;      // crank axle on the left side of A's box (box x 360-470)
export const BOX = { x0: 540, x1: 650, top: 1330 };
export const M = { x0: 800, x1: 1060, top: 1150, lever: [1090, 1300], chute: [1060, 1370] };   // B's machine
export const SWITCH = 19.4, BUILD = [3.5, 18.2];
// build order of the machine's parts (fraction of BUILD)
export const PARTS = [['frame', 0.0], ['gear1', 0.14], ['gear2', 0.28], ['belt', 0.42], ['hopper', 0.56], ['chute', 0.7], ['motor', 0.84]]
  .map(([id, f]) => ({ id, t: id === 'frame' ? -1 : BUILD[0] + f * (BUILD[1] - BUILD[0]) }));   // the frame is there from the start
// A's crank: angle as a function of time (turns per second), pauses when he laughs and stops when he rests
const RATE = [[0, 1.25], [11.6, 0], [14.0, 1.25], [22.0, 0.8], [26.0, 0], [29.5, 0.6], [99, 0.6]];
export const rpsAt = t => { let r = 0; for (const [t0, v] of RATE) if (t >= t0) r = v; return r; };
const DT = 1 / 120;
const turnsTab = (() => { const a = [0]; for (let i = 1; i <= DUR * 120; i++) a.push(a[i - 1] + rpsAt(i * DT) * DT); return a; })();
export const turnsAt = t => turnsTab[Math.max(0, Math.min(turnsTab.length - 1, Math.round(t * 120)))];
export const COINS_A = []; for (let k = 1; k <= turnsAt(DUR); k++) COINS_A.push(turnsTab.findIndex(v => v >= k) * DT);
// B's coins: none until the switch, then faster and faster
export const COINS_B = []; for (let t = SWITCH + 0.5; t < DUR; t += Math.max(0.09, 0.5 - (t - SWITCH) * 0.05)) COINS_B.push(t);
// money shown on the tags (A: steady pay per turn; B: $0, then it compounds)
export const moneyA = t => Math.round(COINS_A.filter(c => c <= t).length * 210);
export const moneyB = t => t < SWITCH + 0.5 ? 0 : Math.round(1800 * Math.pow(t - SWITCH, 2.35));

const HAMMERS = [[3.5, 5.6, 840], [6.2, 8.4, 900], [9.0, 11.4, 980]];
export const YOU_A = { H: 170, y: FEET };                         // posed in story.js (crank IK); these segments only for extras
export const A_SEGS = [
  { t0: 11.6, t1: 14.0, act: 'laugh', x0: 480, face: 1 },
  { t0: 26.0, t1: 29.5, act: 'slump', x0: 480, face: 1 },
];
export const B = { H: 172, y: FEET, segs: [
  { t0: 0, t1: 3.5, act: 'hammer', x0: 960, face: 1, hits: [0.6, 1.2, 1.8, 2.4, 3.0] },
  ...HAMMERS.map(([t0, t1, x]) => ({ t0, t1, act: 'hammer', x0: x, face: 1, hits: [t0 + 0.6, t0 + 1.1, t0 + 1.6] })),
  { t0: 5.6, t1: 6.2, act: 'walk', x0: 840, x1: 900, face: 1 },
  { t0: 8.4, t1: 9.0, act: 'walk', x0: 900, x1: 980, face: 1 },
  { t0: 11.4, t1: 12.4, act: 'look', x0: 980, face: -1 },
  { t0: 12.4, t1: 14.0, act: 'stand', x0: 980, face: -1, pose: { head: 10 } },
  { t0: 14.0, t1: 16.0, act: 'hammer', x0: 930, face: 1, hits: [14.6, 15.1, 15.6], cut: true },
  { t0: 16.0, t1: 18.2, act: 'hammer', x0: 1010, face: 1, hits: [16.6, 17.1, 17.6], cut: true },
  { t0: 18.2, t1: 18.8, act: 'walk', x0: 1010, x1: 1110, face: 1 },
  { t0: 18.8, t1: 19.4, act: 'give', x0: 1110, face: -1, target: [1090, 1270] },
  { t0: 19.4, t1: 20.0, act: 'give', x0: 1110, face: -1, target: [1078, 1320] },
  { t0: 20.0, t1: 22.0, act: 'cheer2', x0: 1110, face: -1 },
  { t0: 22.0, t1: 99, act: 'sit', x0: 1160, face: -1, pose: { lean: 8, head: 34, uaF: 8, faF: 30, uaB: 6, faB: 28 }, cut: true },
] };
B.segs.sort((a, b) => a.t0 - b.t0);

export const SHOTS = [
  { id: 'open',   t0: 0,    cam: [[0, 810, 1185, 1.32], [3.5, 815, 1190, 1.36]] },
  { id: 'a1',     t0: 3.5,  cam: [[3.5, 580, 1300, 1.9], [7.0, 585, 1300, 1.98]] },
  { id: 'b1',     t0: 7.0,  cam: [[7.0, 930, 1270, 1.6], [11.4, 940, 1268, 1.68]] },
  { id: 'laugh',  t0: 11.4, cam: [[11.4, 810, 1190, 1.32], [14.0, 815, 1195, 1.38]] },
  { id: 'b2',     t0: 14.0, cam: [[14.0, 950, 1270, 1.65], [18.2, 960, 1268, 1.72]] },
  { id: 'switch', t0: 18.2, cam: [[18.2, 980, 1270, 1.45], [22.0, 975, 1265, 1.5]] },
  { id: 'tired',  t0: 22.0, cam: [[22.0, 580, 1300, 1.9], [26.0, 585, 1300, 1.96]] },
  { id: 'stop',   t0: 26.0, cam: [[26.0, 810, 1190, 1.32], [30.0, 815, 1192, 1.36]] },
  { id: 'money',  t0: 30.0, cam: [[30.0, 810, 1170, 1.25], [36.0, 810, 1168, 1.28]] },
  { id: 'end',    t0: 36.0, cam: [[36.0, 810, 1150, 1.15], [42.0, 815, 1145, 1.2]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.3, { dur: 0.45 });
  COINS_A.forEach(t => add(t, 'coin', -0.4, 0.22, { pitch: 0.9 }));
  COINS_B.forEach((t, i) => add(t, 'coin', 0.4, Math.max(0.08, 0.3 - i * 0.003), { pitch: 1 + (i % 5) * 0.06 }));
  for (const s of B.segs) { if (s.hits) for (const h of s.hits) add(h, 'hammer', 0.4, 0.5); if (s.act === 'walk') for (const t of walkSteps(B, s)) add(t, 'step', 0.3, 0.4); }
  PARTS.forEach(p => add(p.t, 'clink', 0.4, 0.5));
  add(11.7, 'laugh', -0.4, 0.6, { dur: 2 });
  add(SWITCH, 'switch', 0.4, 0.8); add(SWITCH + 0.1, 'hum', 0.4, 0.6, { dur: DUR - SWITCH - 0.2 }); add(SWITCH + 0.2, 'swell', 0, 0.8, { dur: 3 });
  add(3.6, 'tag', 0, 0.4); add(26.3, 'tag', -0.3, 0.45); add(27.3, 'tag', 0.3, 0.45);
  add(30.3, 'register', 0, 0.5);
  add(36.2, 'boom', 0, 0.7);
  return E.sort((a, b) => a.t - b.t);
}
