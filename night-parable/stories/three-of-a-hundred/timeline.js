// "Three of a Hundred" (Glow of Wealth, pay yourself first). Pure data shared by story.js and ../../sfx.mjs.
// Shape: abstract idea made physical. His pay is literally 100 coins: every payday an envelope drops through the mail
// slot and bursts into ten stacks of ten coins on the table (PAY $2,000, one coin = $20). All 100 fly back out of the
// slot (RENT, FOOD, BILLS, FUN): LEFT $0, month after month, and the 3% jar on the shelf stays empty. A red envelope:
// CAR REPAIR $600, nothing set aside, it goes on the card. Next payday he takes 3 coins off the top first and drops them
// in the jar (gold flash, the beat drop); the other 97 still pay for life. MONTH 1 to 24 three coins a month: SAVED
// $1,440. The same bad day comes back; the jar pays it: PAID, NO DEBT. Closing: 3 OF EVERY 100. SET THEM ASIDE FIRST.
import { walkSteps } from '../../lib/night.js';
export const FPS = 30, DUR = 33, FEET = 1440, H = 270;
export const HX = 870, SLOT = [240, 1250], JAR = [995, 1150], TABLE = { x0: 470, x1: 790, y: 1310 };
export const STACK_X = i => 497 + i * 29.6, COIN_H = 7;                       // 10 stacks of 10 coins on the table
// paydays: t = envelope lands on the table; drain = when the coins fly out; keep = coins that go to the jar first
const GROUPS = [['RENT', 45], ['FOOD', 25], ['BILLS', 15], ['FUN', 15]];
export const P1 = 0.9, DRAIN1 = 3.7, FAST1 = [7.0, 10.2];
export const BAD1 = 10.6, CARD = 12.4, P2 = 13.9, DROP = 15.0, DRAIN2 = 16.6, FAST2 = [19.6, 24.4];
export const BAD2 = 24.8, PAYOUT = 26.0, PAID = 27.1, CLOSE = 28.9;
export const GROUP_TAGS = GROUPS;
export const PAYS = [];
PAYS.push({ t: P1, drain: DRAIN1, dur: 2.7, keep: 0, groups: GROUPS, show: true });
for (let k = 0; k < 11; k++) { const t = FAST1[0] + k * (FAST1[1] - FAST1[0]) / 11; PAYS.push({ t, drain: t + 0.1, dur: 0.16, keep: 0, month: k + 2 }); }
PAYS.push({ t: P2, drain: DRAIN2, dur: 2.5, keep: 3, keepT: DROP, groups: [['RENT', 45], ['FOOD', 25], ['BILLS', 15], ['FUN', 12]], show: true });
for (let k = 0; k < 23; k++) { const t = FAST2[0] + k * (FAST2[1] - FAST2[0]) / 23; PAYS.push({ t, drain: t + 0.1, dur: 0.1, keep: 3, keepT: t + 0.04, month: k + 2 }); }
// coin i (0..99) of a payday: stack i % 10 from the right, level floor(i/10)... we drain from the last coin placed
export function coinHome(i) { const s = i % 10, l = Math.floor(i / 10); return [STACK_X(s), TABLE.y - 4 - l * COIN_H]; }
// order of leaving: top coins first (i = 99 down to 0); the kept coins are the three on top of the right-hand stacks
export function leaveTime(p, n) {                                            // n = 0.. (0 leaves first)
  if (n < p.keep) return p.keepT + n * 0.12;
  const m = n - p.keep, total = 100 - p.keep;
  if (!p.groups) return p.drain + p.dur * m / total;
  let acc = 0, t = p.drain; const per = p.dur / 4;
  for (const [, c] of p.groups) { if (m < acc + c) return t + per * 0.85 * (m - acc) / c; acc += c; t += per; }
  return t;
}
export const coinIdx = n => 99 - n;
export const jarCoins = t => { let c = 0; for (const p of PAYS) if (p.keep) for (let n = 0; n < p.keep; n++) if (t >= leaveTime(p, n) + 0.45) c++; if (t >= PAYOUT) c -= Math.min(30, Math.round(30 * Math.min(1, (t - PAYOUT) / 0.9))); return c; };
export const savedAt = t => jarCoins(t) * 20;
export const monthAt = (t, rule) => PAYS.filter(p => (rule ? p.keep > 0 : !p.keep) && t >= p.t).length;   // paydays so far in that series
export const money = n => '$' + Math.round(n).toLocaleString('en-US');

