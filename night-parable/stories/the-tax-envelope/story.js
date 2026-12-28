// "The Tax Envelope": one room at night. Front door with a brass mail slot on the left, a 12-month calendar strip on
// the wall, a pendant lamp; on the right the pile of year-1 purchases grows and then leaves through the door. In year 2
// a gold TAX envelope pinned on the wall fills a quarter of every payment. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, dust, sparks, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1900, F = T.FEET, RED = '#ff5a5a';
let SKY;
export function init() { initPost(); SKY = makeSkyline(1400, 77); }
let t = 0;
const cold = () => (t < T.RED1 + 0.2 ? 0 : t < T.TURN ? ss(T.RED1 + 0.2, T.RED1 + 1.0, t) * (1 - ss(16.6, T.TURN, t)) : 0);
const envLv = () => (t < T.HITS[0] ? 0 : ss(T.HITS[0], T.HITS[0] + 0.15, t));
const envFill = () => (t < T.Y2[0] ? 0 : t < T.TAKE + 0.3 ? T.taxN(t) / 12 : 1);
const envOnWall = () => t >= T.HITS[0] && t < T.TAKE + 0.2;

// ---------- props ----------
function letter(g, x, y, rot, kind, s = 1) {     // kind: 'pay' | 'red' | 'paid'
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = kind === 'red' ? '#d8463e' : kind === 'paid' ? '#ffd27a' : '#efe9dc'; g.fillRect(-24, -15, 48, 30);
  g.strokeStyle = kind === 'red' ? '#7a1a16' : kind === 'paid' ? '#a8742a' : '#b8ae9c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, -15); g.lineTo(0, 3); g.lineTo(24, -15); g.stroke();
  if (kind === 'pay') { g.fillStyle = '#d4a23e'; g.fillRect(6, 4, 14, 7); }
  g.restore();
}
function taxEnvelope(g, x, y, fill, a) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y);
  const th = 6 + 22 * fill;
  g.fillStyle = '#7a5a2a'; g.fillRect(-46, -30 - th * 0.3, 92, 62 + th * 0.3);
  g.fillStyle = '#e8b456'; g.fillRect(-44, -28 - th * 0.3, 88, 58 + th * 0.3);
  if (fill > 0) { g.fillStyle = '#5a8a4a'; for (let k = 0; k < Math.ceil(fill * 6); k++) g.fillRect(-36 + k * 3, -36 - th * 0.3 - k * 1.5, 70, 10); }   // bills sticking out
  g.fillStyle = '#e8b456'; g.fillRect(-44, -18, 88, 48);
  g.strokeStyle = '#a8742a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-44, -18); g.lineTo(0, 8); g.lineTo(44, -18); g.stroke();
  g.fillStyle = '#3a2a14'; g.font = '800 22px IT'; g.textAlign = 'center'; g.fillText('TAX', 0, 26);
  g.restore();
}
function item(g, it, a = 1, dx = 0, dy = 0, rot = 0) {
  const [k, x, y, w, h, c] = it; g.save(); g.globalAlpha = a; g.translate(x + dx, y + dy); g.rotate(rot);
  if (k === 'tv') { g.fillStyle = '#1a1c22'; g.fillRect(-w / 2, -h, w, h - 10); g.fillStyle = '#2a3a5a'; g.fillRect(-w / 2 + 7, -h + 7, w - 14, h - 24); g.fillStyle = 'rgba(160,200,255,0.25)'; g.fillRect(-w / 2 + 7, -h + 7, (w - 14) * 0.35, h - 24);
    g.fillStyle = '#121216'; g.fillRect(-20, -10, 40, 10); }
  else if (k === 'box') { g.fillStyle = c; g.fillRect(-w / 2, -h, w, h); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(-w / 2, -h, w, 5); g.fillStyle = 'rgba(255,240,200,0.35)'; g.fillRect(-4, -h, 8, h); }
  else { g.fillStyle = c; g.beginPath(); g.moveTo(-w / 2, -h * 0.82); g.lineTo(w / 2, -h * 0.82); g.lineTo(w / 2 + 3, 0); g.lineTo(-w / 2 - 3, 0); g.closePath(); g.fill();
    g.strokeStyle = '#1a1414'; g.lineWidth = 3; g.beginPath(); g.arc(0, -h * 0.82, w * 0.24, Math.PI, TAU); g.stroke(); }
  g.restore();
}
function calendar(g) {
  const { x0, y, w } = T.CAL, n = T.monthLit(t), apr = (t >= T.APRIL && t < T.TURN) || (t >= T.APRIL2);
  g.fillStyle = '#e6ddcc'; g.fillRect(x0 - 10, y - 50, 12 * w + 20, 110); g.fillStyle = '#9a3a32'; g.fillRect(x0 - 10, y - 50, 12 * w + 20, 18);
  'JFMAMJJASOND'.split('').forEach((m, k) => {
    const lit = k < n && !(t >= T.APRIL && t < T.TURN), isApr = apr && k === 3;
    g.fillStyle = isApr ? (t >= T.PAID ? '#e8b456' : '#d8463e') : lit ? (t >= T.Y2[0] ? '#e8b456' : '#a89878') : '#f4eee2'; g.fillRect(x0 + k * w + 3, y - 26, w - 6, 74);
    g.fillStyle = '#3a2e24'; g.font = '800 24px IT'; g.textAlign = 'center'; g.fillText(m, x0 + k * w + w / 2, y + 20);
  });
}

