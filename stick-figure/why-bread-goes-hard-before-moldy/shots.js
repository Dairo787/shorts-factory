// ---------- Why bread goes hard before it goes moldy (StickFolkFacts, everyday) ----------
// 16 narration lines in 13 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Cast (3 faces in the whole video): YOU (home cook, toque, apron), CHEMIST (1852, top hat, frock coat; a real person,
// drawn as the house stick figure in period costume, never a likeness), SCIENTIST (2021 study, lab coat, goggles).
// Mold is drawn as green fuzz and drifting spore dots, never with faces.
const END = VOICE_END;
const S = [0, ...[2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 16].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];

// ---------- costumes drawn for this video ----------
HATS.toque = (ctx, hx, hy, hr, lw) => {   // white chef's hat
  const base = hy - hr * .72;
  rrect(ctx, hx - hr * .78, base - .07, hr * 1.56, .085, .02); fillStroke(ctx, '#ffffff', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .72, base - .065);
  ctx.bezierCurveTo(hx - hr * 1.35, base - .2, hx - hr * .9, base - .4, hx - hr * .35, base - .33);
  ctx.bezierCurveTo(hx - hr * .2, base - .45, hx + hr * .45, base - .45, hx + hr * .45, base - .33);
  ctx.bezierCurveTo(hx + hr * 1.0, base - .4, hx + hr * 1.35, base - .2, hx + hr * .72, base - .065); ctx.closePath();
  fillStroke(ctx, '#ffffff', lw);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(60,70,110,.12)'; ctx.fillRect(hx + hr * .3, base - .5, hr, .5); ctx.restore();
};
HATS.tophat = (ctx, hx, hy, hr, lw) => {  // 1850s top hat
  const base = hy - hr * .68;
  ellipse(ctx, hx, base, hr * 1.25, hr * .2); fillStroke(ctx, '#26222c', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .78, base); ctx.lineTo(hx - hr * .86, base - hr * 1.45); ctx.quadraticCurveTo(hx, base - hr * 1.58, hx + hr * .86, base - hr * 1.45); ctx.lineTo(hx + hr * .78, base); ctx.closePath(); fillStroke(ctx, '#2d2833', lw);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#7a3b32'; ctx.fillRect(hx - hr, base - hr * .38, hr * 2, hr * .22); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(hx - hr * .6, base - hr * 1.6, hr * .25, hr * 1.6); ctx.restore();
};
HATS.goggles = (ctx, hx, hy, hr, lw) => { // safety goggles pushed up on the forehead
  const gy = hy - hr * .68;
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.0, Math.PI + .5, -.5); ctx.lineWidth = .028; ctx.strokeStyle = '#3fa35b'; ctx.stroke();
  for (const sx of [-1, 1]) { rrect(ctx, hx + sx * hr * .5 - hr * .34, gy - hr * .22, hr * .68, hr * .42, .03); fillStroke(ctx, '#bfe8ff', lw * .9); ellipse(ctx, hx + sx * hr * .5 - hr * .1, gy - hr * .08, hr * .1, hr * .05, -.4); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); }
  rrect(ctx, hx - hr * .17, gy - hr * .06, hr * .34, hr * .1, .01); fillStroke(ctx, '#3fa35b', lw * .6);
};
const apron = (ctx, { tTop }) => {
  ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.moveTo(-.075, tTop + .07); ctx.lineTo(.075, tTop + .07); ctx.lineTo(.1, .0); ctx.lineTo(-.1, .0); ctx.closePath(); ctx.fill();
  ctx.lineWidth = .008; ctx.strokeStyle = '#b8861a'; ctx.stroke();
  ctx.strokeStyle = '#f2c230'; ctx.lineWidth = .014; ctx.beginPath(); ctx.moveTo(-.07, tTop + .07); ctx.lineTo(-.04, tTop - .02); ctx.moveTo(.07, tTop + .07); ctx.lineTo(.04, tTop - .02); ctx.stroke();
  rrect(ctx, -.045, -.42, .09, .05, .01); fillStroke(ctx, '#e0a91f', .006);
};
const frock = (ctx, { tw, tTop }) => {   // dark frock coat, white shirt front, red cravat
  ctx.fillStyle = '#f4f1ea'; path(ctx, [[-.04, tTop], [.04, tTop], [.02, tTop + .2], [-.02, tTop + .2]]); ctx.fill();
  ctx.fillStyle = '#c8322c'; path(ctx, [[-.035, tTop + .005], [.035, tTop + .005], [0, tTop + .05]]); ctx.fill();
  ctx.fillStyle = '#1f2a4a'; path(ctx, [[-.04, tTop], [-.005, tTop + .2], [-.07, tTop + .14]]); ctx.fill(); path(ctx, [[.04, tTop], [.005, tTop + .2], [.07, tTop + .14]]); ctx.fill();
  ctx.fillStyle = '#e2b94a'; for (let i = 0; i < 3; i++) { circle(ctx, -.03, tTop + .23 + i * .04, .007); ctx.fill(); circle(ctx, .03, tTop + .23 + i * .04, .007); ctx.fill(); }
};
const labcoat = (ctx, { tTop }) => {
  ctx.fillStyle = '#9fd0ff'; path(ctx, [[-.04, tTop], [.04, tTop], [0, tTop + .12]]); ctx.fill();
  line(ctx, 0, tTop + .12, 0, -.28, .006, '#c9d2d8');
  ctx.fillStyle = '#c9d2d8'; for (let i = 0; i < 3; i++) { circle(ctx, .018, tTop + .16 + i * .055, .007); ctx.fill(); }
  rrect(ctx, -.09, tTop + .1, .05, .04, .006); fillStroke(ctx, '#eef3f5', .005); line(ctx, -.075, tTop + .095, -.072, tTop + .125, .008, '#e0392f');
};
const YOU = { cols: ['#e0392f', '#f6f1e8'], hat: 'toque', belt: false, outfit: apron };
const CHEMIST = { cols: ['#2a3f6f', '#2a3f6f'], hat: 'tophat', belt: false, outfit: frock };
const SCIENTIST = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'goggles', belt: false, vest: '#dfe6ea', outfit: labcoat };
const blinkAt = (lt, a) => (lt > a && lt < a + .1) ? 1 : 0;

