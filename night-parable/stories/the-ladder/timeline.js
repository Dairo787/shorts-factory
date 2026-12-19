// "The Ladder" (Glow of Wealth #4, resilience). Pure data shared by story.js and ../../sfx.mjs.
// One figure climbs a ladder to a lit rooftop. A rung snaps, they fall, two people laugh. They get up, climb back and
// hammer a new rung into the gap: the new rung glows gold ("LESSON"). Falls 3-7 pass in a montage; the watchers leave.
// Try 8: every gold rung lights up under their feet on the way to the top.
import { walkSteps, charAt, track } from '../../lib/night.js';
export const FPS = 30, DUR = 42, GROUND = 1440, ROOF = 296;
export const LX = y => 470 + (GROUND - y) * 178 / 1144;       // near ladder rail x at height y (foot 470,1440 -> top 648,296)
const CX = y => LX(y) + 4;                                      // climber's hip x
export const NR = 20, RUNG = k => 1400 - 57 * k;
export const BREAKS = [{ k: 9, crack: 6.0, snap: 6.4, fixed: 14.05 }, { k: 14, crack: 15.5, snap: 15.9, fixed: 19.4 }, { k: 11, crack: 21.62, snap: 21.95, fixed: 26.1 }];
export const GOLD_LATE = [{ k: 5, at: 19.4 }, { k: 16, at: 23.2 }, { k: 3, at: 23.2 }, { k: 17, at: 28.0 }];
export function rungState(k, t) {
  for (const b of BREAKS) if (b.k === k) { if (t >= b.fixed) return 'gold'; if (t >= b.snap) return 'gone'; if (t >= b.crack) return 'crack'; }
  for (const g of GOLD_LATE) if (g.k === k && t >= g.at) return 'gold';
  return 'wood';
}
export const RAIN = [19.4, 28.0], LIGHTS_ON = 35.9;

