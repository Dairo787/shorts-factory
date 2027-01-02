// "Loose Change": one room at night. Left: the front door, a small table under a wall shelf. Right: a couch under the
// window. First the change is tossed anywhere and disappears; then one jar, one rule and one shelf keep it. Timing lives
// in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, reflection, bulbGlass, bulbE, dust, sparks, block, tag, tagPos, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -500, X1 = 1600, TOP = 640, D = T.DOOR, TB = T.TABLE, CO = T.COUCH;
let SKY;
export function init() { initPost(); SKY = makeSkyline(900, 53); }
const sys = t => ss(T.JARIN - 0.1, T.JARIN + 0.6, t);                // the room warms up once the jar is there
const handOf = st => (st ? st.J.hF : [410, 1240]);

// ---------- props ----------
function coin(g, x, y, r = 7, cold = false, a = 1) {
  g.save(); g.globalAlpha *= a; g.fillStyle = cold ? '#8d96a6' : '#e8ac3c'; g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, 0, TAU); g.fill();
  g.strokeStyle = cold ? '#5a6272' : '#a8701c'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, r * 0.62, r * 0.55, 0, 0, TAU); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x - r * 0.5, y - r * 0.55, r * 0.35, r * 0.25); g.restore();
}
function jar(g, x, y, s, level, lit) {                                   // glass jar, (x, y) = bottom centre
  const w = 64 * s, h = 96 * s;
  g.fillStyle = 'rgba(200,220,235,0.10)'; rr(g, x - w / 2, y - h, w, h, 10 * s); g.fill();
  if (level > 0) { const fh = (h - 10 * s) * Math.min(1, level); g.save(); rr(g, x - w / 2 + 4 * s, y - 4 * s - fh, w - 8 * s, fh, 6 * s); g.clip();
    g.fillStyle = '#d99a34'; g.fillRect(x - w / 2, y - h, w, h);
    g.fillStyle = 'rgba(255,220,140,0.55)'; for (let k = 0; k < 14; k++) { const cx = x - w / 2 + 8 * s + hash(k) * (w - 16 * s), cy = y - 8 * s - hash(k + 5) * fh; g.beginPath(); g.ellipse(cx, cy, 5 * s, 2.5 * s, 0, 0, TAU); g.fill(); }
    g.restore(); }
  g.strokeStyle = lit ? 'rgba(255,225,170,0.75)' : 'rgba(220,235,245,0.5)'; g.lineWidth = 3 * s; rr(g, x - w / 2, y - h, w, h, 10 * s); g.stroke();
  g.fillStyle = '#5a4a3a'; g.fillRect(x - w / 2 + 6 * s, y - h - 8 * s, w - 12 * s, 9 * s);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x - w / 2 + 8 * s, y - h + 10 * s, 5 * s, h - 24 * s);
}
const arc = (a, b, u, lift) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - lift * 4 * u * (1 - u)];

