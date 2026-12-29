// "The Walk Home" (Glow of Wealth, small daily costs). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time. One long night street: his OFFICE on the left, a street of lamps, a bridge over the
// river with the skyline behind it, and his HOME on the right with a jar in the window. Every night a taxi takes him home:
// $28 a ride, NIGHT 1 to 30 = $840 A MONTH. One night he comes out late and the taxi pulls away: HE MISSED IT. He walks:
// down the street, over the bridge (35 MINUTES, $0, a clear head), home; the $28 goes into the jar. Next night the taxi
// waits and he waves it off and walks. Month 1 to 12 over the bridge: SAVED $10,080. Closing: SOME COSTS YOU CAN WALK
// AWAY FROM.
import { walkSteps, lerp, ss, clamp, track } from '../../lib/night.js';
export const FPS = 30, DUR = 37, FEET = 1440;
export const OFFICE_DOOR = 260, KERB = 540, STOP = 640, HOME_DOOR = 2900, HOME_WIN = [2690, 1180, 130, 140];
export const JAR = [2755, 1314];
export const BRIDGE = [1380, 2240], LAMPS = [820, 1180, 1600, 2000, 2450, 3200];
export const MONT = [5.4, 9.0], MISS = 9.0, LEAVE = 12.6, BRIDGE_SHOT = 16.8, LOOK = [19.0, 20.3], HOME = 20.4, COIN = 21.8;
export const NEXT = 23.0, WAVE = [24.2, 25.0], MONTHS = [26.6, 31.2], FINAL = 31.4, END = 33.4;
export const RIDE = 28, MONTHLY = 840, YEAR = 10080;

// taxis: x(t) per pass; occupied = his head in the back window
export const TAXIS = [
  { t0: 0, x: t => (t < 1.4 ? lerp(-260, STOP, ss(0, 1.4, t)) : t < 2.5 ? STOP : lerp(STOP, 1700, ss(2.5, 3.8, t))), occ: t => t >= 2.15, until: MONT[0] },
  ...Array.from({ length: 6 }, (_, i) => { const a = MONT[0] + 0.1 + i * 0.58; return { t0: a, x: t => lerp(-300, 1500, (t - a) / 0.75), occ: () => true, until: a + 0.75, pass: true }; }),
  { t0: MISS, x: t => (t < 9.6 ? STOP : lerp(STOP, 1500, ss(9.6, 12.2, t))), occ: () => false, until: LEAVE },
  { t0: NEXT, x: t => (t < 25.4 ? STOP : lerp(STOP, 1800, ss(25.4, 26.5, t))), occ: () => false, until: MONTHS[0], wait: true },
];
export const taxiAt = t => { let k = null; for (const c of TAXIS) if (t >= c.t0 && t < c.until) k = c; return k; };

export const money = n => '$' + n.toLocaleString('en-US');
export const nightAt = t => Math.round(lerp(1, 30, ss(MONT[0] + 0.1, MONT[1] - 0.6, t)));
export const spentAt = t => RIDE * nightAt(t);
export const monthAt = t => Math.round(lerp(1, 12, ss(MONTHS[0] + 0.1, MONTHS[1] - 0.3, t)));
export const minAt = t => (t < BRIDGE_SHOT ? Math.round(lerp(0, 20, ss(LEAVE, BRIDGE_SHOT, t))) : Math.round(lerp(20, 35, ss(BRIDGE_SHOT, LOOK[0], t))));
export const MPOPS = Array.from({ length: 12 }, (_, i) => +(MONTHS[0] + 0.15 + i * 0.36).toFixed(2));

