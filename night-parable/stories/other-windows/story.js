// "Other Windows": one long apartment facade with ground-floor windows, seen from the street. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, POSE, joints, rr, camAt, shotAt, tagPos, charAt, figure, initPost, frame,
  toScreen, makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, reflection, dust, shadowText,
  block, tag, dayCounter, closing } from '../../lib/night.js';

const X0 = -500, X1 = 3300;
const UPPER = []; for (let x = X0 + 120; x < X1 - 200; x += 260) UPPER.push({ x, y: 720, w: 110, h: 160, lit: hash(x) > 0.6 ? 0.6 : 0 });
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: X1 - X0, top: 600, h: 18, s: 28, l: 20 }], { y0: 580, S: 1.5, seed: 12 });
  SKY = makeSkyline(2600, 33);
}
const winLv = (w, t) => 1 - ss(w.off, w.off + 0.15, t);
const grow = t => ss(T.GROW[0], T.GROW[1], t);
const ownLv = t => t < T.LAMP_ON ? 0 : ss(T.LAMP_ON, T.LAMP_ON + 0.2, t) * (0.55 + 0.45 * grow(t));
const fmt = n => n >= 1000 ? (n / 1000).toFixed(1) + 'K' : String(n);
const likes = (w, t) => Math.round(lerp(w.n0, w.n1, clamp(t / 30)));

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [cam[0] - 300, 160]);
  g.drawImage(SKY, cam[0] - 1300 - (cam[0] - 1500) * 0.25, 230 + (cam[1] - 1150) * 0.15, 2600, 440);
  g.drawImage(BR, X0, 580, X1 - X0, 800);
  for (const w of UPPER) upperWindow(g, w, w.lit);
  T.WINS.forEach((w, i) => room(g, t, w, i));
  ownRoom(g, t);
  for (const r of [...T.WINS.map(w => w.r), T.OWN.r]) { g.fillStyle = '#2b2522'; g.fillRect(r[0] - 16, r[1] + r[3] + 4, r[2] + 32, 12); }
  ground(g, X0, X1);
}
function room(g, t, w, i) {
  const [x, y, ww, h] = w.r, lv = winLv(w, t);
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, rgba(w.col.map(v => lerp(v, 1, 0.45)))); gr.addColorStop(1, rgba(w.col.map(v => v * 0.45)));
  g.fillStyle = gr; g.fillRect(x, y, ww, h);
  if (w.id === 'party') { g.fillStyle = '#ddd'; g.beginPath(); g.arc(x + 170, y + 40, 14, 0, TAU); g.fill(); g.strokeStyle = '#888'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 170, y); g.lineTo(x + 170, y + 26); g.stroke(); }
  if (w.id === 'trophy') { g.fillStyle = 'rgba(80,40,10,0.5)'; g.fillRect(x + 20, y + 60, 90, 60); g.fillStyle = 'rgba(255,240,200,0.6)'; g.fillRect(x + 30, y + 70, 70, 40); }
  for (const p of T.GUESTS.filter(p => p.w === i)) {
    const s = { act: p.act, ph: p.ph || 0, x0: p.x }, pose = POSE[p.act](t + (p.ph || 0), s, t + (p.ph || 0));
    const J = joints(p.x, T.ROOM_FLOOR, 128, i === 0 ? (p.x > 480 ? -1 : 1) : -1, pose);
    figure(g, { J }, { pts: [] }, { noShadow: true, dark: '#140c18' });
    if (p.trophy) trophy(g, J.hF[0], J.hF[1] - 8);
  }
  if (w.id === 'money') for (let k = 0; k < 26; k++) { const fx = x + 20 + hash(k) * 300, fy = y + ((hash(k + 5) * 260 + t * (70 + hash(k + 2) * 60)) % 260), a = t * 3 + k;
    g.save(); g.translate(fx, fy); g.rotate(Math.sin(a) * 0.6); g.fillStyle = '#5ec27a'; g.fillRect(-9, -4.5, 18, 9); g.fillStyle = '#2f7a46'; g.fillRect(-3, -2.5, 6, 5); g.restore(); }
  g.fillStyle = `rgba(6,5,8,${0.9 * (1 - lv)})`; g.fillRect(x, y, ww, h);
  frameWin(g, w.r, [0.4, 0.2, 0.25]);
}
function trophy(g, x, y) {
  g.fillStyle = '#f2c14e'; g.beginPath(); g.moveTo(x - 12, y - 22); g.lineTo(x + 12, y - 22); g.lineTo(x + 7, y - 6); g.lineTo(x - 7, y - 6); g.fill();
  g.fillRect(x - 2.5, y - 6, 5, 8); g.fillRect(x - 8, y + 2, 16, 4);
}
function frameWin(g, r, cur) {
  const [x, y, w, h] = r; g.fillStyle = rgba(cur); g.fillRect(x, y, 30, h); g.fillRect(x + w - 30, y, 30, h);
  g.fillStyle = '#17110f'; g.fillRect(x + w / 2 - 4, y, 8, h); glass(g, x, y, w, h);
}
function ownRoom(g, t) {
  const [x, y, w, h] = T.OWN.r, lv = ownLv(t), p = grow(t);
  g.fillStyle = '#4a3c30'; g.fillRect(x, y, w, h); g.fillStyle = '#2e241c'; g.fillRect(x, T.ROOM_FLOOR, w, y + h - T.ROOM_FLOOR);
  // things that arrive as the work goes on: books, plants, a chart that climbs
  g.fillStyle = '#2b1d14'; g.fillRect(x + 40, y + 70, 130, 7);
  for (let k = 0; k < Math.round(9 * p); k++) { g.fillStyle = ['#8a4b3a', '#3f6a8a', '#c9a24a', '#5b7a4a'][k % 4]; g.fillRect(x + 46 + k * 13, y + 40 + (k % 3) * 4, 10, 30 - (k % 3) * 4); }
  if (p > 0.15) { g.fillStyle = '#1f1712'; g.fillRect(x + 190, y + 26, 92, 62); g.fillStyle = '#e8dfcf'; g.fillRect(x + 195, y + 31, 82, 52);
    for (let k = 0; k < 5; k++) { const bh = 8 + 36 * clamp(p * 1.3 - k * 0.12) * (k + 1) / 5; g.fillStyle = GOLD; g.fillRect(x + 202 + k * 15, y + 78 - bh, 10, bh); } }
  for (let k = 0; k < Math.round(3 * p); k++) { const px = x + 60 + k * 30, py = T.ROOM_FLOOR; g.fillStyle = '#6b3e26'; g.fillRect(px - 8, py - 18, 16, 18); g.fillStyle = '#3f7a3a';
    for (let l = 0; l < 5; l++) { g.beginPath(); g.ellipse(px + (l - 2) * 5, py - 26 - (l % 2) * 8, 6, 11, (l - 2) * 0.4, 0, TAU); g.fill(); } }
  // desk, chair, lamp
  const D = T.DESK; g.fillStyle = '#3b2a1e'; g.fillRect(D.x0, D.top, D.x1 - D.x0, 8); g.fillRect(D.x0 + 6, D.top + 8, 6, T.ROOM_FLOOR - D.top - 8); g.fillRect(D.x1 - 12, D.top + 8, 6, T.ROOM_FLOOR - D.top - 8);
  g.fillStyle = '#2a1c13'; g.fillRect(2578, 1290, 44, 7); g.fillRect(2582, 1297, 5, 25); g.fillRect(2613, 1297, 5, 25); g.fillRect(2578, 1240, 6, 55);
  g.strokeStyle = '#1a1412'; g.lineWidth = 4; g.beginPath(); g.moveTo(T.LAMP[0] + 14, D.top); g.lineTo(T.LAMP[0] + 14, T.LAMP[1] + 18); g.lineTo(T.LAMP[0], T.LAMP[1]); g.stroke();
  g.fillStyle = '#1a1412'; g.beginPath(); g.moveTo(T.LAMP[0] - 16, T.LAMP[1] + 12); g.lineTo(T.LAMP[0] + 6, T.LAMP[1] - 6); g.lineTo(T.LAMP[0] + 10, T.LAMP[1] + 2); g.lineTo(T.LAMP[0] - 8, T.LAMP[1] + 18); g.fill();
  if (t >= T.PHONE_DOWN) { g.fillStyle = '#0c0c10'; g.fillRect(2660, D.top - 3, 22, 3); }
  if (lv > 0) { g.fillStyle = '#efe6d2'; g.fillRect(2690, D.top - 2, 34, 2); }
  const me = charAt(T.ME, t); if (me) figure(g, me, { pts: [] }, { noShadow: true });
  g.fillStyle = `rgba(4,4,8,${(t >= 18.6 && t < T.LAMP_ON ? 0.5 : 0.86) * (1 - Math.min(1, lv * 1.6))})`; g.fillRect(x, y, w, h);
  frameWin(g, T.OWN.r, [0.3, 0.24, 0.2]);
}

