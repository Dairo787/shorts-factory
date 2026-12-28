// ---------- Why a cooked egg stands up and a raw egg won't (StickFolkFacts, everyday) ----------
// 17 narration lines in 14 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Cast (3 faces in the whole video): YOU (home cook, toque), MOFFATT (mathematician, mortarboard), SHIMO (physicist,
// lab coat, goggles). Real people are the house stick figure in costume, never a likeness. Hands in close-ups are the
// cook's hand, drawn as the house ink hand (no face).
const END = VOICE_END;
const S = [0, ...[2, 3, 5, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17].map(l => cutAt(wt(l, 0))), END];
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
  line(ctx, hx - hr * .2, base - .08, hx - hr * .3, base - .25, .008, 'rgba(60,60,90,.35)'); line(ctx, hx + hr * .25, base - .08, hx + hr * .3, base - .26, .008, 'rgba(60,60,90,.35)');
};
HATS.mortar = (ctx, hx, hy, hr, lw) => {  // academic mortarboard
  const base = hy - hr * .7;
  ctx.beginPath(); ctx.moveTo(hx - hr * .8, base); ctx.quadraticCurveTo(hx, base + .03, hx + hr * .8, base); ctx.lineTo(hx + hr * .75, base - .07); ctx.lineTo(hx - hr * .75, base - .07); ctx.closePath(); fillStroke(ctx, '#23202a', lw);
  path(ctx, [[hx - hr * 1.45, base - .07], [hx, base - .17], [hx + hr * 1.45, base - .07], [hx, base + .02]]); fillStroke(ctx, '#2c2833', lw);
  circle(ctx, hx, base - .075, .012); ctx.fillStyle = '#e2b94a'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx, base - .075); ctx.quadraticCurveTo(hx + hr * .9, base - .06, hx + hr * 1.05, base + .06); ctx.lineWidth = .01; ctx.strokeStyle = '#e2b94a'; ctx.stroke();
  rrect(ctx, hx + hr * 1.0, base + .05, .02, .06, .008); ctx.fillStyle = '#e2b94a'; ctx.fill();
};
HATS.goggles = (ctx, hx, hy, hr, lw) => { // safety goggles pushed up on the forehead
  const gy = hy - hr * .68;
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.0, Math.PI + .5, -.5); ctx.lineWidth = .028; ctx.strokeStyle = '#2f63c9'; ctx.stroke();
  for (const sx of [-1, 1]) { rrect(ctx, hx + sx * hr * .5 - hr * .34, gy - hr * .22, hr * .68, hr * .42, .03); fillStroke(ctx, '#bfe8ff', lw * .9); ellipse(ctx, hx + sx * hr * .5 - hr * .1, gy - hr * .08, hr * .1, hr * .05, -.4); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); }
  rrect(ctx, hx - hr * .17, gy - hr * .06, hr * .34, hr * .1, .01); fillStroke(ctx, '#2f63c9', lw * .6);
};
const apron = (ctx, { tw, tTop }) => {
  ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.moveTo(-.075, tTop + .07); ctx.lineTo(.075, tTop + .07); ctx.lineTo(.1, .0); ctx.lineTo(-.1, .0); ctx.closePath(); ctx.fill();
  ctx.lineWidth = .008; ctx.strokeStyle = '#b8861a'; ctx.stroke();
  ctx.strokeStyle = '#f2c230'; ctx.lineWidth = .014; ctx.beginPath(); ctx.moveTo(-.07, tTop + .07); ctx.lineTo(-.04, tTop - .02); ctx.moveTo(.07, tTop + .07); ctx.lineTo(.04, tTop - .02); ctx.stroke();
  rrect(ctx, -.045, -.42, .09, .05, .01); fillStroke(ctx, '#e0a91f', .006);
};
const tweed = (ctx, { tw, tTop }) => {
  ctx.fillStyle = '#f4f1ea'; path(ctx, [[-.045, tTop], [.045, tTop], [0, tTop + .14]]); ctx.fill();
  ctx.fillStyle = '#2f63c9'; path(ctx, [[-.014, tTop + .02], [.014, tTop + .02], [.02, tTop + .2], [0, tTop + .23], [-.02, tTop + .2]]); ctx.fill();
  ctx.fillStyle = 'rgba(60,30,10,.25)'; for (let i = 0; i < 9; i++) ctx.fillRect(-tw, tTop + .03 + i * .04, tw * 2, .008);
  ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.moveTo(-.045, tTop); ctx.lineTo(-.01, tTop + .16); ctx.lineTo(-.06, tTop + .12); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(.045, tTop); ctx.lineTo(.01, tTop + .16); ctx.lineTo(.06, tTop + .12); ctx.closePath(); ctx.fill();
  rrect(ctx, .03, tTop + .2, .06, .015, .004); ctx.fillStyle = '#5c3a20'; ctx.fill();
};
const labcoat = (ctx, { tw, tTop }) => {
  ctx.fillStyle = '#9fd0ff'; path(ctx, [[-.04, tTop], [.04, tTop], [0, tTop + .12]]); ctx.fill();
  line(ctx, 0, tTop + .12, 0, -.28, .006, '#c9d2d8');
  ctx.fillStyle = '#c9d2d8'; for (let i = 0; i < 3; i++) { circle(ctx, .018, tTop + .16 + i * .055, .007); ctx.fill(); }
  rrect(ctx, -.09, tTop + .1, .05, .04, .006); fillStroke(ctx, '#eef3f5', .005); line(ctx, -.075, tTop + .095, -.072, tTop + .125, .008, '#e0392f');
};
const YOU = { cols: ['#e0392f', '#f6f1e8'], hat: 'toque', belt: false, outfit: apron };
const MOFFATT = { cols: ['#9a6a40', '#9a6a40'], hat: 'mortar', belt: false, outfit: tweed };
const SHIMO = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'goggles', belt: false, vest: '#dfe6ea', outfit: labcoat };