// ---------- the loaf ----------
// (x, y) = middle of the bottom; s = scale (1 = 340 px long). o: stale 0..1 (paler, cracked), mold 0..1, steam 0..1, glow
function loafPath(ctx, s) {
  const L = 170 * s, Hh = 150 * s;
  ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(-L, -Hh * .45);
  ctx.bezierCurveTo(-L, -Hh * 1.05, -L * .35, -Hh * 1.12, 0, -Hh * 1.08);
  ctx.bezierCurveTo(L * .35, -Hh * 1.12, L, -Hh * 1.05, L, -Hh * .45);
  ctx.lineTo(L, 0); ctx.closePath();
}
function loaf(ctx, x, y, s = 1, o = {}) {
  const L = 170 * s, Hh = 150 * s, st = clamp(o.stale || 0);
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  ellipse(ctx, 0, 4 * s, L * 1.05, 16 * s); ctx.fillStyle = 'rgba(70,40,20,.25)'; ctx.fill();
  if (o.glow > 0) { ctx.save(); ctx.globalAlpha = clamp(o.glow); const g = ctx.createRadialGradient(0, -Hh * .5, 10, 0, -Hh * .5, L * 1.6); g.addColorStop(0, 'rgba(255,200,90,.7)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.fillRect(-L * 2, -Hh * 2.5, L * 4, Hh * 3.5); ctx.restore(); }
  loafPath(ctx, s); ctx.fillStyle = mix('#d98a3a', '#b7895a', st * .7); ctx.fill();
  ctx.save(); loafPath(ctx, s); ctx.clip();
  ctx.fillStyle = 'rgba(120,50,10,.25)'; ctx.fillRect(L * .2, -Hh * 1.2, L, Hh * 1.3);
  ctx.fillStyle = 'rgba(255,240,200,.35)'; ellipse(ctx, -L * .4, -Hh * .85, L * .35, Hh * .12, -.15); ctx.fill();
  // score marks on the crust
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * L * .45 - L * .14, -Hh * .78); ctx.quadraticCurveTo(i * L * .45, -Hh * 1.0, i * L * .45 + L * .14, -Hh * .86); ctx.lineWidth = 9 * s; ctx.strokeStyle = mix('#f3d09a', '#d9c39e', st); ctx.stroke(); }
  // stale: cracks
  if (st > .05) { ctx.globalAlpha = st; for (const [cx, cy, a] of [[-L * .55, -Hh * .5, .4], [L * .1, -Hh * .35, -.3], [L * .6, -Hh * .62, .7]]) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 24 * s * Math.cos(a), cy + 24 * s * Math.sin(a)); ctx.lineTo(cx + 36 * s * Math.cos(a + .7), cy + 36 * s * Math.sin(a + .7)); ctx.lineTo(cx + 58 * s * Math.cos(a + .2), cy + 58 * s * Math.sin(a + .2)); ctx.lineWidth = 5 * s; ctx.strokeStyle = INK; ctx.stroke(); } ctx.globalAlpha = 1; }
  // mold fuzz
  const m = clamp(o.mold || 0);
  if (m > 0) { const R = rng(o.seed || 9); for (let k = 0; k < 7; k++) { const px = (R() - .5) * L * 1.6, py = -Hh * (.3 + R() * .6), r = (14 + R() * 18) * s * clamp(m * 1.6 - k * .1); if (r <= .5) continue; moldSpot(ctx, px, py, r, k); } }
  ctx.restore();
  loafPath(ctx, s); ctx.lineWidth = 8 * Math.max(.6, s); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  // steam
  if (o.steam > 0) { ctx.save(); ctx.globalAlpha = clamp(o.steam); for (let k = 0; k < 3; k++) { const ph = ((o.t || 0) * .6 + k / 3) % 1, sx = (k - 1) * L * .45; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const yy = -Hh * 1.1 - i * 10 * s - ph * 60 * s; const xx = sx + Math.sin(i * .7 + (o.t || 0) * 4 + k) * 12 * s; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 10 * s; ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,255,255,${.85 * (1 - ph)})`; ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
function moldSpot(ctx, x, y, r, seed) {
  const R = rng(seed + 31);
  ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, d = r * .5; ctx.moveTo(x + Math.cos(a) * d + r * .5, y + Math.sin(a) * d); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.45 + R() * .15), 0, TAU); }
  ctx.fillStyle = '#5fae4e'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#2f6b2f'; ctx.stroke();
  ctx.fillStyle = '#d8f0c8'; for (let i = 0; i < 4; i++) { circle(ctx, x + (R() - .5) * r, y + (R() - .5) * r, r * .14); ctx.fill(); }
}
// a spore: small grey-green fuzzy dot (no face)
function spore(ctx, x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU; line(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r, x + Math.cos(ang) * r * 1.5, y + Math.sin(ang) * r * 1.5, Math.max(2, r * .22), '#3d7a3a'); }
  circle(ctx, x, y, r); fillStroke(ctx, '#7cc46a', Math.max(2, r * .25));
  circle(ctx, x - r * .3, y - r * .3, r * .3); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
  ctx.restore();
}

// ---------- kitchen (side view) ----------
const TBL = { top: 830, front: 1000 };
function wallCalendar(ctx, x, y, s, flip, t) {   // flip: number of pages turned so far (fractional while turning)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(ctx, 0, -12, 8); fillStroke(ctx, '#888', 4);
  rrect(ctx, -90, 0, 180, 200, 10); fillStroke(ctx, '#ffffff', 6);
  rrect(ctx, -90, 0, 180, 46, [10, 10, 0, 0]); fillStroke(ctx, '#e0392f', 6);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { rrect(ctx, -74 + c * 30, 62 + r * 32, 22, 22, 4); ctx.fillStyle = (r * 5 + c) <= Math.floor(flip) % 20 ? '#f2b52a' : '#e6e1d6'; ctx.fill(); }
  const fp = flip % 1;
  if (fp > 0) { ctx.save(); ctx.translate(0, 0); ctx.scale(1, Math.cos(fp * Math.PI)); rrect(ctx, -90, 0, 180, 200, 10); fillStroke(ctx, fp < .5 ? '#ffffff' : '#f3efe6', 6); ctx.restore(); }
  ctx.restore();
}
function kitchen(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .45);
  const g = ctx.createLinearGradient(0, -200, 0, 900); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#ffd486'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 1900);
  const wx = 600, wy = 170, ww = 380, wh = 400;
  rrect(ctx, wx - 22, wy - 22, ww + 44, wh + 44, 18); fillStroke(ctx, '#ffffff', 8);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 8); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawSun(ctx, wx + 290, wy + 110, 44, t, .8);
  drawCloud(ctx, wx + 90 + (t * 8) % 120, wy + 130, 46, 3, .95);
  ctx.fillStyle = '#6dbb5e'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = 0; x <= ww; x += 20) ctx.lineTo(wx + x, wy + wh - 90 - 30 * Math.sin(x * .02)); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4f9a3e'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = 0; x <= ww; x += 20) ctx.lineTo(wx + x, wy + wh - 40 - 18 * Math.sin(x * .035 + 1)); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (o.windowOpen) { // open casement: right pane swung in
    ctx.save(); ctx.beginPath(); ctx.moveTo(wx + ww, wy); ctx.lineTo(wx + ww + 110, wy + 40); ctx.lineTo(wx + ww + 110, wy + wh - 40); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); fillStroke(ctx, 'rgba(210,240,255,.7)', 7); ctx.restore();
    line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 0);
  } else { line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 12, '#ffffff'); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 12, '#ffffff'); }
  rrect(ctx, wx, wy, ww, wh, 8); fillStroke(ctx, null, 7);
  for (const sx of [-1, 1]) { const cx = sx < 0 ? wx - 40 : wx + ww - 20; ctx.beginPath(); ctx.moveTo(cx, wy - 40); ctx.lineTo(cx + 60, wy - 40); ctx.quadraticCurveTo(cx + 40 + sx * 10, wy + 200, cx + 60 - sx * 30, wy + wh + 20); ctx.lineTo(cx, wy + wh + 20); ctx.closePath(); fillStroke(ctx, '#3fa35b', 6); }
  // shelf with jars
  rrect(ctx, 40, 560, 420, 26, 6); fillStroke(ctx, '#b9824a', 6);
  for (const [x, w, h, c] of [[70, 70, 110, '#7fc8ff'], [160, 60, 80, '#f2b52a'], [240, 80, 130, '#e8619a'], [350, 70, 95, '#9ccc3a']]) { rrect(ctx, x, 560 - h, w, h, 14); fillStroke(ctx, c, 6); rrect(ctx, x + 8, 560 - h - 16, w - 16, 18, 5); fillStroke(ctx, '#b9824a', 5); }
  if (o.calendar != null) wallCalendar(ctx, 250, 150, 1, o.calendar, t);
  // tiled backsplash
  ctx.fillStyle = '#bfeee6'; ctx.fillRect(-900, 640, 2900, 200);
  ctx.strokeStyle = 'rgba(40,120,110,.35)'; ctx.lineWidth = 4;
  for (let x = -900; x < 2000; x += 70) { ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x, 840); ctx.stroke(); }
  for (let y = 640; y < 840; y += 70) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(2000, y); ctx.stroke(); }
  line(ctx, -900, 640, 2000, 640, 6);
  if (o.wall) o.wall(ctx);
  applyCam(ctx, cam, 1);
  if (o.behind) o.behind(ctx);
  // cupboards and floor
  const y0 = TBL.front + 40, yb = 1700;
  ctx.fillStyle = '#f2e3c6'; ctx.fillRect(-900, yb, 2900, 1200);
  ctx.fillStyle = '#4f8fd1'; ctx.fillRect(-900, y0, 2900, yb - y0); line(ctx, -900, yb, 2000, yb, 7);
  for (let x = -660; x < 1800; x += 300) {
    rrect(ctx, x + 14, y0 + 20, 272, 110, 12); fillStroke(ctx, '#6aa8e6', 6); rrect(ctx, x + 110, y0 + 66, 80, 18, 9); fillStroke(ctx, '#e8c04a', 5);
    rrect(ctx, x + 14, y0 + 150, 272, yb - y0 - 200, 14); fillStroke(ctx, '#6aa8e6', 6);
    circle(ctx, x + 240, y0 + 330, 14); fillStroke(ctx, '#e8c04a', 5);
  }
  ctx.beginPath(); ctx.moveTo(-60, TBL.top); ctx.lineTo(1140, TBL.top); ctx.lineTo(1180, TBL.front); ctx.lineTo(-100, TBL.front); ctx.closePath(); fillStroke(ctx, '#ecbf86', 7);
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(150,90,40,.25)'; ctx.lineWidth = 4; for (let y = TBL.top + 40; y < TBL.front; y += 42) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(1200, y); ctx.stroke(); } ctx.restore();
  rrect(ctx, -100, TBL.front, 1280, 46, 6); fillStroke(ctx, '#b9824a', 7);
  if (o.onTable) o.onTable(ctx);
}
function board(ctx, x, y, w) { rrect(ctx, x - w / 2, y - 26, w, 30, 12); fillStroke(ctx, '#c98a4a', 6); circle(ctx, x + w / 2 - 30, y - 11, 7); ctx.fillStyle = INK; ctx.fill(); }
function knockLines(ctx, x, y, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); for (let i = -1; i <= 1; i++) { const an = -Math.PI / 2 + i * .55; line(ctx, x + Math.cos(an) * 40, y + Math.sin(an) * 40, x + Math.cos(an) * 80, y + Math.sin(an) * 80, 9, INK); } ctx.restore(); }
function dashedCircle(ctx, x, y, r, a, col = '#ffffff') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.setLineDash([22, 16]); circle(ctx, x, y, r * (.9 + .1 * backOut(clamp(a)))); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
function wisps(ctx, x, y, t, a, dir = -1) {  // moving air lines
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const ph = ((t * .9 + k * .27) % 1), xx = x + dir * ph * 520, yy = y + k * 46 - 70; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const px = xx - dir * i * 14, py = yy + Math.sin(i * .6 + t * 6 + k) * 10; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  ctx.restore();
}
function drop(ctx, x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.beginPath(); ctx.moveTo(x, y - r * 1.5); ctx.quadraticCurveTo(x + r * 1.1, y, x, y + r); ctx.quadraticCurveTo(x - r * 1.1, y, x, y - r * 1.5); fillStroke(ctx, '#55b8ea', Math.max(3, r * .25)); circle(ctx, x - r * .3, y - r * .1, r * .25); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
function popQ(ctx, x, y, a, sc = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)) * sc; ctx.scale(k, k); text(ctx, '?', 0, 0, 150, '#ffd23a', INK, 16, 'Poppins', 800); ctx.restore(); }
function redX(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)); ctx.scale(k, k); for (const [w, c] of [[44, INK], [28, '#e0392f']]) { line(ctx, -r, -r, r, r, w, c); line(ctx, r, -r, -r, r, w, c); } ctx.restore(); }
function tick(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)); ctx.scale(k, k); for (const [w, c] of [[44, INK], [28, '#3fa35b']]) { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(-r * .3, r * .7); ctx.lineTo(r, -r * .7); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); } ctx.restore(); }

// ---------- 1852 laboratory ----------
function lab1852(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .45);
  const g = ctx.createLinearGradient(0, -200, 0, 900); g.addColorStop(0, '#f5d9a8'); g.addColorStop(1, '#eec384'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 1900);
  ctx.fillStyle = 'rgba(160,90,40,.12)'; for (let x = -900; x < 2000; x += 120) ctx.fillRect(x, -900, 60, 1900);
  // tall arched window with rooftops of an old city
  const wx = 620, wy = 160, ww = 330, wh = 520;
  ctx.beginPath(); ctx.moveTo(wx - 20, wy + wh + 20); ctx.lineTo(wx - 20, wy + ww / 2); ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2 + 20, Math.PI, 0); ctx.lineTo(wx + ww + 20, wy + wh + 20); ctx.closePath(); fillStroke(ctx, '#e9dcc0', 8);
  ctx.save(); ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + ww / 2); ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawCloud(ctx, wx + 120 + (t * 6) % 90, wy + 150, 44, 5, .95);
  for (const [rx, rh, rw, c] of [[wx + 30, 170, 110, '#c97b5a'], [wx + 150, 230, 100, '#d9a066'], [wx + 260, 150, 110, '#b8664a']]) { const base = wy + wh; rrect(ctx, rx - rw / 2, base - rh, rw, rh, 2); fillStroke(ctx, c, 5); path(ctx, [[rx - rw / 2 - 10, base - rh], [rx, base - rh - 60], [rx + rw / 2 + 10, base - rh]]); fillStroke(ctx, '#6b4a6e', 5); rrect(ctx, rx - 14, base - rh + 40, 28, 40, 4); fillStroke(ctx, '#ffe9a8', 4); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + ww / 2); ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); fillStroke(ctx, null, 7);
  // shelf with flasks and books
  rrect(ctx, 30, 520, 470, 24, 6); fillStroke(ctx, '#8a5a30', 6);
  for (const [x, c] of [[70, '#7fd0ff'], [170, '#9ccc3a'], [270, '#e8619a']]) { ctx.beginPath(); ctx.moveTo(x - 14, 420); ctx.lineTo(x + 14, 420); ctx.lineTo(x + 14, 450); ctx.lineTo(x + 40, 520); ctx.lineTo(x - 40, 520); ctx.lineTo(x - 14, 450); ctx.closePath(); fillStroke(ctx, c, 6); }
  for (let i = 0; i < 4; i++) { rrect(ctx, 350 + i * 34, 410 + (i % 2) * 14, 30, 110 - (i % 2) * 14, 4); fillStroke(ctx, ['#7a3b32', '#2a4f9e', '#3f7a3a', '#b8861a'][i], 5); }
  applyCam(ctx, cam, 1);
  if (o.behind) o.behind(ctx);
  ctx.fillStyle = '#c99a62'; ctx.fillRect(-900, 870, 2900, 1800);
  ctx.strokeStyle = 'rgba(110,60,20,.3)'; ctx.lineWidth = 5; for (let x = -900; x < 2000; x += 140) { ctx.beginPath(); ctx.moveTo(x, 1040); ctx.lineTo(x - 200, 2600); ctx.stroke(); }
  // workbench
  rrect(ctx, -100, TBL.top, 1280, 60, 8); fillStroke(ctx, '#9a6234', 7);
  ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(-100, TBL.top + 6, 1280, 10);
  rrect(ctx, -100, TBL.top + 60, 1280, 760, 6); fillStroke(ctx, '#8a5530', 7);
  for (let x = -60; x < 1180; x += 300) for (let k = 0; k < 2; k++) { rrect(ctx, x, TBL.top + 100 + k * 330, 260, 290, 12); fillStroke(ctx, '#a0663a', 6); rrect(ctx, x + 95, TBL.top + 140 + k * 330, 70, 18, 9); fillStroke(ctx, '#e8c04a', 5); }
  if (o.onTable) o.onTable(ctx);
}
// glass bell jar on a base plate; (x, y) bottom centre
function bellJar(ctx, x, y, w, h, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  rrect(ctx, x - w / 2 - 30, y - 6, w + 60, 26, 10); fillStroke(ctx, '#8a8f96', 6);
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - 6); ctx.lineTo(x - w / 2, y - h + w / 2); ctx.arc(x, y - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y - 6); ctx.closePath();
  ctx.fillStyle = 'rgba(200,235,255,.28)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(40,70,100,.9)'; ctx.stroke();
  circle(ctx, x, y - h - 18, 18); fillStroke(ctx, 'rgba(200,235,255,.6)', 6);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; rrect(ctx, x - w / 2 + 24, y - h + w / 2 - 20, 22, h * .55, 11); ctx.fill();
  ctx.restore();
}
function flame(ctx, x, y, s, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a);
  const f = 1 + .08 * Math.sin(t * 23);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-46, -20, -30 * f, -90, 0, -140 * f); ctx.bezierCurveTo(30 * f, -90, 46, -20, 0, 0); fillStroke(ctx, '#ff8a2a', 6);
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.bezierCurveTo(-24, -20, -14, -60, 0, -84 * f); ctx.bezierCurveTo(14, -60, 24, -20, 0, -6); ctx.fillStyle = '#ffe14d'; ctx.fill();
  ctx.restore();
}
function burner(ctx, x, y, t, lit) {
  rrect(ctx, x - 60, y - 24, 120, 24, 6); fillStroke(ctx, '#5b6168', 6);
  rrect(ctx, x - 16, y - 100, 32, 80, 6); fillStroke(ctx, '#a7adb3', 6);
  flame(ctx, x, y - 100, .7, t, lit);
}
// cycle arrows: two arcs round a centre, warm (orange) on top, cool (blue) below; p = drawn amount, spin = rotation
function cycleArrows(ctx, cx, cy, r, p, spin) {
  if (p <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin);
  for (const [a0, col] of [[-Math.PI + .25, '#ff8a2a'], [.25, '#55b8ea']]) arcArrow(ctx, 0, 0, r, 1, a0, a0 + (Math.PI - .5) * clamp(p), 1, col, 22);
  ctx.restore();
}
function tally(ctx, x, y, n, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), k = i % 5; if (k < 4) line(ctx, x + g * 120 + k * 22, y - 40, x + g * 120 + k * 22, y + 40, 12, INK); else line(ctx, x + g * 120 - 14, y + 30, x + g * 120 + 80, y - 30, 12, '#e0392f'); } ctx.restore(); }

// ---------- modern lab (2021) ----------
function lab2021(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .45);
  const g = ctx.createLinearGradient(0, -200, 0, 900); g.addColorStop(0, '#d7f1ff'); g.addColorStop(1, '#b6e2f5'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 1900);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let y = -900; y < 1000; y += 90) ctx.fillRect(-900, y, 2900, 6);
  // big window with city and trees
  const wx = 80, wy = 170, ww = 460, wh = 380;
  rrect(ctx, wx - 18, wy - 18, ww + 36, wh + 36, 12); fillStroke(ctx, '#eef3f5', 8);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 6); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawSun(ctx, wx + 360, wy + 90, 40, t, .8); drawCloud(ctx, wx + 120 + (t * 7) % 100, wy + 110, 44, 7, .95);
  for (const [bx, bh, bw, c] of [[wx + 40, 200, 80, '#f2b52a'], [wx + 140, 260, 90, '#e8619a'], [wx + 250, 180, 80, '#7a4bc4'], [wx + 350, 240, 90, '#3fa35b']]) { rrect(ctx, bx, wy + wh - bh, bw, bh, 4); fillStroke(ctx, c, 5); for (let k = 0; k < 4; k++) { rrect(ctx, bx + 14, wy + wh - bh + 20 + k * 44, 20, 24, 3); ctx.fillStyle = '#fff6c4'; ctx.fill(); rrect(ctx, bx + bw - 34, wy + wh - bh + 20 + k * 44, 20, 24, 3); ctx.fill(); } }
  ctx.restore();
  line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 10, '#eef3f5');
  rrect(ctx, wx, wy, ww, wh, 6); fillStroke(ctx, null, 6);
  // a poster: firmness graph icon
  rrect(ctx, 640, 230, 300, 260, 10); fillStroke(ctx, '#ffffff', 6);
  line(ctx, 680, 450, 900, 450, 6); line(ctx, 680, 450, 680, 270, 6);
  ctx.beginPath(); ctx.moveTo(690, 430); ctx.quadraticCurveTo(780, 400, 890, 290); ctx.lineWidth = 9; ctx.strokeStyle = '#2f63c9'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(690, 435); ctx.quadraticCurveTo(800, 420, 890, 350); ctx.lineWidth = 9; ctx.strokeStyle = '#e0392f'; ctx.stroke();
  applyCam(ctx, cam, 1);
  if (o.behind) o.behind(ctx);
  ctx.fillStyle = '#dfe6ea'; ctx.fillRect(-900, 1040, 2900, 1600);
  ctx.fillStyle = 'rgba(255,255,255,.4)'; for (let x = -900; x < 2000; x += 160) for (let y = 1040; y < 2600; y += 160) if (((x + y) / 160) % 2 === 0) ctx.fillRect(x, y, 160, 160);
  rrect(ctx, -100, TBL.top, 1280, 50, 8); fillStroke(ctx, '#f7f5ef', 7);
  ctx.fillStyle = '#9fb3c0'; ctx.fillRect(-100, TBL.top + 50, 1280, 250); line(ctx, -100, TBL.top + 50, 1180, TBL.top + 50, 6);
  for (let x = -60; x < 1200; x += 260) { rrect(ctx, x, TBL.top + 70, 230, 200, 10); fillStroke(ctx, '#b9cad4', 6); rrect(ctx, x + 85, TBL.top + 90, 60, 14, 7); fillStroke(ctx, '#5b6168', 4); }
  if (o.onTable) o.onTable(ctx);
}
// a small fridge on the bench: (x, y) bottom centre
function fridge(ctx, x, y, w, h, open, t) {
  rrect(ctx, x - w / 2, y - h, w, h, 22); fillStroke(ctx, '#f1f6f9', 7);
  ctx.save(); rrect(ctx, x - w / 2, y - h, w, h, 22); ctx.clip();
  ctx.fillStyle = '#d6eef7'; ctx.fillRect(x - w / 2 + 16, y - h + 16, w - 32, h - 32);
  ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) ctx.fillRect(x - w / 2 + 16, y - h + 30 + i * (h / 3), w - 32, 8);
  ctx.restore();
  // frost sparkles
  for (let i = 0; i < 4; i++) sparkle(ctx, x - w / 2 + 40 + i * (w - 80) / 3, y - h + 50 + (i % 2) * 30, 14 + 4 * Math.sin(t * 5 + i), .9);
  if (open > 0) { // door swung open to the right
    ctx.beginPath(); ctx.moveTo(x + w / 2, y - h); ctx.lineTo(x + w / 2 + w * .55 * open, y - h + 30); ctx.lineTo(x + w / 2 + w * .55 * open, y - 30); ctx.lineTo(x + w / 2, y); ctx.closePath(); fillStroke(ctx, '#e6eef2', 7);
    rrect(ctx, x + w / 2 + w * .45 * open, y - h * .62, 14, 90, 7); fillStroke(ctx, '#a7adb3', 4);
  }
  // snowflake badge
  snowflake(ctx, x, y - h - 50, 34, t);
}
function snowflake(ctx, x, y, r, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(t * .5); for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); line(ctx, 0, 0, 0, -r, 14, INK); line(ctx, 0, -r * .55, -r * .3, -r * .8, 10, INK); line(ctx, 0, -r * .55, r * .3, -r * .8, 10, INK); } for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); line(ctx, 0, 0, 0, -r, 7, '#9fe0ff'); line(ctx, 0, -r * .55, -r * .3, -r * .8, 5, '#9fe0ff'); line(ctx, 0, -r * .55, r * .3, -r * .8, 5, '#9fe0ff'); } ctx.restore(); }
// press-test gauge: dial with a needle (0..1)
function gauge(ctx, x, y, r, val, col, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#fffaf0', 7);
  for (let i = 0; i <= 6; i++) { const b = Math.PI + i / 6 * Math.PI; line(ctx, Math.cos(b) * r * .75, Math.sin(b) * r * .75, Math.cos(b) * r * .92, Math.sin(b) * r * .92, 5, INK); }
  ctx.beginPath(); ctx.arc(0, 0, r * .84, Math.PI * 1.67, TAU); ctx.lineWidth = 12; ctx.strokeStyle = '#e0392f'; ctx.stroke();
  const b = Math.PI + clamp(val) * Math.PI; ctx.save(); ctx.rotate(b); rrect(ctx, -6, -6, r * .8, 12, 6); fillStroke(ctx, col, 4); ctx.restore();
  circle(ctx, 0, 0, 12); fillStroke(ctx, '#3d4349', 4);
  ctx.restore();
}
function clockFace(ctx, x, y, r, ang, col) {
  circle(ctx, x, y + 8, r + 10); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  circle(ctx, x, y, r + 12); fillStroke(ctx, col, 8);
  circle(ctx, x, y, r); fillStroke(ctx, '#fffaf0', 6);
  for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; line(ctx, x + Math.cos(b) * r * .8, y + Math.sin(b) * r * .8, x + Math.cos(b) * r * .92, y + Math.sin(b) * r * .92, i % 3 ? 5 : 9, INK); }
  line(ctx, x, y, x + Math.cos(ang / 12 - Math.PI / 2) * r * .5, y + Math.sin(ang / 12 - Math.PI / 2) * r * .5, 14, INK);
  line(ctx, x, y, x + Math.cos(ang - Math.PI / 2) * r * .75, y + Math.sin(ang - Math.PI / 2) * r * .75, 9, '#e0392f');
  circle(ctx, x, y, 12); fillStroke(ctx, '#3d4349', 4);
}
function oven(ctx, x, y, w, h, glow, open) {   // (x, y) bottom centre
  rrect(ctx, x - w / 2, y - h, w, h, 18); fillStroke(ctx, '#e0392f', 7);
  rrect(ctx, x - w / 2, y - h, w, 90, [18, 18, 0, 0]); fillStroke(ctx, '#c22f27', 7);
  for (let i = 0; i < 4; i++) { circle(ctx, x - w / 2 + 60 + i * (w - 120) / 3, y - h + 45, 20); fillStroke(ctx, '#f6f1e8', 5); }
  const dx = x - w / 2 + 40, dy = y - h + 120, dw = w - 80, dh = h - 170;
  rrect(ctx, dx, dy, dw, dh, 14); fillStroke(ctx, '#3a2a2a', 7);
  ctx.save(); rrect(ctx, dx + 18, dy + 18, dw - 36, dh - 36, 10); ctx.clip();
  const g = ctx.createRadialGradient(x, dy + dh / 2, 10, x, dy + dh / 2, dw * .7); g.addColorStop(0, `rgba(255,170,60,${.4 + .6 * glow})`); g.addColorStop(1, `rgba(200,60,20,${.3 + .5 * glow})`); ctx.fillStyle = g; ctx.fillRect(dx, dy, dw, dh);
  for (let i = 0; i < 2; i++) line(ctx, dx + 20, dy + dh * (.25 + i * .5), dx + dw - 20, dy + dh * (.25 + i * .5), 8, `rgba(255,120,40,${.5 + .5 * glow})`);
  return { dx, dy, dw, dh, done: () => { ctx.restore(); rrect(ctx, dx + 18, dy + 18, dw - 36, dh - 36, 10); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.stroke(); rrect(ctx, dx + 60, dy - 30, dw - 120, 16, 8); fillStroke(ctx, '#d9dde1', 5); } };
}
function thermo(ctx, x, y, h, lvl, col) {
  rrect(ctx, x - 22, y - h, 44, h, 22); fillStroke(ctx, '#ffffff', 7);
  circle(ctx, x, y + 10, 38); fillStroke(ctx, col, 7);
  rrect(ctx, x - 11, y - h * lvl + 10, 22, h * lvl, 11); ctx.fillStyle = col; ctx.fill();
  for (let i = 1; i < 5; i++) line(ctx, x + 22, y - i * h / 5, x + 40, y - i * h / 5, 5, INK);
}

// ---------- inside the crumb: starch chains and water ----------
const NCH = 7, NB = 13;
const TANG = (() => { const R = rng(77), out = []; for (let c = 0; c < NCH; c++) { let x = (R() - .5) * 1.0, y = (R() - .5) * 1.0, a = R() * TAU; const pts = []; for (let i = 0; i < NB; i++) { pts.push([x, y]); a += (R() - .5) * 2.2; x += Math.cos(a) * .13; y += Math.sin(a) * .13; const d = Math.hypot(x, y); if (d > .78) { x *= .78 / d; y *= .78 / d; a += Math.PI * .8; } } out.push(pts); } return out; })();
const DROPS = (() => { const R = rng(91), out = []; for (let i = 0; i < 14; i++) { const a = R() * TAU, d = .15 + R() * .55; out.push([Math.cos(a) * d, Math.sin(a) * d, a]); } return out; })();
const CHCOL = ['#f5d77a', '#f2c25a', '#f7e3a0', '#f0b84a', '#f5d77a', '#f2c25a', '#f7e3a0'];
// order 0 = loose tangle, 1 = neat rows; water 0..1 = droplets between chains (0 = pushed out to the rim and faded)
function crumbView(ctx, cx, cy, R, order, water, t, o = {}) {
  ctx.save();
  circle(ctx, cx, cy + 14, R + 16); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill();
  circle(ctx, cx, cy, R + 16); fillStroke(ctx, '#3d4349', 10);
  circle(ctx, cx, cy, R); ctx.fillStyle = o.cold ? '#e3f4fb' : mix('#fff3d6', '#ffe0b0', clamp(o.hot || 0)); ctx.fill();
  ctx.save(); circle(ctx, cx, cy, R); ctx.clip();
  const e = ease(clamp(order)), wig = (1 - e) * .02;
  // crystal glints behind the rows
  if (e > .7) { ctx.globalAlpha = (e - .7) / .3 * .9; for (let c = 0; c < NCH; c++) { const ry = cy + (-.6 + c * .2) * R; rrect(ctx, cx - .82 * R, ry - .07 * R, 1.64 * R, .14 * R, .07 * R); ctx.fillStyle = 'rgba(160,220,255,.55)'; ctx.fill(); } ctx.globalAlpha = 1; }
  for (let c = 0; c < NCH; c++) {
    const pts = TANG[c].map(([x, y], i) => { const ox = -.72 + i * (1.44 / (NB - 1)), oy = -.6 + c * .2; return [cx + (lerp(x, ox, e) + Math.sin(t * 3 + i + c) * wig) * R, cy + (lerp(y, oy, e) + Math.cos(t * 2.6 + i * 1.3 + c) * wig) * R]; });
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path(ctx, pts, false); ctx.lineWidth = .075 * R; ctx.strokeStyle = INK; ctx.stroke();
    path(ctx, pts, false); ctx.lineWidth = .045 * R; ctx.strokeStyle = CHCOL[c]; ctx.stroke();
    for (const [px, py] of pts) { circle(ctx, px, py, .028 * R); ctx.fillStyle = CHCOL[c]; ctx.fill(); ctx.lineWidth = .012 * R; ctx.strokeStyle = INK; ctx.stroke(); }
  }
  for (const [dx, dy, a] of DROPS) { const out = 1 - clamp(water), x = cx + (dx + Math.cos(a) * out * .45) * R, y = cy + (dy + Math.sin(a) * out * .45) * R + Math.sin(t * 3 + a * 5) * 4; drop(ctx, x, y, .045 * R, .35 + .65 * clamp(water)); }
  if (e > .9) for (let k = 0; k < 4; k++) sparkle(ctx, cx + (-.5 + k * .33) * R, cy + (-.5 + (k % 2) * .9) * R, .06 * R * (1 + .3 * Math.sin(t * 6 + k)), (e - .9) / .1);
  ctx.restore();
  // glass shine
  ctx.save(); circle(ctx, cx, cy, R); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ellipse(ctx, cx - R * .45, cy - R * .55, R * .35, R * .14, -.6); ctx.fill(); ctx.restore();
  ctx.restore();
}
// loaf cut in half: crumb face with holes, (x, y) bottom centre
function loafCut(ctx, x, y, s, o = {}) {
  const L = 170 * s, Hh = 150 * s;
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 0, 4 * s, L * 1.05, 16 * s); ctx.fillStyle = 'rgba(70,40,20,.25)'; ctx.fill();
  loafPath(ctx, s); ctx.fillStyle = '#c87a32'; ctx.fill();
  ctx.save(); ctx.scale(.88, .86); ctx.translate(0, -8 * s); loafPath(ctx, s); ctx.restore();
  ctx.fillStyle = o.cold ? '#f1eedf' : '#fbe9c0'; ctx.fill();
  ctx.save(); ctx.scale(.88, .86); ctx.translate(0, -8 * s); loafPath(ctx, s); ctx.restore(); ctx.save(); ctx.clip();
  const R = rng(5); ctx.fillStyle = 'rgba(190,130,60,.35)'; for (let i = 0; i < 26; i++) { ellipse(ctx, (R() - .5) * L * 1.6, -R() * Hh * .9 - 10 * s, (5 + R() * 9) * s, (4 + R() * 6) * s, R()); ctx.fill(); }
  ctx.restore();
  loafPath(ctx, s); ctx.lineWidth = 8 * Math.max(.6, s); ctx.strokeStyle = INK; ctx.stroke();
  if (o.steam > 0) loaf(ctx, 0, 0, 0.0001, {});
  ctx.restore();
  if (o.steam > 0) { ctx.save(); ctx.globalAlpha = clamp(o.steam); for (let k = 0; k < 3; k++) { const ph = ((o.t || 0) * .6 + k / 3) % 1, sx = x + (k - 1) * L * .45; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const yy = y - Hh * 1.1 - i * 10 * s - ph * 60 * s; const xx = sx + Math.sin(i * .7 + (o.t || 0) * 4 + k) * 12 * s; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 10 * s; ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,255,255,${.85 * (1 - ph)})`; ctx.stroke(); } ctx.restore(); }
}
function zoomLines(ctx, x0, y0, x1, y1, r1) {   // magnifier connector from a spot on the loaf to the view circle
  ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - r1 * .8, y1 + r1 * .6); ctx.lineTo(x1 + r1 * .8, y1 + r1 * .6); ctx.closePath(); ctx.fill(); ctx.restore();
  circle(ctx, x0, y0, 18); fillStroke(ctx, null, 7, '#3d4349');
}

