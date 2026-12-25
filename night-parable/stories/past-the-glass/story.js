// "Past the Glass": one night street. Three lit shop windows (SHOES, WATCHES, GAMES) with neon signs and price cards, two
// street lamps, then the little FOR SALE house at the end of the street. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, neon, reflection, dust, sparks, shadowText, block, tag, tagPos, closing, textRow } from '../../lib/night.js';

const X0 = -600, X1 = 2200, RED = '#ff5a5a', money = n => '$' + n.toLocaleString('en-US');
const UPWIN = [{ x: 260, y: 820, w: 100, h: 120, lit: 1 }, { x: 660, y: 830, w: 110, h: 110, lit: 0 }, { x: 1060, y: 820, w: 100, h: 120, lit: 1 }, { x: -200, y: 830, w: 100, h: 120, lit: 1 }];
const HUP = [{ x: 1480, y: 960, w: 90, h: 100 }, { x: 1680, y: 960, w: 90, h: 100 }];
const BAGCOL = ['#c8423a', '#3a6fc8', '#8a4ac0', '#d08a2a', '#2f9a7a'];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 2020, top: 760, h: 14, s: 28, l: 19 }, { x0: 2030, x1: 2430, top: 880, h: 28, s: 30, l: 24 }, { x0: 2440, x1: X1 - X0, top: 780, h: 18, s: 22, l: 17 }], { y0: 700, S: 1.5, seed: 83 });
  SKY = makeSkyline(2800, 51);
}
const shopLv = (k, t) => 1 - ss(T.CLOSE[k], T.CLOSE[k] + 0.25, t);
const grey = t => ss(T.GREY[0], T.GREY[1], t);
const openAt = t => eio(clamp((t - T.OPEN) / 0.7));
const houseF = t => (t >= T.OPEN ? 1 : t >= 29.4 ? 1 : T.savedF(t));

