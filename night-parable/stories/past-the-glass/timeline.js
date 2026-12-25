// "Past the Glass" (Glow of Wealth, impulse spending vs a goal). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. Two friends on one night street, same pay ($240 a week), same goal:
// the little house at the end of the street (FOR SALE, deposit $12,000). Three lit shop windows stand between them and it
// (SHOES $120, WATCHES $80, GAMES $40). One stops at every window and walks on with bags ($240 a week gone). The other
// passes the same windows and each price he walks past becomes savings (+$240). Week 1 to 50: a pile of bags vs a stack of
// gold coins, the empty house's window warming as his savings grow. Week 50: SAVED $12,000, the sign flips to SOLD and the
// door opens on gold light. The shops close, the bags go grey. Closing: walk past the glass. ($240 x 50 weeks = $12,000.)
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 42, WALK_Y = 1440, LAMPS = [525, 915];
export const SHOPS = [{ x: 330, name: 'SHOES', price: 120, col: [1, 0.62, 0.32] }, { x: 720, name: 'WATCHES', price: 80, col: [1, 0.82, 0.45] }, { x: 1110, name: 'GAMES', price: 40, col: [0.85, 0.5, 1] }];
export const HOUSE = { x0: 1430, x1: 1830, door: 1530, win: { x: 1640, y: 1130, w: 130, h: 150 } }, SIGN = 1385;
export const BUYS = [6.85, 8.85, 10.85];                 // shopA: bag in hand
export const PASS = [12.85, 15.27, 17.7];                // shopB: B walks past each window centre (x 330 / 720 / 1110 at 161 u/s)
export const WEEKS = [19.9, 28.9], SOLD = 31.0, OPEN = 31.4, CLOSE = [34.0, 34.4, 34.8], GREY = [34.6, 35.8];
export const weekAt = t => (t < WEEKS[0] ? 1 : Math.min(50, 1 + Math.floor(49.999 * ss(WEEKS[0], WEEKS[1], t))));
export const spentA = t => (t < BUYS[0] ? 0 : t < 19.6 ? SHOPS.filter((s, k) => t >= BUYS[k]).reduce((a, s) => a + s.price, 0) : 240 * weekAt(t));
export const savedB = t => (t < PASS[0] ? 0 : t < 19.6 ? SHOPS.filter((s, k) => t >= PASS[k]).reduce((a, s) => a + s.price, 0) : 240 * weekAt(t));
export const savedF = t => (t < 19.6 ? 0 : savedB(t) / 12000);   // house window warmth
export const WEEK_TAKES = Array.from({ length: 8 }, (_, k) => +(WEEKS[0] + 0.3 + k * 1.1).toFixed(2));

export const A = { H: 168, y: WALK_Y, cap: false, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 2.2, act: 'walk', x0: -60, x1: 190, face: 1 },
  { t0: 2.2, t1: 5.0, act: 'look', x0: 190, face: 1, pose: { head: -6 } },
  { t0: 5.0, t1: 6.0, act: 'walk', x0: 190, x1: 330, face: 1, cut: true },
  { t0: 6.0, t1: 6.35, act: 'stand', x0: 330, face: 1 },
  { t0: 6.35, t1: 7.0, act: 'take', x0: 330, face: 1, target: [330, 1210] },
  { t0: 7.0, t1: 8.35, act: 'walk', x0: 330, x1: 720, face: 1 },
  { t0: 8.35, t1: 9.0, act: 'take', x0: 720, face: 1, target: [720, 1210] },
  { t0: 9.0, t1: 10.35, act: 'walk', x0: 720, x1: 1110, face: 1 },
  { t0: 10.35, t1: 11.0, act: 'take', x0: 1110, face: 1, target: [1110, 1210] },
  { t0: 11.0, t1: 12.6, act: 'proud', x0: 1110, face: 1 },
  { t0: 12.6, t1: 19.6, act: 'off' },
  { t0: 19.6, t1: 29.4, act: 'stand', x0: 820, face: -1, cut: true },
  { t0: 29.4, t1: 33.6, act: 'off' },
  { t0: 33.6, t1: 34.9, act: 'stand', x0: 820, face: -1, cut: true },
  { t0: 34.9, t1: 36.1, act: 'slump', x0: 820, face: -1 },
  { t0: 36.1, t1: 37.4, act: 'look', x0: 820, face: 1, pose: { head: -4 } },
  { t0: 37.4, t1: 99, act: 'slump', x0: 820, face: -1, cut: true },
] };
for (const w of WEEK_TAKES) A.segs.push({ t0: w, t1: w + 0.55, act: 'take', x0: 820, face: -1, target: [720, 1200] }, { t0: w + 0.55, t1: w + 1.1, act: 'stand', x0: 820, face: -1 });
A.segs.sort((a, b) => a.t0 - b.t0);

