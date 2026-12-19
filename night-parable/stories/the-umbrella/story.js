// "The Umbrella": one night street with an umbrella shop. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, reflection, dust, neon, shadowText, block, tag, tagPos, dayCounter, closing } from '../../lib/night.js';

const X0 = -500, X1 = 1900;
const BACKWIN = [{ x: 40, y: 860, w: 110, h: 150, lit: 1 }, { x: 520, y: 840, w: 110, h: 150, lit: 0 }, { x: 860, y: 860, w: 110, h: 150, lit: 1 }, { x: 1240, y: 850, w: 110, h: 150, lit: 0 }, { x: 1560, y: 860, w: 110, h: 150, lit: 1 }];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1080, top: 760, h: 16, s: 30, l: 20 }, { x0: 1090, x1: X1 - X0, top: 700, h: 24, s: 22, l: 18 }], { y0: 680, S: 1.5, seed: 31 });
  SKY = makeSkyline(2400, 64);
}
const storm = t => ss(T.STORM - 0.2, T.STORM + 1.2, t);
const flash = t => T.LIGHTNING.reduce((m, l) => Math.max(m, t >= l && t < l + 0.5 ? (t - l < 0.06 ? 1 : t - l < 0.12 ? 0.3 : t - l < 0.18 ? 0.8 : Math.exp(-(t - l - 0.18) * 9)) : 0), 0);
const openU = t => eob(clamp((t - T.OPEN) / 0.45));
const hasUmb = t => t >= T.BUY;

