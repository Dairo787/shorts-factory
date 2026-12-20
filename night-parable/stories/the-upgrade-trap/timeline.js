// "The Upgrade Trap" (Glow of Wealth, status spending). Pure data shared by story.js and ../../sfx.mjs.
// Shape: consequences over time. His phone works fine. Outside his window a billboard flashes NEW; he taps buy, a box
// pops on the desk and the old phone flies into a glass cabinet, still lit. Year after year the billboard flashes again:
// headphones, phone, laptop, watch, phone. Year 6: a cabinet full of gadgets that all still work, $5,800 spent, and the
// piggy bank on the wall is empty under a cobweb. The billboard flashes NEW again. Closing: a new phone is not progress.
export const FPS = 30, DUR = 36, FEET = 1440, CHAIR_X = 560, WIN = [700, 960, 240, 220], PIG = [1000, 1262];
export const EVENTS = [
  { t: 9.2, item: 'phone', cost: 1000 },
  { t: 12.8, item: 'headphones', cost: 300 },
  { t: 14.8, item: 'phone', cost: 1100 },
  { t: 16.8, item: 'laptop', cost: 1800 },
  { t: 18.8, item: 'watch', cost: 400 },
  { t: 20.8, item: 'phone', cost: 1200 },
];
export const LAST_FLASH = 30.4;
export const spentAt = t => EVENTS.reduce((s, e) => s + (t >= e.t ? e.cost : 0), 0);
export const yearAt = t => EVENTS.filter(e => t >= e.t - 0.2).length;
const SIT_PHONE = { uaF: 28, faF: 104, head: 26, lean: 10 };
const LOOK_UP = { uaF: 28, faF: 96, head: -18, lean: 0 };
export const HERO = { H: 172, y: FEET, cap: true, segs: [
  { t0: 0, t1: 5.0, act: 'sit', x0: CHAIR_X, face: 1, pose: SIT_PHONE },
  { t0: 5.0, t1: 8.5, act: 'sit', x0: CHAIR_X, face: 1, pose: LOOK_UP },
  { t0: 8.5, t1: 27.0, act: 'sit', x0: CHAIR_X, face: 1, pose: SIT_PHONE },
  { t0: 27.0, t1: 30.6, act: 'sit', x0: CHAIR_X, face: 1, pose: { ...SIT_PHONE, head: 34, lean: 16, faF: 70, uaF: 10 } },
  { t0: 30.6, t1: 99, act: 'sit', x0: CHAIR_X, face: 1, pose: LOOK_UP },
] };
const C = z => 1440 - 440 / z;
export const SHOTS = [
  { id: 'start', t0: 0,    cam: [[0, 610, C(1.24), 1.24], [4.4, 615, C(1.3), 1.3]] },
  { id: 'ad',    t0: 4.4,  cam: [[4.4, 720, C(1.75), 1.75], [8.5, 730, C(1.88), 1.88]] },
  { id: 'swap',  t0: 8.5,  cam: [[8.5, 560, C(1.45), 1.45], [12.2, 560, C(1.5), 1.5]] },
  { id: 'years', t0: 12.2, cam: [[12.2, 565, C(1.36), 1.36], [22.0, 565, C(1.42), 1.42]] },
  { id: 'shelf', t0: 22.0, cam: [[22.0, 315, 1270, 2.55], [27.0, 315, 1270, 2.75]] },
  { id: 'empty', t0: 27.0, cam: [[27.0, 960, 1230, 2.6], [30.6, 960, 1230, 2.8]] },
  { id: 'end',   t0: 30.6, cam: [[30.6, 620, C(1.2), 1.2], [36, 600, C(1.04), 1.04]] },
];
export const CUTS = SHOTS.slice(1).map(s => s.t0);

export function sfxEvents() {
  const E = [], add = (t, k, pan = 0, gain = 1, x = {}) => E.push({ t, k, pan, gain, ...x });
  add(0, 'room', 0, 0.45, { dur: DUR });
  for (const t of CUTS) add(t - 0.12, 'whoosh', 0, 0.35, { dur: 0.45 });
  for (let t = 0.6; t < 4.2; t += 0.9) add(t, 'tick', 0.1, 0.25);
  add(1.4, 'tag', 0.4, 0.4);
  for (const e of EVENTS) {
    const on = e.t - (e === EVENTS[0] ? 4.2 : 1.2);
    add(on, 'zap', 0.3, 0.3, { dur: 0.4 }); add(on + 0.05, 'hum', 0.3, 0.3, { dur: Math.min(3.5, e.t + 0.5 - on) });
    add(e.t - 0.35, 'register', 0.2, 0.45); add(e.t - 0.3, 'thud', 0.2, 0.45);
    add(e.t + 0.15, 'unroll', 0.1, 0.3); add(e.t + 0.8, 'clink', -0.4, 0.45);
  }
  add(22.3, 'tag', -0.3, 0.4); add(23.3, 'tag', -0.3, 0.4); add(24.3, 'tag', -0.3, 0.4); add(25.2, 'tag', 0, 0.45);
  add(27.4, 'tag', 0.4, 0.45); add(28.2, 'tink', 0.4, 0.4, { pitch: 0.7 });
  add(LAST_FLASH, 'zap', 0.3, 0.35, { dur: 0.4 }); add(LAST_FLASH + 0.05, 'hum', 0.3, 0.3, { dur: 4 });
  add(31.4, 'boom', 0, 0.6);
  return E.sort((a, b) => a.t - b.t);
}
