// ---------- Why you still get goosebumps (StickFolkFacts, everyday) ----------
// 15 narration lines in 15 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Faces in the whole video (3): YOU (blue jumper, red bobble hat, striped scarf), SCI (white lab coat, goggles on the
// forehead) and CAT. Ancestors are faceless silhouettes; mice are drawn from behind with no face.
// Only figures on screen: "Shwartz et al., Cell 2020", "5 °C", "2 weeks" (all in the claim ledger). The muscle is
// removed by fading (cell ablation in the study, not cutting); the cold room shows no frost (5 °C is above freezing).
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];
const blinkAt = (lt, a) => (lt > a && lt < a + .1) ? 1 : 0;
const fadeOut = (t, end, d = .12) => 1 - clamp((t - (end - d)) / d);
const G = (x, w) => Math.exp(-(x * x) / (w * w));

// ---------- costumes drawn for this video ----------
HATS.beanie = (ctx, hx, hy, hr, lw) => {   // red woolly hat with a white bobble and a folded band
  const top = hy - hr * .35;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, top); ctx.bezierCurveTo(hx - hr * 1.05, hy - hr * 1.5, hx + hr * 1.05, hy - hr * 1.5, hx + hr * 1.02, top); ctx.closePath(); fillStroke(ctx, '#d8312b', lw);
  ctx.save(); ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, top); ctx.bezierCurveTo(hx - hr * 1.05, hy - hr * 1.5, hx + hr * 1.05, hy - hr * 1.5, hx + hr * 1.02, top); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(60,0,20,.18)'; ctx.fillRect(hx + hr * .35, hy - hr * 2, hr, hr * 2);
  for (let i = -3; i <= 3; i++) line(ctx, hx + i * hr * .26, top - hr * .1, hx + i * hr * .2, hy - hr * 1.25, .008, 'rgba(120,10,20,.35)');
  ctx.restore();
  rrect(ctx, hx - hr * 1.08, top - hr * .3, hr * 2.16, hr * .38, hr * .15); fillStroke(ctx, '#b82522', lw);
  circle(ctx, hx, hy - hr * 1.18, hr * .26); fillStroke(ctx, '#fbfaf6', lw);
};
HATS.goggles = (ctx, hx, hy, hr, lw) => {   // lab goggles pushed up on the forehead
  const y = hy - hr * .62;
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.01, Math.PI + .55, -.55); ctx.lineWidth = .03; ctx.strokeStyle = '#3d4349'; ctx.stroke();
  for (const sx of [-1, 1]) { rrect(ctx, hx + sx * hr * .42 - hr * .3, y - hr * .2, hr * .6, hr * .4, hr * .16); fillStroke(ctx, '#bfe9f7', lw); ellipse(ctx, hx + sx * hr * .42 - hr * .1, y - hr * .06, hr * .08, hr * .05, -.4); ctx.fillStyle = '#fff'; ctx.fill(); }
};
const scarf = (ctx, { tw, tTop }) => {   // striped scarf round the neck, one end hanging down the front
  ctx.fillStyle = '#f6f1e8'; ctx.fillRect(-tw, tTop - .01, tw * 2, .06);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f6f1e8' : '#e0392f'; ctx.fillRect(-tw + i * tw / 3, tTop - .01, tw / 3, .06); }
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#f6f1e8' : '#e0392f'; ctx.fillRect(.02, tTop + .05 + i * .045, .055, .045); }
};
const labCoat = (ctx, { tTop }) => {
  ctx.fillStyle = '#9fd0e8'; path(ctx, [[-.04, tTop], [.04, tTop], [0, tTop + .1]]); ctx.fill();
  ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.lineWidth = .008; ctx.beginPath(); ctx.moveTo(0, tTop + .1); ctx.lineTo(0, -.27); ctx.stroke();
  rrect(ctx, .03, tTop + .12, .06, .05, .01); ctx.fillStyle = 'rgba(34,28,34,.12)'; ctx.fill();
  line(ctx, .05, tTop + .1, .05, tTop + .15, .008, '#2f63c9');
};
const YOU = { cols: ['#2f63c9', '#2f63c9'], hat: 'beanie', belt: false, outfit: scarf };
const SCI = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'goggles', belt: false, outfit: labCoat };

// ---------- shared drawing ----------
const SKY = ['#3ea6ee', '#c9ecfb'];
function snow(ctx, t, n = 26, seed = 3, x0 = -200, x1 = 1280, y0 = -100, y1 = 1900) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, R()) + Math.sin(t * 1.3 + i) * 20 + t * 30, y = (lerp(y0, y1, R()) + t * (60 + 40 * R())) % (y1 - y0) + y0, r = 5 + R() * 6; circle(ctx, ((x - x0) % (x1 - x0)) + x0, y, r); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill(); }
}
function windStreaks(ctx, t, a = 1, y0 = 300, y1 = 1000) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a) * .85;
  for (let i = 0; i < 7; i++) { const y = lerp(y0, y1, (i * .37) % 1), x = ((t * 900 + i * 410) % 1700) - 400, l = 140 + (i % 3) * 60;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l * .5, y - 18, x + l, y); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}
