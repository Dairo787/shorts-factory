// "The Desk That Pays" (Glow of Wealth, order as an asset). Pure data shared by story.js and ../../sfx.mjs.
// Shape: a system being built. One small home office at night, lit only by a cold laptop. Ten order tickets rain onto a
// messy desk; he works in chaos: four get done (+$50 each into the PAID jar), six go red (LATE) and end in the bin. Then he
// builds the desk piece by piece: clears the mess, a desk lamp, TO DO / DONE trays, a wall calendar, a labelled shelf.
// Week 2: the same ten orders drop into TO DO and flow one by one into DONE, a coin into the jar for each: $500. Week 2
// to 12 the flow speeds up, $1,000 a week. Closing: wealth looks like order.
import { lerp, ss, clamp } from '../../lib/night.js';
export const FPS = 30, DUR = 38, FEET = 1440, HX = 470, DESK = { x0: 520, x1: 1060, y: 1300 };
export const LAPTOP = 600, TODO = 720, DONE = 830, JAR = 940, LAMPX = 1020, BIN = 1120, CAL = { x: 620, y: 900 }, SHELF = { x0: 820, x1: 1060, y: 1010 };
export const RAIN = Array.from({ length: 10 }, (_, k) => +(0.7 + k * 0.26).toFixed(2));       // tickets land on the heap
const DONE1 = [4.2, 6.0, 7.8, 9.4], LOST1 = [4.9, 5.5, 6.7, 7.2, 8.5, 9.0];
export const CHAOS = [...DONE1.map(t => ({ t, ok: true })), ...LOST1.map(t => ({ t, ok: false }))].sort((a, b) => a.t - b.t);
CHAOS.forEach((e, k) => (e.k = k));                                                             // ticket k is handled at e.t
export const SWEEP = 10.8, LAMP_ON = 12.0, TRAYS = 13.4, CALT = 14.8, SHELFT = 16.2, BUILD_END = 17.6;
export const DROP2 = Array.from({ length: 10 }, (_, k) => +(19.7 + k * 0.12).toFixed(2));     // week 2 tickets into TO DO
export const FLOW2 = Array.from({ length: 10 }, (_, k) => +(21.1 + k * 0.56).toFixed(2));     // each: TO DO -> hands -> DONE
export const GROW = [27.2, 31.6], END = 32.0;
export const paidAt = t => {
  if (t < 19.4) return 50 * CHAOS.filter(e => e.ok && t >= e.t + 0.6).length;
  if (t < GROW[0]) return 50 * FLOW2.filter(f => t >= f + 0.45).length;
  return Math.round(lerp(500, 1000, ss(GROW[0] + 0.2, GROW[1], t)) / 50) * 50;
};
export const lostAt = t => CHAOS.filter(e => !e.ok && t >= e.t + 0.6).length;
export const weekAt = t => (t < GROW[0] ? 2 : Math.min(12, 2 + Math.floor(10.999 * ss(GROW[0] + 0.1, GROW[1], t))));
export const lampLv = t => ss(LAMP_ON, LAMP_ON + 0.25, t);
export const clutter = t => 1 - ss(SWEEP, SWEEP + 0.8, t);
// ticket stream during the growth montage
export const STREAM = Array.from({ length: 16 }, (_, k) => +(GROW[0] + 0.15 + k * 0.27).toFixed(2));

const S = (t0, t1, pose) => ({ t0, t1, act: 'sit', x0: HX, face: 1, pose });
const WORK = { lean: 20, head: 18, uaF: 78, faF: 22, uaB: 70, faB: 26 }, GRAB = { lean: 24, head: 12, uaF: 96, faF: 4, uaB: 60, faB: 30 };
const segs = [S(0, 3.6, { lean: 10, head: 24, uaF: 40, faF: 70, uaB: 36, faB: 70 })];
for (const e of CHAOS) segs.push(S(e.t - 0.35, e.t - 0.05, GRAB), S(e.t - 0.05, e.t + 0.3, WORK));
segs.push(S(9.75, 10.5, { lean: 30, head: 30, uaF: 150, faF: 30, uaB: -150, faB: -30 }));        // hands on head
segs.push({ t0: 10.5, t1: SWEEP, act: 'stand', x0: HX + 20, face: 1, cut: true });
segs.push({ t0: SWEEP, t1: SWEEP + 0.8, act: 'wipe', x0: HX + 40, face: 1 });
for (const [tt, tx, ty] of [[LAMP_ON, LAMPX, 1220], [TRAYS, TODO + 50, 1280], [CALT, CAL.x + 80, 950], [SHELFT, SHELF.x0 + 100, 1000]])
  segs.push({ t0: tt - 0.4, t1: tt + 0.4, act: 'reach', x0: HX + 40, face: 1, target: [tx, ty] }, { t0: tt + 0.4, t1: tt + 1.0, act: 'admire', x0: HX + 40, face: 1 });
