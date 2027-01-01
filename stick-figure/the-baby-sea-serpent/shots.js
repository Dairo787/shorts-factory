// ---------- The Sea Serpent's Baby That Fooled A Science Society: 23 script lines, 23 shots ----------
// Cuts on the first word of each line (same frame as the caption change); every action is anchored to a word with
// wt(line, word). Cast with faces (3): Matthew Gaffney (ship carpenter: brown work shirt, braces, grey flat cap),
// the man in the field (straw hat, green shirt) and a Boston naturalist (top hat, black coat, white cravat).
// Everyone else (townspeople, the second man in the field, other committee members, later naturalists) is a
// silhouette or a hand. The snake is killed off screen (pitchfork comes down behind the grass): no wound, no gore.
// Faces and key props stay above the caption band (y 1060-1240) or below it.
const END = VOICE_END;
const S = [0]; for (let l = 2; l <= 23; l++) S.push(cutAt(wt(l, 0))); S.push(END);
const SHOTS = [];
const blinkAt = (t, t0) => (t > t0 && t < t0 + .1) ? 1 : 0;
const fadeOut = (t, t1, d = .15) => 1 - clamp((t - (t1 - d)) / d);
const SIL = '#5b4a6b';
function sil(ctx, x, y, s, o = {}) { drawStick(ctx, Object.assign({ x, y, s, sil: o.col || SIL, hat: 'none' }, o)); }

