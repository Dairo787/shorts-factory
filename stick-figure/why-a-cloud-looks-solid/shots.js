// ---------- Why a cloud looks solid enough to grab (StickFolkFacts, everyday) ----------
// 15 narration lines in 15 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Cast (2 faces in the whole video): HIKER (green hiking cap, orange top, backpack) and SCI (scientist, hard hat,
// white coat). The plane's crew is never shown. Labels match the claim ledger (C05, C07, C08, C11).
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];

// ---------- costumes and props drawn for this video ----------
HATS.hikecap = (ctx, hx, hy, hr, lw) => {   // green hiking cap with a peak
  const base = hy - hr * .5;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, base + .01); ctx.quadraticCurveTo(hx - hr * .95, hy - hr * 1.32, hx, hy - hr * 1.3);
  ctx.quadraticCurveTo(hx + hr * .95, hy - hr * 1.32, hx + hr * 1.02, base + .01); ctx.quadraticCurveTo(hx, base + .04, hx - hr * 1.02, base + .01); ctx.closePath();
  fillStroke(ctx, '#3fa35b', lw);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(10,50,20,.22)'; ctx.fillRect(hx + hr * .3, hy - hr * 2, hr, hr * 2); ctx.restore();
  ctx.beginPath(); ctx.moveTo(hx + hr * .5, base + .005); ctx.quadraticCurveTo(hx + hr * 1.5, base - .01, hx + hr * 1.75, base + .045); ctx.quadraticCurveTo(hx + hr * 1.2, base + .05, hx + hr * .5, base + .03); ctx.closePath();
  fillStroke(ctx, '#2f8a4a', lw);
  circle(ctx, hx, hy - hr * 1.3, .018); fillStroke(ctx, '#2f8a4a', lw * .7);
};
HATS.hardhat = (ctx, hx, hy, hr, lw) => {   // yellow safety helmet (scientist at the plane)
  const rimY = hy - hr * .5;
  const dome = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.05, rimY); ctx.quadraticCurveTo(hx - hr * 1.0, hy - hr * 1.4, hx, hy - hr * 1.38); ctx.quadraticCurveTo(hx + hr * 1.0, hy - hr * 1.4, hx + hr * 1.05, rimY); ctx.closePath(); };
  dome(); fillStroke(ctx, '#f2c230', lw);
  ctx.save(); dome(); ctx.clip(); ctx.fillStyle = 'rgba(120,70,0,.2)'; ctx.fillRect(hx + hr * .35, hy - hr * 2, hr, hr * 2); ctx.restore();
  rrect(ctx, hx - .02, hy - hr * 1.38, .04, hr * .9, .01); ctx.fillStyle = '#e0a91f'; ctx.fill();
  rrect(ctx, hx - hr * 1.3, rimY - .012, hr * 2.6, .03, .015); fillStroke(ctx, '#f2c230', lw);
};
const hikerTop = (ctx, { tw, tTop }) => {   // backpack straps
  ctx.fillStyle = '#7b5132'; ctx.fillRect(-.085, tTop, .028, .36); ctx.fillRect(.057, tTop, .028, .36);
  ctx.fillStyle = '#5c3a20'; ctx.fillRect(-tw, -.4, tw * 2, .024);
};
const labTop = (ctx, { tw, tTop }) => {
  ctx.fillStyle = '#9fd0ff'; path(ctx, [[-.04, tTop], [.04, tTop], [0, tTop + .12]]); ctx.fill();
  line(ctx, 0, tTop + .12, 0, -.28, .006, '#c9d2d8');
  rrect(ctx, -.09, tTop + .1, .05, .04, .006); fillStroke(ctx, '#eef3f5', .005); line(ctx, -.075, tTop + .095, -.072, tTop + .125, .008, '#2f63c9');
};
// the backpack, drawn behind the hiker (call before drawStick); x,y = feet, s = size, flip = facing
function backpack(ctx, x, y, s, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  rrect(ctx, -.2, -.62, .12, .3, .04); fillStroke(ctx, '#e07a2a', .017);
  rrect(ctx, -.21, -.47, .1, .08, .02); fillStroke(ctx, '#c45f18', .012);
  ctx.restore();
}
const HIKER = { cols: ['#f07a2a', '#f07a2a'], hat: 'hikecap', belt: false, outfit: hikerTop };
const SCI = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'hardhat', belt: false, vest: '#dfe6ea', outfit: labTop };

