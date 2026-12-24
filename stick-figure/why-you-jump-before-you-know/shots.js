// ---------- Why you jump before you know what you heard (StickFolkFacts, everyday) ----------
// One shot per script line; every cut lands on the frame of the line's first word, every action on a word (wt).
const END = VOICE_END;
const S = [0, ...Array.from({ length: 16 }, (_, i) => cutAt(wt(i + 2, 0))), END];
const SHOTS = [];

// ---- cast: the viewer (blue striped shirt, green cap) and one scientist (white coat, goggles) ----
HATS.cap = (ctx, hx, hy, hr, lw, o) => cap(ctx, hx, hy, hr, o.capCol || '#3fa35b', lw);
HATS.goggles = (ctx, hx, hy, hr, lw) => {  // lab goggles pushed up on the forehead
  const y = hy - hr * .62;
  ctx.beginPath(); ctx.moveTo(hx - hr * .99, y + .012); ctx.quadraticCurveTo(hx, y - .035, hx + hr * .99, y + .012); ctx.lineWidth = .024; ctx.strokeStyle = '#3d4349'; ctx.lineCap = 'round'; ctx.stroke();
  for (const sx of [-1, 1]) {
    rrect(ctx, hx + sx * hr * .4 - hr * .3, y - hr * .2, hr * .6, hr * .36, hr * .15); fillStroke(ctx, '#9fe0f5', lw);
    ellipse(ctx, hx + sx * hr * .4 - hr * .1, y - hr * .08, hr * .09, hr * .05, -.3); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
  }
};
function coatTorso(ctx, { tTop, tBot }) {
  ctx.fillStyle = '#7fb7e6'; ctx.beginPath(); ctx.moveTo(-.045, tTop); ctx.lineTo(0, tTop + .1); ctx.lineTo(.045, tTop); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(34,28,34,.5)'; ctx.lineWidth = .009; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-.06, tTop); ctx.lineTo(0, tTop + .13); ctx.lineTo(.06, tTop); ctx.moveTo(0, tTop + .13); ctx.lineTo(0, tBot); ctx.stroke();
  rrect(ctx, .03, tTop + .15, .06, .05, .008); ctx.stroke(); line(ctx, .048, tTop + .12, .048, tTop + .17, .013, '#e0392f');
}
const YOU = { cols: ['#2f63c9', '#f6f1e8'], hat: 'cap', capCol: '#3fa35b', belt: false };
const SCI = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'goggles', belt: false, outfit: coatTorso };
const head = (x, y, s) => [x, y - .765 * s, .19 * s];
const blinkAt = (t, t0) => (t > t0 && t < t0 + .1) ? 1 : 0;
// poses
const P = {
  idle: { L: [.28, -.1], R: [.28, -.1] },
  flinch: { L: [2.35, 1.05], R: [2.35, 1.05] },         // hands up by the head
  jump: { L: [2.6, .35], R: [2.6, .35] },
  legsIdle: { L: [.1, -.04], R: [.1, -.04] },
  legsTuck: { L: [.75, -1.35], R: [.75, -1.35] },
  legsToe: { L: [.04, 0], R: [.04, 0] },
};
// jump arc: 0 -> 1 -> 0 over d seconds from t0, height scaled by h
const hop = (t, t0, d = .55) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI); };
function jumper(ctx, base, x, y, s, t, t0, h, face, extra = {}) {
  const j = hop(t, t0, .6), up = j * h, air = j > .05;
  drawStick(ctx, C(base, Object.assign({ x, y: y - up, s, shadowScale: 1 - j * .4,
    arms: air || (t > t0 && t < t0 + .9) ? P.flinch : P.idle, legs: air ? P.legsTuck : P.legsIdle, face }, extra)));
  if (air) { ellipse(ctx, x, y, .2 * s * (1 - j * .4), .035 * s); ctx.fillStyle = 'rgba(40,20,30,.12)'; ctx.fill(); }
}
function motionLines(ctx, x, y, s, a) {  // little shock lines round a head
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (const [ang, l] of [[-2.4, 1], [-1.9, .8], [-1.2, .8], [-.7, 1]]) { const r0 = s * .3, r1 = r0 + s * .12 * l; line(ctx, x + Math.cos(ang) * r0, y + Math.sin(ang) * r0, x + Math.cos(ang) * r1, y + Math.sin(ang) * r1, 9); }
  ctx.restore();
}

// ---- hallway (L01, L02, L17) ----
function doorway(ctx, open) {  // open 0 = shut .. 1 = wide open; hinge on the left
  rrect(ctx, 70, 350, 310, 680, 6); fillStroke(ctx, '#f4efe4', 7);
  ctx.fillStyle = '#e9b45f'; ctx.fillRect(92, 372, 266, 640);                   // the lit room behind
  ctx.fillStyle = 'rgba(120,70,20,.25)'; ctx.fillRect(92, 372, 266, 120);
  rrect(ctx, 250, 470, 70, 110, 8); fillStroke(ctx, '#bfe6f8', 5);              // its window
  const w = 266 * (1 - .86 * open), dy = 46 * open;
  path(ctx, [[92, 372], [92 + w, 372 - dy], [92 + w, 1012 + dy], [92, 1012]]); fillStroke(ctx, '#b8743c', 7);
  ctx.save(); path(ctx, [[92, 372], [92 + w, 372 - dy], [92 + w, 1012 + dy], [92, 1012]]); ctx.clip();
  ctx.strokeStyle = 'rgba(70,35,10,.45)'; ctx.lineWidth = 6;
  for (const [y0, y1] of [[430, 660], [720, 950]]) { ctx.strokeRect(92 + w * .16, y0, w * .68, y1 - y0); }
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(92, 372, w * .25, 700); ctx.restore();
  if (w > 60) { circle(ctx, 92 + w * .86, 700, 13); fillStroke(ctx, '#f2c230', 5); }
}
function houseBG(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .5);
  drawSky(ctx, '#3ea6ee', '#c9ecfb', 200, 700);
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 0, 0, 1010); g.addColorStop(0, '#ffe7a6'); g.addColorStop(1, '#f3c86e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.rect(-700, -700, 2500, 1710);
  ctx.rect(940, 280, -330, 380); ctx.fill('evenodd');                              // wall with a window hole
  ctx.fillStyle = 'rgba(255,255,255,.16)'; for (let x = -700; x < 1800; x += 110) ctx.fillRect(x, -700, 40, 1710);
  applyCam(ctx, cam, .6); drawSun(ctx, 860, 360, 40, t, .7); drawCloud(ctx, 700 + t * 8, 420, 55, 4); drawCloud(ctx, 900 + t * 5, 560, 40, 6, .9);
  applyCam(ctx, cam, 1);
  rrect(ctx, 610, 280, 330, 380, 6); fillStroke(ctx, null, 9, '#f8f4ea'); line(ctx, 775, 280, 775, 660, 9, '#f8f4ea'); line(ctx, 610, 470, 940, 470, 9, '#f8f4ea');
  rrect(ctx, 600, 270, 350, 400, 8); fillStroke(ctx, null, 5);
  for (const sx of [570, 945]) { ctx.beginPath(); ctx.moveTo(sx, 250); ctx.quadraticCurveTo(sx + 30, 480, sx - 6, 700); ctx.lineTo(sx + 40, 700); ctx.quadraticCurveTo(sx + 60, 480, sx + 40, 250); ctx.closePath(); fillStroke(ctx, '#e0392f', 5); }
  rrect(ctx, 430, 380, 120, 96, 4); fillStroke(ctx, '#f4efe4', 6); ctx.fillStyle = '#7fd0ff'; ctx.fillRect(442, 392, 96, 72);
  path(ctx, [[442, 464], [478, 418], [500, 440], [520, 410], [538, 464]]); ctx.fillStyle = '#3f9a4a'; ctx.fill();
  doorway(ctx, o.open ?? 0);
  ctx.fillStyle = '#c98a52'; ctx.fillRect(-700, 1010, 2500, 1500);                // wooden floor
  ctx.fillStyle = 'rgba(90,45,15,.2)'; for (let y = 1050; y < 2500; y += 70) ctx.fillRect(-700, y, 2500, 5);
  ctx.fillStyle = 'rgba(255,255,255,.1)'; for (let y = 1020; y < 2500; y += 140) ctx.fillRect(-700, y, 2500, 26);
  ctx.fillStyle = '#f8f4ea'; ctx.fillRect(-700, 996, 2500, 20); line(ctx, -700, 1016, 1800, 1016, 5);
  ellipse(ctx, 660, 1100, 360, 60); fillStroke(ctx, '#3a8fc4', 6); ellipse(ctx, 660, 1100, 300, 44); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.stroke();
  rrect(ctx, 930, 900, 110, 110, 14); fillStroke(ctx, '#e07a3a', 6); treeTop(ctx, 985, 850, 70, 3, 1);  // pot plant
  for (const [x, y, c] of [[230, 1440, '#e0392f'], [330, 1470, '#e0392f']]) { ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.quadraticCurveTo(x - 60, y - 50, x - 10, y - 50); ctx.lineTo(x + 20, y - 30); ctx.quadraticCurveTo(x + 70, y - 25, x + 70, y); ctx.closePath(); fillStroke(ctx, c, 6); line(ctx, x - 60, y - 4, x + 70, y - 4, 8, '#fffaf0'); }
  circle(ctx, 860, 1520, 70); fillStroke(ctx, '#f2b52a', 7); ctx.beginPath(); ctx.arc(860, 1520, 70, -1.2, 1.2); ctx.lineWidth = 7; ctx.strokeStyle = '#3fa35b'; ctx.stroke(); line(ctx, 790, 1520, 930, 1520, 7, '#3fa35b');
}

