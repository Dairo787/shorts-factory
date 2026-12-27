// ---------- Why Soup Tastes Flat Once It Cools (StickFolkFacts, everyday) ----------
// One shot per script line, except L08 and L09 which share the cups shot (13 shots). Every action is anchored to a word with wt(line, word).
// Cast with faces (2): YOU (green shirt, yellow cap) and SCI (white lab coat, teal goggles). The tasting panel
// behind SCI in S11 is drawn as faceless silhouettes. The x-ray head (S04-S07) is YOU in profile, with the cap.
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];
const W_ = (l, i) => wt(l, i);

// ---------------- cast ----------------
const YOU = { cols: ['#3fa35b', '#3fa35b'], hat: 'none', belt: false };
const CAPC = '#f5c518';
const SCI = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'none', belt: false, vest: '#dfe6ea' };
function headPos(o) { const f = o.flip || 1, ln = o.lean || 0; return { hx: o.x + f * Math.sin(ln) * .765 * o.s, hy: o.y - Math.cos(ln) * .765 * o.s, hr: .19 * o.s }; }
function you(ctx, o) {
  drawStick(ctx, C(YOU, o));
  const { hx, hy, hr } = headPos(o), f = o.flip || 1, turn = (o.face && o.face.turn) || 0;
  ctx.save(); if (f * (turn >= 0 ? 1 : -1) < 0) { ctx.translate(hx, 0); ctx.scale(-1, 1); ctx.translate(-hx, 0); }
  cap(ctx, hx, hy, hr, CAPC, o.s * .017); ctx.restore();
}
function sci(ctx, o) {
  drawStick(ctx, C(SCI, o));
  const { hx, hy, hr } = headPos(o), f = o.flip || 1, turn = ((o.face && o.face.turn) || 0) * f;
  // goggles pushed up on the forehead (role hat)
  const lw = o.s * .014;
  rrect(ctx, hx - hr * .95, hy - hr * .78, hr * 1.9, hr * .3, hr * .12); fillStroke(ctx, '#1fa89d', lw);
  for (const sx of [-.42, .42]) { ellipse(ctx, hx + (sx + turn * .2) * hr, hy - hr * .63, hr * .3, hr * .2); fillStroke(ctx, '#bdf3ef', lw); }
}
// world point of a hand placed by an ik target (figure units) on a figure at x, y, s
const handAt = (o, tx, ty) => [o.x + (o.flip || 1) * tx * o.s, o.y + ty * o.s];

// ---------------- props ----------------
function steamCurl(ctx, x, y, h, t, a, seed = 0, lw = 14) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a) * .85; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const u = i / 24, yy = y - u * h, xx = x + Math.sin(u * 5 + t * 3 + seed) * 18 * (0.4 + u); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.lineCap = 'round'; ctx.lineWidth = lw + 8; ctx.strokeStyle = 'rgba(120,160,190,.35)'; ctx.stroke();
  ctx.lineWidth = lw; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
}
// soup bowl, rim centre (x, y), scale s; steam 0..1; o.therm: thermometer level 0..1
function bowl(ctx, x, y, s, steam, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 98, 120, 16); ctx.fillStyle = 'rgba(60,30,20,.25)'; ctx.fill();
  rrect(ctx, -48, 78, 96, 20, 8); fillStroke(ctx, '#2a4fa8', 6);
  ctx.beginPath(); ctx.moveTo(-125, 0); ctx.bezierCurveTo(-120, 100, 120, 100, 125, 0); ctx.closePath(); fillStroke(ctx, '#2f63c9', 6);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-125, 0); ctx.bezierCurveTo(-120, 100, 120, 100, 125, 0); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.9)'; for (let i = -3; i <= 3; i++) { circle(ctx, i * 34, 42, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(20,10,40,.2)'; ctx.fillRect(40, -10, 100, 120); ctx.restore();
  ellipse(ctx, 0, 0, 125, 30); fillStroke(ctx, '#f6f1e8', 6);
  ellipse(ctx, 0, 2, 108, 22); fillStroke(ctx, o.soup || '#ee7a2c', 4);
  ctx.fillStyle = '#3fa35b'; for (const [a, b] of [[-50, -4], [20, 6], [60, -6], [-10, 10]]) { ellipse(ctx, a, b, 9, 5, .4); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ellipse(ctx, -40, -6, 30, 6, -.1); ctx.fill();
  if (o.therm != null) {
    ctx.save(); ctx.translate(70, -10); ctx.rotate(.35);
    rrect(ctx, -11, -190, 22, 200, 11); fillStroke(ctx, '#ffffff', 5);
    const lv = clamp(o.therm); rrect(ctx, -5, -180 + (1 - lv) * 150, 10, 30 + lv * 150, 5); ctx.fillStyle = '#e0392f'; ctx.fill();
    circle(ctx, 0, 6, 18); fillStroke(ctx, '#e0392f', 5); ctx.restore();
  }
  ctx.restore();
  for (let i = 0; i < 3; i++) steamCurl(ctx, x + (i - 1) * 55 * s, y - 15 * s, 230 * s * (.7 + .3 * steam), t + i * 1.7, steam, i * 2, 14 * s);
}
function spoon(ctx, x, y, ang = -.5, s = 1, soup = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, 0, -7, 120, 14, 7); fillStroke(ctx, '#c9ced6', 5);
  ellipse(ctx, -26, 0, 32, 20); fillStroke(ctx, '#dfe3e8', 5);
  if (soup) { ellipse(ctx, -26, 0, 22, 12); ctx.fillStyle = '#ee7a2c'; ctx.fill(); }
  ctx.restore();
}
function magnifier(ctx, x, y, r, ang = .8) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, r * .95, -r * .16, r * 1.1, r * .32, r * .16); fillStroke(ctx, '#8a4f24', 7);
  circle(ctx, 0, 0, r); ctx.fillStyle = 'rgba(200,235,255,.35)'; ctx.fill(); ctx.lineWidth = r * .16; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = r * .09; ctx.strokeStyle = '#d9dde3'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .7, Math.PI * 1.1, Math.PI * 1.45); ctx.lineWidth = r * .1; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke();
  ctx.restore();
}
function tongue(ctx, x, y, s, wig = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(wig) * .04);
  const shp = () => { ctx.beginPath(); ctx.moveTo(-90, -40); ctx.bezierCurveTo(-110, 40, -70, 120, 0, 125); ctx.bezierCurveTo(70, 120, 110, 40, 90, -40); ctx.quadraticCurveTo(0, -62, -90, -40); ctx.closePath(); };
  shp(); fillStroke(ctx, '#f07a8e', 7);
  ctx.save(); shp(); ctx.clip(); ctx.fillStyle = 'rgba(150,20,50,.18)'; ctx.fillRect(30, -80, 120, 220);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (const [a, b] of [[-50, 0], [-30, 40], [40, 10], [10, 70], [-60, 60], [55, 55], [0, 20]]) { circle(ctx, a, b, 5); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(-4, 30, 0, 80); ctx.lineWidth = 6; ctx.strokeStyle = '#b8455a'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}
