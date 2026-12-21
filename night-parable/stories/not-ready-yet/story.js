// "Not Ready Yet": one room at night. His chair and desk with a screen that faces the viewer (LAUNCH button), a pendant
// lamp over the desk, a wall clock on the right with a shelf of cash bundles under it. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  glow, dust, sparks, shadowText, block, tag, closing, textRow } from '../../lib/night.js';

const X0 = -700, X1 = 1900, F = T.FEET, PEND = [600, 1100], [SX, SY, SW, SH] = T.SCREEN, [CX, CY] = T.CLOCK, CR = 62;
const BW = 100, BH = 26, RED = '#ff5a5a';
export function init() { initPost(); }
const launched = t => t >= T.LAUNCH;
const flying = t => T.EATS.find(e => t >= e && t < e + 0.55);
const eatFlash = t => { for (const e of T.EATS) { const u = t - (e + 0.45); if (u >= 0 && u < 0.7) return 1 - u / 0.7; } return 0; };
const stackN = t => T.bundlesAt(t) - (flying(t) != null ? 1 : 0);
const slotY = k => T.SHELF_Y - BH * (k + 1);
const monthAt = t => (t < T.LAUNCH ? Math.max(1, T.EATS.filter(e => t >= e).length) : 6 + Math.floor(T.SALES.filter(s => t >= s).length / 3));

