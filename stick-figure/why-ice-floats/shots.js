// ---------- Why ice floats when most frozen things sink (StickFolkFacts, everyday) ----------
// 14 narration lines in 14 shots (round 2 script). Cuts land on the frame of a line's first word; every action is anchored to a word.
// Cast (3 faces in the whole video): GAL (Galileo: black scholar's gown, white collar, flat black cap; house stick
// figure, no likeness), OPP (one of his opponents: green gown, red round cap; not named), YOU (modern kitchen, yellow cap).
// Numbers on screen only from the ledger: "1611" (C03), "about 9% lighter" (C09), the ring of six (C11).
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];
const blinkAt = (lt, a) => (lt > a && lt < a + .1) ? 1 : 0;
const fadeOut = (t, end, d = .12) => 1 - clamp((t - (end - d)) / d);

// ---------- costumes drawn for this video ----------
HATS.scholar = (ctx, hx, hy, hr, lw) => {   // flat black scholar's cap
  const top = hy - hr * .7;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, top + .02); ctx.quadraticCurveTo(hx - hr * 1.1, top - hr * .55, hx, top - hr * .6); ctx.quadraticCurveTo(hx + hr * 1.1, top - hr * .55, hx + hr * 1.02, top + .02); ctx.quadraticCurveTo(hx, top + .05, hx - hr * 1.02, top + .02); ctx.closePath();
  fillStroke(ctx, '#26222c', lw);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ellipse(ctx, hx - hr * .4, top - hr * .32, hr * .3, hr * .09, -.2); ctx.fill();
};
HATS.redcap = (ctx, hx, hy, hr, lw) => {   // round red cap with a small knob
  const top = hy - hr * .55;
  ctx.beginPath(); ctx.arc(hx, top + .02, hr * .92, Math.PI + .05, -.05); ctx.closePath(); fillStroke(ctx, '#c8322c', lw);
  rrect(ctx, hx - hr * .98, top - .005, hr * 1.96, .04, .015); fillStroke(ctx, '#8e2420', lw);
  circle(ctx, hx, top - hr * .9, .022); fillStroke(ctx, '#8e2420', lw);
};
HATS.ycap = (ctx, hx, hy, hr, lw) => cap(ctx, hx, hy, hr, '#f5c518', lw);
const gown = col => (ctx, { tw, tTop }) => {   // scholar's gown: white flat collar, a darker front panel
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-.02, tTop, .04, 1);
  ctx.fillStyle = '#f6f1e8'; ctx.beginPath(); ctx.moveTo(-tw / 2, tTop + .005); ctx.quadraticCurveTo(0, tTop + .09, tw / 2, tTop + .005); ctx.lineTo(tw / 2, tTop - .01); ctx.lineTo(-tw / 2, tTop - .01); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = .008; ctx.beginPath(); ctx.moveTo(-tw / 2, tTop + .005); ctx.quadraticCurveTo(0, tTop + .09, tw / 2, tTop + .005); ctx.stroke();
};
const GAL = { cols: ['#2b2732', '#2b2732'], hat: 'scholar', belt: false, outfit: gown() };
const OPP = { cols: ['#2f7a4a', '#2f7a4a'], hat: 'redcap', belt: false, outfit: gown() };
const YOU = { cols: ['#2f63c9', '#2f63c9'], hat: 'ycap', belt: false };

