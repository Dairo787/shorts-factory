// ---------- The Bread That Made A Town See Things: 19 shots, one per script line ----------
// Cuts on the first word of each line (same frame as the caption change). Actions on words with wt(line, word).
// Cast with faces (3): the villager (blue shirt, beret), the inspector (tan trench coat, grey hat), the historian
// (green cardigan, round glasses). Everyone else is a silhouette, a hand or a crowd shape. The deaths are four candles;
// nobody is shown falling or hurt. Faces and key props stay above the caption band (y 1060-1240).
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const SHOTS = [];
const S = [0]; for (let l = 2; l <= 19; l++) S.push(L(l)); S.push(END);

// ---------- costumes ----------
HATS.beret = (ctx, hx, hy, hr, lw) => {   // a flat dark-red beret, tilted, with a little stalk
  const b = hy - hr * .62;
  ctx.save(); ctx.translate(hx + hr * .1, b); ctx.rotate(-.18);
  ellipse(ctx, 0, -hr * .12, hr * 1.12, hr * .42); fillStroke(ctx, '#8e2a33', lw);
  ctx.save(); ellipse(ctx, 0, -hr * .12, hr * 1.12, hr * .42); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.16)'; ellipse(ctx, -hr * .35, -hr * .3, hr * .5, hr * .14); ctx.fill(); ctx.restore();
  line(ctx, 0, -hr * .5, hr * .05, -hr * .7, lw * 1.2, INK);
  ctx.restore();
};
HATS.fedora = (ctx, hx, hy, hr, lw) => {   // grey hat with a dark band (the inspector)
  const b = hy - hr * .55;
  ellipse(ctx, hx, b, hr * 1.45, hr * .22); fillStroke(ctx, '#6d7178', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .82, b); ctx.quadraticCurveTo(hx - hr * .9, hy - hr * 1.45, hx - hr * .2, hy - hr * 1.38); ctx.quadraticCurveTo(hx, hy - hr * 1.2, hx + hr * .2, hy - hr * 1.38); ctx.quadraticCurveTo(hx + hr * .9, hy - hr * 1.45, hx + hr * .82, b); ctx.closePath(); fillStroke(ctx, '#7d828a', lw);
  ctx.save(); ctx.beginPath(); ctx.rect(hx - hr, b - hr * .32, hr * 2, hr * .26); ctx.clip(); ctx.beginPath(); ctx.moveTo(hx - hr * .82, b); ctx.quadraticCurveTo(hx - hr * .9, hy - hr * 1.45, hx, hy - hr * 1.3); ctx.quadraticCurveTo(hx + hr * .9, hy - hr * 1.45, hx + hr * .82, b); ctx.closePath(); ctx.fillStyle = '#2f2b33'; ctx.fill(); ctx.restore();
};
HATS.glasses = (ctx, hx, hy, hr, lw) => {   // round glasses and a little grey hair (the historian)
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.0, Math.PI + .25, Math.PI + .95); ctx.lineWidth = .03; ctx.strokeStyle = '#a7a3a8'; ctx.stroke();
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.0, -.95, -.25); ctx.stroke();
  for (const sx of [-1, 1]) { circle(ctx, hx + sx * .072, hy - .005, .058); ctx.lineWidth = .012; ctx.strokeStyle = INK; ctx.stroke(); }
  line(ctx, hx - .014, hy - .01, hx + .014, hy - .01, .01);
};
function trench(ctx, { tw, tTop }) {   // tan coat: lapels, belt, buttons
  ctx.fillStyle = '#b48f55'; ctx.beginPath(); ctx.moveTo(-.07, tTop); ctx.lineTo(0, tTop + .13); ctx.lineTo(.07, tTop); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(-.03, tTop); ctx.lineTo(0, tTop + .07); ctx.lineTo(.03, tTop); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a7642'; ctx.fillRect(-tw, -.37, tw * 2, .04);
  ctx.fillStyle = '#5a4022'; for (let i = 0; i < 3; i++) { circle(ctx, -.045, tTop + .16 + i * .06, .008); ctx.fill(); circle(ctx, .045, tTop + .16 + i * .06, .008); ctx.fill(); }
}
function cardigan(ctx, { tw, tTop }) {   // green cardigan over a white shirt
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(-.04, tTop); ctx.lineTo(0, tTop + .12); ctx.lineTo(.04, tTop); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e9c04a'; for (let i = 0; i < 4; i++) { circle(ctx, .012, tTop + .15 + i * .05, .008); ctx.fill(); }
}
function workShirt(ctx, { tw, tTop }) {   // open collar and a pocket (the villager)
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(-.045, tTop); ctx.lineTo(0, tTop + .06); ctx.lineTo(.045, tTop); ctx.closePath(); ctx.fill();
  rrect(ctx, .02, tTop + .08, .06, .055, .008); ctx.fillStyle = '#2f68b5'; ctx.fill();
}
const VILLAGER = { cols: ['#3d7fd0', '#3d7fd0'], hat: 'beret', outfit: workShirt };
const INSPECTOR = { cols: ['#c9a46a', '#c9a46a'], belt: false, hat: 'fedora', outfit: trench };
const HISTORIAN = { cols: ['#3f8f5a', '#3f8f5a'], belt: false, hat: 'glasses', outfit: cardigan };
function silhouette(ctx, x, y, s, o = {}) { drawStick(ctx, Object.assign({ x, y, s, sil: o.col || '#3b2f45', hat: 'none' }, o)); }
function flatCap(ctx, x, y, s, col = '#3b2f45') {   // a cap on a silhouette head (x, y = head centre)
  ellipse(ctx, x + s * .04, y - s * .13, s * .21, s * .07); ctx.fillStyle = col; ctx.fill();
}

