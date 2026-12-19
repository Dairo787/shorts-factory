// Shared night-parable library (2026-12-16): everything a Glow of Wealth story reuses. A story supplies its set, its
// actors, its lights and its text; this file supplies the camera, the character timeline, the light map, the emissive
// helpers, particles, post effects and the text widgets. "Lights On" (../story.js) predates this file and keeps its own
// copy of these parts.
import { TAU, clamp, lerp, ss, eio, eob, hash, rng, rgba, POSE, blendPose, joints, aimArm, drawFigure, rr, textRow, makeGrain, makeVignette } from '../engine.js';
export { TAU, clamp, lerp, ss, eio, eob, hash, rng, rgba, POSE, blendPose, joints, aimArm, drawFigure, rr, textRow };
export const GOLD = '#FFB547', WHITE = '#FFFFFF';

// ---------- camera: shots = [{ id, t0, cam: [[t, cx, cy, zoom], ...] }], hard cut at each t0 ----------
export function shotAt(shots, t) { let s = shots[0]; for (const x of shots) if (t >= x.t0) s = x; return s; }
export function camAt(shots, t) {
  const k = shotAt(shots, t).cam; if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) { const u = eio(clamp((t - k[i][0]) / (k[i + 1][0] - k[i][0]))); return [1, 2, 3].map(j => lerp(k[i][j], k[i + 1][j], u)); }
  return k[k.length - 1].slice(1);
}
// Follow a moving x (tracking shot): returns cam keys sampled every 0.25 s from f(t) -> [cx, cy, z].
export function track(t0, t1, f) { const out = []; for (let t = t0; t < t1; t += 0.25) out.push([t, ...f(t)]); out.push([t1, ...f(t1)]); return out; }

// ---------- characters: c = { H, y, cap, segs: [{ t0, t1, act, x0, x1?, face, target?, carry?, ease? }] } ----------
export const STEP = 0.42;                              // one footstep per 0.42 x body height travelled
export function segX(s, t) {
  const u = clamp((t - s.t0) / Math.max(1e-6, s.t1 - s.t0));
  return s.x1 != null ? lerp(s.x0, s.x1, (s.act === 'walk' || s.act === 'climb' || s.act === 'fall') && !s.ease ? u : eio(u)) : s.x0;
}
export function segY(c, s, t) {                         // feet height: fixed, or y0 -> y1 (eased; 'fall' accelerates)
  if (s.y1 == null) return s.y0 ?? c.y;
  const u = clamp((t - s.t0) / Math.max(1e-6, s.t1 - s.t0)); return lerp(s.y0, s.y1, s.act === 'fall' ? u * u : s.act === 'climb' ? u : eio(u));
}
function segPose(c, s, t) {
  const x = segX(s, t), y = segY(c, s, t);
  const ph = s.act === 'walk' ? Math.PI * Math.abs(x - s.x0) / (STEP * c.H) : 0;
  let pose = POSE[s.act](t - s.t0, s, t, ph);
  if (s.target) { const J0 = joints(x, y, c.H, s.face, pose), k = ss(0, 0.35, t - s.t0); pose = { ...pose, uaF: lerp(pose.uaF, aimArm(J0, s.target[0], s.target[1]), k), faF: lerp(pose.faF, 4, k) }; }
  if (s.carry) pose = { ...pose, uaF: 28, faF: 72 };
  if (s.pose) pose = { ...pose, ...s.pose };
  return { x, y, pose };
}
export function segAt(c, t) { let i = 0; for (let j = 0; j < c.segs.length; j++) if (c.segs[j].t0 <= t) i = j; return i; }
export function charAt(c, t) {
  const segs = c.segs, i = segAt(c, t), s = segs[i]; if (s.act === 'off') return null;
  const cur = segPose(c, s, t); let pose = cur.pose;
  if (i > 0 && !s.cut && segs[i - 1].act !== 'off') {   // cut: true = no pose blend (hard cut between shots)
    const k = (t - s.t0) / 0.28; if (k < 1) pose = blendPose(segPose(c, segs[i - 1], s.t0 - 1e-4).pose, pose, ss(0, 1, k)); }
  return { J: joints(cur.x, cur.y, c.H, s.face, pose), s };
}
export function walkSteps(c, s) {
  const d = Math.abs(s.x1 - s.x0), v = d / (s.t1 - s.t0), sd = STEP * c.H, out = [];
  for (let k = 0; (k + 0.5) * sd < d; k++) out.push(s.t0 + (k + 0.5) * sd / v);
  return out;
}
export function rimsFor(J, L) {
  const cx = (J.hip[0] + J.neck[0]) / 2, cy = (J.hip[1] + J.neck[1]) / 2, out = [];
  for (const p of L.pts) { const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy); if (d > p.r || d < 1) continue;
    const c = p.I * Math.pow(1 - d / p.r, 1.4); out.push({ dx: dx / d, dy: dy / d, a: Math.min(1, c * 2.6), col: rgba(p.c.map(v => lerp(v, 1, 0.35))), c }); }
  return out.sort((a, b) => b.c - a.c).slice(0, 2);
}
export const figure = (g, st, L, opt = {}) => drawFigure(g, st.J, rimsFor(st.J, L), opt);