// the five basic tastes as icons, each in its own 0..1 pop (scale) and bounce
function saltShaker(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-38, 60); ctx.lineTo(-30, -30); ctx.lineTo(30, -30); ctx.lineTo(38, 60); ctx.closePath(); fillStroke(ctx, '#eef4f8', 6);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-26, 10, 52, 44); rrect(ctx, -32, -62, 64, 34, 14); fillStroke(ctx, '#b9c0c8', 6);
  ctx.fillStyle = INK; for (const a of [-14, 0, 14]) { circle(ctx, a, -50, 3.5); ctx.fill(); } ctx.restore(); }
function sugarCube(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  path(ctx, [[-40, -20], [0, -42], [44, -20], [44, 34], [4, 56], [-40, 34]]); fillStroke(ctx, '#ffffff', 6);
  path(ctx, [[-40, -20], [0, -42], [44, -20], [4, 2]]); fillStroke(ctx, '#f3f7fb', 5); path(ctx, [[4, 2], [44, -20], [44, 34], [4, 56]]); fillStroke(ctx, '#dfe6ee', 5);
  ctx.fillStyle = 'rgba(180,190,210,.8)'; for (const [a, b] of [[-20, 10], [-28, 30], [20, 20], [30, 0]]) { circle(ctx, a, b, 3); ctx.fill(); } ctx.restore(); }
function lemon(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 54, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#ffd43a', 6);
  ctx.beginPath(); ctx.arc(0, 0, 42, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#fff2a0', 4);
  for (let i = 1; i < 6; i++) { const a = Math.PI + i * Math.PI / 6; line(ctx, 0, 0, Math.cos(a) * 40, Math.sin(a) * 40, 4, '#f0c020'); } ctx.restore(); }
function mushroom(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -18, -10, 36, 60, 14); fillStroke(ctx, '#f6ecd8', 6);
  ctx.beginPath(); ctx.arc(0, -6, 56, Math.PI, 0); ctx.quadraticCurveTo(0, 8, -56, -6); ctx.closePath(); fillStroke(ctx, '#b8743e', 6);
  ctx.fillStyle = '#f6ecd8'; for (const [a, b] of [[-26, -30], [12, -40], [32, -18]]) { circle(ctx, a, b, 7); ctx.fill(); } ctx.restore(); }
function coffeeBean(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(.5);
  ellipse(ctx, 0, 0, 34, 48); fillStroke(ctx, '#6b3d22', 6);
  ctx.beginPath(); ctx.moveTo(0, -42); ctx.bezierCurveTo(-14, -10, 14, 10, 0, 42); ctx.lineWidth = 6; ctx.strokeStyle = '#3a1f10'; ctx.stroke(); ctx.restore(); }
// a profile nose icon (for the recipe card)
function noseIcon(ctx, x, y, s) { ctx.save(); ctx.translate(x - 20, y); ctx.scale(s, s);
  // a small profile head with a big nose, and two smell puffs drifting into the nose
  const R = 50;
  circle(ctx, 0, 0, R); ctx.fillStyle = HEAD; ctx.fill();
  ctx.beginPath(); ctx.moveTo(R * .97, -R * .22); ctx.lineTo(R * 1.45, R * .15); ctx.quadraticCurveTo(R * 1.48, R * .32, R * .95, R * .32); ctx.closePath(); ctx.fillStyle = HEAD; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, R, .32, -.22 + TAU); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(R * .97, -R * .22); ctx.lineTo(R * 1.45, R * .15); ctx.quadraticCurveTo(R * 1.48, R * .32, R * .95, R * .32); ctx.lineJoin = 'round'; ctx.stroke();
  circle(ctx, R * .5, -R * .3, 6); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(R * .62, R * .58); ctx.quadraticCurveTo(R * .78, R * .68, R * .9, R * .52); ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -R * .05, R * 1.04, Math.PI + .62, -.55); ctx.closePath(); fillStroke(ctx, CAPC, 6);
  ellipse(ctx, R * .98, -R * .64, R * .45, R * .09, .2); fillStroke(ctx, CAPC, 6);
  puff(ctx, R * 1.75, R * .55, 14, 0, MOLC[0], 3, 1); puff(ctx, R * 2.15, R * .85, 11, 0, MOLC[1], 5, 1);
  ctx.restore(); }
// coffee cup; heat 0..1 tints it from blue (cool) to red (hot) and sets the steam
function cup(ctx, x, y, s, heat, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 4, 60, 10); ctx.fillStyle = 'rgba(40,30,30,.22)'; ctx.fill();
  ctx.beginPath(); ctx.arc(46, -44, 22, -1.3, 1.3); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#f6f1e8'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-48, -90); ctx.lineTo(48, -90); ctx.lineTo(40, 0); ctx.lineTo(-40, 0); ctx.closePath(); fillStroke(ctx, '#f6f1e8', 6);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-48, -90); ctx.lineTo(48, -90); ctx.lineTo(40, 0); ctx.lineTo(-40, 0); ctx.closePath(); ctx.clip();
  ctx.fillStyle = mix('#55b8ea', '#e0392f', heat); ctx.fillRect(-60, -48, 120, 18); ctx.fillStyle = 'rgba(30,10,40,.15)'; ctx.fillRect(16, -100, 60, 110); ctx.restore();
  ellipse(ctx, 0, -90, 48, 11); fillStroke(ctx, '#5a3420', 5);
  ctx.restore();
  const n = Math.round(heat * 3);
  for (let i = 0; i < n; i++) steamCurl(ctx, x + (i - (n - 1) / 2) * 28 * s, y - 100 * s, (60 + 110 * heat) * s, t + i * 1.3 + x * .01, o.steam != null ? o.steam : .9, i, 9 * s);
}
// a smell molecule: a small coloured ball cluster (no face)
const MOLC = ['#ffd23a', '#7fd36a', '#ff9a3c', '#c58cff', '#5ad1e6'];
function molecule(ctx, x, y, r, k = 0, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const c = MOLC[k % MOLC.length];
  circle(ctx, x + r * .6, y - r * .35, r * .55); fillStroke(ctx, mix(c, '#ffffff', .3), r * .16);
  circle(ctx, x, y, r * .75); fillStroke(ctx, c, r * .18);
  circle(ctx, x - r * .25, y - r * .25, r * .2); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
  ctx.restore();
}

