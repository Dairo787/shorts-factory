// "The Door": a shrinking room with a gold-lit door, then the street outside. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, sky, ground, lampPole, glow, lampE, reflection, dust, shadowText, block, tag, tagPos, dayCounter, closing } from '../../lib/night.js';

const D = T.DOOR, C = T.COUCH, R = T.ROOM, H = T.HOUSE, OX0 = 1600, OX1 = 3600, EXT_LAMPS = [2660, 3160];
let SKY;
export function init() { initPost(); SKY = makeSkyline(2600, 41); }
const shrink = t => T.STEPS.reduce((p, s) => p + 0.25 * eob(clamp((t - s) / 0.6)), 0);
const walls = t => { const p = shrink(t); return { L: lerp(R.L0, R.L1, p), C: lerp(R.C0, R.C1, p) }; };
const openU = t => eob(clamp((t - T.OPEN[0]) / (T.OPEN[1] - T.OPEN[0])));
const tvFlick = t => 0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 2.9 + 1);

// ---------- inside ----------
function room(g, t) {
  const { L, C: top } = walls(t);
  g.fillStyle = '#060609'; g.fillRect(-400, 0, 2000, 2400);
  const wp = g.createLinearGradient(0, top, 0, T.FEET); wp.addColorStop(0, '#4a3e52'); wp.addColorStop(1, '#6a5448'); g.fillStyle = wp; g.fillRect(L, top, R.R - L, T.FEET - top);
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = R.R - 30; x > L; x -= 60) g.fillRect(x, top, 22, T.FEET - top);        // wallpaper stripes
  g.fillStyle = '#2a211c'; g.fillRect(L, T.FEET - 22, R.R - L, 22);                                                        // skirting
  const fl = g.createLinearGradient(0, T.FEET, 0, 1780); fl.addColorStop(0, '#5a4130'); fl.addColorStop(1, '#1a120d'); g.fillStyle = fl; g.fillRect(L - 60, T.FEET, R.R - L + 120, 340);   // wooden floor
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let k = 1; k < 7; k++) { const y = T.FEET + k * k * 7.5; g.beginPath(); g.moveTo(L - 60, y); g.lineTo(R.R + 60, y); g.stroke(); }
  g.fillStyle = 'rgba(255,220,180,0.12)'; g.fillRect(L - 60, T.FEET, R.R - L + 120, 3);
  g.fillStyle = '#5b2a33'; g.beginPath(); g.ellipse(700, T.FEET + 70, 230, 34, 0, 0, TAU); g.fill();                // rug
  // the walls and ceiling that close in: thick slabs with a lit edge
  g.fillStyle = '#16121a'; g.fillRect(L - 60, top - 60, 60, T.FEET - top + 130); g.fillRect(L - 60, top - 60, R.R - L + 120, 60); g.fillRect(R.R, top - 60, 60, T.FEET - top + 130);
  g.fillStyle = 'rgba(255,225,190,0.16)'; g.fillRect(L - 3, top, 3, T.FEET - top); g.fillRect(L, top - 3, R.R - L, 3);
  // TV on a stand against the left wall
  const tx = L + 28; g.fillStyle = '#1b1517'; g.fillRect(tx + 30, 1372, 60, 68); g.fillStyle = '#0d0b0c'; g.fillRect(tx, 1286, 120, 82);
  g.fillStyle = rgba([0.45, 0.6, 1], 0.55 * tvFlick(t)); g.fillRect(tx + 6, 1292, 108, 70);
  // floor lamp
  g.fillStyle = '#18130f'; g.fillRect(T.LAMP_X - 3, 1250, 6, 190); g.fillRect(T.LAMP_X - 22, 1434, 44, 6);
  g.fillStyle = '#c9a56a'; g.beginPath(); g.moveTo(T.LAMP_X - 26, 1260); g.lineTo(T.LAMP_X + 26, 1260); g.lineTo(T.LAMP_X + 16, 1222); g.lineTo(T.LAMP_X - 16, 1222); g.fill();
  // couch (side view, back on the right)
  g.fillStyle = '#8a3f37'; g.fillRect(C.x0, C.seat - 8, C.x1 - C.x0, 40); g.fillRect(C.x1 - 30, 1320, 30, 90); g.fillRect(C.x0 - 6, 1368, 26, 40);
  g.fillStyle = 'rgba(255,200,170,0.10)'; g.fillRect(C.x0, C.seat - 8, C.x1 - C.x0, 3); g.fillStyle = '#21130f'; g.fillRect(C.x0 + 8, 1432, 10, 8); g.fillRect(C.x1 - 18, 1432, 10, 8);
  // the door: light leaks round it; it swings open on the right hinge
  const u = openU(t), [x, y, w, h] = [D.x, D.top, D.w, T.FEET - D.top];
  g.fillStyle = '#120d0b'; g.fillRect(x - 10, y - 10, w + 20, h + 10);
  if (u > 0) { g.fillStyle = '#ffe7b0'; g.fillRect(x, y, w, h); }
  const lw = w * (1 - 0.85 * u); g.fillStyle = '#6b4a35'; g.fillRect(x + w - lw, y, lw, h);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + w - lw + lw * 0.15, y + 20, lw * 0.7, 90); g.fillRect(x + w - lw + lw * 0.15, y + 140, lw * 0.7, 100);
  if (u < 0.3) { g.fillStyle = '#d8b46a'; g.beginPath(); g.arc(D.handle[0], D.handle[1], 6, 0, TAU); g.fill(); }
  // EXIT sign
  g.fillStyle = '#0f2a18'; g.fillRect(x + 12, y - 52, 86, 34);
}

