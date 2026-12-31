// "The Regulars": a small barber shop at night. Left: the door, the shop window on the street (red 50% OFF neon) and a
// barber pole. Centre: one barber chair in front of a mirror under a pendant lamp. Right: a REGULARS board that fills with
// gold cards and a counter with a tip jar. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, bulbGlass, bulbE, neon, dust, sparks, block, tag, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, B = T.BOARD, X0 = -300, X1 = 1400, TOP = 560;
const WIN = { x: 205, y: 860, w: 230, h: 320 }, MIR = { x: 520, y: 960, w: 170, h: 190 }, POLE = { x: 470, y0: 950, y1: 1170 };
const CNT = { x0: 830, x1: 1060, y: 1320 }, JAR = { x: 1000, y: 1320 };
const RED = [1, 0.2, 0.25];
let SKY;
export function init() { initPost(); SKY = makeSkyline(700, 33); }

const neonLv = t => (t < T.HYPE ? 0 : t < T.QUIET ? ss(T.HYPE, T.HYPE + 0.3, t) * (0.85 + 0.15 * Math.sin(t * 40)) :
  t < T.UNPLUG ? (hash(Math.floor(t * 9)) > 0.25 ? 0.75 : 0.15) : 0);
const boardLv = t => clamp(T.cardsAt(t) / 12) * (0.6 + 0.4 * clamp(T.cardsAt(t) / T.FULL_N));
const jarFill = t => (t < T.CARD1 ? 0 : t < T.MONTAGE[0] ? 0.08 : t < T.FULL ? 0.08 + 0.82 * ss(T.MONTAGE[0], T.MONTAGE[1], t) : 0.9);
const cardPos = i => { const c = i % B.cols, r = Math.floor(i / B.cols); return [B.x0 + 16 + c * 34.5, B.y0 + 16 + r * 44.5]; };
const doorOpen = t => { let o = 0; for (const c of T.CUSTOMERS) { const st = charAt(c, t); if (st && st.J.x < 230) o = Math.max(o, 1 - clamp((st.J.x - 120) / 110)); } return o; };

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -600, X1 - X0, TOP + 600);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#2c2422'); bw.addColorStop(1, '#3a2e28'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  // checker wainscot
  g.fillStyle = '#2a2220'; g.fillRect(X0, 1250, X1 - X0, F - 1250);
  for (let x = X0, k = 0; x < X1; x += 40, k++) for (let y = 1256, j = 0; y < F - 34; y += 40, j++) if ((k + j) % 2) { g.fillStyle = 'rgba(235,225,205,0.10)'; g.fillRect(x, y, 40, 40); }
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 26, X1 - X0, 26); g.fillRect(X0, 1244, X1 - X0, 10);
  g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 34, X1 - X0, 34); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(X0, F - 34, X1 - X0, 4);
  // floor: worn tiles
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#3a2c24'); fl.addColorStop(1, '#100c0a'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 420; y += 22 + k * 6, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  for (let x = X0; x < X1; x += 90) { g.beginPath(); g.moveTo(x, F); g.lineTo(540 + (x - 540) * 1.8, F + 420); g.stroke(); }
  // door (swings in when someone passes)
  const o = doorOpen(t);
  g.fillStyle = '#120d0b'; g.fillRect(22, 1050, 160, F - 1050);
  g.fillStyle = `rgba(40,46,80,${0.4 + 0.6 * o})`; g.fillRect(32, 1060, 140, F - 1060);
  const dw = 140 * (1 - 0.7 * o); g.fillStyle = '#5a3a26'; g.fillRect(32, 1060, dw, F - 1060);
  g.fillStyle = '#20304a'; g.fillRect(32 + dw * 0.18, 1085, dw * 0.64, 120); glass(g, 32 + dw * 0.18, 1085, dw * 0.64, 120);
  g.fillStyle = '#d8b060'; g.beginPath(); g.arc(32 + dw - 16, 1270, 6, 0, TAU); g.fill();
  // bell over the door
  g.fillStyle = '#c89a40'; g.beginPath(); g.moveTo(180, 1050); g.lineTo(194, 1050); g.lineTo(198, 1070); g.lineTo(176, 1070); g.fill();
  // shop window with the street
  const w = WIN; g.fillStyle = '#17110f'; g.fillRect(w.x - 12, w.y - 12, w.w + 24, w.h + 24);
  const sk = g.createLinearGradient(0, w.y, 0, w.y + w.h); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = sk; g.fillRect(w.x, w.y, w.w, w.h);
  g.save(); g.beginPath(); g.rect(w.x, w.y, w.w, w.h); g.clip(); g.drawImage(SKY, w.x - 240, w.y + w.h - 230, 700, 264);
  g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(w.x + 175, w.y + 150, 13, 0, TAU); g.fill(); g.fillStyle = '#26262c'; g.fillRect(w.x, w.y + w.h - 40, w.w, 40); g.restore();
  glass(g, w.x, w.y, w.w, w.h); g.fillStyle = '#2b2522'; g.fillRect(w.x - 18, w.y + w.h + 10, w.w + 36, 12);
  // neon frame + its cord down to the plug
  g.fillStyle = '#151214'; rr(g, w.x + 22, w.y + 22, w.w - 44, 70, 8); g.fill();
  const plugged = t < T.UNPLUG;
  g.strokeStyle = '#0e0c0c'; g.lineWidth = 4; g.beginPath(); g.moveTo(w.x + w.w - 20, w.y + 80); g.lineTo(w.x + w.w + 30, w.y + 120); g.lineTo(T.PLUG[0] - 10, 1300);
  if (plugged) g.lineTo(T.PLUG[0], T.PLUG[1] - 8); else g.quadraticCurveTo(T.PLUG[0] - 30, 1420, T.PLUG[0] - 50, 1425);
  g.stroke(); g.fillStyle = '#d8d0c0'; g.fillRect(T.PLUG[0] - 8, T.PLUG[1] - 14, 16, 20);
  // barber pole
  const p = POLE; g.fillStyle = '#c8c0b0'; rr(g, p.x - 18, p.y0 - 16, 36, 18, 6); g.fill(); rr(g, p.x - 18, p.y1 - 2, 36, 18, 6); g.fill();
  g.save(); g.beginPath(); g.rect(p.x - 13, p.y0, 26, p.y1 - p.y0); g.clip(); g.fillStyle = '#efe8dc'; g.fillRect(p.x - 13, p.y0, 26, p.y1 - p.y0);
  const sh = (t * 40) % 48;
  for (let y = p.y0 - 60; y < p.y1 + 60; y += 48) { g.fillStyle = '#c4302a'; g.beginPath(); g.moveTo(p.x - 13, y + sh); g.lineTo(p.x + 13, y + sh - 26); g.lineTo(p.x + 13, y + sh - 12); g.lineTo(p.x - 13, y + sh + 14); g.fill();
    g.fillStyle = '#2a4a9a'; g.beginPath(); g.moveTo(p.x - 13, y + sh + 24); g.lineTo(p.x + 13, y + sh - 2); g.lineTo(p.x + 13, y + sh + 6); g.lineTo(p.x - 13, y + sh + 32); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(p.x - 9, p.y0, 4, p.y1 - p.y0); g.restore();
  // mirror
  const m = MIR; g.fillStyle = '#6a4a2a'; rr(g, m.x - 12, m.y - 12, m.w + 24, m.h + 24, 14); g.fill();
  const mg = g.createLinearGradient(m.x, m.y, m.x + m.w, m.y + m.h); mg.addColorStop(0, '#3a4256'); mg.addColorStop(1, '#1a1e2a'); g.fillStyle = mg; rr(g, m.x, m.y, m.w, m.h, 8); g.fill();
  glass(g, m.x, m.y, m.w, m.h); g.fillStyle = '#4a3420'; g.fillRect(m.x - 20, m.y + m.h + 14, m.w + 40, 10);
  g.fillStyle = '#d8d0c0'; g.fillRect(m.x + 10, m.y + m.h + 2, 10, 12); g.fillStyle = '#3a6aa0'; g.fillRect(m.x + 30, m.y + m.h - 6, 14, 20);
  // pendant lamp over the chair
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(605, TOP); g.lineTo(605, 790); g.stroke();
  g.fillStyle = '#1c1816'; g.beginPath(); g.moveTo(572, 822); g.lineTo(638, 822); g.lineTo(620, 790); g.lineTo(590, 790); g.fill(); bulbGlass(g, 605, 830, 1);
  // board
  g.fillStyle = '#4a3020'; rr(g, B.x0 - 10, B.y0 - 10, B.x1 - B.x0 + 20, B.y1 - B.y0 + 20, 6); g.fill();
  g.fillStyle = '#8a6a48'; g.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k < 90; k++) g.fillRect(B.x0 + hash(k) * (B.x1 - B.x0 - 4), B.y0 + hash(k + 50) * (B.y1 - B.y0 - 4), 3, 3);
  g.fillStyle = '#1e1714'; rr(g, B.x0 + 40, B.y0 - 54, B.x1 - B.x0 - 80, 40, 6); g.fill();
  g.font = '800 26px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = T.cardsAt(t) ? '#f0c060' : '#8a8070'; g.fillText('REGULARS', (B.x0 + B.x1) / 2, B.y0 - 33);
  const n = T.cardsAt(t);
  for (let i = 0; i < n; i++) { const [x, y] = cardPos(i), u = clamp((t - T.CARD_T[i]) / 0.25), s = lerp(1.5, 1, eob(u));
    g.save(); g.translate(x + 13, y + 17); g.scale(s, s); g.globalAlpha = clamp(u * 2);
    g.fillStyle = '#f2d48a'; g.fillRect(-13, -17, 26, 34); g.fillStyle = 'rgba(90,60,20,0.6)'; g.fillRect(-8, -6, 16, 2.5); g.fillRect(-8, 0, 12, 2.5); g.fillRect(-8, 6, 14, 2.5);
    g.fillStyle = '#c4302a'; g.beginPath(); g.arc(0, -12, 3.2, 0, TAU); g.fill(); g.restore(); }
  // counter + jar
  g.fillStyle = '#5a3c26'; g.fillRect(CNT.x0, CNT.y, CNT.x1 - CNT.x0, F - CNT.y); g.fillStyle = '#7a5434'; g.fillRect(CNT.x0 - 8, CNT.y - 10, CNT.x1 - CNT.x0 + 16, 12);
  g.fillStyle = 'rgba(255,230,190,0.18)'; g.fillRect(CNT.x0 - 8, CNT.y - 10, CNT.x1 - CNT.x0 + 16, 3);
  g.fillStyle = '#3e2a1a'; g.fillRect(CNT.x0 + 20, CNT.y + 30, 80, 70); g.fillRect(CNT.x0 + 120, CNT.y + 30, 80, 70);
  jar(g, t);
  // barber chair
  chair(g);
}
function jar(g, t) {
  const x = JAR.x, y = JAR.y - 10, w = 46, h = 66, f = jarFill(t);
  if (f > 0) { const fh = h * f; g.fillStyle = '#e0a640'; g.fillRect(x - w / 2 + 4, y - fh, w - 8, fh); for (let k = 0; k < fh / 7; k++) { g.fillStyle = 'rgba(120,70,10,0.4)'; g.fillRect(x - w / 2 + 4, y - k * 7 - 2, w - 8, 1.5); } }
  g.strokeStyle = 'rgba(220,235,255,0.55)'; g.lineWidth = 3; rr(g, x - w / 2, y - h, w, h, 8); g.stroke();
  g.fillStyle = '#6a5a4a'; g.fillRect(x - w / 2 + 4, y - h - 8, w - 8, 9);
}
function chair(g) {
  const x = T.CHAIR_X, sy = F - 0.27 * T.H + 4;
  g.fillStyle = '#9a9a9e'; g.beginPath(); g.ellipse(x, F - 8, 60, 10, 0, 0, TAU); g.fill(); g.fillRect(x - 9, sy + 30, 18, F - sy - 36);
  g.fillStyle = '#5a1e1c'; rr(g, x - 66, sy, 104, 26, 8); g.fill(); g.fillStyle = 'rgba(255,200,180,0.2)'; g.fillRect(x - 60, sy + 2, 92, 3);
  g.fillStyle = '#4a1816'; rr(g, x + 22, sy - 150, 30, 168, 10); g.fill(); rr(g, x + 18, sy - 186, 36, 30, 8); g.fill();
  g.fillStyle = '#9a9a9e'; g.fillRect(x - 66, sy - 34, 70, 7); g.fillRect(x - 6, sy - 34, 6, 36);
  g.fillStyle = '#9a9a9e'; g.fillRect(x - 96, F - 70, 6, 42); g.fillRect(x - 108, F - 34, 30, 6);
}
function cape(g, st) {
  const J = st.J; if (!J || !J.neck) return;
  g.fillStyle = '#e8e4dc'; g.beginPath(); g.moveTo(J.neck[0] - 18, J.neck[1] + 4); g.lineTo(J.neck[0] + 18, J.neck[1] + 4);
  g.lineTo(J.hip[0] + 26, J.hip[1] + 40); g.lineTo(J.hip[0] - 86, J.hip[1] + 46); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(J.hip[0] - 80, J.hip[1] + 38, 100, 6);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], nl = neonLv(t), bl = boardLv(t);
  pts.push({ x: 605, y: 900, r: 640, c: [1, 0.78, 0.52], I: 0.55 });
  pts.push({ x: 320, y: 1000, r: 320, c: [0.55, 0.6, 1], I: 0.2 });
  if (nl > 0) pts.push({ x: WIN.x + WIN.w / 2, y: WIN.y + 60, r: 560, c: RED, I: 0.55 * nl });
  if (bl > 0) pts.push({ x: (B.x0 + B.x1) / 2, y: (B.y0 + B.y1) / 2, r: 300 + 260 * bl, c: [1, 0.76, 0.42], I: 0.55 * bl });
  pts.push({ x: 920, y: 1100, r: 320, c: [1, 0.78, 0.5], I: 0.22 });
  if (jarFill(t) > 0) pts.push({ x: JAR.x, y: JAR.y - 40, r: 240, c: [1, 0.76, 0.4], I: 0.5 * jarFill(t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t);
  const custs = T.CUSTOMERS.map(c => charAt(c, t)).filter(Boolean);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.4, 0.37, 0.5],
    world: g2 => world(g2, t),
    items: [
      ...custs.map((c, k) => ({ y: 1438 + k * 0.01, d: g2 => { figure(g2, c, L); if (c.s.chair) cape(g2, c); } })),
      { y: 1440, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
    ],
    emissive: g2 => {
      bulbE(g2, 605, 830, 0.8, 1);
      const nl = neonLv(t); if (nl > 0) { neon(g2, '50% OFF', WIN.x + WIN.w / 2, WIN.y + 58, 44, RED, nl); glow(g2, WIN.x + WIN.w / 2, WIN.y + 58, 200, RED, 0.25 * nl); }
      if (t >= T.UNPLUG && t < T.UNPLUG + 0.6) sparks(g2, T.PLUG[0], T.PLUG[1] - 6, T.UNPLUG, t, [1, 0.5, 0.4], 12, 0.6);
      const bl = boardLv(t); if (bl > 0) glow(g2, (B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, 260, [1, 0.75, 0.4], 0.35 * bl);
      T.CARD_T.forEach((c, i) => { if (t >= c && t < c + 0.8) { const [x, y] = cardPos(i), big = i < 3;
        sparks(g2, x + 13, y + 17, c, t, [1, 0.85, 0.5], big ? 22 : 6, big ? 0.9 : 0.5); if (big) glow(g2, x + 13, y + 17, i ? 220 : 380, [1, 0.76, 0.4], 0.8 * (1 - (t - c) / 0.8)); } });
      if (st && st.s.act === 'paint' && t > T.PIN0) { const J = st.J; for (let k = 0; k < 3; k++) { const ph = (t * 1.3 + k / 3) % 1; glow(g2, J.hc[0] - 70 + k * 12, J.hc[1] + 30 - ph * 60, 16, [1, 0.8, 0.45], 0.7 * Math.sin(ph * Math.PI)); } }
      const f = jarFill(t); if (f > 0) glow(g2, JAR.x, JAR.y - 40, 110, [1, 0.78, 0.4], 0.5 * f);
      if (t >= T.FULL && t < T.FULL + 1.2) { glow(g2, (B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2, 420, [1, 0.78, 0.4], 0.7 * (1 - (t - T.FULL) / 1.2)); sparks(g2, (B.x0 + B.x1) / 2, B.y0 + 40, T.FULL, t, [1, 0.85, 0.5], 26, 1.2); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, custs),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y = 300, size = 96) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  block(g, t, 0.3, T.HYPE - 0.05, [[['HIS NEW ', WHITE], ['SHOP.', GOLD]]], 330, 96, 0);
  wtag(T.CHAIR_X - 10, 1080, 'CUTS $40', 0.9, false, T.HYPE);
  if (id === 'shop' && t >= T.HYPE) {
    block(g, t, T.HYPE, T.QUIET - 0.05, [[['CHASE THE ', WHITE], ['CROWD.', GOLD]]], 300, 84, 0);
    const n = Math.round(lerp(1, 40, ss(T.RUSH[0], T.RUSH[1], t)));
    if (t >= T.RUSH[0]) counter(g, t, [['CUSTOMERS ', WHITE], [String(n), GOLD]], T.RUSH[0], T.QUIET - 0.05, 420, 64);
    wtag(T.CHAIR_X - 10, 1080, 'RUSHED CUTS', T.RUSH[0] + 0.8, false, T.QUIET);
    wtag(WIN.x + WIN.w / 2, WIN.y - 40, 'HALF PRICE: $20', T.HYPE + 0.4, false, T.QUIET);
    wtag(940, CNT.y - 120, '$800 ONCE', T.RUSH[1] - 0.6, false, T.QUIET);
  }
  if (id === 'quiet') {
    counter(g, t, [['WEEK ', WHITE], ['2', GOLD]], T.QUIET, 12.0, 300, 96);
    block(g, t, T.QUIET + 0.4, 12.0, [[['NONE CAME ', WHITE], ['BACK.', GOLD]]], 420, 76, 0);
    wtag(T.DOOR_X, 1010, '0 RETURNS', T.QUIET + 1.0, false);
  }
  if (id === 'build' || id === 'care' || id === 'build2') {
    block(g, t, 12.05, T.A_IN + 0.4, [[['ONE ', WHITE], ['CLIENT', GOLD], [' AT A TIME.', WHITE]]], 330, 68, 0);
    wtag(T.CHAIR_X - 20, 1090, 'TAKES HIS TIME', T.A_SIT + 0.6, true, T.A_UP);
    block(g, t, T.A_SIT + 0.2, T.LATER - 0.05, [[['DO IT ', WHITE], ['WELL.', GOLD]]], 330, 84, 0);
    wtag(860, B.y0 - 100, 'NEXT: 4 WEEKS', T.CARD1 + 0.15, true, T.LATER);
    block(g, t, T.LATER, T.MONTAGE[0] - 0.05, [[['4 WEEKS ', WHITE], ['LATER.', GOLD]]], 300, 84, 0);
    { const a = T.CUSTOMERS[7], fr = T.CUSTOMERS[8], sa = charAt(a, t), sf = charAt(fr, t);
      if (sa && t < T.MONTAGE[0]) wtag(sa.J.hc[0], sa.J.hc[1] - 110, 'HE CAME BACK', T.LATER + 0.5, true);
      if (sf && t < T.MONTAGE[0]) wtag(sf.J.hc[0], sf.J.hc[1] - 60, '+ A FRIEND', T.LATER + 1.4, true); }
    if (t >= T.MONTAGE[0]) {
      counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.MONTAGE[0], T.FULL - 0.05, 300, 96);
      counter(g, t, [['REGULARS ', WHITE], [String(T.regularsAt(t)), GOLD]], T.MONTAGE[0] + 0.1, T.FULL - 0.05, 410, 64);
      wtag(JAR.x - 40, JAR.y - 130, T.money(T.regularsAt(t) * T.PRICE) + '/MO', T.MONTAGE[0] + 0.4, true, T.FULL);
    }
  }
  if (id === 'board' && t < T.END - 0.1) {
    block(g, t, T.FULL + 0.1, T.END - 0.05, [[['THEY KEEP ', WHITE], ['COMING BACK.', GOLD]]], 330, 72, 0);
    wtag((B.x0 + B.x1) / 2, B.y0 - 110, '56 REGULARS', T.FULL + 0.4, true);
    wtag(900, CNT.y + 70, '$2,240 EVERY MONTH', T.FULL + 0.9, true);
  }
  closing(g, t, T.END, [[['HYPE BRINGS THEM ', WHITE], ['ONCE.', GOLD]], [['CARE BRINGS THEM ', WHITE], ['BACK.', GOLD]]], 300, 70, 96);
}
