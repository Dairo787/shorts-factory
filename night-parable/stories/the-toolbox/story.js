// "The Toolbox": a garage at night. A workbench on the left, a pegboard shadow board with six painted tool outlines, a
// pendant lamp, a side door on the right. Each tool he buys fills its outline in gold. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, tagPos, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1800, F = T.FEET, B = T.BENCH, P = T.BOARD;
export function init() { initPost(); }
const money = n => '$' + n.toLocaleString('en-US');

// ---------- tools: each a list of [colour, path builder]; outline = dashed painted silhouette ----------
const SHAPES = [
  [['#e0a030', g => rr(g, -46, -24, 76, 30, 8)], ['#2a2420', g => g.rect(30, -18, 16, 18)], ['#9aa0a8', g => g.rect(46, -11, 30, 4)],
    ['#2a2420', g => { g.moveTo(-26, 4); g.lineTo(-4, 4); g.lineTo(2, 46); g.lineTo(-20, 46); g.closePath(); }], ['#e0a030', g => rr(g, -30, 44, 40, 14, 3)]],   // drill
  [['#b8bec6', g => { g.moveTo(-36, -22); g.lineTo(82, -6); g.lineTo(82, 8); g.lineTo(-36, 24); g.closePath(); }],
    ['#8a4a26', g => { rr(g, -76, -28, 44, 56, 12); }]],                                                                    // hand saw
  [['#8a5a32', g => rr(g, -6, -16, 12, 92, 4)], ['#9aa0a8', g => { g.moveTo(-40, -30); g.lineTo(26, -30); g.lineTo(42, -40); g.lineTo(46, -32); g.lineTo(30, -12); g.lineTo(-40, -12); g.closePath(); }]],   // hammer
  [['#a8aeb6', g => rr(g, -60, -8, 92, 16, 6)], ['#a8aeb6', g => g.arc(44, 0, 22, 0, TAU)], ['#a8aeb6', g => g.arc(-62, 0, 14, 0, TAU)]],   // wrench
  [['#3a8a4a', g => rr(g, -88, -14, 176, 28, 5)], ['#d8f0a0', g => rr(g, -22, -8, 44, 16, 8)]],                              // level
  [['#e8c030', g => g.arc(0, 0, 32, 0, TAU)], ['#2a2420', g => g.arc(0, 0, 12, 0, TAU)], ['#e8c030', g => g.rect(20, 22, 26, 10)]],   // tape
];
function tool(g, k, x, y, s, outline, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (outline === 'gold') { g.lineWidth = 4 / s; g.strokeStyle = GOLD; for (const [, p] of SHAPES[k]) { g.beginPath(); p(g); g.stroke(); } g.restore(); return; }
  if (outline) { g.setLineDash([7, 6]); g.lineWidth = 2.6 / s; g.strokeStyle = 'rgba(255,240,220,0.42)'; for (const [, p] of SHAPES[k]) { g.beginPath(); p(g); g.stroke(); } g.setLineDash([]); g.restore(); return; }
  for (const [c, p] of SHAPES[k]) { g.fillStyle = c; g.beginPath(); p(g); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.18)';
  if (k === 1) { g.fillStyle = '#20180f'; rr(g, -66, -16, 22, 32, 8); g.fill(); g.fillStyle = '#7a8088'; for (let i = 0; i < 14; i++) { const x0 = -34 + i * 8.4; g.beginPath(); g.moveTo(x0, 23.6 - i * 1.1); g.lineTo(x0 + 4, 30 - i * 1.1); g.lineTo(x0 + 8, 22.6 - i * 1.1); g.fill(); } }
  if (k === 3) { g.fillStyle = '#2a2420'; g.fillRect(48, -9, 26, 18); g.beginPath(); g.arc(-62, 0, 6, 0, TAU); g.fill(); }
  if (k === 4) { g.fillStyle = '#4a7a20'; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); }
  if (k === 0) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-40, -20, 60, 4); }
  g.restore();
}
// slot glow and fill state for tool k at time t (1 = on the board)
const fillAt = (k, t) => ss(T.BUY[k] - 0.05, T.BUY[k] + 0.25, t);
const onBoard = (k, t) => fillAt(k, t) > 0 && !(k === 0 && T.holdsDrill(t));

