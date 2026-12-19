// "The Signs": set, actors, lights and text. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, hash, rgba, joints, GOLD, WHITE, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, neon, reflection, dust, sparks,
  block, tag, tagPos, dayCounter, closing, textRow, shadowText } from '../../lib/night.js';

const X0 = -700, X1 = 4900;
let BR, SKY;
const BAYS = [];                                   // facade bays: one shop per sign, plain bays elsewhere
export function init() {
  initPost();
  const blocks = []; for (let x = X0, k = 0; x < X1; x += 600, k++) blocks.push({ x0: x - X0 + 6, x1: x - X0 + 594, top: 430 + (k % 3) * 30, h: [12, 24, 18, 8][k % 4], s: 30, l: 21 + (k % 2) * 2 });
  BR = makeBricks(X1 - X0, blocks, { S: 1.5, seed: 31 });
  SKY = makeSkyline(2600, 44);
}
const WINDOWS = []; for (let x = X0 + 90; x < X1 - 150; x += 300) WINDOWS.push({ x, y: 580 + (Math.round(x / 300) % 2) * 30, w: 120, h: 180, lit: hash(x) > 0.55 ? 0.5 + 0.4 * hash(x + 1) : 0 });

const signLv = (s, t) => { if (t < s.on) return 0; const u = t - s.on; if (u < 0.35) return hash(Math.floor(t * 40) + s.x) > 0.45 ? 1 : 0.1; return 0.9 + 0.1 * Math.sin(t * 13 + s.x); };
const shopOf = s => ({ door: [s.x - 270, 1080, 110, 280], win: [s.x - 130, 1100, 400, 230] });

// ---------- world ----------
function world(g, t, cam) {
  sky(g, X0, X1, [cam[0] - 330 + (cam[0] - 2000) * -0.02, 170]);
  g.drawImage(SKY, cam[0] - 1300 - (cam[0] - 2000) * 0.25, 150 + (cam[1] - 1000) * 0.18, 2600, 440);
  g.drawImage(BR, X0, 400, X1 - X0, 980);
  for (const w of WINDOWS) upperWindow(g, w, w.lit && !(w.x > 3900 && w.x < 4500) ? w.lit : 0);
  for (const s of T.SIGNS) shop(g, s, t);
  goalBuilding(g, t);
  ground(g, X0, X1);
}
function shop(g, s, t) {
  const { door, win } = shopOf(s), lv = signLv(s, t);
  g.fillStyle = '#141016'; g.fillRect(s.x - 290, 900, 580, 130);
  g.save(); g.font = `800 ${s.size}px IT`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#3a2e36'; g.strokeText(s.text, s.x, T.SIGN_Y); g.restore();
  g.fillStyle = '#1b1513'; g.fillRect(s.x - 290, 1040, 580, 322);
  const gr = g.createLinearGradient(0, win[1], 0, win[1] + win[3]); gr.addColorStop(0, rgba(s.col.map(v => lerp(v, 1, 0.5)), 1)); gr.addColorStop(1, rgba(s.col.map(v => v * 0.35), 1));
  g.fillStyle = gr; g.fillRect(...win);
  if (s.text === 'JUST 5 MIN') {                     // couch and wall clock in the trap shop
    g.fillStyle = '#2a1a26'; g.fillRect(win[0] + 30, 1270, 150, 50); g.fillRect(win[0] + 30, 1240, 30, 80); g.fillRect(win[0] + 150, 1240, 30, 80);
    const cx = win[0] + 330, cy = 1150; g.fillStyle = '#e8dfe8'; g.beginPath(); g.arc(cx, cy, 26, 0, TAU); g.fill();
    const sp = t >= 11.6 && t < 15.4 ? (t - 11.6) * 9 : 0; g.strokeStyle = '#201820'; g.lineWidth = 3;
    for (const [len, a] of [[17, sp], [12, sp / 12]]) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + len * Math.sin(a), cy - len * Math.cos(a)); g.stroke(); }
    const st = charAt(T.YOU_IN, t);
    if (st) { g.fillStyle = '#20141c'; g.fillRect(st.J.x - 24, 1290, 48, 8); g.fillRect(st.J.x - 3, 1296, 6, 36); figure(g, st, { pts: [] }, { noShadow: true, dark: '#1a0f16' }); }
  }
  g.fillStyle = `rgba(8,6,10,${0.92 * (1 - Math.min(1, lv))})`; g.fillRect(...win);
  glass(g, ...win);
  g.fillStyle = '#0f0c10'; g.fillRect(...door); g.fillStyle = '#b89a62'; g.fillRect(door[0] + door[2] - 18, 1220, 6, 30);
}
function goalBuilding(g, t) {
  const x = T.DOOR_X, lv = T.goalLv(t), open = ss(T.DOOR_OPEN, T.DOOR_OPEN + 0.6, t);
  g.fillStyle = '#1d1512'; g.fillRect(x - 200, 1000, 400, 362);
  g.fillStyle = '#2c211b'; g.fillRect(x - 90, 1100, 180, 262);
  const d = [x - 65, 1125, 130, 237];
  const gr = g.createLinearGradient(0, d[1], 0, d[1] + d[3]); gr.addColorStop(0, '#ffe0a8'); gr.addColorStop(1, '#e0913f'); g.fillStyle = gr; g.fillRect(...d);
  g.fillStyle = '#3b2618'; g.fillRect(d[0], d[1], d[2] * (1 - 0.85 * open), d[3]);        // door swings open
  g.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 4; k++) g.fillRect(d[0] + 8, d[1] + 14 + k * 56, d[2] * (1 - 0.85 * open) - 16, 3);
  g.fillStyle = '#b89a62'; if (open < 0.5) g.fillRect(d[0] + d[2] * (1 - 0.85 * open) - 16, 1240, 6, 28);
  g.fillStyle = `rgba(0,0,0,${0.55 * (1 - Math.min(1, lv))})`; g.fillRect(x - 200, 1000, 400, 362);
  g.fillStyle = '#3a2c22'; g.fillRect(x - 110, 1090, 220, 12);
}