// ---------- the puffy cloud ----------
// a big cumulus: flat grey-blue base, round white tops, shaded underside. (x, y) = centre of the base, s = scale (1 = 600 px wide)
const CUMULUS = [[-.4, -.12, .2], [-.18, -.26, .26], [.1, -.3, .28], [.34, -.16, .2], [-.02, -.1, .24], [.44, -.05, .12], [-.5, -.04, .12], [.22, -.44, .16], [-.08, -.46, .15]];
function cumulusPath(ctx, x, y, s, wob = 0, t = 0) {
  ctx.beginPath();
  CUMULUS.forEach(([bx, by, br], i) => { const r = br * 600 * s * (1 + wob * .03 * Math.sin(t * 1.3 + i)); const cx = x + bx * 600 * s, cy = y + by * 600 * s; ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, TAU); });
  ctx.rect(x - .55 * 600 * s, y - .1 * 600 * s, 1.1 * 600 * s, .1 * 600 * s);
}
function bigCloud(ctx, x, y, s, o = {}) {
  const t = o.t || 0, a = o.alpha == null ? 1 : o.alpha;
  ctx.save(); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.rect(x - 2000, y - 3000, 4000, 3000); ctx.clip();   // flat base
  // soft shadow on the sky
  cumulusPath(ctx, x + 14 * s, y + 18 * s, s, 1, t); ctx.fillStyle = 'rgba(40,90,150,.18)'; ctx.fill();
  cumulusPath(ctx, x, y, s, 1, t); ctx.lineWidth = Math.max(5, 12 * s); ctx.strokeStyle = 'rgba(60,100,150,.75)'; ctx.lineJoin = 'round'; ctx.stroke();
  line(ctx, x - 340 * s, y - 2, x + 340 * s, y - 2, Math.max(5, 12 * s), 'rgba(60,100,150,.75)');
  cumulusPath(ctx, x, y, s, 1, t); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.save(); cumulusPath(ctx, x, y, s, 1, t); ctx.clip();
  const g = ctx.createLinearGradient(0, y - 300 * s, 0, y); g.addColorStop(0, 'rgba(200,220,240,0)'); g.addColorStop(.7, 'rgba(190,210,235,.55)'); g.addColorStop(1, 'rgba(150,175,210,.95)');
  ctx.fillStyle = g; ctx.fillRect(x - 400 * s, y - 320 * s, 800 * s, 330 * s);
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  for (const [bx, by, br] of CUMULUS) { ellipse(ctx, x + (bx - br * .3) * 600 * s, y + (by - br * .35) * 600 * s, br * 260 * s, br * 160 * s, -.4); ctx.fill(); }
  if (o.dots) {   // droplets showing through (reveal)
    const R = rng(11); ctx.globalAlpha = a * o.dots;
    for (let i = 0; i < 260; i++) { const px = x + (R() - .5) * 700 * s, py = y - R() * 340 * s; circle(ctx, px, py, 5 * s + R() * 3 * s); ctx.fillStyle = '#7cc4f0'; ctx.fill(); }
  }
  ctx.restore();
  if (o.edge) {   // the sharp edge, traced in yellow
    ctx.save(); ctx.globalAlpha = a * o.edge; cumulusPath(ctx, x, y, s, 1, t); ctx.lineWidth = Math.max(6, 14 * s); ctx.strokeStyle = '#ffd23a'; ctx.setLineDash([40 * s, 26 * s]); ctx.lineDashOffset = -t * 120; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
// sky + rolling hills + hilltop (the hiker's hill), drawn in world space; horizon hz
function hillWorld(ctx, cam, t, o = {}) {
  const hz = o.hz || 900;
  applyCam(ctx, cam, .05); drawSky(ctx, '#2f9be8', '#cdeefb', -600, hz + 200);
  applyCam(ctx, cam, .08); drawSun(ctx, o.sunX || 860, o.sunY || 260, 70, t, .8);
  applyCam(ctx, cam, .15);
  drawCloud(ctx, 120 + t * 5, 300, 70, 3, .9); drawCloud(ctx, 980 - t * 4, 520, 55, 6, .85);
  applyCam(ctx, cam, .35);   // far hills
  ctx.fillStyle = '#7fbf7a'; ctx.beginPath(); ctx.moveTo(-900, hz + 60);
  for (let x = -900; x <= 2000; x += 30) ctx.lineTo(x, hz - 40 - 50 * Math.sin(x * .006 + 1) - 20 * Math.sin(x * .017)); ctx.lineTo(2000, hz + 400); ctx.lineTo(-900, hz + 400); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.stroke();
  applyCam(ctx, cam, .6);    // middle hills with trees
  ctx.fillStyle = '#5fae55'; ctx.beginPath(); ctx.moveTo(-900, hz + 120);
  for (let x = -900; x <= 2000; x += 30) ctx.lineTo(x, hz + 40 - 40 * Math.sin(x * .004 + 2.5)); ctx.lineTo(2000, hz + 600); ctx.lineTo(-900, hz + 600); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.45)'; ctx.stroke();
  for (const [x, sd] of [[-120, 1], [90, 2], [760, 3], [980, 4], [1160, 5]]) treeTop(ctx, x, hz + 40 - 40 * Math.sin(x * .004 + 2.5) + 10, 34, sd, .6);
  applyCam(ctx, cam, 1);
  if (o.cloud) o.cloud(ctx);
  // the near hilltop
  ctx.fillStyle = '#86c95f'; ctx.beginPath(); ctx.moveTo(-900, 2600); ctx.lineTo(-900, 1500);
  ctx.quadraticCurveTo(100, 1200, 540, 1180); ctx.quadraticCurveTo(980, 1200, 2000, 1500); ctx.lineTo(2000, 2600); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.1)'; for (let y = 1250; y < 2600; y += 120) ctx.fillRect(-900, y, 2900, 50); ctx.restore();
  grassTufts(ctx, 0, 1220, 1500, 1, 7, 18);
  foreground(ctx, 0, 1500, 1, 19);
}
// a single water droplet (blue ball with highlight)
function drop(ctx, x, y, r, a = 1, col = '#5fb8ee') {
  if (a <= 0 || r <= .3) return; ctx.save(); ctx.globalAlpha = clamp(a);
  circle(ctx, x, y, r); fillStroke(ctx, col, Math.max(2, r * .16));
  ellipse(ctx, x - r * .32, y - r * .34, r * .3, r * .2, -.5); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
  ctx.restore();
}
// round magnifier lens: draws inner(ctx) clipped to the lens
function magnifier(ctx, x, y, r, a, inner, handleAng = .8) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)); ctx.scale(k, k); ctx.translate(-x, -y);
  const hx = x + Math.cos(handleAng) * r, hy = y + Math.sin(handleAng) * r;
  line(ctx, hx, hy, hx + Math.cos(handleAng) * r * .7, hy + Math.sin(handleAng) * r * .7, r * .22, INK);
  line(ctx, hx, hy, hx + Math.cos(handleAng) * r * .7, hy + Math.sin(handleAng) * r * .7, r * .14, '#9a5a2a');
  circle(ctx, x, y, r); ctx.fillStyle = '#eaf6ff'; ctx.fill();
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); inner(ctx); ctx.restore();
  circle(ctx, x, y, r); ctx.lineWidth = r * .12; ctx.strokeStyle = '#3d4349'; ctx.stroke();
  circle(ctx, x, y, r * .94); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ellipse(ctx, x - r * .45, y - r * .5, r * .22, r * .1, -.7); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
  ctx.restore();
}
// research plane, side view, facing right; (x, y) = fuselage centre; camera tube under the wing; s = scale (1 = 900 px long)
function plane(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.tilt || 0);
  // far wing
  path(ctx, [[-40, -40], [60, -40], [-10, -150], [-70, -150]]); fillStroke(ctx, '#b8c2cc', 7);
  // tail
  path(ctx, [[-430, -10], [-380, -10], [-330, -40], [-440, -190], [-480, -190]]); fillStroke(ctx, '#d9443a', 7);
  // fuselage
  ctx.beginPath(); ctx.moveTo(-460, -30); ctx.quadraticCurveTo(-470, 40, -400, 50); ctx.lineTo(330, 55); ctx.quadraticCurveTo(450, 50, 460, 0); ctx.quadraticCurveTo(440, -60, 330, -62); ctx.lineTo(-300, -62); ctx.quadraticCurveTo(-400, -60, -460, -30); ctx.closePath();
  fillStroke(ctx, '#f1efe8', 8);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#d9443a'; ctx.fillRect(-500, 8, 1000, 16); ctx.fillStyle = 'rgba(40,40,70,.12)'; ctx.fillRect(-500, 25, 1000, 40); ctx.restore();
  for (let i = 0; i < 8; i++) { circle(ctx, -230 + i * 62, -22, 13); fillStroke(ctx, '#7fd0ff', 4); }
  ctx.beginPath(); ctx.moveTo(360, -50); ctx.quadraticCurveTo(420, -46, 440, -14); ctx.lineTo(380, -14); ctx.closePath(); fillStroke(ctx, '#7fd0ff', 5);
  // near wing with engines
  path(ctx, [[-60, 10], [90, 10], [20, 150], [-50, 150]]); fillStroke(ctx, '#c9d2d8', 7);
  for (const ex of [-10]) {
    rrect(ctx, ex - 70, 30, 120, 44, 20); fillStroke(ctx, '#9aa3ad', 6);
    const sp = t * 40; for (let k = 0; k < 2; k++) { const a = sp + k * Math.PI; line(ctx, ex + 55, 52, ex + 55 + Math.cos(a) * 6, 52 + Math.sin(a) * 60, 9, INK); }
  }
  // camera tube (HOLODEC) under the wing
  if (o.cam !== false) { rrect(ctx, -10, 118, 150, 30, 14); fillStroke(ctx, '#3d4349', 6); circle(ctx, 140, 133, 11); fillStroke(ctx, '#7fd0ff', 4); if (o.flash) { ctx.save(); ctx.globalAlpha = clamp(o.flash); circle(ctx, 150, 133, 40 * o.flash + 10); ctx.fillStyle = '#ff4fd0'; ctx.fill(); ctx.restore(); } }
  ctx.restore();
}