// winter street: sky, sun, terraced houses, snowy pavement (ground line y 1020)
function street(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .25); drawSky(ctx, SKY[0], SKY[1], -300, 900);
  drawSun(ctx, 880, 230, 64, t, .8);
  drawCloud(ctx, 160 + (t * 9) % 260, 210, 80, 3, .95); drawCloud(ctx, 720 + (t * 6) % 200, 120, 56, 5, .95);
  applyCam(ctx, cam, .55);
  const cols = ['#e0392f', '#f2b52a', '#3fa35b', '#7a4bc4', '#f07a2a', '#2f9fc0', '#e8619a'];
  for (let i = -3; i < 10; i++) { const x = i * 190, h = 330 + (i % 3) * 40, y = 860;
    rrect(ctx, x, y - h, 180, h, 6); fillStroke(ctx, cols[(i + 21) % 7], 6);
    path(ctx, [[x - 12, y - h + 4], [x + 90, y - h - 80], [x + 192, y - h + 4]]); fillStroke(ctx, '#7a4a3a', 6);
    path(ctx, [[x - 4, y - h - 4], [x + 90, y - h - 76], [x + 184, y - h - 4], [x + 150, y - h - 4], [x + 90, y - h - 46], [x + 30, y - h - 4]]); ctx.fillStyle = '#fbfaf6'; ctx.fill();
    for (const wx of [24, 104]) { rrect(ctx, x + wx, y - h + 70, 52, 70, 4); fillStroke(ctx, '#fff3b8', 4); line(ctx, x + wx + 26, y - h + 70, x + wx + 26, y - h + 140, 3); }
    rrect(ctx, x + 64, y - 130, 52, 130, 4); fillStroke(ctx, '#5a3d2b', 5); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d9dde3'; ctx.fillRect(-900, 860, 2900, 120); line(ctx, -900, 860, 2000, 860, 5);
  for (let x = -900; x < 2000; x += 160) line(ctx, x, 864, x - 30, 976, 3, 'rgba(34,28,34,.25)');
  ctx.fillStyle = '#f4f8fc'; ctx.fillRect(-900, 976, 2900, 1400); line(ctx, -900, 976, 2000, 976, 5);
  ctx.fillStyle = 'rgba(140,180,220,.35)'; for (let i = 0; i < 12; i++) ellipse(ctx, -400 + i * 230, 1300 + (i % 3) * 140, 160, 26); ctx.fill();
  for (let i = 0; i < 9; i++) { const x = -300 + i * 260; rrect(ctx, x, 1560 + (i % 2) * 120, 90, 26, 13); ctx.fillStyle = 'rgba(190,210,230,.6)'; ctx.fill(); }
  // near foreground below the caption band
  if (o.front !== false) {
  for (let i = 0; i < 9; i++) { const x = -260 + i * 210, y = 1560 + (i % 2) * 30; treeTop(ctx, x, y, 95, i + 20, 1); ctx.save(); ctx.beginPath(); ctx.arc(x, y - 30, 95, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke(); ctx.restore(); }
  rrect(ctx, 820, 1300, 120, 220, 30); fillStroke(ctx, '#d8312b', 7); rrect(ctx, 845, 1360, 70, 14, 7); ctx.fillStyle = INK; ctx.fill(); rrect(ctx, 810, 1290, 140, 30, 14); fillStroke(ctx, '#b82522', 6); rrect(ctx, 812, 1280, 136, 18, 9); ctx.fillStyle = '#fbfaf6'; ctx.fill();
  rrect(ctx, 120, 1280, 26, 300, 10); fillStroke(ctx, '#3d4349', 6);
  rrect(ctx, 260, 1400, 380, 30, 10); fillStroke(ctx, '#a0663a', 6); rrect(ctx, 260, 1350, 380, 26, 10); fillStroke(ctx, '#a0663a', 6); line(ctx, 290, 1430, 290, 1500, 10); line(ctx, 610, 1430, 610, 1500, 10);
  rrect(ctx, 262, 1340, 376, 14, 7); ctx.fillStyle = '#fbfaf6'; ctx.fill();
  }
  if (o.door) { rrect(ctx, o.door - 70, 620, 140, 240, 8); fillStroke(ctx, '#5a3d2b', 6); rrect(ctx, o.door - 70, 620, 140 * (o.open || 0), 240, 8); ctx.fillStyle = '#ffe9a8'; ctx.fill(); }
}
// lab room: mint wall, window with sky, bench top at y 1000, bench front below the caption band
function lab(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .4);
  ctx.fillStyle = '#cfeee3'; ctx.fillRect(-900, -900, 2900, 2100);
  for (let x = -900; x < 2000; x += 120) line(ctx, x, -900, x, 1000, 3, 'rgba(60,120,100,.12)');
  rrect(ctx, 650, 180, 320, 260, 10); fillStroke(ctx, '#9fdcf5', 7);
  ctx.save(); rrect(ctx, 650, 180, 320, 260, 10); ctx.clip(); drawCloud(ctx, 760 + (t * 8) % 120, 280, 50, 4, .95); drawSun(ctx, 900, 230, 30, t, .5); ctx.restore();
  line(ctx, 810, 180, 810, 440, 6); line(ctx, 650, 310, 970, 310, 6);
  rrect(ctx, 80, 200, 280, 60, 8); fillStroke(ctx, '#f6f1e8', 6);
  for (let i = 0; i < 5; i++) { rrect(ctx, 100 + i * 50, 150 - (i % 2) * 20, 30, 50 + (i % 2) * 20, 6); fillStroke(ctx, ['#e0392f', '#f2b52a', '#3fa35b', '#7a4bc4', '#2f63c9'][i], 4); }
  applyCam(ctx, cam, 1);
  rrect(ctx, -400, 990, 1880, 40, 8); fillStroke(ctx, '#e8e2d6', 6);
  ctx.fillStyle = '#8fb3c9'; ctx.fillRect(-400, 1030, 1880, 1200); line(ctx, -400, 1030, 1500, 1030, 6);
  for (let i = 0; i < 6; i++) { rrect(ctx, -300 + i * 300, 1280, 260, 180, 10); fillStroke(ctx, '#a6c6d8', 6); rrect(ctx, -300 + i * 300 + 100, 1300, 60, 16, 8); fillStroke(ctx, '#e8c04a', 4);
    rrect(ctx, -300 + i * 300, 1500, 260, 180, 10); fillStroke(ctx, '#a6c6d8', 6); rrect(ctx, -300 + i * 300 + 100, 1520, 60, 16, 8); fillStroke(ctx, '#e8c04a', 4); }
}
// magnifying lens: circle window with a handle pointing to (hx, hy)
function lens(ctx, x, y, r, inside, o = {}) {
  const a = o.a == null ? 1 : o.a; if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  const k = .85 + .15 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
  if (o.hx != null) { const ang = Math.atan2(o.hy - y, o.hx - x); line(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r, x + Math.cos(ang) * (r + 90), y + Math.sin(ang) * (r + 90), 34, INK); line(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r, x + Math.cos(ang) * (r + 86), y + Math.sin(ang) * (r + 86), 20, '#7a4e2b'); }
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); inside(ctx); ctx.restore();
  circle(ctx, x, y, r); ctx.lineWidth = 24; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = '#c9ced4'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r - 20, Math.PI * 1.1, Math.PI * 1.4); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke();
  ctx.restore();
}
// side view of a strip of skin (or fur) with hairs. (cx, sy) = surface centre, w = width.
// o: { up(i) 0..1 per hair, n hairs, len, col, skin, band 0..1 (blue air layer height), heat 'in'|'out', t, bumps 0..1 }
function skinStrip(ctx, cx, sy, w, o = {}) {
  const n = o.n || 9, len = o.len || 120, t = o.t || 0, gap = w / n;
  const bump = i => (o.bumps != null ? o.bumps : (o.up ? o.up(i) : 0));
  const xs = Array.from({ length: n }, (_, i) => cx - w / 2 + gap * (i + .5));
  const surf = x => { let y = sy; xs.forEach((hx, i) => { y -= 22 * bump(i) * G(x - hx, gap * .28); }); return y; };
  // air band
  if (o.band > 0) { const bh = len * .95 * o.band; ctx.save(); ctx.globalAlpha = .55; ctx.beginPath(); ctx.moveTo(cx - w, sy + 4); for (let x = cx - w; x <= cx + w; x += 10) ctx.lineTo(x, surf(x) - bh - 8 * Math.sin(x * .05 + t * 2)); ctx.lineTo(cx + w, sy + 4); ctx.closePath(); ctx.fillStyle = '#8fd8ff'; ctx.fill(); ctx.restore(); }
  // skin body
  ctx.beginPath(); ctx.moveTo(cx - w, sy + 400); for (let x = cx - w; x <= cx + w; x += 6) ctx.lineTo(x, surf(x)); ctx.lineTo(cx + w, sy + 400); ctx.closePath(); fillStroke(ctx, o.skin || '#f6e2cf', 8);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(220,140,110,.25)'; ctx.fillRect(cx - w, sy + 40, w * 2, 400); ctx.restore();
  // hairs
  xs.forEach((hx, i) => {
    const u = o.up ? o.up(i) : 0, ang = lerp(1.25, .12, u) * (o.flipHair ? -1 : 1), by = surf(hx) + 2;
    const L = len * (o.lens ? o.lens[i % o.lens.length] : 1);
    ctx.beginPath(); ctx.moveTo(hx, by); ctx.quadraticCurveTo(hx + Math.sin(ang) * L * .5 + 6, by - Math.cos(ang) * L * .5, hx + Math.sin(ang) * L, by - Math.cos(ang) * L);
    ctx.lineWidth = o.hw || 7; ctx.strokeStyle = o.col || '#5a3d2b'; ctx.lineCap = 'round'; ctx.stroke();
  });
  // heat dots: trapped inside the band, or drifting away
  if (o.heat) { const R = rng(5); for (let i = 0; i < 7; i++) { const x0 = cx - w * .45 + R() * w * .9, ph = (t * .5 + R()) % 1;
    const y = o.heat === 'in' ? surf(x0) - 20 - (len * .7 * o.band) * (.5 + .5 * Math.sin(t * 3 + i * 2)) : surf(x0) - 20 - ph * 420;
    heatDot(ctx, x0 + Math.sin(t * 2 + i) * 12, y, 15, o.heat === 'in' ? 1 : 1 - ph); } }
}
function heatDot(ctx, x, y, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); circle(ctx, x, y, r); fillStroke(ctx, '#ff8a2a', r * .3); circle(ctx, x - r * .3, y - r * .3, r * .3); ctx.fillStyle = '#ffd9a0'; ctx.fill(); ctx.restore(); }
function snowflake(ctx, x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  for (const [w, c] of [[r * .32, INK], [r * .17, '#8fd8ff']]) for (let i = 0; i < 3; i++) { const b = i * Math.PI / 3; line(ctx, -Math.cos(b) * r, -Math.sin(b) * r, Math.cos(b) * r, Math.sin(b) * r, w, c); }
  ctx.restore();
}
function sunIcon(ctx, x, y, r, a = 1, t = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  for (let i = 0; i < 8; i++) { const b = i / 8 * TAU + t * .5; line(ctx, Math.cos(b) * r * 1.3, Math.sin(b) * r * 1.3, Math.cos(b) * r * 1.75, Math.sin(b) * r * 1.75, r * .3, INK); line(ctx, Math.cos(b) * r * 1.3, Math.sin(b) * r * 1.3, Math.cos(b) * r * 1.75, Math.sin(b) * r * 1.75, r * .16, '#ffd23a'); }
  circle(ctx, 0, 0, r); fillStroke(ctx, '#ffd23a', r * .14); ctx.restore();
}