// ---------------- the kitchen ----------------
function kitchenBG(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .55);
  const g = ctx.createLinearGradient(0, -300, 0, 1000); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#ffcf86'); ctx.fillStyle = g; ctx.fillRect(-700, -800, 2500, 3600);
  ctx.fillStyle = 'rgba(255,255,255,.16)'; for (let x = -700; x < 1800; x += 130) ctx.fillRect(x, -800, 56, 3600);
  // kitchen counter and cupboards along the back wall
  ctx.fillStyle = '#6fb3d6'; ctx.fillRect(-700, 1090, 2500, 1800);
  for (let i = -3; i < 9; i++) { rrect(ctx, i * 230 + 14, 1110, 202, 330, 12); fillStroke(ctx, '#82c4e4', 6); circle(ctx, i * 230 + 115, 1160, 11); fillStroke(ctx, '#f2b52a', 4); }
  ctx.fillStyle = '#5a9cc0'; ctx.fillRect(-700, 1460, 2500, 1400); line(ctx, -700, 1460, 1800, 1460, 6);
  rrect(ctx, -700, 1050, 2500, 44, 8); fillStroke(ctx, '#c9814a', 7);
  // window with sky
  const wx = 60, wy = 200, ww = 330, wh = 400;
  rrect(ctx, wx - 16, wy - 16, ww + 32, wh + 32, 14); fillStroke(ctx, '#fff8ee', 7);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 6); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawSun(ctx, wx + ww * .75, wy + 90, 34, t, .7); drawCloud(ctx, wx + 110 + t * 5, wy + 150, 60, 3);
  ctx.fillStyle = '#5aa65a'; ellipse(ctx, wx + ww * .5, wy + wh + 30, ww * .9, 110); ctx.fill(); treeTop(ctx, wx + 250, wy + wh - 40, 40, 2, .6);
  ctx.restore(); rrect(ctx, wx, wy, ww, wh, 6); fillStroke(ctx, null, 7); line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 7); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 7);
  // shelf with jars and a wall clock
  rrect(ctx, 640, 470, 400, 22, 6); fillStroke(ctx, '#b06a38', 6);
  for (const [x, h, c] of [[680, 90, '#e0392f'], [760, 120, '#3fa35b'], [850, 80, '#f2b52a'], [940, 105, '#7a4bc4']]) { rrect(ctx, x - 30, 470 - h, 60, h, 12); fillStroke(ctx, c, 6); rrect(ctx, x - 34, 470 - h - 16, 68, 20, 6); fillStroke(ctx, '#f6f1e8', 5); }
  const cx = 850, cy = 230; circle(ctx, cx, cy, 82); fillStroke(ctx, '#ffffff', 8); circle(ctx, cx, cy, 70); fillStroke(ctx, '#fffaf0', 3);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, cx + Math.cos(a) * 64, cy + Math.sin(a) * 64, 5); }
  const ca = o.clock || 0; line(ctx, cx, cy, cx + Math.cos(-Math.PI / 2 + ca / 12) * 34, cy + Math.sin(-Math.PI / 2 + ca / 12) * 34, 9);
  line(ctx, cx, cy, cx + Math.cos(-Math.PI / 2 + ca) * 54, cy + Math.sin(-Math.PI / 2 + ca) * 54, 6, '#e0392f'); circle(ctx, cx, cy, 8); ctx.fillStyle = INK; ctx.fill();
  applyCam(ctx, cam, 1);
}
function tableFront(ctx, y = 900) {
  rrect(ctx, -400, y, 1900, 44, 10); fillStroke(ctx, '#c9814a', 7);
  ctx.fillStyle = '#e0392f'; ctx.fillRect(-400, y + 44, 1900, 1400);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = -6; i < 30; i++) ctx.fillRect(-400 + i * 120, y + 44, 60, 1400);
  for (let j = 0; j < 12; j++) { ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-400, y + 44 + j * 120, 1900, 60); }
  line(ctx, -400, y + 44, 1500, y + 44, 7);
}

