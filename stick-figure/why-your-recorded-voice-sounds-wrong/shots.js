// ---------- Why your voice sounds wrong on a recording (StickFolkFacts, everyday) ----------
// 12 narration lines in 12 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Cast (2 faces in the whole video): YOU (green shirt, yellow cap) and RESEARCHER (lab coat, headphones as the role hat).
// The 80 raters are faceless silhouettes with headphones; the hidden rater is the one with yellow headphones.
// No invented numbers: the study's scores are drawn as bars and a podium without values.
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];
const blinkAt = (lt, a) => (lt > a && lt < a + .1) ? 1 : 0;

// ---------- costumes drawn for this video ----------
HATS.ycap = (ctx, hx, hy, hr, lw) => cap(ctx, hx, hy, hr, '#f5c518', lw);
HATS.phones = (ctx, hx, hy, hr, lw) => {   // studio headphones (the researcher's role hat)
  ctx.beginPath(); ctx.arc(hx, hy - hr * .05, hr * 1.12, Math.PI + .25, -.25); ctx.lineWidth = .04; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(hx, hy - hr * .05, hr * 1.12, Math.PI + .25, -.25); ctx.lineWidth = .022; ctx.strokeStyle = '#7a4bc4'; ctx.stroke();
  for (const sx of [-1, 1]) { rrect(ctx, hx + sx * hr * 1.05 - .035, hy - .05, .07, .12, .03); fillStroke(ctx, '#7a4bc4', lw); }
};
const labcoat = (ctx, { tTop }) => {
  ctx.fillStyle = '#9fd0ff'; path(ctx, [[-.04, tTop], [.04, tTop], [0, tTop + .12]]); ctx.fill();
  line(ctx, 0, tTop + .12, 0, -.28, .006, '#c9d2d8');
  ctx.fillStyle = '#c9d2d8'; for (let i = 0; i < 3; i++) { circle(ctx, .018, tTop + .16 + i * .055, .007); ctx.fill(); }
  rrect(ctx, -.09, tTop + .1, .05, .04, .006); fillStroke(ctx, '#eef3f5', .005); line(ctx, -.075, tTop + .095, -.072, tTop + .125, .008, '#e0392f');
};
const YOU = { cols: ['#3fa35b', '#3fa35b'], hat: 'ycap', belt: false };
const RES = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'phones', belt: false, vest: '#dfe6ea', outfit: labcoat };
// world position of a hand target given in character units (feet origin), for drawing props in world space
const handW = (x, y, s, tx, ty, flip = 1) => [x + tx * s * flip, y + ty * s];

// ---------- props ----------
function phone(ctx, x, y, s, o = {}) {   // smartphone, centre (x, y), s = height in px
  const w = s * .52; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  rrect(ctx, -w / 2, -s / 2, w, s, s * .1); fillStroke(ctx, '#2d2b31', Math.max(4, s * .04));
  rrect(ctx, -w / 2 + s * .05, -s / 2 + s * .08, w - s * .1, s * .84, s * .04); ctx.fillStyle = '#d6eef7'; ctx.fill();
  // play bar and a small waveform on the screen
  const sw = w - s * .2; ctx.fillStyle = '#2f63c9';
  for (let i = 0; i < 9; i++) { const hh = s * (.05 + .12 * Math.abs(Math.sin(i * 1.7 + (o.t || 0) * 6 * (o.play ? 1 : 0)))); ctx.fillRect(-sw / 2 + i * sw / 9, -hh / 2 - s * .06, sw / 14, hh); }
  path(ctx, [[-s * .06, s * .16], [-s * .06, s * .3], [s * .07, s * .23]]); fillStroke(ctx, '#3fa35b', Math.max(2, s * .02));
  ctx.restore();
}
// sound arcs leaving a point in direction dir (radians); col, n arcs, travelling with t
function soundArcs(ctx, x, y, dir, t, a = 1, col = '#ffd23a', o = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineCap = 'round';
  const n = o.n || 3, sp = o.sp || 1, r0 = o.r0 || 30, span = o.span || .7, step = o.step || 34, lw = o.lw || 10;
  for (let k = 0; k < n; k++) {
    const ph = ((t * sp + k / n) % 1), r = r0 + ph * step * n;
    ctx.globalAlpha = clamp(a) * (1 - ph * .7);
    ctx.beginPath(); ctx.arc(x, y, r, dir - span, dir + span); ctx.lineWidth = lw + 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, dir - span, dir + span); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
  }
  ctx.restore();
}
// a wave line from x0 to x1 at y: amp, wavelength, thickness
function wave(ctx, x0, x1, y, amp, len, lw, col, t = 0, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.beginPath();
  for (let x = x0; x <= x1; x += 4) { const yy = y + Math.sin((x - x0) / len * TAU - t * 6) * amp; x === x0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = lw + 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
}
function cassette(ctx, x, y, s, col = '#c9ced6', o = {}) {   // a recording: small tape cassette, centre (x, y), s = width
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); const h = s * .62;
  if (o.glow > 0) { ctx.save(); ctx.globalAlpha = clamp(o.glow); const g = ctx.createRadialGradient(0, 0, 4, 0, 0, s * 1.1); g.addColorStop(0, 'rgba(255,220,80,.9)'); g.addColorStop(1, 'rgba(255,220,80,0)'); ctx.fillStyle = g; ctx.fillRect(-s * 1.2, -s * 1.2, s * 2.4, s * 2.4); ctx.restore(); }
  rrect(ctx, -s / 2, -h / 2, s, h, s * .08); fillStroke(ctx, col, Math.max(3, s * .045));
  rrect(ctx, -s * .36, -h * .3, s * .72, h * .38, s * .04); fillStroke(ctx, '#fffaf0', Math.max(2, s * .03));
  for (const sx of [-1, 1]) { circle(ctx, sx * s * .17, -h * .11, s * .08); fillStroke(ctx, '#3d4349', Math.max(2, s * .025)); }
  path(ctx, [[-s * .3, h / 2], [-s * .22, h * .22], [s * .22, h * .22], [s * .3, h / 2]], false); ctx.lineWidth = Math.max(2, s * .03); ctx.strokeStyle = INK; ctx.stroke();
  if (o.star) star5(ctx, s * .32, -h * .32, s * .12, 0, '#ffd23a');
  ctx.restore();
}
// faceless rater: silhouette with headphones; col = headphone colour
function rater(ctx, x, y, s, col = '#9aa3ad', o = {}) {
  drawStick(ctx, { x, y, s, sil: o.sil || '#5b4a7a', shadow: false, arms: o.arms || { L: [.3, -.2], R: [.3, -.2] }, legs: o.legs, lean: o.lean || 0, alpha: o.alpha });
  const hx = x + Math.sin(o.lean || 0) * .765 * s, hy = y - .765 * s, hr = .19 * s;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.15, Math.PI + .2, -.2); ctx.lineWidth = Math.max(3, s * .03); ctx.strokeStyle = col; ctx.stroke();
  for (const sx of [-1, 1]) { rrect(ctx, hx + sx * hr * 1.08 - s * .035, hy - s * .05, s * .07, s * .12, s * .03); fillStroke(ctx, col, Math.max(2, s * .012)); }
  ctx.restore();
}
function bigQ(ctx, x, y, a, sc = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)) * sc; ctx.scale(k, k); text(ctx, '?', 0, 0, 170, '#ffd23a', INK, 18, 'Poppins', 800); ctx.restore(); }
function redX(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)); ctx.scale(k, k); for (const [w, c] of [[40, INK], [24, '#e0392f']]) { line(ctx, -r, -r, r, r, w, c); line(ctx, r, -r, -r, r, w, c); } ctx.restore(); }
function bubble(ctx, x, y, w, h, tailX, tailY, a = 1, col = '#ffffff') {   // thought bubble with dots to (tailX, tailY)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const k = .8 + .2 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
  ellipse(ctx, x, y, w / 2, h / 2); fillStroke(ctx, col, 8);
  for (let i = 1; i <= 2; i++) { const px = lerp(x, tailX, .55 + i * .17), py = lerp(y + h / 2, tailY, .3 + i * .3); circle(ctx, px, py, 18 - i * 5); fillStroke(ctx, col, 6); }
  ctx.restore();
}

