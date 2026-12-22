// "Free for Now": one room at night. Desk with a laptop on the left under a pendant lamp, a wall shelf of six gift boxes
// (free trials), a low cabinet with a glowing piggy bank below the shelf, a window on the right. Red straws run from the
// boxes down into the piggy bank once the trials turn paid. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1900, F = T.FEET, SY = T.SHELF_Y, [PX, PY] = T.PIG, PEND = [230, 1110], RED = '#ff5a5a';
const BOXC = ['#7a3b4a', '#3d5a7a', '#4f6b3a', '#6a4a7a', '#7a5a34', '#3a6a6a'];
export function init() { initPost(); }

// ---------- state ----------
const landed = (k, t) => t >= T.CLICKS[k] + 0.6;
const flipU = (k, t) => ss(T.FLIPS[k], T.FLIPS[k] + 0.25, t);              // 0 = FREE, 1 = price
const strawU = (k, t) => (T.cutAt(k, t) ? 1 : ss(T.FLIPS[k] + 0.05, T.FLIPS[k] + 0.45, t));
const web = (k, t) => (k === 0 ? 0 : ss(17.0 + k * 0.6, 21.0 + k * 0.5, t));   // cobwebs on the unused boxes
const pigLv = t => 0.35 + 0.65 * (T.savingsAt(t) - 900) / 1100 + 0.35 * ss(33.2, 34.4, t);
const flowing = (k, t) => t >= T.FLIPS[k] + 0.45 && !T.cutAt(k, t);

