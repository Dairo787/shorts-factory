// "Busy" (Glow of Wealth #5, being busy vs being productive). Pure data shared by story.js and ../../sfx.mjs.
// Same 24 hours. Left: BUSY runs in a hamster wheel while notifications pop around them; the wheel spins faster and
// goes nowhere. Right: FOCUSED lays bricks, a few each day. A year later BUSY is exhausted in the same place; FOCUSED's
// little shop lights up with an OPEN sign.
import { ss, lerp, STEP, walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 42, GROUND = 1440;
export const WHEEL = { x: 300, y: 1262, R: 165 }, RUN_H = 160, RUN_FEET = WHEEL.y + WHEEL.R - 8;
export const SHOP = { x0: 720, x1: 1000, top: 1200, door: [795, 1310, 70, 130], win: [900, 1255, 70, 70] };
export const ROOF_AT = 19.0, SIGN_AT = 27.6, LIGHTS_AT = 29.0, NEON_AT = 29.35, TIRED = [20, 23.5];

// notifications popping around the runner: [time, text]
export const NOTES = [[3.4, 'NEW EMAIL'], [4.1, 'MEETING 3PM'], [4.8, 'MISSED CALL'], [5.5, 'URGENT!'], [6.2, 'REPLY ALL'], [6.9, '5 NEW EMAILS'],
  [12.3, 'MEETING'], [13.1, 'CALL'], [13.9, 'URGENT!'], [14.7, 'EMAIL'], [20.4, '99+ EMAILS'], [21.6, 'MEETING']];

// wheel surface speed (world units / s) and distance run, integrated once
export function speed(t) {
  if (t < 0.8) return 0;
  const base = Math.min(560, 250 * ss(0.8, 2.2, t) + 45 * NOTES.filter(n => n[0] <= t && n[0] < 8).length + (t > 12 ? 120 : 0));
  if (t < TIRED[0]) return base;
  const v20 = Math.min(560, 250 + 45 * 6 + 120); return v20 * (1 - ss(TIRED[0], TIRED[1], t));
}
const DT = 1 / 120, DIST = [0]; for (let k = 1; k * DT <= DUR + 1; k++) DIST.push(DIST[k - 1] + speed(k * DT) * DT);
export const distAt = t => { const f = Math.max(0, t) / DT, i = Math.min(DIST.length - 2, Math.floor(f)); return lerp(DIST[i], DIST[i + 1], f - i); };

// bricks: real 3:1 bricks in running bond. SLOTS = build order; each gets a placement time.
export const BW = 30, BH = 11, ROWS = 22, PILE_X = 660;
SHOP.top = GROUND - ROWS * BH;
const cut = (x, y) => [SHOP.door, SHOP.win].some(r => x >= r[0] && x + BW <= r[0] + r[2] && y >= r[1] && y + BH <= r[1] + r[3]);
const all = []; for (let k = 0; k < ROWS; k++) for (let x = SHOP.x0 - (k % 2 ? BW / 2 : 0); x < SHOP.x1; x += BW) { const y = GROUND - (k + 1) * BH; if (!cut(x, y)) all.push({ x, y, k }); }
const first = all.filter(b => b.x < 780 && b.k < 3).slice(0, 7);                  // shown one by one, close to the pile
export const SLOTS = [...first, ...all.filter(b => !first.includes(b))];
// slow phase: pick up at the pile, carry, set down (one brick per 1.6 s); then a time-lapse until 19 s
const SLOW = 1.6, FAST_T0 = 12, FAST_T1 = 18.9;
SLOTS.forEach((b, i) => { b.t = i < first.length ? 0.3 + i * SLOW + 1.05 : FAST_T0 + (i - first.length + 1) / (SLOTS.length - first.length) * (FAST_T1 - FAST_T0); });
export const placedAt = t => { let n = 0; for (const b of SLOTS) if (b.t <= t) n++; return n; };
const segs = [];
const cycle = (t, b, d) => { const sx = Math.max(PILE_X + 10, b.x + BW / 2 - 52);   // d = cycle length
  segs.push({ t0: t, t1: t + d * 0.22, act: 'pick', x0: PILE_X, face: 1, pose: { lean: 48, head: 30, uaF: 18, faF: 8, thF: 28, rF: -40, thB: 10, rB: -20 } },
    { t0: t + d * 0.22, t1: t + d * 0.47, act: 'walk', x0: PILE_X, x1: sx, face: 1, carry: true, ease: true },
    { t0: t + d * 0.47, t1: t + d * 0.72, act: 'give', x0: sx, face: 1, target: [b.x + BW / 2, b.y + BH / 2], brick: b },
    { t0: t + d * 0.72, t1: t + d, act: 'walk', x0: sx, x1: PILE_X, face: -1, ease: true }); };
first.forEach((b, i) => cycle(0.3 + i * SLOW, b, SLOW));
for (let t = FAST_T0, i = first.length; t < FAST_T1 - 0.3; t += 0.6) { while (i < SLOTS.length - 1 && SLOTS[i].t < t + 0.45) i++; cycle(t, SLOTS[i], 0.6); }
export const BUILDER = { H: 172, y: GROUND, segs: [
  { t0: 0, t1: 0.3, act: 'stand', x0: PILE_X, face: 1 }, ...segs.filter(s => s.t0 < FAST_T1),
  { t0: FAST_T1, t1: 26, act: 'proud', x0: PILE_X, face: 1 },
  { t0: 26, t1: 28.2, act: 'hammer', x0: 760, face: 1, hits: [26.6, 27.0, 27.4], cut: true },
  { t0: 28.2, t1: 28.9, act: 'walk', x0: 760, x1: 690, face: -1 },
  { t0: 28.9, t1: 99, act: 'proud', x0: 690, face: 1 },
] };
// 'idle' gaps between slow cycles: stand still
for (let i = BUILDER.segs.length - 1; i > 0; i--) { const a = BUILDER.segs[i - 1], b = BUILDER.segs[i]; if (b.t0 - a.t1 > 0.01) BUILDER.segs.splice(i, 0, { t0: a.t1, t1: b.t0, act: 'stand', x0: PILE_X, face: 1 }); }

export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 565, 1220, 1.12], [3, 565, 1230, 1.18]] },
  { id: 'run1',  t0: 3,    cam: [[3, 300, 1250, 1.85], [8, 300, 1240, 2.0]] },
  { id: 'build1', t0: 8,   cam: [[8, 705, 1350, 2.5], [12, 715, 1345, 2.65]] },
  { id: 'm1',    t0: 12,   cam: [[12, 620, 1130, 1.05], [16, 620, 1120, 1.1]] },
  { id: 'm2',    t0: 16,   cam: [[16, 830, 1250, 1.55], [20, 840, 1230, 1.6]] },
  { id: 'tired', t0: 20,   cam: [[20, 300, 1250, 1.9], [26, 300, 1260, 2.15]] },
  { id: 'done',  t0: 26,   cam: [[26, 830, 1250, 1.6], [31.5, 840, 1235, 1.75]] },
  { id: 'look',  t0: 31.5, cam: [[31.5, 330, 1260, 2.0], [34, 340, 1255, 2.1]] },
  { id: 'wide',  t0: 34,   cam: [[34, 620, 1130, 1.1], [38, 620, 1100, 0.98]] },
  { id: 'end',   t0: 38,   cam: [[38, 620, 1080, 0.95], [42, 620, 1060, 0.9]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: 42 });
  add(1.4, 'tag', -0.4, 0.5); add(1.6, 'tag', 0.4, 0.5);
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  const sd = STEP * RUN_H; for (let k = 0, t = 0; t < 26; t += 1 / 60) if (distAt(t) >= (k + 0.5) * sd) { add(t, 'step', -0.4, 0.45); if (k % 4 === 0) add(t, 'tick', -0.4, 0.25); k++; }
  NOTES.forEach(([t], i) => add(t, 'ping', -0.3, 0.6, { hi: i % 2 === 1 }));
  add(22.8, 'door', -0.4, 0.5);                                         // wheel creaks to a stop
  SLOTS.forEach((b, i) => { if (i < 7 || i % 4 === 0) { add(b.t, 'thud', 0.4, i < 7 ? 0.45 : 0.2); add(b.t + 0.02, 'clink', 0.4, i < 7 ? 0.35 : 0.12); } });   // brick set down
  for (const s of BUILDER.segs) if (s.act === 'walk' && s.t0 < 12) for (const t of walkSteps(BUILDER, s)) add(t, 'step', 0.4, 0.3);
  for (const s of BUILDER.segs) if (s.hits) for (const h of s.hits) add(h, 'hammer', 0.4, 0.55);
  add(ROOF_AT, 'tink', 0.4, 0.4, { pitch: 1.1 });
  add(LIGHTS_AT, 'switch', 0.4, 0.7); add(LIGHTS_AT + 0.05, 'swell', 0.3, 0.9, { dur: 3.5 });
  add(NEON_AT, 'zap', 0.4, 0.5, { dur: 0.25 }); add(NEON_AT + 0.3, 'hum', 0.4, 0.5, { dur: 42 - NEON_AT - 0.5 });
  add(LIGHTS_AT + 0.3, 'chime', 0.4, 0.6);
  add(38.2, 'boom', 0, 0.7);
  return E.sort((a, b) => a.t - b.t);
}
