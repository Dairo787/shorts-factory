// ---------- The Brand-New Ship That Snapped In Two At The Dock: 17 shots, one per script line ----------
// Cuts on the first word of each line (same frame as the caption change). Actions on words with wt(line, word).
// Cast with faces (2): the dock worker (navy pea coat, red knit cap) and Constance Tipper (white lab coat, dark bob).
// Everyone else is a silhouette. The ship is a plain T2-style tanker: no flags, no logos, no insignia.
// Faces and key props stay above the caption band (y 1060-1240) or below it.
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const SHOTS = [];
const S = [0]; for (let l = 2; l <= 17; l++) S.push(L(l)); S.push(END);
const blinkAt = (t, t0) => (t > t0 && t < t0 + .1) ? 1 : 0;

// ---------- costumes ----------
HATS.knit = (ctx, hx, hy, hr, lw) => {   // red knit cap with a folded band and a pompom (the dock worker)
  const b = hy - hr * .42;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, b); ctx.quadraticCurveTo(hx - hr * 1.05, hy - hr * 1.45, hx, hy - hr * 1.42); ctx.quadraticCurveTo(hx + hr * 1.05, hy - hr * 1.45, hx + hr * 1.02, b); ctx.closePath(); fillStroke(ctx, '#d8402f', lw);
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(120,20,20,.35)'; ctx.lineWidth = .012; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(hx + i * .045, b); ctx.lineTo(hx + i * .03, hy - hr * 1.5); ctx.stroke(); } ctx.restore();
  rrect(ctx, hx - hr * 1.08, b - .045, hr * 2.16, .06, .025); fillStroke(ctx, '#b8322a', lw);
  circle(ctx, hx, hy - hr * 1.48, .045); fillStroke(ctx, '#f4efe6', lw);
};
HATS.bob = (ctx, hx, hy, hr, lw) => {   // dark short bob: a crown over the top and two side locks outside the face
  const col = '#4a3326';
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.06, Math.PI + .15, -.15); ctx.quadraticCurveTo(hx + hr * .4, hy - hr * .62, hx - hr * .1, hy - hr * .58); ctx.quadraticCurveTo(hx - hr * .7, hy - hr * .5, hx - hr * 1.03, hy - hr * .16); ctx.closePath(); fillStroke(ctx, col, lw);
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + sx * hr * .9, hy - hr * .4); ctx.quadraticCurveTo(hx + sx * hr * 1.22, hy + hr * .1, hx + sx * hr * 1.0, hy + hr * .42); ctx.quadraticCurveTo(hx + sx * hr * .86, hy + hr * .1, hx + sx * hr * .9, hy - hr * .4); fillStroke(ctx, col, lw); }
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ellipse(ctx, hx - hr * .35, hy - hr * .82, hr * .3, hr * .08, -.3); ctx.fill();
};
function peaCoat(ctx, { tw, tTop }) {   // double row of buttons and a turned-up collar
  ctx.fillStyle = '#1f2d57'; ctx.beginPath(); ctx.moveTo(-.08, tTop); ctx.lineTo(0, tTop + .1); ctx.lineTo(.08, tTop); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9b44a'; for (let i = 0; i < 3; i++) { circle(ctx, -.04, tTop + .13 + i * .06, .009); ctx.fill(); circle(ctx, .04, tTop + .13 + i * .06, .009); ctx.fill(); }
}
function labCoat(ctx, { tw, tTop }) {   // white coat with lapels, a blouse collar and a pen in the pocket
  ctx.fillStyle = '#5a7fc0'; ctx.beginPath(); ctx.moveTo(-.035, tTop); ctx.lineTo(0, tTop + .08); ctx.lineTo(.035, tTop); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80,80,90,.45)'; ctx.lineWidth = .01; ctx.beginPath(); ctx.moveTo(-.07, tTop); ctx.lineTo(-.01, tTop + .16); ctx.moveTo(.07, tTop); ctx.lineTo(.01, tTop + .16); ctx.moveTo(0, tTop + .16); ctx.lineTo(0, -.27); ctx.stroke();
  rrect(ctx, .03, tTop + .12, .06, .05, .006); ctx.fillStyle = 'rgba(80,80,90,.2)'; ctx.fill(); line(ctx, .05, tTop + .1, .05, tTop + .14, .012, '#2f63c9');
}
const WORKER = { cols: ['#2d3f73', '#2d3f73'], belt: false, hat: 'knit', outfit: peaCoat };
const TIPPER = { cols: ['#f7f5ef', '#f7f5ef'], belt: false, hat: 'bob', outfit: labCoat };
function silhouette(ctx, x, y, s, o = {}) { drawStick(ctx, Object.assign({ x, y, s, sil: o.col || '#3b2f45', hat: 'none' }, o)); }

