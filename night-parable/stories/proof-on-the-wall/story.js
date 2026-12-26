// "Proof on the Wall": one room at night. A desk under a window on the left, a bare wall under a wall lamp. Small win
// notes fill the wall; a REJECTED letter brings rain and cold; the wall of wins lights up again and keeps growing to a
// HIRED letter. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 2100, F = T.FEET, G = T.GRID;
export function init() { initPost(); }
const LABELS = ['SAVED $5', 'READ 10 PG', 'RAN 1 MILE', 'STUDIED 1H', 'APPLIED'];

// ---------- props ----------
function icon(g, type, x, y, s) {
  if (type === 0) { g.fillStyle = '#e8a83a'; g.beginPath(); g.arc(x, y, 6 * s, 0, TAU); g.fill(); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 3.5 * s, 0, TAU); g.fill(); }
  else if (type === 1) { g.fillStyle = '#3d6fd0'; g.fillRect(x - 6 * s, y - 5 * s, 12 * s, 10 * s); g.fillStyle = '#f2ead8'; g.fillRect(x - 0.6 * s, y - 5 * s, 1.2 * s, 10 * s); }
  else if (type === 2) { g.strokeStyle = '#3a9a40'; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(x - 5 * s, y); g.lineTo(x - 1 * s, y + 4 * s); g.lineTo(x + 6 * s, y - 5 * s); g.stroke(); }
  else if (type === 3) { g.strokeStyle = '#d07a2a'; g.lineWidth = 1.8 * s; g.beginPath(); g.arc(x, y, 5.5 * s, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 4 * s); g.moveTo(x, y); g.lineTo(x + 3 * s, y); g.stroke(); }
  else { g.fillStyle = '#c94a3a'; g.fillRect(x - 6 * s, y - 4 * s, 12 * s, 8 * s); g.strokeStyle = '#f2ead8'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(x - 6 * s, y - 4 * s); g.lineTo(x, y + 1 * s); g.lineTo(x + 6 * s, y - 4 * s); g.stroke(); }
}
// a paper note centred at x, y; lv = how warm it looks (0 cold grey .. 1 warm), label drawn only on the big notes
function note(g, x, y, w, h, k, lv, label = true, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot + (hash(k * 3.1) - 0.5) * 0.12);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-w / 2 + 2, -h / 2 + 3, w, h);
  g.fillStyle = rgba([lerp(0.62, 0.97, lv), lerp(0.66, 0.92, lv), lerp(0.74, 0.8, lv)]); g.fillRect(-w / 2, -h / 2, w, h);
  if (label) { icon(g, k % 5, -w / 2 + 11, 2, 0.9); g.fillStyle = '#2a1c14'; g.font = '800 7.5px IT'; g.textAlign = 'center';
    const [a, b] = LABELS[k % 5].split(' '); const rest = LABELS[k % 5].slice(a.length + 1); g.fillText(a, 7, -1); g.fillText(rest, 7, 9); }
  else icon(g, k % 5, 0, 1, 0.75);
  g.fillStyle = '#c23a2e'; g.beginPath(); g.arc(0, -h / 2 + 3, 2.6, 0, TAU); g.fill();
  g.restore(); g.textAlign = 'left';
}
function bigNote(g, t) {                                                   // win 61: TRIED AGAIN
  if (t < T.PIN61 - 0.35) return; const u = clamp((t - T.PIN61 + 0.35) / 0.35), x = 740, y = 1300;
  g.save(); g.translate(x, y - 30 * (1 - eio(u))); g.rotate(-0.04); const w = 104, h = 64;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2 + 3, -h / 2 + 4, w, h); g.fillStyle = '#ffd27a'; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = '#2a1c14'; g.font = '800 15px IT'; g.textAlign = 'center'; g.fillText('TRIED', 0, -4); g.fillText('AGAIN', 0, 16);
  g.fillStyle = '#c23a2e'; g.beginPath(); g.arc(0, -h / 2 + 5, 3.5, 0, TAU); g.fill(); g.restore(); g.textAlign = 'left';
}
function wallNotes(g, t) {
  const n = T.notesAt(t);
  if (t < T.YEAR[0]) {
    for (let k = 0; k < Math.min(60, n); k++) {
      const [x, y] = T.NOTE(k); if (T.torn(k, t)) continue;
      const tp = k === 0 ? T.FIRST : null; let s = 1;
      if (tp != null) s = ss(tp - 0.1, tp + 0.15, t);
      else if (t < 12.2) { const tk = dayTime(k + 1); s = ss(tk - 0.05, tk + 0.12, t); }
      if (s <= 0) continue;
      g.save(); g.translate(x, y); g.scale(0.6 + 0.4 * eob(s), 0.6 + 0.4 * eob(s)); note(g, 0, 0, G.w, G.h, k, T.lit(x, t)); g.restore();
    }
  } else {
    const m = Math.min(T.BIGNOTE.length, Math.max(0, n - 1));
    for (let k = 0; k < m; k++) { const [x, y] = T.BIGNOTE[k]; note(g, x, y, 31, 24, k, 1, false); }
  }
  bigNote(g, t);
}
// time at which day d's note appears in the first montage (inverse of dayAt)
function dayTime(d) { const [a, b] = T.DAYS; if (d <= 1) return T.FIRST; const u = (d - 1) / 59;
  let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; (m * m * (3 - 2 * m) < u ? (lo = m) : (hi = m)); } return a + 0.1 + (b - a - 0.1) * lo; }