// ---- lab (L03-L13) ----
function labBG(ctx, cam, t, o = {}) {
  const dim = o.dim || 0;
  applyCam(ctx, cam, .5);
  drawSky(ctx, mix('#3ea6ee', '#1d2a66', dim), mix('#c9ecfb', '#3d4f9a', dim), 200, 650);
  applyCam(ctx, cam, .6);
  if (dim < .5) { drawSun(ctx, 860, 340, 40, t, .7 * (1 - dim * 2)); drawCloud(ctx, 720 + t * 7, 430, 55, 2); }
  else { circle(ctx, 860, 350, 34); fillStroke(ctx, '#fff6c4', 5); for (const [x, y] of [[700, 300], [760, 470], [900, 520], [680, 520]]) star5(ctx, x, y, 9, 0, '#fff6c4'); }
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 0, 0, 1010); g.addColorStop(0, '#e4f7f1'); g.addColorStop(1, '#b8e3d6');
  ctx.fillStyle = g; ctx.beginPath(); ctx.rect(-700, -700, 2500, 1710); ctx.rect(960, 250, -330, 360); ctx.fill('evenodd');
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-700, 700, 2500, 14);
  rrect(ctx, 630, 250, 330, 360, 6); fillStroke(ctx, null, 9, '#f8f4ea'); line(ctx, 795, 250, 795, 610, 9, '#f8f4ea'); rrect(ctx, 620, 240, 350, 380, 8); fillStroke(ctx, null, 5);
  // shelf with flasks
  rrect(ctx, 90, 430, 420, 22, 6); fillStroke(ctx, '#a0663a', 5);
  for (const [x, c, h] of [[130, '#e8619a', 70], [210, '#55b8ea', 95], [290, '#f2b52a', 60], [370, '#3fa35b', 85], [450, '#7a4bc4', 70]]) {
    ctx.beginPath(); ctx.moveTo(x - 10, 430 - h); ctx.lineTo(x - 10, 430 - h * .55); ctx.lineTo(x - 28, 428); ctx.lineTo(x + 28, 428); ctx.lineTo(x + 10, 430 - h * .55); ctx.lineTo(x + 10, 430 - h); ctx.closePath(); fillStroke(ctx, 'rgba(255,255,255,.85)', 5);
    ctx.beginPath(); ctx.moveTo(x - 20, 412); ctx.lineTo(x - 26, 426); ctx.lineTo(x + 26, 426); ctx.lineTo(x + 20, 412); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  }
  if (o.meter) jumpMeter(ctx, o.meter);
  if (o.sign) warnSign(ctx, 470, 560, o.sign);
  if (o.switchOn != null) wallSwitch(ctx, 560, 640, o.switchOn);
  ctx.fillStyle = '#9fb4c8'; ctx.fillRect(-700, 1010, 2500, 1500);                // tiled floor
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4;
  for (let y = 1010; y < 2500; y += 90) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(1800, y); ctx.stroke(); }
  for (let x = -700; x < 1800; x += 120) { ctx.beginPath(); ctx.moveTo(x, 1010); ctx.lineTo(x + (x - 540) * .6, 2500); ctx.stroke(); }
  ctx.fillStyle = '#f8f4ea'; ctx.fillRect(-700, 996, 2500, 20); line(ctx, -700, 1016, 1800, 1016, 5);
  // floor props in front (below the caption band)
  ellipse(ctx, 170, 1560, 120, 26); ctx.fillStyle = 'rgba(40,30,60,.18)'; ctx.fill();
  line(ctx, 120, 1450, 90, 1555, 12); line(ctx, 220, 1450, 250, 1555, 12); line(ctx, 170, 1450, 170, 1560, 12);
  ellipse(ctx, 170, 1440, 110, 30); fillStroke(ctx, '#e0392f', 7);
  rrect(ctx, 820, 1480, 200, 120, 12); fillStroke(ctx, '#f2b52a', 7); rrect(ctx, 850, 1450, 140, 40, 10); fillStroke(ctx, '#55b8ea', 6);
  ctx.beginPath(); ctx.moveTo(840, 1470); ctx.bezierCurveTo(760, 1400, 700, 1640, 600, 1600); ctx.lineWidth = 8; ctx.strokeStyle = '#2f3540'; ctx.stroke();
  if (o.mark) { ellipse(ctx, o.mark, 1030, 110, 18); ctx.lineWidth = 8; ctx.strokeStyle = '#f2b52a'; ctx.stroke(); }
}
function nightTint(ctx, a) {  // moonlit blue, still lit from the window side
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = clamp(a); ctx.fillStyle = 'rgba(28,36,110,.5)'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(800, 420, 40, 800, 520, 900); g.addColorStop(0, 'rgba(120,150,255,.35)'); g.addColorStop(1, 'rgba(120,150,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function speaker(ctx, x, y, s, blast, t) {  // loudspeaker on a stand, facing left
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -12, -260, 24, 260, 8); fillStroke(ctx, '#5b6168', 5); ellipse(ctx, 0, 0, 70, 14); fillStroke(ctx, '#3d4349', 5);
  const k = 1 + .06 * blast * Math.sin(t * 60);
  ctx.save(); ctx.translate(0, -360); ctx.scale(k, k);
  rrect(ctx, -80, -110, 160, 220, 22); fillStroke(ctx, '#2f3540', 7);
  for (const [cy, r] of [[-50, 44], [55, 30]]) { circle(ctx, -6, cy, r); fillStroke(ctx, '#596273', 6); circle(ctx, -6, cy, r * .4); fillStroke(ctx, '#2f3540', 5); }
  ctx.restore();
  if (blast > 0) {
    ctx.save(); ctx.globalAlpha = clamp(blast);
    for (let i = 0; i < 3; i++) { const r = 90 + i * 55 + 40 * (1 - blast); ctx.beginPath(); ctx.arc(-40, -360, r, Math.PI * .72, Math.PI * 1.28); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); }
    burst(ctx, -200, -400, 70 * blast, 11, '#ffd23a', 4); ctx.restore();
  }
  ctx.restore();
}
function goLight(ctx, x, y, on, s = 1) {  // the "go" lamp on a stand
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -10, -300, 20, 300, 8); fillStroke(ctx, '#5b6168', 5); ellipse(ctx, 0, 0, 60, 12); fillStroke(ctx, '#3d4349', 5);
  if (on > 0) { const g = ctx.createRadialGradient(0, -350, 10, 0, -350, 200); g.addColorStop(0, `rgba(255,240,150,${.8 * on})`); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.fillRect(-200, -550, 400, 400); }
  rrect(ctx, -34, -312, 68, 30, 6); fillStroke(ctx, '#3d4349', 5);
  circle(ctx, 0, -350, 44); fillStroke(ctx, on > .5 ? '#fff176' : '#d8d2c0', 6);
  if (on > .5) { ellipse(ctx, -14, -364, 12, 8, -.5); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.restore();
}
function sensors(ctx, x, y, s, bx, by) {  // pads beside the eyes, wires down to a recorder box
  const [hx, hy, hr] = head(x, y, s);
  for (const side of [-1, 1]) {
    const px = hx + side * hr * .64, py = hy + hr * .3;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.bezierCurveTo(px + side * 40, py + 160, bx - 60 * side, by - 140, bx + side * 14, by); ctx.lineWidth = 5; ctx.strokeStyle = side < 0 ? '#e0392f' : '#2f63c9'; ctx.stroke();
    circle(ctx, px, py, hr * .13); fillStroke(ctx, '#ffffff', 4); circle(ctx, px, py, hr * .05); ctx.fillStyle = '#9aa3ad'; ctx.fill();
  }
}
function recorder(ctx, x, y, trace, t) {  // a small box with a screen showing the eyelid muscle signal
  rrect(ctx, x - 90, y - 10, 180, 110, 14); fillStroke(ctx, '#5b6168', 6);
  rrect(ctx, x - 72, y + 6, 144, 66, 8); fillStroke(ctx, '#123a2f', 4);
  ctx.save(); rrect(ctx, x - 72, y + 6, 144, 66, 8); ctx.clip(); ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60, sp = trace > 0 && Math.abs(u - .55) < .08 ? Math.sin((u - .47) * 60) * 26 * trace : 0; const yy = y + 40 + Math.sin(u * 40 + t * 9) * 2 + sp; i ? ctx.lineTo(x - 72 + u * 144, yy) : ctx.moveTo(x - 72, yy); }
  ctx.lineWidth = 4; ctx.strokeStyle = '#6cf0a8'; ctx.stroke(); ctx.restore();
}
function jumpMeter(ctx, m) {  // a ruler on the wall with the marks of earlier jumps
  rrect(ctx, 110, 330, 64, 680, 10); fillStroke(ctx, '#fffaf0', 6);
  for (let y = 360; y < 1000; y += 40) line(ctx, 110, y, y % 80 === 0 ? 160 : 140, y, 5);
  for (const [y, c, a] of m.marks || []) { if (a <= 0) continue; ctx.save(); ctx.globalAlpha = clamp(a); path(ctx, [[176, y], [210, y - 18], [210, y + 18]]); fillStroke(ctx, c, 5); line(ctx, 110, y, 176, y, 8, c); ctx.restore(); }
}
function warnSign(ctx, x, y, a) {  // plain yellow warning triangle with a lightning bolt (no text, no logo)
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); const k = .8 + .2 * backOut(clamp(a)); ctx.scale(k, k); ctx.globalAlpha = clamp(a * 2);
  path(ctx, [[0, -70], [76, 60], [-76, 60]]); fillStroke(ctx, '#ffd23a', 8);
  path(ctx, [[10, -30], [-18, 14], [2, 14], [-10, 46], [22, 2], [2, 2]]); fillStroke(ctx, INK, 3);
  ctx.restore();
}
function wallSwitch(ctx, x, y, on) {
  rrect(ctx, x - 26, y - 40, 52, 80, 8); fillStroke(ctx, '#fffaf0', 5);
  rrect(ctx, x - 9, y - 22 + (on ? 0 : 18), 18, 26, 4); fillStroke(ctx, on ? '#3fa35b' : '#9aa3ad', 4);
}
function wristStrap(ctx, x, y, s, side = 1) {  // a strap on the wrist of a hanging arm, wire to the floor
  const [hx, hy] = [x + side * .19 * s, y - .29 * s];
  rrect(ctx, hx - .03 * s, hy - .025 * s, .06 * s, .05 * s, 6); fillStroke(ctx, '#3d4349', 4);
  ctx.beginPath(); ctx.moveTo(hx, hy + .02 * s); ctx.quadraticCurveTo(hx + 50 * side, y - 20, hx + 120 * side, y + 10); ctx.lineWidth = 5; ctx.strokeStyle = '#2f3540'; ctx.stroke();
}
function bubble(ctx, x, y, w, h, a, inside) {  // thought bubble with a tail of dots toward (x, y + h/2 + 70)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a * 1.5);
  const k = .7 + .3 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k);
  for (const [dx, dy, r] of [[-w * .18, h * .62, 22], [-w * .26, h * .78, 13]]) { circle(ctx, dx, dy, r); fillStroke(ctx, '#ffffff', 6); }
  ctx.beginPath(); const n = 12; for (let i = 0; i < n; i++) { const a0 = i / n * TAU; ctx.moveTo(Math.cos(a0) * w / 2 + w * .1, Math.sin(a0) * h / 2); ctx.arc(Math.cos(a0) * w / 2 * .88, Math.sin(a0) * h / 2 * .86, Math.min(w, h) * .14, 0, TAU); }
  ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ellipse(ctx, 0, 0, w / 2 * .92, h / 2 * .9); ctx.fill();
  if (inside) { ctx.save(); ellipse(ctx, 0, 0, w / 2 * .86, h / 2 * .82); ctx.clip(); inside(ctx); ctx.restore(); }
  ctx.restore();
}
function barsPanel(ctx, rows, a) {  // timing bars, screen space, top of the frame
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a * 2);
  rrect(ctx, 100, 240, 880, 80 + rows.length * 96, 30); fillStroke(ctx, 'rgba(255,250,240,.95)', 6);
  rows.forEach((r, i) => {
    const y = 300 + i * 96;
    text(ctx, r.name, 130, y, 40, INK, '#fff', 0, 'Poppins', 700, 'left');
    rrect(ctx, 420, y - 26, 520, 52, 26); fillStroke(ctx, '#e7e1d4', 4);
    if (r.v > .01) { rrect(ctx, 420, y - 26, Math.max(52, 520 * r.v), 52, 26); fillStroke(ctx, r.col, 4); }
  });
  ctx.restore();
}

