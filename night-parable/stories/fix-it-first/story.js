// "Fix It First": one night street, two front doors side by side, a street lamp between them. By each door the same
// bike, chair and floor lamp. The left neighbour throws broken things on the kerb and buys new; the right one fixes
// them. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, bulbE, reflection, dust, sparks, shadowText,
  block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -500, X1 = 1580, F = T.FEET, IY = T.ITEM_Y, RED = '#ff5a5a';
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1035, top: 470, h: 16, s: 30, l: 21 }, { x0: 1045, x1: X1 - X0, top: 400, h: 26, s: 26, l: 20 }], { y0: 380, S: 2, seed: 61 });
  SKY = makeSkyline(2200, 33);
}

// ---------- props ----------
function bike(g, x, yb, face, flat, col, shine = 0) {
  const r = 36, wb = 58, rear = [x - face * wb, yb - r];
  const fry = r * (1 - 0.34 * flat), front = [x + face * wb, yb - fry];
  const pedal = [x - face * 6, yb - r + 4], seat = [x - face * 22, yb - r - 58], head = [x + face * 40, yb - r - 56];
  for (const [c, ry, rx] of [[rear, r, r], [front, fry, r * (1 + 0.1 * flat)]]) {
    g.strokeStyle = '#141414'; g.lineWidth = 7; g.beginPath(); g.ellipse(c[0], c[1], rx - 3, ry - 3, 0, 0, TAU); g.stroke();
    g.strokeStyle = '#8f949b'; g.lineWidth = 2; g.beginPath(); g.ellipse(c[0], c[1], rx - 9, Math.max(4, ry - 9), 0, 0, TAU); g.stroke();
    g.lineWidth = 1.2; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(c[0] - Math.cos(a) * (rx - 9), c[1] - Math.sin(a) * (ry - 9)); g.lineTo(c[0] + Math.cos(a) * (rx - 9), c[1] + Math.sin(a) * (ry - 9)); g.stroke(); }
  }
  if (flat > 0.5) { g.fillStyle = '#141414'; g.fillRect(front[0] - r * 0.9, yb - 5, r * 1.8, 5); }
  g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(rear[0], rear[1]); g.lineTo(pedal[0], pedal[1]); g.lineTo(seat[0], seat[1]); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(seat[0], seat[1]); g.lineTo(head[0], head[1]); g.lineTo(pedal[0], pedal[1]); g.stroke();
  g.beginPath(); g.moveTo(head[0], head[1]); g.lineTo(front[0], front[1]); g.stroke();
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(head[0], head[1]); g.lineTo(head[0] - face * 6, head[1] - 20); g.lineTo(head[0] + face * 14, head[1] - 22); g.stroke();
  g.fillStyle = '#1a1a1a'; rr(g, seat[0] - 16, seat[1] - 8, 30, 8, 4); g.fill();
  g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(pedal[0], pedal[1], 7, 0, TAU); g.fill();
  if (shine > 0) { g.strokeStyle = `rgba(255,255,255,${0.5 * shine})`; g.lineWidth = 2; g.beginPath(); g.moveTo(seat[0] + face * 6, seat[1] + 2); g.lineTo(head[0] - face * 6, head[1] + 2); g.stroke(); }
}
function lamp(g, x, yb, broken, lit) {
  g.fillStyle = '#1a1714'; g.beginPath(); g.ellipse(x, yb - 4, 24, 7, 0, 0, TAU); g.fill();
  g.fillRect(x - 3, yb - 156, 6, 152);
  g.save(); g.translate(x, yb - 150); g.rotate(broken * 0.55);
  g.fillStyle = lit ? '#f2d29a' : broken > 0.5 ? '#4a4038' : '#9a8466';
  g.beginPath(); g.moveTo(-18, -40); g.lineTo(18, -40); g.lineTo(32, 0); g.lineTo(-32, 0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-32, -3, 64, 3);
  if (broken > 0.5) { g.strokeStyle = '#1a1410'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -40); g.lineTo(4, -26); g.lineTo(-6, -14); g.lineTo(2, 0); g.stroke(); }
  g.restore();
}
function chair(g, x, yb, face, broken) {
  const bx = x - face * 28;                                   // back foot: the pivot when the front leg snaps
  g.save(); g.translate(bx, yb); g.rotate(face * 0.3 * broken);
  const col = '#6a4426', dk = '#4a2e18';
  g.fillStyle = col; g.fillRect(-4, -66, 8, 66);                       // back leg
  g.fillRect(-5, -150, 9, 90);                                         // back post
  g.fillStyle = dk; g.fillRect(face > 0 ? 0 : -8, -140, 8, 12); g.fillRect(face > 0 ? 0 : -8, -112, 8, 10);
  g.fillStyle = col; g.fillRect(Math.min(0, face * 64) - 2, -70, 68, 10);   // seat
  g.fillStyle = dk; g.fillRect(Math.min(0, face * 64) - 2, -60, 68, 3);
  g.fillStyle = '#7a5232'; g.fillRect(Math.min(0, face * 34) - 1, -146, 36, 10); g.fillRect(Math.min(0, face * 34) - 1, -120, 36, 8);   // backrest slats
  if (broken < 0.5) { g.fillStyle = col; g.fillRect(face * 56 - 4, -62, 8, 62); }                       // front leg
  else { g.fillStyle = col; g.fillRect(face * 56 - 4, -62, 8, 18); }
  g.restore();
  if (broken >= 0.5) { g.save(); g.translate(x + face * 70, yb - 4); g.rotate(1.45); g.fillStyle = '#6a4426'; g.fillRect(-4, -22, 8, 44); g.restore(); }   // the snapped leg on the ground
}
function kit(g, x, y, s = 1) {   // patch kit: small red tin with a white cross
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#c4303a'; rr(g, -16, -10, 32, 20, 4); g.fill();
  g.fillStyle = '#f4f1ea'; g.fillRect(-2.5, -7, 5, 14); g.fillRect(-7, -2.5, 14, 5); g.restore();
}
function boxJunk(g, x, y, k) {
  if (k === 0) { g.fillStyle = '#8a6a44'; g.fillRect(x - 30, y - 40, 60, 40); g.fillStyle = '#6a5034'; g.fillRect(x - 30, y - 40, 60, 6); }
  else { g.fillStyle = '#2a2a30'; g.fillRect(x - 36, y - 46, 72, 46); g.fillStyle = '#1a1d26'; g.fillRect(x - 30, y - 40, 60, 34); g.strokeStyle = '#5a5a62'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 20, y - 36); g.lineTo(x + 10, y - 12); g.stroke(); }
}