// ---------- the tanker (side view, bow to the right); (x, y) = keel at amidships; 1000 units long ----------
// o: { fold (rad), lift (units), crack 0..1, name, patch 0..1, frost 0..1, sparks t }
function hullPath(ctx) {
  ctx.beginPath(); ctx.moveTo(-500, -150); ctx.lineTo(475, -150); ctx.lineTo(510, -162);
  ctx.quadraticCurveTo(470, -40, 400, 0); ctx.lineTo(-440, 0); ctx.quadraticCurveTo(-500, -10, -505, -70); ctx.closePath();
}
function drawTanker(ctx, o = {}) {
  const lw = o.lw || 7;
  // stern house and funnel
  rrect(ctx, -470, -255, 175, 108, 6); fillStroke(ctx, '#f1efe8', lw);
  for (let i = 0; i < 5; i++) { rrect(ctx, -455 + i * 32, -232, 20, 18, 4); fillStroke(ctx, '#ffd86a', lw * .5); }
  rrect(ctx, -420, -345, 60, 92, 6); fillStroke(ctx, '#3a3f47', lw);
  rrect(ctx, -420, -320, 60, 18, 2); fillStroke(ctx, '#e7e3d6', lw * .5);
  // midship house and bridge
  rrect(ctx, 90, -262, 150, 115, 6); fillStroke(ctx, '#f1efe8', lw);
  rrect(ctx, 105, -305, 120, 46, 6); fillStroke(ctx, '#f1efe8', lw);
  for (let i = 0; i < 4; i++) { rrect(ctx, 115 + i * 27, -296, 18, 20, 4); fillStroke(ctx, '#ffd86a', lw * .5); }
  for (let i = 0; i < 4; i++) { rrect(ctx, 105 + i * 34, -238, 20, 18, 4); fillStroke(ctx, '#ffd86a', lw * .5); }
  // masts and the fore-and-aft catwalk
  line(ctx, 420, -150, 420, -390, lw * 1.3); line(ctx, 395, -330, 445, -330, lw);
  line(ctx, -150, -150, -150, -300, lw * 1.2); line(ctx, -175, -270, -125, -270, lw);
  line(ctx, -295, -182, 90, -182, lw * .8); line(ctx, 240, -182, 470, -182, lw * .8);
  for (let x = -280; x < 470; x += 45) if (x < 90 || x > 240) line(ctx, x, -182, x, -150, lw * .5);
  // hull: grey topsides, black boot-top, red below the waterline
  hullPath(ctx); ctx.fillStyle = '#5d6873'; ctx.fill();
  ctx.save(); hullPath(ctx); ctx.clip();
  ctx.fillStyle = '#c0473a'; ctx.fillRect(-520, -60, 1050, 80);
  ctx.fillStyle = '#26232a'; ctx.fillRect(-520, -68, 1050, 10);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(-520, -146, 1050, 10);
  ctx.fillStyle = 'rgba(20,10,30,.18)'; ctx.fillRect(-520, -40, 1050, 60);
  ctx.strokeStyle = 'rgba(20,20,30,.25)'; ctx.lineWidth = lw * .4; for (let x = -420; x < 420; x += 70) { ctx.beginPath(); ctx.moveTo(x, -150); ctx.lineTo(x, -68); ctx.stroke(); }
  if (o.frost) { ctx.globalAlpha = o.frost; ctx.fillStyle = '#dff1ff'; ctx.fillRect(-520, -160, 1050, 26); ctx.globalAlpha = 1; }
  if (o.patch) { ctx.globalAlpha = clamp(o.patch); rrect(ctx, -55, -152, 110, 150, 6); ctx.fillStyle = '#7f8b97'; ctx.fill(); ctx.setLineDash([6, 8]); ctx.lineWidth = lw * .9; ctx.strokeStyle = '#f7c24a'; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  ctx.restore();
  hullPath(ctx); fillStroke(ctx, null, lw);
  for (let x = -460; x < 460; x += 38) line(ctx, x, -150, x, -168, lw * .4);
  line(ctx, -470, -168, 490, -168, lw * .6);
  for (let x = -350; x < 380; x += 95) { if (Math.abs(x) < 60) continue; circle(ctx, x, -112, 9); fillStroke(ctx, '#ffe8a0', lw * .45); }
  if (o.name) text(ctx, 'SCHENECTADY', 330, -112, 30, '#f6f2ea', INK, 0, 'Poppins', 800);
}
const crackPts = []; { const R = rng(9); for (let i = 0; i <= 8; i++) crackPts.push([(i % 2 ? 1 : -1) * (6 + R() * 10), -150 + i * 18.5]); }
function drawCrack(ctx, p, lw = 7, x0 = 0) {   // zigzag crack down the side at amidships, drawn to progress p
  if (p <= 0) return; const n = crackPts.length - 1, m = p * n, pts = [];
  for (let i = 0; i <= Math.floor(m); i++) pts.push([x0 + crackPts[i][0], crackPts[i][1]]);
  if (m < n) { const i = Math.floor(m), f = m - i; pts.push([x0 + lerp(crackPts[i][0], crackPts[i + 1][0], f), lerp(crackPts[i][1], crackPts[i + 1][1], f)]); }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(ctx, pts, false); ctx.lineWidth = lw * 1.8; ctx.strokeStyle = '#15121a'; ctx.stroke();
  path(ctx, pts, false); ctx.lineWidth = lw * .5; ctx.strokeStyle = '#ffb35a'; ctx.stroke(); ctx.restore();
}
function tanker(ctx, x, y, k, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const a = o.fold || 0, lift = o.lift || 0;
  if (a > 0) {
    for (const h of [-1, 1]) {
      ctx.save(); ctx.translate(0, -lift); ctx.rotate(h * a);
      ctx.beginPath(); ctx.rect(h < 0 ? -700 : 0, -900, 700, 1100); ctx.clip();
      drawTanker(ctx, o);
      drawCrack(ctx, 1, 6, h * 2);   // the torn edge
      ctx.restore();
    }
  } else { drawTanker(ctx, o); drawCrack(ctx, o.crack || 0); }
  ctx.restore();
}

// ---------- small cargo ship for the open sea (L08, L14); (x, y) = keel at amidships ----------
function smallShip(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.roll || 0);
  const a = o.split || 0;
  const body = () => {
    rrect(ctx, -40, -150, 90, 62, 6); fillStroke(ctx, '#f1efe8', 6);
    for (let i = 0; i < 3; i++) { rrect(ctx, -30 + i * 26, -138, 16, 14, 3); fillStroke(ctx, '#ffd86a', 3); }
    rrect(ctx, -10, -190, 30, 42, 4); fillStroke(ctx, '#3a3f47', 6);
    line(ctx, -150, -90, -150, -210, 7); line(ctx, 160, -90, 160, -210, 7);
    ctx.beginPath(); ctx.moveTo(-240, -90); ctx.lineTo(230, -90); ctx.lineTo(260, -100); ctx.quadraticCurveTo(240, -20, 190, 0); ctx.lineTo(-200, 0); ctx.quadraticCurveTo(-240, -10, -244, -50); ctx.closePath();
    ctx.fillStyle = o.col || '#5d6873'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#c0473a'; ctx.fillRect(-260, -36, 540, 50); if (o.frost) { ctx.globalAlpha = o.frost; ctx.fillStyle = '#dff1ff'; ctx.fillRect(-260, -96, 540, 22); } ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  };
  if (a > 0) {
    for (const h of [-1, 1]) { ctx.save(); ctx.translate(h * a * 60, a * 30); ctx.rotate(h * a * .35); ctx.beginPath(); ctx.rect(h < 0 ? -300 : 0, -300, 300, 400); ctx.clip(); body(); ctx.restore(); }
  } else {
    body();
    if (o.crack) { ctx.save(); ctx.translate(0, 0); ctx.scale(.62, .62); drawCrack(ctx, o.crack, 8); ctx.restore(); }
  }
  ctx.restore();
}

// ---------- worlds ----------
function stars(ctx, n, y1, seed = 3, t = 0) { const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * 1600 - 260, y = R() * y1 - 300, r = 2 + R() * 3; ctx.globalAlpha = .55 + .45 * Math.sin(t * 2 + i); circle(ctx, x, y, r); ctx.fillStyle = '#fffbe6'; ctx.fill(); } ctx.globalAlpha = 1; }
function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * .5, x, y, r * 3); g.addColorStop(0, 'rgba(255,250,220,.5)'); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  circle(ctx, x, y, r); ctx.fillStyle = '#fff6cf'; ctx.fill(); circle(ctx, x + r * .3, y - r * .1, r * .18); ctx.fillStyle = 'rgba(200,190,150,.35)'; ctx.fill();
}
function crane(ctx, x, base, h, s = 1, col = '#e0a03a') {   // a shipyard crane: lattice tower and jib
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-14, -h); ctx.moveTo(26, 0); ctx.lineTo(14, -h); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); for (let y = 0; y > -h; y -= 50) { ctx.moveTo(-24, y); ctx.lineTo(22, y - 50); } ctx.stroke();
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-90, -h); ctx.lineTo(260, -h); ctx.stroke();
  line(ctx, 200, -h, 200, -h + 120, 3, '#3a3f47'); rrect(ctx, 190, -h + 118, 20, 18, 3); fillStroke(ctx, '#3a3f47', 3);
  rrect(ctx, -30, -h - 10, 60, 40, 4); fillStroke(ctx, col, 4);
  ctx.restore();
}
// the dock at night: twilight-blue sky, stars, yard cranes and lamps on the far shore, still water
function dockWorld(ctx, cam, t, o = {}) {
  const hz = o.hz || 760;
  applyCam(ctx, cam, .1); drawSky(ctx, '#27459a', '#9fa9e0', -800, hz + 60); stars(ctx, 50, hz - 150, 4, t);
    applyCam(ctx, cam, .4);
  ctx.fillStyle = '#3d4f86'; ctx.beginPath(); ctx.moveTo(-1200, hz); for (let x = -1200; x <= 2400; x += 40) ctx.lineTo(x, hz - 60 - 30 * Math.sin(x * .005) - 15 * Math.sin(x * .017)); ctx.lineTo(2400, hz); ctx.closePath(); ctx.fill();
  crane(ctx, -120, hz - 20, 420, .9, '#c98d3a'); crane(ctx, 980, hz - 20, 380, .85, '#c98d3a');
  for (let i = 0; i < 18; i++) { const lx = -900 + i * 190; circle(ctx, lx, hz - 30 - (i % 3) * 10, 7); ctx.fillStyle = '#ffd86a'; ctx.fill(); }
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, hz, 0, hz + 400); g.addColorStop(0, '#3d79b3'); g.addColorStop(1, '#25507f'); ctx.fillStyle = g; ctx.fillRect(-1600, hz, 4200, 2600);
  ctx.globalAlpha = .55; for (let i = 0; i < 26; i++) { const R = rng(30 + i), x = -700 + R() * 2500, y = hz + 30 + R() * 380; line(ctx, x, y, x + 50 + R() * 50, y, 5, '#9fc9ef'); } ctx.globalAlpha = 1;
}
function pier(ctx, y0, t, o = {}) {   // the wooden pier in front, with bollards and lamp posts; top edge at y0
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-1600, y0, 4200, 2600); line(ctx, -1600, y0, 2600, y0, 7);
  ctx.fillStyle = '#b07a48'; ctx.fillRect(-1600, y0 - 6, 4200, 14);
  for (let x = -1600; x < 2600; x += 120) line(ctx, x, y0 + 14, x + 30, 2400, 4, 'rgba(40,20,10,.35)');
  for (const bx of (o.bollards || [180, 900])) { rrect(ctx, bx - 26, y0 - 52, 52, 56, 12); fillStroke(ctx, '#34383f', 6); ellipse(ctx, bx, y0 - 52, 30, 10); fillStroke(ctx, '#4a4f57', 5); }
  for (const lx of (o.lamps || [-60, 1140])) {
    line(ctx, lx, y0, lx, y0 - 330, 10); rrect(ctx, lx - 24, y0 - 372, 48, 44, 8); fillStroke(ctx, '#ffe7a0', 6);
    const g = ctx.createRadialGradient(lx, y0 - 350, 10, lx, y0 - 350, 200); g.addColorStop(0, 'rgba(255,230,150,.45)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.fillRect(lx - 200, y0 - 550, 400, 400);
  }
}
function snow(ctx, t, a = 1, n = 40, seed = 5) { if (a <= 0) return; const R = rng(seed); ctx.save(); ctx.globalAlpha = clamp(a) * .8; ctx.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const x = ((R() * 1400 + Math.sin(t + i) * 30) % 1400) - 160, y = ((R() * 2200 + t * (60 + R() * 60)) % 2200) - 140, r = 3 + R() * 5; circle(ctx, x, y, r); ctx.fill(); } ctx.restore(); }
function daySky(ctx, cam, t, hz, o = {}) {
  applyCam(ctx, cam, .1); drawSky(ctx, o.top || '#3ea6ee', o.bot || '#d5f0fb', -800, hz + 60);
  applyCam(ctx, cam, .15); if (!o.noSun) drawSun(ctx, o.sunX || 860, o.sunY || 260, 62, t, .85);
  applyCam(ctx, cam, .25); drawCloud(ctx, 160 + t * 6, 250, 82, 3, .95); drawCloud(ctx, 760 + t * 4, 400, 58, 5, .95);
}
// bright open sea; o.cold: paler, greyer palette (L06, L08, L14, L17)
function seaWorld(ctx, cam, t, o = {}) {
  const hz = o.hz || 720;
  daySky(ctx, cam, t, hz, o.cold ? { top: '#6fb2e6', bot: '#e8f4fb', noSun: true } : {});
  applyCam(ctx, cam, .4);
  if (false) for (const [x, w, h] of [[-100, 220, 120], [300, 140, 80], [880, 260, 150], [1250, 160, 90]]) { path(ctx, [[x - w / 2, hz], [x - w * .15, hz - h], [x + w * .1, hz - h * .8], [x + w / 2, hz]]); fillStroke(ctx, '#f4fbff', 6); path(ctx, [[x, hz], [x + w * .1, hz - h * .8], [x + w / 2, hz]]); ctx.fillStyle = 'rgba(120,180,220,.35)'; ctx.fill(); }
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, hz, 0, hz + 900); g.addColorStop(0, o.cold ? '#5f9fcf' : '#3fa9d8'); g.addColorStop(1, o.cold ? '#2f6f9f' : '#1f7fb0'); ctx.fillStyle = g; ctx.fillRect(-1600, hz, 4200, 2600);
  line(ctx, -1600, hz, 2600, hz, 5, 'rgba(34,28,34,.4)');
  for (let r = 0; r < 9; r++) { const y = hz + 30 + r * r * 14, sp = 20 + r * 6; for (let i = 0; i < 9; i++) { const x = ((i * 230 + r * 90 + t * sp) % 2300) - 600; ctx.beginPath(); ctx.arc(x, y, 14 + r * 3, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 4 + r * .6; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke(); } }
}
// a front water layer over a hull: waves line and a see-through band
function waterFront(ctx, y, t, a = .78, col = '#2f6aa3') {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-1600, y);
  for (let x = -1600; x <= 2600; x += 40) ctx.lineTo(x, y + Math.sin(x * .03 + t * 1.5) * 4); ctx.lineTo(2600, 2600); ctx.lineTo(-1600, 2600); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.beginPath(); for (let x = -1600; x <= 2600; x += 40) ctx[x === -1600 ? 'moveTo' : 'lineTo'](x, y + Math.sin(x * .03 + t * 1.5) * 4); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(220,240,255,.8)'; ctx.stroke();
}
// shipyard by day: cranes, a wall of hull plates (L07, L09, L15, L17)
function yardWorld(ctx, cam, t, o = {}) {
  const hz = o.hz || 640;
  daySky(ctx, cam, t, hz);
  applyCam(ctx, cam, .45); crane(ctx, 60, hz, 430, 1); crane(ctx, 760, hz, 480, 1.05, '#d9534a');
  ctx.fillStyle = '#8fb5c9'; ctx.fillRect(-1200, hz - 40, 3600, 60);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c9b48f'; ctx.fillRect(-1600, hz, 4200, 2600); line(ctx, -1600, hz, 2600, hz, 5, 'rgba(34,28,34,.45)');
}
function plateWall(ctx, x0, y0, w, h, o = {}) {   // grey steel plates; o.seam: x of a weld seam (glow 0..1); o.rivets: show rivet rows
  rrect(ctx, x0, y0, w, h, 8); fillStroke(ctx, o.col || '#7d8894', 7);
  ctx.save(); rrect(ctx, x0, y0, w, h, 8); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x0, y0, w, 18); ctx.fillStyle = 'rgba(20,20,40,.14)'; ctx.fillRect(x0 + w * .6, y0, w * .4, h);
  for (let y = y0 + h / 3; y < y0 + h - 10; y += h / 3) line(ctx, x0, y, x0 + w, y, 4, 'rgba(30,30,40,.35)');
  if (o.rivets) for (let y = y0 + 30; y < y0 + h; y += 34) for (const sx of o.rivets) { circle(ctx, sx, y, 8); fillStroke(ctx, '#9aa4ae', 3); }
  if (o.seam != null) { line(ctx, o.seam, y0, o.seam, y0 + h * (o.seamLen ?? 1), 16, '#5c636c'); if (o.glow) { ctx.globalAlpha = clamp(o.glow); line(ctx, o.seam, y0, o.seam, y0 + h * (o.seamLen ?? 1), 10, '#ffb14a'); ctx.globalAlpha = 1; } for (let y = y0 + 8; y < y0 + h * (o.seamLen ?? 1); y += 16) { ctx.beginPath(); ctx.arc(o.seam, y, 8, Math.PI * .1, Math.PI * .9); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,30,40,.5)'; ctx.stroke(); } }
  ctx.restore();
}
function sparks(ctx, x, y, t, a = 1, n = 14) { if (a <= 0) return; const R = rng(Math.floor(t * 20)); ctx.save(); ctx.globalAlpha = clamp(a); for (let i = 0; i < n; i++) { const ang = R() * TAU, d = 20 + R() * 90; line(ctx, x + Math.cos(ang) * d * .3, y + Math.sin(ang) * d * .3, x + Math.cos(ang) * d, y + Math.sin(ang) * d + d * .3, 5, i % 2 ? '#ffe14d' : '#ff9a3a'); } circle(ctx, x, y, 20); ctx.fillStyle = '#fffbe6'; ctx.fill(); ctx.restore(); }
// the lab in Cambridge: warm wall, window onto stone spires, shelves, wooden floor (L10-L13, L16)
function spires(ctx, x0, base, w) {
  ctx.fillStyle = '#e9d7a8'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) { const x = x0 + i * w / 4; rrect(ctx, x, base - 150, w / 4 - 10, 150, 2); ctx.fill(); ctx.stroke(); path(ctx, [[x + 4, base - 150], [x + w / 8 - 5, base - 250 - (i % 2) * 40], [x + w / 4 - 14, base - 150]]); ctx.fill(); ctx.stroke(); }
  for (let i = 0; i < 6; i++) { rrect(ctx, x0 + 14 + i * w / 6.4, base - 110, 18, 40, 9); ctx.fillStyle = '#7fa8d6'; ctx.fill(); }
}
function labWorld(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .2);
  ctx.fillStyle = '#f2d7a0'; ctx.fillRect(-1200, -1200, 3600, 2400);
  ctx.fillStyle = 'rgba(200,140,70,.12)'; for (let x = -1200; x < 2400; x += 90) ctx.fillRect(x, -1200, 40, 2400);
  // window with sky and spires
  rrect(ctx, 600, 230, 380, 430, 10); fillStroke(ctx, '#bfe4fa', 9);
  ctx.save(); rrect(ctx, 600, 230, 380, 430, 10); ctx.clip(); drawCloud(ctx, 760 + t * 5, 320, 50, 2, .95); spires(ctx, 610, 660, 360); ctx.fillStyle = '#7fbf58'; ctx.fillRect(600, 640, 380, 30); ctx.restore();
  line(ctx, 790, 230, 790, 660, 8); line(ctx, 600, 445, 980, 445, 8);
  // shelf with flasks
  rrect(ctx, 80, 420, 420, 22, 6); fillStroke(ctx, '#9a6436', 6);
  for (const [x, c] of [[130, '#6fd0a0'], [220, '#f2b52a'], [320, '#e8619a'], [420, '#7fb6ff']]) { ctx.beginPath(); ctx.moveTo(x - 14, 340); ctx.lineTo(x - 14, 370); ctx.lineTo(x - 40, 418); ctx.lineTo(x + 40, 418); ctx.lineTo(x + 14, 370); ctx.lineTo(x + 14, 340); ctx.closePath(); fillStroke(ctx, c, 5); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#b7834f'; ctx.fillRect(-1600, 1010, 4200, 2600); line(ctx, -1600, 1010, 2600, 1010, 6);
  for (let x = -1600; x < 2600; x += 140) line(ctx, x, 1010, x - 60, 2400, 4, 'rgba(70,40,20,.3)');
}
function bench(ctx, x0, x1, y) {   // a wooden workbench top at y with two legs
  rrect(ctx, x0, y, x1 - x0, 34, 6); fillStroke(ctx, '#a8703f', 7);
  for (const lx of [x0 + 40, x1 - 70]) { rrect(ctx, lx, y + 34, 30, 1010 - y - 34, 4); fillStroke(ctx, '#8a5a30', 6); }
}
function thermometer(ctx, x, y, h, level, mark = .45, a = 1) {   // level and mark 0..1 from bottom; red line = the temperature where steel changes
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  rrect(ctx, -26, -h, 52, h, 26); fillStroke(ctx, '#ffffff', 6);
  circle(ctx, 0, 18, 40); fillStroke(ctx, level < mark ? '#4aa3e8' : '#e0392f', 6);
  rrect(ctx, -11, -h + 22 + (h - 30) * (1 - level), 22, (h - 30) * level + 10, 10); ctx.fillStyle = level < mark ? '#4aa3e8' : '#e0392f'; ctx.fill();
  for (let i = 1; i < 6; i++) line(ctx, 14, -h + 22 + (h - 30) * (i / 6), 24, -h + 22 + (h - 30) * (i / 6), 4);
  const my = -h + 22 + (h - 30) * (1 - mark); line(ctx, -46, my, 46, my, 9, '#e0392f'); line(ctx, -46, my, 46, my, 3, '#ffffff');
  ctx.restore();
}
// three-point test: a steel bar on two supports, a ram presses its middle. o: { press 0..1, bend 0..1, snap 0..1 (cold), tear 0..1 (warm), cold }
function testRig(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // frame
  rrect(ctx, -300, 40, 600, 40, 8); fillStroke(ctx, '#4b5560', 7);
  rrect(ctx, -280, -360, 34, 400, 6); fillStroke(ctx, '#5c6873', 7); rrect(ctx, 246, -360, 34, 400, 6); fillStroke(ctx, '#5c6873', 7);
  rrect(ctx, -300, -400, 600, 50, 8); fillStroke(ctx, '#4b5560', 7);
  // screw wheel on top
  const wr = (o.press || 0) * 9; ellipse(ctx, 0, -425, 90, 20); fillStroke(ctx, '#e0392f', 6); line(ctx, Math.cos(wr) * 80, -425 + Math.sin(wr) * 8, -Math.cos(wr) * 80, -425 - Math.sin(wr) * 8, 6, '#9c2f28');
  // supports
  for (const sx of [-180, 180]) { path(ctx, [[sx - 34, 40], [sx, -8], [sx + 34, 40]]); fillStroke(ctx, '#3a3f47', 6); }
  // bar
  const bend = o.bend || 0, snap = o.snap || 0, tear = o.tear || 0, col = o.cold ? '#b8d8ef' : '#cfd3d8';
  const by = x => -20 + bend * 110 * (1 - (x / 230) ** 2);
  const ramY = -350 + 300 + (o.press || 0) * 30 + bend * 110;
  rrect(ctx, -26, -350, 52, ramY - (-350) - 20, 6); fillStroke(ctx, '#9aa4ae', 6);
  path(ctx, [[-40, ramY - 22], [40, ramY - 22], [0, ramY - 2]]); fillStroke(ctx, '#3a3f47', 6);
  const half = (h, off, rot, neck) => {
    ctx.save(); ctx.translate(h * off * 110, off * 40); ctx.rotate(h * rot);
    const pts = []; for (let i = 0; i <= 20; i++) { const xx = h * (4 + i * 11.3); pts.push([xx, by(xx) - 16 + (i < 4 ? neck * (4 - i) * 2.5 : 0)]); }
    for (let i = 20; i >= 0; i--) { const xx = h * (4 + i * 11.3); pts.push([xx, by(xx) + 16 - (i < 4 ? neck * (4 - i) * 2.5 : 0)]); }
    path(ctx, pts); fillStroke(ctx, col, 6);
    if (o.cold) { ctx.globalAlpha = .7; for (let i = 2; i < 20; i += 3) { const xx = h * (4 + i * 11.3); line(ctx, xx - 6, by(xx) - 16, xx + 6, by(xx) - 16, 4, '#ffffff'); } ctx.globalAlpha = 1; }
    ctx.restore();
  };
  half(-1, snap, snap * .5, tear); half(1, snap, snap * .5, tear);
  if (o.cold && snap > 0) burst(ctx, 0, -20, 70 * (1 - snap * .4), 10, '#ffffff', 4);
  ctx.restore();
}
function iconCross(ctx, x, y, r, p) { if (p <= 0) return; ctx.save(); ctx.lineCap = 'round'; const e = easeOut(clamp(p)); line(ctx, x - r, y - r, x - r + 2 * r * e, y - r + 2 * r * e, 30, INK); line(ctx, x - r, y - r, x - r + 2 * r * e, y - r + 2 * r * e, 18, '#e0392f'); if (p > .5) { const f = easeOut(clamp(p * 2 - 1)); line(ctx, x + r, y - r, x + r - 2 * r * f, y - r + 2 * r * f, 30, INK); line(ctx, x + r, y - r, x + r - 2 * r * f, y - r + 2 * r * f, 18, '#e0392f'); } ctx.restore(); }
function stormIcon(ctx, x, y, s, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  cloudShape(ctx, 0, 0, 100, 2); ctx.fillStyle = '#8f9bb0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  path(ctx, [[10, 40], [-30, 130], [5, 120], [-20, 200], [50, 95], [15, 105], [40, 40]]); fillStroke(ctx, '#ffe14d', 6);
  ctx.restore();
}
function qmark(ctx, x, y, size, a = 1, col = '#ffd23a') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); text(ctx, '?', x, y, size, col, INK, size * .12, 'Poppins', 800); ctx.restore(); }
function breath(ctx, x, y, t, a = 1) { const p = (t * .8) % 1; puff(ctx, x + p * 50, y - p * 30, 22 + p * 18, t, '#ffffff', 7, a * (1 - p) * .8); }
function calendar(ctx, x, y, s, day, flip) {   // a wall calendar: JAN, a day number; flip 0..1 tears the top page away
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -110, -140, 220, 260, 12); fillStroke(ctx, '#fffaf0', 7);
  rrect(ctx, -110, -140, 220, 70, 12); fillStroke(ctx, '#e0392f', 7);
  text(ctx, 'JAN', 0, -104, 46, '#fff', INK, 0, 'Poppins', 800);
  text(ctx, String(day), 0, 30, 110, INK, INK, 0, 'Poppins', 800);
  if (flip > 0 && flip < 1) { ctx.save(); ctx.translate(0, -70); ctx.rotate(-flip * 1.6); ctx.globalAlpha = 1 - flip; rrect(ctx, -110, 0, 220, 190, 6); fillStroke(ctx, '#fffaf0', 6); text(ctx, String(day - 1), 0, 100, 110, INK, INK, 0, 'Poppins', 800); ctx.restore(); }
  ctx.restore();
}
function stamp(ctx, str, x, y, p, rot = -.12, col = '#d9443a') { if (p <= 0) return; const k = 1 + 1.2 * (1 - easeOut(clamp(p / .5))); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = clamp(p * 3); ctx.font = '800 76px Poppins'; const w = ctx.measureText(str).width + 50; rrect(ctx, -w / 2, -56, w, 112, 14); ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.stroke(); text(ctx, str, 0, 4, 76, col, INK, 0, 'Poppins', 800); ctx.restore(); }


