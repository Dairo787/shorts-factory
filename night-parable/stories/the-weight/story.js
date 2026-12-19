// "The Weight": a man under a tower of labelled boxes drops them one by one and reaches the goal. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, joints, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, ground, lampPole, glow, lampE, reflection, dust, sparks, neon, bulbE, shadowText, block, tag, tagPos, dayCounter, closing } from '../../lib/night.js';

const X0 = -500, X1 = 2600, LAMPS = [140, 720, 1220, 2000], G = 1800, D2R = Math.PI / 180;
const BACKWIN = [{ x: -100, y: 870, w: 110, h: 150, lit: 0.6 }, { x: 300, y: 860, w: 110, h: 150, lit: 0 }, { x: 760, y: 880, w: 110, h: 150, lit: 0.6 }, { x: 1250, y: 860, w: 110, h: 150, lit: 0 }, { x: 1700, y: 870, w: 110, h: 150, lit: 0.6 }, { x: 2150, y: 860, w: 110, h: 150, lit: 0 }];
const COLS = ['#8b6a45', '#7d5e3c', '#94714a', '#86643f', '#7a5b3a', '#8f6c44'];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: X1 - X0, top: 760, h: 18, s: 26, l: 18 }], { y0: 740, S: 1.5, seed: 57 });
  SKY = makeSkyline(2400, 41);
}

