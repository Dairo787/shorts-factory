// "The Walk Home": one long night street. OFFICE on the left, lamps, a bridge over the river with the skyline behind,
// HOME on the right with a savings jar in the window. A yellow taxi does the expensive part. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, upperWindow, glass, ground, lampPole, lampE, glow, neon, reflection, dust, sparks, shadowText, block, tag,
  tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 3900, F = T.FEET, RED = '#ff5a5a', [B0, B1] = T.BRIDGE;
let BR, SKY, FAR;
const WINS = [];
export function init() {
  initPost(); SKY = makeSkyline(3000, 31); FAR = makeSkyline(1400, 77);
  BR = makeBricks(X1 - X0, [
    { x0: 0, x1: 1120, top: 640 - 400 + 400, h: 18, s: 26, l: 30 },
    { x0: 1120, x1: B0 - X0 - 20, top: 760, h: 12, s: 30, l: 27 },
    { x0: B1 - X0 + 20, x1: X1 - X0, top: 820, h: 16, s: 34, l: 29 },
  ], { y0: 400, y1: 1380, seed: 12 });
  for (const [x, y, lit] of [[40, 860, 1], [300, 760, 1], [520, 860, 0], [900, 920, 1], [1080, 900, 0], [2300, 960, 0], [2480, 950, 1], [3100, 960, 1], [3300, 940, 0]]) WINS.push({ x, y, w: 110, h: 150, lit });
}

