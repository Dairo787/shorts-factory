// "A Place for It": one room at night. Front door on the left, a bare wall beside it, a couch under the window on the
// right. The mess scatters keys, phone and a bill; the system (shelf, key hook, charger, bill tray, calendar) gives each
// one a spot in gold. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, dust, sparks, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -600, X1 = 1700, F = T.FEET, RED = '#ff5a5a', S = T.SHELF;
let SKY;
export function init() { initPost(); SKY = makeSkyline(1400, 48); }
const morningK = t => (t >= T.MORNING && t < 12.2 ? 1 : 0);

// ---------- props ----------
function keys(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = '#b8a070'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.stroke();
  g.fillStyle = '#d8c08a'; g.save(); g.rotate(0.35); g.fillRect(-3, 6, 6, 26); g.fillRect(3, 22, 5, 3); g.fillRect(3, 27, 4, 3); g.restore();
  g.fillStyle = '#a8adb4'; g.save(); g.rotate(-0.4); g.fillRect(-3, 6, 6, 22); g.fillRect(3, 20, 4, 3); g.restore();
  g.fillStyle = '#c4303a'; g.beginPath(); g.arc(-6, 10, 5, 0, TAU); g.fill();
  g.restore();
}
function phone(g, x, y, rot, state, t) {   // state: 'off' | 'dead' | 'charge' (gold when full)
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = '#121216'; rr(g, -12, -22, 24, 44, 5); g.fill();
  g.fillStyle = state === 'charge' ? '#2a2a1a' : '#1c1f28'; rr(g, -9, -18, 18, 36, 3); g.fill();
  if (state === 'dead' || state === 'charge') {   // battery icon
    g.strokeStyle = state === 'dead' ? RED : GOLD; g.lineWidth = 1.6; g.strokeRect(-6, -5, 11, 10); g.fillStyle = g.strokeStyle; g.fillRect(5, -2, 2, 4);
    g.fillRect(-5, -4, state === 'dead' ? 2 : 9 * clamp(0.35 + (t % 3) / 3), 8);
  }
  g.restore();
}
function bill(g, x, y, rot, late) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = '#ece6da'; g.fillRect(-24, -15, 48, 30); g.strokeStyle = 'rgba(120,100,80,0.6)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(-24, -15); g.lineTo(0, 2); g.lineTo(24, -15); g.stroke();
  if (late > 0) { g.save(); g.globalAlpha = late; g.rotate(-0.25); g.strokeStyle = '#d23a3a'; g.lineWidth = 2.4; g.strokeRect(-20, -9, 40, 18);
    g.fillStyle = '#d23a3a'; g.font = '800 13px IT'; g.textAlign = 'center'; g.fillText('LATE', 0, 5); g.restore(); }
  g.restore();
}
function jar(g, x, yb, fill) {
  g.fillStyle = 'rgba(200,220,230,0.22)'; rr(g, x - 18, yb - 50, 36, 50, 6); g.fill();
  if (fill > 0) { g.fillStyle = '#d4a23e'; g.fillRect(x - 14, yb - 4 - 40 * fill, 28, 40 * fill); }
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x - 13, yb - 44, 3, 36); g.fillStyle = '#4a3a2c'; g.fillRect(x - 20, yb - 57, 40, 8);
}
const pieceIn = (k, t) => { const p = T.PIECES.find(p => p.k === k); return ss(p.t - 0.05, p.t + 0.25, t); };
function system(g, t) {
  if (t < T.SHELF_UP) return;
  const su = ss(T.SHELF_UP - 0.2, T.SHELF_UP - 0.02, t);
  g.save(); g.globalAlpha = su; g.translate(0, -24 * (1 - su));
  g.fillStyle = '#7a5434'; g.fillRect(S.x0, S.y, S.x1 - S.x0, 14); g.fillStyle = 'rgba(255,230,190,0.25)'; g.fillRect(S.x0, S.y, S.x1 - S.x0, 3);
  g.fillStyle = '#3a2a1c'; for (const x of [S.x0 + 26, S.x1 - 34]) { g.beginPath(); g.moveTo(x, S.y + 14); g.lineTo(x + 8, S.y + 14); g.lineTo(x + 8, S.y + 52); g.closePath(); g.fill(); }
  g.restore();
  // key hook: strip with three pegs under the shelf
  const h = pieceIn('hook', t); if (h > 0) { g.save(); g.globalAlpha = h; g.fillStyle = '#6a4a2c'; g.fillRect(292, 1126, 70, 14); g.fillStyle = '#c9b07a'; for (const x of [304, 322, 340]) { g.fillRect(x - 2, 1138, 4, 10); } g.restore(); }
  // charger dock
  const c = pieceIn('charger', t); if (c > 0) { g.save(); g.globalAlpha = c; g.fillStyle = '#26262c'; rr(g, 347, S.y - 10, 36, 10, 3); g.fill();
    g.strokeStyle = '#1a1a1e'; g.lineWidth = 3; g.beginPath(); g.moveTo(380, S.y); g.quadraticCurveTo(392, S.y + 40, 372, S.y + 70); g.stroke(); g.restore(); }
  // bill tray
  const b = pieceIn('tray', t); if (b > 0) { g.save(); g.globalAlpha = b; g.fillStyle = '#5a3e26'; g.fillRect(412, S.y - 26, 66, 26); g.fillStyle = '#3a2818'; g.fillRect(412, S.y - 26, 66, 4);
    g.fillStyle = '#e8e2d4'; g.fillRect(424, S.y - 16, 42, 9); g.fillStyle = '#3a2818'; g.font = '800 9px IT'; g.textAlign = 'center'; g.fillText('BILLS', 445, S.y - 9); g.restore(); }
  // calendar
  const k = pieceIn('calendar', t); if (k > 0) { g.save(); g.globalAlpha = k; g.fillStyle = '#ece6da'; g.fillRect(360, 880, 120, 130); g.fillStyle = '#b8403a'; g.fillRect(360, 880, 120, 24);
    g.fillStyle = 'rgba(60,50,40,0.5)'; for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) g.fillRect(368 + q * 18.5, 914 + r * 22, 12, 14);
    g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.arc(368 + 3 * 18.5 + 6, 914 + 2 * 22 + 7, 12, 0, TAU); g.stroke();
    g.fillStyle = '#2a2420'; g.beginPath(); g.arc(420, 872, 4, 0, TAU); g.fill(); g.restore(); }
}
// where each thing is at time t: null (in a pocket / hidden) or { x, y, rot, state }
const HAND = st => (st ? [st.J.hF[0], st.J.hF[1]] : [430, 1250]);
function itemPos(k, t, st) {
  const fly = (a, b, u, arc = 120) => ({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) - arc * 4 * u * (1 - u) });
  if (t < T.THROW[k]) return null;
  if (t < T.THROW[k] + 0.6) { const p = fly([440, 1240], T.MESS[k], (t - T.THROW[k]) / 0.6); return { ...p, rot: (t - T.THROW[k]) * 12, flying: true }; }
  if (t < 12.2) { const [x, y] = T.MESS[k]; return { x, y, rot: k === 'phone' ? Math.PI / 2 : k === 'bill' ? 0.12 : 0.3 }; }
  if (t < T.NIGHT) return null;
  if (t < T.PUT[k]) return null;
  if (t < T.PUT[k] + 0.35) { const p = fly([300, 1240], T.SPOT[k], (t - T.PUT[k]) / 0.35, 60); return { ...p, rot: 0, flying: true }; }
  if (t < T.GRAB || t >= T.YEAR[0]) { const [x, y] = T.SPOT[k]; return { x, y, rot: 0, spot: true }; }
  return null;
}
function drawItem(g, k, p, t) {
  if (!p.spot && !p.big) { g.save(); g.translate(p.x, p.y); g.scale(1.5, 1.5); g.translate(-p.x, -p.y); drawItem(g, k, { ...p, spot: false, big: true }, t); g.restore(); return; }
  if (p.big) p = { ...p, spot: false };
  if (k === 'keys') keys(g, p.x, p.y + (p.spot ? 6 : 0), 1, p.rot);
  else if (k === 'phone') phone(g, p.x, p.y - (p.spot ? 22 : 0), p.rot, p.spot ? 'charge' : t >= T.MORNING && t < 12.2 ? 'dead' : 'off', t);
  else bill(g, p.x, p.y - (p.spot ? 6 : 0), p.rot, t >= T.HITS.bill && t < 12.2 ? ss(T.HITS.bill, T.HITS.bill + 0.2, t) : 0);
}

