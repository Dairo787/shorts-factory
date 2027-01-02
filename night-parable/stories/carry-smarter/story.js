// "Carry Smarter": a stairwell at night. Bottom left: the street door, a pile of boxes, a hand truck leaning on the wall.
// One long flight of stairs climbs to the top landing and the 4TH FLOOR door. Timing lives in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, hash, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, segAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, reflection, bulbGlass, bulbE, dust, sparks, block, tag, tagPos, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -500, X1 = 1600, S = T.ST;
const BULB_T = [730, 560], BULB_B = [250, 1000];
let SKY;
export function init() { initPost(); SKY = makeSkyline(900, 47); }
const warm = t => ss(T.DROP - 0.1, T.DROP + 0.6, t);                 // cold and tired before the turn, warm after

// ---------- hero on the stairs: the rig walks on flat ground, this lifts it onto the flight ----------
function heroAt(t) {
  const st = charAt(T.HERO, t); if (!st) return null;
  const J = st.J, dh = T.stairY(J.hip[0]) - F, mv = (p, d) => [p[0], p[1] + d], o = { ...J };
  for (const k of ['hip', 'neck', 'hc', 'sh', 'eF', 'hF', 'eB', 'hB']) o[k] = mv(J[k], dh);
  for (const [kk, ff] of [['kF', 'fF'], ['kB', 'fB']]) { const df = Math.min(T.stepTop(J[ff][0]), T.stairY(J[ff][0]) + 18) - F; o[ff] = mv(J[ff], df); o[kk] = mv(J[kk], Math.min(dh, df)); }
  o.y = J.y + dh; return { J: o, s: st.s };
}

