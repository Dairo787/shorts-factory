// "Pay It While It's Small": one room at night. Front door on the left, a SAVINGS jar on a wall shelf, a table under a
// pendant lamp with the bill envelope propped on it, a couch on the right. A cold shadow spreads from the unpaid envelope
// and swallows the room month by month. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1900, F = T.FEET, RED = '#ff5a5a', money = n => '$' + n.toLocaleString('en-US');
export function init() { initPost(); }
const D = t => T.dark(t);
const envOn = t => (t >= T.DROP1 && t < 29.0) || t >= T.NEXT_DROP;
const envX = t => (t < T.PUSH ? T.ENV.x - 35 : t < T.PUSH + 0.35 ? lerp(T.ENV.x - 35, T.ENV.x, eio((t - T.PUSH) / 0.35)) : T.ENV.x);
const isNew = t => t >= T.NEXT_DROP;                                  // the second (next month) bill
const paidAt = t => (isNew(t) ? t >= T.NEXT_PAID : t >= T.PAID && t < T.NEXT_DROP);
const phoneLit = t => { const st = charAt(T.HERO, t); return st && st.s.act === 'sit' && (t < T.CUT || t >= T.END); };

// ---------- props ----------
function envelope(g, x, by, k, nStamps, paid, drop) {          // propped up on the table, x centre, by bottom
  const w = 96 * k, h = 62 * k; g.save(); g.translate(x, by - drop); g.rotate(-0.05);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2 + 4, -h + 4, w, h);
  g.fillStyle = '#ece4d2'; g.fillRect(-w / 2, -h, w, h);
  g.fillStyle = '#ddd2ba'; g.beginPath(); g.moveTo(-w / 2, -h); g.lineTo(0, -h * 0.45); g.lineTo(w / 2, -h); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.2)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(0, -h * 0.45); g.lineTo(w / 2, 0); g.stroke();
  g.fillStyle = '#2a1c14'; g.font = `800 ${9 * k}px IT`; g.textAlign = 'center'; g.fillText('BILL', -w * 0.3, -h * 0.12);
  for (let i = 0; i < nStamps; i++) { g.save(); g.translate(w * (0.18 - 0.02 * i), -h * (0.72 - 0.2 * i)); g.rotate(-0.25 + 0.18 * i);
    g.strokeStyle = 'rgba(200,30,30,0.9)'; g.lineWidth = 2.5; g.strokeRect(-17 * k * 0.8, -7 * k * 0.8, 34 * k * 0.8, 14 * k * 0.8);
    g.fillStyle = 'rgba(200,30,30,0.95)'; g.font = `800 ${9.5 * k * 0.8}px IT`; g.fillText('LATE', 0, 3.4 * k * 0.8); g.restore(); }
  if (paid > 0) { g.save(); g.globalAlpha = Math.min(1, paid); g.translate(0, -h * 0.5); g.rotate(-0.2); const s = 1 + 0.5 * (1 - Math.min(1, paid)); g.scale(s, s);
    g.strokeStyle = '#d99a32'; g.lineWidth = 3.5; g.strokeRect(-26, -11, 52, 22); g.fillStyle = '#e8a83a'; g.font = '800 15px IT'; g.fillText('PAID', 0, 5.5); g.restore(); }
  g.textAlign = 'left'; g.restore();
}
function jar(g, t) {
  const { x, y } = T.JAR, w = 70, h = 86, f = jarFill(t);
  g.fillStyle = '#2b1d14'; g.fillRect(x - 80, y, 160, 10); g.fillStyle = '#1c130e'; g.fillRect(x - 70, y + 10, 8, 20); g.fillRect(x + 62, y + 10, 8, 20);
  g.fillStyle = 'rgba(30,24,22,0.85)'; rr(g, x - w / 2, y - h, w, h, 10); g.fill();
  if (f > 0.01) { g.save(); rr(g, x - w / 2 + 4, y - h, w - 8, h - 4, 8); g.clip(); const fh = (h - 8) * f; g.fillStyle = '#d99a32'; g.fillRect(x - w / 2, y - 3 - fh, w, fh);
    for (let k = 0; k < fh / 9; k++) for (let j = 0; j < 4; j++) { g.fillStyle = (k + j) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x - 24 + j * 16 + (k % 2) * 5, y - 8 - k * 9, 7, 4, 0, 0, TAU); g.fill(); } g.restore(); }
  g.fillStyle = '#f2ead8'; rr(g, x - 30, y - 52, 60, 20, 4); g.fill(); g.fillStyle = '#2a1c14'; g.font = '800 12px IT'; g.textAlign = 'center'; g.fillText('SAVINGS', x, y - 38); g.textAlign = 'left';
  g.strokeStyle = 'rgba(230,240,255,0.7)'; g.lineWidth = 3; rr(g, x - w / 2, y - h, w, h, 10); g.stroke();
  g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2 + 5, y - h - 10, w - 10, 11);
}
const jarFill = t => 0.85 - 0.4 * ss(T.PAYC[0], T.PAYC[1], t) - 0.08 * ss(T.NEXT_PAY[0], T.NEXT_PAY[1], t);
function couch(g) {
  const { x0, x1 } = T.COUCH;
  g.fillStyle = '#3a2430'; rr(g, x0, 1270, x1 - x0, 110, 16); g.fill();            // back
  g.fillStyle = '#4a2e3a'; rr(g, x0 - 10, 1370, x1 - x0 + 20, 44, 10); g.fill();   // seat
  g.fillStyle = '#3a2430'; rr(g, x0 - 24, 1330, 34, 90, 10); g.fill(); rr(g, x1 - 10, 1330, 34, 90, 10); g.fill();
  g.fillStyle = 'rgba(255,220,200,0.08)'; g.fillRect(x0 + 10, 1278, x1 - x0 - 20, 4);
  g.fillStyle = '#1c130e'; g.fillRect(x0, 1414, 10, 26); g.fillRect(x1 - 10, 1414, 10, 26);
}
function door(g, t) {
  const x = T.DOOR, open = (t > 0.1 && t < 1.0) || (t > 28.9 && t < 29.6);
  g.fillStyle = '#17110f'; g.fillRect(x - 60, 1150, 120, 290);
  if (open) { g.fillStyle = '#141a30'; g.fillRect(x - 50, 1160, 100, 280); g.fillStyle = '#4a2c1c'; g.fillRect(x - 50, 1160, 22, 280); }
  else { g.fillStyle = '#4a2c1c'; g.fillRect(x - 50, 1160, 100, 280); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 38, 1176, 76, 100); g.fillRect(x - 38, 1296, 76, 120);
    g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(x + 36, 1300, 5, 0, TAU); g.fill(); }
}
// the creeping shadow: a ragged dark blob around the envelope
function shadow(g, t) {
  const R = T.shadowR(t); if (R < 2) return;
  const cx = envX(t), cy = T.TABLE.y - 30;
  g.save(); g.beginPath();
  for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, r = R * (1 + 0.14 * Math.sin(5 * a + t * 1.3) + 0.08 * Math.sin(11 * a - t * 2.1) + 0.05 * Math.sin(23 * a + t * 3));
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.82; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.clip();
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.15); gr.addColorStop(0, 'rgba(4,6,16,0.8)'); gr.addColorStop(0.75, 'rgba(6,9,22,0.72)'); gr.addColorStop(1, 'rgba(10,14,34,0.35)');
  g.fillStyle = gr; g.fillRect(cx - R * 1.4, cy - R * 1.4, R * 2.8, R * 2.8); g.restore();
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#4a372c'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.04)'; for (let x = X0; x < X1; x += 40) g.fillRect(x, 0, 12, F);
  g.fillStyle = '#3a2a20'; g.fillRect(X0, 1250, X1 - X0, F - 1250); g.fillStyle = '#2a1e16'; g.fillRect(X0, 1244, X1 - X0, 8);
  g.fillStyle = '#261b15'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window behind the couch
  g.fillStyle = '#17110f'; g.fillRect(800, 930, 190, 230); g.fillStyle = '#141a30'; g.fillRect(810, 940, 170, 210);
  g.fillStyle = 'rgba(255,200,130,0.5)'; for (let k = 0; k < 8; k++) g.fillRect(820 + hash(k) * 150, 1030 + hash(k + 4) * 100, 6, 8);
  g.fillStyle = '#17110f'; g.fillRect(892, 940, 6, 210); g.fillRect(810, 1040, 170, 6);
  door(g, t); jar(g, t);
  // pendant lamp
  g.fillStyle = '#121012'; g.fillRect(T.LAMP[0] - 2, 300, 4, T.LAMP[1] - 340); g.beginPath(); g.moveTo(T.LAMP[0] - 46, T.LAMP[1] - 40); g.lineTo(T.LAMP[0] + 46, T.LAMP[1] - 40); g.lineTo(T.LAMP[0] + 18, T.LAMP[1] - 80); g.lineTo(T.LAMP[0] - 18, T.LAMP[1] - 80); g.fill();
  // table
  const { x0, x1, y } = T.TABLE; g.fillStyle = '#5a4130'; g.fillRect(x0, y, x1 - x0, 12); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(x0, y, x1 - x0, 3);
  g.fillStyle = '#2a1c13'; g.fillRect(x0 + 15, y + 12, 10, F - y - 12); g.fillRect(x1 - 25, y + 12, 10, F - y - 12);
  couch(g);
}
function envDraw(g, t) {
  if (!envOn(t)) return;
  const t0 = isNew(t) ? T.NEXT_DROP : T.DROP1, drop = t < t0 + 0.3 ? 60 * (1 - eio((t - t0) / 0.3)) : 0;
  const p = isNew(t) ? ss(T.NEXT_PAID, T.NEXT_PAID + 0.3, t) : t >= T.PAID ? ss(T.PAID, T.PAID + 0.3, t) : 0;
  envelope(g, isNew(t) ? T.ENV.x : envX(t), T.TABLE.y, isNew(t) ? 1 : T.envK(t), isNew(t) ? 0 : (t >= T.PAID ? T.stamps(T.PAID - 0.01) : T.stamps(t)), p, drop);
}
function phone(g, J, lit) {
  const [hx, hy] = J.hF; g.save(); g.translate(hx, hy); g.rotate(-0.3); g.fillStyle = '#0c0c10'; rr(g, -7, -13, 14, 24, 3); g.fill();
  g.fillStyle = lit ? '#bcd6ff' : '#15171d'; rr(g, -5.5, -11, 11, 20, 2); g.fill(); g.restore();
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], d = D(t);
  pts.push({ x: T.LAMP[0], y: T.LAMP[1], r: 820, c: [1, 0.8, 0.56], I: 0.85 * (1 - 0.6 * d) });
  if (d > 0) pts.push({ x: envX(t), y: 1200, r: 900, c: [0.35, 0.45, 1], I: 0.3 * d });
  pts.push({ x: 895, y: 1040, r: 260, c: [0.5, 0.6, 1], I: 0.2 });
  pts.push({ x: T.JAR.x, y: T.JAR.y - 40, r: 220, c: [1, 0.78, 0.42], I: 0.28 * (1 - 0.7 * d) });
  const st = charAt(T.HERO, t); if (st && phoneLit(t)) pts.push({ x: st.J.hF[0], y: st.J.hF[1] - 10, r: 200, c: [0.6, 0.75, 1], I: 0.35 });
  if (paidAt(t)) pts.push({ x: T.ENV.x, y: 1300, r: 360, c: [1, 0.78, 0.42], I: 0.45 * (isNew(t) ? ss(T.NEXT_PAID, T.NEXT_PAID + 0.5, t) * (1 - ss(32.6, 33.4, t)) : ss(T.PAID, T.PAID + 0.6, t) * (1 - ss(28.4, 29.0, t))) });
  if ((t < T.DROP1 + 2 || (t > 28.9 && t < 29.6)) && t > 0.1) pts.push({ x: T.DOOR, y: 1300, r: 200, c: [0.5, 0.6, 1], I: 0.15 });
  return { pts, rects };
}
function flyCoin(g, a, b, u, lift = 120) { const v = eio(u), x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v) - lift * Math.sin(Math.PI * v);
  glow(g, x, y, 30, [1, 0.8, 0.4], 0.8); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); }

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), d = D(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.36, 0.17, d), lerp(0.31, 0.18, d), lerp(0.36, 0.32, d)],
    world: g2 => world(g2, t),
    items: [{ y: 0.5, d: g2 => shadow(g2, t) }, { y: 1, d: g2 => { if (st) { figure(g2, st, L, { cap: true, noShadow: st.s.act === 'sit' }); if (st.s.act === 'sit') phone(g2, st.J, phoneLit(t)); } } },
      { y: 5, d: g2 => envDraw(g2, t) }],
    emissive: g2 => {
      glow(g2, T.LAMP[0], T.LAMP[1] - 34, 90, [1, 0.85, 0.6], 0.8 * (1 - 0.8 * d));
      if (envOn(t) && !paidAt(t) && T.stamps(t) > 0) glow(g2, envX(t), T.TABLE.y - 40, 60 + 40 * T.stamps(t), [1, 0.25, 0.2], 0.12 + 0.06 * T.stamps(t));
      if (st && phoneLit(t)) glow(g2, st.J.hF[0], st.J.hF[1] - 6, 46, [0.6, 0.75, 1], 0.5);
      for (let k = 0; k < 10; k++) { const s = T.PAYC[0] + k * 0.12, u = (t - s) / 0.5; if (u >= 0 && u <= 1) flyCoin(g2, [T.JAR.x, T.JAR.y - 90], [T.ENV.x, T.TABLE.y - 50], u, 90); }
      for (let k = 0; k < 3; k++) { const s = T.NEXT_PAY[0] + k * 0.15, u = (t - s) / 0.45; if (u >= 0 && u <= 1) flyCoin(g2, [T.JAR.x, T.JAR.y - 90], [T.ENV.x, T.TABLE.y - 30], u, 80); }
      if (t > T.PAID && t < T.PAID + 1) sparks(g2, T.ENV.x, T.TABLE.y - 50, T.PAID, t, [1, 0.82, 0.45], 18, 0.9);
      if (t > T.NEXT_PAID && t < T.NEXT_PAID + 1) sparks(g2, T.ENV.x, T.TABLE.y - 30, T.NEXT_PAID, t, [1, 0.82, 0.45], 14, 0.8);
      if (paidAt(t)) glow(g2, T.ENV.x, T.TABLE.y - 30, 90, [1, 0.78, 0.4], 0.35 * (isNew(t) ? ss(T.NEXT_PAID, T.NEXT_PAID + 0.5, t) : ss(T.PAID, T.PAID + 0.5, t)));
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.4, size = 40) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 260, 820), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.75, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function counter(g, t, t0, tEnd, word, n) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [[word, WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const envTag = (label, t0, gold, dy = 0) => { const k = isNew(t) ? 1 : T.envK(t), [x, y] = toScreen(cam, isNew(t) ? T.ENV.x : envX(t), T.TABLE.y - 62 * k - 34); tag(g, clamp(x, 200, 880), y + dy, label, t0, t, zt, gold); };
  block(g, t, 0.3, 4.5, [[['ONE SMALL ', WHITE], ['BILL.', GOLD]]], 330, 96, 0);
  if (id === 'home') envTag('PHONE BILL $60', T.DROP1 + 0.5, false);
  block(g, t, 4.8, 8.5, [[["HE'LL PAY IT", WHITE]], [['LATER.', GOLD]]], 300, 96, 106);
  counter(g, t, 8.8, 19.9, 'MONTH ', T.monthAt(t));
  if (id === 'months') { envTag(money(T.billAt(t)), 8.8, false);
    for (let i = 1; i < 4; i++) float(g, cam, envX(t) + 10, T.TABLE.y - 150, T.FEES[i - 1], RED, T.MONTHS[i] + 0.1, t);
    if (t > T.CUT + 0.3) { const [x, y] = toScreen(cam, 860, 1230); tag(g, clamp(x, 200, 880), y, 'SERVICE CUT', T.CUT + 0.3, t, zt); } }
  block(g, t, 20.2, 23.5, [[['IT GREW IN', WHITE]], [['THE ', WHITE], ['DARK.', GOLD]]], 300, 96, 106);
  if (id === 'dark') { envTag('$60 BECAME $280', 20.6, false, -56 * zt); envTag('$100 IN FEES', 21.2, false); }
  block(g, t, 23.8, 28.8, [[['HE FINALLY ', WHITE], ['PAYS.', GOLD]]], 330, 92, 0);
  if (id === 'pay') envTag(t < T.PAID ? '$280' : 'PAID $280', 23.8, t >= T.PAID);
  block(g, t, 29.2, 32.9, [[['NEXT MONTH:', WHITE]], [['PAID THE ', WHITE], ['SAME DAY.', GOLD]]], 300, 96, 106);
  if (id === 'next' && t > T.NEXT_DROP + 0.3) envTag(t < T.NEXT_PAID ? '$60' : 'PAID $60', T.NEXT_DROP + 0.3, t >= T.NEXT_PAID);
  closing(g, t, 33.4, [[['PAY IT WHILE', WHITE]], [["IT'S ", WHITE], ['SMALL.', GOLD]]], 310, 92, 106);
}