// ---------- set ----------
function world(g, t, cam) {
  // window with the night city
  const [wx, wy, ww, wh] = T.WIN, m = morningK(t);
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, m ? '#3a4a78' : '#1d2556'); sk.addColorStop(1, m ? '#8a7a9a' : '#5d4a78'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.drawImage(SKY, wx - 300, wy + wh - 150, 1000, 314);
  // wall
  g.fillStyle = '#4e3b30'; g.fillRect(X0, -1200, wx - X0, 2640); g.fillRect(wx + ww, -1200, X1 - wx - ww, 2640); g.fillRect(wx, -1200, ww, wy + 1200); g.fillRect(wx, wy + wh, ww, F - wy - wh);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 46) g.fillRect(x, 300, 20, F - 300);
  g.fillStyle = '#3a2a22'; g.fillRect(X0, 1240, X1 - X0, F - 1240); g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(X0, 1240, X1 - X0, 4);   // wainscot
  g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = X0; x < X1; x += 90) g.fillRect(x, 1250, 3, F - 1250);
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, 12); g.fillRect(wx - 12, wy + wh, ww + 24, 14); g.fillRect(wx - 12, wy, 12, wh); g.fillRect(wx + ww, wy, 12, wh); g.fillRect(wx + ww / 2 - 4, wy, 8, wh);
  glass(g, wx, wy, ww, wh);
  // floor
  g.fillStyle = '#2c201a'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(255,220,180,0.05)'; for (let y = F + 30; y < F + 600; y += 46) g.fillRect(X0, y, X1 - X0, 2);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X0, F - 10, X1 - X0, 10);
  // door
  const d = T.DOOR; g.fillStyle = '#17110f'; g.fillRect(d - 72, 1120, 144, F - 1120); g.fillStyle = '#5a3524'; g.fillRect(d - 62, 1130, 124, F - 1130);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 48, 1150, 96, 120); g.fillRect(d - 48, 1290, 96, 130); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 46, 1290, 6, 0, TAU); g.fill();
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(T.LAMP[0], 300); g.lineTo(T.LAMP[0], T.LAMP[1] - 26); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(T.LAMP[0] - 38, T.LAMP[1]); g.lineTo(T.LAMP[0] + 38, T.LAMP[1]); g.lineTo(T.LAMP[0] + 13, T.LAMP[1] - 26); g.lineTo(T.LAMP[0] - 13, T.LAMP[1] - 26); g.fill();
  // rug and coffee table
  g.fillStyle = '#5a2a2a'; g.beginPath(); g.ellipse(640, F + 6, 170, 18, 0, 0, TAU); g.fill();
  g.fillStyle = '#4a3020'; g.fillRect(560, 1350, 150, 12); g.fillStyle = '#33221a'; g.fillRect(570, 1362, 10, F - 1362); g.fillRect(690, 1362, 10, F - 1362);
  system(g, t);
  if (t >= T.NIGHT) jar(g, T.JAR[0], T.JAR[1], t < T.YEAR[0] ? 0 : clamp(T.savedAt(t) / 2220));
}
function couch(g) {
  const c = T.COUCH; g.fillStyle = '#3f4a5e'; rr(g, c.x0, 1240, c.x1 - c.x0, 100, 14); g.fill();
  g.fillStyle = '#4a566c'; rr(g, c.x0 - 10, c.seat - 14, c.x1 - c.x0 + 20, 54, 10); g.fill();
  g.fillStyle = '#36405a'; rr(g, c.x0 - 22, 1290, 34, 110, 10); g.fill(); rr(g, c.x1 - 12, 1290, 34, 110, 10); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(c.x0, c.seat + 36, c.x1 - c.x0, 6);
  g.fillStyle = '#1a1612'; g.fillRect(c.x0 + 6, 1398, 10, F - 1398); g.fillRect(c.x1 - 16, 1398, 10, F - 1398);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], m = morningK(t);
  pts.push({ x: T.LAMP[0], y: T.LAMP[1] + 60, r: 820, c: [1, 0.8, 0.56], I: m ? 0.4 : 0.66 });
  const [wx, wy, ww, wh] = T.WIN; rects.push({ x0: wx, y0: wy, x1: wx + ww, y1: wy + wh, c: [0.7, 0.75, 1], I: m ? 0.8 : 0.45 });
  pts.push({ x: wx + ww / 2, y: wy + wh, r: 420, c: [0.55, 0.65, 1], I: m ? 0.45 : 0.18 });
  if (t >= T.SHELF_UP) pts.push({ x: 415, y: 1050, r: 260 + 120 * T.PIECES.filter(p => t >= p.t).length / 4, c: [1, 0.76, 0.42], I: 0.3 + 0.1 * T.PIECES.filter(p => t >= p.t).length / 4 });
  if (t >= T.YEAR[0]) pts.push({ x: T.JAR[0], y: T.JAR[1] - 30, r: 200 + 200 * clamp(T.savedAt(t) / 2220), c: [1, 0.75, 0.4], I: 0.5 });
  if (t >= T.MESS_SHOT && t < 12.2) for (const k in T.MESS) pts.push({ x: T.MESS[k][0], y: T.MESS[k][1] - 10, r: 160, c: [1, 0.3, 0.25], I: 0.35 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), m = morningK(t);
  frame(g, t, T.FPS, {
    cam, L, amb: m ? [0.34, 0.37, 0.5] : [0.38, 0.36, 0.43],
    world: g2 => world(g2, t, cam),
    items: [
      { y: 1300, d: g2 => couch(g2) },
      { y: 1320, d: g2 => { for (const k of ['keys', 'phone', 'bill']) { const p = itemPos(k, t, st); if (p && !p.flying) drawItem(g2, k, p, t); } } },
      { y: 1442, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 1450, d: g2 => { for (const k of ['keys', 'phone', 'bill']) { const p = itemPos(k, t, st); if (p && p.flying) drawItem(g2, k, p, t); }
        if (st && t >= T.GRAB && t < 25.5) keys(g2, st.J.hF[0], st.J.hF[1], 0.9); } },
    ],
    emissive: g2 => {
      glow(g2, T.LAMP[0], T.LAMP[1] - 6, 90, [1, 0.85, 0.6], m ? 0.5 : 0.85);
      const cone = g2.createLinearGradient(0, T.LAMP[1], 0, T.LAMP[1] + 620); cone.addColorStop(0, `rgba(255,205,140,${m ? 0.08 : 0.15})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMP[0] - 34, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 34, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 360, T.LAMP[1] + 620); g2.lineTo(T.LAMP[0] - 360, T.LAMP[1] + 620); g2.fill();
      // the mess bites: red pulses
      for (const k in T.HITS) { const h = T.HITS[k]; if (t >= h && t < 12.2) { const [x, y] = T.MESS[k]; const a = t < h + 0.6 ? 1 - (t - h) / 0.6 : t >= T.MESS_SHOT ? 0.35 + 0.15 * Math.sin(t * 6) : 0.18;
        glow(g2, x, y - 8, 70, [1, 0.25, 0.2], 0.8 * a); if (t < h + 0.6) sparks(g2, x, y - 8, h, t, [1, 0.35, 0.3], 10, 0.5); } }
      // the turn and the pieces: gold
      if (t >= T.TURN && t < T.TURN + 1.6) { const u = (t - T.TURN) / 1.6; glow(g2, (S.x0 + S.x1) / 2, S.y, 300, [1, 0.76, 0.4], 0.7 * (1 - u)); sparks(g2, (S.x0 + S.x1) / 2, S.y, T.TURN, t, [1, 0.85, 0.5], 22, 1.0); }
      for (const h of T.HAMMER.slice(1)) sparks(g2, S.x0 + 40, S.y + 20, h, t, [1, 0.8, 0.45], 8, 0.4);
      const PX = { hook: [322, 1135], charger: [365, 1068], tray: [445, 1062], calendar: [420, 945] };
      for (const p of T.PIECES) { const [x, y] = PX[p.k]; if (t >= p.t) { glow(g2, x, y, 80, [1, 0.76, 0.4], 0.18 + (t < p.t + 0.9 ? 0.5 * (1 - (t - p.t) / 0.9) : 0)); if (t < p.t + 0.9) sparks(g2, x, y, p.t, t, [1, 0.85, 0.5], 14, 0.9); } }
      for (const k in T.PUT) { const p0 = T.PUT[k] + 0.35, [x, y] = T.SPOT[k]; if (t >= p0 && t < p0 + 0.7) glow(g2, x, y - 10, 70, [1, 0.8, 0.45], 0.7 * (1 - (t - p0) / 0.7)); }
      if (itemPos('phone', t, st)?.spot) glow(g2, T.SPOT.phone[0], T.SPOT.phone[1] - 22, 30, [1, 0.8, 0.4], 0.35);
      if (t >= T.YEAR[0]) { glow(g2, T.JAR[0], T.JAR[1] - 28, 50 + 50 * clamp(T.savedAt(t) / 2220), [1, 0.78, 0.4], 0.6);
        for (let k = 1; k < 12; k++) { const tc = T.YEAR[0] + 0.25 + (k - 1) * (T.YEAR[1] - T.YEAR[0]) / 11.5 - 0.35, u = (t - tc) / 0.35; if (u < 0 || u > 1) continue;
          const y = lerp(T.JAR[1] - 170, T.JAR[1] - 40, u * u); glow(g2, T.JAR[0], y, 20, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(T.JAR[0], y, 6, 0, TAU); g2.fill(); } }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, size = 50) {
  const u = (t - t0) / 1.7; if (u < 0 || u > 1) return; let [sx, sy] = toScreen(cam, x, y); sx = clamp(sx, 250, 830);
  g.save(); g.translate(sx, sy - 20 - 60 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.72, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function header(g, t, t0, t1, parts) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, parts, 0, 0, 100); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 200, 880), sy, label, t0, t, zt, gold); };
  block(g, t, 0.3, 4.2, [[['HE COMES HOME.', WHITE]], [['DROPS IT ', WHITE], ['ANYWHERE.', GOLD]]], 300, 84, 100);
  if (['morning', 'keys', 'bill'].includes(id)) {
    block(g, t, MORN0, 6.3, [[['NEXT ', WHITE], ['MORNING.', GOLD]]], 300, 92, 0);
    if (t >= 7.0) header(g, t, 7.0, T.MESS_SHOT, [['MESS ', WHITE], ['-' + T.money(T.messAt(t)), RED]]);
    wtag(T.MESS.phone[0], T.MESS.phone[1] - 60, 'PHONE DEAD', T.HITS.phone, false, 6.4); float(g, cam, T.MESS.phone[0], T.MESS.phone[1] - 95, 'LATE: TAXI -$30', RED, T.HITS.phone + 0.4, t);
    wtag(T.MESS.keys[0], T.MESS.keys[1] - 45, 'KEYS?', T.HITS.keys, false, 8.4); float(g, cam, T.MESS.keys[0], T.MESS.keys[1] - 95, 'NEW LOCK -$120', RED, T.HITS.keys + 0.4, t);
    wtag(T.MESS.bill[0], T.MESS.bill[1] - 45, 'LOST BILL', T.HITS.bill, false, T.MESS_SHOT); float(g, cam, T.MESS.bill[0], T.MESS.bill[1] - 95, 'LATE FEE -$35', RED, T.HITS.bill + 0.4, t);
  }
  if (id === 'mess') block(g, t, T.MESS_SHOT + 0.1, 12.15, [[['THE MESS COSTS', WHITE]], [['$185', RED], [' A MONTH.', WHITE]]], 300, 88, 104);
  block(g, t, T.TURN, 16.0, [[['HE BUILDS ', WHITE], ['ONE SHELF.', GOLD]]], 300, 88, 0);
  block(g, t, 16.1, 20.6, [[['A PLACE FOR', WHITE]], [['EVERY ', WHITE], ['THING.', GOLD]]], 290, 88, 100);
  if (id === 'build') for (const p of T.PIECES) { const P = { hook: [322, 1215], charger: [365, 1010], tray: [455, 1000], calendar: [420, 1032] }[p.k]; wtag(P[0], P[1], p.label, p.t + 0.1, true, p.t + 1.5); }
  block(g, t, T.NIGHT + 0.1, 23.9, [[['EVERY ', WHITE], ['NIGHT.', GOLD]]], 300, 96, 0);
  block(g, t, 24.0, 26.3, [[['EVERY ', WHITE], ['MORNING.', GOLD]]], 300, 96, 0);
  if (id === 'night' && t >= 24.6 && t < 26.3 && st) { const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 200, 880), y, 'ON TIME', 24.6, t, zt, true); }
  if (id === 'night' && t >= 24.6) wtag(420, 960, 'MESS $0', 24.8, false);
  dayCounter(g, t, T.YEAR[0], T.YEAR[1], 'MONTH ', 1, 12, T.END - 0.1);
  if (id === 'year') wtag(T.JAR[0], T.JAR[1] - 110, 'SAVED ' + T.money(t < T.YEAR[0] + 0.3 ? 185 : T.savedAt(t)), T.YEAR[0] + 0.3, true);
  closing(g, t, T.END, [[['GIVE IT A ', WHITE], ['PLACE.', GOLD]], [['STOP PAYING FOR MESS.', WHITE]]], 310, 76, 94);
}
const MORN0 = T.MORNING + 0.1;