// ---------- the cut-away of one hair root (the microscope picture) ----------
// (cx, cy) centre, sc scale; window 820 x 660 local units. o: { pull, reach, past, wrap, muscleA, glow, newHair, frame,
// hiMuscle, hiNerve, hiCells, pulse, t, sky }
function xsec(ctx, cx, cy, sc, o = {}) {
  const t = o.t || 0, pull = o.pull || 0;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  const win = () => rrect(ctx, -410, -330, 820, 660, 40);
  if (o.frame !== false) { win(); fillStroke(ctx, '#2b3440', 16); }
  ctx.save(); if (o.frame !== false) { win(); ctx.clip(); }
  const y0 = -150, E = [60, y0], th = lerp(1.0, .3, pull), L = 360;
  const dir = [-Math.sin(th), Math.cos(th)], nrm = [Math.cos(th), Math.sin(th)];
  const at = k => [E[0] + dir[0] * L * k, E[1] + dir[1] * L * k];
  const M = at(.5), A = [E[0] + 210, y0 + 70 + 10 * pull], B = at(1);
  const surf = x => y0 - 34 * pull * G(x - E[0], 70) + 16 * pull * G(x - A[0], 45);
  // air and skin layers
  const g = ctx.createLinearGradient(0, -330, 0, y0); g.addColorStop(0, o.sky || '#9fdcf5'); g.addColorStop(1, '#e8f7fc'); ctx.fillStyle = g; ctx.fillRect(-420, -340, 840, 200);
  ctx.beginPath(); ctx.moveTo(-420, 340); for (let x = -420; x <= 420; x += 8) ctx.lineTo(x, surf(x)); ctx.lineTo(420, 340); ctx.closePath(); ctx.fillStyle = '#f6d4bd'; ctx.fill();
  ctx.beginPath(); for (let x = -420; x <= 420; x += 8) ctx[x === -420 ? 'moveTo' : 'lineTo'](x, surf(x) + 48); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(160,80,60,.35)'; ctx.stroke();
  const R = rng(9); ctx.fillStyle = 'rgba(220,140,120,.22)'; for (let i = 0; i < 26; i++) { ellipse(ctx, -400 + R() * 800, -60 + R() * 380, 16 + R() * 14, 8 + R() * 6, R() * 3); ctx.fill(); }
  ctx.beginPath(); for (let x = -420; x <= 420; x += 8) ctx[x === -420 ? 'moveTo' : 'lineTo'](x, surf(x)); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  // follicle tube + hair inside, bulb
  const fw = 52;
  ctx.save(); ctx.translate(E[0], E[1]); ctx.rotate(th); rrect(ctx, -fw / 2, 0, fw, L, fw / 2); fillStroke(ctx, '#e8a98a', 7); ctx.restore();
  circle(ctx, B[0], B[1], 44); fillStroke(ctx, '#e39a7a', 7);
  line(ctx, B[0], B[1] - 8 * dir[1], E[0], E[1], 10, '#4a2e22');
  // new hair growing from the bulb (light, then darker)
  if (o.newHair > 0) { const k = clamp(o.newHair); const P = [B[0] - dir[0] * L * .85 * k, B[1] - dir[1] * L * .85 * k];
    line(ctx, B[0], B[1], P[0], P[1], 16, INK); line(ctx, B[0], B[1], P[0], P[1], 8, '#7ee08a'); circle(ctx, B[0], B[1], 30); ctx.fillStyle = `rgba(126,224,138,${.6 * k})`; ctx.fill(); }
  // hair outside the skin
  const H = 300; line(ctx, E[0], E[1] - 4, E[0] - dir[0] * H, E[1] - dir[1] * H, 11, '#4a2e22');
  // stem cells on the follicle's right side, just under the muscle's attachment
  const K = [M[0] + nrm[0] * 52 - dir[0] * 20, M[1] + nrm[1] * 52 - dir[1] * 20];
  const cells = [[-14, -26], [16, -20], [-20, 6], [12, 10], [-2, 34]].map(([a, b]) => [K[0] + nrm[0] * a + dir[0] * b, K[1] + nrm[1] * a + dir[1] * b]);
  const gl = o.glow || 0;
  if (gl > 0) { const rg = ctx.createRadialGradient(K[0], K[1], 6, K[0], K[1], 110); rg.addColorStop(0, `rgba(255,230,80,${.8 * gl})`); rg.addColorStop(1, 'rgba(255,230,80,0)'); ctx.fillStyle = rg; ctx.fillRect(K[0] - 120, K[1] - 120, 240, 240); }
  const cellsDim = o.cellsDim || 0;
  cells.forEach(([x, y]) => { circle(ctx, x, y, 20); fillStroke(ctx, (() => { const a = hex2rgb('#4f8fe8'), b = hex2rgb('#ffe066'), c = hex2rgb('#9aa6b5'); return `rgb(${a.map((v, j) => Math.round(lerp(lerp(v, b[j], gl * .6), c[j], cellsDim))).join(',')})`; })(), 5); circle(ctx, x - 5, y - 5, 6); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); });
  if (o.hiCells > 0) { ctx.save(); ctx.globalAlpha = clamp(o.hiCells); circle(ctx, K[0], K[1], 78 + 6 * Math.sin(t * 8)); ctx.setLineDash([16, 12]); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  // muscle: pink spindle from M to A, shorter and fatter when it pulls
  const ma = o.muscleA == null ? 1 : o.muscleA;
  const Ms = [lerp(M[0], A[0], .02), lerp(M[1], A[1], .02)], mx = (Ms[0] + A[0]) / 2, my = (Ms[1] + A[1]) / 2, ml = Math.hypot(A[0] - Ms[0], A[1] - Ms[1]), mang = Math.atan2(A[1] - Ms[1], A[0] - Ms[0]);
  if (ma < 1) { ctx.save(); ctx.translate(mx, my); ctx.rotate(mang); ellipse(ctx, 0, 0, ml / 2, 22); ctx.setLineDash([14, 12]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(160,60,90,.6)'; ctx.stroke(); ctx.restore(); }
  if (ma > 0) { ctx.save(); ctx.globalAlpha = ma; ctx.translate(mx, my); ctx.rotate(mang);
    const fat = 22 + 12 * pull + 5 * (o.pulse || 0) * Math.sin(t * 14);
    ellipse(ctx, 0, 0, ml / 2, fat); fillStroke(ctx, '#e8619a', 7);
    for (let i = -2; i <= 2; i++) line(ctx, -ml * .35, i * fat * .3, ml * .35, i * fat * .3, 3, 'rgba(120,20,60,.35)');
    if (o.hiMuscle > 0) { ellipse(ctx, 0, 0, ml / 2 + 18, fat + 18); ctx.lineWidth = 8; ctx.strokeStyle = `rgba(255,210,58,${clamp(o.hiMuscle)})`; ctx.stroke(); }
    ctx.restore(); }
  // nerve: from the lower left to the muscle's middle, then past it to the stem cells, then round them like a ribbon
  const Q = [lerp(Ms[0], A[0], .5), lerp(Ms[1], A[1], .5) + 10];
  const leg1 = []; for (let i = 0; i <= 30; i++) { const k = i / 30; leg1.push([lerp(-430, Q[0], k), lerp(260, Q[1], k) + 40 * Math.sin(k * 5) * (1 - k)]); }
  const leg2 = []; for (let i = 0; i <= 20; i++) { const k = i / 20; leg2.push([lerp(Q[0], K[0] + nrm[0] * 70, k), lerp(Q[1], K[1] + nrm[1] * 70, k) + 12 * Math.sin(k * 6)]); }
  const wrapP = []; for (let i = 0; i <= 60; i++) { const k = i / 60, b = Math.atan2(nrm[1], nrm[0]) + k * TAU * 1.4, rr = 70 - 14 * k; wrapP.push([K[0] + Math.cos(b) * rr, K[1] + Math.sin(b) * rr * .8 + (k - .5) * 30]); }
  const drawPart = (pts, p, col) => { if (p <= 0) return; const n = Math.max(1, Math.floor((pts.length - 1) * clamp(p))); ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i <= n; i++) ctx.lineTo(...pts[i]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.stroke(); };
  const ncol = o.hiNerve > 0 ? mix('#3fc35b', '#d9ff6a', clamp(o.hiNerve)) : '#3fc35b';
  const reach = o.reach == null ? 1 : o.reach, past = o.past || 0, wrap = o.wrap || 0;
  drawPart(leg1, reach, ncol);
  if (reach >= 1) drawPart(leg2, past, ncol);
  if (past >= 1) drawPart(wrapP, wrap, ncol);
  // signal pulses travelling along the nerve
  if (o.signal > 0) { const all = leg1.concat(leg2, wrapP); for (let j = 0; j < 3; j++) { const k = ((t * .9 + j / 3) % 1), p = all[Math.floor(k * (all.length - 1))]; circle(ctx, p[0], p[1], 14); ctx.fillStyle = `rgba(255,255,160,${clamp(o.signal)})`; ctx.fill(); } }
  ctx.restore();
  if (o.frame !== false) { win(); fillStroke(ctx, null, 16, '#2b3440'); }
  ctx.restore();
  return { K, Q, A, E, M };
}

// ---------- animals ----------
// cat sitting on a wall, facing right; (x, y) = where it sits; puff 0..1 raises the fur
function cat(ctx, x, y, s, o = {}) {
  const p = o.puff || 0, t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // bushy tail
  ctx.beginPath(); ctx.moveTo(-90, -20); ctx.bezierCurveTo(-190, -10, -180, -150 - 40 * p, -140, -190 - 30 * p); ctx.lineWidth = 26 + 26 * p + 12; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 26 + 26 * p; ctx.strokeStyle = '#f29a38'; ctx.stroke();
  // body with fur spikes when puffed
  const bw = 120 + 34 * p, bh = 90 + 30 * p, by = -90 - 26 * p;
  if (p > 0) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const b = i / 40 * TAU, rr = 1 + .12 * p * (i % 2 ? 1 : -.2); const px = Math.cos(b) * bw * rr, py = by + Math.sin(b) * bh * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); fillStroke(ctx, '#f29a38', 8); }
  ellipse(ctx, 0, by, bw, bh); fillStroke(ctx, '#f29a38', 8);
  ctx.save(); ellipse(ctx, 0, by, bw, bh); ctx.clip(); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 45, by - bh); ctx.quadraticCurveTo(i * 45 + 14, by - bh * .4, i * 45, by - bh * .1); ctx.lineWidth = 12; ctx.strokeStyle = '#d97a1e'; ctx.stroke(); } ctx.restore();
  for (const lx of [50, 90]) { rrect(ctx, lx - 14, -40, 28, 44, 12); fillStroke(ctx, '#f29a38', 7); }
  // head
  const hx = 110, hy = by - bh * .9;
  for (const ex of [-40, 40]) { path(ctx, [[hx + ex - 28, hy - 40], [hx + ex + (ex < 0 ? -6 : 6) * (1 + p), hy - 110 - 10 * p], [hx + ex + 28, hy - 40]]); fillStroke(ctx, '#f29a38', 7); }
  circle(ctx, hx, hy, 72); fillStroke(ctx, '#f29a38', 8);
  ellipse(ctx, hx + 16, hy + 24, 36, 26); ctx.fillStyle = '#fbe6c8'; ctx.fill();
  const wide = p > .3;
  for (const ex of [-22, 30]) { ellipse(ctx, hx + ex, hy - 8, 15, wide ? 19 : 14 * (1 - (o.blink || 0) * .9)); fillStroke(ctx, '#fff8c0', 5); circle(ctx, hx + ex + 4 + (o.look || 0) * 4, hy - 8, wide ? 6 : 8); ctx.fillStyle = INK; ctx.fill(); }
  path(ctx, [[hx + 12, hy + 12], [hx + 26, hy + 12], [hx + 19, hy + 21]]); fillStroke(ctx, '#e8619a', 3);
  for (const sd of [-1, 1]) { line(ctx, hx + 30, hy + 22, hx + 90, hy + 14 + sd * 12, 3); line(ctx, hx + 8, hy + 22, hx - 50, hy + 14 + sd * 12, 3); }
  ctx.restore();
}
// mouse seen from behind (no face): (x, y) feet line; fur 0..1 longer coat, bristle 0..1 spiky outline
function mouse(ctx, x, y, s, o = {}) {
  const b = o.bristle || 0, f = o.fur || 0, t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.beginPath(); ctx.moveTo(10, -18); ctx.bezierCurveTo(70, -10, 80, 30, 40, 26); ctx.lineWidth = 7; ctx.strokeStyle = '#e88aa8'; ctx.stroke();
  const rw = 52 + 8 * f + 6 * b, rh = 44 + 6 * f + 5 * b;
  if (b > 0 || f > 0) { ctx.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, rr = 1 + (i % 2 ? .1 * b + .05 * f : -.02); const px = Math.cos(a) * rw * rr, py = -40 + Math.sin(a) * rh * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); fillStroke(ctx, '#a59a92', 6); }
  ellipse(ctx, 0, -40, rw, rh); fillStroke(ctx, '#a59a92', 6);
  ctx.save(); ellipse(ctx, 0, -40, rw, rh); ctx.clip(); ctx.fillStyle = 'rgba(60,40,40,.15)'; ctx.fillRect(10, -100, 80, 120); ctx.restore();
  for (const ex of [-1, 1]) { circle(ctx, ex * 32, -86 - 3 * b, 20); fillStroke(ctx, '#a59a92', 6); circle(ctx, ex * 32, -86 - 3 * b, 10); ctx.fillStyle = '#f2a7bd'; ctx.fill(); }
  for (const fx of [-24, 24]) { ellipse(ctx, fx, 0, 14, 7); ctx.fillStyle = '#e88aa8'; ctx.fill(); }
  ctx.restore();
}
// glass chamber on the bench; (x, y) bottom centre; tint 'cold' | 'warm'
function chamber(ctx, x, y, w, h, tint, inside) {
  rrect(ctx, x - w / 2, y - h, w, h, 18); ctx.fillStyle = tint === 'cold' ? 'rgba(150,215,255,.55)' : 'rgba(255,214,150,.55)'; ctx.fill();
  ctx.fillStyle = tint === 'cold' ? '#e9f6ff' : '#fff1d9'; ctx.fillRect(x - w / 2 + 8, y - 40, w - 16, 32);
  if (inside) inside(ctx);
  rrect(ctx, x - w / 2, y - h, w, h, 18); fillStroke(ctx, 'rgba(255,255,255,.18)', 8);
  line(ctx, x - w / 2 + 30, y - h + 30, x - w / 2 + 30, y - h + 140, 10, 'rgba(255,255,255,.7)');
  rrect(ctx, x - w / 2 - 10, y - h - 30, w + 20, 34, 10); fillStroke(ctx, '#7d8791', 6);
}
function calendar(ctx, x, y, s, flip, a = 1) {   // wall calendar; flip = number of pages turned (fractional = mid-turn)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -110, -120, 220, 250, 14); fillStroke(ctx, '#fbfaf6', 7);
  rrect(ctx, -110, -120, 220, 60, 14); fillStroke(ctx, '#e0392f', 7);
  for (const rx of [-60, 0, 60]) { circle(ctx, rx, -120, 10); fillStroke(ctx, '#c9ced4', 4); }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { rrect(ctx, -92 + c * 38, -40 + r * 40, 28, 28, 5); ctx.fillStyle = (r * 5 + c) < Math.floor(flip * 4) % 20 ? '#ffb3a8' : '#e3e7ec'; ctx.fill(); }
  const fr = flip % 1; if (fr > 0) { ctx.save(); ctx.translate(0, -60); ctx.scale(1, Math.cos(fr * Math.PI)); rrect(ctx, -110, 0, 220, 190, 10); fillStroke(ctx, '#f1ede4', 6); ctx.restore(); }
  ctx.restore();
}
function stopwatch(ctx, x, y, r, ang, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); const k = .85 + .15 * backOut(clamp(a)); ctx.scale(k, k);
  rrect(ctx, -22, -r - 40, 44, 34, 8); fillStroke(ctx, '#c9ced4', 6);
  circle(ctx, 0, 0, r + 14); fillStroke(ctx, '#3d4349', 8); circle(ctx, 0, 0, r); fillStroke(ctx, '#fffaf0', 6);
  for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; line(ctx, Math.sin(b) * r * .78, -Math.cos(b) * r * .78, Math.sin(b) * r * .92, -Math.cos(b) * r * .92, 6); }
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * .7, -Math.PI / 2, -Math.PI / 2 + ang); ctx.closePath(); ctx.fillStyle = 'rgba(255,138,42,.35)'; ctx.fill();
  line(ctx, 0, 0, Math.sin(ang) * r * .75, -Math.cos(ang) * r * .75, 10, '#e0392f'); circle(ctx, 0, 0, 10); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