// ---------- item states ----------
const flatL = t => (t < T.TOSS_BIKE ? ss(T.POP1, T.POP1 + 0.25, t) : t < T.NEW_BIKE ? 0 : ss(T.POP2, T.POP2 + 0.25, t) * (1 - ss(T.FIX2[1] - 0.4, T.FIX2[1], t)));
const flatR = t => ss(T.POP1, T.POP1 + 0.25, t) * (1 - ss(T.FIX_BIKE[1] - 0.4, T.FIX_BIKE[1], t));
const brokeAt = (k, t) => { const b = T.BREAKS.find(b => b.k === k); return ss(b.t, b.t + 0.2, t); };
const fixedR = (k, t) => { const b = T.BREAKS.find(b => b.k === k); return t >= T.fixAt(b); };
// thrown item flight: slot -> pile spot, with an arc and a spin
const PILE_SPOT = { bike: [175, T.PILE.y, -0.35], lamp: [70, T.PILE.y + 4, 1.35], chair: [285, T.PILE.y, 0.7] };
function flight(kind, t, t0, x0) {
  const [px, py, rot] = PILE_SPOT[kind], u = clamp((t - t0) / 0.8), e = u;
  return { x: lerp(x0, px, e), y: lerp(IY, py, e) - 180 * 4 * u * (1 - u), rot: rot * eio(u), u };
}
const JUNK = [   // extra things on the kerb in years 2 to 5: [time, kind, x, rot, lift]
  [26.3, 'box0', 120, 0.15, 0], [26.9, 'lamp', 230, 1.25, 30], [27.5, 'tv', 330, -0.1, 0], [28.1, 'chair', 120, -0.5, 40], [28.7, 'box0', 260, -0.2, 50], [29.2, 'bike', 105, 0.3, 30]];

