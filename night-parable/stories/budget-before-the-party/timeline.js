// "Budget Before the Party" (Glow of Wealth, spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: an abstract idea made physical. The budget is something you can see: in year 1 there is none, and every
// purchase pulls a longer receipt out of his card until it runs across the whole floor; in year 2 it is a glass PARTY jar
// with $300 in it, and every purchase takes coins out of the jar you can watch go down.
// Year 1: his birthday, three friends come in, and as the party gets louder he keeps tapping the card: PIZZA $80, CAKE
// $120, DRINKS $150, SPEAKER $90, BALLOONS $60, ANOTHER ROUND $250: CARD $750. Next morning the room is cold, the receipt
// lies across the floor and a CARD BILL $750 slides under the door. Year 2: before anyone comes he puts $300 into the
// PARTY jar (the turn). Same friends, same cheering: PIZZA $80, CAKE $60, DRINKS $100, PLAYLIST $0; a friend wants
// ANOTHER ROUND $250, he looks at the jar ($60) and they play cards instead. Next morning: $60 left, no bill.
// Closing: SET THE BUDGET BEFORE THE PARTY.
import { walkSteps, lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 36, FEET = 1440, H = 220;
export const DOOR = 200, TABLE = { x0: 380, x1: 720, y: 1300 }, WIN = [830, 900, 190, 210], HERO_X = 290;
export const JAR = [420, TABLE.y];
export const ITEM_X = { pizza: 470, cake: 560, drinks: 650, speaker: 985, balloons: 715, round: 520, playlist: 470, cards: 610 };
export const BUY1 = [{ k: 'pizza', t: 3.4, cost: 80 }, { k: 'cake', t: 4.6, cost: 120 }, { k: 'drinks', t: 5.8, cost: 150 }, { k: 'speaker', t: 7.0, cost: 90 }, { k: 'balloons', t: 8.2, cost: 60 }, { k: 'round', t: 9.4, cost: 250 }];
export const MORNING1 = 11.0, ENV = [11.7, 12.3], PICK = 12.6, Y2 = 15.8, TURN = 16.8, ARRIVE2 = 18.4;
export const BUY2 = [{ k: 'pizza', t: 20.4, cost: 80 }, { k: 'cake', t: 21.6, cost: 60 }, { k: 'drinks', t: 22.8, cost: 100 }, { k: 'playlist', t: 24.0, cost: 0 }];
export const ASK = 25.2, LOOK = 25.9, CARDS = 26.6, MORNING2 = 28.6, END = 31.6;
export const BUDGET = 300;
export const LABEL = { pizza: 'PIZZA', cake: 'CAKE', drinks: 'DRINKS', speaker: 'SPEAKER', balloons: 'BALLOONS', round: 'ANOTHER ROUND', playlist: 'PLAYLIST' };
export const money = n => '$' + n.toLocaleString('en-US');
export const cardAt = t => BUY1.reduce((s, b) => s + (t >= b.t + 0.15 ? b.cost : 0), 0);
export const jarAt = t => (t < TURN ? 0 : t < TURN + 0.8 ? Math.round(BUDGET * ss(TURN, TURN + 0.8, t) / 10) * 10 : BUDGET - BUY2.reduce((s, b) => s + (t >= b.t + 0.45 ? b.cost : 0), 0));
export const year2 = t => t >= Y2;
export const morning = t => (t >= MORNING1 && t < Y2) || t >= MORNING2;

const GX = [750, 845, 935];
const guest = (i, tIn, h) => ({ H: h, y: FEET, cap: false, segs: [
  { t0: 0, t1: 0.4 + i * 0.4, act: 'off' },
  { t0: 0.4 + i * 0.4, t1: 2.0 + i * 0.4, act: 'walk', x0: DOOR, x1: GX[i], face: 1 },
  { t0: 2.0 + i * 0.4, t1: 4.0, act: 'stand', x0: GX[i], face: -1, ph: i },
  { t0: 4.0 + i * 0.15, t1: MORNING1, act: 'cheer', x0: GX[i], face: -1, ph: i * 2 },
  { t0: MORNING1, t1: ARRIVE2 + i * 0.35, act: 'off' },
  { t0: ARRIVE2 + i * 0.35, t1: ARRIVE2 + 1.5 + i * 0.35, act: 'walk', x0: DOOR, x1: GX[i], face: 1 },
  { t0: ARRIVE2 + 1.5 + i * 0.35, t1: 21.0, act: 'stand', x0: GX[i], face: -1, ph: i },
  ...(i === 0 ? [
    { t0: 21.0, t1: ASK, act: 'cheer', x0: GX[i], face: -1, ph: 1 },
    { t0: ASK, t1: CARDS, act: 'point', x0: GX[i], face: -1 },
    { t0: CARDS, t1: MORNING2, act: 'cheer', x0: GX[i], face: -1, ph: 1 }]
  : [{ t0: 21.0 + i * 0.1, t1: MORNING2, act: 'cheer', x0: GX[i], face: -1, ph: i * 2 }]),
  { t0: MORNING2, t1: 99, act: 'off' },
] });
export const GUESTS = [guest(0, 0, H * 0.98), guest(1, 0, H * 1.04), guest(2, 0, H * 0.94)];

const tap = b => [{ t0: b.t - 0.35, t1: b.t + 0.35, act: 'reach', x0: HERO_X, face: 1, target: [ITEM_X[b.k] > 900 ? 600 : ITEM_X[b.k], 1180] }];
export const HERO = { H, y: FEET, cap: true, segs: [
  { t0: 0, t1: BUY1[0].t - 0.35, act: 'stand', x0: HERO_X, face: 1 },
  ...BUY1.flatMap((b, i) => [...tap(b), { t0: b.t + 0.35, t1: (BUY1[i + 1]?.t ?? MORNING1 + 0.35) - 0.35, act: i >= 2 ? 'cheer' : 'stand', x0: HERO_X, face: 1, ph: 0.5 }]),
  { t0: MORNING1, t1: PICK - 0.2, act: 'sit', x0: HERO_X, face: 1, cut: true, pose: { lean: 18, head: 26, uaF: 10, faF: 30, uaB: 8, faB: 30, sit: 0.2 } },
  { t0: PICK - 0.2, t1: PICK + 0.5, act: 'pick', x0: HERO_X - 20, face: -1 },
  { t0: PICK + 0.5, t1: Y2, act: 'hold', x0: HERO_X - 20, face: -1 },
  { t0: Y2, t1: TURN - 0.3, act: 'stand', x0: HERO_X, face: 1, cut: true },
  { t0: TURN - 0.3, t1: TURN + 0.9, act: 'give', x0: HERO_X, face: 1, target: [JAR[0], JAR[1] - 60] },
  { t0: TURN + 0.9, t1: ARRIVE2, act: 'proud', x0: HERO_X, face: 1 },
  { t0: ARRIVE2, t1: 21.0, act: 'stand', x0: HERO_X, face: 1 },
  { t0: 21.0, t1: ASK, act: 'cheer', x0: HERO_X, face: 1, ph: 0.5 },
  { t0: ASK, t1: LOOK, act: 'look', x0: HERO_X, face: 1 },
  { t0: LOOK, t1: CARDS - 0.1, act: 'take', x0: HERO_X, face: 1, target: [JAR[0], JAR[1] - 40] },
  { t0: CARDS - 0.1, t1: CARDS + 0.5, act: 'give', x0: HERO_X, face: 1, target: [ITEM_X.cards, 1290] },
  { t0: CARDS + 0.5, t1: MORNING2, act: 'cheer', x0: HERO_X, face: 1, ph: 0.5 },
  { t0: MORNING2, t1: 99, act: 'proud', x0: HERO_X + 20, face: 1, cut: true },
] };

const C = z => FEET + 40 - 560 / z;
export const SHOTS = [
  { id: 'party1', t0: 0,        cam: [[0, 580, C(1.2), 1.2], [MORNING1, 580, C(1.26), 1.26]] },
  { id: 'morn1',  t0: MORNING1, cam: [[MORNING1, 420, C(1.35), 1.35], [Y2, 410, C(1.45), 1.45]] },
  { id: 'budget', t0: Y2,       cam: [[Y2, 400, 1060, 1.6], [ARRIVE2, 410, 1070, 1.7]] },
  { id: 'party2', t0: ARRIVE2,  cam: [[ARRIVE2, 580, C(1.2), 1.2], [MORNING2, 580, C(1.26), 1.26]] },
  { id: 'morn2',  t0: MORNING2, cam: [[MORNING2, 470, C(1.3), 1.3], [END, 480, C(1.36), 1.36], [DUR, 540, C(1.05), 1.05]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  add(0.2, 'cafe', 0, 0.12, { dur: MORNING1 - 0.4 }); add(ARRIVE2, 'cafe', 0, 0.12, { dur: MORNING2 - ARRIVE2 - 0.2 });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.25, { dur: 0.45 });
  for (const c of [HERO, ...GUESTS]) for (const s of c.segs) if (s.act === 'walk') walkSteps(c, s).forEach((t, i) => { if (i % 2 === 0) add(t, 'step', (s.x0 - 540) / 700, 0.2); });
  add(0.4, 'door', -0.6, 0.15); add(ARRIVE2, 'door', -0.6, 0.15);
  BUY1.forEach((b, i) => { add(b.t, 'register', -0.2, 0.12); add(b.t + 0.1, 'unroll', -0.3, 0.1); });
  add(ENV[0], 'brush', -0.6, 0.15); add(ENV[1], 'thud', -0.6, 0.12);
  add(TURN, 'swell', -0.2, 0.18, { dur: 2 }); for (let k = 0; k < 6; k++) add(TURN + k * 0.12, 'coin', -0.2, 0.1, { pitch: 1 + k * 0.05 });
  BUY2.forEach(b => add(b.t, 'coin', -0.2, 0.12));
  add(ASK, 'tag', 0.3, 0.14); add(CARDS, 'tag', 0, 0.14);
  add(MORNING2 + 0.6, 'chime', 0, 0.12);
  add(END + 0.2, 'boom', 0, 0.12);
  return E.sort((a, b) => a.t - b.t);
}