// ---- the see-through head (L14-L16) ----
const HD = { x: 500, y: 560, r: 262 };
const PATH = [[400, 590], [468, 640], [474, 740], [486, 950]];   // ear, hop 1, hop 2, hop 3
const SHOULDER = [600, 925];
function diagramBG(ctx, cam, t) {
  applyCam(ctx, cam, .4);
  const g = ctx.createLinearGradient(0, -200, 0, 2100); g.addColorStop(0, '#5b7cf0'); g.addColorStop(.6, '#9b7be8'); g.addColorStop(1, '#f39ac8');
  ctx.fillStyle = g; ctx.fillRect(-800, -800, 2700, 3600);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const R = rng(9); for (let i = 0; i < 22; i++) { const x = R() * 1300 - 100, y = R() * 2000 - 40, r = 30 + R() * 90; const gg = ctx.createRadialGradient(x, y + Math.sin(t + i) * 12, 2, x, y, r); gg.addColorStop(0, 'rgba(255,255,255,.22)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  ctx.restore();
  applyCam(ctx, cam, .7); ellipse(ctx, 540, 1700, 900, 260); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
}
function profileFigure(ctx, o) {
  const { x, y, r } = HD, up = o.up || 0;
  ctx.save(); ctx.translate(0, -up);
  // body below the head (side view): striped torso, arm, shoulder
  const tor = () => { ctx.beginPath(); ctx.roundRect(380, 850, 250, 560, [90, 90, 60, 60]); };
  tor(); ctx.fillStyle = '#2f63c9'; ctx.fill(); ctx.save(); tor(); ctx.clip(); ctx.fillStyle = '#f6f1e8'; for (let i = 0; i < 9; i++) ctx.fillRect(360, 880 + i * 60, 300, 30); ctx.fillStyle = 'rgba(30,10,40,.18)'; ctx.fillRect(560, 840, 90, 600); ctx.restore(); tor(); fillStroke(ctx, null, 7);
  ctx.restore();
  // spinal cord running down from the head into the body
  ctx.save(); ctx.translate(0, -up * .6);
  ctx.beginPath(); ctx.moveTo(PATH[2][0], PATH[2][1]); ctx.quadraticCurveTo(480, 860, 488, 1000); ctx.lineWidth = 30; ctx.strokeStyle = 'rgba(255,190,200,.95)'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.globalAlpha = .4; ctx.stroke(); ctx.restore();
  // shoulder muscle and arm
  ctx.save(); ctx.translate(0, -up);
  const fl = o.flash || 0;
  ellipse(ctx, SHOULDER[0], SHOULDER[1], 70, 46, -.3); fillStroke(ctx, mix('#f39aa0', '#ff3b2f', fl), 6);
  if (fl > 0) { ctx.save(); ctx.globalAlpha = fl; burst(ctx, SHOULDER[0] + 60, SHOULDER[1] - 50, 40 + 30 * fl, 9, '#ffd23a', 3); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(SHOULDER[0] - 10, SHOULDER[1] + 20); ctx.lineTo(560 + 40 * (o.armUp || 0), 1200 - 160 * (o.armUp || 0)); ctx.lineTo(650 + 60 * (o.armUp || 0), 1360 - 300 * (o.armUp || 0)); ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  // head (profile, facing right)
  const hs = () => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.moveTo(x + r * .97, y + 10); ctx.quadraticCurveTo(x + r * 1.12, y + 40, x + r * .95, y + 80); };
  circle(ctx, x, y, r); ctx.fillStyle = '#f6f2ea'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + r * .96, y + 4); ctx.quadraticCurveTo(x + r * 1.13, y + 44, x + r * .93, y + 86); ctx.closePath(); fillStroke(ctx, '#f6f2ea', 7);  // nose
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.fillStyle = '#dcd5ca'; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, TAU); ctx.arc(x - 40, y - 34, r, 0, TAU, true); ctx.fill(); ctx.restore();
  circle(ctx, x, y, r); fillStroke(ctx, null, 7);
  cap(ctx, x, y, r, '#3fa35b', 7);
  // brain (x-ray), dims when o.brainDim
  const bd = o.brainDim || 0;
  const brain = () => { ctx.beginPath(); const R = rng(5); for (let i = 0; i < 7; i++) { const a = Math.PI * 1.08 + i / 6 * Math.PI * .84, rr = 40 + R() * 10; const cx = x - 20 + Math.cos(a) * 125, cy = y - 75 + Math.sin(a) * 78; ctx.moveTo(cx + rr, cy); ctx.arc(cx, cy, rr, 0, TAU); } ctx.moveTo(x + 125, y - 70); ctx.ellipse(x - 20, y - 75, 145, 88, 0, 0, TAU); };
  ctx.save(); brain(); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(34,28,34,.75)'; ctx.stroke(); brain(); ctx.fillStyle = mix('#f7a6c4', '#b9b4c4', bd); ctx.fill();
  ctx.strokeStyle = mix('#c2477e', '#8a8596', bd); ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const [a, b] of [[-120, -110], [-70, -150], [-15, -125], [40, -150], [85, -105]]) { ctx.beginPath(); ctx.moveTo(x + a, y + b); ctx.quadraticCurveTo(x + a + 25, y + b + 30, x + a + 8, y + b + 55); ctx.stroke(); }
  ctx.restore();
  // brainstem from the brain down to the neck
  ctx.beginPath(); ctx.moveTo(x - 20, y + 5); ctx.quadraticCurveTo(PATH[1][0] - 10, PATH[1][1] + 30, PATH[2][0], PATH[2][1]); ctx.lineWidth = 46; ctx.strokeStyle = '#f2b0bf'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.55)'; ctx.stroke();
  // ear
  ctx.beginPath(); ctx.arc(PATH[0][0] - 18, PATH[0][1], 42, -1.2, 1.3); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(PATH[0][0] - 14, PATH[0][1], 18, -1, 1.1); ctx.lineWidth = 7; ctx.stroke();
  // eye (profile) with lid, brow, mouth
  const ex = x + r * .66, ey = y - 6, sh = o.eyeShut || 0;
  ellipse(ctx, ex, ey, 26, 30 * (1 - sh * .9)); fillStroke(ctx, '#ffffff', 5);
  if (sh < .7) { circle(ctx, ex + 8, ey, 13 * (1 - sh)); ctx.fillStyle = INK; ctx.fill(); }
  line(ctx, ex - 26, ey - 46 - (o.browUp || 0) * 12, ex + 24, ey - 50 - (o.browUp || 0) * 12, 8);
  line(ctx, x + r * .62, y + 120, x + r * .8, y + 112, 8);
  ctx.restore();
}
function glowPath(ctx, p, w, col = '#ffe14d') {  // the signal drawn along ear -> hops -> spinal cord -> shoulder, to progress p (0..1)
  if (p <= 0) return;
  const pts = [...PATH, [530, 960], SHOULDER], seg = pts.length - 1, n = p * seg;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= seg; i++) { const f = clamp(n - (i - 1)); if (f <= 0) break; ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); }
  ctx.lineWidth = w + 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
}
function hopDot(ctx, i, a, num) {
  const [x, y] = PATH[i + 1]; if (a <= 0) { circle(ctx, x, y, 16); fillStroke(ctx, '#ffffff', 5); return; }
  const k = 1 + .5 * (1 - clamp(a)) * 0 + .25 * Math.max(0, 1 - a * 2);
  circle(ctx, x, y, 34 * k); fillStroke(ctx, '#ffd23a', 6);
  if (num) text(ctx, String(i + 1), x, y + 2, 40, INK, '#fff', 0, 'Poppins', 700);
}

