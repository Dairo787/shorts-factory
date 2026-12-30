// ---------- Why wet clothes feel colder than dry ones (StickFolkFacts, everyday) ----------
// 12 narration lines in 12 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Cast (3 faces in the whole video): YOU (yellow cap), PSYCH (the 1900 psychologist: brown coat, bowler hat) and
// VOL (the blindfolded volunteer: blue shirt, white blindfold as the role piece). 
// No invented numbers: thermometers, meters and gauges carry no values; the only figures are 1900 and "over 20x".
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];
const blinkAt = (lt, a) => (lt > a && lt < a + .1) ? 1 : 0;
const fadeOut = (t, end, d = .12) => 1 - clamp((t - (end - d)) / d);

// ---------- costumes drawn for this video ----------
HATS.ycap = (ctx, hx, hy, hr, lw) => cap(ctx, hx, hy, hr, '#f5c518', lw);
HATS.bowler = (ctx, hx, hy, hr, lw) => {   // the psychologist's bowler hat (1900)
  const top = hy - hr * .62;
  ellipse(ctx, hx, top + .01, hr * 1.35, hr * .2); fillStroke(ctx, '#3a2a22', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .82, top + .01); ctx.bezierCurveTo(hx - hr * .9, top - hr * 1.05, hx + hr * .9, top - hr * 1.05, hx + hr * .82, top + .01); ctx.closePath(); fillStroke(ctx, '#4a362b', lw);
  ctx.save(); ctx.beginPath(); ctx.moveTo(hx - hr * .82, top + .01); ctx.bezierCurveTo(hx - hr * .9, top - hr * 1.05, hx + hr * .9, top - hr * 1.05, hx + hr * .82, top + .01); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#8a2f2a'; ctx.fillRect(hx - hr, top - hr * .2, hr * 2, hr * .16); ctx.fillStyle = 'rgba(255,255,255,.18)'; ellipse(ctx, hx - hr * .35, top - hr * .6, hr * .22, hr * .1, -.4); ctx.fill(); ctx.restore();
};
HATS.blindfold = (ctx, hx, hy, hr, lw) => {   // white cloth band over the eyes, knot at the back
  const y = hy - .005;
  ctx.save(); circle(ctx, hx, hy, hr + .004); ctx.clip();
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.1, y - .055); ctx.quadraticCurveTo(hx, y - .075, hx + hr * 1.1, y - .055); ctx.lineTo(hx + hr * 1.1, y + .05); ctx.quadraticCurveTo(hx, y + .035, hx - hr * 1.1, y + .05); ctx.closePath();
  fillStroke(ctx, '#fbfaf6', lw); ctx.fillStyle = 'rgba(40,40,80,.12)'; ctx.fillRect(hx + hr * .3, y - .07, hr, .13);
  line(ctx, hx - hr * .7, y - .01, hx + hr * .6, y - .02, .006, 'rgba(60,60,90,.35)');
  ctx.restore();
  path(ctx, [[hx - hr * .98, y - .02], [hx - hr * 1.45, y + .05], [hx - hr * 1.3, y + .1]]); fillStroke(ctx, '#fbfaf6', lw);
  path(ctx, [[hx - hr * .98, y - .01], [hx - hr * 1.5, y - .06], [hx - hr * 1.42, y + .02]]); fillStroke(ctx, '#fbfaf6', lw);
};
const coat = (ctx, { tTop }) => {   // brown frock coat lapels and buttons over a white shirt
  ctx.fillStyle = '#f6f1e8'; path(ctx, [[-.05, tTop], [.05, tTop], [0, tTop + .15]]); ctx.fill();
  ctx.fillStyle = '#8a2f2a'; path(ctx, [[-.018, tTop + .02], [.018, tTop + .02], [0, tTop + .08]]); ctx.fill();
  ctx.fillStyle = '#5a3d2b'; path(ctx, [[-.05, tTop], [0, tTop + .15], [-.07, tTop + .12]]); ctx.fill(); path(ctx, [[.05, tTop], [0, tTop + .15], [.07, tTop + .12]]); ctx.fill();
  ctx.fillStyle = '#e8c04a'; for (let i = 0; i < 3; i++) { circle(ctx, .03, tTop + .19 + i * .045, .008); ctx.fill(); }
};
const YOU = { cols: ['#3fa35b', '#3fa35b'], hat: 'ycap', belt: false };
const YOU_DRY = C(YOU, { cols: ['#f2b52a', '#f2b52a'] });
const YOU_WET = C(YOU, { cols: ['#b8322a', '#b8322a'] });
const PSYCH = { cols: ['#7a5236', '#7a5236'], hat: 'bowler', belt: false, outfit: coat };
const VOL = { cols: ['#2f63c9', '#2f63c9'], hat: 'blindfold', belt: false };

