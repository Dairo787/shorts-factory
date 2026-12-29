// "The Locked Box": one family room at night. A sideboard under a FAMILY TRIP poster; first an open bowl that everyone
// raids, then a steel cash box with a slot and a gold padlock that only takes money in. Ends on a beach at sunset.
// Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, dust, sparks, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -600, X1 = 1700, F = T.FEET, RED = '#ff5a5a', S = T.SIDE, P = T.POSTER, BX = 3000;
let SKY;
export function init() { initPost(); SKY = makeSkyline(1400, 31); }
const nightK = t => ((t >= T.NIGHT1 && t < T.EMPTY) || (t >= T.TEMPT && t < T.MONTHS[0]) ? 1 : 0);
const boxOn = t => t >= T.BOX_IN && t < T.BEACH;
const lockShake = t => (t >= T.TUG[0] && t < T.TUG[1] ? Math.sin((t - T.TUG[0]) * 40) * 4 * (1 - (t - T.TUG[0]) / (T.TUG[1] - T.TUG[0]) * 0.4) : 0);
const posterLit = t => (t < T.TURN ? 0.25 + 0.2 * clamp(T.bowlAt(t) / 200) : clamp(0.25 + 0.75 * T.savedAt(t) / T.GOAL));
const barFill = t => (t < T.TURN ? T.bowlAt(t) / T.GOAL : T.savedAt(t) / T.GOAL);