// ---------- props ----------
// ice block: centre (x, y), w x h, rot; pale blue with a white glint
function ice(ctx, x, y, w, h, rot = 0, a = 1, gaps = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot);
  const lw = Math.max(4, Math.min(w, h) * .07);
  rrect(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * .18); fillStroke(ctx, '#d4f1ff', lw);
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * .18); ctx.clip();
  ctx.fillStyle = 'rgba(80,160,220,.25)'; ctx.fillRect(w * .12, -h, w, h * 2);
  ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.moveTo(-w * .38, -h * .3); ctx.lineTo(-w * .2, -h * .38); ctx.lineTo(-w * .3, h * .1); ctx.closePath(); ctx.fill();
  if (gaps > 0) {   // tiny honeycomb of holes inside the cube (L14)
    ctx.globalAlpha = clamp(a) * gaps; const r = Math.min(w, h) * .11;
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const cx = i * r * 1.75 + (j % 2) * r * .87, cy = j * r * 1.5; ctx.beginPath(); for (let k = 0; k < 6; k++) { const b = k / 6 * TAU + Math.PI / 6; ctx[k ? 'lineTo' : 'moveTo'](cx + Math.cos(b) * r * .8, cy + Math.sin(b) * r * .8); } ctx.closePath(); ctx.lineWidth = lw * .45; ctx.strokeStyle = '#2f7fd0'; ctx.stroke(); }
  }
  ctx.restore();
  ctx.restore();
}
// a tall drinking glass of water: (x, y) = bottom centre, w, h; water top at fraction wl; draws back + water, front via glassFront
function glassBack(ctx, x, y, w, h, wl = .72) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x - w * .44, y); ctx.lineTo(x + w * .44, y); ctx.lineTo(x + w / 2, y - h); ctx.closePath(); ctx.fillStyle = 'rgba(220,240,255,.35)'; ctx.fill();
  const wy = y - h * wl; ctx.save(); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x - w * .44, y); ctx.lineTo(x + w * .44, y); ctx.lineTo(x + w / 2, y - h); ctx.closePath(); ctx.clip();
  const g = ctx.createLinearGradient(0, wy, 0, y); g.addColorStop(0, '#8fd3f5'); g.addColorStop(1, '#4aa8e0'); ctx.fillStyle = g; ctx.fillRect(x - w, wy, w * 2, h); ctx.restore();
  return wy;
}
function glassFront(ctx, x, y, w, h, wl = .72) {
  const wy = y - h * wl;
  line(ctx, x - w / 2 + 3, wy, x + w / 2 - 3, wy, 6, 'rgba(255,255,255,.85)');
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x - w * .44, y); ctx.lineTo(x + w * .44, y); ctx.lineTo(x + w / 2, y - h); fillStroke(ctx, null, 8);
  ellipse(ctx, x, y - h, w / 2, 14); fillStroke(ctx, null, 6);
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(x - w * .38, y - h * .9, 14, h * .75);
}
// lab flask (cylinder) printed ARGON: (x, y) bottom centre
function flask(ctx, x, y, w, h, t, cubeY) {
  rrect(ctx, x - w / 2, y - h, w, h, 26); ctx.fillStyle = 'rgba(225,240,255,.4)'; ctx.fill();
  ctx.save(); rrect(ctx, x - w / 2, y - h, w, h, 26); ctx.clip();
  const wy = y - h * .78, g = ctx.createLinearGradient(0, wy, 0, y); g.addColorStop(0, '#e2f0ff'); g.addColorStop(1, '#b9d6f2'); ctx.fillStyle = g; ctx.fillRect(x - w, wy, w * 2, h);
  for (let i = 0; i < 6; i++) { const ph = (t * .9 + i / 6) % 1; circle(ctx, x - w * .3 + (i * 37) % (w * .6), y - 30 - ph * h * .7, 6 + (i % 3) * 3); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke(); }
  // the frozen argon cube, pale lilac-white, sinking
  rrect(ctx, x - 48, cubeY - 48, 96, 96, 16); fillStroke(ctx, '#f2eefa', 6);
  ctx.fillStyle = 'rgba(120,110,170,.25)'; ctx.fillRect(x + 8, cubeY - 46, 38, 92);
  line(ctx, x - 32, wy, x + w / 2, wy, 5, 'rgba(255,255,255,.9)');
  ctx.restore();
  rrect(ctx, x - w / 2, y - h, w, h, 26); fillStroke(ctx, null, 8);
  rrect(ctx, x - w / 2 - 10, y - h - 24, w + 20, 34, 12); fillStroke(ctx, '#c9d3dc', 7);   // lip
  rrect(ctx, x - 92, y - h * .9, 184, 64, 10); fillStroke(ctx, '#fffaf0', 5);
  text(ctx, 'ARGON', x, y - h * .9 + 34, 40, INK, '#fffaf0', 0, 'Poppins', 800);
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x - w * .4, y - h * .92, 14, h * .5);
}
function splash(ctx, x, y, p, s = 1) {
  if (p <= 0 || p >= 1) return; ctx.save(); ctx.globalAlpha = 1 - p;
  for (let i = 0; i < 7; i++) { const b = -Math.PI / 2 + (i - 3) * .32, d = 30 + 90 * easeOut(p); sweat(ctx, x + Math.cos(b) * d * s, y + Math.sin(b) * d * s * (1.2 - p) + 60 * p * p * s, 13 * s); }
  ellipse(ctx, x, y, (40 + 90 * p) * s, (8 + 14 * p) * s); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.restore();
}
function bubble(ctx, x, y, w, h, tailX, tailY, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const k = .8 + .2 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
  rrect(ctx, x - w / 2, y - h / 2, w, h, 60); fillStroke(ctx, '#ffffff', 8);
  for (let i = 1; i <= 2; i++) { const px = lerp(x, tailX, .3 + i * .25), py = lerp(y + h / 2, tailY, .2 + i * .3); circle(ctx, px, py, 20 - i * 6); fillStroke(ctx, '#ffffff', 6); }
  ctx.restore();
}
function redX(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)); ctx.scale(k, k); for (const [w, c] of [[34, INK], [20, '#e0392f']]) { line(ctx, -r, -r, r, r, w, c); line(ctx, r, -r, -r, r, w, c); } ctx.restore(); }
function tick(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)); ctx.scale(k, k); for (const [w, c] of [[34, INK], [20, '#3fa35b']]) { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(-r * .3, r * .7); ctx.lineTo(r, -r * .8); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); } ctx.restore(); }
function arrow(ctx, x0, y0, x1, y1, col, lw = 14, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const ang = Math.atan2(y1 - y0, x1 - x0), hs = lw * 2.2;
  for (const [w, c] of [[lw + 10, INK], [lw, col]]) line(ctx, x0, y0, x1 - Math.cos(ang) * hs * .6, y1 - Math.sin(ang) * hs * .6, w, c);
  path(ctx, [[x1, y1], [x1 - Math.cos(ang - .5) * hs, y1 - Math.sin(ang - .5) * hs], [x1 - Math.cos(ang + .5) * hs, y1 - Math.sin(ang + .5) * hs]]); fillStroke(ctx, col, 6);
  ctx.restore();
}
// water molecule: red O with two white H; ang = direction of the H pair
function molecule(ctx, x, y, r, ang, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (const d of [-.9, .9]) { const hx = x + Math.cos(ang + d) * r * 1.05, hy = y + Math.sin(ang + d) * r * 1.05; circle(ctx, hx, hy, r * .55); fillStroke(ctx, '#ffffff', r * .16); }
  circle(ctx, x, y, r); fillStroke(ctx, '#e0392f', r * .18);
  circle(ctx, x - r * .35, y - r * .35, r * .28); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
  ctx.restore();
}
// period balance: beam centre (x, y), tilt (rad, + = right pan down), pans hang 170 below the beam ends
function balance(ctx, x, y, tilt, L, drawL, drawR) {
  rrect(ctx, x - 14, y, 28, 380, 8); fillStroke(ctx, '#c99a2e', 6);
  ellipse(ctx, x, y + 384, 110, 24); fillStroke(ctx, '#b08428', 6);
  const ends = [-1, 1].map(s => [x + Math.cos(tilt) * L * s, y + Math.sin(tilt) * L * s]);
  line(ctx, ends[0][0], ends[0][1], ends[1][0], ends[1][1], 22, INK); line(ctx, ends[0][0], ends[0][1], ends[1][0], ends[1][1], 12, '#e2b94a');
  circle(ctx, x, y, 20); fillStroke(ctx, '#e2b94a', 6);
  ends.forEach(([ex, ey], i) => {
    const py = ey + 170;
    line(ctx, ex, ey, ex - 90, py, 4); line(ctx, ex, ey, ex + 90, py, 4);
    (i ? drawR : drawL)(ctx, ex, py);
    ctx.beginPath(); ctx.moveTo(ex - 110, py); ctx.quadraticCurveTo(ex, py + 50, ex + 110, py); ctx.closePath(); fillStroke(ctx, '#e2b94a', 6);
  });
}