// ---------- props ----------
function loaf(ctx, x, y, len, rot = 0, o = {}) {   // a long golden loaf with slashes; o.dark: grey-purple spoiled loaf
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const h = len * .26, col = o.dark ? '#7b6a78' : '#e0a24a';
  ellipse(ctx, 0, 0, len / 2, h / 2); fillStroke(ctx, col, Math.max(3, len * .025));
  ctx.save(); ellipse(ctx, 0, 0, len / 2, h / 2); ctx.clip();
  ctx.fillStyle = o.dark ? 'rgba(30,10,40,.25)' : 'rgba(150,70,10,.22)'; ctx.fillRect(-len, h * .1, len * 2, h);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ellipse(ctx, -len * .1, -h * .25, len * .32, h * .1); ctx.fill();
  if (o.dark) { const R = rng(4); ctx.fillStyle = '#2b1f30'; for (let i = 0; i < 18; i++) { circle(ctx, (R() - .5) * len * .9, (R() - .5) * h * .8, len * (.012 + R() * .018)); ctx.fill(); } }
  ctx.restore();
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * len * .17 - len * .05, -h * .28); ctx.quadraticCurveTo(i * len * .17, -h * .05, i * len * .17 + len * .06, h * .2); ctx.lineWidth = Math.max(2.5, len * .02); ctx.strokeStyle = o.dark ? '#4a3a4a' : '#b8742a'; ctx.stroke(); }
  if (o.torn) { ctx.beginPath(); const ex = o.torn * len / 2; for (let k = -3; k <= 3; k++) ctx.lineTo(ex + (k % 2) * len * .03, k * h / 7); ctx.lineWidth = len * .02; ctx.strokeStyle = '#fff1d0'; ctx.stroke(); }
  ctx.restore();
}
function flower(ctx, x, y, r, col = '#e8459a', grow = 1, rot = 0) {   // a cartoon flower (a vision)
  if (grow <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(grow, grow);
  line(ctx, 0, 0, 0, r * 1.6, r * .22, '#3f9a4a');
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; circle(ctx, Math.cos(a) * r * .62, -r * .2 + Math.sin(a) * r * .62, r * .5); fillStroke(ctx, col, r * .12); }
  circle(ctx, 0, -r * .2, r * .4); fillStroke(ctx, '#ffd23a', r * .12);
  ctx.restore();
}
function visionCat(ctx, x, y, s, t, flip = 1, a = .8) {   // a see-through cartoon striped cat (the imagined animals)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s * flip, s);
  const run = Math.sin(t * 16);
  ctx.setLineDash([14, 9]);
  ellipse(ctx, 0, 0, 120, 52); fillStroke(ctx, '#b07be8', 7, '#5b2e8f');
  circle(ctx, 120, -40, 50); fillStroke(ctx, '#b07be8', 7, '#5b2e8f');
  ctx.setLineDash([]);
  for (const [ex, ey] of [[95, -80], [140, -80]]) { path(ctx, [[ex - 16, ey + 14], [ex, ey - 16], [ex + 16, ey + 14]]); fillStroke(ctx, '#b07be8', 6, '#5b2e8f'); }
  ctx.fillStyle = '#5b2e8f'; for (let i = -2; i <= 2; i++) ctx.fillRect(i * 38 - 6, -46, 12, 40);
  circle(ctx, 112, -48, 9); circle(ctx, 140, -48, 9); ctx.fillStyle = '#ffe14d'; ctx.fill();
  for (const [lx, ph] of [[-70, 0], [-40, 1.5], [50, 3], [80, 4.5]]) line(ctx, lx, 40, lx + 30 * Math.sin(t * 16 + ph), 100, 14, '#5b2e8f');
  ctx.beginPath(); ctx.moveTo(-118, -10); ctx.quadraticCurveTo(-200, -60 + run * 20, -190, -120); ctx.lineWidth = 14; ctx.strokeStyle = '#5b2e8f'; ctx.stroke();
  ctx.restore();
}
function visionTint(ctx, a) {   // a soft purple-pink haze for the visions
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light';
  const g = ctx.createRadialGradient(540, 760, 100, 540, 900, 1200); g.addColorStop(0, `rgba(255,120,220,${.0})`); g.addColorStop(1, `rgba(150,60,220,${.75 * a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function candle(ctx, x, y, s, t, lit = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -30, -12, 60, 14, 5); fillStroke(ctx, '#b88a3a', 4);
  rrect(ctx, -12, -130, 24, 120, 6); fillStroke(ctx, '#fbf6e6', 4);
  line(ctx, 0, -130, 0, -142, 3);
  if (lit > 0) {
    const f = 1 + .12 * Math.sin(t * 17 + x) + .06 * Math.sin(t * 29);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -165, 4, 0, -165, 110 * lit); g.addColorStop(0, `rgba(255,220,140,${.6 * lit})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-120, -285, 240, 240); ctx.restore();
    ctx.save(); ctx.translate(0, -138); ctx.scale(lit, f * lit); ctx.beginPath(); ctx.moveTo(0, -46); ctx.quadraticCurveTo(16, -14, 0, 0); ctx.quadraticCurveTo(-16, -14, 0, -46); fillStroke(ctx, '#ffcf4a', 3); ctx.restore();
  }
  ctx.restore();
}
function stampMark(ctx, x, y, str, a, rot = -.12, size = 96, col = '#d0332b') {
  if (a <= 0) return; const k = 1 + .5 * (1 - easeOut(clamp(a)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = clamp(a * 1.4);
  ctx.font = `800 ${size}px Poppins`; const w = ctx.measureText(str).width + 50;
  rrect(ctx, -w / 2, -size * .7, w, size * 1.4, 14); ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.stroke();
  text(ctx, str, 0, 4, size, col, col, 0, 'Poppins', 800);
  ctx.restore();
}
function stamper(ctx, x, y, down) {
  const yy = y - 260 * (1 - down);
  ctx.save(); ctx.translate(x, yy);
  rrect(ctx, -26, -230, 52, 170, 20); fillStroke(ctx, '#8a5a2c', 6); circle(ctx, 0, -240, 40); fillStroke(ctx, '#a86b34', 6);
  rrect(ctx, -110, -70, 220, 60, 10); fillStroke(ctx, '#6e4422', 6); rrect(ctx, -104, -14, 208, 16, 4); fillStroke(ctx, '#d0332b', 4);
  ctx.restore();
}
function bigX(ctx, x, y, r, p) {   // a red X drawn on, stroke by stroke
  if (p <= 0) return; ctx.save(); ctx.lineCap = 'round';
  const a = clamp(p * 2), b = clamp(p * 2 - 1);
  for (const [lw, col] of [[44, INK], [28, '#e0392f']]) {
    line(ctx, x - r, y - r, x - r + 2 * r * a, y - r + 2 * r * a, lw, col);
    if (b > 0) line(ctx, x + r, y - r, x + r - 2 * r * b, y - r + 2 * r * b, lw, col);
  }
  ctx.restore();
}
function paper(ctx, x, y, w, h, rot = 0, col = '#fbf5e4') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -w / 2, -h / 2, w, h, 10); fillStroke(ctx, col, 6);
  for (let i = 0; i < 5; i++) line(ctx, -w * .36, -h * .3 + i * h * .13, w * (.36 - (i % 2) * .1), -h * .3 + i * h * .13, 5, 'rgba(90,70,60,.35)');
  ctx.restore();
}
function rye(ctx, x, y, h, t, o = {}) {   // a rye stalk with a bearded ear; o.ergot: black spurs (0..1)
  const sw = Math.sin(t * 1.6 + x * .01) * 8;
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sw * .3, -h * .5, sw, -h); ctx.lineWidth = o.lw || 7; ctx.strokeStyle = '#b9a04a'; ctx.stroke();
  const top = -h, n = 9;
  for (let i = 0; i < n; i++) for (const sd of [-1, 1]) {
    const gy = top - i * (o.g || 26), gx = sw + sd * (o.g || 26) * .42;
    ellipse(ctx, gx, gy, (o.g || 26) * .32, (o.g || 26) * .55, sd * .35); fillStroke(ctx, '#e3c25e', 3);
    line(ctx, gx + sd * 4, gy - (o.g || 26) * .4, gx + sd * (o.g || 26) * .9, gy - (o.g || 26) * 1.8, 2.5, '#c9a850');
    if (o.ergot && (i * 2 + (sd > 0)) % 5 === 2) { const e = o.ergot; ctx.save(); ctx.translate(gx + sd * 6, gy - 8); ctx.rotate(sd * .5); ctx.beginPath(); ctx.moveTo(-(o.g || 26) * .22, 0); ctx.quadraticCurveTo(0, -(o.g || 26) * 1.9 * e, (o.g || 26) * .18, 0); ctx.closePath(); fillStroke(ctx, '#231a22', 3); ctx.restore(); }
  }
  ctx.restore();
}
function rain(ctx, t, a, x0 = -200, x1 = 1300, y0 = -300, y1 = 1900, n = 90) {
  if (a <= 0) return; const R = rng(21); ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = '#d8f1ff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, R()), sp = 1200 + R() * 500, y = y0 + ((R() * (y1 - y0) + t * sp) % (y1 - y0)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 46); ctx.stroke(); }
  ctx.restore();
}
function rainCloud(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cloudShape(ctx, 0, 0, 100, 2); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(40,50,70,.6)'; ctx.stroke();
  cloudShape(ctx, 0, 0, 100, 2); ctx.fillStyle = '#9aa7b8'; ctx.fill();
  ctx.restore();
}
function sack(ctx, x, y, s, o = {}) {   // a flour sack; o.stains: dark spots 0..1
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-140, -150, -90, -260); ctx.lineTo(-60, -300); ctx.lineTo(60, -300); ctx.lineTo(90, -260); ctx.quadraticCurveTo(140, -150, 110, 0); ctx.closePath(); fillStroke(ctx, '#efe4c8', 7);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(120,90,40,.15)'; ctx.fillRect(30, -320, 120, 340);
  if (o.stains) { ctx.globalAlpha = o.stains; ctx.fillStyle = '#4a3a52'; for (const [sx, sy, r] of [[-40, -120, 30], [10, -90, 18], [-10, -160, 14], [40, -60, 22]]) { ellipse(ctx, sx, sy, r * 1.3, r); ctx.fill(); } }
  ctx.restore();
  line(ctx, -70, -280, 70, -280, 8, '#9a7a4a');
  text(ctx, 'FARINE', 0, -190, 40, '#8a6a3a', INK, 0, 'Poppins', 800);
  ctx.restore();
}
function poisonTin(ctx, x, y, s, tilt = 0) {   // a farm-poison tin with a skull sign (no brand)
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  rrect(ctx, -70, -190, 140, 190, 14); fillStroke(ctx, '#5fa37a', 7);
  rrect(ctx, -40, -215, 80, 30, 8); fillStroke(ctx, '#3f7a56', 6);
  rrect(ctx, -52, -150, 104, 104, 10); fillStroke(ctx, '#fbf5e4', 5);
  circle(ctx, 0, -108, 26); fillStroke(ctx, '#fbf5e4', 5); circle(ctx, -9, -110, 6); circle(ctx, 9, -110, 6); ctx.fillStyle = INK; ctx.fill();
  line(ctx, -32, -70, 32, -58, 7); line(ctx, 32, -70, -32, -58, 7);
  ctx.restore();
}
function magnifier(ctx, x, y, r, rot = .7) {
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.rotate(rot); rrect(ctx, r * .9, -14, r * 1.1, 28, 12); fillStroke(ctx, '#6b4426', 6); ctx.restore();
  circle(ctx, 0, 0, r); ctx.fillStyle = 'rgba(200,235,255,.25)'; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#c9ced6'; ctx.stroke();
  ctx.restore();
}
function qmark(ctx, x, y, size, a = 1, col = '#ffd23a') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); text(ctx, '?', x, y, size, col, INK, size * .12, 'Poppins', 800); ctx.restore(); }