// ---------- set ----------
function world(g) {
  const c = cold();
  g.fillStyle = `rgb(${lerp(80, 52, c) | 0},${lerp(60, 52, c) | 0},${lerp(46, 66, c) | 0})`; g.fillRect(X0, -1400, X1 - X0, F + 1400);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 46) g.fillRect(x, 300, 20, F - 300);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(X0, 1250, X1 - X0, F - 1250); g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(X0, 1250, X1 - X0, 4);
  g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = X0; x < X1; x += 90) g.fillRect(x, 1258, 3, F - 1258);
  // window on the far right with the city
  const wx = 1170, wy = 960, ww = 180, wh = 200; const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4a78'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.drawImage(SKY, wx - 300, wy + wh - 140, 900, 290); g.fillStyle = `rgb(${lerp(80, 52, c) | 0},${lerp(60, 52, c) | 0},${lerp(46, 66, c) | 0})`; g.fillRect(wx + ww, wy - 20, 400, wh + 40);
  g.fillStyle = '#17110f'; g.fillRect(wx - 10, wy - 10, ww + 20, 10); g.fillRect(wx - 10, wy + wh, ww + 20, 12); g.fillRect(wx - 10, wy, 10, wh); g.fillRect(wx + ww, wy, 10, wh); g.fillRect(wx + ww / 2 - 4, wy, 8, wh);
  glass(g, wx, wy, ww, wh);
  // floor
  g.fillStyle = '#2c201a'; g.fillRect(X0, F, X1 - X0, 800); g.fillStyle = 'rgba(255,220,180,0.05)'; for (let y = F + 30; y < F + 700; y += 46) g.fillRect(X0, y, X1 - X0, 2);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X0, F - 10, X1 - X0, 10);
  // door with mail slot
  const d = T.DOOR; g.fillStyle = '#17110f'; g.fillRect(d - 72, 1110, 144, F - 1110); g.fillStyle = '#5a3524'; g.fillRect(d - 62, 1120, 124, F - 1120);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 48, 1140, 96, 120); g.fillRect(d - 48, 1330, 96, 95); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 46, 1300, 6, 0, TAU); g.fill();
  g.fillStyle = '#b8924a'; g.fillRect(T.SLOT[0] - 30, T.SLOT[1] - 8, 60, 16); g.fillStyle = '#120c0a'; g.fillRect(T.SLOT[0] - 24, T.SLOT[1] - 3, 48, 6);
  // the door opens a crack while things are sold
  if (t >= T.SELL[0] - 0.2 && t < T.SELL[1] + 0.3) { const o = ss(T.SELL[0] - 0.2, T.SELL[0], t) * (1 - ss(T.SELL[1], T.SELL[1] + 0.3, t)); g.fillStyle = `rgba(10,12,24,${o})`; g.fillRect(d - 62, 1120, 124 * o, F - 1120); }
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(T.LAMP[0], 300); g.lineTo(T.LAMP[0], T.LAMP[1] - 26); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(T.LAMP[0] - 38, T.LAMP[1]); g.lineTo(T.LAMP[0] + 38, T.LAMP[1]); g.lineTo(T.LAMP[0] + 13, T.LAMP[1] - 26); g.lineTo(T.LAMP[0] - 13, T.LAMP[1] - 26); g.fill();
  calendar(g);
  // a nail for the envelope
  g.fillStyle = '#1a1412'; g.beginPath(); g.arc(T.ENV[0], T.ENV[1] - 34, 4, 0, TAU); g.fill();
}
// purchases: item k pops in at M1[k]+0.5, leaves at SOLD[k] (flies out of the door)
function pile(g) {
  T.ITEMS.forEach((it, k) => {
    const tin = T.M1[k] + 0.5; if (t < tin) return;
    const ts = T.SOLD[k];
    if (t < ts) { const u = clamp((t - tin) / 0.3); const s = 0.6 + 0.4 * eob(u); g.save(); g.translate(it[1], it[2]); g.scale(s, s); g.translate(-it[1], -it[2]); item(g, it, ss(0, 0.3, u)); g.restore(); return; }
    const u = (t - ts) / 0.55; if (u > 1) return;
    const dx = lerp(0, T.DOOR - it[1], eio(u)), dy = -160 * 4 * u * (1 - u) + lerp(0, 1420 - it[2], u);
    item(g, it, 1 - ss(0.75, 1, u), dx, dy, -u * 0.6);
  });
}

