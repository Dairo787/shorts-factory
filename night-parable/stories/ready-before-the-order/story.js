// "Ready Before the Order": a night street with two open garages side by side under the same CANDLES sign. Inside each:
// the same empty workbench, pegboard, shelf, stool and a hanging bulb. The right one fills with tools, wax, jars, boxes and
// lit candles (gold); the left one stays empty under a cold phone glow. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, reflection, upperWindow, glass, glow, bulbGlass, bulbE, lampPole, lampE, neon, dust, sparks, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1800, F = T.FEET, G = T.GAR, B = T.BENCH, P = T.PEG, SH = T.SHELF, DX = [-T.SHIFT, 0];
let BR, SKY;
export function init() {
  initPost(); SKY = makeSkyline(2600, 77);
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: X1 - X0, top: 520, h: 16, s: 30, l: 21 }], { y0: 500, y1: 1440, S: 1.2, seed: 19 });
}
const pieceIn = (k, t) => { const p = T.PIECES.find(p => p.k === k); return ss(p.t - 0.05, p.t + 0.25, t); };
const signLit = t => ss(T.SOLD - 0.1, T.SOLD + 0.3, t);

// ---------- props ----------
function jar(g, x, yb, fill, flame, t, k) {
  g.fillStyle = 'rgba(205,220,230,0.25)'; rr(g, x - 11, yb - 30, 22, 30, 4); g.fill();
  if (fill > 0) { g.fillStyle = '#efe0b8'; g.fillRect(x - 9, yb - 3 - 22 * fill, 18, 22 * fill); }
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x - 8, yb - 27, 2, 22);
  if (flame > 0) { g.fillStyle = '#2a2018'; g.fillRect(x - 1, yb - 30, 2, 5); const f = 1 + 0.12 * Math.sin(t * 13 + k * 2);
    g.fillStyle = rgba([1, 0.8, 0.4], flame); g.beginPath(); g.ellipse(x, yb - 35, 3.2, 6 * f, 0, 0, TAU); g.fill(); }
}
function box(g, x, yb, w, h, tape = true) {
  g.fillStyle = '#9a7048'; g.fillRect(x - w / 2, yb - h, w, h); g.fillStyle = '#7a5434'; g.fillRect(x - w / 2, yb - h, w, 6);
  if (tape) { g.fillStyle = '#c9a774'; g.fillRect(x - 4, yb - h, 8, h); }
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.5; g.strokeRect(x - w / 2, yb - h, w, h);
}
function phoneIn(g, st) { if (!st) return; const a = st.s.act; if (a !== 'phone' && !(a === 'sit' && st.s.pose)) return;
  const [x, y] = st.J.hF; g.fillStyle = '#121216'; rr(g, x - 6, y - 14, 12, 20, 3); g.fill(); g.fillStyle = '#6a8cff'; g.fillRect(x - 4, y - 12, 8, 15); }
function phoneGlow(g, st, a = 1) { if (!st) return; const s = st.s.act; if (s !== 'phone' && !(s === 'sit' && st.s.pose)) return; glow(g, st.J.hF[0], st.J.hF[1] - 6, 70, [0.45, 0.6, 1], 0.45 * a); }

