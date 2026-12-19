// "Lights On": world, actors, lighting and text for the Glow of Wealth night-parable test.
// One detailed street set; every shot is a camera framing of it. Light is a half-res light map multiplied over the
// frame, then emissive glows are added on top (bulbs, neon, lamp cone, wet-street reflections).
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rng, rgba, POSE, blendPose, joints, aimArm, drawFigure, rr, textRow, makeGrain, makeVignette } from './engine.js';

const GOLD = '#FFB547', WHITE = '#FFFFFF';
let BR, SKY, GRAIN, VIG, LM, lg;
for (const s of T.CHAR.habits.segs) if (s.act === 'hammer') s.hits = T.HAMMER_HITS;

export function init() {
  BR = makeBricks(); SKY = makeSkyline(); GRAIN = makeGrain(); VIG = makeVignette();
  LM = document.createElement('canvas'); LM.width = 540; LM.height = 960; lg = LM.getContext('2d');
}

// ---------------- set pieces (pre-rendered once) ----------------
function makeBricks() {
  const S = 2, y0 = 400, c = document.createElement('canvas'); c.width = 1080 * S; c.height = (1380 - y0) * S;
  const g = c.getContext('2d'); const R = rng(7); g.scale(S, S); g.translate(0, -y0);
  for (const b of [{ x0: 0, x1: 532, top: 430, h: 12, s: 34, l: 22 }, { x0: 548, x1: 1080, top: 470, h: 24, s: 24, l: 20 }]) {
    g.fillStyle = `hsl(${b.h},${b.s - 10}%,${b.l - 9}%)`; g.fillRect(b.x0, b.top, b.x1 - b.x0, 1380 - b.top);
    const bw = 46, bh = 19;
    for (let y = b.top + 24, row = 0; y < 1380; y += bh, row++) {
      for (let x = b.x0 - (row % 2 ? bw / 2 : 0); x < b.x1; x += bw) {
        const xa = Math.max(b.x0, x + 1.5), xb = Math.min(b.x1, x + bw - 1.5); if (xb <= xa) continue;
        g.fillStyle = `hsl(${b.h + (R() - 0.5) * 10},${b.s + (R() - 0.5) * 8}%,${b.l + (R() - 0.5) * 7}%)`;
        g.fillRect(xa, y + 1.5, xb - xa, bh - 3);
        g.fillStyle = 'rgba(255,230,200,0.05)'; g.fillRect(xa, y + 1.5, xb - xa, 1.2);
      }
    }
    for (let k = 0; k < 26; k++) {                               // grime and wear
      const x = b.x0 + R() * (b.x1 - b.x0), y = b.top + R() * (1380 - b.top), r = 30 + R() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${0.08 + R() * 0.12})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    g.fillStyle = `hsl(${b.h},${b.s - 12}%,${b.l - 4}%)`; g.fillRect(b.x0 - 8, b.top, b.x1 - b.x0 + 16, 24);
    g.fillStyle = 'rgba(255,235,210,0.10)'; g.fillRect(b.x0 - 8, b.top, b.x1 - b.x0 + 16, 3);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(b.x0 - 8, b.top + 24, b.x1 - b.x0 + 16, 5);
    const gr = g.createLinearGradient(0, 1250, 0, 1380); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)');
    g.fillStyle = gr; g.fillRect(b.x0, 1250, b.x1 - b.x0, 130);
  }
  g.fillStyle = '#1c1715'; g.fillRect(530, 425, 20, 960); g.fillStyle = 'rgba(255,230,200,0.06)'; g.fillRect(530, 425, 3, 960);
  return c;
}
function makeSkyline() {
  const c = document.createElement('canvas'); c.width = 1800; c.height = 440; const g = c.getContext('2d'); const R = rng(21);
  for (const L of [{ col: '#1a2146', hmin: 160, hmax: 400, win: 0.1 }, { col: '#11162f', hmin: 90, hmax: 260, win: 0.16 }]) {
    let x = 0;
    while (x < 1800) {
      const w = 50 + R() * 110, h = L.hmin + R() * (L.hmax - L.hmin); g.fillStyle = L.col; g.fillRect(x, 440 - h, w, h);
      if (R() < 0.3) g.fillRect(x + w * 0.4, 440 - h - 30, 4, 30);
      for (let wy = 440 - h + 12; wy < 430; wy += 16) for (let wx = x + 8; wx < x + w - 8; wx += 13)
        if (R() < L.win) { g.fillStyle = `rgba(255,${190 + R() * 40 | 0},120,${0.35 + R() * 0.5})`; g.fillRect(wx, wy, 5, 7); g.fillStyle = L.col; }
      x += w + R() * 14;
    }
  }
  return c;
}

// ---------------- geometry ----------------
const cat = (a, b, sag, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u)];
const WA = [[875, 1206], [1036, 1126], 18], WAWN = [[600, 1164], [872, 1164], 6], WC = [[592, 866], [1032, 866], 34];
const BP = [[875, 1218]];
for (const u of [0.26, 0.52, 0.78]) { const p = cat(WA[0], WA[1], WA[2], u); BP.push([p[0], p[1] + 10]); }
for (let k = 0; k < 8; k++) { const p = cat(WAWN[0], WAWN[1], WAWN[2], (k + 0.5) / 8); BP.push([p[0], p[1] + 10]); }
for (let k = 0; k < 14; k++) { const p = cat(WC[0], WC[1], WC[2], (k + 0.5) / 14); BP.push([p[0], p[1] + 10]); }
const MQ = []; {
  const x0 = 58, x1 = 482, y0 = 878, y1 = 1002, per = 2 * (x1 - x0 + y1 - y0);
  for (let i = 0; i < T.MARQ_N; i++) { let d = i / T.MARQ_N * per; const wTop = x1 - x0, h = y1 - y0;
    MQ.push(d < wTop ? [x0 + d, y0] : d < wTop + h ? [x1, y0 + d - wTop] : d < 2 * wTop + h ? [x1 - (d - wTop - h), y1] : [x0, y1 - (d - 2 * wTop - h)]); }
}
const UPPER = [
  { x: 100, y: 560, w: 130, h: 190, lit: t => 0.75 }, { x: 302, y: 560, w: 130, h: 190, lit: t => 0 },
  { x: 632, y: 600, w: 130, h: 190, lit: t => (t >= 24.6 ? 0.85 : 0) }, { x: 850, y: 600, w: 130, h: 190, lit: t => 0.55 },
];

