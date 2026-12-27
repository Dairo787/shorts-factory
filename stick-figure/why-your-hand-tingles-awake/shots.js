// ---------- Why Your Numb Hand Tingles When The Blood Comes Back (StickFolkFacts, everyday) ----------
// One shot per script line, except L15-L16, which share one continuous shot inside the fibre (16 shots). Every action is anchored to a word with wt(line, word).
// Cast with faces (2): YOU (blue striped pyjamas, blue nightcap) and SCI (white lab coat, teal goggles).
// Layout: characters stand on a floor line just above the caption band (y 1060-1240), so faces and key props stay above it.
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];

// ---------------- cast ----------------
HATS.nightcap = (ctx, hx, hy, hr, lw) => {
  const rim = hy - hr * .42;
  const cone = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, rim + .01); ctx.quadraticCurveTo(hx - hr * .7, hy - hr * 1.5, hx + hr * .25, hy - hr * 1.55);
    ctx.quadraticCurveTo(hx + hr * 1.3, hy - hr * 1.6, hx + hr * 1.75, hy - hr * .55); ctx.quadraticCurveTo(hx + hr * 1.15, hy - hr * 1.05, hx + hr * 1.02, rim + .01); ctx.closePath(); };
  cone(); ctx.fillStyle = '#3d6fd6'; ctx.fill();
  ctx.save(); cone(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { circle(ctx, hx - hr * .4 + i * hr * .55, hy - hr * 1.05 + (i % 2) * hr * .25, hr * .09); ctx.fill(); }
  ctx.fillStyle = 'rgba(20,20,60,.18)'; ctx.fillRect(hx + hr * .3, hy - hr * 2, hr * 2, hr * 2); ctx.restore();
  cone(); fillStroke(ctx, null, lw);
  rrect(ctx, hx - hr * 1.08, rim - hr * .12, hr * 2.16, hr * .26, hr * .12); fillStroke(ctx, '#f6f1e8', lw);
  circle(ctx, hx + hr * 1.78, hy - hr * .5, hr * .2); fillStroke(ctx, '#f6f1e8', lw);
};
const YOU = { cols: ['#3d6fd6', '#cfe0ff'], hat: 'nightcap', belt: false };
const SCI = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'none', belt: false, vest: '#dfe6ea' };
function headPos(o) { const f = o.flip || 1, ln = o.lean || 0; return { hx: o.x + f * Math.sin(ln) * .765 * o.s, hy: o.y - Math.cos(ln) * .765 * o.s, hr: .19 * o.s }; }
const you = (ctx, o) => drawStick(ctx, C(YOU, o));
function sci(ctx, o) {
  drawStick(ctx, C(SCI, o));
  const { hx, hy, hr } = headPos(o), turn = (o.face && o.face.turn) || 0, lw = o.s * .014;
  rrect(ctx, hx - hr * .95, hy - hr * .78, hr * 1.9, hr * .3, hr * .12); fillStroke(ctx, '#1fa89d', lw);
  for (const sx of [-.42, .42]) { ellipse(ctx, hx + (sx + turn * .2) * hr, hy - hr * .63, hr * .3, hr * .2); fillStroke(ctx, '#bdf3ef', lw); }
}
// world points [shoulder, elbow, hand] of arm k for a figure o (upright, no lean), arm given as [a1, a2] or {ik: [tx, ty]}
function armPts(o, k, arm) {
  const side = k === 'L' ? -1 : 1, f = o.flip || 1;
  let a1, a2; if (arm.ik) [a1, a2] = ik(side, side * .1, -.535, arm.ik[0], arm.ik[1], .14, .13, arm.bend || 1); else [a1, a2] = arm;
  return limbPts(side * .1, -.535, side, a1, a2, .14, .13).slice(0, 3).map(p => [o.x + f * p[0] * o.s, o.y + p[1] * o.s]);
}
// lying figure, head to the left; (x, y) = where the feet are; arms in figure terms (L a1 = PI/2 hangs straight down)
function lying(ctx, x, y, s, o) { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); you(ctx, C(o, { x: 0, y: 0, s, shadow: false })); ctx.restore(); }
// world point of a figure point (fx, fy) of a lying figure at (x, y, s)
const lyPt = (x, y, s, fx, fy) => [x + fy * s, y - fx * s];

// ---------------- props ----------------
function pin(ctx, x, y, s, ang, a = 1) {  // sewing pin: steel shaft with a red ball head
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  line(ctx, 0, 0, 0, 46, 9, INK); line(ctx, 0, 0, 0, 46, 4, '#d9dde3'); circle(ctx, 0, -4, 11); fillStroke(ctx, '#e0392f', 4); ctx.restore();
}
function needle(ctx, x, y, s, ang, a = 1) {  // sewing needle with an eye
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-5, -30); ctx.lineTo(5, -30); ctx.lineTo(0, 34); ctx.closePath(); fillStroke(ctx, '#d9dde3', 4);
  ellipse(ctx, 0, -22, 2.2, 5); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
}
function spark(ctx, x, y, r, a = 1, col = '#ffe14d') {  // small zigzag spark star
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); burst(ctx, x, y, r, 7, col, Math.round(x * 7 + y) | 0, .42); ctx.restore();
}
// pins, needles and sparks popping round a point; k 0..1 intensity, t time
function tingle(ctx, x, y, R, k, t, seed = 3) {
  if (k <= 0) return; const r = rng(seed);
  for (let i = 0; i < 14; i++) {
    const ph = r() * 6, per = .45 + r() * .4, u = ((t + ph) % per) / per, a = r() * TAU, d = R * (.55 + r() * .6) + u * 25;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .8, al = k * Math.sin(u * Math.PI);
    if (i % 3 === 0) pin(ctx, px, py, .9, a + Math.PI / 2, al); else if (i % 3 === 1) needle(ctx, px, py, .9, a - Math.PI / 2, al); else spark(ctx, px, py, 24, al);
  }
}
function qmark(ctx, x, y, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); const k = .6 + .4 * backOut(clamp(a));
  ctx.translate(x, y); ctx.scale(k, k); circle(ctx, 0, 0, 52); fillStroke(ctx, '#ffffff', 6); text(ctx, '?', 0, 4, 70, INK); ctx.restore(); }
