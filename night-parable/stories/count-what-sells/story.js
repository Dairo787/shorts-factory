// "Count What Sells": a small clothes shop at night. Left: the door and a rack of shiny purple jackets with their unsold
// boxes piling up under it (cold). Middle: a wall shelf of folded tees (warm, sells out). Right: the counter where he
// writes the next order. The order form is a card over the top of the wall. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, bulbGlass, bulbE, dust, sparks, block, tag, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -300, X1 = 1400, TOP = 560;
const WIN = { x: 870, y: 820, w: 170, h: 250 }, RACK = { x0: 220, x1: 480, y: 1000 }, SHELF = { x0: 580, x1: 830, ys: [1000, 1110, 1220] };
const CNT = { x0: 880, x1: 1070, y: 1300 };
const TEE_COLS = ['#e8e4dc', '#4a7ac0', '#3a9a6a', '#d0b040', '#c04a4a', '#e8e4dc', '#6a5ab0', '#4a7ac0', '#3a9a6a'];
let SKY;
export function init() { initPost(); SKY = makeSkyline(700, 52); }

const coldLv = t => (t < T.MONTHS[0] ? 0.2 : t < T.SALE ? 0.2 + 0.6 * ss(T.MONTHS[0], T.MONTHS[1], t) : 0.8 * (1 - ss(T.SALE, 21.6, t)));
const teeGold = t => (t < T.SALE + 0.5 ? 0.35 : 0.35 + 0.65 * ss(T.SALE + 0.5, T.NEW[0], t));
const doorOpen = t => { let o = 0; for (const c of T.CUSTOMERS) { const st = charAt(c, t); if (st && st.J.x < 230) o = Math.max(o, 1 - clamp((st.J.x - 120) / 110)); } return o; };