// ---------- living room (side view) ----------
function room(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .45);
  const g = ctx.createLinearGradient(0, -200, 0, 1000); g.addColorStop(0, '#ffe2a8'); g.addColorStop(1, '#ffcf86'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2000);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -900; x < 2000; x += 110) ctx.fillRect(x, -900, 50, 2000);
  const wx = 560, wy = 190, ww = 400, wh = 420;
  rrect(ctx, wx - 22, wy - 22, ww + 44, wh + 44, 18); fillStroke(ctx, '#ffffff', 8);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 8); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawSun(ctx, wx + 300, wy + 110, 46, t, .8);
  drawCloud(ctx, wx + 100 + (t * 8) % 120, wy + 140, 48, 3, .95);
  ctx.fillStyle = '#6dbb5e'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = 0; x <= ww; x += 20) ctx.lineTo(wx + x, wy + wh - 100 - 30 * Math.sin(x * .02)); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4f9a3e'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = 0; x <= ww; x += 20) ctx.lineTo(wx + x, wy + wh - 45 - 18 * Math.sin(x * .035 + 1)); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
  ctx.restore();
  line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 12, '#ffffff'); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 12, '#ffffff');
  rrect(ctx, wx, wy, ww, wh, 8); fillStroke(ctx, null, 7);
  // picture frames and a lamp on the left wall
  for (const [x, y, w, h, c] of [[90, 230, 150, 120, '#e8619a'], [270, 300, 110, 140, '#55b8ea']]) { rrect(ctx, x, y, w, h, 6); fillStroke(ctx, '#ffffff', 7); rrect(ctx, x + 16, y + 16, w - 32, h - 32, 4); fillStroke(ctx, c, 4); }
  ctx.fillStyle = '#e9b36f'; ctx.fillRect(-900, 760, 2900, 40); line(ctx, -900, 760, 2000, 760, 5);
  applyCam(ctx, cam, 1);
  // floor and a sofa behind the character
  ctx.fillStyle = '#c98a4a'; ctx.fillRect(-900, 800, 2900, 1600);
  ctx.strokeStyle = 'rgba(110,60,20,.3)'; ctx.lineWidth = 5; for (let x = -900; x < 2000; x += 150) { ctx.beginPath(); ctx.moveTo(x, 800); ctx.lineTo(x - 260, 2400); ctx.stroke(); }
  rrect(ctx, -160, 600, 560, 230, 40); fillStroke(ctx, '#2f63c9', 8);
  rrect(ctx, -140, 700, 520, 120, 30); fillStroke(ctx, '#4a7fe0', 7);
  rrect(ctx, 360, 640, 80, 190, 30); fillStroke(ctx, '#2f63c9', 8);
  // rug in the foreground (below the caption band)
  ellipse(ctx, 560, 1420, 620, 150); fillStroke(ctx, '#e8619a', 8); ellipse(ctx, 560, 1420, 480, 100); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd1e3'; ctx.stroke();
  if (o.front) o.front(ctx);
  roomFront(ctx, t);
}

