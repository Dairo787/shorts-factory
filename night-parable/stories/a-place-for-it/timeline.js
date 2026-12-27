// "A Place for It" (Glow of Wealth, systems). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a system being built. One room at night: front door, bare wall, couch. He comes home and drops everything
// anywhere: keys fly under the couch, the phone lands on the cushion, a bill slides onto the floor. Next morning the
// mess sends its bills: PHONE DEAD (no alarm, TAXI -$30), KEYS? (NEW LOCK -$120), the lost bill goes LATE (FEE -$35):
// MESS -$185 this month. The turn: he hammers one shelf onto the wall by the door (gold). Piece by piece: KEY HOOK,
// CHARGER, BILL TRAY, CALENDAR. Every night each thing goes to its spot, every morning he takes them and leaves on time.
// Month 1 to 12: the $185 a month he no longer loses drops into a jar on the shelf: SAVED $2,220 (12 x $185).
// Closing: GIVE IT A PLACE. STOP PAYING FOR MESS.
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 36, FEET = 1440;
export const DOOR = 170, LAMP = [600, 800], WIN = [770, 880, 200, 190];
export const COUCH = { x0: 720, x1: 1010, seat: 1330 };
export const SHELF = { x0: 285, x1: 545, y: 1078 };
// where things land in the mess, and their spots in the system
export const MESS = { keys: [800, 1432], phone: [930, 1322], bill: [640, 1436] };
export const SPOT = { keys: [322, 1150], phone: [365, 1070], bill: [445, 1070] };
export const JAR = [515, SHELF.y];
export const THROW = { keys: 1.9, phone: 2.5, bill: 3.1 };          // flight 0.6 s from his hand to the mess
export const MORNING = 4.4, HITS = { phone: 5.0, keys: 7.0, bill: 9.0 }, COSTS = { phone: 30, keys: 120, bill: 35 };
export const MESS_SHOT = 10.6, TURN = 12.6, HAMMER = [12.6, 12.95, 13.3];
export const PIECES = [{ k: 'hook', t: 14.6, label: 'KEY HOOK' }, { k: 'charger', t: 16.2, label: 'CHARGER' }, { k: 'tray', t: 17.8, label: 'BILL TRAY' }, { k: 'calendar', t: 19.4, label: 'CALENDAR' }];
export const NIGHT = 20.8, PUT = { keys: 22.3, phone: 22.75, bill: 23.2 }, GRAB = 24.5, YEAR = [26.4, 30.6], END = 31.4;
export const SHELF_UP = TURN;

export const money = n => '$' + n.toLocaleString('en-US');
export function messAt(t) { let s = 0; for (const k in HITS) if (t >= HITS[k] + 0.4) s += COSTS[k]; return s; }
export const monthAt = t => Math.round(lerp(1, 12, ss(YEAR[0] + 0.1, YEAR[1], t)));
export const savedAt = t => (t < YEAR[0] ? 0 : 185 * monthAt(t));