// ---------- worlds ----------
// the town: sky, sun, clouds, far hills, the river with an old arched stone bridge, a row of houses, a cobbled street
function town(ctx, cam, t, o = {}) {
  const hz = o.hz || 700;
  applyCam(ctx, cam, .1); drawSky(ctx, o.skyTop || '#3ea6ee', o.skyBot || '#d5f0fb', -700, hz + 100);
  applyCam(ctx, cam, .15); if (!o.noSun) drawSun(ctx, o.sunX || 860, o.sunY || 230, 64, t, .85);
  applyCam(ctx, cam, .25); drawCloud(ctx, 150 + t * 6, 230, 86, 3, .95); drawCloud(ctx, 720 + t * 4, 360, 60, 5, .95); drawCloud(ctx, 1150 + t * 5, 150, 72, 8, .9);
  applyCam(ctx, cam, .35);
  ctx.fillStyle = '#7fb86a'; ctx.beginPath(); ctx.moveTo(-1200, hz - 40); for (let x = -1200; x <= 2400; x += 40) ctx.lineTo(x, hz - 110 - 50 * Math.sin(x * .004) - 25 * Math.sin(x * .013)); ctx.lineTo(2400, hz); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.45)'; ctx.stroke();
  // river and bridge
  applyCam(ctx, cam, .5);
  const ry = hz - 60; ctx.fillStyle = '#4fb3e0'; ctx.fillRect(-1500, ry, 4200, 70); line(ctx, -1500, ry, 2700, ry, 5, 'rgba(34,28,34,.5)');
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 5; for (let i = 0; i < 14; i++) { const xx = ((i * 260 + t * 40) % 3200) - 1200; line(ctx, xx, ry + 25 + (i % 3) * 14, xx + 50, ry + 25 + (i % 3) * 14, 5, 'rgba(255,255,255,.6)'); }
  ctx.fillStyle = '#d9c39a'; ctx.fillRect(-700, ry - 70, 2400, 40); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-700, ry - 70, 2400, 40);
  for (let i = 0; i < 12; i++) { const ax = -650 + i * 200; ctx.beginPath(); ctx.moveTo(ax, ry + 40); ctx.lineTo(ax, ry - 30); ctx.lineTo(ax + 40, ry - 30); ctx.arc(ax + 100, ry + 40, 60, Math.PI, 0, false); ctx.lineTo(ax + 160, ry - 30); ctx.lineTo(ax + 200, ry - 30); ctx.lineTo(ax + 200, ry + 40); ctx.fillStyle = '#e6d2a8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(34,28,34,.6)'; ctx.stroke(); }
  // houses
  applyCam(ctx, cam, o.houseDepth || .75);
  const HC = ['#f3d9a4', '#f0b98a', '#f6e7c8', '#e9a77d', '#f2cf8f'];
  for (let i = -6; i < 16; i++) {
    const x = i * 170, h = 260 + ((i * 53) % 90 + 90) % 90, top = hz - h + 10, col = HC[((i % 5) + 5) % 5];
    rrect(ctx, x, top, 160, h + 30, 4); fillStroke(ctx, col, 5);
    path(ctx, [[x - 12, top], [x + 80, top - 60], [x + 172, top]]); fillStroke(ctx, '#c8573a', 5);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const wx = x + 25 + c * 70, wy = top + 40 + r * 100; rrect(ctx, wx, wy, 42, 60, 4); fillStroke(ctx, '#4b6f99', 4); rrect(ctx, wx - 16, wy, 14, 60, 3); fillStroke(ctx, '#3f9a6a', 3); rrect(ctx, wx + 44, wy, 14, 60, 3); fillStroke(ctx, '#3f9a6a', 3); }
  }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = o.ground || '#cdb48a'; ctx.fillRect(-1600, hz + 30, 4200, 2600); line(ctx, -1600, hz + 30, 2600, hz + 30, 5, 'rgba(34,28,34,.45)');
  ctx.fillStyle = 'rgba(120,90,50,.18)'; for (let y = hz + 70; y < 2400; y += 70) for (let x = -1600 + ((y / 70) % 2) * 60; x < 2600; x += 120) { ellipse(ctx, x, y, 46, 20); ctx.fill(); }
}
// plane trees (round crowns) near the street
function planeTrees(ctx, xs, base, r = 110) { xs.forEach((x, i) => treeTop(ctx, x, base, r, 10 + i, .55)); }
// the bakery shop front: awning, sign, window with loaves and a baker's silhouette
function bakery(ctx, x, y, s, t, o = {}) {   // (x, y) = bottom centre of the shop front
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -260, -560, 520, 560, 6); fillStroke(ctx, '#f6e7c8', 7);
  rrect(ctx, -240, -520, 480, 80, 10); fillStroke(ctx, '#2f63c9', 6);
  text(ctx, 'BOULANGERIE', 0, -478, 50, '#fff', INK, 0, 'Poppins', 800);
  for (let i = 0; i < 8; i++) { path(ctx, [[-270 + i * 67.5, -430], [-270 + (i + 1) * 67.5, -430], [-270 + (i + 1) * 67.5, -370], [-270 + (i + .5) * 67.5, -345], [-270 + i * 67.5, -370]]); fillStroke(ctx, i % 2 ? '#fff' : '#e0392f', 5); }
  rrect(ctx, -220, -320, 280, 250, 8); fillStroke(ctx, '#ffe7a8', 6);
  if (o.baker !== false) silhouette(ctx, -80, -80, 220, { arms: { L: [.4, -.4], R: [1.3, -.9] } });
  for (let i = 0; i < 3; i++) loaf(ctx, -170 + i * 90, -110, 90, -.3 + i * .15);
  rrect(ctx, 90, -330, 130, 330, 6); fillStroke(ctx, '#8a5a2c', 6); circle(ctx, 195, -170, 9); ctx.fillStyle = '#e8c04a'; ctx.fill();
  if (o.glow) { ctx.save(); ctx.globalAlpha = o.glow; rrect(ctx, -275, -575, 550, 590, 20); ctx.lineWidth = 18; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// an office wall: warm wallpaper, a window with sky, a pinned map board
function office(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .5);
  ctx.fillStyle = '#f1dcb0'; ctx.fillRect(-1200, -1200, 3500, 2400);
  ctx.fillStyle = 'rgba(190,140,80,.14)'; for (let x = -1200; x < 2300; x += 90) ctx.fillRect(x, -1200, 34, 2400);
  if (o.window !== false) {
    const wx = o.winX ?? 820; rrect(ctx, wx - 150, 160, 300, 380, 10); fillStroke(ctx, '#bfe6f8', 9);
    ctx.save(); rrect(ctx, wx - 150, 160, 300, 380, 10); ctx.clip(); drawCloud(ctx, wx - 40 + t * 8, 300, 60, 4); ctx.fillStyle = '#7fb86a'; ctx.fillRect(wx - 150, 460, 300, 80); ctx.restore();
    line(ctx, wx, 160, wx, 540, 8); line(ctx, wx - 150, 350, wx + 150, 350, 8);
  }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9a6a3e'; ctx.fillRect(-1400, 1000, 3900, 1600); line(ctx, -1400, 1000, 2500, 1000, 6);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let x = -1400; x < 2500; x += 160) ctx.fillRect(x, 1000, 70, 1600);
}
// near desk edge below the caption band (keeps the lower third full)
function deskFront(ctx, cam, items = true) {
  applyCam(ctx, cam, 1.2);
  rrect(ctx, -400, 1300, 1880, 900, 20); fillStroke(ctx, '#b77a43', 9);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(-400, 1318, 1880, 16);
  if (items) { paper(ctx, 200, 1430, 260, 150, -.08); paper(ctx, 860, 1460, 240, 140, .1); rrect(ctx, 520, 1380, 30, 170, 10); fillStroke(ctx, '#2f63c9', 5); }
}
function library(ctx, cam, t) {   // shelves of coloured books, a lamp glow
  applyCam(ctx, cam, .5);
  ctx.fillStyle = '#e9cfa0'; ctx.fillRect(-1200, -1200, 3500, 2400);
  const R = rng(9), BC = ['#e0392f', '#2f63c9', '#3fa35b', '#f2b52a', '#7a4bc4', '#e8619a', '#1fa89d'];
  for (let sh = 0; sh < 4; sh++) {
    const y = 120 + sh * 230; rrect(ctx, -600, y + 190, 2300, 26, 6); fillStroke(ctx, '#8a5a2c', 6);
    for (let x = -580; x < 1680;) { const w = 34 + R() * 30, h = 120 + R() * 60; rrect(ctx, x, y + 190 - h, w, h, 4); fillStroke(ctx, BC[Math.floor(R() * 7)], 4); x += w + 4; }
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(240, 520, 30, 240, 520, 520); g.addColorStop(0, 'rgba(255,220,150,.35)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(-400, 0, 1300, 1100); ctx.restore();
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9a6a3e'; ctx.fillRect(-1400, 1000, 3900, 1600); line(ctx, -1400, 1000, 2500, 1000, 6);
}
function field(ctx, cam, t, o = {}) {   // a rye field under a big sky
  const hz = o.hz || 760;
  applyCam(ctx, cam, .1); drawSky(ctx, o.skyTop || '#3ea6ee', o.skyBot || '#d5f0fb', -700, hz + 100);
  if (o.sun !== false) { applyCam(ctx, cam, .15); drawSun(ctx, 850, 240, 60, t, o.sunPow ?? .8); }
  applyCam(ctx, cam, .3); ctx.fillStyle = '#86b864'; ctx.beginPath(); ctx.moveTo(-1200, hz); for (let x = -1200; x <= 2400; x += 40) ctx.lineTo(x, hz - 70 - 40 * Math.sin(x * .005)); ctx.lineTo(2400, hz + 10); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.stroke();
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, hz, 0, 1900); g.addColorStop(0, '#d9be62'); g.addColorStop(1, '#b8983e'); ctx.fillStyle = g; ctx.fillRect(-1600, hz, 4200, 2600);
  ctx.strokeStyle = 'rgba(120,90,30,.35)'; ctx.lineWidth = 4; for (let i = 0; i < 40; i++) { const x = -600 + i * 60; line(ctx, x, hz + 20, x + (x - 540) * 1.2, 2000, 4, 'rgba(140,110,40,.3)'); }
}

// ---------- shots ----------
// S01 (L01): the street; the villager tears a loaf; on "bakery" the shop glows; on "seeing" his eyes go wide and
// flowers pop out around him
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 800, 1.08 + lt * .04, dr[0] + lt * 10, dr[1]);
  town(ctx, cam, t, { hz: 640 });
  applyCam(ctx, cam, 1);
  planeTrees(ctx, [-80, 1150], 760, 120);
  bakery(ctx, 330, 1020, .72, t, { glow: Math.sin(Math.PI * clamp((t - wt(1, 9)) / .9)) });
  const tear = clamp(lt / .5), see = t >= wt(1, 13), bite = kf(t, [[wt(1, 6) - .1, 0], [wt(1, 6) + .2, 1], [wt(1, 6) + .7, 1], [wt(1, 6) + 1, 0]]);
  drawStick(ctx, C(VILLAGER, { x: 690, y: 1250, s: 560, bob: Math.sin(t * 3) * .004,
    arms: { L: { ik: [lerp(-.05, -.22, tear), -.5] }, R: { ik: [lerp(.05, .24, tear) - bite * .2, -.5 - bite * .26] } },
    prop(ctx, k, h) { ctx.save(); ctx.translate(h[0] + (k === 'L' ? -.07 : .07), h[1]); ctx.scale(1 / 560, 1 / 560); loaf(ctx, 0, 0, 170, k === 'L' ? -.2 : .2 + bite * .6, { torn: k === 'L' ? 1 : -1 }); ctx.restore(); },
    face: see ? { eyes: 'wide', mouth: 'o', look: [-.2, -.5], browUp: 1 } : { eyes: 'normal', mouth: 'smile', look: [.3, .2] } }));
  if (lt < .7) for (let k = 0; k < 5; k++) { const p = clamp(lt / .7); circle(ctx, 690 + (k - 2) * 30 * p, 860 + 60 * p * p + k * 6, 7); ctx.fillStyle = '#e0a24a'; ctx.fill(); }
  const g = ramp(t, wt(1, 13), .5);
  [[470, 640, '#e8459a'], [880, 600, '#ffd23a'], [560, 520, '#7a4bc4'], [930, 760, '#e0392f'], [450, 800, '#1fa89d']].forEach(([x, y, c], i) => flower(ctx, x, y, 34, c, backOut(clamp(g * 1.6 - i * .15)), Math.sin(t * 3 + i) * .2));
  visionTint(ctx, g * .7);
  foreground(ctx, lt * 30, 1290, 1.3, 5);
  label(ctx, 'southern France', 110, 330, ramp(t, 1.0, .3) * (1 - ramp(t, wt(1, 12), .3)));
} });

