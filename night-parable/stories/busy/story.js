// "Busy": a hamster wheel and a growing brick shop on one night street. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, POSE, blendPose, joints, STEP, rr, camAt, shotAt, charAt, figure,
  initPost, frame, toScreen, makeBricks, makeSkyline, sky, upperWindow, ground, lampPole, glow, bulbE, bulbGlass, lampE, neon, reflection, dust,
  sparks, shadowText, block, tag, tagPos, dayCounter, closing } from '../../lib/night.js';

const BULB_X = [300, 690];   // bare bulbs hanging over the wheel and the building site
const X0 = -500, X1 = 1600, LAMP = 520, W = T.WHEEL, S = T.SHOP;
const BACKWIN = [{ x: -260, y: 860, w: 110, h: 150, lit: 0 }, { x: 60, y: 880, w: 110, h: 150, lit: 0.6 }, { x: 1150, y: 860, w: 110, h: 150, lit: 0 }, { x: 1380, y: 880, w: 110, h: 150, lit: 0.7 }];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: X1 - X0, top: 760, h: 220, s: 10, l: 16 }], { y0: 740, S: 1.5, seed: 77 });
  SKY = makeSkyline(2400, 15);
}
const lit = t => ss(T.LIGHTS_AT, T.LIGHTS_AT + 0.3, t);
const neonLv = t => { if (t < T.NEON_AT) return 0; const u = t - T.NEON_AT; return u < 0.35 ? (hash(Math.floor(t * 40)) > 0.45 ? 1 : 0.1) : 0.92 + 0.08 * Math.sin(t * 13); };

