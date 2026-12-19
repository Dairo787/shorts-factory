// "The Empty Chair": split screen, office on top, family table below; then the table alone. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, rgba, GOLD, WHITE, rr, camAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glow, dust, shadowText, tag, tagPos, closing } from '../../lib/night.js';

let SKY;
export function init() { initPost(); SKY = makeSkyline(1400, 17); }
const doorOpen = (t, a, b) => ss(a, a + 0.4, t) * (1 - ss(b, b + 0.4, t));
const beatAt = t => T.BEATS.reduce((k, b, i) => t >= b.t0 ? i : k, 0);

// ---------- sets ----------
function office(g, t) {
  g.fillStyle = '#262b3a'; g.fillRect(-200, 600, 1300, 840);
  g.fillStyle = 'rgba(0,0,0,0.15)'; for (let x = -180; x < 1100; x += 90) g.fillRect(x, 600, 3, 840);
  const [wx, wy, ww, wh] = T.OWIN; g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
  const s = g.createLinearGradient(0, wy, 0, wy + wh); s.addColorStop(0, '#141a3a'); s.addColorStop(1, '#3a2f5a'); g.fillStyle = s; g.fillRect(wx, wy, ww, wh);
  g.drawImage(SKY, wx - 200, wy + wh - 200, 900, 280); g.restore();
  g.fillStyle = '#12141c'; g.fillRect(wx - 10, wy - 10, ww + 20, 10); g.fillRect(wx - 10, wy + wh, ww + 20, 12); g.fillRect(wx - 10, wy, 10, wh); g.fillRect(wx + ww, wy, 10, wh); g.fillRect(wx + ww / 2 - 4, wy, 8, wh);
  // wall clock at 11:40
  g.fillStyle = '#d9d4c8'; g.beginPath(); g.arc(700, 980, 34, 0, TAU); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(700, 980); g.lineTo(700 - 9, 980 - 18); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(700, 980); g.lineTo(700 - 24, 980 + 14); g.stroke();
  // door to the hall (open while the boss stands in it)
  const [dx, dy, dw, dh] = T.OFFICE_DOOR, op = T.BEATS.reduce((m, b) => Math.max(m, doorOpen(t, b.t0, b.t0 + 4.4)), 0);
  g.fillStyle = '#0e0f14'; g.fillRect(dx - 8, dy - 8, dw + 16, dh + 8); g.fillStyle = rgba([0.85, 0.85, 0.75], 0.5 * op); g.fillRect(dx, dy, dw, dh);
  g.fillStyle = '#3c3a44'; g.fillRect(dx, dy, dw * (1 - 0.8 * op), dh);
  g.fillStyle = '#1d1c22'; g.fillRect(-200, T.FEET, 1300, 300); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(-200, T.FEET, 1300, 3);
  // desk, papers that pile up, laptop, lamp, chair
  const D = T.DESK; g.fillStyle = '#2b211b'; g.fillRect(D.x0, D.top, D.x1 - D.x0, 10); g.fillRect(D.x0 + 8, D.top + 10, 8, T.FEET - D.top - 10); g.fillRect(D.x1 - 16, D.top + 10, 8, T.FEET - D.top - 10);
  const n = Math.min(14, 3 + Math.floor(t * 0.5)); for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? '#d8d2c4' : '#c8c1b0'; g.fillRect(D.x1 - 70 + (k % 3), D.top - 3 - k * 3, 52, 3); }
  const shut = ss(24.0, 24.3, t); g.fillStyle = '#16161b'; g.fillRect(630, D.top - 4, 64, 4);
  g.save(); g.translate(690, D.top - 4); g.rotate(lerp(-1.95, -3.1, shut)); g.fillRect(0, -3, 62, 5); g.restore();
  g.fillStyle = '#1a1a1e'; g.fillRect(762, D.top - 52, 4, 52); g.fillRect(746, D.top - 4, 36, 4); g.beginPath(); g.moveTo(752, D.top - 58); g.lineTo(784, D.top - 58); g.lineTo(776, D.top - 44); g.lineTo(758, D.top - 44); g.fill();
  if (t < 24.6) { g.fillStyle = '#17171c'; g.fillRect(520, 1394, 60, 7); g.fillRect(546, 1401, 7, 30); g.fillRect(526, 1431, 48, 6); g.fillRect(512, 1330, 7, 70); }
}
function home(g, t) {
  g.fillStyle = '#4e3833'; g.fillRect(1900, 600, 1300, 840);
  g.fillStyle = 'rgba(0,0,0,0.10)'; for (let x = 1920; x < 3200; x += 56) g.fillRect(x, 600, 20, 840);
  const [wx, wy, ww, wh] = T.HWIN; g.fillStyle = '#121838'; g.fillRect(wx, wy, ww, wh); g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(wx + 120, wy + 50, 12, 0, TAU); g.fill();
  g.fillStyle = '#1f1512'; g.fillRect(wx - 8, wy - 8, ww + 16, 8); g.fillRect(wx - 8, wy + wh, ww + 16, 10); g.fillRect(wx + ww / 2 - 3, wy, 6, wh);
  g.fillStyle = '#7a3a34'; g.fillRect(wx - 30, wy - 20, 34, wh + 50); g.fillRect(wx + ww - 4, wy - 20, 34, wh + 50);
  // family photos on the wall
  [[2400, 1080, 70, 56], [2490, 1070, 54, 70], [2570, 1086, 62, 48]].forEach(([x, y, w, h]) => { g.fillStyle = '#21160f'; g.fillRect(x - 5, y - 5, w + 10, h + 10); g.fillStyle = '#8b7558'; g.fillRect(x, y, w, h); });
  // balloons for the birthday
  if (t >= T.BEATS[1].t0 && t < T.BEATS[2].t0) [[2330, 1120, '#e05a5a'], [2365, 1100, '#f2c14e'], [2300, 1095, '#5aa0e0']].forEach(([x, y, c], k) => {
    const b = Math.sin(t * 2 + k) * 4; g.strokeStyle = 'rgba(230,230,230,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y + b + 26); g.lineTo(2340, 1250); g.stroke();
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y + b, 20, 25, 0, 0, TAU); g.fill(); });
  // front door
  const [dx, dy, dw, dh] = T.HOME_DOOR, op = Math.max(doorOpen(t, 22.3, 23.2), doorOpen(t, 25.5, 26.6));
  g.fillStyle = '#1a1210'; g.fillRect(dx - 8, dy - 8, dw + 16, dh + 8); g.fillStyle = rgba([0.2, 0.22, 0.35], op); g.fillRect(dx, dy, dw, dh);
  g.fillStyle = '#6b4a35'; g.fillRect(dx, dy, dw * (1 - 0.8 * op), dh); g.fillStyle = '#d8b46a'; if (op < 0.3) { g.beginPath(); g.arc(dx + 14, dy + 140, 5, 0, TAU); g.fill(); }
  g.fillStyle = '#3a2a20'; g.fillRect(1900, T.FEET, 1300, 300); g.fillStyle = 'rgba(255,220,180,0.10)'; g.fillRect(1900, T.FEET, 1300, 3);
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(2545, 600); g.lineTo(2545, 1135); g.stroke();
  g.fillStyle = '#2a2220'; g.beginPath(); g.moveTo(2515, 1160); g.lineTo(2575, 1160); g.lineTo(2556, 1132); g.lineTo(2534, 1132); g.fill();
  // chairs: hers faces right (back on the left), Dad's faces left (back on the right)
  chair(g, T.CHAIR_HER, -1); chair(g, T.CHAIR_DAD, 1);
}
function chair(g, x, back) {
  g.fillStyle = '#2e1f17'; g.fillRect(x - 24, 1392, 48, 8); g.fillRect(x - 20, 1400, 6, 40); g.fillRect(x + 14, 1400, 6, 40);
  g.fillRect(x + back * 22 - 3, 1318, 7, 80); g.fillRect(x + back * 22 - 3, 1322, 7, 8);
}
function table(g, t) {                                  // drawn as an item so Mum sits behind it
  const D = T.TABLE; g.fillStyle = '#e2dccd'; g.fillRect(D.x0, D.top, D.x1 - D.x0, 10);
  const cl = g.createLinearGradient(0, D.top, 0, T.FEET); cl.addColorStop(0, '#d6cfbf'); cl.addColorStop(1, '#a89f8c'); g.fillStyle = cl; g.fillRect(D.x0 + 4, D.top + 10, D.x1 - D.x0 - 8, T.FEET - D.top - 14);
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = D.x0 + 30; x < D.x1; x += 40) g.fillRect(x, D.top + 12, 3, T.FEET - D.top - 18);
  const b = beatAt(t);
  if (t < T.HOME_AT) for (const x of [2470, 2545, 2620]) { g.fillStyle = '#f4f1ea'; g.fillRect(x - 18, D.top - 3, 36, 3); }
  if (b === 1 && t < 12) { g.fillStyle = '#f0e6da'; g.fillRect(2495, D.top - 46, 62, 46); g.fillStyle = '#e07a8a'; g.fillRect(2495, D.top - 46, 62, 8); g.fillRect(2495, D.top - 22, 62, 5);
    for (let k = 0; k < 5; k++) { g.fillStyle = ['#5aa0e0', '#f2c14e', '#e05a5a'][k % 3]; g.fillRect(2502 + k * 12, D.top - 62, 4, 16); } }
  if (t >= 27.0) { g.fillStyle = '#0c0c10'; g.fillRect(2622, D.top - 3, 26, 3); }
}