// S02 (L02): closer; flowers sprout from his arms and chest on "sprouting"; see-through striped cats chase past on "animals"
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 4), cam = zoomAt(540, 760, 1.12 + lt * .05, dr[0], dr[1]);
  town(ctx, cam, t, { hz: 700, houseDepth: .6 });
  applyCam(ctx, cam, 1);
  planeTrees(ctx, [60, 1060], 880, 140);
  const g = ramp(t, wt(2, 3) - .1, .8), an = t >= wt(2, 9);
  visionTint(ctx, .75);
  const cx = 540, fy = 1520, s = 900;
  drawStick(ctx, C(VILLAGER, { x: cx, y: fy, s, lean: an ? -.05 : 0,
    arms: an ? { L: [2.2, .5], R: [2.0, .7] } : { L: [1.1, -.3], R: [1.0, -.4] },
    face: an ? { eyes: 'wide', mouth: 'o', look: [.9, 0], browUp: 1.2 } : { eyes: 'wide', mouth: 'grin', look: [-.6, .6], browUp: .6 } }));
  // flowers growing out of the sleeves and the chest
  [[cx - .2 * s, fy - .52 * s, '#e8459a', -.6], [cx + .2 * s, fy - .5 * s, '#ffd23a', .6], [cx - .03 * s, fy - .55 * s, '#7a4bc4', 0], [cx + .07 * s, fy - .45 * s, '#e0392f', .3], [cx - .1 * s, fy - .42 * s, '#1fa89d', -.3]]
    .forEach(([x, y, c, r], i) => flower(ctx, x, y, 44, c, backOut(clamp(g * 1.5 - i * .12)), r + Math.sin(t * 2 + i) * .15));
  // the imagined animals run across behind and in front
  const ca = ramp(t, wt(2, 9) - .15, .3);
  visionCat(ctx, lerp(-300, 1400, clamp((t - wt(2, 9) + .1) / 1.6)), 560, 1.05, t, 1, .8 * ca);
  visionCat(ctx, lerp(-500, 1300, clamp((t - wt(2, 10)) / 1.5)), 880, .8, t + .3, 1, .7 * ca);
  foreground(ctx, lt * 40, 1300, 1.4, 8);
} });

// S03 (L03): a house front; low shutters fly open on "jumped" and two faceless figures hop out to the street and run off
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 4), cam = zoomAt(540, 820, 1.06 + lt * .06, dr[0] - lt * 20, dr[1]);
  applyCam(ctx, cam, .1); drawSky(ctx, '#3ea6ee', '#d5f0fb', -700, 500);
  applyCam(ctx, cam, .2); drawCloud(ctx, 300 + t * 6, 200, 80, 4, .95);
  applyCam(ctx, cam, 1);
  rrect(ctx, -300, 120, 1700, 900, 4); fillStroke(ctx, '#f0b98a', 7);
  path(ctx, [[-340, 130], [540, -60], [1420, 130]]); fillStroke(ctx, '#c8573a', 7);
  ctx.fillStyle = '#cdb48a'; ctx.fillRect(-1600, 1020, 4200, 1600); line(ctx, -1600, 1020, 2600, 1020, 5, 'rgba(34,28,34,.45)');
  const wins = [[170, 640, wt(3, 2)], [690, 640, wt(3, 2) + .35]];
  for (const [wx, wy, tj] of wins) {
    rrect(ctx, wx, wy, 220, 280, 8); fillStroke(ctx, '#2c3e58', 7);
    const op = ramp(t, tj - .2, .25);
    for (const sd of [-1, 1]) { const w = 110 * (1 - op * .85); ctx.save(); ctx.translate(sd < 0 ? wx : wx + 220, wy); rrect(ctx, sd < 0 ? 0 : -w, 0, w, 280, 6); fillStroke(ctx, '#3f9a6a', 6); ctx.restore(); }
    rrect(ctx, wx - 20, wy + 280, 260, 26, 6); fillStroke(ctx, '#e6d2a8', 6);
    // the hop: up on the sill, out, down to the street, then a run off to the left
    const p = clamp((t - tj) / .7), q = clamp((t - tj - .7) / 1.2);
    if (t > tj - .25) {
      const x = lerp(wx + 110, wx - 60, p) - 900 * q * q, y = p < 1 ? lerp(wy + 270, 1020, p) - 120 * Math.sin(p * Math.PI) : 1020;
      ctx.save(); if (p < .3) { ctx.beginPath(); ctx.rect(wx, wy - 200, 220, 506); ctx.clip(); }
      silhouette(ctx, x, y, 300, { flip: -1, legs: p < 1 ? { L: [.7, -1.1], R: [.4, -.9] } : walkLegs(t, 16, .7), arms: { L: [2.4, .3], R: [2.2, .5] }, lean: p >= 1 ? -.2 : -.1 });
      ctx.restore();
    }
  }
  for (const [fx, c] of [[150, '#e8459a'], [670, '#e0392f']]) { rrect(ctx, fx, 930, 260, 40, 8); fillStroke(ctx, '#8a5a2c', 5); for (let k = 0; k < 5; k++) flower(ctx, fx + 30 + k * 50, 920, 16, c); }
  planeTrees(ctx, [-60, 1140], 1080, 130);
  foreground(ctx, lt * 30, 1290, 1.3, 9);
} });

