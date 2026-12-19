// "Priced in Hours": two sets, an office desk at night and a street with a phone shop. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, joints, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, reflection, dust, neon, shadowText, block, tag, tagPos, dayCounter, closing, textRow } from '../../lib/night.js';

const X0 = -900, X1 = 1600, LAMPS = [-340, 300, 1150], SHOP = [580, 900];
const BACKWIN = [{ x: -700, y: 860, w: 110, h: 150, lit: 1 }, { x: -300, y: 850, w: 110, h: 150, lit: 0 }, { x: 120, y: 860, w: 110, h: 150, lit: 1 }, { x: 1000, y: 850, w: 110, h: 150, lit: 1 }, { x: 1300, y: 860, w: 110, h: 150, lit: 0 }];
const CLOCK = [790, 1010], SHELF_Y = 1196, LAP = [600, 1370];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1300, top: 740, h: 20, s: 26, l: 19 }, { x0: 1310, x1: X1 - X0, top: 690, h: 12, s: 30, l: 21 }], { y0: 680, S: 1.5, seed: 83 });
  SKY = makeSkyline(2400, 19);
}
const inOffice = t => T.OFFICE.includes(shotAt(T.SHOTS, t).id);
const glassesN = t => T.GLASSES.filter(g => t >= g).length;
const flipU = t => clamp((t - T.FLIP) / 0.36);
const phoneLv = t => 1 - 0.65 * ss(T.TURN, T.TURN + 1.2, t);
const kept = t => ss(T.TURN + 0.5, T.TURN + 1.0, t);       // the hourglass he keeps