// ---------- foregrounds below the caption band (y 1270-1920), so the lower frame is never empty ----------
function crate(ctx, x, y, w, h, col = '#b9844e') { rrect(ctx, x - w / 2, y - h, w, h, 6); fillStroke(ctx, col, 7); line(ctx, x - w / 2 + 10, y - h + 10, x + w / 2 - 10, y - 10, 6, 'rgba(60,30,10,.45)'); line(ctx, x - w / 2, y - h * .5, x + w / 2, y - h * .5, 5, 'rgba(60,30,10,.35)'); }
function drum(ctx, x, y, r, h, col = '#3f7a56') { rrect(ctx, x - r, y - h, r * 2, h, 10); fillStroke(ctx, col, 7); ellipse(ctx, x, y - h, r, r * .3); fillStroke(ctx, mix(col, '#ffffff', .25), 6); for (const k of [.33, .66]) line(ctx, x - r, y - h * k, x + r, y - h * k, 5, 'rgba(20,20,20,.35)'); }
function ropeCoil(ctx, x, y, r) { for (let i = 0; i < 4; i++) { ellipse(ctx, x, y - i * 10, r - i * 8, (r - i * 8) * .38); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#e6d3a5'; ctx.stroke(); } }
function snowPile(ctx, x, y, w) { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * .3, y - w * .28, x, y - w * .22); ctx.quadraticCurveTo(x + w * .3, y - w * .3, x + w / 2, y); ctx.closePath(); fillStroke(ctx, '#f4fbff', 6); }
function pierFG(ctx, t, o = {}) {   // dock: crates, oil drums, rope coils, a railing at the very bottom
  const sx = o.shift || 0;
  if (o.day) { ctx.fillStyle = '#8a5a34'; ctx.fillRect(-300, 1270, 1700, 700); for (let x = -300; x < 1400; x += 120) line(ctx, x, 1270, x + 30, 1970, 4, 'rgba(40,20,10,.35)'); }
  crate(ctx, 120 + sx, 1560, 200, 170); crate(ctx, 150 + sx, 1390, 150, 130, '#c99558');
  drum(ctx, 930 + sx, 1600, 70, 190); drum(ctx, 1060 + sx, 1650, 70, 190, '#c0473a');
  ropeCoil(ctx, 560 + sx, 1560, 120);
  crate(ctx, 330 + sx, 1760, 180, 120, '#a8703f'); ropeCoil(ctx, 800 + sx, 1760, 90);
  rrect(ctx, -200, 1800, 1500, 30, 8); fillStroke(ctx, '#6b4426', 7); for (let x = -160; x < 1300; x += 170) { rrect(ctx, x + sx * .5, 1760, 26, 200, 6); fillStroke(ctx, '#6b4426', 6); }
}
function labFG(ctx, t, o = {}) {   // a big cabinet front across the bottom, with drawers and things on top
  rrect(ctx, -100, 1300, 1280, 700, 10); fillStroke(ctx, '#9a6436', 8);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = 20 + c * 350, y = 1360 + r * 230; rrect(ctx, x, y, 320, 200, 10); fillStroke(ctx, '#b07644', 6); rrect(ctx, x + 120, y + 85, 80, 22, 10); fillStroke(ctx, '#e8c04a', 5); }
  rrect(ctx, -100, 1290, 1280, 30, 6); fillStroke(ctx, '#7b4d29', 6);
  if (o.items !== false) {
    rrect(ctx, 120, 1220, 210, 72, 6); fillStroke(ctx, '#fffaf0', 6); for (let i = 0; i < 3; i++) line(ctx, 140, 1240 + i * 16, 300, 1240 + i * 16, 4, 'rgba(60,60,90,.4)');   // a notebook
    for (let i = 0; i < 4; i++) { rrect(ctx, 700, 1270 - i * 18, 240, 16, 6); fillStroke(ctx, i % 2 ? '#cfd3d8' : '#b8c0c8', 4); }   // a stack of steel bars
  }
}
function seaFG(ctx, t, o = {}) {   // big near waves, and a buoy on the warm sea
  for (let r = 0; r < 4; r++) { const y = 1330 + r * 150, amp = 26 + r * 8; ctx.beginPath(); ctx.moveTo(-300, 2000); for (let x = -300; x <= 1400; x += 30) ctx.lineTo(x, y + Math.sin(x * .012 + t * (1.3 + r * .2) + r) * amp); ctx.lineTo(1400, 2000); ctx.closePath(); ctx.fillStyle = mix(o.cold ? '#4f8fc0' : '#2f8fc4', '#1a4f80', r * .2); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(230,245,255,.75)'; ctx.stroke();
    if (false) for (let k = 0; k < 2; k++) { const fx = ((k * 620 + r * 260 + t * (30 + r * 10)) % 1500) - 200, fy = y + 10 + Math.sin(fx * .012 + t * 1.3 + r) * amp; ellipse(ctx, fx, fy, 70 + r * 20, 18 + r * 5); fillStroke(ctx, '#f4fbff', 6); } }
  if (!o.cold) { const by = 1450 + Math.sin(t * 2) * 12; rrect(ctx, 840, by - 120, 70, 120, 14); fillStroke(ctx, '#e0392f', 7); rrect(ctx, 840, by - 70, 70, 26, 4); fillStroke(ctx, '#ffffff', 5); line(ctx, 875, by - 120, 875, by - 170, 8); }
}
function yardFG(ctx, t, o = {}) {   // stacked steel plates, gas bottles, a cable, a crate
  for (let i = 0; i < 5; i++) { rrect(ctx, 40 + i * 6, 1700 - i * 34, 420, 30, 5); fillStroke(ctx, i % 2 ? '#8a95a1' : '#7d8894', 5); }
  for (const [x, c] of [[700, '#3f7a56'], [790, '#e0392f']]) { rrect(ctx, x, 1420, 70, 300, 30); fillStroke(ctx, c, 7); rrect(ctx, x + 22, 1390, 26, 34, 6); fillStroke(ctx, '#3a3f47', 5); }
  ctx.beginPath(); ctx.moveTo(760, 1400); ctx.bezierCurveTo(600, 1300, 520, 1900, 300, 1880); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  crate(ctx, 1000, 1760, 200, 180);
  ctx.fillStyle = 'rgba(120,90,50,.15)'; for (let i = 0; i < 12; i++) { const R = rng(90 + i); ellipse(ctx, R() * 1100, 1300 + R() * 600, 50, 14); ctx.fill(); }
}