// ---------- props ----------
// T-shirt hanging from a line (pegs at the top); (x, y) = top centre, s = width; o: { wet, sway, t, col }
function tshirt(ctx, x, y, s, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.sway || 0);
  const k = s / 200, lw = 6 / k; ctx.scale(k, k);
  const body = () => { ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(0, 22, 40, 0); ctx.lineTo(95, 22); ctx.lineTo(118, 78); ctx.lineTo(78, 92); ctx.lineTo(70, 70); ctx.lineTo(72, 230); ctx.quadraticCurveTo(0, o.wet ? 252 : 240, -72, 230); ctx.lineTo(-70, 70); ctx.lineTo(-78, 92); ctx.lineTo(-118, 78); ctx.lineTo(-95, 22); ctx.closePath(); };
  body(); fillStroke(ctx, col, lw);
  ctx.save(); body(); ctx.clip();
  ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(25, 0, 120, 260);
  if (o.wet) { ctx.fillStyle = 'rgba(20,30,90,.22)'; ctx.fillRect(-130, 120, 260, 140); for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(20,30,90,.18)'; ellipse(ctx, -50 + i * 25, 150 + (i % 2) * 30, 18, 40); ctx.fill(); } }
  else { ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(-60, 20, 26, 200); }
  ctx.restore();
  body(); fillStroke(ctx, null, lw);
  for (const px of [-62, 62]) { rrect(ctx, px - 7, -22, 14, 40, 4); fillStroke(ctx, '#e8c04a', lw * .7); }
  ctx.restore();
  if (o.wet) {   // drips falling from the hem (world space)
    const R = rng(7);
    for (let i = 0; i < 6; i++) {
      const dx = (R() - .5) * s * .6, ph = ((o.t || 0) * (1.1 + R() * .5) + R()) % 1, dy = s * 1.2 + ph * (o.fall || 240);
      ctx.save(); ctx.globalAlpha = 1 - ph * .6; sweat(ctx, x + dx + Math.sin(o.sway || 0) * s, y + dy, s * .06); ctx.restore();
    }
  }
}
// glass thermometer: (x, y) bulb centre, h tube height, lvl 0..1 red column, wrapped = wet cloth on the bulb
function thermo(ctx, x, y, h, lvl, o = {}) {
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -30, -h - 30, 60, h + 30, 30); fillStroke(ctx, '#eef7fb', 7);
  for (let i = 1; i < 9; i++) line(ctx, 14, -i * h / 9, 28, -i * h / 9, 4, 'rgba(34,28,34,.55)');
  rrect(ctx, -9, -h * lvl - 10, 18, h * lvl + 20, 9); ctx.fillStyle = '#e0392f'; ctx.fill();
  circle(ctx, 0, 0, 48); fillStroke(ctx, '#e0392f', 7);
  circle(ctx, -14, -14, 12); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
  if (o.wrapped) {
    ctx.beginPath(); ctx.moveTo(-62, -60); ctx.quadraticCurveTo(0, -78, 62, -60); ctx.lineTo(70, 40); ctx.quadraticCurveTo(0, 72, -70, 40); ctx.closePath(); fillStroke(ctx, '#7fc4ee', 7);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(20,60,140,.22)'; ctx.fillRect(10, -90, 80, 170); for (let i = -3; i < 4; i++) line(ctx, i * 22, -70, i * 22 + 10, 60, 3, 'rgba(255,255,255,.35)'); ctx.restore();
    line(ctx, -60, -58, 60, -58, 9, '#5a8fb8');
    const t = o.t || 0;
    for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; sweat(ctx, -30 + i * 30, 70 + ph * 120, 14); ctx.restore(); }
  }
  ctx.restore();
}
function snowflake(ctx, x, y, r, a = 1, col = '#8fd8ff') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  for (const [w, c] of [[r * .32, INK], [r * .17, col]]) for (let i = 0; i < 3; i++) { const b = i * Math.PI / 3; line(ctx, -Math.cos(b) * r, -Math.sin(b) * r, Math.cos(b) * r, Math.sin(b) * r, w, c); for (const sgn of [-1, 1]) { const ex = Math.cos(b) * r * .6 * sgn, ey = Math.sin(b) * r * .6 * sgn; line(ctx, ex, ey, ex + Math.cos(b + .8 * sgn) * r * .3 * sgn, ey + Math.sin(b + .8 * sgn) * r * .3 * sgn, w * .8, c); line(ctx, ex, ey, ex + Math.cos(b - .8 * sgn) * r * .3 * sgn, ey + Math.sin(b - .8 * sgn) * r * .3 * sgn, w * .8, c); } }
  ctx.restore();
}
function flame(ctx, x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -r * 1.2); ctx.bezierCurveTo(r * .9, -r * .3, r * .8, r * .7, 0, r * .8); ctx.bezierCurveTo(-r * .8, r * .7, -r * .9, -r * .3, 0, -r * 1.2); fillStroke(ctx, '#f07a2a', r * .12);
  ctx.beginPath(); ctx.moveTo(0, -r * .3); ctx.bezierCurveTo(r * .45, 0, r * .4, r * .6, 0, r * .62); ctx.bezierCurveTo(-r * .4, r * .6, -r * .45, 0, 0, -r * .3); ctx.fillStyle = '#ffd23a'; ctx.fill();
  ctx.restore();
}
function drop(ctx, x, y, r, a = 1, fill = '#55b8ea', outlineOnly = false) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -r * 1.4); ctx.bezierCurveTo(r * .9, -r * .4, r, r * .2, r, r * .35); ctx.arc(0, r * .35, r, 0, Math.PI); ctx.bezierCurveTo(-r, r * .2, -r * .9, -r * .4, 0, -r * 1.4);
  if (outlineOnly) { ctx.setLineDash([r * .25, r * .2]); fillStroke(ctx, 'rgba(255,255,255,.5)', r * .12); ctx.setLineDash([]); }
  else { fillStroke(ctx, fill, r * .12); ellipse(ctx, -r * .35, r * .1, r * .18, r * .3, .3); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); }
  ctx.restore();
}
function handIcon(ctx, x, y, r, a = 1) {   // open hand (touch)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  rrect(ctx, -r * .55, -r * .2, r * 1.1, r * 1.0, r * .35); fillStroke(ctx, '#f6f2ea', r * .1);
  for (let i = 0; i < 4; i++) { rrect(ctx, -r * .52 + i * r * .28, -r * .95 + Math.abs(i - 1.5) * r * .12, r * .24, r * .85, r * .12); fillStroke(ctx, '#f6f2ea', r * .1); }
  ctx.save(); ctx.translate(-r * .55, r * .2); ctx.rotate(-.7); rrect(ctx, -r * .5, -r * .12, r * .55, r * .26, r * .12); fillStroke(ctx, '#f6f2ea', r * .1); ctx.restore();
  ctx.restore();
}
function chill(ctx, x, y, r, a, t = 0) {   // blue cold marks around a point
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + .3, j = Math.sin(t * 30 + i) * 4, r1 = r + j, r2 = r + 40 + j; line(ctx, x + Math.cos(b) * r1, y + Math.sin(b) * r1, x + Math.cos(b) * r2, y + Math.sin(b) * r2, 16, INK); line(ctx, x + Math.cos(b) * r1, y + Math.sin(b) * r1, x + Math.cos(b) * r2, y + Math.sin(b) * r2, 8, '#8fd8ff'); }
  ctx.restore();
}
function bubble(ctx, x, y, w, h, tailX, tailY, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const k = .8 + .2 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
  ellipse(ctx, x, y, w / 2, h / 2); fillStroke(ctx, '#ffffff', 8);
  for (let i = 1; i <= 2; i++) { const px = lerp(x, tailX, .45 + i * .2), py = lerp(y + h / 2, tailY, .25 + i * .3); circle(ctx, px, py, 18 - i * 5); fillStroke(ctx, '#ffffff', 6); }
  ctx.restore();
}
function redX(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)); ctx.scale(k, k); for (const [w, c] of [[38, INK], [22, '#e0392f']]) { line(ctx, -r, -r, r, r, w, c); line(ctx, r, -r, -r, r, w, c); } ctx.restore(); }
function heatDot(ctx, x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); circle(ctx, x, y, r); fillStroke(ctx, '#ff8a2a', r * .3); circle(ctx, x - r * .3, y - r * .3, r * .3); ctx.fillStyle = '#ffd9a0'; ctx.fill(); ctx.restore(); }
function meter(ctx, x, y, h, v, col, a = 1) {   // vertical gauge without numbers: v 0..1
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  rrect(ctx, x - 34, y - h, 68, h, 30); fillStroke(ctx, '#fffaf0', 7);
  ctx.save(); rrect(ctx, x - 34, y - h, 68, h, 30); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x - 40, y - h * v, 80, h * v + 4); ctx.restore();
  rrect(ctx, x - 34, y - h, 68, h, 30); fillStroke(ctx, null, 7);
  drop(ctx, x, y - h - 50, 26, 1, '#55b8ea');
  ctx.restore();
}

