// "Pack It the Night Before": two sets side by side. Garage (x 0..1100): pegboard of tools over a workbench, the red
// toolbox, a bench lamp, a checklist board, the door out. Kitchen (x OX..): a door, a wall clock, a sink with open cabinet
// doors and a leaking pipe, the client. Timing in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glass, glow, reflection, bulbGlass, bulbE, dust, sparks, block, tag, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, TOP = 700, OX = T.OX;
const PEG_X = [300, 380, 460, 545, 615], PEG_Y = 1010;
export function init() { initPost(); }
const night2 = t => t >= T.G2 && t < T.K2 || t >= T.MONTHS[0];
const cold = t => ss(T.RESULT, T.RESULT + 0.6, t) * (1 - ss(T.G2 - 0.1, T.G2, t));

// ---------- tools ----------
function tool(g, k, x, y, s = 1, col) {   // x, y = centre
  g.save(); g.translate(x, y); g.scale(s, s);
  const c = col || ['#9aa3ad', '#e8c030', '#b07a40', '#6a7a8a', '#d04a30'][k];
  g.fillStyle = c; g.strokeStyle = c;
  if (k === 0) { g.lineWidth = 7; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 22); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(0, -26, 8, 0.6, TAU - 3.7); g.stroke(); }
  if (k === 1) { g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.fillStyle = c; g.fillRect(8, 10, 14, 5); }
  if (k === 2) { rr(g, -16, -12, 32, 26, 3); g.fill(); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-16, -4, 32, 3); }
  if (k === 3) { rr(g, -10, -20, 20, 40, 4); g.fill(); g.fillStyle = '#d8dde2'; for (let i = 0; i < 4; i++) g.fillRect(-6 + i * 4, -14, 2, 20 - i * 3); }
  if (k === 4) { g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.stroke(); }
  g.restore();
}
// open / closed toolbox; slots: array of 5 of 'have' | 'miss' | 'gold' | 'empty'
function toolbox(g, x, y, open, slots, s = 1) {   // x, y = bottom centre
  g.save(); g.translate(x, y); g.scale(s, s);
  if (open > 0) { g.save(); g.translate(-64, -58); g.rotate(-1.9 * open); g.fillStyle = '#8a2a22'; rr(g, 0, -6, 128, 12, 3); g.fill(); g.restore(); }
  g.fillStyle = '#a0302a'; rr(g, -64, -58, 128, 58, 5); g.fill();
  g.fillStyle = 'rgba(255,200,180,0.18)'; g.fillRect(-60, -56, 120, 3); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-64, -20, 128, 4);
  g.fillStyle = '#d8c090'; g.fillRect(-10, -40, 20, 8);
  if (open <= 0) { g.strokeStyle = '#2a2a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-26, -58); g.lineTo(-20, -74); g.lineTo(20, -74); g.lineTo(26, -58); g.stroke(); }
  else slots.forEach((st, k) => { const sx = -48 + k * 24, sy = -70;
    if (st === 'have' || st === 'gold') tool(g, k, sx, sy, 0.62, st === 'gold' ? '#ffcf70' : null);
    if (st === 'miss') { g.save(); g.setLineDash([4, 3]); g.strokeStyle = '#ff4a3a'; g.lineWidth = 2.5; g.strokeRect(sx - 11, sy - 20, 22, 36); g.restore(); } });
  g.restore();
}
const KITCHEN1_SLOTS = ['miss', 'have', 'have', 'have', 'have'];
function montageSlots(t) { const name = T.MISSING[Math.max(0, Math.min(T.MISSING.length - 1, T.missAt(t)))].slice(3); const k = T.TOOLS.indexOf(name); return T.TOOLS.map((_, i) => i === k ? 'miss' : 'have'); }
// garage: how many tools are in the box (tool i flies from the pegboard at TICKS[i] - 0.5)
function packedCount(t) {
  if (t >= T.CLOSE) return 5;
  if (t < T.G2) return 1;   // morning rush: everything but the wrench is already in the box
  if (t >= T.G2 && t < T.K2) return T.TICKS.filter(x => t >= x).length;
  if (t >= T.MONTHS[0]) return Math.floor(((t - T.MONTHS[0]) % 3.2) / 0.55);
  return 0;
}
function flyingTool(t) {   // -> [k, u] or null
  if (t >= T.CLOSE) return null;
  if (t >= T.G2 && t < T.K2) { for (let i = 0; i < 5; i++) { const u = (t - (T.TICKS[i] - 0.5)) / 0.5; if (u >= 0 && u < 1) return [i, u]; } return null; }
  if (t >= T.MONTHS[0]) { const lt = (t - T.MONTHS[0]) % 3.2, i = Math.floor((lt + 0.5) / 0.55); if (i < 5) { const u = (lt - (i * 0.55 + 0.55 - 0.5)) / 0.5; if (u >= 0 && u < 1) return [i, u]; } }
  return null;
}