// ---------- props ----------
function box(g, x, y, s = 1, rot = 0) {                                 // a cardboard box, (x, y) = bottom centre
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#a97a48'; g.fillRect(-23, -38, 46, 38); g.fillStyle = '#8a5f34'; g.fillRect(-23, -38, 46, 5);
  g.fillStyle = '#d8c39a'; g.fillRect(-4, -38, 8, 38); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-23, -3, 46, 3);
  g.fillStyle = 'rgba(255,230,190,0.18)'; g.fillRect(-23, -38, 46, 1.5); g.restore();
}
function pile(g, x0, n, rows = 6) {                                     // n boxes in two columns from x0
  const k = Math.ceil(n / 2);
  for (let i = 0; i < k; i++) box(g, x0 + 23 + (i % 2) * 46, F - Math.floor(i / 2) * 38, 1, (hash(i + x0) - 0.5) * 0.03);
}
function topPile(g, n) { const k = Math.ceil(n / 2); for (let i = 0; i < k; i++) box(g, T.PILE_T[0] + (i % 2) * 46, S.top - Math.floor(i / 2) * 38, 1, (hash(i + 3) - 0.5) * 0.03); }
// hand truck: base = wheel centre, top = handle; n boxes ride on the upper side of the frame
function truck(g, base, top, n) {
  const dx = top[0] - base[0], dy = top[1] - base[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  let nx = -uy, ny = ux; if (ny > 0 || (Math.abs(ny) < 0.01 && nx < 0)) { nx = -nx; ny = -ny; }
  const th = Math.atan2(ux, -uy), side = Math.cos(th) * nx + Math.sin(th) * ny > 0 ? 1 : -1;   // boxes stand on the nose plate, along the frame
  for (let i = 0; i < n; i++) { const d = 4 + i * 31; g.save(); g.translate(base[0] + ux * d, base[1] + uy * d); g.rotate(th); box(g, side * 22, 0, 0.82); g.restore(); }
  g.strokeStyle = '#1b1c20'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(top[0], top[1]); g.stroke();
  g.strokeStyle = '#8a1e1e'; g.lineWidth = 5; g.beginPath(); g.moveTo(base[0] + ux * 6, base[1] + uy * 6); g.lineTo(top[0] - ux * 8, top[1] - uy * 8); g.stroke();
  g.strokeStyle = '#1b1c20'; g.lineWidth = 6; g.beginPath(); g.moveTo(base[0] - ux * 2, base[1] - uy * 2); g.lineTo(base[0] + nx * 44 - ux * 2, base[1] + ny * 44 - uy * 2); g.stroke();   // nose plate
  g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(top[0] - nx * 14 + ux * 10, top[1] - ny * 14 + uy * 10); g.stroke();                                                   // handle grip
  g.fillStyle = '#121214'; g.beginPath(); g.arc(base[0], base[1], 14, 0, TAU); g.fill(); g.fillStyle = '#6a6c72'; g.beginPath(); g.arc(base[0], base[1], 5, 0, TAU); g.fill();
}
function onTruck(t, s) {
  if (!s || !s.truck) return 0;
  if (t < T.TT1) return T.loadedB(t);
  if (s.unload) return Math.max(0, 4 - Math.floor((t - s.unload[0]) / ((s.unload[1] - s.unload[0]) / 4)) - 1 + (t < s.unload[0] + 0.01 ? 1 : 0));
  if (s.truck === 'stand' && s.t0 >= T.TMONT[0] - 0.3 && s.t1 < T.TMONT[1]) return Math.min(4, Math.floor((t - s.t0) / ((s.t1 - s.t0) / 4)) + 1);
  if (s.truck === 'pull' && s.load) return 4;
  return 0;
}
function truckPose(t, st) {                                              // where the truck is and how many boxes ride on it
  const s = st && st.s;
  if (!s || t < T.DROP - 0.1) return { base: [T.TRUCK_REST[0], F - 14], top: [T.TRUCK_REST[0] + 20, F - 168], n: 0 };
  const h = st.J.hF;
  if (s.grab) return { base: [T.TRUCK_REST[0], F - 14], top: [h[0], h[1]], n: 0 };
  if (s.truck === 'rest2') return { base: [252, F - 14], top: [262, F - 168], n: 0 };
  if (s.truck === 'stand') return { base: [252, F - 14], top: [h[0], h[1]], n: onTruck(t, s) };
  const wx = h[0] - s.face * 96;
  return { base: [wx, Math.min(T.stepTop(wx), T.stairY(wx) + 18) - 14], top: [h[0], h[1]], n: onTruck(t, s) };
}

// ---------- set ----------
function world(g, t) {
  const w = warm(t);
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -1200, X1 - X0, 2000);
  const bw = g.createLinearGradient(0, 300, 0, F); bw.addColorStop(0, '#1d1a1a'); bw.addColorStop(0.5, '#34302c'); bw.addColorStop(1, '#3d3630'); g.fillStyle = bw; g.fillRect(X0, 200, X1 - X0, F - 200);
  g.fillStyle = 'rgba(255,225,190,0.025)'; for (let y = 320; y < F; y += 64) g.fillRect(X0, y, X1 - X0, 2);
  // dado line following the stairs
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X0, F - 330); g.lineTo(S.x0, F - 330); g.lineTo(S.x1, S.top - 330); g.lineTo(X1, S.top - 330); g.stroke();
  // window on the wall
  const wx = 500, wy = 520, ww = 150, wh = 200; g.fillStyle = '#17110f'; g.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.drawImage(SKY, wx - 300, wy + wh - 140, 900, 180); g.restore(); glass(g, wx, wy, ww, wh);
  g.fillStyle = '#17110f'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); g.fillStyle = '#2b2522'; g.fillRect(wx - 14, wy + wh + 8, ww + 28, 9);
  // floor
  g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 22, S.x0 - X0, 22);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#3a2e26'); fl.addColorStop(1, '#120e0b'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 900);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 500; y += 22 + k * 7, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  // street door (glass top, lamp-lit street)
  const D = T.STREET_DOOR; g.fillStyle = '#1a1210'; g.fillRect(D.x0 - 12, D.y0 - 12, D.x1 - D.x0 + 24, F - D.y0 + 12);
  g.fillStyle = '#3e2a1c'; g.fillRect(D.x0, D.y0, D.x1 - D.x0, F - D.y0);
  const sg = g.createLinearGradient(0, D.y0 + 14, 0, D.y0 + 130); sg.addColorStop(0, '#3a3560'); sg.addColorStop(1, '#8a5a50'); g.fillStyle = sg; g.fillRect(D.x0 + 14, D.y0 + 14, D.x1 - D.x0 - 28, 116);
  glass(g, D.x0 + 14, D.y0 + 14, D.x1 - D.x0 - 28, 116);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(D.x0 + 16, D.y0 + 160, D.x1 - D.x0 - 32, 130);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(D.x1 - 16, 1300, 6, 0, TAU); g.fill();
  // stairs: solid side under the flight, treads, handrail
  g.fillStyle = '#231c18'; g.beginPath(); g.moveTo(S.x0, F); g.lineTo(S.x1, S.top); g.lineTo(X1, S.top); g.lineTo(X1, F); g.closePath(); g.fill();
  g.fillStyle = '#2d241f'; g.beginPath(); g.moveTo(S.x0 + 40, F); g.lineTo(S.x1, S.top + 60); g.lineTo(S.x1, F); g.closePath(); g.fill();
  for (let k = 0; k < S.n; k++) { const x = S.x0 + k * T.RUN, y = F - T.RISE * (k + 1);
    g.fillStyle = '#5a4434'; g.fillRect(x, y, T.RUN + 4, T.RISE); g.fillStyle = '#7a5c44'; g.fillRect(x - 2, y, T.RUN + 6, 7); g.fillStyle = 'rgba(255,230,190,0.16)'; g.fillRect(x - 2, y, T.RUN + 6, 2); }
  // top landing slab and the 4TH FLOOR door
  g.fillStyle = '#5a4434'; g.fillRect(S.x1, S.top, X1 - S.x1, 26); g.fillStyle = '#7a5c44'; g.fillRect(S.x1, S.top, X1 - S.x1, 6);
  const TD = T.TOP_DOOR; g.fillStyle = '#1a1210'; g.fillRect(TD.x0 - 12, TD.y0 - 12, TD.x1 - TD.x0 + 24, S.top - TD.y0 + 12);
  g.fillStyle = '#4a3020'; g.fillRect(TD.x0, TD.y0, TD.x1 - TD.x0, S.top - TD.y0);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(TD.x0 + 14, TD.y0 + 20, TD.x1 - TD.x0 - 28, 100); g.strokeRect(TD.x0 + 14, TD.y0 + 150, TD.x1 - TD.x0 - 28, 110);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(TD.x0 + 14, S.top - 130, 5, 0, TAU); g.fill();
  g.fillStyle = '#d8c8a8'; g.fillRect(TD.x0 + 25, TD.y0 - 64, 60, 38); g.fillStyle = '#1a1412'; g.font = '800 26px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('4F', TD.x0 + 55, TD.y0 - 44);
  // handrail behind the figure
  g.strokeStyle = '#2a1e16'; g.lineWidth = 4; for (let k = 0; k <= S.n; k++) { const x = S.x0 + 10 + k * T.RUN, y = T.stepTop(x + 1); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 150 + 18); g.stroke(); }
  g.strokeStyle = '#6a4a30'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(S.x0 - 30, F - 150); g.lineTo(S.x0 + 10, F - 150); g.lineTo(S.x1 + 10, S.top - 150 + 18); g.lineTo(S.x1 + 60, S.top - 150 + 18); g.stroke();
  // lamps: a pendant over the landing, a sconce by the street door
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(BULB_T[0], 150); g.lineTo(BULB_T[0], BULB_T[1] - 34); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(BULB_T[0] - 34, BULB_T[1] - 6); g.lineTo(BULB_T[0] + 34, BULB_T[1] - 6); g.lineTo(BULB_T[0] + 16, BULB_T[1] - 36); g.lineTo(BULB_T[0] - 16, BULB_T[1] - 36); g.fill(); bulbGlass(g, BULB_T[0], BULB_T[1], 1);
  g.fillStyle = '#18181b'; g.fillRect(BULB_B[0] - 16, BULB_B[1] - 26, 32, 10); bulbGlass(g, BULB_B[0], BULB_B[1], 1);
  // piles
  const j2 = t >= T.JOB2, s = T.HERO.segs[segAt(T.HERO, t)];
  const bottom = j2 ? Math.max(0, 24 - T.jobB(t) - onTruck(t, s)) : 24 - T.jobA(t) - (s.box || (s.boxUntil && t < s.boxUntil) ? 1 : 0);
  pile(g, T.PILE_B[0], Math.max(0, bottom));
  topPile(g, j2 ? T.jobB(t) : T.jobA(t));
  void w;
}

