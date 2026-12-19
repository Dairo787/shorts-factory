// "The Machine": a hand crank (JOB) and a coin machine being built (SYSTEM) on one night street. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, POSE, joints, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, ground, lampPole, glow, lampE, reflection, dust, sparks, shadowText, block, tag, tagPos, dayCounter, closing } from '../../lib/night.js';

const X0 = -500, X1 = 1900, LAMPS = [762, 1350], M = T.M;
const BACKWIN = [{ x: -200, y: 860, w: 110, h: 150, lit: 0.6 }, { x: 180, y: 880, w: 110, h: 150, lit: 0 }, { x: 640, y: 860, w: 110, h: 150, lit: 0.6 }, { x: 1180, y: 880, w: 110, h: 150, lit: 0 }, { x: 1450, y: 860, w: 110, h: 150, lit: 0.6 }];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: X1 - X0, top: 760, h: 18, s: 26, l: 18 }], { y0: 740, S: 1.5, seed: 91 });
  SKY = makeSkyline(2400, 29);
}
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'K' : String(n);
const on = t => ss(T.SWITCH, T.SWITCH + 0.6, t);
const partU = (id, t) => { const p = T.PARTS.find(p => p.id === id); return eob(clamp((t - p.t) / 0.35)); };
const spinAt = t => { const d = Math.max(0, t - T.SWITCH); return d < 1.5 ? 1.1 * d * d : 2.475 + 3.3 * (d - 1.5); };   // spins up to 3.3 rad/s in 1.5 s