// ---------- costumes ----------
HATS.flatcap = (ctx, hx, hy, hr, lw) => {   // grey flat cap, peak to the right
  const top = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.05, hy - hr * .35); ctx.quadraticCurveTo(hx - hr * .9, hy - hr * 1.25, hx + hr * .2, hy - hr * 1.15); ctx.quadraticCurveTo(hx + hr * 1.0, hy - hr * 1.05, hx + hr * 1.05, hy - hr * .45); ctx.closePath(); };
  top(); ctx.fillStyle = '#6e7178'; ctx.fill();
  ctx.save(); top(); ctx.clip(); ctx.fillStyle = 'rgba(20,20,30,.2)'; ctx.fillRect(hx + hr * .3, hy - hr * 2, hr, hr * 2); ctx.restore();
  top(); fillStroke(ctx, null, lw);
  ctx.beginPath(); ctx.moveTo(hx + hr * .55, hy - hr * .5); ctx.quadraticCurveTo(hx + hr * 1.3, hy - hr * .55, hx + hr * 1.5, hy - hr * .32); ctx.quadraticCurveTo(hx + hr * 1.0, hy - hr * .28, hx + hr * .55, hy - hr * .38); ctx.closePath(); fillStroke(ctx, '#5c5f66', lw);
};
HATS.straw = (ctx, hx, hy, hr, lw) => {     // wide straw hat with a red band
  const rimY = hy - hr * .5;
  ellipse(ctx, hx, rimY + .01, hr * 1.6, hr * .22); fillStroke(ctx, '#e8c565', lw);
  const crown = () => { ctx.beginPath(); ctx.moveTo(hx - hr * .8, rimY); ctx.quadraticCurveTo(hx - hr * .75, hy - hr * 1.35, hx, hy - hr * 1.3); ctx.quadraticCurveTo(hx + hr * .75, hy - hr * 1.35, hx + hr * .8, rimY); ctx.closePath(); };
  crown(); ctx.fillStyle = '#f0d078'; ctx.fill();
  ctx.save(); crown(); ctx.clip(); ctx.fillStyle = '#c8322c'; ctx.fillRect(hx - hr, rimY - hr * .28, hr * 2, hr * .22); ctx.fillStyle = 'rgba(90,60,0,.18)'; ctx.fillRect(hx + hr * .3, hy - hr * 2, hr, hr * 2); ctx.restore();
  crown(); fillStroke(ctx, null, lw);
};
HATS.tophat = (ctx, hx, hy, hr, lw) => {    // tall black top hat
  const rimY = hy - hr * .55;
  const crown = () => { ctx.beginPath(); ctx.moveTo(hx - hr * .72, rimY); ctx.lineTo(hx - hr * .78, hy - hr * 2.1); ctx.quadraticCurveTo(hx, hy - hr * 2.2, hx + hr * .78, hy - hr * 2.1); ctx.lineTo(hx + hr * .72, rimY); ctx.closePath(); };
  crown(); ctx.fillStyle = '#25222b'; ctx.fill();
  ctx.save(); crown(); ctx.clip(); ctx.fillStyle = '#4a3a5a'; ctx.fillRect(hx - hr, rimY - hr * .35, hr * 2, hr * .25); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(hx - hr * .55, hy - hr * 2, hr * .22, hr * 1.5); ctx.restore();
  crown(); fillStroke(ctx, null, lw);
  ellipse(ctx, hx, rimY + .005, hr * 1.15, hr * .15); fillStroke(ctx, '#25222b', lw);
};
function braces(ctx, { tw, tTop }) {          // work shirt with a collar and two braces
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(-.05, tTop); ctx.lineTo(0, tTop + .05); ctx.lineTo(.05, tTop); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3322'; ctx.fillRect(-.07, tTop, .025, 1); ctx.fillRect(.045, tTop, .025, 1);
  ctx.fillStyle = '#3a4a6a'; ctx.fillRect(-tw, -.33, tw * 2, .08);
}
function farmShirt(ctx, { tw, tTop }) {       // green shirt, open collar, a patch, brown trousers top
  ctx.fillStyle = '#f6e7c8'; ctx.beginPath(); ctx.moveTo(-.045, tTop); ctx.lineTo(0, tTop + .06); ctx.lineTo(.045, tTop); ctx.closePath(); ctx.fill();
  rrect(ctx, .02, tTop + .14, .06, .06, .006); ctx.fillStyle = '#d9b44a'; ctx.fill();
  ctx.fillStyle = '#7a5233'; ctx.fillRect(-tw, -.32, tw * 2, .06);
}
function frockCoat(ctx, { tw, tTop }) {       // black coat, white shirt and cravat, waistcoat buttons
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(-.05, tTop); ctx.lineTo(0, tTop + .16); ctx.lineTo(.05, tTop); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ellipse(ctx, 0, tTop + .035, .045, .025); ctx.fill();
  ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.moveTo(-.035, tTop + .1); ctx.lineTo(0, tTop + .2); ctx.lineTo(.035, tTop + .1); ctx.lineTo(.03, -.3); ctx.lineTo(-.03, -.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e2b94a'; for (let i = 0; i < 3; i++) { circle(ctx, 0, tTop + .2 + i * .04, .007); ctx.fill(); }
}
const GAFFNEY = { cols: ['#9a6a45', '#9a6a45'], belt: false, hat: 'flatcap', outfit: braces };
const FARMER = { cols: ['#3f8f4f', '#3f8f4f'], belt: true, hat: 'straw', outfit: farmShirt };
const SAVANT = { cols: ['#2b2a33', '#2b2a33'], belt: false, hat: 'tophat', outfit: frockCoat };
// world position of a point given in character units (origin x, y, scale s, flip f)
const cp = (x, y, s, f, u, v) => [x + f * s * u, y + s * v];

// ---------- props ----------
// musket from the stock end (x0, y0) pointing at angle ang, length len (px)
function musket(ctx, x0, y0, ang, len, flash = 0) {
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang);
  rrect(ctx, len * .3, -len * .018, len * .7, len * .036, 3); fillStroke(ctx, '#3a3a40', 5);        // barrel
  ctx.beginPath(); ctx.moveTo(0, -len * .03); ctx.lineTo(len * .62, -len * .03); ctx.lineTo(len * .62, len * .02); ctx.lineTo(len * .2, len * .03); ctx.lineTo(0, len * .09); ctx.closePath(); fillStroke(ctx, '#8a5530', 5);   // wooden stock
  line(ctx, len * .33, len * .035, len * .37, len * .07, 4);                                          // trigger
  if (flash > 0) {
    ctx.save(); ctx.globalAlpha = clamp(flash); burst(ctx, len + 40 * flash, 0, 60 * flash + 20, 9, '#ffd23a', 7); ctx.restore();
  }
  ctx.restore();
}
// rowing boat seen from the side, centre (x, y) on the water line; L = length
function rowboat(ctx, x, y, L, t, o = {}) {
  const k = L / 400, bob = Math.sin(t * 2.2 + (o.ph || 0)) * 5 * k, rot = Math.sin(t * 1.7 + (o.ph || 0)) * .02;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(rot); ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(-200, -60); ctx.lineTo(200, -70); ctx.quadraticCurveTo(170, 20, 110, 30); ctx.lineTo(-140, 30); ctx.quadraticCurveTo(-190, 10, -200, -60); ctx.closePath();
  fillStroke(ctx, o.col || '#b5653a', 8);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#f2efe6'; ctx.fillRect(-220, -60, 440, 16); ctx.fillStyle = 'rgba(40,10,0,.25)'; ctx.fillRect(-220, 0, 440, 40);
  ctx.strokeStyle = 'rgba(60,20,0,.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, -18); ctx.lineTo(190, -26); ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ellipse(ctx, 0, 30, 220, 10); ctx.fill();
  ctx.restore();
}
// the serpent as the witnesses described it: a line of dark humps in the water with a raised head at the front
// (x, y) = water line under the head; dir -1 = humps trail to the left; rise 0..1 sinks it straight down
function serpentHumps(ctx, x, y, t, o = {}) {
  const n = o.n || 5, gap = o.gap || 110, r = o.r || 40, rise = o.rise == null ? 1 : o.rise, dir = o.dir || -1;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 2000, y - 1000, 4000, 1000); ctx.clip();   // nothing below the water line
  for (let i = n; i >= 1; i--) {
    const hx = x + dir * i * gap, wob = Math.sin(t * 3 - i * .9) * .25 + .85, h = r * wob * rise;
    const dy = (1 - rise) * r * 1.2;
    ctx.beginPath(); ctx.ellipse(hx, y + dy, r * 1.1, Math.max(1, h * 1.4), 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#3b3f4d', 6);
    ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.15)'; ellipse(ctx, hx - r * .3, y - h * .9 + dy, r * .4, r * .15, -.2); ctx.fill(); ctx.restore();
  }
  if (o.head !== false) {
    const hh = 130 * rise, ny = y + (1 - rise) * 160, sway = Math.sin(t * 2) * 6;
    ctx.beginPath(); ctx.moveTo(x - 38, ny + 10); ctx.quadraticCurveTo(x - 30, ny - hh * .6, x + sway, ny - hh); ctx.lineTo(x + 40 + sway, ny - hh + 10); ctx.quadraticCurveTo(x + 30, ny - hh * .4, x + 38, ny + 10); ctx.closePath(); fillStroke(ctx, '#3b3f4d', 6);
    ellipse(ctx, x + 30 + sway, ny - hh - 6, 58, 34, -.1); fillStroke(ctx, '#3b3f4d', 6);
    ctx.save(); ellipse(ctx, x + 30 + sway, ny - hh - 6, 58, 34, -.1); ctx.clip(); ctx.fillStyle = '#e9e4d8'; ctx.fillRect(x - 40 + sway, ny - hh + 4, 140, 40); ctx.restore();   // pale under the head
    ellipse(ctx, x + 30 + sway, ny - hh - 6, 58, 34, -.1); fillStroke(ctx, null, 6);
    circle(ctx, x + 44 + sway, ny - hh - 16, 8); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, x + 46 + sway, ny - hh - 16, 4); ctx.fillStyle = INK; ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i <= n; i++) { const hx = x + dir * i * gap; ctx.fillStyle = 'rgba(255,255,255,.8)'; ellipse(ctx, hx, y + 2, r * 1.3 * rise + 6, 7); ctx.fill(); }
}
// a small keg and a barrel (size comparisons)
function keg(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, -50); ctx.quadraticCurveTo(-52, 0, -40, 50); ctx.lineTo(40, 50); ctx.quadraticCurveTo(52, 0, 40, -50); ctx.closePath(); fillStroke(ctx, '#b07a44', 6);
  for (const yy of [-30, 30]) line(ctx, -46, yy, 46, yy, 8, '#5a5e66');
  ctx.restore();
}
// snake: thick body along points, head at the last point; humps come from the points themselves
function snakeBody(ctx, pts, w, o = {}) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(ctx, pts, false); ctx.lineWidth = w + 10; ctx.strokeStyle = INK; ctx.stroke();
  path(ctx, pts, false); ctx.lineWidth = w; ctx.strokeStyle = o.col || '#2f3038'; ctx.stroke();
  path(ctx, pts.map(p => [p[0], p[1] - w * .22]), false); ctx.lineWidth = w * .18; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.stroke();
  const [hx, hy] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], a = Math.atan2(hy - py, hx - px);
  ctx.translate(hx, hy); ctx.rotate(a);
  ellipse(ctx, w * .35, 0, w * .85, w * .6); fillStroke(ctx, o.col || '#2f3038', 5);
  circle(ctx, w * .6, -w * .22, w * .16); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, w * .64, -w * .22, w * .08); ctx.fillStyle = INK; ctx.fill();
  if (o.tongue) { ctx.beginPath(); ctx.moveTo(w * 1.15, w * .1); ctx.lineTo(w * 1.6, w * .12); ctx.lineTo(w * 1.8, 0); ctx.moveTo(w * 1.6, w * .12); ctx.lineTo(w * 1.8, w * .25); ctx.lineWidth = 4; ctx.strokeStyle = '#d23a3a'; ctx.stroke(); }
  ctx.restore();
}
// points for a straight humped snake from (x0, y) to the right, length len, n humps of height amp
function humpPts(x0, y, len, n, amp, ph = 0) {
  const pts = []; for (let i = 0; i <= 80; i++) { const u = i / 80; pts.push([x0 + u * len, y - amp * Math.abs(Math.sin(Math.PI * n * u + ph)) * (u < .92 ? 1 : 0.3)]); }
  return pts;
}
// coiled snake: spiral with small bumps, head lifted at the end
function coilPts(cx, cy, r0, turns, bump, lift = 0) {
  const pts = []; const N = 90;
  for (let i = 0; i <= N; i++) { const u = i / N, a = u * turns * TAU, r = r0 * (1 - u * .62), b = bump * Math.abs(Math.sin(u * 60)); pts.push([cx + Math.cos(a) * (r + b), cy + Math.sin(a) * (r + b) * .55]); }
  const last = pts[pts.length - 1]; pts.push([last[0] + 18, last[1] - 30 * lift - 6]); pts.push([last[0] + 40, last[1] - 60 * lift - 8]);
  return pts;
}
// a sworn statement: paper with lines and a red seal
function statement(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -60, -80, 120, 160, 6); fillStroke(ctx, '#fbf6e6', 5);
  for (let i = 0; i < 6; i++) line(ctx, -40, -55 + i * 20, 40 - (i === 5 ? 30 : 0), -55 + i * 20, 4, 'rgba(60,50,60,.45)');
  circle(ctx, 30, 55, 16); fillStroke(ctx, '#c8322c', 4);
  ctx.restore();
}
// big speech-free thought cloud (what people said), drawn in screen space
function thought(ctx, x, y, w, h, a, inner) {
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a);
  const k = .85 + .15 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k);
  for (const [bx, by, br] of [[-w * .32, h * .02, h * .38], [-w * .08, -h * .2, h * .46], [w * .2, -h * .12, h * .42], [w * .36, h * .1, h * .34], [w * .02, h * .2, h * .38]]) { circle(ctx, bx, by, br); fillStroke(ctx, '#ffffff', 6); }
  ctx.fillStyle = '#ffffff'; ellipse(ctx, 0, 0, w * .42, h * .42); ctx.fill();
  for (const [bx, by, br] of [[-w * .2, h * .62, 18], [-w * .3, h * .82, 11]]) { circle(ctx, bx, by, br); fillStroke(ctx, '#ffffff', 5); }
  inner(ctx);
  ctx.restore();
}
// humpback whale surfacing, facing right; jaw 0..1 lifts the upper jaw (scooping), (x, y) = water line
function humpback(ctx, x, y, s, t, jaw = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.beginPath(); ctx.rect(-900, -900, 1800, 900); ctx.clip();
  // back with the small fin and hump
  ctx.beginPath(); ctx.moveTo(-520, 30); ctx.quadraticCurveTo(-420, -90, -260, -118); ctx.quadraticCurveTo(-225, -150, -180, -122); ctx.quadraticCurveTo(0, -120, 160, -70); ctx.lineTo(160, 30); ctx.closePath(); fillStroke(ctx, '#3b4656', 8);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ellipse(ctx, -260, -100, 120, 14, -.1); ctx.fill();
  ctx.save(); ctx.translate(60, -20); ctx.rotate(.5); ellipse(ctx, 110, 0, 150, 26); fillStroke(ctx, '#eef1f4', 7); for (let i = 0; i < 4; i++) { circle(ctx, 20 + i * 60, -24, 9); fillStroke(ctx, '#eef1f4', 4); } ctx.restore();   // long white flipper
  // head: lower jaw with pale throat grooves, upper jaw lifting
  ctx.beginPath(); ctx.moveTo(150, 30); ctx.lineTo(150, -60); ctx.quadraticCurveTo(300, -40, 400, 30); ctx.closePath(); fillStroke(ctx, '#d9dde2', 8);
  ctx.save(); ctx.beginPath(); ctx.moveTo(150, 30); ctx.lineTo(150, -60); ctx.quadraticCurveTo(300, -40, 400, 30); ctx.closePath(); ctx.clip();
  for (let i = 0; i < 5; i++) line(ctx, 160, -40 + i * 16, 390, -10 + i * 12, 4, 'rgba(60,70,90,.35)'); ctx.restore();
  // fish spilling from the mouth
  const fj = clamp(jaw);
  for (let i = 0; i < 6; i++) { const fx = 230 + i * 28 + Math.sin(t * 6 + i) * 6, fy = -60 - fj * (30 + (i % 3) * 20); ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 5 + i) * .6); ellipse(ctx, 0, 0, 16, 7); fillStroke(ctx, '#c9d6e3', 3); path(ctx, [[-14, 0], [-26, -8], [-26, 8]]); fillStroke(ctx, '#c9d6e3', 3); ctx.restore(); }
  ctx.save(); ctx.translate(150, -64); ctx.rotate(-.55 * fj);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(130, -30, 260, 10); ctx.quadraticCurveTo(140, -2, 0, 14); ctx.closePath(); fillStroke(ctx, '#3b4656', 8);
  for (let i = 0; i < 4; i++) { circle(ctx, 60 + i * 50, -14 + i * 2, 8); fillStroke(ctx, '#56637a', 3); }   // knobs on the snout
  ctx.restore();
  circle(ctx, 120, -70, 9); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, 122, -70, 4.5); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ellipse(ctx, -160, 30, 420, 16); ctx.fill();
  ctx.restore();
}