// ---------- frame pipeline ----------
let GRAIN, VIG, LM, lg;
export function initPost() { GRAIN = makeGrain(); VIG = makeVignette(); LM = document.createElement('canvas'); LM.width = 540; LM.height = 960; lg = LM.getContext('2d'); }
// spec: { cam: [cx, cy, z], world(g), items: [{ y, d(g) }], L: { pts, rects }, amb: [r, g, b], emissive(g), particles(g, toW), ui(g) }
export function frame(g, t, fps, spec) {
  const [cx, cy, z] = spec.cam, toW = () => g.setTransform(z, 0, 0, z, 540 - cx * z, 960 - cy * z);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920);
  toW(); spec.world(g);
  spec.items.sort((a, b) => a.y - b.y); for (const it of spec.items) { toW(); it.d(g); }
  lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.fillStyle = rgba(spec.amb); lg.fillRect(0, 0, 540, 960);
  lg.globalCompositeOperation = 'lighter'; lg.setTransform(z / 2, 0, 0, z / 2, (540 - cx * z) / 2, (960 - cy * z) / 2);
  for (const p of spec.L.pts) { const gr = lg.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, rgba(p.c, p.I)); gr.addColorStop(0.3, rgba(p.c, p.I * 0.5)); gr.addColorStop(1, rgba(p.c, 0)); lg.fillStyle = gr; lg.fillRect(p.x - p.r, p.y - p.r, 2 * p.r, 2 * p.r); }
  for (const r of spec.L.rects) { lg.fillStyle = rgba(r.c, r.I); lg.fillRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(LM, 0, 0, 1080, 1920);
  g.globalCompositeOperation = 'lighter'; toW(); spec.emissive(g);
  g.globalCompositeOperation = 'source-over'; spec.particles(g, toW);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(VIG, 0, 0);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.16; g.drawImage(GRAIN[Math.floor(t * fps) % GRAIN.length], 0, 0, 1080, 1920); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; spec.ui(g);
}
// world -> screen for UI anchored to the set
export const toScreen = (cam, x, y) => [540 + (x - cam[0]) * cam[2], 960 + (y - cam[1]) * cam[2]];

