// "The Shortcut": one long night street. Right of the corner: a dark alley with a red neon booth (2X IN 7 DAYS). At the
// corner: a lit lamp and a signpost (LONG WAY left, SHORTCUT right). Left: a long street of unlit lamps that light gold
// one by one as he walks under them. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, ground, lampPole, glow, lampE, reflection, dust, neon, sparks, shadowText, block, tag, tagPos, closing, textRow } from '../../lib/night.js';

const X0 = -3900, X1 = 1900, F = T.FEET, B = T.BOOTH, RED = [1, 0.22, 0.25];
const WINS = [];
for (let x = -3800; x < 760; x += 260) WINS.push({ x, y: 860 + (hash(x) > 0.5 ? 20 : 0), w: 110, h: 140, lit: hash(x + 3) > 0.6 ? 1 : 0 });
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 2200, top: 790, h: 18, s: 30, l: 20 }, { x0: 2210, x1: 4700, top: 760, h: 24, s: 22, l: 18 },
    { x0: 4720, x1: X1 - X0, top: 700, h: 230, s: 8, l: 12 }], { y0: 680, S: 1.2, seed: 33 });
  SKY = makeSkyline(3000, 57);
}
const money = n => '$' + n.toLocaleString('en-US');
const crashed = t => t >= T.CRASH && t < T.TURN + 99;
const neonLv = t => (t < T.CRASH ? (Math.floor(t * 5) % 9 === 0 ? 0.55 : 1) : t < T.CRASH + 0.35 ? (Math.floor(t * 30) % 2 ? 0.8 : 0.1) : 0);

