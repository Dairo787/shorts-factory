// "The Extra Bowl": one small kitchen at night. Left: the front door (delivery bags pile up beside it), the table and
// chair under a pendant lamp, a wall clock. Middle: the stove with a pot under a range hood. Right: a counter with a jar
// and the fridge. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, bulbGlass, bulbE, dust, sparks, block, tag, tagPos, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -400, X1 = 1400, TOP = 640, LAMP = [290, 1010];
let SKY;
export function init() { initPost(); SKY = makeSkyline(900, 61); }
const tiredCold = t => (ss(T.IN2, T.IN2 + 0.6, t) * (1 - ss(T.COOK - 0.01, T.COOK, t)));
const goldFridge = t => t >= T.INFR - 0.1;                            // a covered bowl waits inside from here on

// ---------- props ----------
function bowl(g, x, y, lid, steam, t) {                               // (x, y) = bottom centre
  g.fillStyle = '#d8cfc0'; g.beginPath(); g.moveTo(x - 24, y - 20); g.quadraticCurveTo(x, y + 8, x + 24, y - 20); g.closePath(); g.fill();
  g.fillStyle = '#a86a30'; g.beginPath(); g.ellipse(x, y - 20, 24, 5, 0, 0, TAU); g.fill();
  if (lid) { g.fillStyle = '#e8b040'; g.beginPath(); g.ellipse(x, y - 22, 26, 7, 0, Math.PI, TAU); g.fill(); g.fillRect(x - 4, y - 34, 8, 6); }
  if (steam) { g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; for (let k = -1; k <= 1; k++) { g.beginPath();
    for (let j = 0; j < 8; j++) { const yy = y - 28 - j * 6, xx = x + k * 10 + Math.sin(t * 4 + j * 0.9 + k) * 4; j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } }
}
function bag(g, x, y, k) {
  g.save(); g.translate(x, y); g.rotate((hash(k + 2) - 0.5) * 0.12);
  g.fillStyle = '#c8b898'; g.fillRect(-20, -46, 40, 46); g.fillStyle = '#b02a22'; g.fillRect(-20, -30, 40, 10);
  g.strokeStyle = '#6a5a48'; g.lineWidth = 2; g.beginPath(); g.arc(0, -46, 8, Math.PI, 0); g.stroke(); g.restore();
}
const bagPos = k => [175 + (k % 2) * 44 - Math.floor(k / 4) * 8, F - Math.floor(k / 2) % 2 * 46 - (k >= 4 ? 0 : 0)];
function bags(g, t) {
  const n = t >= T.COOK ? 0 : T.bagsAt(t);
  for (let k = 0; k < n; k++) { const [x, y] = [163 + (k % 2) * 38, F - Math.floor(k / 2) * 44];
    const u = clamp((t - T.BAGT[k]) / 0.25); g.save(); g.translate(x, y); g.scale(eob(u), eob(u)); bag(g, 0, 0, k); g.restore(); }
}
function table(g) {
  const B = T.TABLE; g.fillStyle = '#5a3e2a'; g.fillRect(B.x0, B.y, B.x1 - B.x0, 14); g.fillStyle = 'rgba(255,220,180,0.2)'; g.fillRect(B.x0, B.y, B.x1 - B.x0, 3);
  g.fillStyle = '#2e2018'; g.fillRect(B.x0 + 14, B.y + 14, 10, F - B.y - 14); g.fillRect(B.x1 - 24, B.y + 14, 10, F - B.y - 14);
}
function chair(g) {
  const x = T.CHAIR; g.fillStyle = '#3a2a1e'; g.fillRect(x - 30, F - 66, 60, 10); g.fillRect(x - 26, F - 56, 7, 56); g.fillRect(x + 19, F - 56, 7, 56);
  g.fillRect(x + 26, F - 180, 8, 124);
}
function stove(g, t) {
  const S = T.STOVE; g.fillStyle = '#2a2a2e'; g.fillRect(S.x0, S.y, S.x1 - S.x0, F - S.y); g.fillStyle = '#3a3a40'; g.fillRect(S.x0 - 4, S.y, S.x1 - S.x0 + 8, 10);
  g.fillStyle = '#121214'; g.fillRect(S.x0 + 16, S.y + 40, S.x1 - S.x0 - 32, 80); g.fillStyle = '#5a5a60'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(S.x0 + 22 + k * 32, S.y + 24, 6, 0, TAU); g.fill(); }
  // range hood
  g.fillStyle = '#2a2a2e'; g.beginPath(); g.moveTo(S.x0 - 10, S.y - 260); g.lineTo(S.x1 + 10, S.y - 260); g.lineTo(S.x1 - 20, S.y - 310); g.lineTo(S.x0 + 20, S.y - 310); g.fill(); g.fillRect(S.x0 + 40, S.y - 480, S.x1 - S.x0 - 80, 172);
  // pot
  const [px, py] = T.POT; g.fillStyle = '#5a5e66'; rr(g, px - 44, py - 62, 88, 62, 6); g.fill(); g.fillStyle = '#3a3e46'; g.fillRect(px - 52, py - 52, 10, 6); g.fillRect(px + 42, py - 52, 10, 6);
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(px - 40, py - 60, 6, 56);
  if (cooking(t)) { g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 3; for (let k = -1; k <= 1; k++) { g.beginPath();
    for (let j = 0; j < 10; j++) { const yy = py - 66 - j * 8, xx = px + k * 20 + Math.sin(t * 4 + j + k) * 5; j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } }
}
const cooking = t => t < T.CARRY1 + 0.4 || (t >= T.COOK && t < T.CUT3) || (t >= T.YEAR[0] && t < T.END);
function counter(g, t) {
  const C = T.COUNTER; g.fillStyle = '#4a3424'; g.fillRect(C.x0, C.y, C.x1 - C.x0, F - C.y); g.fillStyle = '#6a5040'; g.fillRect(C.x0 - 4, C.y, C.x1 - C.x0 + 8, 10);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.strokeRect(C.x0 + 12, C.y + 30, C.x1 - C.x0 - 24, F - C.y - 50);
  // jar
  const [x, y] = T.JAR, s = T.savedAt(t), f = clamp(s / 2592);
  g.fillStyle = 'rgba(200,220,235,0.18)'; rr(g, x - 22, y - 62, 44, 62, 8); g.fill();
  if (s > 0) { const h = 8 + 48 * f; g.fillStyle = '#d9a23a'; rr(g, x - 19, y - 2 - h, 38, h, 6); g.fill(); }
  g.strokeStyle = 'rgba(230,240,250,0.5)'; g.lineWidth = 2; rr(g, x - 22, y - 62, 44, 62, 8); g.stroke(); g.fillStyle = '#6a5040'; g.fillRect(x - 18, y - 70, 36, 8);
}
function fridge(g, t) {
  const R = T.FRIDGE, w = R.x1 - R.x0, o = T.fridgeOpen(t);
  // inside
  g.fillStyle = '#1a1c22'; g.fillRect(R.x0, R.y0, w, F - R.y0);
  if (o > 0) {
    const gold = goldFridge(t); g.fillStyle = gold ? '#4a3a24' : '#2a3444'; g.fillRect(R.x0 + 8, R.y0 + 8, w - 16, F - R.y0 - 16);
    g.fillStyle = gold ? '#8a7048' : '#5a6a7a'; for (const y of [R.y0 + 110, R.y0 + 200, R.y0 + 270]) g.fillRect(R.x0 + 8, y, w - 16, 5);
    if (gold && !(t >= T.OPEN3 + 0.5 && t < T.YEAR[0])) bowl(g, R.x0 + 60, R.y0 + 200, true, false, t);
    if (!gold) { g.fillStyle = '#c8c0b0'; g.fillRect(R.x0 + 90, R.y0 + 250, 14, 20); }       // one lonely sauce bottle
  }
  // door: hinged on the right edge, swings open towards the viewer (drawn narrowing to the right)
  const dw = w * (1 - 0.82 * o);
  g.fillStyle = '#c8ccd0'; g.fillRect(R.x1 - dw, R.y0, dw, F - R.y0); g.fillStyle = '#a8acb0'; g.fillRect(R.x1 - dw, R.y0 + 96, dw, 4);
  g.fillStyle = '#5a5e66'; g.fillRect(R.x1 - dw + 10, R.y0 + 40, 6, 44); g.fillRect(R.x1 - dw + 10, R.y0 + 130, 6, 70);
  if (o > 0.05) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(R.x1 - dw, R.y0, dw, F - R.y0); }
  g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(R.x1 - dw, R.y0, 3, F - R.y0);
}
function door(g, t) {
  const D = T.DOOR, y0 = F - 260; g.fillStyle = '#1a1210'; g.fillRect(D.x0 - 10, y0 - 10, D.x1 - D.x0 + 20, 270);
  const open = (t >= T.IN2 - 0.2 && t < T.IN2 + 0.5) || (t >= T.IN3 - 0.2 && t < T.IN3 + 0.5) || (t >= T.BAG2 - 0.2 && t < T.BAG2 + 0.3);
  if (open) { g.fillStyle = '#2a2e48'; g.fillRect(D.x0, y0, D.x1 - D.x0, 260); g.fillStyle = '#4a3020'; g.fillRect(D.x0, y0, 20, 260); return; }
  g.fillStyle = '#4a3020'; g.fillRect(D.x0, y0, D.x1 - D.x0, 260);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(D.x0 + 14, y0 + 20, D.x1 - D.x0 - 28, 100); g.strokeRect(D.x0 + 14, y0 + 140, D.x1 - D.x0 - 28, 100);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(D.x1 - 14, F - 120, 5, 0, TAU); g.fill();
}
function clock(g, t) {
  const [x, y] = T.CLOCK, late = t >= T.CUT2 && t < T.COOK || t >= T.CUT3 && t < T.YEAR[0];
  g.fillStyle = '#e8e2d4'; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 4; g.stroke();
  const hh = late ? 11 : 7, a1 = (hh / 12) * TAU - Math.PI / 2, a2 = -Math.PI / 2 + (late ? 0.5 : 0);
  g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a1) * 16, y + Math.sin(a1) * 16); g.stroke();
  g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a2) * 24, y + Math.sin(a2) * 24); g.stroke();
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -900, X1 - X0, TOP + 900);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#30282a'); bw.addColorStop(1, '#3e3230'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 70) g.fillRect(x, TOP, 30, F - TOP);
  // tiles behind stove and counter
  g.fillStyle = 'rgba(255,240,220,0.05)'; for (let y = T.STOVE.y - 250; y < T.STOVE.y; y += 30) for (let x = 470; x < 900; x += 40) g.fillRect(x + 2, y + 2, 36, 26);
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 22, X1 - X0, 22); g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 20, X1 - X0, 20);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#46362a'); fl.addColorStop(1, '#14100c'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 500; y += 22 + k * 7, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  // window above the table
  const wx = 180, wy = 860, ww = 90, wh = 0; void wh;
  const W = [646, 800, 96, 140];
  g.fillStyle = '#17110f'; g.fillRect(W[0] - 10, W[1] - 10, W[2] + 20, W[3] + 20); const sk = g.createLinearGradient(0, W[1], 0, W[1] + W[3]); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270');
  g.fillStyle = sk; g.fillRect(W[0], W[1], W[2], W[3]); g.save(); g.beginPath(); g.rect(W[0], W[1], W[2], W[3]); g.clip(); g.drawImage(SKY, W[0] - 300, W[1] + W[3] - 180, 900, 240); g.restore();
  glass(g, W[0], W[1], W[2], W[3]); g.fillStyle = '#17110f'; g.fillRect(W[0] + W[2] / 2 - 3, W[1], 6, W[3]); g.fillStyle = '#2b2522'; g.fillRect(W[0] - 14, W[1] + W[3] + 8, W[2] + 28, 9);
  void wx; void wy; void ww;
  clock(g, t); door(g, t); stove(g, t); counter(g, t); fridge(g, t); chair(g);
  // pendant over the table
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(LAMP[0], TOP); g.lineTo(LAMP[0], LAMP[1] - 34); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(LAMP[0] - 40, LAMP[1] - 6); g.lineTo(LAMP[0] + 40, LAMP[1] - 6); g.lineTo(LAMP[0] + 18, LAMP[1] - 38); g.lineTo(LAMP[0] - 18, LAMP[1] - 38); g.fill(); bulbGlass(g, LAMP[0], LAMP[1], 1);
}

