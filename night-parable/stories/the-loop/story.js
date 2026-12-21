// "The Loop": one night street. His home on the left (door, window with a jar on the sill, a bin by the wall), a street
// lamp in the middle, a SNACKS shop on the right. A red loop is worn into the sidewalk. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, segAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, reflection, dust, neon, sparks, shadowText, block, tag, tagPos, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1900, LAMP = 640, SHOP = [770, 1160], RED = '#ff5a5a';
const BACKWIN = [{ x: 420, y: 880, w: 110, h: 150, lit: 0 }, { x: 860, y: 860, w: 110, h: 140, lit: 1 }, { x: 1050, y: 860, w: 90, h: 140, lit: 0 }, { x: -260, y: 880, w: 110, h: 150, lit: 1 }, { x: 1400, y: 860, w: 110, h: 150, lit: 1 }];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1400, top: 790, h: 18, s: 32, l: 21 }, { x0: 1410, x1: 1860, top: 740, h: 24, s: 20, l: 17 }, { x0: 1870, x1: X1 - X0, top: 800, h: 16, s: 26, l: 19 }], { y0: 700, S: 1.5, seed: 44 });
  SKY = makeSkyline(2600, 91);
}
// how worn the loop is (0..1), and its break
const wear = t => (t < T.SNAP ? clamp(0.25 + 0.75 * T.LAPS.filter(l => t >= l.buy).length / T.LAPS.length) : 1 - ss(T.SNAP + 0.3, T.SNAP + 2.2, t));
const snapped = t => t >= T.SNAP;
const neonLv = t => { const k = Math.floor(t * 4); return t > T.SNAP && t < 33 ? (k % 6 === 0 ? 0.25 : 1) : 1; };
const binCleared = t => t >= T.MONTH2[0];

