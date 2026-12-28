// "Budget Before the Party": one living room at night. Door on the left, a party table in the middle (cloth, pizza, cake,
// drinks), string lights and a HAPPY BIRTHDAY banner, a window on the right. Year 1 the card's receipt grows across the
// floor; year 2 a glass PARTY jar holds the budget and every purchase visibly takes from it. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, dust, sparks, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1800, F = T.FEET, RED = '#ff5a5a', TB = T.TABLE;
const P1 = { pizza: 440, cake: 530, drinks: 610, round: 685, balloons: 715, speaker: 985 };
const P2 = { pizza: 485, cake: 565, drinks: 640, playlist: 695, cards: 600 };
const LCOL = [[1, 0.45, 0.4], [1, 0.8, 0.35], [0.45, 0.8, 1], [0.6, 1, 0.5], [1, 0.55, 0.9]];
let SKY;
export function init() { initPost(); SKY = makeSkyline(1400, 52); }
const had1 = (k, t) => { const b = T.BUY1.find(b => b.k === k); return b ? ss(b.t - 0.05, b.t + 0.2, t) : 0; };
const had2 = (k, t) => { const b = T.BUY2.find(b => b.k === k); return b ? ss(b.t - 0.05, b.t + 0.2, t) : 0; };
const partyLv = t => (T.morning(t) ? 0 : !T.year2(t) ? 0.55 + 0.45 * T.BUY1.filter(b => t >= b.t).length / 6 : t < T.ARRIVE2 ? 0.6 : 0.9);
const lightOn = t => (T.morning(t) ? 0 : 1);

