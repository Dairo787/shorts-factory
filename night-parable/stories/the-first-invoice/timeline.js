// "The First Invoice" (Glow of Wealth, charging for your work). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a hard decision. One small room at night: front door on the left, a repair desk under a desk lamp, a window on
// the right. He can fix anything: a neighbour brings a broken radio, he fixes it, hands it back: THANKS! For free.
// Day 1 to 30 a queue of neighbours (lamp, toaster, clock, radio...): 60 REPAIRS, $0 PAID, BANK $40. He writes his first
// INVOICE $20. The next neighbour takes the radio; he holds out the invoice, pulls it back (WHAT IF THEY SAY NO?), then
// hands it over (the turn, the beat drop, gold). She reads it and pays: PAID $20. A REPAIRS $20 sign lights up in the
// window: they paid and came back. Month 1 to 6 the queue keeps coming, a coin into the jar each: $2,400 A MONTH.
// Closing: YOUR WORK HAS A PRICE. SEND THE INVOICE.
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 34, FEET = 1440;
export const DOOR = 120, WIN = [820, 880, 180, 200], CLOCK = [330, 990];
export const DESK = { x0: 470, x1: 650, top: 1300 };
export const LAMP = { base: [628, DESK.top], head: [575, 1190] };
export const SEAT = 690, CUST = 480;
export const SPOT = [560, DESK.top];                 // where the item sits while he fixes it
export const JAR = [502, DESK.top];
export const HAND_DESK = [585, 1282], HAND_CUST = [600, 1284];
export const MONT = [5.6, 9.4], BROKE = 9.4, DECIDE = 11.0, WRITE = [11.3, 12.5];
export const OFFER = [13.15, 13.65], PULL = [13.65, 14.2], DROP = 14.6, READ = [14.8, 15.6], PAY = 15.85;
export const PAID_SHOT = 17.7, SIGN = 17.9, MONTHS = [20.2, 26.0], FINAL = 26.2, END = 29.6;
export const BANK0 = 40, PRICE = 20, MONTHLY = 2400;
const KINDS = ['lamp', 'toaster', 'clock', 'radio'];
// visits: who, item, when it lands on the desk, when it is fixed, when it goes back; pay = coin to the jar
export const VISITS = [{ who: 'N1', kind: 'radio', arrive: 2.1, desk: 2.4, fixed: 3.6, back: 4.05, gone: 5.4 }];
const RIGS = ['NA', 'NB', 'NC'];
export const POPS = Array.from({ length: 5 }, (_, i) => +(MONT[0] + 0.05 + i * 0.75).toFixed(2));
POPS.forEach((t0, i) => VISITS.push({ who: RIGS[i % 3], kind: KINDS[i % 4], arrive: t0, desk: t0 + 0.2, fixed: t0 + 0.38, back: t0 + 0.58, gone: t0 + 0.75 }));
VISITS.push({ who: 'N7', kind: 'radio', arrive: 12.5, desk: 11.0, fixed: 11.0, back: 12.9, gone: 17.6, onDeskFrom: DECIDE });
export const MPOPS = Array.from({ length: 8 }, (_, i) => +(MONTHS[0] + 0.1 + i * 0.72).toFixed(2));
MPOPS.forEach((t0, i) => VISITS.push({ who: RIGS[(i + 1) % 3], kind: KINDS[(i + 2) % 4], arrive: t0, desk: t0 + 0.2, fixed: t0 + 0.38, back: t0 + 0.58, gone: t0 + 0.72, pay: t0 + 0.6 }));

export const money = n => '$' + n.toLocaleString('en-US');
export const dayAt = t => Math.round(lerp(1, 30, ss(MONT[0] + 0.1, MONT[1] - 0.2, t)));
export const fixedAt = t => (t < 3.6 ? 0 : t < MONT[0] ? 1 : Math.round(lerp(1, 60, ss(MONT[0] + 0.1, MONT[1] - 0.2, t))));
export const monthAt = t => Math.round(lerp(1, 6, ss(MONTHS[0] + 0.1, MONTHS[1], t)));
export const bankAt = t => (t < PAY + 0.3 ? BANK0 : BANK0 + PRICE);
export const perMonthAt = t => (t < MONTHS[0] ? PRICE : Math.round(lerp(PRICE, MONTHLY, ss(MONTHS[0] + 0.1, MONTHS[1], t)) / 20) * 20);

