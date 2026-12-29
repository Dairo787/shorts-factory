// "One Tap": one room at night. Front door on the left (parcels pile up beside it), an armchair under a pendant lamp,
// a side table with the SAVINGS jar, a dresser on the right where the card ends up. Each tap pulls a gold coin from the
// jar into his phone. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, dust, sparks, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -600, X1 = 1800, F = T.FEET, RED = '#ff5a5a', D = T.DRESSER, TB = T.TABLE;
let SKY;
export function init() { initPost(); SKY = makeSkyline(1400, 88); }

// ---------- props ----------
function parcel(g, kind, x, yb, s = 1, label) {
  g.save(); g.translate(x, yb); g.scale(s, s);
  if (kind === 'box') {
    g.fillStyle = '#9a7048'; g.fillRect(-27, -46, 54, 46); g.fillStyle = '#b8895a'; g.fillRect(-27, -46, 54, 7);
    g.fillStyle = '#d8c49a'; g.fillRect(-5, -46, 10, 46); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-27, -8, 54, 8);
  } else if (kind === 'small') {
    g.fillStyle = '#8a6440'; g.fillRect(-22, -46, 44, 46); g.fillStyle = '#d8c49a'; g.fillRect(-22, -28, 44, 7);
  } else {   // paper takeout bag
    g.fillStyle = '#c9a77a'; g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.lineTo(18, -38); g.lineTo(-18, -38); g.fill();
    g.fillStyle = '#a8865a'; g.beginPath(); g.moveTo(-18, -38); g.lineTo(18, -38); g.lineTo(14, -46); g.lineTo(-14, -46); g.fill();
    g.fillStyle = '#e0503c'; g.beginPath(); g.arc(0, -20, 7, 0, TAU); g.fill();
  }
  g.restore();
}
function coin(g, x, y, r = 7) { g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#c98f2a'; g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.fill(); }
const jarFill = t => Math.sqrt(clamp(T.savedAt(t) / T.FINAL_SAVED));
function jar(g, t) {
  const [x, yb] = T.JAR, f = jarFill(t), h = 96;
  g.fillStyle = 'rgba(200,220,235,0.2)'; rr(g, x - 30, yb - h, 60, h, 9); g.fill();
  if (f > 0) { g.fillStyle = '#d4a23e'; rr(g, x - 25, yb - 5 - (h - 14) * f, 50, (h - 14) * f, 5); g.fill();
    g.fillStyle = 'rgba(255,230,150,0.6)'; for (let k = 0; k < 6; k++) { const yy = yb - 10 - k * 14; if (yy > yb - 5 - (h - 14) * f) g.fillRect(x - 22 + (k % 2) * 6, yy, 38, 2); } }
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x - 23, yb - h + 8, 4, h - 20);
  g.fillStyle = '#4a3a2c'; g.fillRect(x - 32, yb - h - 10, 64, 11);
}
function phoneAt(g, x, y, rot, lit) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = '#121216'; rr(g, -9, -16, 18, 32, 3); g.fill();
  g.fillStyle = lit ? '#9fc4ff' : '#1e2230'; g.fillRect(-7, -13, 14, 26);
  g.restore();
}
function card(g, x, y, rot, s = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#e8b04a'; rr(g, -22, -14, 44, 28, 4); g.fill();
  g.fillStyle = '#5a3a14'; g.fillRect(-22, -7, 44, 6); g.fillStyle = '#fff3c8'; g.fillRect(-15, 4, 10, 6);
  g.restore();
}
function book(g, x, y) { g.save(); g.translate(x, y); g.fillStyle = '#7a2a24'; g.fillRect(-20, -14, 40, 26); g.fillStyle = '#f0e6d0'; g.fillRect(-17, -12, 34, 20); g.fillStyle = '#3a1410'; g.fillRect(-1, -14, 2, 26); g.restore(); }
function chair(g) {
  const x = T.SEAT;
  g.fillStyle = '#4a2a28'; rr(g, x - 70, 1250, 40, 150, 14); g.fill();              // back (behind him, left)
  g.fillStyle = '#5a3230'; rr(g, x - 66, 1366, 128, 36, 10); g.fill();               // seat
  g.fillStyle = '#40221f'; rr(g, x - 74, 1330, 26, 80, 10); g.fill(); rr(g, x + 46, 1330, 26, 80, 10); g.fill();   // arms
  g.fillStyle = '#24140f'; g.fillRect(x - 64, 1402, 10, F - 1402); g.fillRect(x + 52, 1402, 10, F - 1402);
  g.fillStyle = 'rgba(255,220,180,0.10)'; g.fillRect(x - 66, 1366, 128, 3);
}
function table(g) {
  g.fillStyle = '#5a3a26'; g.fillRect(TB.x0, TB.top, TB.x1 - TB.x0, 10); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(TB.x0, TB.top, TB.x1 - TB.x0, 2);
  g.fillStyle = '#3e281a'; g.fillRect(TB.x0 + 6, TB.top + 10, 8, F - TB.top - 10); g.fillRect(TB.x1 - 14, TB.top + 10, 8, F - TB.top - 10);
}
function drawerOpen(t) { const [a, b] = T.DRAWER; return t < a || t > b ? 0 : ss(a, a + 0.3, t) * (1 - ss(b - 0.35, b - 0.05, t)); }
function dresser(g, t) {
  g.fillStyle = '#4e3222'; g.fillRect(D.x0, D.top, D.x1 - D.x0, F - D.top - 8); g.fillStyle = '#6a4630'; g.fillRect(D.x0 - 6, D.top - 8, D.x1 - D.x0 + 12, 10);
  g.fillStyle = 'rgba(255,230,190,0.14)'; g.fillRect(D.x0 - 6, D.top - 8, D.x1 - D.x0 + 12, 2);
  for (let k = 0; k < 3; k++) { const y = D.top + 12 + k * 60; g.fillStyle = '#3a2418'; g.fillRect(D.x0 + 8, y, D.x1 - D.x0 - 16, 52); g.fillStyle = '#c9a35a'; g.fillRect((D.x0 + D.x1) / 2 - 10, y + 22, 20, 5); }
  const o = drawerOpen(t);
  if (o > 0) { const y = D.top + 12, dx = -50 * o; g.fillStyle = '#1a0f0a'; g.fillRect(D.x0 + 8, y, D.x1 - D.x0 - 16, 52);
    g.fillStyle = '#5a3a28'; g.fillRect(D.x0 + 8 + dx, y - 6, D.x1 - D.x0 - 16, 58); g.fillStyle = '#c9a35a'; g.fillRect((D.x0 + D.x1) / 2 - 10 + dx, y + 22, 20, 5); }
  // little lamp on the dresser
  g.fillStyle = '#1a1614'; g.fillRect(978 - 12, D.top - 14, 24, 6); g.fillRect(976, D.top - 50, 4, 38);
  g.fillStyle = '#d8b07a'; g.beginPath(); g.moveTo(962, D.top - 50); g.lineTo(994, D.top - 50); g.lineTo(986, D.top - 74); g.lineTo(970, D.top - 74); g.fill();
}