// ---------- worlds ----------
// bright kitchen: tiled wall, window, counter top at y 930, cupboard front below
function kitchen(ctx, cam, t) {
  applyCam(ctx, cam, .5);
  ctx.fillStyle = '#fbe7b5'; ctx.fillRect(-900, -900, 2900, 2300);
  ctx.strokeStyle = 'rgba(200,150,80,.35)'; ctx.lineWidth = 4;
  for (let y = 560; y < 940; y += 70) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(2000, y); ctx.stroke(); }
  for (let x = -900; x < 2000; x += 70) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x, 940); ctx.stroke(); }
  const wx = 300, wy = 120, ww = 480, wh = 380;
  rrect(ctx, wx - 20, wy - 20, ww + 40, wh + 40, 12); fillStroke(ctx, '#ffffff', 8);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 6); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawSun(ctx, wx + 380, wy + 90, 40, t, .7);
  drawCloud(ctx, wx + 130 + (t * 8) % 120, wy + 120, 55, 3, .95);
  treeTop(ctx, wx + 80, wy + wh - 30, 70, 2); treeTop(ctx, wx + 400, wy + wh - 10, 60, 5);
  ctx.restore();
  line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 12, '#ffffff'); rrect(ctx, wx, wy, ww, wh, 6); fillStroke(ctx, null, 6);
  // shelf with jars
  rrect(ctx, -200, 520, 420, 18, 4); fillStroke(ctx, '#c98a3a', 5);
  for (let i = 0; i < 4; i++) { rrect(ctx, -170 + i * 95, 430, 70, 90, 14); fillStroke(ctx, ['#e8619a', '#3fa35b', '#f2b52a', '#55b8ea'][i], 5); }
  applyCam(ctx, cam, 1);
  rrect(ctx, -900, 930, 2900, 46, 6); fillStroke(ctx, '#f07a2a', 7);
  ctx.fillStyle = '#7fb8d8'; ctx.fillRect(-900, 976, 2900, 1600);
  for (let x = -900; x < 2000; x += 300) { rrect(ctx, x + 20, 1010, 260, 900, 14); fillStroke(ctx, '#8fc6e4', 6); circle(ctx, x + 240, 1300, 12); fillStroke(ctx, '#e2b94a', 4); }
}
// sunny Florentine courtyard: sky, red-tiled roofs, an arcade, stone floor (floor from y 900)
function courtyard(ctx, cam, t) {
  applyCam(ctx, cam, .2);
  const g = ctx.createLinearGradient(0, -400, 0, 700); g.addColorStop(0, '#3ea6ee'); g.addColorStop(1, '#ffe3b0'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 1900);
  drawSun(ctx, 850, 140, 60, t, .8); drawCloud(ctx, 200 + (t * 6) % 200, 160, 80, 4, .95);
  applyCam(ctx, cam, .45);
  // distant roofs and a bell tower
  for (let i = -3; i < 9; i++) { const x = i * 170, h = 120 + (i * 53 % 70); rrect(ctx, x, 560 - h, 150, h + 200, 4); fillStroke(ctx, ['#f3d29a', '#eec28a', '#f6dcae'][(i + 9) % 3], 5); path(ctx, [[x - 12, 566 - h], [x + 75, 520 - h], [x + 162, 566 - h]]); fillStroke(ctx, '#c9553a', 5); }
  rrect(ctx, 700, 180, 90, 420, 4); fillStroke(ctx, '#f0cf96', 5); path(ctx, [[690, 186], [745, 120], [800, 186]]); fillStroke(ctx, '#c9553a', 5); rrect(ctx, 722, 230, 46, 70, 20); fillStroke(ctx, '#5a3d2b', 4);
  applyCam(ctx, cam, 1);
  // arcade wall
  ctx.fillStyle = '#f6dcae'; ctx.fillRect(-900, 560, 2900, 360);
  for (let x = -760; x < 2000; x += 260) { ctx.beginPath(); ctx.moveTo(x, 900); ctx.lineTo(x, 700); ctx.arc(x + 90, 700, 90, Math.PI, 0); ctx.lineTo(x + 180, 900); ctx.closePath(); fillStroke(ctx, '#c98a5a', 6); }
  line(ctx, -900, 600, 2000, 600, 10, '#d9a86a');
  ctx.fillStyle = '#d9c3a0'; ctx.fillRect(-900, 900, 2900, 1700);
  ctx.strokeStyle = 'rgba(120,90,60,.3)'; ctx.lineWidth = 4;
  for (let y = 960; y < 2400; y += 110) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(2000, y); ctx.stroke(); }
  for (let x = -900; x < 2000; x += 160) { ctx.beginPath(); ctx.moveTo(x, 900); ctx.lineTo(x - 300, 2400); ctx.stroke(); }
}
// near foreground below the caption band: terracotta pots with lemon bushes (courtyard) / stool and towel (kitchen)
function potFront(ctx, x, y, s, seed) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  treeTop(ctx, 0, -230, 120, seed); for (let i = 0; i < 5; i++) { const R = rng(seed + i); circle(ctx, -80 + R() * 160, -300 + R() * 150, 16); fillStroke(ctx, '#ffd23a', 4); }
  ctx.beginPath(); ctx.moveTo(-130, -150); ctx.lineTo(130, -150); ctx.lineTo(100, 60); ctx.lineTo(-100, 60); ctx.closePath(); fillStroke(ctx, '#d9673e', 8);
  rrect(ctx, -145, -175, 290, 40, 10); fillStroke(ctx, '#e07a4a', 7);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-130, -150); ctx.lineTo(130, -150); ctx.lineTo(100, 60); ctx.lineTo(-100, 60); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(60,10,0,.2)'; ctx.fillRect(30, -160, 120, 240); ctx.restore();
  ctx.restore();
}
function courtFront(ctx, cam) { applyCam(ctx, cam, 1.25); potFront(ctx, 70, 1760, 1.1, 3); potFront(ctx, 1010, 1790, 1.15, 8); }
function kitchenFront(ctx, cam) {
  applyCam(ctx, cam, 1.2);
  rrect(ctx, 760, 1330, 240, 34, 12); fillStroke(ctx, '#e0392f', 7);   // stool seat
  for (const lx of [785, 950]) { rrect(ctx, lx, 1360, 24, 500, 8); fillStroke(ctx, '#b8322a', 6); }
  rrect(ctx, 120, 1290, 150, 260, 16); fillStroke(ctx, '#ffffff', 6);   // tea towel on the cupboard handle
  ctx.save(); rrect(ctx, 120, 1290, 150, 260, 16); ctx.clip(); ctx.fillStyle = '#e8619a'; for (let y = 1320; y < 1560; y += 60) ctx.fillRect(110, y, 170, 22); ctx.restore();
  rrect(ctx, 120, 1290, 150, 260, 16); fillStroke(ctx, null, 6);
}
// a big clear glass basin on a wooden table; (x, y) = basin bottom centre; returns the water line y
function basinBack(ctx, x, y, w, h) {
  rrect(ctx, x - w / 2 - 60, y, w + 120, 40, 8); fillStroke(ctx, '#9a5a2a', 7);
  for (const lx of [x - w / 2 - 30, x + w / 2 + 2]) { rrect(ctx, lx, y + 36, 28, 700, 6); fillStroke(ctx, '#8a4f24', 6); }
  rrect(ctx, x - w / 2, y - h, w, h, 30); ctx.fillStyle = 'rgba(225,245,255,.45)'; ctx.fill();
  const wy = y - h * .72;
  ctx.save(); rrect(ctx, x - w / 2, y - h, w, h, 30); ctx.clip();
  const g = ctx.createLinearGradient(0, wy, 0, y); g.addColorStop(0, '#8fd3f5'); g.addColorStop(1, '#3f98d6'); ctx.fillStyle = g; ctx.fillRect(x - w, wy, w * 2, h);
  ctx.restore();
  return wy;
}
function basinFront(ctx, x, y, w, h) {
  const wy = y - h * .72;
  line(ctx, x - w / 2 + 4, wy, x + w / 2 - 4, wy, 6, 'rgba(255,255,255,.9)');
  rrect(ctx, x - w / 2, y - h, w, h, 30); fillStroke(ctx, null, 8);
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x - w / 2 + 24, y - h + 30, 16, h - 60);
}
// zoomed-in world inside the water: blue field in a round lens, with a rim
function lensBG(ctx, t, cx, cy, r, ice = 0) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c7cc4'); g.addColorStop(1, '#63c2ee'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const R = rng(i + 3), x = R() * W, y = ((R() * H - t * 30 * (.5 + R())) % H + H) % H; circle(ctx, x, y, 8 + R() * 22); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); }
  circle(ctx, cx, cy, r + 26); fillStroke(ctx, '#3d4349', 12);
  circle(ctx, cx, cy, r); ctx.fillStyle = mix('#bfe8fb', '#eaf8ff', ice); ctx.fill();
}