// ---------- shots ----------
// S01 (L01): the tanker tied at the dock, camera gliding in; on "then" a crack shoots down its side; on "snapped" it folds
SHOTS.push({ start: S[0], end: S[1], draw(ctx, lt, t) {
  const tS = wt(1, 12), dr = drift(t, 3), z = 1.05 + lt * .035;
  const sh = t > tS ? shake(t, 14 * Math.max(0, 1 - (t - tS) / .6), 3) : [0, 0];
  const cam = zoomAt(540, 820, z, dr[0] + sh[0], dr[1] + sh[1]);
  dockWorld(ctx, cam, t);
  const f = ramp(t, tS, .35);
  tanker(ctx, 540, 900, 1.0, { crack: ramp(t, wt(1, 11) - .1, Math.max(.2, tS - wt(1, 11) + .1)), fold: f * .13, lift: f * 32, name: true });
  waterFront(ctx, 842, t, .72);
  if (t > tS && t < tS + .5) burst(ctx, 540, 745, 120 * easeOut((t - tS) / .5), 12, '#ffd23a', 6);
  puff(ctx, 520, 760, 70, t, '#ffffff', 3, (t > tS ? 1 - (t - tS) / .9 : 0) * .9);
  pier(ctx, 990, t, { bollards: [200, 860] });
  for (const [bx, sx] of [[200, 120], [860, 960]]) { ctx.beginPath(); ctx.moveTo(bx, 945); ctx.quadraticCurveTo((bx + sx) / 2, 900, sx, 770); ctx.lineWidth = 7; ctx.strokeStyle = '#e6d3a5'; ctx.stroke(); }
} });

