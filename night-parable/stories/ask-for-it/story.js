// "Ask for It": a cutaway night street. Left: his small room (door, desk, laptop, pendant lamp). Middle: a lamp-lit gap
// between two open windows. Right: the client's office (desk with a paper pile, lamp, OFFICE neon). The invoice flies
// across as a paper plane, gets buried, and comes back as gold coins once he asks. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, glow, dust, neon, sparks, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -900, X1 = 2600, F = T.FEET, RED = '#ff5a5a', W = T.WIN;
let BR, SKY;
export function init() {
  initPost(); SKY = makeSkyline(2400, 64);
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1610, top: 420, h: 18, s: 28, l: 20 }, { x0: 1910, x1: 3500, top: 450, h: 205, s: 10, l: 16 }], { y0: 400, y1: 1440, S: 1.2, seed: 41 });
}
const warmRoom = t => (t < T.WAIT[0] ? 1 : t < T.TURN ? 1 - 0.55 * ss(T.WAIT[0], 15.0, t) : 0.45 + 0.55 * ss(T.COINS[0], T.PAIDS[2], t));

// ---------- props ----------
function plane(g, x, y, ang, gold, s = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.fillStyle = gold ? '#ffcf6a' : '#f2ede2'; g.beginPath(); g.moveTo(26, 0); g.lineTo(-22, -12); g.lineTo(-14, 0); g.lineTo(-22, 12); g.closePath(); g.fill();
  g.fillStyle = gold ? '#c88a2a' : '#b9b1a2'; g.beginPath(); g.moveTo(26, 0); g.lineTo(-14, 0); g.lineTo(-22, 12); g.closePath(); g.fill();
  g.restore();
}
function sheet(g, x, y, w, kind, a = 1) {   // flat paper lying on a desk, seen edge-on but tilted to read
  g.save(); g.globalAlpha = a; g.translate(x, y);
  g.fillStyle = kind === 'gold' ? '#ffcf6a' : '#efe9dc'; g.fillRect(-w / 2, -5, w, 5);
  g.restore();
}
function doc(g, x, y, label, col, stamp, s = 1) {   // upright paper held up / pinned: label line + optional stamp
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#f2ede2'; g.fillRect(-30, -40, 60, 80); g.fillStyle = 'rgba(60,50,40,0.35)'; for (let k = 0; k < 4; k++) g.fillRect(-22, -14 + k * 9, 44 - (k % 2) * 12, 3);
  g.fillStyle = col; g.font = '800 15px IT'; g.textAlign = 'center'; g.fillText(label, 0, -22);
  if (stamp) { g.save(); g.globalAlpha = stamp.a; g.rotate(-0.22); g.strokeStyle = stamp.col; g.lineWidth = 3; g.strokeRect(-27, 8, 54, 22); g.fillStyle = stamp.col; g.font = '800 14px IT'; g.fillText(stamp.txt, 0, 24); g.restore(); }
  g.restore();
}
function envelope(g, x, y, rot, paid) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = paid > 0.5 ? '#ffd27a' : '#e6ddd0'; g.fillRect(-26, -16, 52, 32); g.strokeStyle = paid > 0.5 ? '#a8742a' : '#c43a3a'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-26, -16); g.lineTo(0, 3); g.lineTo(26, -16); g.stroke();
  g.restore();
}
function laptop(g, t) {
  const x = T.LAPTOP, y = T.DESK.y; g.fillStyle = '#1c1c22'; g.fillRect(x - 40, y - 7, 80, 7);
  g.save(); g.translate(x + 30, y - 6); g.rotate(-0.28); g.fillStyle = '#26262e'; g.fillRect(-6, -62, 9, 62); g.restore();
  const on = t < T.WAIT[0] || t >= T.TURN ? 1 : 0.5; glowDot.push([x + 18, y - 34, on]);
}
let glowDot = [];
function chair(g, x, face) {
  g.fillStyle = '#2a1c13'; g.fillRect(x - 34, 1374, 68, 9); g.fillRect(x - 30, 1383, 6, 57); g.fillRect(x + 24, 1383, 6, 57);
  g.fillRect(x - face * 34 - (face > 0 ? 0 : 7), 1300, 7, 80);
}
function desk(g, d) {
  g.fillStyle = '#3b2a1e'; g.fillRect(d.x0, d.y, d.x1 - d.x0, 10); g.fillStyle = 'rgba(255,225,180,0.12)'; g.fillRect(d.x0, d.y, d.x1 - d.x0, 2);
  g.fillStyle = '#2a1c13'; g.fillRect(d.x0 + 10, d.y + 10, 9, F - d.y - 10); g.fillRect(d.x1 - 19, d.y + 10, 9, F - d.y - 10);
}
function pendant(g, x, y) {
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 700); g.lineTo(x, y - 24); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(x - 36, y); g.lineTo(x + 36, y); g.lineTo(x + 12, y - 24); g.lineTo(x - 12, y - 24); g.fill();
}
// how many sheets lie on the pile, where the invoice is
const pileN = t => 14 + (t >= T.BURY[0] + 0.1 ? 4 : 0) + (t >= T.BURY[1] + 0.1 ? 4 : 0);
function pile(g, t) {
  const [x, y] = T.PILE, n = pileN(t), inv = t >= T.LAND1 && t < T.DIG;
  for (let k = 0; k < n; k++) sheet(g, x + (hash(k * 3) - 0.5) * 16, y - k * 5, 70 + hash(k) * 10, 'w');
  if (inv) { const k = 14; g.fillStyle = '#fff6dc'; g.fillRect(x - 33 + (t >= T.BURY[0] + 0.1 ? 12 : 0), y - k * 5 - 5, 62, 5); }   // the invoice (a sheet on top, then a sliver under the new paper)
  if (t >= T.LAND2 && t < 20.4) sheet(g, x, y - n * 5, 64, 'gold');
}