// ---------- set ----------
function world(g, t) {
  const [wx, wy, ww, wh] = T.WIN;
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#1a2050'); sk.addColorStop(1, '#5a4878'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.drawImage(SKY, wx - 300, wy + wh - 150, 1000, 314);
  g.fillStyle = '#3e3640'; g.fillRect(X0, -1200, wx - X0, 2640); g.fillRect(wx + ww, -1200, X1 - wx - ww, 2640); g.fillRect(wx, -1200, ww, wy + 1200); g.fillRect(wx, wy + wh, ww, F - wy - wh);
  g.fillStyle = 'rgba(255,225,190,0.03)'; for (let x = X0; x < X1; x += 60) g.fillRect(x, 300, 26, F - 300);
  g.fillStyle = '#30282c'; g.fillRect(X0, 1250, X1 - X0, F - 1250); g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(X0, 1250, X1 - X0, 4);
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, 12); g.fillRect(wx - 12, wy + wh, ww + 24, 14); g.fillRect(wx - 12, wy, 12, wh); g.fillRect(wx + ww, wy, 12, wh);
  glass(g, wx, wy, ww, wh);
  g.fillStyle = '#2a1e1a'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(255,220,180,0.05)'; for (let y = F + 30; y < F + 600; y += 46) g.fillRect(X0, y, X1 - X0, 2);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X0, F - 10, X1 - X0, 10);
  // front door
  const d = T.DOOR; g.fillStyle = '#17110f'; g.fillRect(d - 72, 1120, 144, F - 1120);
  g.fillStyle = '#5a3524'; g.fillRect(d - 62, 1130, 124, F - 1130); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 48, 1150, 96, 120); g.fillRect(d - 48, 1290, 96, 130);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 46, 1290, 6, 0, TAU); g.fill();
  // pendant lamp over the chair
  g.fillStyle = '#121012'; g.fillRect(T.SEAT - 2, -1200, 4, 2160); g.beginPath(); g.moveTo(T.SEAT - 46, 1000); g.lineTo(T.SEAT + 46, 1000); g.lineTo(T.SEAT + 20, 958); g.lineTo(T.SEAT - 20, 958); g.fill();
  chair(g); table(g); dresser(g, t);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], [wx, wy, ww, wh] = T.WIN, f = jarFill(t);
  pts.push({ x: T.SEAT, y: 1060, r: 560, c: [1, 0.8, 0.55], I: 0.55 });
  pts.push({ x: 300, y: 1000, r: 700, c: [1, 0.78, 0.55], I: 0.16 });
  pts.push({ x: 978, y: 1160, r: 300, c: [1, 0.78, 0.5], I: 0.3 });
  rects.push({ x0: wx, y0: wy, x1: wx + ww, y1: wy + wh, c: [0.6, 0.68, 1], I: 0.4 });
  pts.push({ x: T.JAR[0], y: T.JAR[1] - 50, r: 140 + 260 * f, c: [1, 0.75, 0.4], I: 0.25 + 0.3 * f });
  const ph = phoneLit(t); if (ph) pts.push({ x: T.SEAT + 60, y: 1250, r: 260, c: [0.55, 0.7, 1], I: 0.35 });
  if (t >= T.DROP && t < T.DROP + 2) pts.push({ x: T.SEAT + 40, y: 1200, r: 600, c: [1, 0.75, 0.4], I: 0.6 * (1 - (t - T.DROP) / 2) });
  return { pts, rects };
}
const phoneLit = t => t < T.STAND || (t >= 17.4 && t < T.DOWN + 0.3);