// ---------- more helpers ----------
function hiker(ctx, x, y, s, o = {}) {
  backpack(ctx, x, y, s, o.flip || 1);
  drawStick(ctx, C(HIKER, Object.assign({ x, y, s }, o)));
}
// a field of drifting droplets in a box; keep(i) decides visibility (0..1) per droplet
function dropField(ctx, x0, y0, x1, y1, n, seed, t, r0, r1, keep) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = lerp(x0, x1, R()), by = lerp(y0, y1, R()), r = lerp(r0, r1, R()), ph = R() * TAU;
    const x = bx + Math.sin(t * .7 + ph) * r * .8, y = by + Math.cos(t * .5 + ph) * r * .6;
    const a = keep ? keep(i, x, y) : 1;
    if (a > 0) drop(ctx, x, y, r * (a < 1 ? .4 + .6 * a : 1), a);
  }
}
function popQ(ctx, x, y, a, sc = 1) {   // big question mark that pops in
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(clamp(a)) * sc; ctx.scale(k, k);
  text(ctx, '?', 0, 0, 170, '#ffd23a', INK, 18, 'Poppins', 800); ctx.restore();
}
function arrowDown(ctx, x, y0, y1, a, col = '#ffd23a') {
  if (a <= 0) return; const y = lerp(y0, y1, easeOut(clamp(a)));
  ctx.save(); ctx.globalAlpha = clamp(a * 2);
  line(ctx, x, y0, x, y - 30, 30, INK); line(ctx, x, y0, x, y - 30, 18, col);
  path(ctx, [[x - 44, y - 50], [x + 44, y - 50], [x, y + 10]]); fillStroke(ctx, col, 7);
  ctx.restore();
}
// fog: soft white bank of puffs between y0 and y1 (world space)
function fogBank(ctx, x0, x1, y0, y1, a, t, seed = 21) {
  if (a <= 0) return; const R = rng(seed); ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 26; i++) { const x = lerp(x0, x1, R()) + Math.sin(t * .4 + i) * 20, y = lerp(y0, y1, R()), r = 70 + R() * 70; ellipse(ctx, x, y, r * 1.6, r * .7); ctx.fillStyle = 'rgba(248,252,255,.55)'; ctx.fill(); }
  ctx.restore();
}
// the cloud edge seen close: white haze on the left, blue sky on the right, droplets inside; ex(y) = edge x
const EDGE_X = y => 610 + 34 * Math.sin(y * .009) + 18 * Math.sin(y * .023 + 1);
function edgeScene(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .2); drawSky(ctx, '#3aa3ec', '#bfe7fb', -300, 2200);
  applyCam(ctx, cam, .3); drawSun(ctx, 930, 300, 60, t, .7);
  applyCam(ctx, cam, 1);
  // cloud body with a soft shaded fill (left of the edge)
  ctx.beginPath(); ctx.moveTo(-900, -400); for (let y = -400; y <= 2400; y += 20) ctx.lineTo(EDGE_X(y) + (o.fuzz ? o.fuzz(y) : 0), y); ctx.lineTo(-900, 2400); ctx.closePath();
  const g = ctx.createLinearGradient(-200, 0, 700, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(232,244,255,.8)'); ctx.fillStyle = g; ctx.fill();
  // droplets: inside the cloud (seeded); those near the edge may vanish (o.vanish 0..1)
  const R = rng(5);
  for (let i = 0; i < 340; i++) {
    const by = lerp(-300, 2300, R()), bx = lerp(-500, EDGE_X(by) - 18, Math.sqrt(R())), r = 16 + R() * 6, ph = R() * TAU, doomed = R() < .45 && bx > EDGE_X(by) - 420, delay = R();
    const x = bx + Math.sin(t * .6 + ph) * 6, y = by + Math.cos(t * .5 + ph) * 5;
    let a = 1, sc = o.shrink ? 1 - .45 * o.shrink : 1;
    if (o.vanish != null && doomed) { const p = clamp(o.vanish * 1.6 - delay * .6); a = 1 - p; if (p > 0 && p < .5) burst(ctx, x, y, r * (1.4 + p * 2), 9, 'rgba(255,255,255,.9)', i, .5); }
    if (o.mark && !doomed && bx > EDGE_X(by) - 420) { ctx.save(); ctx.globalAlpha = o.mark; circle(ctx, x, y, r + 9); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
    if (a > 0) drop(ctx, x, y, r * sc, a);
  }
  // dry air: pale wisps drifting in from the right
  if (o.dry) {
    ctx.save(); ctx.globalAlpha = clamp(o.dry);
    for (let k = 0; k < 5; k++) {
      const y = 380 + k * 270, x = 1000 - ((t * 60 + k * 90) % 300);
      ctx.beginPath(); ctx.moveTo(x + 120, y); ctx.bezierCurveTo(x + 60, y - 40, x, y + 40, x - 70, y);
      ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#ffe9b0'; ctx.stroke();
      path(ctx, [[x - 70, y - 26], [x - 70, y + 26], [x - 112, y]]); fillStroke(ctx, '#ffe9b0', 6);
    }
    ctx.restore();
  }
}
// a sunbeam drawn as a thick yellow polyline through pts, revealed to progress p (0..1)
function beam(ctx, pts, p, lw = 18, col = '#ffd23a') {
  if (p <= 0) return; const segs = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); tot += d; }
  let rem = tot * clamp(p); const out = [pts[0]];
  for (let i = 1; i < pts.length && rem > 0; i++) { const d = segs[i - 1], f = Math.min(1, rem / d); out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); rem -= d; }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(ctx, out, false); ctx.lineWidth = lw + 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
  ctx.restore();
  return out[out.length - 1];
}
function airfield(ctx, cam, t) {
  applyCam(ctx, cam, .05); drawSky(ctx, '#3aa3ec', '#d2f0fc', -500, 1100);
  applyCam(ctx, cam, .1); drawSun(ctx, 200, 280, 65, t, .8);
  applyCam(ctx, cam, .2); drawCloud(ctx, 760 + t * 6, 300, 90, 4, .95); drawCloud(ctx, 300 - t * 4, 520, 60, 7, .9);
  applyCam(ctx, cam, .45);
  ctx.fillStyle = '#7fbf7a'; ctx.beginPath(); ctx.moveTo(-900, 1000); for (let x = -900; x <= 2000; x += 30) ctx.lineTo(x, 900 - 30 * Math.sin(x * .005 + 1)); ctx.lineTo(2000, 1000); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.stroke();
  // hangar
  rrect(ctx, -60, 700, 380, 240, 10); fillStroke(ctx, '#c9d2d8', 6); ctx.beginPath(); ctx.moveTo(-80, 710); ctx.quadraticCurveTo(130, 560, 340, 710); ctx.closePath(); fillStroke(ctx, '#9aa3ad', 6);
  rrect(ctx, 40, 790, 180, 150, 4); fillStroke(ctx, '#5b6168', 5);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-900, 960, 2900, 1700);
  ctx.fillStyle = '#a9abaf'; ctx.fillRect(-900, 1010, 2900, 560); line(ctx, -900, 1010, 2000, 1010, 6); line(ctx, -900, 1570, 2000, 1570, 6);
  ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let x = -900; x < 2000; x += 180) ctx.fillRect(x, 1480, 90, 12);
  foreground(ctx, 0, 1600, 1, 23);
}
function ladder(ctx, x, top, bottom) {
  line(ctx, x - 40, bottom, x - 26, top, 12, INK); line(ctx, x + 40, bottom, x + 26, top, 12, INK);
  line(ctx, x - 40, bottom, x - 26, top, 6, '#e0a91f'); line(ctx, x + 40, bottom, x + 26, top, 6, '#e0a91f');
  for (let y = bottom - 40; y > top; y -= 60) line(ctx, x - 38 + (bottom - y) * .02, y, x + 38 - (bottom - y) * .02, y, 7, '#b8861a');
}
function monitorRoom(ctx, cam, t) {
  applyCam(ctx, cam, .3);
  ctx.fillStyle = '#ffe1b3'; ctx.fillRect(-900, -600, 2900, 2000);           // warm wall
  rrect(ctx, 640, 180, 360, 300, 16); fillStroke(ctx, '#7fd0ff', 8);          // window with sky
  ctx.save(); rrect(ctx, 640, 180, 360, 300, 16); ctx.clip(); drawCloud(ctx, 800 + t * 8, 330, 70, 2, 1); ctx.restore();
  line(ctx, 820, 180, 820, 480, 8); line(ctx, 640, 330, 1000, 330, 8);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#b07a4a'; ctx.fillRect(-900, 1240, 2900, 900); line(ctx, -900, 1240, 2000, 1240, 7);   // desk
  ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(-900, 1250, 2900, 20);
  rrect(ctx, 470, 1060, 140, 190, 10); fillStroke(ctx, '#5b6168', 7);       // stand
  rrect(ctx, 110, 330, 860, 720, 30); fillStroke(ctx, '#3d4349', 9);         // monitor
  rrect(ctx, 145, 365, 790, 650, 18); fillStroke(ctx, '#eaf6ff', 5);
  // plant
  rrect(ctx, 880, 1150, 120, 100, 14); fillStroke(ctx, '#d9443a', 6); treeTop(ctx, 940, 1110, 60, 9, 1);
}

