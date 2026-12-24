// "The Lighter Bag": a night street (corner shop on the left, two street lamps, his door on the right) and, for the scale
// shot, his room (pendant lamp, table, a balance scale with a WEIGHT / VALUE plaque). Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, reflection, dust, neon, sparks, shadowText, block, tag, closing, dayCounter, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 2300, F = T.FEET, D2R = Math.PI / 180, money = n => '$' + n.toLocaleString('en-US');
const BACKWIN = [{ x: 560, y: 880, w: 110, h: 150, lit: 0 }, { x: 900, y: 870, w: 110, h: 150, lit: 1 }, { x: 1120, y: 880, w: 100, h: 140, lit: 0 },
  { x: 1420, y: 870, w: 110, h: 150, lit: 1 }, { x: 1590, y: 880, w: 100, h: 150, lit: 1 }, { x: 1900, y: 870, w: 110, h: 150, lit: 0 }, { x: -300, y: 880, w: 110, h: 150, lit: 1 }];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1250, top: 780, h: 16, s: 30, l: 20 }, { x0: 1260, x1: 2000, top: 750, h: 22, s: 22, l: 18 }, { x0: 2010, x1: X1 - X0, top: 790, h: 18, s: 26, l: 19 }], { y0: 700, S: 1.5, seed: 83 });
  SKY = makeSkyline(3000, 57);
}
const room = t => t >= T.WALK[1] && t < T.END;
const valueMode = t => t >= T.FLIP + 0.15;
const habitsK = t => 1.5 + 2.1 * T.swell(t);                      // habits bag size factor while carried

// ---------- items ----------
function label(g, txt, x, y, size, col = '#1a1210') { g.fillStyle = col; g.font = `800 ${size}px IT`; g.textAlign = 'center'; g.fillText(txt, x, y); g.textAlign = 'left'; }
const ITEM = {
  chips: (g, x, y) => { g.fillStyle = '#c8392f'; g.beginPath(); g.moveTo(x - 20, y - 26); g.lineTo(x + 20, y - 26); g.lineTo(x + 23, y + 26); g.lineTo(x - 23, y + 26); g.closePath(); g.fill();
    g.fillStyle = '#e8c23a'; g.fillRect(x - 21, y - 6, 42, 14); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x - 16, y - 22, 5, 40); label(g, 'CHIPS', x, y + 5, 10); },
  soda: (g, x, y) => { g.fillStyle = '#b8262e'; rr(g, x - 14, y - 24, 28, 50, 5); g.fill(); g.fillStyle = '#c9c4bc'; g.fillRect(x - 13, y - 26, 26, 5); g.fillRect(x - 13, y + 23, 26, 4);
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x - 9, y - 18, 4, 38); label(g, 'SODA', x, y + 5, 9, '#fff2e0'); },
  cigs: (g, x, y) => { g.fillStyle = '#efe9de'; g.fillRect(x - 16, y - 24, 32, 48); g.fillStyle = '#b8262e'; g.fillRect(x - 16, y - 24, 32, 16);
    g.fillStyle = '#d9b08a'; for (let k = 0; k < 3; k++) g.fillRect(x - 10 + k * 8, y - 31, 6, 8); label(g, 'CIGS', x, y + 8, 10); },
  lotto: (g, x, y) => { g.fillStyle = '#f0c93a'; g.fillRect(x - 24, y - 16, 48, 32); g.fillStyle = '#c99a20';
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x - 12 + k * 12, y + 6, 4.5, 0, TAU); g.fill(); } label(g, 'LOTTO', x, y - 3, 10); },
  book: (g, x, y) => { g.fillStyle = '#7a4a1e'; g.fillRect(x - 22, y - 28, 44, 56); g.fillStyle = '#f1e6cc'; g.fillRect(x + 16, y - 25, 6, 50);
    g.fillStyle = '#d99a32'; g.fillRect(x - 22, y - 28, 7, 56); g.fillStyle = '#ffd27a'; g.fillRect(x - 10, y - 16, 22, 4); g.fillRect(x - 10, y - 8, 16, 3); label(g, 'BOOK', x + 1, y + 14, 10, '#ffe7b0'); },
  notebook: (g, x, y) => { g.fillStyle = '#2f5d8a'; g.fillRect(x - 18, y - 26, 38, 52); g.fillStyle = '#c9c4bc'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x - 18, y - 20 + k * 8.5, 3, 0, TAU); g.fill(); }
    g.save(); g.translate(x + 26, y - 2); g.rotate(0.35); g.fillStyle = '#e8c23a'; g.fillRect(-3, -26, 6, 44); g.fillStyle = '#222'; g.beginPath(); g.moveTo(-3, 18); g.lineTo(3, 18); g.lineTo(0, 25); g.fill(); g.restore();
    label(g, 'NOTES', x + 1, y + 4, 9, '#e8f0ff'); },
};
const H_ITEMS = ['chips', 'soda', 'cigs', 'lotto'], H_PRICE = ['$4', '$3', '$12', '$6'], T_ITEMS = ['book', 'notebook'], T_PRICE = ['$15', '$3'];