// ---------------- the x-ray head (YOU in profile, facing right) ----------------
// o: { jaw 0..1, wisps: [{u, a, k}], block 0..1, scarf, noseGlow, roofGlow }
function headCut(ctx, cx, cy, R, t, o = {}) {
  // body below: neck and green shirt
  rrect(ctx, cx - R * .12, cy + R * .85, R * .24, R * .5, R * .1); fillStroke(ctx, HEAD, R * .03);
  ctx.beginPath(); ctx.moveTo(cx - R * 1.0, cy + R * 4.2); ctx.quadraticCurveTo(cx - R * .9, cy + R * 1.25, cx, cy + R * 1.22); ctx.quadraticCurveTo(cx + R * .9, cy + R * 1.25, cx + R * 1.0, cy + R * 4.2); ctx.closePath(); fillStroke(ctx, '#3fa35b', R * .03);
  ctx.save(); ctx.beginPath(); ctx.moveTo(cx - R * 1.0, cy + R * 4.2); ctx.quadraticCurveTo(cx - R * .9, cy + R * 1.25, cx, cy + R * 1.22); ctx.quadraticCurveTo(cx + R * .9, cy + R * 1.25, cx + R * 1.0, cy + R * 4.2); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(cx + R * .3, cy, R, R * 5); ctx.restore();
  if (o.scarf) { rrect(ctx, cx - R * .5, cy + R * 1.0, R * 1.0, R * .28, R * .12); fillStroke(ctx, '#e0392f', R * .03); ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 4; i++) ctx.fillRect(cx - R * .38 + i * R * .24, cy + R * 1.02, R * .08, R * .24); rrect(ctx, cx - R * .42, cy + R * 1.15, R * .2, R * .55, R * .08); fillStroke(ctx, '#e0392f', R * .03); }
  // head and nose
  const lw = R * .032;
  const headPath = () => { ctx.beginPath(); ctx.arc(cx, cy, R, -1.32 + Math.PI * 2, -.3 + 0, true); ctx.lineTo(cx + R * 1.17, cy + R * .04); ctx.quadraticCurveTo(cx + R * 1.2, cy + R * .16, cx + R * .97, cy + R * .2); ctx.arc(cx, cy, R, .2, -1.32 + Math.PI * 2, false); ctx.closePath(); };
  ctx.save(); ctx.translate(0, 0);
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = HEAD; ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + R * .97, cy - R * .22); ctx.lineTo(cx + R * 1.3, cy + R * .12); ctx.quadraticCurveTo(cx + R * 1.33, cy + R * .26, cx + R * .95, cy + R * .3); ctx.closePath(); ctx.fillStyle = HEAD; ctx.fill();
  ctx.save(); circle(ctx, cx, cy, R); ctx.clip(); ctx.fillStyle = HEAD_SH; ctx.beginPath(); ctx.arc(cx, cy, R + 2, 0, TAU); ctx.arc(cx + R * .12, cy - R * .1, R, 0, TAU, true); ctx.fill(); ctx.restore();
  // x-ray: the path from mouth to nose
  const P = [[cx + R * .78, cy + R * .5], [cx + R * .2, cy + R * .5], [cx + R * .02, cy + R * .3], [cx + R * .08, cy + R * .06], [cx + R * .55, cy + R * .02], [cx + R * 1.12, cy + R * .16]];
  ctx.save(); circle(ctx, cx, cy, R * .985); ctx.moveTo(cx + R * .97, cy - R * .22); ctx.lineTo(cx + R * 1.3, cy + R * .12); ctx.lineTo(cx + R * .95, cy + R * .3); ctx.clip();
  path(ctx, P, false); ctx.lineWidth = R * .26; ctx.strokeStyle = '#b94a62'; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  path(ctx, P, false); ctx.lineWidth = R * .2; ctx.strokeStyle = '#ffc2cc'; ctx.stroke();
  // mouth cavity and tongue
  ellipse(ctx, cx + R * .5, cy + R * .55, R * .38, R * .13); ctx.fillStyle = '#ffc2cc'; ctx.fill();
  ellipse(ctx, cx + R * .45, cy + R * .63, R * .3, R * .08); fillStroke(ctx, '#f07a8e', lw * .7);
  // roof of the mouth (palate)
  const rg = o.roofGlow || 0;
  ctx.beginPath(); ctx.moveTo(cx + R * .22, cy + R * .3); ctx.quadraticCurveTo(cx + R * .55, cy + R * .22, cx + R * .92, cy + R * .3);
  ctx.lineWidth = R * .07; ctx.strokeStyle = mix('#e07a8a', '#ffd23a', rg); ctx.lineCap = 'round'; ctx.stroke();
  // nose cavity glow
  if (o.noseGlow) { ctx.save(); ctx.globalAlpha = clamp(o.noseGlow); ellipse(ctx, cx + R * .78, cy + R * .06, R * .3, R * .14); ctx.fillStyle = '#ffe66b'; ctx.fill(); ctx.restore(); }
  // the stopper (a cold)
  if (o.block > 0) { const bx = cx + R * .62, by = cy + R * .04, k = backOut(clamp(o.block)); ctx.save(); ctx.translate(bx, by); ctx.scale(k, k); rrect(ctx, -R * .1, -R * .13, R * .2, R * .26, R * .06); fillStroke(ctx, '#e0392f', lw * .8); line(ctx, -R * .05, -R * .08, R * .05, R * .08, lw * .6, '#fff'); line(ctx, R * .05, -R * .08, -R * .05, R * .08, lw * .6, '#fff'); ctx.restore(); }
  // smell wisps travelling along the path
  const segs = []; let tot = 0; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); segs.push(l); tot += l; }
  const at = u => { let d = clamp(u) * tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const e = d / segs[i]; return [lerp(P[i][0], P[i + 1][0], e), lerp(P[i][1], P[i + 1][1], e)]; } d -= segs[i]; } return P[P.length - 1]; };
  for (const w of (o.wisps || [])) { if (w.a <= 0) continue; const [x, y] = at(w.u); ctx.save(); ctx.globalAlpha = clamp(w.a); puff(ctx, x, y + Math.sin(t * 6 + w.k) * R * .015, R * .07, t, w.grey ? '#c9c4bc' : MOLC[w.k % MOLC.length], 3 + w.k, 1); ctx.restore(); }
  ctx.restore();
  // outlines, eye, mouth, cap
  ctx.beginPath(); ctx.arc(cx, cy, R, .3, -.22 + TAU); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + R * .97, cy - R * .22); ctx.lineTo(cx + R * 1.3, cy + R * .12); ctx.quadraticCurveTo(cx + R * 1.33, cy + R * .26, cx + R * .95, cy + R * .3); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
  const ex = cx + R * .58, ey = cy - R * .3; ellipse(ctx, ex, ey, R * .085, R * .1); fillStroke(ctx, '#fff', lw * .5); circle(ctx, ex + R * .03, ey, R * .045); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(ex - R * .1, ey - R * .17 - (o.brow || 0) * R * .04); ctx.quadraticCurveTo(ex, ey - R * .21, ex + R * .1, ey - R * .16 + (o.brow || 0) * R * .03); ctx.lineWidth = lw * .55; ctx.stroke();
  const jaw = o.jaw || 0, mx = cx + R * .9, my = cy + R * .5;
  ctx.beginPath(); ctx.moveTo(mx - R * .12, my - R * .02); ctx.quadraticCurveTo(mx, my + R * (.02 + jaw * .08), mx + R * .02, my - R * .04); ctx.lineWidth = lw * .6; ctx.stroke();
  // cap, brim to the right
  const top = () => { ctx.beginPath(); ctx.arc(cx, cy - R * .05, R * 1.04, Math.PI + .62, -.55); ctx.closePath(); };
  top(); fillStroke(ctx, CAPC, lw); ctx.save(); top(); ctx.clip(); ctx.fillStyle = 'rgba(40,10,30,.14)'; ctx.fillRect(cx + R * .3, cy - R * 1.3, R, R * 1.3); ctx.restore();
  ellipse(ctx, cx + R * .98, cy - R * .64, R * .45, R * .09, .2); fillStroke(ctx, CAPC, lw);
  circle(ctx, cx - R * .05, cy - R * 1.09, R * .09); fillStroke(ctx, CAPC, lw * .8);
  return at;
}
// a stream of n wisps entering at t0, each taking dur s from mouth to nose; stopAt caps u (block); a = opacity
function wispStream(t, t0, n, gap, dur, stopAt = 1, a = 1, grey = false) {
  const out = [];
  for (let i = 0; i < n; i++) { const st = t0 + i * gap, u = (t - st) / dur; if (u <= 0) continue;
    const uu = Math.min(u, stopAt - i * .03), fade = stopAt >= 1 ? (u < .9 ? 1 : clamp((1.15 - u) / .25)) : 1;
    out.push({ u: Math.max(0, uu), a: a * fade * ramp(t, st, .2), k: i, grey }); }
  return out;
}
function softWall(ctx, cam, t) { kitchenBG(ctx, cam, t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(255,240,215,.35)'; ctx.fillRect(0, 0, W, H); }

// ---------------- the lab ----------------
function labBG(ctx, cam, t) {
  applyCam(ctx, cam, .55);
  const g = ctx.createLinearGradient(0, -300, 0, 1000); g.addColorStop(0, '#c7f0e4'); g.addColorStop(1, '#9fdcca'); ctx.fillStyle = g; ctx.fillRect(-700, -800, 2500, 2200);
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4; for (let y = -800; y < 1000; y += 90) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(1800, y); ctx.stroke(); } for (let x = -700; x < 1800; x += 90) { ctx.beginPath(); ctx.moveTo(x, -800); ctx.lineTo(x, 1000); ctx.stroke(); }
  // window
  const wx = 640, wy = 180, ww = 340, wh = 300; rrect(ctx, wx - 14, wy - 14, ww + 28, wh + 28, 12); fillStroke(ctx, '#ffffff', 7);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 6); ctx.clip(); const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawCloud(ctx, wx + 120 + t * 4, wy + 110, 55, 5); for (const [x, h] of [[30, 120], [90, 170], [160, 100], [230, 150], [300, 130]]) { rrect(ctx, wx + x - 26, wy + wh - h, 52, h, 4); fillStroke(ctx, '#e8a87c', 5); }
  ctx.restore(); rrect(ctx, wx, wy, ww, wh, 6); fillStroke(ctx, null, 7); line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 6);
  // shelf with flasks
  rrect(ctx, 40, 440, 460, 22, 6); fillStroke(ctx, '#ffffff', 6);
  for (const [x, c] of [[90, '#7fd36a'], [190, '#ff9a3c'], [290, '#5ad1e6'], [400, '#c58cff']]) { ctx.beginPath(); ctx.moveTo(x - 14, 300); ctx.lineTo(x + 14, 300); ctx.lineTo(x + 14, 350); ctx.lineTo(x + 44, 440); ctx.lineTo(x - 44, 440); ctx.lineTo(x - 14, 350); ctx.closePath(); fillStroke(ctx, 'rgba(255,255,255,.8)', 6);
    ctx.beginPath(); ctx.moveTo(x - 26, 395); ctx.lineTo(x + 26, 395); ctx.lineTo(x + 42, 436); ctx.lineTo(x - 42, 436); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); }
  applyCam(ctx, cam, 1);
}
function bench(ctx, y = 880) {
  rrect(ctx, -400, y, 1900, 40, 8); fillStroke(ctx, '#f4f7f8', 7);
  ctx.fillStyle = '#3d7fb0'; ctx.fillRect(-400, y + 40, 1900, 1400);
  for (let i = -4; i < 14; i++) { rrect(ctx, -400 + i * 240 + 12, y + 60, 216, 300, 10); fillStroke(ctx, '#4a8fc2', 6); circle(ctx, -400 + i * 240 + 120, y + 100, 10); fillStroke(ctx, '#d9dde3', 4); }
  line(ctx, -400, y + 40, 1500, y + 40, 7);
}
const CUPX = i => 140 + i * 160;
// the headspace sampler: a hood on an arm, tube to a box with a needle meter
function sampler(ctx, hx, hy, box, needle) {
  const [bx, by] = box;
  ctx.beginPath(); ctx.moveTo(hx, hy - 60); ctx.bezierCurveTo(hx, hy - 220, bx - 140, by + 160, bx - 70, by + 80); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#b9c0c8'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - 70, hy); ctx.lineTo(hx + 70, hy); ctx.lineTo(hx + 22, hy - 64); ctx.lineTo(hx - 22, hy - 64); ctx.closePath(); fillStroke(ctx, '#d9dde3', 6);
  rrect(ctx, bx - 120, by - 90, 240, 180, 20); fillStroke(ctx, '#5b6168', 7);
  rrect(ctx, bx - 95, by - 70, 190, 110, 12); fillStroke(ctx, '#fffaf0', 5);
  const a = Math.PI * (1.15 + .7 * clamp(needle)); line(ctx, bx, by + 30, bx + Math.cos(a) * 80, by + 30 + Math.sin(a) * 80, 8, '#e0392f'); circle(ctx, bx, by + 30, 10); ctx.fillStyle = INK; ctx.fill();
  for (let i = 0; i < 3; i++) { circle(ctx, bx - 60 + i * 60, by + 66, 9); fillStroke(ctx, ['#3fa35b', '#f2b52a', '#e0392f'][i], 4); }
}