// ---------- props ----------
function bill(g, x, y, rot = 0, cold = false, s = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = cold ? '#7f8a80' : '#c9b25a'; g.fillRect(-15, -8, 30, 16);
  g.strokeStyle = cold ? '#4e5850' : '#8a7432'; g.lineWidth = 1.5; g.strokeRect(-12, -5.5, 24, 11);
  g.fillStyle = cold ? '#5a645c' : '#8a7432'; g.beginPath(); g.arc(0, 0, 3.5, 0, TAU); g.fill();
  g.restore();
}
function coin(g, x, y, r = 6) { g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#c98f2a'; g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.fill(); }
function bowl(g, t) {
  const [x, y] = T.BOX, n = Math.round(T.bowlAt(t) / 20);
  g.fillStyle = '#2a1e18'; g.beginPath(); g.ellipse(x, y - 2, 52, 7, 0, 0, TAU); g.fill();
  for (let k = 0; k < n; k++) bill(g, x - 30 + (k % 5) * 15, y - 22 - Math.floor(k / 5) * 7, (hash(k) - 0.5) * 0.6);
  g.fillStyle = '#c9c2b4'; g.beginPath(); g.moveTo(x - 56, y - 26); g.quadraticCurveTo(x, y + 18, x + 56, y - 26); g.lineTo(x + 50, y - 26); g.quadraticCurveTo(x, y + 8, x - 50, y - 26); g.fill();
  g.fillStyle = '#a49c8e'; g.beginPath(); g.moveTo(x - 56, y - 26); g.quadraticCurveTo(x, y + 12, x + 56, y - 26); g.quadraticCurveTo(x, y + 2, x - 56, y - 26); g.fill();
  g.fillStyle = '#d8d2c4'; g.beginPath(); g.ellipse(x, y - 26, 56, 8, 0, 0, Math.PI); g.fill();
}
function cashBox(g, t, x, yb, lid = 0) {
  const w = 104, h = 62, fill = clamp(T.savedAt(t) / T.GOAL);
  g.save(); g.translate(x, yb);
  // body
  g.fillStyle = '#3d434c'; rr(g, -w / 2, -h, w, h, 5); g.fill();
  g.fillStyle = 'rgba(255,240,220,0.12)'; g.fillRect(-w / 2 + 4, -h + 18, w - 8, 3);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-w / 2, -8, w, 8);
  // inside glow and bills when the lid is open
  if (lid > 0) { g.fillStyle = '#1a1510'; g.fillRect(-w / 2 + 5, -h - 2, w - 10, 8);
    for (let k = 0; k < 10; k++) bill(g, -36 + (k % 5) * 18, -h - 2 - Math.floor(k / 5) * 6 - 14 * lid, (hash(k + 3) - 0.5) * 0.5); }
  // lid
  g.save(); g.translate(-w / 2, -h); g.rotate(-1.9 * eio(lid));
  g.fillStyle = '#4a515b'; rr(g, 0, -14, w, 16, 4); g.fill(); g.fillStyle = 'rgba(255,240,220,0.18)'; g.fillRect(4, -14, w - 8, 2);
  // coin slot on top of the lid
  g.fillStyle = '#121316'; g.fillRect(w / 2 - 20, -10, 40, 5);
  if (fill > 0) { g.fillStyle = rgba([1, 0.75, 0.35], 0.4 + 0.5 * fill); g.fillRect(w / 2 - 18, -9, 36, 3); }
  g.restore();
  // padlock on the front
  if (lid <= 0) {
    const sh = lockShake(t), unl = ss(T.UNLOCK - 0.05, T.UNLOCK + 0.15, t) * (t >= T.OPEN ? 1 : 0);
    g.save(); g.translate(sh, -h + 26);
    g.strokeStyle = '#c9c9c9'; g.lineWidth = 4.5; g.beginPath(); g.arc(0, -4 - 8 * unl, 9, Math.PI, TAU); g.lineTo(9, 4 - 8 * unl); g.moveTo(-9, -4 - 8 * unl); g.lineTo(-9, 2); g.stroke();
    g.fillStyle = '#d4a23e'; rr(g, -14, 0, 28, 24, 4); g.fill();
    g.fillStyle = '#7a5a20'; g.beginPath(); g.arc(0, 10, 3.5, 0, TAU); g.fill(); g.fillRect(-1.5, 10, 3, 8);
    g.restore();
  }
  g.restore();
}
function poster(g, t) {
  const lit = posterLit(t);
  g.fillStyle = '#17110f'; g.fillRect(P.x - 9, P.y - 9, P.w + 18, P.h + 18);
  const sk = g.createLinearGradient(0, P.y, 0, P.y + 100); sk.addColorStop(0, '#3a2a5a'); sk.addColorStop(0.6, '#d0705a'); sk.addColorStop(1, '#f0b060');
  g.fillStyle = sk; g.fillRect(P.x, P.y, P.w, 100);
  g.fillStyle = '#ffd890'; g.beginPath(); g.arc(P.x + 120, P.y + 96, 22, Math.PI, TAU); g.fill();
  g.fillStyle = '#2c4a78'; g.fillRect(P.x, P.y + 96, P.w, 26); g.fillStyle = 'rgba(255,210,140,0.6)'; for (let k = 0; k < 4; k++) g.fillRect(P.x + 104 - k * 4, P.y + 101 + k * 6, 32 + k * 8, 2);
  g.fillStyle = '#e0b878'; g.fillRect(P.x, P.y + 120, P.w, 50);
  // palm
  g.strokeStyle = '#1a120e'; g.lineWidth = 5; g.beginPath(); g.moveTo(P.x + 40, P.y + 140); g.quadraticCurveTo(P.x + 30, P.y + 80, P.x + 46, P.y + 40); g.stroke();
  g.fillStyle = '#1a120e'; for (let k = 0; k < 5; k++) { const a = -2.6 + k * 0.55; g.save(); g.translate(P.x + 46, P.y + 40); g.rotate(a); g.beginPath(); g.ellipse(18, 0, 22, 5, 0, 0, TAU); g.fill(); g.restore(); }
  // title band and progress bar
  g.fillStyle = 'rgba(20,14,12,0.85)'; g.fillRect(P.x, P.y + 124, P.w, 46);
  g.fillStyle = '#f4ead8'; g.font = '800 18px IT'; g.textAlign = 'center'; g.fillText('FAMILY TRIP', P.x + P.w / 2, P.y + 143);
  g.fillStyle = '#3a302a'; rr(g, P.x + 14, P.y + 152, P.w - 28, 10, 5); g.fill();
  const f = clamp(barFill(t)); if (f > 0) { g.fillStyle = GOLD; rr(g, P.x + 14, P.y + 152, Math.max(10, (P.w - 28) * f), 10, 5); g.fill(); }
  // dim when far from the goal
  g.fillStyle = `rgba(10,8,14,${0.55 * (1 - lit)})`; g.fillRect(P.x, P.y, P.w, P.h);
  glass(g, P.x, P.y, P.w, P.h);
}
function sideboard(g) {
  g.fillStyle = '#5a3a26'; g.fillRect(S.x0, S.top, S.x1 - S.x0, F - S.top);
  g.fillStyle = '#6e4a30'; g.fillRect(S.x0 - 10, S.top - 10, S.x1 - S.x0 + 20, 14); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(S.x0 - 10, S.top - 10, S.x1 - S.x0 + 20, 3);
  g.fillStyle = 'rgba(0,0,0,0.25)'; const m = (S.x0 + S.x1) / 2; g.fillRect(S.x0 + 14, S.top + 18, m - S.x0 - 20, F - S.top - 36); g.fillRect(m + 6, S.top + 18, S.x1 - m - 20, F - S.top - 36);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(m - 14, S.top + 70, 4, 0, TAU); g.arc(m + 14, S.top + 70, 4, 0, TAU); g.fill();
}