// ---------- props ----------
function bundle(g, x, y, s = 1, a = 0) {       // a cash bundle (x centre, y top)
  g.save(); g.translate(x, y + BH * s / 2); g.rotate(a); g.scale(s, s);
  g.fillStyle = '#5f4a22'; g.fillRect(-BW / 2, -BH / 2, BW, BH);
  g.fillStyle = '#c9a85e'; g.fillRect(-BW / 2 + 2, -BH / 2 + 2, BW - 4, BH - 5);
  g.fillStyle = 'rgba(255,245,200,0.35)'; g.fillRect(-BW / 2 + 2, -BH / 2 + 2, BW - 4, 2);
  g.fillStyle = '#7a3e2a'; g.fillRect(-9, -BH / 2, 18, BH);
  g.fillStyle = '#5f4a22'; g.font = '800 16px IT'; g.textAlign = 'center'; g.fillText('$', -30, 6); g.fillText('$', 30, 6);
  g.restore();
}
function clockFace(g, t) {
  const fl = eatFlash(t), on = launched(t);
  g.fillStyle = '#1a1412'; g.beginPath(); g.arc(CX, CY, CR + 9, 0, TAU); g.fill();
  g.fillStyle = fl > 0 ? rgba([lerp(0.94, 0.9, fl), lerp(0.9, 0.25, fl), lerp(0.83, 0.2, fl)]) : '#efe6d4'; g.beginPath(); g.arc(CX, CY, CR, 0, TAU); g.fill();
  g.fillStyle = '#2a2018'; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; g.fillRect(CX + Math.sin(a) * 50 - 3, CY - Math.cos(a) * 50 - 3, 6, 6); }
  // hands: the minute hand races through each month, the hour hand creeps; after the launch both slow to normal
  const m = on ? 0.3 + (t - T.LAUNCH) * 0.02 : t < 8.8 ? t * 0.03 : (t - 8.8) / 2.4, hr = on ? 2.4 : lerp(0.1, 2.4, ss(8.8, 20.6, t));
  const hand = (a, L, w) => { g.lineWidth = w; g.strokeStyle = '#1a1412'; g.lineCap = 'round'; g.beginPath(); g.moveTo(CX, CY); g.lineTo(CX + Math.sin(a) * L, CY - Math.cos(a) * L); g.stroke(); };
  hand(hr / 12 * TAU, 28, 6); hand(m * TAU, 46, 4);
  g.fillStyle = '#1a1412'; g.beginPath(); g.arc(CX, CY, 6, 0, TAU); g.fill();
}
function screen(g, t) {
  g.fillStyle = '#121216'; rr(g, SX - 8, SY - 8, SW + 16, SH + 16, 6); g.fill();
  g.fillRect(SX + SW / 2 - 7, SY + SH + 8, 14, 1370 - SY - SH - 12); g.fillRect(SX + SW / 2 - 30, 1364, 60, 6);
  if (!launched(t)) {
    g.fillStyle = '#1c2b4a'; g.fillRect(SX, SY, SW, SH);
    g.fillStyle = 'rgba(190,210,255,0.35)'; g.fillRect(SX + 12, SY + 12, 44, 30); g.fillRect(SX + 62, SY + 14, 74, 6); g.fillRect(SX + 62, SY + 26, 54, 6); g.fillRect(SX + 62, SY + 38, 64, 6);
    const press = T.HERO.segs.some(s => s.target && t >= s.t0 + 0.3 && t < s.t1) ? 1 : 0;
    g.fillStyle = press ? '#5fe08a' : '#2fb866'; rr(g, T.BUTTON[0] - 52, T.BUTTON[1] - 17, 104, 34, 9); g.fill();
    g.fillStyle = '#ffffff'; g.font = '800 19px IT'; g.textAlign = 'center'; g.fillText('LAUNCH', T.BUTTON[0], T.BUTTON[1] + 7);
  } else {
    const u = ss(T.LAUNCH, T.LAUNCH + 0.3, t), gr = g.createLinearGradient(0, SY, 0, SY + SH); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(1, '#e08a2e');
    g.fillStyle = gr; g.globalAlpha = u; g.fillRect(SX, SY, SW, SH); g.globalAlpha = 1;
    g.fillStyle = rgba([0.25, 0.12, 0.03], u); g.font = '800 40px IT'; g.textAlign = 'center'; g.fillText('LIVE', SX + SW / 2, SY + SH / 2 + 14);
  }
}
function world(g, t) {
  g.fillStyle = '#3f3a45'; g.fillRect(X0, -1200, X1 - X0, 2640);
  g.fillStyle = 'rgba(230,220,255,0.03)'; for (let x = X0; x < X1; x += 44) g.fillRect(x, 0, 14, F);
  g.fillStyle = '#231a16'; g.fillRect(X0, F, X1 - X0, 700); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(X0, F - 16, X1 - X0, 16);
  g.fillStyle = 'rgba(255,230,190,0.05)'; for (let y = F + 30; y < 2000; y += 60) g.fillRect(X0, y, X1 - X0, 3);
  // window on the left (night city)
  g.fillStyle = '#17110f'; g.fillRect(118, 1000, 210, 230); g.fillStyle = '#18204a'; g.fillRect(130, 1012, 186, 206);
  g.fillStyle = '#0f1430'; g.fillRect(130, 1140, 186, 78); g.fillRect(150, 1110, 40, 108); g.fillRect(230, 1090, 50, 128);
  g.fillStyle = 'rgba(255,200,120,0.6)'; for (const [x, y] of [[158, 1122], [172, 1150], [240, 1100], [262, 1130], [244, 1170]]) g.fillRect(x, y, 6, 8);
  g.fillStyle = '#17110f'; g.fillRect(220, 1012, 6, 206); g.fillRect(130, 1110, 186, 5); g.fillStyle = '#2b2522'; g.fillRect(106, 1238, 234, 12);
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(PEND[0], -400); g.lineTo(PEND[0], PEND[1] - 28); g.stroke();
  g.fillStyle = '#1b1816'; g.beginPath(); g.moveTo(PEND[0] - 34, PEND[1]); g.lineTo(PEND[0] + 34, PEND[1]); g.lineTo(PEND[0] + 13, PEND[1] - 28); g.lineTo(PEND[0] - 13, PEND[1] - 28); g.fill();
  // clock and the cash shelf under it
  clockFace(g, t);
  g.fillStyle = '#2b1d14'; g.fillRect(STACK_X0(), T.SHELF_Y, 150, 10); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(STACK_X0(), T.SHELF_Y + 10, 150, 6);
  g.fillStyle = '#2b1d14'; g.fillRect(STACK_X0() + 12, T.SHELF_Y + 10, 8, 26); g.fillRect(STACK_X0() + 130, T.SHELF_Y + 10, 8, 26);
  for (let k = 0; k < stackN(t); k++) {
    const add = T.SALES.filter((s, i) => i % 2 === 1).map(s => s + 0.55)[k - (T.bundlesAt(T.LAUNCH))];
    const u = launched(t) && add != null && k >= T.bundlesAt(T.LAUNCH) ? eob(clamp((t - add) / 0.3)) : 1;
    bundle(g, T.STACK_X + (hash(k) - 0.5) * 8, slotY(k), u);
  }
  // desk, chair, keyboard, screen
  g.fillStyle = '#3b2a1e'; g.fillRect(515, 1370, 300, 10); g.fillStyle = '#2a1c13'; g.fillRect(525, 1380, 9, 60); g.fillRect(796, 1380, 9, 60);
  const ch = T.CHAIR_X; g.fillStyle = '#2a1c13'; g.fillRect(ch - 40, 1394, 70, 8); g.fillRect(ch - 36, 1402, 6, 38); g.fillRect(ch + 20, 1402, 6, 38); g.fillRect(ch - 44, 1330, 7, 68);
  screen(g, t);
  g.fillStyle = '#1d1d22'; g.fillRect(712, 1362, 70, 8); g.fillStyle = '#2b2b33'; g.fillRect(714, 1362, 66, 2);
  // a coffee mug for scale
  g.fillStyle = '#d8d0c4'; g.fillRect(745, 1336, 22, 26); g.strokeStyle = '#d8d0c4'; g.lineWidth = 4; g.beginPath(); g.arc(769, 1349, 7, -1.2, 1.2); g.stroke();
}
const STACK_X0 = () => T.STACK_X - 75;

