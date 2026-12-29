// "The Locked Box" (Glow of Wealth, family saving). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a system being built. One family room at night: a sideboard under a FAMILY TRIP poster ($2,000, with a progress
// bar). Payday: DAD, MOM and the KID each drop money in an open bowl (+$120, +$70, +$10 = $200). But the bowl is open:
// that night each one comes back and takes a little (TAKEOUT -$80, SHOES -$70, GAME -$50). SAVED $0, the poster stays
// dark. The turn: Dad puts a steel cash box with a slot and a padlock on the sideboard and locks it (gold): money goes in,
// nothing comes out. Next payday they all drop in again; that night the kid tugs the lock (GAME $50?), it holds, he looks
// up at the poster and drops his $10 in instead. Month 1 to 10 the box fills ($200 a month) and the poster bar climbs to
// $2,000. Dad unlocks it, gold light, and the family stands on a beach at sunset: TRIP PAID.
// Closing: LOCK IT. LET IT ADD UP.
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 35, FEET = 1440;
export const DOOR = 120, LAMP = [290, 800], WIN = [840, 860, 130, 190];
export const SIDE = { x0: 410, x1: 670, top: 1290 };
export const POSTER = { x: 450, y: 880, w: 180, h: 170 };
export const BOX = [540, SIDE.top];
export const GOAL = 2000;
export const HOME = { dad: 245, kid: 335, mom: 830 };
export const SPOT = { dad: 455, kid: 492, mom: 622 };
export const NIGHT1 = 6.0, EMPTY = 9.9, TURN = 11.4, BOX_IN = 12.15, LOCK = 12.6, ADDS2 = 15.2;
export const TEMPT = 18.0, TUG = [18.65, 19.55], KID_DROP = 20.7, MONTHS = [21.6, 26.4], OPEN = 26.6, UNLOCK = 27.25, LID = 27.5;
export const BEACH = 28.8, END = 31.2;
// money moves: bowl (before the box) and box
export const BOWL_IN = [{ k: 'dad', t: 2.85, v: 120 }, { k: 'mom', t: 3.75, v: 70 }, { k: 'kid', t: 4.8, v: 10 }];
export const BOWL_OUT = [{ k: 'dad', t: 7.0, v: 80, what: 'TAKEOUT' }, { k: 'mom', t: 7.9, v: 70, what: 'SHOES' }, { k: 'kid', t: 8.95, v: 50, what: 'GAME' }];
export const BOX_INS = [{ k: 'dad', t: 16.15, v: 120 }, { k: 'mom', t: 17.05, v: 70 }, { k: 'kid', t: KID_DROP, v: 10 }];
export const COINS = Array.from({ length: 18 }, (_, k) => +(MONTHS[0] + 0.25 + k * 0.25).toFixed(2));

export const money = n => '$' + n.toLocaleString('en-US');
export function bowlAt(t) { let s = 0; for (const e of BOWL_IN) if (t >= e.t) s += e.v; for (const e of BOWL_OUT) if (t >= e.t) s -= e.v; return Math.max(0, s); }
export const monthAt = t => Math.round(lerp(1, 10, ss(MONTHS[0] + 0.1, MONTHS[1], t)));
export function savedAt(t) { if (t >= MONTHS[0]) return 200 * monthAt(t); let s = 0; for (const e of BOX_INS) if (t >= e.t) s += e.v; return s; }

// one trip to the sideboard and back: walk in, act for `hold` seconds, walk home
function trip(home, spot, t0, act, target, hold = 0.6, walk = 0.5) {
  const f = spot > home ? 1 : -1;
  return [
    { t0, t1: t0 + walk, act: 'walk', x0: home, x1: spot, face: f },
    { t0: t0 + walk, t1: t0 + walk + hold, act, x0: spot, face: f, target },
    { t0: t0 + walk + hold, t1: t0 + 2 * walk + hold, act: 'walk', x0: spot, x1: home, face: -f },
  ];
}
const TGT = { dad: [530, 1268], mom: [552, 1270], kid: [534, 1282] };
const idle = (x, f, t0, t1, act = 'stand', extra = {}) => ({ t0, t1, act, x0: x, face: f, ...extra });