function pileItem(g, kind, x, y, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.filter = 'grayscale(0.75) brightness(1.15)';
  if (kind === 'bike') bike(g, 0, 0, 1, 1, '#3a8aa0'); else if (kind === 'lamp') lamp(g, 0, 0, 1, false); else if (kind === 'chair') chair(g, 0, 0, 1, 1);
  else boxJunk(g, 0, 0, kind === 'tv' ? 1 : 0);
  g.filter = 'none'; g.restore();
}
function sideItems(g, t, side) {
  const S = T.SLOT[side], L = side === 'L', face = L ? 1 : -1, col = '#3a8aa0';
  // lamp
  if (L) {
    const b = T.BREAKS[0];
    if (t < T.tossAt(b)) lamp(g, S.lamp, IY, brokeAt('lamp', t), t < b.t);
    else if (t >= T.newAt(b)) { const d = clamp((t - T.newAt(b)) / 0.35); g.save(); g.translate(0, -60 * (1 - eob(d))); g.globalAlpha = d; lamp(g, S.lamp, IY, 0, true); g.restore(); }
    // chair
    const c = T.BREAKS[1];
    if (t < T.tossAt(c)) chair(g, S.chair, IY, face, brokeAt('chair', t));
    else if (t >= T.newAt(c)) { const d = clamp((t - T.newAt(c)) / 0.35); g.save(); g.translate(0, -60 * (1 - eob(d))); g.globalAlpha = d; chair(g, S.chair, IY, face, 0); g.restore(); }
    // bike
    if (t < T.TOSS_BIKE) bike(g, S.bike, IY, face, flatL(t), col);
    else if (t >= T.NEW_BIKE) { const d = clamp((t - T.NEW_BIKE) / 0.35); g.save(); g.translate(0, -70 * (1 - eob(d))); g.globalAlpha = d; bike(g, S.bike, IY, face, flatL(t), '#c23c3c', 1); g.restore(); }
  } else {
    lamp(g, S.lamp, IY, fixedR('lamp', t) ? 0 : brokeAt('lamp', t), t < T.BREAKS[0].t || fixedR('lamp', t));
    chair(g, S.chair, IY, face, fixedR('chair', t) ? 0 : brokeAt('chair', t));
    bike(g, S.bike, IY, face, flatR(t), col);
  }
}
function flying(g, t) {
  if (t >= T.TOSS_BIKE && t < T.TOSS_BIKE + 0.8) { const f = flight('bike', t, T.TOSS_BIKE, T.SLOT.L.bike); g.save(); g.translate(f.x, f.y); g.rotate(f.rot); bike(g, 0, 0, 1, 1, '#3a8aa0'); g.restore(); }
  for (const b of T.BREAKS) { const t0 = T.tossAt(b); if (t >= t0 && t < t0 + 0.8) { const f = flight(b.k, t, t0, T.SLOT.L[b.k]); g.save(); g.translate(f.x, f.y); g.rotate(f.rot);
    if (b.k === 'lamp') lamp(g, 0, 0, 1, false); else chair(g, 0, 0, 1, 1); g.restore(); } }
}
function pile(g, t) {
  if (t >= T.TOSS_BIKE + 0.8) { const [x, y, r] = PILE_SPOT.bike; pileItem(g, 'bike', x, y, r); }
  for (const b of T.BREAKS) if (t >= T.tossAt(b) + 0.8) { const [x, y, r] = PILE_SPOT[b.k]; pileItem(g, b.k, x, y, r); }
  for (const [t0, k, x, r, lift] of JUNK) if (t >= t0) { const d = clamp((t - t0) / 0.3); pileItem(g, k, x, T.PILE.y - lift - 50 * (1 - d), r); }
}

