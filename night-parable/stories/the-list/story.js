// "Shop the List": one supermarket aisle at night. Big front windows on the street (skyline, lamps), a shelf unit in the
// middle, a checkout counter with a register and a jar on the right. Week 1 the impulse buys glow red and jump into his
// cart; week 2 a glowing list lights only the five things he needs. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, reflection, bulbGlass, bulbE, dust, sparks, block, tag, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -300, X1 = 1400, CEIL = 560;
const SH = { x0: 225, x1: 845, top: 905 }, ROWY = [1370, 1010, 1130, 1250];      // ROWY[r] = shelf board y of row r
const CTR = { x0: 870, x1: 1090, y: 1290 }, REG = [1018, 1290], JAR = [910, 1290];
const LAMPS = [300, 580, 860];
let SKY;
export function init() { initPost(); SKY = makeSkyline(1800, 33); }

// ---------- item drawing (bottom-centre at x, y; s = scale) ----------
function item(g, it, x, y, s = 1, grey = 0, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const col = grey ? '#8a8480' : it.col, dk = grey ? '#2e2b2a' : 'rgba(0,0,0,0.28)';
  if (grey) { g.fillStyle = col; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-12, -14); g.lineTo(-4, -9); g.lineTo(3, -18); g.lineTo(10, -8); g.lineTo(16, 0); g.fill(); g.restore(); return; }
  switch (it.kind) {
    case 'bag': g.fillStyle = col; g.beginPath(); g.moveTo(-17, 0); g.quadraticCurveTo(-21, -22, -15, -46); g.lineTo(15, -46); g.quadraticCurveTo(21, -22, 17, 0); g.fill();
      g.fillStyle = dk; g.fillRect(-15, -46, 30, 5); g.fillStyle = 'rgba(255,240,200,0.8)'; g.beginPath(); g.ellipse(0, -24, 9, 7, 0, 0, TAU); g.fill(); break;
    case 'bottles': for (const dx of [-11, 11]) { g.fillStyle = col; rr(g, dx - 8, -40, 16, 40, 4); g.fill(); g.fillRect(dx - 3, -52, 6, 12); g.fillStyle = '#eee'; g.fillRect(dx - 8, -26, 16, 8); g.fillStyle = col; } break;
    case 'box': g.fillStyle = col; g.fillRect(-20, -50, 40, 50); g.fillStyle = dk; g.fillRect(-20, -50, 40, 8); g.fillStyle = 'rgba(255,245,220,0.75)'; g.fillRect(-12, -32, 24, 14); break;
    case 'tub': g.fillStyle = col; g.beginPath(); g.moveTo(-18, -34); g.lineTo(18, -34); g.lineTo(14, 0); g.lineTo(-14, 0); g.fill(); g.fillStyle = '#7a4a9a'; g.fillRect(-19, -40, 38, 7); g.fillStyle = '#7a4a9a'; g.fillRect(-12, -22, 24, 8); break;
    case 'cans': for (const dx of [-14, 0, 14]) { g.fillStyle = col; rr(g, dx - 6, -34, 12, 34, 3); g.fill(); g.fillStyle = '#ddd'; g.fillRect(dx - 6, -34, 12, 3); g.fillStyle = '#111'; g.fillRect(dx - 6, -20, 12, 4); } break;
    case 'cake': g.fillStyle = '#e8e0d8'; g.fillRect(-24, -4, 48, 4); g.fillStyle = col; rr(g, -20, -30, 40, 26, 4); g.fill(); g.fillStyle = '#c84060'; g.fillRect(-20, -22, 40, 4);
      g.fillStyle = '#fff'; rr(g, -21, -34, 42, 8, 4); g.fill(); g.fillStyle = '#d02a3a'; g.beginPath(); g.arc(0, -38, 4, 0, TAU); g.fill(); break;
    case 'bread': g.fillStyle = col; g.beginPath(); g.ellipse(0, -16, 24, 16, 0, Math.PI, TAU); g.fill(); g.fillRect(-24, -16, 48, 16); g.strokeStyle = 'rgba(80,40,10,0.6)'; g.lineWidth = 2;
      for (const dx of [-10, 0, 10]) { g.beginPath(); g.moveTo(dx - 3, -26); g.lineTo(dx + 4, -18); g.stroke(); } break;
    case 'eggs': g.fillStyle = '#b8a888'; g.fillRect(-24, -14, 48, 14); g.fillStyle = col; for (const dx of [-15, -5, 5, 15]) { g.beginPath(); g.ellipse(dx, -16, 5, 7, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#a89878'; g.fillRect(-24, -6, 48, 6); break;
    case 'sack': g.fillStyle = col; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-16, -40); g.lineTo(-10, -48); g.lineTo(10, -48); g.lineTo(16, -40); g.lineTo(18, 0); g.fill();
      g.fillStyle = '#c8402a'; g.fillRect(-14, -30, 28, 12); break;
    case 'carton': g.fillStyle = col; g.fillRect(-13, -42, 26, 42); g.beginPath(); g.moveTo(-13, -42); g.lineTo(0, -54); g.lineTo(13, -42); g.fill(); g.fillStyle = '#3a6ad0'; g.fillRect(-13, -30, 26, 12); break;
    case 'tray': g.fillStyle = '#2a2a2a'; g.fillRect(-24, -10, 48, 10); g.fillStyle = col; g.beginPath(); g.ellipse(-6, -14, 14, 8, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(9, -13, 12, 7, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(-24, -24, 48, 3); break;
  }
  g.restore();
}

// ---------- item states ----------
const week2 = t => t >= T.W1.end;
const cartX = t => T.heroX(t) + T.CART_DX;
// where item k of a run sits in the basket
const slot = (k, n) => { const cols = n > 5 ? 4 : 3, c = k % cols, r = Math.floor(k / cols); return [32 + (c + 0.5) * (150 / cols), -8 - r * 22]; };
function flyPos(t0, from, to, t, dur = 0.55) { const u = clamp((t - t0) / dur), e = ss(0, 1, u); return [lerp(from[0], to[0], e), lerp(from[1], to[1], e) - 120 * 4 * u * (1 - u), u]; }
// all items to draw: { it, x, y, s, grey, glowCol, glowA, rot }
function items(t) {
  const out = [], w2 = week2(t), cx = cartX(t), base = F - 92;     // basket floor
  T.IMPULSE.forEach((it, k) => {
    const tj = T.IMP_T[k], shelf = [it.x, ROWY[it.row]];
    if (!w2) {
      if (t < tj) { const pulse = 0.5 + 0.5 * Math.sin(t * 6 + k); out.push({ it, x: shelf[0], y: shelf[1], s: 1.15, glow: [1, 0.25, 0.2], ga: (t > tj - 1.2 ? 0.7 : 0.35) * (0.6 + 0.4 * pulse), rot: t > tj - 0.3 ? Math.sin(t * 40) * 0.08 : 0 }); }
      else { const sl = slot(k, 8), to = [cx + sl[0], base + sl[1]]; const [x, y, u] = flyPos(tj, shelf, to, t); const grey = t >= T.W1.gone ? ss(T.W1.gone, T.W1.gone + 0.4, t) : 0;
        out.push({ it, x, y: y - 34 * grey, s: grey > 0.5 ? 1.25 : 0.85, grey: grey > 0.5, glow: [1, 0.25, 0.2], ga: u < 1 ? 0.6 : 0.3 * (1 - grey), cart: u >= 1 }); }
    }
  });
  if (w2) {
    T.OFFERS.forEach(o => { const d = t - o.t, on = d > -0.6 && d < 0.5; out.push({ it: o, x: o.x, y: ROWY[o.row], s: 1.15, glow: [1, 0.25, 0.2], ga: on ? 0.75 * (0.6 + 0.4 * Math.sin(t * 14)) : 0.15, rot: on ? Math.sin(t * 38) * 0.1 : 0 }); });
    T.NEEDS.forEach((it, k) => {
      const tj = T.NEED_T[k], shelf = [it.x, ROWY[it.row]], lit = ss(T.W2.list, T.W2.list + 0.5 + k * 0.12, t);
      if (t < tj) out.push({ it, x: shelf[0], y: shelf[1], s: 1.15, glow: [1, 0.72, 0.35], ga: 0.75 * lit });
      else { const sl = slot(k, 5), to = [cx + sl[0], base + sl[1]]; const [x, y, u] = flyPos(tj, shelf, to, t, 0.5); out.push({ it, x, y, s: 0.85, glow: [1, 0.72, 0.35], ga: u < 1 ? 0.8 : 0.35, cart: u >= 1 }); }
    });
  }
  return out;
}

// ---------- set ----------
function filler(g) {
  // generic stock on every shelf row, muted, leaving the story items to stand out
  for (let r = 0; r < 4; r++) for (let x = SH.x0 + 18, k = 0; x < SH.x1 - 14; x += 26, k++) {
    const h = 22 + hash(r * 50 + k) * 22, w = 18 + hash(r * 70 + k) * 4, hue = Math.floor(hash(r * 91 + k) * 360);
    g.fillStyle = `hsl(${hue},${18 + hash(k + r) * 18}%,${24 + hash(k * 3 + r) * 12}%)`; g.fillRect(x - w / 2, ROWY[r] - h, w, h);
    g.fillStyle = 'rgba(255,240,220,0.08)'; g.fillRect(x - w / 2, ROWY[r] - h, w, 3);
  }
}
function world(g, t) {
  g.fillStyle = '#0d0b0c'; g.fillRect(X0, -900, X1 - X0, CEIL + 900);
  // front windows onto the night street
  const wy0 = 590, wy1 = 880;
  const sk = g.createLinearGradient(0, wy0, 0, wy1); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = sk; g.fillRect(X0, wy0, X1 - X0, wy1 - wy0);
  g.save(); g.beginPath(); g.rect(X0, wy0, X1 - X0, wy1 - wy0); g.clip(); g.drawImage(SKY, X0, wy1 - 250, 1800, 440 * 0.65);
  g.restore();
  for (let x = X0 + 40; x < X1; x += 280) glass(g, x, wy0, 280, wy1 - wy0);
  // back wall below the windows
  const bw = g.createLinearGradient(0, wy1, 0, F); bw.addColorStop(0, '#34302c'); bw.addColorStop(1, '#2a2622'); g.fillStyle = bw; g.fillRect(X0, wy1, X1 - X0, F - wy1);
  g.fillStyle = '#1a1614'; g.fillRect(X0, wy1, X1 - X0, 14); g.fillStyle = '#1a1614'; g.fillRect(X0, CEIL, X1 - X0, 30);
  // floor tiles
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#565049'); fl.addColorStop(1, '#1e1b18'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 2; for (let y = F + 26, k = 0; y < F + 500; y += 26 + k * 8, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  for (let x = X0; x < X1; x += 90) { g.beginPath(); g.moveTo(x, F); g.lineTo(x + (x - 540) * 0.6, F + 500); g.stroke(); }
  // shelf unit
  g.fillStyle = '#26221f'; g.fillRect(SH.x0, SH.top, SH.x1 - SH.x0, F - SH.top);
  g.fillStyle = '#3a3430'; g.fillRect(SH.x0 - 10, SH.top - 10, SH.x1 - SH.x0 + 20, 16);
  for (const y of ROWY) { g.fillStyle = '#6a625a'; g.fillRect(SH.x0, y, SH.x1 - SH.x0, 10); g.fillStyle = 'rgba(255,240,220,0.18)'; g.fillRect(SH.x0, y, SH.x1 - SH.x0, 2); }
  g.fillStyle = '#1a1714'; g.fillRect(SH.x0 - 8, SH.top, 10, F - SH.top); g.fillRect(SH.x1 - 2, SH.top, 10, F - SH.top);
  filler(g);
  // aisle sign
  g.fillStyle = '#c8402a'; rr(g, 250, 920 - 70, 140, 46, 6); g.fill(); g.fillStyle = '#fff'; g.font = '800 26px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SNACKS', 320, 920 - 46);
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(270, CEIL + 30); g.lineTo(270, 850); g.moveTo(370, CEIL + 30); g.lineTo(370, 850); g.stroke();
  // checkout counter with register and jar
  g.fillStyle = '#4a3828'; g.fillRect(CTR.x0, CTR.y, CTR.x1 - CTR.x0, F - CTR.y); g.fillStyle = '#2a2420'; g.fillRect(CTR.x0 - 6, CTR.y - 12, CTR.x1 - CTR.x0 + 12, 14);
  g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(CTR.x0 - 6, CTR.y - 12, CTR.x1 - CTR.x0 + 12, 2); g.fillStyle = '#1e1a18'; g.fillRect(CTR.x0 + 10, CTR.y + 24, CTR.x1 - CTR.x0 - 20, 4);
  g.fillStyle = '#1c1c22'; rr(g, REG[0] - 52, REG[1] - 46, 104, 46, 5); g.fill();                       // till body
  g.fillStyle = '#3a3a44'; for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) g.fillRect(REG[0] - 42 + c * 18, REG[1] - 38 + r * 14, 13, 9);
  g.fillStyle = '#26262c'; g.fillRect(REG[0] - 52, REG[1] - 8, 104, 8);
  g.fillStyle = '#1c1c22'; g.fillRect(REG[0] - 6, REG[1] - 92, 12, 48);
  g.fillStyle = '#121216'; rr(g, REG[0] - 58, REG[1] - 148, 116, 62, 6); g.fill(); g.fillStyle = '#0a1a14'; g.fillRect(REG[0] - 50, REG[1] - 140, 100, 46);
  // CHECKOUT sign hanging over the counter
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(CTR.x0 + 40, CEIL + 30); g.lineTo(CTR.x0 + 40, 930); g.moveTo(CTR.x1 - 40, CEIL + 30); g.lineTo(CTR.x1 - 40, 930); g.stroke();
  g.fillStyle = '#1e5a3a'; rr(g, CTR.x0 + 10, 930, CTR.x1 - CTR.x0 - 20, 50, 6); g.fill(); g.fillStyle = '#fff'; g.font = '800 30px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CHECKOUT', (CTR.x0 + CTR.x1) / 2, 956);
  if (t >= T.W2.weeks[0] - 0.5 || t >= T.W2.kept) jar(g, t);
  // pendant lamps
  for (const x of LAMPS) { g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, CEIL + 30); g.lineTo(x, 660); g.stroke();
    g.fillStyle = '#1c1816'; g.beginPath(); g.moveTo(x - 34, 692); g.lineTo(x + 34, 692); g.lineTo(x + 16, 660); g.lineTo(x - 16, 660); g.fill(); bulbGlass(g, x, 700, 1); }
}
const jarFill = t => t < T.W2.kept ? 0 : t < T.W2.weeks[0] ? 0.06 : 0.06 + 0.86 * ss(T.W2.weeks[0] + 0.1, T.W2.weeks[1] - 0.3, t);
function jar(g, t) {
  const [x, y] = JAR, w = 66, h = 92, f = jarFill(t);
  g.fillStyle = 'rgba(200,220,230,0.12)'; rr(g, x - w / 2, y - h, w, h, 10); g.fill();
  if (f > 0) { g.save(); rr(g, x - w / 2 + 3, y - h + 3, w - 6, h - 6, 8); g.clip(); g.fillStyle = '#e0a03a'; g.fillRect(x - w / 2, y - 3 - (h - 8) * f, w, (h - 8) * f);
    g.fillStyle = 'rgba(255,230,160,0.6)'; for (let k = 0; k < 10 * f; k++) g.fillRect(x - w / 2 + 8 + (k % 3) * 18, y - 12 - k * 8, 12, 3); g.restore(); }
  g.strokeStyle = 'rgba(220,235,245,0.5)'; g.lineWidth = 3; rr(g, x - w / 2, y - h, w, h, 10); g.stroke(); g.fillStyle = '#5a4a3a'; g.fillRect(x - w / 2 + 4, y - h - 8, w - 8, 9);
}
function cart(g, t, front) {
  const x0 = cartX(t), y = F;
  if (x0 < -320) return;
  if (!front) {   // back panel and the wheels
    g.strokeStyle = '#8a8a90'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 + 2, y - 196); g.lineTo(x0 + 22, y - 190); g.lineTo(x0 + 36, y - 86); g.lineTo(x0 + 190, y - 86); g.lineTo(x0 + 205, y - 190); g.stroke();
    g.fillStyle = 'rgba(160,165,175,0.18)'; g.beginPath(); g.moveTo(x0 + 22, y - 190); g.lineTo(x0 + 205, y - 190); g.lineTo(x0 + 190, y - 86); g.lineTo(x0 + 36, y - 86); g.fill();
    return;
  }
  g.strokeStyle = '#a0a0a8'; g.lineWidth = 3;
  for (let k = 1; k < 8; k++) { const u = k / 8; g.beginPath(); g.moveTo(lerp(x0 + 22, x0 + 205, u), y - 190); g.lineTo(lerp(x0 + 36, x0 + 190, u), y - 86); g.stroke(); }
  for (let k = 1; k < 4; k++) { const u = k / 4; g.beginPath(); g.moveTo(lerp(x0 + 22, x0 + 36, u), lerp(y - 190, y - 86, u)); g.lineTo(lerp(x0 + 205, x0 + 190, u), lerp(y - 190, y - 86, u)); g.stroke(); }
  g.lineWidth = 5; g.strokeStyle = '#b4b4bc'; g.beginPath(); g.moveTo(x0 + 22, y - 190); g.lineTo(x0 + 205, y - 190); g.lineTo(x0 + 190, y - 86); g.lineTo(x0 + 36, y - 86); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(x0 + 22, y - 190); g.lineTo(x0, y - 198); g.stroke();                       // handle
  g.fillStyle = '#c8302a'; g.fillRect(x0 - 8, y - 204, 18, 10);
  g.lineWidth = 4; g.strokeStyle = '#8a8a90'; g.beginPath(); g.moveTo(x0 + 40, y - 86); g.lineTo(x0 + 48, y - 18); g.moveTo(x0 + 186, y - 86); g.lineTo(x0 + 176, y - 18); g.moveTo(x0 + 48, y - 30); g.lineTo(x0 + 176, y - 30); g.stroke();
  for (const wx of [x0 + 50, x0 + 174]) { g.fillStyle = '#18181a'; g.beginPath(); g.arc(wx, y - 11, 11, 0, TAU); g.fill(); g.fillStyle = '#555'; g.beginPath(); g.arc(wx, y - 11, 4, 0, TAU); g.fill(); }
}
function listPaper(g, st, t) {
  if (!st || t < T.W2.in1 + 0.05 || t >= T.W2.walk1) return;
  const [hx, hy] = st.J.hF; g.save(); g.translate(hx + 4, hy - 22); g.rotate(-0.12);
  g.fillStyle = '#f6efdc'; g.fillRect(-14, -22, 28, 40); g.fillStyle = 'rgba(60,50,40,0.6)'; for (let k = 0; k < 5; k++) g.fillRect(-9, -15 + k * 7, 18, 2.5); g.restore();
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], w2 = week2(t);
  for (const x of LAMPS) pts.push({ x, y: 760, r: 560, c: [1, 0.8, 0.55], I: 0.5 });
  pts.push({ x: 540, y: 700, r: 900, c: [0.5, 0.55, 1], I: 0.16 });
  for (const d of items(t)) if (d.ga > 0.3) pts.push({ x: d.x, y: d.y - 30, r: 150, c: d.glow, I: 0.35 * d.ga });
  if (w2 && t >= T.W2.list && t < T.W2.walk1) { const st = charAt(T.HERO, t); if (st) pts.push({ x: st.J.hF[0], y: st.J.hF[1] - 20, r: 340, c: [1, 0.8, 0.5], I: 0.5 * ss(T.W2.list, T.W2.list + 0.3, t) }); }
  if (t >= T.W2.weeks[0]) pts.push({ x: JAR[0], y: JAR[1] - 40, r: 300, c: [1, 0.75, 0.4], I: 0.25 + 0.45 * jarFill(t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), its = items(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.42, 0.4, 0.5],
    world: g2 => { world(g2, t); for (const d of its) if (!d.cart) item(g2, d.it, d.x, d.y, d.s, d.grey, d.rot || 0); },
    items: [
      { y: 1437, d: g2 => cart(g2, t, false) },
      { y: 1438, d: g2 => { for (const d of its) if (d.cart) item(g2, d.it, d.x, d.y, d.s, d.grey, 0); } },
      { y: 1439, d: g2 => cart(g2, t, true) },
      { y: 1440, d: g2 => { if (st) { figure(g2, st, L, { cap: true }); listPaper(g2, st, t); } } },
    ],
    emissive: g2 => {
      for (const x of LAMPS) { bulbE(g2, x, 700, 0.8, 1); reflection(g2, x, 0.7, [1, 0.8, 0.55], 90, t, F + 6); }
      for (const d of its) if (d.ga > 0.02 && !d.grey) glow(g2, d.x, d.y - 24, 70, d.glow, d.ga * 0.7);
      T.IMP_T.forEach((tj, k) => sparks(g2, T.IMPULSE[k].x, ROWY[T.IMPULSE[k].row] - 24, tj, t, [1, 0.35, 0.3], 8, 0.5));
      T.NEED_T.forEach((tj, k) => sparks(g2, T.NEEDS[k].x, ROWY[T.NEEDS[k].row] - 24, tj, t, [1, 0.85, 0.5], 12, 0.6));
      // register screen
      const scr = t >= T.W1.total && t < T.W1.end ? [1, 0.3, 0.25] : t >= T.W2.total ? [1, 0.75, 0.35] : [0.3, 0.9, 0.6];
      g2.fillStyle = rgba(scr, 0.5); g2.fillRect(REG[0] - 50, REG[1] - 140, 100, 46); glow(g2, REG[0], REG[1] - 117, 110, scr, 0.35);
      const amt = t >= T.W2.total ? '$' + T.TOTAL2 : t >= T.W1.total && t < T.W1.end ? '$' + T.TOTAL1 : '';
      if (amt) { g2.fillStyle = 'rgba(255,250,235,0.95)'; g2.font = '800 34px IT'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(amt, REG[0], REG[1] - 116); }
      // the list flash (the turn)
      if (t >= T.W2.list && t < T.W2.walk1) { const st2 = charAt(T.HERO, t); if (st2) { const [hx, hy] = st2.J.hF, f = 1 - clamp((t - T.W2.list) / 0.9);
        glow(g2, hx + 4, hy - 22, 70, [1, 0.9, 0.7], 0.8); if (f > 0) { glow(g2, hx + 4, hy - 22, 520, [1, 0.78, 0.4], 0.85 * f); sparks(g2, hx + 4, hy - 22, T.W2.list, t, [1, 0.85, 0.5], 30, 1.0); } } }
      if (t >= T.W2.weeks[0]) { for (let k = 0; k < 10; k++) { const tc = T.W2.weeks[0] + 0.2 + k * 0.33, u = (t - tc) / 0.4; if (u > 0 && u < 1) { glow(g2, JAR[0], JAR[1] - 100 + 40 * u, 26, [1, 0.8, 0.45], 0.9); } }
        glow(g2, JAR[0], JAR[1] - 36, 110, [1, 0.75, 0.4], 0.25 + 0.4 * jarFill(t)); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y, size = 90) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function listCard(g, t) {
  if (t < T.W2.list || t >= T.W2.walk1 + 0.3) return;
  const a = ss(T.W2.list, T.W2.list + 0.3, t) * (1 - ss(T.W2.walk1, T.W2.walk1 + 0.3, t)), x = 720, y = 372, w = 270, h = 250;
  g.save(); g.globalAlpha = a; g.translate(x + w / 2, y); g.rotate(0.03); g.translate(-w / 2, 0);
  shadowText(g, true); g.fillStyle = '#f6efdc'; rr(g, 0, 0, w, h, 10); g.fill(); shadowText(g, false);
  g.fillStyle = '#1a1612'; g.font = '800 30px IT'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('LIST', 22, 30);
  g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(22, 50, w - 44, 3);
  T.NEEDS.forEach((it, k) => { const yy = 78 + k * 36, done = t >= T.NEED_T[k] + 0.45;
    g.strokeStyle = '#1a1612'; g.lineWidth = 3; g.strokeRect(22, yy - 12, 22, 22);
    if (done) { g.strokeStyle = '#c88a1a'; g.lineWidth = 5; g.beginPath(); g.moveTo(25, yy); g.lineTo(32, yy + 8); g.lineTo(48, yy - 14); g.stroke(); }
    g.fillStyle = done ? '#9a7a3a' : '#1a1612'; g.font = '700 25px IN'; g.fillText(`${it.name}  $${it.p}`, 58, yy + 1); });
  g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  // week 1
  block(g, t, 0.3, 2.9, [[['WEEKLY SHOP.', WHITE]], [['NO ', WHITE], ['LIST.', GOLD]]], 300, 92, 108);
  if (id === 'aisle') {
    block(g, t, 3.0, T.W1.walk1, [[['THE SHELF ', WHITE], ['CHOOSES.', GOLD]]], 300, 80, 0);
    const n = T.IMP_T.filter(x => t >= x + 0.5).length, sum = T.IMPULSE.slice(0, n).reduce((a, b) => a + b.p, 0);
    counter(g, t, [['CART ', WHITE], [T.money(sum), GOLD]], 3.1, T.W1.till - 0.05, 420, 84);
    T.IMPULSE.forEach((it, k) => wtag(it.x, ROWY[it.row] - 82, `${it.name} $${it.p}`, T.IMP_T[k] - 0.35, false, T.IMP_T[k] + 0.75));
  }
  if (id === 'till1') {
    block(g, t, T.W1.total, T.W1.gone - 0.05, [[['TOTAL ', WHITE], [T.money(T.TOTAL1), GOLD]]], 330, 100, 0);
    wtag(REG[0], REG[1] - 180, 'TOTAL $96', T.W1.total + 0.1, false);
    block(g, t, T.W1.gone, T.W1.end, [[['$96.', WHITE]], [['NOT ONE ', WHITE], ['MEAL.', GOLD]]], 300, 96, 112);
    wtag(cartX(t) + 110, F - 250, 'GONE IN 3 DAYS', T.W1.gone + 0.3, false);
  }
  // week 2
  if (id === 'aisle2') {
    block(g, t, T.W1.end + 0.05, T.W2.list - 0.05, [[['NEXT ', WHITE], ['WEEK.', GOLD]]], 300, 100, 0);
    block(g, t, T.W2.list, T.W2.walk1, [[['THIS TIME, ', WHITE], ['A LIST.', GOLD]]], 300, 84, 0);
    listCard(g, t);
    T.OFFERS.forEach(o => wtag(o.x, ROWY[o.row] - 82, o.name, o.t - 0.5, false, o.t + 0.45));
    T.NEEDS.forEach((it, k) => wtag(it.x, ROWY[it.row] - 82, `${it.name} $${it.p}`, T.NEED_T[k] - 0.4, true, T.NEED_T[k] + 0.7));
  }
  if (id === 'till2') {
    block(g, t, T.W2.total, T.W2.weeks[0], [[['TOTAL ', WHITE], [T.money(T.TOTAL2), GOLD]], [['A WEEK OF MEALS.', WHITE]]], 300, 96, 110);
    wtag(REG[0], REG[1] - 180, 'TOTAL $34', T.W2.total + 0.1, true);
    wtag(JAR[0] - 40, JAR[1] - 118, '+$62 KEPT', T.W2.kept, true);
  }
  if (id === 'jar') {
    counter(g, t, [['WEEK ', WHITE], [String(T.weekAt(t)), GOLD]], T.W2.weeks[0] + 0.05, T.CLOSE - 0.1, 330, 104);
    const v = Math.round(T.KEPT * T.weekAt(t));
    counter(g, t, [['SAVED ', WHITE], [T.money(v), GOLD]], T.W2.weeks[0] + 0.25, T.CLOSE - 0.1, 450, 80);
  }
  closing(g, t, T.CLOSE, [[['SHOP THE ', WHITE], ['LIST.', GOLD]], [['NOT THE SHELF.', WHITE]]], 300, 88, 104);
}
