// "The Receipt Drawer": one small room at night. A door on the left, a window over a dresser (top drawer, a jar on top),
// a pendant lamp, a table with a chair on the right. Receipts go into the drawer, then onto three stacks on the table.
// Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, tagPos, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1800, F = T.FEET, D = T.DRESSER, DW = T.DRAWER, TB = T.TABLE, WIN = { x: 330, y: 880, w: 180, h: 190 };
export function init() { initPost(); }
const money = n => '$' + n.toLocaleString('en-US');

// ---------- props ----------
function slip(g, x, y, s = 1, rot = 0, red = 0) {            // a paper receipt, centre (x, y)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = red > 0 ? `rgb(${lerp(238, 235, red) | 0},${lerp(232, 120, red) | 0},${lerp(220, 110, red) | 0})` : '#eee8dc';
  g.beginPath(); g.moveTo(-12, -18); g.lineTo(12, -18); g.lineTo(12, 15);
  for (let k = 0; k < 6; k++) g.lineTo(12 - (k + 0.5) * 4, k % 2 ? 15 : 19); g.lineTo(-12, 15); g.closePath(); g.fill();
  g.fillStyle = 'rgba(60,50,40,0.45)'; g.fillRect(-8, -12, 16, 2.4); g.fillRect(-8, -6, 12, 2.4); g.fillRect(-8, 0, 14, 2.4); g.fillRect(-8, 8, 16, 3);
  g.restore();
}
const stuffed = t => { const n = T.inDrawer(t); return n <= 3 ? 0 : clamp(0.12 + 0.88 * (n - 3) / (T.NREC - 2)); };
function drawerOpen(t) {
  const first = ss(T.FIRST - 0.5, T.FIRST - 0.15, t) * (1 - ss(T.FIRST + 0.45, T.FIRST + 0.8, t));
  const month = t >= T.IN0 - 0.3 && t < T.SORT0 ? Math.max(0.35, stuffed(t)) * ss(T.IN0 - 0.3, T.IN0, t) : 0;
  return Math.max(first, month);
}
function dresser(g, t) {
  g.fillStyle = '#2a1a12'; g.fillRect(D.x0, D.top, D.x1 - D.x0, F - D.top - 18);
  g.fillStyle = '#4a3020'; g.fillRect(D.x0 - 10, D.top - 12, D.x1 - D.x0 + 20, 14); g.fillStyle = 'rgba(255,220,180,0.18)'; g.fillRect(D.x0 - 10, D.top - 12, D.x1 - D.x0 + 20, 2);
  g.fillStyle = '#21140e'; g.fillRect(D.x0 + 8, F - 18, 14, 18); g.fillRect(D.x1 - 22, F - 18, 14, 18);
  for (const [y0, y1] of [[1266, 1336], [1348, 1414]]) { g.fillStyle = '#5a3a26'; g.fillRect(DW.x0, y0, DW.x1 - DW.x0, y1 - y0);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(DW.x0, y1 - 5, DW.x1 - DW.x0, 5); g.fillStyle = '#c9a35a'; g.fillRect((DW.x0 + DW.x1) / 2 - 18, (y0 + y1) / 2 - 4, 36, 8); }
  // top drawer
  const yank = t >= T.TURN && t < T.SORT0;
  g.fillStyle = '#0d0806'; g.fillRect(DW.x0, DW.y0, DW.x1 - DW.x0, DW.y1 - DW.y0);          // the slot
  if (yank) { yankedDrawer(g, t); return; }
  const o = drawerOpen(t), n = T.inDrawer(t), cx = (DW.x0 + DW.x1) / 2, dy = 14 * o, gw = 10 * o, ih = 46 * o;
  if (o > 0.01) {                                              // the open box seen from above the front
    g.fillStyle = '#1a100b'; g.beginPath(); g.moveTo(DW.x0 + 6, DW.y0); g.lineTo(DW.x1 - 6, DW.y0); g.lineTo(DW.x1 + gw, DW.y0 + dy - ih * 0.1); g.lineTo(DW.x0 - gw, DW.y0 + dy - ih * 0.1); g.fill();
    // receipts inside, poking out more as it fills
    for (let k = 0; k < Math.min(n, 30); k++) { const fx = DW.x0 + 18 + hash(k + 1) * (DW.x1 - DW.x0 - 36), rise = 6 + 34 * stuffed(t) * (0.4 + 0.6 * hash(k + 9));
      slip(g, fx, DW.y0 + dy - rise, 1.05, (hash(k + 3) - 0.5) * 1.1); }
  }
  g.fillStyle = '#6a4630'; g.fillRect(DW.x0 - gw, DW.y0 + dy, DW.x1 - DW.x0 + 2 * gw, DW.y1 - DW.y0);
  g.fillStyle = 'rgba(255,220,180,0.14)'; g.fillRect(DW.x0 - gw, DW.y0 + dy, DW.x1 - DW.x0 + 2 * gw, 3);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(DW.x0 - gw, DW.y1 + dy - 6, DW.x1 - DW.x0 + 2 * gw, 6);
  g.fillStyle = '#c9a35a'; g.fillRect(cx - 18, (DW.y0 + DW.y1) / 2 + dy - 4, 36, 8);
  // spill over the front when it is very full
  const sp = Math.max(0, n - 12);
  for (let k = 0; k < Math.min(sp, 10); k++) slip(g, DW.x0 + 20 + hash(k + 40) * (DW.x1 - DW.x0 - 40), DW.y0 + dy + 4 + hash(k + 41) * 18, 1.05, (hash(k + 42) - 0.5) * 2.2);
  for (let k = 0; k < Math.min(Math.max(0, n - 18), 6); k++) slip(g, DW.x0 + 10 + hash(k + 60) * 260, F - 6 - hash(k + 61) * 6, 1, Math.PI / 2 + (hash(k + 62) - 0.5) * 0.8);
}
function yankedDrawer(g, t) {                                 // pulled out at the turn and dropped on the floor
  const u = ss(T.TURN, T.TURN + 0.45, t), f = ss(T.TURN + 0.35, T.TURN + 0.8, t);
  const x = lerp((DW.x0 + DW.x1) / 2, 600, u), y = lerp(DW.y0 + 30, 1238, u) + (F - 30 - 1238) * f * f, rot = lerp(0, -0.25, u) + 0.25 * f, w = DW.x1 - DW.x0 + 30 * u;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = '#1a100b'; g.fillRect(-w / 2 + 6, -34, w - 12, 34);
  g.fillStyle = '#6a4630'; g.fillRect(-w / 2, -4, w, DW.y1 - DW.y0); g.fillStyle = '#c9a35a'; g.fillRect(-18, 24, 36, 8);
  g.restore();
}
function burst(g, t) {                                        // receipts thrown up out of the drawer at the turn
  const u = t - T.TURN; if (u < 0 || t >= T.SORT0) return;
  for (let k = 0; k < 44; k++) {
    const a = -Math.PI / 2 + (hash(k + 5) - 0.5) * 2.2, v = 520 + hash(k + 6) * 520, x0 = 420 + (hash(k + 7) - 0.5) * 160;
    let x = x0 + Math.cos(a) * v * u * 0.8, y = 1190 + Math.sin(a) * v * u + 520 * u * u; const yf = F - 6 - hash(k) * 8;
    if (y > yf) y = yf; x = clamp(x, -200, 1100);
    slip(g, x, y, 1.1, hash(k + 8) * 6 + u * (3 + 4 * hash(k + 9)) * (y < yf ? 1 : 0));
  }
}
function stack(g, i, t) {                                     // a stack of receipts on the table, height by amount
  const S = T.STACKS[i], amt = shownAmt(i, t), h = 230 * amt / 900, n = Math.round(h / 7), red = i === 2 ? ss(T.LEAK, T.LEAK + 0.6, t) * (1 - ss(T.MONTHS[0], T.MONTHS[0] + 0.5, t)) : 0;
  for (let k = 0; k < n; k++) { const y = TB.y - 4 - k * 7, dx = (hash(k + i * 50) - 0.5) * 10;
    g.fillStyle = red > 0 ? `rgb(${lerp(232, 230, red) | 0},${lerp(226, 110, red) | 0},${lerp(214, 100, red) | 0})` : (k % 2 ? '#e9e3d6' : '#d8d0c0'); g.fillRect(S.x - 30 + dx, y - 6, 60, 6);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(S.x - 30 + dx, y - 1, 60, 1); }
  if (n > 0) slip(g, S.x + 4, TB.y - 4 - n * 7 - 18, 1.1, 0.15, red);
  // label on the table apron
  g.save(); g.font = '800 21px IT'; g.textAlign = 'center'; g.fillStyle = '#f4efe6'; g.fillText(S.name, S.x, TB.y + 32); g.restore();
}
function shownAmt(i, t) {
  const S = T.STACKS[i]; if (S.after != null && t >= T.MONTHS[0]) return lerp(S.amt, S.after, ss(T.MONTHS[0] + 0.1, T.MONTHS[0] + 0.6, t));
  return T.stackAmt(i, t);
}
function heap(g, t) {                                         // the dumped receipts at the near end of the table
  if (t < T.SORT0 || t >= T.MONTHS[0]) return;
  const left = T.SORTS.filter(o => t < o.t).length;
  for (let k = 0; k < left; k++) slip(g, T.HEAP + (hash(k + 70) - 0.5) * 70, TB.y - 12 - (k % 5) * 6 - hash(k + 71) * 6, 1.05, (hash(k + 72) - 0.5) * 2.6);
}
function table(g, t) {
  g.fillStyle = '#3a2618'; g.fillRect(TB.x0 + 20, TB.y + 40, 18, F - TB.y - 40); g.fillRect(TB.x1 - 38, TB.y + 40, 18, F - TB.y - 40);
  g.fillStyle = '#2a1a10'; g.fillRect(TB.x0 + 10, TB.y + 8, TB.x1 - TB.x0 - 20, 36);
  g.fillStyle = '#6a4a30'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 12); g.fillStyle = 'rgba(255,230,190,0.25)'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 3);
  heap(g, t); for (let i = 0; i < 3; i++) if (t >= T.SORT0) stack(g, i, t);
}
function chair(g) {
  const x = T.CHAIR, sy = F - 0.27 * T.HERO.H + 6;
  g.fillStyle = '#2e1e14'; g.fillRect(x - 40, sy, 80, 12); g.fillRect(x - 36, sy + 12, 10, F - sy - 12); g.fillRect(x + 26, sy + 12, 10, F - sy - 12);
  g.fillRect(x - 44, sy - 120, 10, 132); g.fillRect(x - 44, sy - 120, 26, 10);
}
function jar(g, t) {
  const [x, yb] = T.JAR, f = T.savedAt(t) / 3000, h = 74, w = 64;
  g.fillStyle = 'rgba(30,24,22,0.85)'; rr(g, x - w / 2, yb - 12 - h, w, h, 8); g.fill();
  if (f > 0) { const fh = (h - 8) * f; g.save(); rr(g, x - w / 2 + 3, yb - 12 - h, w - 6, h - 3, 6); g.clip();
    g.fillStyle = '#d99a32'; g.fillRect(x - w / 2, yb - 15 - fh, w, fh);
    for (let k = 0; k < fh / 9; k++) for (let j = 0; j < 4; j++) { g.fillStyle = (k + j) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x - w / 2 + 9 + j * 15 + (k % 2) * 6, yb - 20 - k * 9, 7, 4, 0, 0, TAU); g.fill(); }
    g.restore(); }
  g.strokeStyle = 'rgba(230,240,255,0.7)'; g.lineWidth = 3; rr(g, x - w / 2, yb - 12 - h, w, h, 8); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x - w / 2 + 7, yb - 4 - h, 5, h - 18);
  g.fillStyle = '#8a6a44'; g.fillRect(x - w / 2 + 4, yb - 21 - h, w - 8, 10);
}
function windowView(g) {
  g.fillStyle = '#17110f'; g.fillRect(WIN.x - 12, WIN.y - 12, WIN.w + 24, WIN.h + 24);
  const s = g.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h); s.addColorStop(0, '#1d2556'); s.addColorStop(1, '#5a3f6e'); g.fillStyle = s; g.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  g.fillStyle = '#11162f'; for (const [bx, bw, bh] of [[0, 40, 90], [44, 34, 130], [82, 50, 70], [136, 44, 110]]) { g.fillRect(WIN.x + bx, WIN.y + WIN.h - bh, bw, bh);
    for (let k = 0; k < 6; k++) if (hash(bx + k) > 0.55) { g.fillStyle = 'rgba(255,200,120,0.7)'; g.fillRect(WIN.x + bx + 6 + (k % 3) * 10, WIN.y + WIN.h - bh + 10 + Math.floor(k / 3) * 16, 5, 7); g.fillStyle = '#11162f'; } }
  g.fillStyle = '#17110f'; g.fillRect(WIN.x + WIN.w / 2 - 3, WIN.y, 6, WIN.h); g.fillRect(WIN.x, WIN.y + WIN.h * 0.45, WIN.w, 5);
}
function door(g) {
  const x = T.DOOR_X; g.fillStyle = '#17110f'; g.fillRect(x - 64, 1130, 128, F - 1130);
  g.fillStyle = '#4a2c1c'; g.fillRect(x - 54, 1140, 108, F - 1140);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 40, 1156, 80, 110); g.fillRect(x - 40, 1282, 80, 130);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(x + 40, 1290, 5, 0, TAU); g.fill();
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#3a2c2a'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,220,190,0.035)'; for (let x = X0; x < X1; x += 56) g.fillRect(x, 400, 24, F - 400);          // striped wallpaper
  g.fillStyle = '#21160f'; g.fillRect(X0, F - 26, X1 - X0, 26);
  g.fillStyle = '#2a1e18'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(255,230,190,0.04)'; for (let x = X0; x < X1; x += 200) g.fillRect(x, F + 30, 150, 4);
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(T.LAMP[0], 300); g.lineTo(T.LAMP[0], T.LAMP[1] - 26); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(T.LAMP[0] - 44, T.LAMP[1]); g.lineTo(T.LAMP[0] + 44, T.LAMP[1]); g.lineTo(T.LAMP[0] + 16, T.LAMP[1] - 28); g.lineTo(T.LAMP[0] - 16, T.LAMP[1] - 28); g.fill();
  windowView(g); door(g); dresser(g, t); jar(g, t); chair(g); table(g, t);
}
const cold = t => (t >= 13.0 && t < T.TURN + 0.6 ? ss(13.0, 14.4, t) * (1 - ss(T.TURN, T.TURN + 0.6, t)) : 0);

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], c = cold(t), sv = T.savedAt(t) / 3000;
  pts.push({ x: T.LAMP[0], y: T.LAMP[1] + 60, r: 760, c: [1, 0.8, 0.56], I: 0.6 - 0.25 * c });
  pts.push({ x: WIN.x + 90, y: WIN.y + 100, r: 260, c: [0.5, 0.6, 1], I: 0.22 });
  if (c > 0) pts.push({ x: 420, y: 1220, r: 360, c: [0.45, 0.55, 1], I: 0.35 * c });
  if (t >= T.TURN && t < T.SORT0) pts.push({ x: 420, y: 1100, r: 600, c: [1, 0.78, 0.42], I: 0.5 * (1 - ss(T.TURN + 0.4, T.SORT0, t)) });
  if (t >= T.LEAK && t < T.MONTHS[0] + 0.5) pts.push({ x: 1000, y: 1150, r: 260, c: [1, 0.3, 0.25], I: 0.3 * ss(T.LEAK, T.LEAK + 0.6, t) * (1 - ss(T.MONTHS[0], T.MONTHS[0] + 0.5, t)) });
  if (sv > 0) pts.push({ x: T.JAR[0], y: T.JAR[1] - 50, r: 240 + 160 * sv, c: [1, 0.76, 0.4], I: 0.2 + 0.4 * sv });
  return { pts, rects };
}

