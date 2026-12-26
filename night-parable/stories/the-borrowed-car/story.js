// "The Borrowed Car": one night street. The neighbour's door, his blue car on the street, a lamp each side, a shop front
// on the right that lights up a year later. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eio, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeBricks, makeSkyline, sky, upperWindow, glass, ground, lampPole, glow, lampE, neon, reflection, dust, sparks, shadowText, block, tag, tagPos, closing, textRow } from '../../lib/night.js';

const X0 = -900, X1 = 2300;
const BACKWIN = [{ x: 330, y: 880, w: 110, h: 140, lit: 1 }, { x: 560, y: 880, w: 100, h: 140, lit: 0 }, { x: -200, y: 880, w: 110, h: 150, lit: 1 },
  { x: 1100, y: 860, w: 110, h: 140, lit: 0 }, { x: 1330, y: 860, w: 110, h: 140, lit: 1 }, { x: 1700, y: 880, w: 110, h: 140, lit: 1 }];
let BR, SKY;
export function init() {
  initPost();
  BR = makeBricks(X1 - X0, [{ x0: 0, x1: 1860, top: 790, h: 14, s: 30, l: 20 }, { x0: 1870, x1: 2420, top: 760, h: 24, s: 22, l: 18 }, { x0: 2430, x1: X1 - X0, top: 800, h: 18, s: 26, l: 19 }], { y0: 700, S: 1.5, seed: 83 });
  SKY = makeSkyline(3000, 41);
}
const shopLv = t => (t < T.SHOP_ON ? 0 : t < T.SHOP_ON + 0.5 ? (Math.sin((t - T.SHOP_ON) * 50) > 0 ? 1 : 0.2) : 1);
const doorLv = t => ss(T.DOOR_OPEN, T.DOOR_OPEN + 0.6, t);
const headLv = (t, k) => (k === 1 && T.damaged(t) ? 0 : 1);

