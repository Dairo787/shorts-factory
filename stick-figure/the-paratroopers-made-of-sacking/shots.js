// ---------- The Paratroopers Made Of Sacking (D-Day night, the 352nd Division's telephone log): 17 shots ----------
// Cuts on the first word of each line (same frame as the caption change); actions on words with wt(line, word).
// Faces (3 in the whole video): the German signaller, Colonel Meyer, the captured American. Dummies, real paratroopers,
// marchers, British troops and tank crews are faceless shapes. No insignia, flags or symbols on any uniform, plane or tank.
// Faces and key props stay above the caption band (y 1060-1240) or below it.
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const SHOTS = [];
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map(L), END];   // 18 shots; the last covers L18-L19

// ---- palettes for the Normandy landscape: moonlit night (bright blue, never black), dawn, day ----
const PALS = {
  night: { top: '#1f4c9a', bot: '#6fa3dd', far: '#3f6f8f', mid: '#4f8a6a', near: '#5f9e5f', field2: '#6aa860', hedge: '#2f6a4a', wall: '#cfd6e6', roof: '#7a5a8a', win: '#ffd86a' },
  dawn: { top: '#5b8fd8', bot: '#ffc98a', far: '#7a9a8a', mid: '#6fa867', near: '#86c060', field2: '#9ccc66', hedge: '#3f8a4a', wall: '#f3e6d0', roof: '#c0563a', win: '#ffe7a0' },
  day: { top: '#3ea6ee', bot: '#c9ecfb', far: '#7fb08a', mid: '#78b860', near: '#9bd27a', field2: '#b5dd78', hedge: '#3f9a4a', wall: '#f6efe2', roof: '#d0603e', win: '#bfe6f8' },
};
// layered landscape: sky, moon or sun, far hills, a farm and church tower, hedgerow fields; horizon at hz
function landBG(ctx, cam, t, pal, hz = 700, o = {}) {
  const P = PALS[pal];
  applyCam(ctx, cam, .08); drawSky(ctx, P.top, P.bot, -500, hz + 60);
  if (pal === 'night') {
    applyCam(ctx, cam, .1);
    const R = rng(9); ctx.fillStyle = '#fff';
    for (let i = 0; i < 60; i++) { const x = R() * 1500 - 200, y = R() * (hz - 200) - 300, r = 1.5 + R() * 2.5; ctx.globalAlpha = .5 + .5 * Math.sin(t * 2 + i); circle(ctx, x, y, r); ctx.fill(); }
    ctx.globalAlpha = 1;
    const mx = o.moon ? o.moon[0] : 800, my = o.moon ? o.moon[1] : 300;
    const g = ctx.createRadialGradient(mx, my, 20, mx, my, 330); g.addColorStop(0, 'rgba(255,250,220,.55)'); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(mx - 340, my - 340, 680, 680);
    circle(ctx, mx, my, 90); fillStroke(ctx, '#fff8dc', 6, '#d8cfa8'); circle(ctx, mx - 25, my - 15, 18); ctx.fillStyle = '#efe6c0'; ctx.fill(); circle(ctx, mx + 28, my + 30, 12); ctx.fill();
  } else {
    applyCam(ctx, cam, .1); drawSun(ctx, pal === 'dawn' ? 260 : 860, pal === 'dawn' ? hz - 40 : 300, pal === 'dawn' ? 80 : 70, t, pal === 'dawn' ? 1.2 : .8);
  }
  applyCam(ctx, cam, .15);
  for (const [x, y, s, sd] of [[180, hz - 380, 95, 3], [700, hz - 470, 70, 5], [1000, hz - 260, 80, 8]]) drawCloud(ctx, x + t * 5, y, s, sd, pal === 'night' ? .55 : .95);
  applyCam(ctx, cam, .35);
  ctx.fillStyle = P.far; ctx.beginPath(); ctx.moveTo(-800, hz + 10);
  for (let x = -800; x <= 1900; x += 40) ctx.lineTo(x, hz - 60 - 30 * Math.sin(x * .006) - 14 * Math.sin(x * .021)); ctx.lineTo(1900, hz + 10); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.stroke();
  // church tower and farm on the far ridge
  const tower = () => { ctx.beginPath(); ctx.rect(150, hz - 230, 60, 190); ctx.moveTo(140, hz - 230); ctx.lineTo(180, hz - 320); ctx.lineTo(220, hz - 230); ctx.closePath(); };
  tower(); fillStroke(ctx, P.wall, 5); rrect(ctx, 168, hz - 200, 24, 34, 10); ctx.fillStyle = pal === 'night' ? P.win : '#4a4050'; ctx.fill();
  rrect(ctx, 860, hz - 120, 170, 90, 4); fillStroke(ctx, P.wall, 5);
  ctx.beginPath(); ctx.moveTo(845, hz - 120); ctx.lineTo(945, hz - 185); ctx.lineTo(1045, hz - 120); ctx.closePath(); fillStroke(ctx, P.roof, 5);
  for (const wx of [885, 965]) { rrect(ctx, wx, hz - 95, 30, 30, 4); fillStroke(ctx, P.win, 4); }
  applyCam(ctx, cam, .6);
  ctx.fillStyle = P.mid; ctx.fillRect(-900, hz, 2900, 200);
  for (let i = 0; i < 6; i++) { const x0 = -700 + i * 420; ctx.fillStyle = i % 2 ? P.field2 : P.mid; ctx.beginPath(); ctx.moveTo(x0, hz + 6); ctx.lineTo(x0 + 400, hz + 6); ctx.lineTo(x0 + 470, hz + 200); ctx.lineTo(x0 - 40, hz + 200); ctx.closePath(); ctx.fill(); }
  for (let x = -900; x < 2000; x += 46) { circle(ctx, x, hz + 8, 26 + 6 * Math.sin(x)); ctx.fillStyle = P.hedge; ctx.fill(); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = P.near; ctx.fillRect(-900, hz + 190, 2900, 2400);
  for (let x = -900; x < 2000; x += 60) { circle(ctx, x, hz + 196, 34 + 8 * Math.sin(x * 1.3)); ctx.fillStyle = P.hedge; ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let y = hz + 260; y < 2400; y += 140) ctx.fillRect(-900, y, 2900, 60);
}
const nightTint = (ctx, a = .12) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(20,40,110,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); };