// ---------- props ----------
function jarAt(g, x, yb, f, s = 1) {                    // glass jar, bottom centre (x, yb), fill 0..1
  const w = 40 * s, h = 48 * s;
  g.fillStyle = 'rgba(30,24,22,0.8)'; rr(g, x - w / 2, yb - h, w, h, 6 * s); g.fill();
  if (f > 0) { const fh = (h - 6 * s) * f; g.save(); rr(g, x - w / 2 + 2, yb - h, w - 4, h - 2, 5); g.clip();
    g.fillStyle = '#d99a32'; g.fillRect(x - w / 2, yb - 2 - fh, w, fh);
    for (let k = 0; k < fh / (6 * s); k++) for (let j = 0; j < 3; j++) { g.fillStyle = (k + j) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x - w / 2 + 8 * s + j * 12 * s + (k % 2) * 3, yb - 6 * s - k * 6 * s, 5 * s, 2.8 * s, 0, 0, TAU); g.fill(); }
    g.restore(); }
  g.strokeStyle = 'rgba(230,240,255,0.75)'; g.lineWidth = 2.5; rr(g, x - w / 2, yb - h, w, h, 6 * s); g.stroke();
  g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2 + 3, yb - h - 7 * s, w - 6, 8 * s);
}
function signpost(g, t) {
  const x = T.POST, longLit = ss(T.TURN - 0.2, T.TURN - 0.05, t);
  g.fillStyle = '#18181b'; g.fillRect(x - 5, 1100, 10, F - 1100); g.fillRect(x - 12, F - 10, 24, 10);
  const board = (y, dir, label, col, txt) => {
    g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath();
    if (dir < 0) { g.moveTo(10, -24); g.lineTo(-170, -24); g.lineTo(-196, 0); g.lineTo(-170, 24); g.lineTo(10, 24); }
    else { g.moveTo(-10, -24); g.lineTo(170, -24); g.lineTo(196, 0); g.lineTo(170, 24); g.lineTo(-10, 24); }
    g.closePath(); g.fill(); g.font = '800 27px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = txt; g.fillText(label, dir * 90, 2); g.restore();
  };
  board(1130, -1, 'LONG WAY', longLit > 0.5 ? GOLD : '#e8e2d6', '#141014');
  board(1190, 1, 'SHORTCUT', '#3a3438', '#ff6a6a');
}
function booth(g, t) {
  g.fillStyle = '#141012'; g.fillRect(B.x0 - 10, B.top - 10, B.x1 - B.x0 + 20, F - B.top + 10);
  g.fillStyle = '#2c2326'; g.fillRect(B.x0, B.top, B.x1 - B.x0, F - B.top);
  g.fillStyle = '#5a1418'; g.fillRect(B.x0, B.top, B.x1 - B.x0, 12);
  // screen
  g.fillStyle = '#0a0c0e'; g.fillRect(B.x0 + 22, 1170, B.x1 - B.x0 - 44, 74);
  const n = T.screenAt(t);
  g.save(); g.font = '800 36px IT'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (crashed(t)) { if (t < T.CRASH + 0.4) { g.fillStyle = '#ff4a4a'; g.fillText('ERROR', (B.x0 + B.x1) / 2, 1208); } }
  else if (n > 0) { g.fillStyle = '#5dff8a'; g.fillText(money(n), (B.x0 + B.x1) / 2, 1208); }
  g.restore();
  // slot and button
  g.fillStyle = '#050405'; g.fillRect(SLOTX() - 26, 1294, 52, 10);
  g.fillStyle = '#7a1a1e'; g.beginPath(); g.arc(T.BUTTON[0], T.BUTTON[1], 13, 0, TAU); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(B.x0 + 14, 1330, B.x1 - B.x0 - 28, 90);
  // shutter slams down at the crash
  const sh = ss(T.CRASH + 0.3, T.CRASH + 0.6, t);
  if (sh > 0) { const y1 = lerp(B.top, F, sh);
    g.fillStyle = '#5a5c60'; g.fillRect(B.x0 - 6, B.top, B.x1 - B.x0 + 12, y1 - B.top);
    g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = B.top + 8; y < y1; y += 16) g.fillRect(B.x0 - 6, y, B.x1 - B.x0 + 12, 4);
    if (sh > 0.95) { g.save(); g.translate(B.x1 - 78, 1250); g.rotate(-0.08); g.font = '800 38px IT'; g.textAlign = 'center'; g.fillStyle = '#ff4a44'; g.fillText('CLOSED', 0, 0); g.restore(); } }
}
const SLOTX = () => T.SLOT[0];
function alleyDressing(g) {
  // dumpster and fire escape in the alley
  g.fillStyle = '#1e2a24'; g.fillRect(1240, 1300, 170, 110); g.fillStyle = '#16201b'; g.fillRect(1234, 1290, 182, 16);
  g.fillStyle = '#0c0c0e'; g.fillRect(1252, 1410, 16, 16); g.fillRect(1380, 1410, 16, 16);
  g.strokeStyle = '#0d0d10'; g.lineWidth = 5; for (const y of [880, 1020]) { g.beginPath(); g.moveTo(1340, y); g.lineTo(1620, y); g.stroke();
    for (let x = 1340; x <= 1620; x += 28) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 40); g.stroke(); } }
  g.beginPath(); g.moveTo(1360, 1020); g.lineTo(1600, 880); g.stroke();
}

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [-1800, 260]);
  g.drawImage(SKY, cam[0] - 1500 - (cam[0] - 600) * 0.25, 360 + (cam[1] - 1100) * 0.15, 3000, 440);
  g.drawImage(BR, X0, 680, X1 - X0, 700);
  for (const w of WINS) upperWindow(g, w, w.lit);
  ground(g, X0, X1);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(T.ALLEY, 680, X1 - T.ALLEY, 830);            // the alley is darker
  alleyDressing(g); booth(g, t); signpost(g, t);
}
const lampLv = (k, t) => (T.litAt(k, t) ? ss(0, 0.25, t - (k === 0 ? T.TURN - 0.25 : T.PASS[k] - 0.15)) : 0);

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], n = neonLv(t);
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 700, c: [0.5, 0.5, 0.6], I: 1 });
  pts.push({ x: T.CORNER_LAMP, y: 1060, r: 560, c: [1, 0.8, 0.56], I: 0.55 });
  for (const w of WINS) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.12 });
  pts.push({ x: (B.x0 + B.x1) / 2, y: 1150, r: 620, c: RED, I: 0.7 * n });
  if (t >= T.CRASH && t < T.TURN) pts.push({ x: 1010, y: 1250, r: 520, c: [0.45, 0.55, 1], I: 0.4 * ss(T.CRASH + 0.3, T.CRASH + 0.8, t) });
  if (t < T.CRASH + 0.4) pts.push({ x: (B.x0 + B.x1) / 2, y: 1210, r: 200, c: [0.4, 1, 0.55], I: T.screenAt(t) > 0 ? 0.25 : 0 });
  T.LAMPS.forEach((x, k) => { const lv = lampLv(k, t); if (lv > 0) pts.push({ x, y: 1060, r: 560, c: [1, 0.78, 0.45], I: 0.6 * lv }); });
  if (t >= T.WALK1) pts.push({ x: T.XW1, y: 1250, r: 420, c: [1, 0.78, 0.42], I: 0.35 * ss(T.WALK1, T.WALK1 + 1, t) });
  return { pts, rects };
}