// ---------- props ----------
function pizza(g, x, y, mess) {
  g.save(); g.translate(x, y);
  g.fillStyle = '#b88a52'; g.save(); g.translate(-40, -12); g.rotate(-1.15 + (mess ? 0.5 : 0)); g.fillRect(0, -2, 80, 6); g.restore();   // open lid
  g.fillStyle = '#c49a5a'; g.fillRect(-42, -12, 84, 12); g.fillStyle = '#a07844'; g.fillRect(-42, -12, 84, 3);
  if (!mess) { g.fillStyle = '#e8a040'; g.beginPath(); g.ellipse(0, -14, 34, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#b8402a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-24 + k * 12, -14 + (k % 2) * 2, 2.6, 0, TAU); g.fill(); } }
  g.restore();
}
function cake(g, x, y, tiers, t, lit) {
  g.save(); g.translate(x, y); let top = 0;
  const T2 = tiers === 2 ? [[66, 30], [44, 26]] : [[52, 30]];
  for (const [w, h] of T2) { g.fillStyle = '#f2e6d8'; g.fillRect(-w / 2, top - h, w, h); g.fillStyle = '#e07a9a'; g.fillRect(-w / 2, top - h, w, 6); g.fillStyle = '#e07a9a'; for (let k = 0; k < w / 10; k++) { g.beginPath(); g.arc(-w / 2 + 5 + k * 10, top - h + 6, 3, 0, Math.PI); g.fill(); } top -= h; }
  if (lit !== null) for (let k = 0; k < 3; k++) { const cx = -12 + k * 12; g.fillStyle = '#9ad0ff'; g.fillRect(cx - 1.5, top - 14, 3, 14);
    if (lit) { g.fillStyle = '#ffd27a'; g.beginPath(); g.ellipse(cx, top - 19, 2.6, 5 * (1 + 0.1 * Math.sin(t * 15 + k)), 0, 0, TAU); g.fill(); } }
  g.restore(); return top;
}
function bottle(g, x, y, col, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; rr(g, -6, -34, 12, 34, 3); g.fill(); g.fillRect(-2.5, -46, 5, 13);
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-4, -30, 2, 24); g.fillStyle = '#e8dcc0'; g.fillRect(-6, -22, 12, 8); g.restore();
}
function glassCup(g, x, y) { g.fillStyle = 'rgba(210,225,235,0.35)'; g.beginPath(); g.moveTo(x - 6, y - 18); g.lineTo(x + 6, y - 18); g.lineTo(x + 4, y); g.lineTo(x - 4, y); g.fill(); g.fillStyle = '#e0a040'; g.fillRect(x - 4.5, y - 12, 9, 10); }
function speaker(g, x, t, lv) {
  g.fillStyle = '#18181c'; rr(g, x - 40, F - 130, 80, 130, 6); g.fill(); g.fillStyle = '#2a2a30';
  const p = 1 + 0.06 * lv * Math.max(0, Math.sin(t * 16));
  g.beginPath(); g.arc(x, F - 92, 20 * p, 0, TAU); g.fill(); g.beginPath(); g.arc(x, F - 40, 26 * p, 0, TAU); g.fill();
  g.fillStyle = '#0c0c0e'; g.beginPath(); g.arc(x, F - 92, 8, 0, TAU); g.fill(); g.beginPath(); g.arc(x, F - 40, 10, 0, TAU); g.fill();
}
function balloons(g, x, y, t, droop) {
  const C = ['#e0505a', '#f2b640', '#5aa0e8', '#9a6ad8'];
  for (let k = 0; k < 4; k++) { const bx = x - 30 + k * 22 + 6 * Math.sin(t * 1.3 + k), by = y - 200 + (k % 2) * 30 + droop * (160 + k * 20) + 4 * Math.sin(t * 1.7 + k);
    g.strokeStyle = 'rgba(230,220,200,0.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + bx) / 2 + 8, (y + by) / 2, bx, by + 26); g.stroke();
    g.fillStyle = C[k]; g.beginPath(); g.ellipse(bx, by, 20, 25, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(bx - 7, by - 9, 4, 7, -0.4, 0, TAU); g.fill(); }
}
function jar(g, x, yb, fill) {
  g.fillStyle = 'rgba(200,220,230,0.24)'; rr(g, x - 26, yb - 76, 52, 76, 8); g.fill();
  if (fill > 0) { g.fillStyle = '#d4a23e'; g.fillRect(x - 21, yb - 5 - 62 * fill, 42, 62 * fill); g.fillStyle = '#f0c868'; g.fillRect(x - 21, yb - 5 - 62 * fill, 42, 3); }
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x - 19, yb - 68, 4, 56); g.fillStyle = '#4a3a2c'; g.fillRect(x - 28, yb - 86, 56, 11);
  g.fillStyle = '#ece6da'; g.fillRect(x - 22, yb - 52, 44, 18); g.fillStyle = '#3a2a1c'; g.font = '800 12px IT'; g.textAlign = 'center'; g.fillText('PARTY', x, yb - 39);
}
function envelope(g, x, y, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#ece6da'; g.fillRect(-26, -16, 52, 32); g.strokeStyle = '#c43a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, -16); g.lineTo(0, 3); g.lineTo(26, -16); g.stroke(); g.restore(); }
function cards(g, x, y) { for (let k = 0; k < 4; k++) { g.save(); g.translate(x - 18 + k * 12, y - 2); g.rotate(-0.3 + k * 0.2); g.fillStyle = '#f4f0e6'; g.fillRect(-7, -20, 14, 20); g.fillStyle = k % 2 ? '#c4303a' : '#1a1a1e'; g.fillRect(-2.5, -13, 5, 5); g.restore(); } }
function phoneFlat(g, x, y, t) { g.fillStyle = '#121216'; rr(g, x - 13, y - 6, 26, 6, 2); g.fill(); g.fillStyle = '#ffd27a'; g.font = '800 14px IT'; g.textAlign = 'center'; for (let k = 0; k < 2; k++) { const u = (t * 0.7 + k * 0.5) % 1; g.globalAlpha = 1 - u; g.fillText('♪', x + 6 + 10 * u, y - 14 - 40 * u); } g.globalAlpha = 1; }

// receipt from the card: down from his hand to the floor, then left along the floor
function receipt(g, t, st) {
  if (T.year2(t)) return; let len = 0; for (const b of T.BUY1) len += b.cost * ss(b.t, b.t + 0.6, t); len = 1000 * len / 750; if (len <= 0) return;
  const mo = T.morning(t), hx = mo ? 330 : st ? st.J.hF[0] : 330, hy = mo ? F - 4 : st ? st.J.hF[1] : 1200;
  const pts = []; const drop = F - 3 - hy; let rem = len;
  if (!mo) { const d = Math.min(rem, drop); pts.push([hx, hy], [hx + 4, hy + d]); rem -= d; } else pts.push([hx, F - 3]);
  for (let k = 0; rem > 0; k++) { const s = Math.min(rem, 20); const [px] = pts[pts.length - 1]; pts.push([px - s * 0.8, F - 3 - (k % 2 ? 0 : 10)]); rem -= s; }
  g.strokeStyle = '#ece6da'; g.lineWidth = 15; g.lineJoin = 'round'; g.lineCap = 'butt'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); g.stroke();
  g.strokeStyle = 'rgba(196,58,58,0.7)'; g.lineWidth = 2; g.setLineDash([6, 10]); g.stroke(); g.setLineDash([]);
}

// ---------- set ----------
function world(g, t, st) {
  const mo = T.morning(t), [wx, wy, ww, wh] = T.WIN;
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, mo ? '#4a5a88' : '#1d2556'); sk.addColorStop(1, mo ? '#9a8aa0' : '#5d4a78'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.drawImage(SKY, wx - 300, wy + wh - 150, 1000, 314);
  g.fillStyle = '#4a3a33'; g.fillRect(X0, -1200, wx - X0, 2640); g.fillRect(wx + ww, -1200, X1 - wx - ww, 2640); g.fillRect(wx, -1200, ww, wy + 1200); g.fillRect(wx, wy + wh, ww, F - wy - wh);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 46) g.fillRect(x, 200, 20, F - 200);
  g.fillStyle = '#35271f'; g.fillRect(X0, 1250, X1 - X0, F - 1250); g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(X0, 1250, X1 - X0, 4);
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, 12); g.fillRect(wx - 12, wy + wh, ww + 24, 14); g.fillRect(wx - 12, wy, 12, wh); g.fillRect(wx + ww, wy, 12, wh); g.fillRect(wx + ww / 2 - 4, wy, 8, wh);
  glass(g, wx, wy, ww, wh);
  g.fillStyle = '#2c201a'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(255,220,180,0.05)'; for (let y = F + 30; y < F + 600; y += 46) g.fillRect(X0, y, X1 - X0, 2);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X0, F - 10, X1 - X0, 10);
  // door
  const d = T.DOOR; g.fillStyle = '#17110f'; g.fillRect(d - 72, 1100, 144, F - 1100); g.fillStyle = '#5a3524'; g.fillRect(d - 62, 1110, 124, F - 1110);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 48, 1130, 96, 120); g.fillRect(d - 48, 1270, 96, 140); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 46, 1280, 6, 0, TAU); g.fill();
  // banner (pennants with letters)
  const txt = 'HAPPY BIRTHDAY', n = txt.length;
  g.strokeStyle = '#1a1410'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, x = lerp(140, 980, u), y = 770 + 40 * 4 * u * (1 - u); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let k = 0; k < n; k++) { if (txt[k] === ' ') continue; const u = (k + 0.5) / n, x = lerp(140, 980, u), y = 770 + 40 * 4 * u * (1 - u);
    g.fillStyle = ['#c4404a', '#d8a040', '#4a80c4', '#6aa060'][k % 4]; g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 24, y); g.lineTo(x, y + 52); g.fill();
    g.fillStyle = '#fff6e8'; g.font = '800 22px IT'; g.textAlign = 'center'; g.fillText(txt[k], x, y + 26); }
  // string lights wire
  g.strokeStyle = '#141010'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, x = lerp(20, 1100, u), y = 900 + 70 * 4 * u * (1 - u); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  // rug
  g.fillStyle = '#5a2a2a'; g.beginPath(); g.ellipse(560, F + 8, 260, 22, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(230,180,120,0.25)'; g.lineWidth = 3; g.beginPath(); g.ellipse(560, F + 8, 240, 17, 0, 0, TAU); g.stroke();
  // table
  g.fillStyle = '#4a3020'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 12); g.fillStyle = '#33221a'; g.fillRect(TB.x0 + 14, TB.y + 12, 10, F - TB.y - 12); g.fillRect(TB.x1 - 24, TB.y + 12, 10, F - TB.y - 12);
  g.fillStyle = '#e8e0d0'; g.beginPath(); g.moveTo(TB.x0 - 10, TB.y); g.lineTo(TB.x1 + 10, TB.y); g.lineTo(TB.x1 + 14, TB.y + 56); g.lineTo(TB.x0 - 14, TB.y + 56); g.fill();
  g.fillStyle = 'rgba(196,64,74,0.55)'; for (let x = TB.x0; x < TB.x1; x += 40) g.fillRect(x, TB.y + 2, 20, 54);
  props(g, t, mo);
}
function props(g, t, mo) {
  const y = TB.y;
  if (!T.year2(t)) {
    if (had1('balloons', t)) { g.save(); g.globalAlpha = had1('balloons', t); balloons(g, P1.balloons, y + 4, t, mo ? 1 : 0); g.restore(); }
    if (had1('pizza', t)) pizza(g, P1.pizza, y, mo);
    if (had1('cake', t)) cake(g, P1.cake, y, 2, t, mo ? null : true);
    if (had1('drinks', t)) for (let k = 0; k < 5; k++) bottle(g, P1.drinks - 20 + k * 11, y, ['#2a5a3a', '#5a2a2a', '#2a5a3a', '#3a3a5a', '#5a2a2a'][k], mo && k % 2 ? 1.45 : 0);
    if (had1('round', t)) for (let k = 0; k < 6; k++) glassCup(g, P1.round - 25 + k * 10, y);
    if (had1('speaker', t)) speaker(g, P1.speaker, t, mo ? 0 : 1);
  } else {
    if (had2('pizza', t)) pizza(g, P2.pizza, y, mo);
    if (had2('cake', t)) cake(g, P2.cake, y, 1, t, mo ? null : true);
    if (had2('drinks', t)) for (let k = 0; k < 3; k++) bottle(g, P2.drinks - 12 + k * 12, y, ['#2a5a3a', '#5a2a2a', '#3a3a5a'][k]);
    if (had2('playlist', t)) phoneFlat(g, P2.playlist, y, mo ? 0 : t);
    if (t >= T.CARDS) cards(g, P2.cards, y + 30);
    jar(g, T.JAR[0], y, T.jarAt(t) / T.BUDGET);
  }
}