// hairs on the arm rise one after another: hair i starts at t0 + i * step
const rise = (t, t0, step, d = .25) => i => easeOut(clamp((t - (t0 + i * step)) / d));

// ---------- S01 (L01): street; YOU steps out of the door into the wind; the lens on the forearm shows hairs rising ----------
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(420, 760, 1.04 + lt * .03, dr[0], dr[1]);
  street(ctx, cam, t, { door: 160, open: 1 });
  applyCam(ctx, cam, 1);
  const walk = lt < 1.3, x = lerp(170, 330, easeOut(clamp(lt / 1.3)));
  const tCold = wt(1, 2), tUp = wt(1, 13);
  const cold = ramp(t, tCold, .25);
  drawStick(ctx, C(YOU, { x, y: 1000, s: 600, legs: walk ? walkLegs(lt) : undefined,
    arms: { L: walk ? walkArms(lt).L : [.35, -.2], R: { ik: [.36, -.5] } }, lean: -.05 * cold,
    face: { eyes: t > tUp - .1 ? 'wide' : 'normal', look: t > wt(1, 9) ? [.8, .3] : [.4, 0], mouth: t > tUp - .1 ? 'o' : 'flat', blink: blinkAt(lt, .7), browUp: t > tUp - .1 ? 1 : 0 } }));
  windStreaks(ctx, t, .3 + .7 * ramp(t, tCold - .2, .4), 300, 980);
  const handX = x + .36 * 600 + 20, handY = 1000 - .5 * 600;
  const up = rise(t, .3, Math.max(.12, (tUp - .5) / 9), .3);
  lens(ctx, 720, 470, 230, c => { c.fillStyle = '#cfeefc'; c.fillRect(400, 200, 700, 600); skinStrip(c, 720, 560, 560, { n: 9, len: 130, up, t, hw: 10 }); }, { hx: handX, hy: handY });
  snow(ctx, t, 12, 4, -100, 1180, 0, 1000);
} });

