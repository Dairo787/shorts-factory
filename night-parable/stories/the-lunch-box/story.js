// "The Lunch Box": a warehouse on night shift. Left: the warehouse with its door and a blue NIGHT SHIFT sign; a gold jar
// on the ground. Centre: one bench under a street lamp. Right: a food truck with a red LUNCH $15 neon; a heap of empty
// takeout bags grows between the bench and the truck. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, upperWindow, glass, ground, lampPole, lampE, glow, neon, reflection, dust, sparks, shadowText, block, tag,
  tagPos, closing, textRow } from '../../lib/night.js';

const X0 = -500, X1 = 1600, F = T.FEET, RED = '#ff5a5a', REDC = [1, 0.22, 0.2];
const BENCH = { x0: 390, x1: 720, y: F - 0.27 * T.H + 4 }, LAMP_X = 555;
let BR, SKY;
const WINS = [];
export function init() {
  initPost(); SKY = makeSkyline(2200, 41);
  BR = makeBricks(X1 - X0, [
    { x0: 0, x1: 840, top: 700, h: 12, s: 22, l: 28 },
    { x0: 840, x1: 1260, top: 900, h: 20, s: 30, l: 27 },
    { x0: 1260, x1: X1 - X0, top: 820, h: 16, s: 32, l: 29 },
  ], { y0: 400, y1: 1380, seed: 19 });
  for (const [x, y, lit] of [[-120, 790, 0], [60, 790, 1], [240, 790, 0], [420, 980, 1], [620, 980, 0], [880, 900, 1], [1080, 900, 0]]) WINS.push({ x, y, w: 100, h: 130, lit });
}