// ---------- props ----------
function bagAt(g, x, y, s = 1, a = 0) {       // white takeaway bag (x centre, y top of the handle)
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.strokeStyle = '#d8d2c6'; g.lineWidth = 3; g.beginPath(); g.arc(0, 8, 8, Math.PI, 0); g.stroke();
  g.fillStyle = '#e9e3d6'; g.fillRect(-17, 8, 34, 40); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-17, 40, 34, 8);
  g.fillStyle = '#c8473f'; g.fillRect(-10, 20, 20, 8); g.restore();
}
function bin(g, t) {
  const x = T.BIN_X, n = binCleared(t) ? 0 : T.bagsAt(t);
  for (let k = n - 1; k >= 3; k--) { const px = x + (hash(k) - 0.5) * 70 + (k % 2 ? 26 : -26), py = 1312 - (k - 3) * 16 - hash(k + 4) * 10;   // overflow pile
    if (py < 1330 && k > 3) bagAt(g, px, py, 0.95, (hash(k + 2) - 0.5) * 1.2); else bagAt(g, px, 1320, 0.95, (hash(k + 2) - 0.5) * 0.6); }
  g.fillStyle = '#2b3036'; g.beginPath(); g.moveTo(x - 30, 1300); g.lineTo(x + 30, 1300); g.lineTo(x + 25, 1380); g.lineTo(x - 25, 1380); g.fill();
  g.fillStyle = '#3a4048'; g.fillRect(x - 34, 1294, 68, 9);
  g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 2; for (const dx of [-14, 0, 14]) { g.beginPath(); g.moveTo(x + dx, 1310); g.lineTo(x + dx * 0.85, 1372); g.stroke(); }
  for (let k = 0; k < Math.min(n, 3); k++) bagAt(g, x - 16 + k * 16, 1262 + (k % 2) * 8, 0.85, (k - 1) * 0.35);
}
function loopTrack(g, t) {
  const w = wear(t); if (w <= 0.01) return;
  const cx = (T.DOOR_X + T.SHOP_X) / 2, rx = (T.SHOP_X - T.DOOR_X) / 2 + 10, cy = (T.BACK + T.FRONT) / 2, ry = (T.FRONT - T.BACK) / 2 + 6;
  g.save(); g.lineCap = 'round';
  g.strokeStyle = rgba([0.95, 0.22, 0.16], 0.85 * w); g.lineWidth = 12;
  const gap = snapped(t) ? 0.22 : 0, a0 = -Math.PI / 2 - 0.55;           // the break opens near the stop point (far lane, left)
  g.setLineDash([26, 16]); g.lineDashOffset = -t * 60 * (t < T.SNAP ? 1 : 0);
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, a0 + gap, a0 + TAU - gap); g.stroke(); g.setLineDash([]);
  // arrow heads showing the direction (right along the far lane, left along the near lane)
  g.fillStyle = rgba([1, 0.3, 0.22], 0.95 * w);
  for (const [x, y, d] of [[cx, T.BACK - 6, 1], [cx + 220, T.BACK - 4, 1], [cx, T.FRONT + 8, -1], [cx - 220, T.FRONT + 6, -1]]) { g.beginPath(); g.moveTo(x + 20 * d, y); g.lineTo(x - 12 * d, y - 13); g.lineTo(x - 12 * d, y + 13); g.fill(); }
  g.restore();
}
function shop(g, t) {
  const [a, b] = SHOP;
  g.fillStyle = '#1c1512'; g.fillRect(a - 20, 1100, b - a + 40, 264);
  const gr = g.createLinearGradient(0, 1170, 0, 1340); gr.addColorStop(0, '#f3c98e'); gr.addColorStop(1, '#bf7d45');
  g.fillStyle = gr; g.fillRect(a, 1170, 150, 170); g.fillRect(b - 150, 1170, 150, 170);
  // shelves of snacks in both windows
  const cols = ['#c8473f', '#e0a030', '#3f7fc8', '#e06a30', '#6fae3f'];
  for (const x0 of [a, b - 150]) for (const y of [1230, 1290]) { g.fillStyle = '#5a3a22'; g.fillRect(x0 + 8, y + 26, 134, 6);
    for (let k = 0; k < 6; k++) { g.fillStyle = cols[(k + y / 10 + x0) % 5 | 0]; rr(g, x0 + 14 + k * 21, y, 17, 26, 3); g.fill(); } }
  glass(g, a, 1170, 150, 170); glass(g, b - 150, 1170, 150, 170);
  // door
  g.fillStyle = '#120e0c'; g.fillRect(T.SHOP_X - 46, 1160, 92, 204);
  const dg = g.createLinearGradient(0, 1170, 0, 1364); dg.addColorStop(0, '#e9b878'); dg.addColorStop(1, '#a86a3a'); g.fillStyle = dg; g.fillRect(T.SHOP_X - 38, 1170, 76, 194);
  g.fillStyle = '#120e0c'; g.fillRect(T.SHOP_X - 3, 1170, 6, 194);
  g.fillStyle = '#16120f'; rr(g, a + 50, 1104, b - a - 100, 52, 8); g.fill();       // sign board
}
function home(g, t) {
  g.fillStyle = '#17110f'; g.fillRect(T.DOOR_X - 58, 1150, 116, 214);
  g.fillStyle = '#4a2c1c'; g.fillRect(T.DOOR_X - 48, 1160, 96, 204);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(T.DOOR_X - 36, 1176, 72, 76); g.fillRect(T.DOOR_X - 36, 1268, 72, 84);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(T.DOOR_X + 34, 1268, 5, 0, TAU); g.fill();
  g.fillStyle = '#1a1614'; g.fillRect(T.DOOR_X - 8, 1126, 16, 14);           // porch light
  upperWindow(g, T.WIN, 1);
  jar(g, T.WIN.x + T.WIN.w / 2, T.WIN.y + T.WIN.h - 2, t);
}
function jar(g, x, yb, t) {                     // glass jar on the inside sill, filling with gold coins
  const f = T.savedAt(t) / 600, h = 70, w = 62;
  g.fillStyle = '#2b2522'; g.fillRect(x - w / 2 - 14, yb, w + 28, 7);
  g.fillStyle = 'rgba(30,24,22,0.85)'; rr(g, x - w / 2, yb - h, w, h, 8); g.fill();
  if (f > 0) { const fh = (h - 8) * f; g.save(); rr(g, x - w / 2 + 3, yb - h, w - 6, h - 3, 6); g.clip();
    g.fillStyle = '#d99a32'; g.fillRect(x - w / 2, yb - 3 - fh, w, fh);
    for (let k = 0; k < fh / 9; k++) for (let j = 0; j < 4; j++) { g.fillStyle = (k + j) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x - w / 2 + 9 + j * 15 + (k % 2) * 6, yb - 8 - k * 9, 7, 4, 0, 0, TAU); g.fill(); }
    g.restore(); }
  g.strokeStyle = 'rgba(230,240,255,0.7)'; g.lineWidth = 3; rr(g, x - w / 2, yb - h, w, h, 8); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x - w / 2 + 7, yb - h + 8, 5, h - 18);
  g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2 + 4, yb - h - 9, w - 8, 10);
}
// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1300, 240]);
  g.drawImage(SKY, cam[0] - 1300 - (cam[0] - 560) * 0.3, 360 + (cam[1] - 1100) * 0.15, 2600, 440);
  g.drawImage(BR, X0, 700, X1 - X0, 680);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  home(g, t); shop(g, t);
  ground(g, X0, X1);
  loopTrack(g, t);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], n = neonLv(t);
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 720, c: [0.55, 0.55, 0.62], I: 1 });
  pts.push({ x: LAMP, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.55 });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  pts.push({ x: T.WIN.x + 65, y: T.WIN.y + 80, r: 280, c: [1, 0.78, 0.5], I: 0.35 + 0.35 * T.savedAt(t) / 600 });
  pts.push({ x: T.DOOR_X, y: 1150, r: 260, c: [1, 0.8, 0.55], I: 0.4 });
  pts.push({ x: (SHOP[0] + SHOP[1]) / 2, y: 1250, r: 460, c: [1, 0.72, 0.48], I: 0.55 });
  pts.push({ x: (SHOP[0] + SHOP[1]) / 2, y: 1130, r: 380, c: [1, 0.3, 0.35], I: 0.35 * n });
  pts.push({ x: T.BIN_X, y: 1330, r: 200, c: [0.5, 0.6, 1], I: binCleared(t) ? 0.05 : 0.08 + 0.03 * T.bagsAt(t) });
  return { pts, rects };
}

