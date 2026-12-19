// "The Bill Comes Twice": one living room at night, a couch on the left, the front door on the right. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, dust, sparks, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -500, X1 = 1700, F = T.FEET, DX = T.DOOR_X, DW = 124, DTOP = 1180, LAMP = [400, 1070];
const BOXES = [[575, 70, 50, 0], [655, 80, 60, 0], [585, 56, 40, 50], [662, 60, 44, 60]];      // x, w, h, sits on height
const RED = '#ff5a5a';
let SKY;
export function init() { initPost(); SKY = makeSkyline(1400, 33); }

// ---------- state ----------
const paidN = t => T.PAYS.filter(p => t >= p + 0.35).length;
const owedNow = t => (t < T.PAYS[0] ? T.OWED[Math.max(0, landedN(t) - 1)] : 570 - 95 * paidN(t));
const landedN = t => T.BILLS.filter(b => t >= b + 0.45).length;
const doorU = t => eio(clamp((t - T.OPEN) / 0.9));
const cold = t => ss(10, 17, t) * (1 - ss(T.PAYS[0], T.OPEN, t));          // room cools while the pile grows
const pileLv = t => (t < 9.9 ? 0 : clamp((landedN(t) - 2 * paidN(t)) / 12));
// pile slot k: where bill k rests, leaning on the door
function slot(k) {
  const s = 1 + 0.06 * k;
  return { x: DX + (hash(k * 3.1) - 0.5) * 92, y: F + 2 - k * 19.5, s, rot: (hash(k * 7.7) - 0.5) * 0.55 };
}
function bill(g, x, yb, s, rot, owed, a = 1) {
  const w = 96 * s, h = 60 * s; g.save(); g.globalAlpha = a; g.translate(x, yb - h / 2); g.rotate(rot);
  g.fillStyle = '#e9e2d3'; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = '#c2332c'; g.fillRect(-w / 2, -h / 2, w, h * 0.24);
  g.fillStyle = 'rgba(40,30,30,0.35)'; for (let k = 0; k < 2; k++) g.fillRect(-w / 2 + 8 * s, -h / 2 + h * (0.36 + k * 0.13), w * 0.4, 2.5 * s);
  g.font = `800 ${Math.round(19 * s)}px IT`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillStyle = '#b3261f';
  g.fillText('$' + owed, w / 2 - 7 * s, h / 2 - 8 * s);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.5; g.strokeRect(-w / 2, -h / 2, w, h); g.restore();
}
function box(g, x, w, h, yb) {
  g.fillStyle = '#7d5a3a'; g.fillRect(x - w / 2, yb - h, w, h);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + w * 0.2, yb - h, w * 0.3, h);
  g.fillStyle = '#b89366'; g.fillRect(x - 4, yb - h, 8, h);
  g.fillStyle = 'rgba(255,230,190,0.12)'; g.fillRect(x - w / 2, yb - h, w, 3);
}