export const B = { H: 172, y: WALK_Y, cap: true, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 2.2, act: 'walk', x0: 20, x1: 290, face: 1 },
  { t0: 2.2, t1: 5.0, act: 'look', x0: 290, face: 1, pose: { head: -6 } },
  { t0: 5.0, t1: 12.6, act: 'off' },
  { t0: 12.6, t1: 18.6, act: 'walk', x0: 290, x1: 1255, face: 1, cut: true },
  { t0: 18.6, t1: 19.6, act: 'look', x0: 1255, face: 1, pose: { head: -6 } },
  { t0: 19.6, t1: 29.4, act: 'admire', x0: 1200, face: 1, cut: true },
  { t0: 29.4, t1: 30.9, act: 'walk', x0: 1240, x1: 1440, face: 1, cut: true },
  { t0: 30.9, t1: 31.5, act: 'reach', x0: 1440, face: 1, target: [1530, 1270] },
  { t0: 31.5, t1: 32.6, act: 'walk', x0: 1440, x1: 1545, face: 1 },
  { t0: 32.6, t1: 99, act: 'off' },
] };
export const bAlpha = t => 1 - ss(32.1, 32.6, t);

const C = z => 1500 - 440 / z;
export const ax = t => { const s = A.segs.find(s => t >= s.t0 && t < s.t1 && s.x1 != null); return s ? lerp(s.x0, s.x1, clamp((t - s.t0) / (s.t1 - s.t0))) : null; };
const trackA = () => { const out = []; for (let t = 5.0; t <= 12.6; t += 0.25) { const segs = A.segs.filter(s => s.t0 <= t); const s = segs[segs.length - 1];
  const x = s.x1 != null ? lerp(s.x0, s.x1, clamp((t - s.t0) / (s.t1 - s.t0))) : s.x0; out.push([t, x + 60, C(1.25), 1.25]); } return out; };
const trackB = () => { const out = []; for (let t = 12.6; t <= 19.6; t += 0.25) { const x = lerp(290, 1255, clamp((t - 12.6) / 6)); out.push([t, Math.min(x + 60, 1240), C(1.25), 1.25]); } return out; };
export const SHOTS = [
  { id: 'open',    t0: 0,    cam: [[0, 240, C(1.0), 1.0], [2.4, 260, C(1.0), 1.0], [3.8, 1420, C(1.0), 1.0], [5, 1440, C(1.05), 1.05]] },
  { id: 'shopA',   t0: 5.0,  cam: trackA() },
  { id: 'shopB',   t0: 12.6, cam: trackB() },
  { id: 'weeks',   t0: 19.6, cam: [[19.6, 1010, C(1.0), 1.0], [29.4, 1010, C(1.04), 1.04]] },
  { id: 'home',    t0: 29.4, cam: [[29.4, 1500, 1130, 1.3], [33.6, 1520, 1140, 1.42]] },
  { id: 'outside', t0: 33.6, cam: [[33.6, 720, 1150, 1.3], [37.4, 720, 1160, 1.4]] },
  { id: 'end',     t0: 37.4, cam: [[37.4, 1100, C(0.85), 0.85], [42, 1100, C(0.8), 0.8]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (const c of [A, B]) for (const s of c.segs) if (s.act === 'walk') for (const t of walkSteps(c, s)) add(t, 'step', clamp((s.x0 - 640) / 900, -0.8, 0.8), 0.3);
  add(1.9, 'tag', 0, 0.35); add(2.4, 'tag', 0.4, 0.35);
  BUYS.forEach((b, k) => { add(b - 0.25, 'register', -0.1 + 0.1 * k, 0.32); add(b, 'brush', 0, 0.3); });
  add(11.1, 'tag', 0, 0.35);
  PASS.forEach((p, k) => add(p, 'coin', 0.2, 0.3, { pitch: 1 + k * 0.06 }));
  for (const w of WEEK_TAKES) add(w + 0.35, 'brush', -0.4, 0.22);
  for (let k = 0; k < 10; k++) add(WEEKS[0] + 0.5 + k * 0.85, 'coin', 0.35, 0.22, { pitch: 1 + k * 0.03 });
  add(WEEKS[1] - 0.3, 'swell', 0.2, 0.45, { dur: 2.2 });
  add(SOLD, 'chime', 0.3, 0.4); add(OPEN, 'door', 0.4, 0.25); add(OPEN + 0.2, 'swell', 0.3, 0.35, { dur: 2.4 });
  CLOSE.forEach(c => add(c, 'switch', -0.3, 0.3));
  add(GREY[0], 'powerdown', -0.2, 0.12);
  add(37.8, 'boom', 0, 0.55);
  return E.sort((a, b) => a.t - b.t);
}