export const DAD = { H: 250, y: FEET, cap: true, segs: [
  idle(HOME.dad, 1, 0, 2.0),
  ...trip(HOME.dad, SPOT.dad, 2.0, 'give', TGT.dad, 0.6, 0.55),
  idle(HOME.dad, 1, 3.7, 6.2),
  ...trip(HOME.dad, SPOT.dad, 6.2, 'take', TGT.dad, 0.55, 0.55),
  idle(HOME.dad, 1, 7.85, TURN, 'slump'),
  { t0: TURN, t1: 11.95, act: 'walk', x0: HOME.dad, x1: SPOT.dad, face: 1, carry: true },
  idle(SPOT.dad, 1, 11.95, 12.4, 'give', { target: [532, 1262] }),
  idle(SPOT.dad, 1, 12.4, 12.95, 'take', { target: [545, 1312] }),
  idle(SPOT.dad, 1, 12.95, ADDS2, 'proud'),
  idle(HOME.dad, 1, ADDS2, 15.3, 'stand', { cut: true }),
  ...trip(HOME.dad, SPOT.dad, 15.3, 'give', TGT.dad, 0.6, 0.55),
  idle(HOME.dad, 1, 17.0, TEMPT),
  { t0: TEMPT, t1: MONTHS[0], act: 'off' },
  idle(HOME.dad, 1, MONTHS[0], OPEN, 'proud', { cut: true }),
  idle(SPOT.dad, 1, OPEN, 27.1, 'stand', { cut: true }),
  idle(SPOT.dad, 1, 27.1, 27.6, 'take', { target: [545, 1312] }),
  idle(SPOT.dad, 1, 27.6, BEACH, 'admire'),
  idle(2925, 1, BEACH, DUR, 'proud', { cut: true }),
] };
export const MOM = { H: 236, y: FEET, cap: false, segs: [
  idle(HOME.mom, -1, 0, 3.0),
  ...trip(HOME.mom, SPOT.mom, 3.0, 'give', TGT.mom, 0.6, 0.45),
  idle(HOME.mom, -1, 4.5, 7.2),
  ...trip(HOME.mom, SPOT.mom, 7.2, 'take', TGT.mom, 0.55, 0.45),
  idle(HOME.mom, -1, 8.65, TURN, 'slump'),
  idle(HOME.mom, -1, TURN, ADDS2, 'look'),
  idle(HOME.mom, -1, ADDS2, 16.3, 'stand', { cut: true }),
  ...trip(HOME.mom, SPOT.mom, 16.3, 'give', TGT.mom, 0.6, 0.45),
  idle(HOME.mom, -1, 17.8, TEMPT),
  { t0: TEMPT, t1: MONTHS[0], act: 'off' },
  idle(HOME.mom, -1, MONTHS[0], OPEN, 'proud', { cut: true }),
  idle(680, -1, OPEN, BEACH, 'admire', { cut: true }),
  idle(3085, 1, BEACH, DUR, 'proud', { cut: true }),
] };
export const KID = { H: 150, y: FEET, cap: false, segs: [
  idle(HOME.kid, 1, 0, 4.0),
  ...trip(HOME.kid, SPOT.kid, 4.0, 'give', TGT.kid, 0.6, 0.5),
  idle(HOME.kid, 1, 5.6, 8.2),
  ...trip(HOME.kid, SPOT.kid, 8.2, 'take', TGT.kid, 0.55, 0.5),
  idle(HOME.kid, 1, 9.75, ADDS2, 'slump'),
  idle(HOME.kid, 1, ADDS2, TEMPT, 'stand', { cut: true }),
  { t0: TEMPT, t1: 18.55, act: 'walk', x0: HOME.kid, x1: SPOT.kid, face: 1, cut: true },
  idle(SPOT.kid, 1, 18.55, TUG[1] + 0.05, 'take', { target: [545, 1316] }),
  idle(SPOT.kid, 1, TUG[1] + 0.05, 20.35, 'look', { pose: { head: -18, lean: -6 } }),
  idle(SPOT.kid, 1, 20.35, 21.0, 'give', { target: TGT.kid }),
  { t0: 21.0, t1: 21.45, act: 'walk', x0: SPOT.kid, x1: HOME.kid, face: -1 },
  idle(HOME.kid, 1, 21.45, MONTHS[0]),
  idle(HOME.kid, 1, MONTHS[0], OPEN, 'stand', { cut: true }),
  idle(400, 1, OPEN, LID, 'stand', { cut: true }),
  idle(400, 1, LID, BEACH, 'cheer2'),
  idle(3005, 1, BEACH, DUR, 'cheer', { cut: true }),
] };
export const FAMILY = { dad: DAD, mom: MOM, kid: KID };