function zzz(ctx, x, y, t, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 3; i++) { const u = ((t * .6 + i / 3) % 1); text(ctx, 'z', x + i * 34 + u * 20, y - i * 44 - u * 30, 44 + i * 12, '#ffffff', INK, 9); } ctx.restore(); }

// sunny bedroom (side view); window light, bed with pillow; floor line at fy
function bedroom(ctx, cam, t, o = {}) {
  const night = o.night || 0, fy = o.floor || 1040;
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, -200, 0, fy); g.addColorStop(0, mix('#ffe9c4', '#3b4f9a', night)); g.addColorStop(1, mix('#ffd29a', '#2c3c7e', night));
  ctx.fillStyle = g; ctx.fillRect(-600, -600, 2300, fy + 700);
  // window with sky
  rrect(ctx, 120, 160, 380, 420, 18); fillStroke(ctx, '#f6f1e8', 12);
  ctx.save(); rrect(ctx, 136, 176, 348, 388, 10); ctx.clip();
  const sk = ctx.createLinearGradient(0, 176, 0, 564); sk.addColorStop(0, mix('#3ea6ee', '#1a2766', night)); sk.addColorStop(1, mix('#c9ecfb', '#3d4f99', night)); ctx.fillStyle = sk; ctx.fillRect(130, 170, 360, 400);
  if (night < .5) { drawSun(ctx, 410, 260, 46, t, .7); drawCloud(ctx, 230 + t * 5, 330, 55, 4, .95); drawCloud(ctx, 420 + t * 3, 470, 40, 7, .9); }
  else { circle(ctx, 400, 270, 46); fillStroke(ctx, '#fff6cf', 6); circle(ctx, 384, 258, 10); ctx.fillStyle = 'rgba(200,190,140,.6)'; ctx.fill(); for (const [sx, sy] of [[190, 230], [250, 420], [440, 470], [300, 300]]) star5(ctx, sx, sy, 10, t * .5, '#fff6cf'); }
  ctx.restore();
  line(ctx, 310, 176, 310, 564, 10, '#f6f1e8'); line(ctx, 136, 370, 484, 370, 10, '#f6f1e8');
  // curtains
  for (const [cx, d] of [[100, 1], [520, -1]]) { ctx.beginPath(); ctx.moveTo(cx - 50, 130); ctx.lineTo(cx + 50, 130); ctx.quadraticCurveTo(cx + 30 * d, 380, cx + 55, 640); ctx.lineTo(cx - 55, 640); ctx.quadraticCurveTo(cx - 20 * d, 380, cx - 50, 130); fillStroke(ctx, mix('#e8619a', '#6b3a7a', night), 7); }
  // picture frame
  rrect(ctx, 700, 260, 200, 150, 8); fillStroke(ctx, '#b07a3c', 8); ctx.fillStyle = '#86c95f'; ctx.fillRect(716, 340, 168, 54); circle(ctx, 840, 300, 18); ctx.fillStyle = '#ffd23a'; ctx.fill();
  applyCam(ctx, cam, 1);
  // floor
  ctx.fillStyle = mix('#c98b4e', '#4b3a5e', night); ctx.fillRect(-600, fy, 2300, 1300); line(ctx, -600, fy, 1700, fy, 6);
  ctx.fillStyle = 'rgba(80,40,20,.18)'; for (let x = -600; x < 1700; x += 160) ctx.fillRect(x, fy, 6, 1300);
  ellipse(ctx, 560, fy + 330, 470, 110); fillStroke(ctx, mix('#7a4bc4', '#3c2e66', night), 6);
  ellipse(ctx, 560, fy + 330, 380, 80); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke();
  // nightstand + lamp at the right
  rrect(ctx, 930, fy - 230, 200, 230, 10); fillStroke(ctx, '#b07a3c', 6); line(ctx, 950, fy - 120, 1110, fy - 120, 5);
  rrect(ctx, 1010, fy - 330, 24, 100, 6); fillStroke(ctx, '#e8c04a', 5);
  ctx.beginPath(); ctx.moveTo(960, fy - 330); ctx.lineTo(1084, fy - 330); ctx.lineTo(1060, fy - 420); ctx.lineTo(984, fy - 420); ctx.closePath(); fillStroke(ctx, '#ffe9a8', 6);
  if (night > .3) { const lg = ctx.createRadialGradient(1022, fy - 340, 10, 1022, fy - 340, 420); lg.addColorStop(0, 'rgba(255,220,140,.45)'); lg.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = lg; ctx.fillRect(600, fy - 760, 840, 840); }
  if (o.bed !== false) drawBed(ctx, fy, night);
  // foreground on the rug: slippers and an open book (below the caption band)
  for (const [sx, c] of [[300, 0], [390, 1]]) { ellipse(ctx, sx, fy + 300 + c * 14, 52, 24, -.1); fillStroke(ctx, mix('#3d6fd6', '#2a3f8f', night), 6); ellipse(ctx, sx + 14, fy + 296 + c * 14, 26, 12, -.1); ctx.fillStyle = mix('#cfe0ff', '#7f8fc0', night); ctx.fill(); }
  ctx.save(); ctx.translate(700, fy + 330); ctx.rotate(-.12);
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-55, -26, 0, -6); ctx.quadraticCurveTo(55, -26, 110, 0); ctx.lineTo(110, 60); ctx.quadraticCurveTo(55, 40, 0, 56); ctx.quadraticCurveTo(-55, 40, -110, 60); ctx.closePath(); fillStroke(ctx, '#ffffff', 6);
  line(ctx, 0, -6, 0, 56, 5); for (let i = 0; i < 3; i++) { line(ctx, -90, 14 + i * 12, -20, 10 + i * 12, 4, '#9aa3ad'); line(ctx, 20, 10 + i * 12, 90, 14 + i * 12, 4, '#9aa3ad'); } ctx.restore();
}
const BED = { x0: 90, x1: 900, top: 760 };
function drawBed(ctx, fy, night) {
  const { x0, x1, top } = BED;
  for (const lx of [x0 + 20, x1 - 40]) { rrect(ctx, lx, top + 90, 24, fy - top - 90, 6); fillStroke(ctx, '#8a5a2a', 5); }
  rrect(ctx, x0 - 30, top - 170, 40, fy - top + 150, 12); fillStroke(ctx, '#9a6430', 6);   // headboard
  rrect(ctx, x0, top, x1 - x0, 100, 18); fillStroke(ctx, '#f6f1e8', 6);                     // mattress
  rrect(ctx, x0 + 300, top - 8, x1 - x0 - 290, 120, 20); fillStroke(ctx, mix('#2fa8a0', '#2a5c7a', night), 6);  // blanket over the legs
  ctx.save(); rrect(ctx, x0 + 300, top - 8, x1 - x0 - 290, 120, 20); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = x0 + 300; x < x1 + 20; x += 60) ctx.fillRect(x, top - 8, 22, 130); ctx.restore();
}
function pillow(ctx, night = 0, x = BED.x0 + 120) { ellipse(ctx, x, BED.top - 30, 110, 42); fillStroke(ctx, mix('#ffffff', '#c9d4f0', night), 6); }