// ======================= SHOTS =======================

// S01 (L01): YOU sips steaming soup, happy; the clock hand sweeps, the steam dies; the next spoonful: flat face
const P1 = { x: 470, y: 1060, s: 560 };
const MOUTH = [.07, -.665], DIP = [.215, -.43];
function spoonArm(p) { return [lerp(DIP[0], MOUTH[0], p), lerp(DIP[1], MOUTH[1], p) - Math.sin(p * Math.PI) * .03]; }
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 700, 1.04 + lt * .03 + .06 * ramp(t, W_(1, 8), .8), dr[0], dr[1]);
  const clock = kf(t, [[W_(1, 7), 0], [W_(1, 9) + .2, TAU * 1.5]]);
  kitchenBG(ctx, cam, t, { clock });
  const p = kf(t, [[0, .55], [.45, 1], [W_(1, 4), 1], [W_(1, 6), 0], [W_(1, 10) - .1, 0], [W_(1, 11) + .25, 1]]);
  const [tx, ty] = spoonArm(p), hp = handAt(P1, tx, ty);
  const after = t > W_(1, 13) - .05, sipped = t < W_(1, 8);
  you(ctx, C(P1, { arms: { L: [.25, -.1], R: { ik: [tx, ty] } }, face: sipped ? { eyes: 'happy', mouth: 'smile' } : after ? { eyes: 'normal', mouth: 'flat', look: [.2, .5], browAng: -.25 } : { eyes: 'normal', mouth: 'smile', look: [.3, .4] } }));
  spoon(ctx, hp[0] - 6, hp[1] + 4, -.55 + p * .2, .95, p < .95 || sipped);
  const steam = 1 - ramp(t, W_(1, 8), .8);
  tableFront(ctx, 900);
  bowl(ctx, 610, 806, 1, steam, t);
} });

// S02 (L02): close on the tongue; the five basic tastes pop round it; salt shakes on "salty", sugar bounces on "sweet"
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 640, 1.0 + lt * .03, dr[0], dr[1]);
  applyCam(ctx, cam, .5);
  const g = ctx.createRadialGradient(540, 640, 80, 540, 640, 1100); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ffb36b'); ctx.fillStyle = g; ctx.fillRect(-600, -600, 2300, 2900);
  ctx.save(); ctx.translate(540, 640); ctx.rotate(t * .08); for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, 1400); ctx.lineTo(90, 1400); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill(); } ctx.restore();
  ctx.fillStyle = '#ffd9a0'; ctx.fillRect(-600, 1040, 2300, 1400); for (let i = -6; i < 20; i++) { line(ctx, i * 110, 1040, i * 110 - 200, 2200, 4, 'rgba(180,110,50,.35)'); } line(ctx, -600, 1040, 1700, 1040, 6);
  applyCam(ctx, cam, 1);
  tongue(ctx, 540, 650, 1.7, t * 2.5);
  const T0 = W_(2, 6), icons = [[saltShaker, 210, 820], [lemon, 220, 430], [coffeeBean, 540, 300], [mushroom, 860, 430], [sugarCube, 870, 820]];
  icons.forEach(([fn, x, y], i) => {
    const pop = backOut(clamp((t - (T0 + i * .13)) / .3)); if (pop <= 0) return;
    let dy = 0, sc = 1.25 * pop, rot = 0;
    if (i === 0) { const k = clamp((t - W_(2, 10)) / .7); rot = Math.sin(k * Math.PI * 4) * .5 * (1 - k); sc *= 1 + .25 * Math.sin(k * Math.PI); }
    if (i === 4) { const k = clamp((t - W_(2, 12)) / .6); dy = -Math.abs(Math.sin(k * Math.PI * 2)) * 50 * (1 - k * .5); sc *= 1 + .25 * Math.sin(k * Math.PI); }
    ctx.save(); ctx.translate(x, y + dy); ctx.rotate(rot); fn(ctx, 0, 0, sc); ctx.restore();
    if (i === 0 && t > W_(2, 10)) for (let j = 0; j < 6; j++) { const u = clamp((t - W_(2, 10) - j * .07) / .5); if (u > 0 && u < 1) { circle(ctx, x + 30 + j * 7, y + 40 + u * 140, 5); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); } }
    if (i === 4 && t > W_(2, 12)) sparkle(ctx, x + 60, y - 60, 30, 1 - clamp((t - W_(2, 12)) / .8));
  });
  label(ctx, '5 basic tastes', 300, 1340, ramp(t, T0, .25));
} });

