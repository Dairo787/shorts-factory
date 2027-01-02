// "Switch It Off" (Glow of Wealth, small daily control). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. Two identical two-storey houses side by side at night, shown in
// cutaway: a bedroom upstairs, a living room downstairs (couch, floor lamp, TV), a front door on the outer side with a
// power meter beside it. Both men come home the same evening. The left one switches every light in the house on, upstairs
// too, and the TV; the right one switches on only the lamp by his couch. Both go out: the left house stays blazing and
// empty, the right one flips the switch by the door and his house goes dark. Day 1 to 30: from every bulb in the empty
// left house gold coins float out into its spinning meter. Day 30: POWER BILL $180 vs $60; the right one drops the
// $120 difference into a jar. Month 1 to 12: PAID $2,160 vs SAVED $1,440. Closing: NOBODY IN THE ROOM? TURN IT OFF.
// ($180 - $60 = $120 a month; 12 x $120 = $1,440; 12 x $180 = $2,160.)
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 33, FEET = 1440, H = 210;
export const HOUSES = [{ x0: 40, x1: 530, side: -1 }, { x0: 550, x1: 1040, side: 1 }];   // side: which way is outside
export const MID = 1080, UP = 720, ROOF = 560;                                           // ground-floor ceiling, upper ceiling, roof base
export const DOOR_W = 84;
export const doorX = k => (k === 0 ? HOUSES[0].x0 + 30 : HOUSES[1].x1 - 30 - DOOR_W);    // left edge of each front door
export const SWITCH = [178, 902];                                                          // light switch by each door (x)
export const COUCH = [292, 788], SIT = [290, 790], LAMPX = [205, 875], TVX = [448, 632];
// lights per house: [x, y, kind]  (pendants upstairs and down, the floor lamp, the TV)
export const BULBS = k => { const h = HOUSES[k], c = (h.x0 + h.x1) / 2;
  return [[c - 90, UP + 110, 'pend'], [c + 110, UP + 110, 'pend'], [c, MID + 100, 'pend'], [LAMPX[k], FEET - 178, 'lamp'], [TVX[k], FEET - 150, 'tv']]; };

export const IN = 0.3, ON_L = 2.0, ON_R = 2.2, SITT = 3.6, OUT = 7.2, OFF_R = 8.6, GONE = 9.6;
export const DAYS = [10.0, 15.6], BILL = 16.0, PAYL = 16.8, JAR = 17.6, YEAR = [19.8, 25.8], END = 26.0, CLOSE = 29.0;
const cl = u => Math.max(0, Math.min(1, u));
export const dayAt = t => Math.round(1 + 29 * cl((t - DAYS[0] - 0.1) / (DAYS[1] - DAYS[0] - 0.4)));
const yu = t => cl((t - YEAR[0] - 0.1) / (YEAR[1] - YEAR[0] - 0.4));
export const monthAt = t => Math.round(1 + 11 * yu(t));
export const powerAt = (k, t) => { if (t < DAYS[0]) return 0; const d = t < BILL ? dayAt(t) / 30 : 1; return Math.round(d * (k ? 60 : 180)); };
export const savedAt = t => (t < JAR + 0.3 ? 0 : t < YEAR[0] ? 120 : 120 * monthAt(t));
export const paidAt = t => (t < YEAR[0] ? 180 : 180 * monthAt(t));
export const money = n => '$' + Math.round(n).toLocaleString('en-US');
// light level of bulb i in house k at time t (0..1)
export function bulbOn(k, i, t) {
  if (k === 0) return t >= ON_L + i * 0.18 ? 1 : 0;
  const lamp = i === 3;
  if (!lamp) return 0;
  if (t < ON_R) return 0;
  if (t < OFF_R) return 1;
  if (t < BILL - 0.4) return 0;                          // out during the month
  return 1;                                             // home again: only the lamp
}

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const dl = doorX(0) + DOOR_W / 2, dr = doorX(1) + DOOR_W / 2;
export const LEFT = { H, y: FEET, cap: true, segs: [
  seg(0, IN, 'off', dl, 1),
  seg(IN, ON_L - 0.3, 'walk', dl - 30, 1, { x1: SWITCH[0] - 30 }),
  seg(ON_L - 0.3, ON_L + 0.3, 'stand', SWITCH[0] - 30, 1, { target: [SWITCH[0], FEET - 120] }),
  seg(ON_L + 0.3, SITT, 'walk', SWITCH[0] - 30, 1, { x1: SIT[0] }),
  seg(SITT, OUT, 'sit', SIT[0], 1, { cut: true, pose: { lean: -8, head: -4, uaF: 20, faF: 40 } }),
  seg(OUT, GONE, 'walk', SIT[0], -1, { x1: dl - 40, cut: true }),
  seg(GONE, BILL - 0.4, 'off', dl, 1),
  seg(BILL - 0.4, PAYL, 'stand', dl + 60, 1, { cut: true, pose: { head: 26, lean: 8, uaF: 30, faF: 70 } }),
  seg(PAYL, YEAR[0], 'slump', dl + 60, 1),
  seg(YEAR[0], END, 'sit', SIT[0], 1, { cut: true, pose: { lean: -8, head: -4, uaF: 20, faF: 40 } }),
  seg(END, 99, 'sit', SIT[0], 1, { cut: true, pose: { lean: 10, head: 22, uaF: 40, faF: 60 } }),
] };
export const RIGHT = { H, y: FEET, cap: true, segs: [
  seg(0, IN + 0.2, 'off', dr, -1),
  seg(IN + 0.2, ON_R - 0.3, 'walk', dr + 30, -1, { x1: LAMPX[1] + 20 }),
  seg(ON_R - 0.3, ON_R + 0.3, 'stand', LAMPX[1] + 20, -1, { target: [LAMPX[1], FEET - 150] }),
  seg(ON_R + 0.3, SITT, 'walk', LAMPX[1] + 20, -1, { x1: SIT[1] }),
  seg(SITT, OUT + 0.2, 'sit', SIT[1], -1, { cut: true, pose: { lean: 14, head: 16, uaF: 30, faF: 110 } }),
  seg(OUT + 0.2, OFF_R - 0.3, 'walk', SIT[1], 1, { x1: SWITCH[1] - 30, cut: true }),
  seg(OFF_R - 0.3, OFF_R + 0.3, 'stand', SWITCH[1] - 30, 1, { target: [SWITCH[1], FEET - 120] }),
  seg(OFF_R + 0.3, GONE + 0.3, 'walk', SWITCH[1] - 30, 1, { x1: dr + 40 }),
  seg(GONE + 0.3, BILL - 0.4, 'off', dr, -1),
  seg(BILL - 0.4, JAR - 0.3, 'stand', dr - 60, -1, { cut: true, pose: { head: 20, lean: 6, uaF: 30, faF: 70 } }),
  seg(JAR - 0.3, JAR + 0.4, 'stand', dr - 60, -1, { target: [700, FEET - 330] }),
  seg(JAR + 0.4, YEAR[0], 'proud', dr - 60, -1),
  seg(YEAR[0], 99, 'sit', SIT[1], -1, { cut: true, pose: { lean: 14, head: 16, uaF: 30, faF: 110 } }),
] };
export const JARX = [706, FEET - 300];                      // jar on a small shelf by the right house's middle wall