// ---------- molecule positions ----------
const MC = [540, 640], MR = 360;
const LAT = (() => {   // honeycomb vertices (rings of six) inside the lens
  const r = 62, pts = [], seen = new Set();
  for (let q = -6; q <= 6; q++) for (let p = -6; p <= 6; p++) {
    const cx = MC[0] + (q + p / 2) * r * Math.sqrt(3), cy = MC[1] + p * r * 1.5;
    for (let k = 0; k < 6; k++) { const b = k / 6 * TAU + Math.PI / 6, x = cx + Math.cos(b) * r, y = cy + Math.sin(b) * r, key = Math.round(x) + ',' + Math.round(y);
      if (!seen.has(key) && Math.hypot(x - MC[0], y - MC[1]) < MR - 40) { seen.add(key); pts.push([x, y]); } }
  }
  return pts;
})();
const LIQ = LAT.map((_, i) => { const R = rng(i * 7 + 11); const a = R() * TAU, d = Math.sqrt(R()) * (MR - 50) * .8; return [MC[0] + Math.cos(a) * d, MC[1] + Math.sin(a) * d]; });
const HEXC = (() => { const r = 62, out = []; for (let q = -6; q <= 6; q++) for (let p = -6; p <= 6; p++) { const cx = MC[0] + (q + p / 2) * r * Math.sqrt(3), cy = MC[1] + p * r * 1.5; if (Math.hypot(cx - MC[0], cy - MC[1]) < MR - 110) out.push([cx, cy]); } return out; })();
function molField(ctx, t, lock, glow) {
  // lock 0 = liquid tumbling, 1 = frozen in rings
  if (lock > .3) {   // bonds between ring neighbours
    ctx.save(); ctx.globalAlpha = clamp((lock - .3) / .5);
    for (let i = 0; i < LAT.length; i++) for (let j = i + 1; j < LAT.length; j++) { const d = Math.hypot(LAT[i][0] - LAT[j][0], LAT[i][1] - LAT[j][1]); if (d < 66) line(ctx, LAT[i][0], LAT[i][1], LAT[j][0], LAT[j][1], 7, '#2f63c9'); }
    ctx.restore();
  }
  if (glow > 0) for (const [cx, cy] of HEXC) { ctx.save(); ctx.globalAlpha = clamp(glow) * .9; circle(ctx, cx, cy, 30 * backOut(clamp(glow))); ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.setLineDash([8, 8]); ctx.lineWidth = 4; ctx.strokeStyle = '#f2b52a'; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
  LAT.forEach((p, i) => {
    const R = rng(i * 3 + 5), ph = R() * TAU, sp = .8 + R() * .8, wob = (1 - lock) * 26;
    const x = lerp(LIQ[i][0], p[0], ease(lock)) + Math.sin(t * 2.3 * sp + ph) * wob, y = lerp(LIQ[i][1], p[1], ease(lock)) + Math.cos(t * 1.9 * sp + ph) * wob;
    molecule(ctx, x, y, 15, lerp(t * 1.5 * sp + ph, -Math.PI / 2, lock));
  });
}

// ===================== SHOTS =====================
// S01 (L01): kitchen counter. Frame 0: close on the glass, the ice cube already plunging in; it bobs up on "floats".
// On "most solids sink" the camera glides left to the ARGON flask, where the frozen argon cube sinks.
const T_BOB = wt(1, 3), T_GLIDE = wt(1, 6) - .2;
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const g = ease(clamp((t - T_GLIDE) / 1.1)), dr = drift(t, 3), cam = zoomAt(lerp(900, 520, g), 720, lerp(1.8, 1.08, g) + lt * .015, dr[0], dr[1]);
  kitchen(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const cubeY = lerp(560, 860, easeOut(clamp((t - T_GLIDE + .2) / 2.2)));
  ellipse(ctx, 300, 935, 150, 16); ctx.fillStyle = 'rgba(60,40,20,.2)'; ctx.fill();
  flask(ctx, 300, 930, 230, 520, t, cubeY);
  if (t > wt(1, 8)) arrow(ctx, 470, 600, 470, 820, '#e0392f', 14, ramp(t, wt(1, 8), .2));
  ellipse(ctx, 770, 935, 140, 16); ctx.fillStyle = 'rgba(60,40,20,.2)'; ctx.fill();
  const wy = glassBack(ctx, 770, 930, 250, 460, .72);
  const iy = kf(t, [[0, wy - 40], [.25, wy + 110, easeOut], [T_BOB, wy + 8, easeOut], [T_BOB + .4, wy - 2]]) + (t > T_BOB + .4 ? Math.sin(t * 3) * 4 : 0);
  ice(ctx, 770, iy, 110, 100, Math.sin(t * 2) * .06);
  glassFront(ctx, 770, 930, 250, 460, .72);
  splash(ctx, 770, wy, (t + .2) / .7, 1);
  if (t > T_BOB) arrow(ctx, 900, wy + 90, 900, wy - 60, '#3fa35b', 14, ramp(t, T_BOB, .2) * (1 - g));
  kitchenFront(ctx, cam);
} });