// =====================================================================================
// L01: hallway. The door is already swinging; it slams on "slams"; he jumps on "flinch".
SHOTS.push({ start: S[0], end: S[1], draw(ctx, lt, t) {
  const tS = wt(1, 2), tF = wt(1, 7), dr = drift(t, 3);
  const z = kf(t, [[0, 1.02], [tS, 1.08], [tS + .12, 1.14, backOut], [S[1], 1.2]]);
  const sh = t > tS && t < tS + .25 ? shake(t, 10)[0] : 0;
  const cam = zoomAt(520, 720, z, dr[0] + sh, dr[1]);
  const open = kf(t, [[0, .75], [tS, 0, easeIn]]);
  houseBG(ctx, cam, t, { open });
  if (t > tS && t < tS + .5) { const a = 1 - (t - tS) / .5; ctx.save(); ctx.globalAlpha = a; burst(ctx, 360, 520, 110 * (1 - a * .3), 12, '#ffd23a', 7); ctx.restore(); puff(ctx, 380, 1000, 60, t, '#f3efe6', 3, a); }
  const walking = t < tF, x = walking ? lerp(560, 700, clamp(t / tF)) : 700;
  if (walking) drawStick(ctx, C(YOU, { x, y: 1010, s: 520, legs: walkLegs(t), arms: walkArms(t), face: { eyes: 'normal', look: [.7, 0], mouth: 'smile', blink: blinkAt(t, .4) } }));
  else jumper(ctx, YOU, x, 1010, 520, t, tF, 120, { eyes: 'squint', mouth: 'teeth', brow: true, browAng: .3 });
  if (!walking) { const [hx, hy] = head(x, 1010 - hop(t, tF, .6) * 120, 520); motionLines(ctx, hx, hy, 520, ramp(t, tF, .1) * (1 - ramp(t, tF + .9, .3))); }
} });