// ---------- frame ----------
function carried(g, st, t) {
  const s = T.HERO.segs.find(q => q.t0 <= t && t < q.t1) || T.HERO.segs[T.HERO.segs.length - 1];
  const f = T.savedAt(t) / 2000;
  if (s.carry || (t >= T.WALK1)) { const [hx, hy] = st.J.hF; jarAt(g, hx + st.J.face * 10, hy + (t >= 28.4 ? -4 : 24), f); }
  else if (t < T.POUR[1] + 0.2 && s.act === 'give') { const [hx, hy] = st.J.hF; g.save(); g.translate(hx, hy); g.rotate(2.2 * ss(T.POUR[0] - 0.2, T.POUR[0] + 0.2, t)); jarAt(g, 0, 22, f); g.restore(); }
}
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], st = charAt(T.HERO, t), L = lights(t), n = neonLv(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.24, 0.24, 0.34],
    world: g2 => world(g2, t, cam),
    items: [{ y: 1, d: g2 => { lampPole(g2, T.CORNER_LAMP); for (const x of T.LAMPS) lampPole(g2, x); } },
      { y: 2, d: g2 => { if (st) { figure(g2, st, L, { cap: true }); carried(g2, st, t); } } }],
    emissive: g2 => {
      lampE(g2, T.CORNER_LAMP, 1); reflection(g2, T.CORNER_LAMP, 1, [1, 0.8, 0.55], 30, t);
      T.LAMPS.forEach((x, k) => { const lv = lampLv(k, t); if (lv > 0) { lampE(g2, x, lv); reflection(g2, x, lv, [1, 0.78, 0.45], 30, t); }
        const tl = k === 0 ? T.TURN - 0.25 : T.PASS[k] - 0.15; if (t >= tl && t < tl + 0.9) sparks(g2, x, 1040, tl, t, [1, 0.82, 0.45], 14, 0.9); });
      neon(g2, '2X IN 7 DAYS', (B.x0 + B.x1) / 2, 1060, 34, RED, n, z); reflection(g2, (B.x0 + B.x1) / 2, n, RED, 60, t);
      if (t >= T.TURN - 0.2) { const a = ss(T.TURN - 0.2, T.TURN, t); glow(g2, T.POST - 90, 1130, 160, [1, 0.78, 0.4], 0.45 * a * (1 - 0.5 * ss(T.TURN + 0.8, T.TURN + 2, t))); }
      // coins: out of the jar into the slot, then one per lamp into the jar
      if (t >= T.POUR[0] && t < T.POUR[1]) for (let k = 0; k < 8; k++) { const u = ((t - T.POUR[0]) * 2.2 + k / 8) % 1, x = lerp(T.SLOT[0] - 70, T.SLOT[0], u), y = lerp(1240, 1298, u) - 30 * Math.sin(Math.PI * u);
        g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 5, 0, TAU); g2.fill(); }
      if (st) T.PASS.forEach((p, k) => { const u = (t - p) / 0.45; if (u < 0 || u > 1) return; const x = lerp(T.LAMPS[k], st.J.hF[0] - 10, u), y = lerp(1060, st.J.hF[1] - 10, eio(u));
        glow(g2, x, y, 24, [1, 0.8, 0.4], 0.9); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 6, 0, TAU); g2.fill(); });
      if (st && t >= T.TURN && T.savedAt(t) > 0) glow(g2, st.J.hF[0], st.J.hF[1], 50 + 40 * T.savedAt(t) / 2000, [1, 0.78, 0.4], 0.2 + 0.4 * T.savedAt(t) / 2000);
      if (st && t < T.POUR[0]) glow(g2, st.J.hF[0], st.J.hF[1], 60, [1, 0.78, 0.4], 0.35);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function counterText(g, t, t0, tEnd, word, n) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [[word, WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function float(g, cam, x, y, txt, col, t0, t, dur = 1.0, size = 46) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const htag = (label, t0, gold) => { if (!st) return; const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 220, 860), y, label, t0, t, zt, gold); };
  block(g, t, 0.3, 4.3, [[['$1,000 SAVED.', WHITE]], [['NEEDS ', WHITE], ['$2,000.', GOLD]]], 300, 92, 106);
  if (id === 'open') htag('SAVED $1,000', 1.2, false);
  block(g, t, 4.5, 6.9, [[['THE LONG WAY,', WHITE]], [['OR THE ', WHITE], ['FAST', GOLD], [' ONE?', WHITE]]], 300, 88, 104);
  if (id === 'alley') {
    if (t >= T.POUR[0]) float(g, cam, T.SLOT[0], 1150, '-$1,000', '#ff7a6a', T.POUR[0] + 0.3, t, 1.3, 50);
    if (t >= 14.0) htag('SAVED $0', 14.0, false);
  }
  block(g, t, 7.1, 10.3, [[['DOUBLE IT', WHITE]], [['IN 7 ', WHITE], ['DAYS?', GOLD]]], 300, 92, 106);
  counterText(g, t, T.DAYS[0], T.CRASH - 0.05, 'DAY ', T.dayAt(t));
  block(g, t, 14.1, 15.9, [[['THE SHORTCUT', WHITE]], [['COST ', WHITE], ['$1,000.', GOLD]]], 300, 88, 104);
  block(g, t, T.TURN - 0.25, 18.2, [[['THE ', WHITE], ['LONG WAY.', GOLD]]], 330, 100, 0);
  if (t >= T.PASS[0] - 0.05 && t < T.WALK1 + 0.2) counterText(g, t, Math.max(18.3, T.PASS[0]), T.WALK1 + 0.2, 'MONTH ', Math.max(1, T.passed(t)));
  if (id === 'road' || id === 'goal') {
    T.PASS.forEach(p => { if (st) float(g, cam, st.J.hF[0], st.J.hF[1] - 150, '+$200', GOLD, p + 0.45, t, 0.9, 44); });
    if (t >= T.PASS[0]) htag('SAVED ' + money(T.savedAt(t)), T.PASS[0] + 0.4, true);
  }
  block(g, t, 28.3, 31.1, [[['SLOWER.', WHITE]], [['BUT ', WHITE], ['REAL.', GOLD]]], 300, 96, 110);
  if (id === 'end') htag('SAVED $2,000', 31.3, true);
  closing(g, t, T.END, [[['THE ', WHITE], ['LONG WAY', GOLD]], [['GETS THERE.', WHITE]]], 310, 96, 110);
}