// ================= SHOTS =================
// S01 (L01): YOU knocks on a hard loaf on the counter; calendar pages flip on "days"; on "mold" a dashed circle: no mold
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), z = 1.3 + lt * .03 + .12 * ramp(t, wt(1, 9), .4), cam = zoomAt(500, 820, z, dr[0], dr[1]);
  const kn = Math.max(0, Math.sin(t * 9)), hard = ramp(t, wt(1, 9) - .1, .3);
  const flips = 3 * clamp((t - wt(1, 10)) / .9);
  kitchen(ctx, cam, t, { calendar: flips,
    behind: ctx => drawStick(ctx, C(YOU, { x: 700, y: 1070, s: 520, flip: -1, lean: .04, arms: { R: { ik: [.34, -.8 + .08 * kn] }, L: [.4, -.4] },
      face: { eyes: hard > .5 ? 'squint' : 'normal', eyesL: hard > .5 ? 'normal' : undefined, look: [.8, .6], mouth: hard > .5 ? 'frown' : 'flat', browAng: hard > .5 ? .3 : 0, blink: blinkAt(lt, 1.6) } })),
    onTable: ctx => { loaf(ctx, 470, 900, 1.05, { stale: 1, rot: -.02 * kn }); knockLines(ctx, 520, 760, kn * .9); dashedCircle(ctx, 400, 830, 70, ramp(t, wt(1, 13), .3)); },
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0); tick(ctx, 260, 760, 0, 0);
} });
sfx('tap_wall_soft', wt(1, 2), .3); sfx('page_flip', wt(1, 10), .25);