// ---------- shots ----------
const CLOUD1 = [780, 700, 1.0];   // the hiker's cloud (S01, S02, S15)
const reachArm = r => [lerp(1.6, 2.7, r), lerp(-.6, 0, r)];

// S01 (L01): hilltop; the hiker is already on tiptoe reaching up at the cloud; the hand stretches on "grab"
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 880, 1.04 + .03 * lt + .08 * ramp(t, wt(1, 9), 1.2), dr[0], dr[1]);
  hillWorld(ctx, cam, t, { cloud: c => bigCloud(c, CLOUD1[0], CLOUD1[1], CLOUD1[2], { t }) });
  const r = .6 + .4 * ramp(t, wt(1, 2), .5) + .06 * Math.sin(t * 5) * ramp(t, wt(1, 13), .3), toe = 8 + 6 * Math.sin(t * 4);
  hiker(ctx, 400, 1190 - toe, 520, { armLen: 1.9, arms: { L: [.35, -.2], R: reachArm(r) }, legs: { L: [.03, 0], R: [-.03, 0] },
    face: { eyes: 'normal', look: [.6, -.8], mouth: t > wt(1, 9) ? 'grin' : 'smile', blink: (lt > 1.4 && lt < 1.5) ? 1 : 0 } });
} });

// S02 (L02): the cloud sinks onto the hill and becomes fog; the hiker grabs and the hand closes on nothing
SHOTS.push({ start: S[1], end: S[2], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), z = 1.15 + .2 * ramp(t, wt(2, 7), 1.2), cam = zoomAt(470, 900, z, dr[0], dr[1]);
  const sink = ease(clamp((t - wt(2, 1)) / (wt(2, 7) - wt(2, 1))));
  hillWorld(ctx, cam, t, { cloud: c => bigCloud(c, lerp(780, 620, sink), lerp(700, 1180, sink), lerp(1, 1.5, sink), { t, alpha: 1 - .75 * sink }) });
  applyCam(ctx, cam, 1);
  fogBank(ctx, -200, 1300, 500, 1500, sink * .9, t);
  const g = ramp(t, wt(2, 9), .35), fist = t > wt(2, 11);
  hiker(ctx, 400, 1190, 520, { armLen: 1.4, arms: { L: [.35, -.2], R: g > 0 ? [lerp(2.6, 1.6, g), fist ? -1.2 : -.3] : reachArm(.8) },
    face: fist ? { eyes: 'wide', mouth: 'o', look: [.9, -.2], browUp: 1 } : { eyes: 'normal', look: [.6, -.6], mouth: 'smile' } });
  fogBank(ctx, -200, 1300, 700, 1400, sink * .45, t + 3, 22);
  if (fist) for (let k = 0; k < 7; k++) drop(ctx, 600 + Math.cos(k * 1.7) * 70, 760 + Math.sin(k * 2.3) * 60 - (t - wt(2, 11)) * 10, 7, .9);
} });

