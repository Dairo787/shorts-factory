// "Looking Rich": one night street. Left house (door, window) with a red car parked on the street in front of it, a
// street lamp in the middle, right house whose window sill fills with gold coin stacks. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, reflection, dust, shadowText, block, tag, tagPos, closing, textRow } from '../../lib/night.js';

const X0 = -900, X1 = 1900, RED = '#ff5a5a';
const BACKWIN = [{ x: 430, y: 890, w: 90, h: 130, lit: 0 }, { x: -250, y: 880, w: 110, h: 150, lit: 1 }, { x: 1120, y: 870, w: 110, h: 150, lit: 1 }, { x: 1350, y: 870, w: 100, h: 140, lit: 0 }];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1420, top: 790, h: 14, s: 30, l: 20 }, { x0: 1430, x1: 1940, top: 760, h: 24, s: 22, l: 18 }, { x0: 1950, x1: X1 - X0, top: 800, h: 18, s: 26, l: 19 }], { y0: 700, S: 1.5, seed: 61 });
  SKY = makeSkyline(2800, 37);
}
const shine = t => 1 - 0.85 * ss(T.YEARS[0] + 0.5, T.YEARS[1], t);
const dead = t => t >= T.DEAD;
const headLv = t => (t < T.DEAD ? 1 : t < T.DEAD + 0.5 ? (Math.sin((t - T.DEAD) * 60) > 0 ? 0.8 : 0.1) * (1 - (t - T.DEAD) * 1.6) : 0);

