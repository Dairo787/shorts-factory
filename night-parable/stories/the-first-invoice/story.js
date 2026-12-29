// "The First Invoice": one small room at night. Front door on the left, a repair desk with a desk lamp, a window on the
// right that later carries a REPAIRS $20 neon sign. Neighbours bring broken things (radio, lamp, toaster, clock); he fixes
// them for free until he hands over his first invoice. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, dust, sparks, neon, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -600, X1 = 1700, F = T.FEET, RED = '#ff5a5a', D = T.DESK;
let SKY;
export function init() { initPost(); SKY = makeSkyline(1400, 64); }
const signLv = t => (t < T.SIGN ? 0 : t < T.SIGN + 0.5 ? (Math.floor((t - T.SIGN) * 22) % 3 ? 1 : 0.2) : 1);

// ---------- props ----------
function item(g, kind, x, yb, s, fixed) {   // yb = bottom of the item
  g.save(); g.translate(x, yb); g.scale(s, s);
  const body = fixed ? '#8a6a4a' : '#5a5650', dark = '#1e1a18';
  if (kind === 'radio') {
    g.fillStyle = body; rr(g, -26, -34, 52, 34, 5); g.fill();
    g.fillStyle = dark; g.beginPath(); g.arc(-10, -17, 10, 0, TAU); g.fill(); g.fillStyle = fixed ? '#e8c070' : '#3a3632'; g.fillRect(6, -26, 14, 6);
    g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.moveTo(16, -34); g.lineTo(28, -56); g.stroke();
  } else if (kind === 'lamp') {
    g.fillStyle = dark; g.fillRect(-14, -5, 28, 5); g.fillRect(-2, -34, 4, 30);
    g.fillStyle = fixed ? '#e8c070' : body; g.beginPath(); g.moveTo(-18, -32); g.lineTo(18, -32); g.lineTo(10, -52); g.lineTo(-10, -52); g.fill();
  } else if (kind === 'toaster') {
    g.fillStyle = body; rr(g, -24, -30, 48, 30, 8); g.fill(); g.fillStyle = dark; g.fillRect(-14, -30, 10, 4); g.fillRect(4, -30, 10, 4); g.fillRect(24, -20, 5, 8);
  } else {   // alarm clock
    g.fillStyle = body; g.beginPath(); g.arc(0, -20, 18, 0, TAU); g.fill(); g.fillStyle = fixed ? '#f4ead8' : '#9a948a'; g.beginPath(); g.arc(0, -20, 13, 0, TAU); g.fill();
    g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, -29); g.moveTo(0, -20); g.lineTo(6, -18); g.stroke();
    g.fillStyle = dark; g.beginPath(); g.arc(-13, -37, 5, 0, TAU); g.arc(13, -37, 5, 0, TAU); g.fill(); g.fillRect(-12, -3, 4, 4); g.fillRect(8, -3, 4, 4);
  }
  g.restore();
}
function invoice(g, x, y, rot, s = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#f2ece0'; g.fillRect(-20, -26, 40, 52);
  g.fillStyle = '#2a2420'; g.font = '800 8px IT'; g.textAlign = 'center'; g.fillText('INVOICE', 0, -15);
  g.fillStyle = 'rgba(60,50,40,0.45)'; for (let k = 0; k < 3; k++) g.fillRect(-13, -8 + k * 7, 26, 2);
  g.fillStyle = '#c98f2a'; g.font = '800 13px IT'; g.fillText('$20', 0, 20);
  g.restore();
}
function coin(g, x, y, r = 6) { g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#c98f2a'; g.beginPath(); g.arc(x, y, r * 0.55, 0, TAU); g.fill(); }
const coinsIn = t => T.VISITS.filter(v => v.pay && t >= v.pay + 0.3).length + (t >= T.PAY + 0.3 ? 1 : 0);
function jar(g, t) {
  const [x, yb] = T.JAR, f = clamp(coinsIn(t) / 9);
  g.fillStyle = 'rgba(200,220,230,0.22)'; rr(g, x - 18, yb - 50, 36, 50, 6); g.fill();
  if (f > 0) { g.fillStyle = '#d4a23e'; g.fillRect(x - 14, yb - 4 - 40 * f, 28, 40 * f); }
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x - 13, yb - 44, 3, 36); g.fillStyle = '#4a3a2c'; g.fillRect(x - 20, yb - 57, 40, 8);
}
function desk(g, t) {
  g.fillStyle = '#5a3a26'; g.fillRect(D.x0, D.top, D.x1 - D.x0, 14); g.fillStyle = 'rgba(255,230,190,0.22)'; g.fillRect(D.x0, D.top, D.x1 - D.x0, 3);
  g.fillStyle = '#3e281a'; g.fillRect(D.x0 + 8, D.top + 14, 12, F - D.top - 14); g.fillRect(D.x1 - 20, D.top + 14, 12, F - D.top - 14); g.fillRect(D.x0 + 8, D.top + 14, D.x1 - D.x0 - 16, 40);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(D.x0 + 24, D.top + 22, D.x1 - D.x0 - 48, 24); g.fillStyle = '#c9a35a'; g.fillRect((D.x0 + D.x1) / 2 - 8, D.top + 32, 16, 4);
  // desk lamp
  const [bx, by] = T.LAMP.base, [hx, hy] = T.LAMP.head;
  g.fillStyle = '#1a1816'; g.fillRect(bx - 16, by - 6, 32, 6); g.strokeStyle = '#1a1816'; g.lineWidth = 5; g.beginPath(); g.moveTo(bx, by - 6); g.lineTo(bx + 6, hy - 20); g.lineTo(hx + 10, hy - 6); g.stroke();
  g.fillStyle = '#26221e'; g.beginPath(); g.moveTo(hx - 22, hy + 10); g.lineTo(hx + 16, hy - 4); g.lineTo(hx + 8, hy - 18); g.lineTo(hx - 12, hy - 10); g.fill();
  // tools
  g.fillStyle = '#8a8a90'; g.fillRect(600, D.top - 4, 22, 4); g.fillStyle = '#b83a2a'; g.fillRect(600, D.top - 4, 9, 4);
  jar(g, t);
}
function stool(g) { g.fillStyle = '#3a2a1e'; g.fillRect(T.SEAT - 30, 1368, 60, 10); g.fillRect(T.SEAT - 26, 1378, 6, F - 1378); g.fillRect(T.SEAT + 20, 1378, 6, F - 1378); }