// ---------- A: cranking with a two-bone arm ----------
function crankA(t) {
  const s = T.A_SEGS.find(s => t >= s.t0 && t < s.t1);
  if (s) { const pose = POSE[s.act](t - s.t0, s, t); return { J: joints(T.A_X, T.FEET, T.YOU_A.H, 1, pose), s }; }
  const th = TAU * T.turnsAt(t), hx = T.CRANK.x + Math.cos(th) * T.CRANK.r, hy = T.CRANK.y + Math.sin(th) * T.CRANK.r;
  const tired = ss(22, 24, t);
  const base = POSE.stand(t, { x0: T.A_X }, t), pose = { ...base, lean: 10 + 4 * Math.sin(th) + 10 * tired, head: 10 + 14 * tired };
  const J0 = joints(T.A_X, T.FEET, T.YOU_A.H, 1, pose), H = T.YOU_A.H, UA = 0.165 * H, FA = 0.16 * H;
  const dx = hx - J0.sh[0], dy = hy - J0.sh[1], d = clamp(Math.hypot(dx, dy), 10, UA + FA - 0.5), aim = Math.atan2(dx, dy) * 180 / Math.PI;
  const a1 = Math.acos((UA * UA + d * d - FA * FA) / (2 * UA * d)) * 180 / Math.PI, bend = 180 - Math.acos((UA * UA + FA * FA - d * d) / (2 * UA * FA)) * 180 / Math.PI;
  pose.uaF = aim - a1; pose.faF = bend; pose.uaB = 20; pose.faB = 40;
  return { J: joints(T.A_X, T.FEET, H, 1, pose), s: { act: 'crank' } };
}

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1380, 200]);
  g.drawImage(SKY, cam[0] - 1200 - (cam[0] - 700) * 0.3, 360 + (cam[1] - 1100) * 0.15, 2400, 440);
  g.drawImage(BR, X0, 740, X1 - X0, 640);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  ground(g, X0, X1);
  boxA(g, t); machine(g, t);
}
function boxA(g, t) {
  const B = T.BOX; g.fillStyle = '#5b3d28'; g.fillRect(B.x0, B.top, B.x1 - B.x0, T.FEET - B.top);
  g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = B.top + 22; y < T.FEET; y += 22) g.fillRect(B.x0, y, B.x1 - B.x0, 2);
  g.fillStyle = 'rgba(255,220,180,0.14)'; g.fillRect(B.x0, B.top, B.x1 - B.x0, 3);
  g.fillStyle = '#1a1210'; g.fillRect(B.x1 - 6, 1388, 8, 12);                                   // coin slot
  const th = TAU * T.turnsAt(t), C = T.CRANK; g.strokeStyle = '#2a2a2e'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(C.x, C.y); g.lineTo(C.x + Math.cos(th) * C.r, C.y + Math.sin(th) * C.r); g.stroke();
  g.fillStyle = '#8d8f96'; g.beginPath(); g.arc(C.x, C.y, 7, 0, TAU); g.fill();
  // bucket and its coins
  const n = T.COINS_A.filter(c => c + 0.35 <= t).length;
  g.fillStyle = '#3d4650'; g.beginPath(); g.moveTo(668, 1398); g.lineTo(726, 1398); g.lineTo(720, 1440); g.lineTo(674, 1440); g.fill();
  g.fillStyle = '#f2c14e'; const h = Math.min(30, n * 0.9); if (h > 1) { g.beginPath(); g.ellipse(697, 1400 - h * 0.25, 26, 5 + h * 0.15, 0, Math.PI, TAU); g.fill(); }
}
function gear(g, x, y, R, teeth, a, u) {
  if (u <= 0) return; g.save(); g.translate(x, y); g.scale(u, u); g.rotate(a);
  g.fillStyle = '#6f7480'; g.beginPath();
  for (let k = 0; k < teeth * 2; k++) { const r = k % 2 ? R : R + 9, a0 = (k / (teeth * 2)) * TAU; g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r); g.lineTo(Math.cos(a0 + TAU / teeth / 2) * r, Math.sin(a0 + TAU / teeth / 2) * r); }
  g.closePath(); g.fill(); g.fillStyle = '#4a4e57'; g.beginPath(); g.arc(0, 0, R * 0.62, 0, TAU); g.fill();
  g.strokeStyle = '#8e939e'; g.lineWidth = 4; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * TAU / 4) * R * 0.6, Math.sin(k * TAU / 4) * R * 0.6); g.stroke(); }
  g.fillStyle = '#b9bdc6'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill(); g.restore();
}
function machine(g, t) {
  const sp = spinAt(t), fr = partU('frame', t);
  if (fr > 0) { g.save(); g.globalAlpha = fr; g.fillStyle = '#3f434c';
    g.fillRect(M.x0, M.top, 16, T.FEET - M.top); g.fillRect(M.x1 - 16, M.top, 16, T.FEET - M.top); g.fillRect(M.x0, M.top, M.x1 - M.x0, 14); g.fillRect(M.x0, T.FEET - 16, M.x1 - M.x0, 16);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(M.x0, M.top, M.x1 - M.x0, 2); g.fillRect(M.x0, M.top, 2, T.FEET - M.top); g.restore(); }
  gear(g, 880, 1232, 46, 12, sp, partU('gear1', t)); gear(g, 962, 1286, 32, 9, -sp * 46 / 32 + 0.2, partU('gear2', t));
  const bu = partU('belt', t); if (bu > 0) { g.save(); g.globalAlpha = bu; g.fillStyle = '#26282d'; rr(g, 870, 1336, 170 * bu, 18, 9); g.fill();
    g.strokeStyle = '#5c616b'; g.lineWidth = 3; g.setLineDash([10, 10]); g.lineDashOffset = -sp * 30; g.beginPath(); g.moveTo(878, 1340); g.lineTo(870 + 162 * bu, 1340); g.stroke(); g.restore(); }
  const hu = partU('hopper', t); if (hu > 0) { g.save(); g.globalAlpha = hu; g.fillStyle = '#585d68'; g.beginPath(); g.moveTo(950, 1166); g.lineTo(1046, 1166); g.lineTo(1022, 1214); g.lineTo(974, 1214); g.fill();
    if (t > T.SWITCH) { g.fillStyle = '#f2c14e'; g.beginPath(); g.ellipse(998, 1170, 44, 8, 0, 0, TAU); g.fill(); } g.restore(); }
  const cu = partU('chute', t); if (cu > 0) { g.save(); g.globalAlpha = cu; g.strokeStyle = '#6f7480'; g.lineWidth = 12; g.beginPath(); g.moveTo(1040, 1352); g.lineTo(1040 + 48 * cu, 1352 + 30 * cu); g.stroke(); g.restore(); }
  const mu = partU('motor', t); if (mu > 0) { g.fillStyle = '#2f333b'; g.fillRect(826, 1380, 52 * mu, 40); g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(826, 1380, 52 * mu, 2); }
  // lever: up until the switch, then down
  const lv = ss(T.SWITCH - 0.25, T.SWITCH, t), [lx, ly] = M.lever, a = lerp(-0.35, 0.9, lv);
  g.strokeStyle = '#2a2b30'; g.lineWidth = 8; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + Math.sin(a) * 52, ly - Math.cos(a) * 52); g.stroke();
  g.fillStyle = '#c0392b'; g.beginPath(); g.arc(lx + Math.sin(a) * 52, ly - Math.cos(a) * 52, 8, 0, TAU); g.fill(); g.fillStyle = '#2a2b30'; g.fillRect(lx - 12, ly, 24, T.FEET - ly);
  // coin pile beside the chute
  const n = T.COINS_B.filter(c => c + 0.45 <= t).length, h = Math.min(70, 4 * Math.sqrt(n) * 2.2);
  if (n > 0) { g.fillStyle = '#d9a63a'; g.beginPath(); g.ellipse(1122, T.FEET, 26 + h * 0.9, h, 0, Math.PI, TAU); g.fill();
    g.fillStyle = '#f2c14e'; for (let k = 0; k < Math.min(40, n); k++) { const a2 = hash(k) * Math.PI, rr2 = (0.2 + 0.75 * hash(k + 3)); g.beginPath(); g.ellipse(1122 - Math.cos(a2) * (26 + h * 0.9) * rr2, T.FEET - Math.sin(a2) * h * rr2, 7, 3, 0, 0, TAU); g.fill(); } }
  // B's crate seat
  if (t >= 22) { g.fillStyle = '#4a3324'; g.fillRect(1140, 1394, 46, 46); g.fillStyle = 'rgba(255,220,180,0.12)'; g.fillRect(1140, 1394, 46, 2); }
}
// coins in flight
function flying(g, t) {
  for (const c of T.COINS_A) { const u = (t - c) / 0.35; if (u < 0 || u > 1) continue; const x = lerp(650, 697, u), y = 1392 - 40 * Math.sin(Math.PI * u) + 8 * u; coin(g, x, y, t * 12 + c); }
  for (const c of T.COINS_B) { const u = (t - c) / 0.45; if (u < 0 || u > 1) continue; const x = lerp(1086, 1100 + hash(c * 7) * 50, u), y = 1382 - 30 * Math.sin(Math.PI * u) + 40 * u * u; coin(g, x, y, t * 14 + c); }
}
function coin(g, x, y, a) { g.fillStyle = '#f2c14e'; g.beginPath(); g.ellipse(x, y, 7 * Math.abs(Math.cos(a)) + 1.5, 7, 0, 0, TAU); g.fill(); }
function hammer(g, b) {
  if (!b || b.s.act !== 'hammer') return; const [hx, hy] = b.J.hF, [dx, dy] = b.J.faDir;
  const ex = hx + dx * 26, ey = hy + dy * 26; g.strokeStyle = '#5a3c26'; g.lineWidth = 5; g.beginPath(); g.moveTo(hx - dx * 6, hy - dy * 6); g.lineTo(ex, ey); g.stroke();
  g.strokeStyle = '#2a2b30'; g.lineWidth = 9; g.beginPath(); g.moveTo(ex - dy * 10, ey + dx * 10); g.lineTo(ex + dy * 10, ey - dx * 10); g.stroke();
}