function garage(g, dx, t, right) {
  const x0 = G.x0 + dx, x1 = G.x1 + dx;
  // back wall and floor
  g.fillStyle = '#3a2c24'; g.fillRect(x0, G.top, x1 - x0, 1392 - G.top);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = x0 + 10; x < x1; x += 34) g.fillRect(x, G.top, 14, 1392 - G.top);
  g.fillStyle = '#2b2622'; g.fillRect(x0, 1392, x1 - x0, F - 1392); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x0, 1388, x1 - x0, 6);
  // rolled-up door
  g.fillStyle = '#4a4a50'; g.fillRect(x0, G.top, x1 - x0, 34); g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = G.top + 6; y < G.top + 34; y += 8) g.fillRect(x0, y, x1 - x0, 2);
  // bulb cord
  const bx = T.BULB[0] + dx; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, G.top + 34); g.lineTo(bx, T.BULB[1] - 10); g.stroke(); bulbGlass(g, bx, T.BULB[1], 1.3);
  // pegboard
  g.fillStyle = '#6e5236'; g.fillRect(P.x0 + dx, P.y0, P.x1 - P.x0, P.y1 - P.y0); g.fillStyle = 'rgba(0,0,0,0.35)';
  for (let y = P.y0 + 10; y < P.y1; y += 14) for (let x = P.x0 + dx + 10; x < P.x1 + dx; x += 14) g.fillRect(x - 1.5, y - 1.5, 3, 3);
  // shelves
  for (const y of SH.ys) { g.fillStyle = '#6a4a2c'; g.fillRect(SH.x0 + dx, y, SH.x1 - SH.x0, 9); g.fillStyle = '#3a2818'; g.fillRect(SH.x0 + dx + 10, y + 9, 6, 16); g.fillRect(SH.x1 + dx - 16, y + 9, 6, 16); }
  // bench
  g.fillStyle = '#7a5434'; g.fillRect(B.x0 + dx, B.y, B.x1 - B.x0, 14); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(B.x0 + dx, B.y, B.x1 - B.x0, 3);
  g.fillStyle = '#3a2818'; g.fillRect(B.x0 + dx + 8, B.y + 14, 10, F - B.y - 14); g.fillRect(B.x1 + dx - 18, B.y + 14, 10, F - B.y - 14); g.fillRect(B.x0 + dx + 8, 1395, B.x1 - B.x0 - 16, 7);
  // stool
  const sx = T.STOOL_X + T.SHIFT + dx; g.fillStyle = '#5a3e26'; g.fillRect(sx - 22, 1384, 44, 8); g.fillStyle = '#2a1e14'; g.fillRect(sx - 18, 1392, 5, F - 1392); g.fillRect(sx + 13, 1392, 5, F - 1392);
  if (right) prepared(g, t);
  // frame
  g.fillStyle = '#1a1310'; g.fillRect(x0 - 14, G.top - 14, x1 - x0 + 28, 14); g.fillRect(x0 - 14, G.top, 14, F - G.top); g.fillRect(x1, G.top, 14, F - G.top);
  // sign
  const cx = (x0 + x1) / 2; g.fillStyle = '#211a16'; rr(g, cx - 140, 900, 280, 60, 8); g.fill(); g.strokeStyle = '#4a3a2c'; g.lineWidth = 3; g.stroke();
  const lit = right ? signLit(t) : 0; g.save(); g.font = '800 34px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = lit > 0.5 ? 'rgba(0,0,0,0)' : '#8a7a68'; g.fillText('CANDLES', cx, 931); g.restore();
}
function prepared(g, t) {
  const tl = pieceIn('tools', t); if (tl > 0) { g.save(); g.globalAlpha = tl;
    g.fillStyle = '#9aa0a8'; g.fillRect(678, 1150, 34, 26); g.fillRect(670, 1150, 50, 5); g.fillStyle = '#2a2a2e'; g.fillRect(712, 1158, 16, 4);   // pot
    g.strokeStyle = '#b8b0a0'; g.lineWidth = 4; g.beginPath(); g.moveTo(752, 1124); g.lineTo(752, 1178); g.stroke(); g.fillStyle = '#b8b0a0'; g.beginPath(); g.arc(752, 1184, 9, 0, Math.PI); g.fill();   // ladle
    g.strokeStyle = '#c8ccd2'; g.lineWidth = 4; g.beginPath(); g.moveTo(790, 1130); g.lineTo(808, 1176); g.moveTo(808, 1130); g.lineTo(790, 1176); g.stroke();
    g.strokeStyle = '#c4303a'; g.lineWidth = 3.5; g.beginPath(); g.arc(788, 1184, 6, 0, TAU); g.arc(810, 1184, 6, 0, TAU); g.stroke();   // scissors
    g.fillStyle = '#d8d2c4'; rr(g, 836, 1124, 8, 58, 4); g.fill(); g.fillStyle = '#c4303a'; g.beginPath(); g.arc(840, 1184, 6, 0, TAU); g.fill();   // thermometer
    g.restore(); }
  const wx = pieceIn('wax', t); if (wx > 0) { g.save(); g.globalAlpha = wx; for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#e8d9b0' : '#f2e6c4'; g.fillRect(704 - k * 2, B.y - 15 - k * 15, 48, 14); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(704 - k * 2, B.y - 3 - k * 15, 48, 2); } g.restore(); }
  const jr = pieceIn('jars', t); if (jr > 0) { g.save(); g.globalAlpha = jr;
    for (let k = 0; k < 5; k++) { const on = t >= T.DAYS[0] ? ss(T.DAYS[0] + k * 0.25, T.DAYS[0] + k * 0.25 + 0.3, t) : 0; jar(g, 782 + k * 28, B.y, on, on, t, k); } g.restore(); }
  const bx = pieceIn('boxes', t); if (bx > 0) { g.save(); g.globalAlpha = bx; box(g, 972, F, 60, 44); box(g, 970, F - 44, 54, 40); box(g, 974, F - 84, 48, 36, false); g.restore(); }
  const n = T.candlesAt(t); for (let k = 0; k < n; k++) { const row = k < 4 ? 0 : 1, q = k % 4, born = T.DAYS[0] + k * (T.DAYS[1] - 0.4 - T.DAYS[0]) / T.CANDLES;
    g.save(); g.globalAlpha = ss(born, born + 0.2, t); jar(g, SH.x0 + 14 + q * 29, SH.ys[row], 1, 1, t, k + 9); g.restore(); }
}

// ---------- set ----------
function world(g, t) {
  sky(g, X0, X1, [1180, 120]);
  g.drawImage(SKY, X0, 520 - 430, X1 - X0, 440);
  g.drawImage(BR, X0, 500, X1 - X0, 940);
  // upper windows: two above each garage, a few elsewhere
  const W = [[-560, 640], [-420, 640], [130, 640], [330, 640], [650, 640], [850, 640], [1180, 640], [1380, 640], [1600, 640]];
  W.forEach(([x, y], i) => upperWindow(g, { x, y, w: 110, h: 150 }, hash(i + 3) > 0.45));
  // pillar between the garages and the far ends
  for (let k = 0; k < 2; k++) garage(g, DX[k], t, k === 1);
  // sidewalk and street
  g.fillStyle = '#4a4542'; g.fillRect(X0, F, X1 - X0, 60); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
  for (let x = Math.floor(X0 / 118) * 118; x < X1; x += 118) { g.beginPath(); g.moveTo(x, F + 2); g.lineTo(x - 14, F + 60); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F, X1 - X0, 6);
  g.fillStyle = '#5f5955'; g.fillRect(X0, F + 60, X1 - X0, 14); g.fillStyle = 'rgba(255,240,220,0.12)'; g.fillRect(X0, F + 60, X1 - X0, 3);
  const st = g.createLinearGradient(0, F + 74, 0, 2100); st.addColorStop(0, '#24252c'); st.addColorStop(1, '#0c0d11'); g.fillStyle = st; g.fillRect(X0, F + 74, X1 - X0, 700);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = -620; x < X1; x += 230) g.fillRect(x, 1740, 120, 8);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], tr = ss(T.TURN, T.TURN + 0.6, t), c = T.candlesAt(t) / T.CANDLES;
  pts.push({ x: T.BULB[0], y: T.BULB[1] + 40, r: 420 + 120 * c, c: [1, 0.78, 0.5], I: 0.5 + 0.25 * tr });
  pts.push({ x: T.BULB[0] - T.SHIFT, y: T.BULB[1] + 40, r: 400, c: [1, 0.78, 0.5], I: 0.5 - 0.18 * tr + 0.15 * ss(T.STANDS, T.STANDS + 0.4, t) });
  pts.push({ x: 540, y: 1060, r: 520, c: [1, 0.8, 0.55], I: 0.4 });
  if (c > 0) pts.push({ x: 900, y: 1200, r: 300, c: [1, 0.72, 0.38], I: 0.45 * c });
  if (signLit(t) > 0) pts.push({ x: 800, y: 930, r: 360, c: [1, 0.75, 0.4], I: 0.4 * signLit(t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), sl = charAt(T.LEFT, t), sc = charAt(T.CUSTOMER, t), L = lights(t);
  // the boxed candle: hero hand -> customer hand, then carried
  const boxAt = () => {
    if (t < T.HAND || !st) return null;
    if (t < T.HAND + 0.5) return [lerp(st.J.hF[0], 850, ss(T.HAND, T.HAND + 0.5, t)), st.J.hF[1]];
    if (sc) return [sc.J.hF[0] + 4, sc.J.hF[1] - 2]; return null;
  };
  frame(g, t, T.FPS, {
    cam, L, amb: [0.3, 0.3, 0.42],
    world: g2 => { world(g2, t); lampPole(g2, 540); },
    items: [
      { y: 1440, d: g2 => { if (sl) { figure(g2, sl, L, { cap: true }); phoneIn(g2, sl); } } },
      { y: 1441, d: g2 => { if (st) { figure(g2, st, L, { cap: true }); phoneIn(g2, st); } } },
      { y: 1478, d: g2 => { if (sc) figure(g2, sc, L, {}); const b = boxAt(); if (b) { box(g2, b[0], b[1] + 14, 30, 26); } } },
    ],
    emissive: g2 => {
      lampE(g2, 540, 0.9);
      reflection(g2, 540, 0.8, [1, 0.8, 0.55], 70, t, 1516);
      reflection(g2, 800, 0.5 + 0.5 * T.candlesAt(t) / T.CANDLES, [1, 0.72, 0.38], 150, t, 1516);
      reflection(g2, 280, 0.45, [1, 0.75, 0.5], 130, t, 1516);
      const tr = ss(T.TURN, T.TURN + 0.6, t);
      bulbE(g2, T.BULB[0], T.BULB[1], 0.85 + 0.25 * tr, 1.3); bulbE(g2, T.BULB[0] - T.SHIFT, T.BULB[1], 0.85 - 0.35 * tr + 0.35 * ss(T.STANDS, T.STANDS + 0.4, t), 1.3);
      phoneGlow(g2, sl); phoneGlow(g2, st);
      if (t >= T.TURN && t < T.TURN + 1.5) { const u = (t - T.TURN) / 1.5; glow(g2, 800, 1240, 380, [1, 0.76, 0.4], 0.75 * (1 - u)); sparks(g2, 800, 1240, T.TURN, t, [1, 0.85, 0.5], 24, 1.0); }
      const PX = { tools: [755, 1165], wax: [728, 1270], jars: [840, 1280], boxes: [972, 1370] };
      for (const p of T.PIECES) { const [x, y] = PX[p.k]; if (t >= p.t) { glow(g2, x, y, 80, [1, 0.76, 0.4], 0.14 + (t < p.t + 0.9 ? 0.5 * (1 - (t - p.t) / 0.9) : 0)); if (t < p.t + 0.9) sparks(g2, x, y, p.t, t, [1, 0.85, 0.5], 14, 0.9); } }
      const n = T.candlesAt(t); for (let k = 0; k < n; k++) { const row = k < 4 ? 0 : 1, q = k % 4; glow(g2, SH.x0 + 14 + q * 29, SH.ys[row] - 35, 34, [1, 0.75, 0.4], 0.5); }
      if (t >= T.DAYS[0]) for (let k = 0; k < 5; k++) glow(g2, 782 + k * 28, B.y - 35, 30, [1, 0.75, 0.4], 0.5 * ss(T.DAYS[0] + k * 0.25, T.DAYS[0] + k * 0.25 + 0.3, t));
      const sg = signLit(t); if (sg > 0) neon(g2, 'CANDLES', 800, 931, 34, [1, 0.75, 0.35], sg, cam[2]);
      if (t >= T.SOLD && t < T.SOLD + 1.0) sparks(g2, 800, 931, T.SOLD, t, [1, 0.85, 0.5], 20, 1.0);
      // the coin: customer hand -> hero hand
      if (t >= T.COIN && t < T.COIN + 0.45) { const u = (t - T.COIN) / 0.45, x = lerp(840, 890, u), y = lerp(1320, 1300, u) - 40 * 4 * u * (1 - u); glow(g2, x, y, 26, [1, 0.8, 0.4], 0.9); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 7, 0, TAU); g2.fill(); }
      for (const p of T.PARCELS) { const u = (t - p) / 0.9; if (u < 0 || u > 1) continue; const x = lerp(975, 1180, u), y = lerp(1300, 980, u) - 120 * 4 * u * (1 - u);
        g2.save(); g2.globalAlpha = 1 - ss(0.7, 1, u); glow(g2, x, y, 40, [1, 0.75, 0.4], 0.6); g2.globalCompositeOperation = 'source-over'; box(g2, x, y + 12, 28, 24); g2.restore(); g2.globalCompositeOperation = 'lighter'; }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st, sl, sc),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function ui(g, t, cam, st, sl, sc) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const htag = (s, label, t0, gold, tEnd = 99) => { if (!s || t >= tEnd || t < t0) return; const [sx, sy] = tagPos(s.J, cam); put(sx, sy, label, t0, gold); };
  block(g, t, 0.3, 2.5, [[['SAME ', WHITE], ['IDEA.', GOLD]], [['SAME EMPTY BENCH.', WHITE]]], 300, 84, 100);
  block(g, t, 2.6, T.TURN - 0.05, [[['NO ORDERS ', WHITE], ['YET.', GOLD]]], 300, 90, 0);
  if (id === 'open') { htag(st, 'ORDERS: 0', T.PHONE + 0.4, false); htag(sl, 'ORDERS: 0', T.PHONE + 0.4, false, T.SIT + 0.3); htag(sl, 'WAITING TO FEEL READY', T.SIT + 0.3, false); }
  block(g, t, T.TURN, T.DAYS[0] - 0.1, [[['ONE GETS ', WHITE], ['READY.', GOLD]]], 300, 92, 0);
  if (id === 'ready') {
    const PT = { tools: [755, 1088], wax: [700, 1245], jars: [850, 1245], boxes: [972, 1268] };
    for (const p of T.PIECES) wtag(PT[p.k][0], PT[p.k][1], p.label, p.t + 0.1, true, p.t + 1.2);
    dayCounter(g, t, T.DAYS[0], T.DAYS[1] - 0.2, 'DAY ', 1, 7, T.WAIT_SHOT - 0.02);
    wtag(943, 1040, 'STOCK READY', T.DAYS[1] - 0.3, true);
  }
  if (id === 'wait') {
    block(g, t, T.WAIT_SHOT + 0.05, T.STREET - 0.05, [[['DAY ', WHITE], ['7.', GOLD]], [['STILL WAITING.', WHITE]]], 250, 88, 100);
    wtag((B.x0 + B.x1) / 2 - T.SHIFT, 1255, 'EMPTY BENCH', T.WAIT_SHOT + 0.5, false);
  }
  if (id === 'street') {
    block(g, t, T.STREET + 0.1, T.CUST.walk2[1], [[['THEN A ', WHITE], ['CUSTOMER.', GOLD]]], 300, 90, 0);
    wtag(280, 1225, 'NOTHING TO SELL', T.CUST.stop1[0] + 0.4, false, T.CUST.walk2[0] + 0.5);
    block(g, t, T.SOLD, T.MONTHS[0] - 0.05, [[['FIRST ', WHITE], ['SALE.', GOLD]]], 300, 96, 0);
    htag(st, 'SOLD $25', T.SOLD, true);
  }
  if (id === 'months') {
    dayCounter(g, t, T.MONTHS[0], T.MONTHS[1], 'MONTH ', 1, 6, T.END - 0.1);
    wtag(800, 862, 'SALES ' + T.money(T.salesAt(t)), T.MONTHS[0] + 0.2, true);
    wtag(280, 862, 'SALES $0', T.MONTHS[0] + 0.2, false);
  }
  closing(g, t, T.END, [[["DON'T WAIT.", WHITE]], [['GET ', WHITE], ['READY.', GOLD]]], 310, 84, 104);
}
