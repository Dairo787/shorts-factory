// "Four Envelopes" (Glow of Wealth, budgeting). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. Two roommates at one kitchen table at night, same job, same pay:
// PAY $2,000 in cash lands in front of each. The left one drops it on one pile. The right one splits it into four
// envelopes in a little wooden holder: RENT $900, FOOD $500, BILLS $400, SAVE $200. Day 1 to 30: the left pile melts
// into takeout, games, shoes and parcels (LEFT $0 by day 30); the right one spends only from FOOD. Day 30 both get a red
// RENT DUE $900 notice: the right one hands over the RENT envelope (PAID, gold); the left one has nothing, his side goes
// cold. Month 1 to 12: SAVED climbs to $2,400 on the right, CARD DEBT to $3,600 on the left.
// Closing: SPLIT IT BEFORE YOU SPEND IT. (8 purchases: 180 + 320 + 250 + 210 + 400 + 240 + 200 + 200 = $2,000;
// $200 a month for 12 months = $2,400; $300 a month short for 12 months = $3,600.)
export const FPS = 30, DUR = 33, FEET = 1440, H = 230;
export const TABLE = { x0: 290, x1: 790, y: 1322 }, LX = 232, RX = 848, LAMP_X = 540;
export const PILE = [420, TABLE.y], HOLDER = [660, TABLE.y];
export const ENVS = [['RENT', 900], ['FOOD', 500], ['BILLS', 400], ['SAVE', 200]];
export const PAY = 0.8, TOSS = 4.0, FILL = [4.3, 5.1, 5.9, 6.7], DAYS = [7.6, 13.8];
export const SPENDS = [['SHOES', 180], ['TAKEOUT', 320], ['GAMES', 250], ['TAXI', 210], ['NEW PHONE', 400], ['DRINKS', 240], ['TAKEOUT', 200], ['CLOTHES', 200]];
export const spendT = k => DAYS[0] + 0.5 + k * 0.7;
export const RENT = 14.3, HAND = 15.0, PAID = 15.8, BROKE = 16.4, YEAR = [18.6, 25.6], END = 26.0, CLOSE = 29.2;
export const pileAt = t => { if (t < TOSS + 0.3) return 0; let m = 2000; SPENDS.forEach(([, a], k) => { if (t >= spendT(k) + 0.35) m -= a; }); return m; };
export const foodAt = t => Math.round(500 * (1 - Math.min(1, Math.max(0, (t - DAYS[0]) / (DAYS[1] - DAYS[0])))));
export const dayAt = t => Math.round(1 + 29 * Math.min(1, Math.max(0, (t - DAYS[0] - 0.1) / (DAYS[1] - DAYS[0] - 0.4))));
const yu = t => Math.min(1, Math.max(0, (t - YEAR[0] - 0.1) / (YEAR[1] - YEAR[0] - 0.4)));
export const monthAt = t => Math.round(1 + 11 * yu(t));
export const savedAt = t => (t < FILL[3] + 0.4 ? 0 : t < YEAR[0] ? 200 : 200 * monthAt(t));
export const debtAt = t => (t < YEAR[0] ? 0 : 300 * monthAt(t));
export const money = n => '$' + Math.round(n).toLocaleString('en-US');

const SIT = { uaF: 40, faF: 62 }, PHONE = { uaF: 32, faF: 138, head: 16, lean: 8 };
const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
export const LEFT = { H, y: FEET, cap: true, segs: [
  seg(0, TOSS - 0.5, 'sit', LX, 1),
  seg(TOSS - 0.5, TOSS + 0.2, 'sit', LX, 1, { target: [PILE[0], PILE[1] - 40] }),
  seg(TOSS + 0.2, RENT, 'sit', LX, 1, { pose: PHONE }),
  seg(RENT, BROKE, 'sit', LX, 1, { pose: { head: 20, lean: 10, uaF: 50, faF: 40 } }),
  seg(BROKE, YEAR[0], 'sit', LX, 1, { pose: { head: 34, lean: 22, uaF: 60, faF: 70 } }),
  seg(YEAR[0], END, 'sit', LX, 1, { pose: PHONE, cut: true }),
  seg(END, 99, 'sit', LX, 1, { pose: { head: 34, lean: 22, uaF: 60, faF: 70 }, cut: true }),
] };
const fills = FILL.map((f, k) => seg(f - 0.35, f + 0.2, 'sit', RX, -1, { target: [HOLDER[0] - 36 + k * 24, HOLDER[1] - 60] }));
export const RIGHT = { H, y: FEET, cap: true, segs: [
  seg(0, FILL[0] - 0.35, 'sit', RX, -1),
  ...fills,
  seg(FILL[3] + 0.2, HAND - 0.4, 'sit', RX, -1, { pose: SIT }),
  seg(HAND - 0.4, PAID, 'sit', RX, -1, { target: [HOLDER[0] - 36, HOLDER[1] - 60] }),
  seg(PAID, YEAR[0], 'sit', RX, -1, { pose: { lean: -4, head: -6, uaF: 10, faF: 30 } }),
  seg(YEAR[0], 99, 'sit', RX, -1, { pose: { lean: -4, head: -6, uaF: 10, faF: 30 }, cut: true }),
] };

const C = z => FEET + 90 - 640 / z;
export const SHOTS = [
  { id: 'open',  t0: 0,       cam: [[0, 540, C(1.16), 1.16], [3.6, 540, C(1.2), 1.2]] },
  { id: 'split', t0: 3.6,     cam: [[3.6, 540, C(1.42), 1.42], [DAYS[0], 540, C(1.48), 1.48]] },
  { id: 'days',  t0: DAYS[0], cam: [[DAYS[0], 530, C(1.2), 1.2], [RENT - 0.3, 530, C(1.24), 1.24]] },
  { id: 'rent',  t0: RENT - 0.3, cam: [[RENT - 0.3, 540, C(1.45), 1.45], [YEAR[0], 540, C(1.52), 1.52]] },
  { id: 'year',  t0: YEAR[0], cam: [[YEAR[0], 530, C(1.16), 1.16], [END, 530, C(1.2), 1.2]] },
  { id: 'end',   t0: END,     cam: [[END, 530, C(1.3), 1.3], [DUR, 530, C(1.18), 1.18]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.5, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.12, { dur: 0.45 });
  add(PAY, 'thud', -0.3, 0.05); add(PAY + 0.12, 'thud', 0.3, 0.05);
  add(TOSS, 'brush', -0.4, 0.07);
  FILL.forEach((f, k) => add(f, 'brush', 0.4, 0.06, { pitch: 1 + k * 0.05 }));
  SPENDS.forEach((s, k) => add(spendT(k), 'register', -0.5, 0.07));
  add(RENT, 'thud', 0, 0.06); add(PAID, 'chime', 0.4, 0.2); add(BROKE, 'powerdown', -0.4, 0.05);
  for (let k = 0; k < 11; k++) add(YEAR[0] + 0.3 + k * (YEAR[1] - YEAR[0]) / 11.5, 'tick', 0, 0.1);
  add(CLOSE + 0.2, 'boom', 0, 0.08);
  return E.sort((a, b) => a.t - b.t);
}
