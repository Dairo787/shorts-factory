// "One Good Hour": one living room at night. Door and couch on the left, a big wall clock in the middle whose
// evening half (6 to 12) is six glowing hour wedges, a desk with a lamp on the right. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, shadowText, block, tag, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1900, F = T.FEET, [CX, CY] = T.CLOCK, R = T.CR, STACK = [835, 1370], PEND = [240, 1120];
export function init() { initPost(); }
const AMBER = [1, 0.66, 0.3], GOLDC = [1, 0.8, 0.38], DEAD = [0.2, 0.22, 0.3];
const lampLv = t => (t < T.LAMP_ON ? 0 : t < T.LAMP_ON + 0.25 ? (Math.sin((t - T.LAMP_ON) * 70) > 0 ? 1 : 0.3) : 1);
const phoneOn = t => t >= 2.7 && t < T.PHONE_DOWN;
// each evening hour k (6..11): amber while still ahead of the hand, dead once scrolled away, gold once used
function wedge(k, t) {
  const h = T.hourAt(t);
  if (k === 11) { const g = ss(T.LAMP_ON, T.LAMP_ON + 0.8, t); return { col: AMBER.map((v, i) => lerp(v, GOLDC[i], g)), lv: 0.75 + 0.35 * g }; }
  const gi = k === 10 ? ss(T.RECLAIM[0], T.RECLAIM[0] + 0.5, t) : k === 9 ? ss(T.RECLAIM[1], T.RECLAIM[1] + 0.5, t) : 0;
  if (gi > 0) return { col: DEAD.map((v, i) => lerp(v, GOLDC[i], gi)), lv: lerp(0.25, 1.1, gi) };
  const alive = 1 - ss(k + 0.85, k + 1, h);
  return { col: DEAD.map((v, i) => lerp(v, AMBER[i], alive)), lv: lerp(0.25, 0.75, alive) };
}
const ang = h => h / 12 * TAU - Math.PI / 2;
function litCount(t) { let n = 0; for (let k = 6; k < 12; k++) n += clamp((wedge(k, t).lv - 0.25) / 0.6); return n; }