// S04 (L04): the whole town from above the river; label "August 1951"; on "hundreds" red-cross pins pop over the roofs
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.18 - lt * .04, dr[0], dr[1]);
  town(ctx, cam, t, { hz: 900, houseDepth: .9 });
  applyCam(ctx, cam, 1);
  planeTrees(ctx, [-60, 300, 760, 1120], 1080, 100);
  const p0 = wt(4, 7) - .1, R = rng(17);
  for (let i = 0; i < 26; i++) {
    const x = 60 + R() * 960, y = 460 + R() * 520, a = backOut(clamp((t - p0 - i * .045) / .25));
    if (a <= 0) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
    path(ctx, [[-22, -10], [22, -10], [0, 34]]); fillStroke(ctx, '#ffffff', 5);
    circle(ctx, 0, -26, 30); fillStroke(ctx, '#ffffff', 5);
    ctx.fillStyle = '#e0392f'; ctx.fillRect(-6, -44, 12, 36); ctx.fillRect(-18, -32, 36, 12);
    ctx.restore();
  }
  foreground(ctx, lt * 20, 1290, 1.3, 11);
  label(ctx, 'August 1951', 110, 330, ramp(t, wt(4, 2), .25));
} });

// S05 (L05): a quiet altar in a bright chapel; four candles are lit one by one, the last on "died"
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 820, 1.15 + lt * .05, dr[0], dr[1]);
  applyCam(ctx, cam, .5);
  const g = ctx.createLinearGradient(0, -400, 0, 1100); g.addColorStop(0, '#f6e2b5'); g.addColorStop(1, '#e9c88e'); ctx.fillStyle = g; ctx.fillRect(-1200, -1200, 3500, 2400);
  for (const wx of [200, 880]) { const arch = () => { ctx.beginPath(); ctx.moveTo(wx - 80, 640); ctx.lineTo(wx - 80, 280); ctx.arc(wx, 280, 80, Math.PI, 0); ctx.lineTo(wx + 80, 640); ctx.closePath(); }; arch(); fillStroke(ctx, '#bfe6f8', 9); lightShaft(ctx, wx, 460, 150, 380, 800, .22); }
  applyCam(ctx, cam, 1);
  rrect(ctx, 140, 860, 800, 200, 10); fillStroke(ctx, '#fbf5e4', 7);
  ctx.fillStyle = '#c9a04a'; ctx.fillRect(140, 880, 800, 16);
  ctx.fillStyle = '#9a6a3e'; ctx.fillRect(-1400, 1060, 3900, 1600); line(ctx, -1400, 1060, 2500, 1060, 6);
  const t0 = wt(5, 0), t1 = wt(5, 5);
  for (let i = 0; i < 4; i++) candle(ctx, 300 + i * 160, 870, 1.3, t, ramp(t, lerp(t0 + .1, t1, i / 3), .3));
  flower(ctx, 200, 820, 26, '#ffffff', 1, -.2); flower(ctx, 880, 820, 26, '#ffffff', 1, .2);
  applyCam(ctx, cam, 1.2);
  for (const [y, h] of [[1440, 120], [1660, 140]]) { rrect(ctx, -300, y, 1680, h, 18); fillStroke(ctx, '#8a5a2c', 8); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-300, y + 10, 1680, 14); }
} });

// S06 (L06): a doctor's desk; a hand opens an old book on a medieval picture (a castle, a hooded figure with flames)
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.05 + lt * .07, dr[0], dr[1]);
  office(ctx, cam, t, { winX: 860 });
  applyCam(ctx, cam, 1);
  rrect(ctx, -200, 940, 1480, 120, 12); fillStroke(ctx, '#b77a43', 8);
  // stethoscope on the desk
  ctx.beginPath(); ctx.moveTo(850, 930); ctx.quadraticCurveTo(980, 760, 900, 700); ctx.quadraticCurveTo(820, 650, 760, 760); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); circle(ctx, 760, 770, 22); fillStroke(ctx, '#c9ced6', 6);
  const op = ramp(t, wt(6, 1), .6);
  ctx.save(); ctx.translate(540, 700); ctx.scale(1.15, 1.15);
  rrect(ctx, -330, -230, 660, 420, 16); fillStroke(ctx, '#7a3f2a', 8);
  rrect(ctx, -310, -215, 300, 390, 8); fillStroke(ctx, '#f6ecd0', 5);
  for (let i = 0; i < 7; i++) line(ctx, -280, -170 + i * 48, -40, -170 + i * 48, 6, 'rgba(90,70,60,.35)');
  ctx.save(); ctx.scale(lerp(-1, 1, op), 1);
  rrect(ctx, 0, -215, 310, 390, 8); fillStroke(ctx, op > .5 ? '#f6ecd0' : '#7a3f2a', 5);
  if (op > .5) {
    // the medieval picture: a castle and a hooded figure with flames at its feet
    ctx.fillStyle = '#bfe6f8'; ctx.fillRect(25, -195, 260, 200);
    path(ctx, [[40, 5], [40, -90], [70, -90], [70, -120], [100, -120], [100, -90], [140, -90], [140, -120], [170, -120], [170, 5]]); fillStroke(ctx, '#c9b48a', 4);
    ctx.fillStyle = '#6a4b8a'; ctx.beginPath(); ctx.moveTo(220, 0); ctx.lineTo(205, -90); ctx.arc(225, -100, 24, Math.PI, 0); ctx.lineTo(260, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    for (const fx of [205, 235, 260]) { ctx.save(); ctx.translate(fx, 0); const f = 1 + .15 * Math.sin(t * 15 + fx); ctx.scale(1, f); ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(14, -10, 0, 0); ctx.quadraticCurveTo(-14, -10, 0, -40); fillStroke(ctx, '#ff8a2a', 3); ctx.restore(); }
    for (let i = 0; i < 3; i++) line(ctx, 40, 60 + i * 40, 270, 60 + i * 40, 6, 'rgba(90,70,60,.35)');
  }
  ctx.restore(); ctx.restore();
  // the doctor's hand turning the page (a faceless hand and sleeve)
  const hx = lerp(500, 820, op), hy = 640 - 80 * Math.sin(op * Math.PI);
  rrect(ctx, hx, hy - 30, 420, 70, 30); fillStroke(ctx, '#f4f1ea', 7);
  ellipse(ctx, hx - 10, hy + 4, 46, 40); fillStroke(ctx, '#3b2f45', 6);
  deskFront(ctx, cam);
  label(ctx, 'the Middle Ages', 110, 330, ramp(t, wt(6, 5), .25));
} });

// S07 (L07): close on rye ears; black spurs grow out on "ergot" (label); grey cloud and rain on "wet weather"
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.0 + lt * .06, dr[0], dr[1]);
  const wet = ramp(t, wt(7, 12) - .1, .6);
  field(ctx, cam, t, { hz: 900, skyTop: mix('#3ea6ee', '#7d8ea6', wet), skyBot: mix('#d5f0fb', '#c3ccd8', wet), sunPow: .8 * (1 - wet) });
  applyCam(ctx, cam, .4); for (const [x, y] of [[250, 220], [800, 300]]) { ctx.save(); ctx.globalAlpha = wet; rainCloud(ctx, x - 200 * (1 - wet), y, 1.3); ctx.restore(); }
  applyCam(ctx, cam, 1);
  const eg = ramp(t, wt(7, 3) - .1, .7);
  for (const [x, h, g] of [[90, 520, 26], [960, 560, 26], [260, 600, 38], [800, 620, 38]]) rye(ctx, x, 1900, h + 600, t, { g, ergot: eg, lw: 9 });
  rye(ctx, 540, 1900, 1080, t, { g: 64, ergot: eg, lw: 14 });
  rain(ctx, t, wet * .8);
  label(ctx, 'ergot', 700, 300, ramp(t, wt(7, 3), .25));
} });