// ---------- lights ----------
function lights() {
  const pts = [], rects = [], c = cold();
  pts.push({ x: T.LAMP[0], y: T.LAMP[1] + 60, r: 900, c: c > 0.5 ? [0.7, 0.75, 0.95] : [1, 0.8, 0.56], I: 0.66 - 0.25 * c });
  rects.push({ x0: 1170, y0: 960, x1: 1350, y1: 1160, c: [0.7, 0.75, 1], I: 0.4 });
  if (c > 0) pts.push({ x: 230, y: 1380, r: 600, c: [1, 0.25, 0.2], I: 0.45 * c });
  if (t >= T.RED2 && t < T.PAID) pts.push({ x: 225, y: 1420, r: 260, c: [1, 0.3, 0.25], I: 0.3 });
  if (envLv() > 0) pts.push({ x: T.ENV[0], y: T.ENV[1], r: 220 + 240 * envFill(), c: [1, 0.76, 0.42], I: 0.35 + 0.25 * envFill() });
  if (t >= T.PAID) pts.push({ x: 300, y: 1300, r: 600, c: [1, 0.76, 0.42], I: 0.4 * ss(T.PAID, T.PAID + 0.6, t) });
  return { pts, rects };
}

// ---------- moving letters ----------
const fly = (a, b, u, arc) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - arc * 4 * u * (1 - u)];
function letters(g, st) {
  const hand = st ? [st.J.hF[0], st.J.hF[1]] : [300, 1250];
  // first payment: through the slot into his hand, held until the montage
  if (t >= T.PAY0 && t < T.Y1[0] - 0.2) { const u = clamp((t - T.PAY0) / 0.5); const [x, y] = u < 1 ? fly(T.SLOT, hand, u, 60) : hand; letter(g, x, y, 0, 'pay', 1.3); }
  // year 1: payments fly from the slot over his head to the pile
  T.M1.forEach((m, k) => { const u = (t - m) / 0.5; if (u < 0 || u > 1) return; const it = T.ITEMS[k], [x, y] = fly(T.SLOT, [it[1], it[2] - it[4] / 2], u, 240); letter(g, x, y, u * 4, 'pay', 1.3); });
  // red tax letters: slide in on the floor, held up, then paid
  for (const [r0, pickT] of [[T.RED1, T.PICK1 - 0.1], [T.RED2, 99]]) {
    if (t < r0) continue; const u = clamp((t - r0) / 0.4), p = [lerp(T.SLOT[0], 225, eio(u)), lerp(T.SLOT[1], 1430, eio(u))];
    if (t < pickT || pickT === 99) letter(g, p[0], p[1], u * 0.2, r0 === T.RED2 && t >= T.PAID ? 'paid' : 'red', 1.5);
    else if (t < 14.3) letter(g, hand[0] - 10, hand[1] - 14, -0.2, 'red', 1.5);
  }
  // year 2: payment into his hand, a quarter to the envelope
  T.M2.forEach((m, k) => { const u = (t - m) / 0.3; if (u >= 0 && u <= 1) { const [x, y] = fly(T.SLOT, [400 + 40, 1260], u, 80); letter(g, x, y, 0, 'pay', 1.3); } });
  // gold envelope: on the wall, then in his hand
  if (envOnWall()) taxEnvelope(g, T.ENV[0], T.ENV[1], envFill(), envLv());
  else if (t >= T.TAKE + 0.2 && t < 31.0 && st) taxEnvelope(g, hand[0] + st.J.face * 10, hand[1] + 6, 1, 1);
  else if (t >= 31.0) taxEnvelope(g, 225, 1405, 0, 1 - ss(31.0, 31.4, t));
}

