// "Fix It First" (Glow of Wealth, frugality / repair). Pure data shared by story.js and ../../sfx.mjs.
// Shape: two people, same start, different choices. Two neighbours, two front doors on one night street, the same three
// things by each door: a bike, a chair, a floor lamp. Both bike tires pop. The left one throws his bike on the kerb and
// buys a new one (-$400); the right one kneels with a patch kit (-$8) and the wheel comes back round in gold. Month 1 to
// 12: the lamps die (new lamp -$80 vs bulb -$3) and the chairs lose a leg (new chair -$150 vs glue -$5). One year: SPENT
// $630 vs $16. Year 1 to 5: the kerb pile grows, SPENT $3,150 vs $80, the right window's jar fills: SAVED $3,070.
// Then the new bike pops too: the right neighbour walks over and hands him the patch kit; he fixes it himself, gold.
// Closing: FIX IT FIRST. (5 x $630 = $3,150; 5 x $16 = $80; difference $3,070.)
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 39, FEET = 1440, ITEM_Y = 1418;
export const DOOR = [400, 680], LAMP_X = 540;
// item slots (x) on each side: bike, chair, lamp. Right side mirrors the left.
export const SLOT = { L: { bike: 270, chair: 150, lamp: 55 }, R: { bike: 810, chair: 930, lamp: 1025 } };
export const PILE = { x0: 40, x1: 330, y: 1585 };

export const POP1 = 5.0, TOSS_BIKE = 8.0, NEW_BIKE = 9.3, FIX_BIKE = [11.7, 13.8];
export const BREAKS = [{ k: 'lamp', t: 16.4, newC: 80, fixC: 3, fixWord: 'BULB' }, { k: 'chair', t: 20.6, newC: 150, fixC: 5, fixWord: 'GLUE' }];
// per break: left tosses at t+1.6 (lands t+2.4), new one at t+2.6; right kneels t+1.4..t+3.2, fixed at t+3.2
export const tossAt = b => b.t + 1.6, newAt = b => b.t + 2.6, fixAt = b => b.t + 3.2;
export const MONTHS = [15.6, 23.9], YEAR1 = 24.2, YEARS = [25.7, 29.6], POP2 = 30.6, KIT_GIVE = 33.0, FIX2 = [33.7, 35.3], END = 35.8;

export const money = n => '$' + n.toLocaleString('en-US');
export function spentL(t) {
  let s = t >= NEW_BIKE ? 400 : 0; for (const b of BREAKS) if (t >= newAt(b)) s += b.newC;
  if (t >= YEARS[0]) s = Math.round(lerp(630, 3150, ss(YEARS[0] + 0.1, YEARS[1], t)) / 10) * 10;
  return s;
}
export function spentR(t) {
  let s = t >= FIX_BIKE[0] + 0.4 ? 8 : 0; for (const b of BREAKS) if (t >= b.t + 1.8) s += b.fixC;
  if (t >= YEARS[0]) s = Math.round(lerp(16, 80, ss(YEARS[0] + 0.1, YEARS[1], t)));
  return s;
}
export const savedR = t => Math.round((spentL(t) - spentR(t)) / 10) * 10;   // what the fixer kept, shown from year 1 on
export const yearAt = t => Math.round(lerp(1, 5, ss(YEARS[0] + 0.1, YEARS[1], t)));

