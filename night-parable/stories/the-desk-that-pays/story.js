// "The Desk That Pays": one small home office at night. A desk with a laptop, a PAID jar and a waste bin; later a desk
// lamp, TO DO / DONE trays, a wall calendar and a labelled shelf appear one by one. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, closing, textRow } from '../../lib/night.js';

const X0 = -600, X1 = 1800, F = T.FEET, DY = T.DESK.y, RED = '#ff5a5a', money = n => '$' + n.toLocaleString('en-US');
export function init() { initPost(); }
const pop = (t, t0) => eob(clamp((t - t0) / 0.35));
const HANDS = [570, 1260];
const heapPos = k => [600 + ((k * 0.37 + hash(k + 5) * 0.4) % 1) * 300, DY - 6 - (k % 3) * 9];

// ---------- props ----------
function ticket(g, x, y, rot, state = 0, s = 1) {        // state: 0 white, 1 done (green check), -1 late (red)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = state < 0 ? '#e0605a' : '#f4efe4'; g.fillRect(-20, -26, 40, 52);
  g.fillStyle = state < 0 ? 'rgba(80,0,0,0.5)' : 'rgba(60,50,40,0.45)'; for (let i = 0; i < 4; i++) g.fillRect(-13, -17 + i * 9, i === 0 ? 26 : 20 - i * 2, 3);
  if (state > 0) { g.strokeStyle = '#3fbf5a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, 10); g.lineTo(-2, 18); g.lineTo(12, 2); g.stroke(); }
  if (state < 0) { g.fillStyle = '#fff2ee'; g.font = '800 12px IT'; g.textAlign = 'center'; g.fillText('LATE', 0, 18); g.textAlign = 'left'; }
  g.restore();
}
function laptop(g, t) {
  const x = T.LAPTOP; g.fillStyle = '#1c1c22'; g.fillRect(x - 52, DY - 8, 104, 8);
  g.fillStyle = '#26262e'; rr(g, x - 46, DY - 76, 92, 66, 5); g.fill();
  const lv = T.lampLv(t), blink = T.RAIN.some(r => t >= r - 0.15 && t < r + 0.1) ? 1 : 0;
  g.fillStyle = blink ? '#bcd8ff' : lv > 0.5 ? '#f2d9a8' : '#6f95d8'; g.fillRect(x - 40, DY - 70, 80, 54);
  g.fillStyle = 'rgba(20,30,60,0.6)'; g.fillRect(x - 24, DY - 56, 48, 28); g.fillStyle = blink ? '#ffffff' : 'rgba(255,255,255,0.7)';
  g.beginPath(); g.moveTo(x - 24, DY - 56); g.lineTo(x, DY - 40); g.lineTo(x + 24, DY - 56); g.lineWidth = 3; g.strokeStyle = g.fillStyle; g.stroke();
}
function jar(g, x, yb, f) {
  const h = 110, w = 84;
  g.fillStyle = 'rgba(30,24,22,0.85)'; rr(g, x - w / 2, yb - h, w, h, 12); g.fill();
  if (f > 0.005) { g.save(); rr(g, x - w / 2 + 4, yb - h, w - 8, h - 4, 9); g.clip(); const fh = (h - 8) * Math.min(1, f); g.fillStyle = '#d99a32'; g.fillRect(x - w / 2, yb - 3 - fh, w, fh);
    for (let k = 0; k < fh / 10; k++) for (let j = 0; j < 5; j++) { g.fillStyle = (k + j) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x - w / 2 + 10 + j * 16 + (k % 2) * 6, yb - 9 - k * 10, 8, 4.5, 0, 0, TAU); g.fill(); } g.restore(); }
  g.fillStyle = '#f2ead8'; rr(g, x - 32, yb - 66, 64, 24, 4); g.fill();
  g.fillStyle = '#2a1c14'; g.font = '800 17px IT'; g.textAlign = 'center'; g.fillText('PAID', x, yb - 48); g.textAlign = 'left';
  g.strokeStyle = 'rgba(230,240,255,0.7)'; g.lineWidth = 3.5; rr(g, x - w / 2, yb - h, w, h, 12); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x - w / 2 + 8, yb - h + 12, 6, h - 26);
  g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2 + 6, yb - h - 12, w - 12, 13);
}
function bin(g) {
  const x = T.BIN; g.fillStyle = '#2b2b30'; g.beginPath(); g.moveTo(x - 38, F - 90); g.lineTo(x + 38, F - 90); g.lineTo(x + 30, F); g.lineTo(x - 30, F); g.fill();
  g.strokeStyle = 'rgba(160,160,170,0.35)'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 14, F - 88); g.lineTo(x + i * 11.5, F - 2); g.stroke(); }
  g.fillStyle = '#3a3a42'; g.fillRect(x - 42, F - 96, 84, 8);
}
function binFill(g, t) {
  const n = T.lostAt(t) + (t >= T.SWEEP + 0.8 ? 3 : 0);
  for (let i = 0; i < Math.min(n, 9); i++) { g.fillStyle = i % 2 ? '#d8d2c4' : '#e0605a'; g.beginPath(); g.arc(T.BIN - 24 + (i % 4) * 16, F - 96 - Math.floor(i / 4) * 12 + 4, 10, 0, TAU); g.fill(); }
}
function clutterAt(g, t) {
  const c = T.clutter(t); if (c <= 0) return;
  const u = 1 - c, sh = x => x + u * u * (T.BIN - x);
  g.save(); g.globalAlpha = Math.min(1, c * 1.6);
  for (const [x, r] of [[700, 11], [905, 9], [985, 12], [780, 8]]) { g.fillStyle = '#cfc8b8'; g.beginPath(); g.arc(sh(x), DY - r + u * 40, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.5; g.stroke(); }
  for (const x of [830, 1010]) { g.fillStyle = '#e8e2d6'; g.fillRect(sh(x) - 13, DY - 34 + u * 40, 26, 34); g.fillStyle = '#5a3a24'; g.fillRect(sh(x) - 13, DY - 34 + u * 40, 26, 6); }
  for (let k = 0; k < 6; k++) { const [hx] = heapPos(k + 20); g.save(); g.translate(sh(hx), DY - 10 + u * 40); g.rotate((hash(k) - 0.5) * 1.2); g.fillStyle = '#d6cfbf'; g.fillRect(-22, -6, 44, 10); g.restore(); }
  g.restore();
}
function lamp(g, t) {
  const s = pop(t, T.LAMP_ON - 0.2); if (s <= 0) return; const x = T.LAMPX;
  g.save(); g.translate(x, DY); g.scale(s, s);
  g.fillStyle = '#1a1614'; g.fillRect(-26, -8, 52, 8); g.strokeStyle = '#1a1614'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -8); g.lineTo(10, -80); g.lineTo(-30, -120); g.stroke();
  g.fillStyle = '#2a221c'; g.beginPath(); g.moveTo(-18, -134); g.lineTo(-58, -100); g.lineTo(-36, -84); g.closePath(); g.fill();
  g.restore();
}
function tray(g, x, label, s) {
  if (s <= 0) return; g.save(); g.translate(x, DY); g.scale(s, s);
  g.fillStyle = '#2e2620'; g.fillRect(-52, -30, 104, 30); g.strokeStyle = '#6a5a48'; g.lineWidth = 3; g.strokeRect(-52, -30, 104, 30);
  g.fillStyle = '#f2ead8'; rr(g, -38, -22, 76, 18, 3); g.fill(); g.fillStyle = '#2a1c14'; g.font = '800 14px IT'; g.textAlign = 'center'; g.fillText(label, 0, -8); g.textAlign = 'left'; g.restore();
}
function stack(g, x, n, state) { for (let i = 0; i < Math.min(n, 14); i++) ticket(g, x + (i % 2 ? 3 : -3), DY - 50 - i * 5, (hash(i + x) - 0.5) * 0.08, state, 1); }
function calendar(g, t) {
  const s = pop(t, T.CALT); if (s <= 0) return; const { x, y } = T.CAL, cw = 24, ch = 28, done = t < 19.4 ? 0 : t < T.GROW[0] ? 7 : 7 + Math.floor(7 * ss(T.GROW[0], T.GROW[1], t));
  g.save(); g.translate(x + 84, y); g.scale(s, s); g.translate(-84, 0);
  g.fillStyle = '#1a1412'; g.fillRect(-6, -40, 7 * cw + 12, 2 * ch + 50); g.fillStyle = '#b8342c'; g.fillRect(0, -34, 7 * cw, 30);
  g.fillStyle = '#fff2e0'; g.font = '800 18px IT'; g.textAlign = 'center'; g.fillText('PLAN', 7 * cw / 2, -13);
  for (let d = 0; d < 14; d++) { const cx = (d % 7) * cw, cy = Math.floor(d / 7) * ch; g.fillStyle = '#efe6d4'; g.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);
    if (d < done) { g.strokeStyle = '#3fbf5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 6, cy + 15); g.lineTo(cx + 11, cy + 21); g.lineTo(cx + 19, cy + 7); g.stroke(); } }
  g.textAlign = 'left'; g.restore();
}
function shelf(g, t) {
  const s = pop(t, T.SHELFT); if (s <= 0) return; const { x0, x1, y } = T.SHELF;
  g.save(); g.translate((x0 + x1) / 2, y); g.scale(s, s); g.translate(-(x0 + x1) / 2, -y);
  g.fillStyle = '#3b2a1e'; g.fillRect(x0, y, x1 - x0, 10); g.fillStyle = '#2a1c13'; g.fillRect(x0 + 16, y + 10, 6, 20); g.fillRect(x1 - 22, y + 10, 6, 20);
  ['BOXES', 'TAPE', 'LABELS'].forEach((l, k) => { const bx = x0 + 14 + k * 76; g.fillStyle = ['#b98a52', '#a77a48', '#c09460'][k]; g.fillRect(bx, y - 52, 66, 52);
    g.fillStyle = '#f2ead8'; g.fillRect(bx + 6, y - 34, 54, 18); g.fillStyle = '#2a1c14'; g.font = '800 12px IT'; g.textAlign = 'center'; g.fillText(l, bx + 33, y - 21); });
  g.textAlign = 'left'; g.restore();
}
// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#3e3340'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 40) g.fillRect(x, 0, 12, F);
  g.fillStyle = '#231a16'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window (night outside)
  g.fillStyle = '#17110f'; g.fillRect(380, 800, 200, 230); g.fillStyle = '#141a30'; g.fillRect(390, 810, 180, 210);
  g.fillStyle = 'rgba(255,200,130,0.5)'; for (let k = 0; k < 9; k++) g.fillRect(400 + hash(k) * 160, 900 + hash(k + 4) * 110, 6, 8);
  g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(520, 850, 14, 0, TAU); g.fill();
  g.fillStyle = '#17110f'; g.fillRect(477, 810, 6, 210); g.fillRect(390, 910, 180, 6);
  calendar(g, t); shelf(g, t);
  // desk + chair
  g.fillStyle = '#3b2a1e'; g.fillRect(T.DESK.x0, DY, T.DESK.x1 - T.DESK.x0, 14); g.fillStyle = '#2a1c13'; g.fillRect(T.DESK.x0 + 14, DY + 14, 12, F - DY - 14); g.fillRect(T.DESK.x1 - 26, DY + 14, 12, F - DY - 14);
  g.fillRect(T.DESK.x1 - 170, DY + 14, 150, 70); g.fillStyle = 'rgba(255,220,180,0.08)'; g.fillRect(T.DESK.x1 - 160, DY + 44, 130, 3);
  const cx = T.HX - 40; g.fillStyle = '#2a1c13'; g.fillRect(cx - 10, 1394, 70, 8); g.fillRect(cx - 6, 1402, 6, 38); g.fillRect(cx + 54, 1402, 6, 38); g.fillRect(cx - 12, 1320, 7, 78);
  laptop(g, t); jar(g, T.JAR, DY, T.paidAt(t) / 1000); lamp(g, t);
  const ts = pop(t, T.TRAYS); tray(g, T.TODO, 'TO DO', ts); tray(g, T.DONE, 'DONE', ts);
  bin(g); binFill(g, t);
}
// tickets on the desk / in flight (drawn above the figure)
function tickets(g, t, st) {
  const hand = st ? st.J.hF : HANDS, id = shotAt(T.SHOTS, t).id;
  if (t < 10.6) {
    T.CHAOS.forEach((e, k) => { const [hx, hy] = heapPos(k), r = T.RAIN[k], rot = (hash(k + 1) - 0.5) * 0.9;
      if (t < r - 0.5) return;
      if (t < r) { const u = eio(clamp((t - r + 0.5) / 0.5)); ticket(g, lerp(hx - 40, hx, u), lerp(620, hy - 26, u), rot * u + 2 * (1 - u)); return; }
      if (t < e.t - 0.3) { ticket(g, hx, hy - 26, rot); return; }
      if (t < e.t) { const u = eio((t - e.t + 0.3) / 0.3); ticket(g, lerp(hx, hand[0], u), lerp(hy - 26, hand[1], u), rot * (1 - u)); return; }
      if (t < e.t + 0.25) { ticket(g, hand[0], hand[1], 0, (t - e.t) > 0.1 ? (e.ok ? 1 : -1) : 0); return; }
      if (t < e.t + 0.6) { const u = eio((t - e.t - 0.25) / 0.35), b = e.ok ? [T.JAR, DY - 110] : [T.BIN, F - 100];
        ticket(g, lerp(hand[0], b[0], u), lerp(hand[1], b[1], u) - 90 * Math.sin(Math.PI * u), u * 3 * (e.ok ? 0 : 1), e.ok ? 1 : -1, 1 - 0.6 * u); }
    });
  }
  if (t >= 19.4 && t < T.GROW[0]) {
    const inTodo = T.DROP2.filter(d => t >= d).length - T.FLOW2.filter(f => t >= f).length, done = T.FLOW2.filter(f => t >= f + 0.45).length;
    T.DROP2.forEach(d => { const u = (t - d + 0.35) / 0.35; if (u >= 0 && u < 1) ticket(g, T.TODO, lerp(1060, DY - 50, eio(u)), 0); });
    stack(g, T.TODO, inTodo, 0); stack(g, T.DONE, done, 1);
    T.FLOW2.forEach(f => { const u = t - f; if (u < 0 || u > 0.45) return;
      if (u < 0.12) { const v = eio(u / 0.12); ticket(g, lerp(T.TODO, hand[0], v), lerp(DY - 50, hand[1], v), 0); }
      else if (u < 0.3) ticket(g, hand[0], hand[1], 0, u > 0.2 ? 1 : 0);
      else { const v = eio((u - 0.3) / 0.15); ticket(g, lerp(hand[0], T.DONE, v), lerp(hand[1], DY - 50 - done * 5, v) - 40 * Math.sin(Math.PI * v), 0, 1); } });
  }
  if (t >= T.GROW[0]) {
    const done = 10 + T.STREAM.filter(s => t >= s + 0.55).length;
    stack(g, T.DONE, done, 1); stack(g, T.TODO, t < T.GROW[1] ? 2 : 0, 0);
    T.STREAM.forEach(s => { const u = t - s; if (u < 0 || u > 0.55) return;
      if (u < 0.3) ticket(g, T.TODO, lerp(1060, DY - 60, eio(u / 0.3)), 0);
      else { const v = eio((u - 0.3) / 0.25); ticket(g, lerp(T.TODO, T.DONE, v), DY - 60 - 60 * Math.sin(Math.PI * v), 0, 1); } });
  }
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], lv = T.lampLv(t), f = T.paidAt(t) / 1000;
  pts.push({ x: T.LAPTOP, y: DY - 50, r: 520, c: [0.45, 0.6, 1], I: 0.75 * (1 - 0.6 * lv) });
  if (lv > 0) { pts.push({ x: T.LAMPX - 50, y: DY - 90, r: 760, c: [1, 0.8, 0.55], I: 0.85 * lv }); pts.push({ x: 800, y: 900, r: 900, c: [1, 0.78, 0.52], I: 0.25 * lv }); }
  pts.push({ x: T.JAR, y: DY - 60, r: 260, c: [1, 0.76, 0.42], I: 0.15 + 0.4 * f });
  pts.push({ x: 480, y: 910, r: 300, c: [0.5, 0.6, 1], I: 0.22 });
  return { pts, rects };
}
function flyCoin(g, a, b, u, lift = 60) { const v = eio(u), x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v) - lift * Math.sin(Math.PI * v);
  glow(g, x, y, 28, [1, 0.8, 0.4], 0.8); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), lv = T.lampLv(t), f = T.paidAt(t) / 1000;
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.22, 0.34, lv), lerp(0.23, 0.3, lv), lerp(0.38, 0.34, lv)],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) figure(g2, st, L, { cap: true, noShadow: st.s.act === 'sit' }); } },
      { y: 2, d: g2 => { clutterAt(g2, t); tickets(g2, t, st); } }],
    emissive: g2 => {
      glow(g2, T.LAPTOP, DY - 44, 120, [0.5, 0.65, 1], 0.35 * (1 - 0.5 * lv));
      if (lv > 0) { glow(g2, T.LAMPX - 46, DY - 98, 70, [1, 0.88, 0.62], 0.9 * lv);
        const cone = g2.createLinearGradient(0, DY - 100, 0, DY); cone.addColorStop(0, `rgba(255,210,150,${0.28 * lv})`); cone.addColorStop(1, 'rgba(255,200,130,0.04)');
        g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMPX - 40, DY - 96); g2.lineTo(T.LAMPX - 56, DY - 104); g2.lineTo(T.LAMPX - 330, DY); g2.lineTo(T.LAMPX - 70, DY); g2.fill(); }
      if (f > 0) glow(g2, T.JAR, DY - 50, 50 + 50 * f, [1, 0.78, 0.4], 0.15 + 0.4 * f);
      if (t >= 19.4 && t < T.GROW[0]) T.FLOW2.forEach(fl => { const u = (t - fl - 0.3) / 0.25; if (u >= 0 && u <= 1) flyCoin(g2, [T.DONE, DY - 80], [T.JAR, DY - 110], u); });
      if (t >= T.GROW[0]) T.STREAM.forEach(s => { const u = (t - s - 0.5) / 0.3; if (u >= 0 && u <= 1) flyCoin(g2, [T.DONE, DY - 90], [T.JAR, DY - 110], u); });
      if (t > T.BUILD_END) sparks(g2, 800, 1000, T.BUILD_END, t, [1, 0.82, 0.45], 18, 0.9);
      if (t > T.FLOW2[9] + 0.6) sparks(g2, T.JAR, DY - 120, T.FLOW2[9] + 0.6, t, [1, 0.82, 0.45], 16, 0.8);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 0.7, size = 40) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 60 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function counter(g, t, t0, tEnd, word, n) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [[word, WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.4);
  const jarTag = (label, t0, gold) => { const [x, y] = toScreen(cam, T.JAR, DY - 175); tag(g, clamp(x, 180, 890), y, label, t0, t, zt, gold); };
  block(g, t, 0.3, 3.5, [[['10 ', WHITE], ['ORDERS.', GOLD]]], 330, 110, 0);
  block(g, t, 3.8, 10.4, [[['BUSY.', WHITE]], [['BARELY ', WHITE], ['PAID.', GOLD]]], 300, 96, 106);
  if (id === 'chaos') { const v = T.paidAt(t); jarTag('PAID ' + money(v), 3.9, v > 0);
    const n = T.lostAt(t); if (n > 0) { const [x, y] = toScreen(cam, T.BIN, F - 150); tag(g, clamp(x, 180, 900), y, n + ' LOST', T.CHAOS.find(e => !e.ok).t + 0.6, t, zt); }
    for (const e of T.CHAOS) e.ok ? float(g, cam, T.JAR - 95, DY - 70, '+$50', GOLD, e.t + 0.55, t) : float(g, cam, T.BIN - 90, F - 40, '-$50', RED, e.t + 0.55, t); }
  block(g, t, 10.7, 19.2, [[['HE BUILDS', WHITE]], [['THE ', WHITE], ['DESK.', GOLD]]], 300, 96, 106);
  block(g, t, 19.6, 27.0, [[['SAME 10 ORDERS.', WHITE]], [['ALL ', WHITE], ['DONE.', GOLD]]], 300, 88, 100);
  if (id === 'flow') { const v = T.paidAt(t); jarTag('PAID ' + money(v), 19.6, v > 0); T.FLOW2.forEach(fl => float(g, cam, T.JAR, DY - 225, '+$50', GOLD, fl + 0.5, t, 0.5)); }
  counter(g, t, 27.3, 31.9, 'WEEK ', T.weekAt(t));
  if (id === 'grow' || id === 'end') jarTag(money(T.paidAt(t)) + ' A WEEK', 27.3, true);
  closing(g, t, 32.4, [[['WEALTH LOOKS', WHITE]], [['LIKE ', WHITE], ['ORDER.', GOLD]]], 310, 92, 106);
}