// ---------- worlds ----------
// sunny back garden with a washing line; ground line y 1010
function garden(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .3);
  const g = ctx.createLinearGradient(0, -300, 0, 900); g.addColorStop(0, '#3ea6ee'); g.addColorStop(1, '#c9ecfb'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2000);
  drawSun(ctx, 860, 250, 70, t, .8);
  drawCloud(ctx, 180 + (t * 8) % 300, 220, 90, 3, .95); drawCloud(ctx, 700 + (t * 5) % 200, 120, 60, 5, .95);
  applyCam(ctx, cam, .6);
  ctx.fillStyle = '#7cc56a'; ctx.beginPath(); ctx.moveTo(-900, 900); for (let x = -900; x <= 2000; x += 30) ctx.lineTo(x, 700 - 50 * Math.sin(x * .004) - 25 * Math.sin(x * .011)); ctx.lineTo(2000, 900); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.stroke();
  treeTop(ctx, 60, 700, 70, 2, .6); treeTop(ctx, 1040, 680, 80, 4, .6);
  applyCam(ctx, cam, 1);
  // fence
  ctx.fillStyle = '#e9c48f'; ctx.fillRect(-900, 760, 2900, 22);
  for (let x = -900; x < 2000; x += 70) { path(ctx, [[x, 900], [x, 690], [x + 25, 665], [x + 50, 690], [x + 50, 900]]); fillStroke(ctx, '#f3d7a6', 5); }
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-900, 880, 2900, 1700);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 900; y < 2400; y += 140) ctx.fillRect(-900, y, 2900, 70);
  grassTufts(ctx, 0, 900, 1040, 1, 6, 18);
  if (o.line !== false) {
    for (const px of [110, 970]) { rrect(ctx, px - 13, 340, 26, 680, 8); fillStroke(ctx, '#a9adb3', 6); rrect(ctx, px - 50, 330, 100, 22, 8); fillStroke(ctx, '#a9adb3', 6); }
    ctx.beginPath(); ctx.moveTo(110, 352); ctx.quadraticCurveTo(540, 410, 970, 352); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  }
}
const lineY = x => { const u = (x - 110) / 860; return 352 + 2 * u * (1 - u) * 58; };
function basket(ctx, x, y, w) {   // laundry basket with folded clothes, (x, y) = bottom centre
  const h = w * .45;
  for (const [dx, dy, c] of [[-.22, -.98, '#55b8ea'], [.05, -1.05, '#e8619a'], [.25, -.95, '#f6f1e8']]) { rrect(ctx, x + dx * w - w * .16, y + dy * h - 30, w * .34, 56, 18); fillStroke(ctx, c, 6); }
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - h); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w * .42, y); ctx.lineTo(x - w * .42, y); ctx.closePath(); fillStroke(ctx, '#d9a45a', 7);
  ctx.save(); ctx.clip(); for (let i = -6; i <= 6; i++) line(ctx, x + i * w * .08, y - h, x + i * w * .07, y, 4, 'rgba(110,60,20,.35)'); for (let j = 1; j < 3; j++) line(ctx, x - w, y - h + j * h / 3, x + w, y - h + j * h / 3, 4, 'rgba(110,60,20,.35)'); ctx.restore();
  rrect(ctx, x - w / 2 - 8, y - h - 12, w + 16, 24, 10); fillStroke(ctx, '#c98a3a', 6);
}
function gardenFront(ctx, cam, t, bx = 230) { applyCam(ctx, cam, 1); foreground(ctx, 0, 1270, 1, 12); if (bx != null) { ellipse(ctx, bx, 1262, 170, 22); ctx.fillStyle = 'rgba(40,60,20,.22)'; ctx.fill(); basket(ctx, bx, 1255, 300); } }

