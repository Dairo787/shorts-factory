// "The Door" (Glow of Wealth #7, a hard decision). Pure data shared by story.js and ../../sfx.mjs.
// A cosy room labelled COMFORT ZONE; a door under a green EXIT sign leaks gold light. He walks to it, fears stop him,
// he goes back to the couch. Each year the walls close in. Year 5: "ENOUGH." He opens it: gold light, then outside a
// glowing path to the city while his gains pop up. Closing: THE DOOR WAS NEVER LOCKED.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 42, FEET = 1440;
export const OUT = 28.2;                                   // cut to the outside
export const ROOM = { R: 1110, L0: 260, L1: 490, C0: 560, C1: 1110 };
export const DOOR = { x: 960, w: 110, top: 1180, handle: [976, 1320] }, OPEN = [26.2, 26.9];
export const COUCH = { x0: 640, x1: 825, seat: 1393 }, LAMP_X = 880;
export const YEARS = [9.6, 22.5];                          // YEAR 1 -> 5; the walls step in at each new year
export const STEPS = [1, 2, 3, 4].map(k => YEARS[0] + k / 4 * (YEARS[1] - YEARS[0]));
export const FEARS = [[5.5, 'WHAT IF I FAIL?'], [6.2, 'WHAT WILL THEY SAY?'], [6.9, "I'M NOT READY."]];
export const THOUGHTS = [[9.4, 11.4, 'MAYBE TOMORROW.'], [14.4, 15.9, 'NEXT YEAR.'], [20.3, 21.7, "IT'S TOO LATE."], [23.2, 24.6, 'ENOUGH.']];
export const GAINS = [[31.0, '+ DREAM JOB'], [32.6, '+ NEW CITY'], [34.2, '+ $120K / YEAR']];
export const HOUSE = { x0: 2080, x1: 2340, top: 1190, door: [2268, 1300, 58, 140], win: [2110, 1272, 80, 64] };
export const WALK_OUT = [29.0, 36.5, 2370, 2980];
export const STONES = Array.from({ length: 11 }, (_, k) => 2400 + k * 56);
export const stoneT = x => WALK_OUT[0] + (x - WALK_OUT[2]) / (WALK_OUT[3] - WALK_OUT[2]) * (WALK_OUT[1] - WALK_OUT[0]);

const SIT = { x0: 730, face: -1, pose: { uaF: 22, faF: 38, uaB: 18, faB: 34, lean: 2, head: -2 } };
const SLUMP = { x0: 730, face: -1, pose: { uaF: 10, faF: 20, uaB: 8, faB: 18, lean: 18, head: 26 } };
export const YOU = { H: 175, y: FEET, segs: [
  { t0: 0, t1: 3.4, act: 'sit', ...SIT },
  { t0: 3.4, t1: 3.9, act: 'stand', x0: 730, face: 1 },
  { t0: 3.9, t1: 5.0, act: 'walk', x0: 730, x1: 930, face: 1 },
  { t0: 5.0, t1: 7.4, act: 'give', x0: 930, face: 1, target: DOOR.handle, pose: { head: 6 } },
  { t0: 7.4, t1: 7.8, act: 'stand', x0: 930, face: -1, pose: { head: 14 } },
  { t0: 7.8, t1: 8.9, act: 'walk', x0: 930, x1: 730, face: -1 },
  { t0: 8.9, t1: 13.0, act: 'sit', ...SIT },
  { t0: 13.0, t1: 13.6, act: 'stand', x0: 730, face: 1 },
  { t0: 13.6, t1: 14.3, act: 'walk', x0: 730, x1: 860, face: 1 },
  { t0: 14.3, t1: 15.8, act: 'look', x0: 860, face: 1 },
  { t0: 15.8, t1: 16.5, act: 'walk', x0: 860, x1: 730, face: -1 },
  { t0: 16.5, t1: 19.0, act: 'sit', ...SIT },
  { t0: 19.0, t1: 19.5, act: 'stand', x0: 730, face: 1 },
  { t0: 19.5, t1: 20.2, act: 'walk', x0: 730, x1: 850, face: 1 },
  { t0: 20.2, t1: 21.4, act: 'look', x0: 850, face: 1, pose: { head: 10 } },
  { t0: 21.4, t1: 22.1, act: 'walk', x0: 850, x1: 730, face: -1 },
  { t0: 22.1, t1: 24.6, act: 'sit', ...SLUMP },
  { t0: 24.6, t1: 25.0, act: 'stand', x0: 730, face: 1, pose: { lean: -2, head: -6 } },
  { t0: 25.0, t1: 25.6, act: 'walk', x0: 730, x1: 930, face: 1 },
  { t0: 25.6, t1: 26.9, act: 'give', x0: 930, face: 1, target: DOOR.handle },
  { t0: 26.9, t1: OUT, act: 'walk', x0: 930, x1: 1100, face: 1 },
  { t0: OUT, t1: WALK_OUT[0], act: 'look', x0: 2370, face: 1, pose: { head: -14 }, cut: true },
  { t0: WALK_OUT[0], t1: WALK_OUT[1], act: 'walk', x0: WALK_OUT[2], x1: WALK_OUT[3], face: 1 },
  { t0: WALK_OUT[1], t1: 99, act: 'proud', x0: WALK_OUT[3], face: 1 },
] };