// ---------- set ----------
function world(g, t) {
  const c = cold(t);
  g.fillStyle = `rgb(${lerp(70, 46, c) | 0},${lerp(60, 52, c) | 0},${lerp(64, 68, c) | 0})`; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,225,190,0.035)'; for (let x = X0; x < X1; x += 40) g.fillRect(x, 0, 12, F);
  g.fillStyle = '#211915'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window
  const wx = 60, wy = 900, ww = 200, wh = 260;
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, wh + 24);
  const s = g.createLinearGradient(0, wy, 0, wy + wh); s.addColorStop(0, '#1d2556'); s.addColorStop(1, '#5a4272'); g.fillStyle = s; g.fillRect(wx, wy, ww, wh);
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(SKY, wx - 260, wy + 60, 900, 220); g.restore();
  g.fillStyle = '#17110f'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); g.fillRect(wx, wy + wh * 0.5, ww, 5); glass(g, wx, wy, ww, wh);
  g.fillStyle = '#2b2522'; g.fillRect(wx - 18, wy + wh + 10, ww + 36, 10);
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(LAMP[0], -400); g.lineTo(LAMP[0], LAMP[1] - 30); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(LAMP[0] - 40, LAMP[1]); g.lineTo(LAMP[0] + 40, LAMP[1]); g.lineTo(LAMP[0] + 16, LAMP[1] - 30); g.lineTo(LAMP[0] - 16, LAMP[1] - 30); g.fill();
  // couch (behind the figure)
  g.fillStyle = '#4a2f3a'; g.fillRect(222, 1318, 260, 82); g.fillStyle = '#3d2630'; g.fillRect(222, 1394, 260, 46);
  g.fillStyle = '#55363f'; g.fillRect(206, 1350, 30, 90); g.fillRect(468, 1350, 30, 90);
  g.fillStyle = 'rgba(255,220,200,0.08)'; g.fillRect(222, 1318, 260, 3);
  // door: frame, panel (swings open), gold hallway behind
  g.fillStyle = '#17110f'; g.fillRect(DX - DW / 2 - 14, DTOP - 14, DW + 28, F - DTOP + 14);
  const u = doorU(t);
  if (u > 0) { const gr = g.createLinearGradient(0, DTOP, 0, F); gr.addColorStop(0, '#ffcf86'); gr.addColorStop(1, '#e89a48'); g.fillStyle = gr; g.fillRect(DX - DW / 2, DTOP, DW, F - DTOP); }
  const pw = DW * (1 - 0.82 * u);
  g.fillStyle = '#3a2619'; g.fillRect(DX - DW / 2, DTOP, pw, F - DTOP);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(DX - DW / 2 + pw * 0.12, DTOP + 22, pw * 0.76, 90); g.fillRect(DX - DW / 2 + pw * 0.12, DTOP + 135, pw * 0.76, 100);
  if (u < 0.5) { g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(DX + DW / 2 - 16, 1320, 5, 0, TAU); g.fill(); }
  // bought boxes
  BOXES.forEach(([x, w, h, on], i) => { const k = eob(clamp((t - T.BUYS[i] - 0.15) / 0.35)); if (k <= 0) return; const yb = F - on - (1 - k) * 60; box(g, x, w * k, h * k, yb); });
  // the pile of bills
  pile(g, t);
}
function pile(g, t) {
  T.BILLS.forEach((b, k) => {
    if (t < b) return;
    const sl = slot(k), owed = T.OWED[k], rp = T.PAYS[Math.floor((11 - k) / 2)] + 0.35;   // payment that takes it (top bills first)
    if (t >= rp + 0.5) return;
    let x, y, s, rot;
    if (k === 0) {                              // the first bill: slides in, picked up, then dropped onto the pile spot
      if (t < 7.95) { const u = eio(clamp((t - b) / 0.45)); bill(g, lerp(DX, DX - 70, u), F + 6, lerp(0.5, 0.75, u), 0.1, owed); return; }
      if (t < 9.6) return;
      const u = eio(clamp((t - 9.6) / 0.3)); x = lerp(800, sl.x, u); y = lerp(1330, sl.y, u); s = lerp(0.75, sl.s, u); rot = sl.rot * u;
    } else {
      const u = eob(clamp((t - b) / 0.45)); x = lerp(DX + 10, sl.x, u); y = lerp(F + 4, sl.y, clamp((t - b) / 0.45)); s = lerp(0.5, sl.s, u); rot = sl.rot * u;
    }
    let a = 1; if (t >= rp) { const v = (t - rp) / 0.5; y -= 160 * eio(v); a = 1 - v; }
    bill(g, x, y, s, rot, owed, a);
  });
}

// ---------- figure props ----------
function phoneIn(g, J) { g.fillStyle = '#111'; rr(g, J.hF[0] - 6, J.hF[1] - 18, 12, 22, 3); g.fill(); }
function cardShape(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#7a1d24'; rr(g, -22 * s, -14 * s, 44 * s, 28 * s, 4 * s); g.fill();
  g.fillStyle = '#d9b25e'; g.fillRect(-15 * s, -5 * s, 10 * s, 8 * s); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(-15 * s, 7 * s, 26 * s, 2 * s); g.restore();
}
function heldProps(g, t, st) {
  const J = st.J, s = st.s;
  if (s.act === 'sit' && s.pose && s.pose.faF > 90) phoneIn(g, J);
  if (t >= 7.95 && t < 9.6) bill(g, J.hF[0] + 6, J.hF[1] + 30, 0.75, -0.1, T.OWED[0]);
  if (t >= 20.4 && t < 21.8) {
    const mx = (J.hF[0] + J.hB[0]) / 2, my = (J.hF[1] + J.hB[1]) / 2 - 4;
    if (t < T.SNAP) cardShape(g, mx, my, 0.8, 0);
    else { const u = eio(clamp((t - T.SNAP) / 0.4)); g.save(); g.beginPath(); g.rect(mx - 40, my - 40, 40, 80); g.clip(); cardShape(g, mx - 6 * u, my + 10 * u, 0.8, -0.5 * u); g.restore();
      g.save(); g.beginPath(); g.rect(mx, my - 40, 40, 80); g.clip(); cardShape(g, mx + 6 * u, my + 10 * u, 0.8, 0.5 * u); g.restore(); }
  }
}

