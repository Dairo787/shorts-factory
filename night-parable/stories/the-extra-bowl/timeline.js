// "The Extra Bowl" (Glow of Wealth, planning ahead). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time. One small kitchen at night: front door on the left, a table and chair, the stove with a
// pot, a counter with a jar, the fridge on the right. Night 1 he cooks exactly one bowl and eats it. The next night he
// comes home late and tired: the fridge is empty, the pot is empty, so he orders DELIVERY -$30. Night 1 to 30 the
// delivery bags pile up by the door: 8 TIRED NIGHTS, $240 A MONTH. Then the turn (the beat drop): at the stove he ladles
// one more bowl, puts a lid on it (TOMORROW, gold flash) and puts it in the fridge. Next late night the fridge glows
// gold: dinner in 2 minutes, $3, no delivery, +$27 into the jar. Month 1 to 12: SAVED $2,592.
// Closing: COOK ONE MORE TONIGHT. TOMORROW IS COVERED. (8 nights x ($30 - $3) = $216 a month; 12 x $216 = $2,592.)
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 33, FEET = 1440, H = 250;
export const DOOR = { x0: 40, x1: 140 }, TABLE = { x0: 210, x1: 370, y: FEET - 150 }, CHAIR = 410;
export const STOVE = { x0: 480, x1: 620, y: FEET - 170 }, POT = [550, FEET - 170], COUNTER = { x0: 620, x1: 740, y: FEET - 160 };
export const FRIDGE = { x0: 750, x1: 890, y0: FEET - 330 }, JAR = [690, FEET - 160], CLOCK = [300, 880];
export const BOWL_T = [300, TABLE.y];                                  // where his bowl sits on the table

export const N1 = 0, CARRY1 = 2.4, EAT1 = 3.2, CUT2 = 4.6, IN2 = 4.8, OPEN2 = 6.3, PHONE2 = 7.2, BAG2 = 8.2, MONT = [9.4, 12.6];
export const COOK = 12.8, DROP = 13.5, TOFR = 14.5, INFR = 15.4, CUT3 = 16.0, IN3 = 16.2, OPEN3 = 17.6, SIT3 = 18.9, KEPT = 19.8;
export const YEAR = [21.0, 26.6], END = 26.8, CLOSE = 29.6;
const cl = u => Math.max(0, Math.min(1, u));
export const nightAt = t => Math.round(1 + 29 * cl((t - MONT[0] - 0.1) / (MONT[1] - MONT[0] - 0.4)));
export const BAGT = [BAG2, ...Array.from({ length: 7 }, (_, k) => MONT[0] + 0.35 + k * 0.4)];   // 8 delivery bags
export const bagsAt = t => BAGT.filter(b => t >= b).length;
export const deliveryAt = t => 30 * (t < CUT3 ? bagsAt(t) : 8);
const yu = t => cl((t - YEAR[0] - 0.1) / (YEAR[1] - YEAR[0] - 0.4));
export const monthAt = t => Math.round(1 + 11 * yu(t));
export const savedAt = t => (t < KEPT + 0.3 ? 0 : t < YEAR[0] ? 27 : 216 * monthAt(t));
export const money = n => '$' + Math.round(n).toLocaleString('en-US');
// fridge door: 0 closed .. 1 open; inside: 'empty' | 'gold'
export const fridgeOpen = t => Math.max(ss2(OPEN2, OPEN2 + 0.3, t) * (1 - ss2(PHONE2 + 0.6, PHONE2 + 0.9, t)), ss2(INFR - 0.3, INFR, t) * (1 - ss2(INFR + 0.3, INFR + 0.6, t)),
  ss2(OPEN3, OPEN3 + 0.3, t) * (1 - ss2(OPEN3 + 0.9, OPEN3 + 1.2, t)), ss2(YEAR[0], YEAR[0] + 0.3, t) * (1 - ss2(END - 0.3, END, t)));
