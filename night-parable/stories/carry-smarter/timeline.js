// "Carry Smarter" (Glow of Wealth, work smarter). Pure data shared by story.js and ../../sfx.mjs.
// Shape: one figure against an obstacle. A stairwell at night: the street door and a pile of 24 boxes at the bottom, one
// long flight up to the 4TH FLOOR door. A hand truck leans by the street door. He looks at it, waves it off (NO NEED) and
// carries the boxes up one at a time: TRIP 1 to 24, slower and more bent every trip. 6 HOURS. ONE JOB. +$120. He looks
// at the hand truck, walks over and grabs it (gold flash, the beat drop). Next job, same 24 boxes: 4 boxes a trip, TRIP 1
// to 6, 1 HOUR. ONE JOB. So 3 JOBS A DAY: $360 A DAY (was $120). Closing: HARD WORK NEEDS THE RIGHT TOOL.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 32.5, FEET = 1440, H = 250;
export const RUN = 36, RISE = 44, ST = { x0: 380, n: 14 }; ST.x1 = ST.x0 + ST.n * RUN; ST.top = 1440 - ST.n * RISE;   // the flight: 14 steps
export const STREET_DOOR = { x0: 20, x1: 130, y0: 1130 }, TOP_DOOR = { x0: 950, x1: 1050, y0: ST.top - 290 };
export const TRUCK_REST = [160, 1440], PILE_B = [196, 288], PILE_T = [930, 976];
export const BOT = 330, TOPX = 905;                                    // where he stands at the bottom / on the top landing
export const stairY = x => (x <= ST.x0 ? FEET : x >= ST.x1 ? ST.top : FEET - (x - ST.x0) * (FEET - ST.top) / (ST.x1 - ST.x0));
export const stepTop = x => (x < ST.x0 ? FEET : x >= ST.x1 ? ST.top : FEET - RISE * Math.ceil((x - ST.x0 + 1e-6) / RUN));

export const LOOK = 1.2, NONEED = 1.9, TRIP1 = 3.0, MONT = [7.0, 12.6], SLUMP = 12.6, SEE = 14.8, GO = 15.6, DROP = 16.6;
export const JOB2 = 17.6, LOAD = [17.9, 18.9], TT1 = 18.9, TMONT = [22.3, 24.9], DONE = 24.9, DAY3 = 26.4, CLOSE = 28.2;

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
// one trip by hand: pick at the bottom, carry up, put down, walk back; lean grows as he tires
function handTrip(t0, pick, up, put, down, tired) {
  const p = { lean: 9 + tired * 14, head: 10 + tired * 14 }, a = t0 + pick, b = a + up, c = b + put, d = c + down;
  return { end: d, put: b + put * 0.5, segs: [
    seg(t0, a, 'pick', BOT, -1),
    seg(a, b, 'walk', BOT, 1, { x1: TOPX, carry: true, box: true, pose: { lean: p.lean, head: p.head, uaF: 28, faF: 72 } }),
    seg(b, c, 'pick', TOPX, 1, { boxUntil: b + put * 0.5 }),
    seg(c, d, 'walk', TOPX, -1, { x1: BOT, pose: { lean: p.lean, head: p.head } }),
  ] };
}
const PULL = { uaF: -28, faF: 8 };
function truckTrip(t0, load, up, put, down) {
  const a = t0 + load, b = a + up, c = b + put, d = c + down;
  return { end: d, segs: [
    seg(t0, a, 'stand', 300, -1, { truck: 'stand', pose: { uaF: 34, faF: 10 } }),
    seg(a, b, 'walk', 300, 1, { x1: TOPX, truck: 'pull', load: 4, pose: PULL }),
    seg(b, c, 'stand', TOPX, 1, { truck: 'pull', unload: [b, c], pose: PULL }),
    seg(c, d, 'walk', TOPX, -1, { x1: 300, truck: 'pull', pose: PULL }),
  ] };
}
const trips = [], segs = [
  seg(0, LOOK, 'stand', BOT, -1),
  seg(LOOK, 2.4, 'look', BOT, -1, { pose: { head: 4 } }),
  seg(2.4, TRIP1, 'stand', BOT, 1),
];
let t = TRIP1;
{ const r = handTrip(t, 0.4, 1.8, 0.4, 1.4, 0); segs.push(...r.segs); trips.push(r.put); t = r.end; }
for (let k = 0; k < 4; k++) { const r = handTrip(t, 0.15, 0.55, 0.15, 0.55, (k + 1) / 4); segs.push(...r.segs); trips.push(r.put); t = r.end; }
segs.push(seg(SLUMP, SEE, 'slump', BOT, 1, { pose: { lean: 30, head: 30, uaF: 20, faF: 30, uaB: 18, faB: 30 } }));
segs.push(seg(SEE, GO, 'look', BOT, -1, { pose: { lean: 8, head: 6 } }));
segs.push(seg(GO, DROP - 0.1, 'walk', BOT, -1, { x1: 218 }));
segs.push(seg(DROP - 0.1, JOB2, 'take', 218, -1, { grab: true }));
segs.push(seg(JOB2, TT1, 'stand', 300, -1, { truck: 'stand', cut: true, pose: { uaF: 34, faF: 10 } }));
export const TTRIPS = [];
t = TT1;
{ const r = truckTrip(t, 0, 1.8, 0.5, 1.2); r.segs.shift(); segs.push(...r.segs); TTRIPS.push(r.segs[1].t0); t = r.end; }
for (let k = 0; k < 2; k++) { const r = truckTrip(t, 0.2, 0.5, 0.2, 0.4); segs.push(...r.segs); TTRIPS.push(r.segs[2].t0); t = r.end; }
segs.push(seg(TMONT[1], DAY3, 'proud', 330, 1, { truck: 'rest2' }));
segs.push(seg(DAY3, 99, 'cheer2', 330, 1, { truck: 'rest2' }));
export const HERO = { H, y: FEET, cap: true, segs };
export const PUTS = trips;                                          // hand-trip put-down times