// L02: close on his face: eyes squeeze shut on "snap shut", neck lines on "neck muscles tighten"
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const tE = wt(2, 2), tN = wt(2, 6), dr = drift(t, 2);
  const cam = zoomAt(700, 560, kf(t, [[S[1], 2.0], [tN, 2.15], [S[2], 2.3]]), dr[0] + kf(t, [[S[1], 0], [tN, 0], [tN + .4, -30]]), dr[1]);
  houseBG(ctx, cam, t, { open: 0 });
  const shut = t >= tE, tight = ramp(t, tN, .2);
  drawStick(ctx, C(YOU, { x: 700, y: 1010 - 14 * tight, s: 520, squash: 1 - .04 * tight, arms: P.flinch, legs: P.legsIdle,
    face: { eyes: shut ? 'squint' : 'wide', mouth: shut ? 'teeth' : 'o', browAng: shut ? .35 : -.1, browUp: shut ? 0 : 1 } }));
  const [hx, hy, hr] = head(700, 1010 - 14 * tight, 520 * (1 - .04 * tight));
  if (tight > 0) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha = tight; line(ctx, hx + sd * (hr * .35 + k * 14), hy + hr * 1.05, hx + sd * (hr * .45 + k * 16), hy + hr * 1.35, 6); ctx.restore(); }
  sweat(ctx, hx + hr * 1.05, hy - hr * .6, 26, ramp(t, tE, .2));
} });

// L03: lab, wide. Sensors beside his eyes; the scientist fires the loud bang on "bang".
function labScene(ctx, cam, t, o) {
  labBG(ctx, cam, t, o.bg || {});
  speaker(ctx, 900, 1010, .95, o.blast || 0, t);
  if (o.light != null) goLight(ctx, 130, 1010, o.light, .9);
  recorder(ctx, 560, 1300, o.trace || 0, t);
  const s = 470, x = o.x ?? 380, y = 1010 - (o.lift || 0);
  if (o.you !== false) {
    drawStick(ctx, C(YOU, Object.assign({ x, y, s, arms: P.idle, legs: o.legs || P.legsIdle, face: { eyes: 'normal', look: [.5, 0], mouth: 'flat' } }, o.youX || {})));
    if (o.pads !== false) sensors(ctx, x, y, s, 560, 1300);
  }
  if (o.sci) drawStick(ctx, C(SCI, Object.assign({ x: 720, y: 1010, s: 430, flip: -1, arms: P.idle, face: { eyes: 'normal', look: [.4, 0], mouth: 'flat' } }, o.sci)));
}
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const tP = wt(3, 5), tB = wt(3, 13), dr = drift(t, 3);
  const cam = zoomAt(kf(t, [[S[2], 440], [tP, 400], [tB, 560]]), 720, kf(t, [[S[2], 1.0], [tP + .3, 1.12], [tB, 1.06]]), dr[0], dr[1]);
  const blast = clamp(1 - (t - tB) / .6) * (t >= tB ? 1 : 0), j = t >= tB;
  const press = ramp(t, tB - .25, .2);
  labScene(ctx, cam, t, { blast, trace: j ? 1 : 0, lift: hop(t, tB + .05, .5) * 60,
    youX: j ? { arms: P.flinch, face: { eyes: 'squint', mouth: 'teeth', browAng: .3 } } : { face: { eyes: 'normal', look: [.8, -.1], mouth: 'flat', blink: blinkAt(t, S[2] + .6) } },
    sci: { arms: { L: [.28, -.1], R: [lerp(.6, 1.35, press), -.9] }, face: { eyes: 'normal', look: [.6, .2], mouth: 'smirk' } } });
  if (t > tP - .1 && t < tB) { const [hx, hy, hr] = head(380, 1010, 470); ctx.save(); ctx.globalAlpha = ramp(t, tP - .1, .3); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23a'; for (const sd of [-1, 1]) { circle(ctx, hx + sd * hr * .64, hy + hr * .3, hr * .24 + 6 * Math.sin(t * 10)); ctx.stroke(); } ctx.restore(); }
} });

// L04: close on his eye and the recorder: the spike comes on "twentieth"
SHOTS.push({ start: S[3], end: S[4], draw(ctx, lt, t) {
  const t20 = wt(4, 8), dr = drift(t, 2);
  const cam = zoomAt(kf(t, [[S[3], 420], [t20, 470]]), 820, kf(t, [[S[3], 1.6], [S[4], 1.85]]), dr[0], dr[1]);
  const shut = kf(t, [[S[3], .9], [wt(4, 3), .9], [wt(4, 3) + .4, 0]]);
  labScene(ctx, cam, t, { trace: ramp(t, t20, .15), youX: { face: { eyes: shut > .5 ? 'squint' : 'normal', look: [.6, .2], mouth: 'flat', browAng: shut > .5 ? .3 : 0 } } });
  label(ctx, 'about 1/20 second', 300, 300, ramp(t, t20, .25));
} });

// L05: the go light comes on; he rises on tiptoe slowly; the timing bars: jump vs on purpose (about four times)
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const tL = wt(5, 2), t4 = wt(5, 10), dr = drift(t, 3);
  const cam = zoomAt(kf(t, [[S[4], 300], [tL, 330], [S[5], 420]]), 820, kf(t, [[S[4], 1.0], [S[5], 1.1]]), dr[0], dr[1]);
  const on = ramp(t, tL, .08), rise = ease(clamp((t - (tL + .8)) / .7));
  labScene(ctx, cam, t, { light: on, x: 440, lift: rise * 26, legs: rise > .1 ? P.legsToe : P.legsIdle, pads: false,
    youX: { face: { eyes: 'normal', look: [-.7, -.2], mouth: 'flat' }, arms: { L: [.28 + rise * .3, -.1], R: [.28 + rise * .3, -.1] } } });
  const g = ramp(t, tL - .3, .3);
  barsPanel(ctx, [{ name: 'jump', v: .2 * ramp(t, wt(5, 0), .2), col: '#ff6b5a' }, { name: 'on purpose', v: .8 * clamp((t - tL) / Math.max(.5, t4 - tL)), col: '#55b8ea' }], g);
  label(ctx, 'about 4×', 640, 760, ramp(t, t4, .25));
} });

// L06: light and bang fire together on "bang" ... "light"
SHOTS.push({ start: S[5], end: S[7], draw(ctx, lt, t) {
  if (t >= S[6]) return drawL07(ctx, t - S[6], t);
  const tB = wt(6, 5), tL = wt(6, 12), dr = drift(t, 3);
  const cam = zoomAt(540, 760, kf(t, [[S[5], 1.18], [tB, 1.05], [S[6], 1.0]]), dr[0], dr[1]);
  const both = t >= tL ? 1 : 0, glowB = (t >= tB && t < tB + .35) ? 1 - (t - tB) / .35 : 0;
  labScene(ctx, cam, t, { light: both ? 1 : glowB * .6, blast: both ? clamp(1 - (t - tL) / .6) : glowB * .5, x: 440, pads: false,
    youX: { face: { eyes: 'normal', look: [-.6, -.2], mouth: 'flat', blink: blinkAt(t, S[5] + .5) } } });
  if (glowB > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = glowB * .9; line(ctx, 240, 420, 780, 420, 10, '#ffd23a'); text(ctx, '+', 510, 420, 120, '#ffd23a', INK, 10); ctx.restore(); }
} });

// L07: he snaps up onto his toes; bars: planned move almost halves ("almost twice as fast")
function drawL07(ctx, lt, t) {
  const tT = wt(7, 5), dr = drift(t, 3);
  const cam = zoomAt(440, 760, kf(t, [[S[6], 1.05], [S[7], 1.18]]), dr[0], dr[1]);
  const rise = ease(clamp((t - S[6] - .05) / .2));
  labScene(ctx, cam, t, { light: 1, blast: clamp(.6 - lt), x: 440, pads: false, lift: rise * 26, legs: P.legsToe,
    youX: { arms: { L: [.7, -.2], R: [.7, -.2] }, face: { eyes: 'wide', look: [-.4, -.2], mouth: 'o', browUp: 1 } } });
  barsPanel(ctx, [{ name: 'on its own', v: .8, col: '#55b8ea' }, { name: 'with bang', v: lerp(.8, .42, ease(clamp((t - wt(7, 1)) / .6))), col: '#ffb43a' }], 1);
  label(ctx, 'almost 2× faster', 300, 560, ramp(t, tT, .25));
}