// warm 1900 study room: wallpaper, window, wooden table (table top y 900)
function study(ctx, cam, t) {
  applyCam(ctx, cam, .45);
  ctx.fillStyle = '#f3dca0'; ctx.fillRect(-900, -900, 2900, 2200);
  ctx.fillStyle = 'rgba(190,120,60,.18)'; for (let x = -900; x < 2000; x += 90) for (let y = -900; y < 1300; y += 90) { circle(ctx, x + (Math.floor(y / 90) % 2) * 45, y, 12); ctx.fill(); }
  const wx = 600, wy = 170, ww = 360, wh = 400;
  rrect(ctx, wx - 22, wy - 22, ww + 44, wh + 44, 10); fillStroke(ctx, '#8a5a34', 8);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 6); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawCloud(ctx, wx + 120 + (t * 6) % 100, wy + 120, 50, 3, .95);
  ctx.fillStyle = '#c96a4a'; for (let i = 0; i < 4; i++) { ctx.fillRect(wx + 20 + i * 90, wy + wh - 150 + (i % 2) * 30, 70, 160); }
  ctx.restore();
  line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 12, '#8a5a34'); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 12, '#8a5a34');
  rrect(ctx, wx, wy, ww, wh, 6); fillStroke(ctx, null, 6);
  // shelf with books
  rrect(ctx, 60, 300, 380, 20, 4); fillStroke(ctx, '#8a5a34', 5);
  for (let i = 0; i < 7; i++) { rrect(ctx, 80 + i * 48, 196 + (i % 3) * 10, 40, 104 - (i % 3) * 10, 4); fillStroke(ctx, ['#2f63c9', '#e0392f', '#3fa35b', '#f2b52a', '#7a4bc4'][i % 5], 5); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#b97a45'; ctx.fillRect(-900, 980, 2900, 1600);
  ctx.strokeStyle = 'rgba(110,60,20,.3)'; ctx.lineWidth = 5; for (let x = -900; x < 2000; x += 150) { ctx.beginPath(); ctx.moveTo(x, 980); ctx.lineTo(x - 200, 2400); ctx.stroke(); }
  ellipse(ctx, 540, 1330, 520, 120); fillStroke(ctx, '#3fa35b', 7); ellipse(ctx, 540, 1330, 430, 92); ctx.lineWidth = 12; ctx.strokeStyle = '#f2b52a'; ctx.stroke(); ellipse(ctx, 540, 1330, 330, 66); ctx.lineWidth = 10; ctx.strokeStyle = '#e0392f'; ctx.stroke();
}
function table(ctx, x0, x1, y) {
  rrect(ctx, x0, y, x1 - x0, 34, 8); fillStroke(ctx, '#9a5a2a', 7);
  for (const lx of [x0 + 30, x1 - 60]) { rrect(ctx, lx, y + 30, 30, 360, 6); fillStroke(ctx, '#8a4f24', 6); }
}
// basin seen from the side: (x, y) = rim centre, w width; kind 'warm' | 'cold'
function basin(ctx, x, y, w, kind, t, o = {}) {
  const h = w * .42, col = kind === 'warm' ? '#e05a3a' : '#2f7fd0';
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w * .38, y + h); ctx.lineTo(x + w * .38, y + h); ctx.lineTo(x + w / 2, y); ctx.closePath(); fillStroke(ctx, '#f1efe8', 7);
  ctx.save(); ctx.clip(); ctx.fillStyle = kind === 'warm' ? '#8fd0f0' : '#6fc0f2'; ctx.fillRect(x - w, y + h * .18, w * 2, h); ctx.fillStyle = 'rgba(30,10,40,.12)'; ctx.fillRect(x + w * .1, y, w, h); ctx.restore();
  ellipse(ctx, x, y, w / 2, w * .07); fillStroke(ctx, col, 8);
  if (o.ripple > 0) { ctx.save(); ctx.globalAlpha = clamp(1 - o.ripple); ellipse(ctx, o.rx || x, y + 4, 30 + o.ripple * 90, 8 + o.ripple * 18); ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore(); }
  if (kind === 'warm') { for (let i = 0; i < 3; i++) { const ph = (t * .6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * .9; ctx.beginPath(); const sx = x - w * .25 + i * w * .25; ctx.moveTo(sx, y - 20 - ph * 120); ctx.bezierCurveTo(sx + 30, y - 50 - ph * 120, sx - 30, y - 90 - ph * 120, sx, y - 130 - ph * 120); ctx.lineWidth = 12; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); } }
  else { for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(x - w * .25 + i * w * .22, y - 6 + Math.sin(t * 2 + i) * 3); ctx.rotate(.3 * i - .3); rrect(ctx, -26, -22, 52, 44, 8); fillStroke(ctx, '#e6f7ff', 6); ctx.restore(); } }
}
// the volunteer's arm from the top of the frame down to a covered fingertip at (fx, fy)
function coveredArm(ctx, sx, sy, fx, fy, o = {}) {
  line(ctx, sx, sy, fx, fy - 70, 60, INK); line(ctx, sx, sy, fx, fy - 70, 44, '#2f63c9');
  circle(ctx, fx, fy - 70, 40); fillStroke(ctx, '#f6f2ea', 8);
  rrect(ctx, fx - 14, fy - 80, 28, 90, 14); fillStroke(ctx, '#f6f2ea', 7);
  if (o.cover > 0) { ctx.save(); ctx.globalAlpha = clamp(o.cover) * .85; rrect(ctx, fx - 20, fy - 20 - 70 * clamp(o.cover), 40, 36 + 70 * clamp(o.cover), 18); fillStroke(ctx, 'rgba(225,235,245,.75)', 6, '#5a6f86'); ctx.restore(); }
}

// ---------- S01 (L01): garden, two shirts on the line; on "cold" the hand on the wet shirt jerks back ----------
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 200, 1.3 + lt * .02, dr[0] + lt * -4, dr[1]);
  garden(ctx, cam, t);
  const sw = Math.sin(t * 2.2) * .05;
  const tc = wt(1, 13), jerk = ramp(t, tc - .05, .2), wetHi = ramp(t, wt(1, 10), .3);
  tshirt(ctx, 315, lineY(315) - 4, 190, '#f2b52a', { sway: sw });
  tshirt(ctx, 765, lineY(765) - 4, 190, '#c73a2e', { wet: true, sway: sw * .4, t, fall: 260 + 60 * wetHi });
  // small puddle under the wet shirt
  ellipse(ctx, 775, 1000, 80, 14); ctx.fillStyle = 'rgba(80,160,230,.55)'; ctx.fill();
  const reach = ramp(t, .1, .5);
  const lt2 = wt(1, 1);
  const armL = { ik: [lerp(-.2, -.28, reach), lerp(-.42, -.74, reach)] };
  const armR = { ik: [lerp(.2, .28, reach) + jerk * -.1, lerp(-.42, -.74, reach) + jerk * .3] };
  drawStick(ctx, C(YOU, { x: 540, y: 1010, s: 560, arms: { L: armL, R: armR }, lean: -.06 * jerk, headTilt: -.05 * jerk,
    face: { eyes: jerk > .5 ? 'wide' : 'normal', look: t < wt(1, 8) ? [-.7, -.2] : [.8, -.2], mouth: jerk > .5 ? 'o' : 'smile', blink: blinkAt(lt, lt2 + .4), browUp: jerk } }));
  chill(ctx, 720, 590, 45, jerk * fadeOut(t, S[1], .3), t);
  gardenFront(ctx, cam, t);
} });

// ---------- S02 (L02): two thermometers on the pole; on "colder" the wrapped one's red column sinks ----------
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 300, 1.18 + lt * .025, dr[0], dr[1]);
  garden(ctx, cam, t, { line: false });
  applyCam(ctx, cam, 1);
  rrect(ctx, 60, 300, 960, 40, 12); fillStroke(ctx, '#a9adb3', 6);   // crossbar
  for (const px of [330, 750]) line(ctx, px, 340, px, 380, 6);
  const tw = wt(2, 2), tc = wt(2, 8);
  const lvlL = .62 + .02 * Math.sin(t * 2), lvlR = kf(t, [[tc - .2, .62], [tc + .9, .34, easeOut]]);
  thermo(ctx, 330, 860, 460, lvlL, {});
  thermo(ctx, 750, 860, 460, lvlR, { wrapped: t > tw - .1, t });
  // dashed air-temperature guide at the dry thermometer's level
  const gy = 860 - 460 * lvlL - 10, ga = ramp(t, tc, .3);
  if (ga > 0) { ctx.save(); ctx.globalAlpha = ga; ctx.setLineDash([24, 18]); line(ctx, 260, gy, 830, gy, 8, '#ffffff'); ctx.setLineDash([]); ctx.restore();
    // arrow showing the drop on the wrapped one
    const ay0 = gy + 20, ay1 = 860 - 460 * lvlR - 16; if (ay1 > ay0 + 30) { line(ctx, 860, ay0, 860, ay1, 22, INK); line(ctx, 860, ay0, 860, ay1, 12, '#8fd8ff'); path(ctx, [[836, ay1 - 6], [884, ay1 - 6], [860, ay1 + 26]]); fillStroke(ctx, '#8fd8ff', 6); } }
  snowflake(ctx, 900, 340 + 30 * Math.sin(t), 40, ga);
  gardenFront(ctx, cam, t);
} });

