// "Four Envelopes": one kitchen at night, two roommates at the ends of one table under a pendant lamp. Left: one cash
// pile and, on the floor, the things it turns into. Right: a wooden holder with four envelopes. Timing in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, reflection, bulbGlass, bulbE, dust, sparks, block, tag, tagPos, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -400, X1 = 1500, TOP = 700, TB = T.TABLE;
let SKY;
export function init() { initPost(); SKY = makeSkyline(900, 47); }
const coldL = t => ss(T.BROKE - 0.4, T.BROKE + 0.6, t);

// ---------- props ----------
function bill(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#6a9a58'; g.fillRect(-22, -10, 44, 20); g.strokeStyle = '#d6ecc0'; g.lineWidth = 1.5; g.strokeRect(-19, -7, 38, 14);
  g.fillStyle = '#d6ecc0'; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); g.restore(); }
function bundle(g, x, y, s = 1) { for (let k = 0; k < 4; k++) bill(g, x + (k % 2) * 2, y - k * 4, s); g.fillStyle = '#e8d8a0'; g.fillRect(x - 5, y - 18, 10, 20); }
function pile(g, t) {                                                 // left cash pile, height by what is left
  const m = T.pileAt(t); if (m <= 0) return; const n = Math.max(1, Math.round(12 * m / 2000));
  for (let k = 0; k < n; k++) bill(g, T.PILE[0] + (hash(k) - 0.5) * 30, TB.y - 6 - k * 4.2, 1.1, (hash(k + 5) - 0.5) * 0.5);
}
function envelope(g, x, y, w, h, fat, gold) {
  g.fillStyle = gold ? '#f0c060' : '#e6dcc6'; g.fillRect(x - w / 2, y - h, w, h);
  g.strokeStyle = gold ? '#8a6420' : '#9a8a70'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x, y - h + h * 0.42); g.lineTo(x + w / 2, y - h); g.stroke();
  if (fat > 0) { g.fillStyle = '#6a9a58'; g.fillRect(x - w / 2 + 4, y - h - 6 * fat, w - 8, 6 * fat); }
}
function holder(g, t) {
  const [x, y] = T.HOLDER;
  T.ENVS.forEach(([name, amt], k) => {
    const ex = x - 36 + k * 24; let fat = t >= T.FILL[k] + 0.3 ? 1 : 0, h = 66;
    if (name === 'FOOD') fat *= T.foodAt(t) / 500;
    if (name === 'RENT' && t >= T.HAND) return;
    if (name === 'SAVE') { const s = T.savedAt(t); fat = s > 0 ? 1 + 2.2 * (s - 200) / 2200 : 0; h = 66 + 30 * (s - 200) / 2200 * (s > 0); }
    envelope(g, ex, y - 8, 30, h, fat, name === 'SAVE' && fat > 0);
  });
  g.fillStyle = '#6a4a30'; g.fillRect(x - 58, y - 30, 116, 30); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(x - 58, y - 30, 116, 3);
}
function notice(g, x, y, gold) {
  g.fillStyle = gold ? '#f0c060' : '#e8e0d0'; g.fillRect(x - 30, y - 20, 60, 20);
  g.fillStyle = gold ? '#8a6420' : '#c8302a'; g.fillRect(x - 30, y - 20, 60, 7);
}
function notices(g, t) {
  if (t < T.RENT - 0.5) return;
  for (const [x, right] of [[370, false], [720, true]]) { const u = clamp((t - T.RENT + 0.5) / 0.5), y = lerp(TB.y - 500, TB.y, u * u);
    notice(g, x, y, right && t >= T.PAID); }
  if (t >= T.HAND && t < T.PAID) { const u = (t - T.HAND) / (T.PAID - T.HAND), e = ss(0, 1, u);   // RENT envelope onto the right notice
    envelope(g, lerp(T.HOLDER[0] - 36, 720, e), lerp(T.HOLDER[1] - 8, TB.y - 20, e) - 80 * 4 * u * (1 - u), 30, 66, 1, false); }
}
const STUFF = [[0, 'box'], [1, 'bag'], [2, 'box'], [3, 'bag'], [4, 'box'], [5, 'bag'], [6, 'bag'], [7, 'box']];
function stuffAt(k) { return [110 + (k % 3) * 44, F - Math.floor(k / 3) * 46]; }
function stuff(g, t) {                                                // purchases pile up on the floor by the left chair
  const all = [...STUFF, ...Array.from({ length: 6 }, (_, j) => [8 + j, j % 2 ? 'bag' : 'box'])];
  all.forEach(([k, kind]) => {
    const t0 = k < 8 ? T.spendT(k) + 0.35 : T.YEAR[0] + 0.5 + (k - 8) * 1.1; if (t < t0) return;
    const [x, y] = stuffAt(k), u = clamp((t - t0) / 0.3), s = eob(u);
    g.save(); g.translate(x, y); g.scale(s, s);
    if (kind === 'box') { g.fillStyle = '#9a7048'; g.fillRect(-20, -44, 40, 44); g.fillStyle = '#c8a070'; g.fillRect(-4, -44, 8, 44); }
    else { g.fillStyle = '#c8bfa8'; g.fillRect(-17, -40, 34, 40); g.strokeStyle = '#6a5a48'; g.lineWidth = 2; g.beginPath(); g.arc(0, -40, 8, Math.PI, 0); g.stroke(); }
    g.restore();
  });
}
function flyingBills(g, t) {
  const arc = (x0, y0, x1, y1, t0, dur, n) => { for (let j = 0; j < n; j++) { const u = (t - t0 - j * 0.05) / dur; if (u < 0 || u >= 1) continue; const e = ss(0, 1, u);
    bill(g, lerp(x0, x1, e), lerp(y0, y1, e) - 90 * 4 * u * (1 - u), 0.9, u * 4 + j); } };
  arc(T.LX + 40, TB.y - 60, T.PILE[0], TB.y - 20, T.TOSS - 0.1, 0.35, 4);
  T.FILL.forEach((f, k) => arc(T.RX - 60, TB.y - 60, T.HOLDER[0] - 36 + k * 24, TB.y - 80, f - 0.25, 0.35, 3));
  T.SPENDS.forEach((s, k) => { const [x, y] = stuffAt(k); arc(T.PILE[0], TB.y - 20, x, y - 30, T.spendT(k) - 0.1, 0.4, 3); });
}
function payDrop(g, t) {                                              // PAY $2,000 falls in front of each at the start
  if (t < T.PAY - 0.5 || t > T.TOSS + 0.1) return;
  const u = clamp((t - T.PAY + 0.5) / 0.5), y = lerp(TB.y - 400, TB.y - 2, u * u);
  if (t < T.TOSS - 0.1) bundle(g, 350, y, 1.1);
  if (t < T.FILL[0] - 0.2) bundle(g, 730, y, 1.1);
}
function chair(g, x, face) {
  g.fillStyle = '#3a2a1e'; g.fillRect(x - 34, F - 66, 68, 10);
  g.fillRect(x - 30, F - 56, 8, 56); g.fillRect(x + 22, F - 56, 8, 56);
  const bx = x - face * 34; g.fillRect(bx - 4, F - 190, 8, 134); g.fillRect(bx - 6, F - 190, 12, 10);
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -900, X1 - X0, TOP + 900);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#30282a'); bw.addColorStop(1, '#3e3230'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 70) g.fillRect(x, TOP, 30, F - TOP);
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 22, X1 - X0, 22); g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 26, X1 - X0, 26);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#46362a'); fl.addColorStop(1, '#14100c'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 500; y += 22 + k * 7, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  // window on the city, centre back
  const wx = 400, wy = 860, ww = 280, wh = 240; g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, wh + 24);
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(SKY, wx - 300, wy + wh - 200, 900, 260); g.restore();
  glass(g, wx, wy, ww, wh); g.fillStyle = '#17110f'; g.fillRect(wx + ww / 2 - 4, wy, 8, wh); g.fillStyle = '#2b2522'; g.fillRect(wx - 18, wy + wh + 10, ww + 36, 10);
  // wall calendar left, shelf right
  g.fillStyle = '#e8e2d4'; g.fillRect(140, 930, 90, 100); g.fillStyle = '#c8302a'; g.fillRect(140, 930, 90, 22);
  g.fillStyle = 'rgba(0,0,0,0.3)'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g.fillRect(148 + c * 16, 960 + r * 17, 10, 10);
  g.fillStyle = '#5a4030'; g.fillRect(820, 1010, 180, 10); g.fillStyle = '#7a8a6a'; g.fillRect(840, 970, 26, 40); g.fillStyle = '#a06a4a'; g.fillRect(880, 980, 40, 30); g.fillStyle = '#d8c8a0'; g.fillRect(930, 960, 20, 50);
  chair(g, T.LX, 1); chair(g, T.RX, -1);
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(T.LAMP_X, TOP); g.lineTo(T.LAMP_X, 800); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(T.LAMP_X - 44, 836); g.lineTo(T.LAMP_X + 44, 836); g.lineTo(T.LAMP_X + 20, 798); g.lineTo(T.LAMP_X - 20, 798); g.fill(); bulbGlass(g, T.LAMP_X, 842, 1);
}
function table(g) {
  g.fillStyle = '#5a3e2a'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 16); g.fillStyle = 'rgba(255,220,180,0.2)'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 3);
  g.fillStyle = '#2e2018'; g.fillRect(TB.x0 + 40, TB.y + 16, 12, F - TB.y - 16); g.fillRect(TB.x1 - 52, TB.y + 16, 12, F - TB.y - 16);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(TB.x0 + 40, TB.y + 16, TB.x1 - TB.x0 - 80, 8);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], c = coldL(t), s = T.savedAt(t);
  pts.push({ x: T.LAMP_X, y: 960, r: 650, c: [1, 0.78, 0.52], I: 0.75 });
  pts.push({ x: 150, y: 1150, r: 560, c: [0.45, 0.55, 1], I: 0.08 + 0.4 * c });
  if (s > 0) pts.push({ x: T.HOLDER[0] + 40, y: TB.y - 60, r: 420, c: [1, 0.76, 0.4], I: 0.15 + 0.4 * s / 2400 });
  return { pts, rects: [] };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), sl = charAt(T.LEFT, t), sr = charAt(T.RIGHT, t), L = lights(t), c = coldL(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.44, 0.36, c), lerp(0.41, 0.38, c), lerp(0.5, 0.55, c)],
    world: g2 => world(g2, t),
    items: [
      { y: 1, d: g2 => { stuff(g2, t); } },
      { y: 2, d: g2 => { if (sl) figure(g2, sl, L, { cap: true }); if (sr) figure(g2, sr, L, { cap: true }); } },
      { y: 3, d: g2 => { table(g2); pile(g2, t); holder(g2, t); payDrop(g2, t); notices(g2, t); flyingBills(g2, t);
        if (sl && T.LEFT.segs[2].t0 <= t) { const p = sl.s.pose; if (p && p.faF === 138) { const [hx, hy] = sl.J.hF; g2.fillStyle = '#111'; rr(g2, hx - 6, hy - 22, 14, 26, 3); g2.fill(); } } } },
    ],
    emissive: g2 => {
      bulbE(g2, T.LAMP_X, 842, 0.9, 1); reflection(g2, T.LAMP_X, 0.35, [1, 0.8, 0.55], 140, t, F + 6);
      const cone = g2.createLinearGradient(0, 842, 0, 1420); cone.addColorStop(0, 'rgba(255,205,140,0.15)'); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMP_X - 40, 842); g2.lineTo(T.LAMP_X + 40, 842); g2.lineTo(T.LAMP_X + 330, 1420); g2.lineTo(T.LAMP_X - 330, 1420); g2.fill();
      if (sl) { const p = sl.s.pose; if (p && p.faF === 138) { const [hx, hy] = sl.J.hF; glow(g2, hx, hy - 10, 50, [0.5, 0.7, 1], 0.5); } }
      T.FILL.forEach((f, k) => { if (t >= f + 0.2 && t < f + 1.0) glow(g2, T.HOLDER[0] - 36 + k * 24, TB.y - 60, 60, [1, 0.8, 0.45], 0.6 * (1 - ss(f + 0.2, f + 1.0, t))); });
      const s = T.savedAt(t); if (s > 0) glow(g2, T.HOLDER[0] + 36, TB.y - 60, 90 + 40 * s / 2400, [1, 0.78, 0.42], 0.3 + 0.4 * s / 2400);
      if (t >= T.RENT && t < T.YEAR[0]) glow(g2, 370, TB.y - 10, 90, [1, 0.25, 0.2], 0.45 * ss(T.RENT, T.RENT + 0.4, t));
      if (t >= T.RENT && t < T.PAID) glow(g2, 720, TB.y - 10, 90, [1, 0.25, 0.2], 0.45 * ss(T.RENT, T.RENT + 0.4, t));
      if (t >= T.PAID && t < T.YEAR[0]) { glow(g2, 720, TB.y - 10, 120, [1, 0.8, 0.4], 0.4 + 0.5 * (1 - ss(T.PAID, T.PAID + 1, t))); sparks(g2, 720, TB.y - 12, T.PAID, t, [1, 0.85, 0.5], 20, 0.9); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, sl, sr),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, sl, sr) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 170, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const over = (st, label, t0, gold, dy = 0) => { if (!st || t < t0) return; const [x, y] = tagPos(st.J, cam); put(x, y - dy, label, t0, gold); };
  if (id === 'open') {
    block(g, t, 0.3, 3.5, [[['SAME JOB.', WHITE]], [['SAME ', WHITE], ['PAY.', GOLD]]], 300, 96, 108);
    over(sl, 'PAY $2,000', T.PAY + 0.3, false); over(sr, 'PAY $2,000', T.PAY + 0.3, false);
  }
  if (id === 'split') {
    block(g, t, 3.7, T.DAYS[0], [[['ONE PILE, OR', WHITE]], [['FOUR ', WHITE], ['ENVELOPES?', GOLD]]], 300, 88, 104);
    wtag(T.PILE[0] - 30, TB.y - 110, 'ONE PILE $2,000', T.TOSS + 0.3, false);
    T.ENVS.forEach(([name, amt], k) => wtag(T.HOLDER[0] + 150, TB.y - 330 + k * 56, `${name} $${amt}`, T.FILL[k] + 0.2, name === 'SAVE'));
  }
  if (id === 'days') {
    counter(g, t, [['DAY ', WHITE], [String(T.dayAt(t)), GOLD]], T.DAYS[0] + 0.05, T.RENT - 0.35);
    T.SPENDS.forEach(([name, a], k) => { const t0 = T.spendT(k); wtag(230, F - 330 - (k % 2) * 62, `${name} -$${a}`, t0, false, t0 + 0.7); });
    wtag(T.PILE[0] + 20, TB.y - 75, 'LEFT ' + T.money(T.pileAt(t)), T.DAYS[0] + 0.2, false);
    wtag(T.HOLDER[0] + 40, TB.y - 150, 'FOOD ' + T.money(T.foodAt(t)), T.DAYS[0] + 0.2, false);
    wtag(T.HOLDER[0] + 80, TB.y - 220, 'SAVE $200', T.DAYS[0] + 0.2, true);
  }
  if (id === 'rent') {
    block(g, t, T.RENT - 0.2, T.YEAR[0], [[['DAY 30: ', WHITE], ['RENT.', GOLD]]], 330, 104, 0);
    wtag(370, TB.y - 80, t < T.BROKE ? 'RENT $900' : 'LEFT $0', T.RENT + 0.2, false);
    wtag(720, TB.y - 80, t < T.PAID ? 'RENT $900' : 'PAID', T.RENT + 0.2, t >= T.PAID);
  }
  if (id === 'year') {
    counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.YEAR[0] + 0.05, T.END - 0.05);
    over(sl, 'CARD DEBT ' + T.money(T.debtAt(t)), T.YEAR[0] + 0.2, false, 10);
    over(sr, 'SAVED ' + T.money(T.savedAt(t)), T.YEAR[0] + 0.2, true, 10);
  }
  if (id === 'end') {
    block(g, t, T.END + 0.1, T.CLOSE - 0.1, [[['SAME PAY.', WHITE]], [['DIFFERENT ', WHITE], ['YEAR.', GOLD]]], 300, 92, 106);
    over(sl, 'DEBT $3,600', T.END + 0.3, false, 10); over(sr, 'SAVED $2,400', T.END + 0.3, true, 10);
    closing(g, t, T.CLOSE, [[['SPLIT', GOLD], [' IT', WHITE]], [['BEFORE YOU SPEND IT.', WHITE]]], 310, 88, 104);
  }
}