// S02 (L02): close on the loaf; air wisps blow across, droplets fly out of the crust, a "?" (the suspect)
SHOTS.push({ start: S[1], end: S[2], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(470, 830, 1.75 - lt * .04, dr[0], dr[1]);
  kitchen(ctx, cam, t, { onTable: ctx => {
    loaf(ctx, 470, 900, 1.05, { stale: .3 });
    const a = ramp(t, wt(2, 5) - .2, .4);
    wisps(ctx, 900, 720, t, a, -1);
    for (let k = 0; k < 5; k++) { const ph = ((t - wt(2, 7)) * .8 + k * .2); if (ph < 0) continue; const p = ph % 1; drop(ctx, 420 + k * 30 - p * 260, 760 - p * 120 + Math.sin(p * 6) * 10, 18, (1 - p) * ramp(t, wt(2, 7), .3)); }
  } });
  ctx.setTransform(1, 0, 0, 1, 0, 0); popQ(ctx, 800, 450, ramp(t, wt(2, 2), .35), .9);
} });

// S03 (L03-L04): 1852 lab; the CHEMIST lowers a bell jar over bread (no drying); on "stale" the loaf pales and cracks
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), tS = wt(4, 2), z = 1.15 + lt * .02 + .25 * ramp(t, wt(4, 0) - .2, .5), cam = zoomAt(lerp(560, 430, ramp(t, wt(4, 0) - .2, .5)), lerp(800, 830, ramp(t, wt(4, 0), .5)), z, dr[0], dr[1]);
  const jarY = kf(t, [[S[2], -260], [wt(3, 5), -260], [wt(3, 5) + .7, 0, easeOut]]);
  const st = ramp(t, tS - .05, .35);
  lab1852(ctx, cam, t, {
    behind: ctx => drawStick(ctx, C(CHEMIST, { x: 680, y: 1060, s: 520, flip: -1, arms: { R: { ik: [.42, -.86 + jarY / 520 * .4] }, L: { ik: [.3, -.82 + jarY / 520 * .4] } },
      face: { eyes: st > .5 ? 'wide' : 'normal', look: [.8, .3], mouth: st > .5 ? 'o' : 'flat', browUp: st > .5 ? 1 : 0, blink: blinkAt(lt, 1.1) } })),
    onTable: ctx => { loaf(ctx, 430, 820, .7, { stale: st }); bellJar(ctx, 430, 826 + jarY, 300, 300); for (let k = 0; k < 3; k++) drop(ctx, 360 + k * 70, 730 + Math.sin(t * 3 + k) * 8, 14, .8); },
  });
  label(ctx, 'J.-B. Boussingault', 108, 360, ramp(t, wt(3, 3), .25) * (1 - ramp(t, wt(4, 0) - .2, .15)));
  label(ctx, '1852', 108, 460, ramp(t, wt(3, 1), .25) * (1 - ramp(t, wt(4, 0) - .2, .15)));
} });
sfx('soft_thud', wt(4, 2), .3);

