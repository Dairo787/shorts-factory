// "Small Jobs First" (Glow of Wealth, business consistency). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a hard decision. A one-room workshop at night: a door on the left, a workbench under a pendant lamp, a huge
// blueprint pinned over the bench (THE BIG ONE $50,000), an empty order rail and an EARNED jar on the right. Month 1 to 6
// he only draws on the blueprint: crumpled drafts pile up, FINISHED 0, EARNED $0, while small job slips slide under the
// door and he ignores them. One more slip: FIX A CHAIR $30. Too small? He walks over, picks it up (gold flash, the beat
// drop), fixes the chair, the slip goes on the rail stamped PAID: +$30. Month 1 to 12: slips stream in, each one done,
// paid and clipped to the rail: 240 JOBS DONE, EARNED $18,000. Then a gold envelope slides in: BIG JOB $50,000, and the
// blueprint lights up. Closing: SMALL JOBS, DONE, BUILD THE BIG ONE. (240 jobs at about $75 = $18,000.)
export const FPS = 30, DUR = 34, FEET = 1440, H = 250;
export const DOOR = { x0: 70, x1: 200, y0: 1130 }, BENCH = { x0: 330, x1: 730, y: 1262 }, PRINT = { x0: 330, x1: 730, y0: 880, y1: 1170 };
export const RAIL = { x0: 800, x1: 1050, ys: [880, 970, 1060] }, JAR = [925, 1250], LAMP_X = 530;
export const SLIP_FLOOR = [250, FEET - 4];                          // slips land here after sliding under the door
// ignored slips (month 1 to 6) and the one he takes
export const IGNORED = [[4.4, 'NEW SHELF $60'], [6.0, 'FIX A DOOR $40'], [7.6, 'PAINT A FENCE $90']];
export const SLIP_T = 9.3, TURN_WALK = 10.0, PICK = 11.2, DROP = 12.0;
export const WORK = 12.6, HITS = [13.2, 13.6, 14.0, 14.4, 14.8], FIXED = 15.0, PAID = 15.6;
export const MONTHS = [17.4, 24.6], BIG = 25.2, BIGWALK = 25.5, BIGPICK = 26.7, BIGUP = 27.3, CLOSE = 30.0;
export const SLOTS = 21;                                             // 3 rows x 7 clips on the rail
export const slotPos = k => [RAIL.x0 + 18 + (k % 7) * 34, RAIL.ys[Math.floor(k / 7)] + 30];
// when rail slot k fills: slot 0 = the chair job, the rest during the months montage
export const slotT = k => (k === 0 ? PAID : MONTHS[0] + 0.4 + (k - 1) * (MONTHS[1] - MONTHS[0] - 0.8) / (SLOTS - 1));
export const railCount = t => { let n = 0; for (let k = 0; k < SLOTS; k++) if (t >= slotT(k) + 0.4) n++; return n; };
export const monthAt = t => Math.round(1 + 11 * Math.min(1, Math.max(0, (t - MONTHS[0] - 0.1) / (MONTHS[1] - MONTHS[0] - 0.4))));
export const dreamMonth = t => Math.round(1 + 5 * Math.min(1, Math.max(0, (t - 3.7) / 4.9)));
export const jobsAt = t => (t < PAID + 0.4 ? 0 : t < MONTHS[0] ? 1 : Math.max(1, Math.round(240 * Math.min(1, (t - MONTHS[0]) / (MONTHS[1] - MONTHS[0])))));
export const earnedAt = t => (t < PAID + 0.4 ? 0 : t < MONTHS[0] ? 30 : Math.max(30, Math.round(18000 * Math.min(1, (t - MONTHS[0]) / (MONTHS[1] - MONTHS[0])) / 10) * 10));
export const money = n => '$' + Math.round(n).toLocaleString('en-US');

// drawing on the blueprint: short segments that swap the pen target, so the arm scribbles
const scribble = (t0, t1, x0, face) => { const out = []; for (let t = t0, k = 0; t < t1 - 1e-6; t += 0.4, k++)
  out.push({ t0: t, t1: Math.min(t1, t + 0.4), act: 'paint', x0, face, target: [x0 + face * (70 + 40 * (k % 3)), PRINT.y0 + 110 + 50 * ((k * 7) % 3)] }); return out; };