// ---------- lights ----------
function lights(t, you, me) {
  const pts = [], rects = [];
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 600, c: [0.55, 0.55, 0.62], I: 1 });
  for (const x of T.STREET_LAMPS) pts.push({ x, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.55 });
  for (const w of UPPER) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  T.WINS.forEach((w, i) => { const lv = winLv(w, t), pulse = w.id === 'party' ? 0.8 + 0.2 * Math.sin(t * 9) : 1; if (lv <= 0) return;
    rects.push({ x0: w.r[0], y0: w.r[1], x1: w.r[0] + w.r[2], y1: w.r[1] + w.r[3], c: w.col, I: 0.6 * lv });
    pts.push({ x: w.r[0] + 170, y: 1240, r: 420, c: w.col, I: 0.55 * lv * pulse }); });
  const lv = ownLv(t); if (lv > 0) { const r = T.OWN.r; rects.push({ x0: r[0], y0: r[1], x1: r[0] + r[2], y1: r[1] + r[3], c: [1, 0.78, 0.45], I: 0.6 * lv }); pts.push({ x: 2600, y: 1240, r: 360 + 260 * grow(t), c: [1, 0.76, 0.42], I: 0.7 * lv }); }
  if (you && you.s.pose && you.s.pose.faF === 100) pts.push({ x: you.J.hF[0], y: you.J.hF[1], r: 140, c: [0.55, 0.72, 1], I: 0.75 });
  if (me && t < T.PHONE_DOWN) pts.push({ x: me.J.hF[0], y: me.J.hF[1] - 10, r: 230, c: [0.55, 0.72, 1], I: 1.3 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], you = charAt(T.YOU, t), me = charAt(T.ME, t), L = lights(t, you, me);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.27, 0.28, 0.42],
    world: g2 => world(g2, t, cam),
    items: [{ y: 1, d: g2 => { if (you) figure(g2, you, L); } }, ...T.STREET_LAMPS.map(x => ({ y: 2, d: g2 => lampPole(g2, x) }))],
    emissive: g2 => {
      for (const x of T.STREET_LAMPS) { lampE(g2, x, 1); reflection(g2, x, 1, [1, 0.8, 0.55], 26, t); }
      T.WINS.forEach(w => { const lv = winLv(w, t); if (lv > 0) { glow(g2, w.r[0] + 170, w.r[1] + 125, 240, w.col, 0.22 * lv); reflection(g2, w.r[0] + 170, 0.5 * lv, w.col, 150, t); }
        if (w.id === 'party' && lv > 0) for (let k = 0; k < 8; k++) { const a = t * 1.5 + k * 0.8; glow(g2, w.r[0] + 170 + Math.cos(a) * 140, w.r[1] + 125 + Math.sin(a * 1.3) * 90, 18, [1, 1, 1], 0.5 * lv); } });
      const lv = ownLv(t); if (lv > 0) { glow(g2, T.LAMP[0] - 4, T.LAMP[1] + 14, 70, [1, 0.85, 0.55], 0.8 * lv); glow(g2, 2600, 1205, 260, [1, 0.75, 0.4], 0.28 * lv); reflection(g2, 2600, lv, [1, 0.75, 0.45], 150, t); }
      if (you && you.s.pose && you.s.pose.faF === 100) glow(g2, you.J.hF[0], you.J.hF[1], 22, [0.6, 0.78, 1], 0.7);
      if (me && t < T.PHONE_DOWN) glow(g2, me.J.hF[0], me.J.hF[1], 40, [0.6, 0.78, 1], 0.6);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, me),
  });
}