const TG = [560, 1290];
const seg = (t0, t1, act, x0, face, extra = {}) => ({ t0, t1, act, x0, face, ...extra });
// a quick montage visit: hand the item over, wait, take it back
function pop(segs, t0, x = CUST) {
  segs.push(seg(t0, t0 + 0.3, 'give', x, 1, { target: TG, cut: true }), seg(t0 + 0.3, t0 + 0.45, 'stand', x, 1), seg(t0 + 0.45, t0 + 0.75, 'take', x, 1, { target: HAND_CUST }));
  segs.push({ t0: t0 + 0.75, t1: t0 + 0.76, act: 'off' });
}
function rig(name, H, bun) {
  const segs = [{ t0: 0, t1: 0.1, act: 'off' }];
  VISITS.filter(v => v.who === name && v.pay !== undefined || v.who === name && v.arrive >= MONT[0] && v.arrive < MONT[1]).sort((a, b) => a.arrive - b.arrive).forEach(v => pop(segs, v.arrive));
  return { H, y: FEET, cap: false, bun, segs };
}
export const NA = rig('NA', 232, true), NB = rig('NB', 252, false), NC = rig('NC', 222, false);
export const N1 = { H: 240, y: FEET, cap: false, segs: [
  { t0: 0, t1: 1.0, act: 'off' },
  { t0: 1.0, t1: 2.1, act: 'walk', x0: DOOR, x1: CUST, face: 1, carry: true },
  seg(2.1, 2.6, 'give', CUST, 1, { target: TG }),
  seg(2.6, 3.85, 'stand', CUST, 1),
  seg(3.85, 4.4, 'take', CUST, 1, { target: HAND_CUST }),
  { t0: 4.4, t1: 5.4, act: 'walk', x0: CUST, x1: DOOR, face: -1, carry: true },
  { t0: 5.4, t1: 99, act: 'off' },
] };
export const N7 = { H: 236, y: FEET, cap: false, bun: true, segs: [
  { t0: 0, t1: 11.4, act: 'off' },
  { t0: 11.4, t1: 12.5, act: 'walk', x0: DOOR + 40, x1: CUST, face: 1 },
  seg(12.5, 12.7, 'stand', CUST, 1),
  seg(12.7, 13.1, 'take', CUST, 1, { target: HAND_CUST }),
  seg(13.1, 14.4, 'stand', CUST, 1, { carry: true }),
  seg(14.4, READ[0], 'take', CUST, 1, { target: HAND_CUST }),
  seg(READ[0], READ[1], 'hold', CUST, 1),
  seg(READ[1], 16.1, 'give', CUST, 1, { target: [612, 1278] }),
  seg(16.1, 16.6, 'proud', CUST, 1),
  { t0: 16.6, t1: 17.6, act: 'walk', x0: CUST, x1: DOOR, face: -1, carry: true },
  { t0: 17.6, t1: 99, act: 'off' },
] };
// the queue by the door during the busy stretches
const Q = (x, H, bun, ph) => ({ H, y: FEET, cap: false, bun, segs: [
  { t0: 0, t1: MONT[0], act: 'off' }, seg(MONT[0], BROKE, 'wait', x, 1, { ph, cut: true }), { t0: BROKE, t1: PAID_SHOT, act: 'off' },
  seg(PAID_SHOT, 99, 'wait', x, 1, { ph, cut: true }),
] });
export const Q1 = Q(255, 238, false, 0.5), Q2 = Q(350, 226, true, 2.1);
export const NEIGHBOURS = { N1, N7, NA, NB, NC, Q1, Q2 };