// boxes delivered in each job (the counters and the two piles)
const clamp01 = u => Math.max(0, Math.min(1, u));
export const jobA = t => (t < PUTS[0] ? 0 : t < MONT[0] ? 1 : Math.max(1, Math.min(24, Math.round(1 + 23 * clamp01((t - MONT[0]) / (PUTS[4] - MONT[0]))))));
export const tripB = t => (t < TTRIPS[0] + 0.25 ? 0 : t < TMONT[0] ? 1 : Math.max(1, Math.min(6, Math.round(1 + 5 * clamp01((t - TMONT[0]) / (TTRIPS[2] + 0.2 - TMONT[0]))))));
export const jobB = t => Math.min(24, 4 * tripB(t));
export const loadedB = t => (t < LOAD[0] ? 0 : t < LOAD[1] ? Math.min(4, Math.floor((t - LOAD[0]) / 0.25) + 1) : 4);
export const hoursA = t => Math.max(1, Math.min(6, Math.round(1 + 5 * clamp01((t - MONT[0]) / (PUTS[4] - MONT[0])))));

const C = z => FEET - 460 / z;
export const SHOTS = [
  { id: 'intro', t0: 0,     cam: [[0, 560, C(1.0), 1.0], [MONT[1], 540, C(1.02), 1.02]] },
  { id: 'slump', t0: SLUMP, cam: [[SLUMP, 400, C(1.4), 1.4], [SEE, 390, C(1.45), 1.45], [DROP, 340, C(1.5), 1.5], [JOB2, 340, C(1.55), 1.55]] },
  { id: 'job2',  t0: JOB2,  cam: [[JOB2, 560, C(1.0), 1.0], [DONE, 540, C(1.02), 1.02]] },
  { id: 'done',  t0: DONE,  cam: [[DONE, 520, C(1.1), 1.1], [CLOSE, 520, C(1.14), 1.14]] },
  { id: 'end',   t0: CLOSE, cam: [[CLOSE, 560, C(1.0), 1.0], [DUR, 560, C(0.97), 0.97]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.5, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const c of CUTS) add(c - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk' && s.t1 - s.t0 > 1) walkSteps(HERO, s).forEach(t => add(t, 'step', (s.x0 - 540) / 800, 0.25));
  for (const p of PUTS) add(p, 'thud', 0.5, 0.2);
  add(NONEED, 'tag', 0, 0.2);
  add(DROP, 'chime', 0, 0.2); add(DROP + 0.05, 'swell', 0, 0.2, { dur: 1.6 });
  for (let k = 0; k < 4; k++) add(LOAD[0] + k * 0.25, 'thud', -0.4, 0.15);
  for (const p of TTRIPS) add(p + 0.2, 'thud', 0.5, 0.2);
  add(DAY3, 'register', 0, 0.18); add(DAY3 + 0.3, 'coin', 0.2, 0.15);
  add(CLOSE + 0.2, 'boom', 0, 0.15);
  return E.sort((a, b) => a.t - b.t);
}
