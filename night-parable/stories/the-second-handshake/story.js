// "The Second Handshake": two rooms at night. Left (x 0..1080): his kitchen, a window on the city, a cork board, the
// table where he bottles hot sauce under a pendant lamp, a desk lamp, the door. Right (x OX..): the MARKET buyer's
// office, a store shelf with one empty spot, the BUYER desk and a big window. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, bulbGlass, bulbE, neon, dust, sparks, shadowText, block, tag, tagPos, closing, textRow } from '../../lib/night.js';

const F = T.FEET, OX = T.OX, TOP = 560, RED = '#ff5a5a', TB = T.TABLE, DK = T.DESK, SH = T.SHELF;
const WIN = { x: 120, y: 820, w: 210, h: 280 }, OWIN = { x: OX + 870, y: 800, w: 190, h: 360 }, BOARD = { x0: 480, x1: 790, y0: 860, y1: 1070 };
let SKY;
export function init() { initPost(); SKY = makeSkyline(900, 57); }

const cold = t => (t >= T.HOME2 && t < T.DROP ? 1 : t >= T.DROP && t < T.DROP + 0.5 ? 1 - (t - T.DROP) / 0.5 : 0);
const deskLamp = t => (t >= T.DROP && t < T.M2 ? 1 : 0);
const goldLabels = t => t >= T.CARD_T[3];
const slotFull = t => t >= T.SHAKE + 0.3;

// ---------- props ----------
function bottle(g, x, y, s = 1, gold = false, rot = 0) {   // x, y = bottom centre
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#b8241a'; rr(g, -8, -30, 16, 30, 3); g.fill(); g.fillRect(-4, -40, 8, 12);
  g.fillStyle = '#e8e0d0'; g.fillRect(-5, -44, 10, 5);
  g.fillStyle = gold ? '#ffcc66' : '#d8d0c0'; g.fillRect(-8, -22, 16, 11);
  if (gold) { g.fillStyle = '#7a3a10'; g.fillRect(-5, -18, 10, 2.5); }
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(-6, -28, 2.5, 22);
  g.restore();
}
function box(g, x, y, kind, s = 1) {                    // x, y = bottom centre
  g.save(); g.translate(x, y); g.scale(s, s);
  if (kind === 'messy') { bottle(g, -20, -36, 1, false, -0.35); bottle(g, 6, -38, 1, false, 0.25); bottle(g, 22, -34, 1, false, 0.6); }
  else for (let k = 0; k < 4; k++) bottle(g, -24 + k * 16, -40, 0.95, true);
  g.fillStyle = kind === 'messy' ? '#9a7044' : '#b88a50'; g.fillRect(-38, -46, 76, 46);
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(-38, -46, 76, 6);
  if (kind === 'messy') { g.fillStyle = '#9a7044'; g.save(); g.translate(-38, -46); g.rotate(-0.7); g.fillRect(-26, -4, 28, 6); g.restore(); g.fillStyle = 'rgba(60,30,10,0.4)'; g.fillRect(-10, -30, 30, 3); }
  else { g.fillStyle = '#ffcc66'; g.fillRect(-16, -30, 32, 14); g.fillStyle = '#7a3a10'; g.fillRect(-10, -25, 20, 3); }
  g.restore();
}
function folder(g, x, y) { g.fillStyle = '#d8a440'; rr(g, x - 34, y - 8, 68, 8, 2); g.fill(); g.fillStyle = '#f0f0e8'; g.fillRect(x - 28, y - 11, 56, 3); }