// coins of the first month: tossed on the table, then rolled under the couch, spent or lost
const TABLE_SPOTS = [[330, TB.y - 4], [365, TB.y - 4], [395, TB.y - 4], [440, TB.y - 4], [468, TB.y - 4], [310, TB.y - 4]];
function looseCoins(g, t, st) {
  if (t >= T.TOSS && t < T.DAYS[0] + 0.2) {                               // the first toss: 3 stay, 3 roll under the couch
    for (let k = 0; k < 6; k++) { const u = clamp((t - T.TOSS - k * 0.03) / 0.3); if (u <= 0) continue;
      const to = TABLE_SPOTS[k], h = [410, 1215], p = arc(h, to, u, 40);
      if (k < 3 || t < T.TOSS + 0.45) { coin(g, p[0], p[1], 7, false, 1 - ss(T.DAYS[0] - 0.3, T.DAYS[0], t)); continue; }
      const v = clamp((t - T.TOSS - 0.45) / 0.9), x = lerp(to[0], 760 + k * 40, v), y = v < 0.25 ? lerp(TB.y - 4, F - 6, (v / 0.25) ** 2) : F - 6;
      coin(g, x, y, 7, false, 1 - ss(0.8, 1, v) * (x > CO.x0 ? 1 : 0));
    }
  }
  for (let n = 0; n < T.NIGHTS_A.length; n++) {                          // the month montage: change lands, then vanishes
    const tn = T.NIGHTS_A[n]; if (t < tn || t > tn + 1.0) continue;
    for (let k = 0; k < 4; k++) { const to = TABLE_SPOTS[(k + n) % 6], u = clamp((t - tn) / 0.18), v = clamp((t - tn - 0.3) / 0.6);
      if (v <= 0) { coin(g, to[0], lerp(to[1] - 40, to[1], u * u), 7, false, u); continue; }
      if (k < 2) { const x = lerp(to[0], 780 + k * 50, v), y = v < 0.25 ? lerp(TB.y - 4, F - 6, (v / 0.25) ** 2) : F - 6; coin(g, x, y, 7, false, x > CO.x0 ? 1 - ss(0.75, 1, v) : 1); }
      else { const p = arc(to, [D.x0 + 60, 1250], v, 60); coin(g, p[0], p[1], 7, false, 1 - ss(0.7, 1, v)); }
    }
  }
}
function jarCoins(g, t, st) {                                             // change arcing from his hand into the jar
  const h = handOf(st), mouth = [T.JAR[0], T.JAR[1] - 104];
  for (const d of T.DROPS_B) for (let k = 0; k < 3; k++) { const u = (t - d - k * 0.05) / 0.3; if (u < 0 || u >= 1) continue; const p = arc(h, mouth, u, 50); coin(g, p[0], p[1], 6); }
  if (t >= T.YEARS[0] && t < T.SHOW - 0.3) for (let k = 0; k < 4; k++) { const u = ((t - T.YEARS[0]) * 3 + k / 4) % 1; const p = arc(h, mouth, u, 50); coin(g, p[0], p[1], 6); }
}
function flyingJars(g, t) {
  for (let k = 0; k < 10; k++) { const u = (t - T.fullT(k)) / 0.5; if (u < 0 || u >= 1) continue;
    const to = T.slotPos(k), e = ss(0, 1, u), p = arc(T.JAR, to, e, 90); jar(g, p[0], p[1], lerp(1, 0.78, e), 1, true); }
}