// S02 (L02): whip to an old courtyard; OPP at a glass basin where an ice flake floats beckons; GAL walks in.
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const d = S[2] - S[1], dr = drift(t, 3), cam = zoomAt(540, 820, 1.0 + .08 * ease(lt / d), dr[0] + lerp(40, -30, ease(lt / d)), dr[1]);
  courtyard(ctx, cam, t);
  applyCam(ctx, cam, 1);
  basinBack(ctx, 560, 960, 300, 170);
  ice(ctx, 560, 960 - 170 * .72 - 4, 130, 26, Math.sin(t * 2) * .03);
  basinFront(ctx, 560, 960, 300, 170);
  const walkEnd = wt(2, 3) + .3, walking = t < walkEnd, gx = lerp(-60, 250, easeOut(clamp((t - S[1]) / (walkEnd - S[1]))));
  drawStick(ctx, C(GAL, { x: gx, y: 1040, s: 420, legs: walking ? walkLegs(t) : undefined, arms: walking ? walkArms(t) : { L: [.3, -.1], R: [1.3, -1.2] },
    face: { eyes: 'normal', look: [.8, .1], mouth: t > wt(2, 7) ? 'flat' : 'smile', blink: blinkAt(lt, 1.6) } }));
  const beck = Math.sin(t * 8) * .25 * (t < wt(2, 6) ? 1 : 0);
  drawStick(ctx, C(OPP, { x: 860, y: 1040, s: 420, flip: -1, arms: { L: [.3, -.1], R: t < wt(2, 6) ? [1.9 + beck, -.9] : [1.4, -.2] },
    face: { eyes: 'normal', look: [.7, 0], mouth: 'smirk', browAng: .25, blink: blinkAt(lt, 2.4) } }));
  courtFront(ctx, cam);
  label(ctx, '1611', 108, 300, ramp(t, wt(2, 1), .25) * fadeOut(t, S[2]));
  label(ctx, 'Galileo', clamp(gx - 110, 110, 700), 560, ramp(t, wt(2, 2), .25) * fadeOut(t, S[2]));
} });