// S03 (L03): wide; a cloud in the sky and a bank of fog lying on the hill; an arrow from cloud to fog
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 900, .96 + .04 * lt, dr[0], dr[1]);
  hillWorld(ctx, cam, t, { hz: 880, cloud: c => bigCloud(c, 560, 600, .7, { t }) });
  applyCam(ctx, cam, 1);
  fogBank(ctx, -300, 1400, 1290, 1470, .95, t, 31);
  arrowDown(ctx, 560, 640, 1270, ramp(t, wt(3, 3), .5));
  label(ctx, 'cloud', 130, 380, ramp(t, wt(3, 3), .3));
  label(ctx, 'fog', 130, 1360, ramp(t, wt(3, 4), .3));
} });

// S04 (L04): a magnifier over the fog: drifting droplets; label on "hundredth"
SHOTS.push({ start: S[3], end: S[4], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 1100, 1.1 + .05 * lt, dr[0], dr[1]);
  hillWorld(ctx, cam, t, { hz: 880, cloud: c => bigCloud(c, 560, 600, .7, { t }) });
  applyCam(ctx, cam, 1); fogBank(ctx, -300, 1400, 900, 1600, 1, t, 31);
  ctx.setTransform(1, 0, 0, 1, 0, 0); wash(ctx, .25, '#f4faff');
  const a = ramp(t, S[3] + .05, .4), mz = 1 + .25 * ramp(t, wt(4, 5), .6);
  magnifier(ctx, 520, 740, 280, a, c => { c.fillStyle = '#f2f9ff'; c.fillRect(200, 420, 700, 700); dropField(c, 240, 460, 820, 1040, 26, 4, t, 20 * mz, 34 * mz); }, .75);
  const la = ramp(t, wt(4, 6), .3);
  label(ctx, 'about 0.01 mm', 560, 360, la);
} });