// ---------- S02 (L02): cut-away of one hair root; on "tug" the pink muscle shortens, skin dips, the bump rises ----------
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1 + lt * .02, dr[0], dr[1]);
  applyCam(ctx, cam, .4); drawSky(ctx, '#bfe6f8', '#e8f7fc', -400, 1100);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8fb3c9'; ctx.fillRect(-400, 1040, 1900, 1000);
  const tTug = wt(2, 1), tDent = wt(2, 2), tBump = wt(2, 16);
  const pull = kf(t, [[tTug - .1, 0], [tTug + .5, 1, easeOut]]);
  xsec(ctx, 540, 640, 1.08, { pull, t, reach: 0, hiMuscle: ramp(t, tTug, .2) * (1 - ramp(t, tDent + .8, .3)) });
  // the bump marked on "bump"
  const ba = ramp(t, tBump - .05, .25);
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; ellipse(ctx, 540 + 60 * 1.08, 640 - 175 * 1.08, 110, 50); ctx.setLineDash([16, 12]); ctx.lineWidth = 9; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  // below the caption band: the outside view of the same skin, bumps rising with the pull
  skinStrip(ctx, 540, 1430, 1000, { n: 8, len: 90, up: () => pull, bumps: pull, t, skin: '#f6e2cf' });
  label(ctx, 'arrector pili muscle', 150, 262, ramp(t, tTug + .2, .3) * fadeOut(t, S[2]));
} });

// ---------- S03 (L03): cat on a garden wall in the snow puffs up on "pull"; blue air layer and heat dots on "warm air" ----------
function garden(ctx, cam, t) {
  applyCam(ctx, cam, .3); drawSky(ctx, SKY[0], SKY[1], -400, 900); drawSun(ctx, 860, 240, 60, t, .7);
  drawCloud(ctx, 200 + (t * 7) % 200, 200, 70, 6, .95);
  applyCam(ctx, cam, .6);
  ctx.fillStyle = '#e9f3fa'; ctx.beginPath(); ctx.moveTo(-900, 1000); for (let x = -900; x <= 2000; x += 30) ctx.lineTo(x, 690 - 40 * Math.sin(x * .004) - 20 * Math.sin(x * .013)); ctx.lineTo(2000, 1000); ctx.closePath(); fillStroke(ctx, '#e9f3fa', 5);
  for (const [x, y] of [[60, 640], [990, 620], [400, 700]]) { line(ctx, x, y + 120, x, y - 40, 16, '#6b4a34'); line(ctx, x, y + 10, x - 60, y - 70, 9, '#6b4a34'); line(ctx, x, y - 10, x + 55, y - 80, 9, '#6b4a34'); circle(ctx, x - 60, y - 74, 14); ctx.fillStyle = '#fbfaf6'; ctx.fill(); }
  applyCam(ctx, cam, 1);
  // brick wall top y 900, front to the bottom; snow on top
  ctx.fillStyle = '#c4553a'; ctx.fillRect(-900, 900, 2900, 1400);
  for (let r = 0; r < 14; r++) for (let c = -8; c < 20; c++) { rrect(ctx, c * 120 + (r % 2) * 60, 900 + r * 60, 116, 56, 4); fillStroke(ctx, '#c4553a', 4, '#8a3524'); }
  rrect(ctx, -900, 880, 2900, 34, 14); fillStroke(ctx, '#f4f8fc', 6);
}
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.05 + lt * .04, dr[0], dr[1]);
  garden(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const tPull = wt(3, 5), tAir = wt(3, 11);
  const puff = kf(t, [[tPull - .1, 0], [tPull + .35, 1, backOut]]);
  const air = ramp(t, tAir - .1, .4);
  if (air > 0) { ctx.save(); ctx.globalAlpha = .45 * air; ellipse(ctx, 540, 900 - 116 - 26, 220, 160); ctx.fillStyle = '#8fd8ff'; ctx.fill(); ctx.restore(); }
  cat(ctx, 500, 890, 1.15, { puff, t, blink: blinkAt(lt, .5), look: .5 });
  if (air > 0) { const R = rng(3); for (let i = 0; i < 6; i++) { const b = R() * TAU, rr = 120 + 30 * Math.sin(t * 3 + i); heatDot(ctx, 540 + Math.cos(b + t * .6) * rr * 1.2, 760 + Math.sin(b + t * .6) * rr * .7, 16, air); } }
  snow(ctx, t, 22, 7, -100, 1180, 0, 1900);
} });