// a bundle flying into the clock (eaten) or a coin flying from the screen to the stack (a sale)
function movers(g, t) {
  const e = flying(t);
  if (e != null) { const v = eio(clamp((t - e) / 0.5)), k = T.bundlesAt(e) - 1, y0 = slotY(k);
    bundle(g, lerp(T.STACK_X, CX, v), lerp(y0, CY - BH / 2, v) - 60 * Math.sin(Math.PI * v), 1 - 0.85 * v, v * 3); }
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], fl = eatFlash(t), n = T.bundlesAt(t), on = launched(t);
  pts.push({ x: PEND[0], y: PEND[1] + 20, r: 600, c: [1, 0.78, 0.52], I: 0.62 });
  pts.push({ x: SX + SW / 2, y: SY + SH / 2, r: 300, c: on ? [1, 0.75, 0.4] : [0.45, 0.62, 1], I: on ? 0.75 : 0.5 });
  pts.push({ x: T.STACK_X, y: T.SHELF_Y - 60, r: 120 + 40 * n, c: [1, 0.78, 0.4], I: 0.2 + 0.07 * n });
  pts.push({ x: CX, y: CY, r: 260, c: [1, 0.3, 0.22], I: 0.7 * fl });
  if (!on) pts.push({ x: CX, y: CY, r: 200, c: [0.9, 0.85, 0.8], I: 0.12 });
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), on = launched(t), z = cam[2];
  frame(g, t, T.FPS, {
    cam, L, amb: [0.3, 0.28, 0.36],
    world: g2 => world(g2, t),
    items: [{ y: 1, d: g2 => { figure(g2, st, L, { cap: true, noShadow: st.s.act !== 'stand' && st.s.act !== 'admire' && st.s.act !== 'proud' }); movers(g2, t); } }],
    emissive: g2 => {
      glow(g2, PEND[0], PEND[1] + 4, 70, [1, 0.85, 0.6], 0.6);
      glow(g2, SX + SW / 2, SY + SH / 2, 120, on ? [1, 0.78, 0.4] : [0.45, 0.65, 1], on ? 0.5 : 0.25);
      if (!on) glow(g2, T.BUTTON[0], T.BUTTON[1], 50, [0.4, 1, 0.6], 0.25);
      const n = stackN(t); glow(g2, T.STACK_X, T.SHELF_Y - n * BH / 2, 60 + 14 * n, [1, 0.78, 0.4], 0.12 + 0.05 * n);
      const fl = eatFlash(t); if (fl > 0) glow(g2, CX, CY, 140, [1, 0.3, 0.2], 0.55 * fl);
      for (const e of T.EATS) sparks(g2, CX, CY, e + 0.48, t, [1, 0.35, 0.25], 14, 0.7);
      if (on) { glow(g2, CX, CY, 110, [1, 0.8, 0.45], 0.12 * ss(T.LAUNCH, T.LAUNCH + 1, t)); sparks(g2, T.BUTTON[0], T.BUTTON[1], T.LAUNCH, t, [1, 0.85, 0.45], 18, 0.8); }
      for (const s of T.SALES) { const v = (t - s) / 0.55; if (v < 0 || v > 1) continue; const n2 = T.bundlesAt(s);
        const x = lerp(SX + SW / 2, T.STACK_X, eio(v)), y = lerp(SY + 20, slotY(n2) + 6, eio(v)) - 120 * Math.sin(Math.PI * v);
        glow(g2, x, y, 34, [1, 0.8, 0.4], 0.8); g2.fillStyle = '#ffd27a'; g2.beginPath(); g2.arc(x, y, 8, 0, TAU); g2.fill(); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, z),
  });
}