// ---------- props ----------
function door(g, x) {
  g.fillStyle = '#17110f'; g.fillRect(x - 58, 1150, 116, 214);
  g.fillStyle = '#4a2c1c'; g.fillRect(x - 48, 1160, 96, 204);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 36, 1176, 72, 76); g.fillRect(x - 36, 1268, 72, 84);
  g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(x + 34, 1268, 5, 0, TAU); g.fill();
  g.fillStyle = '#1a1614'; g.fillRect(x - 8, 1126, 16, 14);
}
function shop(g, t) {
  const { x0, x1, door: dx, win } = T.SHOP, on = shopLv(t);
  g.fillStyle = '#1c1512'; g.fillRect(x0, 1000, x1 - x0, 364);
  g.fillStyle = '#2a201b'; g.fillRect(x0 - 10, 990, x1 - x0 + 20, 16); g.fillRect(x0 - 10, 1080, x1 - x0 + 20, 10);
  // window
  const [w0, w1] = win;
  if (on > 0) { const gr = g.createLinearGradient(0, 1110, 0, 1340); gr.addColorStop(0, '#f6c98a'); gr.addColorStop(1, '#c47a40'); g.fillStyle = gr; g.fillRect(w0, 1110, w1 - w0, 230);
    // shelves with goods
    for (let r = 0; r < 3; r++) { g.fillStyle = '#5a3a22'; g.fillRect(w0 + 14, 1170 + r * 56, w1 - w0 - 28, 6);
      for (let k = 0; k < 7; k++) { g.fillStyle = ['#8a3b2e', '#2e5f8a', '#c9a35a', '#4a7a3a'][(k + r) % 4]; g.fillRect(w0 + 24 + k * 33, 1170 + r * 56 - 26 + (k % 2) * 6, 22, 26 - (k % 2) * 6); } }
  } else { g.fillStyle = '#26242a'; g.fillRect(w0, 1110, w1 - w0, 230); g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 1118; y < 1340; y += 12) g.fillRect(w0, y, w1 - w0, 3); }
  glass(g, w0, 1110, w1 - w0, 230);
  // door
  g.fillStyle = '#17110f'; g.fillRect(dx - 52, 1140, 104, 224);
  const o = doorLv(t);
  if (o > 0) { const gr = g.createLinearGradient(0, 1150, 0, 1364); gr.addColorStop(0, '#ffd99a'); gr.addColorStop(1, '#e0954a'); g.fillStyle = gr; g.fillRect(dx - 44, 1150, 88, 214); }
  g.fillStyle = '#3a2a20'; g.fillRect(dx - 44, 1150, 88 * (1 - 0.8 * o), 214);
  g.fillStyle = on > 0 ? 'rgba(255,210,150,0.5)' : 'rgba(0,0,0,0.3)'; g.fillRect(dx - 32, 1166, 64 * (1 - 0.8 * o), 80);
  // sign board
  g.fillStyle = '#120e0c'; g.fillRect(x0 + 40, 1012, x1 - x0 - 80, 60);
}
function car(g, t) {
  const x = T.carX(t), yb = T.STREET_Y + 6, bad = T.damaged(t), wash = T.washed(t);
  if (x < -800) return;
  const body = bad ? '#3c4a5e' : '#3d6fb0';
  const back = t >= T.TRIPS[1][2] && t < T.TRIPS[1][3] ? Math.sin(t * 40) * 0.02 : 0;           // wobbles in
  g.save(); g.translate(x, yb); g.rotate(back);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(0, 2, 170, 12, 0, 0, TAU); g.fill();
  g.fillStyle = body; g.beginPath(); g.moveTo(-95, -72); g.lineTo(-60, -122); g.lineTo(55, -122); g.lineTo(100, -72); g.closePath(); g.fill();
  g.fillStyle = '#1c2436'; g.beginPath(); g.moveTo(-80, -76); g.lineTo(-54, -114); g.lineTo(-6, -114); g.lineTo(-6, -76); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(4, -76); g.lineTo(4, -114); g.lineTo(50, -114); g.lineTo(84, -76); g.closePath(); g.fill();
  g.fillStyle = `rgba(255,255,255,${bad ? 0.04 : 0.15})`; g.beginPath(); g.moveTo(-70, -80); g.lineTo(-50, -110); g.lineTo(-36, -110); g.lineTo(-56, -80); g.fill();
  g.fillStyle = body; rr(g, -160, -78, 320, 56, 18); g.fill();
  g.fillStyle = `rgba(255,255,255,${bad ? 0.05 : wash ? 0.45 : 0.3})`; g.fillRect(-150, -70, 300, 4);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-160, -38, 320, 16);
  g.fillStyle = '#c9c4bc'; g.fillRect(-162, -32, 18, 8); if (!bad) g.fillRect(146, -32, 16, 8);
  g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -76); g.lineTo(-2, -26); g.stroke();
  if (bad) {
    // crushed front corner, scratches, mud, cracked window
    g.fillStyle = '#0c0c10'; g.beginPath(); g.moveTo(162, -80); g.lineTo(118, -70); g.lineTo(134, -52); g.lineTo(112, -40); g.lineTo(140, -26); g.lineTo(164, -20); g.closePath(); g.fill();
    g.strokeStyle = '#1a2230'; g.lineWidth = 3; g.beginPath(); g.moveTo(116, -70); g.lineTo(134, -52); g.lineTo(112, -40); g.stroke();
    g.fillStyle = '#9aa0a8'; g.save(); g.translate(150, -28); g.rotate(0.5); g.fillRect(-10, -3, 22, 7); g.restore();   // bumper hanging
    g.strokeStyle = 'rgba(220,225,235,0.55)'; g.lineWidth = 1.6;
    for (const [sx, sy, ex, ey] of [[-120, -62, -40, -50], [-100, -56, -20, -46], [20, -64, 80, -58], [30, -56, 96, -46]]) { g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); }
    g.fillStyle = 'rgba(92,62,36,0.85)'; for (const [rx, ry, rw] of [[-130, -40, 34], [-60, -32, 40], [40, -36, 36], [100, -30, 24], [-150, -60, 14]]) { g.beginPath(); g.ellipse(rx, ry, rw, rw * 0.35, 0.1, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(220,230,255,0.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(30, -110); g.lineTo(18, -96); g.lineTo(34, -88); g.lineTo(22, -78); g.moveTo(18, -96); g.lineTo(6, -92); g.stroke();
  }
  g.fillStyle = bad ? '#2a2a2a' : '#f4ecd0'; g.fillRect(150, -66, 10, 12);
  g.fillStyle = '#a3262c'; g.fillRect(-160, -66, 8, 12);
  for (const wx of [-100, 100]) { g.fillStyle = '#0d0d10'; g.beginPath(); g.arc(wx, -20, 28, 0, TAU); g.fill();
    g.fillStyle = bad ? '#55565c' : '#b4b4ba'; g.beginPath(); g.arc(wx, -20, 12, 0, TAU); g.fill(); }
  g.restore();
}
function smoke(g, t) {
  if (!T.damaged(t) || t > 20) return; const x = T.carX(t) + 130, y = T.STREET_Y - 80;
  for (let k = 0; k < 7; k++) { const u = ((t - T.TRIPS[1][2]) * 0.4 + k / 7) % 1, a = (1 - u) * 0.4;
    g.fillStyle = `rgba(130,130,140,${a})`; g.beginPath(); g.arc(x + Math.sin(k * 2.1 + u * 3) * 14 + u * 20, y - u * 180, 10 + u * 30, 0, TAU); g.fill(); }
}
// a car key (or the big shop key ring when big)
function key(g, x, y, s, big) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(0.5);
  g.strokeStyle = big ? '#ffd27a' : '#e8c060'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, -8, 5, 0, TAU); g.stroke();
  g.fillStyle = big ? '#ffd27a' : '#e8c060'; g.fillRect(-1.6, -3, 3.2, 14); g.fillRect(1.6, 6, 3.5, 2.2); g.fillRect(1.6, 9, 2.5, 2);
  if (big) { g.save(); g.rotate(-0.9); g.fillRect(-1.6, -3, 3.2, 14); g.fillRect(1.6, 6, 3.5, 2.2); g.restore(); }
  else { g.fillStyle = '#222'; rr(g, -4, -20, 8, 8, 2); g.fill(); }
  g.restore();
}
// where the key is at time t (world coordinates), or null
function keyAt(t, so, sa, sb) {
  const h = s => (s ? s.J.hF : null), mix = (p, q, u) => (p && q ? [lerp(p[0], q[0], u), lerp(p[1], q[1], u) - 30 * Math.sin(Math.PI * u)] : p || q);
  const pass = (k, from, to) => mix(h(from), h(to), eio(clamp((t - (k - 0.2)) / 0.3)));
  if (t >= 4.4 && t < 5.9) return pass(T.KEY_A, so, sa);
  if (t >= 8.7 && t < 12.0) return pass(T.KEY_A_BACK, sa, so);
  if (t >= 12.0 && t < 13.8) return pass(T.KEY_B, so, sb);
  if (t >= 16.4 && t < T.TOSS) return h(sb);
  if (t >= T.TOSS && t < T.PICK) { const p = [655, T.FEET - 4], u = clamp((t - T.TOSS) / 0.4); if (u >= 1 || !sb) return p;
    const q = h(sb); return [lerp(q[0], p[0], u), lerp(q[1], p[1], u) - 50 * Math.sin(Math.PI * u)]; }
  if (t >= T.PICK && t < 20) return h(so);
  return null;
}
function bigKeyAt(t, so, sa) {
  if (t < 21 || t >= 28.4) return null; const u = eio(clamp((t - (T.KEYS_GIVE - 0.1)) / 0.35));
  const p = so ? so.J.hF : null, q = sa ? sa.J.hF : null; if (u <= 0) return p; if (u >= 1) return q; return p && q ? [lerp(p[0], q[0], u), lerp(p[1], q[1], u) - 30 * Math.sin(Math.PI * u)] : q;
}