// ---------- lights ----------
function lights(t, a, b) {
  const pts = [], rects = [];
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 740, c: [0.55, 0.55, 0.62], I: 1 });
  for (const x of LAMPS) pts.push({ x, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.6 });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  const o = on(t); if (o > 0) { pts.push({ x: 1110, y: 1400, r: 380, c: [1, 0.78, 0.4], I: 0.7 * o }); pts.push({ x: 950, y: 1260, r: 300, c: [1, 0.8, 0.5], I: 0.35 * o }); }
  pts.push({ x: 697, y: 1410, r: 140, c: [1, 0.78, 0.4], I: 0.25 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), a = crankA(t), b = charAt(T.B, t), L = lights(t, a, b);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.28, 0.28, 0.42],
    world: g2 => world(g2, t, cam),
    items: [{ y: 1, d: g2 => figure(g2, a, L) }, { y: 1, d: g2 => { if (b) { figure(g2, b, L); hammer(g2, b); } } }, { y: 2, d: g2 => flying(g2, t) }, ...LAMPS.map(x => ({ y: 3, d: g2 => lampPole(g2, x) }))],
    emissive: g2 => {
      for (const x of LAMPS) { lampE(g2, x, 1); reflection(g2, x, 1, [1, 0.8, 0.55], 26, t); }
      const o = on(t); if (o > 0) { glow(g2, 1122, 1425, 120, [1, 0.78, 0.38], 0.35 * o); reflection(g2, 1110, 0.7 * o, [1, 0.78, 0.4], 90, t);
        const blink = 0.6 + 0.4 * Math.sin(t * 8); glow(g2, 870, 1392, 16, [0.3, 1, 0.45], blink * o); }
      else if (partU('motor', t) > 0) glow(g2, 870, 1392, 12, [1, 0.25, 0.2], 0.7);
      for (const p of T.PARTS) sparks(g2, ...{ frame: [930, 1300], gear1: [880, 1232], gear2: [962, 1286], belt: [950, 1345], hopper: [998, 1190], chute: [1060, 1365], motor: [850, 1400] }[p.id], p.t, t);
      for (const s of T.B.segs) if (s.hits) for (const h of s.hits) sparks(g2, s.x0 + 50, 1300, h, t, [1, 0.8, 0.5], 6, 0.4);
      if (o > 0) for (const c of T.COINS_B) { const u = (t - c - 0.45) / 0.3; if (u > 0 && u < 1) glow(g2, 1110 + hash(c * 7) * 40, 1420, 26, [1, 0.85, 0.45], 0.6 * (1 - u)); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, a, b),
  });
}