// ---------- set ----------
function clock(g, t) {
  g.fillStyle = '#16110e'; g.beginPath(); g.arc(CX, CY, R + 12, 0, TAU); g.fill();
  g.fillStyle = '#e9e0cf'; g.beginPath(); g.arc(CX, CY, R, 0, TAU); g.fill();
  for (let k = 6; k < 12; k++) { const w = wedge(k, t), c = w.col.map(v => Math.min(1, v * (0.55 + 0.5 * w.lv)));
    g.fillStyle = rgba(c); g.beginPath(); g.moveTo(CX, CY); g.arc(CX, CY, R - 8, ang(k) + 0.02, ang(k + 1) - 0.02); g.closePath(); g.fill(); }
  g.fillStyle = '#2a2018'; for (let k = 0; k < 12; k++) { const a = ang(k), L = k % 3 ? 10 : 18; g.save(); g.translate(CX + Math.cos(a) * (R - 4 - L / 2), CY + Math.sin(a) * (R - 4 - L / 2)); g.rotate(a); g.fillRect(-L / 2, -2.5, L, 5); g.restore(); }
  const h = T.hourAt(t), hand = (a, L, w) => { g.lineWidth = w; g.strokeStyle = '#120d0a'; g.lineCap = 'round'; g.beginPath(); g.moveTo(CX - Math.cos(a) * 12, CY - Math.sin(a) * 12); g.lineTo(CX + Math.cos(a) * L, CY + Math.sin(a) * L); g.stroke(); };
  hand(ang(h), R * 0.6, 11); hand(ang(h * 12), R * 0.86, 6);
  g.fillStyle = '#120d0a'; g.beginPath(); g.arc(CX, CY, 10, 0, TAU); g.fill();
}
function world(g, t) {
  g.fillStyle = '#3f3140'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 44) g.fillRect(x, 0, 14, F);
  g.fillStyle = '#241a17'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // front door (left)
  g.fillStyle = '#17110f'; g.fillRect(-20, 1176, 160, 264); g.fillStyle = '#3a2619'; g.fillRect(-6, 1190, 132, 250);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(10, 1210, 100, 90); g.fillRect(10, 1325, 100, 100); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(112, 1320, 5, 0, TAU); g.fill();
  // window over the desk: city at night
  g.fillStyle = '#17110f'; g.fillRect(946, 1000, 210, 230); g.fillStyle = '#1a2146'; g.fillRect(958, 1012, 186, 206);
  for (let k = 0; k < 6; k++) { const x = 960 + k * 32, h = 50 + hash(k + 3) * 90; g.fillStyle = '#10142c'; g.fillRect(x, 1218 - h, 28, h);
    for (let j = 0; j < 4; j++) if (hash(k * 7 + j) > 0.45) { g.fillStyle = 'rgba(255,200,120,0.7)'; g.fillRect(x + 6 + (j % 2) * 10, 1222 - h + 10 + j * 14, 5, 7); } }
  g.fillStyle = '#17110f'; g.fillRect(1047, 1012, 8, 206); g.fillRect(958, 1108, 186, 7); g.fillStyle = '#2b2522'; g.fillRect(936, 1228, 230, 12);
  clock(g, t);
  // pendant lamp over the couch
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(PEND[0], -400); g.lineTo(PEND[0], PEND[1] - 28); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(PEND[0] - 34, PEND[1]); g.lineTo(PEND[0] + 34, PEND[1]); g.lineTo(PEND[0] + 13, PEND[1] - 28); g.lineTo(PEND[0] - 13, PEND[1] - 28); g.fill();
  // couch (back and arms) and side table
  g.fillStyle = '#4b2f36'; rr(g, 120, 1296, 250, 100, 16); g.fill(); g.fillStyle = '#5a3840'; g.fillRect(120, 1388, 250, 30);
  g.fillStyle = '#43292f'; rr(g, 104, 1344, 34, 78, 10); g.fill(); rr(g, 352, 1344, 34, 78, 10); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(120, 1418, 250, 22); g.fillStyle = '#1c1311'; g.fillRect(132, 1418, 8, 22); g.fillRect(352, 1418, 8, 22);
  const [ta, tb] = T.TABLE; g.fillStyle = '#3b2a1e'; g.fillRect(ta, 1366, tb - ta, 8); g.fillStyle = '#2a1c13'; g.fillRect(ta + 6, 1374, 6, 66); g.fillRect(tb - 12, 1374, 6, 66);
  // desk, chair, lamp, notebook, page stack
  const [da, db] = T.DESK; g.fillStyle = '#3b2a1e'; g.fillRect(da, 1370, db - da, 10); g.fillStyle = '#2a1c13'; g.fillRect(da + 10, 1380, 9, 60); g.fillRect(db - 19, 1380, 9, 60);
  g.fillStyle = '#2a1c13'; g.fillRect(572, 1394, 70, 8); g.fillRect(576, 1402, 6, 38); g.fillRect(632, 1402, 6, 38); g.fillRect(568, 1330, 7, 68);
  const [lx, ly] = T.LAMP; g.fillStyle = '#18140f'; g.fillRect(lx - 18, 1364, 36, 6); g.strokeStyle = '#18140f'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(lx, 1366); g.lineTo(lx - 10, 1318); g.lineTo(lx + 8, ly - 4); g.stroke();
  g.fillStyle = '#231b16'; g.save(); g.translate(lx + 12, ly); g.rotate(0.5); g.beginPath(); g.moveTo(-22, 14); g.lineTo(22, 14); g.lineTo(9, -12); g.lineTo(-9, -12); g.fill(); g.restore();
  if (t >= 22.8) { g.fillStyle = '#efe7d6'; g.fillRect(712, 1364, 64, 6); g.fillStyle = 'rgba(40,30,20,0.5)'; for (let k = 0; k < 3; k++) g.fillRect(716 + k * 18, 1366, 12, 1.5); }
  const n = T.pagesAt(t), hgt = 2 + n * 0.56;
  for (let k = 0; k < n; k++) { const y = STACK[1] - 2 - k * 0.56; g.fillStyle = k % 9 === 8 ? '#cfc6b4' : '#ece4d3'; g.fillRect(STACK[0] - 34 + (hash(k) - 0.5) * 3, y - 2, 68, 2.2); }
  if (n > 0) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(STACK[0] + 14, STACK[1] - hgt, 20, hgt); }
}
function phone(g, st, t) {
  if (phoneOn(t) && st) { const [x, y] = st.J.hF; g.save(); g.translate(x + 2, y - 6); g.rotate(-0.35); g.fillStyle = '#0c0c10'; rr(g, -8, -14, 16, 28, 3); g.fill(); g.fillStyle = '#7fa6ff'; g.fillRect(-6, -11, 12, 21); g.restore(); }
  if (t >= T.PHONE_DOWN) { g.fillStyle = '#0c0c10'; rr(g, 392, 1360, 30, 6, 2); g.fill(); }
}