// L08: on tiptoe, he stares down at his own feet; the scientist writes on a clipboard
function clipboard(ctx, k, h, ang, side) {
  if (k !== 'R') return; ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(-side * .3);
  rrect(ctx, -.02, -.12, .13, .17, .01); fillStroke(ctx, '#a0663a', .01); rrect(ctx, -.005, -.1, .1, .13, .006); fillStroke(ctx, '#fffaf0', .006);
  for (let i = 0; i < 3; i++) line(ctx, .01, -.07 + i * .035, .08, -.07 + i * .035, .006, '#9aa3ad'); ctx.restore();
}
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const tW = wt(8, 9), dr = drift(t, 3);
  const cam = zoomAt(kf(t, [[S[7], 560], [S[8], 470]]), 700, kf(t, [[S[7], 1.0], [tW, 1.1], [S[8], 1.16]]), dr[0], dr[1]);
  labScene(ctx, cam, t, { x: 380, pads: false, lift: 26, legs: P.legsToe, bg: { mark: 380 },
    youX: { arms: { L: [.55, -.3], R: [.55, -.3] }, headTilt: .12, face: { eyes: 'normal', look: [0, 1], mouth: 'flat', browOne: -1 } },
    sci: { prop: clipboard, arms: { L: [.28, -.1], R: [1.0, -1.6] }, face: { eyes: 'normal', look: [.3, .5], mouth: 'flat', blink: blinkAt(t, S[7] + 1.2) } } });
  const [hx, hy, hr] = head(380, 984, 470);
  ctx.save(); const a = ramp(t, tW - .2, .25); ctx.globalAlpha = a; text(ctx, '?', hx + hr * 1.3, hy - hr * 1.3, 150, '#ffd23a', INK, 14); ctx.restore();
  for (const sd of [-1, 1]) sparkle(ctx, 380 + sd * 60, 1000, 22, ramp(t, wt(8, 12), .2) * (.6 + .4 * Math.sin(t * 8)));
} });

// L09: the jump meter: the old mark, then a bigger jump past it on "bigger"
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const tB = wt(9, 5), dr = drift(t, 2);
  const cam = zoomAt(240, 640, kf(t, [[S[8], 1.25], [S[9], 1.4]]), dr[0], dr[1]);
  const big = hop(t, tB - .25, .9);
  labBG(ctx, cam, t, { meter: { marks: [[760, '#55b8ea', 1], [560, '#ff3b2f', ramp(t, tB, .2)]] }, sign: 0 });
  const s = 440;
  drawStick(ctx, C(YOU, { x: 360, y: 1010 - big * 230, s, arms: big > .05 ? P.jump : P.idle, legs: big > .05 ? P.legsTuck : P.legsIdle, face: { eyes: big > .05 ? 'wide' : 'normal', mouth: big > .05 ? 'o' : 'flat', look: [-.5, -.3], browUp: 1 } }));
  ellipse(ctx, 360, 1010, 80, 14); ctx.fillStyle = 'rgba(40,20,30,.15)'; ctx.fill();
  if (big > .05) { const [hx, hy] = head(360, 1010 - big * 230, s); motionLines(ctx, hx, hy, s, big); }
} });

// L10: warned of a shock (strap on the wrist, warning sign): sweating; on "startled" a big jump
SHOTS.push({ start: S[9], end: S[10], draw(ctx, lt, t) {
  const tS = wt(10, 5), tJ = wt(10, 9), dr = drift(t, 3);
  const cam = zoomAt(kf(t, [[S[9], 520], [tJ, 460]]), 720, kf(t, [[S[9], 1.15], [tJ, 1.05], [S[10], 1.02]]), dr[0], dr[1]);
  labBG(ctx, cam, t, { meter: { marks: [[760, '#55b8ea', 1]] }, sign: ramp(t, tS, .3) });
  speaker(ctx, 900, 1010, .95, t >= tJ ? clamp(1 - (t - tJ) / .6) : 0, t);
  const j = hop(t, tJ, .8), worried = { eyes: 'normal', look: [-.6, -.4], mouth: 'frown', browAng: -.35, browUp: .6 };
  drawStick(ctx, C(YOU, { x: 420, y: 1010 - j * 250, s: 460, arms: j > .05 ? P.flinch : P.idle, legs: j > .05 ? P.legsTuck : P.legsIdle, face: j > .05 ? { eyes: 'squint', mouth: 'teeth', browAng: .3 } : worried }));
  if (j < .05) wristStrap(ctx, 420, 1010, 460, 1);
  const [hx, hy, hr] = head(420, 1010 - j * 250, 460);
  sweat(ctx, hx - hr * 1.1, hy - hr * .5, 24, ramp(t, tS, .3)); sweat(ctx, hx + hr * 1.15, hy - hr * .2, 18, ramp(t, tS + .3, .3));
  if (j > .05) { motionLines(ctx, hx, hy, 460, j); jumpMeter(ctx, { marks: [[760, '#55b8ea', 1], [560 - 0, '#ff3b2f', j]] }); }
} });

// L11: the scientist flips the light switch on "switching off"; moonlit room; on "bigger" an even bigger jump
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const tOff = wt(11, 2), tB = wt(11, 5), dr = drift(t, 3);
  const cam = zoomAt(kf(t, [[S[10], 600], [tOff + .3, 520], [S[11], 470]]), 720, kf(t, [[S[10], 1.2], [tOff + .3, 1.06], [S[11], 1.0]]), dr[0], dr[1]);
  const dark = ramp(t, tOff, .12);
  labBG(ctx, cam, t, { dim: dark, meter: { marks: [[760, '#55b8ea', 1], [560, '#ff3b2f', 1]] }, switchOn: dark < .5 });
  speaker(ctx, 900, 1010, .95, t >= tB ? clamp(1 - (t - tB) / .6) : 0, t);
  const j = hop(t, tB - .15, .9);
  drawStick(ctx, C(YOU, { x: 360, y: 1010 - j * 330, s: 440, arms: j > .05 ? P.flinch : P.idle, legs: j > .05 ? P.legsTuck : P.legsIdle,
    face: j > .05 ? { eyes: 'squint', mouth: 'teeth', browAng: .3 } : { eyes: dark > .5 ? 'wide' : 'normal', look: [.4, -.2], mouth: 'flat', browUp: dark } }));
  drawStick(ctx, C(SCI, { x: 640, y: 1010, s: 400, flip: -1, arms: { L: [.28, -.1], R: [kf(t, [[S[10], .4], [tOff - .3, 1.9], [tOff + .4, 1.9], [tOff + .8, .4]]), -.4] }, face: { eyes: 'normal', look: [.5, -.4], mouth: 'flat' } }));
  nightTint(ctx, dark * .85);
  if (j > .05) { const [hx, hy] = head(360, 1010 - j * 330, 440); motionLines(ctx, hx, hy, 440, j); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); applyCam(ctx, cam, 1); jumpMeter(ctx, { marks: [[760, '#55b8ea', 1], [560, '#ff3b2f', 1], [420, '#ffd23a', j]] }); ctx.restore(); }
} });