// ---------- set ----------
function room(g, r, wall, warm) {
  g.fillStyle = wall; g.fillRect(r.x0, 700, r.x1 - r.x0, F - 700);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = r.x0 + 10; x < r.x1; x += 46) g.fillRect(x, 720, 20, F - 720);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(r.x0, 1250, r.x1 - r.x0, F - 1250); g.fillStyle = 'rgba(255,230,190,0.07)'; g.fillRect(r.x0, 1250, r.x1 - r.x0, 3);
  g.fillStyle = '#2c201a'; g.fillRect(r.x0, F, r.x1 - r.x0, 26); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(r.x0, F - 8, r.x1 - r.x0, 8);
  g.fillStyle = '#1a1310'; g.fillRect(r.x0 - 20, 690, r.x1 - r.x0 + 40, 14);   // ceiling slab
}
function sideWall(g, x0, x1, win) {
  g.fillStyle = '#211814'; g.fillRect(x0, 690, x1 - x0, F + 26 - 690);
  if (win) { g.fillStyle = '#121a2e'; g.fillRect(x0, W.y0, x1 - x0, W.y1 - W.y0); g.fillStyle = '#2e2420'; g.fillRect(x0 - 8, W.y1, x1 - x0 + 16, 10); g.fillRect(x0 - 8, W.y0 - 8, x1 - x0 + 16, 8); }
}
function world(g, t, cam) {
  sky(g, X0, X1, [1250, 160]);
  g.drawImage(SKY, cam[0] - 1200 - (cam[0] - 860) * 0.25, 640 + (cam[1] - 800) * 0.1, 2400, 440);
  g.drawImage(BR, X0, 400, X1 - X0, 1040);
  // gap between the buildings: alley ground, lamp
  g.fillStyle = '#34302e'; g.fillRect(700, F, 330, 26);
  g.fillStyle = '#121214'; g.fillRect(T.STREET - 5, 1010, 10, F - 1010); g.fillRect(T.STREET - 12, F - 12, 24, 12);
  g.fillStyle = '#18181b'; g.beginPath(); g.moveTo(T.STREET - 22, 1006); g.lineTo(T.STREET + 22, 1006); g.lineTo(T.STREET + 13, 986); g.lineTo(T.STREET - 13, 986); g.fill();
  // below the floors: foundations
  g.fillStyle = '#241a15'; g.fillRect(X0, F + 26, X1 - X0, 1200); g.fillStyle = 'rgba(255,220,180,0.05)'; for (let y = F + 60; y < F + 700; y += 44) g.fillRect(X0, y, X1 - X0, 2);
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F + 26, X1 - X0, 8); g.fillStyle = '#2e2b2a'; g.fillRect(700, F + 26, 330, 1200); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(700, F + 26, 6, 1200); g.fillRect(1024, F + 26, 6, 1200);
  const w = warmRoom(t);
  room(g, T.ROOM, `rgb(${lerp(52, 78, w) | 0},${lerp(52, 59, w) | 0},${lerp(64, 48, w) | 0})`, w);
  room(g, T.OFFICE, '#3c4440', 1);
  sideWall(g, 30, 60, false); sideWall(g, 690, 720, true); sideWall(g, 1010, 1040, true); sideWall(g, 1660, 1690, false);
  // his room: door, frame picture, desk, chair, laptop, lamp
  const d = T.DOOR; g.fillStyle = '#17110f'; g.fillRect(d - 66, 1130, 132, F - 1130); g.fillStyle = '#5a3524'; g.fillRect(d - 56, 1140, 112, F - 1140);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 42, 1160, 84, 110); g.fillRect(d - 42, 1290, 84, 120); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 42, 1290, 6, 0, TAU); g.fill();
  g.fillStyle = '#060506'; g.fillRect(d - 56, F - 6, 112, 6);
  g.fillStyle = '#2a1d16'; g.fillRect(250, 900, 100, 80); g.fillStyle = '#4c5a6a'; g.fillRect(258, 908, 84, 64); g.fillStyle = '#6a7a5a'; g.beginPath(); g.moveTo(258, 972); g.lineTo(290, 930); g.lineTo(320, 972); g.fill();
  desk(g, T.DESK); chair(g, T.CHAIR, 1); glowDot = []; laptop(g, t); pendant(g, T.LAMP[0], T.LAMP[1]);
  // office: filing cabinet, desk, chair, pile, lamp
  g.fillStyle = '#2a2e30'; g.fillRect(1080, 1200, 90, 240); g.fillStyle = 'rgba(0,0,0,0.3)'; for (const y of [1260, 1320, 1380]) g.fillRect(1080, y, 90, 3);
  g.fillStyle = '#8a8f92'; for (const y of [1230, 1290, 1350, 1410]) g.fillRect(1115, y, 20, 5);
  desk(g, T.ODESK); chair(g, T.OCHAIR, -1); pendant(g, T.OLAMP[0], T.OLAMP[1]);
  g.fillStyle = '#18181c'; g.fillRect(1400, T.ODESK.y - 6, 40, 6);
  pile(g, t);
  // OFFICE sign board
  g.fillStyle = '#141012'; g.fillRect(1072, 1092, 106, 40);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], w = warmRoom(t);
  rects.push({ x0: X0, y0: -1600, x1: X1, y1: 690, c: [0.5, 0.5, 0.62], I: 1 });
  rects.push({ x0: 720, y0: 690, x1: 1010, y1: F, c: [0.42, 0.45, 0.6], I: 0.6 });
  pts.push({ x: T.LAMP[0], y: T.LAMP[1] + 60, r: 640, c: lerp(0, 1, w) > 0.6 ? [1, 0.8, 0.56] : [0.75, 0.78, 0.95], I: 0.35 + 0.35 * w });
  pts.push({ x: T.OLAMP[0], y: T.OLAMP[1] + 60, r: 640, c: [1, 0.86, 0.66], I: 0.62 });
  pts.push({ x: T.STREET, y: 1010, r: 380, c: [1, 0.8, 0.55], I: 0.5 });
  pts.push({ x: 1125, y: 1113, r: 200, c: [0.4, 0.8, 1], I: 0.35 });
  if (t >= T.WAIT[0] && t < T.TURN) pts.push({ x: 250, y: 1420, r: 220 + 60 * T.BILLS.filter(b => t >= b.t + 0.5).length, c: [1, 0.3, 0.25], I: 0.35 });
  if (t >= T.TURN) pts.push({ x: T.PAPER[0], y: 1300, r: 360, c: [1, 0.76, 0.42], I: 0.45 * (1 - 0.6 * ss(T.TURN + 1, T.TURN + 3, t)) });
  if (t >= T.COINS[0]) pts.push({ x: 400, y: 1300, r: 520, c: [1, 0.76, 0.42], I: 0.35 * ss(T.COINS[0], T.PAIDS[2], t) });
  return { pts, rects };
}