// ---------- lights ----------
function lights(t, st) {
  const pts = [], rects = [], c = cold(t), pl = pileLv(t), u = doorU(t);
  pts.push({ x: LAMP[0], y: LAMP[1] + 20, r: 640, c: [1, 0.8, 0.56], I: lerp(0.85, 0.55, c) });
  rects.push({ x0: 60, y0: 900, x1: 260, y1: 1160, c: [0.6, 0.6, 0.85], I: 0.45 });
  if (pl > 0) pts.push({ x: DX, y: 1350, r: 200 + 260 * pl, c: [1, 0.3, 0.25], I: 0.25 + 0.4 * pl });
  if (u > 0) { pts.push({ x: DX, y: 1300, r: 900, c: [1, 0.78, 0.45], I: 1.1 * u }); rects.push({ x0: DX - DW / 2, y0: DTOP, x1: DX + DW / 2, y1: F, c: [1, 0.85, 0.6], I: u }); }
  if (st && st.s.act === 'sit' && st.s.pose && st.s.pose.faF > 90) pts.push({ x: st.J.hF[0], y: st.J.hF[1] - 6, r: 220, c: [0.55, 0.72, 1], I: 0.75 });
  for (const p of T.PAYS) if (t >= p && t < p + 0.8) pts.push({ x: DX, y: 1330, r: 420, c: [1, 0.78, 0.4], I: 0.7 * (1 - (t - p) / 0.8) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t, st), c = cold(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.26, 0.17, c), lerp(0.25, 0.19, c), lerp(0.33, 0.33, c)],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { if (st) { figure(g2, st, L, { cap: true, noShadow: st.s.act === 'sit' }); heldProps(g2, t, st); } } }],
    emissive: g2 => {
      glow(g2, LAMP[0], LAMP[1] + 6, 80, [1, 0.85, 0.6], lerp(0.8, 0.55, c));
      const gap = (1 - ss(0, 0.45, pileLv(t))) * (1 - doorU(t));                // warm light under the door, blocked by the pile
      if (gap > 0) { g2.fillStyle = rgba([1, 0.78, 0.45], 0.8 * gap); g2.fillRect(DX - DW / 2, F - 4, DW, 4); glow(g2, DX, F, 110, [1, 0.75, 0.4], 0.35 * gap); }
      const pl = pileLv(t); if (pl > 0) glow(g2, DX, 1360, 120 + 120 * pl, [1, 0.25, 0.2], 0.3 * pl);
      if (st && st.s.act === 'sit' && st.s.pose && st.s.pose.faF > 90) glow(g2, st.J.hF[0], st.J.hF[1] - 8, 34, [0.55, 0.75, 1], 0.7);
      for (const b of T.BUYS) if (t >= b && t < b + 0.4) glow(g2, st.J.hF[0], st.J.hF[1] - 8, 60, [0.7, 0.85, 1], 0.8 * (1 - (t - b) / 0.4));
      if (st && t >= T.SNAP) { const mx = (st.J.hF[0] + st.J.hB[0]) / 2, my = (st.J.hF[1] + st.J.hB[1]) / 2; sparks(g2, mx, my, T.SNAP, t, [1, 0.35, 0.3], 14, 0.7); }
      T.PAYS.forEach(p => {                                     // a gold coin flies from his hand to the pile
        const v = (t - p) / 0.35; if (v < 0 || v > 1 || !st) return; const x = lerp(st.J.hF[0], DX, eio(v)), y = lerp(st.J.hF[1], 1340, eio(v)) - 60 * Math.sin(Math.PI * v);
        glow(g2, x, y, 40, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.ellipse(x, y, 9, 9, 0, 0, TAU); g2.fill();
      });
      T.PAYS.forEach(p => sparks(g2, DX, 1330, p + 0.35, t, [1, 0.8, 0.4], 14, 0.7));
      const u = doorU(t); if (u > 0) { glow(g2, DX, 1310, 380, [1, 0.78, 0.45], 0.5 * u); const gr = g2.createLinearGradient(0, F, 0, F + 300); gr.addColorStop(0, `rgba(255,200,120,${0.35 * u})`); gr.addColorStop(1, 'rgba(255,200,120,0)');
        g2.fillStyle = gr; g2.beginPath(); g2.moveTo(DX - DW / 2, F); g2.lineTo(DX + DW / 2, F); g2.lineTo(DX + DW * 1.6, F + 300); g2.lineTo(DX - DW * 1.6, F + 300); g2.fill(); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.0, size = 48) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 220, 860), sy - 30 - 80 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function redTag(g, x, y, label, t0, t, z) {
  if (t < t0) return;
  const u = clamp((t - t0) / 0.3), s = (0.8 + 0.2 * Math.min(z, 2.2)) * (0.6 + 0.4 * eob(u));
  g.save(); g.translate(clamp(x, 200, 880), y); g.scale(s, s); g.globalAlpha = ss(0, 0.4, u); g.font = '700 28px IN'; g.letterSpacing = '1.5px';
  const w = g.measureText(label).width + 34; shadowText(g, true); g.shadowBlur = 12; g.fillStyle = '#e0453c'; rr(g, -w / 2, -23, w, 44, 22); g.fill();
  shadowText(g, false); g.fillStyle = WHITE; g.textAlign = 'center'; g.fillText(label, 0, 10); g.restore();
}
function ui(g, t, cam, st) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id;
  block(g, t, 0.3, 5.0, [[['BUY NOW.', WHITE]], [['PAY ', WHITE], ['LATER.', GOLD]]], 300, 96, 106);
  T.BUYS.forEach((b, i) => { const [x, , w, h, on] = [BOXES[i][0], 0, BOXES[i][1], BOXES[i][2], BOXES[i][3]]; void w; float(g, cam, x, T.FEET - on - h - 10, '$' + T.PRICES[i], RED, b + 0.2, t, 0.9, 46); });
  if (id === 'buy' && st && t >= 4.0) { const [x, y] = tagPos(st.J, cam); tag(g, x, y, '$0 PAID TODAY', 4.0, t, z, true); }
  block(g, t, 5.4, 9.5, [[['30 DAYS ', WHITE], ['LATER', GOLD]]], 330, 96, 0);
  if (id === 'mail' && st && t >= 8.4) { const [x, y] = tagPos(st.J, cam); redTag(g, x, y, '$450 DUE', 8.4, t, z); }
  dayCounter(g, t, 10.9, 16.6, 'MONTH ', 2, 12, 17.3);
  const [px, py] = toScreen(cam, DX, 1120);
  if (id === 'months' && t >= 11.4) redTag(g, px, py - 40 * (landedN(t) / 12) * z, 'OWED $' + owedNow(t), 11.4, t, z);
  block(g, t, 17.6, 20.3, [[['IT CAME BACK', WHITE]], [['BIGGER.', GOLD]]], 300, 96, 106);
  if (id === 'wall') { redTag(g, px, py - 30 * z, 'OWED $570', 18.2, t, z); tag(g, px, py + 24 * z, 'BOUGHT $450', 18.6, t, z); }
  block(g, t, 20.5, 21.75, [[['CUT THE ', WHITE], ['CARD.', GOLD]]], 330, 96, 0);
  block(g, t, 21.9, 27.5, [[['PAY IT ', WHITE], ['DOWN.', GOLD]]], 330, 96, 0);
  if (id === 'pay' && t >= 22.0) { if (owedNow(t) > 0) redTag(g, px, py - 20 * z, 'OWED $' + owedNow(t), 22.0, t, z); }
  T.PAYS.forEach(p => float(g, cam, DX - 120, 1220, '-$95', GOLD, p + 0.3, t, 0.9, 52));
  if ((id === 'door' || id === 'end') && st && t >= 29.8) { const [x, y] = tagPos(st.J, cam); if (t < 31.4) tag(g, x, y, 'DEBT FREE', 29.8, t, z, true); }
  if (id === 'end' && st) { const [x, y] = tagPos(st.J, cam); tag(g, x, y, 'DEBT FREE', 31.4, t, z, true); }
  closing(g, t, 31.7, [[['BUY IT ON CREDIT', WHITE]], [['AND YOU PAY FOR IT', WHITE]], [['TWICE.', GOLD]]]);
}
