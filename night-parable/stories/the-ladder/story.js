// "The Ladder": one tall building, a wooden ladder up its side to a lit rooftop. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, hash, rgba, GOLD, WHITE, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, ground, lampPole, glow, bulbE, bulbGlass, cat, lampE, reflection, dust, sparks,
  block, tag, tagPos, dayCounter, closing } from '../../lib/night.js';

const X0 = -700, X1 = 1500, BX = 640, LAMP = 30, SCONCE = [690, 985], DOOR = [1090, 196, 70, 100];
const WINDOWS = []; for (const y of [430, 720, 1010]) for (const x of [760, 960, 1160, 1340]) WINDOWS.push({ x, y, w: 110, h: 160, lit: hash(x * 3 + y) > 0.6 ? 0.8 : 0 });
const WIRE = [[700, 176], [1010, 158]], BULBS = Array.from({ length: 7 }, (_, k) => cat(WIRE[0], WIRE[1], 22, (k + 0.5) / 7));
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: BX - X0, top: 900, h: 228, s: 12, l: 17 }, { x0: BX - X0, x1: X1 - X0, top: T.ROOF, h: 14, s: 32, l: 22 }], { y0: 280, S: 2, seed: 63 });
  SKY = makeSkyline(2400, 91);
}
const raining = t => t >= T.RAIN[0] && t < T.RAIN[1];
const lightsOn = t => ss(T.LIGHTS_ON, T.LIGHTS_ON + 0.25, t);
const flare = (k, t) => { const i = [3, 5, 9, 11, 14, 16, 17].indexOf(k); if (i < 0) return 0; const u = t - T.PASSES[i]; return u < 0 ? 0 : Math.exp(-u * 2.2); };

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [250, 60]); g.fillStyle = '#6d4a78'; g.fillRect(X0, 578, BX - X0, 400);
  g.drawImage(SKY, cam[0] - 1200 - (cam[0] - 540) * 0.3, 520 + (cam[1] - 1000) * 0.15, 2400, 440);
  g.drawImage(BR, X0, 280, X1 - X0, 1100);
  for (const w of WINDOWS) upperWindow(g, w, w.lit);
  // sconce on the wall beside the ladder
  g.fillStyle = '#18181b'; g.fillRect(SCONCE[0] - 4, SCONCE[1] - 6, 26, 8); g.beginPath(); g.moveTo(SCONCE[0] + 2, SCONCE[1]); g.lineTo(SCONCE[0] + 26, SCONCE[1]); g.lineTo(SCONCE[0] + 20, SCONCE[1] + 16); g.lineTo(SCONCE[0] + 8, SCONCE[1] + 16); g.fill();
  // rooftop: parapet, small hut with a lit door, string-light poles
  g.fillStyle = '#1c1613'; g.fillRect(1010, 150, 250, 146); g.fillStyle = '#2a201b'; g.fillRect(1000, 140, 270, 12);
  const gr = g.createLinearGradient(0, DOOR[1], 0, DOOR[1] + DOOR[3]); gr.addColorStop(0, '#ffe0a8'); gr.addColorStop(1, '#e0913f'); g.fillStyle = gr; g.fillRect(...DOOR);
  g.fillStyle = '#121214'; g.fillRect(696, 170, 7, 126); g.fillRect(1006, 152, 7, 10);
  g.strokeStyle = '#141416'; g.lineWidth = 2; g.beginPath(); for (let u = 0; u <= 1.001; u += 0.05) { const p = cat(WIRE[0], WIRE[1], 22, u); u ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
  for (const b of BULBS) bulbGlass(g, b[0], b[1] + 8, 1.1);
  ground(g, X0, X1);
  ladderBack(g, t);
}
function rail(g, off, col) { g.strokeStyle = col; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(T.LX(T.GROUND) + off, T.GROUND); g.lineTo(T.LX(270) + off, 270); g.stroke(); }
function ladderBack(g, t) {
  rail(g, 26, '#5a4030');
  for (let k = 0; k < T.NR; k++) {
    const st = T.rungState(k, t), y = T.RUNG(k), x = T.LX(y); if (st === 'gone') continue;
    const dx = st === 'crack' ? (hash(Math.floor(t * 30) + k) - 0.5) * 4 : 0;
    g.strokeStyle = st === 'gold' ? '#e8b450' : '#8a6444'; g.lineWidth = 7; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + 26 + dx, y + (st === 'crack' ? 2 : 0)); g.stroke();
  }
  for (const b of T.BREAKS) { const u = t - b.snap; if (u < 0 || u > 1.1) continue; const y0 = T.RUNG(b.k), x0 = T.LX(y0);   // snapped halves fall
    for (const [s, dir] of [[0, -1], [13, 1]]) { g.save(); g.translate(x0 + s + dir * 50 * u - 20 * u, y0 + 700 * u * u); g.rotate(dir * u * 7); g.fillStyle = '#6a4a32'; g.fillRect(-7, -3.5, 14, 7); g.restore(); } }
}

