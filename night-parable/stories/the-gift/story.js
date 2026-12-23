// "The Gift That Costs More": a snowy night street with string lights. His home on the left (door with a wreath, the rent
// jar in his window), a street lamp, a GIFTS shop on the right. Her living room with a Christmas tree sits far right of
// the street (x around IX). Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, segAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, reflection, dust, neon, sparks, shadowText, block, tag, tagPos, closing, textRow, cat } from '../../lib/night.js';

const X0 = -700, X1 = 1900, LAMP = 520, RED = '#ff5a5a', IX = T.IX, F2 = T.FEET2;
const BACKWIN = [{ x: 420, y: 880, w: 110, h: 150, lit: 0 }, { x: 860, y: 860, w: 110, h: 140, lit: 1 }, { x: 1050, y: 860, w: 90, h: 140, lit: 0 }, { x: -260, y: 880, w: 110, h: 150, lit: 1 }, { x: 1400, y: 860, w: 110, h: 150, lit: 1 }];
const BULB_COLS = [[1, 0.35, 0.3], [1, 0.8, 0.35], [0.4, 0.9, 0.45], [0.45, 0.6, 1]];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1400, top: 790, h: 16, s: 30, l: 21 }, { x0: 1410, x1: 1860, top: 740, h: 22, s: 20, l: 17 }, { x0: 1870, x1: X1 - X0, top: 800, h: 14, s: 26, l: 19 }], { y0: 700, S: 1.5, seed: 52 });
  SKY = makeSkyline(2600, 37);
}
const fill = t => T.jarFill(t);
const bigTaken = () => false;
const smallTaken = t => t >= T.BUY;
const opened = t => t >= T.OPEN;