function board(g, t) {
  g.fillStyle = '#1c1612'; g.fillRect(P.x0 - 12, P.y0 - 12, P.x1 - P.x0 + 24, P.y1 - P.y0 + 24);
  g.fillStyle = '#7a6248'; g.fillRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0);
  g.fillStyle = 'rgba(30,20,12,0.55)'; for (let y = P.y0 + 14; y < P.y1; y += 24) for (let x = P.x0 + 14; x < P.x1; x += 24) { g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
  T.TOOLS.forEach((o, k) => {
    tool(g, k, o.x, o.y, 1, k === 0 && T.holdsDrill(t) && fillAt(0, t) > 0 ? 'gold' : true);
    if (onBoard(k, t)) { const u = fillAt(k, t); g.save(); g.translate(o.x, o.y - 26 * (1 - eio(u))); g.globalAlpha = u; tool(g, k, 0, 0, 1, false); g.restore(); }
  });
}
function bench(g, t) {
  g.fillStyle = '#6a4a30'; g.fillRect(B.x0, B.y, B.x1 - B.x0, 18); g.fillStyle = 'rgba(255,230,190,0.22)'; g.fillRect(B.x0, B.y, B.x1 - B.x0, 3);
  g.fillStyle = '#3a281a'; g.fillRect(B.x0 + 14, B.y + 18, 16, F - B.y - 18); g.fillRect(B.x1 - 30, B.y + 18, 16, F - B.y - 18); g.fillRect(B.x0 + 14, 1380, B.x1 - B.x0 - 28, 10);
  // vise
  g.fillStyle = '#4a5260'; g.fillRect(B.x0 + 20, B.y - 26, 40, 26); g.fillRect(B.x0 + 6, B.y - 30, 14, 34);
  // plank being worked (from the work shot on)
  if (t >= 7.3) { g.fillStyle = '#c99a62'; g.fillRect(410, B.y - 16, 170, 16); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(410, B.y - 3, 170, 3);
    for (let i = 0; i < Math.min(6, Math.floor((t - 7.6) / 0.9) + 1); i++) { g.fillStyle = '#3a2818'; g.beginPath(); g.arc(430 + i * 26, B.y - 8, 3, 0, TAU); g.fill(); } }
  // shoe box and drill box on the bench in the choice shot
  if (t < 7.6) {
    const a = 1 - ss(6.9, 7.5, t);
    g.save(); g.globalAlpha = a;
    const sx = T.BOX.shoe; g.fillStyle = '#5a2a3a'; g.fillRect(sx - 62, B.y - 64, 124, 64); g.fillStyle = '#6e3446'; g.fillRect(sx - 66, B.y - 72, 132, 12);
    // sneaker on top
    g.fillStyle = '#f2ede2'; g.beginPath(); g.moveTo(sx - 46, B.y - 72); g.lineTo(sx - 44, B.y - 100); g.lineTo(sx - 14, B.y - 102); g.lineTo(sx + 8, B.y - 88); g.lineTo(sx + 44, B.y - 84); g.lineTo(sx + 48, B.y - 72); g.closePath(); g.fill();
    g.fillStyle = '#d23a4a'; g.beginPath(); g.moveTo(sx - 30, B.y - 80); g.lineTo(sx - 4, B.y - 96); g.lineTo(sx + 14, B.y - 86); g.lineTo(sx - 10, B.y - 80); g.closePath(); g.fill();
    g.fillStyle = '#2a2a2a'; g.fillRect(sx - 47, B.y - 77, 96, 5);
    g.restore();
    const dx = T.BOX.drill; g.fillStyle = '#8a5a1e'; g.fillRect(dx - 62, B.y - 70, 124, 70); g.fillStyle = '#a06a24'; g.fillRect(dx - 66, B.y - 78, 132, 12);
    if (!T.holdsDrill(t)) tool(g, 0, dx - 2, B.y - 44, 0.55, false);
    else { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(dx - 52, B.y - 62, 104, 50); }
  }
  // earnings jar
  const [jx, jy] = T.JAR, fill = clamp(T.earnedAt(t) / 20000 + (t >= 8.4 ? 0.12 : 0) + (t >= 9.6 ? 0.06 : 0) + (t >= 10.8 ? 0.06 : 0) + (t >= 12 ? 0.06 : 0), 0, 1);
  g.fillStyle = 'rgba(200,220,230,0.18)'; rr(g, jx - 22, jy - 64, 44, 64, 7); g.fill();
  if (fill > 0) { g.fillStyle = '#c99a3a'; g.fillRect(jx - 18, jy - 4 - 54 * fill, 36, 54 * fill); }
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(jx - 17, jy - 58, 4, 50); g.fillStyle = '#4a3a2c'; g.fillRect(jx - 24, jy - 72, 48, 9);
}
function door(g, t) {
  const x = T.DOOR; g.fillStyle = '#17110f'; g.fillRect(x - 64, 1150, 128, F - 1150);
  g.fillStyle = '#3e3a36'; g.fillRect(x - 54, 1160, 108, F - 1160);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 40, 1176, 80, 100); g.fillStyle = 'rgba(120,140,200,0.18)'; g.fillRect(x - 36, 1180, 72, 92);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(x - 40, 1310, 5, 0, TAU); g.fill();
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#3e3832'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,230,200,0.03)'; for (let y = 700; y < F; y += 64) for (let x = X0 + ((y / 64) % 2) * 60; x < X1; x += 120) g.fillRect(x, y, 116, 60);   // block wall
  g.fillStyle = 'rgba(0,0,0,0.2)'; for (let y = 764; y < F; y += 64) g.fillRect(X0, y, X1 - X0, 4);
  g.fillStyle = '#26221e'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 14, X1 - X0, 14);
  g.fillStyle = 'rgba(255,230,190,0.04)'; for (let x = X0; x < X1; x += 240) g.fillRect(x, F + 40, 160, 4);
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(T.LAMP[0], 400); g.lineTo(T.LAMP[0], T.LAMP[1] - 26); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(T.LAMP[0] - 40, T.LAMP[1]); g.lineTo(T.LAMP[0] + 40, T.LAMP[1]); g.lineTo(T.LAMP[0] + 14, T.LAMP[1] - 26); g.lineTo(T.LAMP[0] - 14, T.LAMP[1] - 26); g.fill();
  board(g, t); bench(g, t); door(g, t);
}
const warm = t => (t < T.TURN ? 0 : T.owned(t) / 6);

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], w = warm(t);
  pts.push({ x: T.LAMP[0], y: T.LAMP[1] + 60, r: 720, c: [1, 0.8, 0.56], I: 0.55 + 0.15 * w });
  pts.push({ x: T.DOOR, y: 1230, r: 300, c: [0.5, 0.6, 1], I: 0.2 });
  if (w > 0) pts.push({ x: 540, y: 1015, r: 420 + 300 * w, c: [1, 0.76, 0.4], I: 0.18 + 0.35 * w });
  if (t >= 23.4) pts.push({ x: 540, y: 1015, r: 800, c: [1, 0.78, 0.45], I: 0.25 * ss(23.4, 24.4, t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.3, 0.29, 0.33],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 2, d: g2 => { if (st && T.holdsDrill(t)) { const [hx, hy] = st.J.hF; tool(g2, 0, hx + st.J.face * 14, hy - 2, 0.62, false); } } }],
    emissive: g2 => {
      glow(g2, T.LAMP[0], T.LAMP[1] - 6, 90, [1, 0.85, 0.6], 0.85);
      const cone = g2.createLinearGradient(0, T.LAMP[1], 0, T.LAMP[1] + 560); cone.addColorStop(0, 'rgba(255,205,140,0.16)'); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMP[0] - 36, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 36, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 340, T.LAMP[1] + 560); g2.lineTo(T.LAMP[0] - 340, T.LAMP[1] + 560); g2.fill();
      T.TOOLS.forEach((o, k) => { const u = fillAt(k, t); if (u <= 0) return; glow(g2, o.x, o.y, 120, [1, 0.75, 0.38], 0.32 * u + (t < T.BUY[k] + 0.8 ? 0.4 * (1 - ss(T.BUY[k], T.BUY[k] + 0.8, t)) : 0));
        if (t < T.BUY[k] + 0.9) sparks(g2, o.x, o.y, T.BUY[k], t, [1, 0.82, 0.45], 16, 0.9); });
      if (t >= 23.4) glow(g2, 540, 1015, 520, [1, 0.78, 0.4], 0.25 * ss(23.4, 24.6, t));
      if (st && T.holdsDrill(t) && t >= 7.6) { const [hx, hy] = st.J.hF, bx = hx + st.J.face * 70; if (Math.sin(t * 9) > -0.2) { glow(g2, bx, hy, 26, [1, 0.8, 0.45], 0.6);
        sparks(g2, bx, hy, Math.floor(t * 4) / 4, t, [1, 0.8, 0.45], 6, 0.4); } }
      T.JOBS.forEach(j => { if (t > j - 0.4 && t < j) { const u = (t - j + 0.4) / 0.4, x = T.JAR[0], y = lerp(T.JAR[1] - 160, T.JAR[1] - 40, u * u);
        glow(g2, x, y, 22, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 6, 0, TAU); g2.fill(); } });
      if (t >= T.TURN - 0.2) glow(g2, T.JAR[0], T.JAR[1] - 30, 60, [1, 0.78, 0.4], 0.2 + 0.4 * clamp(T.earnedAt(t) / 20000));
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
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 220, 860), sy, label, t0, t, zt, gold); };
  block(g, t, 0.3, 3.5, [[['AN EMPTY ', WHITE], ['GARAGE.', GOLD]], [['$100 TO SPEND.', WHITE]]], 300, 88, 104);
  if (id === 'open' && st) { const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 220, 860), y, 'WALLET $100', 1.8, t, zt, false); }
  block(g, t, 3.7, 7.2, [[['STATUS,', WHITE]], [['OR A ', WHITE], ['TOOL?', GOLD]]], 300, 96, 106);
  if (id === 'choice') { wtag(T.BOX.shoe, T.BENCH.y - 130, 'SNEAKERS $100', 3.9, false, 6.9); wtag(T.BOX.drill + 10, T.BENCH.y - 130, 'DRILL $100', 4.2, true, 6.9); }
  block(g, t, 7.4, 10.0, [[['ONE ', WHITE], ['TOOL.', GOLD]]], 330, 104, 0);
  block(g, t, 10.1, 13.3, [[['IT STARTS', WHITE]], [['PAYING.', GOLD]]], 300, 96, 106);
  if (id === 'work') { const pays = ['SHELF +$40', 'DOOR +$60', 'TABLE +$80', 'DECK +$120'];
    T.JOBS.forEach((j, i) => { if (t >= j && t < j + 1.1) wtag(T.JAR[0], T.JAR[1] - 120 - (t - j) * 40, pays[i], j, true); });
    wtag(T.JAR[0] + 150, T.JAR[1] - 230, 'EARNED ' + money(T.earnedAt(t)), 8.0, false); }
  counterText(g, t, 13.5, 23.3, 'MONTH ', T.monthAt(t));
  if (id === 'months') { wtag(540, T.BOARD.y0 - 50, 'EARNS ' + money(T.rateAt(t)) + '/MO', 13.6, true);
    T.BUY.forEach((b, k) => { if (k > 0 && t >= b && t < b + 1.4) { const o = T.TOOLS[k]; wtag(o.x, o.y - 62, o.name + ' $' + o.cost, b, false); } }); }
  block(g, t, 23.5, 29.4, [[['$500 OF TOOLS.', WHITE]], [['$20,000 ', GOLD], ['EARNED.', WHITE]]], 300, 88, 104);
  if (id === 'year' && t < 29.4) wtag(540, T.BOARD.y0 - 50, 'EARNS $3,000/MO', 24.2, true);
  closing(g, t, T.END, [[['BUY ', WHITE], ['TOOLS,', GOLD]], [['NOT STATUS.', WHITE]]], 310, 96, 110);
}
