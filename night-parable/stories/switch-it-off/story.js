// "Switch It Off": two identical two-storey houses side by side at night, in cutaway. Upstairs a bedroom with two
// pendants; downstairs a living room: front door on the outer side, light switch and power meter by it, floor lamp,
// couch, TV against the shared middle wall. Lights left on in empty rooms leak gold coins into the meter. Timing lives
// in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, sky, glass, glow, bulbGlass, bulbE, dust, sparks, block, tag, tagPos, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -300, X1 = 1380;
let SKY;
export function init() { initPost(); SKY = makeSkyline(1800, 33); }
const coldL = t => ss(T.PAYL - 0.2, T.PAYL + 0.5, t) * (1 - ss(T.YEAR[0] - 0.01, T.YEAR[0], t));
const nOn = (k, t) => [0, 1, 2, 3, 4].reduce((a, i) => a + T.bulbOn(k, i, t), 0);
const METER = k => [T.SWITCH[k], F - 300];
const empty = (k, t) => (k === 0 ? t >= T.GONE && t < T.BILL - 0.4 : t >= T.GONE + 0.3 && t < T.BILL - 0.4);

// ---------- props ----------
function couch(g, x, face) {
  g.fillStyle = '#5a2e2a'; rr(g, x - 80, F - 64, 160, 46, 8); g.fill();
  g.fillStyle = '#4a2420'; rr(g, x - face * 80 - 14, F - 120, 28, 102, 8); g.fill();            // back rest on the far side
  g.fillStyle = '#6a3a34'; rr(g, x - 90, F - 86, 22, 68, 6); g.fill(); rr(g, x + 68, F - 86, 22, 68, 6); g.fill();
  g.fillStyle = '#231412'; g.fillRect(x - 76, F - 18, 10, 18); g.fillRect(x + 66, F - 18, 10, 18);
}
function floorLamp(g, x) {
  g.fillStyle = '#1a1614'; g.fillRect(x - 3, F - 170, 6, 170); g.fillRect(x - 20, F - 6, 40, 6);
  g.fillStyle = '#c8a878'; g.beginPath(); g.moveTo(x - 26, F - 160); g.lineTo(x + 26, F - 160); g.lineTo(x + 16, F - 204); g.lineTo(x - 16, F - 204); g.fill();
}
function tv(g, x, on, t) {
  g.fillStyle = '#2a2220'; g.fillRect(x - 56, F - 60, 112, 60); g.fillStyle = '#1a1412'; g.fillRect(x - 50, F - 54, 100, 10);
  g.fillStyle = '#0e0e12'; rr(g, x - 64, F - 190, 128, 86, 4); g.fill(); g.fillRect(x - 6, F - 104, 12, 44);
  if (on) { const f = 0.75 + 0.25 * Math.sin(t * 9 + x); g.fillStyle = `rgba(${120 * f | 0},${170 * f | 0},${240 * f | 0},1)`; g.fillRect(x - 58, F - 184, 116, 74); }
  else { g.fillStyle = '#15161c'; g.fillRect(x - 58, F - 184, 116, 74); }
}
function pendant(g, x, y, ceil) {
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, ceil); g.lineTo(x, y - 30); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(x - 30, y - 6); g.lineTo(x + 30, y - 6); g.lineTo(x + 14, y - 32); g.lineTo(x - 14, y - 32); g.fill();
  bulbGlass(g, x, y, 0.9);
}
function bed(g, x0, x1, y) {
  g.fillStyle = '#3a2a22'; g.fillRect(x0, y - 110, 16, 110); g.fillStyle = '#d8d0c0'; g.fillRect(x0 + 16, y - 66, x1 - x0 - 16, 30);
  g.fillStyle = '#6a4a6a'; g.fillRect(x0 + 60, y - 70, x1 - x0 - 60, 34); g.fillStyle = '#ece6da'; rr(g, x0 + 20, y - 86, 44, 22, 8); g.fill();
  g.fillStyle = '#2a1e18'; g.fillRect(x0 + 16, y - 36, x1 - x0 - 16, 14); g.fillRect(x1 - 10, y - 22, 10, 22); g.fillRect(x0 + 16, y - 22, 10, 22);
}
function door(g, k, t) {
  const x = T.doorX(k), w = T.DOOR_W, y0 = F - 200;
  g.fillStyle = '#1a1210'; g.fillRect(x - 8, y0 - 8, w + 16, 208); g.fillStyle = '#4a3020'; g.fillRect(x, y0, w, 200);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(x + 12, y0 + 16, w - 24, 70); g.strokeRect(x + 12, y0 + 104, w - 24, 80);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(k ? x + 12 : x + w - 12, F - 96, 5, 0, TAU); g.fill();
  // switch plate
  const sx = T.SWITCH[k], on = nOn(k, t) > 0 && !(k === 1 && t >= T.OFF_R && t < T.BILL - 0.4);
  g.fillStyle = '#e8e0d0'; rr(g, sx - 9, F - 134, 18, 28, 3); g.fill(); g.fillStyle = '#6a6258'; g.fillRect(sx - 3, on ? F - 128 : F - 118, 6, 8);
}
function meter(g, k, t) {
  const [x, y] = METER(k), n = nOn(k, t);
  g.fillStyle = '#2a2a2e'; rr(g, x - 30, y - 44, 60, 80, 7); g.fill(); g.fillStyle = '#c8c8c0'; g.beginPath(); g.arc(x, y - 12, 20, 0, TAU); g.fill();
  const a = t * (0.6 + n * 2.6) + k; g.strokeStyle = '#b02a22'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + Math.cos(a) * 16, y - 12 + Math.sin(a) * 16); g.stroke();
  g.fillStyle = '#121214'; g.fillRect(x - 20, y + 14, 40, 13); g.fillStyle = '#e8b040'; g.font = '800 11px IT'; g.textAlign = 'center'; g.fillText('kWh', x, y + 24);
}
function jar(g, t) {
  const [x, y] = T.JARX, s = T.savedAt(t), f = clamp(s / 1440);
  g.fillStyle = '#4a3424'; g.fillRect(x - 36, y + 2, 72, 10);
  g.fillStyle = 'rgba(200,220,235,0.18)'; rr(g, x - 20, y - 54, 40, 56, 7); g.fill();
  if (s > 0) { const h = 8 + 42 * f; g.fillStyle = '#d9a23a'; rr(g, x - 17, y - 2 - h, 34, h, 5); g.fill(); }
  g.strokeStyle = 'rgba(230,240,250,0.5)'; g.lineWidth = 2; rr(g, x - 20, y - 54, 40, 56, 7); g.stroke(); g.fillStyle = '#6a5040'; g.fillRect(x - 16, y - 62, 32, 8);
}
function envelope(g, x, y, red) { g.fillStyle = '#ece4d4'; g.fillRect(x - 24, y - 16, 48, 32); g.strokeStyle = red ? '#c8302a' : '#c09030'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x - 24, y - 16); g.lineTo(x, y + 2); g.lineTo(x + 24, y - 16); g.stroke(); }