// ---------- lights ----------
const LX = Array.from({ length: 16 }, (_, k) => { const u = (k + 0.5) / 16; return [lerp(20, 1100, u), 900 + 70 * 4 * u * (1 - u) + 10]; });
function lights(t) {
  const pts = [], rects = [], mo = T.morning(t), lv = partyLv(t), [wx, wy, ww, wh] = T.WIN;
  rects.push({ x0: wx, y0: wy, x1: wx + ww, y1: wy + wh, c: [0.7, 0.75, 1], I: mo ? 0.9 : 0.4 });
  pts.push({ x: wx + ww / 2, y: wy + wh, r: mo ? 900 : 400, c: [0.6, 0.7, 1], I: mo ? 0.55 : 0.16 });
  if (!mo) { pts.push({ x: 560, y: 1050, r: 1000, c: [1, 0.78, 0.52], I: 0.62 });
    LX.forEach(([x, y], k) => { if (k % 3) return; const c = LCOL[k % 5]; pts.push({ x, y, r: 220, c, I: 0.22 * lv }); }); }
  if (T.year2(t) && T.jarAt(t) > 0) pts.push({ x: T.JAR[0], y: T.JAR[1] - 40, r: 260, c: [1, 0.75, 0.4], I: 0.45 });
  if (t >= T.ENV[0] && t < T.Y2) pts.push({ x: 200, y: F - 20, r: 200, c: [1, 0.3, 0.25], I: 0.3 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), gs = T.GUESTS.map(c => charAt(c, t)), L = lights(t);
  frame(g, t, T.FPS, {
    cam, L, amb: T.morning(t) ? [0.42, 0.46, 0.6] : [0.44, 0.39, 0.5],
    world: g2 => world(g2, t, st),
    items: [
      { y: 1438, d: g2 => receipt(g2, t, st) },
      ...gs.map((s, i) => ({ y: 1439 + i * 0.1, d: g2 => { if (s) figure(g2, s, L, {}); } })),
      { y: 1441, d: g2 => { if (!st) return; figure(g2, st, L, { cap: true });
        if (!T.year2(t) && !T.morning(t)) { const [x, y] = st.J.hF; g2.fillStyle = '#3a6ad8'; rr(g2, x - 9, y - 6, 18, 12, 2); g2.fill(); g2.fillStyle = '#e8c060'; g2.fillRect(x - 6, y - 3, 4, 3); }
        if (t >= T.PICK && t < T.Y2) envelope(g2, st.J.hF[0] - 6, st.J.hF[1] - 10, -0.2); } },
      { y: 1442, d: g2 => { if (t >= T.ENV[0] && t < T.PICK) { const u = ss(T.ENV[0], T.ENV[1], t); envelope(g2, lerp(T.DOOR - 30, T.DOOR + 100, u), F - 6, 0); } } },
    ],
    emissive: g2 => {
      const lo = lightOn(t), lv = partyLv(t);
      if (lo) LX.forEach(([x, y], k) => { const c = LCOL[k % 5], fl = 0.75 + 0.25 * Math.sin(t * (2 + 6 * lv) + k * 1.7); glow(g2, x, y, 34, c, 0.55 * lv * fl); g2.fillStyle = rgba(c.map(v => lerp(v, 1, 0.5)), 0.9); g2.beginPath(); g2.ellipse(x, y, 4, 6, 0, 0, TAU); g2.fill(); });
      else LX.forEach(([x, y]) => { g2.fillStyle = 'rgba(120,120,130,0.25)'; g2.beginPath(); g2.ellipse(x, y, 4, 6, 0, 0, TAU); g2.fill(); });
      // purchase pops: year 1 red, year 2 gold
      for (const b of T.BUY1) { if (t < b.t || t > b.t + 0.8 || T.year2(t)) continue; const x = P1[b.k], y = b.k === 'balloons' ? 1120 : b.k === 'speaker' ? F - 70 : TB.y - 20; glow(g2, x, y, 90, [1, 0.35, 0.3], 0.6 * (1 - (t - b.t) / 0.8)); sparks(g2, x, y, b.t, t, [1, 0.45, 0.35], 10, 0.6); }
      for (const b of T.BUY2) { if (t < b.t || t > b.t + 0.8) continue; const x = P2[b.k], y = TB.y - 20; glow(g2, x, y, 90, [1, 0.78, 0.4], 0.6 * (1 - (t - b.t) / 0.8)); sparks(g2, x, y, b.t, t, [1, 0.85, 0.5], 10, 0.6); }
      // coins: into the jar at the turn, out of the jar for each year-2 purchase
      if (t >= T.TURN - 0.1 && t < T.TURN + 1.6) { const u = (t - T.TURN) / 1.6; glow(g2, T.JAR[0], T.JAR[1] - 40, 260, [1, 0.76, 0.4], 0.7 * (1 - u)); sparks(g2, T.JAR[0], T.JAR[1] - 60, T.TURN + 0.6, t, [1, 0.85, 0.5], 20, 1.0); }
      for (let k = 0; k < 6; k++) { const t0 = T.TURN + k * 0.12, u = (t - t0) / 0.4; if (u < 0 || u > 1) continue; const x = lerp(360, T.JAR[0], u), y = lerp(1190, T.JAR[1] - 70, u) - 50 * 4 * u * (1 - u); glow(g2, x, y, 18, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 6, 0, TAU); g2.fill(); }
      for (const b of T.BUY2) { if (!b.cost) continue; const u = (t - b.t) / 0.45; if (u < 0 || u > 1) continue; const x = lerp(T.JAR[0], P2[b.k], u), y = lerp(T.JAR[1] - 80, TB.y - 30, u) - 70 * 4 * u * (1 - u); glow(g2, x, y, 18, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 6, 0, TAU); g2.fill(); }
      if (T.year2(t) && T.jarAt(t) > 0) glow(g2, T.JAR[0], T.JAR[1] - 40, 70, [1, 0.78, 0.4], 0.35 + (t >= T.MORNING2 ? 0.25 : 0));
      if (t >= T.ENV[1] && t < T.Y2) { const [x, y] = t < T.PICK ? [T.DOOR + 100, F - 6] : st ? st.J.hF : [0, 0]; glow(g2, x, y, 60, [1, 0.25, 0.2], 0.5); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st, gs),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function header(g, t, t0, t1, parts, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, st, gs) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const htag = (s, label, t0, gold, tEnd = 99) => { if (!s || t >= tEnd || t < t0) return; const [sx, sy] = tagPos(s.J, cam); put(sx, sy, label, t0, gold); };
  if (id === 'party1') {
    block(g, t, 0.3, T.BUY1[0].t - 0.15, [[['HIS ', WHITE], ['BIRTHDAY.', GOLD]], [['NO BUDGET.', WHITE]]], 300, 88, 104);
    if (t >= T.BUY1[0].t) header(g, t, T.BUY1[0].t, T.MORNING1, [['CARD ', WHITE], [T.money(T.cardAt(t)), RED]]);
    for (const b of T.BUY1) { const x = P1[b.k], y = b.k === 'balloons' ? 1010 : b.k === 'speaker' ? F - 165 : TB.y - 95; wtag(x, y, T.LABEL[b.k] + ' ' + T.money(b.cost), b.t + 0.05, false, b.t + 1.15); }
  }
  if (id === 'morn1') {
    block(g, t, T.MORNING1 + 0.1, 13.5, [[['NEXT ', WHITE], ['MORNING.', GOLD]]], 300, 92, 0);
    block(g, t, 13.6, T.Y2, [[['ONE NIGHT.', WHITE]], [['$750', RED], [' ON THE CARD.', WHITE]]], 290, 88, 104);
    if (t < T.PICK) wtag(T.DOOR + 100, F - 60, 'CARD BILL $750', T.ENV[1], false); else htag(st, 'CARD BILL $750', T.ENV[1], false);
  }
  if (id === 'budget') {
    block(g, t, T.Y2 + 0.1, T.ARRIVE2, [[['NEXT YEAR,', WHITE]], [['BUDGET ', GOLD], ['FIRST.', WHITE]]], 290, 92, 108);
  }
  if (T.year2(t) && t >= T.TURN + 0.3 && id !== 'morn2') wtag(T.JAR[0], T.JAR[1] - 120, 'PARTY ' + T.money(T.jarAt(t)), T.TURN + 0.3, true);
  if (id === 'party2') {
    block(g, t, T.ARRIVE2 + 0.1, T.BUY2[0].t - 0.1, [[['SAME ', WHITE], ['PARTY.', GOLD]]], 300, 96, 0);
    block(g, t, T.BUY2[0].t, T.ASK - 0.1, [[['PAID FROM THE ', WHITE], ['JAR.', GOLD]]], 300, 88, 0);
    for (const b of T.BUY2) wtag(P2[b.k] + (b.k === 'playlist' ? 40 : 0), TB.y - 195, T.LABEL[b.k] + ' ' + T.money(b.cost), b.t + 0.05, true, b.t + 1.15);
    htag(gs[0], 'ANOTHER ROUND? $250', T.ASK, false, T.CARDS);
    wtag(P2.cards, TB.y - 70, 'CARDS $0', T.CARDS + 0.05, true);
    block(g, t, T.CARDS + 0.2, T.MORNING2, [[['SAME ', WHITE], ['FUN.', GOLD]]], 300, 96, 0);
  }
  if (id === 'morn2') {
    block(g, t, T.MORNING2 + 0.1, T.END - 0.05, [[['NEXT MORNING:', WHITE]], [['NO ', WHITE], ['BILL.', GOLD]]], 290, 92, 108);
    wtag(T.JAR[0], T.JAR[1] - 120, 'LEFT $60', T.MORNING2 + 0.4, true);
  }
  closing(g, t, T.END, [[['SET THE ', WHITE], ['BUDGET', GOLD]], [['BEFORE THE PARTY.', WHITE]]], 310, 80, 98);
}
