// "The Lighter Bag" (Glow of Wealth, habits versus investing in yourself). Pure data shared by story.js and ../../sfx.mjs.
// Shape: an abstract idea made physical (weight versus value). Every night he walks out of the corner shop with two bags.
// The big cold HABITS bag holds chips, soda, cigarettes and a lottery ticket: $25 a day. The small paper TOOLS bag holds a
// book and a notebook. On the walk home, day 1 to 365, the habits bag swells until it drags on the ground ($9,125 spent)
// while the tools bag stays small and glows (24 books read). At home he sets both on a balance scale marked WEIGHT: the
// habits bag slams it down. The plaque flips to VALUE: the habits bag empties into wrappers (worth $0) and the scale
// swings the other way under the tools bag (skills that pay). Next night he leaves the shop with one small bag.
// (Numbers: $25 x 365 = $9,125; two $15 books a month = 24 books a year.)
import { walkSteps, lerp, ss, clamp, segX, segAt, track } from '../../lib/night.js';
export const FPS = 30, DUR = 38, FEET = 1440, SHOP_DOOR = 250, HOME_DOOR = 1640, LAMPS = [760, 1300];
export const ITEMS1 = [4.9, 5.3, 5.7, 6.1], ITEMS1_BACK = 8.0, ITEMS2 = [10.4, 10.8], ITEMS2_BACK = 12.6;
export const WALK = [14.4, 21.8], DROP = 22.7, FLIP = 26.2, SWING = 26.9, END = 30.4;
export const SCALE = { x: 640, y: 1125, half: 150, str: 95 }, TABLE_Y = 1345;
// one year passes during the walk home
export const dayAt = t => Math.max(1, Math.round(lerp(1, 365, ss(WALK[0] + 0.2, WALK[1] - 0.4, t))));
export const spentAt = t => 25 * dayAt(t);
export const booksAt = t => Math.max(1, Math.round(24 * (dayAt(t) / 365)));
export const swell = t => (t < WALK[0] ? 0 : ss(WALK[0] + 0.2, WALK[1] - 0.4, t));       // habits bag 0..1 bigger
// scale beam angle in degrees (+ = right pan down)
export function beamAt(t) {
  if (t < DROP) return 0;
  const a = -16 * Math.min(1.12, ss(DROP, DROP + 0.3, t) * 1.12) + (t < DROP + 0.6 ? 1.9 * Math.sin((t - DROP - 0.3) * 24) * Math.max(0, 1 - (t - DROP) / 0.6) * ss(DROP + 0.3, DROP + 0.32, t) : 0);
  if (t < SWING) return Math.max(-17.5, a);
  const u = clamp((t - SWING) / 0.9), ov = u < 1 ? Math.sin(u * Math.PI * 1.5) * (1 - u) * 4 : 0;
  return lerp(-16, 16, ss(0, 0.55, u)) + ov;
}

const W1 = 520;                                   // he stops here outside the shop
export const HERO = { H: 170, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.6, act: 'off' },
  { t0: 0.6, t1: 2.3, act: 'walk', x0: SHOP_DOOR, x1: W1, face: 1, bags: 2, pose: { uaF: 30, faF: -8, uaB: -30, faB: 6, lean: 9 } },
  { t0: 2.3, t1: WALK[0], act: 'stand', x0: W1, face: 1, bags: 2, pose: { uaF: 30, faF: -8, uaB: -30, faB: 6, lean: 6, head: 14 } },
  { t0: WALK[0], t1: 17.6, act: 'walk', x0: W1, x1: 1010, face: 1, bags: 2, cut: true, pose: { uaF: 30, faF: -8, uaB: -26, faB: 4, lean: 12, head: 8 } },
  { t0: 17.6, t1: WALK[1], act: 'walk', x0: 1010, x1: 1360, face: 1, bags: 2, pose: { uaF: 28, faF: -8, uaB: -22, faB: 2, lean: 28, head: 18 } },
  { t0: WALK[1], t1: DROP - 0.4, act: 'stand', x0: 300, face: 1, cut: true },
  { t0: DROP - 0.4, t1: DROP + 0.2, act: 'give', x0: 300, face: 1, target: [SCALE.x - SCALE.half, SCALE.y + 60] },
  { t0: DROP + 0.2, t1: FLIP, act: 'slump', x0: 300, face: 1 },
  { t0: FLIP, t1: END, act: 'admire', x0: 300, face: 1, pose: { head: -8 } },
  { t0: END, t1: 31.0, act: 'off' },
  { t0: 31.0, t1: 34.6, act: 'walk', x0: SHOP_DOOR, x1: 600, face: 1, bags: 1, cut: true, pose: { uaF: 18, faF: -6, lean: 2, head: -6 } },
  { t0: 34.6, t1: 99, act: 'proud', x0: 600, face: 1, bags: 1, pose: { uaF: 18, faF: -6 } },
] };

const C = z => 1500 - 440 / z, heroX = t => segX(HERO.segs[segAt(HERO, t)], t);
export const SHOTS = [
  { id: 'open',   t0: 0,        cam: [[0, 420, C(1.45), 1.45], [4.6, 440, C(1.5), 1.5]] },
  { id: 'habits', t0: 4.6,      cam: [[4.6, 500, 1255, 2.2], [9.6, 500, 1255, 2.3]] },
  { id: 'tools',  t0: 9.6,      cam: [[9.6, 545, 1265, 2.3], [14.4, 545, 1265, 2.4]] },
  { id: 'walk',   t0: WALK[0],  cam: track(WALK[0], WALK[1], t => [heroX(t) + 30, C(1.75), 1.75]) },
  { id: 'scale',  t0: WALK[1],  cam: [[WALK[1], 590, 1215, 1.45], [FLIP, 600, 1215, 1.5], [END, 610, 1205, 1.58]] },
  { id: 'end',    t0: END,      cam: [[END, 420, C(1.35), 1.35], [DUR, 450, C(1.42), 1.42]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.35, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  add(0.5, 'door', -0.4, 0.12); add(2.5, 'tag', 0, 0.35);
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', (s.x0 - 540) / 900, 0.24);
  ITEMS1.forEach((t, k) => { add(t, 'whoosh', -0.2, 0.2, { dur: 0.3 }); add(t + 0.15, 'register', -0.2, 0.08); });
  add(ITEMS1_BACK + 0.2, 'tag', 0, 0.35);
  ITEMS2.forEach(t => { add(t, 'whoosh', 0.2, 0.2, { dur: 0.3 }); add(t + 0.15, 'tink', 0.2, 0.14); });
  add(ITEMS2_BACK + 0.2, 'tag', 0, 0.35);
  for (let k = 0; k < 8; k++) add(WALK[0] + 0.6 + k * 0.85, 'tick', 0, 0.25);
  add(DROP + 0.25, 'thud', -0.3, 0.3);
  add(FLIP, 'switch', 0, 0.35); add(FLIP + 0.3, 'fizz', -0.3, 0.12);
  add(SWING + 0.4, 'thud', 0.3, 0.2); add(SWING + 0.5, 'swell', 0.2, 0.3, { dur: 2.6 }); add(SWING + 0.7, 'chime', 0.2, 0.25);
  add(30.5, 'door', -0.4, 0.12); add(31.2, 'boom', 0, 0.16);
  return E.sort((a, b) => a.t - b.t);
}