// ---------- set ----------
function world(g, t) {
  const [wx, wy, ww, wh] = T.WIN;
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#1a2050'); sk.addColorStop(1, '#5a4878'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.drawImage(SKY, wx - 300, wy + wh - 150, 1000, 314);
  g.fillStyle = '#4a3a34'; g.fillRect(X0, -1200, wx - X0, 2640); g.fillRect(wx + ww, -1200, X1 - wx - ww, 2640); g.fillRect(wx, -1200, ww, wy + 1200); g.fillRect(wx, wy + wh, ww, F - wy - wh);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 46) g.fillRect(x, 300, 20, F - 300);
  g.fillStyle = '#382a24'; g.fillRect(X0, 1250, X1 - X0, F - 1250); g.fillStyle = 'rgba(255,230,190,0.08)'; g.fillRect(X0, 1250, X1 - X0, 4);
  g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = X0; x < X1; x += 90) g.fillRect(x, 1260, 3, F - 1260);
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, 12); g.fillRect(wx - 12, wy + wh, ww + 24, 14); g.fillRect(wx - 12, wy, 12, wh); g.fillRect(wx + ww, wy, 12, wh);
  glass(g, wx, wy, ww, wh);
  g.fillStyle = '#2c201a'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(255,220,180,0.05)'; for (let y = F + 30; y < F + 600; y += 46) g.fillRect(X0, y, X1 - X0, 2);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(X0, F - 10, X1 - X0, 10);
  // door (opens when someone comes in)
  const d = T.DOOR, open = [[1.0, 1.5], [4.9, 5.5], [11.4, 11.9], [17.1, 17.7]].some(([a, b]) => t >= a && t < b);
  g.fillStyle = '#17110f'; g.fillRect(d - 72, 1120, 144, F - 1120);
  if (open) { g.fillStyle = '#2a2040'; g.fillRect(d - 62, 1130, 124, F - 1130); g.fillStyle = '#5a3524'; g.fillRect(d - 62, 1130, 24, F - 1130); }
  else { g.fillStyle = '#5a3524'; g.fillRect(d - 62, 1130, 124, F - 1130); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(d - 48, 1150, 96, 120); g.fillRect(d - 48, 1290, 96, 130); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(d + 46, 1290, 6, 0, TAU); g.fill(); }
  // wall clock: spins fast through the free nights
  const [cx, cy] = T.CLOCK, hr = t < T.MONT[0] ? 0.7 : t < T.BROKE ? 0.7 + (t - T.MONT[0]) * 9 : t < T.MONTHS[0] ? 2.2 : 2.2 + (t - T.MONTHS[0]) * 6;
  g.fillStyle = '#17110f'; g.beginPath(); g.arc(cx, cy, 40, 0, TAU); g.fill(); g.fillStyle = '#e8e0d0'; g.beginPath(); g.arc(cx, cy, 34, 0, TAU); g.fill();
  g.fillStyle = '#3a3430'; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.fillRect(cx + Math.sin(a) * 27 - 1.5, cy - Math.cos(a) * 27 - 1.5, 3, 3); }
  g.strokeStyle = '#1a1614'; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hr * TAU / 12) * 16, cy - Math.cos(hr * TAU / 12) * 16); g.stroke();
  g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(hr * TAU) * 25, cy - Math.cos(hr * TAU) * 25); g.stroke();
  // neon sign backing in the window
  if (t >= T.SIGN) { g.fillStyle = 'rgba(10,8,12,0.55)'; g.fillRect(wx + 14, wy + 40, ww - 28, 110); }
  stool(g);
  desk(g, t);
}