// L12: in the dark lab he remembers: a thought bubble with a small him in bed, peeking at a dark wardrobe; on "jumped" the highest jump
function bedroom(ctx, t) {
  ctx.fillStyle = '#4a4fa8'; ctx.fillRect(-400, -300, 800, 600);
  ctx.fillStyle = 'rgba(255,220,140,.35)'; ctx.beginPath(); ctx.arc(150, 60, 220, 0, TAU); ctx.fill();          // night light glow
  rrect(ctx, -330, -180, 160, 150, 8); fillStroke(ctx, '#1d2a66', 6); circle(ctx, -280, -130, 24); fillStroke(ctx, '#fff6c4', 4); star5(ctx, -210, -80, 9, 0, '#fff6c4');
  rrect(ctx, -110, -190, 150, 300, 8); fillStroke(ctx, '#8a5a3a', 6); path(ctx, [[-35, -185], [-35, 105], [-10, 115], [-10, -195]]); ctx.fillStyle = '#120c18'; ctx.fill();  // wardrobe, door ajar
  rrect(ctx, 60, 20, 300, 120, 20); fillStroke(ctx, '#e0392f', 6);                     // bed + blanket
  rrect(ctx, 290, -20, 70, 60, 16); fillStroke(ctx, '#fffaf0', 5);
  circle(ctx, 150, 70, 14); fillStroke(ctx, '#ffd23a', 4);
  drawStick(ctx, C(YOU, { x: 200, y: 110, s: 180, shadow: false, arms: { L: [2.6, .3], R: [2.6, .3] }, face: { eyes: 'wide', look: [-1, 0], mouth: 'flat', browUp: 1 } }));
  rrect(ctx, 100, 42, 220, 110, 20); fillStroke(ctx, '#e0392f', 6);                   // blanket pulled up to the nose
  ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 4; i++) ctx.fillRect(120 + i * 50, 50, 20, 95);
}
SHOTS.push({ start: S[11], end: S[12], draw(ctx, lt, t) {
  const tF = wt(12, 4), tJ = wt(12, 10), dr = drift(t, 3);
  const cam = zoomAt(520, 760, kf(t, [[S[11], 1.0], [S[12], 1.08]]), dr[0], dr[1]);
  labBG(ctx, cam, t, { dim: 1, meter: { marks: [[760, '#55b8ea', 1], [560, '#ff3b2f', 1], [420, '#ffd23a', 1]] }, switchOn: false });
  const j = hop(t, tJ - .1, .9);
  drawStick(ctx, C(YOU, { x: 420, y: 1010 - j * 380, s: 440, arms: j > .05 ? P.flinch : P.idle, legs: j > .05 ? P.legsTuck : P.legsIdle,
    face: j > .05 ? { eyes: 'squint', mouth: 'teeth', browAng: .3 } : { eyes: 'wide', look: [.3, -.6], mouth: 'flat', browUp: 1 } }));
  nightTint(ctx, .85);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); applyCam(ctx, cam, 1);
  if (j > .05) { const [hx, hy] = head(420, 1010 - j * 380, 440); motionLines(ctx, hx, hy, 440, j); jumpMeter(ctx, { marks: [[760, '#55b8ea', 1], [560, '#ff3b2f', 1], [420, '#ffd23a', 1], [340, '#ff6bd6', j]] }); }
  const ba = ramp(t, S[11] + .1, .35) * (1 - ramp(t, tJ - .2, .2));
  bubble(ctx, 690, 360, 520, 380, ba, ctx2 => { ctx2.scale(.6, .6); ctx2.translate(-15, 15); bedroom(ctx2, t); });
  ctx.restore();
} });

// L13: a rat in a lab cage; the bang makes it hop on "jump"; the scientist watches through a magnifier
function rat(ctx, x, y, s, j) {  // side view, facing left; no face beyond a dot eye
  ctx.save(); ctx.translate(x, y - j * 120 * s); ctx.scale(s, s); ctx.rotate(-j * .25);
  ctx.beginPath(); ctx.moveTo(70, -20); ctx.bezierCurveTo(150, -10, 170, 40, 230, 10); ctx.lineWidth = 9; ctx.strokeStyle = '#e8a0a8'; ctx.lineCap = 'round'; ctx.stroke();
  ellipse(ctx, 10, -40, 90, 48); fillStroke(ctx, '#b6b0bf', 6);
  ctx.beginPath(); ctx.moveTo(-60, -60); ctx.quadraticCurveTo(-130, -40, -112, -22); ctx.quadraticCurveTo(-80, -10, -40, -14); ctx.closePath(); fillStroke(ctx, '#b6b0bf', 6);
  circle(ctx, -116, -24, 8); ctx.fillStyle = '#e8708a'; ctx.fill();
  circle(ctx, -40, -88, 26); fillStroke(ctx, '#e8a0a8', 6); circle(ctx, -78, -46, 6); ctx.fillStyle = INK; ctx.fill();
  for (const fx of [-40, 50]) { line(ctx, fx, -2, fx - 10 + j * 20, 14 + j * 10, 8, '#e8a0a8'); }
  ctx.restore();
}
function magnifier(ctx, k, h, ang, side) {  // held in the right hand: handle in the fist, lens up and forward
  if (k !== 'R') return; ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang * side * 0 + .5);
  line(ctx, 0, 0, 0, -.11, .03, '#a0663a'); circle(ctx, 0, -.19, .08); ctx.fillStyle = 'rgba(190,235,255,.5)'; ctx.fill(); ctx.lineWidth = .022; ctx.strokeStyle = INK; ctx.stroke();
  ellipse(ctx, -.025, -.215, .02, .012, -.6); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
}
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const tJ = wt(13, 6), dr = drift(t, 3);
  const cam = zoomAt(kf(t, [[S[12], 460], [S[13], 560]]), 760, kf(t, [[S[12], 1.0], [tJ, 1.12], [S[13], 1.18]]), dr[0], dr[1]);
  labBG(ctx, cam, t, {});
  rrect(ctx, -100, 860, 1280, 50, 10); fillStroke(ctx, '#a0663a', 6); ctx.fillStyle = '#8a5530'; ctx.fillRect(-90, 910, 1260, 100);   // bench
  speaker(ctx, 140, 860, .55, t >= tJ ? clamp(1 - (t - tJ) / .6) : 0, t);
  rrect(ctx, 300, 580, 440, 280, 14); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();                 // cage
  ctx.fillStyle = '#f2e1b0'; ctx.fillRect(306, 830, 428, 28);
  rat(ctx, 520, 830, 1, hop(t, tJ, .55));
  ctx.strokeStyle = '#7d858f'; ctx.lineWidth = 5; for (let x = 300; x <= 740; x += 40) { ctx.beginPath(); ctx.moveTo(x, 580); ctx.lineTo(x, 860); ctx.stroke(); }
  rrect(ctx, 300, 580, 440, 280, 14); fillStroke(ctx, null, 7, '#5b6168');
  // scientist leaning in from the right with a magnifier (no rat face, only the dot eye)
  drawStick(ctx, C(SCI, { x: 840, y: 1010, s: 430, flip: -1, lean: -.1, prop: magnifier, arms: { L: [.28, -.1], R: [1.75, -.5] }, face: { eyes: 'normal', look: [.8, .4], mouth: 'o', browUp: 1 } }));
} });

// L14: the see-through head. The signal runs ear -> 1 -> 2 -> 3 on "three hops", then the shoulder jerks and the eye shuts
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const t3 = wt(14, 10), tH = wt(14, 11), tBase = wt(14, 14), dr = drift(t, 2);
  const cam = zoomAt(kf(t, [[S[13], 440], [t3, 470], [S[14], 520]]), kf(t, [[S[13], 620], [t3, 720], [S[14], 760]]), kf(t, [[S[13], 1.25], [t3, 1.15], [S[14], 1.0]]), dr[0], dr[1]);
  diagramBG(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const hopT = [t3 - .25, t3 + .05, tH + .1], done = ramp(t, tH + .25, .25);
  const sig = t < hopT[0] ? .9 * clamp((t - S[13] - .2) / (hopT[0] - S[13] - .2)) : t < hopT[2] ? 1 + 2 * clamp((t - hopT[0]) / (hopT[2] - hopT[0])) : 3 + 2 * done;
  const jerk = done > 0 ? hop(t, tH + .45, .6) : 0;
  profileFigure(ctx, { up: jerk * 40, flash: jerk, eyeShut: done > 0 ? .9 * (1 - ramp(t, tH + 1.4, .3)) : 0, armUp: jerk * .5 });
  ctx.save(); ctx.translate(0, 0);
  glowPath(ctx, sig / 5, 16);
  for (let i = 0; i < 3; i++) hopDot(ctx, i, ramp(t, hopT[i], .12), true);
  ctx.restore();
  label(ctx, '3 hops', 640, 330, ramp(t, tH, .25));
  burstEar(ctx, t, S[13] + .15);
} });
function burstEar(ctx, t, t0) { const a = clamp(1 - (t - t0) / .5); if (t < t0 || a <= 0) return; ctx.save(); ctx.globalAlpha = a; burst(ctx, PATH[0][0] - 130, PATH[0][1] - 60, 60, 10, '#ffd23a', 6); ctx.restore(); }