// ---------- S04 (L04): two lenses: cat fur keeps the heat dots in, the arm's few hairs let them go; cat and YOU below ----------
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 900, 1.02 + lt * .02, dr[0], dr[1]);
  street(ctx, cam, t, { front: false });
  applyCam(ctx, cam, 1);
  // low garden wall with the cat on it, YOU beside it, both below the caption band
  rrect(ctx, -100, 1500, 640, 400, 10); fillStroke(ctx, '#c4553a', 6); rrect(ctx, -110, 1486, 660, 30, 12); fillStroke(ctx, '#f4f8fc', 5);
  cat(ctx, 230, 1490, .62, { puff: 1, t, look: .8 });
  const tArm = wt(4, 1), tLittle = wt(4, 4), shiv = Math.sin(t * 40) * 3 * ramp(t, tLittle, .3);
  drawStick(ctx, C(YOU, { x: 760 + shiv, y: 1870, s: 460, arms: { L: { ik: [-.16, -.45] }, R: { ik: [.18, -.46] } }, legs: { L: [.06, -.02], R: [.06, -.02] },
    face: { eyes: 'normal', look: [-.8, -.3], mouth: t > tLittle ? 'frown' : 'flat', blink: blinkAt(lt, 1.1), browAng: t > tLittle ? -.25 : 0 } }));
  // lenses (screen space)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const la = ramp(t, S[3] + .05, .3), ra = ramp(t, tArm, .3);
  lens(ctx, 290, 600, 230, c => { c.fillStyle = '#cfeefc'; c.fillRect(0, 300, 600, 600); skinStrip(c, 290, 720, 520, { n: 20, len: 150, up: () => 1, bumps: .4, t, col: '#e07a1e', hw: 9, band: 1, heat: 'in', skin: '#f6e2cf' }); }, { a: la });
  lens(ctx, 790, 600, 230, c => { c.fillStyle = '#cfeefc'; c.fillRect(500, 300, 600, 600); skinStrip(c, 790, 720, 520, { n: 4, len: 90, up: () => 1, bumps: 1, t, band: .25, heat: ramp(t, tLittle, .2) > 0 ? 'out' : null, skin: '#f6e2cf' }); }, { a: ra });
  snow(ctx, t, 10, 8, -100, 1180, 0, 1000);
} });

// ---------- S05 (L05): a path through hills; faceless shaggy ancestors walk ahead, YOU at the end of the line ----------
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], pan = 40 + lt * .9 * 120, dr = drift(t, 2), cam = zoomAt(540, 820, 1.05, dr[0] + pan, dr[1]);
  applyCam(ctx, cam, .2); drawSky(ctx, SKY[0], SKY[1], -400, 900); drawSun(ctx, 900, 260, 70, t, .9);
  drawCloud(ctx, 260, 260, 90, 2, .95); drawCloud(ctx, 980, 180, 70, 9, .95);
  applyCam(ctx, cam, .5);
  ctx.fillStyle = '#7cc56a'; ctx.beginPath(); ctx.moveTo(-900, 1100); for (let x = -900; x <= 2200; x += 30) ctx.lineTo(x, 720 - 60 * Math.sin(x * .003) - 30 * Math.sin(x * .011)); ctx.lineTo(2200, 1100); ctx.closePath(); fillStroke(ctx, '#7cc56a', 5);
  for (const [x, y, r, s] of [[-200, 700, 60, 1], [300, 690, 50, 2], [800, 680, 60, 3], [1300, 700, 55, 4]]) treeTop(ctx, x, y, r, s, .6);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-900, 860, 3100, 1500); line(ctx, -900, 860, 2200, 860, 5, 'rgba(34,28,34,.4)');
  ctx.fillStyle = '#e8d3a2'; ctx.beginPath(); ctx.moveTo(-900, 940); ctx.lineTo(2200, 940); ctx.lineTo(2200, 1030); ctx.lineTo(-900, 1030); ctx.closePath(); ctx.fill();
  grassTufts(ctx, 0, 1270, 1700, 1, 5, 26); foreground(ctx, 0, 1300, 1, 9);
  for (let i = 0; i < 10; i++) treeTop(ctx, -500 + i * 230, 1560 + (i % 2) * 40, 100, i + 30, 1);
  for (let i = 0; i < 6; i++) { ellipse(ctx, -300 + i * 380, 1360 + (i % 2) * 50, 70, 34); fillStroke(ctx, '#b9b4ab', 6); }
  const tUse = wt(5, 5), tLeft = wt(5, 6), walkT = lt * .9;
  const figs = [[80, 1.6, '#3b2e28'], [310, 1.0, '#3b2e28'], [540, .5, '#3b2e28']];
  figs.forEach(([fx, shag, col], i) => {
    const x = fx + walkT * 120;
    ctx.save(); ctx.translate(x, 1000 - .5 * 400); const R = rng(i + 3);
    ctx.beginPath(); for (let k = 0; k <= 36; k++) { const b = k / 36 * TAU, rr = (k % 2 ? 1.3 : 1) * (50 + 30 * shag); const px = Math.cos(b) * rr * .62, py = -45 + Math.sin(b) * rr * .95; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
    drawStick(ctx, { x, y: 1000, s: 400, sil: col, eyesGlow: false, legs: walkLegs(lt + i), arms: walkArms(lt + i), shadow: true });
  });
  drawStick(ctx, C(YOU, { x: 790 + walkT * 120, y: 1000, s: 400, legs: walkLegs(lt + 3), arms: walkArms(lt + 3),
    face: { eyes: 'normal', look: [-.8, -.2], mouth: t > tLeft ? 'smirk' : 'flat', blink: blinkAt(lt, 1.4), browOne: t > tUse ? 1 : 0 } }));
  // goosebumps on YOU: a small lens on the arm on "useless"
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const la = ramp(t, tUse - .1, .3) * fadeOut(t, S[5]);
  const ysx = (790 + walkT * 120 - cam.x) * cam.z + 540, ysy = (1000 - .45 * 400 - cam.y) * cam.z + 960, lx5 = Math.min(ysx - 120, 880);
  lens(ctx, lx5, 330, 130, c => { c.fillStyle = '#cfeefc'; c.fillRect(lx5 - 200, 150, 400, 400); skinStrip(c, lx5, 380, 300, { n: 5, len: 70, up: () => 1, bumps: 1, t, hw: 6 }); }, { a: la, hx: ysx + 40, hy: ysy });
} });