// ---------- the egg, seen from the side ----------
// (x, y) = where it touches the table. o: s (size), tilt 0 lying .. 1 standing on its end, psi (spin angle about the
// vertical axis), arcs (motion arcs 0..1), wob (rocking angle), shade
function eggPath(ctx, rx, ry, asym = .07) {
  ctx.beginPath();
  for (let i = 0; i <= 56; i++) { const a = i / 56 * TAU, c = Math.cos(a); const px = rx * c, py = ry * Math.sin(a) * (1 - asym * c); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath();
}
function eggSide(ctx, x, y, o = {}) {
  const s = o.s || 1, a = 92 * s, b = 68 * s, phi = (o.tilt || 0) * Math.PI / 2, psi = o.psi || 0;
  const px = Math.cos(phi) * Math.cos(psi), py = Math.sin(phi), L2 = Math.min(1, px * px + py * py);
  const ra = Math.sqrt(a * a * L2 + b * b * (1 - L2)), rot = -Math.atan2(py, Math.abs(px) < 1e-4 ? 1e-4 : px) + (o.wob || 0);
  const half = Math.sqrt(ra * ra * Math.sin(rot) ** 2 + b * b * Math.cos(rot) ** 2);
  const cy = y - half;
  // shadow
  ellipse(ctx, x, y + 2, Math.max(ra * .9, b * .9) * (1 - .25 * (o.tilt || 0)), 12 * s); ctx.fillStyle = 'rgba(70,40,20,.25)'; ctx.fill();
  // motion arcs behind
  const ar = o.arcs || 0;
  if (ar > 0) spinArcs(ctx, x, cy, ra, b, rot, ar, o.t || 0, s, 'back');
  ctx.save(); ctx.translate(x, cy); ctx.rotate(rot);
  eggPath(ctx, ra, b); ctx.fillStyle = o.col || '#fbf4e4'; ctx.fill();
  ctx.save(); eggPath(ctx, ra, b); ctx.clip();
  ctx.rotate(-rot);
  ctx.fillStyle = 'rgba(150,100,60,.16)'; ellipse(ctx, ra * .35, b * .55, ra * 1.1, b * .9); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ellipse(ctx, -ra * .35, -b * .45, ra * .26, b * .16, -.35); ctx.fill();
  ctx.restore();
  eggPath(ctx, ra, b); ctx.lineWidth = 7 * Math.max(.7, s); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
  if (ar > 0) spinArcs(ctx, x, cy, ra, b, rot, ar, o.t || 0, s, 'front');
  return { cx: x, cy, top: y - 2 * half };
}
// white dashed arcs that run round the egg's middle while it spins
function spinArcs(ctx, x, cy, ra, b, rot, a, t, s, layer) {
  const R = Math.max(ra, b) * 1.28, r2 = 30 * s;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineCap = 'round';
  const sweep = layer === 'back' ? [Math.PI + .25, TAU - .25] : [.3, Math.PI - .3];
  for (const [w, c] of [[14 * s, INK], [7 * s, '#ffffff']]) {
    ctx.beginPath(); ctx.ellipse(x, cy, R, r2, 0, sweep[0], sweep[1]); ctx.setLineDash([60 * s, 46 * s]); ctx.lineDashOffset = -t * 900 * s;
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
  }
  ctx.restore();
}
// the cook's hand in close-ups: thick ink arm from above, round ink hand with one finger pointing down at (x, y)
function inkHand(ctx, x, y, s = 1, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  line(ctx, 0, -110, 0, -900, 30, INK);
  ctx.beginPath(); ctx.roundRect(-11, -70, 22, 70, 11); ctx.fillStyle = INK; ctx.fill();
  circle(ctx, 0, -100, 40); ctx.fill();
  ellipse(ctx, -34, -86, 14, 22, .5); ctx.fill();
  ctx.restore();
}
function popQ(ctx, x, y, a, sc = 1) {   // a big question mark that pops in
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)) * sc; ctx.scale(k, k);
  text(ctx, '?', 0, 0, 150, '#ffd23a', INK, 16, 'Poppins', 800); ctx.restore();
}
function redX(ctx, x, y, r, a) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)); ctx.scale(k, k);
  for (const [w, c] of [[44, INK], [28, '#e0392f']]) { line(ctx, -r, -r, r, r, w, c); line(ctx, r, -r, -r, r, w, c); }
  ctx.restore();
}
function freezeLines(ctx, x, y, r, a) {  // little "still" ticks either side of a stopped egg
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (const sx of [-1, 1]) for (let i = -1; i <= 1; i++) line(ctx, x + sx * r, y + i * 34, x + sx * (r + 40), y + i * 44, 9, INK);
  ctx.restore();
}
function spoon(ctx, x, y, ang, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -10, -330, 20, 260, 10); fillStroke(ctx, '#c9d2d8', 6);
  ellipse(ctx, 0, -40, 44, 62); fillStroke(ctx, '#dfe6ea', 7);
  ellipse(ctx, -12, -56, 12, 24, .2); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
  ctx.restore();
}