// lab: mint wall, window, shelves with flasks, long bench (front panel covers the band)
function lab(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, -200, 0, 1000); g.addColorStop(0, '#d6f5ee'); g.addColorStop(1, '#a8e3d6'); ctx.fillStyle = g; ctx.fillRect(-600, -600, 2300, 1700);
  rrect(ctx, 620, 150, 330, 300, 16); fillStroke(ctx, '#f6f1e8', 12);
  ctx.save(); rrect(ctx, 636, 166, 298, 268, 8); ctx.clip(); const sk = ctx.createLinearGradient(0, 166, 0, 434); sk.addColorStop(0, '#3ea6ee'); sk.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sk; ctx.fillRect(630, 160, 310, 280);
  drawSun(ctx, 870, 230, 40, t, .7); drawCloud(ctx, 720 + t * 5, 330, 50, 2, .95); ctx.restore();
  line(ctx, 785, 166, 785, 434, 9, '#f6f1e8');
  for (const sy of [300, 470]) { rrect(ctx, 60, sy, 440, 18, 6); fillStroke(ctx, '#b07a3c', 5);
    [[110, '#e8619a'], [200, '#55b8ea'], [300, '#ffd23a'], [400, '#7a4bc4']].forEach(([fx, c], i) => { const hh = 60 + (i % 2) * 30;
      ctx.beginPath(); ctx.moveTo(fx - 14, sy - hh); ctx.lineTo(fx + 14, sy - hh); ctx.lineTo(fx + 14, sy - hh * .5); ctx.lineTo(fx + 30, sy); ctx.lineTo(fx - 30, sy); ctx.lineTo(fx - 14, sy - hh * .5); ctx.closePath(); fillStroke(ctx, '#ffffff', 5);
      ctx.save(); ctx.clip(); ctx.fillStyle = c; ctx.fillRect(fx - 40, sy - hh * .45, 80, hh); ctx.restore(); }); }
  // wall clock
  const cx = 900, cy = 600; circle(ctx, cx, cy, 70); fillStroke(ctx, '#ffffff', 8);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, cx + Math.cos(a) * 54, cy + Math.sin(a) * 54, cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, 4); }
  const ma = (o.clock || 0) - Math.PI / 2; line(ctx, cx, cy, cx + Math.cos(ma) * 50, cy + Math.sin(ma) * 50, 7, INK); line(ctx, cx, cy, cx + Math.cos(ma / 12 - 1) * 32, cy + Math.sin(ma / 12 - 1) * 32, 9, INK); circle(ctx, cx, cy, 7); ctx.fillStyle = INK; ctx.fill();
  applyCam(ctx, cam, 1);
}
function bench(ctx, top = 980) {
  rrect(ctx, -400, top, 1900, 1200, 0); fillStroke(ctx, '#f0ead8', 7);
  rrect(ctx, -400, top - 26, 1900, 36, 10); fillStroke(ctx, '#7a5a3a', 7);
  ctx.fillStyle = 'rgba(80,60,40,.12)'; for (let x = -400; x < 1500; x += 300) ctx.fillRect(x, top + 10, 8, 1200);
  for (let x = -350; x < 1500; x += 300) { rrect(ctx, x, top + 80, 270, 300, 14); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.35)'; ctx.stroke(); rrect(ctx, x + 75, top + 300, 120, 22, 11); fillStroke(ctx, '#c9ced6', 5); }
  for (let x = -350; x < 1500; x += 300) { rrect(ctx, x, top + 430, 270, 300, 14); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.35)'; ctx.stroke(); rrect(ctx, x + 75, top + 470, 120, 22, 11); fillStroke(ctx, '#c9ced6', 5); }
}
// blood-pressure cuff around a forearm segment p0 -> p1 (centre at u), swell 0..1
function cuff(ctx, p0, p1, swell, u = .5) {
  const x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u), ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const w = 120, h = 54 + 26 * swell; rrect(ctx, -w / 2, -h / 2, w, h, h * .45); fillStroke(ctx, '#2f63c9', 6);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 8, w - 20, 8);
  line(ctx, -w / 2 + 16, -h / 2 + 4, -w / 2 + 16, h / 2 - 4, 4, '#1c3f8f'); line(ctx, w / 2 - 16, -h / 2 + 4, w / 2 - 16, h / 2 - 4, 4, '#1c3f8f');
  ctx.restore(); return [x, y + h / 2];
}
function bulb(ctx, x, y, sq) { ellipse(ctx, x, y, 34 * (1 - .25 * sq), 46 * (1 + .1 * sq)); fillStroke(ctx, '#d9443a', 6); ellipse(ctx, x - 10, y - 14, 8, 12, -.3); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill(); }
function tube(ctx, pts) { ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#3a3f46'; ctx.stroke(); }
// monitor with a nerve-signal spike of height h (0..1), dashed half line, on a stand
function monitor(ctx, x, y, h, t, o = {}) {
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -26, 150, 52, 90, 6); fillStroke(ctx, '#5b6168', 5); rrect(ctx, -90, 230, 180, 22, 8); fillStroke(ctx, '#5b6168', 5);
  rrect(ctx, -200, -150, 400, 310, 22); fillStroke(ctx, '#3d4349', 8); rrect(ctx, -178, -128, 356, 266, 12); fillStroke(ctx, '#123a3a', 4);
  ctx.save(); rrect(ctx, -178, -128, 356, 266, 12); ctx.clip();
  ctx.strokeStyle = 'rgba(120,255,200,.12)'; ctx.lineWidth = 2; for (let gx = -170; gx < 180; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, -128); ctx.lineTo(gx, 140); ctx.stroke(); }
  const base = 100, full = 190;
  ctx.setLineDash([14, 12]); line(ctx, -178, base - full * .5, 178, base - full * .5, 4, 'rgba(255,255,255,.55)'); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(-178, base);
  for (let i = 0; i <= 120; i++) { const xx = -178 + i * 356 / 120, u = (xx + 20) / 40; const yy = base - full * h * Math.exp(-u * u * 2) + (u > 0 && u < 2 ? full * h * .25 * Math.exp(-((u - 1.2) ** 2) * 3) : 0) + Math.sin(i * 1.7 + t * 20) * 2; ctx.lineTo(xx, yy); }
  ctx.lineWidth = 9; ctx.strokeStyle = o.col || '#5dffb4'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore(); ctx.restore();
}
// blood dots flowing along a polyline at speed v (px/s); a = alpha
function bloodFlow(ctx, pts, t, v, a = 1, gap = 46, r = 11) {
  if (a <= 0) return; let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  ctx.save(); ctx.globalAlpha = clamp(a);
  for (let d = ((v * t) % gap + gap) % gap; d < L; d += gap) { let s = d, i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; } const u = s / seg[i];
    const x = lerp(pts[i][0], pts[i + 1][0], u), y = lerp(pts[i][1], pts[i + 1][1], u); ellipse(ctx, x, y, r * 1.2, r * .85); fillStroke(ctx, '#e0392f', 3.5); }
  ctx.restore();
}