// ---------- S03 (L03): a slice of skin with its sensors: cold, warm, touch pop up; the wetness slot stays empty, red X ----------
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 300, 1.32 + lt * .025, dr[0], dr[1]);
  applyCam(ctx, cam, .4);
  const g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#9fdcf5'); g.addColorStop(1, '#e8f7fc'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 1600);
  for (let i = 0; i < 6; i++) drawCloud(ctx, ((i * 260 + t * 10) % 1500) - 200, 120 + (i % 3) * 70, 40, i + 2, .7);
  applyCam(ctx, cam, 1);
  // skin layers (top surface y 640)
  const top = 640;
  ctx.fillStyle = '#f7c6a5'; ctx.fillRect(-900, top, 2900, 120);
  ctx.fillStyle = '#eea98a'; ctx.fillRect(-900, top + 120, 2900, 160);
  ctx.fillStyle = '#f6dc9a'; ctx.fillRect(-900, top + 280, 2900, 1400);
  ctx.beginPath(); ctx.moveTo(-900, top); for (let x = -900; x <= 2000; x += 40) ctx.lineTo(x, top + 6 * Math.sin(x * .05)); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  line(ctx, -900, top + 120, 2000, top + 120, 4, 'rgba(120,50,40,.35)'); line(ctx, -900, top + 280, 2000, top + 280, 4, 'rgba(120,50,40,.35)');
  for (let i = 0; i < 14; i++) { circle(ctx, -40 + i * 90, top + 380 + (i % 3) * 120, 34); fillStroke(ctx, '#fbe7b0', 4, 'rgba(150,110,40,.5)'); }
  // nerve stalks with icons on top
  const icons = [[270, 'cold', wt(3, 2)], [450, 'warm', wt(3, 2) + .35], [630, 'touch', wt(3, 4)], [810, 'wet', wt(3, 8)]];
  for (const [x, kind, t0] of icons) {
    const a = ramp(t, t0 - .1, .35), hTop = top - 30 - 120 * backOut(a);
    if (a <= 0) continue;
    ctx.beginPath(); ctx.moveTo(x, top + 300); ctx.bezierCurveTo(x - 30, top + 200, x + 30, top + 80, x, hTop + 60); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23a'; ctx.stroke();
    circle(ctx, x, hTop, 62); fillStroke(ctx, kind === 'wet' ? '#eef4f8' : '#ffffff', 8);
    if (kind === 'cold') snowflake(ctx, x, hTop, 42);
    if (kind === 'warm') flame(ctx, x, hTop + 6, 40);
    if (kind === 'touch') handIcon(ctx, x, hTop + 10, 46);
    if (kind === 'wet') { drop(ctx, x, hTop + 6, 30, 1, '#55b8ea', true); }
  }
  redX(ctx, 810, top - 150, 52, ramp(t, wt(3, 8) + .15, .3));
  // a few drops resting on the skin surface, near the empty sensor
  for (let i = 0; i < 3; i++) drop(ctx, 730 + i * 60, top - 22, 14, ramp(t, wt(3, 7), .3));
} });

// ---------- S04 (L04): 1900 study; the psychologist slips a thin cover over the blindfolded volunteer's finger ----------
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const tc = wt(4, 7), dr = drift(t, 2);
  const z = kf(t, [[S[3], 1.22], [tc - .3, 1.28], [tc + 1.2, 1.45]]), cam = zoomAt(560, 900, z, dr[0], dr[1]);
  study(ctx, cam, t);
  applyCam(ctx, cam, 1);
  // volunteer seated on a stool at the right, right arm held out; fingertip at (hx, hy)
  const hx = 560, hy = 935, vs = 430, vx = hx + .33 * vs, vy = hy + .5 * vs;
  rrect(ctx, vx - 70, vy - .3 * vs + 6, 150, 24, 8); fillStroke(ctx, '#8a4f24', 6);
  for (const lx of [vx - 50, vx + 30]) { rrect(ctx, lx, vy - .3 * vs + 26, 22, .3 * vs + 30, 6); fillStroke(ctx, '#8a4f24', 6); }
  drawStick(ctx, C(VOL, { x: vx, y: vy, s: vs, flip: -1, legs: { L: [1.4, -1.5], R: [1.3, -1.4] }, shadow: false,
    arms: { L: [.35, -.4], R: { ik: [(vx - hx) / vs, (hy - vy) / vs] } }, face: { eyes: 'normal', mouth: 'flat' } }));
  // the cover: a pale thin sheath sliding onto the fingertip
  const cv = ramp(t, tc - .2, .5);
  if (cv > 0) { rrect(ctx, hx - 30 - (1 - cv) * 40, hy - 15, 40, 30, 14); fillStroke(ctx, 'rgba(220,232,245,.9)', 5, '#5a6f86'); sparkle(ctx, hx - 40, hy - 34, 18, ramp(t, tc + .2, .2) * fadeOut(t, tc + 1.2, .3)); }
  // psychologist standing at the left, his right hand at the cover
  const ps = 480, px = hx - 34 - .3 * ps, py = hy + .5 * ps, reach = ramp(t, tc - .7, .5);
  const tgt = [hx - 30 - (1 - cv) * 40 - 6 - px, hy - py];
  drawStick(ctx, C(PSYCH, { x: px, y: py, s: ps, arms: { L: [.3, -.2], R: { ik: [lerp(.2, tgt[0] / ps, reach), lerp(-.42, tgt[1] / ps, reach)] } },
    face: { eyes: 'normal', look: [.8, .4], mouth: 'flat', blink: blinkAt(lt, .9) } }));
  label(ctx, 'I. M. Bentley, 1900', 108, 300, ramp(t, wt(4, 1), .25) * fadeOut(t, S[4]));
} });