// ---------- set ----------
function couch(g, t) {
  const lift = ss(T.LIFT - 0.2, T.LIFT + 0.2, t) * (1 - ss(11.3, 11.6, t));
  g.fillStyle = '#1c1416'; g.fillRect(CO.x0 + 14, CO.seat + 40, 12, F - CO.seat - 40); g.fillRect(CO.x1 - 26, CO.seat + 40, 12, F - CO.seat - 40);
  g.fillStyle = '#5a2e2a'; rr(g, CO.x0, CO.back, CO.x1 - CO.x0, CO.seat - CO.back + 10, 18); g.fill();                  // back
  g.fillStyle = '#4a2422'; g.fillRect(CO.x0, CO.seat, CO.x1 - CO.x0, 44);                                                  // base
  g.fillStyle = '#6a3632'; rr(g, CO.x0 - 16, CO.seat - 40, 40, 84, 12); g.fill(); rr(g, CO.x1 - 24, CO.seat - 40, 40, 84, 12); g.fill();
  if (lift > 0) for (let k = 0; k < 5; k++) coin(g, 690 + k * 24 + hash(k) * 8, CO.seat - 3, 7, true);                    // what fell in the couch
  g.save(); g.translate(CO.x0 + 24, CO.seat - 2); g.rotate(-1.2 * lift);                                                    // left cushion hinges on its back edge
  g.fillStyle = '#7a403a'; rr(g, 0, -22, 150, 24, 8); g.fill(); g.fillStyle = 'rgba(255,220,190,0.12)'; g.fillRect(6, -22, 138, 3); g.restore();
  g.fillStyle = '#7a403a'; rr(g, CO.x0 + 178, CO.seat - 24, 140, 24, 8); g.fill();
  g.fillStyle = 'rgba(255,220,190,0.1)'; g.fillRect(CO.x0 + 10, CO.back + 4, CO.x1 - CO.x0 - 20, 3);
}
function world(g, t) {
  const w = sys(t);
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -1200, X1 - X0, TOP + 1200);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#2a2420'); bw.addColorStop(1, '#3a3029'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.fillStyle = 'rgba(255,225,190,0.025)'; for (let x = X0; x < X1; x += 70) g.fillRect(x, TOP, 2, F - TOP);                  // wallpaper stripes
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 22, X1 - X0, 22); g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 24, X1 - X0, 24);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#3e3026'); fl.addColorStop(1, '#14100c'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 900);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 500; y += 22 + k * 7, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  // door
  g.fillStyle = '#1a1210'; g.fillRect(D.x0 - 12, D.y0 - 12, D.x1 - D.x0 + 24, F - D.y0 + 12);
  g.fillStyle = '#4a3020'; g.fillRect(D.x0, D.y0, D.x1 - D.x0, F - D.y0 - 6);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(D.x0 + 16, D.y0 + 20, D.x1 - D.x0 - 32, 110); g.strokeRect(D.x0 + 16, D.y0 + 160, D.x1 - D.x0 - 32, 120);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(D.x1 - 18, 1300, 6, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,200,130,0.45)'; g.fillRect(D.x0, F - 7, D.x1 - D.x0, 4);
  // window over the couch
  const W = T.WIN; g.fillStyle = '#17110f'; g.fillRect(W.x - 10, W.y - 10, W.w + 20, W.h + 20);
  const sk = g.createLinearGradient(0, W.y, 0, W.y + W.h); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = sk; g.fillRect(W.x, W.y, W.w, W.h);
  g.save(); g.beginPath(); g.rect(W.x, W.y, W.w, W.h); g.clip(); g.drawImage(SKY, W.x - 300, W.y + W.h - 150, 900, 180); g.restore(); glass(g, W.x, W.y, W.w, W.h);
  g.fillStyle = '#17110f'; g.fillRect(W.x + W.w / 2 - 3, W.y, 6, W.h); g.fillStyle = '#2b2522'; g.fillRect(W.x - 16, W.y + W.h + 8, W.w + 32, 10);
  couch(g, t);
  // shelf: two boards with brackets; gold trim once it is part of the system
  const sh = ss(T.SHELFIN - 0.1, T.SHELFIN + 0.4, t);
  for (const y of T.SHELF.ys) { g.fillStyle = '#5a4030'; g.fillRect(T.SHELF.x0, y, T.SHELF.x1 - T.SHELF.x0, 12); g.fillStyle = sh > 0 ? rgba([1, 0.78, 0.4], 0.35 + 0.4 * sh) : 'rgba(255,230,190,0.15)'; g.fillRect(T.SHELF.x0, y, T.SHELF.x1 - T.SHELF.x0, 3);
    g.fillStyle = '#2a1e16'; g.fillRect(T.SHELF.x0 + 14, y + 12, 8, 22); g.fillRect(T.SHELF.x1 - 22, y + 12, 8, 22); }
  const n = T.jarsOnShelf(t); for (let k = 0; k < n; k++) { const [x, y] = T.slotPos(k); jar(g, x, y, 0.78, 1, true); }
  // the rule card
  const cu = clamp((t - T.CARDIN) / 0.35);
  if (cu > 0) { const s = 0.7 + 0.3 * eob(cu); g.save(); g.translate(T.CARD[0], T.CARD[1]); g.scale(s, s);
    g.fillStyle = '#efe6d2'; g.fillRect(-62, -38, 124, 76); g.fillStyle = '#c83a2a'; g.beginPath(); g.arc(0, -30, 5, 0, TAU); g.fill();
    g.fillStyle = '#1a1412'; g.font = '800 21px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EVERY', 0, -6); g.fillText('NIGHT', 0, 18); g.restore(); }
  // table
  g.fillStyle = '#6a4a30'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 16); g.fillStyle = 'rgba(255,230,190,0.22)'; g.fillRect(TB.x0, TB.y, TB.x1 - TB.x0, 3);
  g.fillStyle = '#3a281a'; g.fillRect(TB.x0 + 12, TB.y + 16, 12, F - TB.y - 16); g.fillRect(TB.x1 - 24, TB.y + 16, 12, F - TB.y - 16); g.fillRect(TB.x0 + 12, TB.y + 16, TB.x1 - TB.x0 - 24, 30);
  g.fillStyle = '#c8a050'; g.fillRect((TB.x0 + TB.x1) / 2 - 10, TB.y + 29, 20, 4);
  if (T.jarOnTable(t)) { const u = clamp((t - T.JARIN) / 0.35); jar(g, T.JAR[0], T.JAR[1], 0.6 + 0.4 * eob(u), T.jarLevel(t), w > 0.5); }
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(T.LAMP_X, TOP); g.lineTo(T.LAMP_X, 800); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(T.LAMP_X - 40, 834); g.lineTo(T.LAMP_X + 40, 834); g.lineTo(T.LAMP_X + 20, 798); g.lineTo(T.LAMP_X - 20, 798); g.fill(); bulbGlass(g, T.LAMP_X, 840, 1);
}

