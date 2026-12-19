// "The Empty Chair" (Glow of Wealth #8, opportunity cost). Pure data shared by story.js and ../../sfx.mjs.
// Split screen. Top WORK: the boss asks, Dad says YES. Bottom HOME, same moment: his chair at the table stays empty
// (dinner, her birthday, her graduation). He gets the promotion while she moves out. He finally comes home, sits in
// his chair, and now hers is empty. Her text: SORRY DAD, WORKING LATE. Closing: EVERY YES COSTS YOU A NO.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 42, FEET = 1440, FULL = 30.0;          // split screen until FULL, then the home alone
export const BEATS = [
  { t0: 0.0,  ask: 'STAY LATE?',         home: 'DINNER' },
  { t0: 6.0,  ask: 'WORK THIS WEEKEND?', home: 'HER BIRTHDAY' },
  { t0: 12.0, ask: 'ONE MORE PROJECT?',  home: 'HER GRADUATION' },
];
export const MOVE_OUT = 18.0, HOME_AT = 24.0;
export const GAINS = [[18.6, '+ PROMOTION'], [19.6, '+ $250K / YEAR']];
export const TEXT_AT = 31.0, TEXT = 'SORRY DAD, WORKING LATE.';
// office set (x 0-1000), home set (x 2000-3100)
export const DESK = { x0: 600, x1: 800, top: 1335 }, OFFICE_DOOR = [120, 1185, 100, 255], OWIN = [300, 900, 260, 250];
export const TABLE = { x0: 2440, x1: 2650, top: 1338 }, HOME_DOOR = [2880, 1185, 100, 255], HWIN = [2120, 1010, 170, 210];
export const CHAIR_HER = 2385, CHAIR_DAD = 2712;

const SIT = { sit: 0.27, thF: 85, rF: -85, thB: 80, rB: -80 };
export const DAD_W = { H: 172, y: FEET, segs: [                     // at work
  { t0: 0, t1: 21.0, act: 'sit', x0: 548, face: 1 },
  { t0: 21.0, t1: 24.2, act: 'sit', x0: 548, face: 1, pose: { lean: -6, head: -10, uaF: 10, faF: 10, uaB: 8, faB: 10 } },
  { t0: 24.2, t1: 24.6, act: 'stand', x0: 548, face: -1 },
  { t0: 24.6, t1: 26.0, act: 'walk', x0: 548, x1: 200, face: -1 },
  { t0: 26.0, t1: 99, act: 'off', x0: 200, face: -1 },
] };
export const DAD_H = { H: 172, y: FEET, segs: [                     // at home
  { t0: 0, t1: 25.8, act: 'off', x0: 2950, face: -1 },
  { t0: 25.8, t1: 27.0, act: 'walk', x0: 2950, x1: 2740, face: -1 },
  { t0: 27.0, t1: 32.2, act: 'sit', x0: CHAIR_DAD, face: -1, pose: { uaF: 30, faF: 50, uaB: 25, faB: 45 } },
  { t0: 32.2, t1: 99, act: 'sit', x0: CHAIR_DAD, face: -1, pose: { lean: 20, head: 30, uaF: 20, faF: 40, uaB: 15, faB: 35 } },
] };
export const BOSS = { H: 180, y: FEET, segs: [{ t0: 0, t1: 99, act: 'off', x0: 250, face: 1 }] };
BEATS.forEach(b => BOSS.segs.push({ t0: b.t0 + 0.15, t1: b.t0 + 4.6, act: 'stand', x0: 260, face: 1, pose: { uaF: 30, faF: 20 }, cut: true }, { t0: b.t0 + 4.6, t1: b.t0 + 6, act: 'off', x0: 260, face: 1 }));
BOSS.segs.sort((a, b) => a.t0 - b.t0);
export const MUM = { H: 160, y: FEET, segs: [
  { t0: 0, t1: 6.0, act: 'sit', x0: 2560, face: -1 },
  { t0: 6.0, t1: 7.2, act: 'sit', x0: 2560, face: -1 },
  { t0: 7.2, t1: 9.5, act: 'cheer2', x0: 2560, face: -1, pose: SIT },
  { t0: 9.5, t1: 13.6, act: 'sit', x0: 2560, face: -1 },
  { t0: 13.6, t1: 16.5, act: 'cheer2', x0: 2560, face: -1, pose: SIT },
  { t0: 16.5, t1: 24.0, act: 'sit', x0: 2560, face: -1 },
  { t0: 24.0, t1: 99, act: 'off', x0: 2560, face: -1 },
] };
// the daughter grows: one character per age
const girl = (H, t0, t1, extra = []) => ({ H, y: FEET, segs: [{ t0: 0, t1: t0, act: 'off', x0: CHAIR_HER + 5, face: 1 }, ...extra.length ? extra : [{ t0, t1, act: 'sit', x0: CHAIR_HER + 5, face: 1 }], { t0: t1, t1: 99, act: 'off', x0: CHAIR_HER, face: 1 }] });
export const GIRLS = [
  girl(100, 0, 6.0),
  girl(118, 6.0, 12.0, [{ t0: 6.0, t1: 7.2, act: 'sit', x0: CHAIR_HER + 5, face: 1 }, { t0: 7.2, t1: 9.5, act: 'cheer2', x0: CHAIR_HER + 5, face: 1, pose: SIT }, { t0: 9.5, t1: 12.0, act: 'sit', x0: CHAIR_HER + 5, face: 1 }]),
  girl(160, 12.0, 18.0, [{ t0: 12.0, t1: 13.4, act: 'stand', x0: 2330, face: 1 }, { t0: 13.4, t1: 18.0, act: 'proud', x0: 2330, face: 1 }]),
  girl(166, 18.0, 22.9, [{ t0: 18.0, t1: 20.3, act: 'stand', x0: 2330, face: 1, carry: true }, { t0: 20.3, t1: 22.9, act: 'walk', x0: 2330, x1: 2930, face: 1, carry: true }]),
];
export const CAP_GIRL = 2, SUITCASE_GIRL = 3;
// seated kids sit on the chair seat (y 1394) with legs dangling; Mum sits behind the table, a little higher
for (const c of GIRLS) for (const s of c.segs) if (s.act === 'sit' || s.act === 'cheer2') s.y0 = 1394 + 0.27 * c.H;
for (const s of MUM.segs) s.y0 = 1400;