// ---------- kitchen (side view) ----------
function kitchenUnits(ctx) {   // the counter's cupboards and drawers below the worktop, then the floor
  const y0 = TBL.front + 40, yb = 1700;
  ctx.fillStyle = '#f2e3c6'; ctx.fillRect(-900, yb, 2900, 1200);
  ctx.fillStyle = 'rgba(160,110,60,.18)'; for (let x = -900; x < 2000; x += 160) for (let y = yb; y < 2900; y += 160) if (((x + y) / 160) % 2 === 0) ctx.fillRect(x, y, 160, 160);
  ctx.fillStyle = '#4fa79b'; ctx.fillRect(-900, y0, 2900, yb - y0); line(ctx, -900, yb, 2000, yb, 7);
  for (let x = -660; x < 1800; x += 300) {
    rrect(ctx, x + 14, y0 + 20, 272, 110, 12); fillStroke(ctx, '#62bdb0', 6); rrect(ctx, x + 110, y0 + 66, 80, 18, 9); fillStroke(ctx, '#e8c04a', 5);
    rrect(ctx, x + 14, y0 + 150, 272, yb - y0 - 200, 14); fillStroke(ctx, '#62bdb0', 6);
    rrect(ctx, x + 40, y0 + 176, 220, yb - y0 - 252, 10); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(30,80,70,.35)'; ctx.stroke();
    circle(ctx, x + 240, y0 + 330, 14); fillStroke(ctx, '#e8c04a', 5);
  }
  ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(-900, y0, 2900, 18);
  // a tea towel hanging from the worktop
  ctx.beginPath(); ctx.moveTo(250, y0 - 4); ctx.lineTo(370, y0 - 4); ctx.lineTo(380, y0 + 260); ctx.lineTo(240, y0 + 250); ctx.closePath(); fillStroke(ctx, '#f6f1e8', 6);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#e0574a'; for (let i = 0; i < 4; i++) ctx.fillRect(230, y0 + 40 + i * 55, 160, 18); ctx.restore();
}
const TBL = { top: 830, front: 1000 };
function kitchen(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .45);
  const g = ctx.createLinearGradient(0, -200, 0, 900); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#ffd486'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 1900);
  // window with sky, sun, hills
  const wx = 590, wy = 150, ww = 400, wh = 420;
  rrect(ctx, wx - 22, wy - 22, ww + 44, wh + 44, 18); fillStroke(ctx, '#ffffff', 8);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 8); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawSun(ctx, wx + 300, wy + 110, 46, t, .8);
  drawCloud(ctx, wx + 90 + (t * 8) % 120, wy + 130, 48, 3, .95);
  ctx.fillStyle = '#6dbb5e'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = 0; x <= ww; x += 20) ctx.lineTo(wx + x, wy + wh - 90 - 30 * Math.sin(x * .02)); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4f9a3e'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = 0; x <= ww; x += 20) ctx.lineTo(wx + x, wy + wh - 40 - 18 * Math.sin(x * .035 + 1)); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
  ctx.restore();
  line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 12, '#ffffff'); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 12, '#ffffff');
  rrect(ctx, wx, wy, ww, wh, 8); fillStroke(ctx, null, 7);
  for (const sx of [-1, 1]) { const cx = sx < 0 ? wx - 40 : wx + ww - 20; ctx.beginPath(); ctx.moveTo(cx, wy - 40); ctx.lineTo(cx + 60, wy - 40); ctx.quadraticCurveTo(cx + 40 + sx * 10, wy + 200, cx + 60 - sx * 30, wy + wh + 20); ctx.lineTo(cx, wy + wh + 20); ctx.closePath(); fillStroke(ctx, '#e0574a', 6); }
  // shelf with jars and a plant
  rrect(ctx, 40, 470, 470, 26, 6); fillStroke(ctx, '#b9824a', 6);
  for (const [x, w, h, c] of [[70, 70, 110, '#7fc8ff'], [160, 60, 80, '#f2b52a'], [240, 80, 130, '#9ccc3a'], [340, 60, 95, '#e8619a']]) { rrect(ctx, x, 470 - h, w, h, 14); fillStroke(ctx, c, 6); rrect(ctx, x + 8, 470 - h - 16, w - 16, 18, 5); fillStroke(ctx, '#b9824a', 5); }
  rrect(ctx, 430, 400, 60, 70, 10); fillStroke(ctx, '#e0574a', 6); treeTop(ctx, 460, 372, 46, 3, 1);
  // tiled backsplash
  ctx.fillStyle = '#bfeee6'; ctx.fillRect(-900, 640, 2900, 200);
  ctx.strokeStyle = 'rgba(40,120,110,.35)'; ctx.lineWidth = 4;
  for (let x = -900; x < 2000; x += 70) { ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x, 840); ctx.stroke(); }
  for (let y = 640; y < 840; y += 70) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(2000, y); ctx.stroke(); }
  line(ctx, -900, 640, 2000, 640, 6);
  applyCam(ctx, cam, 1);
  if (o.behind) o.behind(ctx);
  // table: top surface, front edge, legs, floor
  kitchenUnits(ctx);
  ctx.beginPath(); ctx.moveTo(-60, TBL.top); ctx.lineTo(1140, TBL.top); ctx.lineTo(1180, TBL.front); ctx.lineTo(-100, TBL.front); ctx.closePath(); fillStroke(ctx, '#ecbf86', 7);
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(150,90,40,.25)'; ctx.lineWidth = 4; for (let y = TBL.top + 40; y < TBL.front; y += 42) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(1200, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-100, TBL.top + 6, 1300, 14); ctx.restore();
  rrect(ctx, -100, TBL.front, 1280, 46, 6); fillStroke(ctx, '#b9824a', 7);
  if (o.onTable) o.onTable(ctx);
}

// ---------- study in Cambridge (side view): stone towers through the window, a chalkboard ----------
function study(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .45);
  const g = ctx.createLinearGradient(0, -200, 0, 1000); g.addColorStop(0, '#d9efe2'); g.addColorStop(1, '#bfe2cf'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2000);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -900; x < 2000; x += 90) ctx.fillRect(x, -900, 40, 2000);
  // tall arched window, left
  const wx = 60, wy = 170, ww = 330, wh = 560;
  ctx.beginPath(); ctx.moveTo(wx - 20, wy + wh + 20); ctx.lineTo(wx - 20, wy + ww / 2); ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2 + 20, Math.PI, 0); ctx.lineTo(wx + ww + 20, wy + wh + 20); ctx.closePath(); fillStroke(ctx, '#e9dcc0', 8);
  ctx.save(); ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + ww / 2); ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, o.dusk ? '#f39a5a' : '#3ea6ee'); sg.addColorStop(1, o.dusk ? '#ffd9a0' : '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawCloud(ctx, wx + 110 + (t * 6) % 90, wy + 150, 46, 5, .95);
  // generic stone towers with pinnacles
  for (const [tx, th, tw] of [[wx + 40, 300, 70], [wx + 150, 380, 90], [wx + 270, 280, 66]]) {
    const base = wy + wh; rrect(ctx, tx - tw / 2, base - th, tw, th, 4); fillStroke(ctx, '#e3c98f', 6);
    for (const px of [-tw / 2, tw / 2]) { path(ctx, [[tx + px - 12, base - th], [tx + px, base - th - 60], [tx + px + 12, base - th]]); fillStroke(ctx, '#e3c98f', 5); }
    rrect(ctx, tx - 12, base - th + 50, 24, 50, [12, 12, 0, 0]); fillStroke(ctx, '#7a6a50', 4);
  }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + ww / 2); ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); fillStroke(ctx, null, 7);
  line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 10, '#e9dcc0');
  // chalkboard, right
  const bx = 460, by = 230, bw = 560, bh = 380;
  rrect(ctx, bx - 18, by - 18, bw + 36, bh + 36, 10); fillStroke(ctx, '#a8703c', 7);
  rrect(ctx, bx, by, bw, bh, 6); fillStroke(ctx, '#2f6b4f', 5);
  if (o.board) { ctx.save(); rrect(ctx, bx, by, bw, bh, 6); ctx.clip(); o.board(ctx, bx, by, bw, bh); ctx.restore(); }
  ctx.fillStyle = '#c9b48a'; ctx.fillRect(-900, 760, 2900, 40); line(ctx, -900, 760, 2000, 760, 5);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d9a86a'; ctx.fillRect(-900, 800, 2900, 1800);
  ctx.strokeStyle = 'rgba(120,70,30,.3)'; ctx.lineWidth = 4; for (let y = 840; y < 2400; y += 60) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(2000, y); ctx.stroke(); }
  ellipse(ctx, 540, 1560, 620, 150); fillStroke(ctx, '#c8513f', 7); ellipse(ctx, 540, 1560, 520, 110); ctx.lineWidth = 8; ctx.strokeStyle = '#f2c230'; ctx.stroke();
  for (const [x, y, n] of [[140, 1420, 4], [930, 1440, 3]]) for (let i = 0; i < n; i++) { rrect(ctx, x - 80 + (i % 2) * 10, y - i * 34, 160, 34, 6); fillStroke(ctx, ['#2f63c9', '#3fa35b', '#f2b52a', '#7a4bc4'][i], 5); }
  if (o.front) o.front(ctx);
}
function chalk(ctx, pts, p, w = 7) {    // a chalk stroke drawn on to progress p
  if (p <= 0) return; const n = Math.max(2, Math.ceil(pts.length * clamp(p)));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; path(ctx, pts.slice(0, n), false); ctx.lineWidth = w; ctx.strokeStyle = 'rgba(245,245,235,.9)'; ctx.stroke(); ctx.restore();
}
function boardSketch(ctx, bx, by, t, pDraw) {   // chalk: an egg lying, an arrow, the egg standing
  const eg = (cx, cy, rx, ry, rot) => { const pts = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU; pts.push([cx + Math.cos(a) * rx * Math.cos(rot) - Math.sin(a) * ry * Math.sin(rot), cy + Math.cos(a) * rx * Math.sin(rot) + Math.sin(a) * ry * Math.cos(rot)]); } return pts; };
  chalk(ctx, eg(bx + 120, by + 250, 60, 44, 0), pDraw * 3);
  chalk(ctx, [[bx + 70, by + 300], [bx + 180, by + 300]], pDraw * 3 - .5);
  chalk(ctx, [[bx + 210, by + 240], [bx + 300, by + 200], [bx + 285, by + 185], [bx + 300, by + 200], [bx + 282, by + 215]], pDraw * 3 - 1);
  chalk(ctx, eg(bx + 400, by + 220, 60, 44, Math.PI / 2), pDraw * 3 - 1.4);
  chalk(ctx, [[bx + 350, by + 290], [bx + 450, by + 290]], pDraw * 3 - 1.8);
  // squiggle "working" lines along the top
  for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 24; i++) pts.push([bx + 50 + i * 18, by + 60 + k * 44 + Math.sin(i * 1.7 + k) * 8]); chalk(ctx, pts, pDraw * 3 - 1.2 - k * .4, 5); }
}

