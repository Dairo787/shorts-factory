// "Money in the Fridge": one kitchen at night. A glass-door fridge (SAVINGS jar on top), a pedal bin, a counter with a
// stove under a window, the front door on the right. Groceries go green in the fridge while takeout bags pile up on the
// counter; then a meal plan, home cooking and a filling jar. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 2000, F = T.FEET, RED = '#ff5a5a', money = n => '$' + n.toLocaleString('en-US');
export function init() { initPost(); }
const { x0: FX0, x1: FX1, y0: FY0 } = T.FRIDGE;
const MOULD = [0.42, 0.48, 0.2];
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const mix = (h, s) => { const c = hex(h); return rgba(c.map((v, i) => lerp(v, MOULD[i], 0.72 * s))); };
const RESTOCK_KINDS = ['carrots', 'eggs', 'chicken', 'apples', 'milk'];

// ---------- food items: drawn with bottom-centre at (0, 0), s = 0 fresh .. 1 spoiled ----------
function item(g, kind, x, y, s, t, sc = 1) {
  g.save(); g.translate(x, y); g.scale(sc, sc); if (s > 0) g.rotate(0.12 * s * (hash(kind.length) - 0.5));
  const c = h => mix(h, s);
  if (kind === 'milk') { g.fillStyle = c('#f4f2ec'); g.fillRect(-12, -40, 24, 40); g.fillStyle = c('#dcd8ce'); g.beginPath(); g.moveTo(-12, -40); g.lineTo(0, -50); g.lineTo(12, -40); g.fill();
    g.fillStyle = c('#3d7bd9'); g.fillRect(-12, -26, 24, 10); }
  else if (kind === 'apples') { for (const [ax, ay] of [[-11, -9], [9, -9], [-1, -24]]) { g.fillStyle = c('#d8342c'); g.beginPath(); g.arc(ax, ay, 9.5, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(ax - 3, ay - 3, 3, 0, TAU); g.fill(); g.fillStyle = c('#4a8a2a'); g.fillRect(ax, ay - 13, 2.5, 5); } }
  else if (kind === 'cheese') { g.fillStyle = c('#f2c33a'); g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.lineTo(18, -22); g.closePath(); g.fill();
    g.fillStyle = c('#d9a520'); for (const [hx, hy] of [[6, -6], [12, -12], [2, -3]]) { g.beginPath(); g.arc(hx, hy, 2.6, 0, TAU); g.fill(); } }
  else if (kind === 'bread') { g.fillStyle = c('#b9763a'); rr(g, -20, -24, 40, 24, 10); g.fill(); g.fillStyle = c('#d89a55');
    for (let k = 0; k < 3; k++) g.fillRect(-12 + k * 10, -22, 3, 8); }
  else if (kind === 'chicken') { g.fillStyle = c('#e9e6df'); g.fillRect(-20, -12, 40, 12); g.fillStyle = c('#f0a39a'); rr(g, -16, -22, 32, 13, 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(-20, -24, 40, 3); }
  else if (kind === 'eggs') { g.fillStyle = c('#b5aa98'); g.fillRect(-20, -10, 40, 10); for (let k = 0; k < 3; k++) { g.fillStyle = c('#f6efe2'); g.beginPath(); g.ellipse(-12 + k * 12, -14, 5.5, 7, 0, 0, TAU); g.fill(); } }
  else if (kind === 'carrots') { for (let k = 0; k < 3; k++) { const cx = -10 + k * 10; g.fillStyle = c('#ef7a22'); g.beginPath(); g.moveTo(cx - 5, -30); g.lineTo(cx + 5, -30); g.lineTo(cx, 0); g.fill();
    g.fillStyle = c('#4c9a30'); g.beginPath(); g.moveTo(cx - 5, -30); g.lineTo(cx, -42); g.lineTo(cx + 5, -30); g.fill(); } }
  else if (kind === 'juice') { g.fillStyle = c('#f39a1e'); rr(g, -10, -38, 20, 38, 4); g.fill(); g.fillStyle = c('#f39a1e'); g.fillRect(-5, -46, 10, 9); g.fillStyle = c('#2c8a3c'); g.fillRect(-6, -50, 12, 5);
    g.fillStyle = c('#fff3d6'); g.fillRect(-10, -26, 20, 10); }
  if (s > 0.25) {                                                            // mould spots and a stink wave
    const a = ss(0.25, 0.9, s); g.fillStyle = `rgba(70,90,40,${0.9 * a})`;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc((hash(k + kind.length * 3) - 0.5) * 26, -6 - hash(k + 9) * 26, 2.5 + 2.5 * hash(k + 4), 0, TAU); g.fill(); }
    g.strokeStyle = `rgba(150,200,80,${0.8 * a})`; g.lineWidth = 2.2;
    for (let j = -1; j <= 1; j += 2) { g.beginPath(); for (let i = 0; i <= 10; i++) { const yy = -52 - i * 2.4 - 6 * ((t * 0.8 + j * 0.3) % 1), xx = j * 7 + 3.5 * Math.sin(i * 0.9 + t * 4 + j); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
  }
  g.restore();
}
// which items sit in the fridge now: [{ kind, k, s }]
function contents(t) {
  const out = [];
  if (t < 25.8) T.KINDS.forEach((kind, k) => { if (t >= T.FILL[k] + 0.3 && t < T.DUMP[k]) out.push({ kind, k, s: t >= 15.6 ? 1 : T.spoil(k, t) }); });
  else RESTOCK_KINDS.forEach((kind, k) => { if (t >= 36.0 || (t >= T.RESTOCK[k] + 0.3 && t < T.COOK[k])) out.push({ kind, k, s: 0 }); });
  return out;
}
const spoilAvg = t => (t >= 25.8 ? 0 : t >= 15.6 ? 1 : T.KINDS.reduce((v, _, k) => v + T.spoil(k, t), 0) / 8);

// ---------- props ----------
function fridge(g, t) {
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(FX0 - 6, F - 10, FX1 - FX0 + 12, 12);
  g.fillStyle = '#c9ccd2'; rr(g, FX0, FY0, FX1 - FX0, F - FY0, 10); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(FX0 + 4, FY0 + 4, 4, F - FY0 - 8);
  const sp = spoilAvg(t), ix0 = FX0 + 12, ix1 = FX1 - 12, iy0 = FY0 + 12, iy1 = F - 14;
  const bg = g.createLinearGradient(0, iy0, 0, iy1); bg.addColorStop(0, rgba([lerp(0.86, 0.6, sp), lerp(0.92, 0.68, sp), lerp(0.98, 0.5, sp)])); bg.addColorStop(1, rgba([lerp(0.62, 0.38, sp), lerp(0.7, 0.45, sp), lerp(0.8, 0.3, sp)]));
  g.fillStyle = bg; g.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
  for (const y of T.SHELF.slice(0, 3)) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(ix0, y, ix1 - ix0, 4); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(ix0, y + 4, ix1 - ix0, 3); }
  for (const c of contents(t)) { const [x, y] = T.slot(c.k); item(g, c.kind, x, y, c.s, t); }
  g.save(); g.beginPath(); g.rect(ix0, iy0, ix1 - ix0, iy1 - iy0); g.clip();                       // glass sheen
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(ix0 + 30, iy0); g.lineTo(ix0 + 70, iy0); g.lineTo(ix0 - 20, iy1); g.lineTo(ix0 - 60, iy1); g.fill(); g.restore();
  g.strokeStyle = '#9fa3aa'; g.lineWidth = 5; g.strokeRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
  g.fillStyle = '#7d8189'; rr(g, FX1 - 9, FY0 + 60, 5, 120, 2); g.fill();                          // handle
  jar(g, t);
}
function jar(g, t) {
  const { x, y } = T.JAR, w = 70, h = 84, f = clamp(T.savedAt(t) / 2460);
  g.fillStyle = 'rgba(30,24,22,0.85)'; rr(g, x - w / 2, y - h, w, h, 10); g.fill();
  if (f > 0.01) { g.save(); rr(g, x - w / 2 + 4, y - h, w - 8, h - 4, 8); g.clip(); const fh = (h - 8) * Math.max(0.12, f); g.fillStyle = '#d99a32'; g.fillRect(x - w / 2, y - 3 - fh, w, fh);
    for (let k = 0; k < fh / 9; k++) for (let j = 0; j < 4; j++) { g.fillStyle = (k + j) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x - 24 + j * 16 + (k % 2) * 5, y - 8 - k * 9, 7, 4, 0, 0, TAU); g.fill(); } g.restore(); }
  g.fillStyle = '#f2ead8'; rr(g, x - 30, y - 50, 60, 20, 4); g.fill(); g.fillStyle = '#2a1c14'; g.font = '800 12px IT'; g.textAlign = 'center'; g.fillText('SAVINGS', x, y - 36); g.textAlign = 'left';
  g.strokeStyle = 'rgba(230,240,255,0.7)'; g.lineWidth = 3; rr(g, x - w / 2, y - h, w, h, 10); g.stroke();
  g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2 + 5, y - h - 10, w - 10, 11);
}
function binFill(t) {                                                       // 0..1 bin content, plus overflow mound
  if (t < 15.6) return 0; if (t < 21.8) return T.DUMP.filter(d => t >= d + 0.35).length / 8;
  if (t < 25.8) return 1 + 0.25 * (T.weekAt(t) - 1); return 0;
}
function bin(g, t) {
  const { x, y } = T.BIN, w = 64, h = 86, f = binFill(t), open = (t > 16.0 && t < 19.5) || (t > 21.8 && t < 25.8);
  if (f > 1) {                                                              // overflow heap: spoiled food and bags round the bin
    const n = Math.min(18, Math.round((f - 1) * 8)); for (let k = 0; k < n; k++) { const a = hash(k + 2), px = x + (a - 0.5) * (90 + 6 * k), py = F - 2 - (k % 3) * 6;
      if (k % 3 === 0) bag(g, px, py, 0.8, '#7c6a52'); else item(g, T.KINDS[k % 8], px, py, 1, t, 0.9); }
  }
  g.fillStyle = '#3c4048'; g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w / 2 - 6, y); g.lineTo(x - w / 2 + 6, y); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(x - w / 2 + 6, y - h + 6, 5, h - 12);
  if (f > 0) { const n = Math.min(10, Math.ceil(f * 8)); for (let k = 0; k < n; k++) item(g, T.KINDS[(k * 3) % 8], x - 16 + (k % 3) * 16, y - h + 10 - Math.floor(k / 3) * 9, 1, t, 0.7); }
  g.save(); g.translate(x - w / 2, y - h); g.rotate(open ? -1.1 : 0); g.fillStyle = '#4a4f58'; rr(g, 0, -10, w, 10, 3); g.fill(); g.restore();
  g.fillStyle = '#2a2d33'; g.fillRect(x - 10, y - 4, 20, 4);
}
function bag(g, x, yb, s = 1, col = '#a07c50') {                           // takeout paper bag, bottom-centre
  g.save(); g.translate(x, yb); g.scale(s, s);
  g.fillStyle = col; g.fillRect(-20, -48, 40, 48); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(8, -48, 12, 48);
  g.fillStyle = '#c23a2e'; g.fillRect(-20, -30, 40, 9); g.fillStyle = '#8a6a42'; g.beginPath(); g.moveTo(-20, -48); g.lineTo(-14, -56); g.lineTo(14, -56); g.lineTo(20, -48); g.fill();
  g.restore();
}
const BAGPOS = [[662, 0], [704, 0], [746, 0], [788, 0], [683, 1], [725, 1], [767, 1]];
function bagsOnCounter(g, t) {
  const n = t >= 4.6 && t < 25.8 ? (t >= 15.6 ? 7 : T.nightAt(t)) : 0;
  for (let k = 0; k < n; k++) { const ta = T.NIGHTS[k] + 0.45; if (t < 15.6 && t < ta) continue; const [bx, row] = BAGPOS[k]; bag(g, bx, T.COUNTER.y - row * 49); }
}
function flyBag(g, t) {
  for (let k = 0; k < 7; k++) { const u = (t - T.NIGHTS[k]) / 0.45; if (u < 0 || u > 1 || t >= 15.6) continue;
    const [bx, row] = BAGPOS[k], v = eio(u), x = lerp(T.DOOR - 30, bx, v), y = lerp(1400, T.COUNTER.y - row * 49, v) - 110 * Math.sin(Math.PI * v); bag(g, x, y); }
}
function counter(g, t) {
  const { x0, x1, y } = T.COUNTER;
  g.fillStyle = '#3a2a22'; g.fillRect(x0, y + 12, x1 - x0, F - y - 12);
  for (let x = x0 + 8; x < x1 - 20; x += 92) { g.fillStyle = '#46332a'; g.fillRect(x, y + 26, 82, F - y - 40); g.fillStyle = '#c9a35a'; g.fillRect(x + 36, y + 40, 12, 4); }
  g.fillStyle = '#6a5446'; g.fillRect(x0 - 8, y, x1 - x0 + 16, 14); g.fillStyle = 'rgba(255,235,210,0.18)'; g.fillRect(x0 - 8, y, x1 - x0 + 16, 3);
  g.fillStyle = '#1a1a1e'; g.fillRect(T.STOVE - 44, y - 6, 88, 6);                                // hob
  // pot
  const px = T.STOVE; g.fillStyle = '#5a5e66'; rr(g, px - 34, y - 46, 68, 40, 6); g.fill(); g.fillStyle = '#6d727b'; g.fillRect(px - 38, y - 50, 76, 7);
  g.fillStyle = '#2e3036'; g.fillRect(px - 48, y - 40, 14, 5); g.fillRect(px + 34, y - 40, 14, 5);
  g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(px - 28, y - 42, 6, 30);
}
function door(g, t) {
  const x = T.DOOR, open = T.NIGHTS.some(n => t > n - 0.35 && t < n + 0.3 && t < 15.6) || (t > 0.05 && t < 0.9);
  g.fillStyle = '#17110f'; g.fillRect(x - 62, FY0, 124, F - FY0);
  if (open) { g.fillStyle = '#141a30'; g.fillRect(x - 52, FY0 + 10, 104, F - FY0 - 10); g.fillStyle = '#4a2c1c'; g.fillRect(x + 30, FY0 + 10, 22, F - FY0 - 10); }
  else { g.fillStyle = '#4a2c1c'; g.fillRect(x - 52, FY0 + 10, 104, F - FY0 - 10); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 40, FY0 + 26, 80, 100); g.fillRect(x - 40, FY0 + 146, 80, 120);
    g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(x - 38, FY0 + 150, 5, 0, TAU); g.fill(); }
}
function plan(g, t) {                                                       // meal plan pinned on the wall by the fridge
  if (t < T.PLAN) return; const a = ss(T.PLAN, T.PLAN + 0.25, t), x = 470, y = 1040, w = 112, h = 150;
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(0.03);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2 + 4, 4, w, h); g.fillStyle = '#f2ead8'; g.fillRect(-w / 2, 0, w, h);
  g.fillStyle = '#2a1c14'; g.font = '800 15px IT'; g.textAlign = 'center'; g.fillText('MEAL PLAN', 0, 22);
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], cols = ['#ef7a22', '#f6efe2', '#f0a39a', '#d8342c', '#3d7bd9', '#ef7a22', '#f0a39a'];
  g.font = '700 11px IT'; g.textAlign = 'left';
  days.forEach((d, k) => { const yy = 42 + k * 15; g.fillStyle = '#2a1c14'; g.fillText(d, -w / 2 + 10, yy); g.fillStyle = cols[k]; g.beginPath(); g.arc(18, yy - 4, 5, 0, TAU); g.fill();
    g.strokeStyle = '#2a1c14'; g.lineWidth = 1; g.beginPath(); g.arc(18, yy - 4, 5, 0, TAU); g.stroke(); });
  g.fillStyle = '#c23a2e'; g.beginPath(); g.arc(0, 6, 5, 0, TAU); g.fill();
  g.restore(); g.textAlign = 'left';
}
function flying(g, t) {                                                     // items in the air
  T.KINDS.forEach((kind, k) => {
    let u = (t - T.FILL[k]) / 0.3; if (u >= 0 && u < 1) { const [sx, sy] = T.slot(k), v = eio(u); item(g, kind, lerp(430, sx, v), lerp(1320, sy, v) - 50 * Math.sin(Math.PI * v), 0, t, lerp(0.6, 1, v)); }
    u = (t - T.DUMP[k]) / 0.35; if (u >= 0 && u < 1) { const [sx, sy] = T.slot(k), v = eio(u); item(g, kind, lerp(sx, T.BIN.x, v), lerp(sy, T.BIN.y - 90, v) - 150 * Math.sin(Math.PI * v), 1, t, lerp(1, 0.75, v)); }
  });
  RESTOCK_KINDS.forEach((kind, k) => {
    let u = (t - T.RESTOCK[k]) / 0.3; if (u >= 0 && u < 1) { const [sx, sy] = T.slot(k), v = eio(u); item(g, kind, lerp(430, sx, v), lerp(1320, sy, v) - 50 * Math.sin(Math.PI * v), 0, t, lerp(0.6, 1, v)); }
    u = (t - T.COOK[k]) / 0.5; if (u >= 0 && u < 1) { const [sx, sy] = T.slot(k), v = eio(u); item(g, kind, lerp(sx, T.STOVE, v), lerp(sy, T.COUNTER.y - 52, v) - 170 * Math.sin(Math.PI * v), 0, t, lerp(1, 0.6, v)); }
  });
}
function grocBag(g, J) { const [hx, hy] = J.hF; g.save(); g.translate(hx, hy + 30); g.fillStyle = '#b08a5a'; g.fillRect(-22, -36, 44, 50); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(10, -36, 12, 50);
  g.fillStyle = '#4c9a30'; g.beginPath(); g.moveTo(-12, -36); g.lineTo(-8, -52); g.lineTo(-4, -36); g.fill(); g.fillStyle = '#f4f2ec'; g.fillRect(2, -50, 12, 16); g.restore(); }