// ---------- text ----------
function likePill(g, x, y, label, t0, t, z, a = 1, grey = false) {
  if (t < t0 || a <= 0) return; const u = clamp((t - t0) / 0.3), s = (1.05 + 0.3 * Math.min(z, 2)) * (0.6 + 0.4 * eob(u));
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = ss(0, 0.4, u) * a; g.font = '800 34px IN';
  const w = g.measureText(label).width + 78; shadowText(g, true); g.shadowBlur = 14; g.fillStyle = grey ? '#6d6a70' : '#f4f1ea'; rr(g, -w / 2, -29, w, 58, 29); g.fill(); shadowText(g, false);
  g.fillStyle = grey ? '#2a282c' : '#ff3b5c'; g.font = '800 34px IN'; g.textAlign = 'left'; g.fillText('♥', -w / 2 + 20, 12); g.fillStyle = grey ? '#2a282c' : '#121014'; g.fillText(label, -w / 2 + 58, 12); g.restore();
}
function thought(g, hx, hy, txt, t0, t1, t, z) {     // thought bubble up-left of the head, three small dots trailing to it
  if (t < t0 || t > t1) return; const u = clamp((t - t0) / 0.3), a = ss(0, 0.25, t - t0) * (1 - ss(t1 - 0.3, t1, t)), s = (0.9 + 0.2 * Math.min(z, 2.5)) * (0.7 + 0.3 * eob(u));
  g.save(); g.globalAlpha = a; shadowText(g, true); g.shadowBlur = 16; g.fillStyle = '#f4f1ea';
  [[0, 0, 7], [14, -26, 11]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(hx + 10 + dx * s, hy - 10 + dy * s, r * s, 0, TAU); g.fill(); });
  g.font = '800 38px IN'; const w = g.measureText(txt).width + 60, cx = clamp(hx + 60 * s, w * s / 2 + 40, 1040 - w * s / 2);   // keep the bubble on screen
  g.translate(cx, hy - 110 * s); g.scale(s, s); rr(g, -w / 2, -36, w, 72, 36); g.fill(); shadowText(g, false); g.fillStyle = '#121014'; g.textAlign = 'center'; g.fillText(txt, 0, 13); g.restore();
}
function ui(g, t, cam, me) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id;
  if (me && id === 'inside') { const [x, y] = tagPos(me.J, cam); thought(g, x, y, 'I NEED TO LOCK IN.', T.LOCK_IN[0], T.LOCK_IN[1], t, z); }
  if (id === 'gain') T.GAINS.forEach(([t0, label], i) => { const [x, y] = toScreen(cam, T.OWN.r[0] + 170, T.OWN.r[1] - 44 - (2 - i) * 64); g.save(); g.translate(x, y); g.scale(1.5, 1.5); tag(g, 0, 0, label, t0, t, z, i === 2); g.restore(); });
  block(g, t, 0.3, 4.5, [[['THEIR ', WHITE], ['HIGHLIGHTS.', GOLD]]], 330, 96, 0);
  T.WINS.forEach((w, i) => { const [x, y] = toScreen(cam, w.r[0] + 170, w.r[1] - 46); likePill(g, x, y, fmt(likes(w, t)), [0.5, 0.9, 1.3][i], t, z, 1 - ss(w.off, w.off + 0.6, t)); });
  { const [x, y] = toScreen(cam, T.OWN.r[0] + 170, T.OWN.r[1] - 46); likePill(g, x, y, '0', 0.5, t, z, 1 - ss(T.PHONE_DOWN, T.PHONE_DOWN + 0.6, t), true); }
  block(g, t, 17.05, 19.6, [[['YOUR ', WHITE], ['REAL LIFE.', GOLD]]], 330, 96, 0);
  dayCounter(g, t, T.GROW[0], 30.4, 'DAY ', 1, 365, 30.95);
  closing(g, t, 39.4, [[['COMPARISON', WHITE]], [['STEALS YOUR', WHITE]], [['LIGHT.', GOLD]]]);
}