function ss2(a, b, x) { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const SITP = { uaF: 40, faF: 62 }, TIRED = { lean: 18, head: 22 };
export const HERO = { H, y: FEET, cap: true, segs: [
  seg(0, CARRY1 - 0.3, 'paint', 460, 1, { pose: { uaF: 60 } }),
  seg(CARRY1 - 0.3, CARRY1, 'take', 460, 1, { bowl: 'hand' }),
  seg(CARRY1, EAT1, 'walk', 460, -1, { x1: CHAIR, carry: true, bowl: 'hand' }),
  seg(EAT1, CUT2, 'sit', CHAIR, -1, { cut: true, pose: { uaF: 50, faF: 70, head: 14 }, eat: true }),
  seg(CUT2, IN2, 'off', 90, 1),
  seg(IN2, OPEN2 - 0.2, 'walk', 70, 1, { x1: FRIDGE.x0 - 50, cut: true, pose: TIRED }),
  seg(OPEN2 - 0.2, PHONE2, 'stand', FRIDGE.x0 - 50, 1, { target: [FRIDGE.x1 - 10, FRIDGE.y0 + 150] }),
  seg(PHONE2, BAG2 - 0.5, 'phone', FRIDGE.x0 - 50, -1),
  seg(BAG2 - 0.5, BAG2 + 0.4, 'walk', FRIDGE.x0 - 50, -1, { x1: CHAIR }),
  seg(BAG2 + 0.4, COOK, 'sit', CHAIR, -1, { cut: true, pose: { uaF: 48, faF: 60, head: 26, lean: 14 }, tired: true }),
  seg(COOK, DROP - 0.15, 'paint', 460, 1, { cut: true, pose: { uaF: 60 } }),
  seg(DROP - 0.15, DROP + 0.5, 'take', 460, 1, { bowl: 'lid' }),
  seg(DROP + 0.5, INFR - 0.3, 'walk', 460, 1, { x1: FRIDGE.x0 - 50, carry: true, bowl: 'lid' }),
  seg(INFR - 0.3, INFR + 0.1, 'stand', FRIDGE.x0 - 50, 1, { target: [FRIDGE.x0 + 60, FRIDGE.y0 + 190], bowl: 'lid' }),
  seg(INFR + 0.1, CUT3, 'proud', FRIDGE.x0 - 50, 1),
  seg(CUT3, IN3, 'off', 90, 1),
  seg(IN3, OPEN3 - 0.2, 'walk', 70, 1, { x1: FRIDGE.x0 - 50, cut: true, pose: TIRED }),
  seg(OPEN3 - 0.2, OPEN3 + 0.5, 'stand', FRIDGE.x0 - 50, 1, { target: [FRIDGE.x0 + 60, FRIDGE.y0 + 190] }),
  seg(OPEN3 + 0.5, OPEN3 + 0.8, 'take', FRIDGE.x0 - 50, 1, { bowl: 'lid' }),
  seg(OPEN3 + 0.8, SIT3, 'walk', FRIDGE.x0 - 50, -1, { x1: CHAIR, carry: true, bowl: 'lid' }),
  seg(SIT3, YEAR[0], 'sit', CHAIR, -1, { cut: true, pose: { uaF: 50, faF: 70, head: 10, lean: 2 }, eat: true }),
  seg(YEAR[0], 99, 'sit', CHAIR, -1, { pose: { uaF: 50, faF: 70, head: 10, lean: 2 }, eat: true, cut: true }),
] };

const C = z => FEET + 90 - 640 / z;
export const SHOTS = [
  { id: 'n1',    t0: 0,       cam: [[0, 470, C(1.3), 1.3], [CUT2, 460, C(1.34), 1.34]] },
  { id: 'n2',    t0: CUT2,    cam: [[CUT2, 470, C(1.25), 1.25], [MONT[0], 470, C(1.28), 1.28]] },
  { id: 'nights',t0: MONT[0], cam: [[MONT[0], 470, C(1.25), 1.25], [COOK, 470, C(1.24), 1.24]] },
  { id: 'cook',  t0: COOK,    cam: [[COOK, 560, C(1.45), 1.45], [CUT3, 600, C(1.38), 1.38]] },
  { id: 'n3',    t0: CUT3,    cam: [[CUT3, 470, C(1.25), 1.25], [YEAR[0], 470, C(1.29), 1.29]] },
  { id: 'year',  t0: YEAR[0], cam: [[YEAR[0], 470, C(1.25), 1.25], [END, 470, C(1.27), 1.27]] },
  { id: 'end',   t0: END,     cam: [[END, 470, C(1.28), 1.28], [DUR, 470, C(1.22), 1.22]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.5, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const c of CUTS) add(c - 0.12, 'whoosh', 0, 0.12, { dur: 0.45 });
  add(0.2, 'crackle', 0.1, 0.06, { dur: 2.2 }); add(COOK, 'crackle', 0.1, 0.06, { dur: 0.8 });
  for (const s of HERO.segs) if (s.act === 'walk' && s.t1 - s.t0 > 0.8) walkSteps(HERO, s).forEach(t => add(t, 'step', (s.x0 - 470) / 800, 0.15));
  add(IN2, 'door', -0.7, 0.1); add(IN3, 'door', -0.7, 0.1);
  add(OPEN2, 'door', 0.5, 0.05); add(PHONE2 + 0.2, 'tick', 0.4, 0.1);
  BAGT.forEach(b => add(b, 'thud', -0.6, 0.07));
  add(DROP, 'chime', 0.2, 0.18); add(DROP + 0.05, 'swell', 0, 0.15, { dur: 1.6 });
  add(OPEN3, 'door', 0.5, 0.05); add(KEPT + 0.3, 'coin', 0.4, 0.12);
  for (let k = 0; k < 11; k++) add(YEAR[0] + 0.3 + k * (YEAR[1] - YEAR[0]) / 11.5, 'tick', 0, 0.08);
  add(CLOSE + 0.2, 'boom', 0, 0.08);
  return E.sort((a, b) => a.t - b.t);
}