// ---------- bags ----------
// habits bag: cold grey plastic, x centre, top y, size w x h; f = 0..1 empty (crumpled grey)
function habitsBody(g, x, top, w, h, f = 0) {
  if (f < 0.9) {                                                  // tops of the junk sticking out
    g.fillStyle = '#c8392f'; g.beginPath(); g.moveTo(x - w * 0.36, top + 6); g.lineTo(x - w * 0.3, top - h * 0.16); g.lineTo(x - w * 0.04, top - h * 0.16); g.lineTo(x, top + 6); g.fill();
    g.fillStyle = '#b8262e'; g.fillRect(x + w * 0.06, top - h * 0.14, w * 0.17, h * 0.2); g.fillStyle = '#c9c4bc'; g.fillRect(x + w * 0.06, top - h * 0.16, w * 0.17, h * 0.035);
    g.fillStyle = '#f0c93a'; g.save(); g.translate(x + w * 0.3, top - h * 0.05); g.rotate(0.4); g.fillRect(-w * 0.1, -h * 0.07, w * 0.2, h * 0.13); g.restore();
  }
  const c = f > 0 ? `rgb(${lerp(86, 70, f) | 0},${lerp(98, 70, f) | 0},${lerp(122, 74, f) | 0})` : '#71809e';
  g.fillStyle = c; g.beginPath(); g.moveTo(x - w * 0.42, top); g.lineTo(x + w * 0.42, top);
  g.quadraticCurveTo(x + w * 0.56, top + h * 0.55, x + w * 0.48, top + h); g.lineTo(x - w * 0.48, top + h); g.quadraticCurveTo(x - w * 0.56, top + h * 0.55, x - w * 0.42, top); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x - w * 0.3, top + h * 0.12, w * 0.06, h * 0.7);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w * 0.1, top + h * 0.1); g.lineTo(x - w * 0.16, top + h * 0.9); g.moveTo(x + w * 0.2, top + h * 0.15); g.lineTo(x + w * 0.24, top + h * 0.85); g.stroke();
  if (f < 0.5) { g.fillStyle = '#a3262c'; g.fillRect(x - w * 0.2, top + h * 0.4, w * 0.4, h * 0.14); }
}
function toolsBody(g, x, top, w, h) {
  g.fillStyle = '#7a4a1e'; g.fillRect(x - w * 0.32, top - h * 0.28, w * 0.34, h * 0.4);      // book sticking out
  g.fillStyle = '#d99a32'; g.fillRect(x - w * 0.32, top - h * 0.28, w * 0.07, h * 0.4);
  g.fillStyle = '#2f5d8a'; g.fillRect(x + w * 0.06, top - h * 0.18, w * 0.26, h * 0.3);
  g.fillStyle = '#c08a4a'; g.fillRect(x - w / 2, top, w, h); g.fillStyle = '#a8743a'; g.fillRect(x - w / 2, top, w, h * 0.12);
  g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x + w * 0.3, top, w * 0.2, h);
}
function handles(g, hx, hy, x, top, w, col) {
  g.strokeStyle = col; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - w * 0.3, top + 2); g.lineTo(hx, hy); g.lineTo(x + w * 0.3, top + 2); g.stroke();
}
// carried bags: habits in the back hand, tools in the front hand
function carriedHabits(g, J, k) {
  const [hx, hy] = J.hB, w = 46 * k, top = hy + 14, h0 = 54 * k, h = Math.min(h0, F + 2 - top), ww = w * (1 + 0.5 * (1 - h / h0));
  handles(g, hx, hy, hx, top, ww, '#3e4758'); habitsBody(g, hx + 2, top, ww, h);
  if (h < h0 - 2) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(hx + 2, F + 2, ww * 0.55, 6, 0, 0, TAU); g.fill(); }
  return { x: hx + 2, y: top + h / 2 };
}
function carriedTools(g, J) {
  const [hx, hy] = J.hF, w = 30, top = hy + 12, h = 34;
  handles(g, hx, hy, hx, top, w, '#7a5228'); toolsBody(g, hx, top, w, h); return { x: hx, y: top + h / 2 };
}
const handPos = (t, which) => { const st = charAt(T.HERO, t); return st ? st.J[which] : [0, 0]; };