// ---------- props ----------
function shoe(g, x, y) {
  g.fillStyle = '#e8e2d6'; g.beginPath(); g.moveTo(x - 36, y); g.lineTo(x - 34, y - 26); g.quadraticCurveTo(x - 20, y - 34, x - 8, y - 30); g.lineTo(x + 6, y - 16);
  g.quadraticCurveTo(x + 30, y - 14, x + 36, y - 4); g.lineTo(x + 36, y); g.closePath(); g.fill();
  g.fillStyle = '#c0392b'; g.fillRect(x - 36, y - 6, 72, 6); g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(x - 20, y - 14); g.lineTo(x + 10, y - 10); g.lineTo(x - 18, y - 22); g.fill();
}
function watch(g, x, y) {
  g.fillStyle = '#5a4030'; g.fillRect(x - 9, y - 58, 18, 58);
  g.fillStyle = '#e8c070'; g.beginPath(); g.arc(x, y - 30, 19, 0, TAU); g.fill(); g.fillStyle = '#1c1a20'; g.beginPath(); g.arc(x, y - 30, 14, 0, TAU); g.fill();
  g.strokeStyle = '#f4e6c0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x, y - 41); g.moveTo(x, y - 30); g.lineTo(x + 8, y - 26); g.stroke();
}
function pad(g, x, y) {
  g.fillStyle = '#2a2a34'; rr(g, x - 36, y - 32, 72, 26, 12); g.fill(); g.beginPath(); g.arc(x - 26, y - 12, 13, 0, TAU); g.arc(x + 26, y - 12, 13, 0, TAU); g.fill();
  g.fillStyle = '#e8e4f0'; g.fillRect(x - 31, y - 22, 12, 4); g.fillRect(x - 27, y - 26, 4, 12);
  for (const [dx, dy, c] of [[22, -26, '#ff6a6a'], [30, -20, '#6aff9a'], [14, -20, '#6aaaff']]) { g.fillStyle = c; g.beginPath(); g.arc(x + dx, y + dy, 3.5, 0, TAU); g.fill(); }
}
function priceCard(g, x, y, txt) {
  g.fillStyle = '#f6f1e6'; rr(g, x - 42, y, 84, 38, 5); g.fill();
  g.fillStyle = '#b8262c'; g.font = '800 28px IT'; g.textAlign = 'center'; g.fillText(txt, x, y + 29); g.textAlign = 'left';
}
function shop(g, s, k, t) {
  const lv = shopLv(k, t), x0 = s.x - 150, y0 = 1070, w = 300, h = 260;
  g.fillStyle = '#16100e'; g.fillRect(x0 - 16, 985, w + 32, 380);
  g.fillStyle = '#231a16'; g.fillRect(x0 - 6, 995, w + 12, 56);                          // sign board (neon drawn in emissive)
  const gr = g.createLinearGradient(0, y0, 0, y0 + h);
  gr.addColorStop(0, rgba(s.col.map(v => lerp(0.08, v * 0.95, lv)))); gr.addColorStop(1, rgba(s.col.map(v => lerp(0.05, v * 0.55, lv))));
  g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  g.fillStyle = `rgba(40,20,10,${0.35 + 0.3 * (1 - lv)})`; g.fillRect(x0, y0 + h - 70, w, 70);   // display shelf
  g.fillStyle = '#3a2a22'; g.fillRect(x0, y0 + h - 74, w, 8);
  const items = [shoe, watch, pad][k], iy = y0 + h - 74;
  for (const dx of [-75, 75]) items(g, s.x + dx, iy);
  priceCard(g, s.x, y0 + 40, '$' + s.price);
  if (lv < 0.5) { g.fillStyle = 'rgba(8,10,20,0.55)'; g.fillRect(x0, y0, w, h); g.fillStyle = '#f6f1e6'; rr(g, s.x - 66, y0 + 38, 132, 42, 6); g.fill();
    g.fillStyle = '#2a1c14'; g.font = '800 26px IT'; g.textAlign = 'center'; g.fillText('CLOSED', s.x, y0 + 68); g.textAlign = 'left'; }
  glass(g, x0, y0, w, h);
  g.fillStyle = '#100c0b'; g.fillRect(x0 - 16, y0 + h, w + 32, 30);
}
function bag(g, x, yb, col, gr, s = 1) {          // paper shopping bag, x centre, yb bottom
  const c = lerp(0, 1, gr), w = 40 * s, h = 46 * s;
  const base = col.match(/\w\w/g).map(v => parseInt(v, 16)), m = base.map(v => Math.round(lerp(v, 64, c)));
  g.strokeStyle = `rgb(${m.map(v => v * 0.6 | 0)})`; g.lineWidth = 3 * s; g.beginPath(); g.arc(x, yb - h, 11 * s, Math.PI, TAU); g.stroke();
  g.fillStyle = `rgb(${m})`; g.beginPath(); g.moveTo(x - w / 2, yb - h); g.lineTo(x + w / 2, yb - h); g.lineTo(x + w / 2 + 3 * s, yb); g.lineTo(x - w / 2 - 3 * s, yb); g.closePath(); g.fill();
  g.fillStyle = `rgba(255,255,255,${0.18 * (1 - c)})`; g.fillRect(x - w / 2 + 4 * s, yb - h + 6 * s, 6 * s, h - 12 * s);
  g.fillStyle = `rgba(0,0,0,0.22)`; g.fillRect(x - w / 2, yb - h, w, 5 * s);
}
function pile(g, n, gr) {
  const rows = [6, 5, 4, 3, 2, 1]; let i = 0;
  for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r]; c++) { if (i >= n) return;
    const x = 560 + (6 - rows[r]) * 17 + c * 34 + (hash(i) - 0.5) * 6, yb = T.WALK_Y + 4 - r * 38; bag(g, x, yb, BAGCOL[i % 5], gr); i++; }
}
function coins(g, n) {
  for (let i = 0; i < n; i++) { const c = i % 4, r = Math.floor(i / 4), x = 1262 + c * 28, y = T.WALK_Y - r * 7;
    g.fillStyle = '#b87a28'; g.beginPath(); g.ellipse(x, y, 12, 4.5, 0, 0, TAU); g.fill(); g.fillRect(x - 12, y - 4, 24, 4);
    g.fillStyle = (r + c) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x, y - 4, 12, 4.5, 0, 0, TAU); g.fill(); }
}
function door(g, x, o) {
  g.fillStyle = '#17110f'; g.fillRect(x - 58, 1150, 116, 214);
  if (o > 0) { const gr = g.createLinearGradient(0, 1160, 0, 1364); gr.addColorStop(0, '#ffd890'); gr.addColorStop(1, '#e09a48'); g.fillStyle = gr; g.fillRect(x - 48, 1160, 96, 204); }
  else { g.fillStyle = '#2a1a12'; g.fillRect(x - 48, 1160, 96, 204); }
  const w = 96 * (1 - 0.85 * o); g.fillStyle = '#4a2c1c'; g.fillRect(x - 48, 1160, w, 204);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 48 + w * 0.13, 1176, w * 0.74, 76); g.fillRect(x - 48 + w * 0.13, 1268, w * 0.74, 84);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(x - 48 + w * 0.86, 1268, 5, 0, TAU); g.fill();
  g.fillStyle = '#1a1614'; g.fillRect(x - 8, 1126, 16, 14);
}
function sign(g, t) {
  const x = T.SIGN; g.fillStyle = '#2a1f18'; g.fillRect(x - 4, 1190, 8, 250);
  const u = clamp((t - T.SOLD) / 0.35), flip = Math.abs(Math.cos(Math.PI * u)), sold = u > 0.5;
  g.save(); g.translate(x, 1215); g.scale(1, Math.max(0.05, flip));
  g.fillStyle = sold ? GOLD : '#f6f1e6'; rr(g, -64, -38, 128, 76, 6); g.fill(); g.strokeStyle = '#2a1f18'; g.lineWidth = 4; rr(g, -64, -38, 128, 76, 6); g.stroke();
  g.fillStyle = sold ? '#2a1c14' : '#b8262c'; g.font = '800 26px IT'; g.textAlign = 'center';
  if (sold) { g.font = '800 38px IT'; g.fillText('SOLD', 0, 13); } else { g.fillText('FOR', 0, -6); g.fillText('SALE', 0, 24); }
  g.textAlign = 'left'; g.restore();
}
function house(g, t) {
  const W = T.HOUSE.win, f = houseF(t), o = openAt(t);
  g.fillStyle = '#4a3226'; g.beginPath(); g.moveTo(T.HOUSE.x0 - 20, 885); g.lineTo((T.HOUSE.x0 + T.HOUSE.x1) / 2, 790); g.lineTo(T.HOUSE.x1 + 20, 885); g.fill();
  for (const w of HUP) upperWindow(g, w, t >= T.OPEN + 0.3);
  g.fillStyle = '#17110f'; g.fillRect(W.x - 10, W.y - 10, W.w + 20, W.h + 20);
  const gr = g.createLinearGradient(0, W.y, 0, W.y + W.h); gr.addColorStop(0, rgba([lerp(0.07, 1, f), lerp(0.08, 0.84, f), lerp(0.13, 0.5, f)])); gr.addColorStop(1, rgba([lerp(0.05, 0.85, f), lerp(0.06, 0.55, f), lerp(0.1, 0.25, f)]));
  g.fillStyle = gr; g.fillRect(W.x, W.y, W.w, W.h);
  g.fillStyle = '#17110f'; g.fillRect(W.x + W.w / 2 - 3, W.y, 6, W.h); g.fillRect(W.x, W.y + W.h * 0.45, W.w, 5);
  g.fillStyle = '#2b2522'; g.fillRect(W.x - 16, W.y + W.h + 8, W.w + 32, 10);
  door(g, T.HOUSE.door, o);
  sign(g, t);
}
// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1700, 200]);
  g.drawImage(SKY, cam[0] - 1400 - (cam[0] - 900) * 0.3, 330 + (cam[1] - 1100) * 0.15, 2800, 440);
  g.drawImage(BR, X0, 700, X1 - X0, 680);
  for (const w of UPWIN) upperWindow(g, w, w.lit);
  T.SHOPS.forEach((s, k) => shop(g, s, k, t));
  house(g, t);
  ground(g, X0, X1);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], f = houseF(t), o = openAt(t);
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 700, c: [0.55, 0.55, 0.62], I: 1 });
  for (const x of T.LAMPS) pts.push({ x, y: 1056, r: 520, c: [1, 0.8, 0.56], I: 0.42 });
  T.SHOPS.forEach((s, k) => { const lv = shopLv(k, t); if (lv > 0) pts.push({ x: s.x, y: 1220, r: 360, c: s.col, I: 0.55 * lv }); });
  for (const w of UPWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  pts.push({ x: T.HOUSE.win.x + 65, y: T.HOUSE.win.y + 80, r: 200 + 260 * f, c: [1, 0.76, 0.4], I: 0.08 + 0.5 * f });
  pts.push({ x: T.HOUSE.door, y: 1145, r: 200, c: [1, 0.8, 0.55], I: 0.25 });
  if (o > 0) pts.push({ x: T.HOUSE.door, y: 1270, r: 460, c: [1, 0.78, 0.42], I: 0.7 * o });
  if (t >= T.SOLD) pts.push({ x: T.SIGN, y: 1215, r: 200, c: [1, 0.8, 0.45], I: 0.4 * ss(T.SOLD, T.SOLD + 0.4, t) });
  if (t >= 19.6 && t < 29.4) pts.push({ x: 1300, y: 1400, r: 200, c: [1, 0.78, 0.42], I: 0.5 * T.savedB(t) / 12000 });
  return { pts, rects };
}
function flyCoin(g, a, b, u, lift = 80) { const v = eio(u), x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v) - lift * Math.sin(Math.PI * v);
  glow(g, x, y, 30, [1, 0.8, 0.4], 0.8); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); }

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), id = shotAt(T.SHOTS, t).id, sa = charAt(T.A, t), sb = charAt(T.B, t), L = lights(t), gr = grey(t);
  const nBags = id === 'shopA' ? T.BUYS.filter(b => t >= b).length : 0;
  const nPile = id === 'weeks' ? Math.min(21, Math.floor(T.spentA(t) / 571)) : (id === 'outside' || id === 'end') ? 21 : 0;
  const nCoins = id === 'weeks' ? Math.round(T.savedB(t) / 200) : 0;
  frame(g, t, T.FPS, {
    cam, L, amb: [0.3, 0.3, 0.42],
    world: g2 => world(g2, t, cam),
    items: [{ y: 3, d: g2 => { for (const x of T.LAMPS) lampPole(g2, x); } },
      { y: 1.3, d: g2 => { pile(g2, nPile, gr); coins(g2, nCoins); } },
      { y: sa ? 1.4 : 1, d: g2 => { if (!sa) return; figure(g2, sa, L, { cap: false });
        for (let k = 0; k < nBags; k++) { const hx = sa.J.hB[0], hy = sa.J.hB[1], s = eob(clamp((t - T.BUYS[k]) / 0.3));
          if (s > 0) { g2.save(); g2.translate(hx - 10 + k * 12, hy + 4); g2.scale(s, s); bag(g2, 0, 52, BAGCOL[k], 0, 1); g2.restore(); } } } },
      { y: sb ? 1.5 : 1, d: g2 => { if (!sb) return; g2.save(); g2.globalAlpha = T.bAlpha(t); figure(g2, sb, L, { cap: true }); g2.restore(); } }],
    emissive: g2 => {
      for (const x of T.LAMPS) { lampE(g2, x, 1); reflection(g2, x, 1, [1, 0.8, 0.55], 30, t, 1620); }
      T.SHOPS.forEach((s, k) => { const lv = shopLv(k, t); neon(g2, s.name, s.x, 1023, 40, s.col, lv, cam[2]); if (lv > 0) { glow(g2, s.x, 1250, 200, s.col, 0.12 * lv); reflection(g2, s.x, 0.8 * lv, s.col, 70, t, 1520); } });
      const f = houseF(t), W = T.HOUSE.win; if (f > 0.02) glow(g2, W.x + W.w / 2, W.y + W.h / 2, 90 + 100 * f, [1, 0.78, 0.42], 0.15 + 0.5 * f);
      glow(g2, T.HOUSE.door, 1133, 36, [1, 0.85, 0.6], 0.7);
      const o = openAt(t); if (o > 0) { glow(g2, T.HOUSE.door, 1262, 180, [1, 0.8, 0.45], 0.5 * o); reflection(g2, T.HOUSE.door, o, [1, 0.8, 0.45], 60, t, 1520); }
      if (t >= T.SOLD) sparks(g2, T.SIGN, 1215, T.SOLD + 0.2, t, [1, 0.82, 0.45], 16, 0.8);
      T.PASS.forEach(p => { const u = (t - p) / 0.5; if (u >= 0 && u <= 1 && sb) flyCoin(g2, [T.SHOPS[T.PASS.indexOf(p)].x, 1110], [sb.J.hc[0], sb.J.hc[1] - 40], u, 60); });
      if (id === 'weeks') for (let k = 0; k < 10; k++) { const s = T.WEEKS[0] + 0.3 + k * 0.85, u = (t - s) / 0.4; if (u >= 0 && u <= 1) flyCoin(g2, [1210, 1180], [1300, 1400], u, 50); }
      if (id === 'weeks' && t > T.WEEKS[1] - 0.2) sparks(g2, 1300, 1330, T.WEEKS[1] - 0.2, t, [1, 0.82, 0.45], 16, 0.9);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, id, sa, sb),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 0.8, size = 44) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 60 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function counter(g, t, t0, tEnd, word, n) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [[word, WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam, id, sa, sb) {
  const z = cam[2], zt = Math.min(z, 1.5);
  block(g, t, 0.4, 4.8, [[['SAME PAY.', WHITE]], [['SAME ', WHITE], ['GOAL.', GOLD]]], 300, 96, 106);
  if (id === 'open') {
    if (sa && sb && t < 2.7) { const [x1, y1] = tagPos(sa.J, cam), [x2] = tagPos(sb.J, cam); tag(g, clamp((x1 + x2) / 2, 200, 880), y1 - 10, '$240 A WEEK', 1.9, t, zt); }
    const [hx, hy] = toScreen(cam, (T.HOUSE.x0 + T.HOUSE.x1) / 2, 740); tag(g, clamp(hx, 200, 850), hy, 'DEPOSIT $12,000', 3.7, t, zt, true);
  }
  block(g, t, 5.2, 12.4, [[['ONE BUYS', WHITE]], [['THE ', WHITE], ['GLOW.', GOLD]]], 300, 96, 106);
  if (id === 'shopA') { T.BUYS.forEach((b, k) => float(g, cam, T.SHOPS[k].x, 1200, '-$' + T.SHOPS[k].price, RED, b - 0.3, t));
    if (sa && t >= 11.1) { const [x, y] = tagPos(sa.J, cam); tag(g, clamp(x, 200, 880), y, 'SPENT $240', 11.1, t, zt); } }
  block(g, t, 12.8, 19.4, [[['ONE KEEPS', WHITE]], [['WALKING.', GOLD]]], 300, 96, 106);
  if (id === 'shopB' && sb) { const v = T.savedB(t); if (v > 0) { const [x, y] = tagPos(sb.J, cam); tag(g, clamp(x, 200, 880), y - 20, 'SAVED ' + money(v), T.PASS[0] + 0.3, t, zt, true); }
    T.PASS.forEach((p, k) => float(g, cam, T.SHOPS[k].x, 1200, '+$' + T.SHOPS[k].price, GOLD, p - 0.1, t)); }
  counter(g, t, 19.8, 29.3, 'WEEK ', T.weekAt(t));
  if (id === 'weeks') {
    if (sa) { const [x, y] = tagPos(sa.J, cam); tag(g, clamp(x, 200, 880), y - 30, 'SPENT ' + money(T.spentA(t)), 19.9, t, zt); }
    if (sb) { const [x, y] = tagPos(sb.J, cam); tag(g, clamp(x, 200, 880), y - 30, 'SAVED ' + money(T.savedB(t)), 19.9, t, zt, true); }
  }
  block(g, t, 29.6, 33.4, [[['DEPOSIT ', WHITE], ['PAID.', GOLD]]], 330, 100, 0);
  block(g, t, 33.8, 37.2, [[['THE BAGS', WHITE]], [['GO ', WHITE], ['DARK.', GOLD]]], 300, 96, 106);
  if (id === 'outside' && sa) { const [x, y] = tagPos(sa.J, cam); tag(g, clamp(x, 220, 860), y, 'SPENT $12,000', 34.2, t, zt); }
  closing(g, t, 37.8, [[['WALK PAST', WHITE]], [['THE ', WHITE], ['GLASS.', GOLD]]], 310, 92, 106);
}