// ---------- garage ----------
function garage(g, t) {
  const X0 = -400, X1 = 1500;
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -800, X1 - X0, TOP + 800);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#2a2624'); bw.addColorStop(1, '#3a3430'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let y = TOP + 60; y < F; y += 80) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  for (let y = TOP + 60, r = 0; y < F; y += 80, r++) for (let x = X0 + (r % 2) * 80; x < X1; x += 160) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 80); g.stroke(); }
  g.fillStyle = '#1e1a18'; g.fillRect(X0, TOP - 22, X1 - X0, 22);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#3a3836'); fl.addColorStop(1, '#121110'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  // pegboard + tools
  g.fillStyle = '#6a4a30'; g.fillRect(T.PEG.x0, T.PEG.y0, T.PEG.x1 - T.PEG.x0, T.PEG.y1 - T.PEG.y0);
  g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = T.PEG.y0 + 14; y < T.PEG.y1; y += 22) for (let x = T.PEG.x0 + 14; x < T.PEG.x1; x += 22) g.fillRect(x, y, 3, 3);
  g.strokeStyle = '#3a2618'; g.lineWidth = 6; g.strokeRect(T.PEG.x0, T.PEG.y0, T.PEG.x1 - T.PEG.x0, T.PEG.y1 - T.PEG.y0);
  const n = packedCount(t), fly = flyingTool(t);
  PEG_X.forEach((x, k) => { g.save(); g.setLineDash([5, 4]); g.strokeStyle = 'rgba(255,230,200,0.25)'; g.lineWidth = 2; g.strokeRect(x - 22, PEG_Y - 34, 44, 68); g.restore();
    const gone = t < T.G2 ? k > 0 : k < n || (fly && fly[0] === k); if (!gone) tool(g, k, x, PEG_Y, 1.3); });
  // bench
  const B = T.BENCH; g.fillStyle = '#6a4a2e'; g.fillRect(B.x0 - 10, B.y, B.x1 - B.x0 + 20, 20); g.fillStyle = 'rgba(255,220,180,0.18)'; g.fillRect(B.x0 - 10, B.y, B.x1 - B.x0 + 20, 3);
  g.fillStyle = '#2e2018'; g.fillRect(B.x0, B.y + 20, 14, F - B.y - 20); g.fillRect(B.x1 - 14, B.y + 20, 14, F - B.y - 20); g.fillRect(B.x0, 1390, B.x1 - B.x0, 10);
  // bench lamp (arm lamp)
  const lx = T.BLAMP_X; g.fillStyle = '#1a1a1c'; g.fillRect(lx - 24, B.y - 8, 48, 8); g.strokeStyle = '#1a1a1c'; g.lineWidth = 6; g.beginPath(); g.moveTo(lx, B.y - 8); g.lineTo(lx + 20, B.y - 120); g.lineTo(lx + 70, B.y - 160); g.stroke();
  g.fillStyle = '#242426'; g.save(); g.translate(lx + 74, B.y - 160); g.rotate(0.5); g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); g.lineTo(12, -26); g.lineTo(-12, -26); g.fill(); g.restore();
  // checklist board
  if (t >= T.LAMP + 0.3 || t >= T.MONTHS[0]) {
    const L = T.LIST, a = ss(T.LAMP + 0.3, T.LAMP + 0.6, t); g.save(); g.globalAlpha = t >= T.MONTHS[0] ? 1 : a;
    g.fillStyle = '#4a3420'; rr(g, L.x0, L.y0, L.x1 - L.x0, L.y1 - L.y0, 6); g.fill(); g.fillStyle = '#efe8d8'; g.fillRect(L.x0 + 10, L.y0 + 26, L.x1 - L.x0 - 20, L.y1 - L.y0 - 36);
    g.fillStyle = '#888'; g.fillRect((L.x0 + L.x1) / 2 - 22, L.y0 + 12, 44, 18);
    g.font = '800 14px IT'; g.textAlign = 'left'; g.textBaseline = 'middle';
    const ticks = t >= T.MONTHS[0] ? packedCount(t) : T.TICKS.filter(x => t >= x).length;
    T.TOOLS.forEach((name, k) => { const y = L.y0 + 50 + k * 30; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.strokeRect(L.x0 + 18, y - 8, 16, 16);
      g.fillStyle = '#2a1e14'; g.fillText(name, L.x0 + 42, y + 1);
      if (k < ticks) { g.strokeStyle = '#d08a10'; g.lineWidth = 4; g.beginPath(); g.moveTo(L.x0 + 18, y); g.lineTo(L.x0 + 25, y + 7); g.lineTo(L.x0 + 38, y - 12); g.stroke(); } });
    g.restore();
  }
  // door out
  g.fillStyle = '#18161a'; g.fillRect(T.GDOOR_X - 12, 1090, 164, F - 1090); g.fillStyle = '#4a4e56'; g.fillRect(T.GDOOR_X, 1100, 140, F - 1100);
  g.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = 1130; y < F; y += 50) g.fillRect(T.GDOOR_X, y, 140, 4); g.fillStyle = '#c8c8c8'; g.fillRect(T.GDOOR_X + 14, 1280, 18, 6);
  // overhead bulb
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(560, TOP); g.lineTo(560, 800); g.stroke(); bulbGlass(g, 560, 812, 1.2);
  // box on the bench (garage, not carried)
  const onBench = t < T.GRAB + 0.2 || (t >= T.G2 && t < T.K2) || t >= T.MONTHS[0];
  if (onBench) { const open = t < T.GRAB ? 0 : (t >= T.G2 && t < T.READY) || (t >= T.MONTHS[0] && t < T.CLOSE) ? 1 : t >= T.CLOSE ? 1 - ss(T.CLOSE, T.CLOSE + 0.3, t) : 1 - ss(T.READY - 0.3, T.READY, t);
    toolbox(g, T.GBOX[0], T.GBOX[1], t < T.G2 ? 0 : open, T.TOOLS.map((_, k) => k < n ? (t >= T.READY - 0.3 ? 'gold' : 'gold') : 'empty'), 1); }
}

