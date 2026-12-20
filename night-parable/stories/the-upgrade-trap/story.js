// "The Upgrade Trap": one bedroom at night. A glass cabinet on the left, his chair and desk in the middle, a window
// with a billboard outside over the desk, a piggy bank on a wall shelf on the right. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, neon, shadowText, block, tag, closing, textRow, sparks } from '../../lib/night.js';

const X0 = -700, X1 = 1900, F = T.FEET, CAB = [180, 1130, 260, 280], SHELVES = [1215, 1305, 1398], PEND = [560, 1110];
const DESK_POS = { headphones: [668, 1370], laptop: [768, 1370], watch: [858, 1370] }, BOX = [720, 1370];
const SCREEN = [0.5, 0.75, 1];
export function init() { initPost(); }
const slot = k => [CAB[0] + 48 + (k % 3) * 82, SHELVES[Math.floor(k / 3)]];
// billboard on: before each purchase, and again at the end
function boardLv(t) {
  for (const e of T.EVENTS) { const on = e.t - (e === T.EVENTS[0] ? 4.2 : 1.2); if (t >= on && t < e.t + 0.5) { const u = t - on; return u < 0.35 ? (Math.floor(u * 33) * 7919 % 11 > 4 ? 1 : 0.15) : 1; } }
  if (t >= T.LAST_FLASH) { const u = t - T.LAST_FLASH; return u < 0.35 ? (Math.floor(u * 33) * 7919 % 11 > 4 ? 1 : 0.15) : 1; }
  return 0;
}
function boardItem(t) { for (const e of T.EVENTS) if (t < e.t + 0.5) return e; return { item: 'phone', cost: 1300 }; }
const gen = (item, t) => T.EVENTS.filter(e => e.item === item && t >= e.t).length;   // how many times this item was replaced