// ---------- props ----------
function hourglass(g, x, yb, s, fill) {       // fill: 1 = sand all on top (a full hour of life)
  const w = 16 * s, h = 34 * s;
  g.fillStyle = '#3a2a1a'; g.fillRect(x - w - 3 * s, yb - 4 * s, 2 * w + 6 * s, 4 * s); g.fillRect(x - w - 3 * s, yb - h, 2 * w + 6 * s, 4 * s);
  g.fillStyle = 'rgba(210,225,235,0.22)'; g.beginPath(); g.moveTo(x - w, yb - h + 4 * s); g.lineTo(x + w, yb - h + 4 * s); g.lineTo(x + 2 * s, yb - h / 2);
  g.lineTo(x + w, yb - 4 * s); g.lineTo(x - w, yb - 4 * s); g.lineTo(x - 2 * s, yb - h / 2); g.closePath(); g.fill();
  g.fillStyle = '#f0b450';
  const top = h / 2 - 6 * s, a = top * fill; if (a > 1) { const y = yb - h / 2 - a, k = a / top; g.beginPath(); g.moveTo(x - w * k + 1, y); g.lineTo(x + w * k - 1, y); g.lineTo(x + 2 * s, yb - h / 2); g.lineTo(x - 2 * s, yb - h / 2); g.fill(); }
  const b = top * (1 - fill); if (b > 1) { g.beginPath(); g.moveTo(x - w + 1, yb - 4 * s); g.lineTo(x + w - 1, yb - 4 * s); g.lineTo(x + w * (1 - b / top) + 1, yb - 4 * s - b); g.lineTo(x - w * (1 - b / top) - 1, yb - 4 * s - b); g.fill(); }
  g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(x - w - 1, yb - h); g.lineTo(x - w - 1, yb); g.moveTo(x + w + 1, yb - h); g.lineTo(x + w + 1, yb); g.stroke();
}
function phone(g, x, y, lv) {
  g.fillStyle = '#121218'; rr(g, x - 30, y - 56, 60, 112, 10); g.fill();
  const gr = g.createLinearGradient(x, y - 50, x, y + 50); gr.addColorStop(0, rgba([0.55, 0.75, 1], 0.5 + 0.5 * lv)); gr.addColorStop(1, rgba([0.75, 0.55, 1], 0.5 + 0.5 * lv));
  g.fillStyle = gr; rr(g, x - 25, y - 50, 50, 100, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(x - 25, y - 10); g.lineTo(x + 5, y - 50); g.lineTo(x + 20, y - 50); g.lineTo(x - 25, y + 10); g.fill();
  g.fillStyle = '#0c0c10'; g.fillRect(x - 8, y - 47, 16, 4);
}
// price card under the phone: flips over from $1,200 to 48 HOURS
function priceCard(g, t, x, y) {
  const u = flipU(t), sy = Math.abs(Math.cos(Math.PI * u)), back = u >= 0.5;
  g.save(); g.translate(x, y); g.scale(1, Math.max(0.04, sy));
  g.fillStyle = back ? '#1d1418' : '#f4efe4'; rr(g, -72, -22, 144, 44, 8); g.fill();
  g.strokeStyle = back ? '#ff5a5a' : '#c9a35a'; g.lineWidth = 3; rr(g, -72, -22, 144, 44, 8); g.stroke();
  g.font = '800 27px IN'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = back ? '#ff6a5a' : '#17110c';
  g.fillText(back ? '48 HOURS' : '$1,200', 0, 2); g.restore();
}

// ---------- office ----------
function office(g, t) {
  g.fillStyle = '#3e3029'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(255,220,170,0.035)'; for (let x = 0; x < 1300; x += 38) g.fillRect(x, 0, 10, 1440);
  g.fillStyle = '#251b16'; g.fillRect(X0, 1440, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(X0, 1418, X1 - X0, 22);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = 1470; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window on the night city
  const wx = 190, wy = 880, ww = 230, wh = 300;
  g.fillStyle = '#17110f'; g.fillRect(wx - 12, wy - 12, ww + 24, wh + 24);
  const s = g.createLinearGradient(0, wy, 0, wy + wh); s.addColorStop(0, '#1d2556'); s.addColorStop(1, '#5a4272'); g.fillStyle = s; g.fillRect(wx, wy, ww, wh);
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(SKY, wx - 300, wy + 40, 1000, 260); g.restore();
  g.fillStyle = '#17110f'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); g.fillRect(wx, wy + wh * 0.5, ww, 5); glass(g, wx, wy, ww, wh);
  g.fillStyle = '#2b2522'; g.fillRect(wx - 18, wy + wh + 10, ww + 36, 10);
  // wall clock: hands race through the hours in the time-lapse
  const [cx, cy] = CLOCK, spd = t < 14 ? 1 / 60 : 1, hrs = t < 14 ? 21 + t / 3600 * 60 : 21 + (t - 14) * 6.4;
  g.fillStyle = '#1a1412'; g.beginPath(); g.arc(cx, cy, 60, 0, TAU); g.fill(); g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(cx, cy, 52, 0, TAU); g.fill();
  g.fillStyle = '#2a2018'; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.fillRect(cx + Math.sin(a) * 42 - 2, cy - Math.cos(a) * 42 - 2, 4, 4); }
  const hand = (a, L, w) => { g.lineWidth = w; g.strokeStyle = '#1a1412'; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * L, cy - Math.cos(a) * L); g.stroke(); };
  hand(hrs / 12 * TAU, 26, 5); hand(hrs * TAU, 40, 3.5); void spd;
  // shelf with the hourglasses (one per work day)
  g.fillStyle = '#2b1d14'; g.fillRect(560, SHELF_Y, 300, 10); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(560, SHELF_Y + 10, 300, 6);
  for (let k = 0; k < glassesN(t); k++) { const u = eob(clamp((t - T.GLASSES[k]) / 0.3)); g.save(); g.translate(585 + k * 50, SHELF_Y); g.scale(u, u); hourglass(g, 0, 0, 1.25, 0); g.restore(); }
  // pendant lamp, desk, chair, laptop
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(560, -400); g.lineTo(560, 1040); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(520, 1072); g.lineTo(600, 1072); g.lineTo(576, 1040); g.lineTo(544, 1040); g.fill();
  g.fillStyle = '#3b2a1e'; g.fillRect(520, 1370, 250, 10); g.fillStyle = '#2a1c13'; g.fillRect(530, 1380, 9, 60); g.fillRect(752, 1380, 9, 60);
  g.fillStyle = '#2a1c13'; g.fillRect(430, 1394, 70, 8); g.fillRect(434, 1402, 6, 38); g.fillRect(490, 1402, 6, 38); g.fillRect(428, 1330, 7, 68);
  g.fillStyle = '#222228'; g.fillRect(LAP[0] - 6, LAP[1] - 5, 82, 5);
  g.fillStyle = '#1a1a20'; g.beginPath(); g.moveTo(LAP[0] + 72, LAP[1] - 5); g.lineTo(LAP[0] + 86, LAP[1] - 60); g.lineTo(LAP[0] + 90, LAP[1] - 60); g.lineTo(LAP[0] + 78, LAP[1] - 5); g.fill();
  g.fillStyle = '#e8dcc2'; g.fillRect(700, 1352, 22, 18); g.fillStyle = '#6b4226'; g.fillRect(702, 1352, 18, 4);   // mug
}
function deskFigure(g, t, L) {
  const st = charAt(T.DESK, t); if (!st) return;
  let J = st.J;
  if (t >= 14) { const k = ss(14, 21.5, t), p = { ...J.p, lean: J.p.lean + 10 * k, head: J.p.head + 12 * k }; J = joints(J.x, J.y, J.H, J.face, p); }   // wears down
  figure(g, { J, s: st.s }, L, { cap: true, noShadow: true });
  return J;
}