function torn(g, t) {                                                     // the three notes he tears down, then pins back
  for (let k = 0; k < 3; k++) {
    if (!T.torn(k, t) && !(t >= T.REPIN[k] && t < T.REPIN[k] + 0.4)) continue;
    const [x, y] = T.NOTE(k), fx = x + 30 + k * 34, fy = F - 6;
    let px, py, rot;
    if (t < T.TEAR[k] + 0.55) { const u = clamp((t - T.TEAR[k]) / 0.55); px = lerp(x, fx, u) + 14 * Math.sin(u * 9); py = lerp(y, fy, u * u); rot = u * (1.2 + k); }
    else if (t < T.REPIN[k]) { px = fx; py = fy; rot = 1.45 + 0.1 * k; }
    else { const u = eio(clamp((t - T.REPIN[k]) / 0.4)); px = lerp(fx, x, u); py = lerp(fy, y, u) - 60 * Math.sin(Math.PI * u); rot = lerp(1.45, 0, u); }
    g.save(); g.translate(px, py); g.scale(1, t >= T.TEAR[k] + 0.55 && t < T.REPIN[k] ? 0.45 : 1); note(g, 0, 0, G.w, G.h, k, T.lit(x, t), true, t >= T.TEAR[k] + 0.55 && t < T.REPIN[k] ? 0 : rot); g.restore();
  }
}
function letter(g, x, y, kind, a = 1, sc = 1) {                            // card centred x, y
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(sc, sc); g.rotate(-0.06); const w = 130, h = 96;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2 + 4, -h / 2 + 5, w, h); g.fillStyle = '#f2ede2'; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(40,30,20,0.35)'; for (let i = 0; i < 5; i++) g.fillRect(-w / 2 + 12, -h / 2 + 14 + i * 11, w - 24 - (i % 2) * 30, 3);
  g.save(); g.translate(4, 18); g.rotate(-0.16); const col = kind === 'no' ? 'rgba(205,35,35,0.95)' : '#d9932a';
  g.strokeStyle = col; g.lineWidth = 3.5; g.strokeRect(-56, -16, 112, 32); g.fillStyle = col; g.font = '800 20px IT'; g.textAlign = 'center'; g.fillText(kind === 'no' ? 'REJECTED' : 'HIRED', 0, 7); g.restore();
  g.restore(); g.textAlign = 'left';
}
function window_(g, t) {
  const { x0, x1, y0, y1 } = T.WIN, c = T.cold(t);
  g.fillStyle = '#17110f'; g.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
  const sk = g.createLinearGradient(0, y0, 0, y1); sk.addColorStop(0, rgba([lerp(0.11, 0.07, c), lerp(0.14, 0.09, c), lerp(0.3, 0.16, c)])); sk.addColorStop(1, rgba([lerp(0.3, 0.12, c), lerp(0.22, 0.14, c), lerp(0.4, 0.22, c)]));
  g.fillStyle = sk; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (c < 0.6) { g.fillStyle = `rgba(239,233,214,${1 - c / 0.6})`; g.beginPath(); g.arc(x0 + 110, y0 + 46, 14, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(255,200,130,0.5)'; for (let k = 0; k < 6; k++) g.fillRect(x0 + 10 + hash(k) * 140, y0 + 120 + hash(k + 4) * 70, 5, 7);
  if (c > 0.02) { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.strokeStyle = `rgba(170,200,255,${0.5 * c})`; g.lineWidth = 1.6;
    for (let k = 0; k < 40; k++) { const rx = x0 + hash(k) * (x1 - x0 + 40), ry = y0 + ((hash(k + 9) * 300 + t * 520) % 260) - 30; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 6, ry + 22); g.stroke(); } g.restore(); }
  g.fillStyle = '#17110f'; g.fillRect((x0 + x1) / 2 - 3, y0, 6, y1 - y0); g.fillRect(x0, (y0 + y1) / 2 - 3, x1 - x0, 6);
  g.fillStyle = '#2b2522'; g.fillRect(x0 - 16, y1 + 8, x1 - x0 + 32, 10);
}
function desk(g, t) {
  const { x0, x1, y } = T.DESK;
  g.fillStyle = '#5a4130'; g.fillRect(x0, y, x1 - x0, 14); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(x0, y, x1 - x0, 3);
  g.fillStyle = '#2a1c13'; g.fillRect(x0 + 12, y + 14, 12, F - y - 14); g.fillRect(x1 - 24, y + 14, 12, F - y - 14);
  // desk lamp
  g.fillStyle = '#1a1614'; g.fillRect(x0 + 40, y - 6, 40, 6); g.strokeStyle = '#1a1614'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0 + 60, y - 6); g.lineTo(x0 + 72, y - 70); g.lineTo(x0 + 104, y - 92); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(x0 + 92, y - 104); g.lineTo(x0 + 128, y - 86); g.lineTo(x0 + 112, y - 68); g.closePath(); g.fill();
  // books
  for (let k = 0; k < 4; k++) { g.fillStyle = ['#7a3b2e', '#2e4f7a', '#6a6a2e', '#4a2e6a'][k]; g.fillRect(x1 - 70 + k * 12, y - 44 + (k % 2) * 6, 10, 44 - (k % 2) * 6); }
  if (t >= 14.5 && t < 26.6) letter(g, x0 + 150, y - 24, 'no', 1, 0.5);           // dropped on the desk (drawn flat-ish)
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#4a372c'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 40) g.fillRect(x, 0, 12, F);
  g.fillStyle = '#3a2a20'; g.fillRect(X0, 1340, X1 - X0, F - 1340); g.fillStyle = '#2a1e16'; g.fillRect(X0, 1334, X1 - X0, 8);
  g.fillStyle = '#261b15'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 14, X1 - X0, 14);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  window_(g, t); desk(g, t);
  // wall lamp (sconce)
  g.fillStyle = '#1a1614'; g.fillRect(T.LAMP[0] - 16, T.LAMP[1] - 30, 32, 10); g.beginPath(); g.moveTo(T.LAMP[0] - 34, T.LAMP[1]); g.lineTo(T.LAMP[0] + 34, T.LAMP[1]); g.lineTo(T.LAMP[0] + 16, T.LAMP[1] - 24); g.lineTo(T.LAMP[0] - 16, T.LAMP[1] - 24); g.fill();
  wallNotes(g, t);
}
const lampLv = t => 1 - 0.55 * T.cold(t) - (t > 12.9 && t < 13.6 ? 0.3 * (Math.sin(t * 60) > 0 ? 1 : 0) : 0);
const warmth = t => { const n = Math.min(365, T.notesAt(t)); return (t < T.YEAR[0] ? n / 60 : 1 + (n - 61) / 304) * (1 - 0.8 * T.cold(t)) + (t >= T.WAVE[0] && t < T.YEAR[0] ? 0.4 * ss(T.WAVE[0], T.WAVE[1], t) * (1 - ss(T.WAVE[1], T.WAVE[1] + 1.5, t)) : 0); };

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], c = T.cold(t), w = warmth(t);
  pts.push({ x: T.LAMP[0], y: T.LAMP[1] + 40, r: 760, c: [1, 0.8, 0.56], I: 0.75 * lampLv(t) });
  pts.push({ x: T.DESK.x0 + 112, y: T.DESK.y - 60, r: 360, c: [1, 0.78, 0.5], I: 0.4 * (1 - 0.4 * c) });
  pts.push({ x: 230, y: 1060, r: 380, c: [0.5, 0.6, 1], I: 0.18 + 0.25 * c });
  if (w > 0) pts.push({ x: 740, y: 1100, r: 520 + 260 * Math.min(1, Math.max(0, w - 1)), c: [1, 0.76, 0.4], I: 0.22 * Math.min(1.6, w) });
  if (t >= T.PIN61) pts.push({ x: 740, y: 1300, r: 260, c: [1, 0.8, 0.45], I: 0.35 * ss(T.PIN61, T.PIN61 + 0.4, t) });
  if (t >= T.HIRED) pts.push({ x: 700, y: 1150, r: 420, c: [1, 0.8, 0.45], I: 0.4 * ss(T.HIRED, T.HIRED + 0.5, t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), c = T.cold(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.34, 0.16, c), lerp(0.3, 0.18, c), lerp(0.34, 0.32, c)],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 5, d: g2 => { torn(g2, t); if (st && st.s.act === 'hold' && t < 15) letter(g2, st.J.hF[0] + 40, st.J.hF[1] - 70, 'no');
        if (st && t >= T.HIRED - 0.2) { const [hx, hy] = st.J.hF; letter(g2, hx + 120, hy - 60, 'yes', ss(T.HIRED - 0.2, T.HIRED + 0.1, t), 1.7); } } }],
    emissive: g2 => {
      glow(g2, T.LAMP[0], T.LAMP[1] - 8, 80, [1, 0.85, 0.6], 0.8 * lampLv(t));
      const cone = g2.createLinearGradient(0, T.LAMP[1], 0, T.LAMP[1] + 360); cone.addColorStop(0, `rgba(255,205,140,${0.16 * lampLv(t)})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMP[0] - 30, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 30, T.LAMP[1]); g2.lineTo(T.LAMP[0] + 260, T.LAMP[1] + 360); g2.lineTo(T.LAMP[0] - 260, T.LAMP[1] + 360); g2.fill();
      glow(g2, T.DESK.x0 + 112, T.DESK.y - 72, 70, [1, 0.8, 0.5], 0.6 * (1 - 0.4 * c));
      if (t < T.YEAR[0]) { const n = Math.min(60, T.notesAt(t)); for (let k = 0; k < n; k++) { if (T.torn(k, t)) continue; const [x, y] = T.NOTE(k), lv = T.lit(x, t); if (t < 12.2 && k > 0 && t < dayTime(k + 1)) continue;
          glow(g2, x, y, 40, [1, 0.75, 0.38], 0.16 * lv); } }
      else glow(g2, 760, 1060, 620, [1, 0.75, 0.38], 0.22 * ss(T.YEAR[0], T.YEAR[1], t));
      if (t > T.WAVE[0] && t < T.WAVE[1] + 0.6) { const u = clamp((t - T.WAVE[0]) / (T.WAVE[1] - T.WAVE[0])); glow(g2, 470 + 540 * u, 1110, 140, [1, 0.85, 0.5], 0.5 * Math.sin(Math.PI * u)); }
      if (t >= T.PIN61) glow(g2, 740, 1300, 110, [1, 0.8, 0.42], 0.45 * ss(T.PIN61, T.PIN61 + 0.4, t));
      if (t > T.PIN61 && t < T.PIN61 + 1) sparks(g2, 740, 1300, T.PIN61, t, [1, 0.82, 0.45], 16, 0.9);
      if (st && t >= T.HIRED) { const [hx, hy] = st.J.hF; glow(g2, hx + 120, hy - 60, 180, [1, 0.8, 0.42], 0.5 * ss(T.HIRED, T.HIRED + 0.5, t)); if (t < T.HIRED + 1) sparks(g2, hx + 120, hy - 60, T.HIRED + 0.1, t, [1, 0.82, 0.45], 18, 0.9); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam),
  });
}

// ---------- text ----------
function counterText(g, t, t0, tEnd, word, n) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [[word, WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold) => { const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 230, 850), sy, label, t0, t, zt, gold); };
  block(g, t, 0.3, 4.2, [[['ONE SMALL ', WHITE], ['WIN.', GOLD]]], 330, 96, 0);
  counterText(g, t, 4.4, 12.1, 'DAY ', T.dayAt(t));
  if (id === 'days') wtag(740, 930, Math.min(60, T.notesAt(t)) + (T.notesAt(t) === 1 ? ' WIN' : ' WINS'), 4.6, true);
  block(g, t, 12.3, 15.9, [[['DAY 61.', WHITE]], [['A BAD ', WHITE], ['DAY.', GOLD]]], 300, 96, 106);
  block(g, t, 16.05, 17.45, [[['HE WANTS TO ', WHITE], ['QUIT.', GOLD]]], 330, 86, 0);
  block(g, t, 17.6, 21.6, [[['THEN HE SEES', WHITE]], [['THE ', WHITE], ['PROOF.', GOLD]]], 300, 96, 106);
  if (id === 'proof') wtag(740, 930, '60 DAYS. 60 WINS.', 20.0, true);
  block(g, t, 21.8, 26.5, [[['WIN ', WHITE], ['61.', GOLD]]], 330, 104, 0);
  counterText(g, t, 26.7, 32.0, 'DAY ', T.dayAt(t));
  if (id === 'year' && t < 32.0) wtag(740, 730, Math.min(365, T.notesAt(t)) + ' WINS', 26.9, true);
  block(g, t, 32.2, 34.2, [[['DAY 365: ', WHITE], ['HIRED.', GOLD]]], 330, 92, 0);
  closing(g, t, T.END, [[['SMALL WINS.', WHITE]], [['BIG ', WHITE], ['PROOF.', GOLD]]], 310, 96, 110);
}
