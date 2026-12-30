// "The Wall of Excuses": one room at night. Left: a TV on a low cabinet and a couch facing it (cold blue). Right: a study
// desk with a lamp, an open book and an EXAM calendar (warm gold). Between them a wall of excuse bricks rises row by row,
// then comes down one pulled brick at a time. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, bulbGlass, bulbE, dust, sparks, block, tag, tagPos, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, W = T.WALL, X0 = -200, X1 = 1300, TOP = 560;
const DESK = { x0: 800, x1: 1010, y: 1290 }, LAMP = [952, 1196], CAL = { x: 838, y: 850, w: 130, h: 136 }, TV = { x0: 60, x1: 236, y0: 1150, y1: 1262 };
let SKY;
export function init() { initPost(); SKY = makeSkyline(700, 41); }

// ---------- wall state ----------
// every visible brick row: { i (original row), y (top), a (alpha), dx, gold }
function rows(t) {
  const out = [];
  for (let i = 0; i < W.rows; i++) {
    const r0 = T.ROW_T[i]; if (t < r0) continue;
    let slot = i, dx = 0, a = 1, gold = 0;
    if (i >= W.keep) {
      const k = i - W.keep, pt = T.PULL_T[k];                     // this row is pulled out by pull k
      if (pt != null && t >= pt) { const u = (t - pt) / 0.5; if (u > 1) continue; dx = -90 * ss(0, 1, u); a = 1 - ss(0.3, 1, u); gold = 1; slot = W.keep; }
      else for (let q = 0; q < Math.min(k, T.PULL_T.length); q++) slot -= ss(T.PULL_T[q] + 0.05, T.PULL_T[q] + 0.25, t);   // rows above settle
    } else if (t >= T.BURST) { const u = (t - T.BURST) / 0.6; if (u > 1) continue; a = 1 - u; gold = 1; }
    let y = F - (slot + 1) * W.bh;
    const fu = (t - r0) / 0.25; if (fu < 1) { y = lerp(TOP + 4, y, fu * fu); a *= ss(0, 0.3, fu); }
    out.push({ i, y, a, dx, gold });
  }
  return out;
}
const wallTop = t => { const r = rows(t).filter(q => q.a > 0.5); return r.length ? Math.min(...r.map(q => q.y)) : F; };
const wallFrac = t => clamp((F - wallTop(t)) / (W.rows * W.bh));
const tvOn = t => t < T.TV_OFF;
const lampLv = t => (t < T.PULL0 ? 1 - 0.75 * wallFrac(t) : Math.max(1 - 0.75 * wallFrac(t), 0.4)) + (t >= T.PASSED ? 0.25 * ss(T.PASSED, T.PASSED + 0.3, t) : 0);