// S08 (L08): the rye field in a downpour; puddles fill between the rows
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 820, 1.12 - lt * .05, dr[0] + lt * 15, dr[1]);
  field(ctx, cam, t, { hz: 760, skyTop: '#7d8ea6', skyBot: '#c3ccd8', sun: false });
  applyCam(ctx, cam, .4); rainCloud(ctx, 200 + t * 10, 240, 1.5); rainCloud(ctx, 760 + t * 6, 330, 1.2); rainCloud(ctx, 1100, 160, 1.1);
  applyCam(ctx, cam, 1);
  const pd = ramp(t, wt(8, 5) - .2, 1.0);
  for (const [x, y, r] of [[260, 960, 120], [760, 1010, 150], [480, 900, 90], [940, 900, 80]]) { ellipse(ctx, x, y, r * pd, r * .25 * pd); fillStroke(ctx, '#8fc8e8', 4); }
  for (let i = 0; i < 14; i++) rye(ctx, 40 + i * 78, 860 + (i % 3) * 30, 150 + (i % 4) * 20, t, { g: 12, lw: 4 });
  rain(ctx, t, 1, -200, 1300, -300, 1900, 140);
  for (let i = 0; i < 9; i++) rye(ctx, -40 + i * 145, 1950, 560 + (i % 3) * 80, t, { g: 26, lw: 8 });
} });

// S09 (L09): the inspector at a wall map of France; a dotted trail runs from the town to a mill icon, hundreds of km
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 780, 1.04 + lt * .05, dr[0], dr[1]);
  office(ctx, cam, t, { window: false });
  applyCam(ctx, cam, 1);
  rrect(ctx, 260, 180, 720, 720, 14); fillStroke(ctx, '#bfe6f8', 8);
  // a simple France shape
  const F = [[520, 240], [640, 270], [760, 330], [860, 380], [840, 520], [880, 640], [820, 760], [700, 800], [600, 780], [500, 830], [420, 780], [430, 650], [360, 560], [330, 430], [410, 400], [470, 300]];
  path(ctx, F); fillStroke(ctx, '#9bd27a', 6);
  const town = [760, 700], mill = [450, 520];
  circle(ctx, town[0], town[1], 16); fillStroke(ctx, '#e0392f', 5);
  const p = ramp(t, wt(9, 1), 1.4);
  ctx.save(); ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(town[0], town[1]);
  const cx = 640, cy = 520; for (let k = 1; k <= 30; k++) { const u = k / 30 * p; ctx.lineTo((1 - u) * (1 - u) * town[0] + 2 * u * (1 - u) * cx + u * u * mill[0], (1 - u) * (1 - u) * town[1] + 2 * u * (1 - u) * cy + u * u * mill[1]); }
  ctx.lineWidth = 10; ctx.strokeStyle = '#e0392f'; ctx.stroke(); ctx.restore();
  // the mill icon (a little water mill) pops on "mill"
  const m = backOut(ramp(t, wt(9, 6) - .1, .35));
  if (m > 0) { ctx.save(); ctx.translate(mill[0], mill[1]); ctx.scale(m, m); rrect(ctx, -40, -60, 80, 70, 4); fillStroke(ctx, '#f6e7c8', 5); path(ctx, [[-50, -60], [0, -100], [50, -60]]); fillStroke(ctx, '#c8573a', 5); circle(ctx, 50, -10, 34); fillStroke(ctx, '#8a5a2c', 5); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t * 2; line(ctx, 50, -10, 50 + Math.cos(a) * 34, -10 + Math.sin(a) * 34, 4); } ctx.restore(); }
  const insp = { x: 230, y: 1040, s: 500 };
  const pt = ramp(t, wt(9, 1) - .2, .4);
  drawStick(ctx, C(INSPECTOR, { x: insp.x, y: insp.y, s: insp.s, arms: { L: [.3, -.1], R: [lerp(.3, 2.1, pt), lerp(-.1, .2, pt)] }, face: { eyes: 'normal', look: [.8, -.4], mouth: 'flat', browAng: .15 } }));
  deskFront(ctx, cam);
} });

// S10 (L10): a cell; the barred door slides shut on "jail" over two floury faceless men; the inspector nods
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 800, 1.06 + lt * .05, dr[0] - lt * 10, dr[1]);
  applyCam(ctx, cam, .6);
  ctx.fillStyle = '#d9d2c4'; ctx.fillRect(-1200, -1200, 3500, 2400);
  ctx.strokeStyle = 'rgba(120,110,100,.35)'; ctx.lineWidth = 4; for (let y = -400; y < 1100; y += 80) for (let x = -1200 + ((y / 80) % 2) * 80; x < 2300; x += 160) ctx.strokeRect(x, y, 160, 80);
  rrect(ctx, 560, 240, 200, 140, 10); fillStroke(ctx, '#bfe6f8', 8); for (let i = 1; i < 4; i++) line(ctx, 560 + i * 50, 240, 560 + i * 50, 380, 7);
  lightShaft(ctx, 660, 380, 180, 420, 700, .2);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8f8a80'; ctx.fillRect(-1400, 1000, 3900, 1600); line(ctx, -1400, 1000, 2500, 1000, 6);
  // the two men (miller with a cap), dusted with flour
  silhouette(ctx, 330, 1000, 400, { col: '#4a4058', arms: { L: [.2, -.1], R: [.25, -.1] } }); flatCap(ctx, 330, 1000 - .765 * 400, 400, '#4a4058');
  silhouette(ctx, 540, 1000, 380, { col: '#3b2f45', arms: { L: [.25, -.1], R: [.2, -.1] } });
  const R = rng(5); ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 30; i++) { circle(ctx, 240 + R() * 400, 640 + R() * 340, 5 + R() * 5); ctx.fill(); }
  // the barred door slides in from the right
  const sh = easeOut(ramp(t, wt(10, 8) - .45, .45)), dx = lerp(700, 0, sh);
  ctx.save(); ctx.translate(dx - 110, 0);
  rrect(ctx, 240, 540, 560, 470, 10); ctx.lineWidth = 16; ctx.strokeStyle = '#4a4f57'; ctx.stroke();
  for (let i = 0; i < 8; i++) line(ctx, 280 + i * 68, 540, 280 + i * 68, 1010, 14, '#4a4f57');
  line(ctx, 240, 700, 800, 700, 14, '#4a4f57');
  ctx.restore();
  drawStick(ctx, C(INSPECTOR, { x: 810, y: 1040, s: 430, flip: -1, arms: { L: [.9, -2.2], R: [.9, -2.2] }, face: { eyes: 'normal', look: [.6, 0], mouth: t > wt(10, 8) ? 'smirk' : 'flat' } }));
  applyCam(ctx, cam, 1.2); ctx.fillStyle = '#7a7468'; ctx.fillRect(-500, 1320, 2100, 900); line(ctx, -500, 1320, 1600, 1320, 7);
} });

// S11 (L11): a faceless miller holds up a loaf that turns grey and speckled on "ergot"; the inspector leans back, frowning
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 780, 1.1 + lt * .05, dr[0], dr[1]);
  office(ctx, cam, t, { winX: 540 });
  applyCam(ctx, cam, 1);
  const up = ramp(t, wt(11, 3) - .2, .5);
  silhouette(ctx, 300, 1040, 500, { col: '#4a4058', arms: { L: [.3, -.1], R: { ik: [.3, lerp(-.5, -.78, up)] } } }); flatCap(ctx, 300, 1040 - .765 * 500, 500, '#4a4058');
  const lx = 300 + .3 * 500, ly = 1040 + lerp(-.5, -.78, up) * 500;
  const dark = ramp(t, wt(11, 6) - .1, .6);
  loaf(ctx, lx + 110, ly - 20, 250, -.15, { dark: dark > .5 });
  const sp = ramp(t, wt(11, 12) - .3, .4);
  drawStick(ctx, C(INSPECTOR, { x: 820, y: 1040, s: 480, flip: -1, lean: -.12 * sp, arms: { L: [.4, -.2], R: [.5, -.3] }, face: sp > 0 ? { eyes: 'squint', mouth: 'frown', browAng: .3 } : { eyes: 'normal', look: [.7, -.3], mouth: 'flat' } }));
  deskFront(ctx, cam);
} });

