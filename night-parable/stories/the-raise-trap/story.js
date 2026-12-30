// "The Raise Trap": one room at night. Left: front door with a mail slot; a window on the street with his ride parked
// outside; right: TV on a cabinet, a sofa, a pendant lamp, and a SAVINGS jar on a shelf. Paydays fly in through the slot
// and the coins fly out into the room; each raise upgrades the room while the jar stays empty. Timing in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, reflection, bulbGlass, bulbE, dust, sparks, block, tag, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -300, X1 = 1400, TOP = 700;
const DOOR = { x0: 172, x1: 290, y0: 1100 }, WIN = { x: 322, y: 880, w: 230, h: 210 }, CAB = { x0: 555, x1: 725, y: 1340 };
const SOFA_X = T.CHAIR_X, LAMP_X = 640, SHELF_Y = 1140;
let SKY;
export function init() { initPost(); SKY = makeSkyline(900, 57); }
const cold = t => ss(T.LAYOFF + 0.4, T.LAYOFF + 1.2, t) * (1 - ss(T.PAYS[5].t, T.PAYS[5].t + 0.8, t));

// ---------- room pieces by tier ----------
const TVW = [84, 124, 170, 214];
function tv(g, t) {
  const tr = T.tierOf(0, t), w = TVW[tr], h = w * 0.58, cx = (CAB.x0 + CAB.x1) / 2, y1 = CAB.y - 14;
  g.fillStyle = '#0c0c10'; rr(g, cx - w / 2 - 7, y1 - h - 7, w + 14, h + 14, 5); g.fill(); g.fillRect(cx - 5, y1, 10, 14);
  g.fillStyle = '#18233f'; g.fillRect(cx - w / 2, y1 - h, w, h);
  return { cx, y1, w, h };
}
function sofa(g, t) {
  const tr = T.tierOf(2, t), x = SOFA_X;
  if (tr === 0) {   // a plain wooden chair
    g.fillStyle = '#5a3e2a'; g.fillRect(x - 30, 1350, 60, 10); g.fillRect(x + 22, 1250, 9, 110); g.fillRect(x - 28, 1360, 7, F - 1360); g.fillRect(x + 22, 1360, 7, F - 1360); return;
  }
  const w = [0, 120, 160, 190][tr], col = ['', '#5a3a34', '#4a3a5a', '#2a1e1a'][tr], hi = ['', 'rgba(255,220,190,0.1)', 'rgba(220,210,255,0.12)', 'rgba(255,230,200,0.22)'][tr];
  g.fillStyle = col; rr(g, x - w / 2, 1350, w, 50, 10); g.fill(); rr(g, x + w / 2 - 34, 1230 - tr * 10, 40, 170 + tr * 10, 12); g.fill(); rr(g, x - w / 2 - 12, 1310, 30, 90, 10); g.fill();
  g.fillStyle = hi; g.fillRect(x - w / 2 + 10, 1352, w - 50, 3);
  if (tr === 3) { g.fillStyle = '#3a2a24'; for (const dx of [-50, -10, 30]) { rr(g, x + dx, 1312, 36, 40, 8); g.fill(); } g.fillStyle = '#c8a050'; g.fillRect(x - w / 2, 1394, w, 4); }
  g.fillStyle = '#140e0c'; g.fillRect(x - w / 2 + 6, 1400, 10, F - 1400); g.fillRect(x + w / 2 - 16, 1400, 10, F - 1400);
}
function lamp(g, t) {
  const tr = T.tierOf(3, t), x = LAMP_X; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, TOP); g.lineTo(x, tr === 3 ? 820 : 850); g.stroke();
  if (tr === 0) { bulbGlass(g, x, 862, 1.1); return [[x, 862]]; }
  if (tr < 3) { const w = tr === 1 ? 30 : 44; g.fillStyle = tr === 1 ? '#2a2420' : '#3a3028'; g.beginPath(); g.moveTo(x - w, 884); g.lineTo(x + w, 884); g.lineTo(x + w * 0.5, 850); g.lineTo(x - w * 0.5, 850); g.fill(); bulbGlass(g, x, 892, 1); return [[x, 892]]; }
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 60, 860); g.quadraticCurveTo(x, 900, x + 60, 860); g.moveTo(x, 820); g.lineTo(x, 880); g.stroke();
  const out = [[x - 60, 852], [x, 872], [x + 60, 852]]; for (const [bx, by] of out) bulbGlass(g, bx, by + 6, 1); return out;
}
function vehicle(g, t) {
  const tr = T.tierOf(1, t), gy = WIN.y + WIN.h - 18, cx = WIN.x + WIN.w / 2;
  g.save(); g.beginPath(); g.rect(WIN.x, WIN.y, WIN.w, WIN.h); g.clip();
  g.fillStyle = '#2a2a30'; g.fillRect(WIN.x, gy, WIN.w, 40);
  if (tr === 0) {   // a bicycle
    g.strokeStyle = '#9aa0b0'; g.lineWidth = 4; for (const dx of [-34, 34]) { g.beginPath(); g.arc(cx + dx, gy - 22, 20, 0, TAU); g.stroke(); }
    g.beginPath(); g.moveTo(cx - 34, gy - 22); g.lineTo(cx - 6, gy - 50); g.lineTo(cx + 22, gy - 50); g.lineTo(cx + 34, gy - 22); g.moveTo(cx - 6, gy - 50); g.lineTo(cx + 4, gy - 22); g.lineTo(cx - 34, gy - 22); g.stroke();
  } else {
    const L = [0, 150, 180, 196][tr], Hh = [0, 46, 64, 38][tr], col = ['', '#4a6a8a', '#2a2a2e', '#c8282a'][tr];
    g.fillStyle = col; rr(g, cx - L / 2, gy - 26 - Hh * 0.5, L, Hh * 0.55 + 6, 10); g.fill();
    g.beginPath(); if (tr === 3) { g.moveTo(cx - L * 0.28, gy - 26 - Hh * 0.45); g.quadraticCurveTo(cx, gy - 26 - Hh * 1.25, cx + L * 0.3, gy - 26 - Hh * 0.45); }
    else { g.moveTo(cx - L * 0.32, gy - 26 - Hh * 0.45); g.lineTo(cx - L * 0.22, gy - 26 - Hh * 1.05); g.lineTo(cx + L * 0.22, gy - 26 - Hh * 1.05); g.lineTo(cx + L * 0.34, gy - 26 - Hh * 0.45); }
    g.fill(); g.fillStyle = 'rgba(160,190,230,0.35)'; g.fillRect(cx - L * 0.16, gy - 26 - Hh * 0.95, L * 0.3, Hh * 0.38);
    g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(cx - L / 2 + 8, gy - 22 - Hh * 0.5, L - 16, 3);
    g.fillStyle = '#0c0c0e'; for (const dx of [-L * 0.3, L * 0.3]) { g.beginPath(); g.arc(cx + dx, gy - 8, 15, 0, TAU); g.fill(); }
  }
  g.restore();
}
function jar(g, t) {
  const [x, y] = T.JAR, w = 62, h = 84, f = T.jarFill(t);
  g.fillStyle = 'rgba(200,220,230,0.12)'; rr(g, x - w / 2, y - h, w, h, 10); g.fill();
  if (f > 0) { g.save(); rr(g, x - w / 2 + 3, y - h + 3, w - 6, h - 6, 8); g.clip(); g.fillStyle = '#e0a03a'; g.fillRect(x - w / 2, y - 3 - (h - 8) * f, w, (h - 8) * f);
    g.fillStyle = 'rgba(255,230,160,0.6)'; for (let k = 0; k < 10 * f; k++) g.fillRect(x - w / 2 + 8 + (k % 3) * 17, y - 12 - k * 8, 11, 3); g.restore(); }
  g.strokeStyle = 'rgba(220,235,245,0.5)'; g.lineWidth = 3; rr(g, x - w / 2, y - h, w, h, 10); g.stroke(); g.fillStyle = '#5a4a3a'; g.fillRect(x - w / 2 + 4, y - h - 8, w - 8, 9);
  g.fillStyle = '#e8e2d4'; g.fillRect(x - 24, y - 50, 48, 18); g.fillStyle = '#3a2a1a'; g.font = '800 12px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SAVINGS', x, y - 41);
}
function bills(g, t) {
  T.BILLS.forEach((b, k) => { if (t < b) return; const u = clamp((t - b) / 0.45), x = lerp(DOOR.x0 + 60, 322 + k * 34, eob(u)), y = F - 6 - k * 7;
    g.save(); g.translate(x, y); g.rotate(-0.08 + k * 0.07); g.fillStyle = '#efe6d6'; g.fillRect(-26, -8, 52, 16); g.fillStyle = '#c8302a'; g.fillRect(-26, -8, 52, 5); g.restore(); });
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -800, X1 - X0, TOP + 800);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#2e2622'); bw.addColorStop(1, '#3e3029'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.fillStyle = 'rgba(255,225,190,0.03)'; for (let x = X0; x < X1; x += 64) g.fillRect(x, TOP, 28, F - TOP);
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 22, X1 - X0, 22); g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 30, X1 - X0, 30);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#4a3628'); fl.addColorStop(1, '#16100c'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 500; y += 22 + k * 7, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  g.fillStyle = '#5a2a24'; g.beginPath(); g.moveTo(330, F + 14); g.lineTo(930, F + 14); g.lineTo(990, F + 120); g.lineTo(270, F + 120); g.fill();
  g.strokeStyle = '#a87a40'; g.lineWidth = 3; g.beginPath(); g.moveTo(350, F + 24); g.lineTo(912, F + 24); g.lineTo(962, F + 110); g.lineTo(298, F + 110); g.closePath(); g.stroke();
  // door with mail slot
  g.fillStyle = '#1a1210'; g.fillRect(DOOR.x0 - 12, DOOR.y0 - 12, DOOR.x1 - DOOR.x0 + 24, F - DOOR.y0 + 12);
  g.fillStyle = '#4a3020'; g.fillRect(DOOR.x0, DOOR.y0, DOOR.x1 - DOOR.x0, F - DOOR.y0);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(DOOR.x0 + 16, DOOR.y0 + 20, DOOR.x1 - DOOR.x0 - 32, 110); g.strokeRect(DOOR.x0 + 16, DOOR.y0 + 190, DOOR.x1 - DOOR.x0 - 32, 130);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(DOOR.x1 - 18, 1290, 6, 0, TAU); g.fill();
  g.fillStyle = '#0a0808'; g.fillRect(DOOR.x0 + 30, T.SLOT[1] - 6, 62, 12); g.fillStyle = '#b89040'; g.fillRect(DOOR.x0 + 28, T.SLOT[1] - 9, 66, 3);
  // window on the street
  const sk = g.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = '#17110f'; g.fillRect(WIN.x - 12, WIN.y - 12, WIN.w + 24, WIN.h + 24);
  g.fillStyle = sk; g.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  g.save(); g.beginPath(); g.rect(WIN.x, WIN.y, WIN.w, WIN.h); g.clip(); g.drawImage(SKY, WIN.x - 300, WIN.y + WIN.h - 190, 900, 440 * 0.5); g.restore();
  vehicle(g, t); glass(g, WIN.x, WIN.y, WIN.w, WIN.h); g.fillStyle = '#2b2522'; g.fillRect(WIN.x - 18, WIN.y + WIN.h + 10, WIN.w + 36, 10);
  // cabinet + TV, sofa, shelf + jar, lamp
  g.fillStyle = '#2a201a'; g.fillRect(CAB.x0, CAB.y, CAB.x1 - CAB.x0, F - CAB.y); g.fillStyle = '#1a1410'; g.fillRect(CAB.x0 + 10, CAB.y + 14, 75, 70); g.fillRect(CAB.x1 - 85, CAB.y + 14, 75, 70);
  tv(g, t); sofa(g, t);
  g.fillStyle = '#5a4030'; g.fillRect(T.JAR[0] - 70, SHELF_Y, 140, 10); g.fillStyle = '#2a1e16'; g.fillRect(T.JAR[0] - 60, SHELF_Y + 10, 8, 18); g.fillRect(T.JAR[0] + 52, SHELF_Y + 10, 8, 18);
  jar(g, t); lamp(g, t); bills(g, t);
}