function brick(g, x, y, gold, a) {
  g.save(); g.globalAlpha = a;
  g.fillStyle = gold ? '#e0a64a' : `hsl(${6 + hash(x * 0.1 + y) * 10},${30 + hash(y) * 10}%,${44 + hash(x + y * 3) * 8}%)`; rr(g, x + 1.5, y + 1.5, W.bw - 3, W.bh - 3, 3); g.fill();
  g.fillStyle = 'rgba(255,230,200,0.22)'; g.fillRect(x + 3, y + 3, W.bw - 6, 3);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 3, y + W.bh - 6, W.bw - 6, 3);
  g.restore();
}
function wall(g, t) {
  for (const r of rows(t)) { const off = r.i % 2 ? 0 : 0; for (let c = 0; c < 2; c++) brick(g, W.x0 + c * W.bw + r.dx + off, r.y, r.gold, r.a); }
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -600, X1 - X0, TOP + 600);
  // back wall
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#2e2420'); bw.addColorStop(1, '#3c2e27'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.fillStyle = 'rgba(255,225,190,0.03)'; for (let x = X0; x < X1; x += 60) g.fillRect(x, TOP, 26, F - TOP);
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 26, X1 - X0, 26); g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 34, X1 - X0, 34); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(X0, F - 34, X1 - X0, 4);
  // window with the city
  const wx = 330, wy = 760, ww = 200, wh = 230;
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, wh + 24);
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(SKY, wx - 250, wy + wh - 200, 700, 440 * 0.6); g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(wx + 150, wy + 50, 14, 0, TAU); g.fill(); g.restore();
  glass(g, wx, wy, ww, wh); g.fillStyle = '#17110f'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); g.fillStyle = '#2b2522'; g.fillRect(wx - 18, wy + wh + 10, ww + 36, 10);
  // floor
  const fl = g.createLinearGradient(0, F, 0, F + 260); fl.addColorStop(0, '#3a2a20'); fl.addColorStop(1, '#100c0a'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 700);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 400; y += 22 + k * 6, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  // TV on a cabinet (screen faces the couch)
  g.fillStyle = '#2a201a'; g.fillRect(40, 1330, 220, F - 1330); g.fillStyle = '#1a1410'; g.fillRect(50, 1345, 95, 80); g.fillRect(155, 1345, 95, 80);
  g.fillStyle = '#0d0d10'; rr(g, TV.x0 - 10, TV.y0 - 10, TV.x1 - TV.x0 + 20, TV.y1 - TV.y0 + 20, 6); g.fill(); g.fillRect(140, TV.y1 + 8, 16, 60); g.fillRect(112, 1320, 72, 10);
  g.fillStyle = tvOn(t) ? '#2a3a6a' : '#08090c'; g.fillRect(TV.x0, TV.y0, TV.x1 - TV.x0, TV.y1 - TV.y0);
  // couch (side view, facing the TV on the left)
  g.fillStyle = '#4a2f2a'; rr(g, 285, 1352, 230, 46, 10); g.fill(); g.fillStyle = '#3a2420'; rr(g, 470, 1196, 50, 200, 12); g.fill();
  rr(g, 270, 1300, 36, 98, 10); g.fill(); g.fillStyle = 'rgba(255,220,190,0.1)'; g.fillRect(290, 1354, 180, 3);
  g.fillStyle = '#1a1210'; g.fillRect(292, 1398, 12, F - 1398); g.fillRect(496, 1398, 12, F - 1398);
  // pendant lamp over the couch
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(400, TOP); g.lineTo(400, 700); g.stroke();
  g.fillStyle = '#1c1816'; g.beginPath(); g.moveTo(370, 728); g.lineTo(430, 728); g.lineTo(414, 700); g.lineTo(386, 700); g.fill(); bulbGlass(g, 400, 736, 1);
  // desk, chair, book, lamp
  g.fillStyle = '#6a4a30'; g.fillRect(DESK.x0, DESK.y, DESK.x1 - DESK.x0, 14); g.fillStyle = 'rgba(255,230,190,0.22)'; g.fillRect(DESK.x0, DESK.y, DESK.x1 - DESK.x0, 3);
  g.fillStyle = '#3a2818'; g.fillRect(DESK.x0 + 8, DESK.y + 14, 10, F - DESK.y - 14); g.fillRect(DESK.x1 - 18, DESK.y + 14, 10, F - DESK.y - 14); g.fillRect(DESK.x1 - 80, DESK.y + 14, 62, 70);
  g.fillStyle = '#2e2018'; g.fillRect(742, 1360, 64, 9); g.fillRect(742, 1200, 9, 168); g.fillRect(748, 1369, 6, F - 1369); g.fillRect(796, 1369, 6, F - 1369);
  // open book
  g.fillStyle = '#efe6cf'; g.beginPath(); g.moveTo(838, DESK.y); g.lineTo(870, DESK.y - 8); g.lineTo(902, DESK.y); g.lineTo(902, DESK.y - 3); g.lineTo(870, DESK.y - 11); g.lineTo(838, DESK.y - 3); g.fill();
  g.fillStyle = '#3a5a8a'; g.fillRect(908, DESK.y - 14, 32, 14); g.fillStyle = '#8a3a3a'; g.fillRect(910, DESK.y - 24, 28, 10);
  // desk lamp
  g.fillStyle = '#1a1a1c'; g.fillRect(964, DESK.y - 6, 32, 6); g.strokeStyle = '#1a1a1c'; g.lineWidth = 5; g.beginPath(); g.moveTo(980, DESK.y - 4); g.lineTo(988, 1236); g.lineTo(962, 1196); g.stroke();
  g.fillStyle = '#1e1e22'; g.beginPath(); g.moveTo(934, 1206); g.lineTo(970, 1184); g.lineTo(980, 1200); g.lineTo(950, 1222); g.fill();
  // calendar
  calendar(g, t);
}
function stamp(g, x, y, text, col, a, rot) {
  if (a <= 0) return; const u = eob(clamp(a)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(lerp(1.6, 1, clamp(a * 1.2)) , lerp(1.6, 1, clamp(a * 1.2))); g.globalAlpha = clamp(a * 2);
  g.font = '800 24px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width + 18;
  g.strokeStyle = col; g.lineWidth = 3.5; rr(g, -w / 2, -18, w, 36, 5); g.stroke(); g.fillStyle = col; g.fillText(text, 0, 1); g.restore(); void u;
}
function calendar(g, t) {
  const c = CAL; g.fillStyle = '#e8e2d4'; g.fillRect(c.x, c.y, c.w, c.h); g.fillStyle = '#9a2e2a'; g.fillRect(c.x, c.y, c.w, 28);
  g.fillStyle = '#fff'; g.font = '800 17px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EXAM', c.x + c.w / 2, c.y + 15);
  g.fillStyle = 'rgba(40,30,30,0.35)'; for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) g.fillRect(c.x + 10 + q * 19, c.y + 40 + r * 23, 13, 15);
  const circ = t < T.MISSED + 1.2 || t >= T.PULL0 ? 1 : 0; if (circ) { g.strokeStyle = '#c4302a'; g.lineWidth = 3; g.beginPath(); g.arc(c.x + 16 + 5 * 19, c.y + 47 + 3 * 23, 13, 0, TAU); g.stroke(); }
  g.fillStyle = '#222'; g.fillRect(c.x + c.w / 2 - 3, c.y - 12, 6, 14);
  if (t >= T.MISSED && t < T.PULL0) stamp(g, c.x + c.w / 2, c.y + 82, 'MISSED', '#d0302a', (t - T.MISSED) / 0.25, -0.18);
  if (t >= T.PASSED) stamp(g, c.x + c.w / 2, c.y + 82, 'PASSED', '#c88a1a', (t - T.PASSED) / 0.25, -0.18);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], fl = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 3.7), lv = lampLv(t);
  pts.push({ x: 400, y: 800, r: 680, c: [1, 0.78, 0.52], I: 0.45 });
  if (tvOn(t)) pts.push({ x: 200, y: 1210, r: 520, c: [0.45, 0.6, 1], I: 0.5 * fl });
  pts.push({ x: LAMP[0], y: LAMP[1] + 40, r: 300 + 220 * lv, c: [1, 0.76, 0.45], I: 0.75 * lv });
  pts.push({ x: 640, y: 1300, r: 360, c: [1, 0.78, 0.5], I: 0.25 * (1 - wallFrac(t)) });
  pts.push({ x: 430, y: 880, r: 260, c: [0.6, 0.65, 1], I: 0.18 });
  if (t >= T.PASSED) pts.push({ x: 880, y: 1100, r: 600, c: [1, 0.75, 0.4], I: 0.4 * ss(T.PASSED, T.PASSED + 0.4, t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.4, 0.37, 0.5],
    world: g2 => world(g2, t),
    items: [
      { y: 1440, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 1442, d: g2 => wall(g2, t) },
    ],
    emissive: g2 => {
      bulbE(g2, 400, 736, 0.75, 1);
      if (tvOn(t)) { const fl = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 3.7); glow(g2, 148, 1206, 260, [0.4, 0.55, 1], 0.4 * fl); g2.fillStyle = `rgba(110,150,255,${0.35 * fl})`; g2.fillRect(TV.x0, TV.y0, TV.x1 - TV.x0, TV.y1 - TV.y0); }
      if (t >= T.TV_OFF && t < T.TV_OFF + 0.25) { g2.fillStyle = `rgba(220,230,255,${1 - (t - T.TV_OFF) / 0.25})`; g2.fillRect(TV.x0, 1204, TV.x1 - TV.x0, 4); }
      const lv = lampLv(t); glow(g2, LAMP[0], LAMP[1] + 22, 120, [1, 0.8, 0.5], 0.5 * lv); glow(g2, 900, DESK.y - 10, 140, [1, 0.76, 0.42], 0.3 * lv);
      const cone = g2.createLinearGradient(0, LAMP[1], 0, DESK.y); cone.addColorStop(0, `rgba(255,205,140,${0.28 * lv})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(938, 1212); g2.lineTo(966, 1196); g2.lineTo(1000, DESK.y); g2.lineTo(830, DESK.y); g2.fill();
      // the first pull: big gold flash; later pulls small
      T.PULL_T.forEach((p, k) => { if (t >= p && t < p + 0.9) { const y = F - 4.5 * W.bh; sparks(g2, W.x0 + 20, y, p, t, [1, 0.85, 0.5], k ? 10 : 30, k ? 0.6 : 1.0); if (!k) glow(g2, W.x0 + 40, y, 420, [1, 0.76, 0.4], 0.8 * (1 - (t - p) / 0.9)); } });
      for (const r of rows(t)) if (r.gold) glow(g2, W.x0 + W.bw + r.dx, r.y + W.bh / 2, 110, [1, 0.75, 0.4], 0.7 * r.a);
      if (t >= T.BURST && t < T.BURST + 1) for (let k = 0; k < 4; k++) sparks(g2, W.x0 + 50, F - (k + 0.5) * W.bh, T.BURST + k * 0.04, t, [1, 0.85, 0.5], 12, 0.9);
      if (t >= T.PASSED && t < T.PASSED + 1.2) { glow(g2, CAL.x + CAL.w / 2, CAL.y + 80, 320, [1, 0.78, 0.4], 0.8 * (1 - (t - T.PASSED) / 1.2)); sparks(g2, CAL.x + CAL.w / 2, CAL.y + 80, T.PASSED, t, [1, 0.85, 0.5], 26, 1.2); }
      if (t >= T.MISSED && t < T.MISSED + 0.6) glow(g2, CAL.x + CAL.w / 2, CAL.y + 80, 200, [1, 0.3, 0.25], 0.6 * (1 - (t - T.MISSED) / 0.6));
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, word, n, t0, t1, y = 330) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, [[word, WHITE], [String(n), GOLD]], 0, 0, 96); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  block(g, t, 0.3, T.NIGHTS[0] - 0.05, [[['HIS ', WHITE], ['GOAL.', GOLD]]], 330, 96, 0);
  wtag(CAL.x + CAL.w / 2, CAL.y - 40, 'EXAM IN 90 DAYS', 0.8, false, T.NIGHTS[0] + 0.3);
  wtag(905, DESK.y - 70, 'PASS = +$800/MO', 1.6, true, T.NIGHTS[0] + 0.3);
  // the slow excuses: each lands as two rows of bricks with its label
  T.NIGHTS.forEach((n, k) => { const rt = T.ROW_T[k * 2 + 1]; wtag(640, F - (k * 2 + 2) * W.bh - 34, T.EXCUSES[k], rt + 0.15, false, k < 3 ? T.NIGHTS[k + 1] : T.MONTAGE[0] + 0.4); });
  if (t >= T.NIGHTS[0] && t < T.EXAM) counter(g, t, 'NIGHT ', T.nightAt(t), T.NIGHTS[0], T.EXAM - 0.05, 250);
  block(g, t, T.NIGHTS[0] + 0.6, T.MONTAGE[0], [[['JUST ONE ', WHITE], ['EXCUSE.', GOLD]]], 380, 76, 0);
  block(g, t, T.MONTAGE[0], T.EXAM - 0.05, [[['EVERY ', WHITE], ['NIGHT.', GOLD]]], 380, 76, 0);
  if (id === 'room') wtag(905, DESK.y - 70, 'LAMP FADING', T.MONTAGE[0] + 1.6, false, T.EXAM);
  block(g, t, T.EXAM, T.MISSED - 0.02, [[['EXAM ', WHITE], ['DAY.', GOLD]]], 300, 96, 0);
  if (id === 'missed') {
    block(g, t, T.MISSED, T.TV_OFF - 0.55, [[['SMALL EXCUSES.', WHITE]], [['BIG ', WHITE], ['COST.', GOLD]]], 300, 88, 104);
    wtag(CAL.x + CAL.w / 2, CAL.y - 34, 'MISSED', T.MISSED + 0.3, false);
    wtag(905, DESK.y - 60, '-$9,600 A YEAR', T.MISSED + 0.9, false);
  }
  if (id === 'turn') {
    block(g, t, T.TV_OFF - 0.45, T.PULL0 + 1.4, [[['NO EXCUSE ', WHITE], ['TONIGHT.', GOLD]]], 420, 76, 0);
    if (t >= T.PULL0 + 0.1 && t < T.PASSED - 0.05) counter(g, t, 'NIGHT ', T.nightAt(t), T.PULL0 + 0.1, T.PASSED - 0.05, 280);
    block(g, t, T.PULL0 + 1.5, T.PASSED - 0.05, [[['ONE ', WHITE], ['NIGHT', GOLD], [' AT A TIME.', WHITE]]], 410, 64, 0);
    if (st && t >= T.PASSED) { wtag(CAL.x + CAL.w / 2, CAL.y - 34, 'PASSED', T.PASSED + 0.2, true); wtag(905, DESK.y - 60, 'RAISE +$800/MO', T.PASSED + 0.6, true); }
  }
  closing(g, t, T.END, [[['EVERY EXCUSE', WHITE]], [['HAS A ', WHITE], ['PRICE.', GOLD]]], 300, 86, 104);
}