// S04 (L05-L06): the sealed container over a flame: the loaf turns golden and steams; then a warm/cool cycle loop with tallies
SHOTS.push({ start: S[3], end: S[4], tr: 'cut', draw(ctx, lt, t) {
  const tW = wt(5, 2), tF = wt(5, 13), tC = wt(6, 0), tH = wt(6, 1), tR = wt(6, 8);
  const loop = ramp(t, tR - .3, .5);
  const dr = drift(t, 3), z = lerp(1.4, 1.05, loop) + lt * .015, cam = zoomAt(lerp(430, 520, loop), lerp(760, 720, loop), z, dr[0], dr[1]);
  const lit = t < tC ? ramp(t, tW - .2, .3) : t < tR ? 1 - ramp(t, tC, .3) : .5 + .5 * Math.sin((t - tR) * 5);
  const fresh = t < tC ? ramp(t, tF - .4, .5) : t < tR ? 1 - ramp(t, tH - .2, .4) : .5 + .5 * Math.sin((t - tR) * 5);
  lab1852(ctx, cam, t, {
    behind: ctx => drawStick(ctx, C(CHEMIST, { x: 700, y: 1060, s: 500, flip: -1, arms: { R: [.5, -.9], L: [.4, -.4] },
      face: { eyes: fresh > .6 ? 'happy' : 'normal', look: [.8, .4], mouth: fresh > .6 ? 'smile' : 'flat', blink: blinkAt(lt, 2.4) } })),
    onTable: ctx => {
      burner(ctx, 430, 826, t, lit);
      rrect(ctx, 290, 480, 280, 126, 20); ctx.fillStyle = 'rgba(200,235,255,.3)'; ctx.fill();
      loaf(ctx, 430, 596, .62, { stale: 1 - fresh, steam: fresh * .8, t, glow: lit * .6 });
      rrect(ctx, 290, 480, 280, 126, 20); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(40,70,100,.9)'; ctx.stroke();
      rrect(ctx, 280, 466, 300, 26, 8); fillStroke(ctx, '#8a8f96', 6);
      line(ctx, 300, 606, 280, 826, 8, '#5b6168'); line(ctx, 560, 606, 580, 826, 8, '#5b6168'); line(ctx, 284, 740, 576, 740, 6, '#5b6168');
    },
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const sw = kf(t, [[tF - .3, 0], [tF, 1, backOut]]) * (1 - ramp(t, tC - .2, .2));
  if (sw > 0) sparkle(ctx, 300, 520, 40 * sw, sw);
  cycleArrows(ctx, 175, 290, 115, loop, (t - tR) * 2.2);
  if (loop > 0) { flame(ctx, 175, 220, .35, t, loop); snowflake(ctx, 175, 365, 28, t, loop); }
  tally(ctx, 90, 560, Math.min(8, Math.floor(clamp((t - tR) / 1.6) * 8)), loop);
} });
sfx('warm_sizzle_low', wt(5, 2), .25);

// S05 (L07): 2021 lab; the SCIENTIST presses two loaves: fridge loaf's gauge climbs higher than the counter loaf's
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), tP = wt(7, 9), z = 1.08 + lt * .025 + .18 * ramp(t, tP, .5), cam = zoomAt(lerp(560, 480, ramp(t, tP, .5)), 760, z, dr[0], dr[1]);
  const press = Math.max(0, Math.sin((t - tP) * 6)) * ramp(t, tP - .1, .2);
  lab2021(ctx, cam, t, {
    behind: ctx => drawStick(ctx, C(SCIENTIST, { x: 830, y: 1060, s: 500, flip: -1, arms: { R: { ik: [.44, -.62] }, L: [.3, -.3] },
      face: { eyes: 'normal', look: [-.6, .5], mouth: ramp(t, wt(7, 11), .2) > .5 ? 'o' : 'flat', browUp: ramp(t, wt(7, 11), .2), blink: blinkAt(lt, 1.3) } })),
    onTable: ctx => {
      fridge(ctx, 250, TBL.top, 260, 300, ramp(t, wt(7, 8) - .3, .4), t);
      loaf(ctx, 250, TBL.top - 40, .5, { stale: .8 * ramp(t, tP, 1.2) });
      loaf(ctx, 640, TBL.top, .55, { stale: .45 * ramp(t, tP, 1.2) });
      for (const [px, py] of [[250, TBL.top - 120], [640, TBL.top - 90]]) { rrect(ctx, px - 40, py - 40 + press * 14, 80, 30, 8); fillStroke(ctx, '#a7adb3', 6); line(ctx, px, py - 40 + press * 14, px, py - 140, 12, '#5b6168'); }
      gauge(ctx, 250, 470, 80, .15 + .7 * ramp(t, tP, 1.4), '#2f63c9', ramp(t, tP - .3, .3));
      gauge(ctx, 640, 490, 80, .15 + .4 * ramp(t, tP, 1.4), '#e0392f', ramp(t, tP - .3, .3));
    },
  });
  label(ctx, '2021 study', 108, 1330, ramp(t, wt(7, 2), .25));
} });
sfx('needle_tick', wt(7, 11), .3);

