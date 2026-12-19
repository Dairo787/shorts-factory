// "Other Windows" (Glow of Wealth #6, comparison and self-worth). Pure data shared by story.js and ../../sfx.mjs.
// Night street. YOU walk home staring at a phone, past lit windows that each carry a like counter: a party (24K),
// a trophy (8K), money raining (51K). Your own window is dark: "♥ 0". Inside, you put the phone down, switch on a
// desk lamp and work. A year passes; the other windows go dark one by one, yours is the one still lit.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 42, FEET = 1440, ROOM_FLOOR = 1322;
// window rects [x, y, w, h], interior colour, like counter start/end, time their lights go out
export const WINS = [
  { id: 'party',  x: 330,  col: [0.85, 0.35, 0.95], n0: 18300, n1: 26900, off: 30.6 },
  { id: 'trophy', x: 980,  col: [1, 0.74, 0.36],    n0: 7100,  n1: 9800,  off: 32.2 },
  { id: 'money',  x: 1630, col: [0.3, 0.95, 0.68],  n0: 44000, n1: 58400, off: 33.4 },
].map(w => ({ ...w, r: [w.x, 1080, 340, 250] }));
export const OWN = { x: 2430, r: [2430, 1080, 340, 250] };
export const GAINS = [[35.0, '+ NEW SKILLS'], [35.9, '+ OWN BUSINESS'], [36.8, '+ $9K / MONTH']], LOCK_IN = [19.7, 22.4];
export const LAMP_ON = 22.0, PHONE_DOWN = 21.3, GROW = [22.3, 31.0];
export const STREET_LAMPS = [820, 2160];

const PHONE = { uaF: 28, faF: 100, head: 24 };
export const YOU = { H: 175, y: FEET, segs: [
  { t0: 0, t1: 2.0, act: 'walk', x0: 120, x1: 420, face: 1, pose: PHONE },
  { t0: 2.0, t1: 4.6, act: 'look', x0: 420, face: 1, pose: { head: -24 } },
  { t0: 4.6, t1: 7.0, act: 'walk', x0: 420, x1: 1080, face: 1, pose: PHONE },
  { t0: 7.0, t1: 9.6, act: 'look', x0: 1080, face: 1, pose: { head: -16, lean: 6 } },
  { t0: 9.6, t1: 12.0, act: 'walk', x0: 1080, x1: 1730, face: 1, pose: PHONE },
  { t0: 12.0, t1: 14.4, act: 'look', x0: 1730, face: 1, pose: { head: -6, lean: 10, uaF: 2, uaB: 4 } },
  { t0: 14.4, t1: 17.0, act: 'walk', x0: 1730, x1: 2540, face: 1, pose: { ...PHONE, head: 30 } },
  { t0: 17.0, t1: 18.6, act: 'slump', x0: 2540, face: 1 },
  { t0: 18.6, t1: 99, act: 'off', x0: 2540, face: 1 },
] };
const SIT_PHONE = { uaF: 28, faF: 104, head: 28, lean: 12 };
export const DESK = { x0: 2640, x1: 2760, top: 1262 }, LAMP = [2738, 1206];
export const ME = { H: 122, y: ROOM_FLOOR, segs: [
  { t0: 0, t1: 18.6, act: 'off', x0: 2600, face: 1 },
  { t0: 18.6, t1: PHONE_DOWN - 0.4, act: 'sit', x0: 2600, face: 1, pose: SIT_PHONE, cut: true },
  { t0: PHONE_DOWN - 0.4, t1: LAMP_ON - 0.35, act: 'sit', x0: 2600, face: 1, target: [2672, 1258] },
  { t0: LAMP_ON - 0.35, t1: GROW[0], act: 'sit', x0: 2600, face: 1, target: [LAMP[0] - 6, LAMP[1] + 4] },
  { t0: GROW[0], t1: 31.4, act: 'write', x0: 2600, face: 1, pose: { sit: 0.27, thF: 85, rF: -85, thB: 80, rB: -80, lean: 22 } },
  { t0: 31.4, t1: 36.8, act: 'proud', x0: 2560, face: 1, cut: true },
  { t0: 36.8, t1: 99, act: 'cheer2', x0: 2560, face: 1 },
] };
// people inside the other windows (feet on the room floor)
export const GUESTS = [
  { w: 0, x: 400, act: 'cheer', ph: 0 }, { w: 0, x: 490, act: 'cheer', ph: 2.1 }, { w: 0, x: 590, act: 'cheer', ph: 4.0 },
  { w: 1, x: 1110, act: 'cheer2', trophy: true }, { w: 1, x: 1230, act: 'cheer', ph: 1 },
  { w: 2, x: 1790, act: 'cheer', ph: 0.5, money: true },
];