// ---------- props ----------
function lunchBox(g, x, y, open, s = 1) {           // x, y = bottom centre
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0, 2, 30, 5, 0, 0, TAU); g.fill();
  g.fillStyle = '#2f5d8a'; rr(g, -28, -30, 56, 30, 5); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-26, -28, 52, 3);
  if (open > 0) {
    g.fillStyle = '#ffe2a0'; g.fillRect(-24, -30, 48, 6);
    g.fillStyle = '#7ab050'; g.beginPath(); g.arc(-12, -30, 7, Math.PI, TAU); g.fill();
    g.fillStyle = '#e8c070'; rr(g, -2, -36, 22, 8, 3); g.fill();
    g.save(); g.translate(-28, -30); g.rotate(-1.9 * eob(clamp(open))); g.fillStyle = '#3a6e9e'; rr(g, 0, -8, 56, 8, 3); g.fill(); g.restore();
  } else { g.fillStyle = '#3a6e9e'; rr(g, -30, -36, 60, 9, 4); g.fill(); g.fillStyle = '#1c2a38'; g.fillRect(-8, -44, 16, 4); g.fillRect(-8, -44, 3, 9); g.fillRect(5, -44, 3, 9); }
  g.restore();
}
function bag(g, x, y, rot = 0, s = 1, cold = 0) {     // takeout paper bag, x, y = bottom centre
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = cold ? '#3e302c' : '#a8462e'; g.fillRect(-17, -44, 34, 44);
  g.fillStyle = cold ? '#30241f' : '#8a3422'; g.fillRect(-17, -44, 34, 8); g.fillRect(-17, -44, 4, 44);
  g.fillStyle = cold ? 'rgba(255,240,220,0.12)' : 'rgba(255,230,200,0.75)'; g.beginPath(); g.arc(1, -20, 7, 0, TAU); g.fill();
  g.fillStyle = cold ? '#3e302c' : '#a8462e'; g.beginPath(); g.arc(1, -20, 3.5, 0, TAU); g.fill();
  g.restore();
}
// the heap: deterministic bag spots in a mound, scale grows with the years
const SPOTS = (() => { const o = []; let i = 0; for (let r = 0; r < 8; r++) for (let k = 0; k < 9 - r; k++) { o.push([(k - (8 - r) / 2) * 30 + (hash(i) - 0.5) * 10, -r * 34 + (hash(i + 5) - 0.5) * 6, (hash(i + 9) - 0.5) * 0.7]); i++; } return o; })();
const ORDER = SPOTS.map((p, i) => i).sort((a, b) => (SPOTS[a][1] === SPOTS[b][1] ? Math.abs(SPOTS[a][0]) - Math.abs(SPOTS[b][0]) : SPOTS[b][1] - SPOTS[a][1]));
const pileN = t => (t < T.SHIFTS[0] ? 0 : t < T.SHIFTS[1] ? 1 + T.POPS.filter(p => t >= p).length : t < T.YEARS[0] ? 17 : Math.round(lerp(17, SPOTS.length, ss(T.YEARS[0] + 0.3, T.YEARS[1] - 0.5, t))));
const pileS = t => (t < T.YEARS[0] ? 1 : lerp(1, 1.3, ss(T.YEARS[0] + 0.3, T.YEARS[1] - 0.5, t)));
function pileTopY(t) { const n = pileN(t), s = pileS(t); let y = F - 60; for (let j = 0; j < n; j++) y = Math.min(y, F + SPOTS[ORDER[j]][1] * s - 44 * s * 0.9); return y; }
function pile(g, t) {
  const n = pileN(t), s = pileS(t), cold = t >= T.YEARS[1] ? 1 : 0;
  for (let j = 0; j < n; j++) { const i = ORDER[j], [dx, dy, r] = SPOTS[i], pop = T.POPS.includes(0) ? 1 : 1;
    bag(g, T.PILE_X + 40 + dx * s, F + dy * s, r, s * 0.9 * pop, cold); }
}
const jarFill = t => clamp(t < T.SHIFTS[0] ? 0 : t < T.YEARS[0] ? 0.06 + 0.5 * clamp(T.savedA(t) / 3000) : 0.56 + 0.4 * ss(T.YEARS[0] + 0.3, T.YEARS[1] - 0.5, t));
const jarS = t => (t < T.YEARS[0] ? 1 : lerp(1, 1.5, ss(T.YEARS[0] + 0.3, T.YEARS[1] - 0.5, t)));
function jar(g, t) {
  const s = jarS(t), w = 70 * s, h = 100 * s, x = T.JAR_X, y = F, f = jarFill(t);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(x, y + 2, w * 0.6, 7, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(200,220,240,0.16)'; rr(g, x - w / 2, y - h, w, h, 10 * s); g.fill();
  if (f > 0) { const fh = (h - 8) * f; g.fillStyle = '#e0a640'; g.fillRect(x - w / 2 + 5, y - 4 - fh, w - 10, fh);
    g.fillStyle = 'rgba(120,70,10,0.4)'; for (let k = 6; k < fh; k += 9) g.fillRect(x - w / 2 + 5, y - 4 - k, w - 10, 1.5); }
  g.strokeStyle = 'rgba(220,235,255,0.6)'; g.lineWidth = 3; rr(g, x - w / 2, y - h, w, h, 10 * s); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x - w / 2 + 8, y - h + 10, 4, h - 24);
  g.fillStyle = '#5a4a3a'; g.fillRect(x - w / 2 + 3, y - h - 10, w - 6, 11);
}
function coin(g, x, y, r = 7) { g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#c98f2a'; g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.fill(); }

// ---------- set ----------
function world(g, t, cam) {
  const s = g.createLinearGradient(0, -400, 0, 1360); s.addColorStop(0, '#1d2556'); s.addColorStop(0.5, '#2e2f63'); s.addColorStop(1, '#7a5078');
  g.fillStyle = s; g.fillRect(X0, -1400, X1 - X0, 2780);
  g.drawImage(SKY, X0 - (cam[0] - 540) * 0.25, 420, 2200, 440);
  g.drawImage(BR, X0, 400, X1 - X0, 980);
  for (const w of WINS) upperWindow(g, w, w.lit);
  ground(g, X0, X1);
  warehouse(g, t);
  truck(g, t);
  lampPole(g, LAMP_X);
  bench(g);
  jar(g, t);
}
function warehouse(g, t) {
  // loading door (roll-up, shut) and the staff door
  g.fillStyle = '#121012'; g.fillRect(-250, 1130, 250, 236);
  g.fillStyle = '#4a4e58'; g.fillRect(-238, 1142, 226, 222);
  g.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = 1152; y < 1360; y += 16) g.fillRect(-238, y, 226, 3);
  g.fillStyle = '#d8b040'; g.fillRect(-238, 1350, 226, 8);
  const d = T.DOOR_X, open = [[0.15, 0.9], [T.NEXT, T.NEXT + 1.0]].some(([a, b]) => t >= a && t < b);
  g.fillStyle = '#121010'; g.fillRect(d - 62, 1150, 124, F - 1150);
  g.fillStyle = open ? '#e8f0f8' : '#5a6878'; g.fillRect(d - 52, 1160, 104, F - 1160);
  if (!open) { g.fillStyle = '#9fb4c8'; g.fillRect(d - 38, 1176, 76, 70); glass(g, d - 38, 1176, 76, 70); g.fillStyle = '#c8c8c8'; g.fillRect(d + 34, 1300, 10, 22); }
  g.fillStyle = '#121014'; g.fillRect(d - 118, 1054, 236, 56);
}
function truck(g, t) {
  const x0 = 770, x1 = 1120, top = 1080, bot = 1370;
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.ellipse((x0 + x1) / 2, 1378, 200, 12, 0, 0, TAU); g.fill();
  g.fillStyle = '#c9c4b8'; rr(g, x0, top, x1 - x0, bot - top, 14); g.fill();
  g.fillStyle = '#a8a294'; g.fillRect(x0, top + 200, x1 - x0, 14);
  g.fillStyle = '#b8321e'; g.fillRect(x0, top + 214, x1 - x0, 40);
  // serving window + awning
  const wx0 = T.WIN_X - 60, wx1 = T.WIN_X + 110;
  g.fillStyle = '#2a1010'; g.fillRect(wx0 - 6, 1134, wx1 - wx0 + 12, 120);
  const wg = g.createLinearGradient(0, 1140, 0, 1250); wg.addColorStop(0, '#ffcf9a'); wg.addColorStop(1, '#d0603a'); g.fillStyle = wg; g.fillRect(wx0, 1140, wx1 - wx0, 108);
  g.fillStyle = 'rgba(80,20,10,0.6)'; g.fillRect(wx0 + 14, 1200, 40, 48); g.fillRect(wx0 + 90, 1190, 60, 58);
  g.fillStyle = '#7a3a20'; g.fillRect(wx0 - 14, 1246, wx1 - wx0 + 28, 10);
  bag(g, wx0 + 40, 1246, 0, 0.7); bag(g, wx0 + 120, 1246, 0.05, 0.7);
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#e8e0d0' : '#c4302a'; g.beginPath(); g.moveTo(wx0 - 20 + k * 30, 1110); g.lineTo(wx0 + 10 + k * 30, 1110); g.lineTo(wx0 + 6 + k * 30, 1134); g.lineTo(wx0 - 16 + k * 30, 1134); g.fill(); }
  // cab on the right edge
  g.fillStyle = '#1c2230'; g.fillRect(x1 - 70, top + 40, 54, 80);
  for (const wx of [x0 + 70, x1 - 80]) { g.fillStyle = '#121214'; g.beginPath(); g.arc(wx, 1360, 30, 0, TAU); g.fill(); g.fillStyle = '#55555c'; g.beginPath(); g.arc(wx, 1360, 12, 0, TAU); g.fill(); }
  g.fillStyle = '#16161a'; rr(g, T.WIN_X - 110, 1010, 280, 56, 8); g.fill();
}
function bench(g) {
  const { x0, x1, y } = BENCH;
  g.fillStyle = '#2a1e16'; for (const x of [x0 + 20, x1 - 30]) { g.fillRect(x, y + 8, 10, F - y - 8); g.fillRect(x - 8, F - 6, 26, 6); }
  g.fillStyle = '#5a3c26'; for (let k = 0; k < 3; k++) g.fillRect(x0, y - 92 + k * 22, x1 - x0, 14);
  g.fillStyle = '#2a1e16'; for (const x of [x0 + 24, x1 - 26]) g.fillRect(x, y - 96, 8, 100);
  g.fillStyle = '#6a482e'; g.fillRect(x0 - 6, y, x1 - x0 + 12, 12); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(x0 - 6, y, x1 - x0 + 12, 3);
}