// ---------- frame ----------
export function drawFrame(g, tt) {
  t = tt; const cam = camAt(T.SHOTS, t), z = cam[2], st = charAt(T.HERO, t), L = lights(), c = cold();
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.38, 0.3, c), lerp(0.36, 0.3, c), lerp(0.43, 0.46, c)],
    world: g2 => world(g2),
    items: [
      { y: 1300, d: g2 => pile(g2) },
      { y: 1442, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 1450, d: g2 => letters(g2, st) },
    ],
    emissive: g2 => {
      glow(g2, T.LAMP[0], T.LAMP[1] - 6, 90, [1, 0.85, 0.6], 0.85 - 0.4 * c);
      const cone = g2.createLinearGradient(0, T.LAMP[1], 0, T.LAMP[1] + 620); cone.addColorStop(0, `rgba(255,205,140,${0.15 * (1 - 0.6 * c)})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMP[0] - 34, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 34, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 380, T.LAMP[1] + 620); g2.lineTo(T.LAMP[0] - 380, T.LAMP[1] + 620); g2.fill();
      // year 1: each purchase pops with a short white flash
      T.M1.forEach((m, k) => { const tin = m + 0.5, it = T.ITEMS[k]; if (t >= tin && t < tin + 0.4) glow(g2, it[1], it[2] - it[4] / 2, 80, [1, 0.9, 0.75], 0.5 * (1 - (t - tin) / 0.4)); });
      // red letters pulse
      if (t >= T.RED1 && t < 14.3) { const [x, y] = t < T.PICK1 - 0.1 ? [225, 1430] : [st ? st.J.hF[0] - 10 : 290, st ? st.J.hF[1] - 14 : 1250]; glow(g2, x, y, 90, [1, 0.25, 0.2], 0.55 + 0.15 * Math.sin(t * 6)); }
      if (t >= T.RED2 && t < T.PAID) glow(g2, 225, 1430, 80, [1, 0.25, 0.2], 0.5 + 0.15 * Math.sin(t * 6));
      // turn: gold flash on the wall
      if (t >= T.TURN && t < T.TURN + 1.5) { const u = (t - T.TURN) / 1.5; glow(g2, T.ENV[0], T.ENV[1], 300, [1, 0.78, 0.4], 0.75 * (1 - u)); sparks(g2, T.ENV[0], T.ENV[1], T.TURN, t, [1, 0.85, 0.5], 22, 1.0); }
      if (envOnWall() && envLv() > 0) glow(g2, T.ENV[0], T.ENV[1], 70 + 60 * envFill(), [1, 0.78, 0.4], 0.3 + 0.3 * envFill());
      // year 2: a gold slice flies from his hand into the envelope
      T.M2.forEach(m => { const u = (t - (m + 0.3)) / 0.25; if (u < 0 || u > 1) return; const [x, y] = fly([440, 1255], [T.ENV[0], T.ENV[1]], u, 50);
        glow(g2, x, y, 30, [1, 0.8, 0.4], 0.9); g2.fillStyle = '#ffd27a'; g2.fillRect(x - 12, y - 6, 24, 12); });
      if (t >= T.M2[0] + 0.55) { const last = T.M2.filter(m => t >= m + 0.55).pop(); if (t < last + 0.4) glow(g2, T.ENV[0], T.ENV[1], 140, [1, 0.8, 0.45], 0.6 * (1 - (t - last - 0.55) / 0.4)); }
      if (t >= T.PAID && t < T.PAID + 1.0) { glow(g2, 225, 1410, 240, [1, 0.78, 0.4], 0.8 * (1 - (t - T.PAID))); sparks(g2, 225, 1410, T.PAID, t, [1, 0.85, 0.5], 20, 1.0); }
      if (t >= T.PAID) glow(g2, 225, 1425, 60, [1, 0.78, 0.4], 0.35);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, cam, st),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, dur = 1.0, size = 46) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 230, 850), sy - 20 - 60 * eio(u)); const s = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(s, s); g.globalAlpha = 1 - ss(0.72, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const htag = (label, t0, gold, tEnd = 99) => { if (!st || t < t0 || t >= tEnd) return; const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 220, 860), y, label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 220, 860), sy, label, t0, t, zt, gold); };
  block(g, t, 0.3, 3.6, [[['HE WORKS', WHITE]], [['FOR ', WHITE], ['HIMSELF.', GOLD]]], 300, 96, 110);
  if (id === 'intro') float(g, cam, 300, 1150, '+$3,000', GOLD, T.PAY0 + 0.5, 1.6, 54);
  dayCounter(g, t, T.Y1[0], T.Y1[1], 'MONTH ', 1, 12, T.APRIL - 0.05);
  if (id === 'year1') { block(g, t, T.Y1[0] + 0.2, T.APRIL - 0.05, [[['EVERY DOLLAR', WHITE]], [['FEELS LIKE ', WHITE], ['HIS.', GOLD]]], 470, 76, 92);
    htag('SPENT ' + T.money(3000 * Math.max(1, T.boughtN(t))), T.Y1[0] + 0.5, false); }
  block(g, t, T.APRIL + 0.05, 14.25, [[['APRIL:', WHITE]], [['TAX DUE.', RED]]], 300, 100, 116);
  if (id === 'april') { wtag(225, 1330, 'TAX DUE $9,000', T.RED1 + 0.4, false, T.PICK1); if (t >= 13.0) htag('BANK $0', 13.0, false); }
  block(g, t, SELL0, 16.45, [[['HE SELLS', WHITE]], [['IT ALL.', RED]]], 300, 100, 116);
  if (id === 'sell') htag('SOLD FOR $9,000', T.SELL[0] + 0.2, false);
  block(g, t, 16.55, T.Y2[0] - 0.05, [[['YEAR 2:', WHITE]], [['THE ', WHITE], ['TAX', GOLD], [' FIRST.', WHITE]]], 300, 100, 116);
  dayCounter(g, t, T.Y2[0], T.Y2[1], 'MONTH ', 1, 12, T.Y2[1] + 0.05);
  if (id === 'year2') { block(g, t, T.Y2[0] + 0.2, T.Y2[1] + 0.05, [[['$750 OF EVERY', WHITE]], [['$3,000', GOLD], [' GOES IN.', WHITE]]], 470, 76, 92);
    wtag(T.ENV[0], T.ENV[1] - 100, 'TAX ' + T.money(750 * Math.max(1, T.taxN(t))), T.M2[0] + 0.55, true);
    T.M2.forEach(m => float(g, cam, 200, 1230, '+$3,000', WHITE, m, 0.55, 40)); }
  if (id === 'april2') {
    block(g, t, T.APRIL2 + 0.05, T.PAID - 0.1, [[['APRIL ', WHITE], ['AGAIN.', GOLD]]], 300, 100, 0);
    wtag(225, 1330, 'TAX DUE $9,000', T.RED2 + 0.4, false, T.TAKE);
    block(g, t, T.PAID, T.END - 0.1, [[['PAID.', GOLD]], [['NO PANIC.', WHITE]]], 300, 100, 116);
    if (t >= T.PAID) wtag(225, 1330, 'PAID $9,000', T.PAID + 0.1, true);
  }
  if (id === 'end') wtag(225, 1330, 'PAID $9,000', T.END, true);
  closing(g, t, T.END, [[['SAVE THE ', WHITE], ['TAX', GOLD]], [['BEFORE YOU SPEND.', WHITE]]], 310, 92, 108);
}
const SELL0 = T.SELL[0] - 0.05;