// ---------- lights ----------
function lights(t) {
  const w = warm(t), pts = [];
  pts.push({ x: BULB_T[0], y: BULB_T[1] + 40, r: 700, c: [1, 0.78, 0.52], I: 0.45 + 0.3 * w });
  pts.push({ x: BULB_B[0], y: BULB_B[1] + 30, r: 520, c: [1, 0.76, 0.5], I: 0.4 + 0.2 * w });
  pts.push({ x: 560, y: 900, r: 1000, c: [0.5, 0.58, 1], I: 0.3 - 0.2 * w });
  pts.push({ x: 90, y: 1190, r: 220, c: [0.6, 0.55, 0.9], I: 0.2 });
  if (w > 0) pts.push({ x: 300, y: 1250, r: 520, c: [1, 0.78, 0.42], I: 0.35 * w });
  return { pts, rects: [] };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = heroAt(t), L = lights(t), w = warm(t), tp = truckPose(t, st);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.34, 0.44, w), lerp(0.36, 0.4, w), lerp(0.54, 0.46, w)],
    world: g2 => world(g2, t),
    items: [
      { y: 1, d: g2 => truck(g2, tp.base, tp.top, tp.n) },
      { y: 2, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 3, d: g2 => { if (!st) return; const s = st.s, [hx, hy] = st.J.hF;
        if (s.box || (s.boxUntil && t < s.boxUntil)) box(g2, hx + s.face * 14, hy + 30, 1.05);
        if (s.act === 'pick' && !s.boxUntil && t > s.t0 + (s.t1 - s.t0) * 0.5) box(g2, hx + s.face * 14, hy + 30, 1.05); } },
    ],
    emissive: g2 => {
      bulbE(g2, BULB_T[0], BULB_T[1], 0.7 + 0.25 * w, 1); bulbE(g2, BULB_B[0], BULB_B[1], 0.6 + 0.2 * w, 0.8);
      const cone = g2.createLinearGradient(0, BULB_T[1], 0, S.top + 200); cone.addColorStop(0, `rgba(255,205,140,${0.1 + 0.06 * w})`); cone.addColorStop(1, 'rgba(255,190,120,0)');
      g2.fillStyle = cone; g2.beginPath(); g2.moveTo(BULB_T[0] - 30, BULB_T[1]); g2.lineTo(BULB_T[0] + 30, BULB_T[1]); g2.lineTo(BULB_T[0] + 300, S.top + 200); g2.lineTo(BULB_T[0] - 300, S.top + 200); g2.fill();
      reflection(g2, BULB_B[0], 0.3, [1, 0.8, 0.55], 100, t, F + 6);
      if (t >= T.DROP - 0.05 && t < T.DROP + 1.5) { const a = 1 - ss(T.DROP, T.DROP + 1.4, t), [x, y] = tp.top;
        glow(g2, x, y + 60, 100, [1, 0.8, 0.45], 0.25 + 0.2 * a); glow(g2, x, y + 60, 520, [1, 0.78, 0.4], 0.4 * a); sparks(g2, x, y, T.DROP, t, [1, 0.85, 0.5], 22, 0.9); }
      if (w > 0 && tp.n > 0) glow(g2, (tp.base[0] + tp.top[0]) / 2, (tp.base[1] + tp.top[1]) / 2, 110, [1, 0.78, 0.42], 0.25 * w);
      if (t >= T.DAY3) glow(g2, 300, 1200, 380, [1, 0.78, 0.42], 0.3 + 0.4 * (1 - ss(T.DAY3, T.DAY3 + 1.2, t)));
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam, st, tp),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y = 330, size = 100) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam, st, tp) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 170, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const htag = (label, t0, gold, tEnd = 99, dx = 0, dy = 0) => { if (!st || t < t0 || t >= tEnd) return; const [x, y] = tagPos(st.J, cam); put(x + dx, y + dy, label, t0, gold); };
  if (id === 'intro') {
    block(g, t, 0.3, 2.9, [[['24 BOXES.', WHITE]], [['4TH ', WHITE], ['FLOOR.', GOLD]]], 300, 96, 110);
    wtag(T.TRUCK_REST[0] + 10, F - 215, 'HAND TRUCK', 0.8, false, 3.2);
    htag('NO NEED', T.NONEED, false, 3.1, 30, -10);
    counter(g, t, [['TRIP ', WHITE], [String(Math.max(1, T.jobA(t))), GOLD]], 3.2, T.SLUMP);
    wtag(740, 800, '1 BOX A TRIP', 3.6, false, 7.2);
    wtag(575, 470, 'HOUR ' + T.hoursA(t), 7.1, false, T.SLUMP);
  }
  if (id === 'slump') {
    block(g, t, 12.8, T.SEE, [[['6 HOURS.', WHITE]], [['ONE ', WHITE], ['JOB.', GOLD]]], 300, 100, 116);
    htag('+$120', 13.2, true, T.SEE, 0, -20);
    block(g, t, T.DROP, T.JOB2, [[['THE RIGHT ', WHITE], ['TOOL.', GOLD]]], 330, 100, 0);
  }
  if (id === 'job2') {
    block(g, t, T.JOB2 + 0.1, T.TT1, [[['NEXT JOB.', WHITE]], [['SAME ', WHITE], ['24 BOXES.', GOLD]]], 300, 90, 104);
    counter(g, t, [['TRIP ', WHITE], [String(Math.max(1, T.tripB(t))), GOLD]], T.TT1 + 0.05, T.DONE);
    wtag(740, 800, '4 BOXES A TRIP', T.TT1 + 0.3, true, T.TTRIPS[0] - 0.2);
    wtag(575, 470, '1 HOUR', T.TMONT[0] + 1.6, true);
  }
  if (id === 'done') {
    block(g, t, T.DONE + 0.1, T.DAY3, [[['1 HOUR.', WHITE]], [['ONE ', WHITE], ['JOB.', GOLD]]], 300, 100, 116);
    block(g, t, T.DAY3, T.CLOSE, [[['3 JOBS', GOLD]], [['A DAY.', WHITE]]], 300, 100, 116);
    htag('$360 A DAY', T.DAY3 + 0.2, true, 99, 0, -20);
    htag('WAS $120', T.DAY3 + 0.6, false, 99, 0, 46);
  }
  closing(g, t, T.CLOSE, [[['HARD WORK NEEDS', WHITE]], [['THE RIGHT ', WHITE], ['TOOL.', GOLD]]], 310, 84, 100);
  void tp;
}
