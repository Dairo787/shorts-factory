// "Two Jars": two apartment windows on one facade, seen from the street at night. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, glass, ground, lampPole, glow, lampE, reflection, dust, block, tag, tagPos, dayCounter, closing,
  textRow, shadowText } from '../../lib/night.js';

const X0 = -500, X1 = 1580, RL = [60, 720, 460, 460], RR = [560, 720, 460, 460], LAMP_X = 1040;
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 470, top: 560, h: 22, s: 28, l: 20 }, { x0: 480, x1: 1600, top: 330, h: 14, s: 32, l: 22 }, { x0: 1610, x1: X1 - X0, top: 520, h: 26, s: 24, l: 19 }], { y0: 300, S: 2, seed: 52 });
  SKY = makeSkyline(2200, 77);
}
const lit = t => (t < T.BLACKOUT ? 1 : 0);
const flash = t => T.LIGHTNING.reduce((m, l) => Math.max(m, t >= l && t < l + 0.5 ? (t - l < 0.06 ? 1 : t - l < 0.12 ? 0.3 : t - l < 0.18 ? 0.8 : Math.exp(-(t - l - 0.18) * 9)) : 0), 0);
const coinsIn = t => T.COINS.filter(c => t >= c + 0.28).length;
const jarFill = t => Math.min(1, coinsIn(t) / 13 + (t >= 13 ? 0.15 : 0));
const shelfN = t => T.SHELF_JARS.filter(s => t >= s).length;
const cupsN = t => T.BUYS.filter(b => t >= b + 0.25).length + (t >= 13 ? 28 : 0) + (t >= 16.5 ? 30 : 0);   // empty $5 coffee cups
const jarLv = t => (t < 5.2 ? 0.25 : 0.4 + 0.6 * jarFill(t)) * (t >= T.OPEN_JAR ? 1.6 : 1);

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [860, -60]);
  g.drawImage(SKY, cam[0] - 1100 - (cam[0] - 540) * 0.3, 150 + (cam[1] - 1000) * 0.18, 2200, 440);
  g.drawImage(BR, X0, 300, X1 - X0, 1080);
  room(g, t, RL, true); room(g, t, RR, false);
  for (const r of [RL, RR]) { g.fillStyle = '#2b2522'; g.fillRect(r[0] - 18, r[1] + r[3] + 6, r[2] + 36, 14); g.fillStyle = 'rgba(255,240,220,0.08)'; g.fillRect(r[0] - 18, r[1] + r[3] + 6, r[2] + 36, 2); }
  // ground floor: entrance and two shuttered shops
  g.fillStyle = '#16110f'; g.fillRect(500, 1214, 80, 148); g.fillStyle = '#2a201b'; g.fillRect(492, 1204, 96, 10);
  for (const x of [80, 640]) { g.fillStyle = '#26242a'; g.fillRect(x, 1230, 360, 130); g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 1238; y < 1360; y += 12) g.fillRect(x, y, 360, 3); }
  ground(g, X0, X1);
}
function room(g, t, r, left) {
  const [x, y, w, h] = r, fl = T.FLOOR;
  g.fillStyle = left ? '#5d4837' : '#3e404c'; g.fillRect(x, y, w, h);
  g.fillStyle = left ? 'rgba(255,220,170,0.05)' : 'rgba(200,210,255,0.04)'; for (let k = x + 14; k < x + w; k += 34) g.fillRect(k, y, 8, fl - y);
  g.fillStyle = left ? '#3a2a20' : '#2a2a30'; g.fillRect(x, fl, w, y + h - fl);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, fl - 18, w, 18);                                  // skirting shadow
  // pendant lamp
  const px = left ? 290 : 800; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, y); g.lineTo(px, 772); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(px - 30, 800); g.lineTo(px + 30, 800); g.lineTo(px + 12, 772); g.lineTo(px - 12, 772); g.fill();
  if (left) {
    g.fillStyle = '#2b1d14'; g.fillRect(84, 884, 412, 10); g.fillStyle = '#20150f'; g.fillRect(96, 894, 8, 22); g.fillRect(476, 894, 8, 22);
    for (let k = 0; k < shelfN(t); k++) jarShape(g, 132 + k * 80, 878, 1, 1);
    g.fillStyle = '#3b2a1e'; g.fillRect(262, 1080, 130, 9); g.fillStyle = '#2a1c13'; g.fillRect(272, 1089, 8, 61); g.fillRect(374, 1089, 8, 61);   // table
    g.fillStyle = '#2a1c13'; g.fillRect(196, 1104, 60, 8); g.fillRect(200, 1112, 6, 38); g.fillRect(246, 1112, 6, 38); g.fillRect(196, 1050, 6, 58); // chair
    jarShape(g, 318, 1078, 1.25, jarFill(t), t >= T.OPEN_JAR);
  } else {
    g.fillStyle = '#4a2f3a'; g.fillRect(812, 1092, 180, 40); g.fillRect(812, 1060, 22, 72); g.fillRect(978, 1060, 22, 72); g.fillRect(830, 1048, 160, 46);   // couch
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(812, 1128, 188, 22);
    for (let k = 0, row = 0, inRow = 0; k < cupsN(t); k++) {           // pile of empty cups: rows of 12, 11, 10...
      if (inRow === 12 - row) { row++; inRow = 0; } cupShape(g, 594 + row * 9 + inRow * 18, fl - row * 21, 1); inRow++; }
  }
  const st = charAt(left ? T.SAVER : T.SPENDER, t);
  if (st) figure(g, st, { pts: [] }, { cap: left, noShadow: true });
  if (!left && st && lit(t)) cupShape(g, st.J.hF[0] + 2, st.J.hF[1] + 12, 1.15);   // today's coffee in hand
  if (left && t >= T.OPEN_JAR - 0.05 && st && t < 33) jarShape(g, st.J.hF[0] + 6, st.J.hF[1] + 22, 1.1, 1, true);   // held, open
  // darkness: lamps off after the blackout; the left room keeps the jar light
  if (!lit(t)) { g.fillStyle = left ? 'rgba(4,4,8,0.55)' : 'rgba(3,3,6,0.74)'; g.fillRect(x, y, w, h); }
  // curtains, frame, glass
  g.fillStyle = left ? '#6e2f2a' : '#2f3a52'; g.fillRect(x, y, 34, h); g.fillRect(x + w - 34, y, 34, h);
  g.fillStyle = '#17110f'; g.fillRect(x + w / 2 - 4, y, 8, h); g.fillRect(x, y + h * 0.42, w, 7);
  glass(g, x, y, w, h);
}
function cupShape(g, x, yb, s) {
  g.fillStyle = '#ece6dc'; g.beginPath(); g.moveTo(x - 7 * s, yb - 20 * s); g.lineTo(x + 7 * s, yb - 20 * s); g.lineTo(x + 5 * s, yb); g.lineTo(x - 5 * s, yb); g.fill();
  g.fillStyle = '#6b4226'; g.fillRect(x - 6 * s, yb - 13 * s, 12 * s, 6 * s); g.fillStyle = '#2b2622'; g.fillRect(x - 8 * s, yb - 23 * s, 16 * s, 4 * s);
}
function jarShape(g, x, yb, s, fill, open) {
  const w = 30 * s, h = 44 * s;
  g.fillStyle = 'rgba(200,220,230,0.18)'; g.beginPath(); g.roundRect(x - w / 2, yb - h, w, h, 6 * s); g.fill();
  if (fill > 0) { g.fillStyle = '#c99a3a'; g.fillRect(x - w / 2 + 3, yb - 3 - (h - 8) * fill, w - 6, (h - 8) * fill); }
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x - w / 2 + 4, yb - h + 6, 3 * s, h - 12);
  if (!open) { g.fillStyle = '#4a3a2c'; g.fillRect(x - w / 2 - 2, yb - h - 6 * s, w + 4, 7 * s); }
}