// ---------- props ----------
function jacket(g, x, y, s = 1, dusty = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = '#9a9a9e'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 0); g.moveTo(-20, 12); g.lineTo(0, 2); g.lineTo(20, 12); g.stroke();
  const gr = g.createLinearGradient(-26, 0, 26, 0); gr.addColorStop(0, '#4a2a80'); gr.addColorStop(0.45, '#9a6ad8'); gr.addColorStop(1, '#3a2068'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(-14, 8); g.lineTo(14, 8); g.lineTo(30, 16); g.lineTo(36, 92); g.lineTo(26, 94); g.lineTo(22, 40); g.lineTo(22, 112); g.lineTo(-22, 112); g.lineTo(-22, 40); g.lineTo(-26, 94); g.lineTo(-36, 92); g.lineTo(-30, 16); g.closePath(); g.fill();
  g.strokeStyle = '#e0d0a0'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 12); g.lineTo(0, 110); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-12, 20, 4, 70);
  g.fillStyle = '#2a1850'; g.beginPath(); g.moveTo(-14, 8); g.lineTo(0, 26); g.lineTo(14, 8); g.lineTo(8, 6); g.lineTo(0, 16); g.lineTo(-8, 6); g.fill();
  if (dusty > 0) { g.fillStyle = `rgba(150,160,180,${0.45 * dusty})`; g.fillRect(-36, 8, 72, 8); }
  g.restore();
}
function hangingTee(g, x, y, col) {
  g.strokeStyle = '#9a9a9e'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y); g.moveTo(x - 18, y + 10); g.lineTo(x, y + 2); g.lineTo(x + 18, y + 10); g.stroke();
  g.fillStyle = col; g.beginPath(); g.moveTo(x - 12, y + 6); g.lineTo(x + 12, y + 6); g.lineTo(x + 32, y + 18); g.lineTo(x + 26, y + 36); g.lineTo(x + 18, y + 32); g.lineTo(x + 18, y + 96); g.lineTo(x - 18, y + 96);
  g.lineTo(x - 18, y + 32); g.lineTo(x - 26, y + 36); g.lineTo(x - 32, y + 18); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(x, y + 6, 7, 0, Math.PI); g.fill();
}
function teeStack(g, x, y, col, n = 5) {
  for (let k = 0; k < n; k++) { const yy = y - (k + 1) * 13; g.fillStyle = col; rr(g, x - 30, yy, 60, 12, 3); g.fill(); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x - 30, yy + 9, 60, 3); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x - 26, yy + 1, 52, 2); }
}
function box(g, x, y, a, label) {
  g.save(); g.globalAlpha = a;
  g.fillStyle = '#8a6440'; g.fillRect(x - 40, y - 52, 80, 52); g.fillStyle = '#6a4a2c'; g.fillRect(x - 40, y - 52, 80, 8); g.fillStyle = '#c8b08a'; g.fillRect(x - 6, y - 52, 12, 52);
  g.fillStyle = '#2a1850'; g.font = '800 11px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x, y - 24); g.restore();
}
function sign(g, x, y, text, bg, fg, w = 150) { g.fillStyle = bg; rr(g, x - w / 2, y - 18, w, 36, 6); g.fill(); g.fillStyle = fg; g.font = '800 20px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1); }

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -600, X1 - X0, TOP + 600);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#26262e'); bw.addColorStop(1, '#34303a'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.fillStyle = 'rgba(255,225,190,0.025)'; for (let x = X0; x < X1; x += 60) g.fillRect(x, TOP, 26, F - TOP);
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 26, X1 - X0, 26);
  g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 34, X1 - X0, 34); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(X0, F - 34, X1 - X0, 4);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#3a2a20'); fl.addColorStop(1, '#100c0a'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 420; y += 22 + k * 6, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  // door
  const o = doorOpen(t);
  g.fillStyle = '#120d0b'; g.fillRect(22, 1050, 160, F - 1050); g.fillStyle = `rgba(40,46,80,${0.4 + 0.6 * o})`; g.fillRect(32, 1060, 140, F - 1060);
  const dw = 140 * (1 - 0.7 * o); g.fillStyle = '#3a4a5a'; g.fillRect(32, 1060, dw, F - 1060);
  g.fillStyle = '#20304a'; g.fillRect(32 + dw * 0.15, 1085, dw * 0.7, 200); glass(g, 32 + dw * 0.15, 1085, dw * 0.7, 200);
  g.fillStyle = '#d8b060'; g.beginPath(); g.arc(32 + dw - 16, 1300, 6, 0, TAU); g.fill();
  // window on the right
  const w = WIN; g.fillStyle = '#17110f'; g.fillRect(w.x - 12, w.y - 12, w.w + 24, w.h + 24);
  const sk = g.createLinearGradient(0, w.y, 0, w.y + w.h); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = sk; g.fillRect(w.x, w.y, w.w, w.h);
  g.save(); g.beginPath(); g.rect(w.x, w.y, w.w, w.h); g.clip(); g.drawImage(SKY, w.x - 260, w.y + w.h - 200, 700, 240); g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(w.x + 120, w.y + 50, 12, 0, TAU); g.fill(); g.restore();
  glass(g, w.x, w.y, w.w, w.h); g.fillStyle = '#17110f'; g.fillRect(w.x + w.w / 2 - 3, w.y, 6, w.h); g.fillStyle = '#2b2522'; g.fillRect(w.x - 18, w.y + w.h + 10, w.w + 36, 10);
  // pendant lamps
  for (const lx of [350, 705]) { g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, TOP); g.lineTo(lx, 800); g.stroke();
    g.fillStyle = '#1c1816'; g.beginPath(); g.moveTo(lx - 30, 828); g.lineTo(lx + 30, 828); g.lineTo(lx + 14, 800); g.lineTo(lx - 14, 800); g.fill(); bulbGlass(g, lx, 836, 1); }
  // jacket rack
  g.fillStyle = '#9a9a9e'; g.fillRect(RACK.x0, RACK.y - 4, RACK.x1 - RACK.x0, 7); g.fillRect(RACK.x0 + 4, RACK.y, 6, F - RACK.y); g.fillRect(RACK.x1 - 10, RACK.y, 6, F - RACK.y);
  g.fillRect(RACK.x0 - 10, F - 8, 40, 8); g.fillRect(RACK.x1 - 30, F - 8, 40, 8);
  if (t < T.NEW[0]) { sign(g, (RACK.x0 + RACK.x1) / 2, RACK.y - 60, t >= T.SALE ? 'SALE $60' : 'JACKETS $200', t >= T.SALE ? '#c4302a' : '#1e1a24', t >= T.SALE ? '#fff' : '#c8a8f0', 180);
    const n = T.jacketsOnRack(t), d = clamp((t - T.MONTHS[0]) / 3);
    for (let k = 0; k < n; k++) jacket(g, RACK.x0 + 42 + k * 44, RACK.y + 6, 1, d);
    if (t >= T.MONTHS[0] + 1 && t < T.SALE) cobweb(g, RACK.x0 + 10, RACK.y, clamp((t - T.MONTHS[0] - 1) / 1.5)); }
  else { sign(g, (RACK.x0 + RACK.x1) / 2, RACK.y - 60, 'TEES $20', '#1e1a24', '#f0c060', 160);
    for (let k = 0; k < 5; k++) { const u = clamp((t - T.NEW[0] - k * 0.12) / 0.3); if (u > 0) { g.save(); g.globalAlpha = u; hangingTee(g, RACK.x0 + 42 + k * 44, RACK.y + 6, TEE_COLS[k]); g.restore(); } } }
  // jacket boxes under the rack
  const nb = T.boxesAt(t), slots = [[290, F], [370, F], [450, F], [330, F - 52], [410, F - 52]];
  for (let k = 0; k < nb; k++) { const [x, y] = slots[k], t0 = t < T.SALE ? T.MONTH_T[k] + 0.15 : 0, u = t < T.SALE ? clamp((t - t0) / 0.25) : 1; box(g, x, lerp(y - 160, y, u * u), u > 0 ? 1 : 0, 'JACKETS'); }
  // tee shelf
  sign(g, (SHELF.x0 + SHELF.x1) / 2, SHELF.ys[0] - 108, 'TEES $20', '#1e1a24', '#f0c060', 160);
  const ns = T.teeStock(t);
  SHELF.ys.forEach((y, r) => { g.fillStyle = '#6a4a30'; g.fillRect(SHELF.x0, y, SHELF.x1 - SHELF.x0, 10); g.fillStyle = 'rgba(255,230,190,0.2)'; g.fillRect(SHELF.x0, y, SHELF.x1 - SHELF.x0, 2);
    g.fillStyle = '#3a2818'; g.fillRect(SHELF.x0 + 10, y + 10, 8, 14); g.fillRect(SHELF.x1 - 18, y + 10, 8, 14);
    for (let c = 0; c < 3; c++) { const i = r * 3 + c; if (i < ns) teeStack(g, SHELF.x0 + 45 + c * 80, y, TEE_COLS[i], t >= T.NEW[0] ? 7 : 5); } });
  if (ns === 0 && t >= T.SOLDOUT && t < T.SALE + 0.6 && !(t >= T.MONTHS[0] && t < T.MONTHS[1])) sign(g, (SHELF.x0 + SHELF.x1) / 2, SHELF.ys[0] - 40, 'SOLD OUT', '#c4302a', '#fff', 170);
  // counter + register
  g.fillStyle = '#5a3c26'; g.fillRect(CNT.x0, CNT.y, CNT.x1 - CNT.x0, F - CNT.y); g.fillStyle = '#7a5434'; g.fillRect(CNT.x0 - 8, CNT.y - 10, CNT.x1 - CNT.x0 + 16, 12);
  g.fillStyle = 'rgba(255,230,190,0.18)'; g.fillRect(CNT.x0 - 8, CNT.y - 10, CNT.x1 - CNT.x0 + 16, 3);
  g.fillStyle = '#2a2a30'; g.fillRect(990, CNT.y - 60, 64, 50); g.fillStyle = '#1a1a1e'; g.fillRect(996, CNT.y - 86, 52, 26); g.fillStyle = '#5a8a6a'; g.fillRect(1000, CNT.y - 82, 44, 16);
  g.fillStyle = '#efe6cf'; g.fillRect(900, CNT.y - 14, 60, 4);
}
function cobweb(g, x, y, a) {
  g.save(); g.globalAlpha = 0.5 * a; g.strokeStyle = '#c8ccd8'; g.lineWidth = 1.2;
  for (let k = 0; k < 5; k++) { const an = k / 4 * Math.PI / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * 60, y + Math.sin(an) * 60); g.stroke(); }
  for (let r = 15; r <= 60; r += 15) { g.beginPath(); for (let k = 0; k <= 4; k++) { const an = k / 4 * Math.PI / 2, px = x + Math.cos(an) * r, py = y + Math.sin(an) * r; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  g.restore();
}
// what a leaving customer carries
function carried(g, st) {
  const got = st.s.got; if (!got) return; const [x, y] = st.J.hF;
  if (got === 'tee') { g.fillStyle = '#e8dcc0'; rr(g, x - 16, y - 4, 32, 34, 4); g.fill(); g.strokeStyle = '#8a6a40'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 2, 8, Math.PI, TAU); g.stroke(); }
  else jacket(g, x, y - 2, 0.7);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], c = coldLv(t), gl = teeGold(t);
  pts.push({ x: 350, y: 900, r: 520, c: [1, 0.78, 0.52], I: 0.4 * (1 - 0.5 * c) });
  pts.push({ x: 705, y: 900, r: 560, c: [1, 0.78, 0.52], I: 0.5 });
  if (c > 0) pts.push({ x: 350, y: 1250, r: 360, c: [0.45, 0.55, 1], I: 0.45 * c });
  pts.push({ x: 705, y: 1120, r: 300, c: [1, 0.74, 0.4], I: 0.5 * gl });
  pts.push({ x: 960, y: 1150, r: 380, c: [1, 0.78, 0.5], I: 0.3 });
  pts.push({ x: 955, y: 950, r: 260, c: [0.6, 0.65, 1], I: 0.15 });
  if (t >= T.DROP && t < T.DROP + 1.5) pts.push({ x: 540, y: 900, r: 900, c: [1, 0.76, 0.4], I: 0.5 * (1 - (t - T.DROP) / 1.5) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t);
  const custs = T.CUSTOMERS.map(c => charAt(c, t)).filter(Boolean);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.4, 0.38, 0.5],
    world: g2 => world(g2, t),
    items: [
      ...custs.map((c, k) => ({ y: 1438 + k * 0.01, d: g2 => { figure(g2, c, L); carried(g2, c); } })),
      { y: 1440, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
    ],
    emissive: g2 => {
      bulbE(g2, 350, 836, 0.8 - 0.4 * coldLv(t), 1); bulbE(g2, 705, 836, 0.85, 1);
      const gl = teeGold(t); glow(g2, 705, 1110, 230, [1, 0.75, 0.4], 0.3 * gl);
      if (t >= T.NEW[0]) glow(g2, 350, 1060, 200, [1, 0.75, 0.4], 0.3 * ss(T.NEW[0], T.NEW[0] + 0.5, t));
      T.SALE_GONE.forEach(s => { if (t >= s && t < s + 0.7) sparks(g2, 370, F - 40, s, t, [1, 0.85, 0.5], 12, 0.7); });
      if (t >= T.FINAL && t < T.FINAL + 1.2) { glow(g2, 705, 1100, 380, [1, 0.78, 0.4], 0.6 * (1 - (t - T.FINAL) / 1.2)); sparks(g2, 705, 1000, T.FINAL, t, [1, 0.85, 0.5], 22, 1.2); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y = 300, size = 96) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
// the order form card (screen space)
function orderForm(g, t) {
  if (t < T.ORDER + 0.1 || t > T.SALE + 0.2) return;
  const a = ss(T.ORDER + 0.1, T.ORDER + 0.4, t) * (1 - ss(T.SALE - 0.1, T.SALE + 0.2, t)), sc = 0.9 + 0.1 * eob(clamp((t - T.ORDER - 0.1) / 0.35));
  g.save(); g.globalAlpha = a; g.translate(540, 620); g.scale(sc, sc);
  shadowText(g, true); g.fillStyle = '#f2ead8'; rr(g, -230, -130, 460, 270, 14); g.fill(); shadowText(g, false);
  g.fillStyle = '#2a2430'; rr(g, -230, -130, 460, 54, [14, 14, 0, 0]); g.fill();
  g.fillStyle = '#fff'; g.font = '800 30px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NEXT ORDER', 0, -102);
  g.textAlign = 'left'; g.font = '800 40px IT';
  g.fillStyle = '#4a2a80'; g.fillText('JACKETS', -190, -20); g.textAlign = 'right'; g.fillText('x10', 190, -20);
  const u = clamp((t - T.DROP + 0.15) / 0.3);
  if (u > 0) { g.strokeStyle = '#c4302a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-200, -20); g.lineTo(lerp(-200, 200, u), -20 + 6 * u); g.stroke(); }
  g.textAlign = 'left'; g.fillStyle = '#2a2430'; g.fillText('TEES', -190, 70); g.textAlign = 'right';
  const v = clamp((t - T.TEES100) / 0.25);
  if (v <= 0) g.fillText('x30', 190, 70);
  else { g.globalAlpha = a * (1 - v); g.fillText('x30', 190, 70); g.globalAlpha = a * v; g.fillStyle = '#c88a1a'; g.save(); g.translate(190, 70); g.scale(lerp(1.5, 1, eob(v)), lerp(1.5, 1, eob(v))); g.fillText('x100', 0, 0); g.restore(); }
  g.globalAlpha = a; g.strokeStyle = 'rgba(40,30,30,0.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-200, 25); g.lineTo(200, 25); g.stroke();
  g.restore();
  if (t >= T.DROP && t < T.DROP + 0.9) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 620, 520, [1, 0.76, 0.4], 0.7 * (1 - (t - T.DROP) / 0.9)); sparks(g, 740, 600, T.DROP, t, [1, 0.85, 0.5], 30, 0.9); g.restore(); }
}
function ui(g, t, cam) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const RX = (RACK.x0 + RACK.x1) / 2, SX = (SHELF.x0 + SHELF.x1) / 2;
  block(g, t, 0.3, T.MONTH1 - 0.05, [[['HIS ', WHITE], ['SHOP.', GOLD]]], 330, 96, 0);
  wtag(RX, RACK.y - 120, 'HIS FAVOURITE', 1.2, false, T.MONTH1);
  if (id === 'shop') {
    counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.MONTH1, T.COUNT - 0.05, 270, 96);
    block(g, t, 4.6, T.SOLDOUT + 0.2, [[['TEES ', WHITE], ['SELL OUT.', GOLD]]], 390, 72, 0);
    block(g, t, T.SOLDOUT + 0.3, T.MONTHS[0] - 0.05, [[['JACKETS ', WHITE], ['SIT.', GOLD]]], 390, 72, 0);
    { const c5 = charAt(T.CUSTOMERS[4], t); if (c5 && t >= 7.3 && t < T.MONTHS[0]) wtag(c5.J.hc[0], c5.J.hc[1] - 80, 'NOTHING LEFT', 7.4, false); }
    block(g, t, T.MONTHS[0], T.COUNT - 0.05, [[['SAME ORDER. ', WHITE], ['AGAIN.', GOLD]]], 390, 72, 0);
    wtag(RX, F - 200, '58 JACKETS STUCK', 10.4, false, T.COUNT);
    wtag(RX, RACK.y - 120, '$5,800 IN BOXES', 11.0, false, T.COUNT);
  }
  if (id === 'count') {
    block(g, t, T.COUNT + 0.1, T.ORDER - 0.05, [[['HE ', WHITE], ['COUNTS', GOLD], [' IT.', WHITE]]], 330, 88, 0);
    wtag(RX + 10, RACK.y - 100, 'JACKETS: 60 IN, 2 SOLD', 13.2, false);
    wtag(SX, SHELF.ys[0] - 30, 'TEES: 180 IN, 180 SOLD', 14.4, true);
  }
  if (id === 'order') {
    block(g, t, T.ORDER, T.DROP - 0.05, [[['HIS ', WHITE], ['FAVOURITE', GOLD], ['...', WHITE]]], 330, 84, 0);
    block(g, t, T.DROP, T.SALE - 0.05, [[['LET IT ', WHITE], ['GO.', GOLD]]], 330, 96, 0);
    orderForm(g, t);
  }
  if (id === 'after') {
    block(g, t, T.SALE + 0.1, T.NEW[0] - 0.05, [[['CLEAR WHAT ', WHITE], ['SITS.', GOLD]]], 330, 84, 0);
    wtag(RX, RACK.y - 120, '+$3,480 BACK', 21.2, true, T.NEW[0]);
    if (t >= T.NEW[0] && t < T.FINAL) {
      counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t)), GOLD]], T.NEW[0], T.FINAL - 0.05, 270, 96);
      const s = Math.round(lerp(600, 2000, ss(T.NEW[0] + 0.3, T.NEW[1] - 0.5, t)) / 50) * 50;
      counter(g, t, [['SALES ', WHITE], [T.money(s) + '/MO', GOLD]], T.NEW[0] + 0.1, T.FINAL - 0.05, 380, 64);
    }
    if (t >= T.FINAL && t < T.END - 0.1) {
      block(g, t, T.FINAL, T.END - 0.1, [[['CLUTTER ', WHITE], ['TO CASH.', GOLD]]], 330, 92, 0);
      wtag(SX, SHELF.ys[0] - 240, 'SALES $2,000/MO', T.FINAL + 0.4, true);
      wtag(RX, F - 90, '$0 STUCK', T.FINAL + 0.9, true);
    }
  }
  closing(g, t, T.END, [[['COUNT WHAT ', WHITE], ['SELLS.', GOLD]], [['STOP WHAT ', WHITE], ['SITS.', GOLD]]], 300, 84, 104);
}