// ---------- shot 1 (L01): the cooked egg rises onto its end ----------
const RISE1 = [wt(1, 8) - .45, wt(1, 9) + .25];
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 900, 1.28 + lt * .035, dr[0], dr[1]);
  const tilt = ease(inv(RISE1[0], RISE1[1], t));
  kitchen(ctx, cam, t, {
    behind: ctx => drawStick(ctx, C(YOU, { x: 790, y: 1060, s: 500, lean: -.06, arms: { L: [.5, -.6], R: [.35, -.2] },
      face: { eyes: tilt > .5 ? 'wide' : 'normal', look: [-.8, .5], mouth: tilt > .5 ? 'o' : 'smile', browUp: tilt > .5 ? 1 : .2, blink: (lt > .9 && lt < 1) ? 1 : 0 } })),
    onTable: ctx => eggSide(ctx, 470, 935, { s: 1.15, tilt, psi: t * 15, arcs: 1, t }),
  });
  label(ctx, 'hard-boiled', 110, 330, ramp(t, Math.max(1.0, wt(1, 1)), .25));
} });

// ---------- shot 2 (L02): the raw egg, same flick, stays lying flat and wobbles ----------
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 880, 1.55 - lt * .04, dr[0], dr[1]);
  const t0 = wt(2, 0) + .15, u = Math.max(0, t - t0), w = 13 * Math.exp(-u * .35);
  const psi = u > 0 ? 13 * (1 - Math.exp(-u * .35)) / .35 : 0;
  const wob = u > 0 ? .12 * Math.sin(u * 7) * Math.exp(-u * .3) : 0;
  const hx = kf(t, [[S[1], 760], [t0 - .05, 600], [t0 + .25, 380], [t0 + .9, 260]]), hy = kf(t, [[S[1], 740], [t0 - .05, 890], [t0 + .3, 880], [t0 + .9, 500]]);
  kitchen(ctx, cam, t, {
    onTable: ctx => {
      eggSide(ctx, 500, 935, { s: 1.15, tilt: 0, psi, wob, arcs: clamp(w / 10) * .9, t });
      inkHand(ctx, hx, hy, .9, .9);
    },
  });
  label(ctx, 'raw', 110, 330, ramp(t, wt(2, 2), .25));
} });

// ---------- shot 3 (L03-L04): two eggs that look the same; a spin tells them apart, no cracking ----------
const EGG_C = 380, EGG_R = 700, EGG_Y = 945;
SHOTS.push({ start: S[2], end: S[3], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), l4 = wt(4, 0), z = t < l4 ? 1.22 + .05 * (t - S[2]) : 1.38 + .03 * (t - l4);
  const cam = t < l4 ? zoomAt(540, 900, z, dr[0], dr[1]) : zoomAt(560, 880, z, dr[0], dr[1]);
  const ts = wt(4, 3), u = Math.max(0, t - ts), on = t > ts ? 1 : 0;
  const tiltC = ease(inv(ts + .5, ts + 1.3, t));
  const sp = wt(4, 10), spoonIn = kf(t, [[sp - .3, 0], [sp + .15, 1, easeOut]]);
  kitchen(ctx, cam, t, {
    behind: ctx => drawStick(ctx, C(YOU, { x: 540, y: 1060, s: 500, arms: { L: [.5, -.5], R: [.5, -.5] },
      face: { eyes: 'normal', look: [t < l4 ? -.6 : .6, .6], mouth: 'smile', browUp: .4, headTilt: t < l4 ? -.08 : .08 } })),
    onTable: ctx => {
      eggSide(ctx, EGG_C, EGG_Y, { s: 1, tilt: tiltC, psi: u * 14, arcs: on, t });
      eggSide(ctx, EGG_R, EGG_Y, { s: 1, psi: u * 12, wob: on * .1 * Math.sin(u * 7), arcs: on * .8, t });
      if (t < l4) { const p = ramp(t, wt(3, 5), .3); text(ctx, '=', 540, 880, 120 * (.6 + .4 * backOut(p)), '#ffd23a', INK, 14, 'Poppins', 800); }
      if (spoonIn > 0) { spoon(ctx, EGG_R + 40, lerp(600, 800, spoonIn), .55, 1); redX(ctx, EGG_R + 20, 700, 70, ramp(t, wt(4, 13) - .1, .25)); }
    },
  });
  label(ctx, 'raw', 110, 330, ramp(t, wt(4, 8), .25));
} });