// ---------- lights ----------
function lights(t, st) {
  const pts = [], rects = [], ll = lampLv(t), lc = litCount(t);
  pts.push({ x: PEND[0], y: PEND[1] + 20, r: 560, c: [1, 0.78, 0.52], I: 0.55 });
  pts.push({ x: CX, y: CY, r: 260 + 50 * lc, c: [1, 0.72, 0.38], I: 0.12 + 0.09 * lc });
  if (phoneOn(t) && st) pts.push({ x: st.J.hF[0], y: st.J.hF[1] - 10, r: 240, c: [0.45, 0.62, 1], I: 0.7 });
  if (ll > 0) pts.push({ x: 735, y: 1330, r: 520, c: [1, 0.76, 0.45], I: 0.85 * ll });
  pts.push({ x: 1050, y: 1110, r: 220, c: [0.45, 0.55, 1], I: 0.25 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t, st), ll = lampLv(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.27, 0.25, 0.35],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) { figure(g2, st, L, { cap: true, noShadow: ['write', 'sit'].includes(st.s.act) }); phone(g2, st, t); } } }],
    emissive: g2 => {
      glow(g2, PEND[0], PEND[1] + 4, 70, [1, 0.85, 0.6], 0.6);
      for (let k = 6; k < 12; k++) { const w = wedge(k, t); if (w.lv <= 0.3) continue; const a = (ang(k) + ang(k + 1)) / 2, m = (w.lv - 0.25) / 0.85;
        glow(g2, CX + Math.cos(a) * R * 0.55, CY + Math.sin(a) * R * 0.55, 70 + 40 * m, w.col, 0.22 * m); }
      glow(g2, CX, CY, 220, [1, 0.7, 0.35], 0.04 * litCount(t));
      if (phoneOn(t) && st) glow(g2, st.J.hF[0], st.J.hF[1] - 8, 40, [0.5, 0.68, 1], 0.6);
      if (ll > 0) { const [lx, ly] = T.LAMP; glow(g2, lx + 18, ly + 12, 46, [1, 0.88, 0.62], 0.9 * ll);
        const cone = g2.createLinearGradient(0, ly + 10, 0, 1372); cone.addColorStop(0, `rgba(255,205,140,${0.28 * ll})`); cone.addColorStop(1, 'rgba(255,190,120,0.04)');
        g2.fillStyle = cone; g2.beginPath(); g2.moveTo(lx + 8, ly + 16); g2.lineTo(lx + 32, ly + 6); g2.lineTo(860, 1372); g2.lineTo(690, 1372); g2.fill(); }
      const n = T.pagesAt(t); if (n > 0) glow(g2, STACK[0], STACK[1] - n * 0.28, 50 + n * 0.7, [1, 0.8, 0.45], 0.14 + 0.002 * n);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 0.9, size = 40) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function hourCounter(g, t, t0, tEnd) {
  if (t < t0 || t > tEnd) return; const n = Math.floor(T.hourAt(t) + 0.02), a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [[String(n), GOLD], [' PM', WHITE]], 0, 0, 104); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id;
  block(g, t, 0.3, 4.3, [[['6 PM.', WHITE]], [['SIX ', WHITE], ['FREE', GOLD], [' HOURS.', WHITE]]], 300, 92, 104);
  hourCounter(g, t, 4.6, 12.5);
  if (id === 'scroll' && st) for (const s of T.SWIPES) float(g, cam, st.J.hF[0] + 30, st.J.hF[1] - 50, '+1 VIDEO', '#9cc3ff', s, t);
  block(g, t, 12.8, 16.5, [[['11 PM.', WHITE]], [['ONE', GOLD], [' HOUR LEFT.', WHITE]]], 300, 96, 106);
  block(g, t, T.PHONE_DOWN + 0.1, 22.9, [[['PHONE ', WHITE], ['DOWN.', GOLD]]], 330, 100, 0);
  block(g, t, 23.2, 26.7, [[['ONE ', WHITE], ['GOOD', GOLD], [' HOUR.', WHITE]]], 330, 100, 0);
  if (id === 'work' && t >= T.PAGE1) { const [x, y] = toScreen(cam, STACK[0], STACK[1] - 60); tag(g, x, y, 'PAGE 1', T.PAGE1, t, Math.min(z, 1.6), true); }
  dayCounter(g, t, 27.0, T.DAYS[1], 'DAY ', 1, 100, 31.0);
  if (id === 'days') { const n = T.pagesAt(t), [x, y] = toScreen(cam, STACK[0], STACK[1] - 50 - n * 0.56); tag(g, clamp(x, 170, 910), y, n + (n === 1 ? ' PAGE' : ' PAGES'), 27.1, t, Math.min(z, 1.6), true); }
  closing(g, t, 31.5, [[["YOU DON'T NEED", WHITE]], [['MORE TIME.', WHITE]], [['JUST ONE ', WHITE], ['GOOD HOUR.', GOLD]]]);
}