// ---------- hero: lean and arms follow how many boxes he still carries ----------
const load = t => T.BOXES.reduce((n, b) => n + 1 - ss(b.t, b.t + 0.5, t), 0);
function heroAt(t) {
  const st = charAt(T.HERO, t), p = { ...st.J.p }, n = load(t), a = st.s.act;
  if (a === 'walk' || a === 'stand') {
    p.lean = Math.max(p.lean, 3 + 5.4 * n); p.head = p.head + 2 * n;
    if (n > 0.5) { p.uaF = 16; p.faF = 120; p.uaB = 12; p.faB = 122; }          // hands on the straps
    const b = T.BOXES.find(b => t >= b.t - 0.1 && t < b.t + 0.4);
    if (b) { const u = Math.sin(Math.PI * (t - b.t + 0.1) / 0.5); p.uaB = lerp(p.uaB, -75, u); p.faB = lerp(p.faB, -20, u); }   // shoves the box off
  }
  return { J: joints(st.J.x, st.J.y, T.HERO.H, st.J.face, p), s: st.s };
}
// stack frame on his back: ex points into his back, ey down along the torso
function stackFrame(J) {
  const l = J.p.lean * D2R, a = l * 0.45, ex = [Math.cos(a), Math.sin(a)], ey = [-Math.sin(a), Math.cos(a)];   // the stack tilts less than his back
  return { O: [J.hip[0] - Math.cos(l) * 0.06 * J.H, J.hip[1] - Math.sin(l) * 0.06 * J.H], ex, ey };
}
const boxLocal = k => [-T.BW / 2, 22 - (k + 0.5) * T.BH];
function boxShape(g, b, w, h) {
  g.font = '800 17px IN'; const fs = Math.min(17, 17 * (w - 22) / g.measureText(b.label).width);   // shrink long labels to fit the sticker
  g.fillStyle = COLS[b.c ?? b.k]; g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(-w / 2, h / 2 - 4, w, 4); g.fillStyle = 'rgba(255,230,190,0.18)'; g.fillRect(-w / 2, -h / 2, w, 3);
  g.fillStyle = '#ebe4d2'; rr(g, -w / 2 + 6, -h / 2 + 7, w - 12, h - 14, 4); g.fill();
  g.fillStyle = '#17110c'; g.font = `800 ${fs.toFixed(1)}px IN`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.label, 0, 1);
}
const LAST = Math.max(...T.BOXES.filter(b => b.t < T.DUR).map(b => b.t));
function stack(g, J, boxes, t, lift = 0) {               // lift: rows to raise the stack (a single box rides on the upper back)
  const { O, ex, ey } = stackFrame(J);
  g.save(); g.translate(O[0], O[1]); g.transform(ex[0], ex[1], ey[0], ey[1], 0, 0);
  for (const b of boxes) if (!(t >= b.t)) { const [x, y0] = boxLocal(b.k), y = y0 - lift * T.BH; g.save(); g.translate(x, y); boxShape(g, b, T.BW, T.BH); g.restore(); }
  g.restore();
}
// a dropped box falls backwards, turns flat and lands with a small bounce
function fallen(g, t) {
  for (const b of T.BOXES) {
    if (t < b.t) continue;
    const { O, ex, ey } = stackFrame(heroAt(b.t - 1e-3).J), [lx, ly] = boxLocal(b.k);
    const x0 = O[0] + ex[0] * lx + ey[0] * ly, y0 = O[1] + ex[1] * lx + ey[1] * ly, r0 = Math.atan2(ex[1], ex[0]);
    const [xl, row] = b.slot, yl = T.FEET - (row + 0.5) * T.BH, tl = Math.sqrt(2 * Math.max(20, yl - y0) / G), u = t - b.t;
    let x, y, r;
    if (u < tl) { x = lerp(x0, xl, u / tl); y = y0 + (yl - y0) * (u / tl) * (u / tl); r = lerp(r0, 0, u / tl); }
    else { const v = u - tl; x = xl; y = yl - 12 * Math.max(0, Math.sin(v * 14)) * Math.exp(-v * 7); r = 0; }
    g.save(); g.translate(x, y); g.rotate(r); boxShape(g, b, T.BW, T.BH); g.restore();
  }
}

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1700, 200]);
  g.drawImage(SKY, cam[0] - 1200 - (cam[0] - 900) * 0.3, 360 + (cam[1] - 1100) * 0.15, 2400, 440);
  g.drawImage(SKY, cam[0] + 1100 - (cam[0] - 900) * 0.3, 360 + (cam[1] - 1100) * 0.15, 2400, 440);
  g.drawImage(BR, X0, 740, X1 - X0, 640);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  ground(g, X0, X1);
  goal(g, t);
}
function goal(g, t) {
  const x = T.GOAL_X; g.fillStyle = '#1b1b20';
  g.fillRect(x - 50, 1130, 9, 312); g.fillRect(x + 41, 1130, 9, 312); g.fillRect(x - 70, 1102, 140, 58);
  g.fillStyle = 'rgba(255,220,170,0.15)'; g.fillRect(x - 50, 1130, 2, 310); g.fillRect(x + 41, 1130, 2, 310);
  // tape: whole, then two halves swinging down
  const u = clamp((t - T.TAPE_T) / 0.6); g.strokeStyle = '#e8c35a'; g.lineWidth = 5; g.lineCap = 'round';
  if (t < T.TAPE_T) { g.beginPath(); g.moveTo(x - 41, 1334); g.quadraticCurveTo(x, 1342, x + 41, 1334); g.stroke(); }
  else for (const s of [-1, 1]) { const a = lerp(0, 1.35, eob(u)) * s, L = 40; g.beginPath(); g.moveTo(x + 45 * s, 1334); g.lineTo(x + 45 * s - Math.cos(a) * L * s, 1334 + Math.abs(Math.sin(a)) * L); g.stroke(); }
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [];
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 740, c: [0.55, 0.55, 0.62], I: 1 });
  for (const x of LAMPS) pts.push({ x, y: 1056, r: 560, c: [1, 0.8, 0.56], I: 0.62 });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  pts.push({ x: T.GOAL_X, y: 1150, r: 420, c: [1, 0.8, 0.45], I: 0.45 + 0.35 * ss(T.TAPE_T, T.TAPE_T + 0.4, t) });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), hero = heroAt(t), L = lights(t), walkers = T.WALKERS.map(w => { const c = charAt(w, t); return c && { ...c, box: w.box }; }).filter(Boolean);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.28, 0.28, 0.42],
    world: g2 => world(g2, t, cam),
    items: [{ y: 0, d: g2 => fallen(g2, t) }, ...walkers.map((w, i) => ({ y: 1, d: g2 => { stack(g2, w.J, [{ ...w.box, k: 0, c: w.box.k }], t, 1); figure(g2, w, L); } })),
      { y: 2, d: g2 => { stack(g2, hero.J, T.BOXES, t, ss(LAST + 0.3, LAST + 0.8, t)); figure(g2, hero, L); } }, ...LAMPS.map(x => ({ y: 3, d: g2 => lampPole(g2, x) }))],
    emissive: g2 => {
      for (const x of LAMPS) { lampE(g2, x, 1); reflection(g2, x, 1, [1, 0.8, 0.55], 26, t); }
      if (t > T.IDEA && t < T.IDEA + 1.8) { const u = t - T.IDEA, lv = eob(clamp(u / 0.3)) * (1 - ss(1.5, 1.8, u)); bulbE(g2, hero.J.hc[0] + 6, hero.J.hc[1] - 80, lv, 4.2); }   // idea bulb
      const on = ss(T.TAPE_T, T.TAPE_T + 0.4, t);
      neon(g2, 'GOAL', T.GOAL_X, 1131, 40, [1, 0.78, 0.35], 0.85 + 0.15 * on, cam[2]);
      glow(g2, T.GOAL_X, 1131, 120 + 60 * on, [1, 0.78, 0.38], 0.3 + 0.3 * on); reflection(g2, T.GOAL_X, 0.6 + 0.4 * on, [1, 0.78, 0.4], 60, t);
      for (let k = 0; k < 4; k++) sparks(g2, T.GOAL_X + (k - 1.5) * 30, 1320 - k * 25, T.TAPE_T + k * 0.12, t);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, hero),
  });
}