// S03 (L03): a recipe card on the kitchen wall: FLAVOUR = taste (ticked) + a blank, filled by a nose on "nose"
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 640, 1.02 + lt * .035, dr[0], dr[1]);
  kitchenBG(ctx, cam, t, { clock: TAU * 1.5 });
  ctx.save(); ctx.translate(540, 640); ctx.rotate(-.025 + Math.sin(t * 1.4) * .006);
  rrect(ctx, -370, -400, 740, 800, 22); ctx.fillStyle = 'rgba(60,30,10,.25)'; ctx.fill();
  rrect(ctx, -380, -420, 740, 800, 22); fillStroke(ctx, '#fffdf4', 8);
  for (let i = 0; i < 6; i++) line(ctx, -330, -230 + i * 110, 310, -230 + i * 110, 3, 'rgba(80,140,200,.35)');
  circle(ctx, -10, -400, 22); fillStroke(ctx, '#e0392f', 6);
  text(ctx, 'FLAVOUR', -10, -310, 92, '#e0632f', INK, 10, 'Poppins', 800);
  // row 1: tongue = taste, ticked
  ctx.save(); ctx.translate(-230, -120); tongue(ctx, 0, 0, .55, t * 2); ctx.restore();
  text(ctx, 'taste', 30, -120, 70, INK, '#fff', 0, 'Poppins', 700);
  const tick = ramp(t, W_(3, 0), .3); if (tick > 0) { ctx.save(); ctx.globalAlpha = tick; ctx.beginPath(); ctx.moveTo(200, -125); ctx.lineTo(235, -85); ctx.lineTo(300, -175); ctx.lineWidth = 18; ctx.strokeStyle = '#3fa35b'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
  text(ctx, '+', -230, 20, 90, INK, '#fff', 0, 'Poppins', 800);
  // row 2: the missing ingredient
  const blank = ramp(t, W_(3, 1), .3), fill = ramp(t, W_(3, 3), .3);
  if (blank > 0) {
    ctx.save(); ctx.globalAlpha = blank;
    ctx.setLineDash([22, 16]); rrect(ctx, -320, 110, 180, 170, 22); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(34,28,34,.6)'; ctx.stroke(); ctx.setLineDash([]);
    if (fill <= 0) text(ctx, '?', -230, 198, 120, '#e0392f', INK, 0, 'Poppins', 800);
    ctx.restore();
  }
  if (fill > 0) { const k = backOut(fill); ctx.save(); ctx.translate(-225, 195); ctx.scale(k, k); noseIcon(ctx, 0, 0, 1.25); ctx.restore(); text(ctx, 'smell', 40, 195, 70 * fill, INK, '#fff', 0, 'Poppins', 700); sparkle(ctx, -140, 120, 34, 1 - clamp((t - W_(3, 3)) / .9)); }
  ctx.restore();
} });

// S04 (L04): the x-ray head chews; smell wisps rise from the mouth, behind the roof of the mouth, into the nose
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 600, 1.0 + lt * .03, dr[0], dr[1]);
  softWall(ctx, cam, t); applyCam(ctx, cam, 1);
  const chew = t > W_(4, 1) ? Math.max(0, Math.sin((t - W_(4, 1)) * 9)) : 0;
  headCut(ctx, 470, 600, 330, t, { jaw: chew, wisps: wispStream(t, W_(4, 3) - .1, 9, .32, 1.7), roofGlow: ramp(t, W_(4, 7), .2) * (1 - ramp(t, W_(4, 10), .3)), noseGlow: .8 * ramp(t, W_(4, 14), .25) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'roof of the mouth', 400, 1330, ramp(t, W_(4, 7), .25) * (1 - ramp(t, W_(4, 12), .2)));
} });

// S05 (L05): a cold: a stopper slams into the nose path, the wisps pile up; a sneeze; the soup on the table greys
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 620, 1.06 + lt * .03, dr[0], dr[1]);
  softWall(ctx, cam, t); applyCam(ctx, cam, 1);
  const sneeze = clamp((t - W_(5, 5)) / .6);
  headCut(ctx, 470, 600, 330, t, { scarf: true, block: clamp((t - S[4] + .05) / .3), wisps: wispStream(t, S[4] - .4, 6, .3, 1.4, .55), brow: -1, jaw: sneeze > 0 && sneeze < 1 ? 1 : 0 });
  if (sneeze > 0 && sneeze < 1) puff(ctx, 870 + sneeze * 90, 640, 70 + sneeze * 50, t, '#f3efe6', 4, 1 - sneeze);
  // the bowl in front greys out on "bland"
  const g = ramp(t, W_(5, 9) - .1, .4);
  bowl(ctx, 860, 930, .8, 0, t, { soup: mix('#ee7a2c', '#b8b2a8', g) });
  if (g > 0) { ctx.save(); ctx.globalAlpha = g * .5; ellipse(ctx, 860, 932, 104, 26); ctx.fillStyle = '#c9c4bc'; ctx.fill(); ctx.restore(); }
} });

// S06 (L06): the question: the x-ray head with a big "?" over the path; the soup's thermometer drops on "cools"
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(600, 640, 1.02 + lt * .04, dr[0], dr[1]);
  softWall(ctx, cam, t); applyCam(ctx, cam, 1);
  const cool = ramp(t, W_(6, 8), Math.max(.4, W_(6, 11) - W_(6, 8) + .3));
  headCut(ctx, 430, 600, 300, t, { wisps: wispStream(t, S[5] - .6, 8, .45, 1.6), brow: 1 });
  bowl(ctx, 830, 900, .95, .8 * (1 - cool), t, { therm: lerp(.85, .3, cool) });
  const q = ramp(t, W_(6, 1), .3);
  if (q > 0) { ctx.save(); ctx.globalAlpha = q; text(ctx, '?', 560 + Math.sin(t * 3) * 6, 190 - 30 * backOut(q), 170, '#ffd23a', INK, 16, 'Poppins', 800); ctx.restore(); }
} });

// S07 (L07): whip to a lab; SCI walks in with a coffee pot and fills six cups in a row
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 3), cam = zoomAt(540, 700, 1.0 + .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  labBG(ctx, cam, t);
  const walk = clamp(lt / 1.1), x = lerp(-80, 250, easeOut(walk)), walking = walk < 1;
  const o = { x, y: 1100, s: 600 };
  const pour = ramp(t, W_(7, 3), .3);
  const hx = lerp(.28, .38, pour), hy = lerp(-.5, -.66, pour);
  sci(ctx, C(o, { legs: walking ? walkLegs(lt) : undefined, arms: { L: walking ? walkArms(lt).L : [.3, -.1], R: walking ? { ik: [.3, -.5] } : { ik: [hx, hy] } }, face: { eyes: 'normal', turn: .5, look: [.9, .3], mouth: 'smile' } }));
  bench(ctx, 880);
  // cups appear on "six"
  for (let i = 0; i < 6; i++) { const k = backOut(clamp((t - (W_(7, 7) + i * .1)) / .3)); if (k > 0) cup(ctx, 390 + i * 110, 878, .8 * k, i / 5, t, { steam: .8 }); }
  // coffee pot in the right hand, tilting to pour
  const hp = handAt(o, walking ? .3 : hx, walking ? -.5 : hy);
  ctx.save(); ctx.translate(hp[0] + 40, hp[1]); ctx.rotate(pour * .6);
  rrect(ctx, -50, -30, 100, 120, 20); fillStroke(ctx, '#5b6168', 6); rrect(ctx, -56, -44, 112, 22, 8); fillStroke(ctx, '#3d4349', 5);
  ctx.beginPath(); ctx.moveTo(50, -10); ctx.lineTo(92, -34); ctx.lineTo(96, -20); ctx.lineTo(50, 20); ctx.closePath(); fillStroke(ctx, '#5b6168', 5); ctx.restore();
  if (pour > .6 && t < W_(7, 7)) { const sx = hp[0] + 40 + Math.cos(.6) * 96, sy = hp[1] + Math.sin(.6) * 96 - 10; line(ctx, sx, sy, sx + 6, 800, 10, '#6b3d22'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'University of Copenhagen', 108, 250, ramp(t, W_(7, 2), .25));
} });