const track = (x0, x1, t0, t1, z, cy) => [[t0, x0 + 120, cy, z], [t1, x1 + 120, cy, z]];
export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 520, 1180, 0.95], [2.0, 560, 1190, 1.0]] },
  { id: 'w1',    t0: 2.0,  cam: [[2.0, 470, 1215, 1.75], [4.6, 480, 1210, 1.85]] },
  { id: 'walk2', t0: 4.6,  cam: track(420, 1080, 4.6, 7.0, 1.25, 1210) },
  { id: 'w2',    t0: 7.0,  cam: [[7.0, 1130, 1215, 1.75], [9.6, 1140, 1210, 1.85]] },
  { id: 'walk3', t0: 9.6,  cam: track(1080, 1730, 9.6, 12.0, 1.25, 1210) },
  { id: 'w3',    t0: 12.0, cam: [[12.0, 1780, 1215, 1.75], [14.4, 1790, 1210, 1.85]] },
  { id: 'walk4', t0: 14.4, cam: track(1730, 2540, 14.4, 17.0, 1.15, 1210) },
  { id: 'own',   t0: 17.0, cam: [[17.0, 2580, 1215, 1.7], [18.6, 2590, 1210, 1.8]] },
  { id: 'inside', t0: 18.6, cam: [[18.6, 2640, 1235, 2.5], [23.0, 2640, 1230, 2.6]] },
  { id: 'm1',    t0: 23.0, cam: [[23.0, 2600, 1205, 1.55], [27.0, 2600, 1200, 1.7]] },
  { id: 'm2',    t0: 27.0, cam: [[27.0, 1860, 1170, 0.58], [31.0, 1880, 1170, 0.6]] },
  { id: 'dark',  t0: 31.0, cam: [[31.0, 1880, 1170, 0.6], [34.4, 2150, 1165, 0.7]] },
  { id: 'gain',  t0: 34.4, cam: [[34.4, 2600, 1170, 1.7], [39.2, 2600, 1165, 1.85]] },
  { id: 'end',   t0: 39.2, cam: [[39.2, 2300, 1150, 0.8], [42.0, 2360, 1140, 0.86]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: 42 });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (const s of YOU.segs) if (s.act === 'walk') for (const t of walkSteps(YOU, s)) add(t, 'step', 0, 0.45);
  WINS.forEach((w, i) => { const t0 = [2.15, 7.15, 12.15][i]; for (let k = 0; k < 4; k++) add(t0 + k * 0.45, 'ping', -0.1, 0.5, { hi: k % 2 === 1 }); });
  add(2.1, 'cafe', -0.2, 0.35, { dur: 2.5 });                         // muffled party through the glass
  add(7.2, 'cheer', 0, 0.3, { dur: 2.2 }); add(12.2, 'coin', 0, 0.5); add(12.6, 'coin', 0, 0.4, { pitch: 1.2 });
  add(17.3, 'tag', 0, 0.4);
  add(PHONE_DOWN, 'clink', 0, 0.5); add(LAMP_ON, 'switch', 0.2, 0.8); add(LAMP_ON + 0.05, 'swell', 0, 0.7, { dur: 3 });
  add(GROW[0] + 0.3, 'scribble', 0.2, 0.35, { dur: 8 });
  WINS.forEach(w => add(w.off, 'switch', 0, 0.5));
  add(LOCK_IN[0], 'tag', 0, 0.45);
  GAINS.forEach(([t], i) => { add(t, 'tag', 0, 0.5); if (i === 2) add(t + 0.05, 'coin', 0, 0.55); });
  add(36.9, 'chime', 0.2, 0.5);
  add(39.4, 'boom', 0, 0.7);
  return E.sort((a, b) => a.t - b.t);
}