// ---------- props ----------
function present(g, x, yb, w, h, body, ribbon, lid = 0) {      // wrapped box with a ribbon and bow; lid lifts by `lid` px
  g.fillStyle = body; g.fillRect(x - w / 2, yb - h, w, h);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + w * 0.18, yb - h, w * 0.32, h);
  g.fillStyle = ribbon; g.fillRect(x - w * 0.07, yb - h, w * 0.14, h);
  g.save(); g.translate(x, yb - h - lid); g.rotate(lid ? -0.5 * clamp(lid / 60) : 0);
  g.fillStyle = body; g.fillRect(-w / 2 - 5, -h * 0.2, w + 10, h * 0.2); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(-w / 2 - 5, -h * 0.2, w + 10, 3);
  g.fillStyle = ribbon; g.fillRect(-w * 0.07, -h * 0.2, w * 0.14, h * 0.2);
  const b = w * 0.2; g.beginPath(); g.ellipse(-b * 0.7, -h * 0.2 - b * 0.35, b * 0.75, b * 0.42, -0.5, 0, TAU); g.ellipse(b * 0.7, -h * 0.2 - b * 0.35, b * 0.75, b * 0.42, 0.5, 0, TAU); g.fill();
  g.restore();
}
function jar(g, x, yb, t) {                     // the rent jar on his inside sill, a RENT label on the glass
  const f = fill(t), h = 74, w = 66;
  g.fillStyle = '#2b2522'; g.fillRect(x - w / 2 - 14, yb, w + 28, 7);
  g.fillStyle = 'rgba(30,24,22,0.85)'; rr(g, x - w / 2, yb - h, w, h, 8); g.fill();
  if (f > 0.01) { const fh = (h - 8) * f; g.save(); rr(g, x - w / 2 + 3, yb - h, w - 6, h - 3, 6); g.clip();
    g.fillStyle = '#d99a32'; g.fillRect(x - w / 2, yb - 3 - fh, w, fh);
    for (let k = 0; k < fh / 9; k++) for (let j = 0; j < 4; j++) { g.fillStyle = (k + j) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x - w / 2 + 10 + j * 15 + (k % 2) * 6, yb - 8 - k * 9, 7, 4, 0, 0, TAU); g.fill(); }
    g.restore(); }
  g.fillStyle = '#f2ead8'; rr(g, x - 24, yb - 46, 48, 18, 3); g.fill();
  g.fillStyle = '#2a1c14'; g.font = '800 13px IT'; g.textAlign = 'center'; g.fillText('RENT', x, yb - 32); g.textAlign = 'left';
  g.strokeStyle = 'rgba(230,240,255,0.7)'; g.lineWidth = 3; rr(g, x - w / 2, yb - h, w, h, 8); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x - w / 2 + 7, yb - h + 8, 5, h - 18);
  g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2 + 4, yb - h - 9, w - 8, 10);
}
function home(g, t) {
  const D = T.DOOR_X;
  g.fillStyle = '#17110f'; g.fillRect(D - 58, 1150, 116, 214);
  g.fillStyle = '#4a2c1c'; g.fillRect(D - 48, 1160, 96, 204);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(D - 36, 1176, 72, 76); g.fillRect(D - 36, 1268, 72, 84);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(D + 34, 1268, 5, 0, TAU); g.fill();
  // wreath
  g.strokeStyle = '#1f5a2c'; g.lineWidth = 12; g.beginPath(); g.arc(D, 1212, 22, 0, TAU); g.stroke();
  g.strokeStyle = '#2f7a3c'; g.lineWidth = 4; g.beginPath(); g.arc(D, 1212, 26, 0, TAU); g.stroke();
  g.fillStyle = '#c8302c'; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.3; g.beginPath(); g.arc(D + Math.cos(a) * 22, 1212 + Math.sin(a) * 22, 3.5, 0, TAU); g.fill(); }
  g.beginPath(); g.moveTo(D, 1236); g.lineTo(D - 10, 1252); g.lineTo(D + 10, 1252); g.fill();
  g.fillStyle = '#1a1614'; g.fillRect(D - 8, 1126, 16, 14);
  upperWindow(g, T.WIN, 1);
  jar(g, T.WIN.x + T.WIN.w / 2, T.WIN.y + T.WIN.h - 2, t);
}
function shop(g, t) {
  const [a, b] = T.SHOP;
  g.fillStyle = '#1c1512'; g.fillRect(a - 20, 1100, b - a + 40, 264);
  const gr = g.createLinearGradient(0, 1170, 0, 1340); gr.addColorStop(0, '#f3c98e'); gr.addColorStop(1, '#bf7d45');
  g.fillStyle = gr; g.fillRect(a, 1170, 150, 170); g.fillRect(b - 150, 1170, 150, 170);
  // left window: one big present on a plinth
  g.fillStyle = '#5a3a22'; g.fillRect(a + 10, 1326, 130, 14);
  present(g, T.BIG.x, 1326, 96, 92, '#b8242a', '#ffc94a');
  // right window: a shelf of small gifts; the middle one is his
  g.fillStyle = '#5a3a22'; g.fillRect(b - 142, T.SMALL.y, 134, 6); g.fillRect(b - 142, 1326, 134, 6);
  present(g, b - 118, T.SMALL.y, 30, 28, '#2d6a3e', '#f2e4c4'); present(g, b - 32, T.SMALL.y, 30, 32, '#3d5aa8', '#ffc94a');
  if (!smallTaken(t)) present(g, T.SMALL.x, T.SMALL.y, 34, 30, '#8a2e7a', '#ffc94a');
  for (let k = 0; k < 4; k++) present(g, b - 128 + k * 33, 1326, 24, 22 + (k % 2) * 6, ['#c8473f', '#e0a030', '#3f7fc8', '#6fae3f'][k], '#f2e4c4');
  glass(g, a, 1170, 150, 170); glass(g, b - 150, 1170, 150, 170);
  g.fillStyle = '#120e0c'; g.fillRect(T.SHOP_X - 40, 1160, 80, 204);
  const dg = g.createLinearGradient(0, 1170, 0, 1364); dg.addColorStop(0, '#e9b878'); dg.addColorStop(1, '#a86a3a'); g.fillStyle = dg; g.fillRect(T.SHOP_X - 32, 1170, 64, 194);
  g.fillStyle = '#120e0c'; g.fillRect(T.SHOP_X - 3, 1170, 6, 194);
  g.fillStyle = '#16120f'; rr(g, a + 50, 1104, b - a - 100, 52, 8); g.fill();
}
const STRING = [[-300, 790], [1500, 790]];
function bulbsPos() { const out = []; for (let k = 0; k <= 40; k++) { const u = k / 40, seg = Math.floor(u * 4), v = u * 4 - seg; const x0 = lerp(STRING[0][0], STRING[1][0], seg / 4), x1 = lerp(STRING[0][0], STRING[1][0], (seg + 1) / 4);
  const [x, y] = cat([x0, 790], [x1, 790], 46, v); out.push([x, y + 8, k]); } return out; }
