// "Small Jobs First": a one-room workshop at night. Left: the door (job slips slide in under it). Middle: a workbench
// under a pendant lamp with a huge blueprint pinned above it. Right: an order rail where finished jobs hang stamped PAID,
// and the EARNED jar. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, reflection, bulbGlass, bulbE, dust, sparks, block, tag, tagPos, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -400, X1 = 1600, TOP = 720, D = T.DOOR, B = T.BENCH, P = T.PRINT;
const WIN = { x: 800, y: 760, w: 0, h: 0 };
let SKY;
export function init() { initPost(); SKY = makeSkyline(900, 31); }
const dull = t => 1 - ss(T.DROP - 0.1, T.DROP + 0.6, t);            // the room is cold and dull before the turn
const bigOn = t => ss(T.BIGUP - 0.1, T.BIGUP + 0.6, t);

// ---------- props ----------
function slip(g, x, y, s, gold, label, rot = 0) {                       // a small paper job slip
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = gold ? '#f3d38a' : '#e9e3d6'; g.fillRect(-16, -21, 32, 42);
  g.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = 0; k < 4; k++) g.fillRect(-10, -13 + k * 7, k === 3 ? 12 : 20, 2.5);
  if (gold) { g.strokeStyle = '#a8401c'; g.lineWidth = 2.4; g.strokeRect(-12, 7, 24, 11); g.fillStyle = '#a8401c'; g.font = '800 8px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PAID', 0, 12.8); }
  g.restore();
}
function bigEnvelope(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#f0c060'; g.fillRect(-40, -26, 80, 52); g.strokeStyle = '#8a6420'; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, -26); g.lineTo(0, 4); g.lineTo(40, -26); g.stroke();
  g.fillStyle = '#b8401c'; g.beginPath(); g.arc(0, 4, 7, 0, TAU); g.fill(); g.restore();
}
function chair(g, x, y, fixed) {                                        // small wooden chair on the bench, one leg loose until fixed
  g.fillStyle = '#9a6a3e'; g.fillRect(x - 40, y - 60, 80, 10);                 // seat
  g.fillRect(x + 30, y - 140, 10, 90); g.fillRect(x - 2, y - 140, 42, 10); g.fillRect(x - 2, y - 112, 42, 8);   // back
  g.fillRect(x + 28, y - 50, 9, 50); g.fillRect(x - 38, y - 50, 9, fixed ? 50 : 0);
  g.fillRect(x - 6, y - 50, 8, 50);
  if (!fixed) { g.save(); g.translate(x - 70, y - 5); g.rotate(1.45); g.fillRect(-4, -25, 9, 50); g.restore(); }
  g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(x - 40, y - 60, 80, 2);
}
function ball(g, x, y, r) { g.fillStyle = '#d8d2c4'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.2); g.lineTo(x + r * 0.1, y + r * 0.3); g.lineTo(x + r * 0.5, y - r * 0.4); g.stroke(); }
const BALLS = Array.from({ length: 14 }, (_, k) => ({ t: 3.9 + k * 0.38, x: 520 + (hash(k) - 0.5) * 300, r: 11 + hash(k + 9) * 6, row: Math.floor(k / 6) }));
function balls(g, t) {
  const a = 1 - ss(T.WORK - 0.2, T.WORK, t); if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  for (const b of BALLS) { if (t < b.t) continue; const u = clamp((t - b.t) / 0.4), y0 = B.y - 120, y1 = F - b.r - b.row * 8;
    ball(g, b.x, lerp(y0, y1, u * u), b.r); }
  g.restore();
}
function blueprint(g, t) {
  const on = bigOn(t);
  g.fillStyle = '#1a1412'; g.fillRect(P.x0 - 8, P.y0 - 8, P.x1 - P.x0 + 16, P.y1 - P.y0 + 16);
  g.fillStyle = on > 0 ? `rgb(${lerp(40, 90, on) | 0},${lerp(70, 70, on) | 0},${lerp(130, 40, on) | 0})` : '#284682'; g.fillRect(P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0);
  g.strokeStyle = on > 0 ? rgba([1, 0.85, 0.5], 0.5 + 0.5 * on) : 'rgba(200,225,255,0.65)'; g.lineWidth = 3;
  const cx = (P.x0 + P.x1) / 2, base = P.y1 - 40;                       // a big house with many windows
  g.strokeRect(cx - 150, base - 150, 300, 150);
  g.beginPath(); g.moveTo(cx - 175, base - 150); g.lineTo(cx, base - 230); g.lineTo(cx + 175, base - 150); g.stroke();
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) if (c !== 1 || r !== 1) g.strokeRect(cx - 125 + c * 66, base - 130 + r * 62, 40, 40);
  g.strokeRect(cx - 66 + 66 - 52, base - 66, 36, 66);
  g.lineWidth = 1.2; g.strokeStyle = on > 0 ? rgba([1, 0.85, 0.5], 0.4) : 'rgba(200,225,255,0.3)';
  for (let x = P.x0 + 20; x < P.x1; x += 40) { g.beginPath(); g.moveTo(x, P.y0 + 6); g.lineTo(x, P.y0 + 14); g.stroke(); }
  g.fillStyle = '#c83a2a'; for (const [x, y] of [[P.x0 + 10, P.y0 + 10], [P.x1 - 10, P.y0 + 10]]) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
}
function rail(g, t) {
  g.strokeStyle = '#1a1412'; g.lineWidth = 3;
  for (const y of T.RAIL.ys) { g.beginPath(); g.moveTo(T.RAIL.x0, y + 6); g.lineTo(T.RAIL.x1 - 14, y + 6); g.stroke(); g.fillStyle = '#2a2420'; g.fillRect(T.RAIL.x0 - 6, y, 8, 12); g.fillRect(T.RAIL.x1 - 20, y, 8, 12); }
  for (let k = 0; k < T.SLOTS; k++) {
    const [x, y] = T.slotPos(k), t0 = T.slotT(k); g.fillStyle = '#58504a'; g.fillRect(x - 4, y - 28, 8, 8);     // clip
    if (t >= t0 + 0.4) slip(g, x, y, 0.82, true);
  }
}
function flyingSlips(g, t) {                                           // finished slips fly from the bench to the rail
  for (let k = 0; k < T.SLOTS; k++) { const t0 = T.slotT(k), u = (t - t0) / 0.4; if (u < 0 || u >= 1) continue;
    const [x1, y1] = T.slotPos(k), x0 = 600, y0 = B.y - 40, e = ss(0, 1, u); slip(g, lerp(x0, x1, e), lerp(y0, y1, e) - 120 * 4 * u * (1 - u), 0.9, true, null, (1 - u) * 2); }
}
function floorSlips(g, t) {                                            // slips slide in under the door and pile up (ignored)
  const a = 1 - ss(T.WORK - 0.2, T.WORK, t);
  T.IGNORED.forEach(([t0], k) => { if (t < t0 - 0.3 || a <= 0) return; const u = clamp((t - t0 + 0.3) / 0.3), x = lerp(D.x1 - 10, 236 + k * 22, eob(u));
    g.save(); g.globalAlpha = a; g.translate(x, F - 3); g.scale(1, 0.32); slip(g, 0, 0, 1.2, false, null, 0.3 + k * 0.5); g.restore(); });
  if (t >= T.SLIP_T - 0.3 && t < T.PICK + 0.35) { const u = clamp((t - T.SLIP_T + 0.3) / 0.3), x = lerp(D.x1 - 10, 262, eob(u));
    g.save(); g.translate(x, F - 3); g.scale(1, 0.32); slip(g, 0, 0, 1.2, false, null, -0.2); g.restore(); }
  if (t >= T.BIG - 0.3 && t < T.BIGPICK + 0.35) { const u = clamp((t - T.BIG + 0.3) / 0.35), x = lerp(D.x1 - 10, 265, eob(u));
    g.save(); g.translate(x, F - 4); g.scale(1, 0.4); bigEnvelope(g, 0, 0, 1.1); g.restore(); }
}
function jar(g, t) {
  const [x, y] = T.JAR, w = 70, h = 96, f = Math.min(0.92, T.earnedAt(t) / 18000 * 0.85 + (T.earnedAt(t) > 0 ? 0.07 : 0));
  g.fillStyle = '#5a4030'; g.fillRect(x - 80, y, 160, 10); g.fillStyle = '#2a1e16'; g.fillRect(x - 68, y + 10, 8, 18); g.fillRect(x + 60, y + 10, 8, 18);
  g.fillStyle = 'rgba(200,220,230,0.12)'; rr(g, x - w / 2, y - h, w, h, 10); g.fill();
  if (f > 0) { g.fillStyle = '#e0a03a'; g.fillRect(x - w / 2 + 4, y - 4 - (h - 10) * f, w - 8, (h - 10) * f); }
  g.strokeStyle = 'rgba(220,235,245,0.5)'; g.lineWidth = 3; rr(g, x - w / 2, y - h, w, h, 10); g.stroke(); g.fillStyle = '#5a4a3a'; g.fillRect(x - w / 2 + 4, y - h - 8, w - 8, 9);
}
function hammer(g, J, t) { const [hx, hy] = J.hF, f = J.face, a = -0.9 + 0.7 * Math.sin(t * 13);
  g.save(); g.translate(hx, hy); g.rotate(f * a); g.fillStyle = '#7a5030'; g.fillRect(-3, -40, 6, 46); g.fillStyle = '#9aa0a8'; g.fillRect(-14, -48, 28, 12); g.restore(); }

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -900, X1 - X0, TOP + 900);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#2c2621'); bw.addColorStop(1, '#3b3129'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.fillStyle = 'rgba(255,225,190,0.03)'; for (let y = TOP + 20; y < F; y += 60) for (let x = X0 + ((y / 60) % 2) * 55; x < X1; x += 110) g.fillRect(x, y, 106, 56);
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 22, X1 - X0, 22); g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 26, X1 - X0, 26);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#3e3026'); fl.addColorStop(1, '#14100c'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 500; y += 22 + k * 7, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  // door
  g.fillStyle = '#1a1210'; g.fillRect(D.x0 - 12, D.y0 - 12, D.x1 - D.x0 + 24, F - D.y0 + 12);
  g.fillStyle = '#4a3020'; g.fillRect(D.x0, D.y0, D.x1 - D.x0, F - D.y0 - 8);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(D.x0 + 16, D.y0 + 20, D.x1 - D.x0 - 32, 110); g.strokeRect(D.x0 + 16, D.y0 + 160, D.x1 - D.x0 - 32, 120);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(D.x1 - 18, 1300, 6, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,200,130,0.5)'; g.fillRect(D.x0, F - 8, D.x1 - D.x0, 5);          // light under the door
  // small window above the rail
  const wx = 820, wy = 760, ww = 200, wh = 90; g.fillStyle = '#17110f'; g.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(SKY, wx - 300, wy + wh - 130, 900, 180); g.restore(); glass(g, wx, wy, ww, wh);
  blueprint(g, t);
  // bench
  g.fillStyle = '#6a4a30'; g.fillRect(B.x0, B.y, B.x1 - B.x0, 18); g.fillStyle = 'rgba(255,230,190,0.22)'; g.fillRect(B.x0, B.y, B.x1 - B.x0, 3);
  g.fillStyle = '#3a281a'; g.fillRect(B.x0 + 14, B.y + 18, 16, F - B.y - 18); g.fillRect(B.x1 - 30, B.y + 18, 16, F - B.y - 18); g.fillRect(B.x0 + 14, 1380, B.x1 - B.x0 - 28, 10);
  if (t < T.WORK) { g.fillStyle = '#d8d2c4'; g.save(); g.translate(640, B.y - 4); g.rotate(-0.08); g.fillRect(-40, -4, 80, 6); g.restore(); g.fillStyle = '#e8e2d4'; g.fillRect(360, B.y - 5, 60, 5); }
  if (t >= T.WORK && t < T.MONTHS[0]) chair(g, 600, B.y, t >= T.FIXED);
  if (t >= T.MONTHS[0] && t < T.BIG + 0.2) {                          // montage: a new small job on the bench every slot
    const k = Math.floor((t - T.MONTHS[0]) / 0.6) % 4; g.fillStyle = ['#9a6a3e', '#7a8a9a', '#a05a3a', '#6a7a4a'][k];
    if (k === 0) chair(g, 600, B.y, true); else if (k === 1) { g.fillRect(560, B.y - 70, 90, 70); g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(570, B.y - 60, 70, 8); }
    else if (k === 2) { g.fillRect(550, B.y - 30, 110, 30); g.fillRect(560, B.y - 80, 90, 14); g.fillRect(600, B.y - 66, 10, 36); }
    else { g.beginPath(); g.moveTo(560, B.y); g.lineTo(560, B.y - 60); g.lineTo(600, B.y - 90); g.lineTo(640, B.y - 60); g.lineTo(640, B.y); g.fill(); g.fillStyle = '#1a1412'; g.beginPath(); g.arc(600, B.y - 50, 10, 0, TAU); g.fill(); }
  }
  rail(g, t); jar(g, t);
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(T.LAMP_X, TOP); g.lineTo(T.LAMP_X, 790); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(T.LAMP_X - 40, 824); g.lineTo(T.LAMP_X + 40, 824); g.lineTo(T.LAMP_X + 20, 788); g.lineTo(T.LAMP_X - 20, 788); g.fill(); bulbGlass(g, T.LAMP_X, 830, 1);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], d = dull(t), on = bigOn(t), n = T.railCount(t);
  pts.push({ x: T.LAMP_X, y: 900, r: 700, c: [1, 0.78, 0.52], I: 0.75 - 0.2 * d });
  pts.push({ x: 560, y: 900, r: 900, c: [0.5, 0.58, 1], I: 0.1 + 0.22 * d });
  pts.push({ x: 135, y: F, r: 220, c: [1, 0.75, 0.45], I: 0.25 });
  if (n > 0) pts.push({ x: 925, y: 990, r: 380, c: [1, 0.76, 0.4], I: 0.2 + 0.4 * n / T.SLOTS });
  if (on > 0) pts.push({ x: 530, y: 1020, r: 700, c: [1, 0.78, 0.42], I: 0.5 * on });
  return { pts, rects: [] };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), d = dull(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.46, 0.34, d), lerp(0.42, 0.37, d), lerp(0.5, 0.56, d)],
    world: g2 => world(g2, t),
    items: [
      { y: 1, d: g2 => { floorSlips(g2, t); balls(g2, t); } },
      { y: 2, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 3, d: g2 => { if (!st) return; const [hx, hy] = st.J.hF;
        if (T.holdsSlip(t)) slip(g2, hx, hy - 24, 1.5, t >= T.DROP, null);
        if (T.holdsEnv(t)) bigEnvelope(g2, hx, hy - 30, 1.2);
        if (T.holdsTool(t)) hammer(g2, st.J, t);
        flyingSlips(g2, t); } },
    ],
    emissive: g2 => {
      bulbE(g2, T.LAMP_X, 830, 0.9 - 0.25 * d, 1); reflection(g2, T.LAMP_X, 0.4, [1, 0.8, 0.55], 120, t, F + 6);
      const cone = g2.createLinearGradient(0, 830, 0, 1420); cone.addColorStop(0, `rgba(255,205,140,${0.16 - 0.06 * d})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMP_X - 36, 830); g2.lineTo(T.LAMP_X + 36, 830); g2.lineTo(T.LAMP_X + 330, 1420); g2.lineTo(T.LAMP_X - 330, 1420); g2.fill();
      if (st && t >= T.DROP - 0.05 && t < T.WORK) { const [hx, hy] = st.J.hF, a = 1 - ss(T.DROP, T.DROP + 1.2, t);
        glow(g2, hx, hy - 24, 120, [1, 0.8, 0.45], 0.5 + 0.4 * a); glow(g2, hx, hy - 24, 520, [1, 0.78, 0.4], 0.6 * a); sparks(g2, hx, hy - 24, T.DROP, t, [1, 0.85, 0.5], 22, 0.9); }
      if (t >= T.FIXED && t < T.FIXED + 0.8) sparks(g2, 562, B.y - 30, T.FIXED, t, [1, 0.85, 0.5], 14, 0.7);
      for (let k = 0; k < T.SLOTS; k++) { const t0 = T.slotT(k), u = (t - t0) / 0.4; if (u >= 0 && u < 1) { const [x1, y1] = T.slotPos(k), e = ss(0, 1, u);
        glow(g2, lerp(600, x1, e), lerp(B.y - 40, y1, e) - 120 * 4 * u * (1 - u), 50, [1, 0.8, 0.45], 0.7); }
        if (t >= t0 + 0.4) { const [x, y] = T.slotPos(k); glow(g2, x, y, 40, [1, 0.78, 0.42], 0.22 + 0.5 * (1 - ss(t0 + 0.4, t0 + 1, t))); } }
      if (T.earnedAt(t) > 0) glow(g2, T.JAR[0], T.JAR[1] - 45, 130, [1, 0.75, 0.4], 0.2 + 0.35 * T.earnedAt(t) / 18000);
      const on = bigOn(t); if (on > 0) { glow(g2, 530, 1030, 360, [1, 0.78, 0.42], 0.35 * on + 0.5 * (1 - ss(T.BIGUP, T.BIGUP + 1.2, t)));
        if (st) { const [hx, hy] = st.J.hF; glow(g2, hx, hy - 30, 90, [1, 0.8, 0.45], 0.6); sparks(g2, hx, hy - 30, T.BIGUP, t, [1, 0.85, 0.5], 22, 0.9); } }
      if (t >= T.BIG - 0.3 && t < T.BIGPICK + 0.35) glow(g2, 265, F - 6, 70, [1, 0.8, 0.45], 0.5);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 170, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  if (id === 'room') {
    block(g, t, 0.3, 3.5, [[['HE WAITS FOR', WHITE]], [['THE ', WHITE], ['BIG ONE.', GOLD]]], 300, 92, 106);
    wtag(530, P.y0 - 40, 'THE BIG ONE $50,000', 1.3, true);
  }
  if (id === 'dream') {
    counter(g, t, [['MONTH ', WHITE], [String(T.dreamMonth(t)), GOLD]], 3.7, T.SLIP_T - 0.35);
    wtag(530, P.y0 - 40, 'FINISHED: 0', 4.0, false);
    wtag(T.JAR[0] - 20, T.JAR[1] - 150, 'EARNED $0', 4.2, false);
    T.IGNORED.forEach(([t0, label]) => wtag(230, F - 60, label, t0, false, t0 + 1.3));
  }
  if (id === 'door') {
    block(g, t, T.SLIP_T, T.DROP - 0.1, [[['TOO ', WHITE], ['SMALL?', GOLD]]], 330, 110, 0);
    wtag(262, F - 70, 'FIX A CHAIR $30', T.SLIP_T, false, T.PICK);
    block(g, t, T.DROP, T.WORK, [[['HE ', WHITE], ['TAKES IT.', GOLD]]], 330, 110, 0);
  }
  if (id === 'work') {
    block(g, t, T.WORK + 0.1, T.PAID - 0.1, [[['ONE ', WHITE], ['SMALL', GOLD], [' JOB.', WHITE]]], 330, 96, 0);
    block(g, t, T.PAID, T.MONTHS[0], [[['DONE. ', WHITE], ['PAID.', GOLD]]], 330, 110, 0);
    wtag(T.JAR[0] - 40, T.JAR[1] - 150, '+$30', T.PAID + 0.4, true);
  }
  if (id === 'months') {
    counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.MONTHS[0] + 0.05, T.BIG - 0.05);
    wtag(925, T.RAIL.ys[0] - 60, 'JOBS DONE ' + T.jobsAt(t), T.MONTHS[0] + 0.2, false);
    wtag(T.JAR[0] - 20, T.JAR[1] - 150, 'EARNED ' + T.money(T.earnedAt(t)), T.MONTHS[0] + 0.2, true);
  }
  if (id === 'big') {
    block(g, t, T.BIG + 0.1, T.BIGUP - 0.1, [[['240 JOBS ', WHITE], ['DONE.', GOLD]]], 330, 96, 0);
    if (st && T.holdsEnv(t)) { const [x, y] = tagPos(st.J, cam); put(x + 40, y - 80, 'BIG JOB $50,000', T.BIGUP, true); }
    block(g, t, T.BIGUP + 0.1, T.CLOSE, [[['THEN THE ', WHITE], ['BIG ONE.', GOLD]]], 330, 96, 0);
  }
  closing(g, t, T.CLOSE, [[['SMALL JOBS, ', WHITE], ['DONE,', GOLD]], [['BUILD THE BIG ONE.', WHITE]]], 310, 84, 100);
}
