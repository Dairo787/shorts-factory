// "Ready Before the Order" (Glow of Wealth, business preparation). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. A night street with two open garages side by side, the same CANDLES
// sign over both, the same empty workbench in each. No orders yet. The left one sits down with his phone, waiting to feel
// ready. The right one puts his phone away and gets ready (the turn, the beat drop): TOOLS, WAX, JARS, BOXES light up in
// gold, then day 1 to 7 he pours candles until the shelf is full. Day 7 the left bench is still empty. Then a customer
// walks down the street: at the left garage there is nothing to sell; at the right one he buys a boxed candle: FIRST SALE
// $25 and the CANDLES sign lights up. Month 1 to 6 parcels fly out of the right garage: SALES $4,500 vs $0.
// Closing: DON'T WAIT. GET READY.
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 35, FEET = 1440, WALKY = 1478, H = 190;
export const SHIFT = 520;                                    // the left garage is the right one moved 520 to the left
export const GAR = { x0: 590, x1: 1010, top: 980 };          // right garage opening (left: minus SHIFT)
export const BENCH = { x0: 690, x1: 920, y: 1300 };
export const PEG = { x0: 650, x1: 860, y0: 1110, y1: 1225 };
export const SHELF = { x0: 885, x1: 1002, ys: [1105, 1195] };
export const BULB = [775, 1030];
export const HERO_X = 645, LEFT_X = HERO_X - SHIFT, STOOL_X = LEFT_X - 10;
export const PHONE = 2.4, SIT = 3.6, TURN = 5.0;
export const PIECES = [{ k: 'tools', t: 5.8, label: 'TOOLS' }, { k: 'wax', t: 7.0, label: 'WAX' }, { k: 'jars', t: 8.2, label: 'JARS' }, { k: 'boxes', t: 9.4, label: 'BOXES' }];
export const DAYS = [10.6, 14.0], WAIT_SHOT = 14.3, STREET = 16.7;
export const CUST = { walk1: [16.9, 18.7], stop1: [18.7, 20.0], walk2: [20.0, 21.7], x0: -160, x1: 300, x2: 790 };
export const HAND = 21.9, COIN = 22.5, SOLD = 22.9, CUST_OFF = [23.4, 25.0];
export const MONTHS = [25.0, 30.0], STANDS = 29.4, END = 30.9;
export const CANDLES = 8, PRICE = 25;
export const SALES_END = 4500;
export const money = n => '$' + n.toLocaleString('en-US');
export const dayAt = t => Math.round(lerp(1, 7, ss(DAYS[0] + 0.1, DAYS[1] - 0.2, t)));
export const candlesAt = t => (t < DAYS[0] ? 0 : Math.min(CANDLES, Math.floor(CANDLES * (t - DAYS[0]) / (DAYS[1] - 0.4 - DAYS[0])) + 1));
export const monthAt = t => Math.round(lerp(1, 6, ss(MONTHS[0] + 0.1, MONTHS[1], t)));
export const salesAt = t => (t < SOLD ? 0 : t < MONTHS[0] ? PRICE : Math.round(lerp(PRICE, SALES_END, ss(MONTHS[0] + 0.1, MONTHS[1], t)) / 25) * 25);
// parcels flying out of the right garage during the months
export const PARCELS = Array.from({ length: 12 }, (_, k) => +(MONTHS[0] + 0.3 + k * 0.38).toFixed(2));