// S05 (L05): the hiker looks up; the cloud shows its droplets on "droplets", is a lump again on "solid lump"; a "?"
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(580, 820, 1.0 + .06 * lt + .1 * ramp(t, wt(5, 8), .8), dr[0], dr[1]);
  const dots = ramp(t, wt(5, 6), .4) * (1 - ramp(t, wt(5, 10), .4));
  hillWorld(ctx, cam, t, { cloud: c => bigCloud(c, 700, 640, 1.05, { t, alpha: 1 - .55 * dots, dots: dots * 1.6 }) });
  applyCam(ctx, cam, 1);
  hiker(ctx, 300, 1190, 480, { headTilt: -.15, arms: { L: [.35, -.2], R: [.9, -2.3] }, face: { eyes: 'normal', look: [.7, -.9], mouth: 'flat', browOne: 1 } });
  popQ(ctx, 860, 330, ramp(t, wt(5, 12), .35));
} });

// S06 (L06): airfield; a scientist on the tarmac fits the camera tube under the wing; a laser flash
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(lerp(560, 660, ease(clamp(lt / 3))), 900, 1.0 + .12 * ramp(t, wt(6, 3), 1.2), dr[0], dr[1]);
  airfield(ctx, cam, t);
  applyCam(ctx, cam, 1);
  ellipse(ctx, 560, 1300, 420, 30); ctx.fillStyle = 'rgba(40,40,60,.2)'; ctx.fill();
  line(ctx, 540, 860, 540, 1290, 14, INK); line(ctx, 540, 860, 540, 1290, 7, '#5b6168'); circle(ctx, 540, 1290, 22); fillStroke(ctx, '#2b2230', 6);   // landing gear
  const cp = ramp(t, wt(6, 3), .35);
  plane(ctx, 560, 800, .85, { t: 0, cam: cp > 0, flash: clamp((t - wt(6, 4) - .3) / .25) * (1 - clamp((t - wt(6, 4) - .6) / .3)) });
  const reach = ramp(t, S[5] + .2, .4);
  drawStick(ctx, C(SCI, { x: 830, y: 1350, s: 520, flip: -1, armLen: 1.35, arms: { L: [.3, -.1], R: { ik: [lerp(.3, .26, reach), lerp(-.5, -.82, reach)] } },
    face: { eyes: 'normal', look: [.6, -.6], mouth: t > wt(6, 8) ? 'smile' : 'flat' } }));
  label(ctx, 'HOLODEC', 120, 360, ramp(t, wt(6, 4), .3));
} });

// S07 (L07): the plane flies into a puffy cloud; camera flashes; inset of about a thousand droplets
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 900, 1.0 + .05 * lt, dr[0], dr[1]);
  applyCam(ctx, cam, .1); drawSky(ctx, '#2f9be8', '#cdeefb', -500, 1700);
  applyCam(ctx, cam, .3);
  for (const [x, y, s, sd] of [[200, 1300, 90, 2], [900, 1450, 70, 5], [500, 300, 60, 8]]) drawCloud(ctx, ((x - lt * 160) % 1400 + 1400) % 1400 - 150, y, s, sd, .9);
  applyCam(ctx, cam, 1);
  const cx = 900 - lt * 110;
  bigCloud(ctx, cx, 880, 1.25, { t });
  const px = lerp(260, 560, ease(clamp(lt / 3.5)));
  plane(ctx, px, 720, .55, { t, flash: [0, .6, 1.2].reduce((m, d) => Math.max(m, 1 - Math.abs(t - wt(7, 6) - d) / .12), 0) });
  // the cloud's near puffs in front of the plane once it is inside
  ctx.save(); ctx.globalAlpha = .35 * ramp(t, wt(7, 3), 1); ellipse(ctx, cx - 120, 760, 230, 120); ctx.fillStyle = '#ffffff'; ctx.fill(); ellipse(ctx, cx + 60, 700, 200, 110); ctx.fill(); ctx.restore();
  // inset: a snapshot of droplets
  const ia = ramp(t, wt(7, 6), .35);
  if (ia > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.globalAlpha = ia; rrect(ctx, 600, 230, 380, 330, 26); fillStroke(ctx, '#eaf6ff', 9);
    ctx.save(); rrect(ctx, 600, 230, 380, 330, 26); ctx.clip(); dropField(ctx, 620, 250, 960, 540, 60, 17, t, 7, 12); ctx.restore(); ctx.restore(); }
  label(ctx, 'about 1,000', 110, 300, ramp(t, wt(7, 9), .3));
  label(ctx, 'Colorado + Wyoming', 110, 1340, ramp(t, wt(7, 3), .3) * (1 - ramp(t, wt(7, 9), .3)));
} });

// S08 (L08): close on the cloud's edge; dry air wisps creep in from the clear side
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(600, 860, 1.0 + .05 * lt + .1 * ramp(t, wt(8, 6), .8), dr[0], dr[1]);
  edgeScene(ctx, cam, t, { dry: ramp(t, wt(8, 6), .5) });
  const ea = ramp(t, wt(8, 4), .3) * (1 - ramp(t, wt(8, 6) + .4, .4));
  if (ea > 0) { ctx.save(); ctx.globalAlpha = ea; ctx.beginPath(); for (let y = -300; y <= 2300; y += 20) y === -300 ? ctx.moveTo(EDGE_X(y), y) : ctx.lineTo(EDGE_X(y), y); ctx.lineWidth = 14; ctx.strokeStyle = '#ffd23a'; ctx.setLineDash([40, 26]); ctx.lineDashOffset = -t * 120; ctx.stroke(); ctx.restore(); }
  label(ctx, 'dry air', 690, 300, ramp(t, wt(8, 6), .3));
} });