// ---------- worlds ----------
// harbour: sky, sun, clouds, the far shore with Gloucester's houses and a white steeple, sea to the bottom
function harbour(ctx, cam, t, o = {}) {
  const hz = o.hz || 640;
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#c9ecfb', hz - 1100, hz + 10);
  applyCam(ctx, cam, .12); drawSun(ctx, 860, hz - 390, 62, t, .8);
  applyCam(ctx, cam, .2); for (const [x, y, s, sd] of [[170, hz - 330, 90, 3], [640, hz - 450, 70, 5], [1000, hz - 230, 75, 8]]) drawCloud(ctx, x + t * 5, y, s, sd, .95);
  applyCam(ctx, cam, .45);
  ctx.beginPath(); ctx.moveTo(-900, hz + 10); for (let x = -900; x <= 2000; x += 40) ctx.lineTo(x, hz - 40 - 26 * Math.sin(x * .005) - 10 * Math.sin(x * .019)); ctx.lineTo(2000, hz + 10); ctx.closePath(); fillStroke(ctx, '#6fb85a', 5, 'rgba(34,28,34,.5)');
  if (o.town !== false) {
    const cols = ['#f1efe8', '#f2b52a', '#e8619a', '#55b8ea', '#f07a2a'];
    for (let i = 0; i < 9; i++) { const hx = 80 + i * 110, hy = hz - 40 - 26 * Math.sin(hx * .005) + 6; rrect(ctx, hx, hy - 44, 60, 44, 3); fillStroke(ctx, cols[i % 5], 4); path(ctx, [[hx - 6, hy - 44], [hx + 30, hy - 70], [hx + 66, hy - 44]]); fillStroke(ctx, '#a8473a', 4); rrect(ctx, hx + 22, hy - 30, 14, 14, 2); fillStroke(ctx, '#ffe9a8', 2); }
    const sx = 600, sy = hz - 60; rrect(ctx, sx, sy - 70, 40, 70, 2); fillStroke(ctx, '#ffffff', 4); path(ctx, [[sx - 4, sy - 70], [sx + 20, sy - 150], [sx + 44, sy - 70]]); fillStroke(ctx, '#ffffff', 4);
  }
  applyCam(ctx, cam, .6); drawSea(ctx, hz, t, 3000);
  applyCam(ctx, cam, 1);
}
// coastal field: sky, a blue strip of sea at the horizon, green field, rocks and berry bushes, a stone wall
function field(ctx, cam, t, o = {}) {
  const hz = o.hz || 560;
  applyCam(ctx, cam, .08); drawSky(ctx, '#46aef0', '#d2effb', hz - 1100, hz + 10);
  applyCam(ctx, cam, .12); drawSun(ctx, 180, hz - 360, 58, t, .75);
  applyCam(ctx, cam, .2); for (const [x, y, s, sd] of [[420, hz - 300, 80, 2], [900, hz - 420, 70, 6]]) drawCloud(ctx, x + t * 5, y, s, sd, .95);
  applyCam(ctx, cam, .35); drawSea(ctx, hz, t, 80);
  applyCam(ctx, cam, .6);
  ctx.beginPath(); ctx.moveTo(-900, hz + 60); for (let x = -900; x <= 2000; x += 40) ctx.lineTo(x, hz + 40 - 14 * Math.sin(x * .007)); ctx.lineTo(2000, 2600); ctx.lineTo(-900, 2600); ctx.closePath(); fillStroke(ctx, '#8cce5e', 5, 'rgba(34,28,34,.45)');
  for (let x = -760; x < 1900; x += 90) { const yy = hz + 60 - 14 * Math.sin(x * .007); rrect(ctx, x, yy - 24, 70, 30, 12); fillStroke(ctx, '#a9a6a0', 4); }   // stone wall
  applyCam(ctx, cam, 1);
  ctx.fillStyle = 'rgba(255,255,255,.07)'; for (let y = hz + 160; y < 2400; y += 140) ctx.fillRect(-900, y, 2900, 60);
  const R = rng(9);
  for (let i = 0; i < 7; i++) { const bx = -300 + R() * 1700, by = hz + 180 + R() * 260; treeTop(ctx, bx, by, 34 + R() * 20, i + 3); for (let j = 0; j < 5; j++) { circle(ctx, bx - 20 + R() * 40, by - 18 + R() * 30, 6); fillStroke(ctx, '#3b3f8f', 2); } }
}
// desk front drawn over whoever stands behind it (hides the legs): top lip, front, drawers with brass knobs
function deskCover(ctx, cam, ty) {
  applyCam(ctx, cam, 1);
  rrect(ctx, -200, ty, 1480, 46, 10); fillStroke(ctx, '#a8703a', 8);
  ctx.fillStyle = '#8a5530'; ctx.fillRect(-190, ty + 46, 1460, 1400); line(ctx, -190, ty + 46, 1270, ty + 46, 8, INK);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-190, ty + 8, 1460, 10);
  for (const [dx, dy] of [[40, 320], [580, 320], [40, 620], [580, 620]]) { rrect(ctx, dx, ty + dy, 460, 240, 12); fillStroke(ctx, '#9a6236', 7); circle(ctx, dx + 230, ty + dy + 120, 18); fillStroke(ctx, '#e2b94a', 5); }
}
// sea foreground under the caption band: a mooring post with rope, a bobbing red buoy and near wave crests
function seaFront(ctx, t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let k = 0; k < 3; k++) { const y = 1380 + k * 190; ctx.beginPath(); for (let x = -40; x <= 1120; x += 20) ctx.lineTo(x, y + Math.sin(x * .012 + t * 1.6 + k) * 16); ctx.lineTo(1120, 1920); ctx.lineTo(-40, 1920); ctx.closePath(); ctx.fillStyle = ['rgba(14,120,160,.55)', 'rgba(10,100,145,.6)', 'rgba(8,80,125,.65)'][k]; ctx.fill(); ctx.beginPath(); for (let x = -40; x <= 1120; x += 20) ctx.lineTo(x, y + Math.sin(x * .012 + t * 1.6 + k) * 16); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(220,250,255,.7)'; ctx.stroke(); }
  rrect(ctx, 60, 1330, 90, 600, 14); fillStroke(ctx, '#8a5530', 8); ellipse(ctx, 105, 1332, 45, 14); fillStroke(ctx, '#a8703a', 6);
  ctx.beginPath(); ctx.moveTo(150, 1420); ctx.quadraticCurveTo(400, 1520, 700, 1440); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#e8d29a'; ctx.stroke();
  const by = 1560 + Math.sin(t * 2.2) * 12; circle(ctx, 880, by, 52); fillStroke(ctx, '#e0392f', 7); ctx.save(); circle(ctx, 880, by, 52); ctx.clip(); ctx.fillStyle = '#f6f2ea'; ctx.fillRect(820, by - 10, 120, 20); ctx.restore();
  ctx.restore();
}
// near foreground under the caption band: tall grass tufts
function grassFront(ctx, y0 = 1270, shift = 0) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const R = rng(44);
  for (let i = 0; i < 20; i++) { const x = ((R() * 1500 - shift) % 1500 + 1500) % 1500 - 200, y = lerp(y0, 1920, R()), s = 30 + R() * 30; for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(x + d * s * .3, y); ctx.quadraticCurveTo(x + d * s * .5, y - s, x + d * s * 1.1, y - s * 1.9); ctx.lineWidth = 8; ctx.strokeStyle = '#4f9a3e'; ctx.lineCap = 'round'; ctx.stroke(); } }
  ctx.restore();
}
// Boston study: warm wall, window with sky, bookshelf, a big table (top at y tableY)
function study(ctx, cam, t, o = {}) {
  const ty = o.tableY || 900;
  applyCam(ctx, cam, .3);
  ctx.fillStyle = '#f3dcae'; ctx.fillRect(-900, -600, 2900, 2200);
  ctx.fillStyle = 'rgba(160,90,40,.12)'; for (let x = -900; x < 2000; x += 90) ctx.fillRect(x, -600, 40, 2200);
  rrect(ctx, 640, 180, 300, 380, 10); fillStroke(ctx, '#8ed2f5', 8);                   // window
  ctx.save(); rrect(ctx, 640, 180, 300, 380, 10); ctx.clip(); drawCloud(ctx, 760 + t * 6, 300, 60, 4, .95); ctx.fillStyle = '#b9534a'; for (let i = 0; i < 4; i++) ctx.fillRect(650 + i * 75, 470 - (i % 2) * 40, 60, 140); ctx.restore();
  line(ctx, 790, 180, 790, 560, 8, INK); line(ctx, 640, 370, 940, 370, 8, INK);
  rrect(ctx, 60, 150, 420, 520, 8); fillStroke(ctx, '#8a5530', 8);                     // bookshelf
  const cols = ['#c8322c', '#2f63c9', '#3fa35b', '#f2b52a', '#7a4bc4', '#e8619a'];
  for (let r = 0; r < 4; r++) { line(ctx, 60, 280 + r * 130, 480, 280 + r * 130, 8, INK); for (let i = 0; i < 9; i++) { rrect(ctx, 80 + i * 44, 200 + r * 130, 34, 76, 3); fillStroke(ctx, cols[(i + r) % 6], 4); } }
  ctx.fillStyle = '#c99762'; ctx.fillRect(-900, ty + 240, 2900, 1400);                  // wainscot / floor
  applyCam(ctx, cam, 1);
  deskCover(ctx, cam, ty);
}
// village green: houses, a fence, a table with the snake shown to people
function village(ctx, cam, t, o = {}) {
  const hz = o.hz || 700;
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#c9ecfb', hz - 1100, hz + 10);
  applyCam(ctx, cam, .2); drawCloud(ctx, 260 + t * 5, hz - 380, 85, 5, .95); drawCloud(ctx, 850 + t * 4, hz - 470, 65, 7, .95);
  applyCam(ctx, cam, .5);
  const cols = ['#f1efe8', '#f2b52a', '#55b8ea', '#e8619a', '#f07a2a', '#f1efe8'];
  for (let i = 0; i < 6; i++) { const hx = -160 + i * 240, hy = hz; rrect(ctx, hx, hy - 190, 180, 190, 4); fillStroke(ctx, cols[i], 6); path(ctx, [[hx - 14, hy - 190], [hx + 90, hy - 280], [hx + 194, hy - 190]]); fillStroke(ctx, '#9a3d33', 6); rrect(ctx, hx + 30, hy - 150, 46, 46, 3); fillStroke(ctx, '#bfe3f2', 4); rrect(ctx, hx + 106, hy - 110, 44, 110, 3); fillStroke(ctx, '#8a5530', 4); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8cce5e'; ctx.fillRect(-900, hz, 2900, 1800);
  for (let x = -800; x < 1900; x += 60) { line(ctx, x, hz + 40, x, hz - 20, 8, '#f6f2ea'); } line(ctx, -800, hz + 0, 1900, hz + 0, 8, '#f6f2ea');
}

// ================= SHOTS =================
// S01 (L01): the hook. Gaffney stands in a rowing boat and raises his musket; dark humps and a head roll up beside him.
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const d = S[1] - S[0], dr = drift(t, 3), cam = zoomAt(540, 820, 1.05 + .14 * ease(clamp(lt / d)), dr[0], dr[1]);
  harbour(ctx, cam, t, { hz: 560 });
  const rise = .75 + .25 * ramp(t, wt(1, 8) - .2, .8);
  serpentHumps(ctx, 760, 900, t, { rise, n: 4, gap: 100, r: 38, dir: 1, head: true });
  const up = ramp(t, wt(1, 3), .45), x = 360, y = 990, s = 330, f = 1;
  const hL = [lerp(.2, .36, up), lerp(-.35, -.6, up)], hR = [lerp(.1, .16, up), lerp(-.3, -.56, up)];
  drawStick(ctx, C(GAFFNEY, { x, y, s, flip: f, arms: { L: { ik: hL }, R: { ik: hR } }, face: { eyes: t > wt(1, 10) ? 'wide' : 'normal', look: [1, -.1], mouth: 'flat', brow: true, browAng: .15, blink: blinkAt(t, .6) } }));
  const a = cp(x, y, s, f, hR[0] - .06, hR[1] + .02), b = cp(x, y, s, f, hL[0], hL[1]);
  musket(ctx, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 300);
  rowboat(ctx, 380, 1000, 420, t);
  seaFront(ctx, t);
} });
// S02 (L02): wide harbour: the little boat, the town on the far shore; name, place and date labels
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const d = S[2] - S[1], cam = { x: 500 + 90 * ease(clamp(lt / d)), y: 880, z: 1.0 + .06 * ease(clamp(lt / d)) };
  harbour(ctx, cam, t, { hz: 760 });
  for (const [bx, by, bs] of [[150, 800, .25], [960, 830, .3]]) drawShip(ctx, bx, by, bs, t, { ph: bx });
  drawStick(ctx, C(GAFFNEY, { x: 470, y: 975, s: 150, arms: { L: { ik: [.34, -.6] }, R: { ik: [.16, -.56] } }, face: { look: [1, 0], mouth: 'flat' } }));
  { const a = cp(470, 975, 150, 1, .1, -.54), b = cp(470, 975, 150, 1, .34, -.6); musket(ctx, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 140); }
  rowboat(ctx, 480, 985, 200, t);
  serpentHumps(ctx, 700, 985, t, { n: 4, gap: 50, r: 18, dir: 1, head: false });
  label(ctx, 'Matthew Gaffney', 108, 330, ramp(t, wt(2, 0), .25) * fadeOut(t, S[2]));
  label(ctx, 'Gloucester, Massachusetts', 108, 430, ramp(t, wt(2, 7), .25) * fadeOut(t, S[2]));
  label(ctx, 'August 1817', 108, 530, ramp(t, wt(2, 10), .25) * fadeOut(t, S[2]));
  seaFront(ctx, t);
} });
// S03 (L03): his description: the head (dark on top, pale beneath) with a keg beside it, then the body with a barrel
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const d = S[3] - S[2], k = ease(clamp((t - wt(3, 10)) / .6)), dr = drift(t, 2);
  const cam = zoomAt(lerp(600, 380, k), 760, 1.45 - .2 * k, dr[0], dr[1]);
  harbour(ctx, cam, t, { hz: 520, town: false });
  serpentHumps(ctx, 620, 900, t, { n: 5, gap: 150, r: 60, dir: -1, head: true });
  const kp = ramp(t, wt(3, 9), .35); if (kp > 0) { keg(ctx, 800, 700, .9 * backOut(kp)); }
  const bp = ramp(t, wt(3, 16), .35); if (bp > 0) { ctx.save(); ctx.translate(320, 760); ctx.scale(backOut(bp), backOut(bp)); ctx.beginPath(); ctx.moveTo(-60, -80); ctx.quadraticCurveTo(-80, 0, -60, 80); ctx.lineTo(60, 80); ctx.quadraticCurveTo(80, 0, 60, -80); ctx.closePath(); fillStroke(ctx, '#a8703a', 7); for (const yy of [-50, 0, 50]) line(ctx, -72, yy, 72, yy, 9, '#5a5e66'); ctx.restore(); }
  label(ctx, 'his sworn account', 108, 330, ramp(t, wt(3, 1), .25) * fadeOut(t, S[3]));
  seaFront(ctx, t);
} });
// S04 (L04): close on Gaffney aiming; flash and smoke on "fired"; a pleased little smile on "hit"
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const tf = wt(4, 4), kick = t > tf ? Math.exp(-(t - tf) * 8) : 0, dr = drift(t, 3), sh = t > tf && t < tf + .3 ? shake(t, 10, 3) : [0, 0];
  const cam = zoomAt(520, 700, 1.35 + lt * .03, dr[0] + sh[0], dr[1] + sh[1]);
  harbour(ctx, cam, t, { hz: 600 });
  const x = 330, y = 1000, s = 420, f = 1, hL = [.38 - kick * .05, -.62], hR = [.17 - kick * .06, -.57];
  drawStick(ctx, C(GAFFNEY, { x, y, s, flip: f, lean: -kick * .06, arms: { L: { ik: hL }, R: { ik: hR } },
    face: { eyes: t < tf ? 'squint' : 'normal', eyesR: t < tf ? 'normal' : undefined, look: [1, -.1], mouth: t > wt(4, 10) ? 'smirk' : 'flat', brow: true, browAng: .2 } }));
  const a = cp(x, y, s, f, hR[0] - .06, hR[1] + .02), b = cp(x, y, s, f, hL[0], hL[1]);
  const fl = t > tf ? clamp(1 - (t - tf) / .25) : 0;
  musket(ctx, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 390, fl);
  if (t > tf) { const p = clamp((t - tf) / 1.4); puff(ctx, a[0] + 430 + p * 120, a[1] - 60 - p * 90, 50 + 60 * p, t, '#f3efe6', 4, 1 - p); }
  rowboat(ctx, 360, 1010, 540, t);
  seaFront(ctx, t);
} });
// S05 (L05): underwater cut-away: the dark shape settles straight down like a rock, right under the boat
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], dr = drift(t, 2), cam = zoomAt(540, 760, 1.1, dr[0], dr[1] + 30 * lt);
  harbour(ctx, cam, t, { hz: 360, town: false });
  applyCam(ctx, cam, 1);
  const wl = 560;   // water surface; below it the sea is seen in cut-away
  const g = ctx.createLinearGradient(0, wl, 0, 1500); g.addColorStop(0, '#2fb3d0'); g.addColorStop(1, '#0d5f86'); ctx.fillStyle = g; ctx.fillRect(-900, wl, 2900, 2000);
  line(ctx, -900, wl, 2000, wl, 8, 'rgba(255,255,255,.8)');
  for (let i = 0; i < 6; i++) { const lx = 100 + i * 180; ctx.save(); ctx.globalAlpha = .12; path(ctx, [[lx, wl], [lx + 60, wl], [lx - 60, 1500], [lx - 160, 1500]]); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
  drawStick(ctx, C(GAFFNEY, { x: 520, y: wl - 10, s: 230, arms: { L: [.5, -.3], R: [.4, -.2] }, lean: .12, face: { eyes: 'wide', look: [0, 1], mouth: 'o', brow: true, browUp: 1 } }));
  rowboat(ctx, 520, wl, 300, t);
  const sink = ease(clamp((t - wt(5, 1)) / (S[5] - wt(5, 1) - .2)));
  const sy = lerp(wl + 40, 1480, sink);
  ctx.save(); ctx.beginPath(); ctx.rect(-900, wl + 4, 2900, 2000); ctx.clip();
  snakeBody(ctx, humpPts(330, sy, 420, 4, 40, t * 2), 44, { col: '#3b3f4d' });
  ctx.restore();
  // the rock it sank like: a grey rock drops beside it on "rock"
  const rp = clamp((t - wt(5, 4)) / 1.2); if (rp > 0) { const ry = lerp(wl + 20, 1450, easeIn(rp)); ctx.beginPath(); ctx.moveTo(880, ry - 40); ctx.lineTo(930, ry - 50); ctx.lineTo(960, ry - 5); ctx.lineTo(930, ry + 35); ctx.lineTo(870, ry + 30); ctx.lineTo(850, ry - 10); ctx.closePath(); fillStroke(ctx, '#8d939a', 6); }
  for (let i = 0; i < 8; i++) { const by = sy - 60 - ((t * 120 + i * 50) % 300); circle(ctx, 360 + i * 50, by, 7 + (i % 3) * 3); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); }
} });
// S06 (L06): the humps surface far off and wiggle on as before; Gaffney lowers the gun, mouth open
SHOTS.push({ start: S[5], end: S[6], tr: 'cut', draw(ctx, lt, t) {
  const d = S[6] - S[5], dr = drift(t, 3), cam = zoomAt(560, 800, 1.1 + .06 * ease(clamp(lt / d)), dr[0] + 20 * lt, dr[1]);
  harbour(ctx, cam, t, { hz: 600 });
  const up = ramp(t, wt(6, 2), .6), play = ramp(t, wt(6, 11), .3);
  serpentHumps(ctx, 870 + Math.sin(t * 2.5) * 30 * play, 760, t * (1 + play * 1.5), { rise: up, n: 4, gap: 55, r: 22, dir: -1, head: true });
  drawStick(ctx, C(GAFFNEY, { x: 280, y: 1000, s: 360, arms: { L: { ik: [.3, -.3] }, R: { ik: [.12, -.28] } }, face: { eyes: 'wide', look: [1, -.2], mouth: t > wt(6, 2) ? 'o' : 'flat', brow: true, browUp: t > wt(6, 2) ? 1 : 0 } }));
  { const a = cp(280, 1000, 360, 1, .06, -.26), b = cp(280, 1000, 360, 1, .3, -.3); musket(ctx, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) + .25, 330); }
  rowboat(ctx, 300, 1010, 480, t);
  seaFront(ctx, t);
} });
// S07 (L07): on the quay, townspeople (silhouettes) point out to sea; sworn statements with red seals pop up over them
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 2), cam = zoomAt(540, 820, 1.05 + .08 * ease(clamp(lt / d)), dr[0] - 30 * lt, dr[1]);
  harbour(ctx, cam, t, { hz: 620 });
  applyCam(ctx, cam, 1);
  rrect(ctx, -300, 940, 1700, 700, 0); fillStroke(ctx, '#a8703a', 8);                 // wooden quay
  for (let x = -280; x < 1400; x += 90) line(ctx, x, 950, x - 60, 1700, 5, 'rgba(60,30,10,.35)');
  serpentHumps(ctx, 920, 720, t, { n: 4, gap: 40, r: 15, dir: -1, head: true });
  for (let i = 0; i < 5; i++) {
    const x = 130 + i * 175, y = 990 - (i % 2) * 20, s = 250 - (i % 2) * 20, sw = t > wt(7, 4) + i * .12;
    sil(ctx, x, y, s, { flip: 1, arms: { L: sw ? [2.6, .2] : [.3, -.1], R: { ik: [.42, -.62] } } });
    const p = ramp(t, wt(7, 4) + i * .14, .3); if (p > 0) statement(ctx, x, y - s * 1.2, .55 * backOut(p), (i - 2) * .08);
  }
} });
// S08 (L08): Boston: the naturalist at his table; sworn statements fly in through the window and stack up
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const d = S[8] - S[7], dr = drift(t, 2), cam = zoomAt(540, 720, 1.05 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  study(ctx, cam, t, { tableY: 900 });
  drawStick(ctx, C(SAVANT, { x: 330, y: 1010, s: 340, arms: { L: [.5, -.6], R: { ik: [.42, -.5] } }, face: { look: [1, 0], mouth: 'flat', brow: true, blink: blinkAt(t, 1.4) } }));
  deskCover(ctx, cam, 900);
  const n = Math.floor(clamp((t - wt(8, 11)) / (S[8] - wt(8, 11) - .2)) * 6);
  for (let i = 0; i < 6; i++) {
    const t0 = wt(8, 11) + i * .28, p = clamp((t - t0) / .5); if (p <= 0) continue;
    const x = lerp(900, 680, easeOut(p)), y = lerp(300, 880 - i * 14, easeOut(p)); statement(ctx, x, y, .6, (1 - p) * (i % 2 ? .8 : -.8) + (p >= 1 ? 1.57 : 0) * 0);
  }
  label(ctx, 'Linnaean Society of New England', 108, 1340, ramp(t, wt(8, 3), .25) * fadeOut(t, S[8]));
} });
// S09 (L09): the pile of statements beside an empty glass specimen jar; he peers in on "body" (neutral face)
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const d = S[9] - S[8], k = ease(clamp((t - wt(9, 6)) / .5)), dr = drift(t, 2), cam = zoomAt(lerp(500, 700, k), 760, 1.2 + .15 * k, dr[0], dr[1]);
  study(ctx, cam, t, { tableY: 900 });
  const bend = ramp(t, wt(9, 7), .35);
  drawStick(ctx, C(SAVANT, { x: 560, y: 1010, s: 300, lean: .25 * bend, arms: { L: [.4, -.4], R: [.4, -.4] }, face: { look: [1, .6 * bend], mouth: 'flat', brow: true, browUp: bend * .5 } }));
  deskCover(ctx, cam, 900);
  for (let i = 0; i < 9; i++) statement(ctx, 330 + (i % 2) * 8, 866 - i * 18, .8, 1.57 + (i % 3 - 1) * .05);
  rrect(ctx, 720, 700, 160, 200, 30); fillStroke(ctx, 'rgba(200,235,250,.55)', 7); rrect(ctx, 735, 680, 130, 30, 8); fillStroke(ctx, '#8a5530', 6);
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(745, 720, 16, 150);
  rrect(ctx, 745, 790, 110, 50, 6); fillStroke(ctx, '#fbf6e6', 4); text(ctx, 'EMPTY', 800, 816, 24, INK, null, 0, 'Poppins', 800);
} });
// S10 (L10): a coastal field six weeks later; the man in the straw hat walks in and lifts a rock on "rock"
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const d = S[10] - S[9], dr = drift(t, 2), cam = zoomAt(540, 820, 1.05 + .1 * ease(clamp(lt / d)), dr[0] + 20 * lt, dr[1]);
  field(ctx, cam, t, { hz: 560 });
  const tl = wt(10, 14), walk = clamp((t - S[9]) / (tl - S[9] - .2)), lift = ramp(t, tl, .5);
  const x = lerp(140, 470, walk), moving = walk < 1;
  const rx = 620, ry = 1000;
  drawStick(ctx, C(FARMER, { x, y: 1000, s: 340, lean: lift * .35, legs: moving ? walkLegs(t, 8) : { L: [.3, -.5], R: [.1, -.3] }, arms: moving ? walkArms(t, 8) : { L: { ik: [lerp(.35, .4, lift), lerp(-.1, -.35, lift)] }, R: { ik: [lerp(.45, .5, lift), lerp(-.1, -.38, lift)] } }, face: { look: [1, .5], mouth: 'flat', blink: blinkAt(t, 1.2) } }));
  ctx.save(); ctx.translate(rx, ry - lift * 120); ctx.rotate(-lift * .5);
  ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-70, -70); ctx.lineTo(10, -95); ctx.lineTo(90, -60); ctx.lineTo(100, 0); ctx.closePath(); fillStroke(ctx, '#9a9890', 7);
  ctx.fillStyle = 'rgba(255,255,255,.2)'; ellipse(ctx, -20, -60, 40, 12, -.2); ctx.fill(); ctx.restore();
  if (lift > 0) { ellipse(ctx, rx + 5, ry, 100, 22); ctx.fillStyle = 'rgba(70,50,30,.45)'; ctx.fill(); }
  label(ctx, 'six weeks later', 108, 330, ramp(t, wt(10, 0), .25) * fadeOut(t, S[10]));
  grassFront(ctx, 1280, lt * 30);
} });
// S11 (L11): close under the rock: a coiled dark snake with humps along its back; the man's wide eyes
SHOTS.push({ start: S[10], end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const d = S[11] - S[10], dr = drift(t, 2), cam = zoomAt(560, 860, 1.5 + .2 * ease(clamp(lt / d)), dr[0], dr[1]);
  field(ctx, cam, t, { hz: 480 });
  ellipse(ctx, 560, 960, 230, 60); ctx.fillStyle = 'rgba(90,60,30,.55)'; ctx.fill();
  const lift = ramp(t, wt(11, 3), .5), hl = ramp(t, wt(11, 6), .3);
  snakeBody(ctx, coilPts(560, 950, 150, 1.6, 12 * (1 + hl), lift), 30, { tongue: t % 1 < .3 });
  if (hl > 0) { for (let i = 0; i < 6; i++) { const a = i * .9 + .3, px = 560 + Math.cos(a) * 150, py = 950 + Math.sin(a) * 82 - 20; ctx.save(); ctx.globalAlpha = hl * (.5 + .5 * Math.sin(t * 6 + i)); circle(ctx, px, py, 16); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); } }
  drawStick(ctx, C(FARMER, { x: 740, y: 900, s: 260, flip: -1, lean: -.2, arms: { L: [1.6, -.5], R: [1.4, -.6] }, face: { eyes: 'wide', look: [-.6, .8], mouth: 'o', brow: true, browUp: 1 } }));
    grassFront(ctx, 1290, lt * 20);
} });
// S12 (L12): the man raises the pitchfork, a second man (silhouette) lifts a stone; the blow lands behind the tall grass
SHOTS.push({ start: S[11], end: S[12], tr: 'cut', draw(ctx, lt, t) {
  const d = S[12] - S[11], dr = drift(t, 2), tk = wt(12, 6), hit = t > tk ? 1 : 0;
  const sh = t > tk && t < tk + .25 ? shake(t, 8, 3) : [0, 0], cam = zoomAt(540, 780, 1.1 + .05 * ease(clamp(lt / d)), dr[0] + sh[0], dr[1] + sh[1]);
  field(ctx, cam, t, { hz: 520 });
  const raise = ramp(t, wt(12, 1), .4) * (1 - ramp(t, tk - .05, .12));
  const x = 380, y = 960, s = 330, hR = [lerp(.3, .2, raise), lerp(-.3, -.95, raise)], hL = [lerp(.28, .24, raise), lerp(-.5, -.75, raise)];
  drawStick(ctx, C(FARMER, { x, y, s, arms: { L: { ik: hL }, R: { ik: hR } }, lean: hit * .15, face: { look: [1, .5], mouth: 'flat', brow: true, browAng: .25 } }));
  { const a = cp(x, y, s, 1, hR[0], hR[1]), ang = lerp(.9, -1.1, raise); ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang); line(ctx, -60, 0, 260, 0, 12, '#a8703a'); line(ctx, 260, -30, 260, 30, 8, '#7d8087'); for (const o of [-26, 0, 26]) line(ctx, 260, o, 330, o, 7, '#7d8087'); ctx.restore(); }
  const st = ramp(t, wt(12, 11), .3);
  sil(ctx, 760, 950, 300, { flip: -1, arms: { L: [lerp(.4, 2.6, st), .2], R: [.3, -.1] } });
  { const p = cp(760, 950, 300, -1, -.25, -.5 - .5 * st); circle(ctx, p[0], p[1] - 10 * st, 30); fillStroke(ctx, '#9a9890', 6); }
  // tall grass in front of the spot where the snake lies
  ctx.save(); applyCam(ctx, cam, 1); const R = rng(12); for (let i = 0; i < 26; i++) { const gx = 430 + R() * 300, gy = 1040, gs = 80 + R() * 60; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + 10, gy - gs * .6, gx + (R() - .5) * 40, gy - gs); ctx.lineWidth = 10; ctx.strokeStyle = '#4f9a3e'; ctx.lineCap = 'round'; ctx.stroke(); } ctx.restore();
  if (t > tk) { const p = clamp((t - tk) / .8); puff(ctx, 580, 990 - p * 40, 50 + 50 * p, t, '#e8dcb8', 6, 1 - p); }
  grassFront(ctx, 1290, lt * 20);
} });
// S13 (L13): the village green on a training day: silhouettes crowd round a table with the snake; the man points;
// a thought cloud shows the giant serpent with a small snake beside it on "baby"
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const d = S[13] - S[12], dr = drift(t, 2), cam = zoomAt(540, 820, 1.05 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  village(ctx, cam, t, { hz: 700 });
  rrect(ctx, 330, 900, 420, 30, 6); fillStroke(ctx, '#a8703a', 6); line(ctx, 360, 930, 360, 1040, 10); line(ctx, 720, 930, 720, 1040, 10);
  snakeBody(ctx, humpPts(370, 890, 340, 6, 22, 0), 20);
  for (let i = 0; i < 6; i++) { const arrive = ramp(t, S[12] + i * .25, .6), side = i % 2 ? 1 : -1, x = 540 + side * (230 + Math.floor(i / 2) * 110) + side * (1 - arrive) * 400, s = 230 - Math.floor(i / 2) * 20; sil(ctx, x, 1000 - Math.floor(i / 2) * 25, s, { flip: -side, legs: arrive < 1 ? walkLegs(t + i, 8) : undefined, arms: arrive < 1 ? walkArms(t + i, 8) : { L: [.3, -.1], R: [.9, -1.6] } }); }
  drawStick(ctx, C(FARMER, { x: 840, y: 1010, s: 280, flip: -1, arms: { L: [.3, -.1], R: { ik: [.5, -.5] } }, face: { look: [-1, .4], mouth: 'smile' } }));
  thought(ctx, 560, 470, 520, 260, ramp(t, wt(13, 6), .3), c => {
    line(c, -230, 30, 230, 30, 6, '#2fb3d0');
    c.save(); c.translate(-20, 30); c.scale(.55, .55); serpentHumps(c, 0, 0, t, { n: 4, gap: 75, r: 32, dir: -1, head: true }); c.restore();
    const bp = ramp(t, wt(13, 13), .3); if (bp > 0) { c.save(); c.translate(150, 20); c.scale(backOut(bp), backOut(bp)); snakeBody(c, humpPts(-30, 0, 80, 3, 10, 0), 12); c.restore(); }
  });
  grassFront(ctx, 1290, lt * 20);
} });
// S14 (L14): Boston: the snake laid on the table; the naturalist makes a neat opening in its side (a flap line, no gore)
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const d = S[14] - S[13], dr = drift(t, 2), cam = zoomAt(560, 780, 1.15 + .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  study(ctx, cam, t, { tableY: 900 });
  drawStick(ctx, C(SAVANT, { x: 250, y: 1010, s: 320, lean: .2, arms: { L: { ik: [.42, -.42] }, R: { ik: [.5, -.36] } }, face: { look: [1, .6], mouth: 'flat', brow: true, browAng: .1 } }));
  deskCover(ctx, cam, 900);
  rrect(ctx, 360, 860, 560, 40, 8); fillStroke(ctx, '#f6f2ea', 6);   // cloth on the table
  const pts = humpPts(400, 860, 480, 8, 22, 0); snakeBody(ctx, pts, 24);
  const cut = ramp(t, wt(14, 4), .6);
  if (cut > 0) { const x0 = 560, x1 = lerp(560, 720, cut); line(ctx, x0, 858, x1, 856, 6, '#f2d9a0'); }
  const hand = cp(250, 1010, 320, 1, .5, -.36); ctx.save(); ctx.translate(lerp(hand[0], 560 + 160 * cut, .6), lerp(hand[1], 840, .6)); ctx.rotate(.6); line(ctx, 0, 0, 0, -60, 8, '#8a5530'); line(ctx, 0, 0, 0, 24, 6, '#cfd3d8'); ctx.restore();
  label(ctx, 'Boston', 108, 330, ramp(t, wt(14, 1), .25) * fadeOut(t, S[14]));
} });
// S15 (L15): close on the snake: each hump lights up in turn as a counter runs to 40
SHOTS.push({ start: S[14], end: S[15], tr: 'cut', draw(ctx, lt, t) {
  const d = S[15] - S[14], dr = drift(t, 2), cam = zoomAt(540, 800, 1.0 + .06 * ease(clamp(lt / d)), dr[0] - 20 * lt, dr[1]);
  study(ctx, cam, t, { tableY: 940 });
  rrect(ctx, 40, 880, 1000, 60, 8); fillStroke(ctx, '#f6f2ea', 6);
  const N = 40, pts = humpPts(70, 900, 940, N / 2, 50, 0); snakeBody(ctx, pts, 20);
  const cnt = Math.round(N * clamp((t - wt(15, 1)) / (wt(15, 3) - wt(15, 1) + .2)));
  for (let i = 0; i < cnt; i++) { const u = (i + .5) / N, x = 70 + u * 940, y = 900 - 50 * Math.abs(Math.sin(Math.PI * (N / 2) * u)); circle(ctx, x, y - 12, 7); ctx.fillStyle = '#ffd23a'; ctx.fill(); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); rrect(ctx, 380, 380, 320, 180, 30); fillStroke(ctx, '#fbf6e6', 8); text(ctx, String(cnt), 540, 470, 120, INK, null, 0, 'Poppins', 800); ctx.restore();
  label(ctx, '40 humps', 108, 1340, ramp(t, wt(15, 3), .25) * fadeOut(t, S[15]));
} });
// S16 (L16): a name card on a stand; a stamp comes down on "name": NEW GENUS, Scoliophis atlanticus
SHOTS.push({ start: S[15], end: S[16], tr: 'cut', draw(ctx, lt, t) {
  const d = S[16] - S[15], tn = wt(16, 7), dr = drift(t, 2), sh = t > tn && t < tn + .2 ? shake(t, 7, 3) : [0, 0];
  const cam = zoomAt(540, 760, 1.15 + .1 * ease(clamp(lt / d)), dr[0] + sh[0], dr[1] + sh[1]);
  study(ctx, cam, t, { tableY: 940 });
  snakeBody(ctx, humpPts(200, 925, 360, 6, 20, 0), 18);
  rrect(ctx, 340, 470, 560, 330, 14); fillStroke(ctx, '#fbf6e6', 8);
  text(ctx, 'Scoliophis', 620, 590, 64, INK, null, 0, 'Poppins', 800); text(ctx, 'atlanticus', 620, 670, 56, '#5a4a6a', null, 0, 'Poppins', 700);
  line(ctx, 400, 630, 840, 630, 4, 'rgba(60,50,60,.3)');
  const st = clamp((t - (tn - .25)) / .25);
  if (t > tn) { ctx.save(); ctx.translate(780, 500); ctx.rotate(-.18); ctx.globalAlpha = .9; rrect(ctx, -150, -42, 300, 84, 10); ctx.lineWidth = 9; ctx.strokeStyle = '#c8322c'; ctx.stroke(); text(ctx, 'NEW GENUS', 0, 2, 50, '#c8322c', null, 0, 'Poppins', 800); ctx.restore(); }
  if (st < 1 || t < tn + .3) { const sy = t < tn ? lerp(120, 420, easeIn(st)) : lerp(420, 160, clamp((t - tn - .05) / .3)); rrect(ctx, 720, sy - 110, 120, 100, 12); fillStroke(ctx, '#8a5530', 7); rrect(ctx, 700, sy - 10, 160, 30, 6); fillStroke(ctx, '#c8322c', 6); }
} });
// S17 (L17): the naturalist writes with a quill; beside him a drawing shows the humps rising and falling up and down
SHOTS.push({ start: S[16], end: S[17], tr: 'cut', draw(ctx, lt, t) {
  const d = S[17] - S[16], dr = drift(t, 2), cam = zoomAt(540, 760, 1.1 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  study(ctx, cam, t, { tableY: 940 });
  drawStick(ctx, C(SAVANT, { x: 240, y: 1050, s: 320, arms: { L: [.5, -.5], R: { ik: [.42, -.45] } }, face: { look: [1, .4], mouth: t > wt(17, 5) ? 'smile' : 'flat', brow: true } }));
  deskCover(ctx, cam, 940);
  const q = cp(240, 1050, 320, 1, .42, -.45); ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-.5 + Math.sin(t * 14) * .08); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -80, 10, -150); ctx.quadraticCurveTo(-10, -80, 0, 0); fillStroke(ctx, '#fbf6e6', 4); ctx.restore();
  // the board: sea serpent moving up and down, with arrows
  rrect(ctx, 470, 380, 520, 420, 16); fillStroke(ctx, '#fbf6e6', 8);
  ctx.save(); rrect(ctx, 470, 380, 520, 420, 16); ctx.clip();
  ctx.fillStyle = '#9fdcef'; ctx.fillRect(470, 640, 520, 200); line(ctx, 470, 640, 990, 640, 5, '#2f8fb0');
  const sw = ramp(t, wt(17, 9), .3), ph = t * 4 * (.3 + sw);
  snakeBody(ctx, humpPts(500, 640, 440, 4, 60 + 20 * Math.sin(ph), ph), 22, { col: '#3b3f4d' });
  ctx.restore();
  const ar = ramp(t, wt(17, 10), .3); if (ar > 0) { ctx.save(); ctx.globalAlpha = ar; for (const [ax, dir] of [[560, -1], [900, 1]]) { line(ctx, ax, 540, ax, 540 + dir * 70, 10, '#e0392f'); path(ctx, [[ax - 20, 540 + dir * 60], [ax + 20, 540 + dir * 60], [ax, 540 + dir * 95]]); fillStroke(ctx, '#e0392f', 4); } ctx.restore(); }
} });
// S18 (L18): a framed family picture on the wall: the giant in the harbour, an arrow to the little snake; he beams
SHOTS.push({ start: S[17], end: S[18], tr: 'cut', draw(ctx, lt, t) {
  const d = S[18] - S[17], dr = drift(t, 2), cam = zoomAt(560, 700, 1.1 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  study(ctx, cam, t, { tableY: 980 });
  drawStick(ctx, C(SAVANT, { x: 220, y: 1090, s: 330, arms: { L: [.3, -.1], R: { ik: [.5, -.75] } }, face: { eyes: t > wt(18, 10) ? 'happy' : 'normal', look: [1, -.3], mouth: t > wt(18, 10) ? 'grin' : 'smile', brow: true } }));
  deskCover(ctx, cam, 980);
  rrect(ctx, 420, 300, 540, 560, 14); fillStroke(ctx, '#d9a84a', 14);
  ctx.save(); rrect(ctx, 440, 320, 500, 520, 6); ctx.clip();
  ctx.fillStyle = '#bfe6f8'; ctx.fillRect(440, 320, 500, 260); ctx.fillStyle = '#2fb3d0'; ctx.fillRect(440, 580, 500, 80);
  serpentHumps(ctx, 820, 580, t, { n: 4, gap: 70, r: 28, dir: -1, head: true });
  ctx.fillStyle = '#8cce5e'; ctx.fillRect(440, 660, 500, 200);
  const ap = ramp(t, wt(18, 8), .4); if (ap > 0) { line(ctx, 690, 600, 690, 600 + 120 * ap, 10, '#e0392f'); if (ap > .9) { path(ctx, [[670, 710], [710, 710], [690, 740]]); fillStroke(ctx, '#e0392f', 4); } }
  snakeBody(ctx, humpPts(610, 790, 170, 4, 14, 0), 14);
  ctx.restore();
  label(ctx, 'parent?', 560, 1340, ramp(t, wt(18, 10), .25) * fadeOut(t, S[18]));
} });
// S19 (L19): decades later: a dusty museum shelf; a hand (no face) lifts down the old jar; dust puffs
SHOTS.push({ start: S[18], end: S[19], tr: 'whip', draw(ctx, lt, t) {
  const d = S[19] - S[18], dr = drift(t, 2), cam = zoomAt(540, 760, 1.1 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  applyCam(ctx, cam, .3); ctx.fillStyle = '#e9d2a6'; ctx.fillRect(-900, -600, 2900, 2600);
  rrect(ctx, 760, 160, 240, 360, 10); fillStroke(ctx, '#8ed2f5', 8); line(ctx, 880, 160, 880, 520, 8, INK); ctx.save(); ctx.globalAlpha = .25; path(ctx, [[760, 160], [1000, 160], [700, 1100], [300, 1100]]); ctx.fillStyle = '#fff8d8'; ctx.fill(); ctx.restore();
  applyCam(ctx, cam, 1);
  deskCover(ctx, cam, 900);
  for (const sy of [520]) { rrect(ctx, 40, sy, 1000, 30, 4); fillStroke(ctx, '#8a5530', 7); }
  const jars = [[120, 520, '#c9e7c3'], [300, 520, '#e7d9c3'], [820, 900, '#e0c9e7'], [150, 900, '#c3dbe7']];
  for (const [jx, jy, c] of jars) { rrect(ctx, jx, jy - 150, 110, 150, 20); fillStroke(ctx, c, 6); rrect(ctx, jx + 10, jy - 170, 90, 24, 6); fillStroke(ctx, '#8a5530', 5); }
  const lift = ease(clamp((t - wt(19, 7)) / .8)), jx = 520, jy = lerp(900, 760, lift);
  rrect(ctx, jx - 80, jy - 200, 160, 200, 26); fillStroke(ctx, 'rgba(210,235,225,.75)', 7);
  ctx.save(); rrect(ctx, jx - 80, jy - 200, 160, 200, 26); ctx.clip(); snakeBody(ctx, coilPts(jx, jy - 90, 50, 1.4, 6, .3), 14); ctx.restore();
  rrect(ctx, jx - 66, jy - 222, 132, 28, 7); fillStroke(ctx, '#8a5530', 6);
  ctx.save(); ctx.globalAlpha = .35 * (1 - lift); ctx.fillStyle = '#b9a98a'; rrect(ctx, jx - 80, jy - 200, 160, 200, 26); ctx.fill(); ctx.restore();   // dust, wiped as it is lifted
  const hx = lerp(1150, jx + 70, ease(clamp((t - S[18]) / .9))); line(ctx, hx + 400, jy - 60, hx, jy - 100, 46, SIL); circle(ctx, hx, jy - 100, 34); ctx.fillStyle = SIL; ctx.fill();
  if (lift > 0 && lift < 1) puff(ctx, jx, 900, 60 * lift, t, '#e6dcc6', 8, 1 - lift);
  label(ctx, 'decades later', 108, 330, ramp(t, wt(19, 0), .25) * fadeOut(t, S[19]));
} });
// S20 (L20): an open field guide: the specimen matches the picture of a common black snake; a green tick on "black snake"
SHOTS.push({ start: S[19], end: S[20], tr: 'cut', draw(ctx, lt, t) {
  const d = S[20] - S[19], dr = drift(t, 2), cam = zoomAt(540, 760, 1.1 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  study(ctx, cam, t, { tableY: 960 });
  rrect(ctx, 120, 360, 840, 560, 16); fillStroke(ctx, '#fbf6e6', 8); line(ctx, 540, 360, 540, 920, 6, 'rgba(60,50,60,.35)');
  text(ctx, 'the specimen', 330, 430, 38, '#5a4a6a', null, 0, 'Poppins', 700);
  text(ctx, 'black snake', 750, 430, 38, '#5a4a6a', null, 0, 'Poppins', 700);
  snakeBody(ctx, humpPts(170, 680, 320, 5, 26, 0), 22);
  snakeBody(ctx, humpPts(590, 680, 320, 1, 6, 0).map((p, i) => [p[0], 680 + 30 * Math.sin(i * .16)]), 22);
  const ok = ramp(t, wt(20, 4), .3); if (ok > 0) { ctx.save(); ctx.translate(540, 820); ctx.scale(backOut(ok), backOut(ok)); path(ctx, [[-70, 0], [-20, 50], [80, -60]], false); ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 20; ctx.strokeStyle = '#3fa35b'; ctx.stroke(); ctx.restore(); }
  label(ctx, 'common black snake', 108, 1340, ramp(t, wt(20, 3), .25) * fadeOut(t, S[20]));
} });
// S21 (L21): see-through view of the specimen: the spine's bones bend and bulge; red rings on the sick bones
SHOTS.push({ start: S[20], end: S[21], tr: 'cut', draw(ctx, lt, t) {
  const d = S[21] - S[20], dr = drift(t, 2), cam = zoomAt(540, 780, 1.2 + .12 * ease(clamp(lt / d)), dr[0] - 20 * lt, dr[1]);
  study(ctx, cam, t, { tableY: 1000 });
  rrect(ctx, 80, 480, 920, 440, 20); fillStroke(ctx, '#1f4a6a', 8);
  const pts = humpPts(130, 760, 820, 5, 90, 0);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; path(ctx, pts, false); ctx.lineWidth = 60; ctx.strokeStyle = 'rgba(160,210,240,.25)'; ctx.stroke(); ctx.restore();
  for (let i = 2; i < pts.length - 2; i += 3) { const [x, y] = pts[i]; ellipse(ctx, x, y, 11, 16); fillStroke(ctx, '#f4f1ea', 4); }
  const sick = ramp(t, wt(21, 5), .3);
  if (sick > 0) { for (let k = 0; k < 5; k++) { const u = (k + .5) / 5, x = 130 + u * 820, y = 760 - 90; ctx.save(); ctx.globalAlpha = sick * (.6 + .4 * Math.sin(t * 6 + k)); circle(ctx, x, y, 36); ctx.lineWidth = 9; ctx.strokeStyle = '#ff4a3a'; ctx.stroke(); ctx.restore(); } }
  label(ctx, 'diseased spine', 108, 1340, ramp(t, wt(21, 5), .25) * fadeOut(t, S[21]));
} });
// S22 (L22): the harbour again: the humps sink away and a humpback whale lifts its jaw out of the water, scooping fish;
// its back and hump roll like the serpent's humps (a guess about the sea serpent stories, labelled as a guess)
SHOTS.push({ start: S[21], end: S[22], tr: 'whip', draw(ctx, lt, t) {
  const d = S[22] - S[21], dr = drift(t, 2), pull = ease(clamp((t - wt(22, 12)) / 1.5));
  const cam = zoomAt(560, 820, lerp(1.2, 1.0, pull), dr[0], dr[1]);
  harbour(ctx, cam, t, { hz: 600 });
  const up = ramp(t, wt(22, 12), .6), jaw = ramp(t, wt(22, 14), .5);
  if (up < 1) serpentHumps(ctx, 760, 900, t, { rise: 1 - up, n: 4, gap: 110, r: 40, dir: -1, head: false });
  if (up > 0) { ctx.save(); ctx.translate(0, (1 - up) * 160); humpback(ctx, 480, 930, .9, t, jaw); ctx.restore(); }
  for (const [bx, by, bs] of [[130, 700, .22]]) drawShip(ctx, bx, by, bs, t, { ph: 2 });
  label(ctx, 'an old whaler\'s guess', 108, 330, ramp(t, wt(22, 2), .25) * fadeOut(t, S[22]));
  seaFront(ctx, t);
} });

// S23 (L23): the last image, the consequence: back on the Boston shelf, the jar with the black snake and its name
// card; a red line strikes the name out on "struck"
SHOTS.push({ start: S[22], end: S[23], tr: 'whip', draw(ctx, lt, t) {
  const d = S[23] - S[22], dr = drift(t, 2), cam = zoomAt(560, 700, 1.05 + .14 * ease(clamp(lt / d)), dr[0], dr[1]);
  study(ctx, cam, t, { tableY: 940 });
  const jx = 300, jy = 930;
  rrect(ctx, jx - 110, jy - 280, 220, 280, 34); fillStroke(ctx, 'rgba(210,235,225,.75)', 8);
  ctx.save(); rrect(ctx, jx - 110, jy - 280, 220, 280, 34); ctx.clip(); snakeBody(ctx, coilPts(jx, jy - 130, 70, 1.4, 8, .3), 18); ctx.restore();
  rrect(ctx, jx - 90, jy - 310, 180, 36, 9); fillStroke(ctx, '#8a5530', 7);
  rrect(ctx, 470, 420, 520, 330, 14); fillStroke(ctx, '#fbf6e6', 8);
  text(ctx, 'Scoliophis', 730, 540, 64, INK, null, 0, 'Poppins', 800); text(ctx, 'atlanticus', 730, 620, 56, '#5a4a6a', null, 0, 'Poppins', 700);
  text(ctx, 'NEW GENUS', 730, 700, 34, '#c8322c', null, 0, 'Poppins', 800);
  const sk = ease(clamp((t - wt(23, 10)) / .4));
  if (sk > 0) { line(ctx, 520, 585, lerp(520, 940, sk), lerp(585, 560, sk), 20, INK); line(ctx, 520, 585, lerp(520, 940, sk), lerp(585, 560, sk), 12, '#e0392f'); }
  const pen = ramp(t, wt(23, 2), .3); if (pen > 0) { const px = lerp(520, 940, sk), py = lerp(585, 560, sk); ctx.save(); ctx.globalAlpha = pen; ctx.translate(px + 10, py - 10); ctx.rotate(.6); rrect(ctx, -12, -150, 24, 150, 8); fillStroke(ctx, '#c8322c', 6); path(ctx, [[-12, 0], [12, 0], [0, 26]]); fillStroke(ctx, '#f6f2ea', 5); ctx.restore(); }
} });

// ---------- sound ----------
bed('sea_waves_gulls', 0, S[7], .14);
bed('room_tone_paper', S[7], S[9], .12);
bed('farm_birds', S[9], S[13], .12);
bed('room_tone_paper', S[13], S[21], .12);
bed('sea_waves_gulls', S[21], S[22], .14);
bed('room_tone_paper', S[22], END, .12);
tension(S[3], S[6]);
sfx('rifle_pop_muffled', wt(4, 4), .35);
sfx('soft_thud', wt(5, 4), .25);
sfx('paper_flap', wt(8, 11), .25);
sfx('soft_thud', wt(10, 16), .3);
sfx('soft_thud', wt(12, 6), .3);
sfx('pen_scratch_soft', wt(17, 2), .25);
sfx('stamp_thump', wt(16, 7), .35);
sfx('page_flip', wt(20, 0), .25);
sfx('soft_chime', wt(20, 4), .25);
sfx('bucket_pour_slosh', wt(22, 14), .3);
sfx('pen_scratch_soft', wt(23, 10), .3);