// ---- inside the arm: one nerve fibre with pumps, a blood vessel below, potassium balls ----
const FIB = { y: 560, h: 210, vy: 930 };
function insideBG(ctx, cam, t) {
  applyCam(ctx, cam, .35);
  const g = ctx.createLinearGradient(0, -300, 0, 2000); g.addColorStop(0, '#ffc2c9'); g.addColorStop(1, '#f58da0'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3200);
  const r = rng(11); for (let i = 0; i < 18; i++) { const x = r() * 1400 - 160, y = r() * 2100 - 100, rr = 60 + r() * 120; ellipse(ctx, x, y, rr, rr * .7, r() * 3); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill(); }
  applyCam(ctx, cam, .7);
  for (const [y, w] of [[200, 70], [1450, 90], [1700, 60]]) { rrect(ctx, -600, y, 2300, w, w / 2); fillStroke(ctx, 'rgba(255,214,120,.55)', 5, 'rgba(120,60,60,.5)'); }  // other fibres, far
  applyCam(ctx, cam, 1);
}
// glow 0..1 (charge), pumpSpin = pump angle, pumpOn 0..1
function fibre(ctx, glow, pumpAng, pumpOn, t, sparks = 0) {
  const { y, h } = FIB;
  rrect(ctx, -600, y - h / 2 - 22, 2300, h + 44, 60); fillStroke(ctx, '#f6f1e8', 7);   // insulating sheath
  rrect(ctx, -600, y - h / 2, 2300, h, 50); fillStroke(ctx, mix('#8a7f9a', '#ffd23a', glow), 7);
  if (glow > .05) { const gg = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2); gg.addColorStop(0, `rgba(255,255,220,${.0})`); gg.addColorStop(.5, `rgba(255,255,220,${.55 * glow})`); gg.addColorStop(1, 'rgba(255,255,220,0)'); ctx.fillStyle = gg; ctx.fillRect(-600, y - h / 2, 2300, h); }
  // plus signs inside: the charge
  ctx.save(); ctx.globalAlpha = .25 + .75 * glow; for (let x = 60; x < 1100; x += 120) text(ctx, '+', x + Math.sin(t * 2 + x) * 4, y + 6, 54, '#ffffff', INK, 8); ctx.restore();
  // pumps on the wall
  for (const px of [180, 420, 660, 900]) for (const side of [-1, 1]) {
    const py = y + side * (h / 2 + 4); circle(ctx, px, py, 40); fillStroke(ctx, mix('#9aa3ad', '#3fa35b', pumpOn), 6);
    for (let b = 0; b < 3; b++) { const a = pumpAng * side + b * TAU / 3; ctx.save(); ctx.translate(px, py); ctx.rotate(a); ellipse(ctx, 0, -17, 9, 17); fillStroke(ctx, '#f6f1e8', 4); ctx.restore(); }
    circle(ctx, px, py, 7); ctx.fillStyle = INK; ctx.fill();
  }
  if (sparks > 0) for (let i = 0; i < 6; i++) {  // stray impulses running along the fibre
    const sx = ((t * 520 + i * 260) % 1500) - 200, sy = y + Math.sin(i * 2.3) * h * .25;
    ctx.save(); ctx.globalAlpha = clamp(sparks); ctx.beginPath(); for (let k = 0; k < 6; k++) { const xx = sx - k * 22, yy = sy + (k % 2 ? -18 : 18); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#fff36a'; ctx.stroke(); ctx.restore(); spark(ctx, sx + 14, sy, 30, sparks);
  }
}
function vessel(ctx, t, v, a = 1) {
  const y = FIB.vy; rrect(ctx, -600, y - 70, 2300, 140, 70); fillStroke(ctx, '#ffb3b8', 7);
  bloodFlow(ctx, [[-200, y], [1300, y]], t, v, a, 70, 22);
}
// potassium balls outside the fibre; n shown (0..N), inward 0..1 pushes them to the wall
const KB = (() => { const r = rng(21), a = []; for (let i = 0; i < 26; i++) { const top = i % 2 === 0; a.push({ x: 60 + r() * 960, y: top ? FIB.y - FIB.h / 2 - 70 - r() * 150 : FIB.y + FIB.h / 2 + 70 + r() * 90, ph: r() * 6 }); } return a; })();
function potassium(ctx, n, t, inward = 0) {
  for (let i = 0; i < Math.min(n, KB.length); i++) {
    const b = KB[i], pop = clamp(n - i), wall = b.y < FIB.y ? FIB.y - FIB.h / 2 - 40 : FIB.y + FIB.h / 2 + 40;
    const x = b.x + Math.sin(t * 1.7 + b.ph) * 8, y = lerp(b.y, wall, inward) + Math.cos(t * 1.3 + b.ph) * 8, r = 30 * backOut(pop);
    circle(ctx, x, y, r); fillStroke(ctx, '#8e5cd9', 5); text(ctx, 'K', x, y + 2, r * 1.1, '#ffffff');
  }
}
function battery(ctx, x, y, lvl, a = 1) {  // charge meter
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  rrect(ctx, -90, -44, 180, 88, 16); fillStroke(ctx, '#ffffff', 7); rrect(ctx, 90, -18, 18, 36, 6); fillStroke(ctx, '#ffffff', 6);
  const col = lvl > .5 ? '#3fa35b' : lvl > .25 ? '#f2b52a' : '#e0392f'; if (lvl > .02) { rrect(ctx, -76, -30, 152 * clamp(lvl), 60, 8); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore();
}

// ============ S01 (L01): the hand flops off the bed ============
const SLX = 720, SLY = 700, SLS = 480;  // sleeper's feet (lying), scale
function sleeper(ctx, t, o) { lying(ctx, SLX, SLY, SLS, o); }
const flopA = t => { const u = t - wt(1, 5); return u <= 0 ? .35 : Math.PI / 2 - (Math.PI / 2 - .35) * Math.exp(-3.2 * u) * Math.cos(6.5 * u); };
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(420, 760, 1.4 + .06 * lt, dr[0], dr[1]);
  bedroom(ctx, cam, t); pillow(ctx, 0, SLX - .765 * SLS - 20);
  sleeper(ctx, t, { arms: { L: [flopA(t), .15], R: [.2, -.1] }, legs: { L: [.05, 0], R: [-.05, 0] }, face: { eyes: 'normal', blink: 1, mouth: 'o' } });
  zzz(ctx, SLX - .765 * SLS - 60, 560, t, 1 - ramp(t, wt(1, 5), .3));
  const sw = clamp((t - wt(1, 5)) / 1.2); if (sw > 0 && sw < 1) { const sh = lyPt(SLX, SLY, SLS, -.1, -.535); ctx.save(); ctx.globalAlpha = 1 - sw;
    for (const r of [.3, .36]) { ctx.beginPath(); ctx.arc(sh[0], sh[1], r * SLS, Math.PI * .3, Math.PI * .7); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke(); } ctx.restore(); }
} });