// S02 (L02): wide on the yard; the folded ship in the distance; the worker on the pier, cold, breath puffs; labels
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 900, 1.02 + lt * .03, dr[0] - lt * 14, dr[1]);
  dockWorld(ctx, cam, t, { hz: 700 });
  tanker(ctx, 600, 820, .62, { fold: .13, lift: 32, name: true });
  waterFront(ctx, 784, t, .72);
  pier(ctx, 1000, t, { bollards: [120, 980], lamps: [40] });
  const shiver = Math.sin(t * 40) * .02;
  drawStick(ctx, C(WORKER, { x: 250 - lt * 6, y: 990, s: 430, lean: shiver, arms: { L: [.9, -2.4], R: [.9, -2.4] }, face: { eyes: 'wide', look: [.8, -.2], mouth: 'o', blink: blinkAt(lt, 2.2) } }));
  breath(ctx, 330, 610, t, .9);
  thermometer(ctx, 905, 980, 230, .18, .45, ramp(t, wt(2, 6), .3));
  label(ctx, 'Portland, Oregon', 108, 330, ramp(t, wt(2, 3), .25));
  label(ctx, '16 January 1943', 108, 430, ramp(t, wt(2, 7), .25));
} });

// S03 (L03) + S04 (L04): overhead on the deck. L03: the bang. L04: a crack runs rail to rail; on "down" a side close-up
function deckView(ctx, cam, t, o) {
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#25507f'; ctx.fillRect(-600, -600, 2300, 3200);   // water far below the deck edges
  ctx.globalAlpha = .4; for (let i = 0; i < 20; i++) { const R = rng(70 + i); line(ctx, R() * 1200 - 60, R() * 1900, R() * 1200 + 40, R() * 1900, 5, '#9fc9ef'); } ctx.globalAlpha = 1;
  rrect(ctx, 150, -300, 780, 2600, 30); fillStroke(ctx, '#7a8590', 8);   // the deck seen from above
  for (let y = -260; y < 2300; y += 120) line(ctx, 150, y, 930, y, 4, 'rgba(30,30,40,.3)');
  for (const px of [330, 420]) line(ctx, px, -300, px, 2300, 16, '#c0473a');   // pipes along the deck
  rrect(ctx, 600, -300, 50, 2600, 6); fillStroke(ctx, '#d9d4c7', 5);       // catwalk
  for (let y = -280; y < 2300; y += 60) line(ctx, 600, y, 650, y, 4, 'rgba(60,60,60,.5)');
  ctx.fillStyle = '#5c6670'; ctx.fillRect(150, -300, 18, 2600); ctx.fillRect(912, -300, 18, 2600);
  for (const [vx, vy] of [[260, 1150], [260, 1600], [780, 1350], [780, 1850]]) { circle(ctx, vx, vy, 34); fillStroke(ctx, '#c0473a', 7); line(ctx, vx - 26, vy, vx + 26, vy, 6, '#7a2620'); }   // valve wheels
  const p = o.crack || 0, R = rng(12), pts = [];
  for (let i = 0; i <= 14; i++) pts.push([150 + i * 55.7, 660 + (i % 2 ? 22 : -22) + (R() - .5) * 20]);
  const n = Math.max(1, Math.floor(p * 14)), part = pts.slice(0, n + 1);
  if (p > 0) { ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; path(ctx, part, false); ctx.lineWidth = 16; ctx.strokeStyle = '#15121a'; ctx.stroke(); path(ctx, part, false); ctx.lineWidth = 5; ctx.strokeStyle = '#ffb35a'; ctx.stroke(); ctx.restore(); }
}
SHOTS.push({ start: S[2], end: S[3], draw(ctx, lt, t) {
  const tB = wt(3, 3), sh = t > tB ? shake(t, 14 * Math.max(0, 1 - (t - tB) / .5), 3) : [0, 0], dr = drift(t, 2);
  const cam = zoomAt(540, 660, 1.25 - lt * .06, dr[0] + sh[0], dr[1] + sh[1]);
  deckView(ctx, cam, t, {});
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t > tB - .05) { const k = easeOut(clamp((t - tB + .05) / .3)); burst(ctx, 540, 560, 230 * k, 14, '#ffd23a', 8); text(ctx, 'BANG', 540, 565, 110 * k, '#e0392f', INK, 14, 'Poppins', 800); }
} });
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const tC = wt(4, 2), tD = wt(4, 8);
  if (t < tD) {
    const dr = drift(t, 2), cam = zoomAt(540, 700, 1.05 + lt * .05, dr[0], dr[1]);
    deckView(ctx, cam, t, { crack: ramp(t, tC - .1, Math.max(.3, wt(4, 6) - tC + .2)) });
  } else {
    const ll = t - tD, dr = drift(t, 2), cam = zoomAt(540, 620, 2.1 + ll * .08, dr[0], dr[1]);
    dockWorld(ctx, cam, t);
    applyCam(ctx, cam, 1); ctx.save(); ctx.translate(540, 900); ctx.scale(.98, .98); drawTanker(ctx, { name: true }); drawCrack(ctx, clamp(ll / .8)); ctx.restore();
    waterFront(ctx, 842, t, .72);
  }
} });