// runner in the wheel: pose from the distance run (in place), tired slump after the wheel stops
function runner(t) {
  const v = T.speed(t), d = T.distAt(t), ph = Math.PI * d / (STEP * T.RUN_H), n = clamp(v / 560);
  let p = v > 1 ? { ...POSE.walk(0, {}, t, ph), lean: 7 + 12 * n } : POSE.stand(0, { x0: 1 }, t);
  if (t < 1.1) p = blendPose(POSE.stand(0, { x0: 1 }, t), p, ss(0.8, 1.1, t));
  if (t > T.TIRED[0] + 2) p = blendPose(p, POSE.slump(0, {}, t), ss(T.TIRED[1] - 1, T.TIRED[1] + 0.4, t));
  if (t >= 31.5) p = { ...p, head: lerp(p.head, -4, ss(31.6, 32.2, t)), lean: lerp(p.lean, 4, ss(31.6, 32.2, t)) };
  return { J: joints(W.x, T.RUN_FEET, T.RUN_H, 1, p) };
}

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1180, 190]);
  g.drawImage(SKY, cam[0] - 1200 - (cam[0] - 600) * 0.3, 360 + (cam[1] - 1100) * 0.15, 2400, 440);
  g.drawImage(BR, X0, 740, X1 - X0, 640);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  ground(g, X0, X1);
  shop(g, t);
  for (const bx of BULB_X) { g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, 740); g.lineTo(bx, 990); g.stroke(); bulbGlass(g, bx, 1000, 1.3); }
}
function wheel(g, t) {
  const th = T.distAt(t) / W.R;
  g.strokeStyle = '#17171b'; g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(W.x, W.y); g.lineTo(W.x - 95, T.GROUND); g.moveTo(W.x, W.y); g.lineTo(W.x + 95, T.GROUND); g.stroke();
  g.save(); g.translate(W.x, W.y); g.rotate(th);
  g.strokeStyle = '#55555f'; g.lineWidth = 4; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * W.R, Math.sin(a) * W.R); g.stroke(); }
  g.strokeStyle = '#7a7a88'; g.lineWidth = 3; for (let k = 0; k < 36; k++) { const a = k * TAU / 36; g.beginPath(); g.moveTo(Math.cos(a) * (W.R - 9), Math.sin(a) * (W.R - 9)); g.lineTo(Math.cos(a) * (W.R + 5), Math.sin(a) * (W.R + 5)); g.stroke(); }
  g.restore();
  g.strokeStyle = '#6c6c7a'; g.lineWidth = 11; g.beginPath(); g.arc(W.x, W.y, W.R, 0, TAU); g.stroke();
  g.fillStyle = '#6c6c7a'; g.beginPath(); g.arc(W.x, W.y, 12, 0, TAU); g.fill();
}
export function brick(g, x, y, w, h, seed) {          // one brick: mortar edge, varied clay colour, top light, bottom shade, speckles
  const hu = 10 + hash(seed) * 12, sa = 42 + hash(seed + 1) * 14, li = 34 + hash(seed + 2) * 12;
  g.fillStyle = `hsl(${hu},${sa}%,${li}%)`; g.fillRect(x, y, w, h);
  g.fillStyle = `hsl(${hu},${sa}%,${li + 12}%)`; g.fillRect(x, y, w, 1.6);
  g.fillStyle = `hsl(${hu},${sa}%,${li - 12}%)`; g.fillRect(x, y + h - 1.8, w, 1.8); g.fillRect(x + w - 1.4, y, 1.4, h);
  g.fillStyle = 'rgba(0,0,0,0.18)'; for (let k = 0; k < 4; k++) g.fillRect(x + 2 + hash(seed + 3 + k) * (w - 5), y + 2 + hash(seed + 9 + k) * (h - 5), 1.4, 1.4);
}
function shop(g, t) {
  const gl = lit(t), n = T.placedAt(t);
  if (t >= T.ROOF_AT) for (const r of [S.door, S.win]) { const gr = g.createLinearGradient(0, r[1], 0, r[1] + r[3]); gr.addColorStop(0, '#ffe0a8'); gr.addColorStop(1, '#e0913f'); g.fillStyle = gr; g.fillRect(...r); g.fillStyle = `rgba(10,8,8,${0.92 * (1 - gl)})`; g.fillRect(...r); }
  g.save(); g.beginPath(); g.rect(S.x0, S.top - 2, S.x1 - S.x0, T.GROUND - S.top + 2); g.rect(...S.door); g.rect(...S.win); g.clip('evenodd');
  for (let i = 0; i < n; i++) { const b = T.SLOTS[i]; g.fillStyle = '#6e655c'; g.fillRect(b.x, b.y, T.BW, T.BH); brick(g, b.x + 1, b.y + 1, T.BW - 2, T.BH - 2, i * 7.3); }   // mortar + brick
  g.restore();
  // pallet of bricks at the builder's feet, shrinking as the wall grows
  const pile = Math.ceil(15 * (1 - n / T.SLOTS.length)); g.fillStyle = '#3a2c20'; g.fillRect(T.PILE_X - 52, T.GROUND - 6, 74, 6);
  for (let k = 0; k < pile; k++) { const r = Math.floor(k / 3), c = k % 3; brick(g, T.PILE_X - 50 + c * 24 + (r % 2) * 5, T.GROUND - 6 - (r + 1) * 9, 22, 8, 900 + k); }
  if (t >= T.ROOF_AT) {
    const u = eob(clamp((t - T.ROOF_AT) / 0.4));
    g.fillStyle = '#2a201b'; g.fillRect(S.x0 - 20, S.top - 22 * u, S.x1 - S.x0 + 40, 22 * u);
    g.strokeStyle = '#120e0c'; g.lineWidth = 5; g.strokeRect(...S.door); g.strokeRect(...S.win);
  }
  if (t >= T.SIGN_AT) { const u = eob(clamp((t - T.SIGN_AT) / 0.35)); g.fillStyle = '#1a1416'; g.fillRect(780, S.top - 22 - 80 * u, 110, 60); }
}
// brick in the builder's hand while carrying it or setting it down
function held(g, b, t) {
  if (!b || t >= T.ROOF_AT) return; const s = b.s;
  if ((s.act === 'walk' && s.carry) || (s.act === 'give' && t < s.brick.t)) { const [hx, hy] = b.J.hF; brick(g, hx - 13, hy - 6, 26, 10, 555); }
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], gl = lit(t);
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 760, c: [0.55, 0.55, 0.62], I: 1 });
  pts.push({ x: LAMP, y: 1056, r: 600, c: [1, 0.8, 0.56], I: 0.62 });
  for (const bx of BULB_X) pts.push({ x: bx, y: 1000, r: 520, c: [1, 0.82, 0.6], I: 0.6 });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.18 });
  if (gl > 0) { pts.push({ x: 860, y: 1350, r: 620, c: [1, 0.76, 0.44], I: 0.7 * gl }, { x: 835, y: 1110, r: 360, c: [1, 0.5, 0.35], I: 0.45 * neonLv(t) }); }
  for (const [t0] of T.NOTES) { const u = t - t0; if (u >= 0 && u < 1.4) pts.push({ x: W.x, y: W.y - 120, r: 300, c: [0.55, 0.72, 1], I: 0.3 * (1 - u / 1.4) }); }
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), z = cam[2], L = lights(t), run = runner(t), b = charAt(T.BUILDER, t);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.27, 0.28, 0.42],
    world: g2 => world(g2, t, cam),
    items: [
      { y: 1, d: g2 => { wheel(g2, t); figure(g2, run, L, { noShadow: true }); } },
      { y: 2, d: g2 => { if (b) { figure(g2, b, L); held(g2, b, t); } } },
      { y: 3, d: g2 => lampPole(g2, LAMP) },
    ],
    emissive: g2 => {
      lampE(g2, LAMP, 1); for (const bx of BULB_X) bulbE(g2, bx, 1000, 1, 1.3);
      const v = T.speed(t); if (v > 60) { g2.strokeStyle = rgba([0.7, 0.8, 1], 0.12 * clamp(v / 560)); g2.lineWidth = 6; g2.beginPath(); g2.arc(W.x, W.y, W.R, 0, TAU); g2.stroke(); }
      const gl = lit(t); if (gl > 0) { for (const r of [S.door, S.win]) glow(g2, r[0] + r[2] / 2, r[1] + r[3] / 2, 160, [1, 0.75, 0.4], 0.45 * gl); reflection(g2, 860, gl, [1, 0.75, 0.45], 120, t); }
      if (t >= T.SIGN_AT) neon(g2, 'OPEN', 835, T.SHOP.top - 22 - 80 * eob(clamp((t - T.SIGN_AT) / 0.35)) + 30, 40, [1, 0.35, 0.3], neonLv(t), z);
      for (const s of T.BUILDER.segs) if (s.hits) for (const h of s.hits) sparks(g2, s.x0 + 40, s.t0 > 25 ? S.top - 60 : S.top + 40, h, t, [1, 0.78, 0.4], 8, 0.45);
      reflection(g2, LAMP, 1, [1, 0.8, 0.55], 26, t);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, run, b),
  });
}