// ============ S02 (L02): the poke that barely registers ============
const PK = { x: 520, y: 1035, s: 640 };
SHOTS.push({ start: S[1], end: S[2], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(470, 760, 1.12 + .06 * lt, dr[0], dr[1]);
  bedroom(ctx, cam, t, { bed: true });
  const tp = wt(2, 1), pokeK = Math.max(0, Math.sin(clamp((t - tp + .1) / .5) * Math.PI)) + Math.max(0, Math.sin(clamp((t - tp - .45) / .4) * Math.PI)) * .8;
  const sway = Math.sin(t * 2.2) * .05, armL = [.06 + sway, 0];
  const el = armPts(PK, 'L', armL)[1], tx = (el[0] - PK.x) / PK.s, ty = (el[1] - PK.y) / PK.s;
  const armR = { ik: [lerp(.22, tx + .03, pokeK), lerp(-.3, ty, pokeK)] };
  const sur = ramp(t, wt(2, 6), .25);
  you(ctx, C(PK, { arms: { L: armL, R: armR }, face: { eyes: sur > 0 ? 'wide' : 'normal', look: [-.6, .7], mouth: sur > 0 ? 'o' : 'flat', browUp: sur, blink: (lt > .9 && lt < 1) ? 1 : 0 } }));
  // limp hand: a pale fuzz round it (no feeling)
  const hand = armPts(PK, 'L', armL)[2]; ctx.save(); ctx.globalAlpha = .55; circle(ctx, hand[0], hand[1], 46 + Math.sin(t * 6) * 3); ctx.setLineDash([10, 10]); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
  if (pokeK > .8) burst(ctx, el[0] - 10, el[1] + 4, 26, 8, '#ffffff', 4, .5);
  qmark(ctx, PK.x + 210, PK.y - PK.s * .98, ramp(t, wt(2, 6), .3));
} });

// ============ S03 (L03): moving the arm, it starts to fizz ============
SHOTS.push({ start: S[2], end: S[3], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(420, 820, 1.45 + .06 * lt, dr[0], dr[1]);
  bedroom(ctx, cam, t);
  const mv = ramp(t, wt(3, 3), .4), wig = Math.sin(t * 9) * .25 * mv;
  const armL = [lerp(.06, 1.2, mv) + wig, lerp(0, -.7, mv)], fz = ramp(t, wt(3, 8), .25);
  you(ctx, C(PK, { arms: { L: armL, R: [.35, -.2] }, face: { eyes: fz > 0 ? 'wide' : 'normal', look: [-.7, .2], mouth: fz > 0 ? 'o' : 'flat', browUp: fz } }));
  const hand = armPts(PK, 'L', armL)[2];
  tingle(ctx, hand[0], hand[1], 50, .25 * ramp(t, wt(3, 6), .3) + .6 * fz, t, 7);
} });

// ============ S04 (L04): night, head on the arm, weight on the nerve ============
const NS = { x: 760, y: 700, s: 480 };
const nightArm = { L: [.25, -.05], R: [Math.PI, 0] };  // R arm stretched overhead, under the head; the forearm sticks out past it
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(380, 660, 1.5 + .12 * ease(clamp(lt / 3)), dr[0], dr[1]);
  const { x, y, s } = NS, hd = lyPt(x, y, s, 0, -.765), hr = .19 * s;
  bedroom(ctx, cam, t, { night: .85 }); pillow(ctx, .85, hd[0] - 40);
  const sh = lyPt(x, y, s, .1, -.535), end = [hd[0] - hr - 70, sh[1]];
  line(ctx, sh[0], sh[1], end[0], end[1], .028 * s, INK); circle(ctx, end[0], end[1], .03 * s); ctx.fillStyle = INK; ctx.fill();   // forearm under the head
  lying(ctx, x, y, s, { arms: nightArm, legs: { L: [.05, 0], R: [-.05, 0] }, face: { eyes: 'normal', blink: 1, mouth: 'flat' } });
  // nerve along the arm, drawn everywhere except over the head
  const on = ramp(t, wt(4, 7), .3);
  ctx.save(); ctx.beginPath(); ctx.rect(-2000, -2000, 5000, 5000); ctx.arc(hd[0], hd[1], hr + 6, 0, TAU, true); ctx.clip();
  ctx.globalAlpha = on; path(ctx, [[sh[0] + 10, sh[1]], end], false); ctx.lineWidth = 40; ctx.strokeStyle = 'rgba(255,240,120,.55)'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore();
  // weight arrow pressing down on the head and the arm under it
  const pr = ramp(t, wt(4, 3), .3), bob = Math.sin(t * 6) * 6 * pr;
  ctx.save(); ctx.globalAlpha = pr; const ax = hd[0], ay = hd[1] - hr - 120 + bob;
  path(ctx, [[ax - 26, ay - 90], [ax + 26, ay - 90], [ax + 26, ay], [ax + 56, ay], [ax, ay + 70], [ax - 56, ay], [ax - 26, ay]]); fillStroke(ctx, '#ff7a3a', 7); ctx.restore();
  if (on > 0) { ctx.save(); ctx.globalAlpha = on * (.6 + .4 * Math.sin(t * 9)); circle(ctx, hd[0] - hr - 10, sh[1], 36); ctx.lineWidth = 8; ctx.strokeStyle = '#ff3b2f'; ctx.stroke(); ctx.restore(); }
} });