// near foreground below the caption band: a coffee table with a mug and a book, a potted plant
function roomFront(ctx, t) {
  rrect(ctx, 120, 1380, 560, 50, 14); fillStroke(ctx, '#9a6234', 8);
  for (const lx of [160, 640]) { rrect(ctx, lx - 14, 1430, 28, 300, 8); fillStroke(ctx, '#8a5530', 7); }
  rrect(ctx, 200, 1330, 160, 50, 6); fillStroke(ctx, '#2f63c9', 6); rrect(ctx, 215, 1300, 140, 32, 6); fillStroke(ctx, '#e0392f', 6);
  rrect(ctx, 470, 1290, 80, 92, 14); fillStroke(ctx, '#ffffff', 7); ctx.beginPath(); ctx.arc(556, 1336, 24, -1.2, 1.2); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  for (let k = 0; k < 2; k++) { const ph = ((t * .5 + k * .5) % 1); ctx.save(); ctx.globalAlpha = 1 - ph; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const yy = 1280 - i * 9 - ph * 40, xx = 500 + k * 22 + Math.sin(i * .8 + t * 3) * 6; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); }
  // plant pot on the right
  ctx.beginPath(); ctx.moveTo(820, 1500); ctx.lineTo(1000, 1500); ctx.lineTo(975, 1720); ctx.lineTo(845, 1720); ctx.closePath(); fillStroke(ctx, '#f07a2a', 8);
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .35 + Math.sin(t * 1.5 + i) * .03; ctx.save(); ctx.translate(910, 1500); ctx.rotate(a + Math.PI / 2); ellipse(ctx, 0, -110, 34, 110); fillStroke(ctx, i % 2 ? '#3f9a4a' : '#4fb35a', 7); ctx.restore(); }
}
function studioFront(ctx, t) {   // speaker cabinets and a cable on the floor
  for (const [x, w, h] of [[30, 200, 340], [850, 200, 300]]) {
    rrect(ctx, x, 1700 - h, w, h, 18); fillStroke(ctx, '#3d4349', 8);
    circle(ctx, x + w / 2, 1700 - h * .68, w * .3); fillStroke(ctx, '#20242a', 7); circle(ctx, x + w / 2, 1700 - h * .68, w * .12); fillStroke(ctx, '#7a4bc4', 5);
    circle(ctx, x + w / 2, 1700 - h * .22, w * .16); fillStroke(ctx, '#20242a', 6);
  }
  ctx.beginPath(); ctx.moveTo(230, 1560); ctx.bezierCurveTo(400, 1700, 520, 1450, 650, 1600); ctx.bezierCurveTo(740, 1700, 800, 1560, 850, 1600); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#e8619a'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.2)'; ellipse(ctx, 540, 1800, 420, 60); ctx.fill();
}
// ---------- listening studio (side view) ----------
function studio(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .45);
  const g = ctx.createLinearGradient(0, -200, 0, 900); g.addColorStop(0, '#bfe9f2'); g.addColorStop(1, '#8fd6e6'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 1900);
  // colourful foam panels
  const cols = ['#f2b52a', '#e8619a', '#7a4bc4', '#3fa35b', '#f07a2a'];
  for (let i = -4; i < 12; i++) for (let j = 0; j < 2; j++) {
    const x = i * 150 + (j % 2) * 75, y = 170 + j * 190; rrect(ctx, x, y, 130, 160, 16); fillStroke(ctx, cols[(i + j * 2 + 20) % 5], 6);
    ctx.save(); rrect(ctx, x, y, 130, 160, 16); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.08)'; for (let k = 0; k < 4; k++) ctx.fillRect(x, y + 20 + k * 38, 130, 14); ctx.restore();
  }
  // big window to the control room with sky beyond
  const wx = 300, wy = 560, ww = 480, wh = 180;
  rrect(ctx, wx - 16, wy - 16, ww + 32, wh + 32, 14); fillStroke(ctx, '#3d4349', 7);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 8); ctx.clip(); const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawCloud(ctx, wx + 140 + (t * 7) % 160, wy + 70, 40, 4, .95); ctx.fillStyle = 'rgba(255,255,255,.25)'; path(ctx, [[wx + 60, wy], [wx + 120, wy], [wx + 40, wy + wh], [wx - 20, wy + wh]]); ctx.fill(); ctx.restore();
  rrect(ctx, wx, wy, ww, wh, 8); fillStroke(ctx, null, 6);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#5b6fb8'; ctx.fillRect(-900, 860, 2900, 1700);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 900; y < 2400; y += 120) ctx.fillRect(-900, y, 2900, 50);
  line(ctx, -900, 860, 2000, 860, 6);
  if (o.front) o.front(ctx);
  studioFront(ctx, t);
}