const C = z => FEET + 60 - 600 / z;
export const SHOTS = [
  { id: 'open',   t0: 0,         cam: [[0, 540, C(1.0), 1.0], [NIGHT1, 540, C(1.05), 1.05]] },
  { id: 'night1', t0: NIGHT1,    cam: [[NIGHT1, 540, C(1.1), 1.1], [EMPTY, 540, C(1.15), 1.15]] },
  { id: 'empty',  t0: EMPTY,     cam: [[EMPTY, 540, 1120, 2.0], [TURN, 540, 1125, 2.1]] },
  { id: 'box',    t0: TURN,      cam: [[TURN, 515, C(1.6), 1.6], [ADDS2, 525, C(1.7), 1.7]] },
  { id: 'adds',   t0: ADDS2,     cam: [[ADDS2, 540, C(1.05), 1.05], [TEMPT, 540, C(1.09), 1.09]] },
  { id: 'tempt',  t0: TEMPT,     cam: [[TEMPT, 515, C(1.75), 1.75], [MONTHS[0], 520, C(1.85), 1.85]] },
  { id: 'months', t0: MONTHS[0], cam: [[MONTHS[0], 540, C(1.0), 1.0], [OPEN, 540, C(1.06), 1.06]] },
  { id: 'open2',  t0: OPEN,      cam: [[OPEN, 530, C(1.65), 1.65], [BEACH, 535, C(1.8), 1.8]] },
  { id: 'beach',  t0: BEACH,     cam: [[BEACH, 3010, C(1.15), 1.15], [DUR, 3010, C(1.25), 1.25]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.3, { dur: BEACH });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.28, { dur: 0.45 });
  for (const c of Object.values(FAMILY)) for (const s of c.segs) if (s.act === 'walk') for (const t of walkSteps(c, s)) add(t, 'step', (s.x0 - 540) / 700, c.H < 200 ? 0.2 : 0.28);
  for (const e of BOWL_IN) add(e.t, 'clink', 0, 0.14);
  for (const e of BOWL_OUT) { add(e.t, 'brush', 0, 0.12, { dur: 0.25 }); add(e.t + 0.3, 'tag', 0, 0.15); }
  add(BOX_IN, 'thud', 0, 0.18);
  add(LOCK, 'clink', 0, 0.2); add(LOCK + 0.05, 'swell', 0, 0.16, { dur: 2 });
  BOX_INS.forEach((e, i) => add(e.t, 'coin', 0, 0.14, { pitch: 1 + i * 0.05 }));
  for (const t of [18.8, 19.1, 19.4]) add(t, 'clink', 0, 0.1, { pitch: 0.8 });
  COINS.forEach((t, k) => add(t, 'coin', 0, 0.1, { pitch: 1 + k * 0.02 }));
  add(UNLOCK, 'clink', 0, 0.16); add(LID, 'chime', 0, 0.14);
  add(BEACH, 'swell', 0, 0.16, { dur: 3 });
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