// ---------------- state ----------------
const POPMAP = new Map(T.POPS);
const bulbLv = (i, t) => { const on = T.BULB_ON[i]; if (t < on) return 0; const u = t - on; return Math.min(1, u / 0.08) * (1 + 0.7 * Math.exp(-u * 9)); };
function marqLv(i, t) {
  const die = POPMAP.has(i) ? POPMAP.get(i) : i === T.LAST ? T.LAST_DIE : T.OTHERS_DIE;
  if (t >= die) return 0;
  if (i === T.LAST && t > 8.6) { if (t < 21.0) return 0.75; const f = hash(Math.floor(t * 22) + 3); return f > 0.55 ? 0.9 : f > 0.3 ? 0.25 : 0.04; }
  return 0.7 + 0.3 * Math.sin(t * 9 - i * 1.5708);
}
const neonLv = t => (t < T.NEON_FLICK ? 0.94 + 0.06 * hash(Math.floor(t * 30)) : t < T.NEON_OFF ? (hash(Math.floor(t * 30) + 9) > 0.45 ? 1 : 0.08) : 0);
const lPoleLv = t => (t < T.LPOLE_POP ? 1 : t >= T.LPOLE_ON ? Math.min(1, (t - T.LPOLE_ON) / 0.08) * (1 + 0.9 * Math.exp(-(t - T.LPOLE_ON) * 6)) : 0);
const lInt = t => (t < 5 ? 1 : t < 8.6 ? lerp(1, 0.12, ss(5, 8.4, t)) : 0);
const rInt = t => ss(19.75, 20.1, t);
const rSign = t => (t >= 24.6 ? 1 : 0);
const awn = t => ss(T.AWNING, T.AWNING + 0.45, t);
const rainOn = t => t >= 11.6 && t < 14.6;

function camAt(t) {
  const k = T.shotAt(t).cam; if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const u = eio(clamp((t - k[i][0]) / (k[i + 1][0] - k[i][0]))); return [1, 2, 3].map(j => lerp(k[i][j], k[i + 1][j], u)); }
  return k[k.length - 1].slice(1);
}

// ---------------- characters ----------------
function segPose(c, s, t) {
  const u = clamp((t - s.t0) / Math.max(1e-6, s.t1 - s.t0));
  const x = s.x1 != null ? lerp(s.x0, s.x1, s.act === 'walk' ? u : eio(u)) : s.x0;
  const ph = s.act === 'walk' ? Math.PI * Math.abs(x - s.x0) / (T.STEP * c.H) : 0;
  let pose = POSE[s.act](t - s.t0, s, t, ph); const lift = s.crate ? 0.3 * c.H : 0;
  if (s.target) { const J0 = joints(x, c.y, c.H, s.face, pose, lift), k = ss(0, 0.35, t - s.t0); pose = { ...pose, uaF: lerp(pose.uaF, aimArm(J0, s.target[0], s.target[1]), k), faF: lerp(pose.faF, 4, k) }; }
  if (s.carry) pose = { ...pose, uaF: 28, faF: 72 };
  return { x, pose, lift };
}
function charAt(c, t) {
  const segs = c.segs; let i = 0; for (let j = 0; j < segs.length; j++) if (segs[j].t0 <= t) i = j;
  const s = segs[i]; if (s.act === 'off') return null;
  const cur = segPose(c, s, t); let pose = cur.pose;
  if (i > 0 && segs[i - 1].act !== 'off') { const k = (t - s.t0) / 0.28; if (k < 1) pose = blendPose(segPose(c, segs[i - 1], s.t0 - 1e-4).pose, pose, ss(0, 1, k)); }
  return { J: joints(cur.x, c.y, c.H, s.face, pose, cur.lift), s };
}
function rimsFor(J, L) {
  const cx = (J.hip[0] + J.neck[0]) / 2, cy = (J.hip[1] + J.neck[1]) / 2, out = [];
  for (const p of L.pts) { const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy); if (d > p.r || d < 1) continue;
    const c = p.I * Math.pow(1 - d / p.r, 1.4); out.push({ dx: dx / d, dy: dy / d, a: Math.min(1, c * 2.6), col: rgba(p.c.map(v => lerp(v, 1, 0.35))), c }); }
  return out.sort((a, b) => b.c - a.c).slice(0, 2);
}