// ---------- lights ----------
function lights(t, st) {
  const pts = [], rects = [], on = lit(t);
  rects.push({ x0: X0, y0: -1200, x1: X1, y1: 330, c: [0.55, 0.55, 0.62], I: on ? 1 : 0.6 });
  if (on) {
    pts.push({ x: 290, y: 800, r: 460, c: [1, 0.78, 0.52], I: 0.7 }, { x: 800, y: 800, r: 440, c: [1, 0.82, 0.6], I: 0.6 });
    rects.push({ x0: RL[0], y0: RL[1], x1: RL[0] + RL[2], y1: RL[1] + RL[3], c: [1, 0.86, 0.66], I: 0.55 }, { x0: RR[0], y0: RR[1], x1: RR[0] + RR[2], y1: RR[1] + RR[3], c: [0.95, 0.9, 0.85], I: 0.5 });
    pts.push({ x: LAMP_X, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.62 }, { x: 540, y: 1230, r: 200, c: [1, 0.8, 0.56], I: 0.4 });
  }
  const jl = jarLv(t); pts.push({ x: 318, y: 1050, r: 150 + 330 * jarFill(t) * (t >= T.OPEN_JAR ? 1.4 : 1), c: [1, 0.74, 0.4], I: 0.55 * jl });
  for (let k = 0; k < shelfN(t); k++) pts.push({ x: 132 + k * 80, y: 860, r: 190, c: [1, 0.74, 0.4], I: 0.38 });
  if (!on) rects.push({ x0: RL[0], y0: RL[1], x1: RL[0] + RL[2], y1: RL[1] + RL[3], c: [1, 0.72, 0.42], I: 0.25 + 0.25 * ss(T.OPEN_JAR, T.OPEN_JAR + 0.8, t) });
  if (!on && st.sp && st.sp.s.pose && st.sp.s.pose.faF > 90) pts.push({ x: st.sp.J.hF[0], y: st.sp.J.hF[1], r: 160, c: [0.55, 0.72, 1], I: 0.85 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), sh = shotAt(T.SHOTS, t), z = cam[2];
  const sp = charAt(T.SPENDER, t), sv = charAt(T.SAVER, t), on = lit(t), f = flash(t);
  const L = lights(t, { sp });
  const base = t < 20 ? [0.27, 0.28, 0.42] : on ? [0.2, 0.21, 0.33] : [0.1, 0.11, 0.2];
  frame(g, t, T.FPS, {
    cam, L, amb: base.map((v, i) => Math.min(1.2, v + f * [0.55, 0.6, 0.75][i])),
    world: g2 => world(g2, t, cam),
    items: [{ y: 1495, d: g2 => lampPole(g2, LAMP_X) }],
    emissive: g2 => {
      if (on) { lampE(g2, LAMP_X, 1); for (const px of [290, 800]) { glow(g2, px, 806, 60, [1, 0.85, 0.6], 0.7); } }
      const jl = jarLv(t); glow(g2, 318, 1052, 50 + 60 * jarFill(t), [1, 0.78, 0.4], 0.5 * jl); glow(g2, 318, 1052, 18, [1, 0.92, 0.7], 0.6 * jl);
      for (let k = 0; k < shelfN(t); k++) { glow(g2, 132 + k * 80, 856, 70, [1, 0.75, 0.4], 0.4); glow(g2, 132 + k * 80, 856, 16, [1, 0.92, 0.7], 0.6); }
      if (t >= T.OPEN_JAR && sv) { const u = ss(T.OPEN_JAR, T.OPEN_JAR + 0.7, t); glow(g2, sv.J.hF[0] + 6, sv.J.hF[1], 120 + 180 * u, [1, 0.75, 0.4], 0.45); glow(g2, sv.J.hF[0] + 6, sv.J.hF[1] + 4, 30, [1, 0.95, 0.75], 0.9); }
      if (!on && sp && sp.s.pose && sp.s.pose.faF > 90) glow(g2, sp.J.hF[0], sp.J.hF[1], 26, [0.55, 0.75, 1], 0.6);
      for (const c of T.COINS) { const u = t - c; if (u < 0 || u > 0.45) continue; const y = lerp(1030, 1062, eio(clamp(u / 0.28)));
        g2.fillStyle = rgba([1, 0.85, 0.4], 1 - ss(0.3, 0.45, u)); g2.beginPath(); g2.ellipse(320, y, 6, 3 + 3 * Math.abs(Math.sin(u * 30)), 0, 0, TAU); g2.fill(); glow(g2, 320, y, 18, [1, 0.85, 0.4], 0.6 * (1 - u / 0.45)); }
      if (on) reflection(g2, LAMP_X, 1, [1, 0.8, 0.55], 26, t);
      reflection(g2, 290, on ? 0.55 : 0.35 * jarLv(t), [1, 0.75, 0.45], 140, t); if (on) reflection(g2, 790, 0.45, [1, 0.85, 0.65], 140, t);
      if (f > 0.2 && t < 24) bolt(g2, t);
    },
    particles: (g2, toW) => {
      g2.setTransform(1, 0, 0, 1, 0, 0);
      if (t >= 20) rain(g2, t); else { g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; }
      if (f > 0) { g2.fillStyle = `rgba(200,215,255,${0.22 * f})`; g2.fillRect(0, 0, 1080, 1920); }
    },
    ui: g2 => ui(g2, t, cam),
  });
}
function bolt(g, t) {
  const l = T.LIGHTNING.find(l => t >= l && t < l + 0.5); if (l == null) return; let x = 200 + hash(l) * 700, y = -200;
  g.strokeStyle = 'rgba(220,230,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y);
  for (let k = 1; k < 12; k++) { x += (hash(l * 10 + k) - 0.5) * 90; y += 48; g.lineTo(x, y); } g.stroke();
}
function rain(g, t) {
  for (let i = 0; i < 300; i++) { const sp = 1900 + hash(i) * 900, len = 36 + hash(i + 1) * 40, x0 = hash(i + 2) * 1300 - 110, y = ((hash(i + 3) * 2100 + sp * t) % 2100) - 100, x = x0 - y * 0.12;
    g.strokeStyle = `rgba(185,205,255,${0.08 + hash(i + 4) * 0.16})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.12, y + len); g.stroke(); }
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t) {
  const u = (t - t0) / 1.0; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(sx, sy - 30 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.65, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, 44); g.restore();
}
function ui(g, t, cam) {
  const z = cam[2], RED = '#ff5a5a';
  block(g, t, 0.3, 3.9, [[['SAME PAY.', WHITE]], [['SAME ', WHITE], ['$5', GOLD], [' A DAY.', WHITE]]], 330, 84, 96);
  block(g, t, 4.1, 8.9, [[['DAY ', WHITE], ['1', GOLD]]], 330, 104, 0);
  dayCounter(g, t, 9.1, 12.6, 'MONTH ', 1, 12, 12.95);
  block(g, t, 13.1, 16.4, [[['YEAR ', WHITE], ['3', GOLD]]], 330, 104, 0);
  block(g, t, 16.6, 19.9, [[['YEAR ', WHITE], ['5', GOLD]]], 330, 104, 0);
  block(g, t, 20.1, 26.9, [[['YEAR ', WHITE], ['10', GOLD]]], 330, 104, 0);
  if (t >= T.COINS[0] && t < 20 && ['n1L', 'month', 'y3'].includes(shotAt(T.SHOTS, t).id)) { const [x, y] = toScreen(cam, 318, 1010); tag(g, x, y, T.money(T.savedAt(t)), T.COINS[0] + 0.3, t, z, true); }
  if (t >= 28) { const [x, y] = toScreen(cam, 300, 830); if (t < 38) tag(g, x, y, '$18,250 SAVED', 28.2, t, z, true); }
  for (const c of T.COINS.slice(0, 1)) float(g, cam, 320, 1000, '+$5 SAVED', GOLD, c, t);
  for (const b of T.BUYS.slice(0, 1)) float(g, cam, 760, 1000, '-$5 COFFEE', RED, b, t);
  if (shotAt(T.SHOTS, t).id === 'open') for (const [c, lab, gold] of [[T.SAVER, 'SAVES $5', true], [T.SPENDER, 'SPENDS $5', false]]) { const st = charAt(c, t); if (st) { const [x, y] = tagPos(st.J, cam); tag(g, x, y, lab, 1.8, t, z, gold); } }
  if (shotAt(T.SHOTS, t).id === 'y5') { const [x, y] = toScreen(cam, 690, 900); tag(g, x, y, '$9,125 ON COFFEE', 17.0, t, z); }
  closing(g, t, 38.3, [[['THE JAR YOU FILL TODAY', WHITE]], [['LIGHTS YOUR', WHITE]], [['DARKEST NIGHT.', GOLD]]]);
}