// ---------- props ----------
function taxi(g, x, occ, t, lit = true) {
  const y = 1602;
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.ellipse(x, y + 8, 130, 12, 0, 0, TAU); g.fill();
  g.fillStyle = '#d9a52a'; rr(g, x - 125, y - 58, 250, 46, 12); g.fill();
  g.beginPath(); g.moveTo(x - 80, y - 56); g.lineTo(x - 52, y - 100); g.lineTo(x + 50, y - 100); g.lineTo(x + 84, y - 56); g.fill();
  g.fillStyle = '#1c2230'; g.beginPath(); g.moveTo(x - 68, y - 60); g.lineTo(x - 46, y - 94); g.lineTo(x - 4, y - 94); g.lineTo(x - 4, y - 60); g.fill();
  g.beginPath(); g.moveTo(x + 4, y - 60); g.lineTo(x + 4, y - 94); g.lineTo(x + 44, y - 94); g.lineTo(x + 70, y - 60); g.fill();
  if (occ) { g.fillStyle = '#0a090c'; g.beginPath(); g.arc(x - 30, y - 74, 12, 0, TAU); g.fill(); g.fillRect(x - 40, y - 64, 20, 6); }
  g.fillStyle = '#111'; for (let k = 0; k < 9; k++) g.fillRect(x - 120 + k * 27, y - 34, 13, 6);
  g.fillStyle = '#b8891e'; g.fillRect(x - 2, y - 60, 3, 46);
  g.fillStyle = '#16161a'; rr(g, x - 30, y - 118, 60, 18, 4); g.fill();
  g.fillStyle = lit ? '#fff1b0' : '#5a5440'; g.font = '800 14px IT'; g.textAlign = 'center'; g.fillText('TAXI', x, y - 104);
  for (const wx of [x - 78, x + 78]) { g.fillStyle = '#121214'; g.beginPath(); g.arc(wx, y - 10, 22, 0, TAU); g.fill(); g.fillStyle = '#55555c'; g.beginPath(); g.arc(wx, y - 10, 9, 0, TAU); g.fill(); }
  g.fillStyle = '#fff6d8'; g.fillRect(x + 116, y - 50, 9, 12); g.fillStyle = '#ff3a2a'; g.fillRect(x - 125, y - 50, 7, 12);
}
function jarIn(g, t) {
  const [x, yb] = T.JAR, f = jarFill(t);
  g.fillStyle = 'rgba(200,220,235,0.25)'; rr(g, x - 22, yb - 64, 44, 64, 7); g.fill();
  if (f > 0) { g.fillStyle = '#d4a23e'; g.fillRect(x - 18, yb - 4 - 52 * f, 36, 52 * f); }
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x - 16, yb - 58, 3, 46); g.fillStyle = '#4a3a2c'; g.fillRect(x - 24, yb - 72, 48, 9);
}
const savedAt = t => (t < T.COIN + 0.4 ? 0 : t < T.MONTHS[0] ? T.RIDE : t < T.FINAL ? T.MONTHLY * T.MPOPS.filter(m => t >= m + 0.2).length : T.YEAR);
const jarFill = t => clamp(Math.sqrt(savedAt(t) / T.YEAR) * 1.0 + (savedAt(t) > 0 ? 0.08 : 0));
function coin(g, x, y, r = 7) { g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#c98f2a'; g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.fill(); }

// ---------- set ----------
function world(g, t, cam) {
  const s = g.createLinearGradient(0, -300, 0, 1360); s.addColorStop(0, '#1d2556'); s.addColorStop(0.5, '#2e2f63'); s.addColorStop(1, '#7a5078');
  g.fillStyle = s; g.fillRect(X0, -1200, X1 - X0, 2560);
  g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(1900, 760, 30, 0, TAU); g.fill();
  g.drawImage(FAR, B0 - 300 - (cam[0] - 1800) * 0.3, 920, 1400, 440);
  g.save(); g.beginPath(); g.rect(X0, -1200, B0 - X0 + 10, 2600); g.rect(B1 - 10, -1200, X1 - B1 + 10, 2600); g.clip();
  g.drawImage(SKY, cam[0] - 1500 - (cam[0] - 1400) * 0.25, 360, 3000, 440); g.restore();
  g.drawImage(BR, X0, 400, X1 - X0, 980);
  for (const w of WINS) upperWindow(g, w, w.lit);
  ground(g, X0, X1);
  // river under the bridge
  const rv = g.createLinearGradient(0, 1506, 0, 2000); rv.addColorStop(0, '#141c3a'); rv.addColorStop(1, '#070a18'); g.fillStyle = rv; g.fillRect(B0, 1506, B1 - B0, 700);
  g.fillStyle = 'rgba(255,200,140,0.10)'; for (let k = 0; k < 40; k++) { const x = B0 + hash(k) * (B1 - B0), y = 1530 + hash(k + 9) * 300; g.fillRect(x + Math.sin(t * 2 + k) * 8, y, 30 + hash(k + 3) * 50, 2); }
  g.fillStyle = '#3a3634'; g.fillRect(B0 - 30, 1490, 30, 520); g.fillRect(B1, 1490, 30, 520);
  // bridge railing behind the walkway
  g.fillStyle = '#16161a'; g.fillRect(B0, 1300, B1 - B0, 8); g.fillRect(B0, 1330, B1 - B0, 4);
  for (let x = B0; x <= B1; x += 34) g.fillRect(x, 1300, 4, 62);
  g.fillStyle = 'rgba(255,220,170,0.12)'; g.fillRect(B0, 1300, B1 - B0, 2);
  office(g, t); home(g, t);
  for (const x of T.LAMPS) lampPole(g, x);
}
function office(g, t) {
  const d = T.OFFICE_DOOR;
  for (const [x0, x1] of [[40, 190], [330, 480]]) { g.fillStyle = '#1a1716'; g.fillRect(x0 - 8, 1172, x1 - x0 + 16, 196);
    const gr = g.createLinearGradient(0, 1180, 0, 1360); gr.addColorStop(0, '#cfe0f0'); gr.addColorStop(1, '#8aa0b8'); g.fillStyle = gr; g.fillRect(x0, 1180, x1 - x0, 180);
    g.fillStyle = 'rgba(30,40,60,0.55)'; for (let k = 0; k < 3; k++) g.fillRect(x0 + 10 + k * (x1 - x0 - 20) / 3, 1290, (x1 - x0 - 50) / 3, 40); glass(g, x0, 1180, x1 - x0, 180); }
  const open = [[0.3, 0.9], [T.MISS - 0.1, T.MISS + 0.5], [23.2, 23.8]].some(([a, b]) => t >= a && t < b);
  g.fillStyle = '#121010'; g.fillRect(d - 62, 1166, 124, F - 1166);
  g.fillStyle = open ? '#e8f0f8' : '#9fb4c8'; g.fillRect(d - 52, 1176, 104, F - 1176); glass(g, d - 52, 1176, 104, F - 1176);
  g.fillStyle = '#1a1716'; g.fillRect(d - 2, 1176, 4, F - 1176);
  g.fillStyle = '#121014'; g.fillRect(d - 110, 1084, 220, 60);
}
function home(g, t) {
  const d = T.HOME_DOOR, [wx, wy, ww, wh] = T.HOME_WIN;
  g.fillStyle = '#17110f'; g.fillRect(d - 70, 1180, 140, F - 1180); g.fillStyle = '#5a2e22'; g.fillRect(d - 60, 1190, 120, F - 1190);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 46, 1210, 92, 90); g.fillRect(d - 46, 1316, 92, 100);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 44, 1320, 6, 0, TAU); g.fill();
  g.fillStyle = '#17110f'; g.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
  const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#f6c98a'); gr.addColorStop(1, '#c47a40'); g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
  g.fillStyle = '#4a2e20'; g.fillRect(wx, T.JAR[1], ww, wy + wh - T.JAR[1]);
  jarIn(g, t);
  glass(g, wx, wy, ww, wh); g.fillStyle = '#2b2522'; g.fillRect(wx - 16, wy + wh + 8, ww + 32, 10);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [];
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 760, c: [0.5, 0.5, 0.62], I: 1 });
  rects.push({ x0: B0, y0: 760, x1: B1, y1: 1300, c: [0.42, 0.42, 0.6], I: 0.85 });
  for (const x of T.LAMPS) pts.push({ x, y: 1060, r: 520, c: [1, 0.8, 0.56], I: 0.5 });
  for (const w of WINS) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.12 });
  pts.push({ x: 260, y: 1280, r: 520, c: [0.75, 0.85, 1], I: 0.4 });
  pts.push({ x: T.HOME_WIN[0] + 65, y: 1260, r: 420, c: [1, 0.75, 0.45], I: 0.35 + 0.35 * jarFill(t) });
  const c = T.taxiAt(t); if (c) { const x = c.x(t); pts.push({ x: x + 180, y: 1560, r: 360, c: [1, 0.95, 0.8], I: 0.35 }); pts.push({ x, y: 1500, r: 300, c: [1, 0.8, 0.35], I: 0.25 }); }
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), L = lights(t), hero = charAt(T.HERO, t), c = T.taxiAt(t);
  const items = [{ y: 1442, d: g2 => { if (hero) { if (hero.s.wave) { const st = { ...hero }; figure(g2, st, L, { cap: true }); } else figure(g2, hero, L, { cap: true }); } coins(g2, t, hero); } }];
  if (c) items.push({ y: 1600, d: g2 => taxi(g2, c.x(t), c.occ(t), t) });
  frame(g, t, T.FPS, {
    cam, L, amb: [0.34, 0.34, 0.46],
    world: g2 => world(g2, t, cam),
    items,
    emissive: g2 => emissive(g2, t, c),
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, hero, c),
  });
}
function coins(g, t, hero) {
  const u = (t - T.COIN) / 0.45;
  if (u >= 0 && u <= 1 && hero) { const [hx, hy] = hero.J.hF; coin(g, lerp(hx, T.JAR[0], u), lerp(hy, T.JAR[1] - 72, u) - 70 * 4 * u * (1 - u), 8); }
}
function emissive(g, t, c) {
  for (const x of T.LAMPS) { lampE(g, x, 1); reflection(g, x, 0.6, [1, 0.8, 0.5], 60, t); }
  neon(g, 'OFFICE', T.OFFICE_DOOR, 1114, 40, [0.6, 0.85, 1], 1);
  glow(g, T.OFFICE_DOOR, 1290, 200, [0.75, 0.85, 1], 0.18);
  const f = jarFill(t); glow(g, T.JAR[0], T.JAR[1] - 30, 50 + 90 * f, [1, 0.78, 0.4], 0.3 + 0.4 * f);
  if (c) { const x = c.x(t); glow(g, x + 122, 1556, 60, [1, 0.95, 0.8], 0.8); glow(g, x - 122, 1556, 34, [1, 0.25, 0.2], 0.7); glow(g, x, 1488, 40, [1, 0.9, 0.5], 0.5);
    const cone = g.createLinearGradient(x + 125, 0, x + 420, 0); cone.addColorStop(0, 'rgba(255,240,200,0.22)'); cone.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = cone; g.beginPath(); g.moveTo(x + 125, 1548); g.lineTo(x + 420, 1520); g.lineTo(x + 420, 1640); g.fill();
    reflection(g, x + 122, 0.5, [1, 0.9, 0.7], 50, t, 1612); }
  if (t >= T.COIN + 0.4 && t < T.COIN + 1.2) { glow(g, T.JAR[0], T.JAR[1] - 40, 160, [1, 0.8, 0.45], 0.8 * (1 - (t - T.COIN - 0.4) / 0.8)); sparks(g, T.JAR[0], T.JAR[1] - 50, T.COIN + 0.4, t, [1, 0.85, 0.5], 16, 0.8); }
  // on the bridge, a warm halo when he stops to look
  if (t >= T.LOOK[0] && t < T.LOOK[1]) glow(g, 1960, 1290, 260, [1, 0.78, 0.45], 0.35 * ss(T.LOOK[0], T.LOOK[0] + 0.5, t));
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, size = 50, life = 1.0) {
  const u = (t - t0) / life; if (u < 0 || u > 1) return; let [sx, sy] = toScreen(cam, x, y); sx = clamp(sx, 230, 850);
  g.save(); g.translate(sx, sy - 20 - 50 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, t, cam, hero, c) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 150, 930), sy, label, t0, t, zt, gold); };
  const ctag = (label, t0, gold, tEnd = 99) => { if (!hero || t < t0 || t >= tEnd) return; const [x, y] = tagPos(hero.J, cam); tag(g, clamp(x, 150, 930), y, label, t0, t, zt, gold); };
  if (id === 'open') {
    block(g, t, 0.3, 2.9, [[['EVERY NIGHT,', WHITE]], [['A ', WHITE], ['TAXI', GOLD], [' HOME.', WHITE]]], 300, 92, 106);
    block(g, t, 3.0, T.MONT[0] - 0.05, [[['ONLY ', WHITE], ['$28.', GOLD]]], 330, 100, 0);
    if (c) { const x = c.x(t); if (t > 1.3 && t < 3.0) wtag(x, 1440, 'TAXI $28', 1.3, false); }
    float(g, cam, 760, 1420, '-$28', RED, 2.6, t, 56);
  }
  if (id === 'mont') {
    dayCounter(g, t, T.MONT[0], T.MONT[1] - 0.6, 'NIGHT ', 1, 30, T.MONT[1] - 0.75);
    block(g, t, T.MONT[1] - 0.7, T.MISS - 0.05, [[['$840', RED], [' A MONTH.', WHITE]]], 330, 100, 0);
    wtag(560, 1250, 'SPENT ' + T.money(T.spentAt(t)), T.MONT[0] + 0.1, false);
    T.TAXIS.filter(q => q.pass).forEach((q, i) => float(g, cam, 420 + (i % 2) * 260, 1420, '-$28', RED, q.t0 + 0.35, t, 46, 0.7));
  }
  if (id === 'miss') {
    block(g, t, 10.4, T.LEAVE - 0.05, [[['ONE NIGHT,', WHITE]], [['HE ', WHITE], ['MISSED', RED], [' IT.', WHITE]]], 300, 92, 106);
  }
  if (id === 'walk') {
    block(g, t, T.LEAVE + 0.3, T.BRIDGE_SHOT - 0.05, [[['SO HE ', WHITE], ['WALKS.', GOLD]]], 330, 100, 0);
    ctag(T.minAt(t) + ' MIN  ·  $0', T.LEAVE + 0.6, false);
  }
  if (id === 'bridge') {
    block(g, t, T.BRIDGE_SHOT + 0.1, T.LOOK[0] - 0.05, [[['35 MINUTES.', WHITE]], [['$0.', GOLD]]], 300, 96, 110);
    block(g, t, T.LOOK[0], T.HOME - 0.05, [[['AND A ', WHITE], ['CLEAR', GOLD], [' HEAD.', WHITE]]], 330, 92, 0);
    ctag(T.minAt(t) + ' MIN  ·  $0', T.BRIDGE_SHOT + 0.1, false, T.LOOK[0]);
  }
  if (id === 'home') {
    block(g, t, T.HOME + 0.1, T.NEXT - 0.05, [[['THE $28', WHITE]], [['STAYS ', WHITE], ['HOME.', GOLD]]], 300, 96, 110);
    wtag(T.JAR[0], 1140, 'SAVED $28', T.COIN + 0.45, true);
  }
  if (id === 'next') {
    block(g, t, T.NEXT + 0.1, T.MONTHS[0] - 0.05, [[['NEXT NIGHT,', WHITE]], [['HE ', WHITE], ['WALKS', GOLD], [' AGAIN.', WHITE]]], 300, 92, 106);
    if (c && t < 25.6) wtag(c.x(t), 1440, 'TAXI $28', T.NEXT + 0.3, false);
    ctag('NO THANKS', T.WAVE[0] + 0.05, false, T.WAVE[1] + 0.4);
  }
  if (id === 'months') {
    dayCounter(g, t, T.MONTHS[0], T.MONTHS[1], 'MONTH ', 1, 12, T.FINAL - 0.05);
    ctag('SAVED ' + T.money(savedAt(t)), T.MONTHS[0] + 0.2, true);
    T.MPOPS.forEach((m, i) => { if (hero) { const [x] = hero.J.hc; float(g, cam, x + 60 + (i % 2) * 70, 1150, '+$840', GOLD, m + 0.2, t, 42, 0.6); } });
  }
  if (id === 'final') {
    block(g, t, T.FINAL + 0.1, T.END - 0.1, [[['$10,080', GOLD], [' A YEAR.', WHITE]]], 330, 96, 0);
    wtag(T.JAR[0], 1120, 'SAVED $10,080', T.FINAL + 0.4, true);
    closing(g, t, T.END, [[['SOME COSTS', WHITE]], [['YOU CAN ', WHITE], ['WALK', GOLD]], [['AWAY FROM.', WHITE]]], 290, 84, 100);
  }
}