function phone(g, J) {
  const [hx, hy] = J.hF; g.save(); g.translate(hx, hy); g.rotate(0.3); g.fillStyle = '#0c0c10'; rr(g, -8, -15, 16, 27, 3); g.fill();
  g.fillStyle = '#bcd6ff'; rr(g, -6.5, -13, 13, 23, 2); g.fill(); g.restore();
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#4a372c'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 40) g.fillRect(x, 0, 12, F);
  g.fillStyle = '#3a2a20'; g.fillRect(X0, 1250, X1 - X0, F - 1250); g.fillStyle = '#2a1e16'; g.fillRect(X0, 1244, X1 - X0, 8);
  // tiled floor
  g.fillStyle = '#2b2420'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 14, X1 - X0, 14);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3); for (let x = X0; x < X1; x += 90) g.fillRect(x, F, 3, 700);
  // window over the counter
  g.fillStyle = '#17110f'; g.fillRect(684, 1046, 182, 196); g.fillStyle = '#141a30'; g.fillRect(694, 1056, 162, 176);
  g.fillStyle = 'rgba(255,200,130,0.5)'; for (let k = 0; k < 9; k++) g.fillRect(704 + hash(k) * 140, 1130 + hash(k + 4) * 90, 6, 8);
  g.fillStyle = '#17110f'; g.fillRect(772, 1056, 6, 176); g.fillRect(694, 1140, 162, 6);
  door(g, t); counter(g, t);
  // pendant lamp
  g.fillStyle = '#121012'; g.fillRect(T.LAMP[0] - 2, 300, 4, T.LAMP[1] - 340); g.beginPath(); g.moveTo(T.LAMP[0] - 46, T.LAMP[1] - 40); g.lineTo(T.LAMP[0] + 46, T.LAMP[1] - 40); g.lineTo(T.LAMP[0] + 18, T.LAMP[1] - 80); g.lineTo(T.LAMP[0] - 18, T.LAMP[1] - 80); g.fill();
  plan(g, t);
}
const cooking = t => t >= T.COOK[0] && t < 36.0;

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], sp = spoilAvg(t);
  pts.push({ x: T.LAMP[0], y: T.LAMP[1], r: 900, c: [1, 0.8, 0.56], I: 0.8 });
  pts.push({ x: (FX0 + FX1) / 2, y: 1290, r: 420, c: [lerp(0.75, 0.55, sp), lerp(0.88, 0.85, sp), lerp(1, 0.35, sp)], I: 0.32 });
  pts.push({ x: 775, y: 1140, r: 260, c: [0.5, 0.6, 1], I: 0.18 });
  if (T.savedAt(t) > 0) pts.push({ x: T.JAR.x, y: T.JAR.y - 40, r: 300, c: [1, 0.78, 0.42], I: 0.4 * ss(T.SAVE, T.SAVE + 0.6, t) });
  if (cooking(t)) pts.push({ x: T.STOVE, y: T.COUNTER.y - 40, r: 420, c: [1, 0.72, 0.38], I: 0.45 * ss(T.COOK[0], T.COOK[0] + 0.6, t) });
  const st = charAt(T.HERO, t); if (st && t >= 4.6 && t < 15.6) pts.push({ x: st.J.hF[0], y: st.J.hF[1] - 10, r: 240, c: [0.6, 0.75, 1], I: 0.35 });
  if (T.NIGHTS.some(n => t > n - 0.35 && t < n + 0.3 && t < 15.6) || (t > 0.05 && t < 0.9)) pts.push({ x: T.DOOR, y: 1300, r: 240, c: [0.5, 0.6, 1], I: 0.18 });
  return { pts, rects };
}
function flyCoin(g, a, b, u, lift = 120) { const v = eio(u), x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v) - lift * Math.sin(Math.PI * v);
  glow(g, x, y, 30, [1, 0.8, 0.4], 0.8); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); }

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), sp = spoilAvg(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.34, 0.3, 0.34],
    world: g2 => world(g2, t),
    items: [{ y: 0.3, d: g2 => { fridge(g2, t); bin(g2, t); bagsOnCounter(g2, t); } },
      { y: 1, d: g2 => { if (st) { figure(g2, st, L, { cap: true }); if (t < 2.3) grocBag(g2, st.J); if (t >= 4.6 && t < 15.6) phone(g2, st.J); } } },
      { y: 5, d: g2 => { flying(g2, t); flyBag(g2, t); } }],
    emissive: g2 => {
      glow(g2, T.LAMP[0], T.LAMP[1] - 34, 90, [1, 0.85, 0.6], 0.8);
      glow(g2, (FX0 + FX1) / 2, 1290, 150, [lerp(0.8, 0.5, sp), lerp(0.9, 0.85, sp), lerp(1, 0.3, sp)], 0.18 + 0.1 * sp);
      if (st && t >= 4.6 && t < 15.6) glow(g2, st.J.hF[0], st.J.hF[1] - 6, 50, [0.6, 0.75, 1], 0.5);
      if (cooking(t)) { const k = ss(T.COOK[0], T.COOK[0] + 0.6, t); glow(g2, T.STOVE, T.COUNTER.y - 50, 110, [1, 0.72, 0.36], 0.45 * k);
        g2.strokeStyle = `rgba(255,235,200,${0.35 * k})`; g2.lineWidth = 4;
        for (let j = 0; j < 3; j++) { g2.beginPath(); for (let i = 0; i <= 12; i++) { const ph = (t * 0.7 + j / 3) % 1, yy = T.COUNTER.y - 56 - i * 6 - ph * 40, xx = T.STOVE - 18 + j * 18 + 6 * Math.sin(i * 0.7 + t * 3 + j); i ? g2.lineTo(xx, yy) : g2.moveTo(xx, yy); } g2.stroke(); } }
      T.COOK.forEach(c => { if (t > c + 0.45 && t < c + 1.2) sparks(g2, T.STOVE, T.COUNTER.y - 52, c + 0.45, t, [1, 0.82, 0.45], 10, 0.7); });
      if (T.savedAt(t) > 0) glow(g2, T.JAR.x, T.JAR.y - 45, 90, [1, 0.78, 0.4], 0.35 * ss(T.SAVE, T.SAVE + 0.6, t));
      for (let k = 0; k < 8; k++) { const s = T.SAVE + k * 0.08, u = (t - s) / 0.55; if (u >= 0 && u <= 1) flyCoin(g2, [745, 1230], [T.JAR.x, T.JAR.y - 90], u, 120); }
      for (let k = 0; k < 11; k++) { const s = T.GROW[0] + 0.1 + k * (T.GROW[1] - T.GROW[0]) / 11.5, u = (t - s) / 0.5; if (u >= 0 && u <= 1) flyCoin(g2, [560, 1200], [T.JAR.x, T.JAR.y - 90], u, 90); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.1, size = 40) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.75, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function counterText(g, t, t0, tEnd, word, n) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [[word, WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold, xmin = 230, xmax = 850) => { const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, xmin, xmax), sy, label, t0, t, zt, gold); };
  block(g, t, 0.3, 4.4, [[['A FULL ', WHITE], ['FRIDGE.', GOLD]]], 330, 100, 0);
  if (id === 'shop') wtag((FX0 + FX1) / 2, FY0 - 130, 'GROCERIES $120', T.FILL[7] + 0.4, false);
  block(g, t, 4.7, 6.9, [[['BUT EVERY ', WHITE], ['NIGHT...', GOLD]]], 330, 86, 0);
  counterText(g, t, 7.0, 15.5, 'NIGHT ', T.nightAt(t));
  if (id === 'nights' && t > T.NIGHTS[0] + 0.45) wtag(725, T.COUNTER.y - 150, 'TAKEOUT ' + money(25 * T.NIGHTS.filter(n => t >= n + 0.45).length), T.NIGHTS[0] + 0.45, false);
  block(g, t, 15.7, 19.2, [[['INTO THE ', WHITE], ['BIN.', GOLD]]], 330, 100, 0);
  if (id === 'bin') { T.DUMP.forEach(d => float(g, cam, T.BIN.x + 10, T.BIN.y - 150, '-$15', RED, d + 0.35, t, 0.34));
    if (t > T.DUMP[0] + 0.35) wtag(T.BIN.x, T.BIN.y - 250, 'WASTED ' + money(T.wastedAt(t)), T.DUMP[0] + 0.35, false); }
  block(g, t, 19.4, 21.7, [[['$120 OF FOOD.', WHITE]], [['NONE OF IT ', WHITE], ['EATEN.', GOLD]]], 300, 92, 106);
  counterText(g, t, 21.9, 25.7, 'WEEK ', T.weekAt(t));
  if (id === 'weeks') { tag(g, 540, 500, 'FOOD $120 + TAKEOUT $175', 22.1, t, 1.3, false); tag(g, 540, 580, 'SPENT ' + money(295 * T.weekAt(t)), 22.4, t, 1.3, false); }
  block(g, t, 25.9, 30.3, [[['HE PLANS THE ', WHITE], ['MEALS.', GOLD]]], 330, 84, 0);
  if (id === 'plan' && t > T.RESTOCK[4] + 0.4) wtag((FX0 + FX1) / 2, FY0 - 130, 'GROCERIES $90', T.RESTOCK[4] + 0.4, false);
  block(g, t, 30.5, 35.9, [[['AND COOKS AT ', WHITE], ['HOME.', GOLD]]], 330, 82, 0);
  if (id === 'cook') { T.COOK.forEach((c, k) => float(g, cam, T.STOVE, T.COUNTER.y - 120, 'NIGHT ' + (k + 1), WHITE, c + 0.5, t, 0.8, 34));
    if (t > T.SAVE + 0.6) wtag(T.JAR.x, T.JAR.y - 140, 'SAVED $205 A WEEK', T.SAVE + 0.6, true, 300); }
  counterText(g, t, 36.2, 38.5, 'WEEK ', T.week2At(t));
  if (id === 'end') wtag(T.JAR.x, T.JAR.y - 140, 'SAVED ' + money(T.savedAt(t)), 36.1, true, 250);
  closing(g, t, T.END, [[['PLAN THE FOOD.', WHITE]], [['KEEP THE ', WHITE], ['MONEY.', GOLD]]], 310, 92, 106);
}