const WORK = { lean: 14, head: 22 };
export const HERO = { H: 250, y: FEET, cap: true, segs: [
  seg(0, 2.3, 'drop', SEAT, -1),
  seg(2.3, 2.7, 'sit', SEAT, -1, { target: HAND_DESK }),
  seg(2.7, 3.75, 'drop', SEAT, -1),
  seg(3.75, 4.3, 'sit', SEAT, -1, { target: HAND_DESK }),
  seg(4.3, MONT[0], 'sit', SEAT, -1, { pose: { head: 4 } }),
  seg(MONT[0], BROKE, 'drop', SEAT, -1),
  seg(BROKE, DECIDE, 'sit', SEAT, -1, { pose: { lean: 34, head: 30, uaF: 20, faF: 20, uaB: 15, faB: 20 } }),
  seg(DECIDE, WRITE[0], 'sit', SEAT, -1, { pose: { head: 10 } }),
  seg(WRITE[0], WRITE[1], 'drop', SEAT, -1, { pose: WORK }),
  seg(WRITE[1], 12.7, 'sit', SEAT, -1),
  seg(12.7, 13.1, 'sit', SEAT, -1, { target: HAND_DESK }),
  seg(13.1, OFFER[0], 'sit', SEAT, -1),
  seg(OFFER[0], OFFER[1], 'sit', SEAT, -1, { target: HAND_DESK }),
  seg(PULL[0], PULL[1], 'sit', SEAT, -1, { pose: { uaF: 8, faF: 70, head: 24, lean: 2 } }),
  seg(PULL[1], DROP + 0.2, 'sit', SEAT, -1, { target: HAND_DESK }),
  seg(DROP + 0.2, 15.6, 'sit', SEAT, -1),
  seg(15.6, 16.2, 'sit', SEAT, -1, { target: HAND_DESK }),
  seg(16.2, MONTHS[0], 'sit', SEAT, -1, { pose: { lean: -2, head: -6 } }),
  seg(MONTHS[0], 99, 'drop', SEAT, -1),
] };

const C = z => FEET + 60 - 600 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,         cam: [[0, 520, C(1.2), 1.2], [MONT[0], 525, C(1.28), 1.28]] },
  { id: 'mont',   t0: MONT[0],   cam: [[MONT[0], 500, C(1.2), 1.2], [BROKE, 500, C(1.24), 1.24]] },
  { id: 'broke',  t0: BROKE,     cam: [[BROKE, 610, C(1.85), 1.85], [DECIDE, 615, C(1.95), 1.95]] },
  { id: 'decide', t0: DECIDE,    cam: [[DECIDE, 575, C(1.5), 1.5], [DROP, 580, C(1.62), 1.62], [PAID_SHOT, 580, C(1.66), 1.66]] },
  { id: 'paid',   t0: PAID_SHOT, cam: [[PAID_SHOT, 560, C(1.2), 1.2], [MONTHS[0], 565, C(1.26), 1.26]] },
  { id: 'months', t0: MONTHS[0], cam: [[MONTHS[0], 565, C(1.2), 1.2], [FINAL, 570, C(1.22), 1.22]] },
  { id: 'final',  t0: FINAL,     cam: [[FINAL, 570, C(1.18), 1.18], [DUR, 580, C(1.25), 1.25]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.28, { dur: 0.45 });
  for (const c of [N1, N7]) for (const s of c.segs) if (s.act === 'walk') for (const t of walkSteps(c, s)) add(t, 'step', (s.x0 - 540) / 700, 0.26);
  add(1.0, 'door', -0.6, 0.16); add(11.4, 'door', -0.6, 0.16);
  for (const v of VISITS) { if (v.desk >= 1) add(v.desk, 'thud', 0, 0.1); if (v.fixed > v.desk) add(v.fixed, 'tink', 0, 0.1, { pitch: 1.1 }); }
  add(2.6, 'crackle', 0, 0.14); add(3.1, 'crackle', 0, 0.12);
  add(WRITE[0], 'scribble', 0, 0.14, { dur: WRITE[1] - WRITE[0] });
  add(DROP, 'swell', 0, 0.16, { dur: 2 }); add(DROP, 'tag', 0, 0.16);
  add(PAY, 'register', 0, 0.16);
  add(SIGN, 'zap', 0.5, 0.08, { dur: 0.4 });
  for (const v of VISITS) if (v.pay) add(v.pay + 0.3, 'coin', -0.1, 0.1);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