// S05 (L05): cut-away side view, water see-through, mud below; the middle rises on "rose", the ends dig into the mud on "sank"
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const tR = wt(5, 2), tS = wt(5, 10), dr = drift(t, 2);
  const cam = zoomAt(540, 860, kf(t, [[S[4], 1.25], [tS - .2, 1.05], [S[5], 1.1]]), dr[0], dr[1]);
  dockWorld(ctx, cam, t, { hz: 640 });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-1600, 960, 4200, 2000); line(ctx, -1600, 960, 2600, 960, 6);   // the mud bed
  ctx.fillStyle = 'rgba(40,20,10,.25)'; for (let i = 0; i < 30; i++) { const R = rng(80 + i); ellipse(ctx, R() * 1400 - 160, 990 + R() * 60, 20 + R() * 20, 7); ctx.fill(); }
  const up = ramp(t, tR, .8), down = ramp(t, tS, .7);
  tanker(ctx, 540, 900, .9, { fold: .13 + .03 * up + .02 * down, lift: 32 + 22 * up - 10 * down, name: true });
  waterFront(ctx, 820, t, .5, '#3d79b3');
  for (const mx of [120, 960]) puff(ctx, mx, 965, 60, t, '#8a6644', 9, down * (1 - clamp((t - tS) / 1.4)) * .95);
  if (up > 0 && up < 1) streaks(ctx, 560, 640, .7 * Math.sin(up * Math.PI), 80);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = up * (1 - down * .5); arcArrowUp(ctx, 540, 520, up); ctx.globalAlpha = 1;
  if (down > 0) for (const ax of [200, 880]) { ctx.globalAlpha = clamp(down * 2) * (1 - clamp((t - tS - 1.2) / .3)); arrowDown(ctx, ax, 470, down); ctx.globalAlpha = 1; }
} });
function arcArrowUp(ctx, x, y, p) { if (p <= 0) return; const len = 110 * easeOut(p); line(ctx, x, y + 60, x, y + 60 - len, 26, INK); line(ctx, x, y + 60, x, y + 60 - len, 14, '#ffd23a'); path(ctx, [[x - 34, y + 66 - len], [x + 34, y + 66 - len], [x, y + 20 - len]]); fillStroke(ctx, '#ffd23a', 7); }
function arrowDown(ctx, x, y, p) { const len = 100 * easeOut(p); line(ctx, x, y, x, y + len, 26, INK); line(ctx, x, y, x, y + len, 14, '#ffd23a'); path(ctx, [[x - 34, y + len - 6], [x + 34, y + len - 6], [x, y + len + 40]]); fillStroke(ctx, '#ffd23a', 7); }

// S06 (L06): flashback, bright day at sea: the whole new tanker on its trials; a calendar loses a few pages
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 820, 1.05 + lt * .05, dr[0], dr[1]);
  seaWorld(ctx, cam, t, { hz: 760 });
  applyCam(ctx, cam, 1);
  const x = 470 + lt * 40, bob = Math.sin(t * 2) * 4;
  for (let i = 0; i < 6; i++) { ctx.globalAlpha = .7 - i * .1; line(ctx, x - 470 - i * 70, 885 + i * 6, x - 520 - i * 70, 885 + i * 6, 9, '#ffffff'); } ctx.globalAlpha = 1;
  tanker(ctx, x, 900 + bob, .75, { name: true });
  waterFront(ctx, 856 + bob, t, .8, '#2f8fc4');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fl = clamp((t - wt(6, 0)) / 1.2) * 3, page = Math.floor(fl);
  calendar(ctx, 820, 410, .9, 13 + Math.min(3, page), fl % 1);
  label(ctx, 'sea trials', 108, 340, ramp(t, wt(6, 7), .25));
} });

// S07 (L07): the yard by day: on the left a riveted plate (gets a cross on "riveted"); on the right the worker welds a seam
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const tW = wt(7, 11), tRv = wt(7, 13), dr = drift(t, 2);
  const cam = zoomAt(540, 760, kf(t, [[S[6], 1.0], [tW, 1.08], [S[7], 1.14]]), dr[0], dr[1]);
  yardWorld(ctx, cam, t, { hz: 600 });
  applyCam(ctx, cam, 1);
  plateWall(ctx, 90, 330, 380, 560, { rivets: [140, 210, 350, 420] });
  plateWall(ctx, 560, 330, 420, 560, { seam: 770, seamLen: clamp(.25 + ramp(t, tW - .3, 1.6) * .75), glow: 1 });
  const seamY = 330 + 560 * clamp(.25 + ramp(t, tW - .3, 1.6) * .75);
  const on = t > tW - .3;
  drawStick(ctx, C(WORKER, { x: 930, y: 1010, s: 380, flip: -1, arms: { L: [.4, -.2], R: { ik: [-.42, lerp(-.55, -.05, clamp((seamY - 700) / 300))] } }, face: { eyes: on ? 'squint' : 'normal', look: [-.6, .2], mouth: 'flat' } }));
  if (on) sparks(ctx, 770, Math.min(seamY, 880), t, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'welded', 600, 270, ramp(t, tW, .25));
  label(ctx, 'riveted', 150, 270, ramp(t, tRv - .3, .25));
  if (t > tRv) { const p = ramp(t, tRv, .35); ctx.save(); applyCam(ctx, cam, 1); iconCross(ctx, 280, 610, 150, p); ctx.restore(); }
} });

// S08 (L08): the cold open sea: three welded ships crack; on "half" the nearest one splits apart
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const tH = wt(8, 9), dr = drift(t, 3), cam = zoomAt(540, 820, 1.0 + lt * .05, dr[0] - lt * 12, dr[1]);
  seaWorld(ctx, cam, t, { hz: 640, cold: true });
  applyCam(ctx, cam, 1);
  smallShip(ctx, 250, 720, .45, { roll: Math.sin(t * 1.4) * .04, crack: ramp(t, wt(8, 3), .6) });
  waterFront(ctx, 704, t, .6, '#4f8fc0');
  smallShip(ctx, 820, 790, .55, { roll: Math.sin(t * 1.2 + 1) * .04, crack: ramp(t, wt(8, 4), .6) });
  waterFront(ctx, 770, t, .6, '#4f8fc0');
  const sp = ramp(t, tH - .15, .5);
  smallShip(ctx, 540, 950, .95, { roll: Math.sin(t * 1.3 + 2) * .03, crack: sp > 0 ? 0 : ramp(t, wt(8, 6), .5), split: sp * .8 });
  waterFront(ctx, 920, t, .7, '#3d7fb3');
  if (sp > 0 && sp < 1) burst(ctx, 540, 860, 90 * sp, 10, '#ffffff', 3);
} });

// S09 (L09): back at the yard: three silhouettes point at the welded seam; the worker with his torch looks back, frowning
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 760, 1.04 + lt * .06, dr[0], dr[1]);
  yardWorld(ctx, cam, t, { hz: 600 });
  applyCam(ctx, cam, 1);
  plateWall(ctx, 360, 300, 480, 600, { seam: 600, glow: .9 });
  const pt = ramp(t, wt(9, 2) - .1, .25);
  for (const [x, s, c] of [[140, 340, '#3b2f45'], [270, 360, '#4a3b55']]) silhouette(ctx, x, 1000, s, { col: c, arms: { L: [.3, -.1], R: [lerp(.4, 1.75, pt), lerp(-.2, .05, pt)] } });
  drawStick(ctx, C(WORKER, { x: 900, y: 1005, s: 380, flip: -1, arms: { L: [.4, -.2], R: [.6, -1.2] }, face: { eyes: 'wide', look: [-.8, 0], mouth: 'frown', browAng: .25 } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const pa = ramp(t, wt(9, 3), .3); ctx.save(); applyCam(ctx, cam, 1); if (pa > 0) { ctx.globalAlpha = pa; line(ctx, 470, 470, 560, 520, 24, INK); line(ctx, 470, 470, 560, 520, 12, '#ffd23a'); path(ctx, [[540, 470], [585, 535], [515, 545]]); fillStroke(ctx, '#ffd23a', 6); } ctx.restore();
  qmark(ctx, 700, 330, 150, ramp(t, wt(9, 4), .25));
} });