// S06 (L08): 10 days flip by; the counter loaf grows green fuzz, the fridge loaf stays clean (green tick)
SHOTS.push({ start: S[5], end: S[6], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(450, 700, 1.2 - lt * .03, dr[0], dr[1]);
  const days = 10 * clamp((t - wt(8, 1)) / 1.6), m = clamp((days - 4) / 4);
  lab2021(ctx, cam, t, {
    onTable: ctx => {
      fridge(ctx, 250, TBL.top, 260, 300, 1, t);
      loaf(ctx, 250, TBL.top - 40, .5, { stale: .8 });
      loaf(ctx, 640, TBL.top, .55, { stale: .45, mold: m, seed: 4 });
    },
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'day', 640, 330, ramp(t, wt(8, 1), .25));
  if (ramp(t, wt(8, 1), .25) > 0) text(ctx, String(Math.max(1, Math.floor(days))), 860, 334, 110, '#ffffff', INK, 18, 'Poppins', 800);
  tick(ctx, 280, 420, 60, ramp(t, wt(8, 8), .3));
} });


// S07 (L09): two clocks side by side: a hard-loaf clock spinning fast, a mold clock ticking on its own
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.05 + lt * .05, dr[0], dr[1]);
  kitchen(ctx, cam, t, { onTable: ctx => {
    const a1 = ramp(t, S[6], .3), a2 = ramp(t, wt(9, 2), .3);
    ctx.save(); ctx.globalAlpha = a1; clockFace(ctx, 300, 560, 150, (t - S[6]) * 9, '#f2b52a'); ctx.restore();
    ctx.save(); ctx.globalAlpha = a2; clockFace(ctx, 780, 560, 150, (t - S[6]) * 2.5, '#3fa35b'); ctx.restore();
    loaf(ctx, 300, 900, .6, { stale: 1 });
    loaf(ctx, 780, 900, .6, { stale: .2, mold: .9 * a2, seed: 2 });
    ctx.save(); ctx.globalAlpha = ramp(t, wt(9, 5), .3); line(ctx, 540, 380, 540, 960, 14, INK); line(ctx, 540, 380, 540, 960, 7, '#ffffff'); ctx.restore();
  } });
} });
sfx('clock_tick_fast', wt(9, 3), .25);