// ---------- set pieces ----------
// blocks: [{ x0, x1, top, h, s, l }] brick facades (hsl hue/sat/light) from y top down to y1, drawn into one canvas.
export function makeBricks(width, blocks, { y0 = 400, y1 = 1380, S = 2, seed = 7 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.ceil(width * S); c.height = (y1 - y0) * S;
  const g = c.getContext('2d'), R = rng(seed); g.scale(S, S); g.translate(0, -y0);
  for (const b of blocks) {
    g.fillStyle = `hsl(${b.h},${b.s - 10}%,${b.l - 9}%)`; g.fillRect(b.x0, b.top, b.x1 - b.x0, y1 - b.top);
    const bw = 46, bh = 19;
    for (let y = b.top + 24, row = 0; y < y1; y += bh, row++) for (let x = b.x0 - (row % 2 ? bw / 2 : 0); x < b.x1; x += bw) {
      const xa = Math.max(b.x0, x + 1.5), xb = Math.min(b.x1, x + bw - 1.5); if (xb <= xa) continue;
      g.fillStyle = `hsl(${b.h + (R() - 0.5) * 10},${b.s + (R() - 0.5) * 8}%,${b.l + (R() - 0.5) * 7}%)`; g.fillRect(xa, y + 1.5, xb - xa, bh - 3);
      g.fillStyle = 'rgba(255,230,200,0.05)'; g.fillRect(xa, y + 1.5, xb - xa, 1.2);
    }
    for (let k = 0; k < (b.x1 - b.x0) / 20; k++) { const x = b.x0 + R() * (b.x1 - b.x0), y = b.top + R() * (y1 - b.top), r = 30 + R() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${0.08 + R() * 0.12})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.fillStyle = `hsl(${b.h},${b.s - 12}%,${b.l - 4}%)`; g.fillRect(b.x0 - 8, b.top, b.x1 - b.x0 + 16, 24);
    g.fillStyle = 'rgba(255,235,210,0.10)'; g.fillRect(b.x0 - 8, b.top, b.x1 - b.x0 + 16, 3);
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(b.x0 - 8, b.top + 24, b.x1 - b.x0 + 16, 5);
    const gr = g.createLinearGradient(0, y1 - 130, 0, y1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = gr; g.fillRect(b.x0, y1 - 130, b.x1 - b.x0, 130);
  }
  return c;
}
export function makeSkyline(width = 1800, seed = 21) {
  const c = document.createElement('canvas'); c.width = width; c.height = 440; const g = c.getContext('2d'); const R = rng(seed);
  for (const L of [{ col: '#1a2146', hmin: 160, hmax: 400, win: 0.1 }, { col: '#11162f', hmin: 90, hmax: 260, win: 0.16 }]) {
    let x = 0;
    while (x < width) {
      const w = 50 + R() * 110, h = L.hmin + R() * (L.hmax - L.hmin); g.fillStyle = L.col; g.fillRect(x, 440 - h, w, h);
      if (R() < 0.3) g.fillRect(x + w * 0.4, 440 - h - 30, 4, 30);
      for (let wy = 440 - h + 12; wy < 430; wy += 16) for (let wx = x + 8; wx < x + w - 8; wx += 13)
        if (R() < L.win) { g.fillStyle = `rgba(255,${190 + R() * 40 | 0},120,${0.35 + R() * 0.5})`; g.fillRect(wx, wy, 5, 7); g.fillStyle = L.col; }
      x += w + R() * 14;
    }
  }
  return c;
}
export function sky(g, x0, x1, moon) {
  const s = g.createLinearGradient(0, -300, 0, 560); s.addColorStop(0, '#1d2556'); s.addColorStop(0.55, '#2e2f63'); s.addColorStop(1, '#6d4a78');
  g.fillStyle = s; g.fillRect(x0, -1200, x1 - x0, 1780);
  if (moon) { g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(moon[0], moon[1], 24, 0, TAU); g.fill(); }
}
export function upperWindow(g, w, lit) {
  g.fillStyle = '#17110f'; g.fillRect(w.x - 10, w.y - 10, w.w + 20, w.h + 20);
  if (lit) { const gr = g.createLinearGradient(0, w.y, 0, w.y + w.h); gr.addColorStop(0, '#f6c98a'); gr.addColorStop(1, '#c47a40'); g.fillStyle = gr; } else g.fillStyle = '#10131d';
  g.fillRect(w.x, w.y, w.w, w.h);
  if (lit) { g.fillStyle = 'rgba(120,50,30,0.55)'; g.fillRect(w.x, w.y, w.w * 0.22, w.h); g.fillRect(w.x + w.w * 0.78, w.y, w.w * 0.22, w.h); }
  else { g.fillStyle = 'rgba(160,180,255,0.07)'; g.beginPath(); g.moveTo(w.x, w.y + w.h * 0.6); g.lineTo(w.x + w.w * 0.5, w.y); g.lineTo(w.x + w.w * 0.75, w.y); g.lineTo(w.x, w.y + w.h); g.fill(); }
  g.fillStyle = '#17110f'; g.fillRect(w.x + w.w / 2 - 3, w.y, 6, w.h); g.fillRect(w.x, w.y + w.h * 0.45, w.w, 5);
  g.fillStyle = '#2b2522'; g.fillRect(w.x - 16, w.y + w.h + 8, w.w + 32, 10);
}
export function glass(g, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.beginPath(); g.moveTo(x + w * 0.15, y); g.lineTo(x + w * 0.42, y); g.lineTo(x + w * 0.02, y + h); g.lineTo(x - w * 0.25, y + h); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.04)'; g.beginPath(); g.moveTo(x + w * 0.55, y); g.lineTo(x + w * 0.62, y); g.lineTo(x + w * 0.3, y + h); g.lineTo(x + w * 0.23, y + h); g.fill();
  g.restore(); g.strokeStyle = '#120e0c'; g.lineWidth = 6; g.strokeRect(x, y, w, h);
}
export const cat = (a, b, sag, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u)];
export function bulbGlass(g, x, y, s = 1) {
  g.fillStyle = '#1a1614'; g.fillRect(x - 3 * s, y - 10 * s, 6 * s, 5 * s);
  g.fillStyle = '#6d665c'; g.beginPath(); g.ellipse(x, y, 5 * s, 6.5 * s, 0, 0, TAU); g.fill();
}
// sidewalk (y 1360-1490), kerb, wet street below
export function ground(g, x0, x1, wet = true) {
  g.fillStyle = '#4a4542'; g.fillRect(x0, 1360, x1 - x0, 130);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
  for (let x = Math.floor(x0 / 118) * 118; x < x1; x += 118) { g.beginPath(); g.moveTo(x, 1362); g.lineTo(x - 22, 1490); g.stroke(); }
  g.beginPath(); g.moveTo(x0, 1420); g.lineTo(x1, 1420); g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x0, 1360, x1 - x0, 8);
  g.fillStyle = '#5f5955'; g.fillRect(x0, 1490, x1 - x0, 16); g.fillStyle = 'rgba(255,240,220,0.12)'; g.fillRect(x0, 1490, x1 - x0, 3);
  const st = g.createLinearGradient(0, 1506, 0, 2000); st.addColorStop(0, '#24252c'); st.addColorStop(1, '#0c0d11'); g.fillStyle = st; g.fillRect(x0, 1506, x1 - x0, 700);
  if (wet) { g.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = Math.floor(x0 / 230) * 230 + 70; x < x1; x += 230) g.fillRect(x, 1720, 120, 8); }
}
export function lampPole(g, x) {
  g.fillStyle = '#121214'; g.fillRect(x - 6, 1050, 12, 450); g.fillRect(x - 14, 1480, 28, 22);
  g.fillStyle = 'rgba(255,220,170,0.15)'; g.fillRect(x - 6, 1050, 3, 440);
  g.fillStyle = '#18181b'; g.beginPath(); g.moveTo(x - 24, 1040); g.lineTo(x + 24, 1040); g.lineTo(x + 14, 1018); g.lineTo(x - 14, 1018); g.fill();
}