// S10 (L10): Cambridge from outside (spires), then inside the lab: Tipper; a hand slides her a drawing of a ship in two
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const tIn = wt(10, 3) - .05;
  if (t < tIn) {
    const dr = drift(t, 2), cam = zoomAt(540, 760, 1.0 + lt * .08, dr[0], dr[1]);
    daySky(ctx, cam, t, 820);
    applyCam(ctx, cam, .6); ctx.save(); ctx.translate(540, 820); ctx.scale(2.4, 2.4); spires(ctx, -180, 0, 360); ctx.restore();
    applyCam(ctx, cam, 1); ctx.fillStyle = '#7fbf58'; ctx.fillRect(-1600, 820, 4200, 2600); line(ctx, -1600, 820, 2600, 820, 6);
    for (let i = 0; i < 10; i++) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-1600, 860 + i * 120, 4200, 60); }
    treeTop(ctx, 120, 900, 100, 3, .55); treeTop(ctx, 980, 920, 110, 4, .55);
    ctx.setTransform(1, 0, 0, 1, 0, 0); label(ctx, 'Cambridge', 108, 330, ramp(t, wt(10, 1), .25));
    return;
  }
  const ll = t - tIn, dr = drift(t, 2), cam = zoomAt(520, 780, kf(t, [[tIn, 1.15], [wt(10, 8), 1.05], [S[10], 1.12]]), dr[0], dr[1]);
  labWorld(ctx, cam, t);
  applyCam(ctx, cam, 1);
  bench(ctx, 420, 1040, 850);
  const sl = ramp(t, wt(10, 8) - .3, .5);
  ctx.save(); ctx.translate(lerp(1250, 760, sl), 815); ctx.rotate(-.08);
  rrect(ctx, -130, -70, 260, 100, 8); fillStroke(ctx, '#fffaf0', 6);
  ctx.save(); ctx.scale(.2, .2); ctx.translate(0, 80); for (const h of [-1, 1]) { ctx.save(); ctx.rotate(h * .12); ctx.beginPath(); ctx.rect(h < 0 ? -700 : 0, -900, 700, 1100); ctx.clip(); drawTanker(ctx, { lw: 14 }); ctx.restore(); } ctx.restore();
  ctx.restore();
  silhouette(ctx, lerp(1300, 1040, sl), 1010, 360, { col: '#4a3b55', arms: { L: [.3, -.1], R: [lerp(.8, 1.45, sl), -.2] } });
  const look = t > wt(10, 8) ? [.7, .5] : [.3, 0];
  drawStick(ctx, C(TIPPER, { x: 320, y: 1005, s: 430, arms: { L: [.3, -.1], R: { ik: [.36, -.4] } }, face: { eyes: 'normal', look, mouth: 'flat', browUp: t > wt(10, 12) ? 1 : 0, blink: blinkAt(ll, .4) } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'Constance Tipper', 108, 330, ramp(t, wt(10, 5), .25) * (1 - ramp(t, S[10] - .25, .2)));
  qmark(ctx, 470, 470, 120, ramp(t, wt(10, 12), .2));
} });

// S11 (L11): the bench with two tests: warm (heater, red thermometer) on "warm", cold (ice tub, blue) on "cold"
SHOTS.push({ start: S[10], end: S[11], draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.0 + lt * .05, dr[0] + lt * 8, dr[1]);
  labWorld(ctx, cam, t);
  applyCam(ctx, cam, 1);
  bench(ctx, 60, 1020, 880);
  const aw = ramp(t, wt(11, 4) - .1, .3), ac = ramp(t, wt(11, 6) - .1, .3);
  ctx.save(); ctx.globalAlpha = .4 + .6 * aw; testRig(ctx, 290, 860, .55, t, {}); ctx.restore();
  ctx.save(); ctx.globalAlpha = .4 + .6 * ac; testRig(ctx, 760, 860, .55, t, { cold: true }); ctx.restore();
  // heater glow under the warm rig, ice tub under the cold rig
  rrect(ctx, 190, 815, 200, 50, 10); fillStroke(ctx, '#e0392f', 6); for (let i = 0; i < 4; i++) line(ctx, 210 + i * 50, 830, 230 + i * 50, 850, 6, '#ffd23a');
  ctx.save(); ctx.globalAlpha = aw * .5; const g = ctx.createRadialGradient(290, 800, 10, 290, 800, 220); g.addColorStop(0, 'rgba(255,150,60,.8)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(70, 580, 440, 440); ctx.restore();
  rrect(ctx, 650, 812, 220, 56, 10); fillStroke(ctx, '#7fb6ff', 6); for (let i = 0; i < 4; i++) { rrect(ctx, 668 + i * 48, 800, 36, 30, 6); fillStroke(ctx, '#eaf6ff', 4); }
  thermometer(ctx, 120, 760, 260, .85, .45, aw); thermometer(ctx, 960, 760, 260, .15, .45, ac);
  drawStick(ctx, C(TIPPER, { x: 540, y: 1005, s: 360, arms: { L: { ik: [-.42, -.55] }, R: { ik: [.42, -.55] } }, face: { eyes: 'normal', look: [t < wt(11, 6) ? -.8 : .8, 0], mouth: 'flat', blink: blinkAt(lt, 1.1) } }));
} });

// S12 (L12): close on the warm test: the ram presses, the bar bends and stretches; on "broke" it tears, still bent
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const tB = wt(12, 2), tBr = wt(12, 7), dr = drift(t, 2);
  const cam = zoomAt(540, 640, kf(t, [[S[11], 1.0], [tBr, 1.12], [S[12], 1.16]]), dr[0], dr[1]);
  labWorld(ctx, cam, t);
  applyCam(ctx, cam, 1);
  bench(ctx, -100, 1180, 940);
  ctx.save(); const g = ctx.createRadialGradient(540, 850, 20, 540, 850, 420); g.addColorStop(0, 'rgba(255,150,60,.45)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(100, 400, 900, 900); ctx.restore();
  const bend = ramp(t, tB - .2, Math.max(.8, tBr - tB)), tear = ramp(t, wt(12, 4), .8), br = ramp(t, tBr, .4);
  testRig(ctx, 540, 900, 1.15, t, { press: bend + br * .2, bend: bend * .85, tear, snap: br * .35 });
  thermometer(ctx, 160, 840, 300, .85, .45, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'warm', 108, 330, ramp(t, wt(12, 0), .25));
  if (br > 0) burst(ctx, 540, 820, 50 * (1 - br * .5), 8, '#ffd23a', 4);
} });

// S13 (L13): the cold test: the thermometer drops past the red line; on "snapped" the bar breaks straight, no bending
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const tSn = wt(13, 8), dr = drift(t, 2);
  const sh = t > tSn ? shake(t, 12 * Math.max(0, 1 - (t - tSn) / .4), 3) : [0, 0];
  const cam = zoomAt(540, 640, kf(t, [[S[12], 1.16], [tSn, 1.05], [S[13], 1.0]]), dr[0] + sh[0], dr[1] + sh[1]);
  labWorld(ctx, cam, t);
  applyCam(ctx, cam, 1);
  bench(ctx, -100, 1180, 940);
  ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#cfe9ff'; ctx.fillRect(-200, 300, 1500, 700); ctx.restore();
  const lev = kf(t, [[S[12], .7], [wt(13, 4), .3]]), sn = ramp(t, tSn, .45);
  testRig(ctx, 540, 900, 1.15, t, { press: .4 + sn * .2, bend: .04, snap: sn, cold: true });
  thermometer(ctx, 160, 840, 300, lev, .45, 1);
  drawStick(ctx, C(TIPPER, { x: 930, y: 1005, s: 330, flip: -1, arms: { L: [.3, -.1], R: [1.1, -1.6] }, face: { eyes: t > tSn ? 'wide' : 'normal', look: [-.8, .3], mouth: t > tSn ? 'o' : 'flat', browUp: t > tSn ? 1 : 0 } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'cold', 108, 330, ramp(t, wt(13, 1), .25));
} });

// S14 (L14): a welded ship in a winter sea; on "cold" a big thermometer drops past the red line; a hairline crack
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const tX = wt(14, 3), dr = drift(t, 2), cam = zoomAt(540, 820, 1.02 + lt * .05, dr[0] - lt * 10, dr[1]);
  seaWorld(ctx, cam, t, { hz: 660, cold: true });
  applyCam(ctx, cam, 1);
  const fr = ramp(t, tX, .8);
  smallShip(ctx, 600, 930, 1.1, { roll: Math.sin(t * 1.3) * .03, crack: ramp(t, wt(14, 6), .6) * .5 });
  waterFront(ctx, 900, t, .7, '#3d7fb3');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  thermometer(ctx, 170, 760, 360, kf(t, [[S[13], .75], [tX - .1, .6], [wt(14, 6) + .2, .25]]), .45, 1);
} });