const B0 = BREAKS[0], B1 = BREAKS[1];
export const LEFTY = { H: 240, y: FEET, segs: [
  { t0: 0, t1: 0.4, act: 'off' },
  { t0: 0.4, t1: 1.6, act: 'walk', x0: DOOR[0], x1: 340, face: -1 },
  { t0: 1.6, t1: 5.0, act: 'stand', x0: 340, face: -1 },
  { t0: 5.0, t1: 7.0, act: 'look', x0: 340, face: -1, pose: { head: 18 } },
  { t0: 7.0, t1: 7.6, act: 'stand', x0: 340, face: -1, cut: true, pose: { head: 14 } },
  { t0: 7.6, t1: 8.0, act: 'pick', x0: 340, face: -1, target: [300, 1360] },
  { t0: 8.0, t1: 8.6, act: 'give', x0: 340, face: -1, target: [150, 1300] },
  { t0: 8.6, t1: 9.4, act: 'stand', x0: 340, face: -1 },
  { t0: 9.4, t1: 11.0, act: 'proud', x0: 340, face: -1 },
  { t0: 11.0, t1: B0.t + 0.3, act: 'stand', x0: 340, face: -1, cut: true },
  { t0: B0.t + 0.3, t1: B0.t + 1.3, act: 'walk', x0: 340, x1: 115, face: -1 },
  { t0: B0.t + 1.3, t1: tossAt(B0), act: 'pick', x0: 115, face: -1, target: [SLOT.L.lamp, 1330] },
  { t0: tossAt(B0), t1: tossAt(B0) + 0.6, act: 'give', x0: 115, face: -1, target: [60, 1320] },
  { t0: tossAt(B0) + 0.6, t1: B1.t + 0.3, act: 'stand', x0: 115, face: -1 },
  { t0: B1.t + 0.3, t1: B1.t + 1.0, act: 'walk', x0: 115, x1: 215, face: 1 },
  { t0: B1.t + 1.0, t1: B1.t + 1.3, act: 'stand', x0: 215, face: -1 },
  { t0: B1.t + 1.3, t1: tossAt(B1), act: 'pick', x0: 215, face: -1, target: [SLOT.L.chair, 1360] },
  { t0: tossAt(B1), t1: tossAt(B1) + 0.6, act: 'give', x0: 215, face: -1, target: [120, 1330] },
  { t0: tossAt(B1) + 0.6, t1: YEARS[0], act: 'stand', x0: 215, face: -1 },
  { t0: YEARS[0], t1: YEARS[0] + 1.0, act: 'walk', x0: 215, x1: 350, face: 1 },
  { t0: YEARS[0] + 1.0, t1: POP2, act: 'stand', x0: 350, face: -1 },
  { t0: POP2, t1: 31.6, act: 'look', x0: 350, face: -1, pose: { head: 20 } },
  { t0: 31.6, t1: 32.6, act: 'slump', x0: 350, face: -1 },
  { t0: 32.6, t1: KIT_GIVE + 0.3, act: 'take', x0: 350, face: 1, target: [420, 1300] },
  { t0: KIT_GIVE + 0.3, t1: FIX2[0], act: 'stand', x0: 350, face: -1 },
  { t0: FIX2[0], t1: FIX2[1], act: 'kneel', x0: 350, face: -1 },
  { t0: FIX2[1], t1: 99, act: 'proud', x0: 350, face: 1 },
] };
export const RIGHTY = { H: 240, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.6, act: 'off' },
  { t0: 0.6, t1: 1.8, act: 'walk', x0: DOOR[1], x1: 740, face: 1 },
  { t0: 1.8, t1: 5.0, act: 'stand', x0: 740, face: 1 },
  { t0: 5.0, t1: 7.0, act: 'look', x0: 740, face: 1, pose: { head: 18 } },
  { t0: 7.0, t1: 11.0, act: 'stand', x0: 740, face: 1 },
  { t0: 11.0, t1: FIX_BIKE[0], act: 'pick', x0: 740, face: 1, cut: true, target: [790, 1380] },
  { t0: FIX_BIKE[0], t1: FIX_BIKE[1], act: 'kneel', x0: 740, face: 1 },
  { t0: FIX_BIKE[1], t1: B0.t + 0.3, act: 'proud', x0: 740, face: 1 },
  { t0: B0.t + 0.3, t1: B0.t + 1.4, act: 'walk', x0: 740, x1: 975, face: 1 },
  { t0: B0.t + 1.4, t1: fixAt(B0), act: 'kneel', x0: 975, face: 1 },
  { t0: fixAt(B0), t1: B1.t + 0.3, act: 'stand', x0: 975, face: 1 },
  { t0: B1.t + 0.3, t1: B1.t + 1.0, act: 'walk', x0: 975, x1: 870, face: -1 },
  { t0: B1.t + 1.0, t1: B1.t + 1.4, act: 'stand', x0: 870, face: 1 },
  { t0: B1.t + 1.4, t1: fixAt(B1), act: 'kneel', x0: 870, face: 1 },
  { t0: fixAt(B1), t1: YEARS[0], act: 'proud', x0: 870, face: 1 },
  { t0: YEARS[0], t1: YEARS[0] + 1.0, act: 'walk', x0: 870, x1: 740, face: -1 },
  { t0: YEARS[0] + 1.0, t1: 31.2, act: 'stand', x0: 740, face: 1 },
  { t0: 31.2, t1: 32.6, act: 'walk', x0: 740, x1: 455, face: -1 },
  { t0: 32.6, t1: KIT_GIVE + 0.3, act: 'give', x0: 455, face: -1, target: [400, 1300] },
  { t0: KIT_GIVE + 0.3, t1: 99, act: 'proud', x0: 455, face: -1 },
] };