// ---------- umbrella ----------
function closedUmb(g, x, y, H) {      // hangs from the hand, tip on the ground
  const L = T.FEET - y - 2;
  g.strokeStyle = '#2a2014'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(x + 7, y + 2, 7, Math.PI, 0, true); g.stroke();                     // hook handle
  g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + L); g.stroke();
  g.fillStyle = '#b07a2a'; g.beginPath(); g.moveTo(x, y + L * 0.22); g.quadraticCurveTo(x + 11, y + L * 0.6, x + 2, y + L - 6); g.lineTo(x - 2, y + L - 6); g.quadraticCurveTo(x - 11, y + L * 0.6, x, y + L * 0.22); g.fill();
  g.fillStyle = 'rgba(255,230,170,0.35)'; g.fillRect(x - 3, y + L * 0.35, 2, L * 0.4);
  g.fillStyle = '#3a2a16'; g.fillRect(x - 6, y + L * 0.5, 12, 4);
}
function canopy(J, u) {               // open umbrella geometry: shaft from hand up, dome on top
  const x = J.hF[0], y = J.hF[1], top = y - J.H * 0.62, w = lerp(18, J.H * 0.62, u), h = lerp(J.H * 0.42, J.H * 0.2, u);
  return { x, y, top, w, h };
}
function openUmb(g, J, u) {
  const c = canopy(J, u);
  g.strokeStyle = '#2a2014'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(c.x, c.y + 14); g.lineTo(c.x, c.top - 8); g.stroke();
  g.beginPath(); g.arc(c.x - 7, c.y + 14, 7, 0, Math.PI); g.stroke();
  const base = c.top + c.h;
  g.fillStyle = '#c98d2e'; g.beginPath(); g.moveTo(c.x - c.w, base);
  g.quadraticCurveTo(c.x - c.w * 0.95, c.top - c.h * 0.1, c.x, c.top - 6); g.quadraticCurveTo(c.x + c.w * 0.95, c.top - c.h * 0.1, c.x + c.w, base);
  for (let k = 4; k > 0; k--) { const xa = c.x - c.w + (k / 4) * 2 * c.w, xb = xa - c.w / 2; g.quadraticCurveTo((xa + xb) / 2, base - c.h * 0.22, xb, base); }
  g.fill();
  g.strokeStyle = 'rgba(80,45,10,0.7)'; g.lineWidth = 2;
  for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(c.x, c.top - 6); g.quadraticCurveTo(c.x + k * c.w * 0.8, c.top + c.h * 0.2, c.x + k * c.w, base - c.h * 0.08); g.stroke(); }
  g.fillStyle = 'rgba(255,235,180,0.25)'; g.beginPath(); g.ellipse(c.x - c.w * 0.4, c.top + c.h * 0.25, c.w * 0.25, c.h * 0.22, -0.5, 0, TAU); g.fill();
}
function umbrellaFor(g, st, t) {
  if (!hasUmb(t)) return;
  if (t >= T.OPEN) openUmb(g, st.J, openU(t)); else closedUmb(g, st.J.hF[0], st.J.hF[1], st.J.H);
}
function bag(g, J, label) {          // shopping bag in the back hand
  const x = J.hB[0], y = J.hB[1];
  g.strokeStyle = '#d8d2c6'; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 8, 8, Math.PI, 0); g.stroke();
  g.fillStyle = '#e9e3d6'; g.fillRect(x - 17, y + 8, 34, 40); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x - 17, y + 40, 34, 8);
  g.fillStyle = '#b8473f'; g.fillRect(x - 10, y + 20, 20, 8);
}

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1180, 300]);
  const s = storm(t);
  if (s > 0) { g.fillStyle = `rgba(14,16,30,${0.75 * s})`; g.fillRect(X0, -1200, X1 - X0, 1900);
    for (let k = 0; k < 14; k++) { const x = X0 + k * 190 + hash(k) * 80, y = 300 + hash(k + 5) * 260, r = 160 + hash(k + 9) * 120;
      g.fillStyle = `rgba(30,32,48,${0.9 * s})`; g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, 0, TAU); g.fill(); } }
  g.drawImage(SKY, cam[0] - 1200 - (cam[0] - 700) * 0.3, 340 + (cam[1] - 1180) * 0.15, 2400, 440);
  if (s > 0) { g.fillStyle = `rgba(10,12,22,${0.5 * s})`; g.fillRect(X0, 340 + (cam[1] - 1180) * 0.15, X1 - X0, 440); }
  g.drawImage(BR, X0, 680, X1 - X0, 700);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  shop(g, t);
  ground(g, X0, X1);
  if (s > 0) { g.fillStyle = `rgba(150,170,220,${0.06 * s})`; g.fillRect(X0, 1360, X1 - X0, 130); }   // wet sidewalk sheen
}
function shop(g, t) {
  const [a, b] = T.SHOP;
  g.fillStyle = '#1c1512'; g.fillRect(a - 30, 1088, b - a + 60, 276);
  g.fillStyle = '#6a3b25'; g.beginPath(); g.moveTo(a - 44, 1128); g.lineTo(b + 44, 1128); g.lineTo(b + 30, 1100); g.lineTo(a - 30, 1100); g.fill();   // awning
  for (let x = a - 40, k = 0; x < b + 40; x += 34, k++) { g.fillStyle = k % 2 ? '#e7d9bf' : '#8c3b2a'; g.fillRect(x, 1128, 34, 18); }
  const gr = g.createLinearGradient(0, 1160, 0, 1340); gr.addColorStop(0, '#f2c27f'); gr.addColorStop(1, '#b8743f'); g.fillStyle = gr; g.fillRect(a, 1160, b - a, 180);
  // display: a rack of closed umbrellas and one open on show
  g.fillStyle = '#5a3a22'; g.fillRect(a + 14, 1328, b - a - 28, 8);
  const cols = ['#8c3b2a', '#2f4f6f', '#b07a2a', '#3b5d3a', '#6b3a5a', '#b07a2a'];
  for (let k = 0; k < 6; k++) { if (k === 4 && hasUmb(t)) continue; const x = a + 160 + k * 22; g.fillStyle = cols[k];
    g.beginPath(); g.moveTo(x, 1250); g.quadraticCurveTo(x + 9, 1290, x + 2, 1326); g.lineTo(x - 2, 1326); g.quadraticCurveTo(x - 9, 1290, x, 1250); g.fill();
    g.strokeStyle = '#2a2014'; g.lineWidth = 3; g.beginPath(); g.arc(x + 6, 1250, 6, Math.PI, 0, true); g.stroke(); }
  g.fillStyle = '#2f4f6f'; g.beginPath(); g.moveTo(a + 30, 1250); g.quadraticCurveTo(a + 85, 1180, a + 140, 1250); g.fill();
  g.strokeStyle = '#2a2014'; g.lineWidth = 3; g.beginPath(); g.moveTo(a + 85, 1205); g.lineTo(a + 85, 1320); g.stroke();
  glass(g, a, 1160, b - a, 180);
  g.fillStyle = '#120e0c'; g.fillRect(b + 6, 1170, 22, 190);
}

