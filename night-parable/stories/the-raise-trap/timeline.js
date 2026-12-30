// "The Raise Trap" (Glow of Wealth, lifestyle creep). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time. One room at night: a front door with a mail slot, a window on the street (his ride
// parked outside), a TV on a cabinet, a sofa, a pendant lamp, and an empty SAVINGS jar on a shelf. Every payday an
// envelope flies in through the slot and every coin flies out into the room: PAY $3,000, SAVED $0. Year 2, 3, 5 the
// raises come ($4,000, $5,500, $7,000) and each time the room upgrades (bigger TV, car, sofa, chandelier) and the jar
// stays empty: MORE PAY. STILL $0. Then a red letter: LAID OFF. Bills slide under the door, the upgrades go back out
// (SOLD), NO CUSHION. New job, PAY $4,000, new rule: $1,000 goes into the jar first; the next raise goes in whole.
// Year 1 to 3: SAVED $60,000. Closing: A RAISE ONLY HELPS IF YOU KEEP IT.
import { walkSteps, lerp, ss } from '../../lib/night.js';
export const FPS = 30, DUR = 34, FEET = 1440, H = 270;
export const HX = 400;                                         // where he stands
export const SLOT = [252, 1250], JAR = [870, 1140], CHAIR_X = 850;
// paydays: t = envelope through the slot; kind: first | raise | layoff | rule | ruleRaise
export const PAYS = [
  { t: 0.8, pay: 3000, kind: 'first', tier: 0, year: 1 },
  { t: 4.0, pay: 4000, kind: 'raise', tier: 1, year: 2 },
  { t: 7.4, pay: 5500, kind: 'raise', tier: 2, year: 3 },
  { t: 10.8, pay: 7000, kind: 'raise', tier: 3, year: 5 },
  { t: 16.6, pay: 0, kind: 'layoff' },
  { t: 21.4, pay: 4000, kind: 'rule' },
  { t: 24.6, pay: 5000, kind: 'ruleRaise' },
];
export const SUMMARY = 14.3, LAYOFF = 16.6, BILLS = [18.3, 18.9, 19.5], SOLD = [19.9, 20.3, 20.7, 21.0];
export const JAR1 = 22.9, JAR2 = 26.0, YEARS = [26.6, 30.0], CLOSE = 30.4;
export const BILL_TXT = ['RENT $2,400', 'CAR $900', 'CARD $600'];
export const money = n => '$' + n.toLocaleString('en-US');
// room tier over time: upgrades staggered per item (0 TV, 1 car, 2 sofa, 3 lamp), all back to 0 when sold
export function tierOf(i, t) {
  let tier = 0;
  for (const p of PAYS) if (p.kind === 'raise' && t >= p.t + 1.3 + i * 0.15) tier = p.tier;
  if (t >= SOLD[i]) tier = 0;
  return tier;
}
export const coinT = p => p.t + (p.kind === 'first' ? 0.9 : p.kind === 'rule' ? 0.9 : 1.9);   // when coins leave his hand
export const jarFill = t => t < JAR1 ? 0 : t < JAR2 ? 0.08 : t < YEARS[0] ? 0.16 : 0.16 + 0.78 * ss(YEARS[0] + 0.1, YEARS[1] - 0.3, t);
export const yearAt = t => Math.round(lerp(1, 3, ss(YEARS[0] + 0.1, YEARS[1] - 0.3, t)));
export const savedAt = t => t < JAR1 + 0.4 ? 0 : t < JAR2 + 0.4 ? 1000 : t < YEARS[0] ? 3000 : Math.round(lerp(3000, 60000, ss(YEARS[0] + 0.1, YEARS[1] - 0.3, t)) / 100) * 100;
export const spendAt = t => { let s = 0; for (const p of PAYS) if (t >= coinT(p) + 0.5) s = p.kind === 'layoff' ? s : p.kind === 'rule' || p.kind === 'ruleRaise' ? 3000 : p.pay; return s; };

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const segs = [seg(0, PAYS[0].t, 'stand', HX, -1)];
for (const p of PAYS) {
  const c = coinT(p), nxt = PAYS[PAYS.indexOf(p) + 1];
  const end = nxt ? nxt.t : 99;
  segs.push(seg(p.t, p.t + 0.6, 'take', HX, -1, { target: [SLOT[0] + 40, SLOT[1]] }));
  if (p.kind === 'layoff') {
    segs.push(seg(p.t + 0.6, p.t + 1.4, 'hold', HX, -1), seg(p.t + 1.4, end, 'slump', HX, 1));
    continue;
  }
  if (p.kind === 'raise' || p.kind === 'ruleRaise') segs.push(seg(p.t + 0.6, p.t + 1.4, 'cheer2', HX, 1), seg(p.t + 1.4, c, 'stand', HX, 1));
  else segs.push(seg(p.t + 0.6, c, 'hold', HX, 1));
  const tgt = p.kind === 'rule' || p.kind === 'ruleRaise' ? [JAR[0], JAR[1] - 40] : [660, 1200];
  segs.push(seg(c, c + 1.0, 'give', HX, 1, { target: tgt }));
  if (p.kind === 'rule') segs.push(seg(c + 1.0, JAR1 - 0.3, 'stand', HX, 1), seg(JAR1 - 0.3, JAR1 + 0.6, 'give', HX, 1, { target: [JAR[0], JAR[1] - 40] }), seg(JAR1 + 0.6, end, 'proud', HX, 1));
  else if (p.kind === 'ruleRaise') segs.push(seg(c + 1.0, YEARS[0], 'proud', HX, 1), seg(YEARS[0], 99, 'sit', CHAIR_X - 4, -1, { cut: true, pose: { head: -6 } }));
  else if (p.tier === 3) segs.push(seg(c + 1.0, SUMMARY, 'stand', HX, 1), seg(SUMMARY, end, 'look', HX, 1, { pose: { head: 8 } }));
  else segs.push(seg(c + 1.0, end, 'stand', HX, 1));
}
export const HERO = { H, y: FEET, cap: true, segs };