const C = z => FEET + 60 - 600 / z;
export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 540, C(1.0), 1.0], [4.2, 540, C(1.05), 1.05]] },
  { id: 'pop',   t0: 4.2,  cam: [[4.2, 540, C(1.3), 1.3], [7.0, 540, C(1.38), 1.38]] },
  { id: 'left',  t0: 7.0,  cam: [[7.0, 250, C(1.75), 1.75], [11.0, 240, C(1.9), 1.9]] },
  { id: 'right', t0: 11.0, cam: [[11.0, 820, C(1.75), 1.75], [15.4, 830, C(1.95), 1.95]] },
  { id: 'year',  t0: 15.4, cam: [[15.4, 540, C(1.0), 1.0], [25.6, 540, C(1.04), 1.04]] },
  { id: 'years', t0: 25.6, cam: [[25.6, 540, C(1.04), 1.04], [30.0, 540, C(0.98), 0.98]] },
  { id: 'end',   t0: 30.0, cam: [[30.0, 380, C(1.5), 1.5], [35.4, 390, C(1.6), 1.6], [37.0, 540, C(1.05), 1.05]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.3, { dur: 0.45 });
  for (const c of [LEFTY, RIGHTY]) for (const s of c.segs) if (s.act === 'walk') for (const t of walkSteps(c, s)) add(t, 'step', (s.x0 - 540) / 700, 0.3);
  add(0.4, 'door', -0.3, 0.18); add(0.6, 'door', 0.3, 0.18);
  add(POP1, 'pop', 0, 0.25); add(POP2, 'pop', -0.3, 0.22);
  for (const b of BREAKS) { add(b.t, 'crackle', 0, 0.2); add(tossAt(b) + 0.8, 'thud', -0.5, 0.2); add(newAt(b), 'tag', -0.4, 0.18); }
  add(TOSS_BIKE + 0.8, 'thud', -0.5, 0.22); add(NEW_BIKE, 'tag', -0.4, 0.2);
  for (let k = 0; k < 5; k++) add(FIX_BIKE[0] + 0.3 + k * 0.38, 'screw', 0.4, 0.12);
  add(FIX_BIKE[1], 'tink', 0.4, 0.16, { pitch: 1.1 });
  for (const b of BREAKS) { for (let k = 0; k < 3; k++) add(b.t + 1.6 + k * 0.4, 'screw', 0.5, 0.1); add(fixAt(b), 'tink', 0.5, 0.14, { pitch: 1.2 }); }
  for (let k = 0; k < 11; k++) add(MONTHS[0] + 0.2 + k * (MONTHS[1] - MONTHS[0]) / 11.5, 'tick', 0, 0.16);
  for (let k = 0; k < 4; k++) add(YEARS[0] + 0.5 + k * 0.95, 'tick', 0, 0.18);
  add(KIT_GIVE, 'handover', 0, 0.18);
  for (let k = 0; k < 4; k++) add(FIX2[0] + 0.3 + k * 0.33, 'screw', -0.2, 0.12);
  add(FIX2[1], 'swell', 0, 0.18, { dur: 2 }); add(FIX2[1], 'tink', 0, 0.14, { big: true });
  add(END + 0.2, 'boom', 0, 0.14);
  return E.sort((a, b) => a.t - b.t);
}