// ---------- props ----------
function door(g, x) {
  g.fillStyle = '#17110f'; g.fillRect(x - 58, 1150, 116, 214);
  g.fillStyle = '#4a2c1c'; g.fillRect(x - 48, 1160, 96, 204);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 36, 1176, 72, 76); g.fillRect(x - 36, 1268, 72, 84);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(x + 34, 1268, 5, 0, TAU); g.fill();
  g.fillStyle = '#1a1614'; g.fillRect(x - 8, 1126, 16, 14);
}
// gold coin stacks on the inside of the right window
function stacks(g, t) {
  const w = T.WIN_B, n = Math.round(T.investedAt(t) / 1000), cols = 6, base = w.y + w.h - 6;
  for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols), x = w.x + 24 + c * 27, y = base - r * 7;
    g.fillStyle = '#b87a28'; g.beginPath(); g.ellipse(x, y, 11, 4.5, 0, 0, TAU); g.fill(); g.fillRect(x - 11, y - 4, 22, 4);
    g.fillStyle = (r + c) % 2 ? '#ffd27a' : '#f0b850'; g.beginPath(); g.ellipse(x, y - 4, 11, 4.5, 0, 0, TAU); g.fill(); }
}
function car(g, t) {
  const x = T.carX(t), yb = T.STREET_Y + 6, s = shine(t), sm = Math.max(0, s);
  if (x < -560) return;
  const body = `rgb(${lerp(95, 178, sm) | 0},${lerp(52, 30, sm) | 0},${lerp(50, 38, sm) | 0})`;
  g.save(); g.translate(x, yb);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(0, 2, 170, 12, 0, 0, TAU); g.fill();
  // cabin
  g.fillStyle = body; g.beginPath(); g.moveTo(-95, -72); g.lineTo(-60, -122); g.lineTo(55, -122); g.lineTo(100, -72); g.closePath(); g.fill();
  g.fillStyle = '#1c2436'; g.beginPath(); g.moveTo(-80, -76); g.lineTo(-54, -114); g.lineTo(-6, -114); g.lineTo(-6, -76); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(4, -76); g.lineTo(4, -114); g.lineTo(50, -114); g.lineTo(84, -76); g.closePath(); g.fill();
  g.fillStyle = `rgba(255,255,255,${0.15 * sm})`; g.beginPath(); g.moveTo(-70, -80); g.lineTo(-50, -110); g.lineTo(-36, -110); g.lineTo(-56, -80); g.fill();
  // lower body
  g.fillStyle = body; rr(g, -160, -78, 320, 56, 18); g.fill();
  g.fillStyle = `rgba(255,255,255,${0.35 * sm})`; g.fillRect(-150, -70, 300, 4);                 // gloss line
  g.fillStyle = `rgba(0,0,0,${0.25 + 0.2 * (1 - sm)})`; g.fillRect(-160, -38, 320, 16);
  g.fillStyle = '#c9c4bc'; g.fillRect(-162, -32, 18, 8); g.fillRect(146, -32, 16, 8);             // bumpers
  if (s < 0.6) { g.fillStyle = `rgba(90,55,30,${(0.6 - s) * 1.2})`; for (const [rx, ry, rw] of [[-120, -60, 26], [40, -52, 18], [110, -66, 14], [-30, -40, 30]]) { g.beginPath(); g.ellipse(rx, ry, rw, rw * 0.4, 0.2, 0, TAU); g.fill(); } }
  g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -76); g.lineTo(-2, -26); g.stroke();
  g.fillStyle = '#f4ecd0'; g.fillRect(150, -66, 10, 12);                                         // headlight
  g.fillStyle = '#a3262c'; g.fillRect(-160, -66, 8, 12);                                         // tail light
  for (const wx of [-100, 100]) { g.fillStyle = '#0d0d10'; g.beginPath(); g.arc(wx, -20, 28, 0, TAU); g.fill();
    g.fillStyle = `rgb(${lerp(70, 180, sm) | 0},${lerp(70, 180, sm) | 0},${lerp(72, 186, sm) | 0})`; g.beginPath(); g.arc(wx, -20, 12, 0, TAU); g.fill(); }
  g.restore();
}
function smoke(g, t) {
  if (!dead(t)) return; const x = T.carX(t) + 120, y = T.STREET_Y - 80;
  for (let k = 0; k < 9; k++) { const u = ((t - T.DEAD) * 0.45 + k / 9) % 1, a = (1 - u) * 0.5 * ss(T.DEAD, T.DEAD + 0.5, t);
    g.fillStyle = `rgba(140,140,150,${a})`; g.beginPath(); g.arc(x + Math.sin(k * 2.1 + u * 3) * 18 + u * 30, y - u * 220, 14 + u * 36, 0, TAU); g.fill(); }
}
// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1250, 230]);
  g.drawImage(SKY, cam[0] - 1400 - (cam[0] - 530) * 0.3, 360 + (cam[1] - 1100) * 0.15, 2800, 440);
  g.drawImage(BR, X0, 700, X1 - X0, 680);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  upperWindow(g, T.WIN_A, 1); upperWindow(g, T.WIN_B, 1); stacks(g, t); glass(g, T.WIN_B.x, T.WIN_B.y, T.WIN_B.w, T.WIN_B.h);
  door(g, T.DOOR_A); door(g, T.DOOR_B);
  ground(g, X0, X1);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], f = T.investedAt(t) / 64000, h = headLv(t);
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 720, c: [0.55, 0.55, 0.62], I: 1 });
  pts.push({ x: T.LAMP, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.5 });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  pts.push({ x: T.WIN_A.x + 70, y: T.WIN_A.y + 80, r: 260, c: [1, 0.78, 0.5], I: 0.3 });
  pts.push({ x: T.WIN_B.x + 90, y: T.WIN_B.y + 100, r: 260 + 260 * f, c: [1, 0.76, 0.38], I: 0.3 + 0.5 * f });
  pts.push({ x: T.DOOR_A, y: 1150, r: 240, c: [1, 0.8, 0.55], I: 0.35 }); pts.push({ x: T.DOOR_B, y: 1150, r: 240, c: [1, 0.8, 0.55], I: 0.35 });
  if (h > 0) pts.push({ x: T.carX(t) + 260, y: T.STREET_Y - 40, r: 320, c: [1, 0.95, 0.85], I: 0.35 * h });
  pts.push({ x: T.carX(t), y: T.STREET_Y - 60, r: 280, c: [1, 0.85, 0.75], I: 0.25 * shine(t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], sa = charAt(T.A, t), sb = charAt(T.B, t), L = lights(t), f = T.investedAt(t) / 64000;
  frame(g, t, T.FPS, {
    cam, L, amb: [0.3, 0.3, 0.42],
    world: g2 => world(g2, t, cam),
    items: [{ y: 3, d: g2 => lampPole(g2, T.LAMP) },
      { y: sa ? sa.J.y / 1000 : 1, d: g2 => { if (sa) figure(g2, sa, L, { cap: false }); } },
      { y: sb ? sb.J.y / 1000 : 1, d: g2 => { if (sb) figure(g2, sb, L, { cap: true }); } },
      { y: 1.6, d: g2 => { car(g2, t); smoke(g2, t); } }],
    emissive: g2 => {
      lampE(g2, T.LAMP, 1); reflection(g2, T.LAMP, 1, [1, 0.8, 0.55], 30, t, 1620);
      glow(g2, T.DOOR_A, 1142, 40, [1, 0.85, 0.6], 0.7); glow(g2, T.DOOR_B, 1142, 40, [1, 0.85, 0.6], 0.7);
      if (f > 0) glow(g2, T.WIN_B.x + 90, T.WIN_B.y + T.WIN_B.h - 40, 70 + 90 * f, [1, 0.78, 0.4], 0.25 + 0.45 * f);
      for (const d of T.COIN_DROPS) { const u = (t - d) / 0.35; if (u >= 0 && u <= 1) { const x = T.WIN_B.x + 90, y = lerp(T.WIN_B.y + 10, T.WIN_B.y + T.WIN_B.h - 30, eio(u));
        glow(g2, x, y, 24, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 6, 0, TAU); g2.fill(); } }
      const h = headLv(t), cx = T.carX(t);
      if (h > 0 && cx > -560) { glow(g2, cx + 158, T.STREET_Y - 54, 40, [1, 0.95, 0.8], 0.8 * h);
        const cone = g2.createLinearGradient(cx + 160, 0, cx + 460, 0); cone.addColorStop(0, `rgba(255,240,210,${0.22 * h})`); cone.addColorStop(1, 'rgba(255,240,210,0)');
        g2.fillStyle = cone; g2.beginPath(); g2.moveTo(cx + 160, T.STREET_Y - 62); g2.lineTo(cx + 460, T.STREET_Y - 110); g2.lineTo(cx + 460, T.STREET_Y + 10); g2.lineTo(cx + 160, T.STREET_Y - 48); g2.fill(); }
      const s = shine(t); if (cx > -560 && s > 0.5) { const p = (t * 0.35) % 1; glow(g2, cx - 140 + p * 280, T.STREET_Y - 66, 26, [1, 1, 1], 0.5 * (s - 0.5)); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, sa, sb),
  });
}

// ---------- text ----------
function yearCounter(g, t, t0, tEnd) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t)), n = Math.max(1, Math.ceil(T.yearAt(t) - 0.001));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [['YEAR ', WHITE], [String(Math.min(5, n)), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam, sa, sb) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.5), money = n => '$' + n.toLocaleString('en-US');
  block(g, t, 0.4, 4.2, [[['SAME STREET.', WHITE]], [['SAME ', WHITE], ['PAY.', GOLD]]], 300, 96, 106);
  if (id === 'open') { for (const s of [sa, sb]) if (s) { const [x, y] = tagPos(s.J, cam); tag(g, clamp(x, 170, 910), y, 'PAY $4,000', 1.6, t, zt); } }
  block(g, t, 4.6, 9.4, [[['ONE BUYS', WHITE]], [['THE ', WHITE], ['LOOK.', GOLD]]], 300, 96, 106);
  const carTag = (label, t0, gold, dy = 0) => { const [x, y] = toScreen(cam, T.carX(t), T.STREET_Y - 150); tag(g, clamp(x, 170, 910), y + dy, label, t0, t, zt, gold); };
  if (id === 'left') carTag('CAR LOAN $900/MO', T.BUY, false);
  block(g, t, 9.8, 14.6, [[['ONE INVESTS', WHITE]], [['THE SAME ', WHITE], ['$900.', GOLD]]], 300, 96, 106);
  const winTag = (label, t0) => { const [x, y] = toScreen(cam, T.WIN_B.x + T.WIN_B.w / 2, T.WIN_B.y - 40); tag(g, clamp(x, 170, 910), y, label, t0, t, zt, true); };
  if (id === 'right') winTag('INVESTED ' + money(T.investedAt(t)), T.INVEST1[0]);
  yearCounter(g, t, 15.0, 23.3);
  if (id === 'years') { carTag('CAR WORTH ' + money(T.worthAt(t)), 15.0, false); winTag('INVESTED ' + money(T.investedAt(t)), 15.0); }
  block(g, t, 23.7, 27.9, [[['THE LOOK', WHITE]], [['IS ', WHITE], ['GONE.', GOLD]]], 300, 96, 106);
  if (id === 'dead') { carTag('PAID $54,000', 24.8, false, -54 * zt); carTag('WORTH $9,000', 25.4, false); }
  block(g, t, 28.3, 31.9, [[['THE ', WHITE], ['ASSETS', GOLD]], [['KEEP GROWING.', WHITE]]], 300, 96, 106);
  if (id === 'glow') winTag('WORTH $64,000', 28.8);
  if (id === 'end') { winTag('$64,000', 32.6); carTag('$9,000', 32.6, false); }
  closing(g, t, 32.4, [[['ONE LOOKED RICH.', WHITE]], [['ONE ', WHITE], ['GOT RICH.', GOLD]]], 310, 84, 100);
}