// ---------- gadgets (bottom-centre at x, yb) ----------
function gadget(g, item, x, yb, s, lit, hue = 0) {
  const scr = rgba(SCREEN.map((v, i) => lerp(0.12, v, lit) + (i === 0 ? hue * 0.15 : 0)));
  if (item === 'phone') { g.fillStyle = '#0d0d12'; rr(g, x - 9 * s, yb - 30 * s, 18 * s, 30 * s, 3 * s); g.fill(); g.fillStyle = scr; g.fillRect(x - 7 * s, yb - 27 * s, 14 * s, 23 * s); }
  if (item === 'headphones') { g.strokeStyle = '#141418'; g.lineWidth = 5 * s; g.beginPath(); g.arc(x, yb - 14 * s, 15 * s, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = '#141418'; rr(g, x - 20 * s, yb - 16 * s, 10 * s, 16 * s, 3 * s); g.fill(); rr(g, x + 10 * s, yb - 16 * s, 10 * s, 16 * s, 3 * s); g.fill();
    g.fillStyle = scr; g.fillRect(x - 18 * s, yb - 12 * s, 3 * s, 6 * s); g.fillRect(x + 15 * s, yb - 12 * s, 3 * s, 6 * s); }
  if (item === 'laptop') { g.fillStyle = '#18181e'; g.fillRect(x - 30 * s, yb - 4 * s, 60 * s, 4 * s);
    g.fillStyle = '#121216'; g.beginPath(); g.moveTo(x - 26 * s, yb - 4 * s); g.lineTo(x - 22 * s, yb - 40 * s); g.lineTo(x + 22 * s, yb - 40 * s); g.lineTo(x + 26 * s, yb - 4 * s); g.fill();
    g.fillStyle = scr; g.beginPath(); g.moveTo(x - 22 * s, yb - 7 * s); g.lineTo(x - 19 * s, yb - 37 * s); g.lineTo(x + 19 * s, yb - 37 * s); g.lineTo(x + 22 * s, yb - 7 * s); g.fill(); }
  if (item === 'watch') { g.fillStyle = '#141418'; g.fillRect(x - 5 * s, yb - 28 * s, 10 * s, 28 * s); rr(g, x - 9 * s, yb - 21 * s, 18 * s, 14 * s, 3 * s); g.fill();
    g.fillStyle = scr; g.fillRect(x - 7 * s, yb - 19 * s, 14 * s, 10 * s); }
}
function parcel(g, x, yb, s) {
  g.fillStyle = '#86603d'; g.fillRect(x - 26 * s, yb - 34 * s, 52 * s, 34 * s); g.fillStyle = '#b8936a'; g.fillRect(x - 3 * s, yb - 34 * s, 6 * s, 34 * s);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + 8 * s, yb - 34 * s, 18 * s, 34 * s);
}
function piggy(g, x, y, t) {
  g.fillStyle = '#9a6a72'; g.beginPath(); g.ellipse(x, y - 30, 40, 28, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(x + 38, y - 30, 11, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#7d5058'; g.beginPath(); g.ellipse(x + 46, y - 30, 5, 7, 0, 0, TAU); g.fill();
  g.fillStyle = '#9a6a72'; g.beginPath(); g.moveTo(x + 14, y - 54); g.lineTo(x + 26, y - 66); g.lineTo(x + 28, y - 50); g.fill();
  for (const dx of [-24, -10, 12, 24]) g.fillRect(x + dx - 4, y - 8, 8, 8);
  g.fillStyle = '#3a2228'; g.fillRect(x - 12, y - 58, 22, 4);
  g.fillStyle = '#1a1214'; g.beginPath(); g.arc(x + 30, y - 36, 2.5, 0, TAU); g.fill();
  const cw = ss(17, 20, t);                                   // cobweb grows while it sits unused
  if (cw > 0) { g.strokeStyle = `rgba(220,220,230,${0.4 * cw})`; g.lineWidth = 1.2; const cx = x - 52, cy = y - 92;
    for (let k = 0; k < 5; k++) { const a = k / 4 * Math.PI / 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 46 * cw, cy + Math.sin(a) * 46 * cw); g.stroke(); }
    for (const r of [14, 26, 38]) { g.beginPath(); g.arc(cx, cy, r * cw, 0.05, Math.PI / 2 - 0.05); g.stroke(); } }
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#34363f'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(220,225,255,0.03)'; for (let x = X0; x < X1; x += 44) g.fillRect(x, 0, 14, F);
  g.fillStyle = '#211a18'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window with the billboard outside
  const [wx, wy, ww, wh] = T.WIN, b = boardLv(t);
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, wh + 24); g.fillStyle = '#161b38'; g.fillRect(wx, wy, ww, wh);
  g.fillStyle = '#0d1024'; g.fillRect(wx, wy + wh - 50, ww, 50);
  g.fillStyle = '#0b0b10'; g.fillRect(wx + 20, wy + 24, ww - 40, wh - 80); g.fillRect(wx + ww / 2 - 4, wy + wh - 56, 8, 56);
  if (b > 0) { g.fillStyle = rgba([0.12, 0.2, 0.35], b); g.fillRect(wx + 24, wy + 28, ww - 48, wh - 88); gadget(g, boardItem(t).item, wx + 74, wy + 112, 1.6, b, 0); }
  g.fillStyle = '#17110f'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); g.fillRect(wx, wy + wh * 0.5, ww, 5); g.fillStyle = '#2b2522'; g.fillRect(wx - 20, wy + wh + 10, ww + 40, 12);
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(PEND[0], -400); g.lineTo(PEND[0], PEND[1] - 28); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(PEND[0] - 34, PEND[1]); g.lineTo(PEND[0] + 34, PEND[1]); g.lineTo(PEND[0] + 13, PEND[1] - 28); g.lineTo(PEND[0] - 13, PEND[1] - 28); g.fill();
  // glass cabinet
  const [cx, cy, cw, ch] = CAB; g.fillStyle = '#2a1c13'; g.fillRect(cx - 10, cy - 10, cw + 20, ch + 20); g.fillStyle = '#1b1614'; g.fillRect(cx, cy, cw, ch);
  for (const y of SHELVES) { g.fillStyle = '#3b2a1e'; g.fillRect(cx, y, cw, 7); }
  g.fillStyle = '#2a1c13'; g.fillRect(cx - 10, cy + ch + 10, 12, 20); g.fillRect(cx + cw - 2, cy + ch + 10, 12, 20);
  T.EVENTS.forEach((e, k) => { const land = e.t + 0.8; if (t >= land) gadget(g, e.item, slot(k)[0], slot(k)[1], 1.25, 0.55, 0); });
  // desk, chair, current gadgets, parcel
  g.fillStyle = '#3b2a1e'; g.fillRect(620, 1370, 280, 10); g.fillStyle = '#2a1c13'; g.fillRect(630, 1380, 9, 60); g.fillRect(882, 1380, 9, 60);
  const ch0 = T.CHAIR_X; g.fillStyle = '#2a1c13'; g.fillRect(ch0 - 40, 1394, 70, 8); g.fillRect(ch0 - 36, 1402, 6, 38); g.fillRect(ch0 + 20, 1402, 6, 38); g.fillRect(ch0 - 44, 1330, 7, 68);
  for (const it of ['headphones', 'laptop', 'watch']) { const [x, y] = DESK_POS[it]; gadget(g, it, x, y, 1, 0.8, gen(it, t)); }
  for (const e of T.EVENTS) { const u = t - (e.t - 0.3); if (u >= 0 && u < 0.6) { const s = eob(clamp(u / 0.2)) * (1 - ss(0.45, 0.6, u)); if (s > 0.02) parcel(g, BOX[0], BOX[1], s); } }
  // wall shelf with the piggy bank
  g.fillStyle = '#2b1d14'; g.fillRect(940, T.PIG[1], 130, 9); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(940, T.PIG[1] + 9, 130, 6);
  piggy(g, T.PIG[0], T.PIG[1], t);
}
// an old gadget flying from the desk (or his hand) into its cabinet slot
function flying(g, t, st) {
  T.EVENTS.forEach((e, k) => { const u = (t - (e.t + 0.2)) / 0.6; if (u < 0 || u > 1) return;
    const from = e.item === 'phone' ? [st.J.hF[0], st.J.hF[1] + 10] : DESK_POS[e.item], to = slot(k), v = eio(u);
    gadget(g, e.item, lerp(from[0], to[0], v), lerp(from[1], to[1], v) - 160 * Math.sin(Math.PI * v), lerp(1, 1.25, v), 0.6, 0); });
}
function handPhone(g, st, t) { const [x, y] = st.J.hF; g.save(); g.translate(x + 2, y + 8); g.rotate(-0.35); gadget(g, 'phone', 0, 0, 1, 1, gen('phone', t)); g.restore(); }