// ---------- S06 (L06): the lab; SCI leans to the microscope; the wall screen shows the hair root with its muscle ----------
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.02 + lt * .035, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const tLook = wt(6, 6), tMus = wt(6, 14), tMouse = wt(6, 10);
  // microscope
  rrect(ctx, 470, 960, 200, 34, 10); fillStroke(ctx, '#3d4349', 6);
  ctx.save(); ctx.translate(600, 960); ctx.rotate(-.25); rrect(ctx, -20, -260, 40, 240, 14); fillStroke(ctx, '#e8ecef', 6); rrect(ctx, -26, -300, 52, 50, 10); fillStroke(ctx, '#3d4349', 6); ctx.restore();
  rrect(ctx, 520, 880, 160, 18, 6); fillStroke(ctx, '#a7adb3', 5);
  // mouse cage on the bench (mice from behind)
  rrect(ctx, 760, 840, 260, 150, 12); ctx.fillStyle = 'rgba(220,240,250,.6)'; ctx.fill();
  mouse(ctx, 830, 980, .7, {}); mouse(ctx, 940, 982, .6, { flip: true });
  rrect(ctx, 760, 840, 260, 150, 12); fillStroke(ctx, null, 6); for (let i = 1; i < 8; i++) line(ctx, 760 + i * 32, 840, 760 + i * 32, 860, 4);
  const lean = ramp(t, tLook, .4);
  drawStick(ctx, C(SCI, { x: 360, y: 1000, s: 560, lean: .18 * lean, headTilt: .1 * lean,
    arms: { L: { ik: [lerp(.2, .38, lean), lerp(-.45, -.5, lean)] }, R: { ik: [lerp(.25, .42, lean), lerp(-.5, -.62, lean)] } },
    face: { eyes: 'normal', look: [.9, lean * .4], mouth: t > tMus ? 'o' : 'flat', blink: blinkAt(lt, .6), browUp: t > tMus ? 1 : 0 } }));
  // wall screen with the cut-away, the muscle flashing on "muscle"
  const sa = ramp(t, tLook + .2, .3);
  if (sa > 0) { ctx.save(); ctx.globalAlpha = sa; xsec(ctx, 790, 560, .3, { pull: .2, t, reach: 0, hiMuscle: ramp(t, tMus, .2) }); ctx.restore(); line(ctx, 790, 660, 790, 840, 6); }
  label(ctx, 'Shwartz et al., Cell 2020', 96, 270, ramp(t, wt(6, 2), .3) * fadeOut(t, S[6]));
} });

// ---------- S07 (L07): full screen cut-away; the green nerve runs to the muscle, then keeps going past it ----------
function screenShot(ctx, cam, t) {   // lab wall and desk around a big screen; screen centre (540, 640)
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 100, 270, 880, 740, 30); fillStroke(ctx, '#2b3440', 10);
  rrect(ctx, 480, 1000, 120, 40, 8); fillStroke(ctx, '#3d4349', 6);
  rrect(ctx, 300, 1310, 480, 70, 14); fillStroke(ctx, '#e8ecef', 6); for (let i = 0; i < 10; i++) rrect(ctx, 320 + i * 45, 1328, 34, 34, 6), fillStroke(ctx, '#c9ced4', 3);
  mouse(ctx, 160, 1480, .8, {}); mouse(ctx, 920, 1470, .7, { flip: true });
}
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1 + lt * .03, dr[0], dr[1]);
  screenShot(ctx, cam, t);
  const tNerve = wt(7, 1), tTight = wt(7, 3), tStop = wt(7, 7), tPast = wt(7, 6);
  const reach = kf(t, [[tNerve - .2, 0], [tTight + .1, 1, x => x]]);
  const past = kf(t, [[tPast, 0], [S[7] - .1, 1, x => x]]);
  const k = xsec(ctx, 540, 640, 1.0, { pull: .4 + .2 * Math.sin(clamp(t - tTight) * 10) * (t > tTight && t < tTight + .8 ? 1 : 0), reach, past, t, hiNerve: ramp(t, tNerve, .2) * (1 - ramp(t, tTight + .5, .3)), pulse: t > tTight ? 1 : 0 });
  label(ctx, 'nerve', 150, 900, ramp(t, tNerve, .3) * fadeOut(t, S[7]));
  if (t > tStop) { ctx.save(); ctx.globalAlpha = ramp(t, tStop, .25); const q = k.Q; const sx = 540 + q[0], sy = 640 + q[1]; burst(ctx, sx + 60, sy - 70, 34, 9, '#ffe14d', 3); ctx.restore(); }
} });

// ---------- S08 (L08): closer; the nerve wraps the blue stem cells like a ribbon; on "new hair" a green hair grows ----------
SHOTS.push({ start: S[7], end: S[8], draw(ctx, lt, t) {
  const d = S[8] - S[7], z = 1.0 + .45 * ease(clamp(lt / 1.2)), dr = drift(t, 2);
  const tWrap = wt(8, 2), tRib = wt(8, 5), tCells = wt(8, 8), tNew = wt(8, 12);
  screenShot(ctx, zoomAt(540, 640, 1.03, dr[0], dr[1]), t);
  const g = xsec(ctx, 540, 640, 1.0, { pull: .4, reach: 1, past: 1, wrap: 0, t, frame: true }), K = g.K;   // geometry only (drawn again below)
  ctx.save(); rrect(ctx, 130, 310, 820, 660, 40); ctx.clip();
  const cx = 540 + K[0], cy = 640 + K[1];
  ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  xsec(ctx, 540, 640, 1.0, { pull: .4, reach: 1, past: 1, wrap: kf(t, [[tWrap - .1, 0], [tRib + .3, 1, x => x]]), t, frame: false,
    hiCells: ramp(t, tCells, .25), newHair: kf(t, [[tNew - .1, 0], [S[8] - .1, .7]]) });
  ctx.restore();
  rrect(ctx, 130, 310, 820, 660, 40); fillStroke(ctx, null, 16, '#2b3440');
  label(ctx, 'stem cells', 600, 900, ramp(t, tCells, .3) * fadeOut(t, S[8]));
} });

// ---------- S09 (L09): the muscle fades away on "away"; the nerve pulls back from the cells on "pulled back" ----------
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.03 + lt * .02, dr[0], dr[1]);
  screenShot(ctx, cam, t);
  const tAway = wt(9, 6), tBack = wt(9, 9);
  const ma = 1 - ramp(t, tAway - .2, .5), back = ramp(t, tBack - .1, .9);
  const wrap = 1 - clamp(back * 2), past = 1 - clamp(back * 2 - 1);
  xsec(ctx, 540, 640, 1.0, { pull: .4 * ma, reach: 1, past, wrap, muscleA: ma, cellsDim: back, t });
  if (ma < 1 && ma > 0) { ctx.save(); ctx.globalAlpha = Math.sin(ma * Math.PI); for (let i = 0; i < 6; i++) sparkle(ctx, 540 + 230 + Math.cos(i) * 80, 640 - 10 + Math.sin(i * 2) * 50, 22, 1); ctx.restore(); }
  // SCI watching from below the band
  drawStick(ctx, C(SCI, { x: 640, y: 1800, s: 420, arms: { L: [.3, -.1], R: { ik: [-.05, -.72] } }, face: { eyes: t > tBack ? 'wide' : 'normal', look: [-.6, -.8], mouth: t > tBack ? 'o' : 'flat', blink: blinkAt(lt, .8) } }));
} });

// ---------- S10 (L10): the cold room: mice go into a cool chamber; "5 °C" on "cold"; the calendar turns on "2 weeks" ----------
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.04 + lt * .03, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const tMice = wt(10, 3), tCold = wt(10, 6), tWeeks = wt(10, 8);
  const ca = ramp(t, tCold - .1, .4);
  chamber(ctx, 680, 990, 460, 400, 'cold', c => {
    const slide = 1 - ramp(t, tMice - .2, .6);
    mouse(c, 590 + 200 * slide, 950, .9, { bristle: ca * .6 }); mouse(c, 760 + 200 * slide, 952, .8, { flip: true, bristle: ca * .6 });
    if (ca > 0) { c.save(); c.globalAlpha = .35 * ca; c.fillStyle = '#bfe6ff'; c.fillRect(450, 590, 460, 400); c.restore(); }
  });
  snowflake(ctx, 680, 660, 40, ca);
  calendar(ctx, 220, 440, 1, kf(t, [[tWeeks - .1, 0], [S[10] - .2, 3.5, x => x]]), ramp(t, tWeeks - .3, .3));
  drawStick(ctx, C(SCI, { x: 300, y: 1000, s: 520, arms: { L: [.3, -.1], R: { ik: [.42, -.55] } }, face: { eyes: 'normal', look: [.9, .2], mouth: 'flat', blink: blinkAt(lt, 1) } }));
  label(ctx, '5 °C', 480, 520, ca * fadeOut(t, S[10]));
  label(ctx, '2 weeks', 120, 690, ramp(t, tWeeks, .3) * fadeOut(t, S[10]));
} });