const C = z => FEET + 90 - 560 / z;
export const SHOTS = [
  { id: 'open',  t0: 0,        cam: [[0, 540, C(1.08), 1.08], [OUT, 540, C(1.1), 1.1]] },
  { id: 'out',   t0: OUT,      cam: [[OUT, 540, C(1.1), 1.1], [DAYS[0], 540, C(1.08), 1.08]] },
  { id: 'days',  t0: DAYS[0],  cam: [[DAYS[0], 540, C(1.06), 1.06], [BILL, 540, C(1.08), 1.08]] },
  { id: 'bill',  t0: BILL,     cam: [[BILL, 540, C(1.1), 1.1], [YEAR[0], 540, C(1.12), 1.12]] },
  { id: 'year',  t0: YEAR[0],  cam: [[YEAR[0], 540, C(1.08), 1.08], [END, 540, C(1.1), 1.1]] },
  { id: 'end',   t0: END,      cam: [[END, 540, C(1.1), 1.1], [DUR, 540, C(1.05), 1.05]] },
];
export const CUTS = [DAYS[0], BILL, YEAR[0], END];

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.5, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const c of CUTS) add(c - 0.12, 'whoosh', 0, 0.12, { dur: 0.45 });
  add(IN, 'door', -0.7, 0.12); add(IN + 0.2, 'door', 0.7, 0.12);
  for (const s of [...LEFT.segs, ...RIGHT.segs]) if (s.act === 'walk' && s.t1 - s.t0 > 0.8) walkSteps(LEFT, s).forEach(t => add(t, 'step', (s.x0 - 540) / 800, 0.15));
  for (let i = 0; i < 5; i++) add(ON_L + i * 0.18, 'switch', -0.5, 0.12);
  add(ON_R, 'switch', 0.5, 0.12); add(OFF_R, 'switch', 0.5, 0.15);
  add(GONE - 0.1, 'door', -0.7, 0.1); add(GONE + 0.2, 'door', 0.7, 0.1);
  for (let k = 0; k < 14; k++) add(DAYS[0] + 0.3 + k * 0.38, 'tink', -0.4, 0.05, { pitch: 1 + (k % 4) * 0.06 });
  add(BILL, 'thud', -0.4, 0.06); add(BILL + 0.1, 'thud', 0.4, 0.06);
  add(PAYL, 'powerdown', -0.4, 0.05); add(JAR + 0.3, 'coin', 0.4, 0.15); add(JAR + 0.35, 'chime', 0.4, 0.15);
  for (let k = 0; k < 11; k++) add(YEAR[0] + 0.3 + k * (YEAR[1] - YEAR[0]) / 11.5, 'tick', 0, 0.08);
  add(CLOSE + 0.2, 'boom', 0, 0.08);
  return E.sort((a, b) => a.t - b.t);
}
