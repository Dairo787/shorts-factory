// "The Night Switch": one apartment building at night, seen as a doll's house. Ground floor: two identical flats (TV,
// couch, desk with a lamp, wall clock). The left one keeps the TV glow (cold blue); the right one's desk lamp (gold) moves
// one floor up each year. Other flats are plain curtained windows. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, glass, glow, bulbGlass, bulbE, lampPole, lampE, reflection, dust, sparks, block, tag, tagPos, dayCounter, closing } from '../../lib/night.js';

const F = T.FEET, FH = T.FLOOR_H, BX0 = 110, BX1 = 970, ROOF = F - 4 * FH, X0 = -500, X1 = 1600;
let BR, SKY;
export function init() {
  initPost(); SKY = makeSkyline(2200, 63);
  BR = makeBricks(BX1 - BX0, [{ x0: 0, x1: BX1 - BX0, top: ROOF - 30, h: 18, s: 28, l: 26 }], { y0: ROOF - 40, y1: F, S: 1.2, seed: 5 });
}
const dawnK = t => ss(T.DAWN, T.DAWN + 3.2, t);
const tvOnL = () => true, tvOnR = t => t < T.TV_OFF;
const lampR = t => ss(T.LAMP_ON, T.LAMP_ON + 0.15, t);
const flick = (t, k) => 0.75 + 0.25 * Math.sin(t * 8 + k) * Math.sin(t * 3.1 + k * 2);