// ---------- set ----------
function world(g, t, cam) {
  sky(g, X0, X1, [1600, 230]);
  g.drawImage(SKY, cam[0] - 1500 - (cam[0] - 700) * 0.3, 360 + (cam[1] - 1100) * 0.15, 3000, 440);
  g.drawImage(BR, X0, 700, X1 - X0, 680);
  for (const w of BACKWIN) upperWindow(g, w, w.lit);
  door(g, T.DOOR); shop(g, t);
  ground(g, X0, X1);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], rects = [], s = shopLv(t), o = doorLv(t), cx = T.carX(t);
  rects.push({ x0: X0, y0: -1400, x1: X1, y1: 720, c: [0.55, 0.55, 0.62], I: 1 });
  for (const x of T.LAMPS) pts.push({ x, y: 1056, r: 520, c: [1, 0.8, 0.56], I: 0.48 });
  for (const w of BACKWIN) if (w.lit) rects.push({ x0: w.x - 20, y0: w.y - 20, x1: w.x + w.w + 20, y1: w.y + w.h + 40, c: [1, 0.8, 0.55], I: 0.16 });
  pts.push({ x: T.DOOR, y: 1150, r: 260, c: [1, 0.8, 0.55], I: 0.4 });
  if (s > 0) pts.push({ x: 1170, y: 1230, r: 520, c: [1, 0.76, 0.45], I: 0.55 * s });
  if (o > 0) pts.push({ x: T.SHOP.door, y: 1300, r: 420, c: [1, 0.8, 0.45], I: 0.6 * o });
  if (cx > -800) { pts.push({ x: cx, y: T.STREET_Y - 60, r: 280, c: [1, 0.85, 0.75], I: T.damaged(t) ? 0.12 : 0.25 });
    if (headLv(t, 1)) pts.push({ x: cx + 260, y: T.STREET_Y - 40, r: 300, c: [1, 0.95, 0.85], I: 0.3 }); }
  return { pts, rects };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), so = charAt(T.OWNER, t), sa = charAt(T.A, t), sb = charAt(T.B, t), L = lights(t);
  const k = keyAt(t, so, sa, sb), bk = bigKeyAt(t, so, sa);
  frame(g, t, T.FPS, {
    cam, L, amb: [0.3, 0.3, 0.42],
    world: g2 => world(g2, t, cam),
    items: [{ y: 1.3, d: g2 => { for (const x of T.LAMPS) lampPole(g2, x); } },
      ...[[so, false], [sa, true], [sb, false]].map(([s, cap]) => ({ y: s ? s.J.y / 1000 : 1, d: g2 => { if (s) figure(g2, s, L, { cap }); } })),
      { y: 1.6, d: g2 => { car(g2, t); smoke(g2, t); } },
      { y: 2, d: g2 => { if (k) key(g2, k[0], k[1], 1.2, false); if (bk) key(g2, bk[0], bk[1], 2.0, true); } }],
    emissive: g2 => {
      for (const x of T.LAMPS) { lampE(g2, x, 1); reflection(g2, x, 1, [1, 0.8, 0.55], 30, t, 1620); }
      glow(g2, T.DOOR, 1142, 40, [1, 0.85, 0.6], 0.7);
      const s = shopLv(t);
      if (s > 0) { neon(g2, 'SHOP', 1265, 1043, 44, [1, 0.72, 0.3], s, cam[2]); neon(g2, 'OPEN', T.SHOP.door, 1206, 20, [1, 0.35, 0.3], s, cam[2]);
        reflection(g2, 1170, s, [1, 0.72, 0.4], 120, t, 1510); }
      const o = doorLv(t); if (o > 0) { glow(g2, T.SHOP.door, 1260, 200, [1, 0.8, 0.45], 0.4 * o);
        const gr = g2.createLinearGradient(0, 1364, 0, 1500); gr.addColorStop(0, `rgba(255,200,120,${0.3 * o})`); gr.addColorStop(1, 'rgba(255,200,120,0)');
        g2.fillStyle = gr; g2.beginPath(); g2.moveTo(T.SHOP.door - 44, 1364); g2.lineTo(T.SHOP.door + 44, 1364); g2.lineTo(T.SHOP.door + 130, 1500); g2.lineTo(T.SHOP.door - 130, 1500); g2.fill(); }
      const cx = T.carX(t);
      if (cx > -800 && headLv(t, 1)) { glow(g2, cx + 158, T.STREET_Y - 54, 40, [1, 0.95, 0.8], 0.8);
        const cone = g2.createLinearGradient(cx + 160, 0, cx + 460, 0); cone.addColorStop(0, 'rgba(255,240,210,0.2)'); cone.addColorStop(1, 'rgba(255,240,210,0)');
        g2.fillStyle = cone; g2.beginPath(); g2.moveTo(cx + 160, T.STREET_Y - 62); g2.lineTo(cx + 460, T.STREET_Y - 110); g2.lineTo(cx + 460, T.STREET_Y + 10); g2.lineTo(cx + 160, T.STREET_Y - 48); g2.fill(); }
      if (cx > -800 && T.washed(t)) for (let i = 0; i < 6; i++) { const p = (t * 0.7 + i / 6) % 1, x = cx - 150 + hash(i) * 300, y = T.STREET_Y - 30 - hash(i + 3) * 100;
        const a = Math.sin(Math.PI * p); glow(g2, x, y, 16, [1, 1, 0.9], 0.7 * a); g2.fillStyle = `rgba(255,255,240,${a})`; g2.fillRect(x - 1, y - 7, 2, 14); g2.fillRect(x - 7, y - 1, 14, 2); }
      if (k) glow(g2, k[0], k[1], 22, [1, 0.8, 0.4], 0.6);
      if (bk) { glow(g2, bk[0], bk[1], 70, [1, 0.8, 0.4], 0.8); if (t > T.KEYS_GIVE && t < T.KEYS_GIVE + 1) sparks(g2, bk[0], bk[1], T.KEYS_GIVE + 0.2, t, [1, 0.82, 0.45], 14, 0.8); }
      if (t > T.KEY_A_BACK && t < T.KEY_A_BACK + 1 && so) sparks(g2, so.J.hF[0], so.J.hF[1], T.KEY_A_BACK + 0.1, t, [1, 0.82, 0.45], 12, 0.8);
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, so, sa, sb),
  });
}