// S09 (L09): a computer model on a monitor: every droplet at the edge shrinks a little on "shrank"
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 700, 1.0 + .1 * ramp(t, wt(9, 5), 1.5), dr[0], dr[1]);
  monitorRoom(ctx, cam, t);
  applyCam(ctx, cam, 1);
  ctx.save(); rrect(ctx, 145, 365, 790, 650, 18); ctx.clip();
  ctx.fillStyle = '#bfe7fb'; ctx.fillRect(145, 365, 790, 650);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(145, 365); for (let y = 365; y <= 1015; y += 10) ctx.lineTo(560 + 20 * Math.sin(y * .02), y); ctx.lineTo(145, 1015); ctx.closePath(); ctx.fill();
  const sh = 1 - .45 * ramp(t, wt(9, 7), .7);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const x = 200 + j * 80 + (i % 2) * 40, y = 470 + i * 90; drop(ctx, x, y, (j > 2 ? 22 * sh : 22), 1); }
  text(ctx, 'MODEL', 760, 430, 48, '#2f63c9', '#ffffff', 0, 'Poppins', 800);
  ctx.restore();
  const st = ramp(t, wt(9, 3), .3);
  if (st > 0) { ctx.save(); ctx.translate(760, 820); ctx.rotate(-.2); const k = 1.6 - .6 * backOut(st); ctx.scale(k, k); ctx.globalAlpha = st;
    rrect(ctx, -170, -50, 340, 100, 14); ctx.lineWidth = 10; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'ASSUMED', 0, 4, 58, '#e0392f', '#e0392f', 0, 'Poppins', 800); ctx.restore(); }
} });

// S10 (L10): the real edge: on "vanished" some droplets pop away; on "full size" the survivors get yellow rings
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 800, 1.12 + .04 * lt, dr[0], dr[1]);
  edgeScene(ctx, cam, t, { vanish: clamp((t - wt(10, 3) + .1) / 1.4), mark: ramp(t, wt(10, 8), .4), dry: .5 });
} });

// S11 (L11): push into the edge: a sharp line; ruler with "less than 1 cm"
SHOTS.push({ start: S[10], end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), ey = 820, cam = zoomAt(EDGE_X(ey), ey, 1.25 + .45 * ease(clamp(lt / 4)), dr[0], dr[1]);
  edgeScene(ctx, cam, t, { vanish: 1, dry: .4 });
  applyCam(ctx, cam, 1);
  const ea = ramp(t, wt(11, 5), .4);
  if (ea > 0) { ctx.save(); ctx.globalAlpha = ea; ctx.beginPath(); for (let y = 300; y <= 1400; y += 10) y === 300 ? ctx.moveTo(EDGE_X(y), y) : ctx.lineTo(EDGE_X(y), y); ctx.lineWidth = 9; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  const ra = ramp(t, wt(11, 9), .35);
  if (ra > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.globalAlpha = ra; rrect(ctx, 390, 1290, 300, 70, 10); fillStroke(ctx, '#f2c230', 7);
    for (let k = 0; k <= 10; k++) line(ctx, 405 + k * 27, 1290, 405 + k * 27, 1290 + (k % 5 ? 22 : 40), 5, INK); ctx.restore(); }
  label(ctx, 'less than 1 cm', 360, 1430, ramp(t, wt(11, 10), .3));
} });

// S12 (L12): inside the cloud: a sunbeam bounces from droplet to droplet
const BOUNCE = [[1080, 160], [760, 420], [330, 560], [620, 820], [880, 640], [760, 980], [300, 900]];
SHOTS.push({ start: S[11], end: S[12], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 700, 1.0 + .07 * lt, dr[0], dr[1]);
  applyCam(ctx, cam, .3); drawSky(ctx, '#f4faff', '#d3e9fa', -400, 2000); drawSun(ctx, 1000, 180, 70, t, .9);
  applyCam(ctx, cam, 1);
  dropField(ctx, -100, 100, 1200, 1700, 60, 9, t, 14, 24, () => .55);
  const p = clamp((t - wt(12, 1) + .1) / (S[12] - wt(12, 1) - .2));
  const tip = beam(ctx, BOUNCE, p);
  BOUNCE.slice(1).forEach(([x, y], i) => { drop(ctx, x, y, 40, 1); const hit = (i + 1) / (BOUNCE.length - 1); const s = clamp((p - hit + .12) / .12); if (s > 0 && s < 1) sparkle(ctx, x, y - 50, 40 * s, 1 - s); });
} });