// ---------------- world (pre-light) ----------------
function world(g, t, cx, cy, z) {
  const sky = g.createLinearGradient(0, -300, 0, 560);
  sky.addColorStop(0, '#1d2556'); sky.addColorStop(0.55, '#2e2f63'); sky.addColorStop(1, '#6d4a78');
  g.fillStyle = sky; g.fillRect(-900, -1200, 2900, 1780);
  g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(196, 168, 24, 0, TAU); g.fill();
  g.drawImage(SKY, -360 + (cx - 540) * 0.35, 150 + (cy - 1000) * 0.18, 1800, 440);
  g.drawImage(BR, 0, 400, 1080, 980);
  for (const w of UPPER) upperWindow(g, w, t);
  leftShop(g, t); rightShop(g, t); ground(g, t);
}
function upperWindow(g, w, t) {
  g.fillStyle = '#17110f'; g.fillRect(w.x - 10, w.y - 10, w.w + 20, w.h + 20);
  const lit = w.lit(t);
  if (lit) { const gr = g.createLinearGradient(0, w.y, 0, w.y + w.h); gr.addColorStop(0, '#f6c98a'); gr.addColorStop(1, '#c47a40'); g.fillStyle = gr; }
  else g.fillStyle = '#10131d';
  g.fillRect(w.x, w.y, w.w, w.h);
  if (lit) { g.fillStyle = 'rgba(120,50,30,0.55)'; g.fillRect(w.x, w.y, w.w * 0.22, w.h); g.fillRect(w.x + w.w * 0.78, w.y, w.w * 0.22, w.h); }
  else { g.fillStyle = 'rgba(160,180,255,0.07)'; g.beginPath(); g.moveTo(w.x, w.y + w.h * 0.6); g.lineTo(w.x + w.w * 0.5, w.y); g.lineTo(w.x + w.w * 0.75, w.y); g.lineTo(w.x, w.y + w.h); g.fill(); }
  g.fillStyle = '#17110f'; g.fillRect(w.x + w.w / 2 - 3, w.y, 6, w.h); g.fillRect(w.x, w.y + w.h * 0.45, w.w, 5);
  g.fillStyle = '#2b2522'; g.fillRect(w.x - 16, w.y + w.h + 8, w.w + 32, 10);
}
function leftShop(g, t) {
  g.fillStyle = '#141016'; rr(g, 52, 872, 436, 136, 6); g.fill(); g.strokeStyle = '#2c2430'; g.lineWidth = 4; g.stroke();
  g.font = '800 46px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#3d2b37'; g.strokeText('GRAND OPENING', 270, 942); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (const [x, y] of MQ) { g.fillStyle = '#2a2427'; g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill(); }
  if (t >= 20.4) { g.strokeStyle = 'rgba(200,200,220,0.35)'; g.lineWidth = 1; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(482, 1002); g.lineTo(482 - 70 * Math.cos(k * 0.27), 1002 + 70 * Math.sin(k * 0.27)); g.stroke(); }
    for (let r = 14; r < 70; r += 14) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 0.27; const x = 482 - r * Math.cos(a), y = 1002 + r * Math.sin(a); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
  g.fillStyle = '#1b1513'; g.fillRect(50, 1012, 440, 350);
  const iw = [72, 1032, 260, 300];
  const gr = g.createLinearGradient(0, iw[1], 0, iw[1] + iw[3]); gr.addColorStop(0, '#c9d6ee'); gr.addColorStop(0.75, '#8d9ab8'); gr.addColorStop(1, '#5d6478');
  g.fillStyle = gr; g.fillRect(...iw);
  g.fillStyle = 'rgba(40,46,64,0.55)'; for (const y of [1110, 1180, 1250]) g.fillRect(iw[0] + 10, y, iw[2] - 20, 5);
  for (const x of [120, 200, 280]) { g.fillStyle = '#f3f7ff'; g.beginPath(); g.arc(x, 1046, 6, 0, TAU); g.fill(); }
  const ca = 1 - ss(4.6, 6.4, t);
  if (ca > 0) { g.save(); g.globalAlpha = ca; [[118, 0.5], [184, 2.2], [252, 3.9]].forEach(([x, ph]) => drawFigure(g, joints(x, 1330, 118, 1, POSE.cheer(0, { ph }, t)), [], { noShadow: true, dark: '#20242f' })); g.restore(); }
  g.fillStyle = `rgba(6,8,14,${0.88 * (1 - lInt(t))})`; g.fillRect(...iw);
  if (t >= 20.4) { g.fillStyle = 'rgba(30,26,30,0.9)'; g.fillRect(100, 1270, 70, 50); g.fillRect(180, 1290, 50, 30); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(100, 1270, 70, 3); }
  if (t >= 24.6) { g.fillStyle = '#e9e4da'; g.fillRect(150, 1130, 112, 70); g.fillStyle = '#b3262f'; g.font = '800 22px IT'; g.textAlign = 'center'; g.fillText('FOR', 206, 1160); g.fillText('RENT', 206, 1186); g.textAlign = 'left'; }
  glass(g, ...iw);
  g.fillStyle = '#1b1513'; g.fillRect(352, 1026, 122, 336); g.fillStyle = '#0f1118'; g.fillRect(368, 1044, 90, 160);
  g.fillStyle = gr; g.globalAlpha = 0.6; g.fillRect(368, 1044, 90, 160); g.globalAlpha = 1; glass(g, 368, 1044, 90, 160);
  g.fillStyle = '#b89a62'; g.fillRect(372, 1220, 6, 30);
}
function rightShop(g, t) {
  g.fillStyle = '#1a1411'; rr(g, 584, 874, 452, 132, 4); g.fill(); g.strokeStyle = '#2e2520'; g.lineWidth = 4; g.stroke();
  if (rSign(t)) { g.font = '800 64px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8a64a'; g.fillText('DAILY BREW', 810, 942); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
  g.fillStyle = '#1b1513'; g.fillRect(584, 1050, 452, 312);
  const iw = [604, 1168, 262, 172];
  const gr = g.createLinearGradient(0, iw[1], 0, iw[1] + iw[3]); gr.addColorStop(0, '#f0b874'); gr.addColorStop(0.7, '#b8693a'); gr.addColorStop(1, '#6e3a22');
  g.fillStyle = gr; g.fillRect(...iw);
  g.fillStyle = 'rgba(60,30,18,0.6)'; g.fillRect(iw[0] + 8, 1220, iw[2] - 16, 4);
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#8a4f2a' : '#a7643a'; g.fillRect(iw[0] + 16 + k * 34, 1204, 14, 16); }
  g.fillStyle = `rgba(10,7,6,${0.9 * (1 - rInt(t))})`; g.fillRect(...iw);
  if (rInt(t) > 0) {
    for (const x of [680, 790]) { g.strokeStyle = '#2a1a12'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 1168); g.lineTo(x, 1186); g.stroke(); g.fillStyle = '#3a2416'; g.beginPath(); g.arc(x, 1194, 10, Math.PI, TAU); g.fill(); }
    if (t >= 24.6) { [[668, 0.4, 1], [812, 2.1, -1]].forEach(([x, ph, f]) => drawFigure(g, joints(x, 1338, 112, f, POSE.sit(0, { ph }, t)), [], { noShadow: true, dark: '#2a1810' }));
      g.fillStyle = '#2a1810'; g.fillRect(712, 1286, 56, 6); g.fillRect(737, 1290, 6, 48); }
  }
  glass(g, ...iw);
  if (t >= 24.6) { g.save(); g.font = '800 22px IT'; g.fillStyle = '#ff9a4a'; g.textAlign = 'center'; g.fillText('OPEN', 836, 1262); g.restore(); }
  g.fillStyle = '#2a1e17'; g.fillRect(892, 1068, 122, 294); g.fillStyle = gr; g.fillRect(908, 1086, 90, 116); g.fillStyle = `rgba(10,7,6,${0.9 * (1 - rInt(t))})`; g.fillRect(908, 1086, 90, 116); glass(g, 908, 1086, 90, 116);
  g.fillStyle = '#c9a15c'; g.fillRect(902, 1220, 6, 30);
  const a = awn(t);
  if (a > 0) {
    const y0 = 1100, h = 62 * a, n = 9, w = 280 / n;
    for (let k = 0; k < n; k++) { g.fillStyle = k % 2 ? '#e4d6bb' : '#6f2a26'; g.fillRect(594 + k * w, y0, w + 0.5, h); g.beginPath(); g.arc(594 + k * w + w / 2, y0 + h, w / 2, 0, Math.PI); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(594, y0, 280, 6);
  }
  wire(g, WA, t >= T.BULB_ON[1]); wire(g, WAWN, t >= T.BULB_ON[4]); wire(g, WC, t >= T.BULB_ON[12]);
  for (let i = 1; i < BP.length; i++) if (t >= T.BULB_ON[i] - 0.001) bulbGlass(g, BP[i][0], BP[i][1], 1);
}
function wire(g, w, on) {
  if (!on) return; g.strokeStyle = '#0c0a09'; g.lineWidth = 2; g.beginPath();
  for (let k = 0; k <= 20; k++) { const p = cat(w[0], w[1], w[2], k / 20); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
}
function bulbGlass(g, x, y, s) {
  g.fillStyle = '#1a1614'; g.fillRect(x - 3 * s, y - 10 * s, 6 * s, 5 * s);
  g.fillStyle = '#6d665c'; g.beginPath(); g.ellipse(x, y, 5 * s, 6.5 * s, 0, 0, TAU); g.fill();
}
function glass(g, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.beginPath(); g.moveTo(x + w * 0.15, y); g.lineTo(x + w * 0.42, y); g.lineTo(x + w * 0.02, y + h); g.lineTo(x - w * 0.25, y + h); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.04)'; g.beginPath(); g.moveTo(x + w * 0.55, y); g.lineTo(x + w * 0.62, y); g.lineTo(x + w * 0.3, y + h); g.lineTo(x + w * 0.23, y + h); g.fill();
  g.restore(); g.strokeStyle = '#120e0c'; g.lineWidth = 6; g.strokeRect(x, y, w, h);
}
function ground(g, t) {
  g.fillStyle = '#4a4542'; g.fillRect(-400, 1360, 1880, 130);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
  for (let x = -400; x < 1480; x += 118) { g.beginPath(); g.moveTo(x, 1362); g.lineTo(x - 22, 1490); g.stroke(); }
  g.beginPath(); g.moveTo(-400, 1420); g.lineTo(1480, 1420); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-400, 1360, 1880, 8);
  g.fillStyle = '#5f5955'; g.fillRect(-400, 1490, 1880, 16); g.fillStyle = 'rgba(255,240,220,0.12)'; g.fillRect(-400, 1490, 1880, 3);
  const st = g.createLinearGradient(0, 1506, 0, 2000); st.addColorStop(0, '#24252c'); st.addColorStop(1, '#0c0d11');
  g.fillStyle = st; g.fillRect(-400, 1506, 1880, 700);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let k = 0; k < 9; k++) { g.fillRect(-300 + k * 230, 1720, 120, 8); }
  if (t >= 11.6) { g.fillStyle = 'rgba(10,12,18,0.55)'; for (const [x, y, w] of [[160, 1560, 160], [700, 1600, 220], [980, 1540, 120]]) { g.beginPath(); g.ellipse(x, y, w, 14, 0, 0, TAU); g.fill(); } }
}