// ---------- lights ----------
function lights(t) {
  const w = sys(t), pts = [], n = T.jarsOnShelf(t);
  pts.push({ x: T.LAMP_X, y: 900, r: 700, c: [1, 0.78, 0.52], I: 0.55 + 0.2 * w });
  pts.push({ x: 800, y: 940, r: 900, c: [0.5, 0.58, 1], I: 0.32 - 0.18 * w });
  pts.push({ x: 130, y: F, r: 220, c: [1, 0.75, 0.45], I: 0.22 });
  if (w > 0) pts.push({ x: T.JAR[0], y: T.JAR[1] - 50, r: 380, c: [1, 0.76, 0.4], I: 0.25 * w });
  if (n > 0) pts.push({ x: 385, y: 980, r: 460, c: [1, 0.76, 0.4], I: 0.15 + 0.4 * n / 10 });
  return { pts, rects: [] };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), w = sys(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.36, 0.46, w), lerp(0.37, 0.41, w), lerp(0.55, 0.48, w)],
    world: g2 => world(g2, t),
    items: [
      { y: 1, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 2, d: g2 => { looseCoins(g2, t, st); jarCoins(g2, t, st); flyingJars(g2, t); } },
    ],
    emissive: g2 => {
      bulbE(g2, T.LAMP_X, 840, 0.8 + 0.15 * w, 1); reflection(g2, T.LAMP_X, 0.35, [1, 0.8, 0.55], 120, t, F + 6);
      const cone = g2.createLinearGradient(0, 840, 0, 1420); cone.addColorStop(0, `rgba(255,205,140,${0.1 + 0.06 * w})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(T.LAMP_X - 36, 840); g2.lineTo(T.LAMP_X + 36, 840); g2.lineTo(T.LAMP_X + 320, 1420); g2.lineTo(T.LAMP_X - 320, 1420); g2.fill();
      if (t >= T.LIFT && t < 11.4) for (let k = 0; k < 5; k++) glow(g2, 690 + k * 24, CO.seat - 3, 22, [0.6, 0.7, 1], 0.35);
      if (t >= T.JARIN - 0.05 && t < T.JARIN + 1.6) { const a = 1 - ss(T.JARIN, T.JARIN + 1.5, t);
        glow(g2, T.JAR[0], T.JAR[1] - 50, 110, [1, 0.8, 0.45], 0.5 * a + 0.2); glow(g2, T.JAR[0], T.JAR[1] - 50, 520, [1, 0.78, 0.4], 0.5 * a); sparks(g2, T.JAR[0], T.JAR[1] - 60, T.JARIN, t, [1, 0.85, 0.5], 22, 0.9); }
      if (t >= T.CARDIN) glow(g2, T.CARD[0], T.CARD[1], 110, [1, 0.8, 0.45], 0.18 + 0.4 * (1 - ss(T.CARDIN, T.CARDIN + 1, t)));
      if (T.jarLevel(t) > 0) glow(g2, T.JAR[0], T.JAR[1] - 40, 90, [1, 0.75, 0.4], 0.15 + 0.35 * T.jarLevel(t));
      const n = T.jarsOnShelf(t); for (let k = 0; k < n; k++) { const [x, y] = T.slotPos(k); glow(g2, x, y - 38, 55, [1, 0.78, 0.42], 0.3 + 0.4 * (1 - ss(T.fullT(k) + 0.5, T.fullT(k) + 1.1, t))); }
      for (const d of T.DROPS_B) if (t >= d + 0.28 && t < d + 0.7) sparks(g2, T.JAR[0], T.JAR[1] - 100, d + 0.28, t, [1, 0.85, 0.5], 8, 0.4);
      if (t >= T.SHOW) glow(g2, 385, 960, 320, [1, 0.78, 0.42], 0.2 + 0.3 * (1 - ss(T.SHOW, T.SHOW + 1.5, t)));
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
    block(g, t, 0.3, 3.2, [[['EVERY NIGHT,', WHITE]], [['LOOSE ', WHITE], ['CHANGE.', GOLD]]], 300, 96, 110);
    wtag(470, TB.y - 90, '+$2', T.TOSS + 0.1, true);
  }
  if (id === 'days') {
    counter(g, t, [['DAY ', WHITE], [String(T.dayA(t)), GOLD]], T.DAYS[0] + 0.05, T.GONE - 0.1);
    wtag(D.x1 + 20, 1100, 'SNACK -$2', 4.2, false, 5.3);
    wtag(820, CO.back - 50, 'UNDER THE COUCH', 5.4, false, T.GONE);
    block(g, t, T.GONE, T.CUSH, [[['30 DAYS.', WHITE]], [['$60 ', GOLD], ['GONE.', WHITE]]], 300, 100, 116);
  }
  if (id === 'couch') {
    wtag(880, CO.seat - 100, 'FOUND $1.40', T.LIFT + 0.3, false);
    block(g, t, T.LOST, 11.4, [[['$730', GOLD], [' A YEAR.', WHITE]], [['LOST.', WHITE]]], 300, 100, 116);
  }
  if (id === 'system') {
    block(g, t, T.JARIN + 0.1, T.NIGHT, [[['ONE JAR.', WHITE]], [['EVERY ', WHITE], ['NIGHT.', GOLD]]], 300, 96, 110);
    wtag(T.JAR[0], T.JAR[1] - 140, 'CHANGE JAR', T.JARIN + 0.3, true);
    wtag(385, T.SHELF.ys[1] - 40, 'FULL JARS', T.SHELFIN, false);
  }
  if (id === 'night') {
    if (t < T.FILL[0]) wtag(T.JAR[0], T.JAR[1] - 140, '+$2', T.DROP1 + 0.3, true);
    counter(g, t, [['DAY ', WHITE], [String(T.dayB(t)), GOLD]], T.FILL[0], T.FILL[1] + 0.2);
    if (t >= T.FILL[0]) wtag(T.JAR[0] + 20, T.JAR[1] - 140, 'SAVED ' + T.money(T.savedAt(t)), T.FILL[0], true);
    wtag(385, T.SHELF.ys[1] - 40, 'JAR 1: $365', T.FILL[1] + 0.1, true);
  }
  if (id === 'years') {
    counter(g, t, [['YEAR ', WHITE], [String(T.yearAt(t)), GOLD]], T.YEARS[0] + 0.05, T.SHOW - 0.05);
    wtag(385, T.SHELF.ys[1] - 130, 'SAVED ' + T.money(T.savedAt(t)), T.YEARS[0] + 0.1, true);
  }
  if (id === 'shelf') block(g, t, T.SHOW + 0.1, T.CLOSE, [[['10 JARS.', WHITE]], [['$3,650.', GOLD]]], 300, 110, 126);
  closing(g, t, T.CLOSE, [[['KEEP THE ', WHITE], ['CHANGE.', GOLD]], [['IT ADDS UP.', WHITE]]], 310, 90, 108);
}