// ---------- see-through head (profile, facing right) ----------
const HD = { x: 500, y: 640, r: 290 };
const EAR = [HD.x - 70, HD.y + 30], COCH = [HD.x - 10, HD.y + 40], MOUTH = [HD.x + 262, HD.y + 140];
function headBG(ctx, cam, t) {
  applyCam(ctx, cam, .3);
  const g = ctx.createLinearGradient(0, -300, 0, 1300); g.addColorStop(0, '#3ea6ee'); g.addColorStop(1, '#d6f1fb'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2400);
  drawSun(ctx, 920, 200, 60, t, .7);
  drawCloud(ctx, 120 + t * 6, 200, 90, 2, .95); drawCloud(ctx, 1000 + t * 4, 470, 70, 6, .9);
  applyCam(ctx, cam, .6);
  ctx.fillStyle = '#86c95f'; ctx.beginPath(); ctx.moveTo(-900, 1100); for (let x = -900; x <= 2000; x += 30) ctx.lineTo(x, 1000 - 40 * Math.sin(x * .006) - 20 * Math.sin(x * .02)); ctx.lineTo(2000, 2600); ctx.lineTo(-900, 2600); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.stroke();
  for (const [x, y, r, sd] of [[60, 1010, 60, 1], [1030, 1000, 70, 2]]) treeTop(ctx, x, y, r, sd, .6);
  applyCam(ctx, cam, 1);
}
function seeHead(ctx, t, o = {}) {
  const { x, y, r } = HD;
  rrect(ctx, x - 230, y + 320, 460, 600, 120); fillStroke(ctx, '#3fa35b', 9);
  rrect(ctx, x - 60, y + 220, 120, 140, 30); fillStroke(ctx, HEAD, 8);
  circle(ctx, x, y, r); fillStroke(ctx, HEAD, 10);
  // nose
  ctx.beginPath(); ctx.moveTo(x + r * .93, y - r * .02); ctx.quadraticCurveTo(x + r * 1.18, y + r * .12, x + r * .95, y + r * .25); fillStroke(ctx, HEAD, 9);
  // see-through skull and jaw (pale bone colour)
  ctx.save(); circle(ctx, x, y, r - 8); ctx.clip();
  circle(ctx, x - 6, y - 10, r - 26); ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(214,196,160,.8)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - r * .15, y + r * .25); ctx.quadraticCurveTo(x + r * .2, y + r * .8, x + r * .85, y + r * .55); ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(214,196,160,.8)'; ctx.stroke();
  ctx.restore();
  // face on the right: eye, brow, mouth
  circle(ctx, x + r * .6, y - r * .1, 30); fillStroke(ctx, '#ffffff', 7); circle(ctx, x + r * .67, y - r * .1, 13); ctx.fillStyle = INK; ctx.fill();
  line(ctx, x + r * .46, y - r * .33, x + r * .74, y - r * .31, 9);
  const m = o.mouth || 'flat';
  if (m === 'o') { ellipse(ctx, x + r * .84, y + r * .48, 18, 24); fillStroke(ctx, '#5a1e24', 7); }
  else line(ctx, x + r * .72, y + r * .48, x + r * .9, y + r * .48, 9);
  // yellow cap high on the head, brim above the eye
  ctx.save(); circle(ctx, x, y, r + 30); ctx.clip();
  ctx.beginPath(); ctx.arc(x, y + r * .05, r * 1.03, Math.PI + .5, -.5); ctx.closePath(); fillStroke(ctx, '#f5c518', 9); ctx.restore();
  ellipse(ctx, x + r * .98, y - r * .52, r * .5, r * .1, .12); fillStroke(ctx, '#f5c518', 9);
  // outer ear
  ctx.beginPath(); ctx.ellipse(EAR[0] - 20, EAR[1], 38, 60, 0, 0, TAU); fillStroke(ctx, HEAD, 8);
  ctx.beginPath(); ctx.arc(EAR[0] - 18, EAR[1], 20, -1.6, 1.6, true); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  // inner ear: small pink snail just inside the ear, in a soft circle
  ctx.save(); ctx.translate(COCH[0] + 30, COCH[1]);
  circle(ctx, 0, 0, 44); ctx.fillStyle = 'rgba(255,190,210,.45)'; ctx.fill();
  ctx.beginPath(); for (let a = 0; a < 10; a += .2) { const rr = 3 + a * 2.6; const px = Math.cos(a) * rr, py = Math.sin(a) * rr * .8; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#ff6f98'; ctx.stroke(); ctx.restore();
}
// air path: from the mouth out in front, round above the head and down to the ear opening (outside the head)
const AIRP = [[MOUTH[0] + 50, MOUTH[1]], [HD.x + 470, HD.y + 10], [HD.x + 380, HD.y - 400], [HD.x - 20, HD.y - 440], [HD.x - 380, HD.y - 180], [EAR[0] - 70, EAR[1]]];
// skull path: inside, from the mouth back along the jaw to the inner ear
const BONEP = [[MOUTH[0] - 40, MOUTH[1] + 5], [HD.x + 140, HD.y + 175], [HD.x + 50, HD.y + 110], [COCH[0] + 50, COCH[1] + 10]];
function curvePts(P, n = 60) {   // Catmull-Rom through the points
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3))); }
  }
  out.push(P[P.length - 1]); return out;
}
const AIRC = curvePts(AIRP), BONEC = curvePts(BONEP);
function pathDraw(ctx, pts, p, col, lw, o = {}) {   // draw the first p (0..1) of a point path; wavy if o.wig
  if (p <= 0) return; const n = Math.max(2, Math.floor(pts.length * clamp(p)));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    let [px, py] = pts[i];
    if (o.wig) { const j = Math.min(i + 1, pts.length - 1), dx = pts[j][0] - pts[Math.max(0, i - 1)][0], dy = pts[j][1] - pts[Math.max(0, i - 1)][1], l = Math.hypot(dx, dy) || 1; const w = Math.sin(i * o.wigF - (o.t || 0) * 10) * o.wig; px += -dy / l * w; py += dx / l * w; }
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.lineWidth = lw + 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
  ctx.restore();
  if (o.head && p < 1) { const q = pts[n - 1]; circle(ctx, q[0], q[1], lw * .9); fillStroke(ctx, col, 6); }
}
const AIRCOL = '#55b8ea', BONECOL = '#f07a2a';

// ======================= SHOTS =======================

// S01 (L01): YOU in the living room plays back a voice message; arcs already pour from the phone; on "stranger" YOU recoils
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const d = S[1] - S[0], dr = drift(t, 3), tS = wt(1, 15);
  const z = kf(t, [[0, 1.0], [wt(1, 6), 1.08], [tS, 1.18], [S[1], 1.24]]);
  const cam = zoomAt(520, 700, z, dr[0], dr[1]);
  room(ctx, cam, t);
  const rec = ramp(t, tS - .05, .25), x = 470, y = 1020, s = 520;
  const tgt = [lerp(.33, .35, rec), lerp(-.66, -.6, rec)];
  drawStick(ctx, C(YOU, { x, y, s, lean: -.12 * rec, headTilt: -.1 * rec,
    arms: { L: [.3 + .4 * rec, -.3 - .5 * rec], R: { ik: tgt } },
    face: { eyes: rec > .5 ? 'wide' : 'normal', look: [.8, .1], mouth: rec > .5 ? 'frown' : 'flat', brow: true, browUp: rec, blink: blinkAt(lt, 1.4) } }));
  const lean = -.12 * rec, [px, py] = handW(x, y, s, tgt[0], tgt[1]);
  const pxl = x + (px - x) * Math.cos(lean) - (py - y) * Math.sin(lean), pyl = y + (px - x) * Math.sin(lean) + (py - y) * Math.cos(lean);
  phone(ctx, pxl + 6, pyl - 32, 130, { t, play: true, rot: .1 });
  soundArcs(ctx, pxl + 60, pyl - 60, -.25, t, 1, '#ffd23a', { n: 3, r0: 40, step: 40, span: .6 });
  if (rec > 0) { sweat(ctx, x - 100, y - .9 * s, 26, rec); }
  // on "voice ... saying your words": a small speech bubble of words leaves the phone
  const wb = ramp(t, wt(1, 9), .3) * (1 - ramp(t, tS, .2));
  if (wb > 0) { ctx.save(); ctx.globalAlpha = wb; rrect(ctx, 700, 380, 250, 110, 40); fillStroke(ctx, '#ffffff', 7); for (let i = 0; i < 3; i++) line(ctx, 735, 410 + i * 26, 735 + [180, 140, 160][i], 410 + i * 26, 10, '#9aa3ad'); ctx.restore(); }
  // the stranger: the bubble turns into an unknown grey head with a "?" on "stranger"
  const st = ramp(t, tS, .3);
  if (st > 0) { ctx.save(); ctx.translate(820, 430); const k = backOut(st); ctx.scale(k, k); circle(ctx, 0, 0, 70); fillStroke(ctx, '#b7bec8', 8); text(ctx, '?', 0, 6, 100, '#ffffff', INK, 12, 'Poppins', 800); ctx.restore(); }
} });