// ---------------- props ----------------
function counterL(g, t) {
  g.fillStyle = '#231a18'; g.fillRect(148, 1330, 206, 10); g.fillStyle = '#17110f'; g.fillRect(156, 1340, 190, 100);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = 176; x < 340; x += 34) g.fillRect(x, 1346, 2, 90);
  g.fillStyle = '#3a2d33'; g.fillRect(156, 1342, 190, 5);
  g.strokeStyle = '#141010'; g.lineWidth = 6; g.beginPath(); g.moveTo(342, 1332); g.lineTo(342, 1214); g.stroke();
  g.fillStyle = '#1c1715'; g.fillRect(335, 1204, 14, 10);
  if (t < T.LPOLE_POP || t >= 37.6) bulbGlass(g, 342, 1222, 1.5);
  if (t >= T.LPOLE_POP && t < 37.6) { g.fillStyle = '#4b453f'; g.beginPath(); g.arc(342, 1218, 4, 0, Math.PI); g.fill(); }
  if (t >= 20.4 && t < 27.9) { g.fillStyle = '#0c0d12'; g.fillRect(286, 1326, 26, 5); }
}
function cart(g, t) {
  for (const x of [748, 852]) { g.fillStyle = '#120e0d'; g.beginPath(); g.arc(x, 1436, 20, 0, TAU); g.fill(); g.strokeStyle = '#3a302a'; g.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + x; g.beginPath(); g.moveTo(x + 16 * Math.cos(a), 1436 + 16 * Math.sin(a)); g.lineTo(x - 16 * Math.cos(a), 1436 - 16 * Math.sin(a)); g.stroke(); } }
  g.fillStyle = '#5a3a26'; g.fillRect(718, 1338, 164, 84);
  g.fillStyle = 'rgba(0,0,0,0.28)'; for (let y = 1352; y < 1420; y += 14) g.fillRect(718, y, 164, 2);
  g.fillStyle = '#2b1c13'; g.fillRect(712, 1330, 176, 10); g.fillStyle = 'rgba(255,230,190,0.18)'; g.fillRect(712, 1330, 176, 2);
  g.fillStyle = '#8b8780'; g.fillRect(840, 1288, 32, 42); g.fillStyle = '#2b2826'; g.fillRect(846, 1296, 20, 12); g.fillRect(852, 1316, 8, 8);
  g.fillStyle = '#d8d0c2'; for (let k = 0; k < 3; k++) g.fillRect(800 + k * 3, 1314 - k * 8, 16, 8);
  g.strokeStyle = '#141010'; g.lineWidth = 6; g.beginPath(); g.moveTo(875, 1330); g.lineTo(875, 1206); g.stroke();
  bulbGlass(g, 875, 1218, 1.3);
  if (t >= 24.6) { g.fillStyle = '#3d2a1c'; g.fillRect(748, 1314, 32, 16); g.fillStyle = '#7a6f62'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(754 + k * 10, 1312, 4, 5, 0, 0, TAU); g.fill(); } }
  if (t >= 14.6 && t < 17.6) { g.fillStyle = '#0d0b0b'; rr(g, 726, 1300, 70, 30, 4); g.fill(); }
  if (t >= 14.6 && t < 16.32) { g.fillStyle = '#e8e0cf'; g.fillRect(812, 1324, 30, 6); } else if (t >= 16.32 && t < 17.6) { g.fillStyle = '#3a2a22'; g.fillRect(812, 1324, 22, 6); }
}
function aframe(g, t) {
  g.strokeStyle = '#3a2a1f'; g.lineWidth = 5; g.beginPath(); g.moveTo(996, 1446); g.lineTo(1010, 1334); g.moveTo(1062, 1446); g.lineTo(1048, 1334); g.stroke();
  g.fillStyle = '#4a3424'; g.fillRect(990, 1334, 78, 96); g.fillStyle = '#1d2124'; g.fillRect(996, 1340, 66, 84);
  const p = ss(8.85, 10.45, t);
  if (p > 0) {
    g.save(); g.font = '800 19px IT'; g.textAlign = 'center'; g.fillStyle = '#efe7d6';
    for (const [k, word] of ['DAILY', 'BREW'].entries()) { const q = clamp(p * 2 - k); if (q <= 0) continue;
      g.save(); g.beginPath(); g.rect(998, 1350 + k * 30, 62 * q, 30); g.clip(); g.fillText(word, 1029, 1372 + k * 30); g.restore(); }
    g.fillStyle = GOLD; g.fillRect(1006, 1412, 46 * clamp(p * 2 - 1), 3); g.restore();
  }
}
function crate(g, x) { g.fillStyle = '#5b3f29'; g.fillRect(x - 34, 1368, 68, 72); g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3; g.strokeRect(x - 34, 1368, 68, 72); g.beginPath(); g.moveTo(x - 34, 1368); g.lineTo(x + 34, 1440); g.stroke(); }
function lampPole(g) {
  g.fillStyle = '#121214'; g.fillRect(534, 1050, 12, 450); g.fillRect(526, 1480, 28, 22);
  g.fillStyle = 'rgba(255,220,170,0.15)'; g.fillRect(534, 1050, 3, 440);
  g.fillStyle = '#18181b'; g.beginPath(); g.moveTo(516, 1040); g.lineTo(564, 1040); g.lineTo(554, 1018); g.lineTo(526, 1018); g.fill();
}
function drawProp(g, kind, J, t) {
  const [hx, hy] = J.hF, H = J.H, d = J.faDir;
  if (kind === 'phone') { g.fillStyle = '#0c0d12'; g.save(); g.translate(hx, hy); g.rotate(-0.3 * J.face); g.fillRect(-5, -9, 10, 17); g.restore(); }
  if (kind === 'brush') { g.strokeStyle = '#6b4a2b'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + d[0] * 0.12 * H, hy + d[1] * 0.12 * H); g.stroke(); g.fillStyle = '#efe7d6'; g.beginPath(); g.arc(hx + d[0] * 0.13 * H, hy + d[1] * 0.13 * H, 2.5, 0, TAU); g.fill(); }
  if (kind === 'hammer') { const ex = hx + d[0] * 0.17 * H, ey = hy + d[1] * 0.17 * H; g.strokeStyle = '#5a4030'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(hx, hy); g.lineTo(ex, ey); g.stroke();
    g.save(); g.translate(ex, ey); g.rotate(Math.atan2(d[1], d[0]) + Math.PI / 2); g.fillStyle = '#2a2a2e'; g.fillRect(-11, -4, 22, 9); g.restore(); }
  if (kind === 'umbrella') { const top = [hx, hy - 0.5 * H]; g.strokeStyle = '#161214'; g.lineWidth = 3; g.beginPath(); g.moveTo(hx, hy + 6); g.lineTo(top[0], top[1]); g.stroke();
    const R = 0.4 * H, cy = top[1] + R * 0.62; g.fillStyle = '#16121a'; g.beginPath(); g.arc(top[0], cy, R, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,210,160,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(top[0], cy, R, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  if (kind === 'pen') { g.strokeStyle = '#d0c8b8'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + d[0] * 10, hy + d[1] * 10); g.stroke(); }
  if (kind === 'cup') cup(g, hx, hy);
  if (kind === 'bulb') bulbGlass(g, hx, hy - 4, 1.2);
}
function cup(g, x, y) { g.fillStyle = '#e6ddcd'; g.beginPath(); g.moveTo(x - 6, y - 14); g.lineTo(x + 6, y - 14); g.lineTo(x + 5, y + 2); g.lineTo(x - 5, y + 2); g.fill(); g.fillStyle = '#2a201b'; g.fillRect(x - 7, y - 17, 14, 4); }

// ---------------- crowd & queue ----------------
function crowdState(m, t) {
  if (t >= 9) return null;
  if (t < m.leave) return { J: joints(m.x, m.y, m.H, m.dir > 0 ? -1 : 1, t < 4.7 ? POSE.cheer(0, m, t) : blendPose(POSE.cheer(0, m, 4.7), POSE.wait(0, m, t), ss(4.7, 5.0, t))) };
  const x = m.x + m.dir * T.CROWD_SPEED * (t - m.leave); if (x < -120 || x > 1200) return null;
  return { J: joints(x, m.y, m.H, m.dir, POSE.walk(0, m, t, Math.PI * Math.abs(x - m.x) / (T.STEP * m.H))) };
}
const QX = [905, 960, 1015, 1070, 1125], QH = [182, 174, 190, 178, 186];
function queueState(k, t) {
  if (t < 24.6) return null;
  const dep = T.QUEUE_DEP;
  if (k < dep.length && t >= dep[k]) { const x = 905 + 140 * (t - dep[k]); if (x > 1220) return null;
    const m = { ph: k }; let p = POSE.walk(0, m, t, Math.PI * (x - 905) / (T.STEP * QH[k])); p = { ...p, uaF: 28, faF: 72 };
    const J = joints(x, 1486, QH[k], 1, p); return { J, cup: true }; }
  let shift = 0, moving = 0; for (const d of dep) { shift += ss(d + 0.25, d + 0.95, t); if (t > d + 0.25 && t < d + 0.95) moving = 1; }
  const x = QX[k] - 55 * shift;
  const pose = moving ? POSE.walk(0, {}, t, Math.PI * (QX[k] - x) / (T.STEP * QH[k])) : POSE.wait(0, { ph: k * 1.7 }, t);
  return { J: joints(x, 1468, QH[k], -1, pose) };
}

// ---------------- lights ----------------
function lights(t) {
  const pts = [], rects = [];
  pts.push({ x: 540, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.72 });
  rects.push({ x0: -900, y0: -1200, x1: 2000, y1: 470, c: [0.55, 0.55, 0.62], I: 1 });
  for (let i = 0; i < BP.length; i++) { const b = Math.min(1, bulbLv(i, t)); if (b > 0) pts.push({ x: BP[i][0], y: BP[i][1] + 6, r: i === 0 ? 230 : 175, c: [1, 0.74, 0.44], I: 0.5 * b }); }
  let n = 0; for (let i = 0; i < T.MARQ_N; i++) n += marqLv(i, t);
  if (n > 0) pts.push({ x: 270, y: 960, r: n < 2 ? 260 : 470, c: [1, 0.8, 0.56], I: Math.min(0.85, 0.85 * n / T.MARQ_N + (n < 2 ? 0.25 * n : 0)) });
  const ne = neonLv(t); if (ne > 0) pts.push({ x: 270, y: 945, r: 480, c: [1, 0.32, 0.58], I: 0.55 * ne });
  const lp = Math.min(1, lPoleLv(t)); if (lp > 0) pts.push({ x: 342, y: 1224, r: 240, c: [1, 0.78, 0.5], I: 0.62 * lp });
  const li = lInt(t); if (li > 0) { rects.push({ x0: 72, y0: 1032, x1: 332, y1: 1332, c: [0.9, 0.95, 1], I: li }); rects.push({ x0: 368, y0: 1044, x1: 458, y1: 1204, c: [0.9, 0.95, 1], I: li * 0.8 }); pts.push({ x: 200, y: 1200, r: 430, c: [0.72, 0.82, 1], I: 0.5 * li }); }
  const ri = rInt(t); if (ri > 0) { rects.push({ x0: 604, y0: 1168, x1: 866, y1: 1340, c: [1, 0.93, 0.78], I: ri }); rects.push({ x0: 908, y0: 1086, x1: 998, y1: 1202, c: [1, 0.9, 0.72], I: ri }); pts.push({ x: 735, y: 1262, r: 470, c: [1, 0.72, 0.42], I: 0.58 * ri }); }
  if (rSign(t)) { rects.push({ x0: 584, y0: 874, x1: 1036, y1: 1006, c: [1, 0.88, 0.62], I: 0.9 }); pts.push({ x: 810, y: 960, r: 380, c: [1, 0.7, 0.4], I: 0.35 }); }
  if (t >= 24.6) rects.push({ x0: 150, y0: 1130, x1: 262, y1: 1200, c: [0.8, 0.8, 0.85], I: 0.55 });
  for (const w of UPPER) { const lv = w.lit(t); if (lv) rects.push({ x0: w.x, y0: w.y, x1: w.x + w.w, y1: w.y + w.h, c: [1, 0.86, 0.64], I: lv }); }
  if (t < 4.6) pts.push({ x: 270, y: 1300, r: 300, c: [1, 0.6, 0.75], I: 0.2 });
  return { pts, rects };
}

// ---------------- frame ----------------
const F = {};
export function drawFrame(g, t) {
  const [cx, cy, z] = camAt(t), sh = T.shotAt(t);
  const toW = () => g.setTransform(z, 0, 0, z, 540 - cx * z, 960 - cy * z);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
  toW(); world(g, t, cx, cy, z);
  const L = lights(t);
  // actors in depth order
  const items = [];
  const hy = charAt(T.CHAR.hype, t), hb = charAt(T.CHAR.habits, t), rc = charAt(T.CHAR.rainCust, t);
  F.hype = hy; F.habits = hb; F.handBulb = null; F.phone = null;
  if (hy) {
    if (hy.s.prop === 'phone') F.phone = [hy.J.hF[0] + 3 * hy.J.face, hy.J.hF[1] - 6];
    if (hy.s.prop === 'phoneDown') F.phone = [299, 1324];
    if (t >= 33.6 && t < 37.6) F.handBulb = hy.J.hF;
  }
  if (hb && t >= 31.85 && t < 33.6) F.handBulb = hb.J.hF;
  if (F.handBulb) L.pts.push({ x: F.handBulb[0], y: F.handBulb[1], r: 190, c: [1, 0.76, 0.46], I: 0.55 });
  if (F.phone) L.pts.push({ x: F.phone[0], y: F.phone[1], r: 120, c: [0.55, 0.72, 1], I: 0.65 });
  const fig = (st, cap, extra) => g2 => { drawFigure(g2, st.J, rimsFor(st.J, L), { cap }); extra && extra(g2); };
  if (hy) items.push({ y: 1425, d: fig(hy, false, g2 => { if (hy.s.prop === 'phone') drawProp(g2, 'phone', hy.J, t); if (t >= 33.6 && t < 37.6) drawProp(g2, 'bulb', hy.J, t); }) });
  if (hb) items.push({ y: 1425.5, d: g2 => {
    if (hb.s.crate) crate(g2, hb.J.x);
    fig(hb, true)(g2);
    if (hb.s.prop && hb.s.prop !== 'umbrella') drawProp(g2, hb.s.prop, hb.J, t);
    if (t >= 31.85 && t < 33.6) drawProp(g2, 'bulb', hb.J, t);
    if (t >= 12.75 && t < 13.05) cup(g2, hb.J.hB[0], hb.J.hB[1]);
    if (hb.s.prop === 'umbrella') drawProp(g2, 'umbrella', hb.J, t);
  } });
  if (rc) items.push({ y: 1462, d: fig(rc, false, g2 => { if (t >= 13.05) cup(g2, rc.J.hF[0], rc.J.hF[1]); }) });
  items.push({ y: 1440, d: g2 => counterL(g2, t) }, { y: 1440.5, d: g2 => cart(g2, t) }, { y: 1445, d: g2 => aframe(g2, t) }, { y: 1495, d: lampPole });
  for (const m of T.CROWD) { const st = crowdState(m, t); if (st) items.push({ y: m.y, d: fig(st, false) }); }
  for (let k = 0; k < QX.length; k++) { const st = queueState(k, t); if (st) items.push({ y: st.J.y, d: fig(st, false, st.cup ? g2 => cup(g2, st.J.hF[0], st.J.hF[1]) : null) }); }
  items.sort((a, b) => a.y - b.y); for (const it of items) it.d(g);

  // light map
  const amb = sh.id === 'dark' ? [0.13, 0.15, 0.26] : sh.id === 'rain' ? [0.2, 0.24, 0.37] : [0.28, 0.29, 0.42];
  lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.fillStyle = rgba(amb); lg.fillRect(0, 0, 540, 960);
  lg.globalCompositeOperation = 'lighter'; lg.setTransform(z / 2, 0, 0, z / 2, (540 - cx * z) / 2, (960 - cy * z) / 2);
  for (const p of L.pts) { const gr = lg.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, rgba(p.c, p.I)); gr.addColorStop(0.3, rgba(p.c, p.I * 0.5)); gr.addColorStop(1, rgba(p.c, 0)); lg.fillStyle = gr; lg.fillRect(p.x - p.r, p.y - p.r, 2 * p.r, 2 * p.r); }
  for (const r of L.rects) { lg.fillStyle = rgba(r.c, r.I); lg.fillRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(LM, 0, 0, 1080, 1920);

  // emissive
  g.globalCompositeOperation = 'lighter'; toW(); emissive(g, t, z, L);
  g.globalCompositeOperation = 'source-over'; particles(g, t, cx, cy, z, toW);
  // post
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(VIG, 0, 0);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.16; g.drawImage(GRAIN[Math.floor(t * T.FPS) % GRAIN.length], 0, 0, 1080, 1920); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  ui(g, t, cx, cy, z);
}

function glow(g, x, y, r, col, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(0.35, rgba(col, a * 0.35)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function bulbE(g, x, y, lv, s = 1) {
  if (lv <= 0) return;
  glow(g, x, y, 80 * s, [1, 0.62, 0.3], 0.16 * lv); glow(g, x, y, 26 * s, [1, 0.78, 0.45], 0.6 * lv);
  g.fillStyle = rgba([1, 0.97, 0.88], Math.min(1, lv)); g.beginPath(); g.ellipse(x, y, 4.5 * s, 6 * s, 0, 0, TAU); g.fill();
}
function emissive(g, t, z, L) {
  glow(g, 196, 168, 150, [0.7, 0.72, 1], 0.12);
  // street lamp head + volumetric cone
  glow(g, 540, 1044, 70, [1, 0.85, 0.6], 0.8);
  const cone = g.createLinearGradient(0, 1044, 0, 1440); cone.addColorStop(0, 'rgba(255,205,140,0.2)'); cone.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = cone; g.beginPath(); g.moveTo(522, 1044); g.lineTo(558, 1044); g.lineTo(690, 1440); g.lineTo(390, 1440); g.fill();
  for (let i = 0; i < BP.length; i++) bulbE(g, BP[i][0], BP[i][1], bulbLv(i, t) * (0.95 + 0.05 * Math.sin(t * 17 + i * 3)), i === 0 ? 1.25 : 1);
  for (let i = 0; i < T.MARQ_N; i++) { const lv = marqLv(i, t); if (lv > 0) { glow(g, MQ[i][0], MQ[i][1], 20, [1, 0.78, 0.45], 0.55 * lv); g.fillStyle = rgba([1, 0.96, 0.85], lv); g.beginPath(); g.arc(MQ[i][0], MQ[i][1], 4.2, 0, TAU); g.fill(); } }
  const lp = lPoleLv(t); if (lp > 0) bulbE(g, 342, 1222, lp, 1.5);
  if (F.handBulb) bulbE(g, F.handBulb[0], F.handBulb[1] - 4, 0.85, 1.2);
  const ne = neonLv(t);
  if (ne > 0) { g.save(); g.font = '800 46px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,60,130,0.9)'; g.shadowBlur = 26 * z;
    g.lineWidth = 3.4; g.strokeStyle = rgba([1, 0.32, 0.56], ne); g.strokeText('GRAND OPENING', 270, 942); g.shadowBlur = 0; g.lineWidth = 1.2; g.strokeStyle = rgba([1, 0.85, 0.92], ne); g.strokeText('GRAND OPENING', 270, 942);
    g.lineWidth = 3; g.strokeStyle = rgba([1, 0.3, 0.55], 0.8 * ne); g.beginPath(); g.moveTo(158, 1343); g.lineTo(346, 1343); g.stroke(); g.restore(); }
  if (rSign(t)) { g.save(); g.font = '800 64px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,170,70,0.9)'; g.shadowBlur = 22 * z; g.fillStyle = 'rgba(255,150,60,0.3)'; g.fillText('DAILY BREW', 810, 942); g.restore();
    g.save(); g.font = '800 22px IT'; g.textAlign = 'center'; g.shadowColor = 'rgba(255,120,40,1)'; g.shadowBlur = 12 * z; g.fillStyle = 'rgba(255,150,80,0.8)'; g.fillText('OPEN', 836, 1262); g.restore(); }
  if (t >= 14.6 && t < 17.6) { g.save(); g.font = '700 20px IN'; g.textAlign = 'center'; g.shadowColor = 'rgba(255,40,30,1)'; g.shadowBlur = 10 * z; g.fillStyle = '#ff3b30'; g.fillText('11:47 PM', 761, 1322); g.restore(); }
  if (F.phone) { glow(g, F.phone[0], F.phone[1], 34, [0.55, 0.75, 1], 0.55); }
  // wet-street reflections
  const refl = [[540, 1, [1, 0.8, 0.55], 26]];
  if (bulbLv(0, t)) refl.push([875, 0.8, [1, 0.75, 0.45], 16]);
  if (t >= T.BULB_ON[12]) refl.push([810, 1, [1, 0.72, 0.42], 120]);
  if (rInt(t) > 0) refl.push([735, rInt(t) * 0.8, [1, 0.72, 0.42], 80]);
  if (neonLv(t) > 0) refl.push([270, neonLv(t), [1, 0.3, 0.56], 110]);
  if (lInt(t) > 0.2) refl.push([200, lInt(t) * 0.6, [0.7, 0.8, 1], 80]);
  if (lPoleLv(t) > 0) refl.push([342, Math.min(1, lPoleLv(t)) * 0.8, [1, 0.75, 0.45], 14]);
  for (const [x, a, c, w] of refl) {
    g.save(); g.translate(x, 1508); g.scale(w / 70, 2.9); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 100);
    gr.addColorStop(0, rgba(c, 0.3 * a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(-100, 0, 200, 100); g.restore();
    for (let j = 0; j < 24; j++) { const y = 1512 + j * 11, ww = w * (0.45 + 0.55 * Math.abs(Math.sin(j * 1.7 + t * 2.2 + x))) * (1 - j / 30);
      g.fillStyle = rgba(c, 0.12 * a * (1 - j / 24)); g.fillRect(x - ww / 2, y, ww, 2.5); }
  }
}

function particles(g, t, cx, cy, z, toW) {
  toW();
  if (t < 5.4) for (let i = 0; i < 90; i++) {                    // confetti
    const t0 = 0.3 + hash(i) * 0.5, u = t - t0; if (u < 0) continue;
    const x = 40 + hash(i + 11) * 470 + Math.sin(u * 3 + i) * 18, y0 = 640 - hash(i + 23) * 380, y = Math.min(1440 + hash(i) * 40, y0 + (130 + hash(i + 5) * 90) * u);
    const a = 1 - ss(4.6, 5.4, t); g.save(); g.translate(x, y); g.rotate(u * (3 + hash(i + 2) * 5)); g.scale(1, Math.abs(Math.cos(u * 6 + i)) + 0.15);
    g.globalAlpha = 0.9 * a; g.fillStyle = ['#FFB547', '#ff5d95', '#f4efe6', '#7fd4ff'][i % 4]; g.fillRect(-4, -6, 8, 12); g.restore();
  }
  g.globalCompositeOperation = 'lighter';
  const pops = [...T.POPS.map(([i, tt]) => [MQ[i], tt]), [[342, 1222], T.LPOLE_POP], [MQ[T.LAST], T.LAST_DIE]];
  for (const [[px, py], tp] of pops) { const u = t - tp; if (u < 0 || u > 0.7) continue;
    for (let k = 0; k < 10; k++) { const a = hash(k + tp * 10) * TAU, v = 90 + hash(k + 3 + tp) * 160; const x = px + Math.cos(a) * v * u, y = py + Math.sin(a) * v * u + 450 * u * u;
      g.fillStyle = rgba([1, 0.75, 0.4], 1 - u / 0.7); g.fillRect(x - 1.5, y - 1.5, 3, 3); }
    glow(g, px, py, 40, [1, 0.85, 0.6], Math.max(0, 1 - u / 0.15)); }
  const flashes = T.BULB_ON.slice(1, 12).map((tt, i) => [BP[i + 1], tt]); flashes.push([[342, 1222], T.LPOLE_ON]);
  for (const [[px, py], tf] of flashes) { const u = t - tf; if (u < 0 || u > 0.45) continue; const r = 10 + 60 * eio(u / 0.45);
    g.strokeStyle = rgba([1, 0.85, 0.55], 0.7 * (1 - u / 0.45)); g.lineWidth = 2; g.beginPath(); g.arc(px, py, r, 0, TAU); g.stroke();
    g.fillStyle = rgba([1, 0.9, 0.7], 0.8 * (1 - u / 0.45)); g.beginPath(); g.moveTo(px - r * 0.6, py); g.lineTo(px, py - 2); g.lineTo(px + r * 0.6, py); g.lineTo(px, py + 2); g.fill(); g.beginPath(); g.moveTo(px, py - r * 0.6); g.lineTo(px + 2, py); g.lineTo(px, py + r * 0.6); g.lineTo(px - 2, py); g.fill(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (rainOn(t)) {
    for (let i = 0; i < 320; i++) { const sp = 1900 + hash(i) * 900, len = 36 + hash(i + 1) * 40, x0 = hash(i + 2) * 1300 - 110, y = ((hash(i + 3) * 2100 + sp * t) % 2100) - 100, x = x0 - y * 0.12;
      g.strokeStyle = `rgba(185,205,255,${0.1 + hash(i + 4) * 0.18})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.12, y + len); g.stroke(); }
    toW(); g.strokeStyle = 'rgba(200,215,255,0.35)'; g.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const per = 0.35, ph = (t + hash(i) * per) % per, x = 600 + hash(i + 9) * 560, y = 1440 + hash(i + 10) * 220, r = 3 + 14 * ph / per;
      g.globalAlpha = 1 - ph / per; g.beginPath(); g.ellipse(x, y, r, r * 0.3, 0, 0, TAU); g.stroke(); }
    g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
  } else {
    for (let i = 0; i < 34; i++) { const x = (hash(i) * 1080 + Math.sin(t * 0.3 + i) * 40 + t * (6 + hash(i + 1) * 10)) % 1080, y = (hash(i + 7) * 1920 - t * (8 + hash(i + 2) * 12) + 1920 * 4) % 1920, r = 1.2 + hash(i + 3) * 2.4;
      g.fillStyle = `rgba(255,220,170,${0.08 + 0.12 * hash(i + 4)})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------------- text ----------------
function shadowText(g, on) { g.shadowColor = on ? 'rgba(0,0,0,0.7)' : 'transparent'; g.shadowBlur = on ? 26 : 0; g.shadowOffsetY = on ? 4 : 0; }
function block(g, t, t0, t1, rows, y0, size, gap) {
  if (t < t0 || t > t1) return;
  rows.forEach((parts, k) => {
    const s0 = t0 + k * 0.14, u = clamp((t - s0) / 0.35); if (u <= 0) return;
    const a = ss(0, 0.5, u) * (1 - ss(t1 - 0.25, t1, t)), sc = 0.86 + 0.14 * eob(u);
    g.save(); g.globalAlpha = a; g.translate(540, y0 + k * gap); g.scale(sc, sc); shadowText(g, true); g.letterSpacing = '1px'; textRow(g, parts, 0, 0, size); g.restore();
  });
}
function tagPos(J, cx, cy, z) { return [540 + (J.hc[0] - cx) * z, 960 + (J.hc[1] - J.HR - 0.11 * J.H - cy) * z]; }
function tag(g, x, y, label, t0, t, z, gold) {
  if (t < t0) return;
  const u = clamp((t - t0) / 0.3), s = (0.8 + 0.2 * Math.min(z, 2.2)) * (0.6 + 0.4 * eob(u));
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = ss(0, 0.4, u); g.font = '700 28px IN'; g.letterSpacing = '1.5px';
  const w = g.measureText(label).width + 34; shadowText(g, true); g.shadowBlur = 12; g.fillStyle = gold ? GOLD : '#f4f1ea'; rr(g, -w / 2, -23, w, 44, 22); g.fill();
  shadowText(g, false); g.fillStyle = '#121014'; g.textAlign = 'center'; g.fillText(label, 0, 10); g.restore();
}
function ui(g, t, cx, cy, z) {
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  block(g, t, 0.25, 4.45, [[['SAME STREET.', WHITE]], [['SAME ', WHITE], ['DAY ONE.', GOLD]]], 330, 84, 96);
  if (t >= 4.75 && t < 8.6) { const n = Math.min(7, 2 + Math.floor((t - 4.9) / 0.42)); const u = clamp((t - (4.9 + (n - 2) * 0.42)) / 0.25);
    g.save(); g.globalAlpha = ss(4.75, 4.95, t); g.translate(540, 330); const sc = 1 + 0.12 * (1 - eob(u)); g.scale(sc, sc); shadowText(g, true); textRow(g, [['DAY ', WHITE], [String(n), GOLD]], 0, 0, 104); g.restore(); }
  const hdr = [[8.6, 11.6, 'DAY ', '12'], [11.6, 14.6, 'DAY ', '47'], [14.6, 17.6, 'DAY ', '103'], [17.6, 20.4, 'DAY ', '180'], [20.4, 24.6, 'DAY ', '180'], [24.75, 28.2, 'YEAR ', '2']];
  for (const [a, b, w, n] of hdr) block(g, t, a + 0.08, b, [[[w, WHITE], [n, GOLD]]], 330, 104, 0);
  const hy = F.hype && F.hype.J, hb = F.habits && F.habits.J;
  const ph = hy && tagPos(hy, cx, cy, z), pb = hb && tagPos(hb, cx, cy, z);
  if (ph && pb && Math.abs(ph[0] - pb[0]) < 170 && Math.abs(ph[1] - pb[1]) < 60) { const m = (ph[0] + pb[0]) / 2, sgn = ph[0] <= pb[0] ? -1 : 1; ph[0] = m + sgn * 85; pb[0] = m - sgn * 85; }
  if (ph) tag(g, ph[0], ph[1], t >= 38.1 ? 'DAY 1' : 'HYPE', t >= 38.1 ? 38.1 : 1.4, t, z, t >= 38.1);
  if (pb) tag(g, pb[0], pb[1], 'HABITS', 2.0, t, z, false);
  const plus = [...T.PLUS1.map(([i, tt]) => [BP[i], tt]), [[342, 1222], T.LPOLE_ON]];
  for (const [[px, py], tp] of plus) { const u = (t - tp) / 1.2; if (u < 0 || u > 1) continue;
    g.save(); g.translate(540 + (px - cx) * z, 960 + (py - cy) * z - 30 - 90 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.65, 1, u);
    shadowText(g, true); textRow(g, [['+1%', GOLD]], 0, 0, 46); g.restore(); }
  if (t >= 39.3) {
    const a = ss(39.3, 39.9, t); const gr = g.createLinearGradient(0, 120, 0, 700); gr.addColorStop(0, `rgba(0,0,0,${0.55 * a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 120, 1080, 580);
    block(g, t, 39.4, 99, [[['HYPE OPENS THE DOOR.', WHITE]], [['HABITS KEEP THE', WHITE]], [['LIGHTS ON.', GOLD]]], 310, 74, 90);
  }
}