// ---------- text ----------
function bubble(g, hx, hy, txt, t0, t1, t, z, gold = false, dy = 100) {
  if (t < t0 || t > t1) return; const u = clamp((t - t0) / 0.25), a = ss(0, 0.2, t - t0) * (1 - ss(t1 - 0.3, t1, t)), s = (0.95 + 0.15 * Math.min(z, 2)) * (0.7 + 0.3 * eob(u));
  g.save(); g.globalAlpha = a; g.font = '800 38px IN'; const w = g.measureText(txt).width + 60, h = 74, cx = clamp(hx, w * s / 2 + 30, 1050 - w * s / 2), cy = hy - dy * s;
  shadowText(g, true); g.shadowBlur = 18; g.fillStyle = gold ? GOLD : '#f4f1ea';
  g.beginPath(); g.moveTo(hx - 10, cy + h * s / 2 - 4); g.lineTo(hx + 2, hy - 22); g.lineTo(hx + 14, cy + h * s / 2 - 4); g.fill();
  g.translate(cx, cy); g.scale(s, s); rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); shadowText(g, false); g.fillStyle = '#121014'; g.textAlign = 'center'; g.fillText(txt, 0, 13); g.restore();
}
function big(g, x, y, label, t0, t, z, gold, k = 1.45) { g.save(); g.translate(clamp(x, 300, 780), y); g.scale(k, k); tag(g, 0, 0, label, t0, t, z, gold); g.restore(); }
function ui(g, t, cam, a, b) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id;
  block(g, t, 0.3, 3.4, [[['SAME ', WHITE], ['WORK.', GOLD]]], 330, 96, 0);
  dayCounter(g, t, T.BUILD[0], T.BUILD[1], 'MONTH ', 1, 12, 18.9);
  dayCounter(g, t, 22.0, 29.8, 'YEAR ', 2, 5, 30.0);
  if (id !== 'end') {
    const vis = x => x > 40 && x < 1040;                // only label people who are in frame
    const [ax, ay] = tagPos(a.J, cam); if (vis(ax)) big(g, ax, ay - 8, 'JOB  $' + fmt(T.moneyA(t)), 0.5, t, z, false, 1.3);
    if (b) { const [bx, by] = tagPos(b.J, cam); if (vis(bx)) big(g, bx, by - 8, 'SYSTEM  $' + fmt(T.moneyB(t)), 0.8, t, z, true, 1.3); }
  }
  const [ax, ay] = tagPos(a.J, cam);
  bubble(g, ax, ay - 70, 'GET A REAL JOB!', 11.8, 14.0, t, z);
  bubble(g, ax, ay - 70, 'I NEED A BREAK.', 26.3, 29.0, t, z);
  if (id === 'stop') { const [px, py] = toScreen(cam, 595, 1392); big(g, px, py, 'STOPS. $0', 26.6, t, z, false, 1.2);
    const [qx, qy] = toScreen(cam, 1120, 1478); big(g, qx, qy, 'STILL PAYING', 27.3, t, z, true, 1.2);
    if (b) { const [hx, hy] = tagPos(b.J, cam); g.save(); g.font = '800 34px IN'; g.fillStyle = 'rgba(244,241,234,0.8)'; for (let k = 0; k < 3; k++) { const u = ((t * 0.6 + k / 3) % 1); g.globalAlpha = Math.sin(Math.PI * u); g.fillText('z', hx + 30 + u * 40, hy - 60 - u * 80); } g.restore(); }
  }
  if (id === 'money') { const [px, py] = toScreen(cam, 560, 1478); big(g, px, py, 'STOPS WHEN HE STOPS', 30.3, t, z, false, 1.35);
    const [qx, qy] = toScreen(cam, 1060, 1540); big(g, qx, qy, 'PAYS WHILE HE SLEEPS', 30.9, t, z, true, 1.35); }
  closing(g, t, 36.3, [[["DON'T JUST BUILD", WHITE]], [['A JOB.', WHITE]], [['BUILD A ', WHITE], ['SYSTEM.', GOLD]]]);
}