export const CAM_TOP = [470, 1205, 1.6], CAM_HOME = [2612, 1205, 1.6];
export const SHOTS = [
  { id: 'split', t0: 0,    cam: [[0, 0, 0, 1], [FULL, 0, 0, 1]] },
  { id: 'alone', t0: FULL, cam: [[FULL, 2560, 1270, 1.75], [36.0, 2565, 1275, 1.92]] },
  { id: 'end',   t0: 36.0, cam: [[36.0, 2590, 1230, 1.3], [42.0, 2595, 1225, 1.36]] },
];

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  add(0.2, 'scribble', 0, 0.12, { dur: 21 });                                   // typing at work
  BEATS.forEach(b => { add(b.t0 + 0.45, 'tag', -0.2, 0.45); add(b.t0 + 1.75, 'tag', 0.2, 0.5); });
  add(7.4, 'popper', 0, 0.5); add(7.5, 'cheer', 0, 0.3, { dur: 2 });
  add(13.7, 'cheer', 0, 0.3, { dur: 2.4 });
  GAINS.forEach(([t], i) => { add(t, 'tag', 0, 0.5); if (i === 1) add(t + 0.05, 'coin', 0, 0.5); });
  for (const s of [...GIRLS[3].segs, ...DAD_W.segs, ...DAD_H.segs]) if (s.act === 'walk') for (const t of walkSteps({ H: 168 }, s)) add(t, 'step', 0, 0.4);
  add(22.5, 'door', 0.4, 0.55); add(25.8, 'door', 0.4, 0.5);
  add(TEXT_AT, 'ping', 0.1, 0.6); add(TEXT_AT + 0.25, 'ping', 0.1, 0.5, { hi: true });
  add(TEXT_AT + 0.4, 'swell', 0, 0.6, { dur: 4 });
  add(36.3, 'boom', 0, 0.6);
  return E.sort((a, b) => a.t - b.t);
}