// ---------- set ----------
const WIN = { L: [120, 990, 190, 170], R: [770, 990, 190, 170] };
function jar(g, x, yb, fill) {
  g.fillStyle = 'rgba(200,220,230,0.22)'; rr(g, x - 17, yb - 46, 34, 46, 6); g.fill();
  if (fill > 0) { g.fillStyle = '#d4a23e'; g.fillRect(x - 13, yb - 4 - 36 * fill, 26, 36 * fill); }
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x - 12, yb - 40, 3, 32); g.fillStyle = '#4a3a2c'; g.fillRect(x - 19, yb - 53, 38, 8);
}
const jarFill = t => (t < T.YEARS[0] ? 0.08 : 0.08 + 0.92 * ss(T.YEARS[0] + 0.1, T.YEARS[1], t));
function world(g, t, cam) {
  sky(g, X0, X1, [930, 120]);
  g.drawImage(SKY, cam[0] - 1100 - (cam[0] - 540) * 0.3, 140 + (cam[1] - 900) * 0.2, 2200, 440);
  g.drawImage(BR, X0, 380, X1 - X0, 1000);
  for (const w of [{ x: 130, y: 640, w: 150, h: 170 }, { x: 790, y: 640, w: 150, h: 170 }]) upperWindow(g, w, true);
  upperWindow(g, { x: 1180, y: 560, w: 150, h: 170 }, false); upperWindow(g, { x: -200, y: 640, w: 150, h: 170 }, false);
  for (const side of ['L', 'R']) {
    const [x, y, w, h] = WIN[side];
    g.fillStyle = '#17110f'; g.fillRect(x - 10, y - 10, w + 20, h + 20);
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#e8b878'); gr.addColorStop(1, '#a8683a'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = side === 'L' ? 'rgba(110,40,40,0.6)' : 'rgba(60,70,110,0.55)'; g.fillRect(x, y, 30, h); g.fillRect(x + w - 30, y, 30, h);
    jar(g, x + w / 2, y + h - 4, side === 'R' ? jarFill(t) : 0);
    g.fillStyle = '#17110f'; g.fillRect(x, y + h * 0.45, w, 5);
    glass(g, x, y, w, h); g.fillStyle = '#2b2522'; g.fillRect(x - 16, y + h + 8, w + 32, 10);
  }
  for (const [k, dx] of T.DOOR.entries()) {
    g.fillStyle = '#17110f'; g.fillRect(dx - 62, 1150, 124, 212);
    g.fillStyle = k ? '#2c3a4a' : '#4a2a26'; g.fillRect(dx - 52, 1160, 104, 202);
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(dx - 40, 1176, 80, 70); g.fillRect(dx - 40, 1262, 80, 80);
    g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(dx + (k ? -38 : 38), 1262, 5, 0, TAU); g.fill();
    g.fillStyle = '#26201c'; g.fillRect(dx - 70, 1360, 140, 10);
    g.fillStyle = '#1a1614'; g.fillRect(dx - 4, 1124, 8, 14);
  }
  ground(g, X0, X1);
  pile(g, t);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [];
  rects.push({ x0: X0, y0: -1200, x1: X1, y1: 400, c: [0.55, 0.55, 0.62], I: 1 });
  pts.push({ x: T.LAMP_X, y: 1050, r: 620, c: [1, 0.8, 0.56], I: 0.6 });
  for (const dx of T.DOOR) pts.push({ x: dx, y: 1135, r: 300, c: [1, 0.8, 0.55], I: 0.42 });
  for (const s of ['L', 'R']) { const [x, y, w, h] = WIN[s]; rects.push({ x0: x, y0: y, x1: x + w, y1: y + h, c: [1, 0.86, 0.66], I: 0.6 }); pts.push({ x: x + w / 2, y: y + h, r: 260, c: [1, 0.78, 0.5], I: 0.3 }); }
  rects.push({ x0: 130, y0: 640, x1: 280, y1: 810, c: [1, 0.86, 0.66], I: 0.5 }, { x0: 790, y0: 640, x1: 940, y1: 810, c: [1, 0.86, 0.66], I: 0.5 });
  if (lampLit('L', t)) pts.push({ x: T.SLOT.L.lamp, y: IY - 145, r: 240, c: [1, 0.78, 0.48], I: 0.5 });
  if (lampLit('R', t)) pts.push({ x: T.SLOT.R.lamp, y: IY - 145, r: 240, c: [1, 0.78, 0.48], I: 0.5 });
  const j = jarFill(t); if (j > 0.1) pts.push({ x: WIN.R[0] + 95, y: WIN.R[1] + 140, r: 200 + 160 * j, c: [1, 0.75, 0.4], I: 0.5 * j });
  if (t >= T.TOSS_BIKE) pts.push({ x: 190, y: T.PILE.y - 30, r: 260, c: [0.8, 0.82, 0.95], I: 0.35 });
  if (t >= T.FIX2[1]) pts.push({ x: T.SLOT.L.bike, y: IY - 60, r: 360, c: [1, 0.76, 0.4], I: 0.45 * ss(T.FIX2[1], T.FIX2[1] + 0.6, t) });
  return { pts, rects };
}
const lampLit = (s, t) => { const b = T.BREAKS[0]; return s === 'L' ? (t < b.t || t >= T.newAt(b)) : (t < b.t || t >= T.fixAt(b)); };