// S03 (L03): close on OPP; his hands press together; bubble: a box squeezed smaller by the cold, then an ice cube.
function snowflake(ctx, x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  for (const [w, c] of [[r * .3, INK], [r * .16, '#8fd8ff']]) for (let i = 0; i < 3; i++) { const b = i * Math.PI / 3; line(ctx, -Math.cos(b) * r, -Math.sin(b) * r, Math.cos(b) * r, Math.sin(b) * r, w, c); }
  ctx.restore();
}
SHOTS.push({ start: S[2], end: S[3], draw(ctx, lt, t) {
  const d = S[3] - S[2], dr = drift(t, 3), cam = zoomAt(700, 800, 1.35 + .1 * ease(lt / d), dr[0], dr[1]);
  courtyard(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const sq = ease(clamp((t - wt(3, 4)) / .6));
  drawStick(ctx, C(OPP, { x: 760, y: 1040, s: 440, flip: -1, arms: { L: { ik: [lerp(.3, .06, sq), -.5] }, R: { ik: [lerp(.3, .06, sq), -.5] } },
    face: { eyes: 'normal', look: [.6, -.3], mouth: 'smile', browAng: .2, blink: blinkAt(lt, 1.2) } }));
  courtFront(ctx, cam);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const ba = ramp(t, S[2] + .15, .3);
  bubble(ctx, 400, 520, 560, 400, 640, 760, ba);
  if (ba > .5) {
    const k = 1 - .45 * sq, ia = ramp(t, wt(3, 8), .3);
    ctx.save(); ctx.globalAlpha = 1 - ia;
    snowflake(ctx, 230, 420, 46, 1);
    rrect(ctx, 400 - 110 * k, 520 - 110 * k, 220 * k, 220 * k, 20); fillStroke(ctx, '#f2b52a', 7);
    arrow(ctx, 160, 560, 400 - 110 * k - 10, 560, '#55b8ea', 12, sq); arrow(ctx, 640, 560, 400 + 110 * k + 10, 560, '#55b8ea', 12, sq);
    ctx.restore();
    if (ia > 0) { ctx.save(); ctx.translate(400, 520); ctx.scale(backOut(ia), backOut(ia)); ice(ctx, 0, 0, 200, 180, -.06); ctx.restore(); star5(ctx, 590, 400, 40 * ia, t, '#ffe14d'); }
  }
} });

// S04 (L04): whip to GAL close; raises a finger; bubble: spread dots ticked, tight dots crossed out.
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 3), cam = zoomAt(380, 820, 1.35 + .08 * ease(lt / d), dr[0], dr[1]);
  courtyard(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const up = ramp(t, wt(4, 1), .3);
  drawStick(ctx, C(GAL, { x: 330, y: 1040, s: 460, arms: { L: [.3, -.1], R: [lerp(.3, 2.6, up), lerp(-.1, .3, up)] },
    face: { eyes: 'normal', look: [.5, -.4], mouth: up > .5 ? 'smile' : 'flat', browOne: up > .5 ? 1 : 0, blink: blinkAt(lt, 1.4) } }));
  courtFront(ctx, cam);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const ba = ramp(t, wt(4, 2), .3);
  bubble(ctx, 690, 480, 560, 400, 470, 640, ba);
  if (ba > .5) {
    ice(ctx, 570, 480, 210, 210, 0, 1); ice(ctx, 810, 480, 210, 210, 0, 1);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { circle(ctx, 570 - 66 + i * 66 + (j % 2) * 20, 480 - 66 + j * 66, 13); fillStroke(ctx, '#e0392f', 4); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { circle(ctx, 810 - 54 + i * 36, 480 - 54 + j * 36, 13); fillStroke(ctx, '#e0392f', 4); }
    tick(ctx, 570, 480, 70, ramp(t, wt(4, 5), .3));
    redX(ctx, 810, 480, 80, ramp(t, wt(4, 8), .3));
  }
} });

// S05 (L05): a period balance; left pan: a lump of ice; right pan: the same-size lump of water (dashed box).
// On "lighter" the ice side rises.
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const d = S[5] - S[4], dr = drift(t, 3), cam = zoomAt(540, 700, 1.08 + .08 * ease(lt / d), dr[0], dr[1]);
  courtyard(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 200, 960, 680, 40, 8); fillStroke(ctx, '#9a5a2a', 7);
  for (const lx of [230, 820]) { rrect(ctx, lx, 996, 30, 700, 6); fillStroke(ctx, '#8a4f24', 6); }
  const tilt = -.16 * ease(clamp((t - wt(5, 6)) / .7));
  balance(ctx, 540, 560, tilt, 250, (c, x, y) => ice(c, x, y - 70, 140, 130, 0),
    (c, x, y) => { rrect(c, x - 70, y - 135, 140, 130, 18); c.fillStyle = 'rgba(80,170,230,.85)'; c.fill(); c.setLineDash([14, 10]); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.setLineDash([]); line(c, x - 60, y - 118, x + 60, y - 118, 5, 'rgba(255,255,255,.8)'); });
  if (t > wt(5, 6)) arrow(ctx, 170, 600, 170, 440, '#3fa35b', 14, ramp(t, wt(5, 6), .25));
  courtFront(ctx, cam);
} });

// S06 (L06): the basin from the side; the flat slab floats; OPP points from the right; little arrows press down on the
// slab and bounce off the water line ("kept it from cutting through").
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const d = S[6] - S[5], dr = drift(t, 3), cam = zoomAt(540, 780, 1.15 + .08 * ease(lt / d), dr[0] + lerp(-20, 20, lt / d), dr[1]);
  courtyard(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const wy = basinBack(ctx, 440, 1000, 560, 320);
  const flat = ramp(t, wt(6, 4), .4);
  ice(ctx, 440, wy - 4 + Math.sin(t * 2) * 3, lerp(200, 360, flat), lerp(60, 34, flat), Math.sin(t * 1.5) * .02);
  basinFront(ctx, 440, 1000, 560, 320);
  if (t > wt(6, 8)) for (let i = 0; i < 3; i++) { const ph = ((t - wt(6, 8)) * 1.4 + i / 3) % 1, x = 330 + i * 110, y = wy - 150 + (ph < .6 ? ph / .6 * 110 : 110 - (ph - .6) / .4 * 70); arrow(ctx, x, y - 70, x, y, '#e0392f', 10, 1); }
  drawStick(ctx, C(OPP, { x: 900, y: 1060, s: 400, flip: -1, arms: { L: [.3, -.1], R: [1.75, -.15] },
    face: { eyes: 'normal', look: [.9, .3], mouth: 'smirk', browAng: .25, blink: blinkAt(lt, 1.3) } }));
  courtFront(ctx, cam);
} });