// ---------- set ----------
function room(g, t) {
  const n = nightK(t), [wx, wy, ww, wh] = T.WIN;
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, n ? '#12173a' : '#1d2556'); sk.addColorStop(1, n ? '#3a3060' : '#5d4a78'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.drawImage(SKY, wx - 300, wy + wh - 140, 900, 283);
  g.fillStyle = '#4b3a32'; g.fillRect(X0, -1200, wx - X0, 2640); g.fillRect(wx + ww, -1200, X1 - wx - ww, 2640); g.fillRect(wx, -1200, ww, wy + 1200); g.fillRect(wx, wy + wh, ww, F - wy - wh);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 46) g.fillRect(x, 300, 20, F - 300);
  g.fillStyle = '#382a22'; g.fillRect(X0, 1250, X1 - X0, F - 1250); g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(X0, 1250, X1 - X0, 4);
  g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = X0; x < X1; x += 90) g.fillRect(x, 1260, 3, F - 1260);
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, 12); g.fillRect(wx - 12, wy + wh, ww + 24, 14); g.fillRect(wx - 12, wy, 12, wh); g.fillRect(wx + ww, wy, 12, wh); g.fillRect(wx + ww / 2 - 4, wy, 8, wh);
  glass(g, wx, wy, ww, wh);
  g.fillStyle = '#2c201a'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(255,220,180,0.05)'; for (let y = F + 30; y < F + 600; y += 46) g.fillRect(X0, y, X1 - X0, 2);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X0, F - 10, X1 - X0, 10);
  // door
  const d = T.DOOR; g.fillStyle = '#17110f'; g.fillRect(d - 72, 1120, 144, F - 1120); g.fillStyle = '#5a3524'; g.fillRect(d - 62, 1130, 124, F - 1130);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 48, 1150, 96, 120); g.fillRect(d - 48, 1290, 96, 130); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 46, 1290, 6, 0, TAU); g.fill();
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(T.LAMP[0], 300); g.lineTo(T.LAMP[0], T.LAMP[1] - 26); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(T.LAMP[0] - 38, T.LAMP[1]); g.lineTo(T.LAMP[0] + 38, T.LAMP[1]); g.lineTo(T.LAMP[0] + 13, T.LAMP[1] - 26); g.lineTo(T.LAMP[0] - 13, T.LAMP[1] - 26); g.fill();
  // rug, small plant by the window
  g.fillStyle = '#5a2a2a'; g.beginPath(); g.ellipse(540, F + 8, 260, 18, 0, 0, TAU); g.fill();
  g.fillStyle = '#4a3020'; g.fillRect(960, 1380, 40, 60); g.fillStyle = '#22301e'; for (let k = 0; k < 6; k++) { g.save(); g.translate(980, 1380); g.rotate(-1.2 + k * 0.48); g.beginPath(); g.ellipse(0, -34, 9, 34, 0, 0, TAU); g.fill(); g.restore(); }
  poster(g, t);
  sideboard(g);
  if (!boxOn(t) && t < T.BEACH) bowl(g, t);
  if (boxOn(t)) cashBox(g, t, T.BOX[0], T.BOX[1] - 4, t >= T.LID ? ss(T.LID, T.LID + 0.5, t) : 0);
}
function beach(g, t) {
  const sk = g.createLinearGradient(0, 300, 0, 1180); sk.addColorStop(0, '#2a2556'); sk.addColorStop(0.5, '#a0507a'); sk.addColorStop(0.85, '#f08a50'); sk.addColorStop(1, '#ffc070');
  g.fillStyle = sk; g.fillRect(BX - 900, -400, 1800, 1580);
  g.fillStyle = '#fff0c8'; g.beginPath(); g.arc(BX + 230, 1180, 90, Math.PI, TAU); g.fill();
  const sea = g.createLinearGradient(0, 1180, 0, 1390); sea.addColorStop(0, '#3a3a70'); sea.addColorStop(1, '#1a2040'); g.fillStyle = sea; g.fillRect(BX - 900, 1180, 1800, 210);
  for (let k = 0; k < 14; k++) { const y = 1190 + k * 14, w = 160 - k * 6 + 30 * Math.sin(t * 2 + k); g.fillStyle = `rgba(255,200,130,${0.5 - k * 0.03})`; g.fillRect(BX + 230 - w / 2, y, w, 3); }
  const sand = g.createLinearGradient(0, 1380, 0, 1700); sand.addColorStop(0, '#8a6448'); sand.addColorStop(1, '#3a2a22'); g.fillStyle = sand; g.fillRect(BX - 900, 1380, 1800, 700);
  g.fillStyle = 'rgba(255,240,220,0.35)'; g.beginPath(); g.moveTo(BX - 900, 1392); for (let x = -900; x <= 900; x += 40) g.lineTo(BX + x, 1388 + 5 * Math.sin(x * 0.03 + t * 1.6)); g.lineTo(BX + 900, 1380); g.lineTo(BX - 900, 1380); g.fill();
  // palm on the left
  g.strokeStyle = '#120c0a'; g.lineWidth = 16; g.beginPath(); g.moveTo(BX - 330, 1470); g.quadraticCurveTo(BX - 380, 1200, BX - 300, 960); g.stroke();
  g.fillStyle = '#120c0a'; for (let k = 0; k < 7; k++) { g.save(); g.translate(BX - 300, 960); g.rotate(-2.9 + k * 0.5 + 0.04 * Math.sin(t + k)); g.beginPath(); g.ellipse(80, 0, 95, 16, 0.15, 0, TAU); g.fill(); g.restore(); }
  // suitcase
  g.fillStyle = '#7a3a2a'; rr(g, BX - 120, 1376, 70, 60, 6); g.fill(); g.fillStyle = '#c9a35a'; g.fillRect(BX - 120, 1398, 70, 5); g.strokeStyle = '#2a1a14'; g.lineWidth = 4; g.beginPath(); g.moveTo(BX - 98, 1376); g.lineTo(BX - 98, 1366); g.lineTo(BX - 72, 1366); g.lineTo(BX - 72, 1376); g.stroke();
}
function world(g, t) { if (t >= T.BEACH) beach(g, t); else room(g, t); }

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [];
  if (t >= T.BEACH) { pts.push({ x: BX + 230, y: 1150, r: 1200, c: [1, 0.7, 0.45], I: 0.7 }); pts.push({ x: BX, y: 1300, r: 700, c: [1, 0.6, 0.5], I: 0.3 }); return { pts, rects }; }
  const n = nightK(t), [wx, wy, ww, wh] = T.WIN;
  pts.push({ x: T.LAMP[0], y: T.LAMP[1] + 60, r: 760, c: [1, 0.8, 0.56], I: n ? 0.45 : 0.62 });
  pts.push({ x: 560, y: 1150, r: 420, c: [1, 0.78, 0.5], I: n ? 0.22 : 0.32 });
  rects.push({ x0: wx, y0: wy, x1: wx + ww, y1: wy + wh, c: [0.6, 0.68, 1], I: n ? 0.35 : 0.45 });
  pts.push({ x: wx + ww / 2, y: wy + wh, r: 380, c: [0.55, 0.65, 1], I: n ? 0.24 : 0.15 });
  const lit = posterLit(t); pts.push({ x: P.x + P.w / 2, y: P.y + 80, r: 200 + 250 * lit, c: [1, 0.72, 0.45], I: 0.12 + 0.4 * lit });
  if (boxOn(t)) pts.push({ x: T.BOX[0], y: T.BOX[1] - 40, r: 160 + 260 * clamp(T.savedAt(t) / T.GOAL), c: [1, 0.75, 0.4], I: 0.25 + 0.35 * clamp(T.savedAt(t) / T.GOAL) + (t >= T.LID ? 0.4 : 0) });
  if (t >= T.EMPTY && t < T.TURN) pts.push({ x: T.BOX[0], y: T.BOX[1] - 20, r: 170, c: [0.5, 0.6, 1], I: 0.25 });
  return { pts, rects };
}