// ---------- set ----------
function house(g, k, t) {
  const h = T.HOUSES[k], c = (h.x0 + h.x1) / 2;
  // back walls
  const wu = g.createLinearGradient(0, T.UP, 0, T.MID); wu.addColorStop(0, '#3a3034'); wu.addColorStop(1, '#46383a'); g.fillStyle = wu; g.fillRect(h.x0, T.UP, h.x1 - h.x0, T.MID - T.UP);
  const wd = g.createLinearGradient(0, T.MID, 0, F); wd.addColorStop(0, '#3e3430'); wd.addColorStop(1, '#4a3c34'); g.fillStyle = wd; g.fillRect(h.x0, T.MID, h.x1 - h.x0, F - T.MID);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = h.x0; x < h.x1; x += 48) { g.fillRect(x, T.UP, 20, T.MID - T.UP); g.fillRect(x, T.MID, 20, F - T.MID); }
  // back-wall windows (night sky)
  for (const [wx, wy, ww, wh] of [[c - 30 + k * 0 - 40, T.UP + 90, 110, 130]]) {
    g.fillStyle = '#17110f'; g.fillRect(wx - 8, wy - 8, ww + 16, wh + 16); const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270');
    g.fillStyle = sk; g.fillRect(wx, wy, ww, wh); g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(SKY, wx - 400 - k * 300, wy + wh - 110, 900, 220); g.restore();
    glass(g, wx, wy, ww, wh); g.fillStyle = '#17110f'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); }
  // floors / slabs and skirting
  g.fillStyle = '#4a3a30'; g.fillRect(h.x0, F - 14, h.x1 - h.x0, 14); g.fillRect(h.x0, T.MID - 14, h.x1 - h.x0, 14);
  // upstairs furniture
  bed(g, k ? h.x1 - 230 : h.x0 + 30, k ? h.x1 - 30 : h.x0 + 230, T.MID - 14);
  if (k) { g.save(); g.translate(2 * (h.x1 - 130), 0); g.scale(-1, 1); g.restore(); }
  g.fillStyle = '#3a2a22'; const ns = k ? h.x0 + 40 : h.x1 - 90; g.fillRect(ns, T.MID - 74, 50, 60);
  g.fillStyle = '#4a3a30'; g.fillRect(ns - 6, T.MID - 80, 62, 8);
  // downstairs
  door(g, k, t); meter(g, k, t); floorLamp(g, T.LAMPX[k]); couch(g, T.COUCH[k], k ? -1 : 1); tv(g, T.TVX[k], T.bulbOn(k, 4, t) > 0, t);
  g.fillStyle = '#e8e2d4'; g.fillRect(k ? h.x0 + 30 : h.x1 - 120, T.MID + 60, 80, 60); g.fillStyle = '#8a6a4a'; g.fillRect(k ? h.x0 + 36 : h.x1 - 114, T.MID + 66, 68, 48);   // a picture
  if (k) jar(g, t);
  // pendants
  T.BULBS(k).forEach(([x, y, kind]) => { if (kind === 'pend') pendant(g, x, y, y < T.MID ? T.UP : T.MID); });
  // structure: outer walls, floor slab edge, roof
  g.fillStyle = '#5a3a2e'; g.fillRect(h.x0 - 16, T.UP - 10, 16, F - T.UP + 10); g.fillRect(h.x1, T.UP - 10, 16, F - T.UP + 10);
  g.fillStyle = '#6a4434'; g.fillRect(h.x0 - 16, T.MID - 14, h.x1 - h.x0 + 32, 14); g.fillStyle = 'rgba(255,225,190,0.12)'; g.fillRect(h.x0 - 16, T.MID - 14, h.x1 - h.x0 + 32, 2);
  g.fillStyle = '#2a1e1c'; g.beginPath(); g.moveTo(h.x0 - 40, T.UP); g.lineTo(c, T.ROOF - 30); g.lineTo(h.x1 + 40, T.UP); g.closePath(); g.fill();
  g.fillStyle = '#3e2c26'; g.fillRect(h.x0 - 40, T.UP - 14, h.x1 - h.x0 + 80, 16);
  g.fillStyle = '#231a18'; g.fillRect(c + (k ? -150 : 110), T.ROOF - 10, 34, 80);    // chimney
}
function world(g, t) {
  sky(g, X0, X1, [860, 180]);
  g.save(); g.globalAlpha = 0.9; g.drawImage(SKY, X0, F - 700, 1800, 440); g.restore();
  g.fillStyle = '#121016'; g.fillRect(X0, F - 260, X1 - X0, 260);
  g.fillStyle = '#4a4542'; g.fillRect(X0, F, X1 - X0, 60); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(X0, F, X1 - X0, 6);
  const st = g.createLinearGradient(0, F + 60, 0, F + 600); st.addColorStop(0, '#24252c'); st.addColorStop(1, '#0c0d11'); g.fillStyle = st; g.fillRect(X0, F + 60, X1 - X0, 700);
  house(g, 0, t); house(g, 1, t);
  // money that leaks out of lights left on in the empty house: coins drift from each bulb into the meter
}
function coins(g, t) {
  for (let k = 0; k < 2; k++) {
    if (!(empty(k, t) || (k === 0 && t >= T.GONE && t < T.DUR))) continue;
    if (k === 1) continue;
    const [mx, my] = METER(0);
    T.BULBS(0).forEach(([x, y], i) => {
      for (let j = 0; j < 3; j++) { const per = 1.1, u = ((t - T.GONE + j * per / 3 + i * 0.21) % per) / per; if (t - T.GONE < 0.2) continue;
        const e = u * u * (3 - 2 * u), px = lerp(x, mx, e), py = lerp(y, my - 8, e) - 120 * Math.sin(Math.PI * u);
        g.fillStyle = '#e8b040'; g.beginPath(); g.ellipse(px, py, 7 * Math.abs(Math.cos(u * 9 + i)) + 1.5, 7, 0, 0, TAU); g.fill(); }
    });
  }
}

