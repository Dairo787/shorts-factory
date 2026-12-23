// "The Gap Between Paydays": one kitchen at night. A 30-day wall calendar on the left, a pendant lamp, a table with the
// money jar (and later the BUFFER jar), four WEEK envelopes pinned above the table. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, segAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, closing, textRow } from '../../lib/night.js';

const X0 = -600, X1 = 1800, F = T.FEET, RED = '#ff5a5a', LAMP = [690, 1010], money = n => '$' + n.toLocaleString('en-US');
export function init() { initPost(); }
const pinned = t => T.PINS.filter(p => t >= p).length;
const crossed = t => (t < T.M1[0] ? 0 : t < T.PAY2 ? T.day1(t) - 1 + (t >= T.GAP[1] ? 1 : 0) : t < T.M2[0] ? 0 : t < T.BUFT[0] ? T.day2(t) - 1 : 30);
const monthNo = t => (t < T.PAY2 ? 1 : t < T.BUFT[0] ? 2 : T.monthAt(t) + 1);

// ---------- props ----------
function coinsIn(g, x, yb, w, h, f) {          // gold coin fill inside a jar body (clipped by caller)
  const fh = (h - 8) * f; g.fillStyle = '#d99a32'; g.fillRect(x - w / 2, yb - 3 - fh, w, fh);
  for (let k = 0; k < fh / 10; k++) for (let j = 0; j < Math.floor(w / 16); j++) { g.fillStyle = (k + j) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x - w / 2 + 11 + j * 16 + (k % 2) * 6, yb - 9 - k * 10, 8, 4.5, 0, 0, TAU); g.fill(); }
}
function jar(g, x, yb, f, label) {
  const h = 120, w = 96;
  g.fillStyle = 'rgba(30,24,22,0.85)'; rr(g, x - w / 2, yb - h, w, h, 12); g.fill();
  if (f > 0.005) { g.save(); rr(g, x - w / 2 + 4, yb - h, w - 8, h - 4, 9); g.clip(); coinsIn(g, x, yb, w, h, Math.min(1, f)); g.restore(); }
  g.fillStyle = '#f2ead8'; rr(g, x - 36, yb - 70, 72, 24, 4); g.fill();
  g.fillStyle = '#2a1c14'; g.font = '800 17px IT'; g.textAlign = 'center'; g.fillText(label, x, yb - 52); g.textAlign = 'left';
  g.strokeStyle = 'rgba(230,240,255,0.7)'; g.lineWidth = 3.5; rr(g, x - w / 2, yb - h, w, h, 12); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x - w / 2 + 9, yb - h + 12, 6, h - 26);
  g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2 + 6, yb - h - 12, w - 12, 13);
}
function envelope(g, x, y, amt, k, s) {        // envelope with cash sticking out, x centre, y top
  const w = 92, h = 66; g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#2a1e16'; g.fillRect(-3, -16, 6, 12); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(0, -16, 5, 0, TAU); g.fill();   // pin
  const n = Math.ceil(amt / 125);
  for (let b = 0; b < n; b++) { g.fillStyle = b % 2 ? '#7fae6a' : '#6a9a58'; g.fillRect(-36 + b * 8, -12 - b * 3, 56, 30); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-30 + b * 8, -6 - b * 3, 12, 12); }
  g.fillStyle = amt > 0 ? '#efe3c6' : '#9a917e'; g.fillRect(-w / 2, 0, w, h);
  g.fillStyle = amt > 0 ? '#e2d3b0' : '#8a816e'; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(0, h * 0.5); g.lineTo(w / 2, 0); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2, h); g.lineTo(0, h * 0.5); g.lineTo(w / 2, h); g.stroke();
  g.fillStyle = '#2a1c14'; g.font = '800 15px IT'; g.textAlign = 'center'; g.fillText('WEEK ' + (k + 1), 0, h - 8); g.textAlign = 'left';
  g.restore();
}
function calendar(g, t) {
  const { x, y, cw, ch } = T.CAL, c = T.cold(t), n = crossed(t);
  g.fillStyle = '#1a1412'; g.fillRect(x - 10, y - 50, cw * 6 + 20, ch * 5 + 62);
  g.fillStyle = '#b8342c'; g.fillRect(x - 4, y - 44, cw * 6 + 8, 40);
  g.fillStyle = '#fff2e0'; g.font = '800 24px IT'; g.textAlign = 'center'; g.fillText('MONTH ' + monthNo(t), x + cw * 3, y - 15);
  for (let d = 0; d < 30; d++) { const cx = x + (d % 6) * cw, cy = y + Math.floor(d / 6) * ch, inGap = t < T.PAY2 && t >= T.GAP[0] && d >= 20;
    g.fillStyle = inGap ? rgba([0.55, 0.68, 0.95], 0.4 + 0.6 * c) : '#efe6d4'; g.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);
    g.fillStyle = '#5a4a3c'; g.font = '700 15px IN'; g.fillText(String(d + 1), cx + cw / 2, cy + 18);
    if (d < n) { g.strokeStyle = 'rgba(200,40,40,0.85)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx + 9, cy + 8); g.lineTo(cx + cw - 9, cy + ch - 8); g.moveTo(cx + cw - 9, cy + 8); g.lineTo(cx + 9, cy + ch - 8); g.stroke(); } }
  g.textAlign = 'left';
}
// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#4a372c'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.04)'; for (let x = X0; x < X1; x += 40) g.fillRect(x, 0, 12, F);
  g.fillStyle = '#261b15'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window (night outside)
  g.fillStyle = '#17110f'; g.fillRect(1060, 900, 200, 250); g.fillStyle = '#141a30'; g.fillRect(1070, 910, 180, 230);
  g.fillStyle = 'rgba(255,200,130,0.5)'; for (let k = 0; k < 9; k++) g.fillRect(1080 + hash(k) * 160, 1000 + hash(k + 4) * 120, 6, 8);
  g.fillStyle = '#17110f'; g.fillRect(1157, 910, 6, 230); g.fillRect(1070, 1020, 180, 6);
  calendar(g, t);
  // pendant lamp
  g.fillStyle = '#121012'; g.fillRect(LAMP[0] - 2, 300, 4, LAMP[1] - 340); g.beginPath(); g.moveTo(LAMP[0] - 46, LAMP[1] - 40); g.lineTo(LAMP[0] + 46, LAMP[1] - 40); g.lineTo(LAMP[0] + 18, LAMP[1] - 80); g.lineTo(LAMP[0] - 18, LAMP[1] - 80); g.fill();
  // envelope rail
  const np = pinned(t);
  if (np > 0) { g.fillStyle = '#2b1d14'; g.fillRect(T.ENV_X[0] - 60, T.ENV_Y - 22, T.ENV_X[3] - T.ENV_X[0] + 120, 8); }
  for (let k = 0; k < np; k++) envelope(g, T.ENV_X[k], T.ENV_Y, T.envAt(k, t), k, eob(clamp((t - T.PINS[k]) / 0.3)));
  // table, chair, jars
  g.fillStyle = '#3b2a1e'; g.fillRect(560, 1290, 460, 12); g.fillStyle = '#2a1c13'; g.fillRect(575, 1302, 10, 138); g.fillRect(995, 1302, 10, 138);
  const cx = T.HX - 40; g.fillStyle = '#2a1c13'; g.fillRect(cx - 10, 1394, 70, 8); g.fillRect(cx - 6, 1402, 6, 38); g.fillRect(cx + 54, 1402, 6, 38); g.fillRect(cx - 12, 1330, 7, 68);
  jar(g, T.JAR.x, T.JAR.y, T.jarAt(t) / T.PAY, 'PAY');
  if (t >= T.BUFT[0]) { g.save(); const s = eob(clamp((t - T.BUFT[0]) / 0.35)); g.translate(T.BUF.x, T.BUF.y); g.scale(s, s); jar(g, 0, 0, T.bufAt(t) / 2000, 'BUFFER'); g.restore(); }
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], c = T.cold(t), j = T.jarAt(t) / T.PAY;
  pts.push({ x: LAMP[0], y: LAMP[1], r: 780, c: [1, 0.8, 0.56], I: 0.85 * (1 - 0.75 * c) });
  pts.push({ x: T.JAR.x, y: T.JAR.y - 60, r: 260, c: [1, 0.76, 0.42], I: 0.35 * j });
  if (c > 0) pts.push({ x: 400, y: 1100, r: 900, c: [0.4, 0.55, 1], I: 0.35 * c });
  if (t >= T.BUFT[0]) pts.push({ x: T.BUF.x, y: T.BUF.y - 60, r: 320, c: [1, 0.78, 0.45], I: 0.2 + 0.4 * T.bufAt(t) / 2000 });
  for (let k = 0; k < 4; k++) { const e = T.envAt(k, t); if (e > 0) pts.push({ x: T.ENV_X[k], y: T.ENV_Y + 20, r: 140, c: [1, 0.8, 0.5], I: 0.18 * e / 500 }); }
  pts.push({ x: 1160, y: 1020, r: 260, c: [0.5, 0.6, 1], I: 0.2 });
  return { pts, rects };
}
function flyCoin(g, a, b, u, lift = 120) { const v = eio(u), x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v) - lift * Math.sin(Math.PI * v);
  glow(g, x, y, 30, [1, 0.8, 0.4], 0.8); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); }

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), c = T.cold(t), j = T.jarAt(t) / T.PAY;
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.36, 0.13, c), lerp(0.31, 0.15, c), lerp(0.36, 0.32, c)],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) figure(g2, st, L, { cap: true, noShadow: st.s.act === 'sit' }); } }],
    emissive: g2 => {
      glow(g2, LAMP[0], LAMP[1] - 34, 90, [1, 0.85, 0.6], 0.8 * (1 - 0.8 * c));
      if (j > 0) glow(g2, T.JAR.x, T.JAR.y - 50, 60 + 50 * j, [1, 0.78, 0.4], 0.15 + 0.4 * j);
      if (t >= T.BUFT[0]) { const b = T.bufAt(t) / 2000; glow(g2, T.BUF.x, T.BUF.y - 50, 60 + 60 * b, [1, 0.78, 0.4], 0.2 + 0.5 * b); }
      for (let k = 0; k < 4; k++) { const e = T.envAt(k, t); if (e > 0 && pinned(t) > k) glow(g2, T.ENV_X[k], T.ENV_Y + 10, 70, [1, 0.8, 0.5], 0.3 * e / 500); }
      for (let k = 0; k < 12; k++) { const s = T.PAY1 + k * 0.11, u = (t - s) / 0.5; if (u >= 0 && u <= 1) flyCoin(g2, [T.JAR.x + (k % 3 - 1) * 20, T.JAR.y - 320], [T.JAR.x, T.JAR.y - 60], u, 0); }
      for (let k = 0; k < 12; k++) { const s = T.PAY2 - 0.3 + k * 0.05, u = (t - s) / 0.4; if (u >= 0 && u <= 1) flyCoin(g2, [T.JAR.x + (k % 3 - 1) * 20, T.JAR.y - 320], [T.JAR.x, T.JAR.y - 60], u, 0); }
      for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) { const s = T.SPLIT[0] + k * (T.SPLIT[1] - T.SPLIT[0]) / 4 + i * 0.07, u = (t - s) / 0.45;
        if (u >= 0 && u <= 1) flyCoin(g2, [T.JAR.x, T.JAR.y - 110], [T.ENV_X[k], T.ENV_Y + 20], u, 60); }
      for (let m = 0; m < 8; m++) { const s = T.BUFT[0] + 0.25 + (m + 0.5) * (T.BUFT[1] - 0.9 - T.BUFT[0]) / 8, u = (t - s) / 0.4;
        if (u >= 0 && u <= 1) flyCoin(g2, [T.ENV_X[3], T.ENV_Y + 30], [T.BUF.x, T.BUF.y - 110], u, 40); }
      if (t > T.BUFT[1] - 0.2) sparks(g2, T.BUF.x, T.BUF.y - 120, T.BUFT[1] - 0.2, t, [1, 0.82, 0.45], 18, 0.9);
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
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.5);
  block(g, t, 0.3, 4.5, [[['PAYDAY.', GOLD]]], 330, 110, 0);
  counter(g, t, 4.8, 12.3, 'DAY ', T.day1(t));
  block(g, t, 12.6, 16.7, [[['10 DAYS', WHITE]], [['ON ', WHITE], ['EMPTY.', GOLD]]], 300, 96, 106);
  block(g, t, 17.0, 20.2, [[['HE BUILDS', WHITE]], [['A ', WHITE], ['SYSTEM.', GOLD]]], 300, 96, 106);
  block(g, t, 20.5, 22.5, [[['SPLIT IN ', WHITE], ['FOUR.', GOLD]]], 330, 92, 0);
  counter(g, t, 22.8, 29.3, 'DAY ', T.day2(t));
  block(g, t, 29.7, 33.5, [[['MONTH ', WHITE], [String(T.monthAt(t) + 1), GOLD]]], 330, 104, 0);
  // jar and envelope tags
  if (id !== 'buffer' && id !== 'gap') { const [x, y] = toScreen(cam, T.JAR.x, T.JAR.y - 160), v = T.jarAt(t);
    if (id === 'pay' || id === 'month1' || id === 'split') tag(g, clamp(x, 170, 910), y, money(v), id === 'pay' ? 1.2 : 0, t, zt, v > 0); }
  if (id === 'gap') { const [x, y] = toScreen(cam, T.JAR.x, T.JAR.y - 160); tag(g, clamp(x, 170, 910), y, '$0', 12.6, t, zt); }
  if (id === 'month1') for (const s of T.SPENDS1) float(g, cam, T.JAR.x + 130, T.JAR.y - 40, '-$100', RED, s, t);
  if (id === 'split' || id === 'month2') for (let k = 0; k < 4; k++) { if (t < T.SPLIT[0] + k * (T.SPLIT[1] - T.SPLIT[0]) / 4 + 0.2) continue;
    const [x, y] = toScreen(cam, T.ENV_X[k], T.ENV_Y - 50), v = T.envAt(k, t); tag(g, x, y, money(v), 0, t, Math.min(z, 1.25), v > 0); }
  if (id === 'buffer' || id === 'end') { const [x, y] = toScreen(cam, T.BUF.x, T.BUF.y - 170), v = T.bufAt(t);
    tag(g, clamp(x, 200, 880), y, id === 'end' ? 'ONE MONTH AHEAD' : 'BUFFER ' + money(v), 0, t, Math.min(z, 1.4), true); }
  closing(g, t, 34.0, [[['SPLIT THE PAY.', WHITE]], [['CLOSE THE ', WHITE], ['GAP.', GOLD]]], 310, 86, 100);
}
