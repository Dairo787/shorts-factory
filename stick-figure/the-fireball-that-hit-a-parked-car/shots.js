// ---------- The fireball that hit a parked car (Peekskill, 9 October 1992): 20 lines, one shot per line ----------
// Cuts land on the first word of each line. Faces: TEEN (the car owner, unnamed) and SCI (a scientist) only;
// the people filming at the games are faceless silhouettes; the tow-truck window is dark.
const END = VOICE_END;
const S = [0, ...Array.from({ length: 19 }, (_, i) => cutAt(wt(i + 2, 0))), END];
const SHOTS = [];

// ---- cast ----
HATS.ponytail = (ctx, hx, hy, hr, lw) => {   // brown hair on top, a ponytail to the left, yellow headband
  ctx.beginPath(); ctx.ellipse(hx - hr * 1.05, hy - hr * .05, hr * .32, hr * .55, .5, 0, TAU); fillStroke(ctx, '#7a4a26', lw);
  ctx.beginPath(); ctx.arc(hx, hy, hr + .004, Math.PI + .25, -.25); ctx.quadraticCurveTo(hx, hy - hr * .55, hx - hr * .97, hy - hr * .25); ctx.closePath(); fillStroke(ctx, '#7a4a26', lw);
  ctx.beginPath(); ctx.arc(hx, hy, hr + .004, Math.PI + .55, -.55); ctx.lineWidth = .028; ctx.strokeStyle = '#f2c230'; ctx.stroke();
  ctx.beginPath(); ctx.arc(hx, hy, hr + .004, Math.PI + .55, -.55); ctx.lineWidth = lw * .6; ctx.strokeStyle = INK; ctx.stroke();
};
HATS.specs = (ctx, hx, hy, hr, lw) => {      // grey hair tufts and round glasses (the scientist)
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + sx * hr * .8, hy - hr * .55, hr * .3, hr * .2, sx * .6, 0, TAU); fillStroke(ctx, '#c9c6cf', lw * .8); }
  for (const sx of [-1, 1]) { circle(ctx, hx + sx * .072, hy - .005, .058); ctx.lineWidth = .014; ctx.strokeStyle = INK; ctx.stroke(); }
  line(ctx, hx - .014, hy - .01, hx + .014, hy - .01, .012);
};
function coatTorso(ctx, { tw, tTop }) {      // white lab coat open over a blue shirt
  ctx.fillStyle = '#5b8de0'; ctx.beginPath(); ctx.moveTo(-.04, tTop); ctx.lineTo(.04, tTop); ctx.lineTo(.02, -.3); ctx.lineTo(-.02, -.3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(34,28,34,.5)'; ctx.lineWidth = .008; ctx.beginPath(); ctx.moveTo(-.04, tTop); ctx.lineTo(-.02, -.3); ctx.moveTo(.04, tTop); ctx.lineTo(.02, -.3); ctx.stroke();
  rrect(ctx, .05, tTop + .1, .045, .035, .006); ctx.fillStyle = 'rgba(34,28,34,.15)'; ctx.fill();
}
const TEEN = { cols: ['#2fb3a3', '#2fb3a3'], belt: false, hat: 'ponytail' };
const SCI = { cols: ['#f7f5ef', '#f7f5ef'], belt: false, hat: 'specs', outfit: coatTorso };

// ---- sky, fireball, stars ----
function duskSky(ctx, y0 = -1600, y1 = 900) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#26337a'); g.addColorStop(.55, '#5a56bd'); g.addColorStop(.85, '#c27bb0'); g.addColorStop(1, '#f2a37c');
  ctx.fillStyle = g; ctx.fillRect(-2500, y0 - 3000, 6100, y1 - y0 + 5000);
}
function stars(ctx, x0, y0, x1, y1, n, seed, t = 0) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, R()), y = lerp(y0, y1, R()), r = 1.5 + R() * 3, tw = .55 + .45 * Math.sin(t * 3 + i); circle(ctx, x, y, r); ctx.fillStyle = `rgba(255,255,240,${tw})`; ctx.fill(); }
}
function greenWash(ctx, a) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(110,255,150,${.22 * a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
// fireball: head at (x, y) moving in direction ang; tail of length len; head radius r
function fireball(ctx, x, y, ang, len, r, a = 1, t = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  const bx = -Math.cos(ang), by = -Math.sin(ang), nx = -by, ny = bx;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * .2, x, y, r * 6); g.addColorStop(0, 'rgba(210,255,200,.9)'); g.addColorStop(.3, 'rgba(110,240,140,.35)'); g.addColorStop(1, 'rgba(80,220,120,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
  ctx.restore();
  // tail: tapered, flickering
  const fl = 1 + .08 * Math.sin(t * 40);
  const tl = ctx.createLinearGradient(x, y, x + bx * len, y + by * len); tl.addColorStop(0, 'rgba(235,255,220,.95)'); tl.addColorStop(.25, 'rgba(120,240,140,.8)'); tl.addColorStop(1, 'rgba(60,200,120,0)');
  ctx.beginPath(); ctx.moveTo(x + nx * r * .9 * fl, y + ny * r * .9 * fl); ctx.quadraticCurveTo(x + bx * len * .4 + nx * r * .6, y + by * len * .4 + ny * r * .6, x + bx * len, y + by * len);
  ctx.quadraticCurveTo(x + bx * len * .4 - nx * r * .6, y + by * len * .4 - ny * r * .6, x - nx * r * .9 * fl, y - ny * r * .9 * fl); ctx.closePath(); ctx.fillStyle = tl; ctx.fill();
  circle(ctx, x, y, r); fillStroke(ctx, '#f4fff0', Math.max(3, r * .16), '#2f8f55');
  circle(ctx, x - r * .25, y - r * .25, r * .35); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.restore();
}
function moonDisc(ctx, x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, r * .5, x, y, r * 3.5); g.addColorStop(0, 'rgba(255,250,220,.5)'); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ctx.restore();
  circle(ctx, x, y, r); fillStroke(ctx, '#fbf6dc', 6);
  for (const [dx, dy, rr] of [[-.3, -.2, .18], [.25, .1, .22], [-.05, .4, .12], [.35, -.35, .1]]) { circle(ctx, x + dx * r, y + dy * r, rr * r); ctx.fillStyle = '#e6dfbd'; ctx.fill(); }
  ctx.restore();
}

// lit town below a night sky: hills, rooftops with lit windows, trees, a lawn; y = rooftop line; camX for parallax
function townStrip(ctx, y, camX = 0, seed = 1) {
  ctx.fillStyle = '#4a4f8a'; ctx.beginPath(); ctx.moveTo(-1500, y + 40); for (let x = -1500; x <= 3500; x += 50) ctx.lineTo(x - camX * .3, y - 60 - 40 * Math.abs(Math.sin(x * .004 + seed))); ctx.lineTo(3500, y + 40); ctx.closePath(); ctx.fill();
  const R = rng(seed);
  for (let i = 0; i < 16; i++) {
    const x = -900 + i * 230 + R() * 60 - camX * .6, w = 150 + R() * 60, h = 110 + R() * 70, by = y + 120, cols = ['#d97a5a', '#e8b25a', '#8fb0d8', '#c98fd0'];
    if (x < -500 || x > 1600) { R(); R(); continue; }
    ctx.beginPath(); ctx.moveTo(x - 15, by - h); ctx.lineTo(x + w / 2, by - h - 70); ctx.lineTo(x + w + 15, by - h); ctx.closePath(); fillStroke(ctx, '#6b3f4f', 5);
    rrect(ctx, x, by - h, w, h, 4); fillStroke(ctx, cols[i % 4], 5);
    for (let k = 0; k < 2; k++) { rrect(ctx, x + 22 + k * (w - 74), by - h + 25, 30, 30, 4); fillStroke(ctx, R() < .7 ? '#ffe9a8' : '#3d4a7a', 4); }
    if (R() < .5) treeTop(ctx, x + w + 30, by + 10, 50, i, .6);
  }
  ctx.fillStyle = '#4f9a54'; ctx.fillRect(-1500, y + 120, 5000, 2600); line(ctx, -1500, y + 120, 3500, y + 120, 5);
  grassTufts(ctx, camX, y + 160, y + 700, 1, seed + 3, 22);
  ctx.fillStyle = '#4c4a55'; ctx.fillRect(-1500, y + 420, 5000, 260); line(ctx, -1500, y + 420, 3500, y + 420, 5); line(ctx, -1500, y + 680, 3500, y + 680, 5);
  for (let x = -1500; x < 3500; x += 160) { ctx.fillStyle = '#f2d24a'; ctx.fillRect(x - ((camX * 1) % 160), y + 545, 80, 10); }
  ctx.fillStyle = '#4f9a54'; ctx.fillRect(-1500, y + 680, 5000, 2600);
}
// ---- football field at dusk under floodlights (S01) ----
function floodPole(ctx, x, base, h, on = 1) {
  rrect(ctx, x - 10, base - h, 20, h, 6); fillStroke(ctx, '#6d7380', 5);
  rrect(ctx, x - 70, base - h - 60, 140, 70, 10); fillStroke(ctx, '#4a4f5a', 6);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { circle(ctx, x - 45 + i * 45, base - h - 40 + j * 30, 12); fillStroke(ctx, '#fffbe0', 4); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .28 * on;
  ctx.beginPath(); ctx.moveTo(x - 60, base - h - 10); ctx.lineTo(x + 60, base - h - 10); ctx.lineTo(x + (540 - x) * 1.2 + 260, base + 260); ctx.lineTo(x + (540 - x) * 1.2 - 260, base + 260); ctx.closePath(); ctx.fillStyle = '#fff6c8'; ctx.fill(); ctx.restore();
}
function fieldScene(ctx, t) {
  duskSky(ctx, -1800, 820);
  stars(ctx, -400, -1700, 1500, 400, 70, 3, t);
  // distant trees and far stands
  ctx.fillStyle = '#2f3b5e'; ctx.beginPath(); ctx.moveTo(-500, 830); for (let x = -500; x <= 1600; x += 40) ctx.lineTo(x, 790 - 30 * Math.abs(Math.sin(x * .013)) - 14 * Math.sin(x * .05)); ctx.lineTo(1600, 830); ctx.closePath(); ctx.fill();
  rrect(ctx, -200, 760, 1480, 90, 10); fillStroke(ctx, '#7c6f9e', 5);
  for (let r = 0; r < 3; r++) line(ctx, -190, 785 + r * 24, 1270, 785 + r * 24, 4, 'rgba(255,255,255,.3)');
  // field (perspective)
  ctx.beginPath(); ctx.moveTo(60, 850); ctx.lineTo(1020, 850); ctx.lineTo(1500, 1500); ctx.lineTo(-420, 1500); ctx.closePath(); fillStroke(ctx, '#4fb85a', 6);
  ctx.save(); ctx.clip(); for (let i = 0; i < 9; i++) { const u = i / 8, y0 = 850, y1 = 1500; ctx.beginPath(); ctx.moveTo(lerp(60, 1020, u), y0); ctx.lineTo(lerp(-420, 1500, u), y1); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 8; i += 2) { ctx.beginPath(); const u0 = i / 8, u1 = (i + 1) / 8; ctx.moveTo(lerp(60, 1020, u0), 850); ctx.lineTo(lerp(60, 1020, u1), 850); ctx.lineTo(lerp(-420, 1500, u1), 1500); ctx.lineTo(lerp(-420, 1500, u0), 1500); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // players as small faceless shapes running across
  for (let i = 0; i < 8; i++) { const team = i % 2, x = 200 + i * 95 + Math.sin(t * 2 + i) * 40 + (team ? 1 : -1) * t * 20, y = 950 + (i * 37) % 160; drawStick(ctx, { x, y, s: 70, sil: team ? '#d8443a' : '#f2f2f2', hat: 'none', legs: walkLegs(t + i, 12), arms: walkArms(t + i, 12) }); }
  floodPole(ctx, 40, 860, 620); floodPole(ctx, 1040, 860, 620);
  // near stands (rows) below the field
  ctx.fillStyle = '#5d5381'; ctx.fillRect(-500, 1480, 2100, 900);
  for (let r = 0; r < 6; r++) { line(ctx, -500, 1500 + r * 70, 1600, 1500 + r * 70, 8, '#3f3760'); }
}
function camcorder(ctx, x, y, s, ang, rec = 1, t = 0) {   // (x, y) = grip; points along ang
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -60, -40, 120, 70, 14); fillStroke(ctx, '#3a3d46', 6);
  rrect(ctx, 55, -28, 40, 46, 8); fillStroke(ctx, '#2a2c33', 6); circle(ctx, 95, -5, 18); fillStroke(ctx, '#7fd0ff', 5); circle(ctx, 90, -10, 5); ctx.fillStyle = '#fff'; ctx.fill();
  rrect(ctx, -50, -58, 50, 20, 6); fillStroke(ctx, '#55596a', 5);
  if (rec && Math.sin(t * 6) > -.3) { circle(ctx, -40, -20, 8); ctx.fillStyle = '#ff3b2f'; ctx.fill(); }
  ctx.restore();
}

// ---- Peekskill street at evening (S06-S11) ----
function houseScene(ctx, t, o = {}) {
  duskSky(ctx, -1400, 1000);
  stars(ctx, -600, -1300, 1700, 300, 60, 8, t);
  if (o.trail) fireball(ctx, o.trail[0], o.trail[1], .5, 700, 18, o.trailA == null ? 1 : o.trailA, t);
  // neighbour trees
  for (const [x, r, sd] of [[-120, 120, 2], [1180, 140, 5]]) treeTop(ctx, x, 880, r, sd, .6);
  // house
  ctx.beginPath(); ctx.moveTo(80, 520); ctx.lineTo(380, 300); ctx.lineTo(680, 520); ctx.closePath(); fillStroke(ctx, '#a44a3f', 7);
  rrect(ctx, 110, 510, 540, 470, 6); fillStroke(ctx, '#f0d9a8', 7);
  ctx.save(); rrect(ctx, 110, 510, 540, 470, 6); ctx.clip(); ctx.fillStyle = 'rgba(40,20,60,.18)'; ctx.fillRect(470, 500, 200, 500); for (let y = 540; y < 980; y += 40) line(ctx, 110, y, 650, y, 3, 'rgba(120,80,40,.25)'); ctx.restore();
  // window with the living room inside
  rrect(ctx, 170, 590, 300, 230, 8); fillStroke(ctx, '#ffe9a8', 7);
  ctx.save(); rrect(ctx, 170, 590, 300, 230, 8); ctx.clip();
  ctx.fillStyle = '#ffe2a0'; ctx.fillRect(170, 590, 300, 230);
  if (o.room) o.room(ctx);
  ctx.restore();
  line(ctx, 320, 590, 320, 820, 6); line(ctx, 170, 705, 470, 705, 6);
  rrect(ctx, 170, 590, 300, 230, 8); fillStroke(ctx, null, 7);
  // door
  const dOpen = o.door || 0;
  rrect(ctx, 520, 700, 100, 280, 6); fillStroke(ctx, '#ffe2a0', 6);
  ctx.save(); ctx.translate(520, 700); ctx.scale(1 - .8 * dOpen, 1); rrect(ctx, 0, 0, 100, 280, 6); fillStroke(ctx, '#3f6fb8', 6); circle(ctx, 82, 150, 8); ctx.fillStyle = '#e8c04a'; ctx.fill(); ctx.restore();
  // lawn, driveway, street
  ctx.fillStyle = '#5aa65a'; ctx.fillRect(-900, 975, 2900, 1200);
  ctx.beginPath(); ctx.moveTo(640, 975); ctx.lineTo(1300, 975); ctx.lineTo(1700, 1700); ctx.lineTo(560, 1700); ctx.closePath(); fillStroke(ctx, '#cdbb98', 6); gravel(ctx, 700, 990, 1500, 1490, 140, 31);
  ctx.fillStyle = '#4c4a55'; ctx.fillRect(-900, 1500, 2900, 300); line(ctx, -900, 1500, 2000, 1500, 6); line(ctx, -900, 1800, 2000, 1800, 6);
  ctx.fillStyle = '#5aa65a'; ctx.fillRect(-900, 1800, 2900, 1600); grassTufts(ctx, 0, 1830, 2400, 1, 9, 30);
  for (let x = -900; x < 2000; x += 160) { ctx.fillStyle = '#f2d24a'; ctx.fillRect(x, 1640, 80, 12); }
  // street lamp
  rrect(ctx, 1010, 520, 16, 470, 5); fillStroke(ctx, '#5b6168', 4); circle(ctx, 1018, 510, 26); fillStroke(ctx, '#fff3b0', 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(1018, 510, 10, 1018, 510, 260); g.addColorStop(0, 'rgba(255,240,170,.45)'); g.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = g; ctx.fillRect(758, 250, 520, 520); ctx.restore();
}
function livingRoom(ctx, t, o = {}) {   // inside the window: the teen on a sofa, the TV glow to the right
  ctx.fillStyle = '#e7c98c'; ctx.fillRect(170, 590, 300, 230);
  rrect(ctx, 190, 735, 190, 60, 14); fillStroke(ctx, '#c4573f', 5);
  rrect(ctx, 400, 715, 80, 60, 6); fillStroke(ctx, '#3a3d46', 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(120,190,255,${.25 + .1 * Math.sin(t * 9)})`; ctx.fillRect(330, 590, 140, 230); ctx.restore();
  drawStick(ctx, C(TEEN, { x: 285, y: 805, s: 150, shadow: false, legs: { L: [1.4, -1.4], R: [1.4, -1.4] }, arms: { L: [.4, -.6], R: [.4, -.6] }, headTilt: o.tilt || 0,
    face: o.face || { eyes: 'normal', look: [.8, 0], mouth: 'flat', blink: (t % 3.1 < .12) ? 1 : 0 } }));
}
// red car facing right (rear = left); dent on the trunk when dent > 0
function redCar(ctx, x, y, L, o = {}) {
  carSide(ctx, x, y, L, { col: '#e0392f', wheel: o.wheel || 0, bob: o.bob || 0 });
  const dent = o.dent || 0; if (dent <= 0) return;
  const k = L / 200; ctx.save(); ctx.translate(x, y + (o.bob || 0) * k); ctx.scale(k, k);
  ctx.globalAlpha = clamp(dent * 1.5);
  ctx.beginPath(); ctx.moveTo(-102, -76); ctx.lineTo(-88, -60); ctx.lineTo(-74, -66); ctx.lineTo(-62, -52); ctx.lineTo(-50, -64); ctx.lineTo(-40, -80); ctx.lineTo(-70, -84); ctx.closePath(); fillStroke(ctx, '#9e2219', 3);
  ellipse(ctx, -72, -66, 11, 7, -.2); fillStroke(ctx, '#1d1416', 3);
  for (const [a, b, c, d] of [[-90, -74, -80, -56], [-60, -80, -52, -58], [-78, -60, -64, -48]]) line(ctx, a, b, c, d, 2.5, '#5a1410');
  ctx.restore();
}
function stone(ctx, x, y, r, rot = 0, warm = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); const R = rng(9); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = r * (.82 + R() * .3); i ? ctx.lineTo(Math.cos(a) * rr * 1.15, Math.sin(a) * rr * .85) : ctx.moveTo(Math.cos(a) * rr * 1.15, Math.sin(a) * rr * .85); } ctx.closePath(); fillStroke(ctx, '#3b3437', Math.max(4, r * .1));
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ellipse(ctx, -r * .35, -r * .35, r * .45, r * .22, -.4); ctx.fill(); ctx.fillStyle = '#c83a2e'; ellipse(ctx, r * .45, -r * .2, r * .32, r * .16, .4); ctx.fill(); ctx.restore();
  ctx.restore();
  if (warm > 0) for (let i = 0; i < 3; i++) {   // heat lines rising
    const xx = x - r * .6 + i * r * .6, ph = (t * 1.6 + i * .33) % 1; ctx.save(); ctx.globalAlpha = warm * (1 - ph);
    ctx.beginPath(); for (let k = 0; k <= 10; k++) { const yy = y - r - ph * r * 1.5 - k * r * .12; ctx.lineTo(xx + Math.sin(k * .9 + t * 6) * r * .12, yy); }
    ctx.lineWidth = Math.max(4, r * .09); ctx.strokeStyle = '#ff8a3d'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  }
}

function gravel(ctx, x0, y0, x1, y1, n, seed) {
  const R = rng(seed), cols = ['#a8987a', '#e6d8b8', '#8f8268', '#d9c7a0'];
  for (let i = 0; i < n; i++) { ellipse(ctx, lerp(x0, x1, R()), lerp(y0, y1, R()), 5 + R() * 7, 3 + R() * 5, R() * 3); ctx.fillStyle = cols[i % 4]; ctx.fill(); }
}
// ---- map card (S04, S14) ----
const MAPC = { KY: [270, 840], NY: [800, 420], towns: [[300, 620], [440, 700], [560, 760], [620, 640]] };
function mapCard(ctx, t, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#5fb8f0'); g.addColorStop(1, '#bfe6fa'); ctx.fillStyle = g; ctx.fillRect(-800, -800, 2700, 3600);
  ctx.save(); ctx.translate(540, 700); ctx.rotate(-.03); ctx.translate(-540, -700);
  rrect(ctx, 60, 230, 960, 880, 26); ctx.fillStyle = 'rgba(30,40,70,.25)'; ctx.fill();
  rrect(ctx, 50, 210, 960, 880, 26); fillStroke(ctx, '#fbf3df', 8);
  ctx.save(); rrect(ctx, 50, 210, 960, 880, 26); ctx.clip();
  ctx.fillStyle = '#8fd0ee'; ctx.beginPath(); ctx.moveTo(1010, 210); ctx.lineTo(880, 300); ctx.quadraticCurveTo(900, 420, 860, 470); ctx.quadraticCurveTo(940, 520, 880, 600); ctx.quadraticCurveTo(800, 700, 760, 820); ctx.quadraticCurveTo(720, 960, 700, 1100); ctx.lineTo(1010, 1100); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#4a8fb8'; ctx.stroke();
  ctx.fillStyle = '#b9dc94'; ctx.beginPath(); ctx.moveTo(50, 210); ctx.lineTo(880, 300); ctx.quadraticCurveTo(900, 420, 860, 470); ctx.quadraticCurveTo(940, 520, 880, 600); ctx.quadraticCurveTo(800, 700, 760, 820); ctx.quadraticCurveTo(720, 960, 700, 1100); ctx.lineTo(50, 1100); ctx.closePath(); ctx.fill();
  ctx.setLineDash([16, 14]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(90,120,60,.6)';
  for (const p of [[[50, 520], [420, 560], [700, 470]], [[150, 1100], [330, 900], [480, 950], [760, 820]], [[600, 210], [560, 520], [640, 780]], [[260, 210], [300, 620], [220, 1100]]]) { path(ctx, p, false); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.restore();
  rrect(ctx, 50, 210, 960, 880, 26); fillStroke(ctx, null, 8);
  ctx.restore();
}
function pin(ctx, x, y, col, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); const k = .8 + .2 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -40, -30, -60); ctx.arc(0, -60, 30, Math.PI, 0); ctx.quadraticCurveTo(30, -40, 0, 0); fillStroke(ctx, col, 6); circle(ctx, 0, -60, 11); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
}
function camIcon(ctx, x, y, s, ang, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); camcorder(ctx, x, y, s * (.8 + .2 * backOut(clamp(a))), ang, 0); ctx.restore(); }
function dashTo(ctx, x0, y0, x1, y1, p, col = '#ffd23a', lw = 10) {
  if (p <= 0) return; ctx.save(); ctx.setLineDash([22, 16]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); ctx.lineWidth = lw + 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
}
function vhs(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -90, -28, 180, 56, 6); fillStroke(ctx, '#2c2a30', 5);
  rrect(ctx, -60, -18, 120, 26, 4); fillStroke(ctx, '#f6f1e8', 3);
  circle(ctx, -32, -5, 7); fillStroke(ctx, '#55596a', 2); circle(ctx, 32, -5, 7); fillStroke(ctx, '#55596a', 2);
  ctx.restore();
}
function labBG(ctx, t) {
  ctx.fillStyle = '#f3e6c6'; ctx.fillRect(-800, -800, 2700, 3600);
  ctx.fillStyle = '#e6d3a8'; for (let x = -800; x < 1900; x += 120) ctx.fillRect(x, -800, 60, 1800);
  rrect(ctx, 640, 260, 360, 300, 12); fillStroke(ctx, '#bfe6fa', 7);   // window with daylight
  line(ctx, 820, 260, 820, 560, 6); line(ctx, 640, 410, 1000, 410, 6); drawCloud(ctx, 720, 330, 40, 2); drawCloud(ctx, 920, 470, 34, 4);
  // shelf with books
  rrect(ctx, 80, 380, 420, 18, 4); fillStroke(ctx, '#8a5a2c', 5);
  const cols = ['#e0392f', '#2f63c9', '#f2b52a', '#3fa35b', '#7a4bc4', '#f07a2a'];
  for (let i = 0; i < 10; i++) { rrect(ctx, 95 + i * 38, 290 + (i % 3) * 8, 32, 90 - (i % 3) * 8, 4); fillStroke(ctx, cols[i % 6], 4); }
  ctx.fillStyle = '#c9a26a'; ctx.fillRect(-800, 1000, 2700, 1200); line(ctx, -800, 1000, 1900, 1000, 6);
}
function desk(ctx, x, y, w) { rrect(ctx, x - w / 2, y, w, 36, 8); fillStroke(ctx, '#9a6a3a', 6); for (const k of [-.42, .42]) { rrect(ctx, x + k * w - 14, y + 30, 28, 210, 6); fillStroke(ctx, '#7b5132', 5); } }
function tv(ctx, x, y, w, h, screen) {
  rrect(ctx, x, y, w, h, 16); fillStroke(ctx, '#3a3d46', 7);
  rrect(ctx, x + 18, y + 18, w - 36, h - 36, 10); fillStroke(ctx, '#20304e', 5);
  if (screen) { ctx.save(); rrect(ctx, x + 18, y + 18, w - 36, h - 36, 10); ctx.clip(); screen(ctx, x + 18, y + 18, w - 36, h - 36); ctx.restore(); }
}

// ---- space (S16, S17) ----
function spaceBG(ctx, t) {
  const g = ctx.createLinearGradient(0, -600, 0, 2400); g.addColorStop(0, '#1d2470'); g.addColorStop(.5, '#3a2d8f'); g.addColorStop(1, '#5a3aa0'); ctx.fillStyle = g; ctx.fillRect(-1500, -1500, 4000, 5000);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const n = ctx.createRadialGradient(780, 500, 20, 780, 500, 600); n.addColorStop(0, 'rgba(255,120,200,.25)'); n.addColorStop(1, 'rgba(255,120,200,0)'); ctx.fillStyle = n; ctx.fillRect(180, -100, 1200, 1200); ctx.restore();
  stars(ctx, -1200, -1200, 2300, 3200, 260, 21, t);
}
function earthGlobe(ctx, x, y, r) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, r * .9, x, y, r * 1.25); g.addColorStop(0, 'rgba(120,200,255,.5)'); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); ctx.restore();
  circle(ctx, x, y, r); fillStroke(ctx, '#3f8fe0', 8);
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.fillStyle = '#4fb85a';
  for (const [dx, dy, rx, ry, a] of [[-.35, -.3, .35, .22, .4], [.2, .1, .28, .4, -.3], [-.1, .55, .4, .15, 0], [.5, -.5, .2, .12, .5]]) { ellipse(ctx, x + dx * r, y + dy * r, rx * r, ry * r, a); ctx.fill(); }
  ctx.fillStyle = 'rgba(20,10,60,.25)'; ctx.beginPath(); ctx.arc(x + r * .35, y + r * .2, r * 1.05, 0, TAU); ctx.fill();
  ctx.restore(); circle(ctx, x, y, r); fillStroke(ctx, null, 8);
}

// =================== SHOTS ===================
// S01 (L01): at a floodlit game a faceless filmer's camcorder leaves the field and tilts up to the sky; the sky starts to glow green
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const up = ease(clamp((t - wt(1, 7)) / (wt(1, 12) - wt(1, 7) + .3)));
  const dr = drift(t, 3), cam = { x: 540 + dr[0], y: lerp(1000, 180, up) + dr[1], z: 1.1 - .06 * up };
  applyCam(ctx, cam, 1);
  fieldScene(ctx, t);
  const fbA = ramp(t, wt(1, 12), .5);
  fireball(ctx, lerp(980, 640, clamp((t - wt(1, 12)) / 1.6)), lerp(-40, 60, clamp((t - wt(1, 12)) / 1.6)), Math.PI * .92, 520, 30, fbA, t);
  greenWash(ctx, fbA * .8);
  // two faceless filmers seen from behind, in screen space at the bottom (below the caption band)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const tilt = lerp(.15, -.75, up);
  for (const [x, y, s, c, ph] of [[790, 2140, 900, '#262041', 0], [230, 2080, 640, '#3a3158', .4]]) {
    const hx = x - .26 * s, hy = y - .6 * s - s * .12 * lerp(0, 1, up);
    drawStick(ctx, { x, y, s, sil: c, hat: 'none', arms: { L: { ik: [-.12, -.66 - .12 * up] }, R: { ik: [-.14, -.62 - .12 * up] } } });
    camcorder(ctx, hx, hy, s / 900 * 1.25, lerp(-.15, -1.05, up), 1, t + ph);
  }
} });

// S02 (L02): wide evening sky over rooftops: the green fireball crosses; on "Moon" a full Moon appears beside it, same glow
SHOTS.push({ start: S[1], end: S[2], tr: 'cut', draw(ctx, lt, t) {
  const d = S[2] - S[1], u = clamp(lt / d), dr = drift(t, 3), cam = zoomAt(540, 700, 1.05 + .08 * u, dr[0] - 40 * u, dr[1]);
  applyCam(ctx, cam, 1);
  duskSky(ctx, -900, 1150); stars(ctx, -300, -600, 1400, 700, 60, 5, t);
  const fx = lerp(-150, 760, ease(u)), fy = lerp(260, 520, ease(u));
  fireball(ctx, fx, fy, .28, 620, 34, 1, t);
  greenWash(ctx, .9);
  townStrip(ctx, 1000, 60 * lt, 2);
  const mA = ramp(t, wt(2, 13) - .1, .35);
  moonDisc(ctx, 250, 760, 70 * (.6 + .4 * mA), mA);
  if (mA > 0) { ctx.save(); ctx.globalAlpha = mA; text(ctx, '=', 420, 700, 90, '#fff', INK, 12); ctx.restore(); }
} });

// S03 (L03): tracking the fireball across the sky; a stopwatch counts up and stops past 40
SHOTS.push({ start: S[2], end: S[3], tr: 'cut', draw(ctx, lt, t) {
  const camX = 420 * lt, dr = drift(t, 3), cam = zoomAt(540, 760, 1.1, dr[0] + camX, dr[1]);
  applyCam(ctx, cam, .3);
  duskSky(ctx, -900, 1300); stars(ctx, -600, -600, 3000, 900, 120, 6, t);
  applyCam(ctx, cam, .6);
  for (const [x, y, s, sd] of [[300, 900, 90, 1], [900, 860, 70, 3], [1500, 920, 100, 5], [2100, 870, 80, 7]]) drawCloud(ctx, x, y, s, sd, .8);
  ctx.save(); ctx.translate(camX * .6, 0); townStrip(ctx, 1080, camX * .6, 4); ctx.restore();
  applyCam(ctx, cam, 1);
  fireball(ctx, 680 + camX, 620 + 14 * Math.sin(t * 2), .1, 780, 36, 1, t);
  greenWash(ctx, .8);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // stopwatch (screen space, upper left)
  const sw = ramp(t, S[2] + .05, .3), secs = Math.min(42, kf(t, [[S[2], 0], [wt(3, 6), 40], [wt(3, 6) + .5, 42]], x => x));
  ctx.save(); ctx.globalAlpha = sw; ctx.translate(260, 420); const k = .85 + .15 * backOut(sw); ctx.scale(k, k);
  rrect(ctx, -26, -170, 52, 40, 8); fillStroke(ctx, '#c9ccd2', 6);
  circle(ctx, 0, 0, 140); fillStroke(ctx, '#e7e9ee', 8); circle(ctx, 0, 0, 118); fillStroke(ctx, '#fffaf0', 6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, Math.sin(a) * 96, -Math.cos(a) * 96, Math.sin(a) * 112, -Math.cos(a) * 112, i % 3 ? 4 : 8); }
  const a = secs / 60 * TAU; line(ctx, 0, 0, Math.sin(a) * 92, -Math.cos(a) * 92, 10, '#e0392f'); circle(ctx, 0, 0, 12); fillStroke(ctx, '#3d4349', 4);
  ctx.restore();
  label(ctx, secs >= 40 ? 'more than 40 s' : `${Math.floor(secs)} s`, 430, 420, sw);
} });

// S04 (L04): map: the green streak runs from the Kentucky pin to the New York pin; little "seen it" flashes along the way
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 2), cam = zoomAt(540, 660, 1.0 + .06 * clamp(lt / d), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  mapCard(ctx, t);
  const [kx, ky] = MAPC.KY, [nx, ny] = MAPC.NY;
  pin(ctx, kx, ky, '#2f63c9', ramp(t, wt(4, 4) - .1, .3));
  const p = clamp((t - wt(4, 4)) / (wt(4, 10) - wt(4, 4) + .1));
  if (p > 0) { ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(kx, ky - 60); ctx.lineTo(lerp(kx, nx, p), lerp(ky - 60, ny - 60, p)); ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#6fe39a'; ctx.stroke(); ctx.restore();
    fireball(ctx, lerp(kx, nx, p), lerp(ky - 60, ny - 60, p), Math.atan2(ny - ky, nx - kx), 160, 20, p < 1 ? 1 : 1 - clamp((t - wt(4, 10) - .3) / .4), t); }
  for (let i = 0; i < 5; i++) { const u = (i + .5) / 5, x = lerp(kx, nx, u) + (i % 2 ? 70 : -70), y = lerp(ky, ny, u) - 30, a = ramp(t, wt(4, 4) + u * (wt(4, 10) - wt(4, 4)), .25); if (a > 0) { star5(ctx, x, y, 22 * a, t, '#ffe14d'); } }
  pin(ctx, nx, ny, '#e0392f', ramp(t, wt(4, 9) - .1, .3));
  label(ctx, 'Kentucky', kx - 200, ky + 60, ramp(t, wt(4, 4), .3));
  label(ctx, 'New York', nx - 250, ny - 170, ramp(t, wt(4, 9), .3));
} });

// S05 (L05): close on the fireball; on "burst" it flashes and splits into a trail of glowing pieces
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const tb = wt(5, 2), dr = drift(t, 4), sh = t > tb && t < tb + .4 ? shake(t, 14 * (1 - (t - tb) / .4)) : [0, 0];
  const cam = zoomAt(540, 640, 1.25 - .2 * ease(clamp(lt / (S[5] - S[4]))), dr[0] + sh[0], dr[1] + sh[1]);
  applyCam(ctx, cam, 1);
  duskSky(ctx, -900, 1300); stars(ctx, -400, -500, 1500, 900, 80, 11, t);
  drawCloud(ctx, 200, 900, 110, 2, .85); drawCloud(ctx, 900, 850, 90, 6, .85);
  townStrip(ctx, 1080, 0, 6);
  const hx = lerp(300, 760, clamp(lt / (S[5] - S[4]))), hy = lerp(560, 660, clamp(lt / (S[5] - S[4])));
  const b = clamp((t - tb) / 1.2);
  if (t < tb) fireball(ctx, hx, hy, .2, 600, 44, 1, t);
  else {
    const R = rng(4);
    for (let i = 0; i < 13; i++) { const lag = R() * 260 * easeOut(b), off = (R() - .5) * 120 * easeOut(b), r = i === 0 ? 30 : 9 + R() * 12; fireball(ctx, hx - lag, hy - lag * .2 + off, .2, 160 + r * 8, r, 1, t + i); }
    const fl = clamp(1 - (t - tb) / .35); if (fl > 0) { ctx.save(); ctx.globalAlpha = fl; burst(ctx, hx, hy, 130 * (1 + (1 - fl)), 12, '#e9ffd0', 3); ctx.restore(); }
  }
  greenWash(ctx, 1);
} });

// S06 (L06): Peekskill: a house at evening, the red car in the driveway; push into the window: the teen watches TV
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const d = S[6] - S[5], u = ease(clamp((t - wt(6, 5) + .3) / 1.4)), dr = drift(t, 2);
  const cam = zoomAt(lerp(560, 330, u), lerp(860, 700, u), lerp(1.0, 2.1, u), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  houseScene(ctx, t, { room: c => livingRoom(c, t) });
  redCar(ctx, 900, 1180, 470, {});
  label(ctx, 'Peekskill, New York', 100, 300, ramp(t, wt(6, 1), .3) * (1 - ramp(t, wt(6, 5) - .2, .2)));
  label(ctx, 'October 1992', 100, 300, ramp(t, wt(6, 5), .3));
} });

// S07 (L07): wider street: a glowing piece streaks down and hits the car's trunk on "crash"; dust, bounce; the teen turns
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const tc = wt(7, 2), dr = drift(t, 2), sh = t > tc && t < tc + .5 ? shake(t, 18 * (1 - (t - tc) / .5), 2) : [0, 0];
  const cam = zoomAt(700, 900, 1.15 + .05 * clamp(lt / 3), dr[0] + sh[0], dr[1] + sh[1]);
  applyCam(ctx, cam, 1);
  const turned = t > tc + .25;
  houseScene(ctx, t, { room: c => livingRoom(c, t, { face: turned ? { eyes: 'wide', look: [1, -.2], mouth: 'o' } : undefined, tilt: turned ? .12 : 0 }) });
  const p = clamp((t - (tc - .45)) / .45), carX = 900, k = 470 / 200;
  const bob = t > tc ? -6 * Math.sin((t - tc) * 25) * Math.exp(-(t - tc) * 5) : 0;
  redCar(ctx, carX, 1180, 470, { dent: t > tc ? 1 : 0, bob });
  if (p > 0 && p < 1) fireball(ctx, lerp(carX + 300, carX - 72 * k, p), lerp(-200, 1180 - 66 * k, p), Math.atan2(1180 - 66 * k + 200, -72 * k - 300), 260, 16, 1, t);
  const pf = clamp((t - tc) / .9);
  if (pf > 0 && pf < 1) { burst(ctx, carX - 72 * k, 1180 - 70 * k, 90 * (1 - pf * .5), 11, '#ffd23a', 7); puff(ctx, carX - 60 * k, 1180 - 40 * k, 70 + 60 * pf, t, '#e9e3d6', 3, 1 - pf); }
} });

// S08 (L08): the door opens; the teen runs down the drive to the back of the car; close on the smashed trunk
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const tRun = wt(8, 1), tStop = wt(8, 4), tSm = wt(8, 12) - .15;
  const close = ease(clamp((t - tSm) / .5)), dr = drift(t, 2);
  const runP = clamp((t - tRun) / (tStop - tRun));
  const tx = lerp(570, 560, easeOut(runP)), ty = lerp(985, 1190, easeOut(runP)), ts = lerp(260, 330, runP);
  const cam = zoomAt(lerp(640 + 120 * runP, 760, close), lerp(900, 980, close), lerp(1.2, 1.9, close), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  houseScene(ctx, t, { door: ramp(t, tRun - .25, .25), room: c => { c.fillStyle = '#e7c98c'; c.fillRect(170, 590, 300, 230); rrect(c, 190, 735, 190, 60, 14); fillStroke(c, '#c4573f', 5); } });
  const k = 470 / 200;
  redCar(ctx, 900, 1180, 470, { dent: 1 });
  const running = runP > 0 && runP < 1, shocked = t > tSm;
  if (t > tRun - .2) drawStick(ctx, C(TEEN, { x: tx, y: ty, s: ts, lean: running ? .12 : 0,
    legs: running ? walkLegs(t, 16, .7) : undefined, arms: running ? walkArms(t, 16, .8) : shocked ? { L: [2.2, .6], R: [2.2, .6] } : undefined,
    face: shocked ? { eyes: 'wide', look: [.8, .3], mouth: 'o', browUp: 1 } : { eyes: 'normal', look: [1, .2], mouth: 'flat' } }));
  if (shocked) for (let i = 0; i < 3; i++) { const a = -.9 + i * .5; line(ctx, 900 - 72 * k + Math.cos(a) * 70, 1180 - 90 * k + Math.sin(a) * 70, 900 - 72 * k + Math.cos(a) * (95 + 10 * Math.sin(t * 10)), 1180 - 90 * k + Math.sin(a) * (95 + 10 * Math.sin(t * 10)), 7, '#ffd23a'); }
} });

// S09 (L09): down at driveway level under the car: a hole in the gravel, a stone in it; the teen crouches to look
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const d = S[9] - S[8], u = clamp(lt / d), dr = drift(t, 2), cam = zoomAt(540, 820, 1.05 + .12 * ease(u), dr[0] - 30 * u, dr[1]);
  applyCam(ctx, cam, 1);
  duskSky(ctx, -600, 700); stars(ctx, -300, -500, 1400, 400, 30, 13, t);
  ctx.fillStyle = '#5aa65a'; ctx.fillRect(-500, 640, 2100, 80);
  ctx.fillStyle = '#cdbb98'; ctx.fillRect(-500, 700, 2100, 1500); line(ctx, -500, 700, 1600, 700, 6); gravel(ctx, -400, 710, 1500, 1700, 420, 33);
  // the car's underside across the top: body edge, axle, two wheels
  rrect(ctx, -300, 240, 1700, 230, 30); fillStroke(ctx, '#e0392f', 8);
  ctx.fillStyle = '#2b2328'; ctx.fillRect(-300, 430, 1700, 60); line(ctx, -300, 430, 1400, 430, 6);
  for (const wx of [60, 1060]) { circle(ctx, wx, 600, 120); fillStroke(ctx, '#2d2b31', 8); circle(ctx, wx, 600, 50); fillStroke(ctx, '#cfd3d8', 5); }
  line(ctx, 60, 600, 1060, 600, 14, '#3d3a40');
  ctx.fillStyle = 'rgba(20,10,20,.35)'; ellipse(ctx, 560, 760, 700, 60); ctx.fill();
  // the hole and the stone
  ellipse(ctx, 540, 900, 150, 42); fillStroke(ctx, '#6e5f4a', 6);
  stone(ctx, 540, 880, 80, .1);
  const hl = ramp(t, wt(9, 11) - .1, .3); if (hl > 0) { sparkle(ctx, 640, 800, 40 * hl, hl); ctx.save(); ctx.globalAlpha = hl * (.6 + .4 * Math.sin(t * 8)); ellipse(ctx, 540, 880, 130, 95); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  // the teen crouched at the right edge of the car, peeking under
  drawStick(ctx, C(TEEN, { x: 880, y: 1000, s: 340, lean: -.55, legs: { L: [1.2, -2.2], R: [.9, -2.0] }, arms: { L: [.9, -.6], R: { ik: [-.32, -.28] } },
    face: { eyes: 'normal', look: [-1, .5], mouth: hl > 0 ? 'o' : 'flat', browUp: hl } }));
} });

// S10 (L10): close: the teen's hand near the stone; heat lines rise; she pulls the hand back on "warm"; label "over 12 kg"
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const tw = wt(10, 3), dr = drift(t, 2), cam = zoomAt(540, 760, 1.0 + .08 * clamp(lt / 2), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#cdbb98'; ctx.fillRect(-500, -500, 2100, 3000); gravel(ctx, -400, 130, 1500, 1800, 380, 35);
  ctx.fillStyle = '#2b2328'; ctx.fillRect(-500, -500, 2100, 620); line(ctx, -500, 120, 1600, 120, 6);
  ellipse(ctx, 540, 900, 260, 70); fillStroke(ctx, '#6e5f4a', 6);
  stone(ctx, 540, 860, 150, .1, ramp(t, tw - .3, .4), t);
  const back = ease(clamp((t - tw) / .25));
  drawStick(ctx, C(TEEN, { x: 900, y: 1010, s: 560, lean: lerp(-.45, -.25, back), legs: { L: [1.2, -2.2], R: [.9, -2.0] },
    arms: { L: [.6, -.5], R: { ik: [lerp(-.5, -.25, back), lerp(-.28, -.5, back)] } },
    face: { eyes: back > .5 ? 'wide' : 'normal', look: [-1, .6], mouth: back > .5 ? 'o' : 'flat', browUp: back } }));
} });

// S11 (L11): wide and high: the green trail in the sky, one piece breaks away and drops along a dotted line onto the car; the teen looks up
SHOTS.push({ start: S[10], end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const d = S[11] - S[10], u = clamp(lt / d), dr = drift(t, 2), cam = zoomAt(620, lerp(560, 760, ease(u)), lerp(.7, .82, u), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  houseScene(ctx, t, { room: c => { c.fillStyle = '#e7c98c'; c.fillRect(170, 590, 300, 230); } });
  // the fireball trail high above, as it was
  for (let i = 0; i < 8; i++) fireball(ctx, 60 + i * 120, -260 + i * 30 + (i % 2) * 30, .25, 200, i === 4 ? 16 : 10, .9, t + i);
  const k = 470 / 200, tx = 900 - 72 * k, ty = 1180 - 66 * k, sx = 540, sy = -120;
  const pk = ramp(t, wt(11, 1), .3); if (pk > 0) { ctx.save(); ctx.globalAlpha = pk * (.6 + .4 * Math.sin(t * 9)); circle(ctx, sx, sy, 50); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  const dp = clamp((t - wt(11, 5)) / (wt(11, 10) - wt(11, 5)));
  if (dp > 0) { ctx.save(); ctx.setLineDash([20, 18]); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 300, sy + 300, lerp(sx, tx, 1), lerp(sy, ty, 1)); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(160,255,190,.9)'; ctx.stroke(); ctx.restore();
    const bx = (1 - dp) ** 2 * sx + 2 * (1 - dp) * dp * (sx + 300) + dp * dp * tx, by = (1 - dp) ** 2 * sy + 2 * (1 - dp) * dp * (sy + 300) + dp * dp * ty;
    if (dp < 1) fireball(ctx, bx, by, Math.atan2(ty - sy, tx - sx), 140, 14, 1, t); }
  redCar(ctx, 900, 1180, 470, { dent: 1 });
  if (dp >= 1) { const pf = clamp((t - wt(11, 10)) / .5); if (pf < 1) burst(ctx, tx, ty - 10, 50 * (1 - pf * .4), 9, '#ffd23a', 5); }
  drawStick(ctx, C(TEEN, { x: 620, y: 1200, s: 300, arms: { L: [.3, -.1], R: [2.6, .2] }, face: { eyes: 'wide', look: [-.2, -1], mouth: 'o', browUp: 1 } }));
} });

// S12 (L12): daylight: a tow truck hauls the dented car away; the teen holds a fat money bag; tiny coin pile vs tall stack of notes
function towTruck(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 4, 230, 16); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
  rrect(ctx, -200, -110, 260, 70, 10); fillStroke(ctx, '#f2b52a', 6);
  rrect(ctx, 60, -190, 150, 150, [30, 30, 8, 8]); fillStroke(ctx, '#f2b52a', 6);
  rrect(ctx, 90, -170, 95, 60, 10); fillStroke(ctx, '#2f3e50', 5);
  rrect(ctx, 120, -215, 50, 22, 6); fillStroke(ctx, '#ff7a2a', 4);
  line(ctx, -150, -110, -250, -200, 14, '#5b6168'); line(ctx, -250, -200, -270, -110, 6, '#3d3a40');
  for (const wx of [-140, 140]) { circle(ctx, wx, -30, 36); fillStroke(ctx, '#2d2b31', 6); circle(ctx, wx, -30, 15); fillStroke(ctx, '#cfd3d8', 4); line(ctx, wx, -30, wx + Math.cos(-t * 8) * 30, -30 + Math.sin(-t * 8) * 30, 4, '#8a8f96'); }
  ctx.restore();
}
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const d = S[12] - S[11], go = clamp((t - wt(12, 3)) / 2.4), dr = drift(t, 2), cam = zoomAt(540, 880, 1.05, dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, -300, 0, 900); g.addColorStop(0, '#3ea6ee'); g.addColorStop(1, '#c9ecfb'); ctx.fillStyle = g; ctx.fillRect(-800, -800, 2700, 1800);
  drawSun(ctx, 860, 300, 60, t, .8); drawCloud(ctx, 220 + t * 5, 330, 70, 2); drawCloud(ctx, 700 + t * 3, 200, 55, 4);
  ctx.fillStyle = '#5aa65a'; ctx.beginPath(); ctx.moveTo(-800, 900); for (let x = -800; x <= 1900; x += 40) ctx.lineTo(x, 860 - 30 * Math.abs(Math.sin(x * .011))); ctx.lineTo(1900, 900); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-800, 900, 2700, 1200);
  grassTufts(ctx, 0, 940, 1250, 1, 7, 14);
  ctx.fillStyle = '#a7a3a8'; ctx.fillRect(-800, 1290, 2700, 260); line(ctx, -800, 1290, 1900, 1290, 6); line(ctx, -800, 1550, 1900, 1550, 6);
  for (let x = -800; x < 1900; x += 160) { ctx.fillStyle = '#f2f2f2'; ctx.fillRect(x, 1416, 80, 10); }
  // truck drives right, pulling the car (car's front lifted on the hook, rear wheels on the road)
  const tx = lerp(640, 1500, easeIn(go)), k = 330 / 200;
  ctx.save(); ctx.translate(tx - 350, 1500); ctx.rotate(-.12); redCar(ctx, 0, 0, 330, { dent: 1, wheel: tx / 20 }); ctx.restore();
  towTruck(ctx, tx, 1500, 1, t);
  // the teen with the money bag, grinning, on the left
  const happy = t > wt(12, 10);
  drawStick(ctx, C(TEEN, { x: 260, y: 1000, s: 400, arms: { L: [.3, -.1], R: [1.1, -1.2] }, face: { eyes: happy ? 'happy' : 'normal', look: [1, 0], mouth: 'grin' },
    prop: (c, kk, h) => { if (kk !== 'R') return; c.save(); c.translate(h[0] + .05, h[1] + .02); ellipse(c, 0, 0, .11, .1); fillStroke(c, '#d9b45a', .012); c.beginPath(); c.moveTo(-.04, -.09); c.lineTo(.04, -.09); c.lineTo(.02, -.12); c.lineTo(-.02, -.12); c.closePath(); fillStroke(c, '#d9b45a', .01); text(c, '$', 0, .01, .1, '#5b8a2e', INK, 0); c.restore(); } }));
  // tiny coin pile vs tall stack of notes (no numbers)
  const cA = ramp(t, wt(12, 10) - .1, .3);
  if (cA > 0) { ctx.save(); ctx.globalAlpha = cA; ctx.setTransform(1, 0, 0, 1, 0, 0);
    rrect(ctx, 560, 290, 430, 330, 24); fillStroke(ctx, 'rgba(255,250,240,.95)', 6);
    for (let i = 0; i < 2; i++) { ellipse(ctx, 680, 560 - i * 14, 34, 12); fillStroke(ctx, '#e8c04a', 4); }
    const n = Math.round(10 * ramp(t, wt(12, 11), .6));
    for (let i = 0; i < n; i++) { rrect(ctx, 790, 556 - i * 24, 120, 26, 4); fillStroke(ctx, '#7cc36a', 4); }
    text(ctx, 'paid', 680, 600, 34, INK, '#fff', 0); text(ctx, 'sold', 850, 600, 34, INK, '#fff', 0);
    ctx.restore(); }
} });

// S13 (L13): the lab by day: the scientist stares at a screen of stars with a big question mark next to the rock
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const d = S[13] - S[12], dr = drift(t, 2), cam = zoomAt(560, 700, 1.0 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  labBG(ctx, t);
  tv(ctx, 330, 240, 690, 640, (c, x, y, w, h) => {
    spaceBGIn(c, x, y, w, h, t);
    const q = ramp(t, wt(13, 4), .35);
    stone(c, x + w * .32, y + h * .55, 60, .2);
    if (q > 0) { c.save(); c.globalAlpha = q; const k = .7 + .3 * backOut(q); c.translate(x + w * .66, y + h * .45); c.scale(k, k); text(c, '?', 0, 0, 300, '#ffd23a', INK, 18); c.restore(); }
  });
  desk(ctx, 600, 1000, 900);
  drawStick(ctx, C(SCI, { x: 200, y: 1000, s: 340, headTilt: .08 * Math.sin(t * 1.5), arms: { L: [.3, -.1], R: [.9, -2.2] }, face: { eyes: 'normal', look: [1, -.4], mouth: 'flat', browOne: 1 } }));
} });
function spaceBGIn(c, x, y, w, h, t) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2470'); g.addColorStop(1, '#4a3a9f'); c.fillStyle = g; c.fillRect(x, y, w, h);
  stars(c, x, y, x + w, y + h, 60, 17, t);
}
// S14 (L14): on the board: one camera's sight line alone leaves a "?"; a second camera's line crosses it and marks the spot
SHOTS.push({ start: S[13], end: S[14], tr: 'cut', draw(ctx, lt, t) {
  const d = S[14] - S[13], dr = drift(t, 2), cam = zoomAt(560, 700, 1.08 - .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  labBG(ctx, t);
  rrect(ctx, 150, 230, 860, 700, 18); fillStroke(ctx, '#2f5d4a', 10);   // chalkboard
  rrect(ctx, 150, 920, 860, 24, 6); fillStroke(ctx, '#9a6a3a', 5);
  const F = [600, 420];
  fireball(ctx, F[0], F[1], .3, 200, 22, 1, t);
  const c1 = [260, 850], c2 = [900, 860];
  camIcon(ctx, c1[0], c1[1], .8, Math.atan2(F[1] - c1[1], F[0] - c1[0]), 1);
  const p1 = ramp(t, S[13] + .1, .6); dashTo(ctx, c1[0] + 60, c1[1] - 60, lerp(c1[0], F[0], 1.25), lerp(c1[1], F[1], 1.25), p1, '#fff7c8', 9);
  const q = ramp(t, S[13] + .5, .3) * (1 - ramp(t, wt(14, 6) + .2, .2));
  if (q > 0) { ctx.save(); ctx.globalAlpha = q; text(ctx, '?', 830, 380, 140, '#ffd23a', INK, 12); ctx.restore(); }
  const a2 = ramp(t, wt(14, 5), .3);
  camIcon(ctx, c2[0], c2[1], .8, Math.atan2(F[1] - c2[1], F[0] - c2[0]), a2);
  dashTo(ctx, c2[0] - 60, c2[1] - 60, lerp(c2[0], F[0], 1.25), lerp(c2[1], F[1], 1.25), clamp((t - wt(14, 5)) / .5), '#fff7c8', 9);
  const x = ramp(t, wt(14, 8), .3);
  if (x > 0) { ctx.save(); ctx.globalAlpha = x; circle(ctx, F[0], F[1], 60 + 8 * Math.sin(t * 8)); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
} });
// S15 (L15): the scientist's desk: videotapes drop in one by one into two stacks, 16 in all
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const d = S[15] - S[14], dr = drift(t, 2), cam = zoomAt(540, 820, 1.0 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  labBG(ctx, t);
  drawStick(ctx, C(SCI, { x: 870, y: 1130, s: 400, flip: -1, arms: { L: [.3, -.1], R: [1.5, -.6] }, face: { eyes: 'normal', look: [-1, .3], mouth: t > wt(15, 11) ? 'smile' : 'flat' } }));
  desk(ctx, 600, 900, 820);
  const t0 = wt(15, 4), t1 = wt(15, 11) + .2, n = Math.floor(16 * clamp((t - t0) / (t1 - t0)) + 1e-6);
  for (let i = 0; i < Math.min(16, n); i++) { const st = i % 2, row = Math.floor(i / 2); vhs(ctx, 330 + st * 200, 880 - row * 34, .95, 0); }
  if (n < 16 && t > t0) { const i = n, st = i % 2, row = Math.floor(i / 2), f = ((t - t0) / (t1 - t0) * 16) % 1; vhs(ctx, 330 + st * 200, lerp(300, 880 - row * 34, easeIn(f)), .95, .2 * (1 - f)); }
  label(ctx, '16 tapes', 110, 330, ramp(t, wt(15, 10), .3));
} });

// S16 (L16): back to the map: four camera icons at different towns, each sends a sight line to the streak at its own angle
const TRACK = [[200, 560], [860, 380]];
function trackLine(ctx, a = 1, lw = 14) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...TRACK[0]); ctx.lineTo(...TRACK[1]); ctx.lineWidth = lw + 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = '#6fe39a'; ctx.stroke(); ctx.restore(); }
const CAMS = [[220, 940, -1.9], [420, 1000, -1.4], [640, 980, -1.15], [860, 900, -1.6]];
const AIM = [[330, 530], [470, 500], [640, 450], [780, 420]];
SHOTS.push({ start: S[15], end: S[16], tr: 'whip', draw(ctx, lt, t) {
  const d = S[16] - S[15], dr = drift(t, 2), cam = zoomAt(540, 680, 1.02 + .05 * clamp(lt / d), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  mapCard(ctx, t);
  trackLine(ctx, .9);
  for (let i = 0; i < 4; i++) { const t0 = wt(16, 1) + i * (wt(16, 7) - wt(16, 1)) / 4, a = ramp(t, t0 - .1, .3), [x, y, ang] = CAMS[i];
    camIcon(ctx, x, y, .9, ang, a); dashTo(ctx, x + Math.cos(ang) * 80, y + Math.sin(ang) * 80, AIM[i][0], AIM[i][1], clamp((t - t0) / .5)); }
} });

// S17 (L17): the scientist at a wall screen: the sight lines cross and a bold path draws down through them to a pin
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const d = S[17] - S[16], dr = drift(t, 2), cam = zoomAt(560, 700, 1.0 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  labBG(ctx, t);
  tv(ctx, 330, 240, 690, 640, (c, x, y, w, h) => {
    c.fillStyle = '#20305e'; c.fillRect(x, y, w, h);
    c.save(); c.translate(x, y); c.scale(w / 1000, h / 1000);
    for (let i = 0; i < 6; i++) line(c, 0, i * 200, 1000, i * 200, 2, 'rgba(255,255,255,.15)');
    const cs = [[80, 950], [330, 980], [620, 970], [900, 930]], meet = [[300, 300], [460, 380], [600, 470], [760, 590]];
    const lp = ramp(t, wt(17, 0), .6);
    for (let i = 0; i < 4; i++) { const [x0, y0] = cs[i], [x1, y1] = meet[i], ex = x0 + (x1 - x0) * 1.25, ey = y0 + (y1 - y0) * 1.25; dashTo(c, x0, y0, ex, ey, lp, '#ffd23a', 10); camIcon(c, x0, y0, .7, Math.atan2(y1 - y0, x1 - x0), 1); }
    const pp = clamp((t - wt(17, 5)) / (wt(17, 11) - wt(17, 5)));
    if (pp > 0) { c.save(); c.lineCap = 'round'; c.beginPath(); c.moveTo(180, 220); c.lineTo(lerp(180, 900, pp), lerp(220, 680, pp)); c.lineWidth = 30; c.strokeStyle = INK; c.stroke(); c.lineWidth = 20; c.strokeStyle = '#6fe39a'; c.stroke(); c.restore(); }
    for (let i = 0; i < 4; i++) { const a = ramp(t, wt(17, 3) + i * .12, .2); if (a > 0) { circle(c, meet[i][0], meet[i][1], 18 * a); fillStroke(c, '#fff', 4); } }
    pin(c, 900, 700, '#e0392f', ramp(t, wt(17, 11) - .2, .3));
    c.restore();
  });
  desk(ctx, 600, 1000, 900);
  drawStick(ctx, C(SCI, { x: 200, y: 1000, s: 340, arms: { L: [.3, -.1], R: [2.0, .1] }, face: { eyes: 'normal', look: [1, -.4], mouth: t > wt(17, 8) ? 'smile' : 'flat' } }));
  label(ctx, 'Peekskill', 640, 960, ramp(t, wt(17, 11) - .1, .3));
} });

// S18 (L18): the path runs backwards: from Earth's surface the green line climbs away and the camera pulls out into space
SHOTS.push({ start: S[17], end: S[18], tr: 'whip', draw(ctx, lt, t) {
  const d = S[18] - S[17], u = ease(clamp((t - wt(18, 2)) / (d - (wt(18, 2) - S[17])))), dr = drift(t, 2);
  const cam = zoomAt(540, lerp(1150, 900, u), lerp(1.6, .75, u), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  spaceBG(ctx, t);
  earthGlobe(ctx, 700, 1250, 300);
  const p = clamp((t - wt(18, 3)) / (wt(18, 8) - wt(18, 3) + .3)), x0 = 560, y0 = 980, x1 = -200, y1 = -300;
  if (p > 0) { ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([34, 20]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = '#6fe39a'; ctx.stroke(); ctx.restore();
    const ax = lerp(x0, x1, p), ay = lerp(y0, y1, p), an = Math.atan2(y1 - y0, x1 - x0); ctx.save(); ctx.translate(ax, ay); ctx.rotate(an); path(ctx, [[34, 0], [-14, -26], [-14, 26]]); fillStroke(ctx, '#6fe39a', 7); ctx.restore(); }
  pin(ctx, x0, y0 + 6, '#e0392f', 1);
} });

// S19 (L19): top-down orbit diagram: Sun, Earth's and Mars's orbits; the rock rides its long loop out past Mars
const OS = { x: 540, y: 700, e: 200 }, OM = OS.e * 1.524, PER = OS.e * .886, APH = OS.e * 2.10;
const OA = (PER + APH) / 2, OC = (APH - PER) / 2, OB = Math.sqrt(OA * OA - OC * OC), OROT = -2.2;
function rockOrbitPt(th) { const x = OC + OA * Math.cos(th), y = OB * Math.sin(th); return [OS.x + x * Math.cos(OROT) - y * Math.sin(OROT), OS.y + x * Math.sin(OROT) + y * Math.cos(OROT)]; }
SHOTS.push({ start: S[18], end: S[19], tr: 'cut', draw(ctx, lt, t) {
  const d = S[19] - S[18], dr = drift(t, 2), cam = zoomAt(540, 700, 1.04 - .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  spaceBG(ctx, t);
  drawSun(ctx, OS.x, OS.y, 46, t, 1);
  const ring = (r, col, a = 1) => { ctx.save(); ctx.globalAlpha = a; circle(ctx, OS.x, OS.y, r); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); };
  const mHi = ramp(t, wt(19, 8) - .1, .3), eHi = 0;
  ring(OS.e, '#7fc8ff', .7 + .3 * eHi); ring(OM, '#ff9a6a', .7 + .3 * mHi);
  const ea = t * .5, ma = t * .26 + 2;
  circle(ctx, OS.x + Math.cos(ea) * OS.e, OS.y + Math.sin(ea) * OS.e, 20); fillStroke(ctx, '#3f8fe0', 5);
  circle(ctx, OS.x + Math.cos(ma) * OM, OS.y + Math.sin(ma) * OM, 16); fillStroke(ctx, '#e0663a', 5);
  // the rock's loop drawn on, then the rock rides it (aphelion past Mars on "Mars", perihelion inside Earth on "Earth's")
  const dp = ramp(t, wt(19, 1) - .1, 1.0);
  ctx.save(); ctx.setLineDash([18, 14]); ctx.beginPath(); for (let i = 0; i <= 80 * dp; i++) { const p = rockOrbitPt(i / 80 * TAU); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.lineWidth = 8; ctx.strokeStyle = '#6fe39a'; ctx.stroke(); ctx.restore();
  const th = kf(t, [[wt(19, 1), Math.PI * 1.3], [wt(19, 8), Math.PI * 2], [S[19] + .5, Math.PI * 2.4]], x => x);
  const [rx, ry] = rockOrbitPt(th); stone(ctx, rx, ry, 18, t);
  label(ctx, 'Earth', OS.x - 360, OS.y + OS.e - 20, ramp(t, S[18] + .2, .3));
  label(ctx, 'Mars', OS.x + 120, OS.y - OM - 70, ramp(t, wt(19, 8), .3));
  text(ctx, 'Sun', OS.x, OS.y + 80, 40, '#fff4c0', INK, 10);
} });

// S20 (L20): a museum shelf: 3 rocks with their orbit cards light up one by one; the Peekskill rock (red paint smear) drops onto the 4th stand
SHOTS.push({ start: S[19], end: S[20], tr: 'whip', draw(ctx, lt, t) {
  const d = S[20] - S[19], dr = drift(t, 2), arr = wt(20, 8) - .2, cam = zoomAt(lerp(480, 560, ease(clamp((t - arr + .4) / 1.2))), 720, lerp(1.0, 1.06, ease(clamp((t - arr) / 2))), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#f6d9a8'; ctx.fillRect(-800, -800, 2700, 3600);
  ctx.fillStyle = '#efc98f'; for (let x = -800; x < 1900; x += 180) ctx.fillRect(x, -800, 90, 1800);
  for (const x of [200, 880]) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, 200, 10, x, 200, 420); g.addColorStop(0, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(x - 420, -220, 840, 840); ctx.restore(); }
  ctx.fillStyle = '#8f5a3a'; ctx.fillRect(-800, 960, 2700, 1200); line(ctx, -800, 960, 1900, 960, 6);
  for (let x = -800; x < 1900; x += 140) line(ctx, x, 960, x - 120, 2200, 4, 'rgba(60,30,10,.3)');
  ellipse(ctx, 480, 1500, 560, 150); fillStroke(ctx, '#c23b3b', 7); ellipse(ctx, 480, 1500, 470, 115); ctx.lineWidth = 8; ctx.strokeStyle = '#f2c230'; ctx.stroke();
  for (const x of [80, 900]) { rrect(ctx, x - 20, 1200, 40, 240, 8); fillStroke(ctx, '#d9b45a', 5); circle(ctx, x, 1195, 26); fillStroke(ctx, '#e8c04a', 5); }
  line(ctx, 80, 1250, 900, 1250, 10, '#b3262a');
  const xs = [160, 360, 560, 780];
  for (let i = 0; i < 4; i++) {
    const x = xs[i], lit = i < 3 ? ramp(t, wt(20, 4) + i * .2, .2) : ramp(t, arr + .4, .3);
    rrect(ctx, x - 70, 820, 140, 140, 8); fillStroke(ctx, '#e8e2d6', 6); rrect(ctx, x - 85, 800, 170, 26, 6); fillStroke(ctx, '#d6cfc2', 5);
    // orbit card above
    rrect(ctx, x - 80, 520, 160, 170, 12); fillStroke(ctx, i < 3 ? '#fffaf0' : '#fffaf0', 5);
    ctx.save(); ctx.globalAlpha = .25 + .75 * lit; circle(ctx, x, 605, 9); ctx.fillStyle = '#f2b52a'; ctx.fill(); ellipse(ctx, x + 12, 600, 58, 38, .4 + i * .5); ctx.lineWidth = 5; ctx.strokeStyle = '#3fa35b'; ctx.stroke(); circle(ctx, x, 605, 30); ctx.lineWidth = 3; ctx.strokeStyle = '#2f63c9'; ctx.stroke(); ctx.restore();
    if (i < 3) { stone(ctx, x, 770, 42, i * .9 + .3); ctx.save(); ctx.globalAlpha = lit; text(ctx, String(i + 1), x, 890, 54, '#fff', INK, 10); ctx.restore(); }
  }
  // the Peekskill rock drops in with a bounce
  const dp = clamp((t - arr) / .6), ry = kf(t, [[arr, 200], [arr + .45, 770, easeIn], [arr + .6, 740, easeOut], [arr + .75, 770, easeIn]]);
  if (t > arr - .05) stone(ctx, 780, ry, 46, .2);
  if (t > arr + .45) { const pf = clamp((t - arr - .45) / .5); if (pf < 1) puff(ctx, 780, 800, 40 + 40 * pf, t, '#f3efe6', 5, 1 - pf); }
  const v = ramp(t, wt(20, 3) - .1, .3); if (v > 0) { ctx.save(); ctx.globalAlpha = v; vhs(ctx, 900, 930, .6, -.25); ctx.restore(); } const sp = ramp(t, arr + .7, .3); if (sp > 0) sparkle(ctx, 820, 700, 34 * sp, sp);
  label(ctx, 'the 4th', 640, 330, ramp(t, wt(20, 8), .3));
} });

// ---- sound ----
sfx('camera_click', wt(1, 6), .3);
sfx('rise_tone', S[1] + .1, .25);
sfx('clock_tick_fast', S[2] + .1, .25);
sfx('sparkle_soft', wt(5, 2), .35);
sfx('concrete_crack', wt(7, 2), .4);
sfx('steam_hiss_soft', wt(10, 3), .25);
sfx('counter_tick', wt(15, 4), .2);
sfx('map_blip', wt(16, 1), .25);
sfx('whoosh_pull_out', wt(18, 2), .3);
sfx('chime_arrive', wt(20, 8), .3);
bed('wind_soft', S[5], S[11], .12);
bed('room_tone_paper', S[12], S[17], .12);
bed('deep_space_hush', S[17], S[19], .15);
tension(S[6], S[11]);  // L07-L11: the crash, the smashed trunk, the stone