// ---------- street set ----------
function shop(g) {
  const a = 60, b = 440;
  g.fillStyle = '#1c1512'; g.fillRect(a - 20, 1100, b - a + 40, 264);
  const gr = g.createLinearGradient(0, 1180, 0, 1340); gr.addColorStop(0, '#f3c98e'); gr.addColorStop(1, '#bf7d45');
  g.fillStyle = gr; g.fillRect(a, 1180, 130, 160); g.fillRect(b - 110, 1180, 110, 160);
  const cols = ['#c8392f', '#e0a030', '#3f7fc8', '#b8262e', '#efe9de'];
  for (const [x0, w] of [[a, 130], [b - 110, 110]]) for (const y of [1222, 1284]) { g.fillStyle = '#5a3a22'; g.fillRect(x0 + 6, y + 26, w - 12, 6);
    for (let k = 0; k < Math.floor((w - 16) / 20); k++) { g.fillStyle = cols[(k * 3 + y + x0) % 5]; rr(g, x0 + 10 + k * 20, y, 16, 26, 3); g.fill(); } }
  glass(g, a, 1180, 130, 160); glass(g, b - 110, 1180, 110, 160);
  const d = T.SHOP_DOOR; g.fillStyle = '#17110f'; g.fillRect(d - 52, 1160, 104, 204);
  const dg = g.createLinearGradient(0, 1170, 0, 1364); dg.addColorStop(0, '#e9b878'); dg.addColorStop(1, '#a8683a'); g.fillStyle = dg; g.fillRect(d - 42, 1170, 84, 194);
  glass(g, d - 42, 1170, 84, 194); g.fillStyle = '#c9a35a'; g.fillRect(d + 28, 1262, 5, 18);
  g.fillStyle = '#251a14'; g.fillRect(a - 30, 1090, b - a + 60, 22);
  g.fillStyle = '#141014'; rr(g, 140, 1010, 220, 70, 10); g.fill();
}
function home(g) {
  const d = T.HOME_DOOR;
  g.fillStyle = '#17110f'; g.fillRect(d - 58, 1150, 116, 214); g.fillStyle = '#4a2c1c'; g.fillRect(d - 48, 1160, 96, 204);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 36, 1176, 72, 76); g.fillRect(d - 36, 1268, 72, 84);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 34, 1268, 5, 0, TAU); g.fill(); g.fillStyle = '#1a1614'; g.fillRect(d - 8, 1126, 16, 14);
}
function street(g, t, cam) {
  sky(g, X0, X1, [1500, 240]);
  g.drawImage(SKY, cam[0] - 1500 - (cam[0] - 700) * 0.3, 360 + (cam[1] - 1100) * 0.15, 3000, 440);
  g.drawImage(BR, X0, 700, X1 - X0, 680);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  shop(g); home(g); ground(g, X0, X1);
}
// ---------- room set ----------
function scale(g, t) {
  const S = T.SCALE, a = T.beamAt(t) * D2R, ex = S.half * Math.cos(a), ey = S.half * Math.sin(a), L = [S.x - ex, S.y - ey], R = [S.x + ex, S.y + ey];
  g.fillStyle = '#5a4128'; g.beginPath(); g.moveTo(S.x - 60, T.TABLE_Y); g.lineTo(S.x + 60, T.TABLE_Y); g.lineTo(S.x + 30, T.TABLE_Y - 18); g.lineTo(S.x - 30, T.TABLE_Y - 18); g.fill();
  g.fillStyle = '#6e5232'; g.fillRect(S.x - 7, S.y, 14, T.TABLE_Y - 18 - S.y);
  g.fillStyle = 'rgba(255,230,190,0.18)'; g.fillRect(S.x - 7, S.y, 3, T.TABLE_Y - 18 - S.y);
  // plaque
  const fl = t < T.FLIP ? 1 : Math.abs(Math.cos(Math.PI * clamp((t - T.FLIP) / 0.3))), val = valueMode(t);
  g.save(); g.translate(S.x, S.y - 62); g.scale(1, Math.max(0.04, fl));
  g.fillStyle = '#1a1210'; rr(g, -70, -24, 140, 48, 8); g.fill(); g.fillStyle = val ? '#ffd27a' : '#e6e0d4'; rr(g, -64, -18, 128, 36, 6); g.fill();
  label(g, val ? 'VALUE' : 'WEIGHT', 0, 9, 25, '#1a1210'); g.restore();
  g.fillStyle = '#6e5232'; g.fillRect(S.x - 4, S.y - 38, 8, 38);
  // beam
  g.save(); g.translate(S.x, S.y); g.rotate(a); g.fillStyle = '#8a6a44'; rr(g, -S.half - 6, -6, 2 * S.half + 12, 12, 6); g.fill(); g.fillStyle = 'rgba(255,230,190,0.25)'; g.fillRect(-S.half, -6, 2 * S.half, 3); g.restore();
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(S.x, S.y, 9, 0, TAU); g.fill();
  const pans = [];
  for (const [ex2, ey2] of [L, R]) { const py = ey2 + S.str;
    g.strokeStyle = '#3a2c20'; g.lineWidth = 2; g.beginPath(); g.moveTo(ex2, ey2); g.lineTo(ex2 - 58, py); g.moveTo(ex2, ey2); g.lineTo(ex2 + 58, py); g.stroke();
    g.fillStyle = '#7a5a36'; g.beginPath(); g.ellipse(ex2, py, 66, 9, 0, 0, Math.PI); g.fill(); g.fillStyle = '#8a6a44'; g.fillRect(ex2 - 66, py - 3, 132, 4);
    pans.push([ex2, py - 2]); }
  return pans;
}
function roomBags(g, t, pans) {
  const [L, R] = pans, f = valueMode(t) ? ss(T.FLIP + 0.15, T.SWING, t) : 0;
  if (t >= T.DROP) { const k = lerp(2.6, 1.4, f), w = 46 * k, h = lerp(54 * k, 34 * k * 0.8, f), dy = t < T.DROP + 0.25 ? -90 * (1 - (t - T.DROP) / 0.25) ** 2 : 0;
    habitsBody(g, L[0], L[1] - h + dy, w, h, f);
    if (f > 0) for (let k2 = 0; k2 < 7; k2++) { const sx = L[0] - 90 + hash(k2) * 70 + (k2 > 3 ? 120 : 0), sy = T.TABLE_Y - 4 - hash(k2 + 5) * 6;            // spilled wrappers on the table
      g.globalAlpha = f; g.fillStyle = ['#6d6a66', '#7a5a50', '#8a8478', '#5e5a58'][k2 % 4]; g.save(); g.translate(sx, sy); g.rotate(hash(k2 + 1) * 3); g.fillRect(-9, -4, 18, 8); g.restore(); g.globalAlpha = 1; }
  }
  toolsBody(g, R[0], R[1] - 52, 44, 52);
}
function roomSet(g, t) {
  g.fillStyle = '#4a372c'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.04)'; for (let x = X0; x < X1; x += 40) g.fillRect(x, 0, 12, F);
  g.fillStyle = '#3a2a20'; g.fillRect(X0, 1250, X1 - X0, F - 1250); g.fillStyle = '#2a1e16'; g.fillRect(X0, 1244, X1 - X0, 8);
  g.fillStyle = '#261b15'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window
  g.fillStyle = '#17110f'; g.fillRect(900, 930, 200, 250); g.fillStyle = '#141a30'; g.fillRect(910, 940, 180, 230);
  g.fillStyle = 'rgba(255,200,130,0.5)'; for (let k = 0; k < 9; k++) g.fillRect(920 + hash(k) * 160, 1030 + hash(k + 4) * 120, 6, 8);
  g.fillStyle = '#17110f'; g.fillRect(997, 940, 6, 230); g.fillRect(910, 1050, 180, 6);
  // pendant lamp
  g.fillStyle = '#121012'; g.fillRect(T.SCALE.x - 2, 300, 4, 600); g.beginPath(); g.moveTo(T.SCALE.x - 46, 940); g.lineTo(T.SCALE.x + 46, 940); g.lineTo(T.SCALE.x + 18, 900); g.lineTo(T.SCALE.x - 18, 900); g.fill();
  // table
  g.fillStyle = '#5a4130'; g.fillRect(450, T.TABLE_Y, 380, 12); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(450, T.TABLE_Y, 380, 3); g.fillStyle = '#2a1c13'; g.fillRect(465, T.TABLE_Y + 12, 10, F - T.TABLE_Y - 12); g.fillRect(805, T.TABLE_Y + 12, 10, F - T.TABLE_Y - 12);
  roomBags(g, t, scale(g, t));
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [];
  if (room(t)) {
    const v = valueMode(t) ? ss(T.SWING, T.SWING + 0.8, t) : 0, a = T.beamAt(t) * D2R, R = [T.SCALE.x + T.SCALE.half * Math.cos(a), T.SCALE.y + T.SCALE.half * Math.sin(a) + T.SCALE.str];
    pts.push({ x: T.SCALE.x, y: 930, r: 760, c: [1, 0.8, 0.56], I: 0.8 });
    pts.push({ x: R[0], y: R[1] - 30, r: 200 + 260 * v, c: [1, 0.76, 0.4], I: 0.15 + 0.55 * v });
    if (t >= T.DROP && !valueMode(t)) pts.push({ x: T.SCALE.x - 140, y: 1220, r: 260, c: [0.45, 0.55, 1], I: 0.3 });
    pts.push({ x: 1000, y: 1060, r: 260, c: [0.5, 0.6, 1], I: 0.2 }); pts.push({ x: 330, y: 1300, r: 300, c: [1, 0.8, 0.56], I: 0.25 });
    return { pts, rects };
  }
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 720, c: [0.55, 0.55, 0.62], I: 1 });
  for (const x of T.LAMPS) pts.push({ x, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.5 });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  pts.push({ x: 250, y: 1260, r: 420, c: [1, 0.78, 0.5], I: 0.55 });
  pts.push({ x: T.HOME_DOOR, y: 1150, r: 240, c: [1, 0.8, 0.55], I: 0.35 });
  const st = charAt(T.HERO, t);
  if (st && st.s.bags) { const [hx, hy] = st.J.hF; pts.push({ x: hx, y: hy + 30, r: 150, c: [1, 0.78, 0.42], I: 0.25 + 0.3 * T.swell(t) });
    if (st.s.bags === 2) { const [bx, by] = st.J.hB; pts.push({ x: bx, y: by + 60, r: 160 + 120 * T.swell(t), c: [0.45, 0.55, 1], I: 0.12 + 0.25 * T.swell(t) }); } }
  return { pts, rects };
}