// ---------- outside ----------
function street(g, t) {
  sky(g, OX0, OX1, [3150, 330]);
  const hz = g.createLinearGradient(0, 560, 0, 1360); hz.addColorStop(0, '#6d4a78'); hz.addColorStop(1, '#a8624e'); g.fillStyle = hz; g.fillRect(OX0, 560, OX1 - OX0, 800);
  g.drawImage(SKY, 1400, 700, 2600, 420); g.drawImage(SKY, 1500, 820, 2600, 560);
  ground(g, OX0, OX1);
  // the comfort-zone room from outside: a small dull box, TV flicker in the window, door left open
  g.fillStyle = '#2b2328'; g.fillRect(H.x0, H.top, H.x1 - H.x0, T.FEET - H.top); g.fillStyle = '#1c171b'; g.fillRect(H.x0 - 14, H.top - 14, H.x1 - H.x0 + 28, 18);
  g.fillStyle = '#0d0c12'; g.fillRect(...H.win); g.fillStyle = rgba([0.45, 0.6, 1], 0.45 * tvFlick(t)); g.fillRect(H.win[0] + 4, H.win[1] + 4, H.win[2] - 8, H.win[3] - 8);
  g.fillStyle = '#1a1416'; g.fillRect(...H.door); g.fillStyle = '#6b4a35'; g.fillRect(H.door[0] + H.door[2] - 10, H.door[1], 10, H.door[3]);
  g.fillStyle = '#0f2a18'; g.fillRect(H.door[0] - 10, H.door[1] - 40, 78, 30);
  for (const x of T.STONES) { g.fillStyle = '#3a332c'; g.beginPath(); g.ellipse(x, T.FEET + 4, 22, 6, 0, 0, TAU); g.fill(); }
}

// ---------- lights ----------
function lights(t, you) {
  const pts = [], rects = [];
  if (t < T.OUT) {
    const { L } = walls(t), u = openU(t);
    pts.push({ x: L + 88, y: 1320, r: 420, c: [0.45, 0.6, 1], I: 0.65 * tvFlick(t) });
    pts.push({ x: T.LAMP_X, y: 1240, r: 430, c: [1, 0.72, 0.42], I: 0.5 });
    pts.push({ x: D.x + D.w / 2, y: T.FEET, r: 220 + 900 * u, c: [1, 0.82, 0.5], I: 0.4 + 1.6 * u });
  } else {
    rects.push({ x0: OX0, y0: -1400, x1: OX1, y1: 1360, c: [0.55, 0.5, 0.62], I: 1 });
    for (const x of EXT_LAMPS) pts.push({ x, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.55 });
    pts.push({ x: 3300, y: 1000, r: 1200, c: [1, 0.7, 0.45], I: 0.5 });
    for (const x of T.STONES) if (t > T.stoneT(x)) pts.push({ x, y: T.FEET, r: 90, c: [1, 0.8, 0.45], I: 0.35 });
  }
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), you = charAt(T.YOU, t), L = lights(t, you), inside = t < T.OUT;
  frame(g, t, T.FPS, {
    cam, L, amb: inside ? [0.3, 0.28, 0.38] : [0.3, 0.3, 0.44],
    world: g2 => inside ? room(g2, t) : street(g2, t),
    items: [{ y: 1, d: g2 => { if (you) figure(g2, you, L); } }, ...(inside ? [] : EXT_LAMPS.map(x => ({ y: 2, d: g2 => lampPole(g2, x) })))],
    emissive: g2 => {
      if (inside) {
        const { L: lw } = walls(t), u = openU(t);
        glow(g2, lw + 88, 1327, 120, [0.45, 0.6, 1], 0.25 * tvFlick(t));
        glow(g2, T.LAMP_X, 1245, 70, [1, 0.8, 0.5], 0.5);
        g2.fillStyle = rgba([1, 0.85, 0.5], 0.9); g2.fillRect(D.x, T.FEET - 4, D.w, 4); g2.fillRect(D.x - 2, D.top, 3, T.FEET - D.top);   // light leaking round the door
        glow(g2, D.x + D.w / 2, T.FEET - 4, 140, [1, 0.8, 0.45], 0.35);
        if (u > 0) { glow(g2, D.x + D.w / 2, D.top + 120, 420 * u + 60, [1, 0.86, 0.58], 0.9 * u); g2.fillStyle = rgba([1, 0.95, 0.82], 0.8 * u); g2.fillRect(D.x, D.top, D.w * (0.15 + 0.85 * u), T.FEET - D.top); }
        exitSign(g2, D.x + 55, D.top - 35, 1);
      } else {
        for (const x of EXT_LAMPS) { lampE(g2, x, 1); reflection(g2, x, 1, [1, 0.8, 0.55], 26, t); }
        glow(g2, 3300, 1050, 900, [1, 0.66, 0.38], 0.22);
        glow(g2, H.win[0] + 40, H.win[1] + 32, 60, [0.45, 0.6, 1], 0.2 * tvFlick(t));
        exitSign(g2, H.door[0] + 29, H.door[1] - 25, 0.9);
        for (const x of T.STONES) { const lv = ss(0, 0.25, t - T.stoneT(x)); if (lv <= 0) continue;
          g2.fillStyle = rgba([1, 0.8, 0.42], 0.85 * lv); g2.beginPath(); g2.ellipse(x, T.FEET + 4, 20, 5, 0, 0, TAU); g2.fill(); glow(g2, x, T.FEET, 50, [1, 0.78, 0.4], 0.35 * lv); }
      }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, you),
  });
}
function exitSign(g, x, y, s) {
  glow(g, x, y, 60 * s, [0.3, 1, 0.5], 0.3);
  g.save(); g.translate(x, y); g.scale(s, s); g.font = '800 22px IN'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(80,255,140,0.95)'; g.fillText('EXIT', 0, 1); g.restore();
}