// ---------- text ----------
function bubble(g, hx, hy, txt, t0, t1, t, z, dy = 100) {
  if (t < t0 || t > t1) return; const u = clamp((t - t0) / 0.25), a = ss(0, 0.2, t - t0) * (1 - ss(t1 - 0.3, t1, t)), s = (0.95 + 0.15 * Math.min(z, 2)) * (0.7 + 0.3 * eob(u));
  g.save(); g.globalAlpha = a; g.font = '800 38px IN'; const w = g.measureText(txt).width + 60, h = 74, cx = clamp(hx, w * s / 2 + 30, 1050 - w * s / 2), cy = hy - dy * s;
  shadowText(g, true); g.shadowBlur = 18; g.fillStyle = '#f4f1ea';
  g.beginPath(); g.moveTo(hx - 10, cy + h * s / 2 - 4); g.lineTo(hx + 2, hy - 22); g.lineTo(hx + 14, cy + h * s / 2 - 4); g.fill();
  g.translate(cx, cy); g.scale(s, s); rr(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); shadowText(g, false); g.fillStyle = '#121014'; g.textAlign = 'center'; g.fillText(txt, 0, 13); g.restore();
}
function big(g, x, y, label, t0, t, z, gold, k = 1.45) { g.save(); g.translate(clamp(x, 300, 780), y); g.scale(k, k); tag(g, 0, 0, label, t0, t, z, gold); g.restore(); }
function ui(g, t, cam, hero) {
  const z = cam[2];
  block(g, t, 0.3, 3.4, [[['TRYING', WHITE]], [['EVERYTHING.', GOLD]]], 300, 96, 104);
  dayCounter(g, t, 3.5, 15.2, 'DAY ', 1, 90, 15.5);
  block(g, t, 17.3, 22.8, [[['FOCUS ON ', WHITE], ['ONE.', GOLD]]], 330, 96, 0);
  dayCounter(g, t, 23.0, 29.8, 'DAY ', 91, 180, 30.0);
  const [hx, hy] = tagPos(hero.J, cam);
  bubble(g, hx, hy - 40, "I CAN'T CARRY IT ALL.", 13.2, 15.4, t, z);
  bubble(g, hx, hy - 110, "I'LL PICK ONE.", 15.9, 17.3, t, z);
  if (shotAt(T.SHOTS, t).id === 'gain') T.GAINS.forEach(([t0, label], i) => big(g, hx, hy - 280 - i * 95, label, t0, t, z, true, 1.5));
  closing(g, t, 36.3, [[["YOU CAN'T MOVE", WHITE]], [['FORWARD CARRYING', WHITE]], [['EVERYTHING.', GOLD]]]);
}