// S02 (L02): the two voices side by side: a thin, high zigzag from the phone, a deep, wide wave in YOU's thought bubble
SHOTS.push({ start: S[1], end: S[2], draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.05 + lt * .04, dr[0] - lt * 10, dr[1]);
  room(ctx, cam, t);
  const x = 330, y = 1020, s = 470;
  drawStick(ctx, C(YOU, { x, y, s, arms: { L: [.3, -.2], R: { ik: [.34, -.62] } }, face: { eyes: 'normal', look: [.9, -.4], mouth: 'frown', browAng: -.15, blink: blinkAt(lt, 2.2) } }));
  const [px, py] = handW(x, y, s, .34, -.62);
  phone(ctx, px + 6, py - 30, 120, { t, play: true, rot: .1 });
  // phone wave: thin, tight, high, goes up on "higher", gets thinner on "thinner"
  const hi = ramp(t, wt(2, 3), .3), th = ramp(t, wt(2, 5), .3);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  rrect(ctx, 600, 300, 400, 210, 30); fillStroke(ctx, 'rgba(255,255,255,.92)', 7);
  wave(ctx, 630, 970, 420 - 40 * hi, 30, lerp(70, 34, hi), lerp(12, 4, th), '#e8619a', t);
  phone(ctx, 645, 360, 70, {});
  // head voice: deep, wide wave in a thought bubble on "head"
  const hb = ramp(t, wt(2, 9) - .1, .35);
  bubble(ctx, 330, 330, 420, 230, 330, 470, hb);
  if (hb > 0) { ctx.save(); ctx.beginPath(); ellipse(ctx, 330, 330, 190, 100); ctx.clip(); wave(ctx, 150, 510, 340, 50, 180, 22, '#2f63c9', t, hb); ctx.restore(); }
  label(ctx, 'playback', 640, 560, ramp(t, wt(2, 1), .3));
  label(ctx, 'in your head', 110, 500, hb);
} });

// S03 (L03): whip to a listening studio; the researcher by a pile of recordings; a row of 80 faceless raters in headphones
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const d = S[3] - S[2], dr = drift(t, 3), e = ease(clamp(lt / d));
  const cam = zoomAt(lerp(560, 520, e), 760, lerp(1.25, 1.0, e), dr[0], dr[1]);
  studio(ctx, cam, t, { front: ctx => {
    // raters on benches across the back: they appear in quick waves on "80 people"
    const ap = ramp(t, wt(3, 4) - .1, .6);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) {
      const k = r * 9 + i, a = clamp(ap * 18 - k * .8), xx = 40 + i * 125 + r * 60, yy = 860 + r * 70;
      if (a > 0) rater(ctx, xx, yy, 170, k === 12 ? '#ffd23a' : '#9aa3ad', { alpha: a, sil: r ? '#4a3c66' : '#5b4a7a' });
    }
    // the pile of recordings (cassettes) on a desk
    rrect(ctx, 560, 1010, 420, 40, 8); fillStroke(ctx, '#b9824a', 7);
    const pile = ramp(t, wt(3, 8) - .2, .5);
    for (let i = 0; i < 14; i++) { const row = Math.floor(i / 5), c = i % 5, a = clamp(pile * 14 - i * .7); if (a <= 0) continue; cassette(ctx, 620 + c * 76 + row * 34, 985 - row * 44 - (1 - a) * 60, 80, ['#c9ced6', '#9ccc3a', '#e8619a', '#55b8ea', '#f07a2a'][i % 5], { rot: (i % 3 - 1) * .1 }); }
    drawStick(ctx, C(RES, { x: 330, y: 1030, s: 470, arms: { L: [.3, -.2], R: pile > 0 ? [lerp(.3, 1.7, pile), -.2] : [.3, -.2] }, face: { eyes: 'normal', look: [.8, .2], mouth: 'smile', blink: blinkAt(lt, 1.1) } }));
  } });
  label(ctx, 'Hughes & Harrison, 2013', 110, 250, ramp(t, wt(3, 1), .3));
  label(ctx, '80 raters', 110, 350, ramp(t, wt(3, 4), .3));
} });