// ---------- frame ----------
let BAGPOS = null;
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), id = shotAt(T.SHOTS, t).id, inRoom = room(t);
  BAGPOS = null;
  frame(g, t, T.FPS, {
    cam, L, amb: inRoom ? [0.36, 0.31, 0.36] : [0.3, 0.3, 0.42],
    world: g2 => (inRoom ? roomSet(g2, t) : street(g2, t, cam)),
    items: [...(inRoom ? [] : T.LAMPS.map(x => ({ y: 3, d: g2 => lampPole(g2, x) }))),
      { y: 1, d: g2 => { if (!st) return; let hb = null, tb = null;
        if (st.s.bags === 2) hb = carriedHabits(g2, st.J, habitsK(t));
        figure(g2, st, L, { cap: true });
        if (st.s.bags) tb = carriedTools(g2, st.J);
        BAGPOS = { hb, tb }; } }],
    emissive: g2 => {
      if (inRoom) {
        glow(g2, T.SCALE.x, 925, 90, [1, 0.85, 0.6], 0.8);
        if (valueMode(t)) { const v = ss(T.SWING, T.SWING + 0.8, t), a = T.beamAt(t) * D2R, rx = T.SCALE.x + T.SCALE.half * Math.cos(a), ry = T.SCALE.y + T.SCALE.half * Math.sin(a) + T.SCALE.str;
          glow(g2, rx, ry - 30, 70 + 90 * v, [1, 0.78, 0.4], 0.2 + 0.5 * v); sparks(g2, rx, ry - 40, T.SWING + 0.4, t, [1, 0.82, 0.45], 18, 0.9); }
        return;
      }
      for (const x of T.LAMPS) { lampE(g2, x, 1); reflection(g2, x, 1, [1, 0.8, 0.55], 30, t, 1620); }
      glow(g2, T.HOME_DOOR, 1142, 40, [1, 0.85, 0.6], 0.7);
      neon(g2, 'SHOP', 250, 1046, 46, [1, 0.45, 0.3], (Math.floor(t * 5) % 23 === 0 ? 0.35 : 1), cam[2]);
      if (BAGPOS && BAGPOS.hb) glow(g2, BAGPOS.hb.x, BAGPOS.hb.y, 60 + 80 * T.swell(t), [0.45, 0.55, 1], 0.12 + 0.18 * T.swell(t));
      if (BAGPOS && BAGPOS.tb) glow(g2, BAGPOS.tb.x, BAGPOS.tb.y, 40 + 30 * T.swell(t) + (id === 'end' ? 20 : 0), [1, 0.78, 0.4], 0.35 + 0.3 * T.swell(t));
      // items popping out of the bags
      if (id === 'habits' || id === 'tools') { const list = id === 'habits' ? H_ITEMS : T_ITEMS, times = id === 'habits' ? T.ITEMS1 : T.ITEMS2, back = id === 'habits' ? T.ITEMS1_BACK : T.ITEMS2_BACK,
          src = id === 'habits' ? BAGPOS && BAGPOS.hb : BAGPOS && BAGPOS.tb; if (!src) return;
        list.forEach((nm, k) => { const p = itemPos(id, k, src, t, times[k], back); if (!p) return;
          if (id === 'tools') glow(g2, p[0], p[1], 60, [1, 0.78, 0.4], 0.35 * p[2]); else glow(g2, p[0], p[1], 50, [0.45, 0.55, 1], 0.25 * p[2]); }); }
    },
    particles: g2 => {
      if (!inRoom && (id === 'habits' || id === 'tools') && BAGPOS) {    // the items themselves, drawn over the lit scene
        const list = id === 'habits' ? H_ITEMS : T_ITEMS, times = id === 'habits' ? T.ITEMS1 : T.ITEMS2, back = id === 'habits' ? T.ITEMS1_BACK : T.ITEMS2_BACK, src = id === 'habits' ? BAGPOS.hb : BAGPOS.tb;
        if (src) { g2.setTransform(cam[2], 0, 0, cam[2], 540 - cam[0] * cam[2], 960 - cam[1] * cam[2]);
          list.forEach((nm, k) => { const p = itemPos(id, k, src, t, times[k], back); if (!p) return; g2.save(); g2.translate(p[0], p[1]); g2.scale(p[2], p[2]); ITEM[nm](g2, 0, 0); g2.restore(); }); }
      }
      g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over';
    },
    ui: g2 => ui(g2, t, cam, id),
  });
}
// item k flies out of the bag at t0, hovers in a fan, drops back at tb; returns [x, y, scale] or null
function itemPos(id, k, src, t, t0, tb) {
  if (t < t0 || t > tb + 0.4) return null;
  const n = id === 'habits' ? 4 : 2, gap = id === 'habits' ? 74 : 88, dx = (k - (n - 1) / 2) * gap, hx = src.x + dx, hy = id === 'habits' ? 1175 : 1185;
  const u = eob(clamp((t - t0) / 0.4)), d = eio(clamp((t - tb) / 0.35)), m = u * (1 - d);
  return [lerp(src.x, hx, m), lerp(src.y - 10, hy, m), 0.35 + 0.65 * m];
}