// ---------- kitchen ----------
function leaking(t) { return (t >= T.K1 && t < T.FIXED1) || (t >= T.MONTAGE[0] && t < T.RESULT) || (t >= T.K2 && t < T.FIXED2); }
function kitchen(g, t) {
  const X0 = OX - 400, X1 = OX + 1500;
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -800, X1 - X0, TOP + 800);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#3a3026'); bw.addColorStop(1, '#4a3c2e'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  // tiles behind the sink
  g.fillStyle = '#5a5048'; g.fillRect(T.SINK.x0 - 40, 1080, T.SINK.x1 - T.SINK.x0 + 80, T.SINK.y - 1080);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let y = 1080; y < T.SINK.y; y += 32) { g.beginPath(); g.moveTo(T.SINK.x0 - 40, y); g.lineTo(T.SINK.x1 + 40, y); g.stroke(); }
  for (let x = T.SINK.x0 - 40; x < T.SINK.x1 + 40; x += 32) { g.beginPath(); g.moveTo(x, 1080); g.lineTo(x, T.SINK.y); g.stroke(); }
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 22, X1 - X0, 22); g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 26, X1 - X0, 26);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#5a4a3a'); fl.addColorStop(1, '#16110c'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; for (let x = X0; x < X1; x += 90) { g.beginPath(); g.moveTo(x, F); g.lineTo(x - 60, F + 300); g.stroke(); }
  // window over the sink
  const W = { x: T.SINK.x0 + 30, y: 860, w: T.SINK.x1 - T.SINK.x0 - 60, h: 180 };
  const sk = g.createLinearGradient(0, W.y, 0, W.y + W.h); const day = t >= T.K2 && t < T.MONTHS[0];
  sk.addColorStop(0, day ? '#3a4a7a' : '#1d2556'); sk.addColorStop(1, day ? '#c88a6a' : '#4d3a68');
  g.fillStyle = '#17110f'; g.fillRect(W.x - 12, W.y - 12, W.w + 24, W.h + 24); g.fillStyle = sk; g.fillRect(W.x, W.y, W.w, W.h); glass(g, W.x, W.y, W.w, W.h);
  // door
  g.fillStyle = '#1a1210'; g.fillRect(T.KDOOR_X - 72, 1090, 144, F - 1090); g.fillStyle = '#5a3a24'; g.fillRect(T.KDOOR_X - 60, 1100, 120, F - 1100);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(T.KDOOR_X - 44, 1120, 88, 110); g.strokeRect(T.KDOOR_X - 44, 1260, 88, 140);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(T.KDOOR_X + 44, 1300, 6, 0, TAU); g.fill();
  // clock
  const [cx, cy] = T.CLOCK; g.fillStyle = '#efe8d8'; g.beginPath(); g.arc(cx, cy, 44, 0, TAU); g.fill(); g.strokeStyle = '#2a2018'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#2a2018'; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.fillRect(cx + Math.sin(a) * 34 - 2, cy - Math.cos(a) * 34 - 2, 4, 4); }
  const hh = T.clockH(t), am = hh * TAU, ah = (8 + hh) / 12 * TAU;
  g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ah) * 20, cy - Math.cos(ah) * 20); g.stroke();
  g.lineWidth = 3; g.strokeStyle = hh > 0 && hh < 21 && t < T.RESULT ? '#c8302a' : '#2a2018'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(am) * 32, cy - Math.cos(am) * 32); g.stroke();
  // sink counter + cabinet with open doors
  const S = T.SINK; g.fillStyle = '#7a6a5a'; g.fillRect(S.x0 - 20, S.y, S.x1 - S.x0 + 40, 18); g.fillStyle = 'rgba(255,240,220,0.2)'; g.fillRect(S.x0 - 20, S.y, S.x1 - S.x0 + 40, 3);
  g.fillStyle = '#9aa0a8'; g.fillRect((S.x0 + S.x1) / 2 - 4, S.y - 60, 8, 60); g.fillRect((S.x0 + S.x1) / 2 - 4, S.y - 60, 40, 8);
  g.fillStyle = '#1a1410'; g.fillRect(S.x0, S.y + 18, S.x1 - S.x0, F - S.y - 18 - 26);
  g.fillStyle = '#8a6a48'; g.fillRect(S.x0 - 50, S.y + 18, 50, F - S.y - 44); g.fillRect(S.x1, S.y + 18, 50, F - S.y - 44);
  g.strokeStyle = '#8a9098'; g.lineWidth = 12; g.beginPath(); g.moveTo(T.PIPE[0] - 40, S.y + 18); g.lineTo(T.PIPE[0] - 40, T.PIPE[1] - 20); g.quadraticCurveTo(T.PIPE[0] - 40, T.PIPE[1] + 20, T.PIPE[0], T.PIPE[1] + 14); g.lineTo(T.PIPE[0] + 60, T.PIPE[1] + 14); g.lineTo(T.PIPE[0] + 60, S.y + 60); g.stroke();
  // puddle
  const wet = leaking(t) ? 1 : t < T.K2 ? 0.5 : 0.2;
  g.fillStyle = `rgba(110,150,200,${0.35 * wet})`; g.beginPath(); g.ellipse(T.PIPE[0], F + 8, 90, 10, 0, 0, TAU); g.fill();
  // pendant
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(OX + 700, TOP); g.lineTo(OX + 700, 790); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(OX + 662, 824); g.lineTo(OX + 738, 824); g.lineTo(OX + 718, 790); g.lineTo(OX + 682, 790); g.fill(); bulbGlass(g, OX + 700, 830, 1);
  // toolbox on the floor
  const onFloor = (t >= T.OPEN1 - 0.4 && t < T.RESULT + 99 && t < T.K2) || (t >= T.OPEN2 - 0.3 && t < T.MONTHS[0]);
  if (onFloor && !(t >= T.OUT1[0] && t < T.BACK1 && false)) {
    const first = t < T.K2, o = first ? ss(T.OPEN1 - 0.1, T.OPEN1 + 0.2, t) : ss(T.OPEN2 - 0.1, T.OPEN2 + 0.2, t);
    const slots = !first ? ['gold', 'gold', 'gold', 'gold', 'gold'] : t >= T.MONTAGE[0] && t < T.RESULT ? montageSlots(t) : KITCHEN1_SLOTS;
    toolbox(g, T.KBOX[0], T.KBOX[1], o, slots, 1.05);
  }
}
function drips(g, t) { if (!leaking(t)) return; for (let k = 0; k < 3; k++) { const u = ((t * 1.6 + k / 3) % 1); g.fillStyle = 'rgba(150,190,240,0.85)'; g.beginPath(); g.ellipse(T.PIPE[0], T.PIPE[1] + 24 + u * (F - T.PIPE[1] - 20), 4, 6, 0, 0, TAU); g.fill(); } }