// ---------- S05 (L05): close on two basins; the covered finger goes into the warm one, then the cold one ----------
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 300, 1.4 + lt * .025, dr[0] + lt * 6, dr[1]);
  study(ctx, zoomAt(540, 600, 1.5, dr[0] * .5, dr[1] * .5), t);
  applyCam(ctx, cam, 1);
  rrect(ctx, -200, 700, 1500, 60, 10); fillStroke(ctx, '#9a5a2a', 7); ctx.fillStyle = '#8a4f24'; ctx.fillRect(-200, 760, 1500, 1400); ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 800; y < 2000; y += 90) ctx.fillRect(-200, y, 1500, 8); for (const dx of [70, 560]) { rrect(ctx, dx, 800, 420, 150, 14); fillStroke(ctx, '#9a5a2a', 7); rrect(ctx, dx + 170, 860, 80, 26, 13); fillStroke(ctx, '#e8c04a', 5); }
  const tw = wt(5, 5), tc = wt(5, 7);
  basin(ctx, 330, 560, 300, 'warm', t, { ripple: clamp((t - tw) / .7) * (t < tc ? 1 : 0), rx: 330 });
  basin(ctx, 750, 560, 300, 'cold', t, { ripple: clamp((t - tc) / .7), rx: 750 });
  // the finger travels: hovering, down into warm, up, over, down into cold
  const fx = kf(t, [[S[4], 330], [tc - .45, 330], [tc - .05, 750]]), dip = kf(t, [[S[4], 0], [tw - .25, 0], [tw, 1], [tc - .5, 1], [tc - .3, 0], [tc - .05, 0], [tc + .2, 1]]);
  const fy = lerp(400, 630, dip);
  ctx.save(); if (dip > .5) { ctx.beginPath(); ctx.rect(-400, -400, 2000, 960); ctx.clip(); }
  coveredArm(ctx, fx + 160, -100, fx, fy, { cover: 1 });
  ctx.restore();
  if (dip > .5) { const ix = fx; ctx.save(); ctx.globalAlpha = .45; rrect(ctx, ix - 22, 575, 44, fy - 575 + 14, 18); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); }
} });

// ---------- S06 (L06): cut-away of the basin: water around the cover, skin dry inside; the volunteer's bubble fills with a drop ----------
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), tf = wt(6, 8);
  const z = kf(t, [[S[5], 1.45], [tf - .3, 1.47], [tf + .5, 1.2]]), cam = zoomAt(540, 300, z, dr[0], dr[1]);
  study(ctx, cam, t);
  applyCam(ctx, cam, 1);
  table(ctx, 140, 1000, 800);
  // big cut-away basin on the table
  const bx = 680, by = 520, bw = 380, bh = 280;
  ctx.beginPath(); ctx.moveTo(bx - bw / 2, by); ctx.lineTo(bx - bw * .4, by + bh); ctx.lineTo(bx + bw * .4, by + bh); ctx.lineTo(bx + bw / 2, by); ctx.closePath(); fillStroke(ctx, '#f1efe8', 8);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#7fcdf2'; ctx.fillRect(bx - bw, by + 40, bw * 2, bh);
  for (let i = 0; i < 7; i++) { const ph = (t * .5 + i / 7) % 1; circle(ctx, bx - 200 + i * 60, by + bh - ph * 220, 6); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); }
  ctx.restore();
  ellipse(ctx, bx, by, bw / 2, 30); fillStroke(ctx, '#2f7fd0', 8);
  // the finger: skin inside, a gap, then the cover; water outside never crosses
  const fx = bx, fy = by + 200;
  line(ctx, fx + 120, 120, fx, by - 120, 70, INK); line(ctx, fx + 120, 120, fx, by - 120, 52, '#2f63c9');
  circle(ctx, fx, by - 120, 48); fillStroke(ctx, '#f6f2ea', 8);
  rrect(ctx, fx - 44, by - 150, 88, fy - by + 180, 44); fillStroke(ctx, 'rgba(225,236,248,.95)', 7, '#5a6f86');
  rrect(ctx, fx - 26, by - 140, 52, fy - by + 150, 26); fillStroke(ctx, '#f6f2ea', 6);
  // drops bouncing off the cover on "never touched"
  const tn = wt(6, 2);
  for (let i = 0; i < 4; i++) { const p = clamp((t - tn - i * .18) / .6); if (p <= 0 || p >= 1) continue; const side = i % 2 ? 1 : -1, x = fx + side * (50 + 60 * p), y = by + 80 + i * 30 - 60 * Math.sin(p * Math.PI); drop(ctx, x, y, 14, 1 - p * .5); }
  // a dry tick on the skin
  const dk = ramp(t, wt(6, 4), .3);
  if (dk > 0) { ctx.save(); ctx.globalAlpha = dk; for (const [w, c] of [[24, INK], [12, '#3fa35b']]) { ctx.beginPath(); ctx.moveTo(fx - 120, by + 150); ctx.lineTo(fx - 100, by + 175); ctx.lineTo(fx - 70, by + 120); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); } ctx.restore(); }
  // the volunteer (off frame, top right, arm coming in) thinks "wet": bubble with its dots running up to the arm
  const ba = ramp(t, tf - .05, .3);
  bubble(ctx, 330, 330, 220, 170, 640, 140, ba); drop(ctx, 330, 335, 40, ba);
} });

// ---------- S07 (L07): front view of the volunteer over the ice basin; the bubble grows, more drops and a snowflake ----------
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 300, 1.28 + lt * .05, dr[0], dr[1]);
  study(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const ww = wt(7, 2), tc = wt(7, 5);
  drawStick(ctx, C(VOL, { x: 540, y: 1000, s: 470, shadow: false, arms: { L: [.4, -.3], R: { ik: [.1, -.36] } },
    face: { eyes: 'normal', mouth: 'o', browUp: .6 } }));
  table(ctx, 120, 960, 900);
  basin(ctx, 540, 770, 360, 'cold', t);
  const ba = ramp(t, S[6] + .05, .3), grow = ramp(t, ww, .4);
  bubble(ctx, 720, 330, 220 + 40 * grow, 170 + 30 * grow, 610, 520, ba);
  drop(ctx, 720 - 60 * grow, 335, 30 + 4 * grow, ba); drop(ctx, 720 + 60 * grow, 335, 30 * grow + .01, grow); drop(ctx, 720, 300 + 10 * grow, 26 * grow + .01, grow);
  snowflake(ctx, 330, 360, 50, ramp(t, tc, .3));
  chill(ctx, 540, 760, 60, ramp(t, tc, .3) * .9, t);
} });