const climb = (t0, t1, y0, y1, x = {}) => ({ t0, t1, act: 'climb', x0: CX(y0), x1: CX(y1), y0, y1, face: 1, rate: y0 === y1 ? 0 : 2 * Math.PI * (y0 - y1) / (t1 - t0) / 114, ...x });
const UP = { head: -38, lean: -6 };
export const FINAL = climb(28.6, 35.0, GROUND, RUNG(19));
export const YOU = { H: 170, y: GROUND, segs: [
  { t0: 0, t1: 1.6, act: 'walk', x0: 280, x1: CX(GROUND), face: 1 },
  { t0: 1.6, t1: 2.6, act: 'look', x0: CX(GROUND), face: 1, pose: UP },
  climb(2.6, 6.0, GROUND, RUNG(8)), climb(6.0, 6.4, RUNG(8), RUNG(8)),
  { t0: 6.4, t1: 7.25, act: 'fall', x0: CX(RUNG(8)), x1: 395, y0: RUNG(8), y1: GROUND, face: 1 },
  { t0: 7.25, t1: 9.9, act: 'lie', x0: 395, face: 1 },
  { t0: 9.9, t1: 10.5, act: 'kneel', x0: 400, face: 1 },
  { t0: 10.5, t1: 11.1, act: 'walk', x0: 400, x1: CX(GROUND), face: 1 },
  climb(11.1, 13.3, GROUND, RUNG(8)),
  { t0: 13.3, t1: 14.3, act: 'hammerLow', x0: CX(RUNG(8)), y0: RUNG(8), face: 1, hits: [13.55, 13.8, 14.05] },
  climb(14.3, 15.5, RUNG(8), RUNG(13)), climb(15.5, 15.9, RUNG(13), RUNG(13)),
  { t0: 15.9, t1: 16.95, act: 'fall', x0: CX(RUNG(13)), x1: 300, y0: RUNG(13), y1: GROUND, face: 1 },
  { t0: 16.95, t1: 19.4, act: 'lie', x0: 300, face: 1 },
  climb(19.4, 21.6, 1100, RUNG(10), { cut: true }), climb(21.6, 21.95, RUNG(10), RUNG(10)),
  { t0: 21.95, t1: 22.75, act: 'fall', x0: CX(RUNG(10)), x1: 360, y0: RUNG(10), y1: GROUND, face: 1 },
  { t0: 22.75, t1: 23.9, act: 'lie', x0: 360, face: 1 },
  { t0: 23.9, t1: 25.0, act: 'kneel', x0: 365, face: 1 },
  { t0: 25.0, t1: 28.0, act: 'hammerLow', x0: CX(RUNG(10)), y0: RUNG(10), face: 1, hits: [25.5, 25.8, 26.1, 26.9, 27.2], cut: true },
  { t0: 28.0, t1: 28.6, act: 'look', x0: CX(GROUND), face: 1, pose: UP, cut: true },
  FINAL,
  { t0: 35.0, t1: 35.7, act: 'climb', x0: CX(RUNG(19)), x1: 700, y0: RUNG(19), y1: ROOF, face: 1, rate: 6 },
  { t0: 35.7, t1: 36.5, act: 'walk', x0: 700, x1: 790, y0: ROOF, face: 1 },
  { t0: 36.5, t1: 99, act: 'proud', x0: 790, y0: ROOF, face: 1 },
] };
export const SP1 = { H: 164, y: GROUND, segs: [
  { t0: 0, t1: 7.3, act: 'wait', x0: 110, face: 1 }, { t0: 7.3, t1: 10.2, act: 'laugh', x0: 110, face: 1 },
  { t0: 10.2, t1: 16.95, act: 'look', x0: 110, face: 1 }, { t0: 16.95, t1: 19.4, act: 'point', x0: 110, face: 1 },
  { t0: 19.4, t1: 23.3, act: 'wait', x0: 110, face: 1 }, { t0: 23.3, t1: 25.0, act: 'walk', x0: 110, x1: -270, face: -1 },
  { t0: 25.0, t1: 99, act: 'off', x0: -270, face: -1 },
] };
export const SP2 = { H: 178, y: GROUND, segs: [
  { t0: 0, t1: 7.35, act: 'wait', x0: 190, face: 1, ph: 1 }, { t0: 7.35, t1: 10.3, act: 'laugh', x0: 190, face: 1, ph: 1.3 },
  { t0: 10.3, t1: 17.0, act: 'look', x0: 190, face: 1 }, { t0: 17.0, t1: 19.4, act: 'laugh', x0: 190, face: 1, ph: 0.6 },
  { t0: 19.4, t1: 23.5, act: 'phone', x0: 190, face: 1 }, { t0: 23.5, t1: 25.0, act: 'walk', x0: 190, x1: -220, face: -1 },
  { t0: 25.0, t1: 99, act: 'off', x0: -220, face: -1 },
] };
// when the climber's feet pass each gold rung on the last climb (they light up, one note each)
export const PASSES = [3, 5, 9, 11, 14, 16, 17].map(k => FINAL.t0 + (FINAL.y0 - RUNG(k)) / (FINAL.y0 - FINAL.y1) * (FINAL.t1 - FINAL.t0));