// S15 (L15): close on a hull plate with a weld seam: a flaw in the weld glows on "bad weld", a tiny crack starts on
// "start"; on "cold steel" frost spreads over the plate; on "run" the crack races across the plate and out of frame
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const tW = wt(15, 1), tSt = wt(15, 4), tC = wt(15, 8), tR = wt(15, 12), dr = drift(t, 2);
  const cam = zoomAt(560, 640, kf(t, [[S[14], 1.18], [tC, 1.08], [S[15], .98]]), dr[0], dr[1]);
  yardWorld(ctx, cam, t, { hz: 520 });
  applyCam(ctx, cam, 1);
  plateWall(ctx, 330, 230, 760, 740, { seam: 470, col: '#7d8894' });
  const fr = ramp(t, tC - .1, .6);
  if (fr > 0) { ctx.save(); rrect(ctx, 330, 230, 760, 740, 8); ctx.clip(); ctx.globalAlpha = fr * .55; ctx.fillStyle = '#cfeaff'; ctx.fillRect(330, 230, 760, 740); ctx.restore(); }
  const fw = ramp(t, tW - .1, .3);   // the flaw in the weld
  if (fw > 0) { ctx.save(); ctx.globalAlpha = fw; ellipse(ctx, 470, 560, 26, 16); fillStroke(ctx, '#2a1f2a', 5); const g = ctx.createRadialGradient(470, 560, 5, 470, 560, 90); g.addColorStop(0, 'rgba(255,80,50,.6)'); g.addColorStop(1, 'rgba(255,80,50,0)'); ctx.fillStyle = g; ctx.fillRect(380, 470, 180, 180); ctx.restore(); }
  const R = rng(5), pts = [[470, 560]]; for (let i = 1; i <= 16; i++) pts.push([470 + i * 50, 560 + (i % 2 ? 22 : -22) + (R() - .5) * 18]);
  const p = t < tR ? .12 * ramp(t, tSt, .5) : .12 + .88 * ramp(t, tR - .05, .45);
  if (p > 0) { const m = Math.max(1, Math.round(p * 16)), part = pts.slice(0, m + 1); ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; path(ctx, part, false); ctx.lineWidth = 16; ctx.strokeStyle = '#15121a'; ctx.stroke(); path(ctx, part, false); ctx.lineWidth = 5; ctx.strokeStyle = '#ffb35a'; ctx.stroke(); ctx.restore(); if (t > tR && t < tR + .5) streaks(ctx, part[part.length - 1][0], part[part.length - 1][1] + 40, 1 - (t - tR) / .5, 160); }
  drawStick(ctx, C(TIPPER, { x: 185, y: 1005, s: 390, arms: { L: [.3, -.1], R: [lerp(.6, 1.75, ramp(t, wt(15, 1), .3)), .1] }, face: { eyes: t > tR ? 'wide' : 'normal', look: [.9, -.3], mouth: t > tR ? 'o' : 'flat', blink: blinkAt(lt, .8) } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'bad weld', 330, 300, fw * (1 - ramp(t, tC - .2, .2)));
  label(ctx, 'cold steel', 600, 300, fr);
} });

// S16 (L16): her test spreads: three test benches in a row with blue/red thermometers; a manual opens; STANDARD stamp
SHOTS.push({ start: S[15], end: S[16], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, kf(t, [[S[15], 1.12], [S[16], 1.0]]), dr[0] + lt * 10, dr[1]);
  labWorld(ctx, cam, t);
  applyCam(ctx, cam, 1);
  bench(ctx, -200, 1280, 900);
  for (let i = 0; i < 3; i++) {
    const x = 200 + i * 340, a = ramp(t, wt(16, 3) + i * .3, .3);
    ctx.save(); ctx.globalAlpha = a; testRig(ctx, x, 880, .42, t, { cold: i % 2 === 0, snap: i % 2 === 0 ? ramp(t, wt(16, 6) + i * .2, .4) : 0, bend: i % 2 ? .5 : .04, press: .5 }); thermometer(ctx, x + 120, 820, 160, i % 2 ? .8 : .2, .45, 1); ctx.restore();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'Tipper Test', 108, 330, ramp(t, wt(16, 3), .25));
  stamp(ctx, 'STANDARD', 560, 480, ramp(t, wt(16, 11) - .05, .4));
} });

// S17 (L17): the patched Schenectady sails away on a bright sea; the worker waves from the pier
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const tP = wt(17, 5), tSa = wt(17, 8), dr = drift(t, 2);
  const cam = zoomAt(540, 820, kf(t, [[S[16], 1.25], [tSa, 1.05], [S[17], 1.0]]), dr[0], dr[1]);
  seaWorld(ctx, cam, t, { hz: 720 });
  applyCam(ctx, cam, 1);
  const go = ramp(t, tSa - .2, 2.5), x = 540 + 260 * go * go, bob = Math.sin(t * 2) * 4;
  for (let i = 0; i < 6; i++) { ctx.globalAlpha = go * (.7 - i * .1); line(ctx, x - 400 - i * 70, 875 + i * 6, x - 460 - i * 70, 875 + i * 6, 9, '#ffffff'); } ctx.globalAlpha = 1;
  tanker(ctx, x, 900 + bob, .72, { name: true, patch: ramp(t, tP, .5) });
  if (t > tP && t < tP + 1.2) sparks(ctx, x, 830, t, 1 - (t - tP) / 1.2, 10);
  waterFront(ctx, 858 + bob, t, .8, '#2f8fc4');
  pier(ctx, 1020, t, { bollards: [880], lamps: [] });
  const wave = Math.sin(t * 9) * .35;
  drawStick(ctx, C(WORKER, { x: 190, y: 1010, s: 400, arms: { L: [.3, -.1], R: [2.0 + wave, .55] }, face: { eyes: 'happy', mouth: 'grin' } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'months later', 108, 330, ramp(t, wt(17, 1), .25));
} });

// ---------- foreground layer per shot (drawn last, its own near camera that drifts and slides) ----------
function mudFG(ctx, t) { ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-300, 1270, 1700, 700); for (let i = 0; i < 9; i++) { const R = rng(140 + i), x = R() * 1200 - 60, y = 1330 + R() * 520, r = 30 + R() * 40; ellipse(ctx, x, y, r, r * .6); fillStroke(ctx, '#8a7a6a', 6); } for (let i = 0; i < 7; i++) { const R = rng(160 + i), x = R() * 1100, y = 1400 + R() * 450, sw = Math.sin(t * 1.5 + i) * 14; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw, y - 70, x + sw * 1.6, y - 140); ctx.lineWidth = 10; ctx.strokeStyle = '#3f8a4a'; ctx.stroke(); } }
const FGS = ['pier', 'pier', null, 'side', 'mud', 'sea', 'yard', 'seaC', 'yard', 'cam', 'lab', 'lab', 'lab', 'seaC', 'yard', 'lab', 'pierDay'];
SHOTS.forEach((sh, i) => {
  const f = FGS[i]; if (!f) return; const d = sh.draw;
  sh.draw = (ctx, lt, t) => {
    d(ctx, lt, t);
    ctx.save(); const dr = drift(t, 5); applyCam(ctx, { x: 540 + dr[0] + lt * 9, y: 960 + dr[1], z: 1 }, 1);
    if (f === 'pier') pierFG(ctx, t); else if (f === 'pierDay') pierFG(ctx, t, { day: true });
    else if (f === 'mud') mudFG(ctx, t); else if (f === 'yard') yardFG(ctx, t); else if (f === 'lab') labFG(ctx, t);
    else if (f === 'sea' || f === 'seaC') seaFG(ctx, t, { cold: f === 'seaC' });
    else if (f === 'side') { if (t >= wt(4, 8)) pierFG(ctx, t); }
    else if (f === 'cam') { if (t < wt(10, 3) - .05) { foreground(ctx, lt * 30, 1300, 1.2, 12); foreground(ctx, lt * 50, 1500, 1.6, 14); } else labFG(ctx, t); }
    ctx.restore();
  };
});

// ---------- sound ----------
sfx('stone_creak_soft', wt(1, 4), .2);      // the crack creeping
sfx('deep_settle_thump', wt(1, 12), .4);    // the hull snaps
sfx('concrete_crack', wt(3, 2), .4);        // the bang
sfx('crack_tick_dry', wt(4, 2), .3);        // the crack runs across the deck
sfx('pour_thud_soft', wt(5, 10), .3);       // the ends dig into the mud
sfx('page_flip', wt(6, 0), .25);            // calendar pages
sfx('warm_sizzle_low', wt(7, 11) - .3, .3); // welding
sfx('thin_glass_crack_soft', wt(8, 9), .35); // the ship splits
sfx('paper_flap', wt(10, 8) - .3, .25);     // the drawing slides in
sfx('pressure_creak', wt(12, 6), .3);       // the warm bar bends
sfx('crack_tick_dry', wt(13, 7), .4);       // the cold bar snaps
sfx('thin_glass_crack_soft', wt(15, 12), .3); // the crack runs through the plate
sfx('stamp_thump', wt(16, 11), .35);        // STANDARD
sfx('ship_bell', wt(17, 8), .3);            // sailing again
bed('wind_soft', S[0], S[5], .14);
bed('sea_waves_gulls', S[5], S[6], .1);
bed('wind_soft', S[7], S[8], .16);
bed('room_tone_paper', S[9], S[13], .1);
bed('wind_soft', S[13], S[14], .14);
bed('room_tone_paper', S[15], S[16], .1);
bed('sea_waves_gulls', S[16], END, .12);
tension(S[2], S[8]);                        // L03-L08: the bang, the break and the other cracking ships