// ---------- props on people ----------
function cap(g, J) { const c = J.hc, R = J.HR; g.fillStyle = '#0a090c'; g.fillRect(c[0] - R * 0.9, c[1] - R * 1.25, R * 1.8, R * 0.5);
  g.beginPath(); g.moveTo(c[0] - R * 1.9, c[1] - R * 1.3); g.lineTo(c[0], c[1] - R * 1.75); g.lineTo(c[0] + R * 1.9, c[1] - R * 1.3); g.lineTo(c[0], c[1] - R * 0.9); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 2; g.beginPath(); g.moveTo(c[0], c[1] - R * 1.35); g.lineTo(c[0] + R * 1.5, c[1] - R * 1.1); g.lineTo(c[0] + R * 1.5, c[1] - R * 0.3); g.stroke(); }
function suitcase(g, J) { const [x, y] = J.hF; g.fillStyle = '#3d5a73'; g.fillRect(x - 22, y + 4, 44, 58); g.fillStyle = '#1a2733'; g.fillRect(x - 8, y - 2, 16, 7); g.fillRect(x - 22, y + 30, 44, 3); }

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], lap = 1 - ss(24.0, 24.3, t);
  rects.push({ x0: T.OWIN[0], y0: T.OWIN[1], x1: T.OWIN[0] + T.OWIN[2], y1: T.OWIN[1] + T.OWIN[3], c: [0.4, 0.45, 0.8], I: 0.35 });
  pts.push({ x: 662, y: 1300, r: 330, c: [0.55, 0.7, 1], I: 0.8 * lap });
  pts.push({ x: 768, y: 1280, r: 380, c: [1, 0.75, 0.45], I: 0.45 });
  pts.push({ x: 170, y: 1300, r: 360, c: [0.9, 0.9, 0.8], I: 0.5 * T.BEATS.reduce((m, b) => Math.max(m, doorOpen(t, b.t0, b.t0 + 4.4)), 0) });
  pts.push({ x: 2545, y: 1170, r: 620, c: [1, 0.74, 0.45], I: 0.85 });
  if (beatAt(t) === 1 && t < 7.35) pts.push({ x: 2526, y: 1270, r: 200, c: [1, 0.7, 0.35], I: 0.5 });
  if (t >= T.TEXT_AT) pts.push({ x: 2635, y: 1320, r: 220, c: [0.55, 0.72, 1], I: 0.9 * ss(T.TEXT_AT, T.TEXT_AT + 0.2, t) });
  return { pts, rects };
}

