// "Money in the Fridge" (Glow of Wealth, food waste and takeout). Pure data shared by story.js and ../../sfx.mjs.
// Shape: an abstract idea made physical (food you don't eat is money you throw away). One kitchen at night: a glass-door
// fridge on the left with a SAVINGS jar on top, a pedal bin, a counter with a stove, the front door on the right.
// He fills the fridge with $120 of groceries. But every night he orders a $25 takeout bag instead; the bags pile up on the
// counter while the food in the fridge goes green one item at a time. Sunday: all eight items go into the bin, -$15 each
// ($120 wasted). Every week the same: $295, week 1 to 10 = $2,950. Then he pins a meal plan to the fridge, buys $90 of
// food and cooks it at the stove, night by night; no bags come. He saves $205 a week; week 1 to 12 the jar fills: $2,460.
// (Numbers: groceries $120 + takeout 7 x $25 = $175 -> $295 a week. Planned week: $90 of groceries, cooked at home ->
// $295 - $90 = $205 saved a week; 12 weeks = $2,460.)
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 42, FEET = 1440;
export const FRIDGE = { x0: 220, x1: 400, y0: 1150 }, JAR = { x: 312, y: 1150 }, BIN = { x: 560, y: FEET }, DOOR = 1010;
export const COUNTER = { x0: 630, x1: 905, y: 1300 }, STOVE = 845, LAMP = [640, 1000];
// fridge slots: 4 shelves x 2 (bottom y of each shelf), item kinds in slot order
export const SHELF = [1228, 1290, 1352, 1414], SLOTX = [268, 352];
export const KINDS = ['milk', 'apples', 'cheese', 'bread', 'chicken', 'eggs', 'carrots', 'juice'];
export const slot = k => [SLOTX[k % 2], SHELF[Math.floor(k / 2)]];
export const FILL = KINDS.map((_, k) => +(2.3 + k * 0.22).toFixed(2));          // groceries pop into the fridge
export const NIGHTS = [5.6, 6.95, 8.3, 9.55, 10.8, 12.05, 13.3];                  // a takeout bag arrives each night
export const SPOIL = KINDS.map((_, k) => +(6.2 + k * 1.0).toFixed(2));           // item k turns green from here
export const DUMP = KINDS.map((_, k) => +(16.3 + k * 0.36).toFixed(2));          // Sunday: item k into the bin
export const WEEKS = [21.9, 25.6];                                                // week 1 -> 10 montage
export const PLAN = 26.9, RESTOCK = [28.0, 28.3, 28.6, 28.9, 29.2], COOK = [30.9, 31.6, 32.3, 33.0, 33.7];
export const SAVE = 34.5, GROW = [36.2, 38.4], END = 38.6;
export const nightAt = t => NIGHTS.filter(n => t >= n).length;
export const spoil = (k, t) => (t < SPOIL[k] ? 0 : ss(SPOIL[k], SPOIL[k] + 1.2, t));
export const wastedAt = t => 15 * DUMP.filter(d => t >= d + 0.35).length;
export const weekAt = t => Math.max(1, Math.min(10, 1 + Math.floor(9.999 * ss(WEEKS[0] + 0.1, WEEKS[1], t))));
export const week2At = t => Math.max(1, Math.min(12, 1 + Math.floor(11.999 * ss(GROW[0] + 0.1, GROW[1], t))));
export const savedAt = t => (t < SAVE + 0.6 ? 0 : t < GROW[0] ? 205 : 205 * week2At(t));