// S13 (L13): one droplet; colour rays go in and come out in every direction; on "white" they turn white
SHOTS.push({ start: S[12], end: S[13], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 700, 1.0 + .06 * lt, dr[0], dr[1]);
  applyCam(ctx, cam, .3); drawSky(ctx, '#3aa3ec', '#cdeefb', -400, 1700);
  applyCam(ctx, cam, .5); bigCloud(ctx, 540, 1500, 1.4, { t, alpha: .6 });
  applyCam(ctx, cam, 1);
  const COLS = ['#e0392f', '#f07a2a', '#f2c230', '#3fa35b', '#2f63c9', '#7a4bc4'];
  const pin = ramp(t, wt(13, 1), .5), pout = ramp(t, wt(13, 2), .8), wh = ramp(t, wt(13, 10), .4);
  COLS.forEach((c, k) => { const y0 = 240 + k * 26; if (pin > 0) { const x1 = lerp(-60, 420, pin), y1 = lerp(y0, 560 + k * 20, pin); line(ctx, -60, y0, x1, y1, 22, INK); line(ctx, -60, y0, x1, y1, 13, c); } });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + .2, L = 380 * pout; if (L <= 0) continue; const c = wh > .5 ? '#ffffff' : COLS[k % 6];
    line(ctx, 540 + Math.cos(a) * 190, 700 + Math.sin(a) * 190, 540 + Math.cos(a) * (190 + L), 700 + Math.sin(a) * (190 + L), 20, INK); line(ctx, 540 + Math.cos(a) * 190, 700 + Math.sin(a) * 190, 540 + Math.cos(a) * (190 + L), 700 + Math.sin(a) * (190 + L), 11, c); }
  if (wh > 0) { const g = ctx.createRadialGradient(540, 700, 100, 540, 700, 600); g.addColorStop(0, `rgba(255,255,255,${.85 * wh})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(-100, 100, 1300, 1300); }
  drop(ctx, 540, 700, 180, 1);
} });

// S14 (L14): a thick cloud over the hiker: sunbeams stop in it; little light gets through; shadow below
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 900, 1.0 + .08 * ease(clamp(lt / 3)), dr[0], dr[1]);
  applyCam(ctx, cam, .1); drawSky(ctx, '#2f9be8', '#cdeefb', -500, 1300);
  applyCam(ctx, cam, .15); drawSun(ctx, 960, 160, 70, t, 1);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#86c95f'; ctx.fillRect(-900, 1270, 2900, 1200); line(ctx, -900, 1270, 2000, 1270, 7);
  grassTufts(ctx, 0, 1300, 1700, 1, 3, 20);
  const sh = ramp(t, wt(14, 2), .6);
  ctx.save(); ellipse(ctx, 520, 1420, 460, 120); ctx.fillStyle = `rgba(30,40,70,${.35 * sh + .1})`; ctx.fill(); ctx.restore();
  const pr = ramp(t, S[13] + .1, .9);
  for (let k = -3; k <= 6; k++) {
    const xg = 120 + k * 150, x0 = xg + 420, y0 = -80, inCloud = xg > -220 && xg < 830;
    const yEnd = inCloud ? 860 : 1290, yy = lerp(y0, yEnd, pr), xx = lerp(x0, x0 + (xg - x0) * (yEnd - y0) / (1290 - y0), pr);
    line(ctx, x0, y0, xx, yy, 18, INK); line(ctx, x0, y0, xx, yy, 10, '#ffe14d');
    if (!inCloud && pr >= 1) { ellipse(ctx, xg, 1300, 70, 16); ctx.fillStyle = 'rgba(255,240,150,.7)'; ctx.fill(); }
  }
  bigCloud(ctx, 520, 900, 1.3, { t });
  const thin = ramp(t, wt(14, 4), .5);
  if (thin > 0) { ctx.save(); ctx.globalAlpha = .55 * thin; ctx.setLineDash([24, 22]); line(ctx, 560, 920, 520, 1270, 8, '#fff3a0'); ctx.restore(); }
  hiker(ctx, 380, 1520, 300, { headTilt: -.12, face: { eyes: 'normal', look: [.4, -.9], mouth: 'flat' }, arms: { L: [.35, -.2], R: [.4, -.2] } });
} });

// S15 (L15): back on the hilltop; the cloud glows with bouncing light inside; the hiker reaches and grins
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(600, 860, 1.18 - .1 * ease(clamp(lt / 4.5)), dr[0], dr[1]);
  const ins = ramp(t, wt(15, 7), .5);
  hillWorld(ctx, cam, t, { cloud: c => {
    bigCloud(c, CLOUD1[0], CLOUD1[1], CLOUD1[2], { t, dots: .45 * ins });
    c.save(); cumulusPath(c, CLOUD1[0], CLOUD1[1], CLOUD1[2], 1, t); c.clip(); c.globalAlpha = ins;
    const BP = [[1010, 330], [930, 420], [840, 380], [780, 470], [700, 430], [650, 520], [740, 580], [860, 540], [960, 610]];
    beam(c, BP, ramp(t, wt(15, 8), 1.4), 6, '#fff1a0');
    BP.slice(1).forEach(([x, y]) => drop(c, x, y, 14, 1));
    c.restore();
  } });
  applyCam(ctx, cam, 1);
  hiker(ctx, 400, 1190, 520, { armLen: 1.9, arms: { L: [.35, -.2], R: reachArm(.95) }, legs: { L: [.03, 0], R: [-.03, 0] },
    face: { eyes: t > wt(15, 7) ? 'happy' : 'normal', look: [.6, -.8], mouth: t > wt(15, 7) ? 'grin' : 'smile' } });
  [[640, 520], [900, 440], [720, 640]].forEach(([x, y], i) => sparkle(ctx, x, y, 34, ins * (.5 + .5 * Math.sin(t * 5 + i))));
} });

// ---------- sound ----------
sfx('soft_pop', wt(1, 13), .25);           // the reach on "grab"
sfx('whoosh_soft', wt(2, 3), .25);         // the cloud drifts down
sfx('ui_pop', wt(5, 12), .3);              // the "?" on "lump"
sfx('engine_hum_close', S[6], .2);         // the plane flies
sfx('camera_click', wt(7, 6), .3);         // snapshots
sfx('camera_click', wt(7, 6) + 1.2, .25);
sfx('POP', wt(10, 3), .3);                 // droplets vanish
sfx('sparkle_soft', wt(13, 10), .3);       // the light turns white
sfx('soft_chime', wt(15, 7), .25);         // the answer
bed('wind_soft', S[0], S[5], .12);
bed('wind_soft', S[13], END, .12);