export const HERO = { H: 250, y: FEET, cap: true, segs: [
  { t0: 0, t1: 0.3, act: 'off' },
  { t0: 0.3, t1: 1.7, act: 'walk', x0: DOOR, x1: 430, face: 1 },
  { t0: 1.7, t1: 2.2, act: 'give', x0: 430, face: 1, target: [800, 1380] },
  { t0: 2.2, t1: 2.8, act: 'give', x0: 430, face: 1, target: [930, 1250] },
  { t0: 2.8, t1: 3.4, act: 'give', x0: 430, face: 1, target: [640, 1400] },
  { t0: 3.4, t1: MORNING, act: 'walk', x0: 430, x1: 640, face: 1 },
  { t0: MORNING, t1: 6.4, act: 'look', x0: 850, face: 1, cut: true, pose: { head: 26 } },
  { t0: 6.4, t1: 8.4, act: 'kneel', x0: 700, face: -1, cut: true, pose: { head: 30 } },
  { t0: 8.4, t1: MESS_SHOT, act: 'slump', x0: 545, face: 1, cut: true },
  { t0: MESS_SHOT, t1: 12.2, act: 'slump', x0: 330, face: 1, cut: true },
  { t0: 12.2, t1: 13.9, act: 'hammer', x0: 300, face: 1, cut: true, hits: HAMMER },
  { t0: 13.9, t1: PIECES[0].t + 0.4, act: 'take', x0: 240, face: 1, target: [322, 1110] },
  { t0: PIECES[0].t + 0.4, t1: PIECES[1].t - 0.6, act: 'stand', x0: 240, face: 1 },
  { t0: PIECES[1].t - 0.6, t1: PIECES[1].t + 0.4, act: 'take', x0: 240, face: 1, target: [365, 1065] },
  { t0: PIECES[1].t + 0.4, t1: PIECES[2].t - 0.6, act: 'stand', x0: 240, face: 1 },
  { t0: PIECES[2].t - 0.6, t1: PIECES[2].t + 0.4, act: 'take', x0: 240, face: 1, target: [445, 1065] },
  { t0: PIECES[2].t + 0.4, t1: PIECES[3].t - 0.6, act: 'stand', x0: 240, face: 1 },
  { t0: PIECES[3].t - 0.6, t1: PIECES[3].t + 0.4, act: 'reach', x0: 240, face: 1, target: [420, 930] },
  { t0: PIECES[3].t + 0.4, t1: NIGHT - 0.2, act: 'proud', x0: 240, face: 1 },
  { t0: NIGHT - 0.2, t1: NIGHT, act: 'off' },
  { t0: NIGHT, t1: 21.9, act: 'walk', x0: DOOR, x1: 245, face: 1 },
  { t0: 21.9, t1: PUT.keys + 0.3, act: 'give', x0: 245, face: 1, target: [322, 1130] },
  { t0: PUT.keys + 0.3, t1: PUT.phone + 0.3, act: 'give', x0: 245, face: 1, target: [365, 1065] },
  { t0: PUT.phone + 0.3, t1: PUT.bill + 0.4, act: 'give', x0: 245, face: 1, target: [445, 1065] },
  { t0: PUT.bill + 0.4, t1: GRAB - 0.3, act: 'proud', x0: 245, face: 1 },
  { t0: GRAB - 0.3, t1: GRAB + 0.3, act: 'take', x0: 245, face: 1, target: [380, 1080] },
  { t0: GRAB + 0.3, t1: 25.5, act: 'walk', x0: 245, x1: DOOR, face: -1 },
  { t0: 25.5, t1: YEAR[0], act: 'off' },
  { t0: YEAR[0], t1: 99, act: 'sit', x0: 880, face: -1, cut: true },
] };

const C = z => FEET + 60 - 600 / z;
export const SHOTS = [
  { id: 'open',    t0: 0,         cam: [[0, 560, C(1.0), 1.0], [MORNING, 560, C(1.06), 1.06]] },
  { id: 'morning', t0: MORNING,   cam: [[MORNING, 880, 1250, 2.2], [6.4, 885, 1250, 2.3]] },
  { id: 'keys',    t0: 6.4,       cam: [[6.4, 760, 1290, 2.2], [8.4, 765, 1295, 2.35]] },
  { id: 'bill',    t0: 8.4,       cam: [[8.4, 610, 1290, 2.2], [MESS_SHOT, 615, 1295, 2.35]] },
  { id: 'mess',    t0: MESS_SHOT, cam: [[MESS_SHOT, 560, C(1.02), 1.02], [12.2, 560, C(1.08), 1.08]] },
  { id: 'build',   t0: 12.2,      cam: [[12.2, 380, C(1.75), 1.75], [NIGHT, 390, C(1.85), 1.85]] },
  { id: 'night',   t0: NIGHT,     cam: [[NIGHT, 400, C(1.35), 1.35], [YEAR[0], 410, C(1.42), 1.42]] },
  { id: 'year',    t0: YEAR[0],   cam: [[YEAR[0], 600, C(1.12), 1.12], [END, 590, C(1.18), 1.18], [DUR, 560, C(1.02), 1.02]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.3, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') for (const t of walkSteps(HERO, s)) add(t, 'step', (s.x0 - 540) / 700, 0.3);
  add(0.3, 'door', -0.5, 0.2); add(NIGHT, 'door', -0.5, 0.18); add(25.4, 'door', -0.5, 0.16);
  for (const k in THROW) add(THROW[k] + 0.6, k === 'keys' ? 'clink' : 'thud', 0.4, 0.18);
  for (const k in HITS) { add(HITS[k], 'crackle', 0.2, 0.18); add(HITS[k] + 0.4, 'tag', 0.2, 0.18); }
  for (const h of HAMMER) add(h, 'hammer', -0.2, 0.2);
  add(TURN, 'swell', 0, 0.18, { dur: 2 });
  PIECES.forEach((p, i) => { add(p.t, 'tink', -0.2, 0.14, { pitch: 1 + i * 0.08 }); add(p.t + 0.1, 'tag', -0.2, 0.16); });
  for (const k in PUT) add(PUT[k], 'clink', -0.2, 0.14);
  add(GRAB, 'tag', -0.2, 0.16);
  for (let k = 0; k < 11; k++) add(YEAR[0] + 0.25 + k * (YEAR[1] - YEAR[0]) / 11.5, 'coin', -0.1, 0.12, { pitch: 1 + k * 0.03 });
  add(END + 0.2, 'boom', 0, 0.14);
  return E.sort((a, b) => a.t - b.t);
}