const hipAt = (t, dy, z) => { const st = charAt(YOU, t); return [st.J.hip[0] - 20, st.J.hip[1] + dy, z]; };
export const SHOTS = [
  { id: 'open',   t0: 0,     cam: [[0, 560, 900, 0.8], [2.6, 540, 960, 0.86]] },
  { id: 'climb1', t0: 2.6,   cam: track(2.6, 6.4, t => hipAt(t, -10, 1.95)) },
  { id: 'fall1',  t0: 6.4,   cam: [[6.4, 520, 1060, 1.0], [7.4, 500, 1120, 1.05]] },
  { id: 'down1',  t0: 7.4,   cam: [[7.4, 430, 1360, 2.1], [8.4, 430, 1365, 2.2]] },
  { id: 'laugh1', t0: 8.4,   cam: [[8.4, 160, 1330, 2.0], [9.8, 165, 1335, 2.15]] },
  { id: 'up1',    t0: 9.8,   cam: [[9.8, 430, 1320, 1.7], [11.1, 450, 1290, 1.6]] },
  { id: 'climb2', t0: 11.1,  cam: track(11.1, 15.9, t => hipAt(t, -10, 1.9)) },
  { id: 'fall2',  t0: 15.9,  cam: [[15.9, 500, 1000, 0.92], [17.1, 470, 1080, 1.0]] },
  { id: 'down2',  t0: 17.1,  cam: [[17.1, 340, 1360, 2.1], [18.2, 340, 1365, 2.2]] },
  { id: 'laugh2', t0: 18.2,  cam: [[18.2, 165, 1330, 2.1], [19.4, 160, 1330, 2.25]] },
  { id: 'm1',     t0: 19.4,  cam: track(19.4, 21.6, t => hipAt(t, -10, 2.0)) },
  { id: 'm2',     t0: 21.6,  cam: [[21.6, 500, 1100, 1.0], [23.2, 480, 1140, 1.05]] },
  { id: 'm3',     t0: 23.2,  cam: [[23.2, 150, 1320, 1.6], [25.0, 70, 1320, 1.5]] },
  { id: 'm4',     t0: 25.0,  cam: [[25.0, 520, 790, 2.0], [28.0, 525, 780, 2.15]] },
  { id: 'final',  t0: 28.0,  cam: track(28.0, 35.0, t => { const c = hipAt(t, -40, 1.5); c[1] = Math.min(c[1], 1250); return c; }) },
  { id: 'top',    t0: 35.0,  cam: [[35.0, 700, 260, 1.4], [38.0, 760, 240, 1.25]] },
  { id: 'end',    t0: 38.0,  cam: [[38.0, 640, 380, 0.8], [42.0, 640, 360, 0.76]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: 42 });
  add(0.95, 'tag', 0, 0.5);
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (const s of YOU.segs) {
    if (s.act === 'walk') for (const t of walkSteps(YOU, s)) add(t, 'step', 0, 0.5);
    if (s.act === 'climb' && s.y1 !== s.y0) for (let y = s.y0 - 57, k = 0; y >= s.y1; y -= 57, k++) add(s.t0 + (s.y0 - y) / (s.y0 - s.y1) * (s.t1 - s.t0), 'step', k % 2 ? 0.2 : -0.2, 0.32);
    if (s.act === 'fall') { add(s.t0 + 0.05, 'whoosh', 0, 0.7, { dur: s.t1 - s.t0 }); add(s.t1, 'thud', 0, 1); add(s.t1 + 0.02, 'boom', 0, 0.25); }
    if (s.act.startsWith('hammer')) for (const h of s.hits) add(h, 'hammer', 0.1, 0.7);
  }
  for (const b of BREAKS) { for (const d of [0, 0.12, 0.27]) add(b.crack + d, 'crackle', 0.1, 0.6); add(b.snap, 'snap', 0.1, 0.9); add(b.fixed, 'tink', 0.1, 0.6, { pitch: 1.2 }); }
  for (const [t, p, g] of [[7.6, 1, 0.7], [7.75, 1.22, 0.6], [17.25, 1.1, 0.75], [17.4, 0.92, 0.7], [22.95, 1, 0.3]]) add(t, 'laugh', -0.5, g, { pitch: p, dur: 2.2 });
  add(RAIN[0], 'rain', 0, 0.8, { dur: RAIN[1] - RAIN[0] });
  const SCALE = [1, 1.122, 1.26, 1.335, 1.498, 1.682, 2];
  PASSES.forEach((t, i) => add(t, 'tink', 0.1, 0.5, { pitch: SCALE[i] }));
  add(34.2, 'swell', 0, 0.9, { dur: 3.5 });
  add(LIGHTS_ON, 'switch', 0.3, 0.6); add(LIGHTS_ON + 0.05, 'chime', 0.3, 0.7);
  add(38.2, 'boom', 0, 0.7);
  return E.sort((a, b) => a.t - b.t);
}