// S07 (L07): GAL beside the basin; ice of every shape floats and bobs.
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 3), cam = zoomAt(560, 800, 1.12 + .07 * ease(lt / d), dr[0] + lerp(30, -30, lt / d), dr[1]);
  courtyard(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const wy = basinBack(ctx, 640, 1000, 640, 300);
  const shapes = [[420, 70, 64, 0], [540, 50, 50, 1], [660, 150, 34, 0], [800, 90, 70, .3]];
  shapes.forEach(([x, w, h, r], i) => {
    const pop = ramp(t, wt(7, 0) + i * .35, .3), y = lerp(wy + 140, wy - 6, easeOut(pop)) + Math.sin(t * 2.5 + i) * 4;
    if (i === 1) { circle(ctx, x, y, 34); fillStroke(ctx, '#d4f1ff', 5); circle(ctx, x - 10, y - 10, 8); ctx.fillStyle = '#fff'; ctx.fill(); }
    else ice(ctx, x, y, w, h, r * Math.sin(t));
  });
  basinFront(ctx, 640, 1000, 640, 300);
  drawStick(ctx, C(GAL, { x: 180, y: 1060, s: 400, arms: { L: [.3, -.1], R: [1.7, -.1] },
    face: { eyes: 'normal', look: [.9, .2], mouth: 'smile', blink: blinkAt(lt, 1.8) } }));
  courtFront(ctx, cam);
  label(ctx, 'any shape floats', 330, 1420, ramp(t, wt(7, 8), .25) * fadeOut(t, S[7]));
} });

// S08 (L08): a pole pushes a broad slab to the bottom; on "pop" it is let go and shoots up.
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const d = S[8] - S[7], dr = drift(t, 3), cam = zoomAt(540, 760, 1.25 + .1 * ease(lt / d), dr[0], dr[1]);
  courtyard(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const by = 1000, wy = basinBack(ctx, 540, by, 640, 420);
  const tRel = wt(8, 11) - .1, down = kf(t, [[wt(8, 4), 0], [wt(8, 9), 1]]);
  const sy = t < tRel ? lerp(wy - 2, by - 40, ease(down)) : kf(t, [[tRel, by - 40], [tRel + .35, wy - 40, easeOut], [tRel + .7, wy - 2, easeOut]]) + (t > tRel + .7 ? Math.sin(t * 4) * 4 : 0);
  ice(ctx, 540, sy, 360, 42, 0);
  const poleY = t < tRel ? sy - 20 : lerp(sy - 20, wy - 420, ease(clamp((t - tRel) / .3)));
  rrect(ctx, 526, poleY - 640, 28, 640, 8); fillStroke(ctx, '#b97a45', 6);
  basinFront(ctx, 540, by, 640, 420);
  splash(ctx, 540, wy, (t - (tRel + .25)) / .7, 1.3);
  if (t > tRel) arrow(ctx, 820, by - 80, 820, wy + 10, '#3fa35b', 16, ramp(t, tRel, .2));
  courtFront(ctx, cam);
  label(ctx, "Galileo's argument", 108, 300, ramp(t, S[7] + .1, .25));
} });

// S09 (L09): a dashed ghost slab sits at the bottom ("would stay down") and gets a red X; the real slab floats;
// no onlookers: L08-L09 are drawn as Galileo's argument (label), not a demonstration in front of his opponents.
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const d = S[9] - S[8], dr = drift(t, 3), cam = zoomAt(560, 800, 1.1 + .08 * ease(lt / d), dr[0], dr[1]);
  courtyard(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const by = 1000, wy = basinBack(ctx, 540, by, 600, 380);
  ice(ctx, 540, wy - 2 + Math.sin(t * 3) * 3, 300, 40, 0);
  const ga = ramp(t, wt(9, 5), .3);
  if (ga > 0) { ctx.save(); ctx.globalAlpha = ga * .8; rrect(ctx, 390, by - 70, 300, 40, 10); ctx.setLineDash([16, 12]); ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
  basinFront(ctx, 540, by, 600, 380);
  redX(ctx, 540, by - 50, 50, ramp(t, wt(9, 8), .25));
  courtFront(ctx, cam);
  label(ctx, "Galileo's argument", 108, 300, ramp(t, S[8] + .1, .25) * fadeOut(t, S[9]));
} });

// S10 (L10): whip to the modern kitchen; YOU watches a balance: one solid block of ice against the same-size block of
// water in a thin clear box; the ice side rises; label about 9% lighter, USGS.
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const d = S[10] - S[9], dr = drift(t, 3), cam = zoomAt(540, 720, 1.05 + .07 * ease(lt / d), dr[0], dr[1]);
  kitchen(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const tilt = -.14 * ease(clamp((t - wt(10, 3)) / .7));
  balance(ctx, 600, 520, tilt, 230, (c, x, y) => ice(c, x, y - 70, 140, 130, 0),
    (c, x, y) => { rrect(c, x - 70, y - 135, 140, 130, 12); c.fillStyle = 'rgba(80,170,230,.9)'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); line(c, x - 60, y - 118, x + 60, y - 118, 5, 'rgba(255,255,255,.8)'); });
  drawStick(ctx, C(YOU, { x: 150, y: 1040, s: 400, arms: { L: [.3, -.1], R: [1.6, -.3] },
    face: { eyes: t > wt(10, 6) ? 'wide' : 'normal', look: [.8, -.3], mouth: t > wt(10, 6) ? 'o' : 'smile', blink: blinkAt(lt, 1.0) } }));
  kitchenFront(ctx, cam);
  label(ctx, 'same size: ice about 9% lighter', 110, 300, ramp(t, wt(10, 6), .25) * fadeOut(t, S[10]));
  label(ctx, 'USGS', 110, 400, ramp(t, wt(10, 6) + .2, .25) * fadeOut(t, S[10]));
} });