// S12 (L12): snowy Swiss mountains and a lab chalet; a letter flies to camera and a red X lands on "ergot" on "not"
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.04 + lt * .05, dr[0] + lt * 12, dr[1]);
  applyCam(ctx, cam, .1); drawSky(ctx, '#3ea6ee', '#e3f4fc', -700, 900);
  applyCam(ctx, cam, .15); drawSun(ctx, 860, 220, 60, t, .8);
  applyCam(ctx, cam, .3);
  for (const [x, w, h, c] of [[-200, 700, 560, '#9bb4cf'], [380, 760, 700, '#a9c1da'], [950, 640, 520, '#93adc9']]) {
    path(ctx, [[x - w / 2, 900], [x, 900 - h], [x + w / 2, 900]]); fillStroke(ctx, c, 6);
    path(ctx, [[x - w * .14, 900 - h * .72], [x, 900 - h], [x + w * .14, 900 - h * .72], [x + w * .05, 900 - h * .66], [x - w * .04, 900 - h * .74]]); fillStroke(ctx, '#ffffff', 5);
  }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8fd07a'; ctx.fillRect(-1600, 900, 4200, 2600); line(ctx, -1600, 900, 2600, 900, 5, 'rgba(34,28,34,.4)');
  // the lab chalet with a flask sign
  rrect(ctx, 320, 640, 420, 300, 6); fillStroke(ctx, '#f6e7c8', 7); path(ctx, [[290, 650], [530, 500], [770, 650]]); fillStroke(ctx, '#8a5a2c', 7);
  for (const wx of [360, 610]) { rrect(ctx, wx, 700, 90, 90, 6); fillStroke(ctx, '#4b6f99', 5); }
  rrect(ctx, 490, 800, 80, 140, 6); fillStroke(ctx, '#8a5a2c', 6);
  ctx.save(); ctx.translate(530, 580); path(ctx, [[-14, -40], [14, -40], [14, -10], [36, 30], [-36, 30], [-14, -10]]); fillStroke(ctx, '#bfe6f8', 5); ctx.restore();
  for (const [x, s] of [[150, 1], [930, 1.1]]) treeTop(ctx, x, 960, 70 * s, 4 + s, .6);
  // the letter flies out toward the viewer and the X lands on "disagreed"
  const fl = ease(ramp(t, wt(12, 4) - .3, .9)), k = lerp(.2, 1, fl);
  ctx.save(); ctx.translate(lerp(530, 540, fl), lerp(760, 620, fl)); ctx.scale(k, k); ctx.rotate(lerp(-.6, -.05, fl));
  paper(ctx, 0, 0, 420, 300); text(ctx, 'ERGOT', 0, -60, 70, '#5a3a2a', INK, 0, 'Poppins', 800);
  bigX(ctx, 0, -10, 110, ramp(t, wt(12, 11) - .05, .35));
  ctx.restore();
  foreground(ctx, lt * 30, 1290, 1.3, 13);
  label(ctx, 'Switzerland', 110, 330, ramp(t, wt(12, 1), .25));
} });

// S13 (L13): the jail gate opens on "free"; the two men walk out; the faceless home crowd cheers on "celebrated"
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 800, 1.1 - lt * .04, dr[0], dr[1]);
  town(ctx, cam, t, { hz: 720 });
  applyCam(ctx, cam, 1);
  // crowd shapes cheering at the sides (faceless)
  const ch = t >= wt(13, 9) - .2;
  for (const [x, s, f] of [[60, 300, 1], [190, 280, 1], [890, 290, -1], [1020, 310, -1]]) silhouette(ctx, x, 1040, s, { flip: f, col: '#5a4a6a', arms: ch ? { L: [2.6 + .2 * Math.sin(t * 9 + x), .2], R: [2.6 - .2 * Math.sin(t * 9 + x), .2] } : { L: [.3, -.1], R: [.3, -.1] }, bob: ch ? -Math.abs(Math.sin(t * 9 + x)) * .03 : 0 });
  // the jail gate at the back, opening on "free"
  rrect(ctx, 380, 600, 320, 440, 8); fillStroke(ctx, '#8f8a80', 7);
  const op = ease(ramp(t, wt(13, 4) - .2, .5));
  ctx.save(); ctx.translate(380, 0); ctx.scale(1 - op * .85, 1); for (let i = 0; i < 6; i++) line(ctx, 20 + i * 56, 610, 20 + i * 56, 1035, 12, '#4a4f57'); ctx.restore();
  const wk = clamp((t - wt(13, 4)) / 2.2);
  for (const [dx, c, cap] of [[-60, '#4a4058', true], [70, '#3b2f45', false]]) {
    const x = 540 + dx + (dx < 0 ? -1 : 1) * 40 * wk, y = lerp(1010, 1060, wk), s = lerp(300, 420, wk);
    if (wk > 0) { silhouette(ctx, x, y, s, { col: c, legs: walkLegs(t, 9, .5), arms: ch ? { L: [2.4, .2], R: [2.4, .2] } : walkArms(t), bob: -Math.abs(Math.sin(t * 9)) * .01 }); if (cap) flatCap(ctx, x, y - .765 * s, s, c); }
  }
  foreground(ctx, lt * 20, 1290, 1.3, 14);
} });

// S14 (L14): a faceless expert with a magnifying glass over a flour sack; a skull-label farm tin; stains on "stains"
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 800, 1.06 + lt * .05, dr[0], dr[1]);
  office(ctx, cam, t, { winX: 860 });
  applyCam(ctx, cam, 1);
  rrect(ctx, 260, 980, 900, 80, 10); fillStroke(ctx, '#b77a43', 7);
  const st = ramp(t, wt(14, 10) - .1, .6);
  sack(ctx, 520, 990, 1.05, { stains: .2 + .8 * st });
  const tp = ramp(t, wt(14, 5) - .2, .4);
  poisonTin(ctx, 830, 985, .95 * backOut(tp), -.5 * ramp(t, wt(14, 10) - .3, .4));
  if (st > 0 && st < 1) for (let k = 0; k < 3; k++) { circle(ctx, 720 - k * 40, 780 + 120 * ((st * 2 + k * .3) % 1), 10); ctx.fillStyle = '#4a3a52'; ctx.fill(); }
  const mg = ramp(t, wt(14, 1), .5);
  silhouette(ctx, 225, 1040, 480, { col: '#3b4a5a', lean: .08, arms: { L: [.3, -.1], R: { ik: [lerp(.2, .52, mg), lerp(-.5, -.62, mg)] } } });
  magnifier(ctx, lerp(330, 470, mg), lerp(780, 760, mg), 80, 2.6);
  label(ctx, 'mercury', 640, 330, ramp(t, wt(14, 5), .25));
  deskFront(ctx, cam, false);
} });

// S15 (L15): the MERCURY paper gets an OFFICIAL stamp; the millers' study slides in and a red X lands on "ruled"
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.12 + lt * .04, dr[0], dr[1]);
  office(ctx, cam, t, { window: false });
  applyCam(ctx, cam, 1);
  rrect(ctx, -200, 880, 1480, 180, 12); fillStroke(ctx, '#b77a43', 8);
  paper(ctx, 470, 620, 520, 640, -.04);
  text(ctx, 'MERCURY', 470, 440, 62, '#5a3a2a', INK, 0, 'Poppins', 800);
  const s1 = wt(15, 3);
  if (t >= s1) stampMark(ctx, 470, 640, 'OFFICIAL', ramp(t, s1, .18), -.1, 70, '#2f63c9');
  if (t > s1 - .4 && t < s1 + .6) stamper(ctx, 470, 640, kf(t, [[s1 - .4, 0], [s1, 1, easeIn], [s1 + .2, 1], [s1 + .6, 0]]));
  // the millers' study slides in on "study"
  const sl = easeOut(ramp(t, wt(15, 8) - .1, .5));
  ctx.save(); ctx.translate(lerp(1350, 860, sl), 760); ctx.rotate(.12);
  rrect(ctx, -140, -190, 280, 380, 10); fillStroke(ctx, '#3fa35b', 7); rrect(ctx, -100, -140, 200, 70, 6); fillStroke(ctx, '#fbf5e4', 5);
  for (let i = 0; i < 3; i++) line(ctx, -80, -122 + i * 18, 80, -122 + i * 18, 4, 'rgba(90,70,60,.4)');
  ctx.restore();
  bigX(ctx, 470, 620, 210, ramp(t, wt(15, 12) - .05, .4));
  deskFront(ctx, cam);
} });