const seg = (t0, t1, act, x0, face, x = {}) => ({ t0, t1, act, x0, face, ...x });
const TOPC = [STACK_X(9) - 10, TABLE.y - 80];
export const HERO = { H, y: FEET, cap: true, segs: [
  seg(0, 3.6, 'stand', HX, -1),
  seg(3.6, BAD1, 'look', HX, -1, { pose: { head: 10 } }),
  seg(BAD1, BAD1 + 1.2, 'hold', HX, -1, { pose: { head: 18 } }),
  seg(BAD1 + 1.2, CARD, 'look', HX, 1, { pose: { head: 4 } }),
  seg(CARD, P2, 'slump', HX, -1),
  seg(P2, DROP - 0.5, 'stand', HX, -1),
  seg(DROP - 0.5, DROP, 'take', HX, -1, { target: TOPC }),
  seg(DROP, DROP + 0.9, 'give', HX, 1, { target: [JAR[0], JAR[1] - 100] }),
  seg(DROP + 0.9, BAD2, 'proud', HX, -1),
  seg(BAD2, PAYOUT - 0.4, 'look', HX, -1, { pose: { head: 16 } }),
  seg(PAYOUT - 0.4, PAYOUT + 1.0, 'give', HX, 1, { target: [JAR[0], JAR[1] - 100] }),
  seg(PAYOUT + 1.0, 99, 'proud', HX, -1),
] };

const C = z => FEET + 70 - 640 / z;
export const SHOTS = [
  { id: 'room', t0: 0, cam: [[0, 600, C(1.24), 1.24], [FAST1[0], 610, C(1.27), 1.27]] },
  { id: 'fast1', t0: FAST1[0], cam: [[FAST1[0], 600, C(1.24), 1.24], [BAD1, 600, C(1.24), 1.24]] },
  { id: 'bad1', t0: BAD1, cam: [[BAD1, 740, C(1.45), 1.45], [P2, 750, C(1.5), 1.5]] },
  { id: 'rule', t0: P2, cam: [[P2, 780, C(1.55), 1.55], [DRAIN2, 770, C(1.55), 1.55], [FAST2[0], 650, C(1.3), 1.3]] },
  { id: 'fast2', t0: FAST2[0], cam: [[FAST2[0], 600, C(1.24), 1.24], [BAD2, 610, C(1.26), 1.26]] },
  { id: 'bad2', t0: BAD2, cam: [[BAD2, 760, C(1.45), 1.45], [CLOSE, 770, C(1.5), 1.5], [DUR, 760, C(1.46), 1.46]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain: gain * 0.5, ...x });
  add(0, 'room', 0, 0.3, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.2, { dur: 0.45 });
  for (const p of PAYS) {
    add(p.t - 0.3, 'brush', -0.6, p.show ? 0.06 : 0.03);
    if (p.show) { for (let k = 0; k < 8; k++) add(p.t + 0.1 + k * 0.08, 'coin', 0, 0.05, { pitch: 1 + k * 0.03 }); p.groups.forEach((g, k) => add(p.drain + k * p.dur / 4, 'whoosh', -0.5, 0.08, { dur: 0.4 })); }
    else add(p.t + 0.05, 'coin', 0, 0.04);
  }
  add(BAD1 - 0.3, 'brush', -0.6, 0.06); add(BAD1 + 0.1, 'thud', 0, 0.14);
  add(DROP, 'chime', 0.3, 0.12); add(DROP + 0.05, 'swell', 0, 0.12, { dur: 1.4 });
  for (let k = 0; k < 3; k++) add(DROP + 0.45 + k * 0.12, 'coin', 0.5, 0.1, { pitch: 1 + k * 0.05 });
  add(BAD2 - 0.3, 'brush', -0.6, 0.06); add(BAD2 + 0.1, 'thud', 0, 0.1);
  for (let k = 0; k < 8; k++) add(PAYOUT + 0.2 + k * 0.1, 'coin', 0.2, 0.06, { pitch: 1 + k * 0.03 });
  add(PAID, 'chime', 0, 0.12);
  add(CLOSE + 0.2, 'boom', 0, 0.1);
  return E.sort((a, b) => a.t - b.t);
}