const BULBS = bulbsPos();
function stringLights(g) {
  g.strokeStyle = '#0d0b0a'; g.lineWidth = 2.5;
  for (let s = 0; s < 4; s++) { const x0 = lerp(STRING[0][0], STRING[1][0], s / 4), x1 = lerp(STRING[0][0], STRING[1][0], (s + 1) / 4);
    g.beginPath(); for (let k = 0; k <= 20; k++) { const [x, y] = cat([x0, 790], [x1, 790], 46, k / 20); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  for (const [x, y, k] of BULBS) { g.fillStyle = rgba(BULB_COLS[k % 4].map(v => v * 0.7)); g.beginPath(); g.ellipse(x, y, 4, 6, 0, 0, TAU); g.fill(); }
}
// ---------- her living room ----------
const TREE = IX + 260;
function room(g, t) {
  g.fillStyle = '#4c3628'; g.fillRect(IX - 700, 400, 1500, F2 - 400);
  g.fillStyle = 'rgba(255,225,190,0.04)'; for (let x = IX - 700; x < IX + 800; x += 44) g.fillRect(x, 400, 12, F2 - 400);
  g.fillStyle = '#2a1c14'; g.fillRect(IX - 700, F2, 1500, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(IX - 700, F2 - 14, 1500, 14);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F2 + 30; y < 2100; y += 60) g.fillRect(IX - 700, y, 1500, 3);
  // window with snow outside
  const wx = IX - 300, wy = 1060;
  g.fillStyle = '#17110f'; g.fillRect(wx - 10, wy - 10, 200, 230); g.fillStyle = '#141a30'; g.fillRect(wx, wy, 180, 210);
  g.fillStyle = 'rgba(230,236,255,0.75)'; for (let k = 0; k < 26; k++) { const x = wx + hash(k) * 180, y = wy + ((hash(k + 9) * 210 + t * (30 + hash(k + 3) * 25)) % 210); g.fillRect(x, y, 3, 3); }
  g.fillStyle = 'rgba(240,244,255,0.5)'; g.fillRect(wx, wy + 196, 180, 14);
  g.fillStyle = '#17110f'; g.fillRect(wx + 87, wy, 6, 210); g.fillRect(wx, wy + 100, 180, 6);
  // pendant lamp
  g.fillStyle = '#121012'; g.fillRect(IX - 2, 400, 4, 640); g.beginPath(); g.moveTo(IX - 46, 1080); g.lineTo(IX + 46, 1080); g.lineTo(IX + 18, 1040); g.lineTo(IX - 18, 1040); g.fill();
  // sofa (left, behind him)
  g.fillStyle = '#5a2a26'; rr(g, IX - 560, 1310, 230, 110, 14); g.fill(); g.fillStyle = '#6a3430'; rr(g, IX - 570, 1360, 250, 64, 12); g.fill();
  g.fillStyle = '#2a1410'; g.fillRect(IX - 556, 1420, 10, 20); g.fillRect(IX - 344, 1420, 10, 20);
  // tree
  g.fillStyle = '#3a2416'; g.fillRect(TREE - 12, F2 - 50, 24, 50);
  g.fillStyle = '#6a2a26'; g.fillRect(TREE - 28, F2 - 40, 56, 40);
  for (let k = 0; k < 4; k++) { const yb = F2 - 40 - k * 70, w = 150 - k * 30; g.fillStyle = k % 2 ? '#1f4a2a' : '#235232';
    g.beginPath(); g.moveTo(TREE - w / 2, yb); g.lineTo(TREE + w / 2, yb); g.lineTo(TREE, yb - 110); g.fill(); }
  g.fillStyle = '#7a5a20'; star(g, TREE, F2 - 40 - 3 * 70 - 116, 16);
  present(g, TREE - 60, F2, 38, 32, '#3d5aa8', '#ffc94a'); present(g, TREE + 66, F2, 44, 36, '#c8473f', '#f2e4c4');
}
function star(g, x, y, r) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.fill(); }
const TREE_BULBS = Array.from({ length: 22 }, (_, k) => { const lvl = Math.floor(hash(k + 1) * 4), w = 130 - lvl * 30, yb = F2 - 40 - lvl * 70, v = 0.15 + hash(k + 5) * 0.7;
  return [TREE + (hash(k + 11) - 0.5) * w * (1 - v), yb - v * 100, k]; });

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1250, 230]);
  g.drawImage(SKY, cam[0] - 1300 - (cam[0] - 560) * 0.3, 360 + (cam[1] - 1100) * 0.15, 2600, 440);
  g.drawImage(BR, X0, 700, X1 - X0, 680);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  home(g, t); shop(g, t);
  ground(g, X0, X1);
  g.fillStyle = 'rgba(235,240,255,0.22)'; g.fillRect(X0, 1360, X1 - X0, 10);   // a line of snow along the wall foot
  stringLights(g);
  if (cam[0] > 2000) room(g, t);
}