// ---------- lights ----------
function lights(t, st) {
  const pts = [], rects = [], b = boardLv(t);
  pts.push({ x: PEND[0], y: PEND[1] + 20, r: 560, c: [1, 0.78, 0.52], I: 0.55 });
  pts.push({ x: st.J.hF[0], y: st.J.hF[1], r: 220, c: [0.45, 0.62, 1], I: 0.6 });
  if (b > 0) pts.push({ x: T.WIN[0] + 120, y: T.WIN[1] + 100, r: 520, c: [0.5, 0.7, 1], I: 0.6 * b });
  const n = T.EVENTS.filter(e => t >= e.t + 0.8).length; if (n) pts.push({ x: CAB[0] + 130, y: CAB[1] + 140, r: 240 + 20 * n, c: [0.5, 0.68, 1], I: 0.1 + 0.05 * n });
  pts.push({ x: T.PIG[0], y: T.PIG[1] - 40, r: 200, c: [1, 0.8, 0.6], I: 0.2 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t, st), b = boardLv(t), z = cam[2];
  frame(g, t, T.FPS, {
    cam, L, amb: [0.33, 0.31, 0.4],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { figure(g2, st, L, { cap: true, noShadow: true }); handPhone(g2, st, t); flying(g2, t, st); } }],
    emissive: g2 => {
      glow(g2, PEND[0], PEND[1] + 4, 70, [1, 0.85, 0.6], 0.6);
      if (b > 0) { const [wx, wy] = T.WIN; neon(g2, 'NEW', wx + 160, wy + 70, 40, [0.45, 0.8, 1], b, z); glow(g2, wx + 120, wy + 90, 200, [0.45, 0.7, 1], 0.25 * b);
        g2.save(); g2.font = '800 22px IT'; g2.textAlign = 'center'; g2.fillStyle = rgba([0.85, 0.93, 1], b); g2.fillText('$' + boardItem(t).cost.toLocaleString('en-US'), wx + 160, wy + 116); g2.restore(); }
      glow(g2, st.J.hF[0], st.J.hF[1], 36, [0.5, 0.7, 1], 0.5);
      T.EVENTS.forEach((e, k) => { if (t >= e.t + 0.8) glow(g2, slot(k)[0], slot(k)[1] - 18, 38, [0.5, 0.72, 1], 0.28); });
      for (const it of ['headphones', 'laptop', 'watch']) glow(g2, DESK_POS[it][0], DESK_POS[it][1] - 16, 34, [0.5, 0.72, 1], 0.25);
      for (const e of T.EVENTS) { const p = e.item === 'phone' ? st.J.hF : DESK_POS[e.item]; sparks(g2, p[0], p[1] - 14, e.t + 0.1, t, [0.6, 0.85, 1], 10, 0.6); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.0, size = 44) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function yearCounter(g, t, t0, tEnd) {
  if (t < t0 || t > tEnd) return; const n = Math.max(1, T.yearAt(t)), a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [['YEAR ', WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, RED = '#ff5a5a', zt = Math.min(z, 1.7);
  block(g, t, 0.3, 4.3, [[['HIS PHONE', WHITE]], [['WORKS ', WHITE], ['FINE.', GOLD]]], 300, 96, 106);
  block(g, t, 5.2, 8.4, [[['THEN A ', WHITE], ['NEWER', GOLD], [' ONE.', WHITE]]], 330, 92, 0);
  yearCounter(g, t, 8.6, 21.8);
  for (const e of T.EVENTS) float(g, cam, BOX[0] + 40, BOX[1] - 80, '-$' + e.cost.toLocaleString('en-US'), RED, e.t, t);
  if (id === 'start') { const [x, y] = toScreen(cam, T.PIG[0], T.PIG[1] - 110); tag(g, clamp(x, 170, 910), y, 'SAVINGS $0', 1.4, t, zt); }
  if (id === 'shelf') { [[0, 22.3], [3, 23.3], [5, 24.3]].forEach(([k, t0]) => { const [x, y] = toScreen(cam, slot(k)[0], slot(k)[1] - 52); tag(g, x, y, 'STILL WORKS', t0, t, 1.3); });
    block(g, t, 22.2, 26.9, [[['ALL ', WHITE], ['STILL', GOLD], [' WORK.', WHITE]]], 330, 96, 0);
    const [x, y] = toScreen(cam, CAB[0] + 130, CAB[1] + CAB[3] + 80); g.save(); g.translate(x, y); g.scale(1.4, 1.4); tag(g, 0, 0, '$5,800 SPENT', 25.2, t, 1); g.restore(); }
  if (id === 'empty') { block(g, t, 27.2, 30.5, [[['SAVED: ', WHITE], ['$0', GOLD]]], 330, 100, 0);
    const [x, y] = toScreen(cam, T.PIG[0], T.PIG[1] - 120); g.save(); g.translate(x, y); g.scale(1.4, 1.4); tag(g, 0, 0, 'SAVINGS $0', 27.4, t, 1); g.restore(); }
  closing(g, t, 31.4, [[['A NEW PHONE', WHITE]], [['IS NOT ', WHITE], ['PROGRESS.', GOLD]]], 310, 84, 100);
}