// ---------- S08 (L08): the brain: a dotted drop on "wet"; a snowflake flies in on "cold", a hand on "touch"; the drop fills ----------
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.0 + lt * .04, dr[0], dr[1]);
  applyCam(ctx, cam, .4);
  const g = ctx.createLinearGradient(0, -200, 0, 1200); g.addColorStop(0, '#ffd9a8'); g.addColorStop(1, '#ffb980'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 4500);
  ctx.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 12; i++) { circle(ctx, (i * 170) % 1100, 150 + (i * 97) % 800, 40 + (i % 3) * 20); ctx.fill(); }
  applyCam(ctx, cam, 1);
  // YOU's big head in profile-ish front, see-through brain
  const hx = 540, hy = 600, hr = 330;
  rrect(ctx, hx - 120, hy + hr - 40, 240, 1600, 80); fillStroke(ctx, '#3fa35b', 9);
  circle(ctx, hx, hy, hr); fillStroke(ctx, '#f6f2ea', 10);
  cap(ctx, hx, hy, hr, '#f5c518', 10);
  // brain
  for (const sx of [-1, 1]) { circle(ctx, hx + sx * 70, hy + 200, 30); fillStroke(ctx, '#ffffff', 6); circle(ctx, hx + sx * 70 + 6, hy + 204, 13); ctx.fillStyle = INK; ctx.fill(); }
  ctx.beginPath(); ctx.arc(hx, hy + 225, 40, .5, Math.PI - .5); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.translate(hx, hy - 50);
  ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, r = 175 + (i % 2) * 22; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * .75 + 40); } ctx.quadraticCurveTo(0, 160, -175, 40); ctx.closePath(); fillStroke(ctx, '#f6a0b4', 9);
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(160,40,80,.45)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-120 + i * 60, -20 + (i % 2) * 30, 34, .4, 2.6); ctx.stroke(); }
  ctx.restore();
  const tWet = wt(8, 3), tCold = wt(8, 6), tTouch = wt(8, 7);
  const cx = hx, cy = hy - 70;
  drop(ctx, cx, cy, 70, ramp(t, tWet - .1, .3), '#55b8ea', true);
  const fill = ramp(t, tTouch + .35, .35);
  drop(ctx, cx, cy, 70 * fill + .01, fill);
  // snowflake from the left, hand from the right, both shrink into the drop
  const pc = clamp((t - tCold) / .55), ph = clamp((t - tTouch) / .55);
  if (t > tCold - .05) snowflake(ctx, lerp(150, cx - 20, easeIn(pc)), lerp(1380, cy, easeOut(pc)), 70 * (1 - .7 * pc), 1 - clamp((pc - .9) / .1) * (fill > .5 ? 1 : 0));
  if (t > tTouch - .05) handIcon(ctx, lerp(930, cx + 20, easeIn(ph)), lerp(1380, cy + 20, easeOut(ph)), 70 * (1 - .7 * ph), 1 - clamp((ph - .9) / .1) * (fill > .5 ? 1 : 0));
  label(ctx, 'cold + touch = wet', 220, 1330, ramp(t, tTouch + .3, .3));
} });

// ---------- fabric cross-section (S09, S10): skin at the bottom, fibres, air pockets or water, heat dots ----------
function fabric(ctx, cx, cy, R, t, o) {
  ctx.save(); circle(ctx, cx, cy, R); ctx.clip();
  ctx.fillStyle = '#d9f1fd'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const skinY = cy + R * .55;
  // water rising through the cloth
  const wl = o.water || 0;
  if (wl > 0) { const top = lerp(skinY, cy - R * .55, wl); ctx.fillStyle = '#5fb6ee'; ctx.fillRect(cx - R, top, 2 * R, skinY - top + 4); ctx.beginPath(); for (let x = cx - R; x <= cx + R; x += 20) ctx.lineTo(x, top + 6 * Math.sin(x * .05 + t * 5)); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  // air pockets (pale bubbles) between fibres, pushed out by the water
  const R2 = rng(11);
  for (let i = 0; i < 22; i++) {
    const x = cx - R * .85 + R2() * R * 1.7, y0 = skinY - 30 - R2() * R * .95, sz = 16 + R2() * 14;
    const out = wl > 0 ? clamp((wl * 1.3 - (skinY - y0) / (R * 1.1))) : 0;
    const y = y0 - out * 500;
    if (out >= 1) continue;
    circle(ctx, x, y, sz); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(70,120,170,.6)'; ctx.stroke();
  }
  // fibres: wavy threads
  for (let k = 0; k < 6; k++) { const y = skinY - 40 - k * R * .17; ctx.beginPath(); for (let x = cx - R; x <= cx + R; x += 10) ctx.lineTo(x, y + 14 * Math.sin(x * .03 + k)); ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = o.col; ctx.stroke(); }
  // skin
  ctx.fillStyle = '#f7c6a5'; ctx.fillRect(cx - R, skinY, 2 * R, R); line(ctx, cx - R, skinY, cx + R, skinY, 8);
  // heat dots leaving the skin: slow in dry cloth, fast in wet
  const sp = o.speed || .15, n = o.n || 7;
  for (let i = 0; i < n; i++) { const ph = ((t * sp + i / n) % 1), x = cx - R * .7 + (i * 137 % 100) / 100 * R * 1.4, y = skinY - 10 - ph * (o.reach || R * .5); heatDot(ctx, x, y, 15, 1 - ph * .7); }
  ctx.restore();
  circle(ctx, cx, cy, R); fillStroke(ctx, null, 14);
}

// ---------- S09 (L09): YOU in the dry yellow shirt; a lens onto the cloth: still air pockets, heat dots barely move ----------
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 250, 1.55 + lt * .02, dr[0], dr[1]);
  garden(ctx, cam, t);
  drawStick(ctx, C(YOU_DRY, { x: 375, y: 1010, s: 470, arms: { L: [.3, -.2], R: [.35, -.2] }, face: { eyes: 'normal', look: [.7, 0], mouth: 'smile', blink: blinkAt(lt, .8) } }));
  // lens handle from the shirt to the circle
  const la = ramp(t, S[8] + .1, .35);
  if (la > 0) { ctx.save(); ctx.globalAlpha = la; line(ctx, 405, 790, 500, 620, 10, 'rgba(255,255,255,.8)'); ctx.restore(); }
  fabric(ctx, 640, 520, 175 * (.6 + .4 * backOut(la)), t, { col: '#f2b52a', speed: .1, n: 7, reach: 70 });
  const ta = ramp(t, wt(9, 4), .3);
  if (ta > 0) label(ctx, 'still air', 590, 230, ta * fadeOut(t, S[9]));
  gardenFront(ctx, cam, t, 760);
} });