// ---------- text ----------
function note(g, x, y, txt, t0, t, z) {          // phone-style notification bubble that pops, rises and fades
  const u = (t - t0) / 1.4; if (u < 0 || u > 1) return; const s = (0.7 + 0.18 * Math.min(z, 2.2)) * (0.6 + 0.4 * eob(clamp(u * 5)));
  g.save(); g.translate(x, y - 50 * u); g.scale(s, s); g.globalAlpha = 1 - ss(0.7, 1, u); g.font = '700 26px IN'; g.letterSpacing = '1px';
  const w = g.measureText(txt).width + 58; shadowText(g, true); g.shadowBlur = 14; g.fillStyle = '#f4f1ea'; rr(g, -w / 2, -24, w, 48, 14); g.fill(); shadowText(g, false);
  g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(-w / 2 + 22, 0, 8, 0, TAU); g.fill(); g.fillStyle = '#121014'; g.textAlign = 'left'; g.fillText(txt, -w / 2 + 38, 9); g.restore();
}
function ui(g, t, cam, run, b) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id;
  block(g, t, 0.3, 2.9, [[['SAME ', WHITE], ['24 HOURS.', GOLD]]], 330, 96, 0);
  if (id === 'open') { let [x, y] = tagPos(run.J, cam); tag(g, x, y, 'BUSY', 1.3, t, z); if (b) { [x, y] = tagPos(b.J, cam); tag(g, x, y, 'FOCUSED', 1.5, t, z, true); } }
  block(g, t, 3.05, 11.9, [[['DAY ', WHITE], ['1', GOLD]]], 330, 104, 0);
  dayCounter(g, t, 12.05, 19.4, 'MONTH ', 1, 12, 19.9);
  block(g, t, 20.05, 25.9, [[['1 YEAR ', WHITE], ['LATER', GOLD]]], 330, 96, 0);
  T.NOTES.forEach(([t0, txt], i) => { const a = (i * 2.4) % TAU, [x, y] = toScreen(cam, W.x + Math.cos(a) * 190, W.y - 150 + Math.sin(a) * 90); note(g, x, y, txt, t0, t, z); });
  if (id === 'tired' && t > 23.8) { const [x, y] = tagPos(run.J, cam); tag(g, x, y, '0 STEPS FORWARD', 23.9, t, z); }
  closing(g, t, 38.3, [[['MOVING ISN\'T', WHITE]], [['THE SAME AS', WHITE]], [['MOVING FORWARD.', GOLD]]]);
}