const seg = (t0, t1, act, x0, face, extra = {}) => ({ t0, t1, act, x0, face, ...extra });
const walk = (t0, t1, x0, x1, extra = {}) => ({ t0, t1, act: 'walk', x0, x1, face: x1 > x0 ? 1 : -1, ...extra });
export const HERO = { H: 250, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.5, act: 'off' },
  walk(0.5, 1.65, OFFICE_DOOR, KERB + 40),
  seg(1.65, 2.15, 'stand', KERB + 40, 1),
  { t0: 2.15, t1: MISS + 0.15, act: 'off' },
  walk(MISS + 0.15, 9.95, OFFICE_DOOR, KERB + 20, { cut: true }),
  seg(9.95, 11.0, 'reach', KERB + 20, 1),
  seg(11.0, LEAVE, 'look', KERB + 20, 1, { pose: { head: -4, lean: 8 } }),
  walk(LEAVE, BRIDGE_SHOT, KERB + 20, 1460),
  walk(BRIDGE_SHOT, LOOK[0], 1640, 1960, { cut: true }),
  seg(LOOK[0], LOOK[1], 'look', 1960, 1, { pose: { head: -16, lean: -3 } }),
  walk(HOME, 21.55, 2620, HOME_DOOR - 50, { cut: true }),
  seg(21.55, 22.3, 'give', HOME_DOOR - 50, -1, { target: [JAR[0] + 20, JAR[1] - 60] }),
  seg(22.3, NEXT, 'proud', HOME_DOOR - 50, -1),
  { t0: NEXT, t1: 23.3, act: 'off' },
  walk(23.3, WAVE[0], OFFICE_DOOR, KERB, { cut: true }),
  seg(WAVE[0], WAVE[1], 'stand', KERB, 1, { pose: { uaF: 120, faF: 25, head: 6 }, wave: true }),
  walk(WAVE[1], MONTHS[0], KERB, 920),
  walk(MONTHS[0], MONTHS[1], 1500, 2150, { cut: true }),
  walk(MONTHS[1], FINAL, 2150, 2190),
  walk(FINAL, 32.9, 2560, HOME_DOOR - 50, { cut: true }),
  seg(32.9, 99, 'proud', HOME_DOOR - 50, -1),
] };

const C = z => FEET + 60 - 600 / z;
const heroX = t => { const s = HERO.segs.find(q => q.t0 <= t && t < q.t1); if (!s) return 0; return s.x1 != null ? lerp(s.x0, s.x1, clamp((t - s.t0) / (s.t1 - s.t0))) : s.x0; };
export const SHOTS = [
  { id: 'open',   t0: 0,          cam: [[0, 470, C(1.35), 1.35], [MONT[0], 480, C(1.4), 1.4]] },
  { id: 'mont',   t0: MONT[0],    cam: [[MONT[0], 520, C(1.3), 1.3], [MISS, 520, C(1.33), 1.33]] },
  { id: 'miss',   t0: MISS,       cam: [[MISS, 640, C(1.4), 1.4], [LEAVE, 640, C(1.5), 1.5]] },
  { id: 'walk',   t0: LEAVE,      cam: track(LEAVE, BRIDGE_SHOT, t => [Math.max(560, heroX(t) + 110), C(1.5), 1.5]) },
  { id: 'bridge', t0: BRIDGE_SHOT, cam: [[BRIDGE_SHOT, 1810, C(1.3), 1.3], [LOOK[1], 1860, C(1.38), 1.38]] },
  { id: 'home',   t0: HOME,       cam: [[HOME, 2790, C(1.5), 1.5], [NEXT, 2790, C(1.6), 1.6]] },
  { id: 'next',   t0: NEXT,       cam: [[NEXT, 540, C(1.38), 1.38], [MONTHS[0], 600, C(1.42), 1.42]] },
  { id: 'months', t0: MONTHS[0],  cam: [[MONTHS[0], 1800, C(1.25), 1.25], [FINAL, 1860, C(1.28), 1.28]] },
  { id: 'final',  t0: FINAL,      cam: [[FINAL, 2790, C(1.4), 1.4], [DUR, 2800, C(1.48), 1.48]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0).filter(t => t !== LEAVE);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.22, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.24, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', 0, 0.22);
  add(0.4, 'door', -0.5, 0.12); add(2.15, 'door', 0.1, 0.12); add(MISS + 0.05, 'door', -0.5, 0.12);
  TAXIS.forEach(c => add(c.t0 + (c.pass ? 0.2 : 2.5), 'whoosh', 0, c.pass ? 0.16 : 0.2, { dur: 0.9 }));
  add(COIN + 0.35, 'coin', 0, 0.12);
  for (const t of MPOPS) add(t + 0.2, 'coin', 0, 0.08);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