// ---- props ----
// parachute canopy above (x, y) = the harness point; s = scale; swing in radians
function chute(ctx, x, y, s, swing = 0, col = '#f1ede2', open = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(swing); ctx.scale(s, s);
  const cw = 150 * open, top = -260;
  for (const sx of [-1, -.4, .4, 1]) line(ctx, 0, 0, sx * cw * .95, top + 40, 2.5, 'rgba(60,60,70,.8)');
  ctx.beginPath(); ctx.moveTo(-cw, top + 40); ctx.quadraticCurveTo(-cw * .95, top - 70 * open, 0, top - 80 * open); ctx.quadraticCurveTo(cw * .95, top - 70 * open, cw, top + 40);
  for (let i = 4; i >= 0; i--) ctx.quadraticCurveTo(-cw + (i + .5) * cw * .4, top + 20, -cw + i * cw * .4, top + 40);
  ctx.closePath(); fillStroke(ctx, col, 6);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(30,30,60,.14)'; ctx.fillRect(0, top - 100, cw + 10, 160); ctx.restore();
  for (const sx of [-.4, .4]) { ctx.beginPath(); ctx.moveTo(sx * cw, top + 38); ctx.quadraticCurveTo(sx * cw * .6, top - 40 * open, 0, top - 78 * open); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(60,60,70,.5)'; ctx.stroke(); }
  ctx.restore();
}
// crumpled empty parachute on the ground
function chuteOnGround(ctx, x, y, s, col = '#f1ede2') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 8, 170, 22); ctx.fillStyle = 'rgba(30,40,30,.25)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-160, 0); ctx.quadraticCurveTo(-120, -60, -50, -40); ctx.quadraticCurveTo(0, -80, 50, -45); ctx.quadraticCurveTo(120, -70, 165, 0); ctx.closePath(); fillStroke(ctx, col, 6);
  for (const x0 of [-80, 0, 80]) { ctx.beginPath(); ctx.moveTo(x0, -2); ctx.quadraticCurveTo(x0 + 10, -30, x0 - 5, -50); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(60,60,70,.45)'; ctx.stroke(); }
  for (const sx of [-1, 1]) line(ctx, sx * 40, -8, sx * 150 - 60, 30, 2.5, 'rgba(60,60,70,.7)');
  ctx.restore();
}
// the sacking dummy: a stitched sack doll, no face; (x, y) = feet; s = height px; burn 0..1 chars it away
function dummy(ctx, x, y, s, rot = 0, burn = 0) {
  if (burn >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const k = s / 200; ctx.scale(k, k); ctx.globalAlpha = 1 - clamp((burn - .6) / .4);
  const SACK = '#b49564', SACK_DK = '#8e7148', b = burn;
  const fill = mix(SACK, '#2a2420', clamp(b * 1.4));
  // legs and arms: stuffed tubes
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.roundRect(sx * 22 - 13, -80, 26, 80, 12); fillStroke(ctx, fill, 5);
    ctx.save(); ctx.translate(sx * 36, -128); ctx.rotate(sx * -.9); ctx.beginPath(); ctx.roundRect(-11, 0, 22, 62, 10); fillStroke(ctx, fill, 5); ctx.restore();
  }
  ctx.beginPath(); ctx.roundRect(-38, -150, 76, 82, 22); fillStroke(ctx, fill, 6);
  line(ctx, -38, -96, 38, -96, 4, SACK_DK);                                          // tie string at the waist
  for (let i = 0; i < 5; i++) line(ctx, -6, -144 + i * 14, 6, -140 + i * 14, 3, '#5a4630');   // seam stitches
  circle(ctx, 0, -184, 34); fillStroke(ctx, fill, 6);                                 // round sack head, no face
  line(ctx, -20, -206, 20, -206, 3, SACK_DK); ctx.beginPath(); ctx.moveTo(-14, -214); ctx.lineTo(0, -222); ctx.lineTo(14, -214); ctx.lineWidth = 4; ctx.strokeStyle = SACK_DK; ctx.stroke();  // tied top
  ctx.fillStyle = 'rgba(90,70,40,.35)'; for (let i = 0; i < 18; i++) { const R = rng(i + 3); circle(ctx, -30 + R() * 60, -145 + R() * 70, 2); ctx.fill(); }   // weave dots
  ctx.restore();
}
function sparks(ctx, x, y, r, p, seed = 1) {   // noisemaker pops: yellow star bursts
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - p; burst(ctx, x, y, r * (.5 + p), 10, '#ffd23a', seed); burst(ctx, x, y, r * .45 * (.5 + p), 8, '#fff6c4', seed + 1);
  const R = rng(seed); for (let i = 0; i < 8; i++) { const a = R() * TAU, d = r * (.8 + 1.4 * p); line(ctx, x + Math.cos(a) * d * .6, y + Math.sin(a) * d * .6, x + Math.cos(a) * d, y + Math.sin(a) * d, 6, '#ffb03a'); }
  ctx.restore();
}
function flames(ctx, x, y, s, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (const [dx, h, c] of [[-.5, .9, '#ff7a2a'], [.45, .8, '#ff7a2a'], [0, 1.2, '#ffb03a'], [0, .7, '#fff1a0']]) {
    const hh = s * h * (1 + .12 * Math.sin(t * 17 + dx * 5)), ww = s * .38;
    ctx.beginPath(); ctx.moveTo(x + dx * s - ww, y); ctx.quadraticCurveTo(x + dx * s - ww, y - hh * .5, x + dx * s + Math.sin(t * 9 + dx) * 6, y - hh); ctx.quadraticCurveTo(x + dx * s + ww, y - hh * .5, x + dx * s + ww, y); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  }
  ctx.restore();
}
function bomber(ctx, x, y, s, a = 1) {   // plain dark silhouette seen from below, no markings
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#16233f';
  ctx.beginPath(); ctx.ellipse(0, 0, 90, 13, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(10, -6); ctx.lineTo(4, -150); ctx.lineTo(-14, -150); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, 6); ctx.lineTo(10, 6); ctx.lineTo(4, 150); ctx.lineTo(-14, 150); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-80, -4); ctx.lineTo(-70, -42); ctx.lineTo(-60, -42); ctx.lineTo(-62, 42); ctx.lineTo(-70, 42); ctx.lineTo(-80, 4); ctx.closePath(); ctx.fill();
  for (const sy of [-100, -50, 50, 100]) { ctx.beginPath(); ctx.ellipse(18, sy, 18, 6, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function fighter(ctx, x, y, s, rot = 0) {  // plain grey single-engine plane, side-ish, no markings
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(-60, -20, 60, -14); ctx.quadraticCurveTo(90, -10, 95, 0); ctx.quadraticCurveTo(80, 12, -70, 10); ctx.closePath(); fillStroke(ctx, '#8d97a3', 6);
  ctx.beginPath(); ctx.moveTo(-10, 2); ctx.lineTo(30, 2); ctx.lineTo(10, 48); ctx.lineTo(-20, 48); ctx.closePath(); fillStroke(ctx, '#7a8592', 6);
  ctx.beginPath(); ctx.moveTo(-80, -2); ctx.lineTo(-96, -40); ctx.lineTo(-74, -40); ctx.lineTo(-60, -6); ctx.closePath(); fillStroke(ctx, '#7a8592', 6);
  ctx.beginPath(); ctx.ellipse(28, -16, 22, 10, 0, Math.PI, 0); fillStroke(ctx, '#bfe6f8', 5);
  line(ctx, 98, -26, 98, 26, 5, 'rgba(40,40,50,.5)');
  ctx.restore();
}
function warship(ctx, x, y, s, flash = 0) {   // grey silhouette on the horizon, no flag
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-160, 0); ctx.lineTo(170, 0); ctx.lineTo(150, 26); ctx.lineTo(-140, 26); ctx.closePath(); fillStroke(ctx, '#6d7784', 5);
  rrect(ctx, -60, -40, 90, 40, 4); fillStroke(ctx, '#7d8794', 5); rrect(ctx, -30, -80, 40, 42, 4); fillStroke(ctx, '#7d8794', 5);
  line(ctx, -10, -80, -10, -130, 5); rrect(ctx, 60, -22, 50, 22, 4); fillStroke(ctx, '#6d7784', 5); line(ctx, 105, -14, 165, -24, 8);
  if (flash > 0) { ctx.globalAlpha = flash; burst(ctx, 175, -26, 34, 9, '#ffd23a', 4); puff(ctx, 200, -40, 30, 0, '#f3efe6', 5, flash * .8); }
  ctx.restore();
}
function tank(ctx, x, y, s, t, flip = 1) {   // plain olive tank, side view, no markings; (x, y) = ground under the middle
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  ellipse(ctx, 0, 4, 190, 16); ctx.fillStyle = 'rgba(40,30,20,.25)'; ctx.fill();
  rrect(ctx, -170, -70, 340, 70, 34); fillStroke(ctx, '#3d3f36', 6);
  for (let i = 0; i < 6; i++) { circle(ctx, -125 + i * 50, -34, 22); fillStroke(ctx, '#6a6c62', 5); const a = -t * 6; line(ctx, -125 + i * 50, -34, -125 + i * 50 + Math.cos(a) * 16, -34 + Math.sin(a) * 16, 4); }
  ctx.beginPath(); ctx.moveTo(-160, -70); ctx.lineTo(-140, -120); ctx.lineTo(150, -120); ctx.lineTo(175, -70); ctx.closePath(); fillStroke(ctx, '#6b7a3c', 6);
  rrect(ctx, -70, -175, 140, 58, 22); fillStroke(ctx, '#738243', 6);
  rrect(ctx, 60, -160, 190, 18, 8); fillStroke(ctx, '#5f6d34', 5);
  ctx.save(); rrect(ctx, -70, -175, 140, 58, 22); ctx.clip(); ctx.fillStyle = 'rgba(20,25,0,.2)'; ctx.fillRect(10, -180, 80, 70); ctx.restore();
  ctx.restore();
}
// command post props
function fieldPhone(ctx, x, y, s, ring = 0, t = 0) {
  ctx.save(); ctx.translate(x + (ring ? Math.sin(t * 60) * 3 : 0), y); ctx.scale(s, s);
  rrect(ctx, -70, -70, 140, 70, 10); fillStroke(ctx, '#5a5048', 6);
  circle(ctx, 30, -36, 18); fillStroke(ctx, '#2c2826', 5); line(ctx, 30, -36, 30 + Math.cos(t * 3) * 12, -36 + Math.sin(t * 3) * 12, 4, '#d9d2c0');
  rrect(ctx, -60, -92, 80, 22, 10); fillStroke(ctx, '#2c2826', 5);
  if (ring > 0) for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const r = 40 + i * 22; ctx.beginPath(); ctx.arc(0, -50, r + 50, sx > 0 ? -.5 : Math.PI - .5 + 0, sx > 0 ? .1 : Math.PI + .1); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,210,58,${ring * (1 - i * .25)})`; ctx.stroke(); }
  ctx.restore();
}
// the log book, open; n = how many written lines show; hl = index of a highlighted line (-1 none); doodle 0..1
function logBook(ctx, x, y, w, n, hl = -1, a = 1, doodle = 0) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
  const h = w * .66;
  ctx.fillStyle = 'rgba(40,20,10,.25)'; rrect(ctx, -w / 2 + 10, -h / 2 + 14, w, h, 14); ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 14); fillStroke(ctx, '#7a4e2b', 6);
  for (const sx of [-1, 1]) { rrect(ctx, sx > 0 ? 6 : -w / 2 + 14, -h / 2 + 12, w / 2 - 20, h - 24, 6); fillStroke(ctx, '#fbf5e4', 4); }
  line(ctx, 0, -h / 2 + 10, 0, h / 2 - 10, 5, '#5a3a20');
  const rows = 9, gap = (h - 60) / rows;
  for (let i = 0; i < Math.min(n, rows * 2); i++) {
    const page = i < rows ? -1 : 1, r = i % rows, x0 = page < 0 ? -w / 2 + 30 : 22, yy = -h / 2 + 40 + r * gap;
    if (i === hl) { ctx.fillStyle = 'rgba(255,210,58,.75)'; ctx.fillRect(x0 - 8, yy - gap * .42, w / 2 - 52, gap * .84); }
    line(ctx, x0, yy, x0 + w * .07, yy, 5, '#3a3a6a');                                   // time
    const R = rng(i * 7 + 2), len = (w / 2 - 70 - w * .09) * (.55 + R() * .45);
    line(ctx, x0 + w * .09, yy, x0 + w * .09 + len, yy, 4, '#55557a');                    // entry
  }
  if (doodle > 0) { ctx.save(); ctx.globalAlpha = a * doodle; dummy(ctx, w * .3, h * .38, 70 * doodle, .1, 0); sparks(ctx, w * .3, h * .38 - 40, 40, .35, 6); ctx.restore(); }
  ctx.restore();
}
// command post room: whitewashed stone wall, warm lamp, wall map, table edge
function postRoom(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .4);
  const g = ctx.createLinearGradient(0, -400, 0, 1100); g.addColorStop(0, '#d9cdb4'); g.addColorStop(1, '#efe4c8'); ctx.fillStyle = g; ctx.fillRect(-800, -600, 2700, 1800);
  ctx.strokeStyle = 'rgba(120,100,70,.25)'; ctx.lineWidth = 4;
  for (let y = -560; y < 1100; y += 90) for (let x = -760 + ((y / 90) % 2) * 70; x < 1900; x += 140) { ctx.beginPath(); ctx.roundRect(x, y, 132, 82, 14); ctx.stroke(); }
  // window with the night (or dawn) outside
  rrect(ctx, 700, 120, 260, 300, 16); fillStroke(ctx, o.dawn ? '#ffc98a' : '#3d6fb8', 9);
  if (!o.dawn) { circle(ctx, 880, 200, 34); ctx.fillStyle = '#fff8dc'; ctx.fill(); }
  line(ctx, 830, 120, 830, 420, 7); line(ctx, 700, 270, 960, 270, 7);
  // wall map with pins
  rrect(ctx, 80, 150, 520, 340, 8); fillStroke(ctx, '#f4ecd6', 7);
  ctx.save(); rrect(ctx, 80, 150, 520, 340, 8); ctx.clip();
  ctx.fillStyle = '#9fd0ea'; ctx.fillRect(80, 150, 520, 110);
  ctx.fillStyle = '#b9dc94'; ctx.beginPath(); ctx.moveTo(80, 260); for (let x = 80; x <= 600; x += 26) ctx.lineTo(x, 252 + 14 * Math.sin(x * .03)); ctx.lineTo(600, 490); ctx.lineTo(80, 490); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6aa3c8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(250, 262); ctx.quadraticCurveTo(230, 360, 280, 490); ctx.stroke();
  ctx.restore();
  for (const [px, py, tt] of (o.pins || [])) { const p = ramp(t, tt, .2); if (p <= 0) continue; line(ctx, px, py, px, py - 26 * p, 4); circle(ctx, px, py - 30 * p, 12 * p); fillStroke(ctx, '#e0392f', 4); }
  // lamp
  applyCam(ctx, cam, .55);
  line(ctx, 540, -400, 540, 60, 5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(540, 110, 10, 540, 110, 420); lg.addColorStop(0, 'rgba(255,220,140,.5)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = lg; ctx.fillRect(120, -310, 840, 840); ctx.restore();
  ctx.beginPath(); ctx.moveTo(490, 110); ctx.lineTo(590, 110); ctx.lineTo(560, 60); ctx.lineTo(520, 60); ctx.closePath(); fillStroke(ctx, '#3e5a46', 5); circle(ctx, 540, 116, 14); ctx.fillStyle = '#fff3b0'; ctx.fill();
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-800, 1000, 2700, 1200);       // floor
  ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let x = -800; x < 1900; x += 160) ctx.fillRect(x, 1000, 6, 1200);
}
function table(ctx, x0, x1, y) {
  rrect(ctx, x0, y, x1 - x0, 46, 10); fillStroke(ctx, '#7a4b2a', 7);
  for (const x of [x0 + 40, x1 - 40]) { rrect(ctx, x - 14, y + 46, 28, 170, 6); fillStroke(ctx, '#6a3f22', 6); }
}
function clockFace(ctx, x, y, r, hours, a = 1) {   // hours 0..12 as a float; minute hand follows
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); const k = .85 + .15 * backOut(clamp(a)); ctx.scale(k, k);
  circle(ctx, 0, 0, r + 12); fillStroke(ctx, '#5a4a3a', 8); circle(ctx, 0, 0, r); fillStroke(ctx, '#fffaf0', 6);
  for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; line(ctx, Math.sin(b) * r * .8, -Math.cos(b) * r * .8, Math.sin(b) * r * .92, -Math.cos(b) * r * .92, i % 3 ? 4 : 8); }
  const hb = hours / 12 * TAU, mb = (hours % 1) * TAU;
  line(ctx, 0, 0, Math.sin(hb) * r * .5, -Math.cos(hb) * r * .5, 12); line(ctx, 0, 0, Math.sin(mb) * r * .78, -Math.cos(mb) * r * .78, 7, '#e0392f');
  circle(ctx, 0, 0, 9); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
function bubble(ctx, x, y, w, h, tx, ty, a = 1) {   // speech bubble with a tail to (tx, ty); content drawn by the caller
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 40); ctx.moveTo(x - 30, y + h / 2 - 4); ctx.lineTo(tx, ty); ctx.lineTo(x + 30, y + h / 2 - 4);
  fillStroke(ctx, '#ffffff', 7); ctx.restore();
}
function arrowLine(ctx, pts, p, col, lw = 18) {   // polyline arrow drawn on to progress p
  if (p <= 0) return; const n = pts.length - 1, f = p * n, k = Math.min(n - 1, Math.floor(f)), u = f - k;
  const pp = pts.slice(0, k + 1).concat([[lerp(pts[k][0], pts[k + 1][0], u), lerp(pts[k][1], pts[k + 1][1], u)]]);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; path(ctx, pp, false); ctx.lineWidth = lw + 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
  const [hx, hy] = pp[pp.length - 1], [bx, by] = pp[pp.length - 2], an = Math.atan2(hy - by, hx - bx), s = lw * 2.2;
  path(ctx, [[hx + Math.cos(an) * s, hy + Math.sin(an) * s], [hx + Math.cos(an + 2.3) * s, hy + Math.sin(an + 2.3) * s], [hx + Math.cos(an - 2.3) * s, hy + Math.sin(an - 2.3) * s]]); fillStroke(ctx, col, 6);
  ctx.restore();
}


// ---- lower frame (below the caption band): a near stone wall with flowers outside, a desk front inside ----
function lowWall(ctx, cam, t, pal = 'day', camX = 0) {
  const P = PALS[pal]; applyCam(ctx, cam, 1.12);
  ctx.fillStyle = P.near; ctx.fillRect(-900, 1300, 2900, 1400);
  const off = ((camX * 1.3) % 120 + 120) % 120;
  for (let x = -760 - off; x < 1900; x += 120) { rrect(ctx, x, 1290, 26, 120, 6); fillStroke(ctx, '#8a6a44', 5); }   // fence posts
  line(ctx, -900, 1320, 2000, 1320, 9, '#8a6a44'); line(ctx, -900, 1360, 2000, 1360, 9, '#8a6a44');
  const stone = mix('#b9b2a2', P.top, pal === 'night' ? .3 : 0);
  for (let r = 0; r < 3; r++) for (let x = -800 - off + (r % 2) * 55; x < 1900; x += 110) { ctx.beginPath(); ctx.roundRect(x, 1400 + r * 58, 104, 54, 22); fillStroke(ctx, stone, 5); }
  for (let x = -800 - off; x < 1900; x += 150) { circle(ctx, x + 40, 1402, 26); ctx.fillStyle = P.hedge; ctx.fill(); }   // ivy on top
  ctx.fillStyle = P.mid; ctx.fillRect(-900, 1570, 2900, 1200);
  const R = rng(31);
  for (let i = 0; i < 30; i++) { const x = ((R() * 1900 - camX * 1.5) % 1900 + 1900) % 1900 - 400, y = 1600 + R() * 300, k = 18 + R() * 16;
    ctx.beginPath(); ctx.moveTo(x - k, y); ctx.lineTo(x - k * .4, y - k * 1.4); ctx.lineTo(x, y - k * .3); ctx.lineTo(x + k * .4, y - k * 1.6); ctx.lineTo(x + k, y); ctx.lineWidth = 6; ctx.strokeStyle = P.hedge; ctx.stroke();
    if (R() < .45) { for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; circle(ctx, x + k * 1.5 + Math.cos(a) * 8, y - k + Math.sin(a) * 8, 7); ctx.fillStyle = R() < .5 ? '#ffffff' : '#ffe14d'; ctx.fill(); } circle(ctx, x + k * 1.5, y - k, 6); ctx.fillStyle = '#f2a52a'; ctx.fill(); } }
  if (pal === 'night') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(20,40,110,.12)'; ctx.fillRect(0, 1280, W, 700); ctx.restore(); }
}
function deskFront(ctx, cam, t) {
  applyCam(ctx, cam, 1.1);
  rrect(ctx, -300, 1330, 1700, 70, 14); fillStroke(ctx, '#9a6236', 8);
  ctx.fillStyle = '#7a4b2a'; ctx.fillRect(-300, 1400, 1700, 900); line(ctx, -300, 1400, 1400, 1400, 8);
  for (const x of [160, 600]) { rrect(ctx, x, 1470, 320, 160, 12); fillStroke(ctx, '#8a5632', 6); circle(ctx, x + 160, 1550, 14); fillStroke(ctx, '#e8c04a', 4); }
  ctx.beginPath(); ctx.moveTo(130, 1338); ctx.quadraticCurveTo(130, 1236, 230, 1232); ctx.quadraticCurveTo(330, 1236, 330, 1338); ctx.closePath(); fillStroke(ctx, '#6c7663', 6);   // spare helmet, plain
  rrect(ctx, 400, 1270, 70, 70, 10); fillStroke(ctx, '#d9d3c4', 6); ctx.beginPath(); ctx.arc(478, 1302, 20, -1.3, 1.3); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();   // tin mug
  ctx.save(); ctx.translate(700, 1306); ctx.rotate(-.06); rrect(ctx, -110, -30, 220, 60, 6); fillStroke(ctx, '#fbf5e4', 5); for (let i = 0; i < 3; i++) line(ctx, -90, -14 + i * 14, 70, -14 + i * 14, 4, '#55557a'); ctx.restore();   // papers
  rrect(ctx, 860, 1290, 230, 44, 22); fillStroke(ctx, '#e9dcb8', 6); line(ctx, 900, 1292, 900, 1332, 4, '#b8a272');   // rolled map
}

// ---- cast (3 faces) ----
const FGREY = '#7b8670', FGREY_DK = '#5c6654', FGREY_LT = '#97a28a';
HATS.sidecap = (ctx, hx, hy, hr, lw) => {   // plain field-grey side cap, no badge
  const b = hy - hr * .6;
  ctx.beginPath(); ctx.moveTo(hx - hr * .95, b + .01); ctx.quadraticCurveTo(hx - hr * .7, hy - hr * 1.38, hx + hr * .1, hy - hr * 1.32); ctx.quadraticCurveTo(hx + hr * .8, hy - hr * 1.25, hx + hr * .95, b + .01); ctx.quadraticCurveTo(hx, b + .035, hx - hr * .95, b + .01); ctx.closePath(); fillStroke(ctx, FGREY, lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .9, b); ctx.quadraticCurveTo(hx, b - .025, hx + hr * .9, b); ctx.lineWidth = lw * .8; ctx.strokeStyle = FGREY_DK; ctx.stroke();
};
HATS.greycap = (ctx, hx, hy, hr, lw) => {   // officer's peaked cap in field grey, plain (no badge, no eagle)
  const top = hy - hr * .62;
  ctx.beginPath(); ctx.ellipse(hx, top - hr * .3, hr * 1.2, hr * .48, 0, 0, TAU); fillStroke(ctx, FGREY_LT, lw);
  ctx.beginPath(); ctx.roundRect(hx - hr * .92, top - hr * .24, hr * 1.84, hr * .42, .01); fillStroke(ctx, FGREY_DK, lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .2, top + hr * .16); ctx.quadraticCurveTo(hx + hr * .6, top + hr * .42, hx + hr * 1.25, top + hr * .2); ctx.lineTo(hx + hr * 1.1, top + hr * .05); ctx.closePath(); fillStroke(ctx, '#1d1a1c', lw);
};
function greyTorso(ctx, { tw, tTop, tBot, lw }) {
  ctx.fillStyle = FGREY_DK; ctx.fillRect(-.01, tTop, .02, tBot - tTop);
  ctx.fillStyle = FGREY_DK; ctx.beginPath(); ctx.moveTo(-.06, tTop); ctx.lineTo(0, tTop + .06); ctx.lineTo(.06, tTop); ctx.closePath(); ctx.fill();
  for (const sx of [-1, 1]) { rrect(ctx, sx * .06 - .03, tTop + .08, .06, .06, .008); ctx.fillStyle = FGREY_DK; ctx.fill(); }
  for (let i = 0; i < 4; i++) { circle(ctx, .022, tTop + .07 + i * .06, .007); ctx.fillStyle = '#c9c9b8'; ctx.fill(); }
  ctx.fillStyle = '#2f2a26'; ctx.fillRect(-tw, -.35, tw * 2, .035);
}
const SIGNALLER = { cols: [FGREY, FGREY], belt: false, hat: 'sidecap', outfit: greyTorso };
const MEYER = { cols: [FGREY_LT, FGREY_LT], belt: false, hat: 'greycap', outfit: greyTorso };
const YANK = Object.assign({}, SOLDIER, { prop: null });
// faceless marching soldier: grey silhouette with a plain helmet dome
function marcher(ctx, x, y, s, t, ph = 0, still = false) {
  const lt = t + ph;
  drawStick(ctx, { x, y, s, sil: '#4f5b4c', legs: still ? undefined : walkLegs(lt, 8, .45), arms: still ? undefined : walkArms(lt, 8, .35), bob: still ? 0 : Math.abs(Math.sin(lt * 8)) * -.006, shadow: false });
  const hx = x, hy = y - .765 * s, hr = .19 * s + Math.abs(Math.sin(lt * 8)) * 0;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.25, hy - hr * .1); ctx.quadraticCurveTo(hx - hr * 1.15, hy - hr * 1.45, hx, hy - hr * 1.4); ctx.quadraticCurveTo(hx + hr * 1.15, hy - hr * 1.45, hx + hr * 1.25, hy - hr * .1); ctx.closePath(); fillStroke(ctx, '#66705f', Math.max(2, s * .012));
}
// faceless real paratrooper under a canopy (silhouette)
function realPara(ctx, x, y, s, t, ph = 0, sil = '#1d2b4a') {
  const sw = Math.sin(t * 1.4 + ph) * .12;
  chute(ctx, x, y - .6 * s, s / 300, sw, '#d9dccf');
  drawStick(ctx, { x: x - Math.sin(sw) * s * .2, y: y + .2 * s, s, sil, arms: { L: [2.6, .3], R: [2.6, .3] }, legs: { L: [.15, -.2], R: [.05, -.1] }, shadow: false });
}

// ---- shots ----
// 1 (L01) moonlit Normandy: a parachute swings down; under it a sacking dummy; two bombers cross the moon; it lands on "sacking"
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const d = S[1] - S[0], tl = wt(1, 15), dr = drift(t, 3);
  const cam = zoomAt(540, 820, 1.18 - .12 * ease(clamp(lt / d)), dr[0], dr[1] + lerp(-120, 60, ease(clamp(lt / d))));
  landBG(ctx, cam, t, 'night', 1020, { moon: [760, 280] });
  applyCam(ctx, cam, .2);
  for (const [k, y] of [[0, 300], [1, 380]]) { const p = clamp((t + .4 - k * .7) / 4.2); bomber(ctx, lerp(-200, 1300, p), y, .9 - k * .25, .95); }
  applyCam(ctx, cam, .7);
  for (const [x0, ph, sc] of [[220, 1, .55], [860, 2.4, .5]]) { const y = lerp(260, 820, clamp(lt / (d + 2))) ; chute(ctx, x0, y, sc * .9, Math.sin(t * 1.3 + ph) * .1); dummy(ctx, x0, y + 120 * sc, 120 * sc, Math.sin(t * 1.3 + ph) * .1); }
  applyCam(ctx, cam, 1);
  const land = tl, fall = clamp(t / land), y = lerp(500, 1220, easeIn(fall) * .3 + fall * .7), sw = fall < 1 ? Math.sin(t * 1.6) * .14 : 0;
  if (t < land + .05) chute(ctx, 540 - Math.sin(sw) * 120, y - 270, 1.25, sw);
  else chuteOnGround(ctx, 690, 1240, 1.2);
  dummy(ctx, 540 - (t < land ? Math.sin(sw) * 40 : 0), y, 270, t < land ? sw * .6 : -.08);
  if (t > land) puff(ctx, 540, 1235, 90 * (1 + (t - land)), t, '#e3ead0', 4, clamp(1 - (t - land) / .6));
  lowWall(ctx, cam, t, 'night', 0);
  label(ctx, 'Normandy, June 1944', 110, 400, ramp(t, wt(1, 6), .3) * (1 - ramp(t, S[1] - .25, .2)));
} });
// 2 (L02) close on two dummies in the grass at night; on "popped" one crackles with yellow pops, again on "gunfire"
SHOTS.push({ start: S[1], end: S[2], tr: 'cut', draw(ctx, lt, t) {
  const d = S[2] - S[1], dr = drift(t, 2), cam = zoomAt(560, 900, 1.05 + .12 * ease(clamp(lt / d)), dr[0] - 40 * lt, dr[1]);
  landBG(ctx, cam, t, 'night', 760, { moon: [880, 230] });
  applyCam(ctx, cam, 1);
  grassTufts(ctx, 0, 980, 1060, 1, 3, 18);
  chuteOnGround(ctx, 300, 1010, .8); dummy(ctx, 250, 1000, 200, -1.35, 0);
  chuteOnGround(ctx, 780, 1030, 1); 
  const p1 = wt(2, 4), p2 = wt(2, 6), jolt = (Math.max(0, 1 - Math.abs(t - p1) * 6) + Math.max(0, 1 - Math.abs(t - p2) * 6)) * .06;
  dummy(ctx, 640, 1010, 300, -1.45 + jolt, 0);
  sparks(ctx, 600, 860, 90, clamp((t - p1) / .45), 2); sparks(ctx, 700, 830, 80, clamp((t - p1 - .18) / .45), 3);
  sparks(ctx, 560, 900, 110, clamp((t - p2) / .5), 4); sparks(ctx, 690, 880, 90, clamp((t - p2 - .15) / .5), 5); sparks(ctx, 620, 800, 70, clamp((t - p2 - .3) / .5), 6);
  lowWall(ctx, cam, t, 'night', 0); nightTint(ctx, .08);
} });
// 3 (L03) a small charge pops; the dummy is blown apart on "destroyed"; smoke clears to an empty parachute on "empty"
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const d = S[3] - S[2], dr = drift(t, 2), cam = zoomAt(540, 940, 1.22 - .14 * ease(clamp(lt / d)), dr[0], dr[1]);
  landBG(ctx, cam, t, 'night', 720, { moon: [300, 250] });
  applyCam(ctx, cam, 1);
  grassTufts(ctx, 0, 960, 1050, 1, 5, 16);
  const tc = wt(3, 2), tb = wt(3, 4), te = wt(3, 12), burn = clamp((t - tb) / .35);
  chuteOnGround(ctx, 560, 1040, 1.25);
  dummy(ctx, 480, 1030, 300, -1.5, burn);
  if (t > tc && t < tc + .5) burst(ctx, 470, 990, 70 * (1 + (t - tc) * 3), 9, '#ffb03a', 8);
  if (t > tb && t < tb + .45) { burst(ctx, 470, 990, 120 * (1 + (t - tb) * 2), 12, '#ffd23a', 11); burst(ctx, 470, 990, 60 * (1 + (t - tb) * 2), 9, '#fff6c4', 12); }
  puff(ctx, 470, 960 - (t - tb) * 70, 110 + (t - tb) * 50, t, '#cfd3da', 6, ramp(t, tb, .15) * (1 - ramp(t, te - .2, .5)));
  // on "empty": the canopy flutters once; a soft pale ring marks it
  const pe = clamp((t - te) / .8);
  if (pe > 0 && pe < 1) { ctx.save(); ctx.globalAlpha = 1 - pe; ellipse(ctx, 560, 1010, 240 + 80 * pe, 70 + 24 * pe); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  lowWall(ctx, cam, t, 'night', 0); nightTint(ctx, .06);
} });
// 4 (L04) wide sky: real paratroopers (faceless silhouettes) drifting down in the same darkness; the camera rises with them
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 2), cam = zoomAt(540, 860, 1.02 + .1 * ease(clamp(lt / d)), dr[0], dr[1] - 50 * ease(clamp(lt / d)));
  landBG(ctx, cam, t, 'night', 1180, { moon: [540, 330] });
  applyCam(ctx, cam, .5);
  for (let i = 0; i < 9; i++) { const R = rng(i + 20), x = 80 + R() * 920, y0 = 200 + R() * 500; realPara(ctx, x, y0 + lt * 40, 70 + R() * 30, t, i); }
  applyCam(ctx, cam, 1);
  const pa = ramp(t, wt(4, 0), .3);
  for (const [x, y, s, ph] of [[300, 640 + lt * 55, 210, 0], [790, 520 + lt * 50, 190, 2]]) { ctx.save(); ctx.globalAlpha = pa; realPara(ctx, x, y, s, t, ph, '#22325a'); ctx.restore(); }
  for (let k = 0; k < 3; k++) { const p = clamp((t - wt(4, 6) - k * .4) / 2.5); bomber(ctx, lerp(1300, -300, p), 360 + k * 70, .55, .9); }
  lowWall(ctx, cam, t, 'night', 0);
} });
bed('wind_soft', S[0], S[4], .14);

// 5 (L05) the command post: the signaller at the ringing field telephone, writing in the log as reports pour in
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], dr = drift(t, 2), cam = zoomAt(540, 760, 1.04 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  postRoom(ctx, cam, t, { pins: [[230, 330, wt(5, 9)], [330, 300, wt(5, 10)], [470, 360, wt(5, 11)]] });
  table(ctx, 140, 980, 880);
  const ring = (t > wt(5, 5) - .1 && t < wt(5, 5) + .8) || (t > wt(5, 9) && t < wt(5, 9) + .7) ? 1 : 0;
  fieldPhone(ctx, 300, 880, 1, ring, t);
  logBook(ctx, 720, 840, 330, Math.floor(2 + ramp(t, wt(5, 6), 1.8) * 6), -1);
  const write = t > wt(5, 6), wr = Math.sin(t * 14) * .03;
  drawStick(ctx, C(SIGNALLER, { x: 540, y: 1000, s: 470, lean: .05,
    arms: { L: { ik: [-.2, -.74] }, R: write ? { ik: [.36 + wr, -.34] } : [.3, -.1] },
    face: { eyes: 'normal', look: write ? [.6, .5] : [-.6, .3], mouth: 'flat', browUp: ring ? 1 : 0, blink: (lt > 1.5 && lt < 1.6) ? 1 : 0 } }));
  // handset held to the ear by the left hand
  rrect(ctx, 540 - .23 * 470, 1000 - .86 * 470, 30, 84, 14); fillStroke(ctx, '#2c2826', 5); line(ctx, 540 - .19 * 470, 1000 - .7 * 470, 300, 840, 4, '#2c2826');   // handset at the ear, cord to the phone
  deskFront(ctx, cam, t);
} });
// 6 (L06) close on the log and the wall map: a new line and a new red pin on every word
SHOTS.push({ start: S[5], end: S[6], tr: 'cut', draw(ctx, lt, t) {
  const d = S[6] - S[5], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(lerp(400, 560, e), 520, 1.55 - .2 * e, dr[0], dr[1]);
  const pins = [[150, 320, wt(6, 0)], [420, 300, wt(6, 1)], [260, 410, wt(6, 2)], [520, 400, wt(6, 3)], [180, 450, wt(6, 4)], [360, 340, wt(6, 5)], [560, 330, wt(6, 6)]];
  postRoom(ctx, cam, t, { pins: [[230, 330, -9], [330, 300, -9], [470, 360, -9]].concat(pins) });
  applyCam(ctx, cam, 1);
  rrect(ctx, -800, 600, 2700, 1600, 0); fillStroke(ctx, '#9a6236', 8); ctx.fillStyle = 'rgba(0,0,0,.08)'; for (let x = -800; x < 1900; x += 120) ctx.fillRect(x, 604, 5, 1600);
  rrect(ctx, 200, 900, 90, 90, 12); fillStroke(ctx, '#d9d3c4', 6);
  const n = 8 + [0, 1, 2, 3, 4, 5, 6].filter(i => t > wt(6, i)).length;
  logBook(ctx, 560, 690, 520, n, n - 1);
} });
// 7 (L07) Colonel Meyer takes the order at the map; a red arrow runs to the town on "Carentan"
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(540, 700, 1.02 + .1 * e, dr[0] + 30 * e, dr[1]);
  postRoom(ctx, cam, t, { pins: [[230, 330, -9], [330, 300, -9], [470, 360, -9], [150, 320, -9], [420, 300, -9], [260, 410, -9], [520, 400, -9]] });
  applyCam(ctx, cam, .4);
  arrowLine(ctx, [[520, 300], [420, 330], [300, 380], [250, 420]], ramp(t, wt(7, 7), (wt(7, 12) - wt(7, 7)) + .1), '#e0392f', 12);
  if (t > wt(7, 12)) { circle(ctx, 250, 420, 22 * ramp(t, wt(7, 12), .2)); fillStroke(ctx, '#ffd23a', 5); }
  applyCam(ctx, cam, 1);
  table(ctx, 560, 1100, 900);
  fieldPhone(ctx, 900, 900, .8, 0, t);
  const take = ramp(t, wt(7, 6), .3), walk = lt < .9, mx = lerp(1180, 700, easeOut(clamp(lt / .9)));
  drawStick(ctx, C(MEYER, { x: mx, y: 1010, s: 500, flip: -1, legs: walk ? walkLegs(lt) : undefined,
    arms: { L: walk ? walkArms(lt).L : [.3, -.1], R: walk ? walkArms(lt).R : take > 0 ? [lerp(.3, 1.7, take), -.2] : [.3, -.1] },
    face: { eyes: 'normal', look: take > 0 ? [.9, -.5] : [.8, 0], mouth: 'flat', browAng: take > 0 ? .2 : 0 } }));
  // the order slip in Meyer's hand
  if (take > 0) { ctx.save(); ctx.translate(mx - .3 * 500 * take, 1010 - .62 * 500); ctx.rotate(-.2); rrect(ctx, -40, -30, 80, 60, 6); fillStroke(ctx, '#fbf5e4', 5); for (let i = 0; i < 3; i++) line(ctx, -26, -12 + i * 14, 24, -12 + i * 14, 4, '#55557a'); ctx.restore(); }
  drawStick(ctx, C(SIGNALLER, { x: 280, y: 1010, s: 440, face: { eyes: 'normal', look: [.8, -.1], mouth: 'flat' }, arms: { L: [.3, -.1], R: [1.2, -.6] } }));
  label(ctx, 'Reserve regiment', 110, 400, ramp(t, wt(7, 4), .25) * (1 - ramp(t, wt(7, 12) - .3, .2)));
  label(ctx, 'Carentan', 110, 400, ramp(t, wt(7, 12), .25));
  deskFront(ctx, cam, t);
} });
// 8 (L08) the march: a long column on a hedgerow lane in the blue before dawn, Meyer walking at its head; a clock spins on "hours"
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const d = S[8] - S[7], camX = 120 * lt, dr = drift(t, 2), cam = zoomAt(540, 860, 1.04, dr[0], dr[1]);
  landBG(ctx, { x: cam.x + camX * .3, y: cam.y, z: cam.z }, t, 'night', 720, { moon: [300, 230] });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c9b48a'; ctx.fillRect(-500, 960, 2100, 70); line(ctx, -500, 960, 1600, 960, 5); line(ctx, -500, 1030, 1600, 1030, 5);   // lane
  for (let c = 0; c < 9; c++) { const x = ((c * 120 - camX * .2 + 60) % 1200 + 1200) % 1200 - 120; marcher(ctx, x, 1000, 230, t, c * .4); }
  drawStick(ctx, C(MEYER, { x: 880, y: 1010, s: 330, legs: walkLegs(t, 8, .45), arms: walkArms(t, 8, .35), face: { eyes: 'normal', look: [.8, 0], mouth: 'flat' } }));
  for (let x = -500; x < 1700; x += 64) { const xx = ((x - camX * 1.4) % 2200 + 2200) % 2200 - 500; circle(ctx, xx, 1060, 40); ctx.fillStyle = PALS.night.hedge; ctx.fill(); }
  lowWall(ctx, cam, t, 'night', camX); nightTint(ctx, .05);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const th = wt(8, 7); clockFace(ctx, 860, 400, 120, 4.3 + 3.5 * ease(clamp((t - th + .2) / 1.4)), ramp(t, th - .6, .3));
} });
// 9 (L09) dawn on the lane: on "stop" Meyer throws up a hand and the column halts; dust settles
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const d = S[9] - S[8], ts = wt(9, 10), stop = t > ts, dr = drift(t, 2), cam = zoomAt(600, 820, 1.08 + .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  landBG(ctx, cam, t, 'dawn', 700);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d8c294'; ctx.fillRect(-500, 960, 2100, 70); line(ctx, -500, 960, 1600, 960, 5); line(ctx, -500, 1030, 1600, 1030, 5);
  const tt = stop ? ts : t;
  for (let c = 0; c < 6; c++) marcher(ctx, 110 + c * 110 + (stop ? 0 : 0), 1000, 230, tt, c * .4, stop);
  drawStick(ctx, C(MEYER, { x: 820, y: 1010, s: 360, flip: stop ? -1 : 1, legs: stop ? undefined : walkLegs(t, 8, .45),
    arms: stop ? { L: [.3, -.1], R: [2.6, .1] } : walkArms(t, 8, .35), face: { eyes: stop ? 'wide' : 'normal', look: [.6, 0], mouth: stop ? 'o' : 'flat', browUp: stop ? 1 : 0 } }));
  if (stop) for (let c = 0; c < 6; c++) puff(ctx, 110 + c * 110, 1010, 30 + (t - ts) * 30, t, '#e8dcc0', c + 2, clamp(1 - (t - ts) / .8));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  clockFace(ctx, 230, 400, 110, 5.83, ramp(t, wt(9, 2) - .1, .3));
  if (stop) { ctx.save(); ctx.translate(820, 420); const k = backOut(clamp((t - ts) / .3)); ctx.scale(k, k); rrect(ctx, -150, -60, 300, 120, 30); fillStroke(ctx, '#e0392f', 8); text(ctx, 'HALT', 0, 4, 72, '#fff', INK, 0); ctx.restore(); }
  lowWall(ctx, cam, t, 'dawn', 0);
} });
// 10 (L10) map from above: part of the column (a blue arrow) swings round toward the beaches on the coast
function coastMap(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#78c3e8'; ctx.fillRect(-800, -800, 2700, 1300);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 14; i++) { const x = ((i * 190 + t * 20) % 1900) - 400, y = 120 + (i % 4) * 90; ctx.fillRect(x, y, 70, 6); }
  ctx.fillStyle = '#f2dfa6'; ctx.beginPath(); ctx.moveTo(-800, 520); for (let x = -800; x <= 1900; x += 40) ctx.lineTo(x, 490 + 20 * Math.sin(x * .01)); ctx.lineTo(1900, 600); ctx.lineTo(-800, 600); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fd27a'; ctx.beginPath(); ctx.moveTo(-800, 570); for (let x = -800; x <= 1900; x += 40) ctx.lineTo(x, 540 + 20 * Math.sin(x * .01)); ctx.lineTo(1900, 2600); ctx.lineTo(-800, 2600); ctx.closePath(); fillStroke(ctx, null, 0); ctx.fill();
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { ctx.strokeStyle = 'rgba(50,110,50,.45)'; ctx.lineWidth = 8; ctx.strokeRect(-300 + i * 220 + (j % 2) * 60, 620 + j * 200, 200, 180); }
  for (const [x, y, r, s] of [[150, 900, 40, 1], [820, 760, 46, 2], [420, 1400, 50, 3], [900, 1500, 44, 4], [100, 1550, 40, 5]]) treeTop(ctx, x, y, r, s, 1);
  // small boats at the beach (landing craft shapes, no markings)
  for (let i = 0; i < 6; i++) { const x = 340 + i * 120, y = 420 - (i % 2) * 40 + (o.boats ? 0 : 0); rrect(ctx, x, y, 70, 30, 8); fillStroke(ctx, '#8d97a3', 5); }
}
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const d = S[10] - S[9], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(540, 900, 1.1 - .08 * e, dr[0], dr[1]);
  coastMap(ctx, cam, t);
  applyCam(ctx, cam, 1);
  arrowLine(ctx, [[180, 1500], [430, 1430], [620, 1300]], 1, '#9aa39a', 22);   // the march so far (grey)
  const tp = wt(10, 5);
  arrowLine(ctx, [[620, 1300], [760, 1160], [720, 900], [640, 640]], ramp(t, tp, wt(10, 11) - tp + .2), '#2f63c9', 22);
  for (let c = 0; c < 4; c++) { circle(ctx, 620 - c * 34, 1300 + c * 22, 18); fillStroke(ctx, '#66705f', 5); }
  if (t > wt(10, 11)) { const p = ramp(t, wt(10, 11), .3); ctx.save(); ctx.globalAlpha = p; ellipse(ctx, 640, 470, 260 * p, 60 * p); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  label(ctx, 'the beaches', 640, 300, ramp(t, wt(10, 11), .25));
} });
// 11 (L11) the beach from the dunes: boats on the shore, small faceless British soldiers pushing inland; arrows on "inland"
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const d = S[11] - S[10], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(540, 820, 1.06 + .12 * e, dr[0] + 40 * e, dr[1]);
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#d8f0fb', -500, 640); applyCam(ctx, cam, .1); drawSun(ctx, 860, 260, 70, t, .8);
  applyCam(ctx, cam, .15); drawCloud(ctx, 220 + t * 5, 300, 90, 2); drawCloud(ctx, 760 + t * 4, 220, 70, 7);
  applyCam(ctx, cam, .4); drawSea(ctx, 600, t);
  for (const [x, s] of [[200, .5], [860, .6]]) warship(ctx, x, 610, s, 0);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#f2dfa6'; ctx.fillRect(-500, 760, 2100, 260); line(ctx, -500, 760, 1600, 760, 5);
  for (let i = 0; i < 4; i++) { const x = 100 + i * 260; rrect(ctx, x, 720, 170, 56, 10); fillStroke(ctx, '#8d97a3', 6); rrect(ctx, x + 10, 700, 60, 26, 6); fillStroke(ctx, '#7a8592', 5); }
  const go = clamp(lt / d);
  for (let i = 0; i < 8; i++) { const x = 100 + i * 120, y = 900 - go * 90 + (i % 2) * 40; drawStick(ctx, { x, y, s: 120, sil: '#4a5a32', legs: walkLegs(t + i, 9, .5), arms: walkArms(t + i, 9, .4), shadow: false }); const hr = .19 * 120, hy = y - .765 * 120; ctx.beginPath(); ctx.ellipse(x, hy - hr * .55, hr * 1.5, hr * .45, 0, 0, TAU); fillStroke(ctx, '#56663a', 3); }
  ctx.fillStyle = '#e6d08e'; ctx.fillRect(-500, 1000, 2100, 1100);   // dunes in front
  for (let x = -500; x < 1700; x += 70) { ctx.beginPath(); ctx.moveTo(x, 1004); ctx.lineTo(x + 14, 960); ctx.lineTo(x + 26, 1004); ctx.lineWidth = 5; ctx.strokeStyle = '#7da04a'; ctx.stroke(); }
  for (let k = 0; k < 3; k++) arrowLine(ctx, [[260 + k * 260, 760], [280 + k * 260, 560 + 0 * k]], ramp(t, wt(11, 13) + k * .12, .4), '#ffd23a', 16);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(230,208,142,1)'; ctx.restore();
  foreground(ctx, 0, 1290, 1, 15);
} });
bed('sea_waves_gulls', S[10], S[11], .15);

// 12 (L12) the signaller sends a radio message (a clock at 11); waves fly out; Meyer, by a roadside, gets it
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const d = S[12] - S[11], dr = drift(t, 2), tm = (S[11] + S[12]) / 2, split = t > wt(12, 7);
  const cam = zoomAt(540, 760, 1.04 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  if (!split) {
    postRoom(ctx, cam, t, { dawn: true });
    table(ctx, 140, 980, 880);
    rrect(ctx, 600, 760, 260, 120, 12); fillStroke(ctx, '#5a6650', 7); for (let i = 0; i < 3; i++) { circle(ctx, 650 + i * 50, 820, 16); fillStroke(ctx, '#2c2826', 4); }
    line(ctx, 830, 760, 880, 560, 6);
    for (let i = 0; i < 3; i++) { const p = ((t - wt(12, 4)) * 1.4 - i * .3); if (p > 0 && p < 1) { ctx.save(); ctx.globalAlpha = 1 - p; ctx.beginPath(); ctx.arc(880, 560, 30 + p * 200, -1.2, .2); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); } }
    drawStick(ctx, C(SIGNALLER, { x: 420, y: 1000, s: 470, lean: .05, arms: { L: [.3, -.1], R: { ik: [.42, -.42] } }, face: { eyes: 'normal', look: [.7, .2], mouth: 'flat' } }));
    deskFront(ctx, cam, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0); clockFace(ctx, 860, 1380, 120, 11, ramp(t, wt(12, 1) - .1, .3));
  } else {
    const c2 = zoomAt(540, 820, 1.12 + .06 * (t - wt(12, 7)), dr[0], dr[1]);
    landBG(ctx, c2, t, 'day', 700);
    applyCam(ctx, c2, 1);
    ctx.fillStyle = '#d8c294'; ctx.fillRect(-500, 990, 2100, 60);
    for (let c = 0; c < 5; c++) marcher(ctx, 120 + c * 100, 1010, 210, 0, c, true);
    drawStick(ctx, C(MEYER, { x: 740, y: 1020, s: 430, flip: -1, arms: { L: [.3, -.1], R: { ik: [.3, -.62] } }, face: { eyes: 'normal', look: [.7, -.3], mouth: 'frown', browAng: .25 } }));
    rrect(ctx, 740 - .34 * 430, 1020 - .74 * 430, 34, 90, 14); fillStroke(ctx, '#2c2826', 5);
    lowWall(ctx, c2, t, 'day', 0);
    bubble(ctx, 470, 420, 260, 190, 640, 620, ramp(t, wt(12, 9), .2));
    if (t > wt(12, 9)) { ctx.save(); ctx.globalAlpha = ramp(t, wt(12, 9), .2); text(ctx, '?', 470, 420, 140, '#e0392f', INK, 10); ctx.restore(); }
  }
} });
// 13 (L13) the road: a warship fires from the horizon, a burst on the road ahead; the column turns off; grey fighters swoop on "planes"
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const d = S[13] - S[12], dr = drift(t, 4), e = ease(clamp(lt / d)), cam = zoomAt(540, 820, 1.02 + .1 * e, dr[0], dr[1]);
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#c9ecfb', -500, 640); applyCam(ctx, cam, .1); drawSun(ctx, 860, 260, 70, t, .8);
  applyCam(ctx, cam, .2); drawCloud(ctx, 200 + t * 5, 330, 90, 3); drawCloud(ctx, 760, 200, 60, 4);
  applyCam(ctx, cam, .35); drawSea(ctx, 560, t, 900);
  const tg = wt(13, 1); warship(ctx, 760, 572, .55, clamp(1 - Math.abs(t - tg) * 4));
  applyCam(ctx, cam, .6); ctx.fillStyle = PALS.day.mid; ctx.fillRect(-900, 620, 2900, 200); for (let x = -900; x < 2000; x += 46) { circle(ctx, x, 628, 24); ctx.fillStyle = PALS.day.hedge; ctx.fill(); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = PALS.day.near; ctx.fillRect(-900, 800, 2900, 1800);
  ctx.fillStyle = '#d8c294'; ctx.beginPath(); ctx.moveTo(-400, 990); ctx.lineTo(1600, 990); ctx.lineTo(1600, 1050); ctx.lineTo(-400, 1050); ctx.fill();   // main road
  const td = wt(13, 4), turn = ramp(t, td, .6);
  ctx.beginPath(); ctx.moveTo(380, 1050); ctx.quadraticCurveTo(300, 1180, 120, 1500); ctx.lineTo(260, 1500); ctx.quadraticCurveTo(420, 1180, 470, 1050); ctx.closePath(); ctx.fillStyle = '#d8c294'; ctx.fill();   // the detour lane, south
  const hit = clamp((t - tg - .35) / .7); if (hit > 0 && hit < 1) { burst(ctx, 820, 990, 90 * (.6 + hit), 11, '#ffb03a', 3); puff(ctx, 820, 950, 90 + hit * 60, t, '#d9d6cc', 4, 1 - hit); }
  if (hit >= 1) puff(ctx, 820, 950, 150, t, '#d9d6cc', 4, clamp(1 - (t - tg - 1.05) / .8));
  const tp = wt(13, 6), dive = t > wt(13, 8);
  for (let c = 0; c < 5; c++) {
    const along = c * 90, onDetour = turn * clamp(1 - c * .15);
    const x = lerp(560 - along, 420 - along * .3, onDetour), y = lerp(1010, 1010 + along * .6 + 40 * onDetour, onDetour);
    marcher(ctx, x, y, 200, t, c * .4, dive);
  }
  for (let k = 0; k < 2; k++) { const p = clamp((t - tp - k * .25) / 1.6); if (p > 0 && p < 1) fighter(ctx, lerp(1300, -300, p), lerp(260, 760, Math.sin(p * Math.PI) * .9) + k * 90, .9, lerp(-.2, .25, p)); }
  lowWall(ctx, cam, t, 'day', 0);
} });
tension(S[12], S[15]);

// 14 (L14) Meyer by the road looks at his watch and waves the attack back; the sun slides into the afternoon; on "late" his face falls
SHOTS.push({ start: S[13], end: S[14], tr: 'cut', draw(ctx, lt, t) {
  const d = S[14] - S[13], e = ease(clamp(lt / d)), dr = drift(t, 2), cam = zoomAt(540, 800, 1.1 + .1 * e, dr[0], dr[1]);
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', mix('#c9ecfb', '#ffd9a0', e), -500, 700);
  const sp = ease(clamp((t - wt(14, 1)) / (wt(14, 7) - wt(14, 1) + .6)));
  applyCam(ctx, cam, .1); drawSun(ctx, lerp(300, 880, sp), 260 - Math.sin(sp * Math.PI) * 60, 70, t, .9);
  landBG(ctx, cam, t, 'day', 700);
  applyCam(ctx, cam, .1); drawSun(ctx, lerp(300, 880, sp), 260 - Math.sin(sp * Math.PI) * 60, 70, t, .9);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d8c294'; ctx.fillRect(-500, 1000, 2100, 50);
  const late = t > wt(14, 14);
  drawStick(ctx, C(MEYER, { x: 560, y: 1020, s: 470, arms: { L: { ik: [-.06, -.52] }, R: [.3, -.1] }, headTilt: .12,
    face: { eyes: late ? 'half' : 'normal', look: [-.3, .7], mouth: late ? 'frown' : 'flat', browAng: late ? -.3 : 0 } }));
  lowWall(ctx, cam, t, 'day', 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  clockFace(ctx, 880, 1520, 110, 11 + 3.2 * ease(clamp((t - wt(14, 1)) / (wt(14, 14) - wt(14, 1)))), ramp(t, S[13] + .1, .3));
} });
// 15 (L15) British tanks (plain, no markings) roll over the hedge; they push on across the field
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const d = S[15] - S[14], e = ease(clamp(lt / d)), dr = drift(t, 2), cam = zoomAt(540, 840, 1.0 + .14 * e, dr[0], dr[1]);
  landBG(ctx, cam, t, 'day', 680);
  applyCam(ctx, cam, 1);
  const tt = wt(15, 1);
  for (const [x0, y, s, k] of [[1300, 930, .9, 0], [1500, 860, .65, 1]]) { const p = clamp((t - tt + .4 - k * .3) / 2.4); tank(ctx, lerp(x0, x0 - 900, p), y, s, t, -1); }
  for (let x = -500; x < 1700; x += 60) { circle(ctx, x, 990, 34); ctx.fillStyle = PALS.day.hedge; ctx.fill(); }
  grassTufts(ctx, 0, 1280, 1340, 1, 19, 14);
  lowWall(ctx, cam, t, 'day', 0);
} });
// 16 (L16) the same field, quiet afterwards: tank tracks in the grass and Meyer's peaked cap lying by the hedge (no body, no wound)
SHOTS.push({ start: S[15], end: S[16], tr: 'cut', draw(ctx, lt, t) {
  const d = S[16] - S[15], e = ease(clamp(lt / d)), dr = drift(t, 2), cam = zoomAt(540, 900, 1.1 + .15 * e, dr[0], dr[1]);
  landBG(ctx, cam, t, 'day', 680);
  applyCam(ctx, cam, 1);
  for (let x = -500; x < 1700; x += 60) { circle(ctx, x, 990, 34); ctx.fillStyle = PALS.day.hedge; ctx.fill(); }
  for (const y of [1080, 1150]) for (let x = -300; x < 1500; x += 46) { rrect(ctx, x, y, 30, 16, 4); ctx.fillStyle = 'rgba(80,70,40,.35)'; ctx.fill(); }   // tank tracks
  ctx.save(); ctx.translate(560, 1010); ctx.rotate(-.18); HATS.greycap(ctx, 0, 0, 110, 7); ctx.restore();
  lowWall(ctx, cam, t, 'day', 0);
} });
// 17 (L17) back in the command post: the log book; the prisoner (the American, wrists tied, plain olive) sits by the table;
// the 04:35 line glows on "recorded"; a bubble on "prisoner's" shows a sack dummy that pops on "exploding"
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const d = S[17] - S[16], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(540, 760, 1.05 + .1 * e, dr[0], dr[1]);
  postRoom(ctx, cam, t, {});
  table(ctx, 120, 760, 900);
  logBook(ctx, 440, 860, 420, 16, t > wt(17, 7) ? 12 : -1, 1, ramp(t, wt(17, 12), .3));
  drawStick(ctx, C(YANK, { x: 860, y: 1010, s: 430, flip: -1, arms: { L: { ik: [.05, -.38] }, R: { ik: [-.05, -.38] } }, face: { eyes: 'normal', look: [.8, 0], mouth: 'flat' } }));
  line(ctx, 860 - 25, 1010 - .4 * 430, 860 + 25, 1010 - .4 * 430, 7, '#a07a48');     // rope round the wrists
  const ba = ramp(t, wt(17, 9), .25);
  applyCam(ctx, cam, 1);
  bubble(ctx, 650, 330, 330, 260, 790, 560, ba);
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; dummy(ctx, 650, 420, 160, 0, 0); ctx.restore(); sparks(ctx, 650, 330, 100, clamp((t - wt(17, 12)) / .6), 9); }
  deskFront(ctx, cam, t);
  label(ctx, '04:20 march begins', 110, 1520, ramp(t, wt(17, 1), .25));
  label(ctx, '04:35 prisoner\u2019s claim', 110, 1630, ramp(t, wt(17, 7), .25));
} });
// 18 (L18-L19) a dawn field near Carentan: a real paratrooper (faceless) lands on the left; on "sacks" the empty sack-dummy
// parachute lies on the right; a big question mark pops between them on "disagree"; last image: both parachutes in the field
SHOTS.push({ start: S[17], end: S[18], tr: 'whip', draw(ctx, lt, t) {
  const d = S[18] - S[17], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(540, 900, 1.2 - .16 * e, dr[0], dr[1]);
  landBG(ctx, cam, t, 'dawn', 740);
  applyCam(ctx, cam, 1);
  grassTufts(ctx, 0, 980, 1050, 1, 23, 16);
  const tl = wt(18, 3), fall = clamp((t - S[17]) / (tl - S[17] + .01));
  if (t < tl) realPara(ctx, 300, lerp(500, 1000, fall), 260, t, 1, '#3a4a5a');
  else { chuteOnGround(ctx, 330, 1030, 1, '#d9dccf'); drawStick(ctx, { x: 230, y: 1010, s: 260, sil: '#3a4a5a', arms: { L: [.4, -.2], R: [.4, -.2] }, shadow: false }); }
  const sa = ramp(t, wt(19, 9), .3);
  chuteOnGround(ctx, 800, 1040, 1.1);
  if (sa > 0) { ctx.save(); ctx.globalAlpha = sa; ellipse(ctx, 800, 1010, 230, 70); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  const qa = ramp(t, wt(19, 2), .3);
  if (qa > 0) { ctx.save(); ctx.translate(560, 700); const k = backOut(qa); ctx.scale(k, k); text(ctx, '?', 0, 0, 260, '#ffd23a', INK, 16); ctx.restore(); }
  lowWall(ctx, cam, t, 'dawn', 0);
  label(ctx, 'Carentan', 110, 400, ramp(t, wt(18, 5), .25));
} });
bed('farm_birds', S[17], S[18], .12);

// ---- sound effects (10; whips add their own whoosh) ----
sfx('soft_thud', wt(1, 15), .35);          // the dummy lands on "sacking"
sfx('rifle_pop_muffled', wt(2, 4), .35);   // "popped"
sfx('POP', wt(3, 4), .35);                 // "destroyed"
sfx('radio_blip_reply', wt(5, 5), .3);     // the telephone rings
sfx('map_blip', wt(7, 12), .3);            // "Carentan"
sfx('stamp_thump', wt(9, 10), .35);        // "stop"
sfx('radio_blip_send', wt(12, 4), .3);     // "radioed"
sfx('soft_thud', wt(13, 1), .35);          // "guns"
sfx('whoosh_fast', wt(13, 6), .3);         // fighter planes
sfx('POP', wt(17, 12), .3);                // "exploding"