// ---------- lights ----------
function lights(t, cam) {
  const pts = [], rects = [], f = fill(t);
  if (cam[0] > 2000) {
    pts.push({ x: IX, y: 1100, r: 620, c: [1, 0.8, 0.56], I: 0.7 });
    pts.push({ x: TREE, y: 1280, r: 380, c: [1, 0.7, 0.45], I: 0.45 });
    pts.push({ x: IX - 210, y: 1160, r: 260, c: [0.55, 0.65, 1], I: 0.25 });
    if (opened(t)) pts.push({ x: IX + 60, y: 1300, r: 420, c: [1, 0.8, 0.45], I: 0.55 * (0.6 + 0.4 * (1 - ss(T.OPEN, T.OPEN + 1.5, t))) });
    return { pts, rects };
  }
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 720, c: [0.55, 0.55, 0.62], I: 1 });
  pts.push({ x: LAMP, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.55 });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  pts.push({ x: T.WIN.x + 65, y: T.WIN.y + 80, r: 300, c: f > 0.5 ? [1, 0.78, 0.5] : [0.55, 0.65, 1], I: 0.25 + 0.4 * f });
  pts.push({ x: T.DOOR_X, y: 1150, r: 260, c: [1, 0.8, 0.55], I: 0.4 });
  pts.push({ x: (T.SHOP[0] + T.SHOP[1]) / 2, y: 1250, r: 460, c: [1, 0.72, 0.48], I: 0.55 });
  pts.push({ x: T.BIG.x, y: 1280, r: 260, c: [1, 0.45, 0.35], I: 0.3 });
  for (const [x, y, k] of BULBS) if (k % 3 === 0) pts.push({ x, y, r: 120, c: BULB_COLS[k % 4], I: 0.12 });
  return { pts, rects };
}
function coinPath(u, back) {                      // jar -> shop door, an arc over the street
  const a = [T.WIN.x + 65, T.WIN.y + T.WIN.h - 40], b = [T.SHOP_X, 1230], v = back ? 1 - u : u;
  return [lerp(a[0], b[0], v), lerp(a[1], b[1], v) - 260 * Math.sin(Math.PI * v)];
}
// ---------- frame ----------
function heldBox(g, J, t, who) {
  if (who === 'hero') { const s = T.HERO.segs[segAt(T.HERO, t)]; if (!s.box || t >= T.HAND) return; present(g, J.hF[0], J.hF[1] + 8, 30, 26, '#8a2e7a', '#ffc94a'); return; }
  if (t < T.HAND) return;
  const lid = opened(t) ? 70 * eob(clamp((t - T.OPEN) / 0.5)) : 0;
  if (lid > 0 && t > T.OPEN + 0.5) return present(g, J.hF[0], J.hF[1] + 8, 30, 26, '#8a2e7a', '#ffc94a', 0);
  present(g, J.hF[0], J.hF[1] + 8, 30, 26, '#8a2e7a', '#ffc94a', lid);
}
function hairBun(g, J) { g.fillStyle = '#0a090c'; g.beginPath(); g.arc(J.hc[0] - J.HR * 0.9 * (J.face || 1) * -1, J.hc[1] - J.HR * 0.5, J.HR * 0.55, 0, TAU); g.fill(); }
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], st = charAt(T.HERO, t), sh = charAt(T.HER, t), L = lights(t, cam), indoor = cam[0] > 2000;
  frame(g, t, T.FPS, {
    cam, L, amb: indoor ? [0.26, 0.23, 0.3] : [0.3, 0.3, 0.42],
    world: g2 => world(g2, t, cam),
    items: [{ y: 3, d: g2 => { if (!indoor) lampPole(g2, LAMP); } },
      { y: 4, d: g2 => { if (st) { figure(g2, st, L, { cap: true }); heldBox(g2, st.J, t, 'hero'); } } },
      { y: 5, d: g2 => { if (sh) { figure(g2, sh, L, {}); hairBun(g2, sh.J); heldBox(g2, sh.J, t, 'her'); } } }],
    emissive: g2 => {
      if (indoor) {
        glow(g2, IX, 1084, 90, [1, 0.85, 0.6], 0.7);
        for (const [x, y, k] of TREE_BULBS) { const tw = 0.6 + 0.4 * Math.sin(t * 3 + k * 1.7); glow(g2, x, y, 16, BULB_COLS[k % 4], 0.8 * tw); g2.fillStyle = rgba(BULB_COLS[k % 4].map(v => lerp(v, 1, 0.5)), tw); g2.beginPath(); g2.arc(x, y, 3.2, 0, TAU); g2.fill(); }
        g2.fillStyle = '#ffd27a'; star(g2, TREE, F2 - 40 - 3 * 70 - 116, 16); glow(g2, TREE, F2 - 40 - 3 * 70 - 116, 60, [1, 0.8, 0.4], 0.6);
        if (opened(t) && sh) { const [x, y] = sh.J.hF, k = 1 - ss(T.OPEN, T.OPEN + 2.5, t);
          glow(g2, x, y - 6, 120, [1, 0.8, 0.45], 0.5 + 0.4 * k); sparks(g2, x, y - 10, T.OPEN, t, [1, 0.82, 0.45], 26, 1.0);
          for (let i = 0; i < 6; i++) { const u = ((t - T.OPEN) * 0.5 + i / 6) % 1; if (t - T.OPEN < i * 0.2) continue;
            heart(g2, x + Math.sin(i * 2.1 + u * 5) * 30, y - 30 - u * 170, 9 + 3 * hash(i), 1 - u); } }
        return;
      }
      lampE(g2, LAMP, 1); reflection(g2, LAMP, 1, [1, 0.8, 0.55], 30, t);
      neon(g2, 'GIFTS', (T.SHOP[0] + T.SHOP[1]) / 2, 1131, 40, [1, 0.78, 0.35], 1, z);
      reflection(g2, (T.SHOP[0] + T.SHOP[1]) / 2, 0.8, [1, 0.75, 0.4], 60, t);
      glow(g2, T.DOOR_X, 1142, 40, [1, 0.85, 0.6], 0.7);
      glow(g2, T.BIG.x, 1290, 110, [1, 0.7, 0.4], 0.35 + 0.1 * Math.sin(t * 3));
      for (const [x, y, k] of BULBS) { const tw = 0.65 + 0.35 * Math.sin(t * 2.4 + k * 1.3); glow(g2, x, y, 18, BULB_COLS[k % 4], 0.7 * tw); g2.fillStyle = rgba(BULB_COLS[k % 4].map(v => lerp(v, 1, 0.5)), tw); g2.beginPath(); g2.ellipse(x, y, 3.5, 5, 0, 0, TAU); g2.fill(); }
      const f = fill(t); glow(g2, T.WIN.x + 65, T.WIN.y + T.WIN.h - 34, 50 + 50 * f, [1, 0.78, 0.4], 0.2 + 0.45 * f);
      { const a = (ss(T.PULL[0], T.PULL[0] + 0.4, t) * (1 - ss(15.6, 16.4, t)) + ss(T.BACK[0], T.BACK[0] + 0.2, t) * (1 - ss(T.BACK[1] - 0.2, T.BACK[1] + 0.3, t))) * 0.35;
        if (a > 0.01) { g2.strokeStyle = rgba([1, 0.78, 0.4], a); g2.lineWidth = 8; g2.setLineDash([2, 22]); g2.lineCap = 'round'; g2.beginPath(); for (let k = 0; k <= 40; k++) { const [x, y] = coinPath(k / 40, false); k ? g2.lineTo(x, y) : g2.moveTo(x, y); } g2.stroke(); g2.setLineDash([]); } }
      for (const s of T.OUT) { const u = (t - s) / T.FLY; if (u < 0 || u > 1 || t > T.BACK[0]) continue; const [x, y] = coinPath(eio(u), false); coinE(g2, x, y); }
      for (const s of T.RET) { const u = (t - s) / 0.55; if (u < 0 || u > 1) continue; const [x, y] = coinPath(eio(u), true); coinE(g2, x, y); }
      if (t >= T.BACK[0] - 0.1 && t < T.BACK[0] + 1.6) glow(g2, T.WIN.x + 65, T.WIN.y + T.WIN.h - 34, 130, [1, 0.8, 0.45], 0.4 * (1 - ss(T.BACK[0] + 0.8, T.BACK[0] + 1.6, t)));
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); if (!indoor) snow(g2, t); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st, sh),
  });
}
function coinE(g, x, y) { glow(g, x, y, 50, [1, 0.8, 0.4], 0.8); g.fillStyle = '#ffd27a'; g.beginPath(); g.ellipse(x, y, 12, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#c98a2a'; g.beginPath(); g.ellipse(x, y, 7, 7, 0, 0, TAU); g.fill(); }
function heart(g, x, y, r, a) {
  if (a <= 0) return; g.fillStyle = rgba([1, 0.45, 0.5], a);
  g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r); g.fill();
}
function snow(g, t) {
  for (let i = 0; i < 90; i++) { const r = 1.5 + hash(i + 3) * 3, sp = 40 + r * 22;
    const x = (hash(i) * 1180 + Math.sin(t * 0.8 + i) * 26 + t * 12) % 1180 - 50, y = (hash(i + 7) * 1920 + t * sp) % 1920;
    g.fillStyle = `rgba(240,244,255,${0.35 + 0.4 * hash(i + 4)})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.0, size = 44) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, t, cam, st, sh) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, money = n => '$' + n.toLocaleString('en-US');
  block(g, t, 0.3, 4.5, [[['ONE GIFT', WHITE]], [['FOR ', WHITE], ['HER.', GOLD]]], 300, 96, 106);
  block(g, t, 4.8, 8.5, [[['SHE WOULD', WHITE]], [['LOVE ', GOLD], ['THIS.', WHITE]]], 300, 96, 106);
  block(g, t, 8.8, 12.3, [[['ONLY IF IT', WHITE]], [['COMES FROM ', WHITE], ['RENT.', GOLD]]], 300, 84, 98);
  block(g, t, 12.6, 15.5, [[['JUST THIS', WHITE]], [['ONCE?', GOLD]]], 300, 96, 106);
  block(g, t, 16.0, 18.3, [[['NOT THE', WHITE]], [['RENT.', GOLD]]], 300, 96, 106);
  block(g, t, 18.6, 23.3, [[['SMALL ', WHITE], ['PRICE.', GOLD]], [['BIG THOUGHT.', WHITE]]], 300, 88, 102);
  block(g, t, 23.6, 26.6, [[['CHRISTMAS ', WHITE], ['EVE.', GOLD]]], 330, 92, 0);
  block(g, t, 27.2, 30.3, [[['SHE ', WHITE], ['LOVES ', GOLD], ['IT.', WHITE]]], 330, 96, 0);
  block(g, t, 30.6, 33.5, [[['JANUARY 1.', WHITE]], [['RENT ', WHITE], ['READY.', GOLD]]], 300, 92, 104);
  // tags
  if (id === 'window') {
    const [bx, by] = toScreen(cam, T.BIG.x, 1150); tag(g, clamp(bx, 170, 910), by, '$480', 5.4, t, Math.min(z, 1.5));
    if (st) { const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 170, 910), y - 6, 'WALLET ' + money(T.walletAt(t)), 6.4, t, Math.min(z, 1.5)); } }
  if (id === 'jar' || id === 'jan' || id === 'pull') { const [x, y] = toScreen(cam, T.WIN.x + T.WIN.w / 2, T.WIN.y - 40), r = T.rentAt(t);
    tag(g, clamp(x, 170, 910), clamp(y, 560, 1500), (id === 'jan' && t > 31.0 ? 'RENT PAID ' : 'RENT ') + money(r), id === 'jar' ? 9.2 : id === 'jan' ? 0 : 12.4, t, Math.min(z, 1.5), r >= 400); }
  if (id === 'pull') { const [x, y] = toScreen(cam, T.BIG.x, 1150); tag(g, x, y, '$480', 12.6, t, Math.min(z, 1.5)); }
  if (id === 'small') {
    if (!smallTaken(t)) { const [x, y] = toScreen(cam, T.SMALL.x, T.SMALL.y - 80); tag(g, x, y, '$40', 19.2, t, Math.min(z, 1.5), true); }
    float(g, cam, T.SHOP_X, 1120, '-$40', RED, T.BUY, t);
    if (st) { const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 170, 910), y - 6, 'WALLET ' + money(T.walletAt(t)), 20.9, t, Math.min(z, 1.5)); } }
  closing(g, t, 34.0, [[['GIVE WHAT', WHITE]], [['YOU CAN ', WHITE], ['AFFORD.', GOLD]]], 310, 86, 100);
}