// ---------- lights ----------
const boxOpen = t => (t >= T.OPEN && t < T.YEARS[1] ? clamp((t - T.OPEN) / 0.4) : t >= T.BOXES ? clamp((t - T.BOXES) / 0.4) : 0);
function lights(t) {
  const pts = [], rects = [], f = jarFill(t);
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 700, c: [0.5, 0.5, 0.62], I: 1 });
  pts.push({ x: LAMP_X, y: 1060, r: 560, c: [1, 0.8, 0.56], I: 0.55 });
  pts.push({ x: T.DOOR_X, y: 1200, r: 420, c: [0.6, 0.75, 1], I: 0.4 });
  pts.push({ x: T.WIN_X + 30, y: 1180, r: 460, c: [1, 0.5, 0.35], I: 0.45 });
  pts.push({ x: T.WIN_X + 30, y: 1030, r: 300, c: REDC, I: 0.4 });
  for (const w of WINS) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.12 });
  if (f > 0) pts.push({ x: T.JAR_X, y: F - 60, r: 260 + 200 * f, c: [1, 0.76, 0.4], I: 0.35 + 0.35 * f });
  const o = boxOpen(t); if (o > 0) pts.push({ x: T.A_X - 70, y: BENCH.y - 30, r: 260, c: [1, 0.8, 0.45], I: 0.45 * o });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), L = lights(t), a = charAt(T.HERO, t), b = charAt(T.FRIEND, t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.36, 0.35, 0.47],
    world: g2 => world(g2, t, cam),
    items: [
      { y: 1430, d: g2 => pile(g2, t) },
      { y: 1440, d: g2 => { if (b) { figure(g2, b, L); held(g2, b, t, false); } } },
      { y: 1441, d: g2 => { if (a) { figure(g2, a, L, { cap: true }); held(g2, a, t, true); } boxes(g2, t, a, b); coins(g2, t); } },
    ],
    emissive: g2 => emissive(g2, t),
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, a, b),
  });
}
// what a walking figure carries in its hand
function held(g, st, t, isA) {
  const s = st.s, [hx, hy] = st.J.hF;
  if (s.act === 'walk' && s.carry) lunchBox(g, hx + 6 * s.face, hy + 18, 0, 0.8);
  if (s.act === 'walk' && s.bag) bag(g, hx, hy + 40, 0, 0.8);
  if (s.act === 'take' && t > 4.7) bag(g, hx, hy + 40, 0, 0.8);
}
// boxes and bags on the bench
function boxes(g, t, a, b) {
  const aOn = a && a.s.act === 'sit', bOn = b && b.s.act === 'sit';
  if (aOn) lunchBox(g, T.A_X - 72, BENCH.y, boxOpen(t), 0.9);
  if (t >= T.NEXT && bOn) lunchBox(g, T.B_X + 72, BENCH.y, boxOpen(t), 0.9);
  if (bOn && b.s.bag) bag(g, T.B_X + 66, BENCH.y, 0.04, 0.85);
}
function coins(g, t) {
  T.POPS.forEach((p, i) => { if (i % 2) return; const u = (t - p) / 0.4; if (u < 0 || u > 1) return;
    coin(g, lerp(T.A_X - 72, T.JAR_X, u), lerp(BENCH.y - 40, F - 110, u) - 90 * 4 * u * (1 - u), 7); });
}
function emissive(g, t) {
  lampE(g, LAMP_X, 1); reflection(g, LAMP_X, 0.6, [1, 0.8, 0.5], 60, t);
  neon(g, 'NIGHT SHIFT', T.DOOR_X, 1082, 34, [0.55, 0.8, 1], 1);
  glow(g, T.DOOR_X, 1260, 200, [0.7, 0.82, 1], 0.16);
  const fl = 0.88 + 0.12 * Math.sin(t * 31) * (hash(Math.floor(t * 6)) > 0.8 ? 1 : 0);
  neon(g, 'LUNCH $15', T.WIN_X + 30, 1038, 46, REDC, fl);
  glow(g, T.WIN_X + 30, 1040, 220, REDC, 0.22); glow(g, T.WIN_X + 25, 1190, 160, [1, 0.6, 0.35], 0.25);
  reflection(g, T.WIN_X + 30, 0.6, REDC, 70, t);
  const f = jarFill(t), s = jarS(t); if (f > 0) glow(g, T.JAR_X, F - 50 * s, 80 + 90 * f * s, [1, 0.78, 0.4], 0.3 + 0.4 * f);
  const o = boxOpen(t);
  if (o > 0) { glow(g, T.A_X - 72, BENCH.y - 30, 110, [1, 0.8, 0.45], 0.6 * o); if (t >= T.NEXT) glow(g, T.B_X + 72, BENCH.y - 30, 110, [1, 0.8, 0.45], 0.6 * o); }
  if (t >= T.OPEN && t < T.OPEN + 0.9) sparks(g, T.A_X - 72, BENCH.y - 30, T.OPEN, t, [1, 0.85, 0.5], 16, 0.9);
  if (t >= T.BOXES && t < T.BOXES + 1.0) { sparks(g, T.B_X + 72, BENCH.y - 30, T.BOXES, t, [1, 0.85, 0.5], 22, 1.0); glow(g, T.B_X + 72, BENCH.y - 30, 300, [1, 0.78, 0.4], 0.7 * (1 - (t - T.BOXES))); }
  if (t >= T.YEAR1 && t < T.YEAR1 + 1.0) glow(g, T.JAR_X, F - 60, 260, [1, 0.78, 0.4], 0.6 * (1 - (t - T.YEAR1)));
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function float(g, cam, x, y, txt, col, t0, t, size = 46, life = 0.8) {
  const u = (t - t0) / life; if (u < 0 || u > 1) return; let [sx, sy] = toScreen(cam, x, y); sx = clamp(sx, 150, 930);
  g.save(); g.translate(sx, sy - 20 - 50 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, t, cam, a, b) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const ctag = (st, label, t0, gold, tEnd = 99, dx = 0) => { if (!st || t < t0 || t >= tEnd) return; const [x, y] = tagPos(st.J, cam); put(x + dx, y, label, t0, gold); };
  const jarTop = F - 120 * jarS(t) - 40, pileTop = pileTopY(t) - 40;
  if (id === 'open') {
    block(g, t, 0.3, 3.0, [[['SAME ', WHITE], ['JOB.', WHITE]], [['SAME ', WHITE], ['PAY.', GOLD]]], 290, 100, 116);
    block(g, t, 3.1, T.PACKS - 0.05, [[['MIDNIGHT ', WHITE], ['BREAK.', GOLD]]], 330, 92, 0);
    wtag(T.A_X - 72, BENCH.y - 80, 'PACKED AT HOME $3', T.OPEN + 0.3, true);
    float(g, cam, T.WIN_X - 60, 1000, '-$15', RED, 4.8, t, 60, 1.1);
  }
  if (id === 'packs') {
    block(g, t, T.PACKS + 0.05, T.SHIFTS[0] - 0.05, [[['ONE ', WHITE], ['PACKS.', GOLD]], [['ONE ', WHITE], ['BUYS.', RED]]], 290, 100, 116);
    ctag(a, '$3 A NIGHT', T.PACKS + 0.6, true, 99, -120); ctag(b, '$15 A NIGHT', T.PACKS + 0.9, false, 99, 120);
  }
  if (id === 'shifts') {
    counter(g, t, [['SHIFT ', WHITE], [String(T.shiftAt(t)), GOLD]], T.SHIFTS[0], T.SHIFTS[1] - 0.05);
    wtag(T.JAR_X, jarTop, 'SAVED ' + T.money(T.savedA(t)), T.SHIFTS[0] + 0.2, true);
    wtag(T.PILE_X + 40, Math.min(pileTop, 1250), 'SPENT ' + T.money(T.spentB(t)), T.SHIFTS[0] + 0.3, false);
    T.POPS.forEach((p, i) => { if (i % 2) float(g, cam, T.PILE_X + 60, 1010, '-$15', RED, p, t, 44, 0.6); else float(g, cam, T.JAR_X + 10, F - 150, '+$12', GOLD, p + 0.35, t, 40, 0.6); });
  }
  if (id === 'year') {
    block(g, t, T.YEAR1 + 0.05, 16.8, [[['ONE ', WHITE], ['YEAR.', GOLD]]], 330, 100, 0);
    block(g, t, 16.9, T.YEARS[0] - 0.05, [[['$12 A NIGHT', WHITE]], [['= ', WHITE], ['$3,000', GOLD], [' A YEAR.', WHITE]]], 290, 88, 106);
    wtag(T.JAR_X, jarTop, 'SAVED $3,000', T.YEAR1 + 0.3, true);
    wtag(T.PILE_X + 40, Math.min(pileTop, 1250), 'SPENT $3,750', T.YEAR1 + 0.5, false);
  }
  if (id === 'years') {
    counter(g, t, [['YEAR ', WHITE], [String(T.yearAt(t)), GOLD]], T.YEARS[0], T.YEARS[1] - 0.05);
    wtag(T.JAR_X, jarTop, 'SAVED ' + T.money(T.savedA(t)), T.YEARS[0] + 0.2, true);
    wtag(T.PILE_X + 40, pileTop, 'SPENT ' + T.money(T.spentB(t)), T.YEARS[0] + 0.3, false);
  }
  if (id === 'look') {
    block(g, t, T.YEARS[1] + 0.1, T.NEXT - 0.05, [[['SAME ', WHITE], ['PAY.', WHITE]], [['$15,000', GOLD], [' APART.', WHITE]]], 290, 96, 112);
    wtag(T.PILE_X + 40, pileTop, '$18,750 IN BAGS', 25.1, false, 25.95);
    wtag(T.JAR_X, jarTop, 'SAVED $15,000', 25.95, true);
  }
  if (id === 'next') {
    block(g, t, T.NEXT + 0.1, T.END - 0.05, [[['NEXT ', WHITE], ['NIGHT.', GOLD]]], 330, 96, 0);
    ctag(b, 'PACKED $3', T.BOXES + 0.2, true, T.END + 1.5, 60);
    closing(g, t, T.END, [[['PACK YOUR ', WHITE], ['LUNCH.', GOLD]], [['PAY ', WHITE], ['YOURSELF.', GOLD]]], 300, 84, 100);
  }
}