// S08 (L08, L09): six cups close up, labelled 31 °C and 62 °C; the sampler hood moves cup to cup
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.04 + lt * .02, dr[0] - lt * 4, dr[1]);
  labBG(ctx, cam, t); bench(ctx, 880);
  for (let i = 0; i < 6; i++) cup(ctx, CUPX(i), 878, 1.05, i / 5, t);
  const m = ramp(t, W_(9, 3) - .1, .45);
  if (m > 0) {
    const sweep = clamp((t - W_(9, 5)) / Math.max(.5, S[8] - .2 - W_(9, 5))), idx = Math.min(5, Math.floor(sweep * 6 - 1e-6));
    const hx = lerp(CUPX(0), CUPX(5), sweep), hy = lerp(400, 690, m) + (sweep > 0 ? -Math.abs(Math.sin(sweep * 6 * Math.PI)) * 30 : 0);
    sampler(ctx, hx, hy, [lerp(1300, 860, m), 300], .15 + .85 * (idx / 5) * (sweep > 0 ? 1 : 0));
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, '31 °C', 100, 1000, ramp(t, S[7] + .3, .25));
  label(ctx, '62 °C', 800, 1000, ramp(t, W_(8, 4), .25));
} });

// S09 (L10): the sampler's screen: six bars climb from the cool cup to the hot one; molecules rise off the cups
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.02 + lt * .04, dr[0], dr[1]);
  labBG(ctx, cam, t); bench(ctx, 980);
  // monitor
  rrect(ctx, 130, 190, 820, 560, 30); fillStroke(ctx, '#3d4349', 8); rrect(ctx, 165, 225, 750, 490, 18); fillStroke(ctx, '#fffaf0', 5);
  rrect(ctx, 500, 750, 80, 90, 6); fillStroke(ctx, '#5b6168', 6); rrect(ctx, 400, 830, 280, 30, 10); fillStroke(ctx, '#5b6168', 6);
  line(ctx, 210, 670, 880, 670, 6);
  for (let i = 0; i < 6; i++) {
    const g = clamp((t - (W_(10, 1) + i * .18)) / .5), h = (60 + i * 66) * easeOut(g), x = 225 + i * 110;
    if (h > 1) { rrect(ctx, x, 670 - h, 80, h, 10); fillStroke(ctx, mix('#55b8ea', '#e0392f', i / 5), 6); }
    for (let j = 0; j < i + 1; j++) { const u = ((t * .6 + j * .37 + i * .13) % 1); molecule(ctx, x + 40 + Math.sin(u * 6 + j) * 18, 960 - u * 200, 14, j + i, g * (1 - u) * 1.2); }
    cup(ctx, x + 40, 978, .55, i / 5, t, { steam: .6 });
  }
} });

// S10 (L11): the tasting panel; SCI sips a hot cup and her eyes go wide on "stronger"
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 680, 1.06 + lt * .04, dr[0], dr[1]);
  labBG(ctx, cam, t);
  for (const [x, f] of [[700, -1], [880, -1]]) drawStick(ctx, { x, y: 900, s: 380, flip: f, sil: '#5e7f86', arms: { L: [.3, -.1], R: [.3, -.1] } });
  const CX = i => 480 + i * 85;
  const hot = ramp(t, W_(11, 9), .3);   const o = { x: 300, y: 1100, s: 640 }, sip = kf(t, [[S[9], .2], [W_(11, 3), 1], [W_(11, 11) + .2, 1], [W_(11, 12) + .3, .55]]);
  const tx = lerp(.32, .07, sip), ty = lerp(-.45, -.66, sip), wide = t > W_(11, 11);
  sci(ctx, C(o, { arms: { L: [.3, -.1], R: { ik: [tx, ty] } }, face: { eyes: wide ? 'wide' : 'normal', look: [.4, 0], mouth: wide ? 'o' : 'flat', browUp: wide ? 1 : 0 } }));
  bench(ctx, 900);
  for (let i = 0; i < 6; i++) cup(ctx, CX(i), 898, .62, i / 5, t, { steam: .7 });
  if (hot > 0) { ctx.save(); ctx.globalAlpha = hot; rrect(ctx, CX(3) - 50, 820, CX(5) - CX(3) + 100, 96, 30); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  const hp = handAt(o, tx, ty); cup(ctx, hp[0] + 22, hp[1] + 40, .62, 1, t, { steam: .8 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'stronger overall', 470, 1330, hot);
} });

// S11 (L12): into the soup: one molecule leaves the surface, flies through the air and reaches a nose
const NOSE12 = [930, 420];
function soupMacro(ctx, cam, t, warm, o = {}) {
  applyCam(ctx, cam, .5);
  const g = ctx.createLinearGradient(0, -400, 0, 900); g.addColorStop(0, mix('#bfe6f8', '#ffe2c0', warm)); g.addColorStop(1, mix('#eaf6fb', '#fff1dc', warm)); ctx.fillStyle = g; ctx.fillRect(-700, -900, 2500, 1900);
  drawCloud(ctx, 200 + t * 5, 180, 70, 4, .7); drawCloud(ctx, 640 + t * 3, 90, 50, 6, .6);
  applyCam(ctx, cam, 1);
  // the bowl rim in front of the surface
  ctx.beginPath(); ctx.moveTo(-300, 920);
  for (let x = -300; x <= 1400; x += 20) ctx.lineTo(x, 900 + Math.sin(x * .012 + t * 2) * 10);
  ctx.lineTo(1400, 2400); ctx.lineTo(-300, 2400); ctx.closePath(); ctx.fillStyle = mix('#e8a04c', '#ee6a1c', warm); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 8; i++) { ellipse(ctx, 100 + i * 140, 1000 + (i % 3) * 140, 50, 10); ctx.fill(); }
  const R = rng(9); for (let i = 0; i < 18; i++) { const bx = R() * 1100, by = 990 + R() * 650, sp = 1 + warm * 5; molecule(ctx, bx + Math.sin(t * sp + i) * (6 + warm * 16), by + Math.cos(t * sp * 1.3 + i) * (6 + warm * 16), 22, i, 1); }
  ctx.restore();
  if (o.heat) for (let i = 0; i < 5; i++) { const u = (t * .8 + i * .2) % 1; ctx.save(); ctx.globalAlpha = (1 - u) * .7 * o.heat; ctx.beginPath(); for (let k = 0; k <= 20; k++) { const yy = 880 - u * 300 - k * 12, xx = 120 + i * 210 + Math.sin(k * .7 + t * 4) * 12; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 10; ctx.strokeStyle = '#ff8a3c'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
}
function profileHead(ctx, cx, cy, R, t, o = {}) {  // YOU's head in profile at the top right (no x-ray)
  rrect(ctx, cx - R * .12, cy + R * .85, R * .24, R * .6, R * .1); fillStroke(ctx, HEAD, R * .04);
  ctx.beginPath(); ctx.moveTo(cx - R * .9, cy + R * 2.6); ctx.quadraticCurveTo(cx - R * .9, cy + R * 1.3, cx, cy + R * 1.3); ctx.quadraticCurveTo(cx + R * .9, cy + R * 1.3, cx + R * .9, cy + R * 2.6); ctx.closePath(); fillStroke(ctx, '#3fa35b', R * .04);
  circle(ctx, cx, cy, R); fillStroke(ctx, HEAD, 0);
  ctx.beginPath(); ctx.moveTo(cx + R * .97, cy - R * .22); ctx.lineTo(cx + R * 1.3, cy + R * .12); ctx.quadraticCurveTo(cx + R * 1.33, cy + R * .26, cx + R * .95, cy + R * .3); ctx.closePath(); ctx.fillStyle = HEAD; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, R, .3, -.22 + TAU); ctx.lineWidth = R * .045; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + R * .97, cy - R * .22); ctx.lineTo(cx + R * 1.3, cy + R * .12); ctx.quadraticCurveTo(cx + R * 1.33, cy + R * .26, cx + R * .95, cy + R * .3); ctx.stroke();
  const ex = cx + R * .58, ey = cy - R * .3; ellipse(ctx, ex, ey, R * .09, R * .11 * (o.happy ? .3 : 1)); fillStroke(ctx, '#fff', R * .025); if (!o.happy) { circle(ctx, ex + R * .03, ey, R * .05); ctx.fillStyle = INK; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(cx + R * .8, cy + R * .5); ctx.quadraticCurveTo(cx + R * .9, cy + R * (o.happy ? .6 : .52), cx + R * .98, cy + R * .45); ctx.lineWidth = R * .035; ctx.stroke();
  const top = () => { ctx.beginPath(); ctx.arc(cx, cy - R * .05, R * 1.04, Math.PI + .62, -.55); ctx.closePath(); };
  top(); fillStroke(ctx, CAPC, R * .045); ellipse(ctx, cx + R * .98, cy - R * .64, R * .45, R * .09, .2); fillStroke(ctx, CAPC, R * .045);
}
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.0 + lt * .03, dr[0], dr[1]);
  soupMacro(ctx, cam, t, .45);
  const happy = t > W_(12, 13) + .2;
  profileHead(ctx, 760, 420, 150, t, { happy });
  const t0 = W_(12, 4), t1 = W_(12, 13) + .1, u = clamp((t - t0) / (t1 - t0));
  if (t > t0 - .3) {
    const x = lerp(260, NOSE12[0], u), y = lerp(900, NOSE12[1], u) - Math.sin(u * Math.PI) * 260;
    molecule(ctx, x, y + (u <= 0 ? 10 * Math.sin(t * 8) : 0), 30, 2, 1 - clamp((t - t1) / .3));
    if (u > 0 && u < 1) for (let k = 1; k < 5; k++) { const uu = Math.max(0, u - k * .04); circle(ctx, lerp(260, NOSE12[0], uu), lerp(900, NOSE12[1], uu) - Math.sin(uu * Math.PI) * 260, 8 - k); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); }
  }
  if (t > t1) sparkle(ctx, NOSE12[0] + 30, NOSE12[1] - 50, 40, 1 - clamp((t - t1) / .7));
} });