const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
export const HERO = { H, y: FEET, cap: true, segs: [
  ...scribble(0, 4.3, 440, 1),
  seg(4.3, 4.9, 'look', 440, -1, { pose: { head: 14 } }),
  ...scribble(4.9, 7.5, 440, 1),
  seg(7.5, 8.1, 'look', 440, -1, { pose: { head: 14 } }),
  ...scribble(8.1, 9.5, 440, 1),
  seg(9.5, TURN_WALK, 'look', 440, -1, { pose: { head: 16 } }),
  seg(TURN_WALK, PICK, 'walk', 440, -1, { x1: 310 }),
  seg(PICK, PICK + 0.6, 'pick', 310, -1),
  seg(PICK + 0.6, WORK, 'reach', 310, -1, { pose: { head: -14 } }),
  seg(WORK, PAID - 0.2, 'paint', 450, 1, { cut: true }),
  seg(PAID - 0.2, MONTHS[0], 'proud', 450, 1),
  seg(MONTHS[0], BIG + 0.2, 'paint', 450, 1, { cut: true }),
  seg(BIG + 0.2, BIGWALK, 'look', 450, -1, { pose: { head: 12 } }),
  seg(BIGWALK, BIGPICK, 'walk', 450, -1, { x1: 310 }),
  seg(BIGPICK, BIGUP, 'pick', 310, -1),
  seg(BIGUP, BIGUP + 1.1, 'reach', 310, -1, { pose: { head: -14 } }),
  seg(BIGUP + 1.1, 99, 'cheer2', 310, 1),
] };
export const holdsSlip = t => t >= PICK + 0.35 && t < WORK;
export const holdsEnv = t => t >= BIGPICK + 0.35;
export const holdsTool = t => (t >= WORK && t < PAID - 0.2) || (t >= MONTHS[0] && t < BIG + 0.2);

const C = z => FEET + 70 - 640 / z;
export const SHOTS = [
  { id: 'room',  t0: 0,         cam: [[0, 560, C(1.0), 1.0], [3.6, 560, C(1.04), 1.04]] },
  { id: 'dream', t0: 3.6,       cam: [[3.6, 470, C(1.3), 1.3], [SLIP_T - 0.3, 480, C(1.36), 1.36]] },
  { id: 'door',  t0: SLIP_T - 0.3, cam: [[SLIP_T - 0.3, 360, C(1.55), 1.55], [DROP, 330, C(1.75), 1.75], [WORK, 330, C(1.8), 1.8]] },
  { id: 'work',  t0: WORK,      cam: [[WORK, 540, C(1.5), 1.5], [MONTHS[0], 600, C(1.55), 1.55]] },
  { id: 'months', t0: MONTHS[0], cam: [[MONTHS[0], 560, C(1.0), 1.0], [BIG, 560, C(1.04), 1.04]] },
  { id: 'big',   t0: BIG,       cam: [[BIG, 560, C(1.1), 1.1], [CLOSE, 560, C(1.14), 1.14]] },
  { id: 'end',   t0: CLOSE,     cam: [[CLOSE, 560, C(1.02), 1.02], [DUR, 560, C(0.98), 0.98]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.5, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (let t = 0.3; t < 9.4; t += 1.3) add(t, 'scribble', 0, 0.15);
  for (const [t] of IGNORED) add(t - 0.3, 'brush', -0.7, 0.12);
  add(SLIP_T - 0.3, 'brush', -0.7, 0.15);
  add(DROP, 'chime', 0, 0.2); add(DROP + 0.05, 'swell', 0, 0.2, { dur: 1.6 });
  for (const h of HITS) add(h, 'hammer', 0.1, 0.12);
  add(PAID, 'register', 0.4, 0.18); add(PAID + 0.4, 'coin', 0.5, 0.15);
  for (let k = 1; k < SLOTS; k++) add(slotT(k) + 0.35, 'tick', 0.4, 0.12);
  add(BIG - 0.3, 'brush', -0.7, 0.2); add(BIGUP, 'chime', 0, 0.22); add(BIGUP + 0.05, 'swell', 0, 0.2, { dur: 2 });
  add(CLOSE + 0.2, 'boom', 0, 0.15);
  return E.sort((a, b) => a.t - b.t);
}