// ---------- emissive ----------
export function glow(g, x, y, r, col, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(0.35, rgba(col, a * 0.35)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
export function bulbE(g, x, y, lv, s = 1) {
  if (lv <= 0) return;
  glow(g, x, y, 80 * s, [1, 0.62, 0.3], 0.16 * lv); glow(g, x, y, 26 * s, [1, 0.78, 0.45], 0.6 * lv);
  g.fillStyle = rgba([1, 0.97, 0.88], Math.min(1, lv)); g.beginPath(); g.ellipse(x, y, 4.5 * s, 6 * s, 0, 0, TAU); g.fill();
}
export function lampE(g, x, lv = 1) {
  glow(g, x, 1044, 70, [1, 0.85, 0.6], 0.8 * lv);
  const cone = g.createLinearGradient(0, 1044, 0, 1440); cone.addColorStop(0, `rgba(255,205,140,${0.2 * lv})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = cone; g.beginPath(); g.moveTo(x - 18, 1044); g.lineTo(x + 18, 1044); g.lineTo(x + 150, 1440); g.lineTo(x - 150, 1440); g.fill();
}
// neon text sign (emissive pass): glow halo, bright tube, white core
export function neon(g, text, x, y, size, col, lv, z = 1) {
  if (lv <= 0) return;
  g.save(); g.font = `800 ${size}px IT`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = rgba(col, 0.9); g.shadowBlur = 24 * z; g.lineWidth = size * 0.075; g.strokeStyle = rgba(col, lv); g.strokeText(text, x, y);
  g.shadowBlur = 0; g.lineWidth = size * 0.026; g.strokeStyle = rgba(col.map(v => lerp(v, 1, 0.75)), lv); g.strokeText(text, x, y); g.restore();
}
export function reflection(g, x, a, c, w, t, y0 = 1508) {
  if (a <= 0) return;
  g.save(); g.translate(x, y0); g.scale(w / 70, 2.9); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 100);
  gr.addColorStop(0, rgba(c, 0.3 * a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(-100, 0, 200, 100); g.restore();
  for (let j = 0; j < 24; j++) { const y = y0 + 4 + j * 11, ww = w * (0.45 + 0.55 * Math.abs(Math.sin(j * 1.7 + t * 2.2 + x))) * (1 - j / 30);
    g.fillStyle = rgba(c, 0.12 * a * (1 - j / 24)); g.fillRect(x - ww / 2, y, ww, 2.5); }
}

// ---------- particles (screen space unless noted) ----------
export function dust(g, t) {
  for (let i = 0; i < 34; i++) { const x = (hash(i) * 1080 + Math.sin(t * 0.3 + i) * 40 + t * (6 + hash(i + 1) * 10)) % 1080, y = (hash(i + 7) * 1920 - t * (8 + hash(i + 2) * 12) + 1920 * 4) % 1920, r = 1.2 + hash(i + 3) * 2.4;
    g.fillStyle = `rgba(255,220,170,${0.08 + 0.12 * hash(i + 4)})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
}
// sparks burst at world point (call inside world transform)
export function sparks(g, px, py, tp, t, col = [1, 0.75, 0.4], n = 10, life = 0.7) {
  const u = t - tp; if (u < 0 || u > life) return;
  for (let k = 0; k < n; k++) { const a = hash(k + tp * 10) * TAU, v = 90 + hash(k + 3 + tp) * 160; const x = px + Math.cos(a) * v * u, y = py + Math.sin(a) * v * u + 450 * u * u;
    g.fillStyle = rgba(col, 1 - u / life); g.fillRect(x - 1.5, y - 1.5, 3, 3); }
  glow(g, px, py, 40, col.map(v => lerp(v, 1, 0.4)), Math.max(0, 1 - u / 0.15));
}

// ---------- text ----------
export function shadowText(g, on) { g.shadowColor = on ? 'rgba(0,0,0,0.7)' : 'transparent'; g.shadowBlur = on ? 26 : 0; g.shadowOffsetY = on ? 4 : 0; }
// rows of [[text, colour], ...]; pops in row by row from t0, fades out before t1
export function block(g, t, t0, t1, rows, y0, size, gap) {
  if (t < t0 || t > t1) return;
  rows.forEach((parts, k) => {
    const s0 = t0 + k * 0.14, u = clamp((t - s0) / 0.35); if (u <= 0) return;
    const a = ss(0, 0.5, u) * (1 - ss(t1 - 0.25, t1, t)), sc = 0.86 + 0.14 * eob(u);
    g.save(); g.globalAlpha = a; g.translate(540, y0 + k * gap); g.scale(sc, sc); shadowText(g, true); g.letterSpacing = '1px'; textRow(g, parts, 0, 0, size); g.restore();
  });
}
export function tagPos(J, cam) { return toScreen(cam, J.hc[0], J.hc[1] - J.HR - 0.11 * J.H); }
export function tag(g, x, y, label, t0, t, z, gold) {
  if (t < t0) return;
  const u = clamp((t - t0) / 0.3), s = (0.8 + 0.2 * Math.min(z, 2.2)) * (0.6 + 0.4 * eob(u));
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = ss(0, 0.4, u); g.font = '700 28px IN'; g.letterSpacing = '1.5px';
  const w = g.measureText(label).width + 34; shadowText(g, true); g.shadowBlur = 12; g.fillStyle = gold ? GOLD : '#f4f1ea'; rr(g, -w / 2, -23, w, 44, 22); g.fill();
  shadowText(g, false); g.fillStyle = '#121014'; g.textAlign = 'center'; g.fillText(label, 0, 10); g.restore();
}
// counter header such as DAY 12: number ticks from n0 to n1 between t0 and t1, a small pop per change
export function dayCounter(g, t, t0, t1, word, n0, n1, tEnd, y = 330) {
  if (t < t0 || t > tEnd) return;
  const n = Math.round(lerp(n0, n1, ss(t0 + 0.1, t1, t))), a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, [[word, WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
// closing line: darkened top band and gold-accented rows
export function closing(g, t, t0, rows, y0 = 310, size = 74, gap = 90) {
  if (t < t0 - 0.1) return;
  const a = ss(t0 - 0.1, t0 + 0.5, t), gr = g.createLinearGradient(0, 120, 0, 700); gr.addColorStop(0, `rgba(0,0,0,${0.55 * a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 120, 1080, 580);
  block(g, t, t0, 999, rows, y0, size, gap);
}