segs.push({ t0: BUILD_END, t1: 19.4, act: 'admire', x0: HX + 40, face: 1, pose: { head: -10 } });
segs.push(S(19.4, 21.0, { lean: 4, head: 6 }));
segs[segs.length - 1].cut = true;
for (const f of FLOW2) segs.push(S(f - 0.08, f + 0.2, GRAB), S(f + 0.2, f + 0.48, WORK));
segs.push(S(26.8, GROW[0], { lean: 0, head: -4 }));
for (let k = 0; k < 8; k++) { const t0 = GROW[0] + k * 0.55; segs.push(S(t0, t0 + 0.27, GRAB), S(t0 + 0.27, t0 + 0.55, WORK)); }
segs.push({ ...S(END, 99, { lean: -8, head: -10, uaF: 20, faF: 60, uaB: 15, faB: 60 }), cut: true });
segs.sort((a, b) => a.t0 - b.t0);
export const HERO = { H: 170, y: FEET, cap: true, segs };

const C = z => 1440 - 440 / z;
export const SHOTS = [
  { id: 'rain',  t0: 0,    cam: [[0, 755, C(1.35), 1.35], [3.6, 755, C(1.38), 1.38]] },
  { id: 'chaos', t0: 3.6,  cam: [[3.6, 750, 1200, 1.4], [10.5, 750, 1200, 1.44]] },
  { id: 'build', t0: 10.5, cam: [[10.5, 755, C(1.3), 1.3], [19.4, 755, C(1.33), 1.33]] },
  { id: 'flow',  t0: 19.4, cam: [[19.4, 750, 1210, 1.4], [27.2, 750, 1210, 1.44]] },
  { id: 'grow',  t0: 27.2, cam: [[27.2, 755, C(1.35), 1.35], [32.0, 755, C(1.38), 1.38]] },
  { id: 'end',   t0: 32.0, cam: [[32.0, 755, C(1.38), 1.38], [38, 770, C(1.22), 1.22]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.4, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  RAIN.forEach((t, k) => { add(t - 0.1, 'ping', 0.1, 0.18, { pitch: 1 + k * 0.02 }); add(t, 'brush', 0.2, 0.22); });
  for (const e of CHAOS) { add(e.t, 'scribble', 0, 0.25, { dur: 0.4 }); if (e.ok) add(e.t + 0.6, 'coin', 0.4, 0.3); else { add(e.t + 0.2, 'crackle', 0.2, 0.18, { dur: 0.3 }); add(e.t + 0.6, 'thud', 0.6, 0.2); } }
  add(SWEEP + 0.3, 'whoosh', 0.3, 0.3, { dur: 0.6 });
  add(LAMP_ON, 'switch', 0.5, 0.35);
  for (const t of [TRAYS, CALT, SHELFT]) add(t, 'thud', 0.2, 0.32);
  add(BUILD_END, 'chime', 0, 0.35);
  DROP2.forEach(t => add(t, 'brush', 0, 0.16));
  FLOW2.forEach((f, k) => { add(f + 0.1, 'scribble', 0, 0.2, { dur: 0.25 }); add(f + 0.45, 'coin', 0.4, 0.26, { pitch: 1 + k * 0.03 }); });
  add(FLOW2[9] + 0.7, 'chime', 0.2, 0.35);
  STREAM.forEach((t, k) => k % 2 === 0 && add(t + 0.4, 'coin', 0.4, 0.2, { pitch: 1 + k * 0.02 }));
  add(GROW[1] - 0.3, 'swell', 0, 0.45, { dur: 2.2 });
  add(32.4, 'boom', 0, 0.55);
  return E.sort((a, b) => a.t - b.t);
}