// ---------- lights ----------
function lights(t) {
  const pts = [], c = coldL(t);
  for (let k = 0; k < 2; k++) T.BULBS(k).forEach(([x, y, kind], i) => {
    const on = T.bulbOn(k, i, t); if (!on) return;
    if (kind === 'tv') pts.push({ x, y: y - 30, r: 300, c: [0.45, 0.62, 1], I: 0.45 });
    else pts.push({ x, y: y + 20, r: kind === 'lamp' ? 340 : 360, c: [1, 0.76, 0.5], I: 0.75 * (k === 0 ? lerp(1, 0.75, c) : 1) });
  });
  pts.push({ x: 540, y: 300, r: 900, c: [0.5, 0.56, 1], I: 0.15 + 0.2 * c });
  if (T.savedAt(t) > 0) pts.push({ x: T.JARX[0], y: T.JARX[1] - 30, r: 260, c: [1, 0.76, 0.4], I: 0.25 + 0.35 * T.savedAt(t) / 1440 });
  return { pts, rects: [] };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), sl = charAt(T.LEFT, t), sr = charAt(T.RIGHT, t), L = lights(t), c = coldL(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.32, 0.28, c), lerp(0.32, 0.32, c), lerp(0.46, 0.5, c)],
    world: g2 => world(g2, t),
    items: [
      { y: 2, d: g2 => { if (sl) figure(g2, sl, L, { cap: true }); if (sr) figure(g2, sr, L, { cap: true }); book(g2, sr); bills(g2, t, sl, sr); coinToJar(g2, t, sr); } },
      { y: 3, d: g2 => coins(g2, t) },
    ],
    emissive: g2 => {
      for (let k = 0; k < 2; k++) T.BULBS(k).forEach(([x, y, kind], i) => {
        const on = T.bulbOn(k, i, t); if (!on) return;
        if (kind === 'tv') { glow(g2, x, y - 30, 120, [0.45, 0.62, 1], 0.25); return; }
        if (kind === 'lamp') { glow(g2, x, y - 10, 90, [1, 0.8, 0.5], 0.45); const cn = g2.createLinearGradient(0, y, 0, F); cn.addColorStop(0, 'rgba(255,205,140,0.16)'); cn.addColorStop(1, 'rgba(255,190,120,0)');
          g2.fillStyle = cn; g2.beginPath(); g2.moveTo(x - 20, y); g2.lineTo(x + 20, y); g2.lineTo(x + 110, F); g2.lineTo(x - 110, F); g2.fill(); return; }
        bulbE(g2, x, y, 0.9, 0.9);
        const cn = g2.createLinearGradient(0, y, 0, y + 330); cn.addColorStop(0, 'rgba(255,205,140,0.13)'); cn.addColorStop(1, 'rgba(255,190,120,0)');
        g2.fillStyle = cn; g2.beginPath(); g2.moveTo(x - 24, y); g2.lineTo(x + 24, y); g2.lineTo(x + 150, y + 330); g2.lineTo(x - 150, y + 330); g2.fill();
      });
      // red meter glow on the left while the empty house burns money; switch flash on the right
      if (t >= T.GONE && t < T.BILL) { const [mx, my] = METER(0); glow(g2, mx, my, 110, [1, 0.3, 0.2], 0.35 + 0.1 * Math.sin(t * 8)); }
      if (t >= T.OFF_R && t < T.OFF_R + 1.2) { const a = 1 - ss(T.OFF_R, T.OFF_R + 1.2, t); glow(g2, T.SWITCH[1], F - 120, 160, [1, 0.8, 0.45], 0.6 * a); sparks(g2, T.SWITCH[1], F - 120, T.OFF_R, t, [1, 0.85, 0.5], 16, 0.8); }
      if (t >= T.JAR + 0.3 && t < T.JAR + 1.5) { sparks(g2, T.JARX[0], T.JARX[1] - 50, T.JAR + 0.3, t, [1, 0.85, 0.5], 16, 0.9); }
      const s = T.savedAt(t); if (s > 0) glow(g2, T.JARX[0], T.JARX[1] - 26, 60 + 40 * s / 1440, [1, 0.78, 0.42], 0.3 + 0.4 * s / 1440);
      if (t >= T.BILL && t < T.YEAR[0]) glow(g2, T.doorX(0) + 100, F - 190, 90, [1, 0.25, 0.2], 0.4 * ss(T.BILL, T.BILL + 0.4, t));
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, sl, sr),
  });
}
function book(g, sr) {
  if (!sr || sr.s.act !== 'sit') return; const [hx, hy] = sr.J.hF;
  g.fillStyle = '#8a3a2a'; g.fillRect(hx - 18, hy - 16, 20, 24); g.fillStyle = '#e8e0d0'; g.fillRect(hx - 15, hy - 14, 14, 20);
}
function coinToJar(g, t, sr) {
  if (!sr || t < T.JAR || t > T.JAR + 0.35) return; const u = (t - T.JAR) / 0.35, [hx, hy] = sr.J.hF, [jx, jy] = T.JARX;
  g.fillStyle = '#e8b040'; g.beginPath(); g.arc(lerp(hx, jx, u), lerp(hy, jy - 60, u) - 80 * 4 * u * (1 - u), 8, 0, TAU); g.fill();
}
function bills(g, t, sl, sr) {                                            // power bills slide in under both doors, then in hand
  if (t < T.BILL - 0.3 || t >= T.YEAR[0]) return;
  for (const [st, red] of [[sl, true], [sr, false]]) { if (!st) continue; const [hx, hy] = st.J.hF;
    if (!red && t >= T.JAR - 0.3) continue;
    envelope(g, hx + st.J.face * 14, hy - 4, red); }
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, sl, sr) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 170, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const over = (st, label, t0, gold, dy = 0, tEnd = 99) => { if (!st || t < t0 || t >= tEnd) return; const [x, y] = tagPos(st.J, cam); put(x, y - dy, label, t0, gold); };
  const H0 = T.HOUSES[0], H1 = T.HOUSES[1], cL = (H0.x0 + H0.x1) / 2, cR = (H1.x0 + H1.x1) / 2;
  if (id === 'open') {
    block(g, t, 0.3, 3.4, [[['SAME HOUSE.', WHITE]], [['SAME ', WHITE], ['BILLS.', GOLD]]], 300, 96, 108);
    block(g, t, 3.5, T.OUT, [[['ONE LIGHTS EVERYTHING.', WHITE]], [['ONE LIGHTS ', WHITE], ['WHAT HE USES.', GOLD]]], 290, 70, 90);
    wtag(cL, T.UP - 120, 'EVERY LIGHT ON', T.ON_L + 1.0, false); wtag(cR, T.UP - 120, 'ONE LAMP', T.ON_R + 0.9, true);
    wtag(cL, T.UP + 60, 'NOBODY UP HERE', 4.6, false);
  }
  if (id === 'out') {
    block(g, t, T.OUT + 0.1, T.DAYS[0], [[['THEN THEY ', WHITE], ['GO OUT.', GOLD]]], 330, 88, 0);
    wtag(cL, T.UP - 120, 'LEFT ON', T.GONE, false);
    wtag(cR, T.UP - 120, 'SWITCHED OFF', T.OFF_R + 0.1, true);
  }
  if (id === 'days') {
    counter(g, t, [['DAY ', WHITE], [String(T.dayAt(t)), GOLD]], T.DAYS[0] + 0.05, T.BILL - 0.05);
    wtag(cL, T.UP + 60, 'NOBODY HOME', T.DAYS[0] + 0.3, false);
    wtag(cL, T.UP - 120, 'POWER ' + T.money(T.powerAt(0, t)), T.DAYS[0] + 0.2, false);
    wtag(cR, T.UP - 120, 'POWER ' + T.money(T.powerAt(1, t)), T.DAYS[0] + 0.2, true);
  }
  if (id === 'bill') {
    block(g, t, T.BILL + 0.1, T.YEAR[0], [[['DAY 30: ', WHITE], ['THE BILL.', GOLD]]], 330, 96, 0);
    wtag(cL, T.UP - 120, 'POWER BILL $180', T.BILL + 0.3, false);
    wtag(cR, T.UP - 120, 'POWER BILL $60', T.BILL + 0.3, true);
    wtag(T.JARX[0], T.JARX[1] - 110, '+$120 KEPT', T.JAR + 0.4, true);
  }
  if (id === 'year') {
    counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.YEAR[0] + 0.05, T.END - 0.05);
    wtag(cL, T.UP - 120, 'PAID ' + T.money(T.paidAt(t)), T.YEAR[0] + 0.2, false);
    wtag(cR, T.UP - 120, 'SAVED ' + T.money(T.savedAt(t)), T.YEAR[0] + 0.2, true);
  }
  if (id === 'end') {
    block(g, t, T.END + 0.1, T.CLOSE - 0.1, [[['SAME HOUSE.', WHITE]], [['$1,440 ', GOLD], ['APART.', WHITE]]], 300, 96, 108);
    wtag(cL, T.UP - 120, 'PAID $2,160', T.END + 0.3, false); wtag(cR, T.UP - 120, 'SAVED $1,440', T.END + 0.3, true);
    closing(g, t, T.CLOSE, [[['NOBODY IN THE ROOM?', WHITE]], [['TURN IT ', WHITE], ['OFF.', GOLD]]], 310, 80, 100);
  }
  void sl; void sr;
}