// L15: the thinking part (the brain on top) stays grey while the signal flashes past underneath it
SHOTS.push({ start: S[14], end: S[15], draw(ctx, lt, t) {
  const tN = wt(15, 1), tT = wt(15, 10), dr = drift(t, 2);
  const cam = zoomAt(500, kf(t, [[S[14], 560], [S[15], 640]]), kf(t, [[S[14], 1.3], [S[15], 1.15]]), dr[0], dr[1]);
  diagramBG(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const run = ((t - S[14]) % 1.2) / 1.2;
  profileFigure(ctx, { brainDim: ramp(t, tN, .3), flash: run > .8 ? (run - .8) * 5 : 0 });
  glowPath(ctx, 1, 10, 'rgba(255,225,77,.55)');
  // a bright pulse running along the path, over and over
  const pts = [...PATH, [530, 960], SHOULDER], u = run * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), f = u - i;
  const px = lerp(pts[i][0], pts[i + 1][0], f), py = lerp(pts[i][1], pts[i + 1][1], f);
  circle(ctx, px, py, 26); fillStroke(ctx, '#ffffff', 6); sparkle(ctx, px, py, 40, 1);
  for (let k = 0; k < 3; k++) hopDot(ctx, k, 1, false);
  label(ctx, 'thinking part', 300, 300, ramp(t, wt(15, 5), .25));
  if (t > tT - .2) { ctx.save(); applyCam(ctx, cam, 1); ctx.globalAlpha = ramp(t, tT - .2, .25); text(ctx, 'z', HD.x + 150, HD.y - 230, 60, '#ffffff', INK, 8); text(ctx, 'z', HD.x + 200, HD.y - 290, 80, '#ffffff', INK, 9); ctx.restore(); }
} });

// L16: a "fear" knob plugs into the path on "plugs"; it turns up on "turns it up"; the path glows thicker
function fearKnob(ctx, x, y, a, turn) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a * 2); ctx.translate(x, y); const k = .7 + .3 * backOut(clamp(a)); ctx.scale(k, k);
  circle(ctx, 0, 10, 92); ctx.fillStyle = 'rgba(40,20,60,.25)'; ctx.fill();
  circle(ctx, 0, 0, 90); fillStroke(ctx, '#7a4bc4', 8);
  for (let i = 0; i <= 8; i++) { const b = Math.PI * .75 + i / 8 * Math.PI * 1.5; line(ctx, Math.cos(b) * 104, Math.sin(b) * 104, Math.cos(b) * 122, Math.sin(b) * 122, 7, i <= turn * 8 ? '#ffd23a' : '#ffffff'); }
  circle(ctx, 0, 0, 60); fillStroke(ctx, '#9b6be0', 6);
  const b = Math.PI * .75 + turn * Math.PI * 1.5; line(ctx, 0, 0, Math.cos(b) * 50, Math.sin(b) * 50, 14, '#ffffff');
  ctx.restore();
}
SHOTS.push({ start: S[15], end: S[16], tr: 'whip', draw(ctx, lt, t) {
  const tP = wt(16, 1), tU = wt(16, 7), tK = wt(16, 12), dr = drift(t, 2);
  const cam = zoomAt(kf(t, [[S[15], 560], [S[16], 520]]), kf(t, [[S[15], 760], [S[16], 700]]), kf(t, [[S[15], 1.3], [tU, 1.15], [S[16], 1.08]]), dr[0], dr[1]);
  diagramBG(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const turn = kf(t, [[tU, .15], [tU + .6, 1, backOut]]), jerk = t > tU + .3 ? hop(t, tU + .5, .6) : 0;
  profileFigure(ctx, { brainDim: .6, up: jerk * 55, flash: jerk, armUp: jerk * .7, eyeShut: jerk > .1 ? .9 : 0 });
  glowPath(ctx, 1, lerp(10, 28, turn), mix('#ffe14d', '#ff7a2f', turn));
  for (let k = 0; k < 3; k++) hopDot(ctx, k, 1, false);
  const kx = 810, ky = 640, plug = ramp(t, tP, .35);
  if (plug > 0) { ctx.beginPath(); ctx.moveTo(kx - 60, ky); ctx.quadraticCurveTo(lerp(kx - 60, 560, plug), ky + 40, lerp(kx - 60, PATH[2][0] + 18, plug), PATH[2][1]); ctx.lineWidth = 16; ctx.strokeStyle = '#7a4bc4'; ctx.lineCap = 'round'; ctx.stroke(); }
  fearKnob(ctx, kx, ky, ramp(t, wt(16, 0), .3), turn);
  label(ctx, 'fear', kx - 70, ky - 150, ramp(t, wt(16, 0), .25));
} });

// L17: back in the hallway: the door slams, he jumps first; on "works out the sound later" a thought bubble shows the door
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const tJ = wt(17, 2), tW = wt(17, 11), tL = wt(17, 15), dr = drift(t, 3);
  const cam = zoomAt(kf(t, [[S[16], 520], [tW, 600]]), 700, kf(t, [[S[16], 1.18], [tJ, 1.1], [tW, 1.0], [S[17], .98]]), dr[0], dr[1]);
  const slam = tJ - .25, open = kf(t, [[S[16], .6], [slam, 0, easeIn]]);
  houseBG(ctx, cam, t, { open });
  if (t > slam && t < slam + .5) { const a = 1 - (t - slam) / .5; ctx.save(); ctx.globalAlpha = a; burst(ctx, 360, 520, 100, 12, '#ffd23a', 7); ctx.restore(); }
  const j = hop(t, tJ - .05, .7), calm = t > tW;
  drawStick(ctx, C(YOU, { x: 700, y: 1010 - j * 150, s: 520, arms: j > .05 ? P.flinch : calm ? { L: [.28, -.1], R: [2.0, -2.4] } : P.idle, legs: j > .05 ? P.legsTuck : P.legsIdle,
    face: j > .05 ? { eyes: 'squint', mouth: 'teeth', browAng: .3 } : calm ? { eyes: 'normal', look: [-.8, -.2], mouth: 'smirk', browOne: 1 } : { eyes: 'wide', look: [-.6, 0], mouth: 'o', browUp: 1 } }));
  if (j > .05) { const [hx, hy] = head(700, 1010 - j * 150, 520); motionLines(ctx, hx, hy, 520, j); }
  bubble(ctx, 760, 330, 300, 230, ramp(t, tW, .35), c => { c.scale(.42, .42); c.translate(-230, -700); doorway(c, 0); });
} });

// ---- sound ----
sfx('stamp_thump', wt(1, 2), .35);            // the door slams
sfx('POP', wt(3, 13), .35);                   // the lab bang
sfx('signal_ping', wt(4, 8), .25);            // the eyelid spike
sfx('bulb_click_hum', wt(5, 2), .3);          // the go light
sfx('POP', wt(6, 12), .35);                   // bang with the light
sfx('POP', wt(10, 9), .35);                   // warned of a shock: the bang
sfx('switch_click', wt(11, 2), .35);          // lights off
sfx('signal_ping', wt(14, 10), .3);           // three hops
sfx('rise_tone', wt(16, 7), .3);              // the knob turns up
sfx('stamp_thump', wt(17, 2) - .25, .35);     // the door again
bed('near_silent_room_air', S[2], S[13], .12);
tension(S[9], S[12]);                         // L10-L12: warned, dark, the dark at night