// straw k: bezier from the box bottom to the piggy's coin slot
function strawPt(k, u) {
  const p0 = [T.BX[k], SY + 4], p1 = [T.BX[k], SY + 52], p2 = [PX + (k - 2.5) * 7, PY - 62], p3 = [PX + (k - 2.5) * 7, PY - 30];
  const v = 1 - u; return [0, 1].map(i => v * v * v * p0[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * p2[i] + u * u * u * p3[i]);
}

// ---------- props ----------
function giftBox(g, x, yb, k, t, s = 1) {
  const w = 58 * s, h = 48 * s, off = T.cutAt(k, t);
  g.fillStyle = BOXC[k]; g.fillRect(x - w / 2, yb - h, w, h);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - w / 2, yb - h, w, 6 * s); g.fillRect(x + w / 2 - 8 * s, yb - h, 8 * s, h);
  g.fillStyle = '#d9a441'; g.fillRect(x - 4 * s, yb - h, 8 * s, h);                       // ribbon
  g.fillStyle = BOXC[k]; g.fillRect(x - w / 2 - 3 * s, yb - h - 8 * s, w + 6 * s, 10 * s);  // lid
  g.fillStyle = '#d9a441'; g.fillRect(x - 4 * s, yb - h - 8 * s, 8 * s, 10 * s);
  g.beginPath(); g.ellipse(x - 9 * s, yb - h - 13 * s, 10 * s, 6 * s, -0.4, 0, TAU); g.ellipse(x + 9 * s, yb - h - 13 * s, 10 * s, 6 * s, 0.4, 0, TAU); g.fill();
  // label card on the front
  const fu = flipU(k, t), lw = 46 * s, lh = 22 * s, ly = yb - h * 0.55;
  g.fillStyle = '#16110e'; rr(g, x - lw / 2, ly - lh / 2, lw, lh, 4 * s); g.fill();
  g.save(); g.font = `800 ${15 * s}px IT`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (off) { g.fillStyle = '#8a8580'; g.fillText('OFF', x, ly + 1); }
  else if (fu < 0.5) { g.globalAlpha = 1 - fu * 2; g.fillStyle = GOLD; g.fillText('FREE', x, ly + 1); }
  else { g.globalAlpha = (fu - 0.5) * 2; g.fillStyle = RED; g.fillText('$' + T.PRICES[k], x, ly + 1); }
  g.restore();
  if (off) { g.fillStyle = 'rgba(8,8,12,0.55)'; g.fillRect(x - w / 2 - 3 * s, yb - h - 20 * s, w + 6 * s, h + 20 * s); }
  const wb = web(k, t); if (wb > 0) {                               // cobweb across the top corner
    g.strokeStyle = `rgba(220,220,230,${0.45 * wb})`; g.lineWidth = 1.2; const cx = x + w / 2 + 2, cy = yb - h - 10;
    for (let a = 0; a < 5; a++) { const an = Math.PI / 2 + a * Math.PI / 8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * 34 * wb, cy + Math.sin(an) * 34 * wb); g.stroke(); }
    for (const r of [12, 22, 32]) { g.beginPath(); g.arc(cx, cy, r * wb, Math.PI / 2, Math.PI); g.stroke(); }
  }
}
function straw(g, k, t) {
  const u = strawU(k, t); if (u <= 0) return;
  let a = 1, dy = 0;
  if (T.cutAt(k, t)) { const c = t - T.CUT_T[k] - 0.1; a = 1 - ss(0, 0.6, c); dy = 300 * c * c; if (a <= 0) return; }
  g.save(); g.globalAlpha = a; g.lineCap = 'round';
  const n = 28, m = Math.max(1, Math.round(n * u));
  for (const [lw, col] of [[9, '#5a1414'], [6, '#d23a32'], [2, 'rgba(255,170,150,0.55)']]) {
    g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
    for (let i = 0; i <= m; i++) { const [x, y] = strawPt(k, i / n); const yy = T.cutAt(k, t) && i / n > 0.12 ? y + dy : y; i ? g.lineTo(x, yy) : g.moveTo(x, yy); }
    g.stroke();
  }
  g.restore();
}
function piggy(g, t) {
  const lv = clamp(pigLv(t), 0.2, 1.3), x = PX, y = PY;
  g.fillStyle = '#2a1c13'; g.fillRect(x - 84, 1352, 168, 88); g.fillStyle = '#3b2a1e'; g.fillRect(x - 90, 1346, 180, 10);   // cabinet
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 76, 1366, 70, 64); g.fillRect(x + 6, 1366, 70, 64);
  g.fillStyle = '#c9a35a'; g.fillRect(x - 12, 1394, 6, 10); g.fillRect(x + 6, 1394, 6, 10);
  const c = lv, gr = g.createRadialGradient(x - 14, y - 14, 4, x, y, 56);
  gr.addColorStop(0, `rgb(${255 * Math.min(1, 0.55 + 0.45 * c) | 0},${210 * Math.min(1, 0.4 + 0.6 * c) | 0},${110 * c | 0})`); gr.addColorStop(1, `rgb(${150 * Math.min(1, 0.4 + 0.6 * c) | 0},${95 * c | 0},${40 * c | 0})`);
  g.fillStyle = gr;
  for (const lx of [-26, -8, 12, 28]) g.fillRect(x + lx - 6, y + 22, 12, 20);                // legs
  g.beginPath(); g.ellipse(x, y, 52, 36, 0, 0, TAU); g.fill();                              // body
  g.beginPath(); g.ellipse(x + 50, y + 2, 13, 15, 0, 0, TAU); g.fill();                     // snout
  g.beginPath(); g.moveTo(x + 22, y - 30); g.lineTo(x + 36, y - 50); g.lineTo(x + 40, y - 24); g.fill();   // ear
  g.fillStyle = 'rgba(60,30,10,0.7)'; g.beginPath(); g.arc(x + 52, y, 2.5, 0, TAU); g.arc(x + 48, y + 6, 2.5, 0, TAU); g.fill();
  g.fillStyle = '#1a120c'; g.beginPath(); g.arc(x + 28, y - 8, 3.5, 0, TAU); g.fill();       // eye
  g.fillRect(x - 18, y - 36, 36, 5);                                                         // coin slot
  g.strokeStyle = `rgba(150,90,40,${0.8})`; g.lineWidth = 3; g.beginPath(); g.arc(x - 58, y - 4, 8, 0.5, 4.5); g.stroke();   // tail
}
function laptop(g, t) {
  const [x, y] = T.LAPTOP;
  g.fillStyle = '#1b1a1f'; g.fillRect(x - 52, y - 6, 104, 6);
  g.fillStyle = '#1b1a1f'; rr(g, x - 44, y - 72, 88, 66, 4); g.fill();
  g.fillStyle = t >= 24.6 && t < 33.2 ? '#3a1d24' : '#24406e'; g.fillRect(x - 38, y - 66, 76, 54);
  if (t < 11) { g.fillStyle = GOLD; rr(g, x - 26, y - 48, 52, 18, 5); g.fill(); g.fillStyle = '#1a120c'; g.font = '800 11px IT'; g.textAlign = 'center'; g.fillText('TRY FREE', x, y - 35); g.textAlign = 'left'; }
  else if (t >= 24.6 && t < 33.2) { g.fillStyle = RED; g.font = '800 15px IT'; g.textAlign = 'center'; g.fillText('-$80/MO', x, y - 33); g.textAlign = 'left'; }
  else { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.moveTo(x - 8, y - 50); g.lineTo(x + 12, y - 39); g.lineTo(x - 8, y - 28); g.fill(); }
}
function world(g, t) {
  g.fillStyle = '#3a3044'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 44) g.fillRect(x, 0, 14, F);
  g.fillStyle = '#241a17'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window (right): city at night
  g.fillStyle = '#17110f'; g.fillRect(926, 1010, 200, 230); g.fillStyle = '#1a2146'; g.fillRect(938, 1022, 176, 206);
  for (let k = 0; k < 6; k++) { const x = 940 + k * 30, h = 50 + hash(k + 9) * 90; g.fillStyle = '#10142c'; g.fillRect(x, 1228 - h, 26, h);
    for (let j = 0; j < 4; j++) if (hash(k * 5 + j) > 0.45) { g.fillStyle = 'rgba(255,200,120,0.7)'; g.fillRect(x + 6 + (j % 2) * 9, 1232 - h + 10 + j * 14, 5, 7); } }
  g.fillStyle = '#17110f'; g.fillRect(1022, 1022, 8, 206); g.fillRect(938, 1118, 176, 7); g.fillStyle = '#2b2522'; g.fillRect(916, 1238, 220, 12);
  // pendant lamp over the desk
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(PEND[0], -400); g.lineTo(PEND[0], PEND[1] - 28); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(PEND[0] - 34, PEND[1]); g.lineTo(PEND[0] + 34, PEND[1]); g.lineTo(PEND[0] + 13, PEND[1] - 28); g.lineTo(PEND[0] - 13, PEND[1] - 28); g.fill();
  // desk and chair
  g.fillStyle = '#3b2a1e'; g.fillRect(146, 1370, 220, 10); g.fillStyle = '#2a1c13'; g.fillRect(156, 1380, 9, 60); g.fillRect(348, 1380, 9, 60);
  g.fillStyle = '#2a1c13'; g.fillRect(58, 1394, 70, 8); g.fillRect(62, 1402, 6, 38); g.fillRect(118, 1402, 6, 38); g.fillRect(54, 1330, 7, 68);
  laptop(g, t);
  // shelf with brackets
  g.fillStyle = '#3b2a1e'; g.fillRect(424, SY, 452, 12); g.fillStyle = 'rgba(255,230,190,0.12)'; g.fillRect(424, SY, 452, 2);
  g.fillStyle = '#241812'; for (const x of [456, 846]) { g.beginPath(); g.moveTo(x - 4, SY + 12); g.lineTo(x + 4, SY + 12); g.lineTo(x + 4, SY + 44); g.lineTo(x - 22, SY + 12); g.fill(); }
  piggy(g, t);
  for (let k = 0; k < 6; k++) straw(g, k, t);
  for (let k = 0; k < 6; k++) if (landed(k, t)) giftBox(g, T.BX[k], SY, k, t);
}
// a box flying from the laptop to its slot
function flying(g, t) {
  for (let k = 0; k < 6; k++) { const u = (t - T.CLICKS[k]) / 0.6; if (u < 0 || u >= 1) continue; const v = eio(u);
    const x = lerp(T.LAPTOP[0], T.BX[k], v), y = lerp(T.LAPTOP[1] - 50, SY, v) - 160 * Math.sin(Math.PI * v); giftBox(g, x, y, k, t, 0.5 + 0.5 * v); }
}

