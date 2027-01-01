// "Pack It the Night Before" (Glow of Wealth, preparation). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time. A handyman ($120 a job). Morning in his garage: JOB AT 8 AM, he grabs the toolbox in a
// rush and runs. At the client's kitchen the sink leaks; he kneels, opens the box: the wrench slot is empty (NO WRENCH).
// He walks out to the store while the wall clock turns a full hour and the client waits with folded arms. JOB 2 to 40
// something is always missing (NO TAPE, NO PARTS...): ONE MONTH, 38 HOURS LOST, -$1,520. Then one night in the garage
// he switches on the bench lamp and pins a checklist; each tool flies from the pegboard into the box with a gold tick:
// READY. Next morning he opens the box at the sink, everything is there: DONE IN 1 HOUR, +$20 TIP, the client shakes
// his hand. MONTH 1 to 12 he packs every night: 0 HOURS LOST, EARNS $4,800 to $7,200/MO.
// Closing: THE JOB STARTS THE NIGHT BEFORE.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 34, FEET = 1440, H = 270, OX = 2200;
// garage (x 0..1100) and kitchen (x OX..OX+1100)
export const BENCH = { x0: 230, x1: 700, y: 1290 }, PEG = { x0: 250, x1: 650, y0: 880, y1: 1160 }, GBOX = [600, BENCH.y];
export const GDOOR_X = 1010, BLAMP_X = 300, LIST = { x0: 740, x1: 880, y0: 900, y1: 1120 };
export const KDOOR_X = OX + 210, SINK = { x0: OX + 580, x1: OX + 800, y: 1240 }, KBOX = [OX + 420, FEET], KNEEL_X = OX + 500, CLIENT_X = OX + 880;
export const CLOCK = [OX + 380, 950], PIPE = [OX + 680, 1330];
export const TOOLS = ['WRENCH', 'TAPE', 'PARTS', 'DRILL BITS', 'CABLE'];
export const HERO_G = 790;
export const GRAB = 0.9, RUN = [1.3, 2.7], K1 = 2.7, KNEEL1 = 3.8, OPEN1 = 4.2, OUT1 = [5.2, 6.1], BACK1 = 6.7, FIX1 = 7.3, FIXED1 = 8.0;
export const MONTAGE = [8.4, 12.2], RESULT = 12.2, G2 = 14.8, LAMP = 15.4, TICKS = [16.2, 17.0, 17.8, 18.6, 19.4], READY = 20.0;
export const K2 = 20.8, KNEEL2 = 21.7, OPEN2 = 22.0, FIXED2 = 23.0, SHAKE = 23.8, MONTHS = [25.6, 29.6], CLOSE = 29.8;
export const MISSING = ['NO TAPE', 'NO PARTS', 'NO DRILL BITS', 'NO CABLE', 'NO WRENCH', 'NO PARTS', 'NO TAPE', 'NO CABLE'];
export const missAt = t => Math.floor((t - MONTAGE[0]) / ((MONTAGE[1] - MONTAGE[0]) / MISSING.length));
export const money = n => '$' + Math.round(n).toLocaleString('en-US');
const lin = (t, a, b, n0, n1) => Math.max(Math.min(n0, n1), Math.min(Math.max(n0, n1), Math.round(n0 + (n1 - n0) * (t - a) / (b - a - 0.2))));
export const jobAt = t => lin(t, MONTAGE[0] + 0.1, MONTAGE[1], 2, 40);
export const lostAt = t => lin(t, MONTAGE[0] + 0.1, MONTAGE[1], 2, 38);
export const monthAt = t => lin(t, MONTHS[0] + 0.1, MONTHS[1], 1, 12);
export const earnAt = t => Math.round(lin(t, MONTHS[0] + 0.1, MONTHS[1], 4800, 7200) / 100) * 100;
export const clockH = t => t < OUT1[0] ? 0 : t < MONTAGE[0] ? Math.min(1, (t - OUT1[0]) / (BACK1 - OUT1[0])) : t < RESULT ? 1 + 20 * (t - MONTAGE[0]) / (MONTAGE[1] - MONTAGE[0]) : 21;

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const walk = (t0, t1, x0, x1, x = {}) => ({ t0, t1, act: 'walk', x0, x1, face: x1 > x0 ? 1 : -1, ...x });
const PIPE_T = { target: PIPE, pose: { uaF: 70 } };
export const HERO = { H, y: FEET, cap: true, segs: [
  seg(0, GRAB - 0.3, 'look', HERO_G, 1, { pose: { head: -6 } }),
  seg(GRAB - 0.3, RUN[0], 'pick', HERO_G - 10, -1, { target: [GBOX[0] + 20, GBOX[1] - 40] }),
  walk(RUN[0], RUN[1], HERO_G - 10, GDOOR_X + 60, { carry: true }),
  walk(K1, KNEEL1, KDOOR_X, KNEEL_X, { carry: true, cut: true }),
  seg(KNEEL1, OPEN1, 'kneel', KNEEL_X, -1, { target: [KBOX[0] + 10, KBOX[1] - 40] }),
  seg(OPEN1, OUT1[0], 'kneel', KNEEL_X, -1, { pose: { head: 20 } }),
  walk(OUT1[0], OUT1[1], KNEEL_X, KDOOR_X - 60),
  { t0: OUT1[1], t1: BACK1, act: 'off' },
  walk(BACK1, FIX1, KDOOR_X, KNEEL_X, { cut: true }),
  seg(FIX1, RESULT, 'kneel', KNEEL_X, 1, PIPE_T),
  seg(RESULT, G2, 'slump', KNEEL_X - 30, -1, { cut: true }),
  seg(G2, LAMP - 0.4, 'stand', HERO_G, -1, { cut: true }),
  seg(LAMP - 0.4, LAMP + 0.3, 'give', HERO_G, -1, { target: [BLAMP_X + 40, 1150] }),
  seg(LAMP + 0.3, READY + 0.6, 'serve', HERO_G, -1),
  seg(READY + 0.6, K2, 'proud', HERO_G, -1),
  walk(K2, KNEEL2, KDOOR_X, KNEEL_X, { carry: true, cut: true }),
  seg(KNEEL2, OPEN2 + 0.3, 'kneel', KNEEL_X, -1, { target: [KBOX[0] + 10, KBOX[1] - 40] }),
  seg(OPEN2 + 0.3, FIXED2, 'kneel', KNEEL_X, 1, PIPE_T),
  seg(FIXED2, SHAKE - 0.2, 'stand', KNEEL_X + 60, 1),
  seg(SHAKE - 0.2, MONTHS[0], 'give', KNEEL_X + 60, 1, { target: [(KNEEL_X + 60 + CLIENT_X - 130) / 2, 1238] }),
  seg(MONTHS[0], CLOSE, 'serve', HERO_G, -1, { cut: true }),
  seg(CLOSE, 99, 'proud', HERO_G, -1),
] };
const FOLD = { pose: { lean: -4, head: -4, uaF: 22, faF: 96, uaB: 18, faB: 100 } };
export const CLIENT = { H: 262, y: FEET, segs: [
  { t0: 0, t1: K1, act: 'off' },
  seg(K1, OUT1[0], 'stand', CLIENT_X, -1, { cut: true }),
  seg(OUT1[0], RESULT, 'stand', CLIENT_X, -1, FOLD),
  seg(RESULT, K2, 'stand', CLIENT_X, -1, FOLD),
  seg(K2, SHAKE - 0.6, 'stand', CLIENT_X, -1, { cut: true }),
  seg(SHAKE - 0.6, SHAKE - 0.2, 'walk', CLIENT_X, -1, { x1: CLIENT_X - 130 }),
  seg(SHAKE - 0.2, MONTHS[0], 'give', CLIENT_X - 130, -1, { target: [(KNEEL_X + 60 + CLIENT_X - 130) / 2, 1238] }),
  { t0: MONTHS[0], t1: 99, act: 'off' },
] };