// ---------- flats ----------
// which flats are open (doll's house): ground left always, the hero's flat (right, his floor)
const heroFloor = t => T.floorAt(t);
const isOpen = (side, k, t) => (side === 0 && k === 0) || (side === 1 && k === heroFloor(t) && !(t >= T.UP[0] - 0.3 && moving(t)));
const moving = t => T.UP.some(u => t >= u - 0.3 && t < u + 0.3);
function couch(g, x0, b) {
  g.fillStyle = '#4a2f2a'; rr(g, x0 + 132, b - 44, 130, 26, 6); g.fill(); g.fillStyle = '#3a2420'; rr(g, x0 + 246, b - 112, 24, 96, 7); g.fill(); rr(g, x0 + 124, b - 68, 18, 50, 6); g.fill();
  g.fillStyle = '#1a1210'; g.fillRect(x0 + 140, b - 18, 6, 18); g.fillRect(x0 + 254, b - 18, 6, 18);
}
function tv(g, x0, b, on) {
  g.fillStyle = '#2a201a'; g.fillRect(x0 + 24, b - 46, 96, 46); g.fillStyle = '#0d0d10'; rr(g, x0 + 30, b - 124, 84, 58, 4); g.fill(); g.fillRect(x0 + 68, b - 66, 8, 20);
  g.fillStyle = on ? '#3a5aa0' : '#08090c'; g.fillRect(x0 + 35, b - 119, 74, 48);
}
function deskSet(g, x0, b, t, k) {
  g.fillStyle = '#6a4a30'; g.fillRect(x0 + 292, b - 76, 90, 8); g.fillStyle = '#3a2818'; g.fillRect(x0 + 296, b - 68, 6, 68); g.fillRect(x0 + 372, b - 68, 6, 68);
  g.fillStyle = '#2e2018'; g.fillRect(x0 + 262, b - 42, 40, 6); g.fillRect(x0 + 262, b - 110, 6, 72); g.fillRect(x0 + 266, b - 36, 4, 36); g.fillRect(x0 + 296, b - 36, 4, 36);
  // lamp
  g.fillStyle = '#1a1a1c'; g.fillRect(x0 + 360, b - 80, 18, 4); g.strokeStyle = '#1a1a1c'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 369, b - 78); g.lineTo(x0 + 372, b - 108); g.lineTo(x0 + 354, b - 118); g.stroke();
  g.fillStyle = '#1e1e22'; g.beginPath(); g.moveTo(x0 + 340, b - 112); g.lineTo(x0 + 358, b - 126); g.lineTo(x0 + 366, b - 116); g.lineTo(x0 + 350, b - 102); g.fill();
}
function hero(g, x0, b, t, k) {        // the hero's flat extras: books, laptop, certificates; nicer on the top floor
  const books = k > 0 ? 7 : T.booksAt(t), certs = k > 0 ? 3 : T.certsAt(t);
  const C = ['#3a5a8a', '#8a3a3a', '#3a7a5a', '#8a6a2a', '#5a3a7a', '#2a6a7a', '#7a4a2a'];
  for (let i = 0; i < books; i++) { g.fillStyle = C[i]; g.fillRect(x0 + 300 + (i % 2) * 2, b - 84 - i * 7, 30, 7); }
  g.fillStyle = '#1a1a1e'; g.fillRect(x0 + 334, b - 80, 22, 3); g.fillStyle = '#20222a'; g.beginPath(); g.moveTo(x0 + 336, b - 80); g.lineTo(x0 + 340, b - 98); g.lineTo(x0 + 354, b - 98); g.lineTo(x0 + 352, b - 80); g.fill();
  for (let i = 0; i < certs; i++) { const x = x0 + 292 + i * 32, y = b - 200; g.fillStyle = '#c8962e'; g.fillRect(x, y, 26, 20); g.fillStyle = '#f2ead6'; g.fillRect(x + 3, y + 3, 20, 14); g.fillStyle = '#c4302a'; g.beginPath(); g.arc(x + 18, y + 13, 3, 0, TAU); g.fill(); }
  if (k === 3) {   // top floor: a plant and a wide window with the city
    g.fillStyle = '#5a3a24'; g.fillRect(x0 + 40, b - 34, 30, 34); g.fillStyle = '#2e5a32';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x0 + 55 + Math.cos(i) * 14, b - 52 - i * 8, 7, 18, Math.cos(i * 2) * 0.6, 0, TAU); g.fill(); }
  }
}
function clock(g, x, y, t, spin) {
  g.fillStyle = '#e8e2d4'; g.beginPath(); g.arc(x, y, 18, 0, TAU); g.fill(); g.strokeStyle = '#2a201a'; g.lineWidth = 3; g.stroke();
  const m = spin * TAU * 12, h = -Math.PI / 2 + TAU * (9 / 12) + spin * TAU; g.strokeStyle = '#222'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(h) * 9, y + Math.sin(h) * 9); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(-Math.PI / 2 + m) * 14, y + Math.sin(-Math.PI / 2 + m) * 14); g.stroke();
}
function interior(g, x0, k, t, side) {
  const b = T.yb(k), top = b - FH + 16;
  const wall = g.createLinearGradient(0, top, 0, b); wall.addColorStop(0, '#3a2c24'); wall.addColorStop(1, '#4a382c');
  g.fillStyle = wall; g.fillRect(x0 + 10, top, FW() - 20, b - top); g.fillStyle = 'rgba(255,225,190,0.03)'; for (let x = x0 + 16; x < x0 + FW() - 10; x += 28) g.fillRect(x, top, 12, b - top);
  g.fillStyle = '#2b2018'; g.fillRect(x0 + 10, b - 8, FW() - 20, 8);
  if (k === 3) { const wx = x0 + 120, wy = top + 30, ww = 150, wh = 110; const s = g.createLinearGradient(0, wy, 0, wy + wh); s.addColorStop(0, lerpC('#1d2556', '#f0a060', dawnK(t))); s.addColorStop(1, lerpC('#5d4270', '#ffd08a', dawnK(t)));
    g.fillStyle = s; g.fillRect(wx, wy, ww, wh); g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(SKY, wx - 300, wy + 40, 700, 160); g.restore(); glass(g, wx, wy, ww, wh); }
  if (k < 3) clock(g, x0 + 195, b - 215, t, side === 0 || k > 0 ? 0 : ss(T.NIGHTS[0], T.NIGHTS[1], t) * 3);
  if (side === 0 || k === 0) { tv(g, x0, b, side === 0 ? tvOnL(t) : tvOnR(t)); couch(g, x0, b); }
  deskSet(g, x0, b, t, k);
  if (side === 0 && t >= T.NIGHTS[0]) { const n = Math.min(9, Math.floor((t - T.NIGHTS[0]) * 2.2) + 1); for (let i = 0; i < n; i++) { g.fillStyle = ['#c4302a', '#d8a020', '#3a8ac4'][i % 3]; g.save(); g.translate(x0 + 100 + hash(i) * 150, b - 5); g.rotate(hash(i + 3) - 0.5); g.fillRect(-7, -4, 14, 7); g.restore(); } }
  if (side === 1) hero(g, x0, b, t, k);
}
const FW = () => T.FW;
const lerpC = (a, b, u) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], u))).join(',')})`; };
function closedWindow(g, x0, k, t, i) {
  const b = T.yb(k), wx = x0 + 70, wy = b - FH + 70, ww = 250, wh = 170, lit = hash(i * 7 + 3) > 0.45;
  g.fillStyle = '#17110f'; g.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
  g.fillStyle = lit ? '#b8783e' : '#10131d'; g.fillRect(wx, wy, ww, wh);
  if (lit) { g.fillStyle = 'rgba(110,50,30,0.6)'; g.fillRect(wx, wy, ww * 0.3, wh); g.fillRect(wx + ww * 0.7, wy, ww * 0.3, wh); }
  else { g.fillStyle = 'rgba(160,180,255,0.07)'; g.beginPath(); g.moveTo(wx, wy + wh * 0.6); g.lineTo(wx + ww * 0.5, wy); g.lineTo(wx + ww * 0.75, wy); g.lineTo(wx, wy + wh); g.fill(); }
  g.fillStyle = '#17110f'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); g.fillStyle = '#2b2522'; g.fillRect(wx - 16, wy + wh + 8, ww + 32, 10);
}
const LIT = (side, k) => hash((side * 4 + k) * 7 + 3) > 0.45;

// ---------- set ----------
function world(g, t) {
  const d = dawnK(t), s = g.createLinearGradient(0, -400, 0, F);
  s.addColorStop(0, lerpC('#1d2556', '#3a4a8a', d)); s.addColorStop(0.55, lerpC('#2e2f63', '#c87a6a', d)); s.addColorStop(1, lerpC('#6d4a78', '#ffc07a', d));
  g.fillStyle = s; g.fillRect(X0, -1200, X1 - X0, 2700);
  if (d > 0) { glow(g, 1030, F - 560 - 380 * d, 500, [1, 0.75, 0.45], 0.5 * d); g.fillStyle = `rgba(255,220,150,${d})`; g.beginPath(); g.arc(1030, F - 560 - 380 * d, 46, 0, TAU); g.fill(); }
  else { g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(1150, 220, 26, 0, TAU); g.fill(); }
  g.drawImage(SKY, X0, F - 640, X1 - X0, 640);
  // building
  g.drawImage(BR, BX0, ROOF - 40, BX1 - BX0, F - ROOF + 40);
  g.fillStyle = '#2a201c'; g.fillRect(BX0 - 18, ROOF - 50, BX1 - BX0 + 36, 26); g.fillStyle = 'rgba(255,235,210,0.12)'; g.fillRect(BX0 - 18, ROOF - 50, BX1 - BX0 + 36, 3);
  for (let k = 0; k < 4; k++) {
    for (let side = 0; side < 2; side++) { const x0 = side ? T.R0 : T.L0; if (isOpen(side, k, t)) interior(g, x0, k, t, side); else closedWindow(g, x0, k, t, side * 4 + k); }
    g.fillStyle = '#2a201c'; g.fillRect(BX0, T.yb(k) - 2, BX1 - BX0, 12);                // floor slab
  }
  // sidewalk and street
  g.fillStyle = '#4a4542'; g.fillRect(X0, F + 8, X1 - X0, 56); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F + 8, X1 - X0, 6);
  g.fillStyle = '#5f5955'; g.fillRect(X0, F + 64, X1 - X0, 14); g.fillStyle = 'rgba(255,240,220,0.12)'; g.fillRect(X0, F + 64, X1 - X0, 3);
  const st = g.createLinearGradient(0, F + 78, 0, 2200); st.addColorStop(0, '#24252c'); st.addColorStop(1, '#0c0d11'); g.fillStyle = st; g.fillRect(X0, F + 78, X1 - X0, 800);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], k = heroFloor(t), d = dawnK(t);
  pts.push({ x: T.L0 + 72, y: F - 100, r: 300, c: [0.45, 0.6, 1], I: 0.6 * flick(t, 1) });
  if (tvOnR(t)) pts.push({ x: T.R0 + 72, y: F - 100, r: 300, c: [0.45, 0.6, 1], I: 0.6 * flick(t, 2) });
  if (lampR(t) > 0 && !moving(t)) pts.push({ x: T.R0 + 330, y: T.yb(k) - 100, r: 380, c: [1, 0.76, 0.45], I: 0.85 * lampR(t) });
  pts.push({ x: 540, y: 900, r: 1400, c: [1, 0.8, 0.6], I: 0.12 + 0.3 * d });
  for (let kk = 0; kk < 4; kk++) for (let side = 0; side < 2; side++) if (!isOpen(side, kk, t) && LIT(side, kk)) pts.push({ x: (side ? T.R0 : T.L0) + 195, y: T.yb(kk) - 150, r: 260, c: [1, 0.75, 0.45], I: 0.3 });
  pts.push({ x: 1050, y: F - 60, r: 420, c: [1, 0.8, 0.55], I: 0.35 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), sl = charAt(T.LEFT, t), L = lights(t), k = heroFloor(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.36, 0.34, 0.48],
    world: g2 => { world(g2, t); lampPole(g2, 1050); },
    items: [
      { y: 1440, d: g2 => { if (sl) figure(g2, sl, L, { cap: true }); } },
      { y: 1441, d: g2 => { if (st && !moving(t)) figure(g2, st, L, { cap: true }); } },
    ],
    emissive: g2 => {
      lampE(g2, 1050, 0.8 * (1 - dawnK(t)));
      reflection(g2, 1050, 0.6, [1, 0.8, 0.55], 70, t, F + 82);
      const tvE = (x0, kk) => { glow(g2, x0 + 72, T.yb(kk) - 95, 140, [0.4, 0.55, 1], 0.4 * flick(t, x0)); g2.fillStyle = `rgba(110,150,255,${0.35 * flick(t, x0)})`; g2.fillRect(x0 + 35, T.yb(kk) - 119, 74, 48); };
      tvE(T.L0, 0); if (tvOnR(t) && isOpen(1, 0, t)) tvE(T.R0, 0);
      if (t >= T.TV_OFF && t < T.TV_OFF + 0.25) { g2.fillStyle = `rgba(220,230,255,${1 - (t - T.TV_OFF) / 0.25})`; g2.fillRect(T.R0 + 35, F - 96, 74, 3); }
      // the hero's lamp
      if (lampR(t) > 0 && !moving(t)) { const b = T.yb(k), lv = lampR(t); bulbE(g2, T.R0 + 350, b - 106, lv, 0.8); glow(g2, T.R0 + 335, b - 84, 120, [1, 0.76, 0.42], 0.45 * lv);
        const cone = g2.createLinearGradient(0, b - 110, 0, b - 76); cone.addColorStop(0, `rgba(255,205,140,${0.3 * lv})`); cone.addColorStop(1, 'rgba(255,190,120,0.05)');
        g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.R0 + 342, b - 108); g2.lineTo(T.R0 + 360, b - 118); g2.lineTo(T.R0 + 384, b - 76); g2.lineTo(T.R0 + 300, b - 76); g2.fill(); }
      if (t >= T.LAMP_ON && t < T.LAMP_ON + 1.4) { const u = (t - T.LAMP_ON) / 1.4; glow(g2, T.R0 + 330, F - 120, 360, [1, 0.76, 0.4], 0.8 * (1 - u)); sparks(g2, T.R0 + 350, F - 106, T.LAMP_ON, t, [1, 0.85, 0.5], 24, 1.0); }
      if (t >= T.HIRED && t < T.HIRED + 1.2) { glow(g2, T.R0 + 345, F - 90, 200, [1, 0.8, 0.45], 0.8 * (1 - (t - T.HIRED) / 1.2)); sparks(g2, T.R0 + 345, F - 100, T.HIRED, t, [1, 0.85, 0.5], 20, 1.0); }
      // moving up: a gold light rises one floor
      for (const u of T.UP) if (t >= u - 0.3 && t < u + 0.9) { const p = clamp((t - u + 0.3) / 0.6), kk = T.UP.indexOf(u), y = lerp(T.yb(kk) - 150, T.yb(kk + 1) - 150, eob(p));
        glow(g2, T.R0 + 195, y, 260, [1, 0.76, 0.4], t < u + 0.3 ? 0.8 : 0.8 * (1 - (t - u - 0.3) / 0.6)); if (t >= u + 0.3) sparks(g2, T.R0 + 195, T.yb(kk + 1) - 150, u + 0.3, t, [1, 0.85, 0.5], 22, 0.9); }
      // closed lit windows
      for (let kk = 0; kk < 4; kk++) for (let side = 0; side < 2; side++) if (!isOpen(side, kk, t) && LIT(side, kk)) glow(g2, (side ? T.R0 : T.L0) + 195, T.yb(kk) - 145, 170, [1, 0.72, 0.4], 0.18);
      if (dawnK(t) > 0 && k === 3) glow(g2, T.R0 + 195, T.yb(3) - 150, 420, [1, 0.8, 0.5], 0.4 * dawnK(t));
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st, sl),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function ui(g, t, cam, st, sl) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id, k = heroFloor(t);
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const midL = T.L0 + 195, midR = T.R0 + 195;
  if (id === 'wide0') {
    block(g, t, 0.3, T.ROOMS - 0.05, [[['SAME ', WHITE], ['BUILDING.', GOLD]], [['SAME PAY.', WHITE]]], 250, 84, 100);
    wtag(midL, T.yb(0) - FH - 6, 'PAY $2,500/MO', 0.9, false); wtag(midR, T.yb(0) - FH - 6, 'PAY $2,500/MO', 0.9, false);
  }
  if (id === 'rooms') {
    block(g, t, T.ROOMS + 0.1, T.STAND - 0.05, [[['SAME ', WHITE], ['9 PM.', GOLD]]], 330, 96, 0);
    wtag(midL - 6, T.yb(0) - 250, 'FREE TILL MIDNIGHT', T.ROOMS + 0.6, false, T.STAND);
    block(g, t, T.STAND, T.NIGHTS[0] - 0.05, [[['ONE FLIPS THE ', WHITE], ['SWITCH.', GOLD]]], 330, 80, 0);
    wtag(midL, T.yb(0) - 250, 'ONE MORE EPISODE', T.STAND + 0.8, false, T.NIGHTS[0]);
    wtag(midR, T.yb(0) - 250, 'LEARNS A SKILL', T.LAMP_ON + 0.5, true, T.NIGHTS[0]);
    if (t >= T.NIGHTS[0] && t < T.HIRED) dayCounter(g, t, T.NIGHTS[0], T.NIGHTS[1], 'NIGHT ', 1, 365, T.HIRED - 0.05, 300);
    block(g, t, T.HIRED, T.WIDE - 0.05, [[['HIRED.', GOLD]]], 330, 110, 0);
    wtag(midR, T.yb(0) - 250, '+$1,500/MO', T.HIRED + 0.3, true);
  }
  if (id === 'wide') {
    block(g, t, T.WIDE + 0.1, T.TOP - 0.05, [[['EACH YEAR, ', WHITE], ['ONE FLOOR UP.', GOLD]]], 230, 70, 0);
    if (!(t >= T.UP[0] - 0.3 && T.UP.some(u => t >= u - 0.3 && t < u + 0.3))) wtag(midR, T.yb(k) - FH - 6, T.money(T.PAY_R[k]) + '/MO', T.WIDE + 0.4, true);
    wtag(midL, T.yb(0) - FH - 6, '$2,500/MO', T.WIDE + 0.4, false);
    dayCounter(g, t, T.WIDE + 0.2, T.UP[2], 'YEAR ', 1, 4, T.TOP - 0.05, 340);
  }
  if (id === 'top') { block(g, t, T.TOP + 0.1, T.GROUND - 0.05, [[['TOP ', WHITE], ['FLOOR.', GOLD]]], 330, 96, 0); wtag(midR, T.yb(3) - FH - 10, '$9,000/MO', T.TOP + 0.4, true); }
  if (id === 'ground') { block(g, t, T.GROUND + 0.1, T.DAWN - 0.05, [[['SAME ', WHITE], ['COUCH.', GOLD]]], 330, 96, 0); wtag(midL, T.yb(0) - 250, 'STILL $2,500/MO', T.GROUND + 0.4, false); }
  if (id === 'dawn') closing(g, t, T.END, [[['SAME NIGHTS.', WHITE]], [['DIFFERENT ', WHITE], ['LIVES.', GOLD]]], 230, 86, 104);
}