// ---------- frame ----------
function heldBag(g, st, t) {
  const s = T.HERO.segs[segAt(T.HERO, t)];
  if (s.bag) bagAt(g, st.J.hF[0], st.J.hF[1] - 6, 0.9);
  for (const l of T.LAPS) { const u = (t - l.toss) / 0.45; if (u < 0 || u > 1) continue; const v = eio(u);
    bagAt(g, lerp(T.BIN_X + 40 - 30, T.BIN_X, v), lerp(T.FRONT - 100, 1250, v) - 70 * Math.sin(Math.PI * v), 0.9, v * 4); }
}
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], st = charAt(T.HERO, t), L = lights(t), n = neonLv(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.3, 0.3, 0.42],
    world: g2 => world(g2, t, cam),
    items: [{ y: 1, d: g2 => bin(g2, t) }, { y: 3, d: g2 => lampPole(g2, LAMP) },
      { y: st ? st.J.y / 1000 : 2, d: g2 => { if (st) figure(g2, st, L, { cap: true }); if (st) heldBag(g2, st, t); else heldBag(g2, { J: { hF: [0, 0] } }, t); } }],
    emissive: g2 => {
      lampE(g2, LAMP, 1); reflection(g2, LAMP, 1, [1, 0.8, 0.55], 30, t);
      neon(g2, 'SNACKS', (SHOP[0] + SHOP[1]) / 2, 1131, 40, [1, 0.3, 0.4], n, z);
      reflection(g2, (SHOP[0] + SHOP[1]) / 2, n, [1, 0.35, 0.4], 60, t);
      glow(g2, T.DOOR_X, 1142, 40, [1, 0.85, 0.6], 0.7);
      const f = T.savedAt(t) / 600; if (f > 0) glow(g2, T.WIN.x + 65, T.WIN.y + T.WIN.h - 30, 60 + 40 * f, [1, 0.78, 0.4], 0.25 + 0.4 * f);
      for (const s of T.SAVES) { const u = (t - s) / 0.4; if (u >= 0 && u <= 1) { const x = T.WIN.x + 65, y = lerp(T.WIN.y + 10, T.WIN.y + T.WIN.h - 50, eio(u));
        glow(g2, x, y, 24, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 6, 0, TAU); g2.fill(); } }
      if (snapped(t)) { sparks(g2, T.STOP_X + 30, T.BACK - 2, T.SNAP, t, [1, 0.8, 0.4], 22, 0.9); glow(g2, T.STOP_X + 30, T.BACK, 120, [1, 0.75, 0.4], 0.5 * (1 - ss(T.SNAP, T.SNAP + 1.2, t))); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.0, size = 44) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function counter(g, t, t0, tEnd, n) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [['DAY ', WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6), money = n => '$' + n.toLocaleString('en-US');
  block(g, t, 0.3, 6.0, [[['EVERY NIGHT,', WHITE]], [['A LITTLE ', WHITE], ['TREAT.', GOLD]]], 300, 96, 106);
  block(g, t, 6.3, 9.9, [[['STRAIGHT TO', WHITE]], [['THE ', WHITE], ['BIN.', GOLD]]], 300, 96, 106);
  counter(g, t, 10.1, 18.9, T.dayAt(t));
  block(g, t, 19.2, 22.0, [[['30 DAYS.', WHITE]], [['$600', GOLD], [' IN THE BIN.', WHITE]]], 300, 92, 104);
  block(g, t, 22.3, 24.1, [[['HE BREAKS', WHITE]], [['THE ', WHITE], ['LOOP.', GOLD]]], 300, 96, 106);
  block(g, t, 24.4, 27.5, [[['NEXT ', WHITE], ['MONTH.', GOLD]]], 330, 96, 0);
  counter(g, t, 27.8, 31.1, Math.min(30, 1 + Math.floor(29 * ss(24.4, 30.6, t))));
  for (const l of T.LAPS) if (id !== 'loop') float(g, cam, T.SHOP_X, 1120, '-$' + T.PRICE, RED, l.buy, t);
  if (st && t < 19.0 + 3.0 && id !== 'break') { const [x, y] = tagPos(st.J, cam), w = T.walletAt(t);
    tag(g, clamp(x, 170, 910), y - 6, 'WALLET ' + money(w), id === 'open' ? 1.0 : id === 'stop' ? 19.4 : 0, t, Math.min(z, 1.4), w > 0); }
  if (id === 'stop') { const [x, y] = toScreen(cam, T.BIN_X, 1180); tag(g, x, y, '$600 OF WRAPPERS', 20.3, t, 1.4); }
  if (id === 'jar' || id === 'end' || id === 'month2') { const [x, y] = toScreen(cam, T.WIN.x + T.WIN.w / 2, T.WIN.y - 40);
    tag(g, clamp(x, 170, 910), clamp(y, 560, 1500), 'SAVED ' + money(T.savedAt(t)), id === 'month2' ? 24.6 : 0, t, Math.min(z, 1.5), T.savedAt(t) > 0); }
  closing(g, t, 34.0, [[['BREAK ONE LOOP.', WHITE]], [['SAVE A WHOLE ', WHITE], ['MONTH.', GOLD]]], 310, 80, 96);
}