// ---------- shot 4 (L05-L06): the fingertip test; the cooked egg stays dead still ----------
function spinUntil(t, t0, tStop, w) { return w * (Math.min(t, tStop) - t0); }
SHOTS.push({ start: S[3], end: S[4], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), l6 = wt(6, 0);
  const cam = t < l6 ? zoomAt(540, 900, 1.45 + .03 * lt, dr[0], dr[1]) : zoomAt(EGG_C, 900, lerp(1.5, 1.9, ease(clamp((t - l6) / 1.2))), dr[0], dr[1]);
  const tStop = wt(5, 0) + .35, tUp = wt(5, 7);
  const press = kf(t, [[wt(5, 0) - .05, 0], [tStop, 1, easeOut], [tUp, 1], [tUp + .3, 0]]);
  const psiC = spinUntil(t, S[3], tStop, 13), psiR = spinUntil(t, S[3], tStop, 11);
  const spinning = t < tStop ? 1 : 0;
  kitchen(ctx, cam, t, {
    onTable: ctx => {
      const e1 = eggSide(ctx, EGG_C, EGG_Y, { s: 1, psi: psiC, arcs: spinning, t });
      const e2 = eggSide(ctx, EGG_R, EGG_Y, { s: 1, psi: psiR, arcs: spinning * .8, t });
      if (press > 0) { inkHand(ctx, EGG_C + 10, lerp(560, e1.top + 4, press), .85, .25); inkHand(ctx, EGG_R - 10, lerp(560, e2.top + 4, press), .85, -.25); }
      freezeLines(ctx, EGG_C, EGG_Y - 68, 120, ramp(t, wt(6, 3), .25));
    },
  });
  label(ctx, 'hard-boiled', 110, 330, ramp(t, wt(6, 1), .25));
} });

// ---------- shot 5 (L07): a moment later the raw egg starts turning again on its own ----------
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(lerp(EGG_C + 80, EGG_R, ease(clamp(lt / .9))), 860, 1.6 - .08 * lt, dr[0], dr[1]);
  const tr = wt(7, 6) - .1, u = Math.max(0, t - tr), w = 4 * (1 - Math.exp(-u * 3)) * Math.exp(-u * .25);
  const psiR = 11 * 0 + (u > 0 ? 4 * u - 4 * (1 - Math.exp(-u * 3)) / 3 : 0);
  kitchen(ctx, cam, t, {
    behind: ctx => drawStick(ctx, C(YOU, { x: 560, y: 1060, s: 500, arms: t > tr + .3 ? { L: [2.5, .3], R: [2.5, .3] } : { L: [.6, -.5], R: [.6, -.5] },
      face: { eyes: t > tr + .2 ? 'wide' : 'normal', look: [.7, .8], mouth: t > tr + .2 ? 'o' : 'flat', browUp: t > tr + .2 ? 1 : .3 } })),
    onTable: ctx => {
      eggSide(ctx, EGG_C, EGG_Y, { s: 1, psi: 0, arcs: 0, t });
      eggSide(ctx, EGG_R, EGG_Y, { s: 1, psi: 1.2 + psiR, arcs: clamp(w / 3) * .7, t });
      if (t > tr) burst(ctx, EGG_R + 150, EGG_Y - 200, 46 * backOut(clamp((t - tr) / .3)), 9, '#ffd23a', 4);
    },
  });
  label(ctx, 'raw', 110, 330, ramp(t, wt(7, 4), .25));
} });

// ---------- shot 6 (L08): 2002, two scientists in Cambridge; the cooked egg rises on their table ----------
function studyTable(ctx, x, y, w) {
  rrect(ctx, x - w / 2, y, w, 26, 6); fillStroke(ctx, '#b9824a', 7);
  for (const lx of [x - w / 2 + 20, x + w / 2 - 46]) { rrect(ctx, lx, y + 26, 26, 1010 - y - 26, 6); fillStroke(ctx, '#a8703c', 6); }
}
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 820, 1.04 + lt * .03, dr[0], dr[1]);
  const tRise = wt(8, 15) - .3, tilt = ease(inv(tRise, tRise + .6, t)), spin0 = wt(8, 2);
  const reach = kf(t, [[spin0 - .4, 0], [spin0, 1], [spin0 + .35, 0]]);
  study(ctx, cam, t, {
    board: (ctx, bx, by) => { boardSketch(ctx, bx, by, t, ramp(t, wt(8, 9), 2.2)); text(ctx, '2002', bx + 260, by + 340, 54, 'rgba(250,240,200,.95)', INK, 0, 'Poppins', 700); },
    front: ctx => {
      studyTable(ctx, 540, 830, 300);
      eggSide(ctx, 545, 832, { s: .62, tilt, psi: t > spin0 ? (t - spin0) * 15 : 0, arcs: t > spin0 ? 1 : 0, t });
      drawStick(ctx, C(MOFFATT, { x: 330, y: 1010, s: 560, arms: { L: [.3, -.1], R: reach > 0 ? { ik: [lerp(.3, .38, reach), lerp(-.5, -.32, reach)] } : [.4, -.3] },
        face: { eyes: 'normal', look: [.8, .4], mouth: tilt > .5 ? 'grin' : 'smile', browUp: tilt > .5 ? .8 : 0, blink: (lt > 1.6 && lt < 1.7) ? 1 : 0 } }));
      drawStick(ctx, C(SHIMO, { x: 770, y: 1010, s: 560, flip: -1, arms: { L: [.3, -.1], R: t > wt(8, 9) ? [2.3, .1] : [.4, -.2] },
        face: { eyes: 'normal', look: [.8, t > wt(8, 9) ? -.6 : .4], mouth: tilt > .5 ? 'grin' : 'smile', browUp: tilt > .5 ? .8 : 0 } }));
    },
  });
  label(ctx, 'Keith Moffatt', 110, 1340, ramp(t, wt(8, 3), .25));
  label(ctx, 'Yutaka Shimomura', 110, 1428, ramp(t, wt(8, 6), .25));
} });

// ---------- shot 7 (L09): six months of spare time: calendar pages tear off, egg cartons pile up ----------
function calendar(ctx, x, y, n, flip) {
  rrect(ctx, x - 130, y - 20, 260, 330, 12); fillStroke(ctx, '#ffffff', 7);
  rrect(ctx, x - 130, y - 20, 260, 70, [12, 12, 0, 0]); fillStroke(ctx, '#e0392f', 7);
  for (const rx of [-70, 70]) { circle(ctx, x + rx, y - 20, 12); fillStroke(ctx, '#c9d2d8', 5); }
  text(ctx, String(n), x, y + 170, 170, INK, INK, 0, 'Poppins', 800);
  if (flip > 0 && flip < 1) {  // the old page lifting away
    ctx.save(); ctx.translate(x, y + 50); ctx.rotate(-flip * 1.2); ctx.globalAlpha = 1 - flip;
    rrect(ctx, -130, 0, 260, 260, 8); fillStroke(ctx, '#fffaf0', 6); text(ctx, String(n - 1), 0, 120, 170, INK, INK, 0, 'Poppins', 800); ctx.restore();
  }
}
function carton(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -110, -60, 220, 60, 10); fillStroke(ctx, '#c9b48a', 6);
  for (let i = 0; i < 3; i++) { ellipse(ctx, -70 + i * 70, -62, 26, 20); fillStroke(ctx, '#fbf4e4', 5); }
  ctx.restore();
}
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), d = S[7] - S[6], e = ease(clamp(lt / d));
  const cam = zoomAt(560, lerp(420, 760, e), lerp(1.5, 1.06, e), dr[0], dr[1]);
  const t3 = wt(9, 3), step = .22, k = clamp(Math.floor((t - t3) / step) + 1, 0, 5), fl = t > t3 && k < 6 ? clamp(((t - t3) % step) / step) : 0;
  study(ctx, cam, t, { dusk: t > t3 + 1.2,
    board: (ctx, bx, by) => boardSketch(ctx, bx, by, t, 1),
    front: ctx => {
      calendar(ctx, 560, 250, 1 + k, k > 0 && k < 6 ? fl : 0);
      studyTable(ctx, 540, 830, 300);
      const piles = clamp(Math.floor((t - t3) / (step * 1.2)) + 1, 0, 5);
      for (let i = 0; i < piles; i++) carton(ctx, 470 + (i % 2) * 140, 830 - Math.floor(i / 2) * 62, .6);
      eggSide(ctx, 610, 832, { s: .55, tilt: 1, psi: t * 15, arcs: 1, t });
      drawStick(ctx, C(MOFFATT, { x: 290, y: 1010, s: 560, arms: { L: [.3, -.1], R: [.9, -1.6] }, headTilt: .06, face: { eyes: 'normal', look: [.8, .3], mouth: 'flat', browAng: .15 } }));
      drawStick(ctx, C(SHIMO, { x: 820, y: 1010, s: 560, flip: -1, arms: { L: [.3, -.1], R: [.9, -1.8] }, face: { eyes: 'normal', look: [.8, .3], mouth: 'flat' } }));
    },
  });
  label(ctx, '6 months of spare time', 110, 1340, ramp(t, wt(9, 3), .25));
} });