// ---------- frame ----------
const fixFX = [   // right-side (and final) repairs: [x, y, t0, t1]
  [T.SLOT.R.bike - 58, IY - 36, T.FIX_BIKE[0], T.FIX_BIKE[1]],
  [T.SLOT.R.lamp, IY - 160, T.BREAKS[0].t + 1.4, T.fixAt(T.BREAKS[0])],
  [T.SLOT.R.chair - 56, IY - 50, T.BREAKS[1].t + 1.4, T.fixAt(T.BREAKS[1])],
  [T.SLOT.L.bike + 58, IY - 36, T.FIX2[0], T.FIX2[1]]];
const kitPos = (t, l, r) => {      // where the patch kit is: on the ground by a repair, or in a hand
  if (t >= T.FIX_BIKE[0] - 0.4 && t < T.YEARS[0]) { const f = fixFX.slice(0, 3).find(f => t >= f[2] - 0.4 && t < f[3] + 0.6); if (f) return [f[0] + (f === fixFX[0] ? 34 : -40), IY - 8]; }
  if (t >= 31.2 && t < T.KIT_GIVE && r) return [r.J.hF[0], r.J.hF[1]];
  if (t >= T.KIT_GIVE && t < T.FIX2[0] && l) return [l.J.hF[0], l.J.hF[1]];
  if (t >= T.FIX2[0] && t < T.END) return [T.SLOT.L.bike + 110, IY - 8];
  return null;
};
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), l = charAt(T.LEFTY, t), r = charAt(T.RIGHTY, t), L = lights(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.27, 0.27, 0.38],
    world: g2 => world(g2, t, cam),
    items: [
      { y: 1400, d: g2 => { sideItems(g2, t, 'L'); sideItems(g2, t, 'R'); } },
      { y: 1495, d: g2 => lampPole(g2, T.LAMP_X) },
      { y: 1442, d: g2 => { if (l) figure(g2, l, L); } },
      { y: 1443, d: g2 => { if (r) figure(g2, r, L, { cap: true }); } },
      { y: 1444, d: g2 => { const k = kitPos(t, l, r); if (k) kit(g2, k[0], k[1]); flying(g2, t); } },
    ],
    emissive: g2 => {
      lampE(g2, T.LAMP_X, 1); for (const dx of T.DOOR) bulbE(g2, dx, 1140, 1, 1.2);
      for (const s of ['L', 'R']) if (lampLit(s, t)) { const x = T.SLOT[s].lamp; glow(g2, x, IY - 148, 70, [1, 0.8, 0.5], 0.5); glow(g2, x, IY - 152, 20, [1, 0.95, 0.8], 0.8); }
      const j = jarFill(t); if (j > 0.1) glow(g2, WIN.R[0] + 95, WIN.R[1] + 140, 50 + 50 * j, [1, 0.78, 0.4], 0.6 * j);
      // break flashes (cold red)
      if (t >= T.POP1 && t < T.POP1 + 0.5) for (const x of [T.SLOT.L.bike + 58, T.SLOT.R.bike - 58]) { glow(g2, x, IY - 30, 70, [1, 0.25, 0.2], 0.7 * (1 - (t - T.POP1) / 0.5)); }
      if (t >= T.POP2 && t < T.POP2 + 0.5) glow(g2, T.SLOT.L.bike + 58, IY - 30, 70, [1, 0.25, 0.2], 0.7 * (1 - (t - T.POP2) / 0.5));
      for (const b of T.BREAKS) if (t >= b.t && t < b.t + 0.5) for (const s of ['L', 'R']) { const x = T.SLOT[s][b.k], y = b.k === 'lamp' ? IY - 170 : IY - 50;
        glow(g2, x, y, 80, [1, 0.25, 0.2], 0.7 * (1 - (t - b.t) / 0.5)); sparks(g2, x, y, b.t, t, [1, 0.35, 0.3], 10, 0.5); }
      // repairs: gold sparks while working, a gold pulse when it is fixed
      for (const [x, y, t0, t1] of fixFX) {
        if (t >= t0 + 0.2 && t < t1) { if (Math.sin(t * 11) > -0.3) glow(g2, x, y, 28, [1, 0.8, 0.45], 0.6); sparks(g2, x, y, Math.floor(t * 4) / 4, t, [1, 0.8, 0.45], 7, 0.45); }
        if (t >= t1 && t < t1 + 1.4) { const u = (t - t1) / 1.4; glow(g2, x, y - 20, 150, [1, 0.75, 0.38], 0.55 * (1 - u)); if (t < t1 + 0.9) sparks(g2, x, y - 20, t1, t, [1, 0.85, 0.5], 16, 0.9); }
      }
      if (t >= T.FIX_BIKE[1]) glow(g2, T.SLOT.R.bike, IY - 60, 120, [1, 0.75, 0.4], 0.14);
      if (t >= T.NEW_BIKE && t < T.NEW_BIKE + 0.6) glow(g2, T.SLOT.L.bike, IY - 60, 110, [1, 1, 1], 0.4 * (1 - (t - T.NEW_BIKE) / 0.6));
      reflection(g2, T.LAMP_X, 1, [1, 0.8, 0.55], 26, t);
      for (const s of ['L', 'R']) reflection(g2, WIN[s][0] + 95, 0.4, [1, 0.8, 0.55], 110, t);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, l, r),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, size = 46) {
  const u = (t - t0) / 1.6; if (u < 0 || u > 1) return; let [sx, sy] = toScreen(cam, x, y); sx = clamp(sx, 230, 850);
  g.save(); g.translate(sx, sy - 20 - 60 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function ui(g, t, cam, l, r) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  block(g, t, 0.4, 4.0, [[['SAME STREET.', WHITE]], [['SAME ', WHITE], ['STUFF.', GOLD]]], 300, 92, 106);
  block(g, t, 4.4, 6.9, [[['BOTH TIRES ', WHITE], ['POP.', GOLD]]], 330, 96, 0);
  block(g, t, 7.1, 10.9, [[['ONE BUYS ', WHITE], ['NEW.', GOLD]]], 330, 96, 0);
  if (id === 'left') float(g, cam, T.SLOT.L.bike, IY - 170, 'NEW BIKE -$400', RED, T.NEW_BIKE + 0.1, t, 52);
  block(g, t, 11.1, 15.3, [[['ONE ', WHITE], ['FIXES', GOLD], [' IT.', WHITE]]], 330, 96, 0);
  if (id === 'right') float(g, cam, T.SLOT.R.bike, IY - 170, 'PATCH KIT -$8', GOLD, T.FIX_BIKE[0] + 0.3, t, 52);
  dayCounter(g, t, 15.6, T.MONTHS[1], 'MONTH ', 1, 12, 24.05);
  if ((id === 'year' || id === 'years') && t < 30) {
    if (l) { const [x, y] = tagPos(l.J, cam); tag(g, clamp(x, 200, 880), y, 'SPENT ' + T.money(T.spentL(t)), 15.7, t, zt, false); }
    if (r) { const [x, y] = tagPos(r.J, cam); tag(g, clamp(x, 200, 880), y, 'SPENT ' + T.money(T.spentR(t)), 15.8, t, zt, true); }
    for (const b of T.BREAKS) { float(g, cam, T.SLOT.L[b.k] + 60, 975, 'NEW ' + b.k.toUpperCase() + ' -$' + b.newC, RED, T.newAt(b), t, 40);
      float(g, cam, T.SLOT.R[b.k] - 60, 975, b.fixWord + ' -$' + b.fixC, GOLD, b.t + 1.8, t, 40); }
  }
  block(g, t, T.YEAR1, 25.55, [[['ONE ', WHITE], ['YEAR.', GOLD]]], 330, 104, 0);
  dayCounter(g, t, T.YEARS[0], T.YEARS[1], 'YEAR ', 1, 5, 29.95);
  if (id === 'years') { const [x, y] = toScreen(cam, WIN.R[0] + 95, WIN.R[1] - 40); tag(g, clamp(x, 220, 860), y, 'SAVED ' + T.money(T.savedR(t)), 26.0, t, zt, true); }
  block(g, t, 30.4, 32.9, [[['NEW ONES ', WHITE], ['BREAK', GOLD], [' TOO.', WHITE]]], 330, 80, 0);
  block(g, t, 33.1, 35.6, [[['HE SHOWS HIM ', WHITE], ['HOW.', GOLD]]], 330, 80, 0);
  closing(g, t, T.END, [[['FIX IT ', GOLD], ['FIRST.', WHITE]], [['THEN DECIDE TO BUY.', WHITE]]], 310, 70, 90);
}