// ---------- text ----------
function float(g, cam, x, y, txt, col, t0, t, dur = 1.0, size = 44) {
  const u = (t - t0) / dur; if (u < 0 || u > 1) return; const [sx, sy] = toScreen(cam, x, y);
  g.save(); g.translate(clamp(sx, 200, 880), sy - 20 - 70 * eio(u)); const sc = 0.7 + 0.3 * eob(clamp(u * 4)); g.scale(sc, sc); g.globalAlpha = 1 - ss(0.7, 1, u);
  shadowText(g, true); textRow(g, [[txt, col]], 0, 0, size); g.restore();
}
function counter(g, t, t0, tEnd, n) {
  if (t < t0 || t > tEnd) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(tEnd - 0.25, tEnd, t));
  g.save(); g.globalAlpha = a; g.translate(540, 330); shadowText(g, true); textRow(g, [['MONTH ', WHITE], [String(n), GOLD]], 0, 0, 104); g.restore();
}
function ui(g, t, cam, z) {
  const id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.6), money = n => '$' + n.toLocaleString('en-US');
  block(g, t, 0.3, 4.4, [[['HIS SHOP IS', WHITE]], [['ALMOST ', WHITE], ['READY.', GOLD]]], 300, 96, 106);
  block(g, t, 6.5, 8.7, [[['NOT READY ', WHITE], ['YET.', GOLD]]], 330, 96, 0);
  counter(g, t, 9.0, 20.5, monthAt(t));
  block(g, t, 20.8, 24.3, [[['5 MONTHS.', WHITE]], [['$5,000', GOLD], [' GONE.', WHITE]]], 300, 96, 106);
  block(g, t, 24.6, 26.8, [[['HE HITS', WHITE]], [['LAUNCH.', GOLD]]], 300, 96, 106);
  block(g, t, 27.2, 32.8, [[['THE CLOCK', WHITE]], [['STOPS ', WHITE], ['EATING.', GOLD]]], 300, 96, 106);
  for (const e of T.EATS) float(g, cam, CX + 40, CY - 70, '-$1,000', RED, e + 0.5, t);
  if (id === 'after') for (const s of T.SALES) float(g, cam, SX + SW / 2, SY - 20, '+$500', GOLD, s, t, 0.6, 40);
  if (id === 'start' || id === 'months' || id === 'after' || id === 'last') {
    const [x, y] = toScreen(cam, T.STACK_X, T.SHELF_Y + 70), last = id === 'last';
    tag(g, clamp(x, 170, 910), y, 'SAVINGS ' + money(T.savingsAt(t) - (flying(t) != null ? 0 : 0)), id === 'start' ? 1.4 : id === 'last' ? 20.8 : 0, t, last ? 1.7 : zt, T.savingsAt(t) > 1000 || launched(t));
  }
  if (id === 'start' || id === 'months') {
    const [x, y] = toScreen(cam, SX + SW / 2, SY - 46), v = T.versionAt(t), t0 = v > 1 ? T.VERSIONS[v - 2] : 2.4;
    tag(g, clamp(x, 170, 910), y, 'VERSION ' + v, id === 'start' ? 2.4 : t0, t, zt);
  }
  closing(g, t, 33.4, [[['WAITING', WHITE]], [['IS NOT ', WHITE], ['FREE.', GOLD]]], 310, 92, 106);
}