// ---------- lights ----------
function lights(t) {
  const pts = [], c = cold(t);
  const inKitchen = (t >= T.K1 && t < T.G2) || (t >= T.K2 && t < T.MONTHS[0]);
  if (inKitchen) {
    pts.push({ x: OX + 700, y: 900, r: 700, c: [1, 0.8, 0.55], I: 0.75 * (1 - 0.55 * c) });
    pts.push({ x: OX + 560, y: 900, r: 900, c: [0.5, 0.58, 1], I: 0.12 + 0.34 * c });
    if (t >= T.OPEN2) pts.push({ x: T.KBOX[0], y: T.KBOX[1] - 60, r: 300, c: [1, 0.75, 0.4], I: 0.5 * ss(T.OPEN2, T.OPEN2 + 0.4, t) });
    if (t >= T.OPEN1 && t < T.OUT1[0]) pts.push({ x: T.KBOX[0], y: T.KBOX[1] - 60, r: 220, c: [1, 0.25, 0.2], I: 0.35 });
  } else {
    const n2 = night2(t), lamp = t >= T.G2 ? ss(T.LAMP, T.LAMP + 0.15, t) : 0;
    pts.push({ x: 560, y: 880, r: 760, c: [1, 0.8, 0.58], I: n2 ? 0.42 : 0.72 });
    pts.push({ x: 560, y: 900, r: 900, c: [0.5, 0.58, 1], I: n2 ? 0.2 : 0.12 });
    if (lamp > 0) pts.push({ x: T.BLAMP_X + 120, y: 1230, r: 520, c: [1, 0.74, 0.38], I: 0.8 * lamp });
  }
  return { pts, rects: [] };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), cl = charAt(T.CLIENT, t), L = lights(t), c = cold(t), id = shotAt(T.SHOTS, t).id;
  const inKitchen = id.startsWith('kitchen') || id === 'montage' || id === 'result';
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.5, 0.34, c), lerp(0.46, 0.38, c), lerp(0.58, 0.62, c)],
    world: g2 => inKitchen ? kitchen(g2, t) : garage(g2, t),
    items: [
      { y: 1439, d: g2 => { if (inKitchen) drips(g2, t); } },
      { y: 1440, d: g2 => { if (cl && inKitchen) figure(g2, cl, L); } },
      { y: 1441, d: g2 => { if (!st) return; figure(g2, st, L, { cap: true });
        if (st.s.act === 'walk' && st.s.carry) { const [hx, hy] = st.J.hF; toolbox(g2, hx + 8, hy + 40, 0, [], 0.7); }
        if (st.s.act === 'pick' && t > T.GRAB) { const [hx, hy] = st.J.hF; toolbox(g2, hx + 4, hy + 40, 0, [], 0.7); } } },
      { y: 1442, d: g2 => { const f = flyingTool(t); if (!f || inKitchen) return; const [k, u] = f, e = ss(0, 1, u);
        tool(g2, k, lerp(PEG_X[k], T.GBOX[0] - 48 + k * 24, e), lerp(PEG_Y, T.GBOX[1] - 70, e) - 80 * 4 * u * (1 - u), lerp(1.3, 0.62, e), '#ffcf70'); } },
    ],
    emissive: g2 => {
      if (inKitchen) { bulbE(g2, OX + 700, 830, 0.85 * (1 - 0.55 * c), 1); reflection(g2, OX + 700, 0.5, [1, 0.8, 0.55], 110, t, F + 6);
        if (t >= T.OPEN1 && t < T.OUT1[0]) glow(g2, T.KBOX[0] - 48, T.KBOX[1] - 100, 60, [1, 0.25, 0.2], 0.6);
        if (t >= T.OPEN2) { glow(g2, T.KBOX[0], T.KBOX[1] - 80, 180, [1, 0.78, 0.4], 0.3 + 0.5 * (1 - ss(T.OPEN2, T.OPEN2 + 1, t))); sparks(g2, T.KBOX[0], T.KBOX[1] - 80, T.OPEN2 + 0.1, t, [1, 0.85, 0.5], 18, 0.8); }
        sparks(g2, T.PIPE[0], T.PIPE[1] + 20, T.FIXED2, t, [1, 0.85, 0.5], 18, 0.8);
        if (t >= T.SHAKE && t < T.SHAKE + 1.2) glow(g2, (T.KNEEL_X + 60 + T.CLIENT_X - 130) / 2, 1238, 200, [1, 0.8, 0.45], 0.7 * (1 - (t - T.SHAKE) / 1.2));
      } else {
        bulbE(g2, 560, 812, night2(t) ? 0.5 : 0.85, 1.2);
        if (t < T.G2 && t > T.RUN[0] + 0.2) glow(g2, PEG_X[0], PEG_Y, 90, [1, 0.25, 0.2], 0.55 * (0.7 + 0.3 * Math.sin(t * 9)) * ss(T.RUN[0] + 0.2, T.RUN[0] + 0.6, t));
        const lamp = t >= T.G2 ? ss(T.LAMP, T.LAMP + 0.15, t) : 0;
        if (lamp > 0) { const lx = T.BLAMP_X + 80, ly = T.BENCH.y - 150; glow(g2, lx, ly, 60, [1, 0.85, 0.6], 0.9 * lamp);
          const cone = g2.createLinearGradient(0, ly, 0, T.BENCH.y); cone.addColorStop(0, `rgba(255,205,140,${0.28 * lamp})`); cone.addColorStop(1, 'rgba(255,190,120,0.04)');
          g2.fillStyle = cone; g2.beginPath(); g2.moveTo(lx - 10, ly); g2.lineTo(lx + 14, ly); g2.lineTo(lx + 240, T.BENCH.y); g2.lineTo(lx - 60, T.BENCH.y); g2.fill();
          if (t < T.LAMP + 1.2) glow(g2, lx + 60, 1200, 520, [1, 0.78, 0.4], 0.7 * (1 - (t - T.LAMP) / 1.2)); }
        const f = flyingTool(t); if (f) { const [k, u] = f, e = ss(0, 1, u); glow(g2, lerp(PEG_X[k], T.GBOX[0] - 48 + k * 24, e), lerp(PEG_Y, T.GBOX[1] - 70, e) - 80 * 4 * u * (1 - u), 50, [1, 0.8, 0.45], 0.6); }
        if (t >= T.READY && t < T.K2) { glow(g2, T.GBOX[0], T.GBOX[1] - 40, 160, [1, 0.78, 0.4], 0.35 + 0.5 * (1 - ss(T.READY, T.READY + 1, t))); sparks(g2, T.GBOX[0], T.GBOX[1] - 50, T.READY, t, [1, 0.85, 0.5], 18, 0.8); }
        if (t >= T.MONTHS[0]) glow(g2, T.GBOX[0], T.GBOX[1] - 40, 140, [1, 0.78, 0.4], 0.3);
      }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, id),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y, size = 90) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, id) {
  const z = cam[2], zt = Math.min(z, 1.6);
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const BOXTAG = [T.KBOX[0] - 10, T.KBOX[1] - 380];
  if (id === 'garage1') {
    block(g, t, 0.2, T.K1, [[['JOB AT ', WHITE], ['8 AM.', GOLD]], [['HE PACKS IN A RUSH.', WHITE]]], 300, 88, 104);
  }
  if (id === 'kitchen1') {
    block(g, t, T.K1 + 0.05, T.OPEN1, [[['A LEAKING SINK. ', WHITE], ['$120', GOLD]]], 300, 76, 0);
    block(g, t, T.OPEN1 + 0.05, T.OUT1[1], [[['HE FORGOT THE ', WHITE], ['WRENCH.', GOLD]]], 300, 76, 0);
    wtag(...BOXTAG, 'NO WRENCH', T.OPEN1 + 0.3, false, T.OUT1[0] + 0.3);
    wtag(T.KDOOR_X, 1060, 'TRIP TO THE STORE', T.OUT1[0] + 0.3, false, T.MONTAGE[0]);
    wtag(T.CLOCK[0], T.CLOCK[1] - 80, '+1 HOUR', T.OUT1[1], false, T.MONTAGE[0]);
    block(g, t, T.OUT1[1] + 0.05, T.MONTAGE[0], [[['A 1-HOUR JOB', WHITE]], [['TAKES ', WHITE], ['2 HOURS.', GOLD]]], 300, 84, 100);
  }
  if (id === 'montage') {
    counter(g, t, [['JOB ', WHITE], [String(T.jobAt(t)), GOLD]], T.MONTAGE[0] + 0.05, T.RESULT, 300, 104);
    counter(g, t, [['LOST ', WHITE], [T.lostAt(t) + ' HOURS', GOLD]], T.MONTAGE[0] + 0.2, T.RESULT, 420, 72);
    const k = Math.max(0, Math.min(T.MISSING.length - 1, T.missAt(t))), t0 = T.MONTAGE[0] + k * (T.MONTAGE[1] - T.MONTAGE[0]) / T.MISSING.length;
    wtag(...BOXTAG, T.MISSING[k], t0 + 0.02, false);
  }
  if (id === 'result') {
    block(g, t, T.RESULT + 0.05, T.G2, [[['ONE MONTH:', WHITE]], [['38 HOURS ', GOLD], ['LOST.', WHITE]]], 300, 92, 108);
    wtag(T.KNEEL_X - 30, 1080, '-$1,520', T.RESULT + 0.5, false);
    wtag(T.CLIENT_X, 1080, 'NEXT TIME: SOMEONE ELSE', T.RESULT + 1.1, false);
  }
  if (id === 'garage2') {
    block(g, t, T.G2 + 0.05, T.TICKS[0] - 0.1, [[['SO THE ', WHITE], ['NIGHT BEFORE...', GOLD]]], 300, 84, 0);
    block(g, t, T.TICKS[0], T.READY, [[['HE ', WHITE], ['CHECKS', GOLD], [' EVERY TOOL.', WHITE]]], 300, 80, 0);
    block(g, t, T.READY + 0.05, T.K2, [[['PACKED. ', WHITE], ['READY.', GOLD]]], 300, 92, 0);
    wtag(T.GBOX[0], T.GBOX[1] - 140, 'READY', T.READY + 0.1, true);
  }
  if (id === 'kitchen2') {
    block(g, t, T.K2 + 0.05, T.OPEN2, [[['NEXT ', WHITE], ['MORNING.', GOLD]]], 300, 92, 0);
    block(g, t, T.OPEN2 + 0.05, T.FIXED2, [[['EVERYTHING ', WHITE], ['THERE.', GOLD]]], 300, 92, 0);
    block(g, t, T.FIXED2 + 0.05, T.MONTHS[0], [[['DONE IN ', WHITE], ['1 HOUR.', GOLD]]], 300, 92, 0);
    wtag(...BOXTAG, 'ALL 5 TOOLS', T.OPEN2 + 0.3, true, T.FIXED2);
    wtag(T.KNEEL_X + 60, 1080, '$120 +$20 TIP', T.SHAKE + 0.1, true);
    wtag(T.CLIENT_X - 130, 1080, 'CALLS HIM AGAIN', T.SHAKE + 0.5, false);
  }
  if (id === 'months') {
    counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.MONTHS[0] + 0.05, T.CLOSE - 0.1, 300, 104);
    counter(g, t, [['EARNS ', WHITE], [T.money(T.earnAt(t)) + '/MO', GOLD]], T.MONTHS[0] + 0.2, T.CLOSE - 0.1, 420, 76);
    wtag(T.GBOX[0], T.GBOX[1] - 150, '0 HOURS LOST', T.MONTHS[0] + 0.3, true, T.CLOSE);
  }
  closing(g, t, T.CLOSE, [[['THE JOB STARTS', WHITE]], [['THE NIGHT ', WHITE], ['BEFORE.', GOLD]]], 300, 84, 100);
}