// ---------- street ----------
function street(g, t, cam) {
  sky(g, X0, X1, [1100, 240]);
  g.drawImage(SKY, cam[0] - 1200 - (cam[0] - 500) * 0.3, 340 + (cam[1] - 1200) * 0.15, 2400, 440);
  g.drawImage(BR, X0, 680, X1 - X0, 700);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  const [a, b] = SHOP;
  g.fillStyle = '#16141a'; g.fillRect(a - 30, 1090, b - a + 60, 274);
  const gr = g.createLinearGradient(0, 1150, 0, 1340); gr.addColorStop(0, '#d9e2f2'); gr.addColorStop(1, '#8a94b8'); g.fillStyle = gr; g.fillRect(a, 1150, b - a, 190);
  g.fillStyle = 'rgba(20,20,30,0.25)'; g.fillRect(a, 1150, b - a, 190);
  g.fillStyle = '#2a2a33'; g.fillRect(a + 100, 1316, 120, 24); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(a + 100, 1316, 120, 3);   // plinth
  phone(g, a + 160, 1236, phoneLv(t));
  for (const [x, s] of [[a + 46, 0.6], [b - 46, 0.6]]) { g.save(); g.translate(x, 1290); g.scale(s, s); phone(g, 0, 0, 0.3); g.restore(); }
  glass(g, a, 1150, b - a, 190);
  priceCard(g, t, a + 160, 1312);
  g.fillStyle = '#120e0c'; g.fillRect(b + 8, 1160, 22, 200);
  ground(g, X0, X1);
}