const C = z => FEET + 70 - 640 / z;
export const SHOTS = [
  { id: 'garage1', t0: 0, cam: [[0, 640, C(1.3), 1.3], [K1, 680, C(1.32), 1.32]] },
  { id: 'kitchen1', t0: K1, cam: [[K1, OX + 560, C(1.3), 1.3], [OPEN1, OX + 600, C(1.4), 1.4], [OUT1[0], OX + 600, C(1.4), 1.4], [OUT1[1], OX + 560, C(1.3), 1.3]] },
  { id: 'montage', t0: MONTAGE[0], cam: [[MONTAGE[0], OX + 560, C(1.32), 1.32], [RESULT, OX + 570, C(1.36), 1.36]] },
  { id: 'result', t0: RESULT, cam: [[RESULT, OX + 620, C(1.4), 1.4], [G2, OX + 620, C(1.44), 1.44]] },
  { id: 'garage2', t0: G2, cam: [[G2, 600, C(1.32), 1.32], [READY, 590, C(1.38), 1.38], [K2, 590, C(1.38), 1.38]] },
  { id: 'kitchen2', t0: K2, cam: [[K2, OX + 560, C(1.3), 1.3], [OPEN2, OX + 600, C(1.4), 1.4], [FIXED2, OX + 600, C(1.38), 1.38], [MONTHS[0], OX + 640, C(1.4), 1.4]] },
  { id: 'months', t0: MONTHS[0], cam: [[MONTHS[0], 600, C(1.28), 1.28], [DUR, 600, C(1.32), 1.32]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0).filter(t => t !== MONTAGE[0]);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.5, ...x });
  add(0, 'room', 0, 0.28, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.2, { dur: 0.45 });
  for (const s of HERO.segs) if (s.act === 'walk') walkSteps(HERO, s).forEach(t => add(t, 'step', 0, 0.14));
  add(GRAB, 'clink', 0, 0.08); add(RUN[1] - 0.2, 'door', 0.6, 0.08); add(K1 + 0.05, 'door', -0.6, 0.08);
  add(OPEN1, 'clink', -0.2, 0.08); add(OPEN1 + 0.3, 'tag', 0, 0.1);
  add(OUT1[1] - 0.1, 'door', -0.6, 0.08); add(BACK1, 'door', -0.6, 0.08);
  for (let k = 0; k < 8; k++) add(OUT1[0] + k * 0.18, 'tick', 0, 0.05);
  add(FIX1 + 0.2, 'screw', 0.2, 0.08);
  for (let k = 0; k < MISSING.length; k++) add(MONTAGE[0] + k * (MONTAGE[1] - MONTAGE[0]) / MISSING.length, 'tag', 0, 0.06);
  add(RESULT + 0.3, 'thud', 0, 0.1);
  add(LAMP, 'switch', -0.3, 0.12); add(LAMP + 0.05, 'swell', 0, 0.12, { dur: 1.4 });
  TICKS.forEach(t => { add(t - 0.3, 'whoosh', -0.2, 0.06, { dur: 0.3 }); add(t, 'clink', 0.1, 0.07); });
  add(READY, 'chime', 0, 0.1);
  add(OPEN2, 'clink', -0.2, 0.08); add(OPEN2 + 0.2, 'swell', 0, 0.1, { dur: 1 }); add(OPEN2 + 0.6, 'screw', 0.2, 0.08);
  add(FIXED2, 'chime', 0.2, 0.08); add(SHAKE, 'handover', 0, 0.1);
  for (let k = 0; k < 6; k++) add(MONTHS[0] + 0.3 + k * 0.6, 'coin', 0.2, 0.06, { pitch: 1 + k * 0.04 });
  add(CLOSE + 0.2, 'boom', 0, 0.1);
  return E.sort((a, b) => a.t - b.t);
}