// ============ S05 (L05): the squeeze shuts the blood vessel beside the nerve ============
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(380, 700, 1.25 + .04 * lt, dr[0], dr[1]);
  bedroom(ctx, cam, t, { night: .85 }); pillow(ctx, .85, NS.x - .765 * NS.s - 40);
  { const hd = lyPt(NS.x, NS.y, NS.s, 0, -.765), sh = lyPt(NS.x, NS.y, NS.s, .1, -.535), e = [hd[0] - .19 * NS.s - 70, sh[1]]; line(ctx, sh[0], sh[1], e[0], e[1], .028 * NS.s, INK); circle(ctx, e[0], e[1], .03 * NS.s); ctx.fillStyle = INK; ctx.fill(); }
  lying(ctx, NS.x, NS.y, NS.s, { arms: nightArm, legs: { L: [.05, 0], R: [-.05, 0] }, face: { eyes: 'normal', blink: 1, mouth: 'flat' } });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(20,20,60,.35)'; ctx.fillRect(0, 0, W, H);
  // magnified circle
  const cx = 540, cy = 640, R = 330, open = ramp(t, S[4], .25);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(open, open); ctx.translate(-cx, -cy);
  circle(ctx, cx, cy, R + 14); fillStroke(ctx, '#ffffff', 12);
  ctx.save(); circle(ctx, cx, cy, R); ctx.clip();
  ctx.fillStyle = '#ffc2c9'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const sq = ramp(t, wt(5, 3), .35), down = 90 * sq;
  // weight block pressing from above
  rrect(ctx, cx - R, cy - R - 40 + down, 2 * R, 200, 30); fillStroke(ctx, '#9aa3ad', 8); text(ctx, 'weight', cx, cy - R + 90 + down, 50, '#ffffff', INK, 9);
  // nerve cable (yellow) and blood tube (red) side by side; the tube flattens
  rrect(ctx, cx - R - 20, cy + 10, 2 * R + 40, 90, 45); fillStroke(ctx, '#ffd23a', 7);
  const th = lerp(100, 18, sq); rrect(ctx, cx - R - 20, cy + 150 - th / 2 + 40, 2 * R + 40, th, th / 2); fillStroke(ctx, '#ff8a8a', 7);
  if (th > 40) bloodFlow(ctx, [[cx - R, cy + 190], [cx + R, cy + 190]], t, 220 * (1 - sq), 1, 70, 16 * (th / 100));
  else { ctx.save(); ctx.fillStyle = '#e0392f'; for (const xx of [-260, -200, -140]) { ellipse(ctx, cx + xx, cy + 190, 14, 9); ctx.fill(); } ctx.restore(); }
  ctx.restore(); ctx.restore();
  label(ctx, 'nerve', 100, 695, ramp(t, S[4] + .3, .3)); label(ctx, 'blood', 100, 835, ramp(t, wt(5, 6), .3));
} });

// ============ S06 (L06): lab, the cuff on the forearm ============
const VOL = { x: 330, y: 1240, s: 600 }, DOC = { x: 860, y: 1180, s: 600 };
const volArm = { ik: [.42, -.42] };
function labScene(ctx, cam, t, o) {
  lab(ctx, cam, t, { clock: o.clock || 0 });
  const arm = armPts(VOL, 'R', volArm);
  you(ctx, C(VOL, { arms: { L: [.25, -.1], R: volArm }, face: o.volFace || { eyes: 'normal', look: [.8, .3], mouth: 'flat' } }));
  sci(ctx, C(DOC, { arms: { L: { ik: [-.3, -.48] }, R: [.3, -.1] }, face: o.docFace || { eyes: 'normal', look: [-.8, .4], mouth: 'smile' } }));
  bench(ctx, 980);
  const lowest = arm[2]; const cuffBot = cuff(ctx, arm[1], arm[2], o.swell || 0, .45);
  const docHand = armPts(DOC, 'L', { ik: [-.3, -.48] })[2];
  tube(ctx, [cuffBot, [cuffBot[0] + 40, cuffBot[1] + 60], [docHand[0] - 40, docHand[1] + 80], [docHand[0], docHand[1] + 30]]);
  bulb(ctx, docHand[0], docHand[1] + 30, o.sq || 0);
  return { arm, docHand };
}
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(580, 820, 1.2 + .06 * lt, dr[0], dr[1]);
  const pumping = clamp((t - wt(6, 9)) / .2), sq = pumping * Math.max(0, Math.sin((t - wt(6, 9)) * 9));
  labScene(ctx, cam, t, { swell: ramp(t, wt(6, 9), 1.2), sq });
} });

// ============ S07 (L07): the signal drops by half, clock sweeps ============
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 900, 1.05 + .04 * lt, dr[0], dr[1]);
  const fall = ramp(t, wt(7, 6), 1.1), clock = TAU * 2 * ease(clamp((t - wt(7, 6)) / 2));
  labScene(ctx, cam, t, { swell: 1, clock, volFace: { eyes: 'normal', look: [.4, -.5], mouth: 'flat' }, docFace: { eyes: 'normal', look: [-.3, -.6], mouth: 'flat' } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  monitor(ctx, 540, 520, lerp(1, .5, fall), t);
  label(ctx, 'half · about 10 min', 200, 250, ramp(t, wt(7, 8), .3));
} });