// ---------- lights ----------
function lights(t, office, hero) {
  const pts = [], rects = [];
  if (office) {
    pts.push({ x: 560, y: 1080, r: 620, c: [1, 0.8, 0.56], I: 0.85 }, { x: LAP[0] + 80, y: LAP[1] - 40, r: 260, c: [0.55, 0.7, 1], I: 0.45 });
    rects.push({ x0: 190, y0: 880, x1: 420, y1: 1180, c: [0.6, 0.6, 0.85], I: 0.5 });
    for (let k = 0; k < glassesN(t); k++) pts.push({ x: 585 + k * 50, y: SHELF_Y - 22, r: 160, c: [1, 0.74, 0.4], I: 0.35 });
  } else {
    rects.push({ x0: X0, y0: -1400, x1: X1, y1: 680, c: [0.55, 0.55, 0.62], I: 1 });
    for (const x of LAMPS) pts.push({ x, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.62 });
    for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
    pts.push({ x: 740, y: 1250, r: 420, c: [0.7, 0.8, 1], I: 0.55 * phoneLv(t) + 0.1 });
    if (hero && kept(t) > 0) pts.push({ x: hero.J.hF[0], y: hero.J.hF[1], r: 300, c: [1, 0.74, 0.4], I: 0.6 * kept(t) });
  }
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], off = inOffice(t), hero = off ? null : charAt(T.HERO, t), L = lights(t, off, hero);
  let deskJ = null;
  frame(g, t, T.FPS, {
    cam, L, amb: off ? [0.24, 0.22, 0.3] : [0.28, 0.28, 0.42],
    world: g2 => (off ? office(g2, t) : street(g2, t, cam)),
    items: off ? [{ y: 1, d: g2 => { deskJ = deskFigure(g2, t, L); } }]
      : [{ y: 1, d: g2 => { if (hero) { figure(g2, hero, L, { cap: true }); if (kept(t) > 0) { const u = eob(kept(t)); g2.save(); g2.translate(hero.J.hF[0], hero.J.hF[1] + 30); g2.scale(u, u); hourglass(g2, 0, 0, 1.0, 1); g2.restore(); } } } },
        ...LAMPS.map(x => ({ y: 3, d: g2 => lampPole(g2, x) }))],
    emissive: g2 => {
      if (off) {
        glow(g2, 560, 1076, 70, [1, 0.85, 0.6], 0.8); glow(g2, LAP[0] + 86, LAP[1] - 32, 60, [0.55, 0.72, 1], 0.5);
        for (let k = 0; k < glassesN(t); k++) { glow(g2, 585 + k * 50, SHELF_Y - 22, 56, [1, 0.74, 0.38], 0.45); }
      } else {
        for (const x of LAMPS) { lampE(g2, x, 1); reflection(g2, x, 1, [1, 0.8, 0.55], 26, t); }
        neon(g2, 'PHONES', 740, 1060, 44, [0.6, 0.8, 1], 0.9, z);
        const lv = phoneLv(t); glow(g2, 740, 1236, 140, [0.6, 0.75, 1], 0.4 * lv); reflection(g2, 740, 0.6 * lv, [0.65, 0.78, 1], 140, t);
        if (t >= T.FLIP && t < T.FLIP + 0.6) glow(g2, 740, 1312, 120, [1, 0.35, 0.3], 0.6 * (1 - (t - T.FLIP) / 0.6));
        if (hero && kept(t) > 0) { const k = kept(t); glow(g2, hero.J.hF[0], hero.J.hF[1] + 12, 90, [1, 0.74, 0.38], 0.55 * k); glow(g2, hero.J.hF[0], hero.J.hF[1] + 12, 22, [1, 0.92, 0.7], 0.6 * k); }
      }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, hero, deskJ),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.6) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 300, 780), sy - 30 - 90 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, 56); g.restore();
}
function ui(g, t, cam, hero, deskJ) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id;
  block(g, t, 0.3, 4.9, [[['1 HOUR OF WORK', WHITE]], [['= ', WHITE], ['$25', GOLD]]], 300, 92, 104);
  if (id === 'desk' && deskJ) { const [x, y] = tagPos(deskJ, cam); tag(g, x, y, '$25 / HOUR', 0.9, t, z, true); }
  block(g, t, 5.3, 9.5, [[['HE ', WHITE], ['WANTS', GOLD], [' IT.', WHITE]]], 330, 96, 0);
  block(g, t, 9.8, 13.9, [[['THE REAL', WHITE]], [['PRICE:', GOLD]]], 300, 96, 106);
  dayCounter(g, t, 14.1, 20.6, 'HOUR ', 1, 48, 21.4);
  if (id === 'hours') { g.save(); g.translate(540, 470); g.scale(1.35, 1.35); tag(g, 0, 0, '6 FULL WORK DAYS', 20.9, t, 1); g.restore(); }
  block(g, t, 21.7, T.TURN + 0.6, [[['WORTH ', WHITE], ['IT?', GOLD]]], 330, 104, 0);
  if (hero && t >= 24.2) float(g, cam, hero.J.hc[0], hero.J.hc[1] - 60, '+48 HOURS KEPT', GOLD, 24.2, t, 1.8);
  if (id === 'kept' && t >= 26.2 && hero) { const [x, y] = tagPos(hero.J, cam); tag(g, x, y, '48 HOURS KEPT', 26.2, t, z, true); }
  closing(g, t, 30.3, [[["YOU DON'T PAY", WHITE]], [['IN DOLLARS.', WHITE]], [['YOU PAY IN ', WHITE], ['HOURS.', GOLD]]]);
}