// ---------- items in hands ----------
function handItems(g, t) {
  for (const k of ['dad', 'mom', 'kid']) {
    const c = T.FAMILY[k], st = charAt(c, t); if (!st) continue; const h = st.J.hF;
    const i = T.BOWL_IN.find(e => e.k === k && t >= e.t - 0.85 && t < e.t), o = T.BOWL_OUT.find(e => e.k === k && t >= e.t && t < e.t + 0.85);
    const b = T.BOX_INS.find(e => e.k === k && t >= e.t - (k === 'kid' ? 2.6 : 0.85) && t < e.t);
    if (i || b) { if (k === 'kid') coin(g, h[0], h[1], 6); else bill(g, h[0], h[1], -0.4, false, 0.9); }
    if (o) bill(g, h[0], h[1], -0.4, true, 0.9);
  }
  // dad carries the box in
  const d = charAt(T.DAD, t); if (d && t >= T.TURN && t < T.BOX_IN) { const h = d.J.hF; g.save(); g.translate(h[0] + 18, h[1] + 28); g.scale(0.85, 0.85); cashBox(g, T.TURN, 0, 0, 0); g.restore(); }
}
function bun(g, st) { const J = st.J; g.fillStyle = '#0a090c'; g.beginPath(); g.arc(J.hc[0] - J.face * J.HR * 0.85, J.hc[1] - J.HR * 0.35, J.HR * 0.55, 0, TAU); g.fill(); }

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), L = lights(t), n = nightK(t);
  const sts = { dad: charAt(T.DAD, t), mom: charAt(T.MOM, t), kid: charAt(T.KID, t) };
  frame(g, t, T.FPS, {
    cam, L, amb: t >= T.BEACH ? [0.55, 0.45, 0.5] : n ? [0.3, 0.3, 0.42] : [0.38, 0.36, 0.43],
    world: g2 => world(g2, t),
    items: [
      { y: 1438, d: g2 => { if (sts.kid) figure(g2, sts.kid, L); } },
      { y: 1440, d: g2 => { if (sts.mom) { figure(g2, sts.mom, L); bun(g2, sts.mom); } } },
      { y: 1442, d: g2 => { if (sts.dad) figure(g2, sts.dad, L, { cap: true }); } },
      { y: 1450, d: g2 => handItems(g2, t) },
    ],
    emissive: g2 => emissive(g2, t, n),
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, sts),
  });
}
function emissive(g, t, n) {
  if (t >= T.BEACH) { glow(g, BX + 230, 1170, 380, [1, 0.75, 0.45], 0.55); glow(g, BX + 230, 1170, 120, [1, 0.9, 0.7], 0.6); return; }
  glow(g, T.LAMP[0], T.LAMP[1] - 6, 90, [1, 0.85, 0.6], n ? 0.6 : 0.85);
  const cone = g.createLinearGradient(0, T.LAMP[1], 0, T.LAMP[1] + 620); cone.addColorStop(0, `rgba(255,205,140,${n ? 0.09 : 0.14})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = cone; g.beginPath(); g.moveTo(T.LAMP[0] - 34, T.LAMP[1]); g.lineTo(T.LAMP[0] + 34, T.LAMP[1]); g.lineTo(T.LAMP[0] + 340, T.LAMP[1] + 620); g.lineTo(T.LAMP[0] - 340, T.LAMP[1] + 620); g.fill();
  const [bx, by] = T.BOX;
  // bowl: money in glows gold, money out flashes red
  if (!boxOn(t)) { const a = clamp(T.bowlAt(t) / 200); if (a > 0) glow(g, bx, by - 24, 90, [1, 0.75, 0.35], 0.35 * a);
    for (const e of T.BOWL_IN) if (t >= e.t && t < e.t + 0.6) { glow(g, bx, by - 24, 80, [1, 0.8, 0.45], 0.6 * (1 - (t - e.t) / 0.6)); sparks(g, bx, by - 24, e.t, t, [1, 0.85, 0.5], 10, 0.6); }
    for (const e of T.BOWL_OUT) if (t >= e.t && t < e.t + 0.6) { glow(g, bx, by - 24, 90, [1, 0.25, 0.2], 0.7 * (1 - (t - e.t) / 0.6)); sparks(g, bx, by - 24, e.t, t, [1, 0.35, 0.3], 10, 0.6); } }
  // the lock clicks: gold burst
  if (t >= T.LOCK && t < T.LOCK + 1.6) { const u = (t - T.LOCK) / 1.6; glow(g, bx, by - 40, 320, [1, 0.76, 0.4], 0.75 * (1 - u)); sparks(g, bx, by - 40, T.LOCK, t, [1, 0.85, 0.5], 24, 1.0); }
  if (boxOn(t)) { const f = clamp(T.savedAt(t) / T.GOAL); glow(g, bx, by - 75, 40 + 60 * f, [1, 0.78, 0.4], 0.25 + 0.4 * f); glow(g, bx + lockShake(t), by - 28, 26, [1, 0.8, 0.4], 0.3); }
  for (const e of T.BOX_INS) if (t >= e.t && t < e.t + 0.7) { glow(g, bx, by - 75, 90, [1, 0.8, 0.45], 0.7 * (1 - (t - e.t) / 0.7)); sparks(g, bx, by - 75, e.t, t, [1, 0.85, 0.5], 12, 0.7); }
  if (t >= T.TUG[0] && t < T.TUG[1]) glow(g, bx, by - 30, 60, [1, 0.3, 0.25], 0.45 + 0.2 * Math.sin(t * 30));
  // month coins fall into the slot
  for (const tc of T.COINS) { const u = (t - (tc - 0.4)) / 0.4; if (u < 0 || u > 1) continue; const y = lerp(by - 360, by - 75, u * u); glow(g, bx, y, 22, [1, 0.8, 0.4], 0.8); coin(g, bx, y, 7); }
  if (t >= T.LID) { const u = ss(T.LID, T.LID + 0.5, t); glow(g, bx, by - 70, 260, [1, 0.78, 0.42], 0.7 * u); if (t < T.LID + 1) sparks(g, bx, by - 70, T.LID, t, [1, 0.85, 0.5], 26, 1.0); }
  // the kid looks up at the poster: it pulses
  if (t >= T.TUG[1] && t < 20.6) glow(g, P.x + P.w / 2, P.y + P.h / 2, 200, [1, 0.75, 0.45], 0.35 * Math.sin(Math.PI * (t - T.TUG[1]) / (20.6 - T.TUG[1])));
  // poster lights up as the bar fills
  const lit = posterLit(t); if (lit > 0.4) glow(g, P.x + P.w / 2, P.y + P.h / 2, 160, [1, 0.72, 0.42], 0.3 * (lit - 0.4) / 0.6);
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, size = 50) {
  const u = (t - t0) / 1.25; if (u < 0 || u > 1) return; let [sx, sy] = toScreen(cam, x, y); sx = clamp(sx, 260, 820);
  g.save(); g.translate(sx, sy - 20 - 60 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.72, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function header(g, t, t0, t1, parts, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, sts) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 150, 930), sy, label, t0, t, zt, gold); };
  const ptag = (k, label, t0, gold, tEnd) => { const st = sts[k]; if (!st || t < t0 || t >= tEnd) return; const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 150, 930), y, label, t0, t, zt, gold); };
  const [bx, by] = T.BOX;
  if (id === 'open') {
    block(g, t, 0.3, 5.8, [[['THEY SAVE FOR A', WHITE]], [['FAMILY ', WHITE], ['TRIP.', GOLD]]], 300, 86, 100);
    ptag('dad', 'DAD', 0.6, false, 1.9); ptag('mom', 'MOM', 0.75, false, 2.9); ptag('kid', 'KID', 0.9, false, 3.9);
    wtag(P.x + P.w / 2, P.y - 40, 'GOAL $2,000', 1.2, true);
    for (const e of T.BOWL_IN) float(g, cam, bx, by - 90, '+' + T.money(e.v), GOLD, e.t, t);
    if (t >= 3.0) wtag(bx, by + 60, 'BOWL ' + T.money(T.bowlAt(t)), 3.0, false);
  }
  if (id === 'night1') {
    block(g, t, T.NIGHT1 + 0.1, T.EMPTY - 0.1, [[['BUT THE BOWL', WHITE]], [['IS ', WHITE], ['OPEN.', GOLD]]], 300, 88, 102);
    for (const e of T.BOWL_OUT) float(g, cam, e.k === 'mom' ? 700 : 380, by - 160, e.what + ' -' + T.money(e.v), RED, e.t + 0.1, t, 48);
    wtag(bx, by + 60, 'BOWL ' + T.money(T.bowlAt(t)), T.NIGHT1, false);
  }
  if (id === 'empty') { header(g, t, T.EMPTY + 0.1, T.TURN, [['SAVED ', WHITE], ['$0', RED]]); wtag(bx, by + 50, 'EVERY MONTH', T.EMPTY + 0.4, false); }
  if (id === 'box') {
    block(g, t, T.LOCK + 0.1, T.ADDS2 - 0.05, [[['MONEY GOES ', WHITE], ['IN.', GOLD]], [['NOTHING COMES OUT.', WHITE]]], 300, 84, 100);
    wtag(bx, by - 150, 'LOCKED', T.LOCK + 0.2, true);
  }
  if (id === 'adds') {
    block(g, t, T.ADDS2 + 0.1, T.TEMPT - 0.1, [[['EVERYONE ', WHITE], ['ADDS.', GOLD]]], 300, 96, 0);
    for (const e of T.BOX_INS) if (e.k !== 'kid') float(g, cam, bx, by - 110, '+' + T.money(e.v), GOLD, e.t, t);
    if (t >= T.ADDS2 + 0.4) wtag(bx, by + 60, 'SAVED ' + T.money(T.savedAt(t)), T.ADDS2 + 0.4, true);
  }
  if (id === 'tempt') {
    float(g, cam, 430, 1190, 'GAME $50?', RED, T.TUG[0], t, 46);
    wtag(bx, by + 50, 'LOCKED', T.TUG[0] + 0.3, false, 20.4);
    float(g, cam, bx, by - 110, '+$10', GOLD, T.KID_DROP, t);
    if (t >= T.KID_DROP + 0.2) wtag(bx, by + 50, 'SAVED ' + T.money(T.savedAt(t)), T.KID_DROP + 0.2, true);
  }
  if (id === 'months') {
    dayCounter(g, t, T.MONTHS[0], T.MONTHS[1], 'MONTH ', 1, 10, T.OPEN - 0.05);
    wtag(bx, by + 60, 'SAVED ' + T.money(T.savedAt(t)), T.MONTHS[0], true);
  }
  if (id === 'open2') {
    header(g, t, T.LID, T.BEACH, [['SAVED ', WHITE], ['$2,000', GOLD]]);
  }
  if (id === 'beach') {
    if (t < T.END - 0.1) block(g, t, T.BEACH + 0.3, T.END - 0.1, [[['THE ', WHITE], ['TRIP', GOLD], [' IS PAID.', WHITE]]], 300, 92, 0);
    if (t >= T.END - 0.1) { const a = ss(T.END - 0.1, T.END + 0.5, t), gr = g.createLinearGradient(0, 0, 0, 760); gr.addColorStop(0, `rgba(0,0,0,${0.5 * a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 760);
      block(g, t, T.END, 999, [[['LOCK IT.', WHITE]], [['LET IT ', WHITE], ['ADD UP.', GOLD]]], 310, 84, 100); }
  }
}