// ---------- text ----------
function ui(g, t, cam, so, sa, sb) {
  const z = cam[2], id = shotAt(T.SHOTS, t).id, zt = Math.min(z, 1.5);
  const carTag = (label, t0, gold, dy = 0) => { const [x, y] = toScreen(cam, T.carX(t), T.STREET_Y - 150); tag(g, clamp(x, 200, 880), y + dy, label, t0, t, zt, gold); };
  const over = (s, label, t0, gold) => { if (!s) return; const [x, y] = tagPos(s.J, cam); tag(g, clamp(x, 200, 880), y, label, t0, t, zt, gold); };
  block(g, t, 0.4, 4.2, [[['TWO FRIENDS.', WHITE]], [['ONE ', WHITE], ['CAR.', GOLD]]], 300, 96, 106);
  if (id === 'open') carTag('TANK FULL', 1.8, false);
  block(g, t, 4.5, 7.2, [[['HE LENDS', WHITE]], [['THE ', WHITE], ['KEYS.', GOLD]]], 300, 96, 106);
  block(g, t, 7.5, 11.9, [[['IT COMES BACK', WHITE]], [['BETTER.', GOLD]]], 300, 96, 106);
  if (id === 'a' && t >= 9.4 && t < 10.6) { carTag('WASHED', 9.4, true, -54 * zt); carTag('TANK FULL', 9.8, true); }
  if (id === 'a' && t >= 11.2) over(so, 'TRUSTED', 11.3, true);
  block(g, t, 12.1, 14.8, [[['THEN TO', WHITE]], [['THE ', WHITE], ['OTHER.', GOLD]]], 300, 96, 106);
  block(g, t, 15.1, 19.9, [[['IT COMES BACK', WHITE]], [['WORSE.', GOLD]]], 300, 96, 106);
  if (id === 'b' && t >= 16.6 && t < 18.4) { carTag('DENTED', 16.6, false, -54 * zt); carTag('TANK EMPTY', 17.0, false); }
  block(g, t, 20.1, 23.5, [[['A YEAR LATER,', WHITE]], [['HE OPENS A ', WHITE], ['SHOP.', GOLD]]], 300, 92, 104);
  block(g, t, 23.7, 26.1, [[['WHO GETS', WHITE]], [['THE ', WHITE], ['KEYS?', GOLD]]], 300, 96, 106);
  if (id === 'keys' && t >= 22.0 && t < T.KEYS_GIVE + 0.2 && so) over(so, 'SHOP KEYS', 23.8, true);
  block(g, t, 26.3, 30.4, [[['THE ONE', WHITE]], [['HE ', WHITE], ['TRUSTS.', GOLD]]], 300, 96, 106);
  if ((id === 'keys' || id === 'end') && t >= 26.7 && t < 30.4) over(sa, 'MANAGER $4,000/MO', 26.7, true);
  closing(g, t, T.END, [[['BE THE ONE', WHITE]], [['THEY ', WHITE], ['TRUST.', GOLD]]], 310, 96, 110);
}