// ---------- S10 (L10): the same lens on the wet red shirt: water floods in, air bubbles leave, heat dots stream out fast ----------
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 250, 1.6 + lt * .02, dr[0], dr[1]);
  garden(ctx, cam, t);
  drawStick(ctx, C(YOU_WET, { x: 375, y: 1010, s: 470, arms: { L: [.25, -.15], R: [.3, -.15] }, face: { eyes: 'normal', look: [.7, .1], mouth: 'flat' } }));
  for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; sweat(ctx, 320 + i * 30, 880 + ph * 110, 13); ctx.restore(); }
  const tr = wt(10, 5), th = wt(10, 9);
  const wl = kf(t, [[tr - .2, 0], [tr + .8, 1]]), fast = ramp(t, th - .1, .4);
  line(ctx, 405, 790, 500, 620, 10, 'rgba(255,255,255,.8)');
  fabric(ctx, 640, 520, 175, t, { col: '#c73a2e', water: wl, speed: lerp(.1, .9, fast), n: lerp(7, 12, fast) | 0, reach: lerp(70, 520, fast) });
  label(ctx, 'over 20x faster than air', 120, 230, ramp(t, wt(10, 12), .25) * fadeOut(t, S[10]));
  gardenFront(ctx, cam, t, 760);
} });

// ---------- S11 (L11): YOU in the wet shirt in the sun; vapour wisps rise from the shirt, each carrying a heat dot ----------
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 250, 1.62 - lt * .02, dr[0], dr[1]);
  garden(ctx, cam, t);
  const tp = wt(11, 6);
  drawStick(ctx, C(YOU_WET, { x: 540, y: 1010, s: 520, arms: { L: [.5, -1.2], R: [.5, -1.2] }, 
    face: { eyes: 'normal', look: [0, -.5], mouth: 'flat', browUp: .4, blink: blinkAt(lt, 1.2) } }));
  for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; sweat(ctx, 500 + i * 35, 880 + ph * 120, 14); ctx.restore(); }
  const va = ramp(t, wt(11, 4), .4);
  for (let i = 0; i < 6; i++) {
    const ph = (t * .45 + i / 6) % 1, sx = 440 + (i % 3) * 100 + (i > 2 ? 30 : 0), y = 760 - ph * 520;
    ctx.save(); ctx.globalAlpha = va * (1 - ph) * .9; ctx.beginPath(); ctx.moveTo(sx, 780 - ph * 100); ctx.bezierCurveTo(sx + 40, 700 - ph * 300, sx - 40, 620 - ph * 400, sx + 10 * Math.sin(t + i), y); ctx.lineWidth = 16; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
    heatDot(ctx, sx + 10 * Math.sin(t + i), y, 16, va * (1 - ph) * ramp(t, tp - .1, .3));
  }
  gardenFront(ctx, cam, t);
} });

// ---------- S12 (L12): close on YOU, arms crossed, chill marks and heat arrows leaving; "cold" brings the snowflake, "wet" the drop ----------
SHOTS.push({ start: S[11], end: END, tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 250, 1.68 + lt * .03, dr[0], dr[1]);
  garden(ctx, cam, t);
  const tCold = wt(12, 7), tWet = wt(12, 13);
  drawStick(ctx, C(YOU_WET, { x: 540, y: 1010, s: 520, arms: { L: [.5, -1.25], R: [.5, -1.25] },
    face: { eyes: t > tWet ? 'squint' : 'normal', look: [0, .2], mouth: 'frown', browUp: .6, browAng: .2 } }));
  for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; sweat(ctx, 500 + i * 35, 880 + ph * 120, 14); ctx.restore(); }
  // orange heat arrows leaving the body on "heat leaving"
  const ha = ramp(t, wt(12, 4), .3);
  for (let i = 0; i < 6; i++) {
    const b = -Math.PI / 2 + (i - 2.5) * .45 + (i > 2 ? .4 : -.4), ph = (t * .8 + i / 6) % 1, r0 = 170 + ph * 160, cx = 540, cy = 760;
    ctx.save(); ctx.globalAlpha = ha * (1 - ph);
    const x0 = cx + Math.cos(b) * r0, y0 = cy + Math.sin(b) * r0 * .9 + 60, x1 = cx + Math.cos(b) * (r0 + 70), y1 = cy + Math.sin(b) * (r0 + 70) * .9 + 60;
    line(ctx, x0, y0, x1, y1, 22, INK); line(ctx, x0, y0, x1, y1, 12, '#ff8a2a'); const ux = Math.cos(b), uy = Math.sin(b) * .9, ul = Math.hypot(ux, uy), ax = ux / ul, ay = uy / ul; path(ctx, [[x1 + ax * 26, y1 + ay * 26], [x1 - ay * 18, y1 + ax * 18], [x1 + ay * 18, y1 - ax * 18]]); fillStroke(ctx, '#ff8a2a', 6); ctx.restore();
  }
  chill(ctx, 540, 610, 110, ramp(t, tCold, .3), t);
  const ba = ramp(t, tCold - .05, .3);
  bubble(ctx, 700, 330, 220, 150, 600, 430, ba);
  snowflake(ctx, 655, 330, 36, ba);
  drop(ctx, 745, 335, 32, ramp(t, tWet - .05, .3));
  gardenFront(ctx, cam, t);
} });

// ---------- sound ----------
bed('farm_birds', 0, S[3], .12);
bed('room_tone_paper', S[3], S[8], .12);
bed('wind_soft', S[8], END, .14);
sfx('water_trickle_cold', .2, .25);
sfx('ice_crackle', wt(1, 13), .3);
sfx('needle_tick', wt(2, 9), .3);
sfx('ui_pop', wt(3, 2), .25);
sfx('soft_thud', wt(3, 8) + .15, .3);
sfx('squish_soft', wt(4, 7), .25);
sfx('bucket_pour_slosh', wt(5, 5), .25);
sfx('ice_crackle', wt(7, 5), .25);
sfx('sparkle_soft', wt(8, 7) + .35, .25);
sfx('water_flow', wt(10, 5), .25);
sfx('steam_hiss_soft', wt(11, 4), .2);