// ---------- moving things ----------
const fly = (a, b, u, arc) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - arc * 4 * u * (1 - u)];
function flight(g, t0, t1, a, b, gold, s = 2.3) {
  if (t < t0 || t > t1) return; const u = (t - t0) / (t1 - t0), [x, y] = fly(a, b, eio(u) * 0.3 + u * 0.7, 160), [x2, y2] = fly(a, b, Math.min(1, eio(u) * 0.3 + u * 0.7 + 0.02), 160);
  plane(g, x, y, Math.atan2(y2 - y, x2 - x), gold, s); if (gold) glow(g, x, y, 60, [1, 0.78, 0.4], 0.5);
}
let t = 0;
// bills slide in under the door and land in a pile beside the chair
const BILL_AT = [[250, 1432, 0.12], [272, 1426, -0.1], [236, 1420, 0.25]];
function billPos(k, tt) {
  const b = T.BILLS[k], u = clamp((tt - b.t) / 0.5); if (tt < b.t) return null;
  const [x, y, r] = BILL_AT[k]; return { x: lerp(T.DOOR + 40, x, eio(u)), y: lerp(F - 4, y, eio(u)), r: r * u };
}

// ---------- frame ----------
export function drawFrame(g, tt) {
  t = tt; const cam = camAt(T.SHOTS, t), z = cam[2], st = charAt(T.HERO, t), sc = charAt(T.CLIENT, t), L = lights(t), w = warmRoom(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.3, 0.36, w), lerp(0.31, 0.34, w), lerp(0.42, 0.4, w)],
    world: g2 => world(g2, t, cam),
    items: [
      { y: 1300, d: g2 => { // things on the floor / desk
        T.BILLS.forEach((b, k) => { const p = billPos(k, t); if (p) envelope(g2, p.x, p.y, p.r, T.PAIDS[k] <= t ? 1 : 0); });
        if (t >= T.TURN - 0.05 && t < 17.7) sheet(g2, T.PAPER[0], T.PAPER[1], 56, 'gold');
        if (t >= T.CALL[1] + 0.3 && t < 16.6) { g2.fillStyle = '#0c0c10'; rr(g2, 420, T.DESK.y - 5, 28, 5, 2); g2.fill(); } } },
      { y: 1442, d: g2 => { if (st) figure(g2, st, L, { cap: true }); if (sc) figure(g2, sc, L, {}); } },
      { y: 1450, d: g2 => { // held things
        if (st && t >= 3.0 && t < T.THROW1) doc(g2, st.J.hF[0] + 8, st.J.hF[1] - 10, '$2,000', '#1a1410', null, 0.5);
        if (st && t >= 16.6 && t < 17.7) { const [x, y] = st.J.hF; g2.fillStyle = '#5a3524'; g2.fillRect(x - 5, y - 16, 10, 18); g2.fillStyle = '#c9a35a'; g2.fillRect(x - 11, y + 2, 22, 7); }
        if (st && t >= 17.7 && t < T.THROW2) doc(g2, st.J.hF[0] + 8, st.J.hF[1] - 10, 'REMINDER', '#a8742a', null, 0.5);
        if (st && ((t >= 8.0 && t < T.CALL[1] + 0.3))) { const [x, y] = st.J.hF; g2.save(); g2.translate(x + 2, y - 6); g2.rotate(-0.35); g2.fillStyle = '#0c0c10'; rr(g2, -7, -13, 14, 26, 3); g2.fill(); g2.fillStyle = '#7fa6ff'; g2.fillRect(-5, -10, 10, 19); g2.restore(); }
        if (sc && t < T.BURY[1] + 0.3 || (sc && t >= 6.75 && t < 19.6)) { const [x, y] = sc.J.hF; g2.fillStyle = '#0c0c10'; rr(g2, x - 7, y - 19, 14, 26, 3); g2.fill(); }
        if (sc) for (const b of T.BURY) if (t >= b - 0.4 && t < b + 0.1) { g2.fillStyle = '#efe9dc'; g2.fillRect(sc.J.hF[0] - 34, sc.J.hF[1] - 6, 60, 10); }
        // the dug-out invoice: rises from the pile, gets stamped PAID
        if (t >= T.DIG && t < 22.4) { const u = ss(T.DIG, T.DIG + 0.4, t); doc(g2, lerp(T.PILE[0], 1380, u), lerp(T.PILE[1] - 70, 1220, u), '$2,000', '#1a1410',
          t >= T.STAMP2 ? { txt: 'PAID', col: '#2f9a4a', a: ss(T.STAMP2, T.STAMP2 + 0.1, t) } : null, 0.9); }
        flight(g2, T.THROW1, T.LAND1, [610, 1200], [T.PILE[0], T.PILE[1] - 80], false);
        flight(g2, T.THROW2, T.LAND2, [610, 1200], [T.PILE[0], T.PILE[1] - 120], true);
        T.CYCLES.forEach(c => flight(g2, c, c + 0.42, [610, 1200], [T.PILE[0], T.PILE[1] - 120], false, 2.3)); } },
    ],
    emissive: g2 => {
      const lamp = (x, y, a) => { glow(g2, x, y - 6, 90, [1, 0.85, 0.6], a); const cone = g2.createLinearGradient(0, y, 0, y + 540); cone.addColorStop(0, `rgba(255,205,140,${0.16 * a})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
        g2.fillStyle = cone; g2.beginPath(); g2.moveTo(x - 34, y); g2.lineTo(x + 34, y); g2.lineTo(x + 300, y + 540); g2.lineTo(x - 300, y + 540); g2.fill(); };
      lamp(T.LAMP[0], T.LAMP[1], 0.4 + 0.5 * w); lamp(T.OLAMP[0], T.OLAMP[1], 0.85);
      glow(g2, T.STREET, 1000, 70, [1, 0.85, 0.6], 0.8); const cone = g2.createLinearGradient(0, 1006, 0, F); cone.addColorStop(0, 'rgba(255,205,140,0.18)'); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.STREET - 16, 1006); g2.lineTo(T.STREET + 16, 1006); g2.lineTo(T.STREET + 120, F); g2.lineTo(T.STREET - 120, F); g2.fill();
      neon(g2, 'OFFICE', 1125, 1113, 24, [0.45, 0.85, 1], 1, z);
      for (const [x, y, a] of glowDot) glow(g2, x - 8, y, 70, [0.6, 0.75, 1], 0.4 * a);
      // the invoice glows while it is on top; then a faint red pulse while buried
      if (t >= T.LAND1 && t < T.BURY[0] + 0.1) glow(g2, T.PILE[0], T.PILE[1] - 75, 60, [1, 0.95, 0.8], 0.5);
      if (t >= T.BURY[1] + 0.2 && t < T.LAND2) glow(g2, T.PILE[0], T.PILE[1] - 70, 70, [1, 0.3, 0.25], 0.3 + 0.12 * Math.sin(t * 5));
      // bills: red glows
      if (t < T.TURN + 99) T.BILLS.forEach((b, k) => { const p = billPos(k, t); if (!p) return; const paid = t >= T.PAIDS[k];
        glow(g2, p.x, p.y - 6, 70, paid ? [1, 0.78, 0.4] : [1, 0.25, 0.2], paid ? 0.4 + 0.5 * Math.max(0, 1 - (t - T.PAIDS[k]) / 0.6) : t < T.TURN || t < T.COINS[0] ? 0.45 : 0.3);
        if (paid && t < T.PAIDS[k] + 0.8) sparks(g2, p.x, p.y - 6, T.PAIDS[k], t, [1, 0.85, 0.5], 12, 0.8); });
      // the turn: gold flash at the stamp
      if (t >= T.TURN && t < T.TURN + 1.4) { const u = (t - T.TURN) / 1.4; glow(g2, T.PAPER[0], T.PAPER[1] - 10, 260, [1, 0.78, 0.4], 0.8 * (1 - u)); sparks(g2, T.PAPER[0], T.PAPER[1] - 10, T.TURN, t, [1, 0.85, 0.5], 22, 1.0); }
      if (t >= T.STAMP2 && t < T.STAMP2 + 1.0) { glow(g2, 1380, 1220, 160, [1, 0.8, 0.45], 0.7 * (1 - (t - T.STAMP2))); sparks(g2, 1380, 1220, T.STAMP2, t, [1, 0.85, 0.5], 16, 0.9); }
      // coins back across the gap: the big payment, then one burst per month
      const stream = (t0, t1, n, a, b) => { for (let k = 0; k < n; k++) { const tc = t0 + (t1 - t0 - 0.7) * k / Math.max(1, n - 1), u = (t - tc) / 0.7; if (u < 0 || u > 1) continue;
        const [x, y] = fly(a, b, u, 150); glow(g2, x, y, 34, [1, 0.8, 0.4], 0.9); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 11, 0, TAU); g2.fill(); } };
      stream(T.COINS[0], T.COINS[1] + 0.4, 10, [1380, 1220], [600, 1230]);
      T.CYCLES.forEach(c => stream(c + 0.42, c + 0.42 + 0.9, 3, [1300, 1250], [600, 1230]));
      // bills turning gold: coins travel from him to each bill
      T.PAIDS.forEach((p, k) => { const u = (t - (p - 0.35)) / 0.35; if (u < 0 || u > 1) return; const b = BILL_AT[k], [x, y] = fly([470, 1300], [b[0], b[1] - 6], u, 80);
        glow(g2, x, y, 22, [1, 0.8, 0.4], 0.9); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 6, 0, TAU); g2.fill(); });
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, cam, st, sc),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, dur = 1.6, size = 46) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 230, 850), sy - 20 - 60 * eio(u)); const s = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(s, s); g.globalAlpha = 1 - ss(0.72, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, cam, st, sc) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const htag = (S, label, t0, gold, tEnd = 99) => { if (!S || t < t0 || t >= tEnd) return; const [x, y] = tagPos(S.J, cam); tag(g, clamp(x, 220, 860), y, label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 220, 860), sy, label, t0, t, zt, gold); };
  block(g, t, 0.3, 3.5, [[['THE JOB', WHITE]], [['IS ', WHITE], ['DONE.', GOLD]]], 300, 96, 110);
  if (id === 'work') htag(st, 'JOB DONE', 1.0, true);
  block(g, t, 3.7, 5.55, [[['HE SENDS', WHITE]], [['THE ', WHITE], ['INVOICE.', GOLD]]], 300, 92, 106);
  if (id === 'send') wtag(1300, 1150, 'INVOICE $2,000', T.LAND1 - 0.1, false);
  block(g, t, 5.7, 7.95, [[['IT GETS', WHITE]], [['BURIED.', RED]]], 300, 96, 110);
  if (id === 'office') wtag(T.PILE[0] - 20, T.PILE[1] - 190, 'UNPAID', 6.9, false);
  dayCounter(g, t, T.WAIT[0], T.WAIT[1] - 0.6, 'DAY ', 1, 30, T.WAIT[1]);
  if (id === 'wait') {
    block(g, t, 8.3, 11.4, [[['HE ', WHITE], ['WAITS.', GOLD]]], 470, 84, 0);
    htag(st, 'BANK $60', 8.6, false, T.CALL[0]);
    T.BILLS.forEach(b => float(g, cam, 250, 1340, b.label + ' ' + T.money(b.n), RED, b.t + 0.45, 1.5, 44));
    if (t >= T.BILLS[0].t + 0.5) wtag(150, 1100, 'BILLS ' + T.money(T.billsAt(t)), T.BILLS[0].t + 0.5, false);
    block(g, t, T.CALL[0], 14.95, [[['HE ', WHITE], ['DOESN\'T', GOLD], [' ASK.', WHITE]]], 470, 84, 0);
  }
  if (id === 'broke') block(g, t, 15.05, 16.55, [[['$2,000', GOLD], [' EARNED.', WHITE]], [['$0', RED], [' PAID.', WHITE]]], 300, 92, 108);
  block(g, t, T.TURN - 0.05, 19.55, [[['THIS TIME,', WHITE]], [['HE ', WHITE], ['ASKS.', GOLD]]], 300, 96, 110);
  if (id === 'turn' && t >= T.TURN) wtag(T.PAPER[0], T.PAPER[1] - 120, 'REMINDER', T.TURN + 0.15, true);
  if (id === 'found') { wtag(1380, 1100, 'INVOICE $2,000', T.DIG + 0.2, true); }
  block(g, t, T.STAMP2, 23.75, [[['IT GETS ', WHITE], ['PAID.', GOLD]]], 300, 100, 0);
  if (id === 'pay') { htag(st, '+$2,000', T.COINS[0] + 0.6, true); }
  if (id === 'bills') { block(g, t, 23.9, 26.35, [[['BILLS ', WHITE], ['PAID.', GOLD]]], 300, 100, 0); htag(st, 'BANK $980', 25.4, true); }
  dayCounter(g, t, T.MONTHS[0], T.MONTHS[1], 'MONTH ', 1, 6, END_T);
  if (id === 'always') { block(g, t, 26.6, END_T, [[['NOW HE', WHITE]], [['ALWAYS ', WHITE], ['ASKS.', GOLD]]], 470, 80, 96); }
  if (id === 'always' || id === 'end') htag(st, 'PAID ' + T.money(T.paidAt(t)), 26.7, true);
  closing(g, t, T.END, [[['YOU ', WHITE], ['EARNED', GOLD], [' IT.', WHITE]], [['ASK FOR IT.', WHITE]]], 310, 92, 108);
}
const END_T = T.END - 0.1;
