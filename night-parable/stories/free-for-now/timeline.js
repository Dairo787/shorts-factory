// "Free for Now" (Glow of Wealth, free trials that turn into subscriptions). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time. Savings $2,000 in a glowing piggy bank. He clicks six FREE trials on his laptop; each one
// lands on the wall shelf as a gift box with a gold FREE label. 30 days later every label flips to a red monthly price and
// a red straw runs from the box down into the piggy bank. Month 1 to 12 the straws drink $80 a month, five of the boxes
// gather cobwebs, the piggy dims to $1,040. He looks up, walks to the shelf and snaps five straws (he keeps the one he
// uses). The piggy glows again: +$780 a year. Closing: check what you still pay for.
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 38, FEET = 1440, SHELF_Y = 1220, PIG = [650, 1306], LAPTOP = [266, 1370];
export const BX = [470, 542, 614, 686, 758, 830];                 // gift boxes on the shelf
export const PRICES = [15, 11, 20, 10, 9, 15];                     // $80 a month; box 0 (he uses it) is kept
export const CLICKS = [4.8, 5.7, 6.6, 7.5, 8.3, 9.1];               // box k leaves the laptop, lands 0.6 s later
export const FLIPS = [11.9, 12.4, 12.9, 13.4, 13.9, 14.4];          // label FREE -> $ price, red straw grows
export const MONTHS = [15.6, 23.4];                                // month 1 -> 12
export const CUT_T = [null, 28.95, 29.85, 30.75, 31.65, 32.55];     // straw k snaps at CUT_T[k] + 0.1
export const START = 2000;
export const monthAt = t => (t < MONTHS[0] ? 1 : Math.round(lerp(1, 12, ss(MONTHS[0] + 0.1, MONTHS[1], t))));
export function savingsAt(t) {
  let s = START; for (let k = 0; k < 6; k++) if (t >= FLIPS[k] + 0.3) s -= PRICES[k];
  return s - 80 * (Math.max(1, monthAt(t)) - 1) * (t >= MONTHS[0] ? 1 : 0);
}
export const cutAt = (k, t) => CUT_T[k] != null && t >= CUT_T[k] + 0.1;

const SIT = { thF: 85, rF: -85, thB: 80, rB: -80, sit: 0.27 };
const segs = [
  { t0: 0, t1: 24.8, act: 'write', x0: 98, face: 1, pose: SIT },
  { t0: 24.8, t1: 27.4, act: 'sit', x0: 98, face: 1, pose: { ...SIT, uaF: 40, faF: 60, head: -14, lean: -2 } },
  { t0: 27.4, t1: 27.9, act: 'stand', x0: 126, face: 1 },
  { t0: 27.9, t1: 28.75, act: 'walk', x0: 126, x1: BX[1] - 30, face: 1 },
];
for (let k = 1; k <= 5; k++) {
  const t = CUT_T[k], x = BX[k] - 30;
  segs.push({ t0: t - 0.2, t1: t + 0.4, act: 'take', x0: x, face: 1, target: [BX[k], 1248] });
  if (k < 5) segs.push({ t0: t + 0.4, t1: t + 0.7, act: 'walk', x0: x, x1: BX[k + 1] - 30, face: 1 });
}
segs.push({ t0: 32.95, t1: 33.5, act: 'stand', x0: BX[5] - 30, face: -1 }, { t0: 33.5, t1: 99, act: 'admire', x0: BX[5] - 30, face: -1, pose: { head: 16 } });
export const HERO = { H: 172, y: FEET, cap: true, segs };

const C = z => 1440 - 440 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,    cam: [[0, 500, C(1.18), 1.18], [4.4, 500, C(1.24), 1.24]] },
  { id: 'trials', t0: 4.4,  cam: [[4.4, 500, C(1.28), 1.28], [11.0, 505, C(1.33), 1.33]] },
  { id: 'flip',   t0: 11.0, cam: [[11.0, 650, 1250, 1.85], [15.4, 650, 1250, 1.98]] },
  { id: 'months', t0: 15.4, cam: [[15.4, 500, C(1.2), 1.2], [23.6, 500, C(1.26), 1.26]] },
  { id: 'look',   t0: 23.6, cam: [[23.6, 250, C(1.9), 1.9], [27.4, 265, C(2.02), 2.02]] },
  { id: 'cancel', t0: 27.4, cam: [[27.4, 520, C(1.45), 1.45], [33.2, 620, C(1.5), 1.5]] },
  { id: 'end',    t0: 33.2, cam: [[33.2, 560, C(1.3), 1.3], [38, 520, C(1.14), 1.14]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  add(1.0, 'tag', 0.2, 0.4);
  CLICKS.forEach((t, k) => { add(t - 0.05, 'tick', -0.4, 0.4); add(t + 0.6, 'pop', (BX[k] - 540) / 540, 0.18); });
  FLIPS.forEach((t, k) => { add(t, 'tink', (BX[k] - 540) / 540, 0.35, { pitch: 0.6 }); add(t + 0.3, 'coin', 0.2, 0.2, { pitch: 0.8 }); });
  for (let m = 2; m <= 12; m++) { const t = MONTHS[0] + 0.1 + (MONTHS[1] - MONTHS[0] - 0.1) * (m - 1.5) / 11; add(t, 'tick', 0, 0.3); add(t + 0.05, 'coin', 0.2, 0.15, { pitch: 0.7 }); }
  add(24.9, 'tag', 0, 0.4);
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', 0, 0.35);
  for (let k = 1; k <= 5; k++) { add(CUT_T[k] + 0.1, 'snap', (BX[k] - 540) / 540, 0.18); add(CUT_T[k] + 0.25, 'tag', 0, 0.3); }
  add(33.3, 'swell', 0, 0.55, { dur: 2.6 }); add(33.6, 'chime', 0.2, 0.4);
  add(34.2, 'boom', 0, 0.55);
  return E.sort((a, b) => a.t - b.t);
}