export const HERO = { H, y: FEET, cap: true, segs: [
  { t0: 0, t1: PHONE, act: 'stand', x0: HERO_X, face: 1 },
  { t0: PHONE, t1: TURN - 0.3, act: 'phone', x0: HERO_X, face: 1 },
  { t0: TURN - 0.3, t1: TURN + 0.2, act: 'look', x0: HERO_X, face: 1, pose: { head: -14 } },
  { t0: TURN + 0.2, t1: PIECES[0].t + 0.3, act: 'reach', x0: HERO_X, face: 1, target: [740, 1150], cut: true },
  { t0: PIECES[0].t + 0.3, t1: PIECES[1].t - 0.4, act: 'stand', x0: HERO_X, face: 1 },
  { t0: PIECES[1].t - 0.4, t1: PIECES[1].t + 0.3, act: 'give', x0: HERO_X, face: 1, target: [730, 1290] },
  { t0: PIECES[1].t + 0.3, t1: PIECES[2].t - 0.4, act: 'stand', x0: HERO_X, face: 1 },
  { t0: PIECES[2].t - 0.4, t1: PIECES[2].t + 0.3, act: 'give', x0: HERO_X, face: 1, target: [840, 1290] },
  { t0: PIECES[2].t + 0.3, t1: PIECES[3].t - 0.9, act: 'stand', x0: HERO_X, face: 1 },
  { t0: PIECES[3].t - 0.9, t1: PIECES[3].t - 0.3, act: 'walk', x0: HERO_X, x1: 880, face: 1 },
  { t0: PIECES[3].t - 0.3, t1: PIECES[3].t + 0.4, act: 'pick', x0: 880, face: 1 },
  { t0: PIECES[3].t + 0.4, t1: DAYS[0] - 0.2, act: 'walk', x0: 880, x1: HERO_X, face: -1 },
  { t0: DAYS[0] - 0.2, t1: DAYS[1], act: 'paint', x0: HERO_X, face: 1 },
  { t0: DAYS[1], t1: STREET, act: 'proud', x0: HERO_X, face: 1 },
  { t0: STREET, t1: 19.9, act: 'paint', x0: HERO_X, face: 1, cut: true },
  { t0: 19.9, t1: 21.2, act: 'walk', x0: HERO_X, x1: 905, face: 1 },
  { t0: 21.2, t1: HAND - 0.1, act: 'stand', x0: 905, face: -1 },
  { t0: HAND - 0.1, t1: COIN + 0.3, act: 'give', x0: 905, face: -1, target: [850, 1330] },
  { t0: COIN + 0.3, t1: CUST_OFF[0] + 0.6, act: 'proud', x0: 905, face: -1 },
  { t0: CUST_OFF[0] + 0.6, t1: MONTHS[0], act: 'walk', x0: 905, x1: HERO_X, face: -1 },
  { t0: MONTHS[0], t1: 99, act: 'paint', x0: HERO_X, face: 1 },
] };
// the left one: same start, then he sits on his stool with the phone
const SITPH = { uaF: 30, faF: 104, uaB: 26, faB: 98, head: 26 };
export const LEFT = { H, y: FEET, cap: true, segs: [
  { t0: 0, t1: PHONE, act: 'stand', x0: LEFT_X, face: 1 },
  { t0: PHONE, t1: SIT, act: 'phone', x0: LEFT_X, face: 1 },
  { t0: SIT, t1: CUST.stop1[0] + 0.2, act: 'sit', x0: STOOL_X, face: 1, pose: SITPH },
  { t0: CUST.stop1[0] + 0.2, t1: CUST.stop1[1] + 0.6, act: 'slump', x0: STOOL_X + 30, face: -1, pose: { uaF: 40, faF: 50, uaB: -40, faB: -50, head: 10 } },
  { t0: CUST.stop1[1] + 0.6, t1: STANDS, act: 'sit', x0: STOOL_X, face: 1, pose: SITPH },
  { t0: STANDS, t1: 99, act: 'look', x0: STOOL_X + 30, face: 1, pose: { head: -4 } },
] };
export const CUSTOMER = { H: H * 1.02, y: WALKY, cap: false, segs: [
  { t0: 0, t1: CUST.walk1[0], act: 'off' },
  { t0: CUST.walk1[0], t1: CUST.walk1[1], act: 'walk', x0: CUST.x0, x1: CUST.x1, face: 1 },
  { t0: CUST.stop1[0], t1: CUST.stop1[1], act: 'look', x0: CUST.x1, face: -1, pose: { head: 4 } },
  { t0: CUST.walk2[0], t1: CUST.walk2[1], act: 'walk', x0: CUST.x1, x1: CUST.x2, face: 1 },
  { t0: CUST.walk2[1], t1: HAND - 0.1, act: 'stand', x0: CUST.x2, face: 1 },
  { t0: HAND - 0.1, t1: COIN + 0.3, act: 'take', x0: CUST.x2, face: 1, target: [850, 1330] },
  { t0: COIN + 0.3, t1: CUST_OFF[0], act: 'stand', x0: CUST.x2, face: 1, carry: true },
  { t0: CUST_OFF[0], t1: CUST_OFF[1], act: 'walk', x0: CUST.x2, x1: 1400, face: 1, carry: true },
  { t0: CUST_OFF[1], t1: 99, act: 'off' },
] };

export const SHOTS = [
  { id: 'open',  t0: 0,         cam: [[0, 540, 900, 1.0], [TURN, 545, 920, 1.04]] },
  { id: 'ready', t0: TURN,      cam: [[TURN, 800, 1200, 1.75], [WAIT_SHOT, 805, 1205, 1.88]] },
  { id: 'wait',  t0: WAIT_SHOT, cam: [[WAIT_SHOT, 280, 1200, 1.75], [STREET, 285, 1205, 1.85]] },
  { id: 'street', t0: STREET,   cam: [[STREET, 540, 920, 1.0], [CUST.walk2[0], 540, 920, 1.0], [CUST.walk2[1], 640, 1080, 1.2], [CUST_OFF[0], 650, 1090, 1.24], [MONTHS[0], 545, 930, 1.02]] },
  { id: 'months', t0: MONTHS[0], cam: [[MONTHS[0], 540, 920, 1.0], [END, 540, 900, 1.0], [DUR, 540, 880, 0.96]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const c of [HERO, CUSTOMER]) for (const s of c.segs) if (s.act === 'walk') walkSteps(c, s).forEach((t, i) => { if (i % 2 === 0) add(t, 'step', (s.x0 - 540) / 700, 0.25); });
  add(PHONE + 0.6, 'tag', 0, 0.18); add(SIT + 0.4, 'tag', -0.4, 0.15);
  add(TURN, 'swell', 0.3, 0.18, { dur: 2 });
  PIECES.forEach((p, i) => { add(p.t, 'tink', 0.3, 0.14, { pitch: 1 + i * 0.08 }); add(p.t + 0.1, 'tag', 0.3, 0.14); });
  for (let k = 0; k < CANDLES; k++) add(DAYS[0] + k * (DAYS[1] - 0.4 - DAYS[0]) / CANDLES, 'ping', 0.3, 0.1, { pitch: 1 + k * 0.04 });
  add(CUST.stop1[0] + 0.4, 'tag', -0.4, 0.14);
  add(HAND + 0.2, 'handover', 0.3, 0.16); add(COIN + 0.2, 'coin', 0.3, 0.16); add(SOLD, 'chime', 0.3, 0.14);
  for (const p of PARCELS) add(p, 'coin', 0.3, 0.1, { pitch: 1 + (p - MONTHS[0]) * 0.04 });
  add(STANDS, 'tag', -0.4, 0.14);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