export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 680, 1230, 1.3], [3.4, 690, 1240, 1.36]] },
  { id: 'try',   t0: 3.4,  cam: [[3.4, 800, 1270, 1.7], [9.0, 810, 1270, 1.76]] },
  { id: 'wide1', t0: 9.0,  cam: [[9.0, 680, 1230, 1.3], [13.6, 685, 1235, 1.32]] },
  { id: 'near1', t0: 13.6, cam: [[13.6, 800, 1260, 1.62], [15.7, 805, 1258, 1.68]] },
  { id: 'wide2', t0: 15.7, cam: [[15.7, 685, 1235, 1.32], [19.9, 690, 1240, 1.34]] },
  { id: 'near2', t0: 19.9, cam: [[19.9, 800, 1265, 1.7], [22.0, 805, 1262, 1.76]] },
  { id: 'wide3', t0: 22.0, cam: [[22.0, 690, 1240, 1.34], [24.6, 700, 1250, 1.4]] },
  { id: 'open-door', t0: 24.6, cam: [[24.6, 900, 1290, 1.9], [OUT, 960, 1300, 2.2]] },
  { id: 'out',   t0: OUT,  cam: [[OUT, 2420, 1250, 1.5], [31.0, 2490, 1245, 1.45]] },
  { id: 'path',  t0: 31.0, cam: [[31.0, 2560, 1235, 1.3], [36.8, 2950, 1225, 1.3]] },
  { id: 'end',   t0: 36.8, cam: [[36.8, 2650, 1150, 0.72], [42.0, 2680, 1140, 0.76]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.5, { dur: OUT }); add(0, 'cafe', -0.3, 0.22, { dur: OUT - 0.2 });          // TV murmur
  add(OUT, 'room', 0, 0.35, { dur: DUR - OUT });
  for (const t of CUTS) if (t !== OUT) add(t - 0.12, 'whoosh', 0, 0.3, { dur: 0.45 });
  for (const s of YOU.segs) if (s.act === 'walk') for (const t of walkSteps(YOU, s)) add(t, 'step', 0, 0.45);
  FEARS.forEach(([t]) => add(t, 'tag', 0, 0.45));
  THOUGHTS.forEach(([t]) => add(t, 'tag', 0, 0.4));
  STEPS.forEach(t => { add(t, 'thud', 0, 0.8); add(t + 0.03, 'crackle', 0, 0.35); });          // walls step in
  add(OPEN[0], 'door', 0.2, 0.7); add(OPEN[0] + 0.1, 'swell', 0, 0.9, { dur: 3 }); add(OUT - 0.25, 'whoosh', 0, 0.6, { dur: 0.6 });
  STONES.forEach((x, k) => add(stoneT(x), 'tink', 0.1, 0.22, { pitch: 1 + k * 0.04 }));
  GAINS.forEach(([t], i) => { add(t, 'tag', 0, 0.5); if (i === 2) add(t + 0.05, 'coin', 0, 0.55); });
  add(31.05, 'chime', 0.2, 0.35);
  add(38.2, 'boom', 0, 0.7);
  return E.sort((a, b) => a.t - b.t);
}