// S16 (L16): the historian in a library; a huge book thumps down on "wrote" and its pages fan; label "over 1,000 pages"
SHOTS.push({ start: S[15], end: S[16], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 800, 1.05 + lt * .05, dr[0], dr[1]);
  library(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 420, 940, 900, 120, 10); fillStroke(ctx, '#b77a43', 8);
  const bk = ramp(t, wt(16, 4) - .25, .3), by = lerp(500, 935, easeIn(bk));
  if (bk > 0) {
    ctx.save(); ctx.translate(760, by);
    rrect(ctx, -230, -230, 460, 230, 14); fillStroke(ctx, '#f6ecd0', 7);
    for (let i = 0; i < 12; i++) line(ctx, -215, -212 + i * 17, 215, -212 + i * 17, 3, 'rgba(160,130,90,.5)');
    rrect(ctx, -240, -250, 480, 34, 10); fillStroke(ctx, '#b8322c', 7); rrect(ctx, -240, -14, 480, 30, 10); fillStroke(ctx, '#b8322c', 7);
    ctx.restore();
    if (bk >= 1) { const pf = clamp((t - wt(16, 4) - .1) / .9); if (pf < 1) for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(760, by - 250); ctx.rotate(-Math.PI * clamp(pf * 2 - k * .2)); rrect(ctx, 0, -6, 230, 12, 4); fillStroke(ctx, '#fbf5e4', 4); ctx.restore(); } puff(ctx, 520, 930, 50, t, '#efe6d2', 6, .8 * (1 - clamp((t - wt(16, 4)) / .6))); puff(ctx, 1000, 930, 50, t, '#efe6d2', 7, .8 * (1 - clamp((t - wt(16, 4)) / .6))); }
  }
  drawStick(ctx, C(HISTORIAN, { x: 270, y: 1040, s: 520, arms: { L: [.3, -.1], R: bk >= 1 ? [1.6, -.2] : [.4, -.3] }, face: bk >= 1 ? { eyes: 'normal', look: [.8, .2], mouth: 'smile', browUp: .5 } : { eyes: 'normal', look: [.6, -.3], mouth: 'flat' } }));
  label(ctx, 'over 1,000 pages', 520, 330, ramp(t, wt(16, 7), .25));
  deskFront(ctx, cam);
} });

// S17 (L17): the historian points at a chalk sketch: a box machine puffs white gas into flour; a red no-sign on "illegally"
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 780, 1.04 + lt * .05, dr[0], dr[1]);
  library(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 330, 200, 700, 620, 16); fillStroke(ctx, '#2f4a3a', 10); rrect(ctx, 320, 190, 720, 640, 18); ctx.lineWidth = 14; ctx.strokeStyle = '#8a5a2c'; ctx.stroke();
  // the machine and a pile of flour turning white
  ctx.save(); ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  ctx.strokeRect(420, 420, 200, 220); circle(ctx, 520, 500, 40); ctx.stroke(); line(ctx, 620, 470, 720, 470, 7, '#f4f1ea'); line(ctx, 720, 470, 720, 560, 7, '#f4f1ea');
  ctx.restore();
  const wh = ramp(t, wt(17, 12) - .1, .6);
  for (let k = 0; k < 3; k++) puff(ctx, 720 + k * 30, 580 + k * 20, 30, t, '#ffffff', 3 + k, .4 + .5 * Math.sin(t * 4 + k) ** 2);
  ctx.beginPath(); ctx.moveTo(700, 760); ctx.quadraticCurveTo(820, 600, 940, 760); ctx.closePath(); fillStroke(ctx, mix('#d8c79a', '#ffffff', wh), 6);
  const ns = backOut(ramp(t, wt(17, 10) - .1, .35));
  if (ns > 0) { ctx.save(); ctx.translate(560, 520); ctx.scale(ns, ns); circle(ctx, 0, 0, 170); ctx.lineWidth = 36; ctx.strokeStyle = '#e0392f'; ctx.stroke(); line(ctx, -120, -120, 120, 120, 36, '#e0392f'); ctx.restore(); }
  const pt = ramp(t, wt(17, 4) - .2, .4);
  drawStick(ctx, C(HISTORIAN, { x: 250, y: 1040, s: 500, arms: { L: [.3, -.1], R: [lerp(.3, 2.0, pt), lerp(-.1, .25, pt)] }, face: { eyes: 'normal', look: [.8, -.4], mouth: 'flat', browAng: .1 } }));
  deskFront(ctx, cam, false);
} });

// S18 (L18): the historian shrugs beside the closed book; a question mark rises on "impossible"
SHOTS.push({ start: S[17], end: S[18], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.18 + lt * .06, dr[0], dr[1]);
  library(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 520, 940, 800, 120, 10); fillStroke(ctx, '#b77a43', 8);
  ctx.save(); ctx.translate(800, 935); rrect(ctx, -230, -230, 460, 230, 14); fillStroke(ctx, '#f6ecd0', 7); rrect(ctx, -240, -250, 480, 34, 10); fillStroke(ctx, '#b8322c', 7); rrect(ctx, -240, -14, 480, 30, 10); fillStroke(ctx, '#b8322c', 7); ctx.restore();
  const sh = ramp(t, wt(18, 4) - .2, .35);
  drawStick(ctx, C(HISTORIAN, { x: 380, y: 1040, s: 560, arms: { L: [lerp(.3, 1.4, sh), lerp(-.1, -1.6, sh)], R: [lerp(.3, 1.4, sh), lerp(-.1, -1.6, sh)] }, headTilt: -.12 * sh, face: { eyes: 'normal', look: [0, -.2], mouth: sh > .5 ? 'frown' : 'flat', browAng: -.25 * sh, browUp: sh } }));
  qmark(ctx, 600, 400 - 40 * sh, 180, sh);
  deskFront(ctx, cam, false);
} });

// S19 (L19): back on the street at golden hour; one loaf on the bakery sill; a big question mark grows over it
SHOTS.push({ start: S[18], end: S[19], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 820, 1.02 + lt * .07, dr[0], dr[1]);
  town(ctx, cam, t, { hz: 640, skyTop: '#4a9ee6', skyBot: '#ffd9a0', sunY: 420, sunX: 900 });
  applyCam(ctx, cam, 1);
  planeTrees(ctx, [-80, 1150], 760, 120);
  bakery(ctx, 690, 1020, .8, t, { baker: false });
  rrect(ctx, 160, 930, 300, 26, 8); fillStroke(ctx, '#f6e7c8', 5); line(ctx, 310, 956, 310, 1040, 10); line(ctx, 250, 1040, 370, 1040, 10);
  loaf(ctx, 310, 900, 220, -.04);
  const q = ramp(t, wt(19, 3) - .1, .6);
  qmark(ctx, 310, 700 - 30 * q, 240 * backOut(q), q);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,170,80,.35)'; ctx.fillRect(0, 0, W, H); ctx.restore();
  foreground(ctx, lt * 10, 1290, 1.3, 15);
} });

// ---------- merge shots that share a location (16 shots): L07+L08 field, L14+L15 office, L17+L18 library ----------
// the second part starts on the first word of its line with a hard cut to a new framing in the same place
function mergeInto(i) {
  const a = SHOTS[i - 1], b = SHOTS[i], da = a.draw, db = b.draw, as = a.start, bs = b.start;
  a.end = b.end; a.tr = b.tr; a.draw = (ctx, lt, t) => t < bs ? da(ctx, t - as, t) : db(ctx, t - bs, t);
  SHOTS.splice(i, 1);
}
[17, 14, 7].forEach(mergeInto);

// ---------- sound ----------
sfx('paper_flap', 0.05, .25);              // the loaf tears
sfx('sparkle_soft', wt(1, 13), .3);        // the flowers pop
sfx('sparkle_soft', wt(2, 3), .25);        // flowers sprout
sfx('soft_thud', wt(3, 2) + .5, .25);      // the first hop lands
sfx('map_blip', wt(4, 7), .25);            // the pins pop
sfx('page_flip', wt(6, 1), .3);            // the old book opens
sfx('water_trickle_cold', wt(8, 0), .3);   // the downpour
sfx('map_blip', wt(9, 6), .3);             // the mill icon
sfx('soft_thud', wt(10, 8), .4);           // the cell door
sfx('stamp_thump', wt(12, 11), .3);         // the X on ergot
sfx('chime_arrive', wt(13, 9), .3);       // the celebration
sfx('stamp_thump', wt(15, 3), .4);         // OFFICIAL
sfx('soft_thud', wt(16, 4), .35);          // the big book lands
sfx('steam_puff_hiss', wt(17, 6), .2);     // the bleaching machine
bed('farm_birds', S[0], S[3], .12);
bed('wind_soft', S[6], S[8], .15);
bed('room_tone_paper', S[8], S[12], .1);
bed('room_tone_paper', S[13], S[18], .1);
tension(S[1], S[5]);                       // L02-L05: the visions, the windows, the deaths
