// "The Weight" (Glow of Wealth #10, priorities). Pure data shared by story.js and ../../sfx.mjs.
// A man crawls along a night street under a tower of business models (CRYPTO, DROPSHIPPING, AMAZON FBA...) while people
// who each carry ONE model walk past him to the GOAL. He sinks to his knees, gets an idea (light bulb), drops every box
// but one (YOUTUBE), straightens up, walks to the goal and breaks the tape. Gains pop up. Closing: YOU CAN'T MOVE FORWARD CARRYING EVERYTHING.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 42, FEET = 1440, GOAL_X = 1500, TAPE_T = 29.0, IDEA = 15.6;
export const LABELS = ['YOUTUBE', 'DROPSHIPPING', 'CRYPTO', 'AMAZON FBA', 'COACHING', 'REAL ESTATE'];   // bottom to top; the bottom one is kept
export const BW = 146, BH = 42;
// drop order: top box first; box 0 is never dropped
export const BOXES = LABELS.map((label, k) => ({ k, label, t: k === 0 ? 999 : 17.4 + (LABELS.length - 1 - k) * 0.85, slot: [[355, 2], [290, 1], [420, 1], [225, 0], [355, 0], [485, 0]][k] }));   // landing spot [x, row]: first dropped goes to the bottom row
export const GAINS = [[30.6, '+ 1M SUBSCRIBERS'], [31.5, '+ $10K / MONTH'], [32.4, '+ FREEDOM']];

export const HERO = { H: 172, y: FEET, segs: [
  { t0: 0, t1: 3.5, act: 'walk', x0: 360, x1: 420, face: 1 },
  { t0: 3.5, t1: 9.0, act: 'walk', x0: 420, x1: 510, face: 1 },
  { t0: 9.0, t1: 12.6, act: 'walk', x0: 510, x1: 560, face: 1 },
  { t0: 12.6, t1: 15.4, act: 'kneel', x0: 560, face: 1 },
  { t0: 15.4, t1: 17.2, act: 'stand', x0: 560, face: 1, pose: { head: -14 } },
  { t0: 17.2, t1: 22.6, act: 'stand', x0: 560, face: 1 },
  { t0: 22.6, t1: 23.0, act: 'stand', x0: 560, face: 1, pose: { head: -6 } },
  { t0: 23.0, t1: 30.0, act: 'walk', x0: 560, x1: 1660, face: 1 },
  { t0: 30.0, t1: 99, act: 'cheer2', x0: 1660, face: 1 },
] };
const walker = (t0, t1, x0, x1, H, label, k) => ({ H, y: FEET, box: { k, label }, segs: [{ t0: 0, t1: t0, act: 'off', x0 }, { t0, t1, act: 'walk', x0, x1, face: 1 }, { t0: t1, t1: 99, act: 'off', x0: x1 }] });
export const WALKERS = [walker(3.6, 9.4, 150, 2300, 168, 'AGENCY', 2), walker(4.6, 10.6, 120, 2300, 176, 'E-COMMERCE', 4), walker(9.4, 12.8, 150, 1250, 170, 'FREELANCE', 1)];

export const SHOTS = [
  { id: 'open',  t0: 0,    cam: [[0, 400, 1255, 1.75], [3.5, 410, 1258, 1.8]] },
  { id: 'wide',  t0: 3.5,  cam: [[3.5, 950, 1180, 0.78], [9.0, 950, 1180, 0.82]] },
  { id: 'knees', t0: 9.0,  cam: [[9.0, 560, 1250, 1.55], [17.2, 570, 1265, 1.7]] },
  { id: 'drop',  t0: 17.2, cam: [[17.2, 500, 1225, 1.25], [23.0, 480, 1230, 1.3]] },
  { id: 'run',   t0: 23.0, cam: [[23.0, 700, 1240, 1.15], [30.0, 1560, 1240, 1.15]] },
  { id: 'gain',  t0: 30.0, cam: [[30.0, 1650, 1225, 1.45], [36.0, 1655, 1220, 1.52]] },
  { id: 'end',   t0: 36.0, cam: [[36.0, 920, 1180, 0.7], [42.0, 925, 1175, 0.73]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.3, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', 0, s.t0 < 20 ? 0.55 : 0.4);
  for (const w of WALKERS) for (const s of w.segs) if (s.act === 'walk') for (const t of walkSteps(w, s)) add(t, 'step', 0.3, 0.22);
  add(12.9, 'thud', 0, 0.7);
  add(13.2, 'tag', 0, 0.4);
  add(IDEA, 'ping', 0, 0.6, { hi: 1 });
  for (const b of BOXES) if (b.t < DUR) { add(b.t, 'whoosh', -0.2, 0.25, { dur: 0.3 }); add(b.t + 0.42, 'thud', -0.3, 0.6); }
  add(15.9, 'tag', 0, 0.4); add(17.3, 'tag', 0, 0.4);
  add(TAPE_T, 'snap', 0, 0.7); add(TAPE_T + 0.05, 'swell', 0, 0.8, { dur: 3 }); add(TAPE_T + 0.3, 'cheer', 0, 0.5, { dur: 2.2 });
  for (const [t] of GAINS) add(t, 'chime', 0, 0.5);
  add(36.2, 'boom', 0, 0.7);
  return E.sort((a, b) => a.t - b.t);
}