// S04 (L04): close on one cassette in a player; numbers 1 to 10 hop out in a speech bubble as the count goes
SHOTS.push({ start: S[3], end: S[4], draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 3), cam = zoomAt(540, 700, 1.1 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  studio(ctx, cam, t, { front: ctx => {
    rrect(ctx, 160, 860, 760, 180, 20); fillStroke(ctx, '#b9824a', 8);
    // tape player
    rrect(ctx, 290, 620, 500, 260, 30); fillStroke(ctx, '#3d4349', 9);
    rrect(ctx, 330, 650, 300, 190, 18); fillStroke(ctx, '#20242a', 6);
    cassette(ctx, 480, 745, 240, '#c9ced6');
    for (let i = 0; i < 3; i++) { circle(ctx, 700, 690 + i * 60, 22); fillStroke(ctx, ['#e0392f', '#3fa35b', '#f2b52a'][i], 6); }
    const spin = t * 4; for (const sx of [-1, 1]) line(ctx, 480 + sx * 41, 724, 480 + sx * 41 + Math.cos(spin) * 14, 724 + Math.sin(spin) * 14, 6, '#fffaf0');
  } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  soundArcs(ctx, 790, 680, -.6, t, ramp(t, S[3], .3), '#ffd23a', { n: 3, r0: 30, step: 30, span: .5 });
  // count bubble: numbers 1..10 pop in from "counting" to "ten"
  const t0 = wt(4, 4), t1 = wt(4, 8) + .15, cp = clamp((t - t0) / (t1 - t0));
  const shown = t < t0 ? 0 : Math.min(10, 1 + Math.floor(cp * 9.999));
  const ba = ramp(t, t0 - .15, .25);
  if (ba > 0) {
    ctx.save(); ctx.globalAlpha = ba; rrect(ctx, 130, 250, 820, 290, 60); fillStroke(ctx, '#ffffff', 8);
    path(ctx, [[700, 530], [760, 600], [640, 535]]); fillStroke(ctx, '#ffffff', 8); ctx.fillStyle = '#ffffff'; ctx.fillRect(630, 520, 90, 18); ctx.restore();
    for (let n = 1; n <= shown; n++) { const col = (n - 1) % 5, row = Math.floor((n - 1) / 5), born = t0 + (n - 1) / 9.999 * (t1 - t0), k = backOut(clamp((t - born) / .2));
      ctx.save(); ctx.translate(230 + col * 155, 330 + row * 120); ctx.scale(k, k); text(ctx, String(n), 0, 0, 92, ['#e0392f', '#2f63c9', '#3fa35b', '#f07a2a', '#7a4bc4'][col], INK, 12, 'Poppins', 800); ctx.restore(); }
  }
} });

// S05 (L05): the researcher slips a glowing yellow cassette into the pile; on "themselves" it links to the rater in yellow headphones
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], dr = drift(t, 3), cam = zoomAt(560, 800, 1.08 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  const slip = kf(t, [[S[4] + .05, 0], [wt(5, 3), 1]]), link = ramp(t, wt(5, 9) - .1, .4);
  studio(ctx, cam, t, { front: ctx => {
    rater(ctx, 160, 990, 300, '#ffd23a', { sil: '#5b4a7a' });
    rrect(ctx, 520, 1010, 460, 40, 8); fillStroke(ctx, '#b9824a', 7);
    for (let i = 0; i < 12; i++) { const row = Math.floor(i / 4), c = i % 4; if (row === 1 && c === 2) continue; cassette(ctx, 590 + c * 90 + row * 30, 975 - row * 48, 90, ['#c9ced6', '#9ccc3a', '#e8619a', '#55b8ea', '#f07a2a'][i % 5], { rot: (i % 3 - 1) * .08 }); }
    const gx = lerp(560, 590 + 2 * 90 + 30, slip), gy = lerp(720, 975 - 48, slip);
    const hand = [(gx - 400) / 440, (gy - 1030) / 440];
    drawStick(ctx, C(RES, { x: 400, y: 1030, s: 440, arms: { L: [.3, -.2], R: { ik: [clamp(hand[0], -.3, .6), clamp(hand[1], -.9, -.25)] } }, face: { eyes: 'normal', look: [.8, .4], mouth: 'smirk', blink: blinkAt(lt, 1.5) } }));
    cassette(ctx, gx, gy, 96, '#ffd23a', { glow: .4 + .6 * link, star: true });
    // the link: a dotted line from the yellow cassette to the yellow headphones
    if (link > 0) { ctx.save(); ctx.setLineDash([18, 16]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.moveTo(gx, gy - 40); ctx.quadraticCurveTo(420, 520, 210, 720); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.globalAlpha = link; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  } });
  label(ctx, 'their own voice', 520, 330, link);
} });

// S06 (L06): "Nobody told them." The researcher puts a finger to the lips; the rater listens, unaware
SHOTS.push({ start: S[5], end: S[6], draw(ctx, lt, t) {
  const d = S[6] - S[5], dr = drift(t, 2), cam = zoomAt(520, 720, 1.25 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  const sh = ramp(t, wt(6, 0), .25);
  studio(ctx, cam, t, { front: ctx => {
    rater(ctx, 760, 1010, 380, '#ffd23a', { sil: '#5b4a7a', arms: { L: { ik: [-.18, -.8] }, R: { ik: [.18, -.8] } } });
    soundArcs(ctx, 760, 700, -Math.PI / 2, t, .9, '#ffd23a', { n: 2, r0: 90, step: 40, span: .5, lw: 8 });
    drawStick(ctx, C(RES, { x: 330, y: 1030, s: 520, headTilt: .05, arms: { L: [.3, -.2], R: sh > 0 ? { ik: [lerp(.2, .07, sh), lerp(-.5, -.69, sh)] } : [.3, -.2] }, face: { eyes: sh > .5 ? 'happy' : 'normal', look: [.8, 0], mouth: 'flat', blink: 0 } }));
  } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (sh > 0) { ctx.save(); ctx.globalAlpha = sh; text(ctx, 'shh', 560, 330, 90, '#ffffff', INK, 14, 'Poppins', 800); ctx.restore(); }
} });

// S07 (L07): two bars: the marks other listeners gave a voice (grey) rise first; its owner's marks (yellow) rise higher
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 3), cam = zoomAt(540, 760, 1.0 + .08 * ease(clamp(lt / d)), dr[0] + lt * 8, dr[1]);
  studio(ctx, cam, t, { front: ctx => {
    // chart board on an easel
    rrect(ctx, 140, 230, 800, 760, 30); fillStroke(ctx, '#fffaf0', 9);
    line(ctx, 220, 900, 860, 900, 10);
    const oth = ramp(t, wt(7, 4) - .1, .7), own = ramp(t, wt(7, 10) - .1, .7);
    const hOwn = 470 * easeOut(own), hOth = 330 * easeOut(oth);
    if (hOwn > 1) { rrect(ctx, 270, 900 - hOwn, 200, hOwn, [16, 16, 0, 0]); fillStroke(ctx, '#ffd23a', 8); }
    if (hOth > 1) { rrect(ctx, 590, 900 - hOth, 200, hOth, [16, 16, 0, 0]); fillStroke(ctx, '#9aa3ad', 8); }
    // icons under the bars: the rater with yellow headphones, and two grey listeners
    rater(ctx, 370, 1020, 150, '#ffd23a', { sil: '#5b4a7a' });
    rater(ctx, 650, 1020, 130, '#9aa3ad', { sil: '#5b4a7a' }); rater(ctx, 740, 1020, 130, '#9aa3ad', { sil: '#4a3c66' });
    cassette(ctx, 370, 900 - hOwn - 60, 90, '#ffd23a', { star: true });
    cassette(ctx, 690, 900 - hOth - 60, 90, '#ffd23a', { star: true });
    if (own > .9) for (let i = 0; i < 3; i++) sparkle(ctx, 300 + i * 70, 900 - hOwn - 130 - (i % 2) * 30, 22, ramp(t, wt(7, 13) + i * .1, .2));
  } });
  label(ctx, 'other listeners', 560, 1460, ramp(t, wt(7, 8), .3));
  label(ctx, 'owner', 230, 1360, ramp(t, wt(7, 13), .3));
} });