// ---------- frame ----------
function heroHand(st) { return st ? [st.J.hF[0] + 6 * st.J.face, st.J.hF[1] - 4] : [T.SEAT + 60, 1260]; }
function held(g, t, hero) {
  if (!hero) return; const [hx, hy] = heroHand(hero);
  if (t < T.STAND + 0.6 || (t >= 17.4 && t < T.DOWN + 0.25)) phoneAt(g, hx, hy, -0.4, phoneLit(t));
  else if (t >= T.DOWN + 0.25 && t < T.MONTHS[0]) phoneAt(g, TB.x0 + 16, TB.top - 3, Math.PI / 2, false);
  else if (t >= T.STAND + 0.6 && t < T.DROP) phoneAt(g, hx, hy, -0.2, true);
  if (t >= T.DROP && t < T.DRAWER[0] + 0.35) card(g, hx, hy - 8, -0.2 + 0.1 * Math.sin(t * 3), 1);
  if (t >= T.DROP - 0.05 && t < T.TO_DRESSER[0]) phoneAt(g, TB.x0 + 16, TB.top - 3, Math.PI / 2, false);
  if (t >= T.TO_DRESSER[0] && t < T.TEST) phoneAt(g, TB.x0 + 16, TB.top - 3, Math.PI / 2, false);
  if (t >= T.MONTHS[0]) { book(g, hx - 4, hy - 4); phoneAt(g, TB.x0 + 16, TB.top - 3, Math.PI / 2, false); }
}
function coins(g, t, hero) {
  const [jx, jy] = [T.JAR[0], T.JAR[1] - 100], hand = heroHand(hero);
  for (const p of T.TAPS) { const u = (t - p.t) / 0.32; if (u < 0 || u > 1) continue; coin(g, lerp(jx, hand[0], u), lerp(jy, hand[1], u) - 70 * 4 * u * (1 - u)); }
  // the coin that wants to leave but drops back
  const u = t - T.TAP2; if (u >= 0 && u < 1.6) { const up = u < 0.4 ? eob(u / 0.4) : u < 1.0 ? 1 + 0.05 * Math.sin(u * 30) : 1 - eio(clamp((u - 1.0) / 0.4)); coin(g, jx + (u > 0.4 && u < 1 ? Math.sin(u * 22) * 3 : 0), jy + 10 - 70 * up, 8); }
  for (const r of T.REFILLS) { const v = (t - r) / 0.35; if (v < 0 || v > 1) continue; coin(g, jx, lerp(jy - 160, jy + 6, v * v), 8); }
}
function pile(g, t) {
  if (t >= T.PILE_GONE) return;
  for (const p of T.TAPS) { if (t < p.land) continue; const u = clamp((t - p.land) / 0.25); parcel(g, p.kind, p.x, p.y - 50 * (1 - u), 1.15 * (0.8 + 0.2 * eob(u))); }
}
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), L = lights(t), hero = charAt(T.HERO, t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.34, 0.33, 0.43],
    world: g2 => { world(g2, t); pile(g2, t); jar(g2, t); },
    items: [{ y: 1442, d: g2 => { if (hero) figure(g2, hero, L, { cap: true }); held(g2, t, hero); coins(g2, t, hero); } }],
    emissive: g2 => emissive(g2, t, hero),
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, hero),
  });
}
function emissive(g, t, hero) {
  glow(g, T.SEAT, 1004, 70, [1, 0.85, 0.6], 0.8);
  const cone = g.createLinearGradient(0, 1000, 0, 1400); cone.addColorStop(0, 'rgba(255,205,140,0.18)'); cone.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = cone; g.beginPath(); g.moveTo(T.SEAT - 44, 1000); g.lineTo(T.SEAT + 44, 1000); g.lineTo(T.SEAT + 190, 1400); g.lineTo(T.SEAT - 190, 1400); g.fill();
  glow(g, 978, D.top - 62, 60, [1, 0.82, 0.55], 0.6);
  const f = jarFill(t); glow(g, T.JAR[0], T.JAR[1] - 45, 60 + 70 * f, [1, 0.78, 0.4], 0.3 + 0.35 * f);
  if (hero && phoneLit(t)) { const [hx, hy] = heroHand(hero); glow(g, hx, hy, 70, [0.6, 0.75, 1], 0.45); }
  for (const p of T.TAPS) {
    if (t >= p.t && t < p.t + 0.32) { const u = (t - p.t) / 0.32, h = heroHand(hero); glow(g, lerp(T.JAR[0], h[0], u), lerp(T.JAR[1] - 100, h[1], u) - 70 * 4 * u * (1 - u), 40, [1, 0.8, 0.4], 0.7); }
    if (t >= p.t && t < p.t + 0.4) glow(g, T.JAR[0], T.JAR[1] - 100, 70, [1, 0.35, 0.25], 0.5 * (1 - (t - p.t) / 0.4));
  }
  // the turn: the card comes out of the phone
  if (t >= T.DROP && t < T.DROP + 1.6 && hero) { const [hx, hy] = heroHand(hero), u = (t - T.DROP) / 1.6; glow(g, hx, hy, 320, [1, 0.76, 0.4], 0.8 * (1 - u)); sparks(g, hx, hy, T.DROP, t, [1, 0.85, 0.5], 24, 1.0); }
  if (t >= T.DRAWER[1] - 0.3 && t < T.DRAWER[1] + 0.6) glow(g, (D.x0 + D.x1) / 2, D.top + 38, 110, [1, 0.8, 0.45], 0.6 * (1 - (t - T.DRAWER[1] + 0.3) / 0.9));
  if (t >= T.TAP2 + 1.4 && t < T.TAP2 + 2.2) glow(g, T.JAR[0], T.JAR[1] - 60, 140, [1, 0.8, 0.45], 0.7 * (1 - (t - T.TAP2 - 1.4) / 0.8));
  for (const r of T.REFILLS) if (t >= r + 0.35 && t < r + 0.85) glow(g, T.JAR[0], T.JAR[1] - 60, 100, [1, 0.8, 0.45], 0.6 * (1 - (t - r - 0.35) / 0.5));
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, size = 48) {
  const u = (t - t0) / 0.9; if (u < 0 || u > 1) return; let [sx, sy] = toScreen(cam, x, y); sx = clamp(sx, 230, 850);
  g.save(); g.translate(sx, sy - 20 - 50 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function bubble(g, cam, x, y, label, t0, t1, t, col) {
  if (t < t0 || t > t1) return; const [sx, sy] = toScreen(cam, x, y), u = clamp((t - t0) / 0.3), a = ss(0, 0.4, u) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.translate(clamp(sx, 200, 880), sy); g.scale(0.7 + 0.3 * eob(u), 0.7 + 0.3 * eob(u)); g.globalAlpha = a; g.font = '800 40px IN';
  const w = g.measureText(label).width + 44; shadowText(g, true); g.fillStyle = col; rr(g, -w / 2, -34, w, 64, 16); g.fill();
  g.beginPath(); g.moveTo(-14, 28); g.lineTo(14, 28); g.lineTo(-4, 50); g.fill();
  shadowText(g, false); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(label, 0, 13); g.restore();
}
function ui(g, t, cam, hero) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 150, 930), sy, label, t0, t, zt, gold); };
  const save = () => 'SAVINGS ' + T.money(T.savedAt(t));
  if (id === 'open') {
    block(g, t, 0.3, 3.2, [[['ONE ', WHITE], ['TAP.', GOLD]]], 330, 110, 0);
    block(g, t, 3.4, T.MONT[0] - 0.05, [[['IT FEELS LIKE', WHITE]], [['NOTHING.', GOLD]]], 300, 92, 106);
    wtag(T.JAR[0], 1180, save(), 0.6, true);
    for (const p of T.TAPS.slice(0, 2)) float(g, cam, 440, 1250, p.label, RED, p.land, t, 50);
  }
  if (id === 'mont') {
    dayCounter(g, t, T.MONT[0], T.MONT[1], 'NIGHT ', 1, 30, T.BROKE - 0.05);
    wtag(T.JAR[0], 1180, save(), T.MONT[0] + 0.1, false);
    T.TAPS.slice(2).forEach((p, i) => float(g, cam, 440, 1230 - (i % 2) * 70, p.label, RED, p.land, t, 44));
  }
  if (id === 'broke') {
    block(g, t, T.BROKE + 0.1, T.STAND - 0.05, [[['30 NIGHTS.', WHITE]], [['$1,140', RED], [' IN TAPS.', WHITE]]], 300, 92, 106);
    wtag(T.JAR[0], 1200, 'SAVINGS $60', T.BROKE + 0.4, false);
  }
  if (id === 'turn') {
    if (t >= T.DROP) block(g, t, T.DROP, T.TEST - 0.05, [[['HE REMOVES THE', WHITE]], [['SAVED ', WHITE], ['CARD.', GOLD]]], 300, 88, 102);
    bubble(g, cam, T.SEAT + 60, 1110, 'SAVED CARD', T.STAND + 0.7, T.DROP, t, '#3a5fa8');
    wtag(935, 1170, 'IN THE DRAWER', T.DRAWER[1] - 0.2, true);
  }
  if (id === 'test') {
    dayCounter(g, t, T.TEST, T.TEST + 0.1, 'NIGHT ', 31, 31, T.TAP2 - 0.1, 330);
    bubble(g, cam, T.SEAT + 70, 1150, 'ENTER CARD', T.TAP2 + 0.05, T.DOWN, t, '#c0392b');
    block(g, t, T.TAP2 + 0.1, T.DOWN + 0.4, [[['NOW IT TAKES', WHITE]], [['ONE MORE ', WHITE], ['STEP.', GOLD]]], 300, 92, 106);
    block(g, t, T.DOWN + 0.6, T.MONTHS[0] - 0.05, [[['HE DIDN\'T ', WHITE], ['NEED', GOLD], [' IT.', WHITE]]], 330, 96, 0);
    wtag(T.JAR[0], 1180, '+$24 KEPT', T.TAP2 + 1.5, true);
  }
  if (id === 'months') {
    dayCounter(g, t, T.MONTHS[0], T.MONTHS[1], 'MONTH ', 1, 6, T.FINAL - 0.05);
    wtag(T.JAR[0], 1180, save(), T.MONTHS[0] + 0.1, true);
    for (const r of T.REFILLS) float(g, cam, T.JAR[0] - 40, 1110, '+$900', GOLD, r + 0.35, t, 46);
  }
  if (id === 'final') {
    block(g, t, T.FINAL + 0.1, T.END - 0.1, [[['$5,460', GOLD], [' KEPT.', WHITE]]], 330, 100, 0);
    wtag(T.JAR[0], 1180, 'SAVINGS $5,460', T.FINAL + 0.3, true, T.END - 0.1);
    wtag(945, 1150, 'CARD: IN THE DRAWER', T.FINAL + 0.6, false, T.END - 0.1);
    closing(g, t, T.END, [[['MAKE BUYING ', WHITE], ['HARD.', RED]], [['MAKE SAVING ', WHITE], ['EASY.', GOLD]]], 300, 80, 98);
  }
}