// ============ S08 (L08): cuff off, blood rushes back along the arm ============
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(520, 900, 1.15 + .05 * lt, dr[0], dr[1]);
  const off = ramp(t, wt(8, 3), .45);
  const { arm } = labScene(ctx, cam, t, { swell: 1 - off, volFace: { eyes: 'normal', look: [.8, .3], mouth: 'smile' } });
  applyCam(ctx, cam, 1);
  if (off > .2) for (let i = 0; i < 3; i++) puff(ctx, lerp(arm[1][0], arm[2][0], .45) + 60 + i * 30 + lt * 60, arm[1][1] - 50 - i * 30 - lt * 40, 22, t, '#ffffff', i + 2, (1 - ramp(t, wt(8, 3) + .6, .6)) * .9);
  const rush = ramp(t, wt(8, 7), .4);
  bloodFlow(ctx, [arm[0], arm[1], arm[2]], t, 420, rush, 34, 10);
} });

// ============ S09 (L09): the signal climbs back past halfway ============
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 900, 1.08 - .03 * lt, dr[0], dr[1]);
  const { arm } = labScene(ctx, cam, t, { swell: 0, volFace: { eyes: 'normal', look: [.4, -.5], mouth: 'smile' } });
  applyCam(ctx, cam, 1); bloodFlow(ctx, [arm[0], arm[1], arm[2]], t, 300, 1, 34, 10);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const up = kf(t, [[wt(9, 2), 0], [wt(9, 3) + .6, 1, backOut]]);
  monitor(ctx, 540, 520, lerp(.5, .78, up), t);
  label(ctx, 'halfway · under 1 min', 160, 250, ramp(t, wt(9, 3), .3));
} });

// ============ S10 (L10): pins and needles burst over the hand ============
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const dr = shake(t, 3 + 5 * ramp(t, wt(10, 8), .3), 1.4, 3), cam = zoomAt(600, 900, 1.6 + .08 * lt, dr[0], dr[1]);
  const hit = ramp(t, wt(10, 8), .25);
  const { arm } = labScene(ctx, cam, t, { swell: 0, volFace: hit > 0 ? { eyes: 'wide', look: [.8, .5], mouth: 'teeth', browUp: 1 } : { eyes: 'normal', look: [.8, .4], mouth: 'flat' },
    docFace: hit > 0 ? { eyes: 'wide', look: [-.8, .3], mouth: 'o', browUp: 1 } : undefined });
  applyCam(ctx, cam, 1);
  tingle(ctx, arm[2][0], arm[2][1] - 10, 70, ramp(t, wt(10, 6), .4) * (.6 + .4 * hit), t, 5);
  tingle(ctx, lerp(arm[1][0], arm[2][0], .5), lerp(arm[1][1], arm[2][1], .5) - 10, 55, hit, t + .3, 9);
} });

// timeline of the fibre state (continuous across S11-S16)
const T_STOP = wt(12, 4) - .2;            // pumps stop on "stall"
const T_RE = wt(15, 5);                   // pumps start on "start"
const pumpAng = t => { const d = .8, u = clamp((t - T_STOP) / d); let a = 5 * (Math.min(t, T_STOP) + d * (u - u * u / 2));
  if (t > T_RE) { const dt = t - T_RE; a += 5 * (dt < .5 ? dt * dt : dt - .25); } return a; };
const pumpOn = t => (1 - ramp(t, T_STOP, .8)) + ramp(t, T_RE, .5);
const kCount = t => 26 * ease(clamp((t - wt(13, 0)) / Math.max(.6, wt(13, 6) - wt(13, 0))));
const charge = t => clamp(1 - .15 * ramp(t, T_STOP, .8) - .85 * ramp(t, wt(13, 7), 1.2)) * (1 - ramp(t, wt(14, 5), .4)) + .45 * ramp(t, T_RE, .6);
const flowA = t => 1 - .5 * ramp(t, wt(12, 0), .4) + .5 * ramp(t, wt(15, 1), .4);
const flowV = t => 260 * (1 - ramp(t, wt(12, 0), .4)) + 420 * ramp(t, wt(15, 1), .5);
function inside(ctx, t, lt, o = {}) {
  const dr = drift(t, 2), cam = zoomAt(540, 700, (o.z || 1.05) + .04 * lt, dr[0] + (o.pan || 0), dr[1]);
  insideBG(ctx, cam, t);
  vessel(ctx, t, flowV(t), flowA(t));
  const push = o.push || 0; potassium(ctx, kCount(t) * (1 - .6 * push), t, push);
  fibre(ctx, charge(t), pumpAng(t), clamp(pumpOn(t)), t, o.sparks || 0);
  ctx.save(); ctx.translate(0, 1480); ctx.scale(1, .7); ctx.translate(-120, -FIB.y); fibre(ctx, charge(t), -pumpAng(t) + 1, clamp(pumpOn(t)), t + 1.3, (o.sparks || 0) * .8); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  battery(ctx, 790, 250, charge(t), o.bat == null ? 1 : o.bat);
  return cam;
}
// S11 (L11): the fibre, its pumps and its charge
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  inside(ctx, t, lt, { pan: -30 * lt, bat: ramp(t, wt(11, 6), .3) });
  label(ctx, 'nerve fibre', 130, 250, ramp(t, wt(11, 4), .3));
  if (t > wt(11, 1) && t < wt(11, 1) + .9) { ctx.save(); ctx.globalAlpha = 1 - clamp((t - wt(11, 1)) / .9); const cam = zoomAt(540, 700, 1.05 + .04 * lt, -30 * lt, 0); applyCam(ctx, cam, 1);
    for (const px of [180, 420, 660, 900]) for (const sd of [-1, 1]) { circle(ctx, px, FIB.y + sd * (FIB.h / 2 + 4), 58); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke(); } ctx.restore(); }
} });
// S12 (L12): no blood, the pumps stall
SHOTS.push({ start: S[11], end: S[12], tr: 'cut', draw(ctx, lt, t) { inside(ctx, t, lt, { z: 1.1 }); } });
// S13 (L13): potassium piles up, the charge drains
SHOTS.push({ start: S[12], end: S[13], tr: 'cut', draw(ctx, lt, t) {
  inside(ctx, t, lt, { z: 1.08 - .03 * lt });
  label(ctx, 'potassium', 130, 250, ramp(t, wt(13, 0), .3));
} });
// S14 (L14): the fibre goes quiet, the hand goes numb (inset)
SHOTS.push({ start: S[13], end: S[14], tr: 'cut', draw(ctx, lt, t) {
  inside(ctx, t, lt, { z: 1.04 + .04 * lt });
  const numb = ramp(t, wt(14, 9), .35);
  if (numb > 0) { const ix = 790, iy = 1450, k = backOut(numb); ctx.save(); ctx.translate(ix, iy); ctx.scale(k, k);
    circle(ctx, 0, 0, 150); fillStroke(ctx, '#ffe9c4', 8); ctx.save(); circle(ctx, 0, 0, 150); ctx.clip();
    ctx.save(); ctx.rotate(.5); rrect(ctx, -260, -45, 220, 90, 30); fillStroke(ctx, '#3d6fd6', 7); ctx.fillStyle = '#cfe0ff'; for (let i = 0; i < 3; i++) ctx.fillRect(-250 + i * 70, -45, 30, 90); rrect(ctx, -260, -45, 220, 90, 30); fillStroke(ctx, null, 7);
    for (let f = 0; f < 4; f++) { rrect(ctx, 30, -48 + f * 26, 85 - Math.abs(f - 1.5) * 10, 22, 11); fillStroke(ctx, '#b9c0c8', 5); }
    rrect(ctx, -50, -55, 100, 110, 40); fillStroke(ctx, '#b9c0c8', 6); rrect(ctx, -20, -95, 26, 60, 13); fillStroke(ctx, '#b9c0c8', 5); ctx.restore();
    ctx.restore(); ctx.restore();
    zzz(ctx, ix + 30, iy - 60, t, numb); }
} });
// S15 (L15-L16, one continuous shot): blood returns, the pumps start up, then the extra potassium sets the fibres firing
SHOTS.push({ start: S[14], end: S[16], tr: 'cut', draw(ctx, lt, t) {
  const push = ramp(t, wt(16, 3), .6), fire = ramp(t, wt(16, 8), .25), d = S[16] - S[14];
  inside(ctx, t, lt, { push, sparks: fire, z: 1.14 - .1 * ease(clamp(lt / d)), pan: 40 * Math.sin(lt * .8) });
  if (fire > 0) for (let i = 0; i < 5; i++) spark(ctx, 160 + i * 190, FIB.y + Math.sin(t * 9 + i) * 60, 40 + 10 * Math.sin(t * 13 + i), fire);
} });