// ---------- shot 8 (L10-L11): friction between shell and table; the egg slips where it touches ----------
function frictionScene(ctx, cam, t, egg, extra) {
  study(ctx, cam, t, { board: (ctx, bx, by) => boardSketch(ctx, bx, by, t, 1),
    front: ctx => {
      ctx.save(); ctx.filter = 'none';
      ctx.fillStyle = '#a8703c'; ctx.fillRect(-300, 990, 1700, 1400);
      for (let x = -260; x < 1400; x += 380) { rrect(ctx, x, 1040, 340, 170, 12); fillStroke(ctx, '#b9824a', 6); rrect(ctx, x + 130, 1110, 80, 18, 9); fillStroke(ctx, '#e8c04a', 5); rrect(ctx, x, 1250, 340, 380, 12); fillStroke(ctx, '#b9824a', 6); }
      rrect(ctx, -200, 960, 1500, 40, 8); fillStroke(ctx, '#b9824a', 7);
      ctx.fillStyle = '#ecbf86'; ctx.fillRect(-200, 880, 1500, 82); line(ctx, -200, 880, 1300, 880, 6);
      ctx.strokeStyle = 'rgba(150,90,40,.25)'; ctx.lineWidth = 4; for (let y = 905; y < 960; y += 26) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(1300, y); ctx.stroke(); }
      ctx.restore();
      if (extra) extra(ctx, 'under');
      const e = eggSide(ctx, egg.x, 925, { s: egg.s, tilt: egg.tilt || 0, psi: egg.psi, arcs: egg.arcs, t, wob: egg.wob || 0 });
      if (extra) extra(ctx, 'over', e);
    } });
}
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), l11 = wt(11, 0);
  const cam = t < l11 ? zoomAt(540, 820, 1.18 + .04 * lt, dr[0], dr[1]) : zoomAt(560, 900, lerp(1.3, 2.1, ease(clamp((t - l11) / .8))), dr[0], dr[1]);
  const tf = wt(10, 3), ts = wt(11, 5), slip = t > ts ? Math.sin((t - ts) * 9) * 14 * Math.exp(-(t - ts) * .6) : 0;
  frictionScene(ctx, cam, t, { x: 560 + slip, s: 1.5, psi: t * 14, arcs: 1 }, (ctx, layer, e) => {
    if (layer === 'under') {
      const g = ramp(t, tf, .3); if (g > 0) { const r = 60 + 14 * Math.sin(t * 12); const gr = ctx.createRadialGradient(560 + slip, 925, 4, 560 + slip, 925, r * 1.6); gr.addColorStop(0, `rgba(255,90,40,${.85 * g})`); gr.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = gr; ctx.fillRect(560 + slip - 120, 925 - 120, 240, 240); }
      if (t > ts) { ctx.save(); ctx.globalAlpha = ramp(t, ts, .3); for (let i = 0; i < 4; i++) line(ctx, 460 + i * 60, 940 + (i % 2) * 8, 500 + i * 60, 938 + (i % 2) * 8, 6, 'rgba(120,70,30,.6)'); ctx.restore(); }
    } else {
      const a = ramp(t, tf, .3);
      if (a > 0) for (const sx of [-1, 1]) { ctx.save(); ctx.globalAlpha = a; const x0 = 560 + slip + sx * 40; line(ctx, x0, 950, x0 + sx * 70, 950, 16, INK); line(ctx, x0, 950, x0 + sx * 70, 950, 9, '#ff5a3c'); path(ctx, [[x0 + sx * 95, 950], [x0 + sx * 66, 932], [x0 + sx * 66, 968]]); fillStroke(ctx, '#ff5a3c', 5); ctx.restore(); }
      if (t > ts) { puff(ctx, 470 + slip, 925, 26, t, '#f3efe6', 3, ramp(t, ts, .2) * (1 - ramp(t, ts + .8, .5))); puff(ctx, 650 + slip, 925, 22, t, '#f3efe6', 7, ramp(t, ts + .1, .2) * (1 - ramp(t, ts + .9, .5))); }
    }
  });
  label(ctx, 'friction', 110, 330, ramp(t, tf, .25));
} });

// ---------- shot 9 (L12): the rub tips it; part of its spin goes into lifting it up ----------
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), d = S[9] - S[8], cam = zoomAt(560, 860, lerp(1.6, 1.3, ease(clamp(lt / d))), dr[0], dr[1]);
  const tilt = ease(inv(wt(12, 2), wt(12, 11) + .2, t)), lift = ramp(t, wt(12, 9), .35);
  frictionScene(ctx, cam, t, { x: 560, s: 1.5, tilt, psi: t * 14 * (1 - .25 * tilt), arcs: 1 - .3 * tilt }, (ctx, layer, e) => {
    if (layer !== 'over') return;
    // spin -> up: a curved arrow at the left turning into a straight arrow beside the egg
    const p = ramp(t, wt(12, 8) - .2, .4);
    arcArrow(ctx, 330, 700, 70, 1, -2.6, .3, p, '#ffffff', 14);
    if (lift > 0) { ctx.save(); ctx.globalAlpha = lift; const y0 = 860, y1 = lerp(860, 560, easeOut(lift)); line(ctx, 800, y0, 800, y1, 30, INK); line(ctx, 800, y0, 800, y1, 16, '#ffd23a'); path(ctx, [[800, y1 - 40], [770, y1 + 6], [830, y1 + 6]]); fillStroke(ctx, '#ffd23a', 6); ctx.restore(); }
  });
} });