// ---------- lights ----------
function lights(t) {
  const rain = raining(t), pts = [], rects = [];
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 300, c: [0.55, 0.55, 0.62], I: 1 });
  pts.push({ x: LAMP, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.62 }, { x: SCONCE[0] + 14, y: SCONCE[1] + 18, r: 430, c: [1, 0.82, 0.6], I: 0.5 });
  pts.push({ x: DOOR[0] + 35, y: 250, r: 520, c: [1, 0.76, 0.42], I: 0.6 });
  for (const w of WINDOWS) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.18 });
  for (let k = 0; k < T.NR; k++) if (T.rungState(k, t) === 'gold') pts.push({ x: T.LX(T.RUNG(k)) + 13, y: T.RUNG(k), r: 120 + 160 * flare(k, t), c: [1, 0.74, 0.4], I: 0.25 + 0.4 * flare(k, t) });
  const on = lightsOn(t); if (on > 0) { for (const b of BULBS) pts.push({ x: b[0], y: b[1] + 8, r: 260, c: [1, 0.78, 0.5], I: 0.42 * on }); rects.push({ x0: 640, y0: 0, x1: 1300, y1: 300, c: [1, 0.75, 0.45], I: 0.22 * on }); }
  return { pts, rects, rain };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], L = lights(t), sh = shotAt(T.SHOTS, t);
  const you = charAt(T.YOU, t), sp = [charAt(T.SP1, t), charAt(T.SP2, t)];
  frame(g, t, T.FPS, {
    cam, L, amb: L.rain ? [0.19, 0.2, 0.32] : [0.27, 0.28, 0.42],
    world: g2 => world(g2, t, cam),
    items: [
      { y: 1, d: g2 => { for (const s of sp) if (s) figure(g2, s, L); } },
      { y: 2, d: g2 => { if (you) figure(g2, you, L, { noShadow: you.J.y < T.GROUND - 5 }); } },
      { y: 3, d: g2 => rail(g2, 0, '#70503a') },
      { y: 4, d: g2 => lampPole(g2, LAMP) },
    ],
    emissive: g2 => {
      lampE(g2, LAMP, 1); glow(g2, SCONCE[0] + 14, SCONCE[1] + 14, 60, [1, 0.85, 0.6], 0.7);
      glow(g2, DOOR[0] + 35, 250, 140, [1, 0.75, 0.4], 0.35); glow(g2, DOOR[0] + 35, 250, 40, [1, 0.9, 0.7], 0.5);
      for (let k = 0; k < T.NR; k++) if (T.rungState(k, t) === 'gold') { const y = T.RUNG(k), x = T.LX(y) + 13, f = flare(k, t);
        glow(g2, x, y, 46 + 90 * f, [1, 0.75, 0.38], 0.45 + 0.5 * f); g2.strokeStyle = rgba([1, 0.85, 0.5], 0.7 + 0.3 * f); g2.lineWidth = 3; g2.beginPath(); g2.moveTo(x - 12, y); g2.lineTo(x + 12, y); g2.stroke(); }
      for (const s of T.YOU.segs) if (s.hits) for (const h of s.hits) sparks(g2, T.LX(s.y0 - 57) + 13, s.y0 - 57, h, t, [1, 0.78, 0.4], 9, 0.5);
      const on = lightsOn(t); for (const b of BULBS) bulbE(g2, b[0], b[1] + 8, on, 1.1);
      reflection(g2, LAMP, 1, [1, 0.8, 0.55], 26, t);
    },
    particles: (g2, toW) => { g2.setTransform(1, 0, 0, 1, 0, 0); if (L.rain) rain(g2, t); else { g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; } },
    ui: g2 => ui(g2, t, cam, sh, you),
  });
}
function rain(g, t) {   // shortcut: copy of the Two Jars rain; move to lib/night.js if a third story needs it
  for (let i = 0; i < 300; i++) { const sp = 1900 + hash(i) * 900, len = 36 + hash(i + 1) * 40, x0 = hash(i + 2) * 1300 - 110, y = ((hash(i + 3) * 2100 + sp * t) % 2100) - 100, x = x0 - y * 0.12;
    g.strokeStyle = `rgba(185,205,255,${0.08 + hash(i + 4) * 0.16})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.12, y + len); g.stroke(); }
}

// ---------- text ----------
function ui(g, t, cam, sh, you) {
  const z = cam[2], n = k => [[['TRY ', WHITE], [String(k), GOLD]]];
  block(g, t, 0.3, 2.5, [[['ONE WAY ', WHITE], ['UP.', GOLD]]], 330, 96, 0);
  if (sh.id === 'open' && you) { const [x, y] = tagPos(you.J, cam); tag(g, x, y, 'YOU', 0.9, t, z); }
  block(g, t, 2.6, 9.75, n(1), 330, 104, 0);
  block(g, t, 9.85, 19.3, n(2), 330, 104, 0);
  dayCounter(g, t, 19.45, 27.0, 'TRY ', 3, 7, 27.95);
  block(g, t, 28.05, 34.9, n(8), 330, 104, 0);
  for (const [id, b] of [['climb2', T.BREAKS[0]], ['m4', T.BREAKS[2]]]) if (sh.id === id && t >= b.fixed) { const y = T.RUNG(b.k), [x, sy] = toScreen(cam, T.LX(y) + 95, y); tag(g, x, sy, 'LESSON', b.fixed + 0.1, t, z, true); }
  closing(g, t, 38.3, [[["FALLING ISN'T", WHITE]], [['FAILING.', WHITE]], [['STAYING DOWN IS.', GOLD]]]);
}