// ---------- frame ----------
function flyingSlips(g, t, st) {
  const from = st ? st.J.hF : [560, 1200];
  const go = (t0, dur, a, b, arc, rot) => { const u = (t - t0) / dur; if (u < 0 || u > 1) return; const v = eio(u); slip(g, lerp(a[0], b[0], v), lerp(a[1], b[1], v) - arc * Math.sin(Math.PI * v), 1.05, rot * v); };
  go(T.FIRST, 0.35, from, [420, 1196], 40, 1.4);
  for (const r of T.RECEIPTS) go(r, 0.35, from, [380 + hash(r) * 90, 1196], 50, 2);
  for (const o of T.SORTS) go(o.t, 0.4, [T.HEAP, TB.y - 30], [T.STACKS[o.s].x, TB.y - 14 - 230 * T.stackAmt(o.s, o.t) / 900], 70, 3);
}
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.32, 0.29, 0.33],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 2, d: g2 => { flyingSlips(g2, t, st); burst(g2, t); } }],
    emissive: g2 => {
      glow(g2, T.LAMP[0], T.LAMP[1] - 6, 90, [1, 0.85, 0.6], 0.85 - 0.3 * cold(t));
      const cone = g2.createLinearGradient(0, T.LAMP[1], 0, T.LAMP[1] + 600); cone.addColorStop(0, `rgba(255,205,140,${0.16 - 0.08 * cold(t)})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMP[0] - 40, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 40, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 360, T.LAMP[1] + 600); g2.lineTo(T.LAMP[0] - 360, T.LAMP[1] + 600); g2.fill();
      if (t >= T.TURN && t < T.SORT0) { sparks(g2, 420, 1180, T.TURN, t, [1, 0.82, 0.45], 26, 1.0); glow(g2, 420, 1160, 260, [1, 0.78, 0.42], 0.55 * (1 - ss(T.TURN, T.TURN + 1.4, t))); }
      if (t >= T.LEAK && t < T.MONTHS[0] + 0.5) glow(g2, 1000, TB.y - 120, 160, [1, 0.3, 0.25], 0.35 * ss(T.LEAK, T.LEAK + 0.6, t) * (1 - ss(T.MONTHS[0], T.MONTHS[0] + 0.5, t)));
      const sv = T.savedAt(t) / 3000; if (sv > 0) glow(g2, T.JAR[0], T.JAR[1] - 50, 70 + 50 * sv, [1, 0.78, 0.4], 0.25 + 0.4 * sv);
      for (const s of T.SAVES) { const u = (t - s) / 0.5; if (u >= 0 && u <= 1) { const v = eio(u), x = lerp(1000, T.JAR[0], v), y = lerp(TB.y - 120, T.JAR[1] - 70, v) - 160 * Math.sin(Math.PI * v);
        glow(g2, x, y, 26, [1, 0.8, 0.4], 0.9); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 7, 0, TAU); g2.fill(); } }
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
function worldText(g, cam, x, y, txt, col, size, a = 1) {
  if (a <= 0) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.globalAlpha = a; shadowText(g, true); textRow(g, [[txt, col]], clamp(sx, 120, 960), sy, size * Math.min(cam[2], 1.8)); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 200, 890), sy, label, t0, t, zt, gold); };
  block(g, t, 0.3, 3.6, [[['PAYDAY. ', WHITE], ['$2,000.', GOLD]]], 330, 96, 0);
  if (id === 'open' && st) { const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 220, 860), y, 'BANK $2,000', 1.6, t, zt, false); }
  block(g, t, 3.9, 6.4, [[['EVERY RECEIPT', WHITE]], [['IN THE ', WHITE], ['DRAWER.', GOLD]]], 300, 88, 104);
  if (id === 'drawer') wtag(430, 1080, 'COFFEE $6', 5.05, false, 6.4);
  counterText(g, t, 6.7, 13.9, 'DAY ', T.dayAt(t));
  if (id === 'month') {
    for (const [i, label] of T.PRICES) { const r = T.RECEIPTS[i]; if (t >= r + 0.1 && t < r + 1.05) wtag(420, 1085, label, r + 0.1, false); }
    if (st) { const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 220, 860), y, 'BANK ' + money(T.bankAt(t)), 6.7, t, zt, false); }
  }
  if (id === 'empty' && t < T.TURN) { if (st) { const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 220, 860), y, 'BANK $0', 14.1, t, zt, false); } }
  block(g, t, 14.2, 16.9, [[['DAY 30.', WHITE]], [['WHERE DID IT ', WHITE], ['GO?', GOLD]]], 300, 88, 104);
  block(g, t, T.TURN + 0.1, 18.9, [[['TIME TO ', WHITE], ['LOOK.', GOLD]]], 330, 100, 0);
  block(g, t, 19.1, 22.6, [[['SORT EVERY', WHITE]], [['RECEIPT.', GOLD]]], 300, 92, 104);
  if (id === 'sort') for (let i = 0; i < 3; i++) { const S = T.STACKS[i], a = T.stackAmt(i, t); if (a > 0) worldText(g, cam, S.x, T.TABLE.y - 26 - 230 * shownAmt(i, t) / 900 - 34, money(a), i === 2 && t >= T.LEAK ? '#ff7a6a' : GOLD, 26); }
  block(g, t, 22.8, 25.9, [[['THE ', WHITE], ['LEAK:', GOLD]], [['$900 ON ORDERS.', WHITE]]], 300, 88, 104);
  counterText(g, t, 26.1, 32.1, 'MONTH ', Math.max(1, T.monthAt(t)));
  if (id === 'months') { wtag(T.STACKS[2].x, T.TABLE.y - 170, 'ORDERS $400', 26.5, false); wtag(720, T.TABLE.y - 330, '+$500 A MONTH', 26.9, true); }
  if (id === 'months' || id === 'end') wtag(T.JAR[0], T.JAR[1] - 150, 'SAVED ' + money(T.savedAt(t)), 26.6, true);
  closing(g, t, T.END, [[['SEE IT.', WHITE]], [['KEEP ', WHITE], ['IT.', GOLD]]], 310, 100, 112);
}