// S08 (L10): a loaf in a glowing oven; spores inside pop and vanish on "kills"; the loaf slides out clean on a tray
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const tK = wt(10, 3), tO = wt(10, 10), out = ramp(t, tO - .2, .7);
  const dr = drift(t, 3), cam = zoomAt(540, lerp(700, 760, out), 1.25 - .15 * out + lt * .015, dr[0], dr[1]);
  kitchen(ctx, cam, t, { behind: ctx => {}, onTable: ctx => {
    const ov = oven(ctx, 540, TBL.top, 640, 560, ramp(t, wt(10, 1), .4), 0);
    const ly = ov.dy + ov.dh - 70;
    if (out < .5) loaf(ctx, 540, ly, .7, { glow: .5 });
    for (let k = 0; k < 9; k++) { const R = rng(k + 3); const sx = ov.dx + 60 + R() * (ov.dw - 120), sy = ov.dy + 50 + R() * (ov.dh - 120) + Math.sin(t * 2 + k) * 8; const life = 1 - ramp(t, tK + k * .05, .15); if (life > 0) spore(ctx, sx, sy, 16, life); else if (t < tK + k * .05 + .4) burst(ctx, sx, sy, 30 * (1 - (t - tK - k * .05) / .4), 9, '#ffd23a', k); }
    ov.done();
    if (out >= .5) { const tx = lerp(540, 540, out), ty = lerp(ly, TBL.top - 10, out); rrect(ctx, tx - 200, ty - 6, 400, 20, 8); fillStroke(ctx, '#a7adb3', 6); loaf(ctx, tx, ty - 6, .75, { steam: 1, t }); }
  } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const sp = ramp(t, wt(10, 13), .3);
  if (sp > 0) for (let k = 0; k < 4; k++) sparkle(ctx, 340 + k * 130, 520 + (k % 2) * 60, 30 * sp * (1 + .2 * Math.sin(t * 7 + k)), sp);
  label(ctx, 'mold = a fungus', 108, 1330, ramp(t, wt(10, 4), .25) * (1 - ramp(t, tO - .2, .2)));
} });
sfx('pill_pop', wt(10, 3), .3);