// S08 (L08): two steps: the yellow cassette (their own voice) climbs one step above the other voices' grey cassettes
SHOTS.push({ start: S[7], end: S[8], draw(ctx, lt, t) {
  const d = S[8] - S[7], dr = drift(t, 3), cam = zoomAt(540, 820, 1.18 - .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  const up = kf(t, [[wt(8, 4), 0], [wt(8, 6) + .1, 1, backOut]]);
  studio(ctx, cam, t, { front: ctx => {
    // two steps, no medal: the other voices on the low step, their own voice raised one step above (an average, not a ranking)
    rrect(ctx, 120, 920, 840, 140, 12); fillStroke(ctx, '#c9ced6', 8);
    rrect(ctx, 400, 790, 280, 130, 12); fillStroke(ctx, '#f2b52a', 8);
    for (const cx of [200, 300, 780, 880]) cassette(ctx, cx, 870, 110, '#9aa3ad');
    const gy = lerp(1000, 742, up), gx = lerp(880, 540, ease(clamp(up)));
    cassette(ctx, gx, gy, 160, '#ffd23a', { glow: .5 * up, star: true });
  } });
  label(ctx, 'own voice', 400, 330, ramp(t, wt(8, 3), .3));
  label(ctx, 'other voices', 600, 430, ramp(t, wt(8, 8), .3));
} });

// S09 (L09): the see-through head: on "air" a blue path leaves the mouth and goes round to the ear;
// on "skull" an orange wavy path runs inside, along the jaw, to the inner ear
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const d = S[9] - S[8], dr = drift(t, 2), cam = zoomAt(540, 620, kf(t, [[S[8], .92], [wt(9, 11), .98], [S[9], 1.08]]), dr[0], dr[1]);
  headBG(ctx, cam, t);
  seeHead(ctx, t, { mouth: 'o' });
  soundArcs(ctx, MOUTH[0] + 20, MOUTH[1], 0, t, ramp(t, S[8], .3), '#ffffff', { n: 2, r0: 30, step: 30, span: .5, lw: 7 });
  const pa = clamp((t - (wt(9, 9) - .2)) / .9), pb = clamp((t - (wt(9, 13) - .1)) / .8);
  pathDraw(ctx, AIRC, pa, AIRCOL, 16, { dash: [30, 20], head: true });
  pathDraw(ctx, BONEC, pb, BONECOL, 14, { wig: 9, wigF: .9, t, head: true });
  // inner ear lights up when a path arrives
  const glow = Math.max(pa >= 1 ? 1 - clamp((t - (wt(9, 9) + .7)) / .6) : 0, pb >= 1 ? 1 : 0);
  if (glow > 0) { ctx.save(); ctx.globalAlpha = glow * .8; const g = ctx.createRadialGradient(COCH[0] + 40, COCH[1], 5, COCH[0] + 40, COCH[1], 90); g.addColorStop(0, 'rgba(255,240,150,1)'); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.fillRect(COCH[0] - 60, COCH[1] - 100, 200, 200); ctx.restore(); }
  label(ctx, 'inner ear', 110, 980, ramp(t, wt(9, 7), .3));
  label(ctx, 'air', 790, 240, ramp(t, wt(9, 11), .3));
  label(ctx, 'skull', 600, 1000, ramp(t, wt(9, 15), .3));
} });

// S10 (L10): close on the skull path: its waves swell into big, slow, low waves; a thought bubble wave goes deep
SHOTS.push({ start: S[9], end: S[10], draw(ctx, lt, t) {
  const d = S[10] - S[9], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(lerp(600, 520, e), lerp(760, 640, e), lerp(1.45, 1.15, e), dr[0], dr[1]);
  headBG(ctx, cam, t);
  seeHead(ctx, t, { mouth: 'o' });
  const low = ramp(t, wt(10, 7) - .1, .5);
  pathDraw(ctx, AIRC, 1, AIRCOL, 16, { dash: [30, 20] });
  pathDraw(ctx, BONEC, 1, BONECOL, 14, { wig: lerp(8, 14, low), wigF: lerp(.9, .16, low), t });
  // ear doctors: a head mirror badge (no face) on "Ear doctors"
  const dm = ramp(t, wt(10, 0), .3) * (1 - ramp(t, wt(10, 6), .3));
  if (dm > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = dm; circle(ctx, 860, 330, 70); fillStroke(ctx, '#ffffff', 8); circle(ctx, 860, 330, 44); fillStroke(ctx, '#cfe8f5', 7); circle(ctx, 860, 330, 12); ctx.fillStyle = INK; ctx.fill(); line(ctx, 790, 330, 720, 330, 12); ctx.restore(); }
  // the deeper voice in the head
  const dp = ramp(t, wt(10, 12), .35);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bubble(ctx, 250, 260, 330, 170, 380, 400, dp);
  if (dp > 0) { ctx.save(); ellipse(ctx, 250, 260, 150, 72); ctx.clip(); wave(ctx, 100, 400, 270, 40, 170, 20, '#2f63c9', t, dp); ctx.restore(); }
  label(ctx, 'ear doctors', 610, 470, dm);
  label(ctx, 'low notes', 560, 1000, low);
} });