// ---------- shots 10-13 (L13-L16): the raw egg from above, cut open on a plate ----------
// Shell and liquid angles are integrated once: the shell spins up and the liquid lags (L13); the shell is held still
// while the liquid keeps swirling (L14); let go, the swirl turns the shell again (L15); the liquid drags (L16).
const TOPT = { t0: S[9], spin: wt(13, 0) + .1, stop: wt(14, 2) + .1, rel: wt(15, 0) + .1 };
const TOPSIM = (() => {
  const dt = 1 / 120, n = Math.ceil((END - TOPT.t0) / dt) + 2, PS = [], PL = [], WS = [], WL = [];
  let ps = 0, pl = 0, ws = 0, wl = 0;
  for (let i = 0; i < n; i++) {
    const t = TOPT.t0 + i * dt; PS.push(ps); PL.push(pl); WS.push(ws); WL.push(wl);
    if (t < TOPT.spin) { ws = 0; wl = 0; }
    else if (t < TOPT.stop) { const target = 5.2 - 1.2 * clamp((t - TOPT.spin) / 7); ws += (target - ws) * Math.min(1, dt * 6); wl += (ws - wl) * dt * .32; }
    else if (t < TOPT.rel) { ws = 0; wl -= wl * dt * .12; }
    else { const k = 1.1; const dw = (wl - ws) * dt * k; ws += dw; wl -= dw * .7; }
    ps += ws * dt; pl += wl * dt;
  }
  return t => { const i = clamp(Math.round((t - TOPT.t0) / dt), 0, n - 1); return { ps: PS[i], pl: PL[i], ws: WS[i], wl: WL[i] }; };
})();
function plateTable(ctx, cam, t) {
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#ecbf86'; ctx.fillRect(-900, -900, 2900, 3800);
  ctx.strokeStyle = 'rgba(150,90,40,.28)'; ctx.lineWidth = 5; for (let y = -900; y < 2900; y += 120) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(2000, y + 20); ctx.stroke(); }
  // napkin, mug, salt shaker, sunbeams
  ctx.save(); ctx.translate(140, 1420); ctx.rotate(-.2); rrect(ctx, -170, -170, 340, 340, 16); fillStroke(ctx, '#7fc8ff', 7);
  ctx.save(); rrect(ctx, -170, -170, 340, 340, 16); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = -4; i < 5; i++) { ctx.fillRect(i * 80 - 20, -200, 30, 400); ctx.fillRect(-200, i * 80 - 20, 400, 30); } ctx.restore(); ctx.restore();
  circle(ctx, 930, 1400, 110); fillStroke(ctx, '#e0574a', 8); circle(ctx, 930, 1400, 82); fillStroke(ctx, '#6b3a1f', 6); ellipse(ctx, 905, 1375, 30, 14, -.5); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
  rrect(ctx, 1040, 1370, 40, 60, 14); fillStroke(ctx, '#e0574a', 7);
  circle(ctx, 120, 290, 56); fillStroke(ctx, '#f6f1e8', 7); for (let i = 0; i < 5; i++) { circle(ctx, 100 + (i % 3) * 20, 275 + Math.floor(i / 3) * 26, 5); ctx.fillStyle = '#9aa3ad'; ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,190,.12)';
  for (const x of [-200, 250, 700]) { ctx.beginPath(); ctx.moveTo(x, -900); ctx.lineTo(x + 220, -900); ctx.lineTo(x + 700, 2900); ctx.lineTo(x + 480, 2900); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
const PL8 = { x: 540, y: 640, A: 270, B: 196 };
function topEgg(ctx, t, o = {}) {
  const { x, y, A, B } = PL8, st = TOPSIM(t);
  // plate
  circle(ctx, x + 10, y + 14, 380); ctx.fillStyle = 'rgba(60,30,10,.18)'; ctx.fill();
  circle(ctx, x, y, 380); fillStroke(ctx, '#ffffff', 8); circle(ctx, x, y, 330); ctx.lineWidth = 10; ctx.strokeStyle = '#7fb4ea'; ctx.stroke();
  // shell (rotates with ps)
  ctx.save(); ctx.translate(x, y); ctx.rotate(st.ps);
  ellipse(ctx, 6, 10, A, B); ctx.fillStyle = 'rgba(60,30,10,.2)'; ctx.fill();
  eggPath(ctx, A, B, .06); fillStroke(ctx, '#f1dcb4', 9);
  eggPath(ctx, A - 26, B - 26, .06); fillStroke(ctx, '#fffbea', 5);
  ctx.fillStyle = '#b07a4a'; for (const [u, v] of [[.95, .1], [.3, .97], [-.6, .82], [-.97, -.1], [-.2, -.97], [.65, -.78]]) { circle(ctx, u * (A - 13), v * (B - 13), 7); ctx.fill(); }
  ctx.restore();
  // liquid: white swirl arrows and the yolk turn with pl
  const wa = o.swirl == null ? 1 : o.swirl;
  for (let k = 0; k < 3; k++) { const a0 = st.pl + k * TAU / 3; arcArrow(ctx, x, y, 128, 1, a0, a0 + 1.1, wa, '#8fd8ff', 12); }
  circle(ctx, x, y, 78); fillStroke(ctx, '#f7b52c', 7);
  circle(ctx, x + Math.cos(st.pl - 2.2) * 36, y + Math.sin(st.pl - 2.2) * 36, 15); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
  circle(ctx, x + Math.cos(st.pl + .9) * 44, y + Math.sin(st.pl + .9) * 44, 8); ctx.fillStyle = 'rgba(200,120,10,.6)'; ctx.fill();
  // the shell's own spin: a white arrow just outside it, as strong as the shell's speed
  const sa = clamp(st.ws / 3) * (o.shellArrow == null ? 1 : o.shellArrow);
  if (sa > .02) { const a0 = st.ps * 1 - .4; arcArrow(ctx, x, y, A + 60, B / A + .08, a0, a0 + 1.5, sa, '#ffffff', 16); arcArrow(ctx, x, y, A + 60, B / A + .08, a0 + Math.PI, a0 + Math.PI + 1.5, sa, '#ffffff', 16); }
  return st;
}
function spinMeter(ctx, x, y, val, a) {   // screen-space bar with a spin icon: how much spin is left
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a);
  rrect(ctx, x, y - 40, 420, 80, 40); fillStroke(ctx, 'rgba(34,28,34,.88)', 5, '#fff');
  arcArrow(ctx, x + 44, y, 20, 1, -2.4, 2.2, 1, '#ffffff', 7);
  rrect(ctx, x + 90, y - 18, 300, 36, 18); fillStroke(ctx, '#3d4349', 4, '#fff');
  if (val > .01) { rrect(ctx, x + 94, y - 14, 292 * clamp(val), 28, 14); ctx.fillStyle = val > .5 ? '#3fa35b' : val > .25 ? '#f2b52a' : '#e0392f'; ctx.fill(); }
  ctx.restore();
}
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, lerp(1.25, 1.05, ease(clamp(lt / 2))), dr[0], dr[1]);
  plateTable(ctx, cam, t); topEgg(ctx, t, { swirl: ramp(t, wt(13, 10), .4) });
  label(ctx, 'runny inside', 110, 1330, ramp(t, wt(13, 5), .25));
  label(ctx, 'shell', 640, 1330, ramp(t, wt(13, 14), .25));
} });
SHOTS.push({ start: S[10], end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, lerp(1.12, 1.22, lt / 3), dr[0], dr[1]);
  plateTable(ctx, cam, t); const st = topEgg(ctx, t, { shellArrow: 1 });
  const press = kf(t, [[TOPT.stop - .35, 0], [TOPT.stop, 1, easeOut]]);
  if (press > 0) { const hx = PL8.x + (PL8.B - 12) * Math.sin(st.ps), hy = PL8.y - (PL8.B - 12) * Math.cos(st.ps); inkHand(ctx, lerp(hx + 200, hx, press), lerp(hy - 300, hy, press), .9, -.6); }
  freezeLines(ctx, PL8.x, PL8.y - PL8.B - 20, 330, ramp(t, TOPT.stop + .1, .2) * .9);
} });
SHOTS.push({ start: S[11], end: S[12], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, lerp(1.22, 1.32, lt / 3), dr[0], dr[1]);
  plateTable(ctx, cam, t); const st = topEgg(ctx, t);
  const up = ramp(t, TOPT.rel - .15, .45);
  if (up < 1) { const hx = PL8.x + (PL8.B - 12) * Math.sin(st.ps), hy = PL8.y - (PL8.B - 12) * Math.cos(st.ps); inkHand(ctx, lerp(hx, hx + 260, up), lerp(hy, hy - 380, up), .9, -.6); }
  // pushes: short arrows from the swirl out to the shell
  const pa = ramp(t, wt(15, 2), .3);
  if (pa > 0) for (let k = 0; k < 4; k++) { const a = st.pl + k * TAU / 4 + .6, r0 = 150, r1 = 205, ax = Math.cos(a), ay = Math.sin(a) * .8;
    ctx.save(); ctx.globalAlpha = pa; line(ctx, PL8.x + ax * r0, PL8.y + ay * r0, PL8.x + ax * r1, PL8.y + ay * r1, 16, INK); line(ctx, PL8.x + ax * r0, PL8.y + ay * r0, PL8.x + ax * r1, PL8.y + ay * r1, 8, '#ffd23a'); ctx.restore(); }
} });

SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(600, 600, lerp(1.2, 1.3, ease(clamp(lt / 3))), dr[0], dr[1]);
  plateTable(ctx, cam, t); topEgg(ctx, t);
  // drag: red rub marks along the inside of the shell where the liquid slides past
  const da = ramp(t, wt(16, 7), .3), st = TOPSIM(t);
  if (da > 0) { ctx.save(); ctx.globalAlpha = da; for (let k = 0; k < 7; k++) { const a = st.ps + k * TAU / 7 + .3, rx = (PL8.A - 34) * Math.cos(a), ry = (PL8.B - 34) * Math.sin(a), ca = Math.cos(st.ps), sa = Math.sin(st.ps);
    const px = PL8.x + rx * ca - ry * sa, py = PL8.y + rx * sa + ry * ca; for (let j = -1; j <= 1; j++) line(ctx, px + j * 8 - 10, py - 10 + j * 4, px + j * 8 + 10, py + 10 + j * 4, 5, '#e0392f'); } ctx.restore(); }
  spinMeter(ctx, 330, 1350, kf(t, [[wt(16, 12), 1], [wt(16, 15) + .3, .45]]), ramp(t, S[12] + .05, .25));
} });
// ---------- shot 14 (L17): the kitchen: the cooked egg spins on its end, the raw egg runs out of spin and lies still ----------
SHOTS.push({ start: S[13], end: S[14], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), d = S[14] - S[13], cam = zoomAt(lerp(560, 640, ease(clamp(lt / d))), 880, lerp(1.25, 1.45, ease(clamp(lt / d))), dr[0], dr[1]);
  const t0 = S[13], u = t - t0, k = .9, w0 = 9, wR = w0 * Math.exp(-u * k), psiR = w0 * (1 - Math.exp(-u * k)) / k;
  const settle = ramp(t, wt(17, 10), .4);
  kitchen(ctx, cam, t, {
    behind: ctx => drawStick(ctx, C(YOU, { x: 560, y: 1060, s: 500, arms: { L: [.3, -.1], R: [.3, -.1] }, face: { eyes: 'normal', look: [settle > 0 ? .7 : -.6, .7], mouth: 'smile', browUp: .3 } })),
    onTable: ctx => {
      eggSide(ctx, EGG_C, EGG_Y, { s: 1, tilt: 1, psi: t * 15, arcs: 1, t });
      eggSide(ctx, EGG_R, EGG_Y, { s: 1, psi: psiR + 1, wob: .1 * Math.sin(u * 6) * (1 - settle) * (1 - clamp(u / d)) + .0, arcs: clamp(wR / 6) * (1 - settle), t });
    },
  });
  spinMeter(ctx, 330, 1350, lerp(.45, .04, ease(inv(wt(17, 4), wt(17, 8) + .3, t))), 1);
  label(ctx, 'raw', 110, 330, ramp(t, wt(17, 2), .25));
} });

// ---------- sound ----------
sfx('boing_soft', wt(1, 8), .3);            // the cooked egg stands up
sfx('soft_pop', wt(2, 0) + .15, .25);       // the flick
sfx('ui_pop', wt(3, 6), .2);                // "=" between the eggs
sfx('tap_wall_soft', wt(5, 0) + .3, .3);    // fingertips land on the eggs
sfx('sparkle_soft', wt(7, 6), .3);          // the raw egg turns again
sfx('pen_scratch_soft', wt(8, 6), .25);     // chalk on the board
sfx('page_flip', wt(9, 3), .3);             // calendar pages
sfx('squish_soft', wt(11, 5), .25);         // the slip
sfx('rise_tone', wt(12, 9), .25);          // lifting it up
sfx('tap_wall_soft', TOPT.stop, .3);        // the finger stops the shell
sfx('soft_thud', wt(17, 10), .3);           // the raw egg settles flat
bed('near_silent_room_air', S[0], S[5], .12);
bed('room_tone_paper', S[5], S[9], .12);
bed('near_silent_room_air', S[9], END, .12);