const PH = { uaF: 28, faF: 100, head: 24, lean: 9 };
export const HERO = { H: 250, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 2.0, act: 'walk', x0: 980, x1: 470, face: -1, carry: true },
  { t0: 2.0, t1: 4.0, act: 'reach', x0: 470, face: -1, target: [330, 1290] },
  { t0: 4.0, t1: 4.6, act: 'admire', x0: 470, face: -1 },
  { t0: 4.6, t1: 15.6, act: 'stand', x0: 930, face: -1, cut: true, pose: PH },
  { t0: 15.6, t1: 16.1, act: 'stand', x0: 470, face: -1, cut: true },
  { t0: 16.1, t1: 19.3, act: 'reach', x0: 470, face: -1, target: [330, 1310] },
  { t0: 19.3, t1: 21.8, act: 'slump', x0: 470, face: -1 },
  { t0: 21.8, t1: 25.8, act: 'slump', x0: 930, face: -1, cut: true },
  { t0: 25.8, t1: PLAN - 0.3, act: 'stand', x0: 470, face: -1, cut: true },
  { t0: PLAN - 0.3, t1: PLAN + 0.4, act: 'reach', x0: 470, face: -1, target: [330, 1210] },
  { t0: PLAN + 0.4, t1: 27.8, act: 'admire', x0: 470, face: -1 },
  { t0: 27.8, t1: 29.6, act: 'reach', x0: 470, face: -1, target: [330, 1300] },
  { t0: 29.6, t1: 30.4, act: 'proud', x0: 470, face: -1 },
  { t0: 30.4, t1: SAVE, act: 'paint', x0: 745, face: 1, cut: true },
  { t0: SAVE, t1: 36.0, act: 'proud', x0: 745, face: -1 },
  { t0: 36.0, t1: 99, act: 'proud', x0: 520, face: -1, cut: true },
] };

const C = z => 1440 - 540 / z;            // floor sits near screen y 1500
export const SHOTS = [
  { id: 'shop',   t0: 0,     cam: [[0, 600, C(1.2), 1.2], [1.9, 470, C(1.55), 1.55], [4.6, 430, C(1.65), 1.65]] },
  { id: 'nights', t0: 4.6,   cam: [[4.6, 620, C(1.15), 1.15], [15.6, 620, C(1.2), 1.2]] },
  { id: 'bin',    t0: 15.6,  cam: [[15.6, 400, C(1.75), 1.75], [21.8, 410, C(1.85), 1.85]] },
  { id: 'weeks',  t0: 21.8,  cam: [[21.8, 620, C(1.15), 1.15], [25.8, 620, C(1.12), 1.12]] },
  { id: 'plan',   t0: 25.8,  cam: [[25.8, 380, C(1.8), 1.8], [30.4, 390, C(1.85), 1.85]] },
  { id: 'cook',   t0: 30.4,  cam: [[30.4, 600, C(1.4), 1.4], [36.0, 610, C(1.45), 1.45]] },
  { id: 'end',    t0: 36.0,  cam: [[36.0, 620, C(1.15), 1.15], [DUR, 620, C(1.1), 1.1]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.4, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  add(0.15, 'door', 0.6, 0.18);
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', (s.x0 - 540) / 700, 0.32);
  FILL.forEach((t, k) => add(t, 'cup', -0.3, 0.22, {}));
  add(FILL[7] + 0.4, 'tag', 0, 0.3);
  NIGHTS.forEach((t, k) => { add(t - 0.25, 'ping', 0.6, 0.09, { hi: k % 2 }); add(t + 0.42, 'thud', 0.2, 0.2); add(t + 0.1, 'tick', 0, 0.22); });
  SPOIL.forEach(t => add(t + 0.3, 'fizz', -0.4, 0.07));
  DUMP.forEach((t, k) => { add(t + 0.3, 'thud', 0.1, 0.22); add(t + 0.35, 'tag', 0.1, 0.18); });
  add(19.4, 'boom', 0, 0.18);
  for (let k = 0; k < 9; k++) add(WEEKS[0] + 0.1 + k * (WEEKS[1] - WEEKS[0]) / 9.5, 'tick', 0, 0.3);
  add(PLAN, 'thud', -0.2, 0.16); add(PLAN + 0.1, 'scribble', -0.2, 0.1, { dur: 0.6 });
  RESTOCK.forEach(t => add(t, 'cup', -0.3, 0.22));
  add(RESTOCK[4] + 0.4, 'tag', 0, 0.3);
  COOK.forEach((t, k) => { add(t + 0.45, 'crackle', 0.3, 0.3); add(t + 0.5, 'tick', 0, 0.25); });
  for (let k = 0; k < 8; k++) add(SAVE + k * 0.08, 'coin', -0.3, 0.24, { pitch: 1 + k * 0.03 });
  add(SAVE + 0.7, 'chime', 0, 0.25); add(SAVE + 0.5, 'swell', 0, 0.3, { dur: 2.4 });
  for (let k = 0; k < 11; k++) { add(GROW[0] + 0.1 + k * (GROW[1] - GROW[0]) / 11.5, 'coin', -0.3, 0.2, { pitch: 1 + k * 0.025 }); }
  add(END + 0.3, 'boom', 0, 0.22);
  return E.sort((a, b) => a.t - b.t);
}