// S11 (L11): a microphone in front of the mouth: the blue air waves go in; the orange skull waves stay inside (red X)
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const d = S[11] - S[10], dr = drift(t, 2), cam = zoomAt(560, 640, 1.0 + .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  headBG(ctx, cam, t);
  seeHead(ctx, t, { mouth: 'o' });
  pathDraw(ctx, BONEC, 1, BONECOL, 14, { wig: 9, wigF: .9, t });
  // microphone on a stand, right of the mouth
  const mx = 930, my = 780, mi = ramp(t, S[10], .3);
  line(ctx, mx, my + 60, mx, 1500, 16, '#3d4349'); ellipse(ctx, mx, 1500, 110, 26); fillStroke(ctx, '#3d4349', 7);
  rrect(ctx, mx - 45, my - 20, 90, 100, 20); fillStroke(ctx, '#5b6168', 8);
  rrect(ctx, mx - 55, my - 140, 110, 150, 55); fillStroke(ctx, '#c9ced6', 8);
  ctx.save(); rrect(ctx, mx - 55, my - 140, 110, 150, 55); ctx.clip(); ctx.strokeStyle = 'rgba(40,40,50,.35)'; ctx.lineWidth = 4; for (let i = -6; i < 8; i++) { line(ctx, mx - 60 + i * 18, my - 150, mx - 60 + i * 18 + 60, my + 20, 4, 'rgba(40,40,50,.35)'); } ctx.restore();
  // air waves travel from the mouth into the mic on "catches"
  const ca = ramp(t, wt(11, 3) - .2, .3);
  for (let k = 0; k < 3; k++) { const ph = (t * .9 + k / 3) % 1, xx = lerp(MOUTH[0] + 40, mx - 70, ph); ctx.save(); ctx.globalAlpha = ca * (1 - ph * .4); ctx.beginPath(); ctx.arc(xx - 40, MOUTH[1] - 40 + (my - 60 - MOUTH[1] + 40) * ph, 50, -.6, .6); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = AIRCOL; ctx.stroke(); ctx.restore(); }
  // the skull waves bounce off the inside of the head; red X on "air"
  redX(ctx, HD.x + 200, HD.y + 170, 46, ramp(t, wt(11, 10) - .05, .25));
  label(ctx, 'mic', 820, 560, mi);
} });

// S12 (L12): last image: YOU talks; the same blue air waves reach the researcher and the phone; YOU now nods, understands
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const d = S[12] - S[11], dr = drift(t, 3), e = ease(clamp(lt / d)), cam = zoomAt(540, 720, lerp(1.12, 1.0, e), dr[0], dr[1]);
  const ev = ramp(t, wt(12, 10) - .1, .4);
  room(ctx, cam, t, { front: ctx => {
    // side table with the phone playing back
    rrect(ctx, 470, 880, 150, 26, 8); fillStroke(ctx, '#b9824a', 6); line(ctx, 545, 906, 545, 1030, 12, '#8a5530');
    phone(ctx, 545, 830, 90, { t, play: true });
  } });
  const yx = 250, rx = 830, y = 1030;
  drawStick(ctx, C(YOU, { x: yx, y, s: 470, arms: { L: [.3, -.2], R: [1.1, -.6] }, face: { eyes: 'normal', look: [.9, 0], mouth: ev > .5 ? 'smile' : 'o', blink: blinkAt(lt, 1.2) } }));
  drawStick(ctx, C(RES, { x: rx, y, s: 470, flip: -1, arms: { L: [.3, -.2], R: [.3, -.2] }, face: { eyes: 'normal', look: [.9, 0], mouth: 'smile', blink: blinkAt(lt, 2.0) } }));
  // the same air waves: from YOU's mouth to the researcher, and from the phone
  soundArcs(ctx, yx + 70, y - .7 * 470, 0, t, 1, AIRCOL, { n: 4, r0: 50, step: 60, span: .45, lw: 10 });
  soundArcs(ctx, 590, 800, -.4, t, .9, AIRCOL, { n: 2, r0: 30, step: 30, span: .5, lw: 7 });
  // on "everyone else hears": the researcher's head and the phone get a blue ring, equal sign between them
  if (ev > 0) { ctx.save(); ctx.globalAlpha = ev; circle(ctx, rx, y - .765 * 470, 120); ctx.lineWidth = 12; ctx.strokeStyle = AIRCOL; ctx.setLineDash([24, 14]); ctx.stroke(); circle(ctx, 545, 830, 80); ctx.stroke(); ctx.restore();
    text(ctx, '=', 676, 770, 90, '#ffffff', INK, 12, 'Poppins', 800); ctx.globalAlpha = 1; }
} });

// ---- sound ----
sfx('button_click_soft', S[0] + .05, .3);         // S01 play pressed
sfx('boing_soft', wt(1, 15), .3);                 // S01 recoil on "stranger"
sfx('detune_blip', wt(2, 3), .25);                // S02 thin high wave
sfx('soft_pop', wt(3, 4), .25);  // S03 raters appear
sfx('counter_tick', wt(4, 4), .25);               // S04 count starts
sfx('soft_chime', wt(5, 9), .3);                  // S05 link to the rater
sfx('bars_rise_soft', wt(7, 10), .3);              // S07 own marks rise
sfx('chime_arrive', wt(8, 6), .3);                // S08 podium
sfx('signal_ping', wt(9, 15), .25);              // S10 skull path arrives
sfx('low_swell_resolve', wt(10, 7), .3);          // S11 low notes
sfx('soft_thud', wt(11, 10), .25);                // S12 red X
bed('near_silent_room_air', S[0], S[12], .12);
