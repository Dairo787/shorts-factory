// "Shop the List" (Glow of Wealth, intentional spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: abstract idea made physical (the pull of the shelf). One supermarket aisle at night, big front windows on the
// street, a checkout counter on the right. Week 1, no list: as he pushes his cart down the aisle the impulse buys light up
// red and jump into the cart by themselves (CHIPS $6 ... CAKE $23). Checkout: TOTAL $96, and it is gone in 3 days:
// $96, NOT ONE MEAL. Next week he pulls out a LIST (beat drop): it glows, only the five items on it light up gold and hop
// into the cart, the red offers flash and he walks past. Checkout: TOTAL $34, A WEEK OF MEALS, +$62 KEPT. Week 1 to 52
// the jar on the counter fills: SAVED $3,224. Closing: SHOP THE LIST. NOT THE SHELF.
import { walkSteps, lerp, ss, track } from '../../lib/night.js';
export const FPS = 30, DUR = 34, FEET = 1440, H = 270;
export const STOP_X = 560;                                   // where he stands at the till (cart front reaches ~ x 840)
export const W1 = { in0: 0.4, in1: 2.6, walk1: 10.4, till: 10.9, total: 11.3, gone: 12.9, end: 14.7 };
export const W2 = { in0: 14.9, in1: 16.5, list: 17.0, walk0: 17.6, walk1: 23.4, total: 24.0, kept: 25.0, weeks: [26.4, 30.0], end: 30.6 };
export const DROP = W2.list;
export const CLOSE = 30.8;
export const LANE0 = 110;                                     // x where he starts down the aisle
// week 1: impulse buys (shelf x, shelf row, label, price, colour, kind)
export const IMPULSE = [
  { x: 330, row: 2, name: 'CHIPS', p: 6, col: '#d8402e', kind: 'bag' },
  { x: 410, row: 1, name: 'SODA', p: 12, col: '#c8282a', kind: 'bottles' },
  { x: 480, row: 2, name: 'COOKIES', p: 8, col: '#8a4a2a', kind: 'box' },
  { x: 540, row: 3, name: 'CANDY', p: 5, col: '#d0408a', kind: 'bag' },
  { x: 610, row: 1, name: 'ICE CREAM', p: 9, col: '#e8e0d0', kind: 'tub' },
  { x: 670, row: 2, name: 'ENERGY DRINKS', p: 15, col: '#3a9a3a', kind: 'cans' },
  { x: 730, row: 1, name: 'SNACK BOX', p: 18, col: '#e0902a', kind: 'box' },
  { x: 780, row: 3, name: 'CAKE', p: 23, col: '#f0d0e0', kind: 'cake' },
];
// week 2: the list
export const NEEDS = [
  { x: 300, row: 1, name: 'BREAD', p: 4, col: '#c88a40', kind: 'bread' },
  { x: 400, row: 3, name: 'EGGS', p: 6, col: '#e8dcc0', kind: 'eggs' },
  { x: 500, row: 2, name: 'RICE', p: 9, col: '#f0ece0', kind: 'sack' },
  { x: 600, row: 1, name: 'MILK', p: 5, col: '#f4f4f4', kind: 'carton' },
  { x: 700, row: 2, name: 'CHICKEN', p: 10, col: '#e8b090', kind: 'tray' },
];
export const IMP_T = IMPULSE.map((_, k) => +(3.1 + k * 0.92).toFixed(2));    // when each impulse item jumps
export const NEED_T = NEEDS.map((_, k) => +(18.3 + k * 1.05).toFixed(2));    // when each list item hops in
export const PASS_T = [18.85, 19.9, 20.95, 22.0];                              // red offers flash as he walks past
export const TOTAL1 = 96, TOTAL2 = 34, KEPT = 62, YEAR = KEPT * 52;
export const money = n => '$' + n.toLocaleString('en-US');
export const weekAt = t => Math.round(lerp(1, 52, ss(W2.weeks[0] + 0.1, W2.weeks[1] - 0.3, t)));

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const PUSH = { uaF: 72, faF: 18, uaB: 66, faB: 22 };
const walk = (t0, t1, x0, x1, x = {}) => ({ t0, t1, act: 'walk', x0, x1, face: 1, pose: PUSH, ...x });
export const HERO = { H, y: FEET, cap: true, segs: [
  { t0: 0, t1: W1.in0, act: 'off' },
  walk(W1.in0, W1.in1, -160, LANE0),
  walk(W1.in1, W1.walk1, LANE0, STOP_X),
  seg(W1.walk1, W1.total, 'stand', STOP_X, 1, { pose: PUSH }),
  seg(W1.total, W1.gone, 'look', STOP_X, 1, { pose: { ...PUSH, head: 10 } }),
  seg(W1.gone, W1.end, 'slump', STOP_X, 1, { pose: PUSH }),
  { t0: W1.end, t1: W2.in0, act: 'off' },
  walk(W2.in0, W2.in1, -160, LANE0, { cut: true }),
  seg(W2.in1, W2.walk0, 'stand', LANE0, 1, { pose: { uaF: 118, faF: 30, uaB: 66, faB: 22, head: -10, lean: -2 } }),
  walk(W2.walk0, W2.walk1, LANE0, STOP_X, { pose: { uaF: 100, faF: 40, uaB: 66, faB: 22 } }),
  seg(W2.walk1, W2.kept, 'stand', STOP_X, 1, { pose: PUSH }),
  seg(W2.kept, 99, 'proud', STOP_X, 1, { pose: PUSH }),
] };
// cart front offset from his feet
export const CART_DX = 80;                                    // cart handle offset from his feet; basket x +20..+200
export const heroX = t => { const s = HERO.segs.find(q => q.t0 <= t && t < q.t1); if (!s || s.act === 'off') return t < W2.in0 ? -400 : STOP_X; return s.x1 != null ? lerp(s.x0, s.x1, Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0)))) : s.x0; };