// ---------- lights ----------
function lights(t, st) {
  const pts = [], rects = [], p = clamp(pigLv(t), 0.2, 1.3);
  pts.push({ x: PEND[0], y: PEND[1] + 20, r: 520, c: [1, 0.78, 0.52], I: 0.55 });
  pts.push({ x: T.LAPTOP[0], y: T.LAPTOP[1] - 40, r: 260, c: t >= 24.6 && t < 33.2 ? [1, 0.35, 0.35] : [0.45, 0.62, 1], I: 0.45 });
  pts.push({ x: PX, y: PY, r: 200 + 160 * p, c: [1, 0.74, 0.38], I: 0.15 + 0.45 * p });
  pts.push({ x: 650, y: SY - 60, r: 420, c: [1, 0.75, 0.5], I: 0.3 });
  pts.push({ x: 1030, y: 1120, r: 220, c: [0.45, 0.55, 1], I: 0.25 });
  let reds = 0; for (let k = 0; k < 6; k++) if (flowing(k, t)) reds++;
  if (reds) pts.push({ x: 650, y: SY + 40, r: 300, c: [1, 0.3, 0.3], I: 0.05 * reds });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t, st);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.28, 0.26, 0.36],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) figure(g2, st, L, { cap: true, noShadow: ['write', 'sit'].includes(st.s.act) }); flying(g2, t); } }],
    emissive: g2 => {
      glow(g2, PEND[0], PEND[1] + 4, 70, [1, 0.85, 0.6], 0.6);
      glow(g2, T.LAPTOP[0], T.LAPTOP[1] - 40, 70, t >= 24.6 && t < 33.2 ? [1, 0.35, 0.35] : [0.5, 0.68, 1], 0.35);
      const p = clamp(pigLv(t), 0.2, 1.3); glow(g2, PX, PY, 90 + 60 * p, [1, 0.78, 0.4], 0.12 + 0.3 * p);
      for (let k = 0; k < 6; k++) {
        if (landed(k, t) && flipU(k, t) < 0.5 && !T.cutAt(k, t)) glow(g2, T.BX[k], SY - 26, 40, [1, 0.75, 0.35], 0.35 * (1 - flipU(k, t) * 2));
        if (flowing(k, t)) for (let j = 0; j < 3; j++) { const u = 1 - ((t * 0.7 + j / 3 + k * 0.13) % 1); const [x, y] = strawPt(k, u);   // coins sucked up the straw
          glow(g2, x, y, 12, [1, 0.8, 0.4], 0.7); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 3.5, 0, TAU); g2.fill(); }
        if (T.CUT_T[k] != null) sparks(g2, T.BX[k], SY + 22, T.CUT_T[k] + 0.1, t, [1, 0.8, 0.4], 16, 0.8);
      }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.0, size = 42) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function monthCounter(g, t, t0, tEnd) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, money = n => '$' + n.toLocaleString('en-US');
  block(g, t, 0.3, 4.3, [[['IT SAYS ', WHITE], ['FREE.', GOLD]]], 330, 104, 0);
  block(g, t, 4.6, 10.9, [[['SIX ', WHITE], ['FREE', GOLD], [' TRIALS.', WHITE]]], 330, 96, 0);
  block(g, t, 11.2, 15.3, [[['30 DAYS', GOLD], [' LATER.', WHITE]]], 330, 100, 0);
  monthCounter(g, t, 15.6, 23.5);
  block(g, t, 23.8, 27.3, [[['$960', GOLD], [' A YEAR.', WHITE]], [['5 OF 6 UNUSED.', WHITE]]], 300, 96, 106);
  block(g, t, 27.6, 33.1, [[['HE CANCELS', WHITE]], [['THE ', WHITE], ['FORGOTTEN.', GOLD]]], 300, 96, 106);
  // the piggy's savings tag (hidden in the close desk shot)
  if (id !== 'look') { const [x, y] = toScreen(cam, PX, 1400), s = T.savingsAt(t);
    tag(g, clamp(x, 170, 910), Math.min(y, 1480), 'SAVINGS ' + money(s), id === 'open' ? 1.0 : 0, t, Math.min(z, 1.5), s >= 2000); }
  if (id === 'months') for (let m = 2; m <= 12; m++) { const tm = T.MONTHS[0] + 0.1 + (T.MONTHS[1] - T.MONTHS[0] - 0.1) * (m - 1.5) / 11; float(g, cam, PX + 130, PY + 25, '-$80', RED, tm, t, 0.7, 40); }
  if (id === 'flip') T.FLIPS.forEach((f, k) => float(g, cam, PX + 110, PY - 10, '-$' + T.PRICES[k], RED, f + 0.3, t, 0.6, 36));
  if (id === 'cancel') for (let k = 1; k <= 5; k++) float(g, cam, T.BX[k], SY - 70, '+$' + T.PRICES[k], GOLD, T.CUT_T[k] + 0.15, t, 0.9, 44);
  if (id === 'end') { const [x, y] = toScreen(cam, PX, SY - 105); tag(g, clamp(x, 170, 910), y, '+$780 A YEAR', 33.6, t, Math.min(z, 1.5), true); }
  closing(g, t, 34.2, [[['CHECK WHAT', WHITE]], [['YOU STILL ', WHITE], ['PAY FOR.', GOLD]]], 310, 84, 100);
}