// ---------- S11 (L11): two chambers, warm (sun) and cold (snowflake); cold mice bristle; their root grows new hair ----------
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 800, 1.02 + lt * .02, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const tBumps = wt(11, 3), tRoots = wt(11, 6), tNew = wt(11, 8), tEarly = wt(11, 10);
  const br = ramp(t, tBumps - .1, .3);
  chamber(ctx, 280, 990, 400, 300, 'warm', c => { mouse(c, 280, 950, .9, {}); });
  chamber(ctx, 800, 990, 400, 300, 'cold', c => { mouse(c, 800, 950, .9, { bristle: br, t }); });
  sunIcon(ctx, 280, 640, 34, 1, t); snowflake(ctx, 800, 640, 40, 1);
  // lenses above each chamber: the hair root; only the cold one starts a new hair
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const la = ramp(t, tRoots - .15, .3), grow = kf(t, [[tNew - .05, 0], [tEarly + .3, .9]]);
  lens(ctx, 280, 400, 170, c => xsec(c, 280, 470, .5, { pull: 0, reach: 1, past: 1, wrap: 1, t, frame: false, sky: '#ffe3b0' }), { a: la });
  lens(ctx, 800, 400, 170, c => xsec(c, 800, 470, .5, { pull: br, reach: 1, past: 1, wrap: 1, t, frame: false, newHair: grow, glow: grow }), { a: la });
} });

// ---------- S12 (L12): back on the street; on "quick" the bumps pop up at once and the stopwatch barely moves ----------
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(380, 760, 1.12 - lt * .02, dr[0], dr[1]);
  street(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const tBumps = wt(12, 4), tQuick = wt(12, 8), tFirst = wt(12, 9);
  drawStick(ctx, C(YOU, { x: 300, y: 1000, s: 600, arms: { L: [.35, -.2], R: { ik: [.36, -.5] } }, face: { eyes: 'normal', look: [.8, -.2], mouth: 'smile', blink: blinkAt(lt, .9) } }));
  windStreaks(ctx, t, .7, 300, 980);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const up = rise(t, tQuick - .1, .03, .12);
  lens(ctx, 760, 460, 210, c => { c.fillStyle = '#cfeefc'; c.fillRect(500, 200, 600, 600); skinStrip(c, 760, 540, 500, { n: 8, len: 100, up, t }); }, { hx: 560, hy: 640 });
  stopwatch(ctx, 880, 850, 80, kf(t, [[tQuick, 0], [tQuick + .4, .5]]), ramp(t, tBumps, .3));
  if (t > tFirst) burst(ctx, 990, 760, 30 * clamp((t - tFirst) * 5), 9, '#ffe14d', 6);
  snow(ctx, t, 10, 12, -100, 1180, 0, 1000);
} });

// ---------- S13 (L13): the calendar keeps turning; nerve signals glow, stem cells light up on "wakes", a long new hair, mouse coat grows ----------
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.02 + lt * .02, dr[0], dr[1]);
  screenShot(ctx, cam, t);
  const tLast = wt(13, 5), tWake = wt(13, 10), tGrow = wt(13, 15), tCoat = wt(13, 17);
  const wake = ramp(t, tWake - .1, .4), grow = kf(t, [[tGrow - .1, 0], [tCoat + .3, 1]]);
  xsec(ctx, 540, 640, 1.0, { pull: .3, reach: 1, past: 1, wrap: 1, t, signal: ramp(t, tLast, .3), glow: wake, newHair: grow, hiCells: wake * (1 - ramp(t, tGrow, .3)) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  calendar(ctx, 900, 380, .6, kf(t, [[S[12], 0], [tWake, 4, x => x]]), ramp(t, S[12] + .1, .2));
  // the mouse below the band grows a fuller coat on "coat"
  chamber(ctx, 780, 1720, 360, 300, 'cold', c => mouse(c, 780, 1680, 1.1, { fur: ramp(t, tCoat - .2, .5), t }));
} });

// ---------- S14 (L14): YOU's arm again; the lens shows the same cut-away: muscle and nerve light up on their words ----------
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(400, 760, 1.05 + lt * .03, dr[0], dr[1]);
  street(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const tRoots = wt(14, 2), tMus = wt(14, 7), tNerve = wt(14, 9);
  drawStick(ctx, C(YOU, { x: 290, y: 1000, s: 600, arms: { L: [.35, -.2], R: { ik: [.36, -.5] } }, face: { eyes: 'normal', look: [.8, -.3], mouth: 'o', blink: blinkAt(lt, .5), browUp: ramp(t, tMus, .2) } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  lens(ctx, 730, 470, 240, c => { c.fillStyle = '#f6d4bd'; c.fillRect(400, 200, 700, 600); xsec(c, 730, 520, .62, { pull: .6, reach: 1, past: 1, wrap: 1, t, frame: false, hiMuscle: ramp(t, tMus, .2), hiNerve: ramp(t, tNerve, .2) }); }, { hx: 530, hy: 650, a: ramp(t, S[13] + .05, .3) });
  windStreaks(ctx, t, .5, 300, 980);
} });

// ---------- S15 (L15): the muscle holds the nerve to the stem cells (yellow clamp ring on "hold"); pull out to YOU with goosebumps ----------
SHOTS.push({ start: S[14], end: S[15], draw(ctx, lt, t) {
  const d = S[15] - S[14], dr = drift(t, 2);
  const tHold = wt(15, 10), tPlace = wt(15, 13);
  const out = ease(clamp((t - (tPlace - .2)) / .9));
  const cam = zoomAt(400, 760, lerp(1.05, .98, out), dr[0], dr[1]);
  street(ctx, cam, t);
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(YOU, { x: 290, y: 1000, s: 600, arms: { L: [.35, -.2], R: { ik: [.36, -.5] } }, face: { eyes: 'normal', look: [.8, -.3], mouth: out > .5 ? 'smile' : 'flat', blink: blinkAt(lt, 1.2) } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const lx = lerp(540, 730, out), ly = lerp(560, 470, out), lr = lerp(420, 240, out), ls = lerp(1.05, .62, out);
  lens(ctx, lx, ly, lr, c => { c.fillStyle = '#f6d4bd'; c.fillRect(0, 0, 1080, 1100);
    const g = xsec(c, lx, ly + 50 * ls / .62 * .9, ls, { pull: .6, reach: 1, past: 1, wrap: 1, t, frame: false, glow: .4, signal: .6, hiMuscle: ramp(t, wt(15, 2), .2) * (1 - out) });
    const h = ramp(t, tHold - .05, .25);
    if (h > 0) { const cx = lx + g.Q[0] * ls, cy = ly + 50 * ls / .62 * .9 + g.Q[1] * ls; c.save(); c.globalAlpha = h; circle(c, cx, cy, 44 * ls + 10 * Math.sin(t * 8)); c.lineWidth = 12; c.strokeStyle = '#ffd23a'; c.stroke(); c.restore(); }
  }, { hx: 530, hy: 650 });
  windStreaks(ctx, t, .4, 300, 980);
} });

// ---------- sound ----------
bed('wind_soft', 0, S[2], .15);
bed('wind_soft', S[2], S[5], .1);
bed('room_tone_paper', S[5], S[11], .12);
bed('wind_soft', S[11], END, .12);
sfx('soft_pops_per_car', .3, .2);
sfx('squish_soft', wt(2, 1), .3);
sfx('foam_puff', wt(3, 5), .35);
sfx('camera_click', wt(6, 6), .25);
sfx('soft_pulse_tone', wt(7, 3), .25);
sfx('sparkle_soft', wt(8, 5), .25);
sfx('whoosh_pull_out', wt(9, 9), .3);
sfx('page_flip', wt(10, 8), .3);
sfx('clock_tick_fast', wt(12, 8), .25);
sfx('rise_tone', wt(13, 10), .25);
tension(S[5], S[9]);