// ============ S17 (L17): back in the bedroom, sparks up the arm to the head ============
const WK = { x: 540, y: 1035, s: 620 };
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const d = S[17] - S[16], dr = drift(t, 3), cam = zoomAt(540, 760, 1.15 - .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  bedroom(ctx, cam, t);
  const shakeA = .55 + Math.sin(t * 14) * .25, armR = [shakeA, -.6 + Math.sin(t * 14 + 1) * .3], armL = [.3, -.1];
  const pin2 = ramp(t, wt(17, 7), .3);
  you(ctx, C(WK, { arms: { L: armL, R: armR }, face: { eyes: pin2 > 0 ? 'squint' : 'wide', look: [.6, .4], mouth: pin2 > 0 ? 'grin' : 'o', browUp: .6 } }));
  const p = armPts(WK, 'R', armR), head = [WK.x, WK.y - .765 * WK.s];
  const nerve = [p[2], p[1], p[0], [WK.x + .05 * WK.s, WK.y - .6 * WK.s], [WK.x + .2 * WK.s, WK.y - .72 * WK.s]];
  ctx.save(); path(ctx, nerve, false); ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(255,240,120,.5)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore();
  const seg = []; let L = 0; for (let j = 1; j < nerve.length; j++) { seg.push(Math.hypot(nerve[j][0] - nerve[j - 1][0], nerve[j][1] - nerve[j - 1][1])); L += seg[j - 1]; }
  for (let i = 0; i < 4; i++) { let s = ((t * 1.6 + i / 4) % 1) * L, j = 0; while (j < seg.length - 1 && s > seg[j]) { s -= seg[j]; j++; } const q = s / seg[j];
    spark(ctx, lerp(nerve[j][0], nerve[j + 1][0], q), lerp(nerve[j][1], nerve[j + 1][1], q), 26, 1); }
  const glow = ramp(t, wt(17, 1), .3); ctx.save(); ctx.globalAlpha = glow * (.5 + .3 * Math.sin(t * 8)); circle(ctx, head[0], head[1], .19 * WK.s + 30); ctx.lineWidth = 14; ctx.strokeStyle = '#fff36a'; ctx.stroke(); ctx.restore();
  tingle(ctx, p[2][0], p[2][1], 80, .5 + .5 * pin2, t, 13);
} });

// ---------------- sound ----------------
sfx('boing_soft', wt(1, 5), .3);           // the hand flops off the bed
sfx('tap_wall_soft', wt(2, 1) + .2, .3);   // poke
sfx('sparkle_soft', wt(3, 8), .25);        // it starts to fizz
sfx('pressure_creak', wt(4, 3), .25);      // weight presses
sfx('squish_soft', wt(5, 3), .3);          // the blood tube squeezed shut
sfx('hose_pump_chug', wt(6, 9), .3);       // bulb squeezed, cuff swells
sfx('signal_fade_crackle', wt(7, 6), .25); // signal shrinks
sfx('steam_hiss_soft', wt(8, 3), .35);     // cuff comes off
sfx('bars_rise_soft', wt(9, 2), .25);      // signal climbs back
sfx('sparkle_soft', wt(10, 8), .35);       // strong pins and needles
sfx('soft_thud', wt(12, 4), .25);          // pumps stall
sfx('POP', wt(16, 8), .3);                 // fibres fire
bed('near_silent_room_air', S[0], S[5], .12);
bed('room_tone_paper', S[5], S[10], .12);
bed('inside_kernel_hum', S[10], S[16], .14);
bed('near_silent_room_air', S[16], S[17], .12);
tension(S[11], S[14]);  // L12-L14: the pumps stall and the hand goes numb