// ---------- text ----------
function thought(g, hx, hy, txt, t0, t1, t, z, dy = 110, dot = true) {   // thought bubble above the head; dots trail to it
  if (t < t0 || t > t1) return; const u = clamp((t - t0) / 0.3), a = ss(0, 0.25, t - t0) * (1 - ss(t1 - 0.3, t1, t)), s = (0.9 + 0.2 * Math.min(z, 2.5)) * (0.7 + 0.3 * eob(u));
  g.save(); g.globalAlpha = a; shadowText(g, true); g.shadowBlur = 16; g.fillStyle = '#f4f1ea';
  if (dot) [[0, 0, 7], [14, -26, 11]].forEach(([dx, dy2, r]) => { g.beginPath(); g.arc(hx + 10 + dx * s, hy - 10 + dy2 * s, r * s, 0, TAU); g.fill(); });
  g.font = '800 38px IN'; const w = g.measureText(txt).width + 60, cx = clamp(hx + 60 * s, w * s / 2 + 40, 1040 - w * s / 2);   // keep the bubble on screen
  g.translate(cx, hy - dy * s); g.scale(s, s); rr(g, -w / 2, -36, w, 72, 36); g.fill(); shadowText(g, false); g.fillStyle = '#121014'; g.textAlign = 'center'; g.fillText(txt, 0, 13); g.restore();
}
function ui(g, t, cam, you) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id;
  block(g, t, 0.3, 3.3, [[['COMFORT ', WHITE], ['ZONE.', GOLD]]], 330, 96, 0);
  if (t < 5.0) { const [x, y] = toScreen(cam, D.x + D.w / 2, D.top + 60); g.save(); g.translate(Math.min(x, 1080 - 280), y); g.scale(1.35, 1.35); tag(g, 0, 0, 'THE LIFE YOU WANT', 1.4, t, z, true); g.restore(); }
  if (you && t < T.OUT) {
    const [hx, hy] = tagPos(you.J, cam);
    T.FEARS.forEach(([t0, txt], i) => thought(g, hx, hy, txt, t0, 7.6, t, z, 110 + (2 - i) * 84, i === 2));
    for (const [t0, t1, txt] of T.THOUGHTS) thought(g, hx, hy, txt, t0, t1, t, z);
  }
  dayCounter(g, t, T.YEARS[0], T.YEARS[1], 'YEAR ', 1, 5, 26.0);
  if (you && t >= T.OUT && id !== 'end') { const [hx, hy] = tagPos(you.J, cam); const n = T.GAINS.filter(([t0]) => t >= t0).length;
    T.GAINS.forEach(([t0, label], i) => { g.save(); g.translate(hx, hy - 24 - (n - 1 - i) * 74); g.scale(1.6, 1.6); tag(g, 0, 0, label, t0, t, z, i === 2); g.restore(); }); }
  const fl = ss(T.OUT - 0.9, T.OUT - 0.1, t) * (1 - ss(T.OUT, T.OUT + 0.7, t));   // gold flash through the door
  if (fl > 0) { g.fillStyle = rgba([1, 0.93, 0.78], fl); g.fillRect(0, 0, 1080, 1920); }
  closing(g, t, 38.2, [[['THE DOOR', WHITE]], [['WAS NEVER', WHITE]], [['LOCKED.', GOLD]]]);
}