// ---------- lights ----------
function lights(t) {
  const c = tiredCold(t), pts = [], o = T.fridgeOpen(t), R = T.FRIDGE;
  pts.push({ x: LAMP[0], y: LAMP[1] + 60, r: 620, c: [1, 0.78, 0.52], I: lerp(0.7, 0.5, c) });
  pts.push({ x: 560, y: 1050, r: 480, c: [1, 0.74, 0.5], I: 0.35 });
  pts.push({ x: 700, y: 900, r: 900, c: [0.45, 0.55, 1], I: 0.12 + 0.3 * c });
  if (o > 0) pts.push({ x: R.x0 + 40, y: R.y0 + 160, r: 380, c: goldFridge(t) ? [1, 0.78, 0.42] : [0.6, 0.75, 1], I: 0.55 * o });
  if (T.savedAt(t) > 0) pts.push({ x: T.JAR[0], y: T.JAR[1] - 40, r: 260, c: [1, 0.76, 0.4], I: 0.2 + 0.35 * T.savedAt(t) / 2592 });
  return { pts, rects: [] };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), c = tiredCold(t), R = T.FRIDGE;
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.42, 0.34, c), lerp(0.39, 0.37, c), lerp(0.48, 0.55, c)],
    world: g2 => world(g2, t),
    items: [
      { y: 1, d: g2 => bags(g2, t) },
      { y: 2, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 3, d: g2 => { table(g2); held(g2, t, st); } },
    ],
    emissive: g2 => {
      bulbE(g2, LAMP[0], LAMP[1], lerp(0.9, 0.6, c), 1);
      const cone = g2.createLinearGradient(0, LAMP[1], 0, F); cone.addColorStop(0, `rgba(255,205,140,${lerp(0.15, 0.08, c)})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(LAMP[0] - 36, LAMP[1]); g2.lineTo(LAMP[0] + 36, LAMP[1]); g2.lineTo(LAMP[0] + 260, F); g2.lineTo(LAMP[0] - 260, F); g2.fill();
      const o = T.fridgeOpen(t); if (o > 0) glow(g2, R.x0 + 60, R.y0 + 170, 160, goldFridge(t) ? [1, 0.78, 0.42] : [0.55, 0.7, 1], 0.35 * o);
      if (t >= T.DROP - 0.05 && t < T.DROP + 1.4 && st) { const a = 1 - ss(T.DROP, T.DROP + 1.3, t), [x, y] = st.J.hF;
        glow(g2, x, y, 120, [1, 0.8, 0.45], 0.3 + 0.3 * a); glow(g2, x, y, 520, [1, 0.78, 0.4], 0.35 * a); sparks(g2, x, y - 20, T.DROP, t, [1, 0.85, 0.5], 22, 0.9); }
      if (st && st.s.bowl === 'lid') { const [x, y] = st.J.hF; glow(g2, x, y, 70, [1, 0.8, 0.45], 0.35); }
      if (st && st.s.act === 'phone') { const [x, y] = st.J.hF; glow(g2, x, y - 10, 50, [0.5, 0.7, 1], 0.5); }
      if (t >= T.BAG2 && t < T.COOK) glow(g2, 210, F - 50, 110 + 8 * T.bagsAt(t), [1, 0.25, 0.2], 0.2 + 0.03 * T.bagsAt(t));
      if (t >= T.KEPT + 0.3 && t < T.KEPT + 1.4) sparks(g2, T.JAR[0], T.JAR[1] - 60, T.KEPT + 0.3, t, [1, 0.85, 0.5], 16, 0.9);
      const s = T.savedAt(t); if (s > 0) glow(g2, T.JAR[0], T.JAR[1] - 30, 60 + 40 * s / 2592, [1, 0.78, 0.42], 0.3 + 0.4 * s / 2592);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}
function held(g, t, st) {
  // bowl or takeout on the table while he sits
  if (st && st.s.act === 'sit') {
    if (st.s.eat) bowl(g, T.BOWL_T[0], T.TABLE.y, false, true, t);
    if (st.s.tired) { g.fillStyle = '#c8b898'; g.fillRect(T.BOWL_T[0] - 22, T.TABLE.y - 44, 44, 44); g.fillStyle = '#b02a22'; g.fillRect(T.BOWL_T[0] - 22, T.TABLE.y - 30, 44, 10); }
  }
  if (!st) return; const [hx, hy] = st.J.hF, s = st.s;
  if (s.bowl && !(s.act === 'stand' && s.target && t > s.t1 - 0.15)) bowl(g, hx + s.face * 10, hy + 14, s.bowl === 'lid', s.bowl === 'hand', t);
  if (s.act === 'phone') { g.fillStyle = '#111'; rr(g, hx - 7, hy - 24, 14, 26, 3); g.fill(); g.fillStyle = '#6a8ac8'; g.fillRect(hx - 5, hy - 21, 10, 19); }
  if (s.act === 'paint') { g.strokeStyle = '#8a8e96'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx, hy); g.lineTo(T.POT[0] - 10, T.POT[1] - 40); g.stroke(); }
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counterT(g, t, parts, t0, t1, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id, R = T.FRIDGE;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 170, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const htag = (label, t0, gold, tEnd = 99, dy = 0) => { if (!st || t < t0 || t >= tEnd) return; const [x, y] = tagPos(st.J, cam); put(x, y - dy, label, t0, gold); };
  if (id === 'n1') {
    block(g, t, 0.3, T.CUT2, [[['HE COOKS', WHITE]], [['ONE ', WHITE], ['BOWL.', GOLD]]], 300, 100, 116);
    wtag(T.POT[0], T.POT[1] - 200, 'DINNER $3', 0.9, true, T.CARRY1 + 0.2);
    htag('NOTHING LEFT OVER', T.EAT1 + 0.2, false);
  }
  if (id === 'n2') {
    block(g, t, T.CUT2 + 0.1, T.OPEN2, [[['NEXT NIGHT: ', WHITE], ['LATE.', GOLD]]], 330, 96, 0);
    block(g, t, T.OPEN2 + 0.1, T.MONT[0], [[['TOO TIRED', WHITE]], [['TO ', WHITE], ['COOK.', GOLD]]], 300, 100, 116);
    wtag((R.x0 + R.x1) / 2, R.y0 - 60, 'EMPTY', T.OPEN2 + 0.3, false, T.PHONE2 + 0.8);
    htag('DELIVERY -$30', T.PHONE2 + 0.2, false, T.BAG2 + 0.4, 10);
    wtag(210, F - 160, '-$30', T.BAG2 + 0.1, false);
  }
  if (id === 'nights') {
    counterT(g, t, [['NIGHT ', WHITE], [String(T.nightAt(t)), GOLD]], T.MONT[0] + 0.05, T.COOK - 0.05);
    wtag(250, F - 200, `${T.bagsAt(t)} TIRED NIGHTS`, T.MONT[0] + 0.2, false);
    wtag(250, F - 270, 'DELIVERY ' + T.money(T.deliveryAt(t)), T.MONT[0] + 0.2, false);
  }
  if (id === 'cook') {
    block(g, t, T.COOK + 0.1, T.CUT3, [[['SO HE COOKS', WHITE]], [['ONE ', WHITE], ['MORE.', GOLD]]], 300, 100, 116);
    htag('TOMORROW', T.DROP + 0.1, true, T.INFR + 0.2, 10);
    wtag(R.x0 + 60, R.y0 - 60, 'READY', T.INFR + 0.1, true);
  }
  if (id === 'n3') {
    block(g, t, T.CUT3 + 0.1, T.OPEN3, [[['NEXT NIGHT: ', WHITE], ['LATE.', GOLD]]], 330, 96, 0);
    block(g, t, T.OPEN3 + 0.1, T.YEAR[0], [[['DINNER IN', WHITE]], [['2 ', GOLD], ['MINUTES.', WHITE]]], 300, 100, 116);
    wtag(R.x0 + 60, R.y0 - 60, 'IT\'S WAITING', T.OPEN3 + 0.3, true, T.OPEN3 + 1.3);
    htag('$3. NO DELIVERY', T.SIT3 + 0.1, true, 99, 10);
    wtag(T.JAR[0], T.JAR[1] - 130, '+$27 KEPT', T.KEPT + 0.3, true);
  }
  if (id === 'year') {
    counterT(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.YEAR[0] + 0.05, T.END - 0.05);
    wtag(T.JAR[0], T.JAR[1] - 130, 'SAVED ' + T.money(T.savedAt(t)), T.YEAR[0] + 0.2, true);
    wtag(R.x0 + 60, R.y0 - 60, 'ALWAYS ONE READY', T.YEAR[0] + 0.5, true);
  }
  if (id === 'end') {
    block(g, t, T.END + 0.1, T.CLOSE - 0.1, [[['ONE EXTRA BOWL.', WHITE]], [['$2,592 ', GOLD], ['A YEAR.', WHITE]]], 300, 92, 108);
    wtag(T.JAR[0], T.JAR[1] - 130, 'SAVED $2,592', T.END + 0.2, true);
    closing(g, t, T.CLOSE, [[['COOK ONE MORE TONIGHT.', WHITE]], [['TOMORROW IS ', WHITE], ['COVERED.', GOLD]]], 310, 76, 96);
  }
}