// S11 (L11): a magnifier dives into the water; molecules tumble, packed close.
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const d = S[11] - S[10], z = 1 + .06 * ease(lt / d), dr = drift(t, 2);
  lensBG(ctx, t, MC[0], MC[1], MR, 0);
  ctx.save(); ctx.translate(540 + dr[0], 640 + dr[1]); ctx.scale(z, z); ctx.translate(-540, -640);
  ctx.save(); circle(ctx, MC[0], MC[1], MR); ctx.clip();
  molField(ctx, t, 0, 0);
  ctx.restore(); ctx.restore();
  label(ctx, 'liquid water', 330, 1420, ramp(t, wt(11, 1), .25) * fadeOut(t, S[11]));
} });

// S12 (L12): the molecules slide into rings of six as it freezes; on "six" one ring lights yellow.
SHOTS.push({ start: S[11], end: S[12], tr: 'cut', draw(ctx, lt, t) {
  const d = S[12] - S[11], z = 1.06 + .05 * ease(lt / d), dr = drift(t, 2), lock = clamp((t - wt(12, 2)) / (wt(12, 6) - wt(12, 2) + .3));
  lensBG(ctx, t, MC[0], MC[1], MR, lock);
  ctx.save(); ctx.translate(540 + dr[0], 640 + dr[1]); ctx.scale(z, z); ctx.translate(-540, -640);
  ctx.save(); circle(ctx, MC[0], MC[1], MR); ctx.clip();
  molField(ctx, t, lock, 0);
  const six = ramp(t, wt(12, 12), .3);
  if (six > 0) { ctx.save(); ctx.globalAlpha = six; ctx.beginPath(); const r = 62; for (let k = 0; k < 7; k++) { const b = k / 6 * TAU + Math.PI / 6; ctx[k ? 'lineTo' : 'moveTo'](MC[0] + Math.cos(b) * r, MC[1] + Math.sin(b) * r); } ctx.lineWidth = 16; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  ctx.restore(); ctx.restore();
  snowflake(ctx, 900, 300, 50, ramp(t, wt(12, 1), .3));
  label(ctx, 'freezing', 330, 1420, ramp(t, wt(12, 1), .25) * fadeOut(t, S[12]));
} });

// S13 (L13): the frozen rings; the open space in the middle of every ring glows.
SHOTS.push({ start: S[12], end: S[13], tr: 'cut', draw(ctx, lt, t) {
  const d = S[13] - S[12], z = 1.11 + .1 * ease(lt / d), dr = drift(t, 2);
  lensBG(ctx, t, MC[0], MC[1], MR, 1);
  ctx.save(); ctx.translate(540 + dr[0], 640 + dr[1]); ctx.scale(z, z); ctx.translate(-540, -640);
  ctx.save(); circle(ctx, MC[0], MC[1], MR); ctx.clip();
  molField(ctx, t, 1, ramp(t, wt(13, 3), .4));
  ctx.restore(); ctx.restore();
  label(ctx, 'ice', 330, 1420, ramp(t, S[12] + .1, .25) * fadeOut(t, S[13]));
} });

// S14 (L14): pull back out to the kitchen glass; the cube floats with its gaps showing inside; the argon cube lies at
// the bottom of its flask. Last image: the cube bobbing on top.
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const d = S[14] - S[13], dr = drift(t, 3), cam = zoomAt(700, 700, lerp(1.6, 1.12, ease(clamp(lt / 1.6))), dr[0], dr[1]);
  kitchen(ctx, cam, t);
  applyCam(ctx, cam, 1);
  ellipse(ctx, 300, 935, 150, 16); ctx.fillStyle = 'rgba(60,40,20,.2)'; ctx.fill();
  flask(ctx, 300, 930, 230, 520, t, 860);
  ellipse(ctx, 770, 935, 140, 16); ctx.fillStyle = 'rgba(60,40,20,.2)'; ctx.fill();
  const wy = glassBack(ctx, 770, 930, 250, 460, .72);
  ice(ctx, 770, wy - 2 + Math.sin(t * 3) * 4, 110, 100, Math.sin(t * 2) * .06, 1, ramp(t, wt(14, 1), .4) * (1 - .5 * ramp(t, wt(14, 8), .6)));
  glassFront(ctx, 770, 930, 250, 460, .72);
  if (t > wt(14, 8)) arrow(ctx, 900, wy + 90, 900, wy - 60, '#3fa35b', 14, ramp(t, wt(14, 8), .2));
  kitchenFront(ctx, cam);
} });

// ---------- sound ----------
sfx('soft_pop', .2, .3);                   // S01 ice splash
sfx('boing_soft', T_BOB, .25);             // S01 bob up
sfx('squish_soft', wt(3, 4), .3);          // S03 squeeze
sfx('ice_crackle', wt(3, 8), .25);         // S03 ice appears
sfx('soft_thud', wt(5, 6), .3);            // S05 balance tips
sfx('POP', wt(8, 11), .3);                 // S08 slab pops up
sfx('soft_thud', wt(10, 3), .3);           // S10 balance tips
sfx('ice_crackle', wt(12, 2), .3);         // S12 freezing
sfx('soft_chime', wt(13, 3), .25);         // S13 gaps glow
sfx('soft_pop', wt(14, 8), .25);           // S14 floats
bed('room_tone_paper', S[0], S[1], .12);
bed('farm_birds', S[1], S[9], .1);
bed('room_tone_paper', S[9], S[10], .12);
bed('inside_kernel_hum', S[10], S[13], .12);