// aisle shots track the cart; the list moment pushes in on his hand
const follow = t => Math.min(660, Math.max(430, heroX(t) + 170));
const listZoom = t => { const u = Math.max(0, Math.min(1, (t - (W2.list - 0.15)) / 0.5)) * (1 - Math.max(0, Math.min(1, (t - (W2.walk0 + 0.1)) / 0.6))), e = u * u * (3 - 2 * u); return e; };
export const SHOTS = [
  { id: 'aisle', t0: 0, cam: track(0, W1.till, t => [follow(t), 1130, 1.42]) },
  { id: 'till1', t0: W1.till, cam: [[W1.till, 770, 1180, 1.62], [W1.end, 780, 1180, 1.68]] },
  { id: 'aisle2', t0: W1.end, cam: track(W1.end, W2.total - 0.3, t => { const e = listZoom(t); return [lerp(follow(t), 330, e), lerp(1130, 1170, e), lerp(1.42, 1.75, e)]; }) },
  { id: 'till2', t0: W2.total - 0.3, cam: [[W2.total - 0.3, 770, 1180, 1.62], [W2.weeks[0], 780, 1180, 1.68]] },
  { id: 'jar', t0: W2.weeks[0], cam: [[W2.weeks[0], 860, 1190, 1.9], [DUR, 850, 1185, 1.8]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.22, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', 0, 0.18));
  IMP_T.forEach((t, k) => add(t, 'whoosh', -0.2 + k * 0.08, 0.1, { dur: 0.35 }));
  add(W1.total, 'register', 0.4, 0.12); add(W1.gone, 'thud', 0, 0.16);
  add(W2.list, 'chime', -0.2, 0.13); add(W2.list, 'swell', 0, 0.1, { dur: 1.2 });
  NEED_T.forEach((t, k) => add(t + 0.45, 'tick', -0.2 + k * 0.1, 0.06));
  add(W2.total, 'register', 0.4, 0.12); add(W2.kept, 'coin', 0.4, 0.15);
  for (let k = 0; k < 10; k++) add(W2.weeks[0] + 0.2 + k * 0.33, 'coin', 0.4, 0.08, { pitch: 1 + k * 0.03 });
  add(CLOSE + 0.2, 'boom', 0, 0.07);
  return E.sort((a, b) => a.t - b.t);
}

// items sit on the shelf right above the cart when it gets there
IMPULSE.forEach((it, k) => { it.x = Math.round(heroX(IMP_T[k]) + CART_DX + 150); });
NEEDS.forEach((it, k) => { it.x = Math.round(heroX(NEED_T[k]) + CART_DX + 150); });
export const OFFERS = PASS_T.map((t, k) => ({ t, x: Math.round(heroX(t) + CART_DX + 150), row: [2, 1, 3, 2][k], name: ['2 FOR 1', 'SALE', 'NEW!', 'SALE'][k], col: ['#d8402e', '#c83a8a', '#e0902a', '#3a9a3a'][k], kind: ['bag', 'box', 'cans', 'bottles'][k] }));