// S09 (L11): the loaf by an open window; spores drift in on the breeze, land and grow small fuzzy spots; calendar flips
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const tD = wt(11, 3), tG = wt(11, 9), tDay = wt(11, 12);
  const dr = drift(t, 3), cam = zoomAt(lerp(700, 520, ramp(t, tG - .3, .7)), lerp(520, 800, ramp(t, tG - .3, .7)), 1.25 + lt * .03, dr[0], dr[1]);
  const flips = 4 * clamp((t - tDay + .3) / 1.0);
  kitchen(ctx, cam, t, { windowOpen: true, calendar: flips, onTable: ctx => {
    loaf(ctx, 520, 900, .95, { stale: .5, mold: clamp((t - tG) / 1.4) * .7 + .3 * clamp((t - tDay) / .8), seed: 6 });
  } });
  applyCam(ctx, cam, 1);
  for (let k = 0; k < 7; k++) { const t0 = tD - .3 + k * .18, p = clamp((t - t0) / 1.6); if (p <= 0) continue; const x = lerp(1050, 380 + k * 45, easeOut(p)), y = lerp(330 + k * 20, 780 + (k % 3) * 20, easeOut(p)) + Math.sin(p * 9 + k) * 22 * (1 - p); spore(ctx, x, y, 14, p < 1 ? 1 : 1 - clamp((t - t0 - 1.6) / .5)); }
  wisps(ctx, 1150, 400, t, ramp(t, S[8], .4) * .8, -1);
} });
bed('wind_soft', S[8], S[9], .12); sfx('squish_soft', wt(11, 9), .25);

// S10 (L12): a hot cut loaf, steaming; magnifier: the cooked starch as a loose tangle with water drops between
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.05 + lt * .03, dr[0], dr[1]);
  const v = ramp(t, wt(12, 4), .4), ck = ramp(t, wt(12, 1), .3) * (1 - ramp(t, wt(12, 6), .3));
  kitchen(ctx, cam, t, { onTable: ctx => {
    board(ctx, 330, 906, 440); loafCut(ctx, 330, 880, .9, { steam: 1, t });
    thermo(ctx, 900, 860, 300, .85, '#e0392f');
  } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (ck > 0) { ctx.save(); ctx.globalAlpha = ck; clockFace(ctx, 640, 470, 150, t * 3, '#f2b52a'); ctx.restore(); }
  if (v > 0) { ctx.save(); ctx.globalAlpha = v; zoomLines(ctx, 330, 800, 600, 520, 250); crumbView(ctx, 600, 520, 250 * (.85 + .15 * backOut(v)), 0, ramp(t, wt(12, 13), .5) * .6 + .4, t, { hot: 1 }); ctx.restore(); }
} });


// S11 (L13): the loaf cools (thermometer falls); in the magnifier the chains line up into rows and crystals glint
SHOTS.push({ start: S[10], end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const tL = wt(13, 7), ord = ramp(t, tL - .4, 1.4), dr = drift(t, 2), cam = zoomAt(560, 560, 1.1 + lt * .04, dr[0], dr[1]);
  const cool = ramp(t, wt(13, 2) - .2, .8);
  kitchen(ctx, cam, t, { onTable: ctx => {
    board(ctx, 330, 906, 440); loafCut(ctx, 330, 880, .9, { steam: 1 - cool, t });
    thermo(ctx, 900, 860, 300, lerp(.85, .35, cool), lerp(0, 1, cool) > .5 ? '#55b8ea' : '#e0392f');
  } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  zoomLines(ctx, 330, 800, 600, 520, 250); crumbView(ctx, 600, 520, 250, ord, 1 - ord, t, { hot: 1 - cool });
} });
sfx('ice_crackle', wt(13, 10), .3);

// S12 (L14-L15): fridge cold snaps the rows tight faster (snowflake); then a flame warms them back into a loose tangle
SHOTS.push({ start: S[11], end: S[12], tr: 'cut', draw(ctx, lt, t) {
  const tC = wt(14, 2), tW = wt(15, 0), tL = wt(15, 4);
  const ord = t < tW - .2 ? .75 + .25 * ramp(t, tC, .4) : 1 - ramp(t, tW, 1.0);
  const dr = drift(t, 2), cam = zoomAt(540, 600, 1.15 + lt * .03, dr[0], dr[1]);
  const cold = t < tW - .2 ? ramp(t, tC - .2, .3) : 0, warm = ramp(t, tW - .2, .3);
  kitchen(ctx, cam, t, { onTable: ctx => { fridge(ctx, 220, TBL.top, 240, 280, 1, t); board(ctx, 760, 906, 360); loafCut(ctx, 760, 880, .7, { cold: cold > .5, steam: warm * .7, t }); } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  crumbView(ctx, 540, 500, 260, ord, warm * .8, t, { cold: cold > .5, hot: warm });
  snowflake(ctx, 820, 290, 60, t * 3, cold);
  flame(ctx, 830, 360, .7, t, warm);
  if (cold > 0 && t < tW) for (let k = 0; k < 3; k++) line(ctx, 250 + k * 20, 330 - k * 30, 330 + k * 20, 330 - k * 30, 10, `rgba(255,255,255,${cold * .8})`);
} });


// S13 (L16): back in the kitchen: a spore drifts toward the loaf from the window, while glowing crystal rows show inside
// the loaf; YOU knocks: hard, and still no mold (the consequence)
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const tF = wt(16, 3), tS = wt(16, 7), dr = drift(t, 3), cam = zoomAt(lerp(600, 480, ramp(t, tS - .2, .8)), 820, 1.2 + lt * .05, dr[0], dr[1]);
  const kn = t > wt(16, 8) ? Math.max(0, Math.sin((t - wt(16, 8)) * 9)) : 0;
  kitchen(ctx, cam, t, { windowOpen: true,
    behind: ctx => { const p = clamp((t - S[12]) / (tF + 1.2 - S[12])); spore(ctx, lerp(1010, 560, easeOut(p)), lerp(360, 600, easeOut(p)) + Math.sin(t * 4) * 18, 15, 1); drawStick(ctx, C(YOU, { x: 700, y: 1070, s: 520, flip: -1, lean: .04, arms: { R: { ik: [.34, -.8 + .08 * kn] }, L: [.4, -.4] },
      face: { eyes: 'normal', look: [.8, .6], mouth: 'smirk', browOne: 1, blink: blinkAt(lt, .8) } })); },
    onTable: ctx => {
      loaf(ctx, 470, 900, 1.05, { stale: 1 });
      knockLines(ctx, 520, 740, kn * .9);
    } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ramp(t, tS, .4);
  if (g > 0) { ctx.save(); ctx.globalAlpha = g; zoomLines(ctx, 420, 760, 280, 470, 150); crumbView(ctx, 280, 470, 150 * (.85 + .15 * backOut(g)), 1, 0, t, {}); ctx.restore(); }
} });
sfx('tap_wall_soft', wt(16, 8), .3);