export const SHOTS = [
  { id: 'room', t0: 0, cam: [[0, 556, 1075, 1.42], [SUMMARY, 560, 1075, 1.45]] },
  { id: 'summary', t0: SUMMARY, cam: [[SUMMARY, 740, 1110, 1.75], [LAYOFF, 750, 1110, 1.8]] },
  { id: 'layoff', t0: LAYOFF, cam: [[LAYOFF, 556, 1075, 1.42], [YEARS[0], 560, 1075, 1.44]] },
  { id: 'years', t0: YEARS[0], cam: [[YEARS[0], 770, 1130, 1.62], [DUR, 765, 1130, 1.56]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.6, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.22, { dur: 0.45 });
  for (const p of PAYS) {
    add(p.t, 'brush', -0.6, 0.05);
    if (p.kind === 'layoff') { add(p.t + 0.6, 'thud', -0.3, 0.18); continue; }
    if (p.kind === 'raise' || p.kind === 'ruleRaise') add(p.t + 0.7, 'chime', 0, 0.12);
    if (p.kind === 'raise') for (let i = 0; i < 4; i++) add(p.t + 1.3 + i * 0.15, 'whoosh', -0.2 + i * 0.2, 0.08, { dur: 0.35 });
    for (let k = 0; k < 5; k++) add(coinT(p) + 0.3 + k * 0.08, 'coin', 0.3, 0.06, { pitch: 1 + k * 0.04 });
  }
  BILLS.forEach(t => add(t, 'brush', -0.6, 0.05)); SOLD.forEach(t => add(t, 'whoosh', 0.2, 0.1, { dur: 0.4 }));
  add(JAR1, 'coin', 0.4, 0.14); add(JAR2, 'coin', 0.4, 0.14);
  for (let k = 0; k < 10; k++) add(YEARS[0] + 0.2 + k * 0.33, 'coin', 0.4, 0.07, { pitch: 1 + k * 0.03 });
  add(CLOSE + 0.2, 'boom', 0, 0.1);
  return E.sort((a, b) => a.t - b.t);
}