// ---------- lights ----------
function lights(t, hero) {
  const pts = [], rects = [], s = storm(t);
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 700, c: [0.55, 0.55, 0.62], I: 1 - 0.5 * s });
  for (const x of T.LAMPS) pts.push({ x, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.62 - 0.12 * s });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  pts.push({ x: 325, y: 1250, r: 380, c: [1, 0.78, 0.5], I: 0.55 });
  if (s > 0) for (const x of T.PALS) pts.push({ x, y: 1380, r: 260, c: [0.5, 0.62, 1], I: 0.35 * s });
  const u = t >= T.OPEN ? ss(T.OPEN, T.OPEN + 0.6, t) : 0;
  if (u > 0) { const c = canopy(hero.J, openU(t)); pts.push({ x: c.x, y: c.top + 60, r: 520, c: [1, 0.74, 0.4], I: 0.75 * u }); }
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], hero = charAt(T.HERO, t), pals = [T.PAL_A, T.PAL_B].map(p => ({ st: charAt(p, t), p }));
  const L = lights(t, hero), f = flash(t), s = storm(t), base = [lerp(0.28, 0.17, s), lerp(0.28, 0.18, s), lerp(0.42, 0.3, s)];
  frame(g, t, T.FPS, {
    cam, L, amb: base.map((v, i) => Math.min(1.2, v + f * [0.5, 0.55, 0.7][i])),
    world: g2 => world(g2, t, cam),
    items: [...pals.map(({ st, p }) => ({ y: 1, d: g2 => { figure(g2, st, L); if (t >= 13.5 && t < T.STORM + 0.9) bag(g2, st.J, p.bag); } })),
      { y: 2, d: g2 => { figure(g2, hero, L, { cap: true }); umbrellaFor(g2, hero, t); } }, ...T.LAMPS.map(x => ({ y: 3, d: g2 => lampPole(g2, x) }))],
    emissive: g2 => {
      for (const x of T.LAMPS) { lampE(g2, x, 1 - 0.2 * s); reflection(g2, x, 1, [1, 0.8, 0.55], 26 + 30 * s, t); }
      neon(g2, 'UMBRELLAS', 325, 1066, 40, [1, 0.72, 0.35], 0.9, z);
      glow(g2, 325, 1250, 220, [1, 0.75, 0.45], 0.22); reflection(g2, 325, 0.5 + 0.4 * s, [1, 0.75, 0.45], 120, t);
      if (hasUmb(t) && t < T.OPEN && t < 8.6) glow(g2, hero.J.hF[0], hero.J.hF[1] + 40, 50, [1, 0.78, 0.4], 0.35);
      if (t >= T.OPEN) { const u = openU(t), c = canopy(hero.J, u), k = ss(T.OPEN, T.OPEN + 0.5, t);
        glow(g2, c.x, c.top + c.h * 0.6, 120 + 160 * u, [1, 0.74, 0.38], 0.45 * k); glow(g2, c.x, c.top + 10, 40, [1, 0.9, 0.65], 0.5 * k);
        reflection(g2, c.x, k, [1, 0.74, 0.4], 90, t); }
      if (f > 0.2 && t < T.STORM + 2) bolt(g2, t);
    },
    particles: g2 => {
      g2.setTransform(1, 0, 0, 1, 0, 0);
      if (s > 0) rain(g2, t, s, t >= T.OPEN ? canopy(hero.J, openU(t)) : null, cam);
      else { g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; }
      if (f > 0) { g2.fillStyle = `rgba(200,215,255,${0.22 * f})`; g2.fillRect(0, 0, 1080, 1920); }
    },
    ui: g2 => ui(g2, t, cam, hero, pals),
  });
}
function bolt(g, t) {
  const l = T.LIGHTNING.find(l => t >= l && t < l + 0.5); if (l == null) return; let x = 300 + hash(l) * 800, y = -100;
  g.strokeStyle = 'rgba(220,230,255,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y);
  for (let k = 1; k < 11; k++) { x += (hash(l * 10 + k) - 0.5) * 90; y += 52; g.lineTo(x, y); } g.stroke();
}
function rain(g, t, s, c, cam) {
  let sx0 = 1e9, sx1 = -1e9, sy = 0;
  if (c) { [sx0, sy] = toScreen(cam, c.x - c.w, c.top); [sx1] = toScreen(cam, c.x + c.w, c.top); }
  for (let i = 0; i < 320 * s; i++) { const sp = 1900 + hash(i) * 900, len = 36 + hash(i + 1) * 40, x0 = hash(i + 2) * 1300 - 110, y = ((hash(i + 3) * 2100 + sp * t) % 2100) - 100, x = x0 - y * 0.08;
    if (x > sx0 && x < sx1 && y + len > sy) continue;      // the umbrella keeps him dry
    g.strokeStyle = `rgba(185,205,255,${0.08 + hash(i + 4) * 0.16})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.08, y + len); g.stroke(); }
  if (c) for (let k = 0; k < 8; k++) { const u = (t * 3 + hash(k)) % 1, x = lerp(sx0, sx1, hash(k + 11)), y = sy + 10 - 22 * u;   // splashes on the canopy
    g.fillStyle = `rgba(200,215,255,${0.4 * (1 - u)})`; g.fillRect(x - 1.5, y, 3, 3); }
}

// ---------- text ----------
function bubble(g, hx, hy, txt, t0, t1, t, z, dy = 100) {
  if (t < t0 || t > t1) return; const u = clamp((t - t0) / 0.25), a = ss(0, 0.2, t - t0) * (1 - ss(t1 - 0.3, t1, t)), s = (0.95 + 0.1 * Math.min(z, 2)) * (0.7 + 0.3 * eob(u));
  g.save(); g.globalAlpha = a; g.font = '800 38px IN'; const w = g.measureText(txt).width + 60, h = 74, cx = clamp(hx, w * s / 2 + 70, 1010 - w * s / 2), cy = hy - dy * s;
  shadowText(g, true); g.shadowBlur = 18; g.fillStyle = '#f4f1ea';
  g.beginPath(); g.moveTo(hx - 10, cy + h * s / 2 - 4); g.lineTo(hx + 2, hy - 22); g.lineTo(hx + 14, cy + h * s / 2 - 4); g.fill();
  g.translate(cx, cy); g.scale(s, s); rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); shadowText(g, false); g.fillStyle = '#121014'; g.textAlign = 'center'; g.fillText(txt, 0, 13); g.restore();
}
function ui(g, t, cam, hero, pals) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id;
  block(g, t, 0.3, 4.2, [[['NOT A ', WHITE], ['CLOUD.', GOLD]]], 330, 96, 0);
  block(g, t, 4.5, 8.5, [[['HE BUYS AN', WHITE]], [['UMBRELLA.', GOLD]]], 300, 92, 104);
  dayCounter(g, t, 8.7, 17.6, 'DAY ', 1, 200, 18.1);
  block(g, t, T.STORM + 0.15, 22.9, [[['DAY 200.', WHITE]], [['THE ', WHITE], ['STORM.', GOLD]]], 300, 96, 106);
  if (hasUmb(t) && (id === 'buy' || id === 'bags')) { const [x, y] = toScreen(cam, hero.J.hF[0] + 8, hero.J.hF[1] + 30); tag(g, x - 75 * z, y, 'SAVINGS', id === 'buy' ? T.BUY + 0.5 : 13.8, t, z, true); }
  if (id === 'laugh') { const st = pals[0].st, [x, y] = tagPos(st.J, cam); bubble(g, x + 40, y - 10, "IT'S NOT EVEN RAINING", 10.5, 13.4, t, z); }
  if (id === 'bags') { const st = pals[1].st, [x, y] = tagPos(st.J, cam); tag(g, Math.min(x - 40, 900), y, 'SPENT IT ALL', 14.2, t, z); }
  if (id === 'storm' && t >= T.JOBLOST) { g.save(); g.translate(540, 520); g.scale(1.5, 1.5); tag(g, 0, 0, 'JOB LOST', T.JOBLOST, t, 1); g.restore(); }
  if (id === 'dry') { const c = canopy(hero.J, 1), [x, y] = toScreen(cam, c.x, c.top - 60); g.save(); g.translate(x, y); g.scale(1.3, 1.3); tag(g, 0, 0, '6 MONTHS SAVED', 23.4, t, 1, true); g.restore(); }
  if (id === 'pull') { const a = tagPos(pals[0].st.J, cam), b = tagPos(pals[1].st.J, cam); tag(g, b[0] + 70 * z, Math.min(a[1], b[1]) - 45 * z, 'NO SAVINGS', 28.9, t, z); }
  closing(g, t, 32.3, [[['BUY THE UMBRELLA', WHITE]], [['BEFORE THE', WHITE]], [['STORM.', GOLD]]]);
}