// ---------- threads ----------
// quadratic curve from the sign to the head; p = drawn fraction from the sign end
function curve(a, b) { const m = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 90 + Math.abs(a[0] - b[0]) * 0.08]; return u => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * m[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * m[1] + u * u * b[1]]; }
function strokeCurve(g, f, u0, u1, col, a) {
  if (u1 <= u0 || a <= 0) return;
  for (const [w, k] of [[10, 0.12], [4, 0.35], [1.6, 0.95]]) { g.strokeStyle = rgba(k > 0.9 ? col.map(v => lerp(v, 1, 0.6)) : col, a * k); g.lineWidth = w; g.beginPath();
    for (let i = 0; i <= 24; i++) { const p = f(lerp(u0, u1, i / 24)); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
}
function threads(g, t, head) {
  for (const th of T.THREADS) {
    const s = T.SIGNS[th.sign]; if (t < th.t || !head) continue;
    const a = [s.x, T.SIGN_Y + 30];
    if (th.snap && t >= th.snap) {               // snapped: two halves fly apart and fade
      const u = t - th.snap; if (u > 0.6) continue; const f = curve(a, head), k = 1 - u / 0.6;
      strokeCurve(g, f, 0, 0.5 - 0.5 * eio(Math.min(1, u / 0.4)), s.col, k); strokeCurve(g, f, 0.5 + 0.5 * eio(Math.min(1, u / 0.4)), 1, s.col, k);
      sparks(g, ...f(0.5), th.snap, t, s.col.map(v => lerp(v, 1, 0.3)), 14, 0.6); continue;
    }
    if (th.miss) {                                // shoots out, falls short, breaks
      if (t > th.miss + 0.5) continue; const reach = 0.78 * eio(clamp((t - th.t) / (th.miss - th.t))), f = curve(a, head);
      const k = t < th.miss ? 1 : 1 - (t - th.miss) / 0.5; strokeCurve(g, f, t < th.miss ? 0 : (t - th.miss) * 1.6, reach, s.col, k);
      if (t >= th.miss) sparks(g, ...f(reach), th.miss, t, s.col, 10, 0.5); continue;
    }
    const p = eio(clamp((t - th.t) / 0.45)), f = curve(a, head);
    strokeCurve(g, f, 0, p, s.col, 0.85 + 0.15 * Math.sin(t * 11 + th.sign));
    if (p >= 1) glow(g, head[0], head[1], 22, s.col, 0.5);
  }
}

// ---------- lights ----------
function lights(t, st) {
  const pts = [], rects = [];
  rects.push({ x0: X0, y0: -1200, x1: X1, y1: 470, c: [0.55, 0.55, 0.62], I: 1 });
  for (const x of T.LAMPS) pts.push({ x, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.62 });
  for (const s of T.SIGNS) { const lv = signLv(s, t); if (!lv) continue; const { win } = shopOf(s);
    pts.push({ x: s.x, y: 990, r: 520, c: s.col, I: 0.5 * lv }); rects.push({ x0: s.x - 290, y0: 900, x1: s.x + 290, y1: 1030, c: s.col.map(v => lerp(v, 1, 0.4)), I: 0.8 * lv });
    rects.push({ x0: win[0], y0: win[1], x1: win[0] + win[2], y1: win[1] + win[3], c: s.col.map(v => lerp(v, 1, 0.6)), I: 0.8 * lv }); }
  const lv = T.goalLv(t); pts.push({ x: T.DOOR_X, y: 1250, r: 640, c: [1, 0.74, 0.44], I: 0.75 * Math.min(1.6, lv) });
  rects.push({ x0: T.DOOR_X - 65, y0: 1125, x1: T.DOOR_X + 65, y1: 1362, c: [1, 0.9, 0.7], I: 1 });
  for (const w of WINDOWS) if (w.lit && !(w.x > 3900 && w.x < 4500)) rects.push({ x0: w.x, y0: w.y, x1: w.x + w.w, y1: w.y + w.h, c: [1, 0.86, 0.64], I: w.lit });
  if (st.inside) pts.push({ x: st.inside.J.hF[0], y: st.inside.J.hF[1], r: 110, c: [0.55, 0.72, 1], I: 0.7 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), sh = shotAt(T.SHOTS, t), z = cam[2];
  let you = charAt(T.YOU, t); const inside = charAt(T.YOU_IN, t);
  if (you) {                                       // glance up at a sign for a moment when its thread hooks
    let look = 0; for (const th of T.THREADS) if (!th.miss) look = Math.max(look, ss(th.t, th.t + 0.2, t) * (1 - ss(th.t + 0.6, th.t + 1.0, t)));
    if (look > 0) you = { ...you, J: joints(you.J.x, T.FEET, T.YOU.H, you.J.face, { ...you.J.p, head: you.J.p.head - 26 * look, lean: you.J.p.lean - 4 * look }) };
    if (you.s.act === 'reach') { const k = t - you.s.t0; const yank = T.THREADS.reduce((m, th) => m + (th.snap ? Math.exp(-Math.max(0, t - th.snap) * 9) * (t >= th.snap ? 1 : 0) : 0), 0);
      you = { ...you, J: joints(you.J.x, T.FEET, T.YOU.H, 1, { ...you.J.p, uaF: 165 - 40 * yank, faF: -8 + 30 * yank, uaB: lerp(6, -150, ss(0.2, 0.6, k)), faB: -10, head: -14, lean: -4 + 6 * yank }) }; }
  }
  const head = you ? [you.J.hc[0], you.J.hc[1] - you.J.HR * 0.2] : null;
  const L = lights(t, { inside });
  frame(g, t, T.FPS, {
    cam, amb: sh.id === 'dim' ? [0.18, 0.2, 0.32] : [0.27, 0.28, 0.42], L,
    world: g2 => world(g2, t, cam),
    items: [
      ...T.LAMPS.map(x => ({ y: 1495, d: g2 => lampPole(g2, x) })),
      ...(you ? [{ y: T.FEET, d: g2 => figure(g2, you, L) }] : []),
    ],
    emissive: g2 => {
      for (const x of T.LAMPS) lampE(g2, x, 1);
      for (const s of T.SIGNS) neon(g2, s.text, s.x, T.SIGN_Y, s.size, s.col, signLv(s, t), z);
      const lv = T.goalLv(t); glow(g2, T.DOOR_X, 1240, 320, [1, 0.72, 0.4], 0.3 * Math.min(1.6, lv)); glow(g2, T.DOOR_X, 1240, 110, [1, 0.85, 0.6], 0.45 * Math.min(1.6, lv));
      if (t < T.DOOR_OPEN) for (const [x, y, w, h] of [[T.DOOR_X - 67, 1123, 3, 239], [T.DOOR_X + 64, 1123, 3, 239], [T.DOOR_X - 65, 1358, 130, 4]]) { g2.fillStyle = rgba([1, 0.8, 0.5], 0.8 * Math.min(1, lv)); g2.fillRect(x, y, w, h); }
      if (inside) glow(g2, inside.J.hF[0], inside.J.hF[1], 30, [0.55, 0.75, 1], 0.6);
      threads(g2, t, head);
      for (const x of T.LAMPS) reflection(g2, x, 1, [1, 0.8, 0.55], 26, t);
      for (const s of T.SIGNS) reflection(g2, s.x, signLv(s, t), s.col, 110, t);
      reflection(g2, T.DOOR_X, Math.min(1.4, lv) * 0.8, [1, 0.72, 0.42], 70, t);
    },
    particles: (g2, toW) => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, you),
  });
}

// ---------- text ----------
function ui(g, t, cam, you) {
  const z = cam[2];
  block(g, t, 0.3, 2.5, [[['ONE ', WHITE], ['GOAL.', GOLD]]], 330, 96, 0);
  if (t < 2.6 || (t >= 15.4 && t < 17.4) || t >= 34.2) { const [x, y] = toScreen(cam, T.DOOR_X, 1080); tag(g, x, y, 'GOAL', t < 2.6 ? 0.9 : t < 17.4 ? 15.5 : 34.3, t, z, true); }
  if (you) { const [x, y] = tagPos(you.J, cam); if (t < 38) tag(g, x, y, 'YOU', 2.9, t, z, false); }
  block(g, t, 2.9, 11.5, [[['DAY ', WHITE], ['1', GOLD]]], 330, 104, 0);
  dayCounter(g, t, 11.7, 15.0, 'DAY ', 2, 30, 15.35);
  block(g, t, 15.5, 17.35, [[['DAY ', WHITE], ['30', GOLD]]], 330, 104, 0);
  block(g, t, 17.5, 24.3, [[['DAY ', WHITE], ['31', GOLD]]], 330, 104, 0);
  dayCounter(g, t, 24.5, 33.9, 'DAY ', 32, 89, 34.15);
  block(g, t, 34.3, 37.9, [[['DAY ', WHITE], ['90', GOLD]]], 330, 104, 0);
  closing(g, t, 38.3, [[['EVERY SIGN WANTS YOU.', WHITE]], [['ONLY ONE ROAD', WHITE]], [['IS ', WHITE], ['YOURS.', GOLD]]]);
}