// S12 (L13): the soup heats: molecules jiggle fast and many leap out into the air
SHOTS.push({ start: S[11], end: S[12], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 4), cam = zoomAt(540, 820, 1.05 + lt * .05, dr[0], dr[1] + shake(t, 3 * ramp(t, W_(13, 3), .2))[1]);
  const heat = ramp(t, S[11], .5);
  soupMacro(ctx, cam, t, .45 + .55 * heat, { heat });
  for (let i = 0; i < 12; i++) { const st = W_(13, 2) + i * .08, u = clamp((t - st) / 1.1); if (u <= 0) continue; const x0 = 80 + i * 85; molecule(ctx, x0 + Math.sin(i * 2.1) * 80 * u, 900 - easeOut(u) * (420 + (i % 4) * 90), 24, i, 1); }
  // a thermometer on the left climbs
  rrect(ctx, 110, 300, 44, 420, 22); fillStroke(ctx, '#ffffff', 7); const lv = lerp(.45, .95, heat); rrect(ctx, 122, 300 + 20 + (1 - lv) * 360, 20, lv * 360, 10); ctx.fillStyle = '#e0392f'; ctx.fill(); circle(ctx, 132, 735, 36); fillStroke(ctx, '#e0392f', 7);
} });

// S13 (L14): the kitchen again: the bowl is still; a zoom bubble shows the molecules staying in the soup; one drifts up
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 720, 1.06 + lt * .03, dr[0], dr[1]);
  kitchenBG(ctx, cam, t, { clock: TAU * 1.5 });
  const p = kf(t, [[S[12], .3], [W_(14, 4), .55], [W_(14, 8), .55], [W_(14, 10), .8]]);
  const [tx, ty] = spoonArm(p), hp = handAt(P1, tx, ty);
  you(ctx, C(P1, { arms: { L: [.25, -.1], R: { ik: [tx, ty] } }, face: { eyes: 'normal', mouth: 'flat', look: [.6, .6], browAng: -.25 } }));
  spoon(ctx, hp[0] - 6, hp[1] + 4, -.55 + p * .2, .95, true);
  tableFront(ctx, 900);
  bowl(ctx, 610, 806, 1, 0, t, { therm: .3 });
  // zoom bubble above the bowl: cool soup, molecules stay under the surface
  const b = backOut(clamp((t - W_(14, 3)) / .35)), bx = 760, by = 400, br = 170;
  if (b > 0) {
    ctx.save(); ctx.translate(bx, by); ctx.scale(b, b);
    path(ctx, [[-60, br * .8], [60, br * .8], [-140, 380]]); fillStroke(ctx, '#ffffff', 7);
    circle(ctx, 0, 0, br); fillStroke(ctx, '#eaf6fb', 9);
    ctx.save(); circle(ctx, 0, 0, br - 5); ctx.clip();
    ctx.fillStyle = '#e8a04c'; ctx.fillRect(-br, 10, 2 * br, br); line(ctx, -br, 10, br, 10, 6);
    const R = rng(4); for (let i = 0; i < 9; i++) { const mx = -150 + R() * 300, my = 50 + R() * 120; molecule(ctx, mx + Math.sin(t * 1.2 + i) * 4, my + Math.cos(t + i) * 4, 18, i, 1); }
    const u = clamp((t - W_(14, 4)) / 1.0); molecule(ctx, 40, 20 - easeOut(u) * 120, 16, 3, u > 0 ? 1 - u * .6 : 1);
    ctx.restore(); ctx.restore();
  }
  // one faint wisp makes it out of the bowl towards YOU on "less ... reaches your nose"
  const w = clamp((t - W_(14, 4)) / 1.2); if (w > 0) { ctx.save(); ctx.globalAlpha = .7 * (1 - w); puff(ctx, lerp(640, 470, w), lerp(790, 560, w), 22, t, MOLC[1], 7, 1); ctx.restore(); }
} });

// ---------------- sound ----------------
sfx('steam_hiss_soft', .05, .25);
sfx('clock_tick_soft', W_(1, 8), .3);
sfx('ui_pop', W_(2, 6), .3);
sfx('sparkle_soft', W_(3, 3), .3);
sfx('soft_thud', S[4] + .1, .35);
sfx('foam_puff', W_(5, 5), .25);
sfx('bars_rise_soft', W_(10, 1), .3);
sfx('soft_pop', W_(12, 4), .3);
sfx('steam_puff_hiss', W_(13, 3), .3);
bed('near_silent_room_air', 0, S[6], .12);
bed('room_tone_paper', S[6], S[10], .1);
bed('near_silent_room_air', S[12], END, .12);