// ---------- sets ----------
function room(g, x0, x1, wall0, wall1) {
  g.fillStyle = '#0c0a0c'; g.fillRect(x0, -600, x1 - x0, TOP + 600);
  const w = g.createLinearGradient(0, TOP, 0, F); w.addColorStop(0, wall0); w.addColorStop(1, wall1); g.fillStyle = w; g.fillRect(x0, TOP, x1 - x0, F - TOP);
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = x0; x < x1; x += 60) g.fillRect(x, TOP, 2, F - TOP);
  g.fillStyle = '#1e1714'; g.fillRect(x0, TOP - 26, x1 - x0, 26);
  g.fillStyle = '#3a2a20'; g.fillRect(x0, F - 30, x1 - x0, 30); g.fillStyle = 'rgba(255,230,200,0.08)'; g.fillRect(x0, F - 30, x1 - x0, 3);
  const fl = g.createLinearGradient(0, F, 0, F + 360); fl.addColorStop(0, '#3a2c24'); fl.addColorStop(1, '#0e0a08'); g.fillStyle = fl; g.fillRect(x0, F, x1 - x0, 900);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 24, k = 0; y < F + 500; y += 24 + k * 7, k++) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
}
function cityWindow(g, w, moon) {
  g.fillStyle = '#17110f'; g.fillRect(w.x - 12, w.y - 12, w.w + 24, w.h + 24);
  const sk = g.createLinearGradient(0, w.y, 0, w.y + w.h); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#6a4a78'); g.fillStyle = sk; g.fillRect(w.x, w.y, w.w, w.h);
  g.save(); g.beginPath(); g.rect(w.x, w.y, w.w, w.h); g.clip(); g.drawImage(SKY, w.x - 300, w.y + w.h - 250, 900, 280);
  if (moon) { g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(w.x + w.w * 0.7, w.y + 60, 14, 0, TAU); g.fill(); } g.restore();
  glass(g, w.x, w.y, w.w, w.h); g.fillStyle = '#17110f'; g.fillRect(w.x + w.w / 2 - 3, w.y, 6, w.h); g.fillStyle = '#2b2522'; g.fillRect(w.x - 18, w.y + w.h + 10, w.w + 36, 12);
}
function door(g, x, open) {
  g.fillStyle = '#120d0b'; g.fillRect(x - 64, 1080, 128, F - 1080);
  g.fillStyle = open ? '#e8d8b8' : '#2a1e18'; g.fillRect(x - 56, 1088, 112, F - 1088);
  const dw = 112 * (open ? 0.25 : 1); g.fillStyle = '#5a3a26'; g.fillRect(x - 56, 1088, dw, F - 1088);
  g.fillStyle = 'rgba(0,0,0,0.25)'; if (!open) { g.fillRect(x - 44, 1104, 88, 120); g.fillRect(x - 44, 1244, 88, 160); }
  g.fillStyle = '#d8b060'; g.beginPath(); g.arc(x - 56 + dw - 14, 1280, 6, 0, TAU); g.fill();
}
function home(g, t) {
  room(g, -400, 1400, '#3a2c26', '#2a201c');
  cityWindow(g, WIN, true);
  // cork board with the answers
  const B = BOARD; g.fillStyle = '#4a3020'; rr(g, B.x0 - 10, B.y0 - 10, B.x1 - B.x0 + 20, B.y1 - B.y0 + 20, 6); g.fill();
  g.fillStyle = '#8a6a48'; g.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k < 80; k++) g.fillRect(B.x0 + hash(k) * (B.x1 - B.x0 - 4), B.y0 + hash(k + 40) * (B.y1 - B.y0 - 4), 3, 3);
  T.CARD_T.forEach((c, i) => { if (t < c || t >= T.M2 + 99) return; const u = clamp((t - c) / 0.3), s = lerp(1.6, 1, eob(u)), x = B.x0 + 82 + (i % 2) * 146, y = B.y0 + 56 + Math.floor(i / 2) * 96;
    g.save(); g.translate(x, y); g.rotate((hash(i + 3) - 0.5) * 0.08); g.scale(s, s); g.globalAlpha = clamp(u * 2);
    g.fillStyle = '#f6dc9a'; g.fillRect(-66, -32, 132, 64); g.fillStyle = '#c4302a'; g.beginPath(); g.arc(0, -24, 4, 0, TAU); g.fill();
    g.fillStyle = '#2a1a0a'; g.font = '800 21px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(T.CARDS[i], 0, 4); g.restore(); });
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(635, TOP); g.lineTo(635, 760); g.stroke();
  g.fillStyle = '#1c1816'; g.beginPath(); g.moveTo(600, 792); g.lineTo(670, 792); g.lineTo(652, 760); g.lineTo(618, 760); g.fill(); bulbGlass(g, 635, 800, 1);
  door(g, T.HDOOR_X, t >= T.LEAVE + 1.2 && t < T.M1);
  // shelf of empty bottles on the right wall
  g.fillStyle = '#4a3420'; g.fillRect(1000, 1010, 200, 10); for (let k = 0; k < 6; k++) bottle(g, 1015 + k * 26, 1010, 0.8, false);
}
function homeTable(g, t) {        // in front of him
  const fullNow = t < T.LEAVE ? Math.min(6, 2 + Math.floor(t / 0.6)) : t < T.HOME2 ? 0 : 6;
  g.fillStyle = '#2a1e16'; g.fillRect(TB.x0 + 20, TB.y, 14, F - TB.y); g.fillRect(TB.x1 - 34, TB.y, 14, F - TB.y);
  g.fillStyle = '#6a482e'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 14); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 3);
  g.fillStyle = '#4a3220'; g.fillRect(TB.x0 + 10, TB.y + 14, TB.x1 - TB.x0 - 20, 40);
  for (let k = 0; k < fullNow; k++) bottle(g, TB.x0 + 110 + k * 22, TB.y, 1, goldLabels(t));
  // the box he brought back sits on the table at home
  if (t >= T.HOME2 && t < T.M2) box(g, TB.x1 - 60, TB.y, goldLabels(t) ? 'neat' : 'messy', 0.9);
  if (t < T.LEAVE - 0.3) box(g, TB.x1 - 60, TB.y, 'messy', 0.9);
  // desk lamp + notebook
  const lx = TB.x1 - 140; g.fillStyle = '#1a1614'; g.fillRect(lx - 18, TB.y - 6, 36, 6); g.fillRect(lx - 3, TB.y - 70, 6, 66);
  g.beginPath(); g.moveTo(lx - 3, TB.y - 70); g.lineTo(lx + 34, TB.y - 92); g.lineTo(lx + 38, TB.y - 84); g.lineTo(lx + 3, TB.y - 62); g.fill();
  g.fillStyle = '#2a2220'; g.beginPath(); g.moveTo(lx + 20, TB.y - 98); g.lineTo(lx + 58, TB.y - 98); g.lineTo(lx + 50, TB.y - 74); g.lineTo(lx + 28, TB.y - 74); g.fill();
  if (t >= T.DROP - 0.3 && t < T.M2) { g.fillStyle = '#f0ece0'; g.fillRect(TB.x0 + 6, TB.y - 5, 76, 5); g.fillStyle = '#2a4a8a'; g.fillRect(TB.x0 + 6, TB.y - 7, 76, 2); }
  if (t >= T.CARD_T[3] && t < T.M2) folder(g, TB.x0 + 150, TB.y - 44);
}
function office(g, t) {
  room(g, OX - 300, OX + 1400, '#2c3038', '#20232a');
  cityWindow(g, OWIN, false);
  door(g, T.ODOOR_X, (t >= T.M1 && t < T.M1 + 0.8) || (t >= T.M2 && t < T.M2 + 0.8));
  // store shelf with one empty spot
  g.fillStyle = '#1e1714'; rr(g, SH.x0 + 30, SH.y0 - 64, SH.x1 - SH.x0 - 60, 44, 6); g.fill();
  g.fillStyle = '#5a5a60'; g.fillRect(SH.x0, SH.y0, 8, SH.y1 - SH.y0); g.fillRect(SH.x1 - 8, SH.y0, 8, SH.y1 - SH.y0);
  const cols = [['#3a7a4a', '#d8c040'], ['#2a5a9a', '#e0e0e0'], ['#9a5a2a', '#f0d080'], ['#6a3a7a', '#e0b0e0']];
  for (let r = 0; r < 3; r++) { const y = SH.y0 + 110 + r * 116; g.fillStyle = '#6a6a72'; g.fillRect(SH.x0, y, SH.x1 - SH.x0, 8);
    for (let x = SH.x0 + 14; x < SH.x1 - 24; x += 22) { if (r === T.SLOT.row && x >= T.SLOT.x0 - 10 && x < T.SLOT.x1) continue; const c = cols[(Math.floor((x - SH.x0) / 66) + r) % 4];
      g.fillStyle = c[0]; g.fillRect(x, y - 52 - (r % 2) * 6, 18, 52 + (r % 2) * 6); g.fillStyle = c[1]; g.fillRect(x + 2, y - 34, 14, 10); } }
  const sy = SH.y0 + 110 + T.SLOT.row * 116;
  if (slotFull(t)) for (let k = 0; k < 4; k++) bottle(g, T.SLOT.x0 + 4 + k * 20, sy, 1, true);
  else { g.strokeStyle = 'rgba(255,220,160,0.35)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.strokeRect(T.SLOT.x0 - 6, sy - 56, T.SLOT.x1 - T.SLOT.x0 + 4, 54); g.setLineDash([]); }
  // the buyer's chair (behind him)
  const cx = T.BUYER_X + 26, sy2 = F - 0.27 * T.H + 6;
  g.fillStyle = '#1a1a1e'; rr(g, cx - 10, sy2 - 150, 26, 160, 8); g.fill(); g.fillRect(cx - 50, sy2, 70, 14); g.fillRect(cx - 18, sy2 + 14, 8, F - sy2 - 24); g.fillRect(cx - 50, F - 10, 70, 6);
}
function officeDesk(g, t) {      // in front of the buyer
  g.fillStyle = '#4a3020'; g.fillRect(DK.x0, DK.y, DK.x1 - DK.x0, F - DK.y);
  g.fillStyle = '#6a4a30'; g.fillRect(DK.x0 - 8, DK.y - 8, DK.x1 - DK.x0 + 16, 12); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(DK.x0 - 8, DK.y - 8, DK.x1 - DK.x0 + 16, 3);
  g.fillStyle = '#2a1a10'; rr(g, DK.x0 + 50, DK.y + 40, DK.x1 - DK.x0 - 100, 40, 4); g.fill();
  g.fillStyle = '#d8c090'; g.font = '800 24px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BUYER', (DK.x0 + DK.x1) / 2, DK.y + 61);
  // desk lamp on the far end
  const lx = DK.x1 - 30; g.fillStyle = '#1a1614'; g.fillRect(lx - 14, DK.y - 12, 28, 5); g.fillRect(lx - 2, DK.y - 60, 4, 50);
  g.fillStyle = '#2a4a3a'; g.beginPath(); g.moveTo(lx - 30, DK.y - 58); g.lineTo(lx + 10, DK.y - 58); g.lineTo(lx + 4, DK.y - 74); g.lineTo(lx - 24, DK.y - 74); g.fill();
  // what is on the desk
  const onDesk1 = t >= T.BOX1 && t < T.HOME2, onDesk2 = t >= 23.5 && t < 99;
  if (onDesk1) { const back = clamp((t - T.NO) / 0.4); box(g, DK.x0 + 150 - 60 * back, DK.y - 8, 'messy', 0.9); bottle(g, DK.x0 + 40, DK.y - 4, 1, false, 1.5708); }
  if (onDesk2) { box(g, DK.x0 + 160, DK.y - 8, 'neat', 0.9); folder(g, DK.x0 + 80, DK.y - 8); }
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], c = cold(t), dl = deskLamp(t);
  pts.push({ x: 600, y: 900, r: 760, c: [1, 0.78, 0.52], I: 0.75 * (1 - 0.75 * c) });
  pts.push({ x: WIN.x + 100, y: 960, r: 340, c: [0.55, 0.6, 1], I: 0.25 + 0.25 * c });
  if (dl) pts.push({ x: TB.x1 - 100, y: TB.y - 60, r: 480, c: [1, 0.76, 0.42], I: 0.7 * ss(T.DROP, T.DROP + 0.3, t) });
  if (t >= T.CARD_T[0] && t < T.M2) pts.push({ x: (BOARD.x0 + BOARD.x1) / 2, y: 960, r: 380, c: [1, 0.78, 0.45], I: 0.35 });
  pts.push({ x: OX + 600, y: 860, r: 800, c: [0.95, 0.9, 0.82], I: 0.7 });
  pts.push({ x: DK.x1 - 40, y: DK.y - 80, r: 300, c: [1, 0.8, 0.55], I: 0.35 });
  pts.push({ x: OWIN.x + 90, y: 960, r: 360, c: [0.55, 0.6, 1], I: 0.25 });
  if (t >= T.NO && t < T.HOME2) pts.push({ x: OX + 640, y: 1100, r: 500, c: [0.5, 0.6, 1], I: 0.3 });
  if (slotFull(t)) pts.push({ x: (T.SLOT.x0 + T.SLOT.x1) / 2, y: 1100, r: 340, c: [1, 0.76, 0.42], I: 0.5 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), L = lights(t), hero = charAt(T.HERO, t), buyer = charAt(T.BUYER, t), inHome = cam[0] < 1600;
  const items = inHome ? [
    { y: 1440, d: g2 => { if (hero) { figure(g2, hero, L, { cap: true }); carried(g2, hero); } } },
    { y: 1445, d: g2 => homeTable(g2, t) },
  ] : [
    { y: 1430, d: g2 => { if (buyer) figure(g2, buyer, L); } },
    { y: 1435, d: g2 => officeDesk(g2, t) },
    { y: 1440, d: g2 => { if (hero) { figure(g2, hero, L, { cap: true }); carried(g2, hero); } } },
  ];
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.46, 0.26, cold(t)), lerp(0.43, 0.3, cold(t)), lerp(0.54, 0.5, cold(t))],
    world: g2 => { if (inHome) home(g2, t); else office(g2, t); },
    items,
    emissive: g2 => emissive(g2, t, inHome, hero, buyer),
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, hero, buyer),
  });
}
function carried(g, st) { const s = st.s; if (s.act === 'walk' && s.carry) { const [hx, hy] = st.J.hF; box(g, hx + 10, hy + 26, s.box, 0.85); if (s.box === 'neat') folder(g, hx + 10, hy - 22); } }
function emissive(g, t, inHome, hero, buyer) {
  if (inHome) {
    bulbE(g, 635, 800, 0.9 * (1 - 0.75 * cold(t)), 1);
    const dl = deskLamp(t); if (dl) { const lx = TB.x1 - 140 + 39; glow(g, lx, TB.y - 80, 140, [1, 0.8, 0.45], 0.8 * dl);
      const cone = g.createLinearGradient(0, TB.y - 76, 0, TB.y); cone.addColorStop(0, 'rgba(255,205,130,0.35)'); cone.addColorStop(1, 'rgba(255,190,110,0.05)');
      g.fillStyle = cone; g.beginPath(); g.moveTo(lx - 10, TB.y - 76); g.lineTo(lx + 10, TB.y - 76); g.lineTo(lx + 40, TB.y); g.lineTo(lx - 140, TB.y); g.fill(); }
    if (t >= T.DROP && t < T.DROP + 1.0) { glow(g, TB.x1 - 100, TB.y - 80, 460, [1, 0.78, 0.4], 0.8 * (1 - (t - T.DROP))); sparks(g, TB.x1 - 100, TB.y - 80, T.DROP, t, [1, 0.85, 0.5], 22, 1.0); }
    T.CARD_T.forEach((c, i) => { if (t >= c && t < c + 0.7) { const x = BOARD.x0 + 82 + (i % 2) * 146, y = BOARD.y0 + 56 + Math.floor(i / 2) * 96; glow(g, x, y, 160, [1, 0.8, 0.45], 0.6 * (1 - (t - c) / 0.7)); sparks(g, x, y, c, t, [1, 0.85, 0.5], 10, 0.7); } });
    if (t >= T.CARD_T[0] && t < T.M2) glow(g, (BOARD.x0 + BOARD.x1) / 2, (BOARD.y0 + BOARD.y1) / 2, 240, [1, 0.78, 0.42], 0.22);
  } else {
    neon(g, 'MARKET', (SH.x0 + SH.x1) / 2, SH.y0 - 42, 30, [0.5, 1, 0.6], 1);
    glow(g, DK.x1 - 40, DK.y - 70, 120, [1, 0.85, 0.6], 0.5);
    if (slotFull(t)) glow(g, (T.SLOT.x0 + T.SLOT.x1) / 2, SH.y0 + 110 + T.SLOT.row * 116 - 26, 140, [1, 0.78, 0.4], 0.55);
    if (t >= T.SHAKE && t < T.SHAKE + 1.1) { const [x, y] = [(T.STAND_X + T.BUYER_X) / 2, 1238]; glow(g, x, y, 420, [1, 0.78, 0.4], 0.85 * (1 - (t - T.SHAKE) / 1.1)); sparks(g, x, y, T.SHAKE, t, [1, 0.85, 0.5], 26, 1.1); }
    if (t >= T.SHAKE && t < T.MONTHS[0]) glow(g, (T.STAND_X + T.BUYER_X) / 2, 1238, 60, [1, 0.85, 0.55], 0.6);
  }
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function pop(g, sx, sy, txt, col, t0, t, t1, size = 64) {   // a big character over a head that stays until t1
  if (t < t0 || t >= t1) return; const u = clamp((t - t0) / 0.3);
  g.save(); g.translate(sx, sy); g.scale(0.6 + 0.4 * eob(u), 0.6 + 0.4 * eob(u)); g.globalAlpha = ss(0, 0.4, u) * (1 - ss(t1 - 0.2, t1, t)); shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, t, cam, hero, buyer) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const ctag = (st, label, t0, gold, tEnd = 99, dx = 0, dy = 0) => { if (!st || t < t0 || t >= tEnd) return; const [x, y] = tagPos(st.J, cam); put(x + dx, y + dy, label, t0, gold); };
  if (id === 'home') {
    block(g, t, 0.3, T.LEAVE - 0.05, [[['HIS ', WHITE], ['HOT SAUCE.', GOLD]]], 330, 96, 0);
    wtag(TB.x0 + 170, TB.y - 90, 'SELLS 20 A WEEK', 0.8, false, T.LEAVE);
    block(g, t, T.LEAVE, T.M1 - 0.05, [[['ONE BIG ', WHITE], ['MEETING.', GOLD]]], 330, 92, 0);
  }
  if (id === 'office1') {
    ctag(buyer, 'MARKET BUYER', T.M1 + 0.5, false, T.Q1[0] - 0.1);
    T.QUESTIONS.forEach((q, i) => { ctag(buyer, q, T.Q1[i], false, i < 2 ? T.Q1[i + 1] - 0.05 : T.HAND1, 0, 0);
      if (hero) { const [x, y] = tagPos(hero.J, cam); pop(g, x, y - 10, '?', RED, T.Q1[i] + 0.3, t, i < 2 ? T.Q1[i + 1] - 0.05 : T.HAND1, 80); } });
    block(g, t, T.Q1[0] - 0.4, T.NO - 0.05, [[['HE CAME ', WHITE], ['UNPREPARED.', RED]]], 330, 78, 0);
    block(g, t, T.NO, T.HOME2 - 0.05, [[['NO ', WHITE], ['DEAL.', RED]]], 330, 110, 0);
  }
  if (id === 'home2') {
    block(g, t, T.HOME2 + 0.1, T.DROP - 0.05, [[['HE WASN\'T ', WHITE], ['READY.', RED]]], 330, 92, 0);
    block(g, t, T.DROP + 0.05, T.PREP[0] + 0.4, [[['SO HE GETS ', WHITE], ['READY.', GOLD]]], 330, 92, 0);
    counter(g, t, [['NIGHT ', WHITE], [String(T.nightAt(t)), GOLD]], T.PREP[0] + 0.45, T.M2 - 0.05);
  }
  if (id === 'office2') {
    block(g, t, T.M2 + 0.1, T.Q2[0] - 0.1, [[['SECOND ', WHITE], ['MEETING.', GOLD]]], 330, 92, 0);
    T.QUESTIONS.forEach((q, i) => { ctag(buyer, q, T.Q2[i], false, i < 2 ? T.Q2[i + 1] - 0.05 : T.SHAKE - 0.8);
      ctag(hero, T.ANSWERS[i], T.Q2[i] + 0.4, true, i < 2 ? T.Q2[i + 1] - 0.05 : T.SHAKE - 0.8); });
    block(g, t, T.SHAKE, T.MONTHS[0] - 0.05, [[['DEAL.', GOLD]]], 330, 120, 0);
    wtag((T.STAND_X + T.BUYER_X) / 2, 1060, 'ORDER: 500 A WEEK', T.SHAKE + 0.4, true);
  }
  if (id === 'months') {
    counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.MONTHS[0], T.END - 0.05);
    wtag((T.SLOT.x0 + T.SLOT.x1) / 2, T.SHELF.y0 + 146, 'ON THE SHELF', T.MONTHS[0] + 0.2, true, T.END);
    wtag((T.STAND_X + T.BUYER_X) / 2, 1060, '+$2,000 A WEEK', T.MONTHS[0] + 0.5, true, T.END);
    closing(g, t, T.END, [[['COME ', WHITE], ['READY.', GOLD]], [['LEAVE WITH A ', WHITE], ['YES.', GOLD]]], 300, 92, 110);
  }
}
