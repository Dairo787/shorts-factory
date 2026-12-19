// "The Second Light": one kitchen at night, a front door on the left, two wall lamps (JOB, SIDE) over a work table,
// a stock shelf on the right. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, neon, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -600, X1 = 1800, F = T.FEET, LY = T.LAMP_Y, LAP = [590, 1370], CLOCK = [265, 1070], SHELF = [880, 1090];
export function init() { initPost(); }
const sideLv = t => T.sideAt(t) / 3000;
const stockN = t => T.STOCK.filter(s => t >= s).length;
const signLv = t => (t < T.OPEN_SIGN ? 0 : t < T.OPEN_SIGN + 0.4 ? (Math.sin((t - T.OPEN_SIGN) * 60) > 0 ? 1 : 0.2) : 1);
const sleepy = t => ss(21, 22, t) * (1 - ss(26.8, 27.4, t));
const hour = t => (t < 4.6 ? 18 + t / 60 : t < 9 ? 18 + (t - 4.6) / 4.4 * 4 : t < 21 ? 22 + Math.sin(t) * 0.05 : t < 27 ? 1.5 + (t - 21) / 6 * 1.5 : 3.2);

// ---------- set ----------
function wallLamp(g, x, lv) {
  g.fillStyle = '#1b1612'; g.fillRect(x - 5, LY - 70, 10, 40); g.fillRect(x - 22, LY - 74, 44, 8);
  g.fillStyle = '#231b16'; g.beginPath(); g.moveTo(x - 38, LY); g.lineTo(x + 38, LY); g.lineTo(x + 18, LY - 34); g.lineTo(x - 18, LY - 34); g.fill();
  g.fillStyle = lv > 0.02 ? rgba([1, 0.9, 0.7], 0.4 + 0.6 * lv) : '#5a544c'; g.beginPath(); g.ellipse(x, LY + 4, 9, 7, 0, 0, TAU); g.fill();
}
function stockBox(g, x, yb, s, k) {
  const w = 46 * s, h = (34 + 10 * hash(k)) * s;
  g.fillStyle = '#86603d'; g.fillRect(x - w / 2, yb - h, w, h); g.fillStyle = '#b8936a'; g.fillRect(x - 3, yb - h, 6, h);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + w * 0.15, yb - h, w * 0.35, h);
}
function world(g, t) {
  g.fillStyle = '#4a372c'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.04)'; for (let x = X0; x < X1; x += 40) g.fillRect(x, 0, 12, F);
  g.fillStyle = '#261b15'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // front door (left)
  g.fillStyle = '#17110f'; g.fillRect(16, 1176, 148, 264); g.fillStyle = '#3a2619'; g.fillRect(30, 1190, 120, 250);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(44, 1210, 92, 90); g.fillRect(44, 1325, 92, 100); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(136, 1320, 5, 0, TAU); g.fill();
  // wall clock
  const [cx, cy] = CLOCK, h = hour(t);
  g.fillStyle = '#1a1412'; g.beginPath(); g.arc(cx, cy, 50, 0, TAU); g.fill(); g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(cx, cy, 43, 0, TAU); g.fill();
  g.fillStyle = '#2a2018'; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.fillRect(cx + Math.sin(a) * 34 - 2, cy - Math.cos(a) * 34 - 2, 4, 4); }
  const hand = (a, L, w) => { g.lineWidth = w; g.strokeStyle = '#1a1412'; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * L, cy - Math.cos(a) * L); g.stroke(); };
  hand(h / 12 * TAU, 21, 5); hand(h * TAU, 33, 3.5);
  // two wall lamps
  wallLamp(g, T.JOB_X, 1); wallLamp(g, T.SIDE_X, sideLv(t));
  // OPEN sign frame
  g.fillStyle = '#16120f'; rr(g, 530, 1150, 140, 62, 8); g.fill();
  // shelf with stock
  const [sx0, sx1] = SHELF;
  for (const y of [1210, 1300]) { g.fillStyle = '#2b1d14'; g.fillRect(sx0, y, sx1 - sx0, 10); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(sx0, y + 10, sx1 - sx0, 6); }
  for (let k = 0; k < stockN(t); k++) { const u = eob(clamp((t - T.STOCK[k]) / 0.3)); g.save(); g.translate(sx0 + 34 + (k % 4) * 52, k < 4 ? 1300 : 1210); g.scale(u, u); stockBox(g, 0, 0, 1, k); g.restore(); }
  // table, chair, laptop, packed parcel
  g.fillStyle = '#3b2a1e'; g.fillRect(520, 1370, 250, 10); g.fillStyle = '#2a1c13'; g.fillRect(530, 1380, 9, 60); g.fillRect(752, 1380, 9, 60);
  g.fillStyle = '#2a1c13'; g.fillRect(430, 1394, 70, 8); g.fillRect(434, 1402, 6, 38); g.fillRect(490, 1402, 6, 38); g.fillRect(428, 1330, 7, 68);
  g.fillStyle = '#222228'; g.fillRect(LAP[0] - 6, LAP[1] - 5, 82, 5);
  g.fillStyle = '#1a1a20'; g.beginPath(); g.moveTo(LAP[0] + 72, LAP[1] - 5); g.lineTo(LAP[0] + 86, LAP[1] - 60); g.lineTo(LAP[0] + 90, LAP[1] - 60); g.lineTo(LAP[0] + 78, LAP[1] - 5); g.fill();
  if (t > 6.5) stockBox(g, 720, 1370, 0.8, 99);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], sl = sideLv(t), dim = sleepy(t);
  pts.push({ x: T.JOB_X, y: LY + 30, r: 560, c: [1, 0.8, 0.56], I: 0.75 });
  if (sl > 0) pts.push({ x: T.SIDE_X, y: LY + 30, r: 200 + 360 * sl, c: [1, 0.76, 0.45], I: 0.25 + 0.55 * sl });
  pts.push({ x: LAP[0] + 80, y: LAP[1] - 40, r: 260, c: [0.55, 0.7, 1], I: t > 3.4 ? 0.45 : 0.1 });
  if (signLv(t) > 0) pts.push({ x: 600, y: 1180, r: 260, c: [1, 0.55, 0.3], I: 0.35 * signLv(t) });
  for (const s of T.SALES) if (t >= s + 0.5 && t < s + 0.9) pts.push({ x: T.SIDE_X, y: LY, r: 300, c: [1, 0.8, 0.45], I: 0.4 * (1 - (t - s - 0.5) / 0.4) });
  void dim;
  return { pts, rects };
}
function coinPos(s, t) {
  const v = (t - s) / 0.5; if (v < 0 || v > 1) return null;
  return [lerp(LAP[0] + 86, T.SIDE_X, eio(v)), lerp(LAP[1] - 40, LY + 6, eio(v)) - 90 * Math.sin(Math.PI * v)];
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), sl = sideLv(t), dim = sleepy(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.24 - 0.06 * dim, 0.22 - 0.06 * dim, 0.3 - 0.04 * dim],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) figure(g2, st, L, { cap: true, noShadow: ['write', 'sit'].includes(st.s.act) }); } }],
    emissive: g2 => {
      glow(g2, T.JOB_X, LY + 6, 90, [1, 0.85, 0.6], 0.8); glow(g2, T.JOB_X, LY + 30, 200, [1, 0.75, 0.45], 0.18);
      if (sl > 0) { glow(g2, T.SIDE_X, LY + 6, 40 + 60 * sl, [1, 0.8, 0.5], 0.3 + 0.55 * sl); glow(g2, T.SIDE_X, LY + 30, 220 * sl, [1, 0.72, 0.4], 0.2 * sl); }
      if (t > 3.4) glow(g2, LAP[0] + 86, LAP[1] - 32, 60, [0.55, 0.72, 1], 0.5);
      neon(g2, 'OPEN', 600, 1182, 40, [1, 0.45, 0.3], signLv(t), cam[2]);
      for (const s of T.SALES) {
        if (t >= s && t < s + 0.3) glow(g2, LAP[0] + 86, LAP[1] - 34, 70, [1, 0.85, 0.5], 0.8 * (1 - (t - s) / 0.3));
        const p = coinPos(s, t); if (p) { glow(g2, p[0], p[1], 34, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.ellipse(p[0], p[1], 8, 8, 0, 0, TAU); g2.fill(); }
      }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 0.9, size = 44) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, money = n => '$' + n.toLocaleString('en-US');
  block(g, t, 0.3, 4.5, [[['9 TO 5', WHITE]], [['PAYS THE ', WHITE], ['BILLS.', GOLD]]], 300, 96, 106);
  block(g, t, 4.8, 8.9, [[['6 PM TO 10 PM', WHITE]], [['HE ', WHITE], ['BUILDS.', GOLD]]], 300, 92, 104);
  dayCounter(g, t, 9.1, 15.6, 'MONTH ', 1, 12, 15.95);
  block(g, t, 16.1, 19.4, [[['YEAR ', WHITE], ['2', GOLD]]], 330, 104, 0);
  block(g, t, 19.6, 20.9, [[['TWO ', GOLD], ['INCOMES.', WHITE]]], 330, 96, 0);
  block(g, t, 21.2, 26.9, [[['IT PAYS', WHITE]], [['WHILE HE ', WHITE], ['SLEEPS.', GOLD]]], 300, 92, 104);
  if (id !== 'start' && id !== 'end' && id !== 'sleep') {
    const [jx, jy] = toScreen(cam, T.JOB_X, 1112), [sx, sy] = toScreen(cam, T.SIDE_X, 1112);
    tag(g, clamp(jx, 170, 910), jy, 'JOB $3,000', id === 'home' ? 1.4 : 0, t, Math.min(z, 1.5), true);
    tag(g, clamp(sx, 170, 910), sy, 'SIDE ' + money(T.sideAt(t)), id === 'home' ? 2.6 : 0, t, Math.min(z, 1.5), T.sideAt(t) > 0);
  }
  if (id === 'sleep') for (const s of T.SALES) if (s > 21) float(g, cam, T.SIDE_X, LY - 40, '+$40', GOLD, s + 0.5, t, 0.5);
  closing(g, t, 31.5, [[['ONE INCOME', WHITE]], [['IS ONE LIGHT.', WHITE]], [['BUILD A ', WHITE], ['SECOND.', GOLD]]]);
}