// ---------- text ----------
function ui(g, t, cam, id) {
  const z = cam[2], zt = Math.min(z, 1.6);
  block(g, t, 0.4, 4.4, [[['EVERY NIGHT,', WHITE]], [['TWO ', WHITE], ['BAGS.', GOLD]]], 300, 96, 106);
  const bt = (b, dx, dy, label, t0, gold) => { if (!b) return; const [x, y] = toScreen(cam, b.x, F + dy); tag(g, clamp(x + dx, 170, 910), y, label, t0, t, zt, gold); };
  if (id === 'open' && BAGPOS) { bt(BAGPOS.hb, -95, 70, 'HABITS', 2.6, false); bt(BAGPOS.tb, 95, 70, 'TOOLS', 2.9, true); }
  block(g, t, 4.8, 9.4, [[['BAG ONE: ', WHITE], ['HABITS', GOLD]]], 330, 90, 0);
  block(g, t, 9.8, 14.2, [[['BAG TWO: ', WHITE], ['TOOLS', GOLD]]], 330, 90, 0);
  if ((id === 'habits' || id === 'tools') && BAGPOS) {
    const src = id === 'habits' ? BAGPOS.hb : BAGPOS.tb, times = id === 'habits' ? T.ITEMS1 : T.ITEMS2, back = id === 'habits' ? T.ITEMS1_BACK : T.ITEMS2_BACK, pr = id === 'habits' ? H_PRICE : T_PRICE;
    if (src) { pr.forEach((p, k) => { const q = itemPos(id, k, src, t, times[k], back); if (!q || t > back - 0.05) return; const [x, y] = toScreen(cam, q[0], q[1] - 46); tag(g, x, y, p, times[k] + 0.2, t, 1.3, id === 'tools'); });
      const [x, y] = toScreen(cam, src.x, F + 30); if (t > back + 0.2) tag(g, clamp(x, 200, 880), y, id === 'habits' ? '$25 A DAY' : '$18 TOTAL', back + 0.2, t, 1.4, id === 'tools'); }
  }
  dayCounter(g, t, T.WALK[0] + 0.1, T.WALK[1] - 0.4, 'DAY ', 1, 365, T.WALK[1] - 0.05);
  if (id === 'walk' && BAGPOS) { bt(BAGPOS.hb, -160, 70, 'SPENT ' + money(T.spentAt(t)), T.WALK[0] + 0.3, false); bt(BAGPOS.tb, 160, 70, 'BOOKS READ ' + T.booksAt(t), T.WALK[0] + 0.3, true); }
  if (id === 'scale') {
    const a = T.beamAt(t) * D2R, S = T.SCALE, Lx = S.x - S.half * Math.cos(a), Rx = S.x + S.half * Math.cos(a), Ly = S.y - S.half * Math.sin(a) + S.str, Ry = S.y + S.half * Math.sin(a) + S.str;
    block(g, t, T.DROP + 0.3, T.FLIP - 0.1, [[['HEAVIER', WHITE]], [['TO ', WHITE], ['CARRY.', GOLD]]], 300, 96, 106);
    block(g, t, T.SWING + 0.3, T.END, [[['LIGHTER BAG.', WHITE]], [['HEAVIER ', WHITE], ['VALUE.', GOLD]]], 300, 96, 106);
    const pt = (x, y, label, t0, gold) => { const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 200, 880), sy, label, t0, t, zt, gold); };
    if (!valueMode(t)) { pt(Lx, Ly + 60, '$9,125 OF HABITS', T.DROP + 0.4, false); pt(Rx, Ry + 60, '24 BOOKS', T.DROP + 0.6, true); }
    else if (t > T.SWING + 0.3) { pt(Lx, Ly + 60, 'WORTH $0', T.SWING + 0.3, false); pt(Rx, Ry + 60, 'SKILLS THAT PAY', T.SWING + 0.5, true); }
  }
  closing(g, t, 31.2, [[['CARRY WHAT', WHITE]], [['PAYS YOU ', WHITE], ['BACK.', GOLD]]], 310, 90, 104);
}