// ---------- flying things ----------
function envelope(g, x, y, s, kind) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const red = kind === 'layoff'; g.fillStyle = red ? '#efe6d6' : '#e8b850'; g.fillRect(-26, -16, 52, 32);
  g.strokeStyle = red ? '#c8302a' : '#8a6420'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-26, -16); g.lineTo(0, 4); g.lineTo(26, -16); g.stroke();
  if (red) { g.fillStyle = '#c8302a'; g.fillRect(-26, 8, 52, 8); } g.restore();
}
function envPos(p, t) {   // slot -> his hand, then held until the coins leave (or the next payday)
  const st = charAt(T.HERO, Math.max(t, p.t + 0.6)); const hand = st ? st.J.hF : [T.HX - 40, 1250];
  const u = clamp((t - p.t) / 0.6), e = ss(0, 1, u);
  return [lerp(T.SLOT[0] - 10, hand[0], e), lerp(T.SLOT[1], hand[1], e) - 60 * 4 * u * (1 - u)];
}
const envScale = p => p.kind === 'layoff' ? 0.9 : 0.75 + 0.18 * (p.pay / 3000 - 1) + 0.2;
// coin flights: { t0, from, to }
function coinFlights() {
  const out = [];
  const ITEMS = [[640, 1230], [437, 1050], [850, 1320], [640, 880], [230, 1200]];      // TV, car (window), sofa, lamp, door (rent)
  for (const p of T.PAYS) {
    if (p.kind === 'layoff') continue;
    const c = T.coinT(p) + 0.25, from = [T.HX + 70, 1235];
    if (p.kind === 'first' || p.kind === 'raise') for (let k = 0; k < 10; k++) out.push({ t0: c + k * 0.07, from, to: ITEMS[k % 5], gold: false });
    if (p.kind === 'rule') { for (let k = 0; k < 6; k++) out.push({ t0: c + k * 0.08, from, to: ITEMS[[4, 0, 2, 4, 3, 1][k]], gold: false }); for (let k = 0; k < 4; k++) out.push({ t0: T.JAR1 - 0.05 + k * 0.07, from, to: [T.JAR[0], T.JAR[1] - 60], gold: true }); }
    if (p.kind === 'ruleRaise') { for (let k = 0; k < 6; k++) out.push({ t0: c + k * 0.08, from, to: ITEMS[[4, 0, 2, 4, 3, 1][k]], gold: false }); for (let k = 0; k < 8; k++) out.push({ t0: T.JAR2 - 0.05 + k * 0.06, from, to: [T.JAR[0], T.JAR[1] - 60], gold: true }); }
  }
  return out;
}
const COINS = coinFlights();

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], c = cold(t), tr = T.tierOf(3, t), lv = 1 - 0.55 * c;
  const bulbs = tr === 0 ? [[LAMP_X, 862]] : tr < 3 ? [[LAMP_X, 892]] : [[LAMP_X - 60, 858], [LAMP_X, 878], [LAMP_X + 60, 858]];
  for (const [x, y] of bulbs) pts.push({ x, y: y + 60, r: 560 + tr * 60, c: [1, 0.78, 0.52], I: (0.68 + tr * 0.05) * lv / Math.sqrt(bulbs.length) });
  pts.push({ x: 540, y: 900, r: 900, c: [0.5, 0.58, 1], I: 0.14 + 0.3 * c });
  const tvb = 0.35 + 0.1 * T.tierOf(0, t); pts.push({ x: 640, y: 1230, r: 260 + 60 * T.tierOf(0, t), c: [0.5, 0.62, 1], I: tvb * (0.85 + 0.15 * Math.sin(t * 9)) });
  if (t >= T.JAR1) pts.push({ x: T.JAR[0], y: T.JAR[1] - 40, r: 320, c: [1, 0.75, 0.4], I: 0.25 + 0.5 * T.jarFill(t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), c = cold(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.5, 0.34, c), lerp(0.46, 0.38, c), lerp(0.58, 0.6, c)],
    world: g2 => world(g2, t),
    items: [
      { y: 1440, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 1441, d: g2 => {   // envelopes in flight / in hand
        for (const p of T.PAYS) { const tEnd = p.kind === 'layoff' ? p.t + 1.6 : T.coinT(p) + 0.3; if (t >= p.t && t < tEnd) { const [x, y] = envPos(p, t); envelope(g2, x, y, envScale(p) * (1 - ss(tEnd - 0.2, tEnd, t) * 0.6), p.kind); } }
        for (const k of COINS) { const u = (t - k.t0) / 0.5; if (u < 0 || u > 1) continue; const e = ss(0, 1, u), x = lerp(k.from[0], k.to[0], e), y = lerp(k.from[1], k.to[1], e) - 90 * 4 * u * (1 - u);
          g2.fillStyle = '#f0b848'; g2.beginPath(); g2.arc(x, y, 9, 0, TAU); g2.fill(); g2.fillStyle = '#a87420'; g2.beginPath(); g2.arc(x, y, 5, 0, TAU); g2.fill(); }
      } },
    ],
    emissive: g2 => {
      const tr = T.tierOf(3, t), lv = 1 - 0.55 * c;
      const bulbs = tr === 0 ? [[LAMP_X, 862]] : tr < 3 ? [[LAMP_X, 892]] : [[LAMP_X - 60, 858], [LAMP_X, 878], [LAMP_X + 60, 858]];
      for (const [x, y] of bulbs) bulbE(g2, x, y, 0.85 * lv, 1);
      reflection(g2, LAMP_X, 0.6 * lv, [1, 0.8, 0.55], 120, t, F + 6);
      const tvc = (CAB.x0 + CAB.x1) / 2, w = TVW[T.tierOf(0, t)], h = w * 0.58, fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.3);
      g2.fillStyle = `rgba(110,150,255,${0.42 * fl})`; g2.fillRect(tvc - w / 2, CAB.y - 14 - h, w, h); glow(g2, tvc, CAB.y - 14 - h / 2, w * 1.4, [0.4, 0.55, 1], 0.3 * fl);
      for (const k of COINS) { const u = (t - k.t0) / 0.5; if (u < 0 || u > 1) continue; const e = ss(0, 1, u), x = lerp(k.from[0], k.to[0], e), y = lerp(k.from[1], k.to[1], e) - 90 * 4 * u * (1 - u); glow(g2, x, y, 30, [1, 0.8, 0.45], 0.6); }
      // upgrade pops
      for (const p of T.PAYS) if (p.kind === 'raise') [[640, 1250], [437, 1050], [850, 1330], [640, 870]].forEach(([x, y], i) => sparks(g2, x, y, p.t + 1.3 + i * 0.15, t, [0.75, 0.85, 1], 12, 0.6));
      T.SOLD.forEach((s, i) => { const [x, y] = [[640, 1250], [437, 1050], [850, 1330], [640, 870]][i]; sparks(g2, x, y, s, t, [0.6, 0.65, 0.8], 10, 0.6); });
      if (t >= T.LAYOFF + 0.6 && t < T.LAYOFF + 1.4) glow(g2, T.HX - 40, 1240, 220, [1, 0.25, 0.2], 0.6 * (1 - (t - T.LAYOFF - 0.6) / 0.8));
      for (const tj of [T.JAR1, T.JAR2]) if (t >= tj + 0.4 && t < tj + 1.4) { glow(g2, T.JAR[0], T.JAR[1] - 40, 300, [1, 0.78, 0.4], 0.8 * (1 - (t - tj - 0.4))); sparks(g2, T.JAR[0], T.JAR[1] - 60, tj + 0.4, t, [1, 0.85, 0.5], 22, 0.9); }
      if (t >= T.JAR1) glow(g2, T.JAR[0], T.JAR[1] - 40, 120, [1, 0.75, 0.4], 0.25 + 0.4 * T.jarFill(t));
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y, size = 90) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const P = T.PAYS;
  if (id === 'room') {
    block(g, t, 0.3, P[1].t - 0.05, [[['PAY ', WHITE], ['$3,000.', GOLD]], [['ALL OF IT SPENT.', WHITE]]], 300, 88, 104);
    P.slice(1, 4).forEach((p, k) => { const end = k < 2 ? P[k + 2].t - 0.05 : T.SUMMARY;
      block(g, t, p.t + 0.05, end, [[[`YEAR ${p.year}. `, WHITE], ['RAISE!', GOLD]], [[`PAY ${T.money(p.pay)}`, WHITE]]], 300, 88, 104);
      ['BIGGER TV', 'NEW CAR', 'NEW SOFA'].forEach((lb, i) => { if (k !== i) return; });
    });
    // what the raise bought (one new thing tagged per raise)
    const UP = [['NEW CAR', 437, 850], ['BIGGER TV', 640, 1150], ['LEATHER SOFA', 850, 1235]];
    P.slice(1, 4).forEach((p, k) => wtag(UP[k][1], UP[k][2], UP[k][0], p.t + 1.4, false, P[k + 2] ? Math.min(P[k + 2].t, p.t + 3.0) : p.t + 3.0));
    const sp = T.spendAt(t); if (sp) wtag(T.HX, 1120, 'SPENDS ' + T.money(sp) + '/MO', T.coinT(P[0]) + 0.5, false);
    wtag(T.JAR[0], T.JAR[1] - 120, 'SAVED $0', T.coinT(P[0]) + 1.0, false);
  }
  if (id === 'summary') {
    block(g, t, T.SUMMARY + 0.05, T.LAYOFF, [[['MORE PAY.', WHITE]], [['STILL ', WHITE], ['$0.', GOLD]]], 300, 96, 112);
    wtag(T.JAR[0], T.JAR[1] - 120, 'SAVED $0', T.SUMMARY + 0.2, false);
  }
  if (id === 'layoff') {
    const p5 = P[5], p6 = P[6];
    block(g, t, T.LAYOFF + 0.05, T.BILLS[0] - 0.1, [[['THEN THE JOB ', WHITE], ['ENDS.', GOLD]]], 300, 84, 0);
    wtag(T.HX - 40, 1120, 'LAID OFF', T.LAYOFF + 0.6, false, T.BILLS[0]);
    block(g, t, T.BILLS[0], p5.t - 0.05, [[['NO ', WHITE], ['CUSHION.', GOLD]]], 300, 96, 0);
    T.BILLS.forEach((b, k) => wtag(250, F - 60 - k * 58, T.BILL_TXT[k], b + 0.3, false, p5.t));
    wtag(640, 1150, 'SOLD', T.SOLD[0], false, T.SOLD[0] + 0.9); wtag(437, 850, 'SOLD', T.SOLD[1], false, T.SOLD[1] + 0.9);
    block(g, t, p5.t + 0.05, p6.t - 0.05, [[['NEW JOB. ', WHITE], ['NEW RULE.', GOLD]], [['$1,000 GOES IN FIRST.', WHITE]]], 300, 80, 96);
    wtag(T.HX, 1120, 'PAY $4,000', p5.t + 0.6, true, p6.t);
    wtag(T.JAR[0], T.JAR[1] - 120, '+$1,000', T.JAR1 + 0.4, true, p6.t);
    block(g, t, p6.t + 0.05, T.YEARS[0], [[['NEXT RAISE?', WHITE]], [['INTO THE ', WHITE], ['JAR.', GOLD]]], 300, 92, 108);
    wtag(T.HX, 1120, 'RAISE! $5,000', p6.t + 0.6, true);
    wtag(T.JAR[0], T.JAR[1] - 120, '+$2,000/MO', T.JAR2 + 0.4, true);
  }
  if (id === 'years') {
    counter(g, t, [['YEAR ', WHITE], [String(T.yearAt(t)), GOLD]], T.YEARS[0] + 0.05, T.CLOSE - 0.1, 300, 104);
    counter(g, t, [['SAVED ', WHITE], [T.money(T.savedAt(t)), GOLD]], T.YEARS[0] + 0.25, T.CLOSE - 0.1, 420, 80);
  }
  closing(g, t, T.CLOSE, [[['A RAISE ONLY HELPS', WHITE]], [['IF YOU ', WHITE], ['KEEP IT.', GOLD]]], 300, 84, 100);
}