// ---------- frame ----------
const chars = t => ({ dw: charAt(T.DAD_W, t), dh: charAt(T.DAD_H, t), boss: charAt(T.BOSS, t), mum: charAt(T.MUM, t), girls: T.GIRLS.map(c => charAt(c, t)) });
function spec(t, cam, L, C, ui) {
  const fig = c => g2 => { if (c) figure(g2, c, L); };
  return {
    cam, L, amb: [0.3, 0.28, 0.38],
    world: g2 => { office(g2, t); home(g2, t); },
    items: [
      { y: 1, d: fig(C.mum) }, { y: 2, d: g2 => table(g2, t) }, { y: 3, d: fig(C.dw) }, { y: 3, d: fig(C.boss) }, { y: 3, d: fig(C.dh) },
      ...C.girls.map((c, i) => ({ y: 4, d: g2 => { if (!c) return; figure(g2, c, L); if (i === T.CAP_GIRL) cap(g2, c.J); if (i === T.SUITCASE_GIRL) suitcase(g2, c.J); } })),
    ],
    emissive: g2 => {
      const lap = 1 - ss(24.0, 24.3, t); if (lap > 0) { glow(g2, 662, 1300, 90, [0.55, 0.7, 1], 0.35 * lap); }
      glow(g2, 768, 1290, 60, [1, 0.8, 0.5], 0.5); glow(g2, 2545, 1165, 120, [1, 0.8, 0.5], 0.6); glow(g2, 2545, 1300, 380, [1, 0.72, 0.42], 0.12);
      if (beatAt(t) === 1 && t < 7.35 && t > 6) for (let k = 0; k < 5; k++) glow(g2, 2504 + k * 12, T.TABLE.top - 66, 12, [1, 0.8, 0.4], 0.9);
      if (t >= T.TEXT_AT) { const a = ss(T.TEXT_AT, T.TEXT_AT + 0.2, t); g2.fillStyle = rgba([0.7, 0.85, 1], 0.9 * a); g2.fillRect(2624, T.TABLE.top - 4, 22, 3); glow(g2, 2635, T.TABLE.top - 4, 50, [0.6, 0.78, 1], 0.6 * a); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui,
  };
}
export function drawFrame(g, t) {
  const L = lights(t), C = chars(t);
  if (t < T.FULL) {
    const z = T.CAM_TOP[2], top = [T.CAM_TOP[0], T.CAM_TOP[1] + 480 / z, z], bot = [T.CAM_HOME[0], T.CAM_HOME[1] - 480 / z, z];
    for (const [cam, y0, ui] of [[top, 0, g2 => uiTop(g2, t, top, C)], [bot, 960, g2 => uiHome(g2, t, bot, C)]]) {
      g.save(); g.beginPath(); g.rect(0, y0, 1080, 960); g.clip(); frame(g, t, T.FPS, spec(t, cam, L, C, ui)); g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#050507'; g.fillRect(0, 955, 1080, 10); g.fillStyle = rgba([1, 0.78, 0.4], 0.8); g.fillRect(0, 959, 1080, 2);
  } else {
    const cam = camAt(T.SHOTS, t); frame(g, t, T.FPS, spec(t, cam, L, C, g2 => uiFull(g2, t, cam, C)));
  }
}

// ---------- text ----------
function label(g, x, y, txt) { g.save(); g.font = '800 30px IN'; g.letterSpacing = '4px'; shadowText(g, true); g.fillStyle = 'rgba(244,241,234,0.9)'; g.fillText(txt, x, y); g.restore(); }
function speech(g, hx, hy, txt, t0, t1, t, z, gold, ylo, yhi) {          // speech bubble above a head, kept inside its half
  if (t < t0 || t > t1) return; const u = clamp((t - t0) / 0.25), a = ss(0, 0.2, t - t0) * (1 - ss(t1 - 0.3, t1, t)), s = 1.15 * (0.7 + 0.3 * eob(u));
  g.save(); g.globalAlpha = a; g.font = '800 40px IN'; const w = g.measureText(txt).width + 64, h = 78;
  const cx = clamp(hx, w * s / 2 + 30, 1050 - w * s / 2), cy = clamp(hy - 95 * s, ylo + h * s / 2 + 10, yhi);
  shadowText(g, true); g.shadowBlur = 18; g.fillStyle = gold ? GOLD : '#f4f1ea';
  g.beginPath(); g.moveTo(hx - 12, cy + h * s / 2 - 4); g.lineTo(hx + 4, hy - 30); g.lineTo(hx + 16, cy + h * s / 2 - 4); g.fill();
  g.translate(cx, cy); g.scale(s, s); rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); shadowText(g, false);
  g.fillStyle = '#121014'; g.textAlign = 'center'; g.fillText(txt, 0, 14); g.restore();
}
function bigTag(g, x, y, label, t0, t, z, gold, k = 1.5) { g.save(); g.translate(x, y); g.scale(k, k); tag(g, 0, 0, label, t0, t, z, gold); g.restore(); }
function uiTop(g, t, cam, C) {
  const z = cam[2]; label(g, 44, 70, 'WORK');
  T.BEATS.forEach(b => {
    if (C.boss) { const [x, y] = tagPos(C.boss.J, cam); speech(g, x, y, b.ask, b.t0 + 0.4, b.t0 + 2.9, t, z, false, 0, 900); }
    if (C.dw) { const [x, y] = tagPos(C.dw.J, cam); speech(g, x, y, 'YES.', b.t0 + 1.7, b.t0 + 4.4, t, z, true, 0, 900); }
  });
  if (C.dw && t >= T.GAINS[0][0] && t < 24.2) { const [x, y] = tagPos(C.dw.J, cam); const n = T.GAINS.filter(([t0]) => t >= t0).length;
    T.GAINS.forEach(([t0, l], i) => bigTag(g, x, y - 30 - (n - 1 - i) * 66, l, t0, t, z, i === 1)); }
}
function uiHome(g, t, cam, C) {
  const z = cam[2]; label(g, 44, 1030, 'HOME');
  const cap = t < T.MOVE_OUT ? T.BEATS[beatAt(t)].home : t < T.HOME_AT ? 'SHE MOVES OUT' : t >= 26.4 ? 'FINALLY HOME.' : null, t0 = t < T.MOVE_OUT ? T.BEATS[beatAt(t)].t0 + 0.3 : t < T.HOME_AT ? T.MOVE_OUT + 0.3 : 26.4;
  if (cap) bigTag(g, 540, 1100, cap, t0, t, z, false, 1.7);
  chairTags(g, t, cam, z);
}
function chairTags(g, t, cam, z) {
  if (t < 25.9) { const [x, y] = toScreen(cam, T.CHAIR_DAD + 4, 1300); bigTag(g, x, y, 'DAD', 0.6, t, z, true, 1.35); }
  if (t >= 27.6 && t < 36) { const [x, y] = toScreen(cam, T.CHAIR_HER, 1300); bigTag(g, x, y, 'HER', 27.6, t, z, true, 1.35); }
}
function uiFull(g, t, cam, C) {
  const z = cam[2]; chairTags(g, t, cam, z);
  const [px, py] = toScreen(cam, 2635, T.TABLE.top - 10); msg(g, px, py, T.TEXT, T.TEXT_AT + 0.2, 35.8, t);
  closing(g, t, 36.3, [[['EVERY ', WHITE], ['YES', GOLD]], [['COSTS YOU', WHITE]], [['A ', WHITE], ['NO.', GOLD]]]);
}
function msg(g, px, py, txt, t0, t1, t) {               // phone message card rising from the phone
  if (t < t0 || t > t1) return; const u = clamp((t - t0) / 0.35), a = ss(0, 0.25, t - t0) * (1 - ss(t1 - 0.4, t1, t));
  g.save(); g.globalAlpha = a; g.font = '700 40px IN'; const w = g.measureText(txt).width + 120, x = clamp(px, w / 2 + 30, 1050 - w / 2), y = py - 230 - 40 * eob(u);
  shadowText(g, true); g.shadowBlur = 20; g.fillStyle = '#f4f1ea'; rr(g, x - w / 2, y - 50, w, 100, 22); g.fill(); shadowText(g, false);
  g.fillStyle = '#34c759'; g.beginPath(); g.arc(x - w / 2 + 44, y, 18, 0, TAU); g.fill();
  g.fillStyle = '#121014'; g.textAlign = 'left'; g.fillText(txt, x - w / 2 + 80, y + 14);
  g.strokeStyle = 'rgba(244,241,234,0.6)'; g.lineWidth = 3; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(px, py - 8); g.lineTo(px, y + 50); g.stroke(); g.restore();
}