// ---------- items ----------
const RIG = k => T.NEIGHBOURS[k];
function itemState(v, t) {   // { x, yb, s, fixed } or null
  const st = charAt(RIG(v.who), t);
  const deskFrom = v.onDeskFrom ?? v.desk;
  if (t >= deskFrom && t < v.back) return { x: T.SPOT[0], yb: T.SPOT[1], s: 1, fixed: t >= v.fixed };
  if (!st) return null;
  if (t < deskFrom && t >= v.arrive - 1.2) return { x: st.J.hF[0] + 6 * st.J.face, yb: st.J.hF[1] + 14, s: 0.9, fixed: false };
  if (t >= v.back && t < v.gone) return { x: st.J.hF[0] + 6 * st.J.face, yb: st.J.hF[1] + 14, s: 0.9, fixed: true };
  return null;
}
function items(g, t) { for (const v of T.VISITS) { const p = itemState(v, t); if (p) item(g, v.kind, p.x, p.yb, p.s, p.fixed); } }
function invoiceState(t, hero, n7) {
  if (t >= T.WRITE[0] && t < T.OFFER[0]) return { x: 600, y: T.DESK.top - 4, rot: Math.PI / 2, s: 0.8 };
  if (t >= T.OFFER[0] && t < T.DROP && hero) return { x: hero.J.hF[0] - 8, y: hero.J.hF[1] - 6, rot: -0.15, s: 0.9 };
  if (t >= T.DROP && t < T.READ[1] && n7) return { x: n7.J.hF[0] + 6, y: n7.J.hF[1] - 14, rot: 0.1, s: t >= T.READ[0] ? 1.2 : 0.9 };
  return null;
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], [wx, wy, ww, wh] = T.WIN;
  pts.push({ x: T.LAMP.head[0], y: T.LAMP.head[1] + 60, r: 520, c: [1, 0.8, 0.55], I: 0.62 });
  pts.push({ x: 300, y: 900, r: 700, c: [1, 0.78, 0.55], I: 0.22 });
  rects.push({ x0: wx, y0: wy, x1: wx + ww, y1: wy + wh, c: [0.6, 0.68, 1], I: 0.4 });
  pts.push({ x: wx + ww / 2, y: wy + wh, r: 380, c: [0.55, 0.65, 1], I: 0.16 });
  const sl = signLv(t); if (sl > 0) pts.push({ x: wx + ww / 2, y: wy + 95, r: 480, c: [1, 0.72, 0.38], I: 0.45 * sl });
  if (t >= T.DROP && t < T.DROP + 2) pts.push({ x: 590, y: 1220, r: 500, c: [1, 0.75, 0.4], I: 0.6 * (1 - (t - T.DROP) / 2) });
  const f = clamp(coinsIn(t) / 9); if (f > 0) pts.push({ x: T.JAR[0], y: T.JAR[1] - 30, r: 160 + 160 * f, c: [1, 0.75, 0.4], I: 0.4 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), L = lights(t), hero = charAt(T.HERO, t), n7 = charAt(T.N7, t);
  const its = [{ y: 1442, d: g2 => { if (hero) figure(g2, hero, L, { cap: true }); } },
    { y: 1450, d: g2 => { items(g2, t); const iv = invoiceState(t, hero, n7); if (iv) invoice(g2, iv.x, iv.y, iv.rot, iv.s); handCoin(g2, t); } }];
  for (const [k, c] of Object.entries(T.NEIGHBOURS)) its.push({ y: k[0] === 'Q' ? 1430 : 1440, d: g2 => { const st = charAt(c, t); if (st) { figure(g2, st, L); if (c.bun) bun(g2, st); } } });
  frame(g, t, T.FPS, {
    cam, L, amb: [0.36, 0.35, 0.44],
    world: g2 => world(g2, t),
    items: its,
    emissive: g2 => emissive(g2, t),
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, hero, n7),
  });
}
function bun(g, st) { const J = st.J; g.fillStyle = '#0a090c'; g.beginPath(); g.arc(J.hc[0] - J.face * J.HR * 0.85, J.hc[1] - J.HR * 0.35, J.HR * 0.55, 0, TAU); g.fill(); }
// coins: N7's first payment flies into his hand; month payments arc into the jar
function handCoin(g, t) {
  if (t >= T.PAY - 0.3 && t < T.PAY + 0.3) { const u = clamp((t - (T.PAY - 0.3)) / 0.6); const x = lerp(T.HAND_CUST[0] - 6, T.JAR[0], u), y = lerp(1270, T.JAR[1] - 50, u) - 60 * 4 * u * (1 - u); coin(g, x, y, 7); }
  for (const v of T.VISITS) if (v.pay) { const u = (t - v.pay) / 0.3; if (u < 0 || u > 1) continue; const x = lerp(T.HAND_CUST[0] - 10, T.JAR[0], u), y = lerp(1280, T.JAR[1] - 50, u) - 50 * 4 * u * (1 - u); coin(g, x, y, 6); }
}
function emissive(g, t) {
  const [hx, hy] = T.LAMP.head;
  glow(g, hx, hy + 4, 60, [1, 0.85, 0.6], 0.8);
  const cone = g.createLinearGradient(0, hy, 0, hy + 140); cone.addColorStop(0, 'rgba(255,205,140,0.22)'); cone.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = cone; g.beginPath(); g.moveTo(hx - 20, hy + 8); g.lineTo(hx + 14, hy); g.lineTo(hx + 90, hy + 140); g.lineTo(hx - 110, hy + 140); g.fill();
  const [sx, sy] = T.SPOT;
  for (const v of T.VISITS) {
    if (v.fixed > v.desk && t >= v.desk && t < v.fixed) { glow(g, sx, sy - 22, 50, [1, 0.3, 0.25], 0.35 + 0.15 * Math.sin(t * 30)); if (Math.floor(t * 12) % 2) sparks(g, sx, sy - 24, Math.floor(t * 6) / 6, t, [1, 0.8, 0.5], 6, 0.3); }
    if (t >= v.fixed && t < v.fixed + 0.5 && v.fixed > v.desk) glow(g, sx, sy - 22, 70, [1, 0.8, 0.45], 0.7 * (1 - (t - v.fixed) / 0.5));
  }
  // the turn: the invoice changes hands
  if (t >= T.DROP && t < T.DROP + 1.6) { const u = (t - T.DROP) / 1.6; glow(g, 592, 1262, 300, [1, 0.76, 0.4], 0.75 * (1 - u)); sparks(g, 592, 1262, T.DROP, t, [1, 0.85, 0.5], 24, 1.0); }
  if (t >= T.PAY + 0.3 && t < T.PAY + 1.0) { glow(g, T.JAR[0], T.JAR[1] - 30, 90, [1, 0.8, 0.45], 0.7 * (1 - (t - T.PAY - 0.3) / 0.7)); sparks(g, T.JAR[0], T.JAR[1] - 40, T.PAY + 0.3, t, [1, 0.85, 0.5], 14, 0.7); }
  for (const v of T.VISITS) if (v.pay && t >= v.pay + 0.3 && t < v.pay + 0.8) glow(g, T.JAR[0], T.JAR[1] - 30, 70, [1, 0.8, 0.45], 0.6 * (1 - (t - v.pay - 0.3) / 0.5));
  const f = clamp(coinsIn(t) / 9); if (f > 0) glow(g, T.JAR[0], T.JAR[1] - 26, 40 + 40 * f, [1, 0.78, 0.4], 0.4 + 0.3 * f);
  // neon sign in the window
  const sl = signLv(t), [wx, wy, ww] = T.WIN;
  if (sl > 0) { neon(g, 'REPAIRS', wx + ww / 2, wy + 75, 34, [1, 0.72, 0.36], sl, cam2z); neon(g, '$20', wx + ww / 2, wy + 122, 40, [1, 0.72, 0.36], sl, cam2z); }
}
let cam2z = 1;

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, size = 50) {
  const u = (t - t0) / 1.3; if (u < 0 || u > 1) return; let [sx, sy] = toScreen(cam, x, y); sx = clamp(sx, 260, 820);
  g.save(); g.translate(sx, sy - 20 - 60 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.72, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function header(g, t, t0, t1, parts, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, hero, n7) {
  cam2z = cam[2];
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6);
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); tag(g, clamp(sx, 150, 930), sy, label, t0, t, zt, gold); };
  const ctag = (st, label, t0, gold, tEnd = 99) => { if (!st || t < t0 || t >= tEnd) return; const [x, y] = tagPos(st.J, cam); tag(g, clamp(x, 150, 930), y, label, t0, t, zt, gold); };
  if (id === 'open') {
    block(g, t, 0.3, 3.3, [[['HE CAN FIX', WHITE]], [['ANYTHING.', GOLD]]], 300, 90, 104);
    block(g, t, 3.45, T.MONT[0] - 0.05, [[['ALWAYS FOR ', WHITE], ['FREE.', GOLD]]], 300, 92, 0);
    ctag(charAt(T.N1, t), 'THANKS!', 4.15, false, 5.2);
    float(g, cam, T.SPOT[0] + 140, 1200, '$0', WHITE, 4.1, t, 56);
  }
  if (id === 'mont') {
    dayCounter(g, t, T.MONT[0], T.MONT[1], 'DAY ', 1, 30, T.BROKE - 0.05);
    wtag(T.SPOT[0], 1110, 'FIXED ' + T.fixedAt(t), T.MONT[0] + 0.1, false);
    wtag(T.SEAT + 60, 1080, 'BANK $40', T.MONT[0] + 0.3, false);
  }
  if (id === 'broke') {
    block(g, t, T.BROKE + 0.1, T.DECIDE - 0.05, [[['60 REPAIRS.', WHITE]], [['$0', RED], [' PAID.', WHITE]]], 300, 92, 106);
    wtag(T.SEAT - 10, 1130, 'BANK $40', T.BROKE + 0.4, false);
  }
  if (id === 'decide') {
    block(g, t, T.DECIDE + 0.1, T.OFFER[0] + 0.1, [[['HE WRITES HIS', WHITE]], [['FIRST ', WHITE], ['INVOICE.', GOLD]]], 300, 88, 102);
    block(g, t, T.OFFER[0] + 0.2, T.DROP - 0.02, [[['WHAT IF THEY', WHITE]], [['SAY ', WHITE], ['NO?', RED]]], 300, 92, 106);
    if (t >= T.DROP) block(g, t, T.DROP, T.PAID_SHOT - 0.05, [[['HE ', WHITE], ['ASKS.', GOLD]]], 300, 100, 0);
    wtag(600, 1220, 'INVOICE $20', T.WRITE[1] - 0.3, true, T.OFFER[0]);
    ctag(n7, 'PAID $20', T.PAY + 0.3, true, 17.2);
    wtag(T.JAR[0] - 30, 1150, 'BANK ' + T.money(T.bankAt(t)), T.DECIDE + 0.2, t >= T.PAY + 0.3, T.OFFER[0]);
    if (t >= T.PAY + 0.3) wtag(T.SEAT + 20, 1120, 'BANK $60', T.PAY + 0.3, true);
  }
  if (id === 'paid') block(g, t, T.SIGN + 0.1, T.MONTHS[0] - 0.05, [[['THEY ', WHITE], ['PAID.', GOLD]], [['AND CAME BACK.', WHITE]]], 300, 88, 102);
  if (id === 'months') {
    dayCounter(g, t, T.MONTHS[0], T.MONTHS[1], 'MONTH ', 1, 6, T.FINAL - 0.05);
    wtag(T.JAR[0], 1180, 'PER MONTH ' + T.money(T.perMonthAt(t)), T.MONTHS[0] + 0.2, true);
  }
  if (id === 'final') {
    block(g, t, T.FINAL + 0.1, T.END - 0.1, [[['$2,400', GOLD], [' A MONTH.', WHITE]]], 300, 96, 0);
    wtag(T.SEAT - 20, 1090, 'WAS $0', T.FINAL + 0.6, false, T.END - 0.1);
    closing(g, t, T.END, [[['YOUR WORK', WHITE]], [['HAS A ', WHITE], ['PRICE.', GOLD]], [['SEND THE INVOICE.', WHITE]]], 290, 80, 96);
  }
}
