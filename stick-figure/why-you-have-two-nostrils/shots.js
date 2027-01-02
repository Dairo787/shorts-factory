// ---------- Why you have two nostrils (StickFolkFacts, everyday) ----------
// 16 narration lines in 16 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Faces in the whole video (3): YOU (yellow shirt, green cap), SCI (white lab coat, goggles on the forehead) and
// VOL (purple shirt, purple bandana). Other volunteers are faceless silhouettes; SCI's hand in S08 has no face.
// On screen only: "Sobel et al., Nature 1999", "20 volunteers", "17 of 20" (claim ledger C06, C11).
// The two smells: minty = green dots (C10, C14); "the other smell" = neutral purple dots, never an anise or petrol picture.
// The difference is subtle (C18): smell clouds only lean one way, they never turn into a different smell.
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];
// start of the first word of line l (1-based) that begins with w (letters only, lower case)
const wk = (l, w) => {
  const ws = WORDS.filter(x => x.line === l - 1);
  const i = ws.findIndex(x => x.w.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(w));
  if (i < 0) throw new Error(`word "${w}" not in line ${l}`);
  return ws[i].s;
};
const blinkAt = (lt, a) => (lt > a && lt < a + .1) ? 1 : 0;
const MINT = '#2fc77e', OTHER = '#9b5de5';

// ---------- costumes drawn for this video ----------
function noseOn(ctx, hx, hy) {   // small nose with two nostrils (the house face has none)
  ellipse(ctx, hx, hy + .036, .027, .019); fillStroke(ctx, '#efe3d2', .01);
  for (const sx of [-1, 1]) { circle(ctx, hx + sx * .011, hy + .043, .0055); ctx.fillStyle = INK; ctx.fill(); }
}
HATS.greencap = (ctx, hx, hy, hr, lw) => { noseOn(ctx, hx, hy); cap(ctx, hx, hy, hr, '#3fa35b', lw); };
HATS.labgoggles = (ctx, hx, hy, hr, lw) => {
  noseOn(ctx, hx, hy);
  const y = hy - hr * .62;
  ctx.beginPath(); ctx.arc(hx, hy, hr * 1.01, Math.PI + .55, -.55); ctx.lineWidth = .03; ctx.strokeStyle = '#3d4349'; ctx.stroke();
  for (const sx of [-1, 1]) { rrect(ctx, hx + sx * hr * .42 - hr * .3, y - hr * .2, hr * .6, hr * .4, hr * .16); fillStroke(ctx, '#bfe9f7', lw); ellipse(ctx, hx + sx * hr * .42 - hr * .1, y - hr * .06, hr * .08, hr * .05, -.4); ctx.fillStyle = '#fff'; ctx.fill(); }
};
HATS.volband = (ctx, hx, hy, hr, lw) => { noseOn(ctx, hx, hy); drawBandana(ctx, hx, hy, hr, '#7a4bc4', '#f2b52a', lw); };
const labCoat = (ctx, { tTop }) => {
  ctx.fillStyle = '#9fd0e8'; path(ctx, [[-.04, tTop], [.04, tTop], [0, tTop + .1]]); ctx.fill();
  ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.lineWidth = .008; ctx.beginPath(); ctx.moveTo(0, tTop + .1); ctx.lineTo(0, -.27); ctx.stroke();
  rrect(ctx, .03, tTop + .12, .06, .05, .01); ctx.fillStyle = 'rgba(34,28,34,.12)'; ctx.fill();
  line(ctx, .05, tTop + .1, .05, tTop + .15, .008, '#2f63c9');
};
const YOU = { cols: ['#f2b52a', '#f2b52a'], hat: 'greencap', belt: false };
const SCI = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'labgoggles', belt: false, outfit: labCoat };
const VOL = { cols: ['#7a4bc4', '#f6f1e8'], hat: 'volband', belt: false };
// hand target (character units) that covers one nostril: side -1 = screen-left nostril, +1 = screen-right
const NOSTRIL = side => [side * .012, -.722];

// the covering hand drawn over the face (the house head is drawn over the arms): forearm across the cheek, hand on the nostril
function coverHand(ctx, x, y, s, side, a = 1) {
  if (a <= 0) return; const [nx, ny] = NOSTRIL(side), hx = x + nx * s, hy = y + ny * s;
  const sx = x + side * .2 * s, sy = y - .6 * s;
  ctx.save(); ctx.globalAlpha = clamp(a);
  line(ctx, lerp(sx, hx, 1 - a), lerp(sy, hy, 1 - a), hx, hy, .028 * s, INK);
  circle(ctx, hx, hy, .034 * s); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
// ---------- places ----------
// sunny park: ground line y 1000, path, flower bed; near foreground below the caption band
function park(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .25); drawSky(ctx, '#3ea6ee', '#c9ecfb', -300, 900);
  drawSun(ctx, 880, 240, 62, t, .8);
  drawCloud(ctx, 180 + (t * 9) % 240, 210, 82, 3, .95); drawCloud(ctx, 700 + (t * 6) % 200, 130, 58, 5, .95);
  applyCam(ctx, cam, .55);
  ctx.fillStyle = '#7cc46a'; ctx.beginPath(); ctx.moveTo(-900, 900);
  for (let x = -900; x <= 2000; x += 40) ctx.lineTo(x, 780 - 60 * Math.sin(x * .004 + 1) - 25 * Math.sin(x * .011));
  ctx.lineTo(2000, 900); ctx.closePath(); fillStroke(ctx, null, 0); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.45)'; ctx.stroke();
  for (const [x, r, s] of [[-120, 60, 1], [60, 48, 2], [420, 44, 3], [640, 56, 4], [1000, 62, 5], [1180, 50, 6]]) treeTop(ctx, x, 860, r, s, .6);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-900, 880, 2900, 1600); line(ctx, -900, 880, 2000, 880, 5, 'rgba(34,28,34,.35)');
  ctx.fillStyle = '#ecd9a8'; ctx.beginPath(); ctx.moveTo(-900, 1010); ctx.quadraticCurveTo(540, 940, 2000, 1010); ctx.lineTo(2000, 1110); ctx.quadraticCurveTo(540, 1040, -900, 1110); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(34,28,34,.3)'; ctx.stroke();
  if (o.flowers !== false) for (let i = 0; i < 7; i++) flower(ctx, 760 + i * 44, 930 + (i % 2) * 14, 14, ['#ff6b8a', '#ffd23a', '#ffffff', '#ff8a2a'][i % 4]);
  // near foreground below the caption band
  for (let i = 0; i < 8; i++) { const x = -200 + i * 220, y = 1580 + (i % 2) * 40; treeTop(ctx, x, y, 110, i + 30, 1); }
  for (let i = 0; i < 12; i++) flower(ctx, -60 + i * 110, 1360 + (i % 3) * 40, 20, ['#ff6b8a', '#ffd23a', '#ffffff'][i % 3]);
  foreground(ctx, 0, 1270, 1, 7);
  if (o.bench) { rrect(ctx, o.bench - 200, 930, 400, 26, 10); fillStroke(ctx, '#a0663a', 6); rrect(ctx, o.bench - 200, 870, 400, 24, 10); fillStroke(ctx, '#a0663a', 6); line(ctx, o.bench - 170, 956, o.bench - 170, 1010, 10); line(ctx, o.bench + 170, 956, o.bench + 170, 1010, 10); }
}
function flower(ctx, x, y, r, col) {
  line(ctx, x, y, x, y + r * 2.2, r * .35, '#3f8a3a');
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(ctx, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, r * .62); fillStroke(ctx, col, r * .16); }
  circle(ctx, x, y, r * .5); fillStroke(ctx, '#f2a52a', r * .16);
}
// lab: mint wall, window, shelf of bottles, bench top at y 1000, bench front (drawers) below the caption band
function lab(ctx, cam, t) {
  applyCam(ctx, cam, .4);
  ctx.fillStyle = '#cfeee3'; ctx.fillRect(-900, -900, 2900, 2100);
  for (let x = -900; x < 2000; x += 120) line(ctx, x, -900, x, 1000, 3, 'rgba(60,120,100,.12)');
  rrect(ctx, 660, 180, 300, 250, 10); fillStroke(ctx, '#9fdcf5', 7);
  ctx.save(); rrect(ctx, 660, 180, 300, 250, 10); ctx.clip(); drawCloud(ctx, 760 + (t * 8) % 120, 280, 48, 4, .95); drawSun(ctx, 900, 230, 28, t, .5); ctx.restore();
  line(ctx, 810, 180, 810, 430, 6); line(ctx, 660, 305, 960, 305, 6);
  rrect(ctx, 90, 470, 300, 22, 8); fillStroke(ctx, '#f6f1e8', 6);
  for (let i = 0; i < 5; i++) { rrect(ctx, 110 + i * 56, 410 - (i % 2) * 20, 34, 60 + (i % 2) * 20, 6); fillStroke(ctx, ['#e0392f', '#f2b52a', '#3fa35b', '#7a4bc4', '#2f63c9'][i], 4); }
  applyCam(ctx, cam, 1);
  rrect(ctx, -400, 990, 1880, 40, 8); fillStroke(ctx, '#e8e2d6', 6);
  ctx.fillStyle = '#8fb3c9'; ctx.fillRect(-400, 1030, 1880, 1200); line(ctx, -400, 1030, 1500, 1030, 6);
  for (let i = 0; i < 6; i++) for (const y of [1290, 1510]) { rrect(ctx, -300 + i * 300, y, 260, 180, 10); fillStroke(ctx, '#a6c6d8', 6); rrect(ctx, -300 + i * 300 + 100, y + 20, 60, 16, 8); fillStroke(ctx, '#e8c04a', 4); }
}

// ---------- props ----------
function smellDot(ctx, x, y, r, col, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  circle(ctx, x, y, r); fillStroke(ctx, col, Math.max(2, r * .22));
  circle(ctx, x - r * .32, y - r * .32, r * .3); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); ctx.restore();
}
// cut-away card of a nose seen from the front. sw: swelling of the screen-right passage (0..1); the left gets 1 - sw.
// o: { t, blood 0..1, a, tilt }
function nosePanel(ctx, cx, cy, s, sw, o = {}) {
  const a = o.a == null ? 1 : o.a; if (a <= 0) return; const t = o.t || 0;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(cx, cy); const k = s * (.85 + .15 * backOut(clamp(a))); ctx.scale(k, k); ctx.rotate(o.tilt || 0);
  rrect(ctx, -200, -268, 400, 536, 36); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.save(); ctx.translate(10, 14); ctx.fill(); ctx.restore();
  rrect(ctx, -200, -268, 400, 536, 36); fillStroke(ctx, '#fff7e8', 10);
  ctx.save(); rrect(ctx, -190, -258, 380, 516, 30); ctx.clip();
  ctx.fillStyle = '#dff3fb'; ctx.fillRect(-200, -268, 400, 536);
  // nose skin
  const nose = () => { ctx.beginPath(); ctx.moveTo(-46, -270); ctx.lineTo(46, -270); ctx.bezierCurveTo(70, -80, 180, 60, 178, 170); ctx.quadraticCurveTo(176, 238, 100, 236); ctx.lineTo(-100, 236); ctx.quadraticCurveTo(-176, 238, -178, 170); ctx.bezierCurveTo(-180, 60, -70, -80, -46, -270); ctx.closePath(); };
  nose(); fillStroke(ctx, '#f6dcc4', 8);
  // two passages (light air channels) separated by the septum
  const SW = { '-1': 1 - sw, '1': sw };  // swelling per side
  for (const side of [-1, 1]) {
    const inner = 14, outer = y => 40 + (y + 240) * .42;  // outer wall x grows toward the bottom
    const ch = () => { ctx.beginPath(); ctx.moveTo(side * inner, -250); ctx.lineTo(side * inner, 200); ctx.lineTo(side * outer(200), 200); ctx.lineTo(side * outer(-250), -250); ctx.closePath(); };
    ch(); ctx.fillStyle = '#fff3f0'; ctx.fill();
    // swollen soft tissue along the outer wall, with blood inside
    const sv = SW[side];
    for (let i = 0; i < 5; i++) {
      const y = -200 + i * 90, ox = side * outer(y), r = 8 + 68 * sv * (1 + .04 * Math.sin(t * 4 + i));
      ellipse(ctx, ox - side * r * .35, y, r, 40 + 14 * sv); fillStroke(ctx, '#f08a9a', 6);
      if (sv > .5 && (o.blood || 0) > 0) for (let j = 0; j < 3; j++) { const pu = .5 + .5 * Math.sin(t * 7 + i + j * 2); circle(ctx, ox - side * r * (.35 + .3 * (j - 1) * .5), y - 14 + j * 14, (6 + 4 * pu) * o.blood); ctx.fillStyle = '#d42b3c'; ctx.fill(); }
    }
    // air dots rising: many and fast in the open side, few and slow in the narrow side
    const open = 1 - sv, n = Math.round(3 + 9 * open), v = .25 + 1.1 * open;
    for (let i = 0; i < n; i++) {
      const ph = (t * v + i / n) % 1, y = 190 - ph * 440;
      const gapOuter = outer(y) - (8 + 68 * sv) * 1.2 - 8, gx = inner + 14 + Math.max(0, gapOuter - inner - 14) * (.5 + .3 * Math.sin(i * 2.3 + t * 2));
      circle(ctx, side * gx, y, 8 + 3 * open); fillStroke(ctx, '#ffffff', 3, '#5bb6e0');
    }
    // nostril hole at the bottom
    ellipse(ctx, side * 80, 214, 54, 20); fillStroke(ctx, '#7a3a44', 6);
  }
  rrect(ctx, -16, -260, 32, 470, 12); fillStroke(ctx, '#f6dcc4', 6);  // septum
  ctx.restore();
  rrect(ctx, -200, -268, 400, 536, 36); fillStroke(ctx, null, 10);
  ctx.restore();
}
function flask(ctx, x, y, s, t, nG = 5, nP = 5, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const body = () => { ctx.beginPath(); ctx.moveTo(-26, -150); ctx.lineTo(26, -150); ctx.lineTo(26, -80); ctx.lineTo(90, 30); ctx.quadraticCurveTo(100, 60, 70, 62); ctx.lineTo(-70, 62); ctx.quadraticCurveTo(-100, 60, -90, 30); ctx.lineTo(-26, -80); ctx.closePath(); };
  body(); fillStroke(ctx, 'rgba(225,245,255,.92)', 7);
  ctx.save(); body(); ctx.clip();
  const R = rng(9);
  for (let i = 0; i < nG + nP; i++) { const a = R() * TAU + t * (1.5 + R()), rr = 20 + R() * 45; smellDot(ctx, Math.cos(a) * rr, 18 + Math.sin(a) * rr * .45, 11, i < nG ? MINT : OTHER, o.fill == null ? 1 : clamp(o.fill * (nG + nP) - i)); }
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-60, -70, 14, 110);
  ctx.restore();
  body(); fillStroke(ctx, null, 7);
  rrect(ctx, -34, -166, 68, 20, 8); fillStroke(ctx, '#d9e3ea', 6);
  // wisps out of the neck
  if (o.wisp) for (let i = 0; i < 2; i++) { const ph = (t * .8 + i * .5) % 1, c = i ? OTHER : MINT; ctx.save(); ctx.globalAlpha = (1 - ph) * o.wisp; ctx.beginPath(); ctx.moveTo(0, -170); ctx.bezierCurveTo(30 * (i ? -1 : 1), -200 - ph * 60, -20 * (i ? -1 : 1), -240 - ph * 90, 10 * (i ? -1 : 1), -280 - ph * 120); ctx.lineWidth = 12; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
// smell cloud with dots: g green and p purple dots; tint 0 = green-leaning, 1 = purple-leaning
function smellCloud(ctx, x, y, s, g, p, t, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const tint = p / Math.max(1, g + p);
  drawCloud(ctx, x, y, s, 11, 1);
  ctx.save(); cloudShape(ctx, x, y, s, 11); ctx.clip(); ctx.fillStyle = tint > .5 ? `rgba(155,93,229,${.18 + .25 * (tint - .5)})` : `rgba(47,199,126,${.18 + .25 * (.5 - tint)})`; ctx.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s); ctx.restore();
  const R = rng(21), n = g + p;
  for (let i = 0; i < n; i++) { const dx = (R() - .5) * 2 * s, dy = (R() - .6) * .6 * s; smellDot(ctx, x + dx + Math.sin(t * 2 + i) * 6, y + dy + Math.cos(t * 2.3 + i) * 5, s * .11, i < g ? MINT : OTHER); }
  ctx.restore();
}
function clock(ctx, x, y, r, hrs) {
  circle(ctx, x, y + 6, r + 8); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  circle(ctx, x, y, r + 10); fillStroke(ctx, '#e0392f', 8);
  circle(ctx, x, y, r); fillStroke(ctx, '#fffaf0', 6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92, i % 3 ? 4 : 8); }
  const ah = hrs / 12 * TAU - Math.PI / 2, am = hrs * TAU - Math.PI / 2;
  line(ctx, x, y, x + Math.cos(ah) * r * .5, y + Math.sin(ah) * r * .5, 12);
  line(ctx, x, y, x + Math.cos(am) * r * .78, y + Math.sin(am) * r * .78, 8, '#e0392f');
  circle(ctx, x, y, 9); fillStroke(ctx, INK, 0);
}
function sniffLines(ctx, x, y, a, sc = 1) {   // little curved air lines rising into a nostril at (x, y)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 3; i++) { const dx = (i - 1) * 18 * sc; ctx.beginPath(); ctx.moveTo(x + dx * 2, y + 70 * sc); ctx.quadraticCurveTo(x + dx * 1.5, y + 35 * sc, x + dx * .4, y + 10 * sc); ctx.lineWidth = 6 * sc; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}
// head position of a standing figure (feet x, y, size s)
const headOf = (x, y, s) => [x, y - .765 * s, .19 * s];
function questionMark(ctx, x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); text(ctx, '?', x, y, s, '#ffd23a', INK, s * .12, 'Poppins', 800); ctx.restore(); }

// ================= shots =================
// S01 (L01): park; YOU breathing in; the nose card beside: a thick fast stream up the left, a trickle up the right
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 640, 1.04 + lt * .03, dr[0], dr[1]);
  park(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const inhale = .5 + .5 * Math.sin(lt * 2.2);
  drawStick(ctx, C(YOU, { x: 290, y: 1000, s: 620, lean: -.04 * inhale, arms: { L: [.35, -.2], R: [.35, -.2] },
    face: { eyes: 'happy', mouth: 'flat', look: [.2, -.2] } }));
  const [hx, hy] = headOf(290, 1000, 620);
  sniffLines(ctx, hx, hy + 30, .6 + .4 * inhale, 1.2);
  // air wisps drifting toward the nose
  for (let i = 0; i < 4; i++) { const ph = (lt * .6 + i / 4) % 1; circle(ctx, lerp(hx - 60 + i * 30, hx, ph), lerp(hy + 260, hy + 40, ph), 9); ctx.fillStyle = `rgba(255,255,255,${(1 - ph) * .9})`; ctx.fill(); }
  const pop = ramp(t, wk(1, 'more') - .1, .25) * (1 - ramp(t, wk(1, 'more') + .5, .4));
  nosePanel(ctx, 735, 540, .88, 1, { t, a: 1 });
  if (pop > 0) { ctx.save(); ctx.globalAlpha = pop; ctx.lineWidth = 14; ctx.strokeStyle = '#ffd23a'; ellipse(ctx, 735 - 52, 560, 80, 220); ctx.stroke(); ctx.restore(); }
  line(ctx, hx + 70, hy + 20, 735 - 176, 540 + 60, 6, 'rgba(34,28,34,.5)');
} });
// S02 (L02): close on the card; the right passage's soft tissue puffs up on "swollen", blood pulses on "blood"
SHOTS.push({ start: S[1], end: S[2], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.02 + lt * .02, dr[0], dr[1]);
  park(ctx, cam, t); wash(ctx, .35, '#e8f6ff');
  applyCam(ctx, cam, 1);
  const sw = lerp(.55, 1, kf(t, [[wk(2, 'swollen') - .1, 0], [wk(2, 'swollen') + .35, 1, backOut]]));
  nosePanel(ctx, 540, 620, 1.45, sw, { t, blood: ramp(t, wk(2, 'blood') - .1, .3) });
  const glow = ramp(t, wk(2, 'narrowed') - .1, .3) * (1 - ramp(t, wk(2, 'soft'), .3));
  if (glow > 0) { ctx.save(); ctx.globalAlpha = glow; ctx.lineWidth = 16; ctx.strokeStyle = '#ffd23a'; ellipse(ctx, 540 + 110, 650, 120, 300); ctx.stroke(); ctx.restore(); }
} });
// S03 (L03): YOU reads on a bench; a park clock races a few hours; the swelling and the fast stream swap sides
SHOTS.push({ start: S[2], end: S[3], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.0 + lt * .025, dr[0] - 10 * lt, dr[1]);
  park(ctx, cam, t, { bench: 300 });
  applyCam(ctx, cam, 1);
  const hrs = 3 + 3 * kf(t, [[wk(3, 'every'), 0], [wk(3, 'swap') + .2, 1]]);
  rrect(ctx, 122, 460, 16, 460, 6); fillStroke(ctx, '#3d4349', 6); clock(ctx, 130, 400, 74, hrs);
  // YOU sitting, holding an open book, not noticing
  drawStick(ctx, C(YOU, { x: 330, y: 930, s: 560, legs: { L: [1.45, -1.45], R: [1.35, -1.4] },
    arms: { L: { ik: [-.08, -.5] }, R: { ik: [.1, -.5] } }, shadow: false,
    face: { eyes: 'normal', look: [.1, .8], mouth: 'smile', blink: blinkAt(lt, 1.6) } }));
  const flip = ramp(t, wk(3, 'notice') - .1, .25);
  const bx = 330, by = 930 - .5 * 560;
  rrect(ctx, bx - 70, by - 6, 140, 90, 8); fillStroke(ctx, '#e0392f', 6);
  rrect(ctx, bx - 62, by - 14, 60, 84, 4); fillStroke(ctx, '#fffaf0', 4); rrect(ctx, bx + 2, by - 14, 60 * (1 - flip * 2 > -1 ? Math.abs(1 - flip * 2) : 1), 84, 4); fillStroke(ctx, '#fffaf0', 4);
  const sw = 1 - kf(t, [[wk(3, 'two'), 0], [wk(3, 'swap') + .3, 1]]);
  nosePanel(ctx, 760, 560, .8, sw, { t });
  const arrA = ramp(t, wk(3, 'sides'), .3) * (1 - ramp(t, wk(3, 'and'), .3));
  if (arrA > 0) { ctx.save(); ctx.globalAlpha = arrA; arcArrow(ctx, 760, 300, 110, .5, Math.PI * 1.15, Math.PI * 1.85, 1, '#ffd23a', 14); ctx.restore(); }
} });
// S04 (L04): YOU stands and shrugs at the lopsided card; a question mark pops on "purpose"
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 660, 1.08 - lt * .02, dr[0], dr[1]);
  park(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const sh = kf(t, [[wk(4, 'looked'), 0], [wk(4, 'looked') + .3, 1, backOut]]);
  drawStick(ctx, C(YOU, { x: 330, y: 1000, s: 620, arms: { L: [lerp(.3, 1.9, sh), lerp(-.1, -1.9, sh)], R: [lerp(.3, 1.9, sh), lerp(-.1, -1.9, sh)] },
    headTilt: -.12 * sh, face: { eyes: 'normal', look: [.7, -.3], mouth: sh > .5 ? 'flat' : 'smile', browUp: sh, brow: true } }));
  const tilt = .14 * Math.sin(lt * 2.4) * ramp(t, wk(4, 'quirk') - .1, .3);
  nosePanel(ctx, 770, 590, .78, 1, { t, tilt });
  questionMark(ctx, 770, 240, 150, ramp(t, wk(4, 'purpose') - .05, .25));
} });
// S05 (L05): lab; SCI holds up a flask; green and purple dots pour in on "two smells"; volunteers wait as silhouettes
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.0 + lt * .03, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  // waiting volunteers: faceless silhouettes on a bench at the back right
  rrect(ctx, 600, 880, 440, 22, 8); fillStroke(ctx, '#b07a4a', 5);
  const vin = ramp(t, wk(5, 'volunteers') - .2, .4);
  for (let i = 0; i < 5; i++) drawStick(ctx, { x: 640 + i * 90, y: 990 - 20 * (1 - vin) * (i % 2), s: 250, sil: '#8e86a8', alpha: vin, legs: { L: [1.4, -1.4], R: [1.4, -1.4] }, arms: { L: [.2, -.4], R: [.2, -.4] } });
  const up = kf(t, [[S[4], .3], [S[4] + .5, 1, backOut]]);
  drawStick(ctx, C(SCI, { x: 300, y: 1000, s: 600, arms: { L: [.3, -.15], R: { ik: [.26, lerp(-.5, -.82, up)] } },
    face: { eyes: 'normal', look: [.6, -.5], mouth: 'smile', blink: blinkAt(lt, 2.2) } }));
  const fx = 300 + .26 * 600, fy = 1000 - lerp(.5, .82, up) * 600;
  flask(ctx, fx + 20, fy - 30, 1.05, t, 5, 5, { fill: ramp(t, wk(5, 'two') - .2, .8), wisp: ramp(t, wk(5, 'smells'), .3) });
  label(ctx, 'Sobel et al., Nature 1999', 110, 300, ramp(t, wk(5, 'stanford') - .05, .25));
  label(ctx, '20 volunteers', 590, 780, ramp(t, wk(5, '20'), .25));
} });
// S06 (L06): a balance: five green dots against five purple; the beam settles level and "=" pops on "equal"
SHOTS.push({ start: S[5], end: S[6], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 700, 1.15 + lt * .04, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const eq = wk(6, 'equal'), ang = .18 * Math.cos(lt * 5) * (1 - clamp((t - S[5]) / Math.max(.3, eq - S[5])));
  const bx = 540, by = 560;
  rrect(ctx, bx - 110, 970, 220, 30, 10); fillStroke(ctx, '#5b6168', 6); rrect(ctx, bx - 16, by, 32, 420, 8); fillStroke(ctx, '#a7adb3', 6);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(ang); rrect(ctx, -300, -14, 600, 28, 12); fillStroke(ctx, '#e8c04a', 6); ctx.restore();
  for (const side of [-1, 1]) {
    const px = bx + side * 290 * Math.cos(ang), py = by + side * 290 * Math.sin(ang);
    line(ctx, px, py, px - 90, py + 190, 5); line(ctx, px, py, px + 90, py + 190, 5);
    ctx.beginPath(); ctx.moveTo(px - 120, py + 190); ctx.quadraticCurveTo(px, py + 270, px + 120, py + 190); ctx.closePath(); fillStroke(ctx, '#d9e3ea', 6);
    for (let i = 0; i < 5; i++) smellDot(ctx, px - 64 + i * 32, py + 178 - (i % 2) * 22, 20, side < 0 ? MINT : OTHER, ramp(t, S[5] + i * .08 + (side > 0 ? .2 : 0), .2));
  }
  circle(ctx, bx, by, 22); fillStroke(ctx, '#5b6168', 6);
  const e = ramp(t, eq - .05, .25);
  if (e > 0) { ctx.save(); ctx.globalAlpha = e; ctx.translate(bx, by + 250); ctx.scale(.8 + .2 * backOut(e), .8 + .2 * backOut(e)); text(ctx, '=', 0, 0, 170, '#ffd23a', INK, 18, 'Poppins', 800); ctx.restore(); }
} });
// S07 (L07): SCI shows VOL a card whose mix bar keeps shuffling (what the volunteers were told)
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.02 + lt * .03, dr[0] + 12 * lt, dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 700, 870, 180, 22, 8); fillStroke(ctx, '#5b6168', 6); line(ctx, 730, 892, 720, 1000, 10); line(ctx, 850, 892, 860, 1000, 10);
  drawStick(ctx, C(VOL, { x: 790, y: 870, s: 520, flip: -1, legs: { L: [1.45, -1.45], R: [1.35, -1.4] }, shadow: false, arms: { L: [.3, -.3], R: [.3, -.3] },
    face: { eyes: 'normal', look: [.8, -.2], mouth: 'smile', browUp: ramp(t, wk(7, 'changed'), .3) } }));
  drawStick(ctx, C(SCI, { x: 250, y: 1000, s: 600, arms: { L: [.3, -.15], R: { ik: [.3, -.66] } }, face: { eyes: 'normal', look: [.8, 0], mouth: 'smile' } }));
  const cx = 250 + .3 * 600 + 110, cy = 1000 - .66 * 600 - 40;
  rrect(ctx, cx - 120, cy - 90, 240, 180, 14); fillStroke(ctx, '#fffaf0', 7);
  const k = wk(7, 'changed');
  const sh = t < k ? .5 : [.5, .25, .72, .35, .62][Math.min(4, Math.floor((t - k) / .32))];
  rrect(ctx, cx - 95, cy - 20, 190, 50, 10); fillStroke(ctx, OTHER, 5);
  ctx.save(); rrect(ctx, cx - 95, cy - 20, 190, 50, 10); ctx.clip(); ctx.fillStyle = MINT; ctx.fillRect(cx - 95, cy - 20, 190 * sh, 50); ctx.restore();
  rrect(ctx, cx - 95, cy - 20, 190, 50, 10); fillStroke(ctx, null, 5);
  questionMark(ctx, cx, cy - 55, 60, 1);
} });
// S08 (L08): VOL covers one nostril and sniffs the flask SCI's hand holds up, then swaps to the other side on "then"
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 600, 1.1 + lt * .03, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const sw = wk(8, 'then'), second = t >= sw;
  const side = second ? -1 : 1;
  const x = 470, y = 1000, s = 820;
  const reach = ramp(t, second ? sw : S[7], .3);
  const arms = side > 0 ? { L: [.3, -.2], R: { ik: [lerp(.2, NOSTRIL(1)[0], reach), lerp(-.45, NOSTRIL(1)[1], reach)] } }
                        : { R: [.3, -.2], L: { ik: [lerp(-.2, NOSTRIL(-1)[0], reach), lerp(-.45, NOSTRIL(-1)[1], reach)] } };
  drawStick(ctx, C(VOL, { x, y, s, arms, face: { eyes: 'normal', look: [.5, .7], mouth: 'flat' } }));
  coverHand(ctx, x, y, s, side, reach);
  const [hx, hy, hr] = headOf(x, y, s);
  // SCI's hand comes in from the right holding the flask under the nose (no face)
  const fx = hx + 215, fy = hy + 265;
  line(ctx, 1200, fy + 160, fx + 70, fy + 40, 64); line(ctx, 1200, fy + 160, fx + 70, fy + 40, 50, '#f7f5ef');
  flask(ctx, fx, fy, .9, t, 5, 5, { wisp: 1 });
  circle(ctx, fx + 56, fy + 36, 18); ctx.fillStyle = INK; ctx.fill();
  const sn = Math.max(ramp(t, wk(8, 'sniffed') - .05, .2) * (1 - ramp(t, wk(8, 'sniffed') + .6, .3)), second ? ramp(t, wk(8, 'other') - .2, .2) : 0);
  sniffLines(ctx, hx - side * .012 * s, hy + .045 * s, sn, 1.4);
} });
// S09 (L09): VOL sniffs with the open nostril: the smell cloud leans green; the inset card shows which side is open
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 640, 1.05 + lt * .03, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const x = 330, y = 1000, s = 640;
  drawStick(ctx, C(VOL, { x, y, s, arms: { L: [.3, -.2], R: { ik: NOSTRIL(1) } }, face: { eyes: 'happy', mouth: 'smile' } }));
  coverHand(ctx, x, y, s, 1);
  const [hx, hy] = headOf(x, y, s);
  sniffLines(ctx, hx - .012 * s, hy + .045 * s, .8, 1.1);
  const g = ramp(t, wk(9, 'minty') - .1, .4);
  smellCloud(ctx, 360, 300, 140, Math.round(5 + 2 * g), Math.round(5 - 1 * g), t, ramp(t, S[8], .3));
  const big = ramp(t, wk(9, 'stronger') - .05, .2) * (1 - ramp(t, wk(9, 'stronger') + .4, .3));
  if (big > 0) { ctx.save(); ctx.globalAlpha = big; ctx.lineWidth = 12; ctx.strokeStyle = MINT; ellipse(ctx, 360, 300, 215, 110); ctx.stroke(); ctx.restore(); }
  nosePanel(ctx, 790, 560, .7, 1, { t });
  ctx.save(); ctx.globalAlpha = ramp(t, wk(9, 'wide') - .1, .3); line(ctx, 790 - 52, 560 + 150, 790 - 52, 560 + 240, 0); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd23a'; ellipse(ctx, 790 - 38, 590, 56, 160); ctx.stroke(); ctx.restore();
} });
// S10 (L10): VOL sniffs with the narrow side: the cloud leans purple; SCI's clipboard fills 17 of 20 boxes purple
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 640, 1.02 + lt * .025, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const x = 280, y = 1000, s = 600;
  drawStick(ctx, C(VOL, { x, y, s, arms: { R: [.3, -.2], L: { ik: NOSTRIL(-1) } }, face: { eyes: 'normal', look: [0, -.6], mouth: 'o' } }));
  coverHand(ctx, x, y, s, -1);
  const [hx, hy] = headOf(x, y, s);
  sniffLines(ctx, hx + .012 * s, hy + .045 * s, .8, 1.05);
  const p = ramp(t, wk(10, 'other') - .2, .4);
  smellCloud(ctx, 320, 290, 140, Math.round(5 - 1 * p), Math.round(5 + 2 * p), t, 1);
  drawStick(ctx, C(SCI, { x: 840, y: 1000, s: 560, flip: -1, arms: { L: { ik: [.34, -.3] }, R: { ik: [.3, -.24] } }, face: { eyes: 'normal', look: [.3, .7], mouth: 'flat' } }));
  // clipboard
  const cx = 630, cy = 830;
  rrect(ctx, cx - 110, cy - 140, 220, 280, 14); fillStroke(ctx, '#a0663a', 7); rrect(ctx, cx - 92, cy - 118, 184, 244, 8); fillStroke(ctx, '#fffaf0', 5);
  rrect(ctx, cx - 36, cy - 152, 72, 28, 8); fillStroke(ctx, '#a7adb3', 5);
  const n = Math.floor(17 * kf(t, [[wk(10, '17'), 0], [wk(10, 'smelled'), 1]], x => x));
  for (let i = 0; i < 20; i++) { const bx = cx - 75 + (i % 4) * 40, by = cy - 95 + Math.floor(i / 4) * 44; rrect(ctx, bx, by, 30, 30, 6); fillStroke(ctx, i < n ? OTHER : i >= 17 && t > wk(10, 'smelled') ? MINT : '#ffffff', 4); }
  label(ctx, '17 of 20', 600, 330, ramp(t, wk(10, '17'), .25));
} });
// S11 (L11): a wall clock races on "hours"; the card's swelling swaps sides; the two smell clouds under it swap colours
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 620, 1.0 + lt * .03, dr[0], dr[1]);
  lab(ctx, cam, t); wash(ctx, .25, '#ffffff');
  applyCam(ctx, cam, 1);
  clock(ctx, 190, 330, 90, 2 + 4 * kf(t, [[wk(11, 'hours'), 0], [wk(11, 'swapped'), 1]]));
  const sw = 1 - kf(t, [[wk(11, 'airflow'), 0], [wk(11, 'sides') + .2, 1]]);
  nosePanel(ctx, 600, 560, 1.0, sw, { t });
  const f = kf(t, [[wk(11, 'flipped') - .1, 0], [wk(11, 'flipped') + .4, 1]]);
  smellCloud(ctx, 470, 930, 95, Math.round(lerp(6, 3, f)), Math.round(lerp(3, 6, f)), t, 1);
  smellCloud(ctx, 740, 930, 95, Math.round(lerp(3, 6, f)), Math.round(lerp(6, 3, f)), t, 1);
} });
// ---- inside the nose: the wet lining (S12-S14) ----
// air channel above, pink lining with a glossy wet layer at y 760-1000, smell cells with little hairs on it
const CELLS = Array.from({ length: 11 }, (_, i) => -40 + i * 110);
function lining(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .4);
  const g = ctx.createLinearGradient(0, -200, 0, 900); g.addColorStop(0, '#cdeefb'); g.addColorStop(1, '#f2fbff'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 2000);
  ctx.fillStyle = '#f7b7c0'; ctx.beginPath(); ctx.moveTo(-900, 300); for (let x = -900; x <= 2000; x += 40) ctx.lineTo(x, 250 + 30 * Math.sin(x * .01 + 1)); ctx.lineTo(2000, -900); ctx.lineTo(-900, -900); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(34,28,34,.3)'; ctx.stroke();
  applyCam(ctx, cam, 1);
  const surf = x => 800 + 18 * Math.sin(x * .012 + 1);
  ctx.beginPath(); ctx.moveTo(-600, 2400); for (let x = -600; x <= 1700; x += 20) ctx.lineTo(x, surf(x)); ctx.lineTo(1700, 2400); ctx.closePath(); fillStroke(ctx, '#f08a9a', 8);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(200,60,90,.25)'; ctx.fillRect(-600, 1060, 2300, 1400);
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-500 + i * 300, 1300); ctx.bezierCurveTo(-400 + i * 300, 1400, -300 + i * 300, 1500, -200 + i * 300, 1700); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(212,43,60,.5)'; ctx.stroke(); }
  ctx.restore();
  // wet layer
  ctx.save(); ctx.globalAlpha = .55; ctx.beginPath(); ctx.moveTo(-600, surf(-600) - 40); for (let x = -600; x <= 1700; x += 20) ctx.lineTo(x, surf(x) - 40 - 6 * Math.sin(x * .03 + t * 2)); for (let x = 1700; x >= -600; x -= 20) ctx.lineTo(x, surf(x)); ctx.closePath(); ctx.fillStyle = '#bfe9f7'; ctx.fill(); ctx.restore();
  for (let i = 0; i < 9; i++) { ellipse(ctx, -300 + i * 240, surf(-300 + i * 240) - 28, 30, 6, -.1); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); }
  // smell cells: a bulb in the lining with hairs up into the wet layer; lit = glow colour
  CELLS.forEach((x, i) => {
    const y = surf(x) + 60, lit = o.lit ? o.lit(i) : null;
    if (lit) { ctx.save(); ctx.globalAlpha = lit.a; const gg = ctx.createRadialGradient(x, y - 30, 4, x, y - 30, 90); gg.addColorStop(0, lit.col); gg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gg; ctx.fillRect(x - 90, y - 120, 180, 180); ctx.restore(); }
    for (const d of [-14, 0, 14]) line(ctx, x + d * .3, y - 30, x + d, y - 92, 5, INK);
    ellipse(ctx, x, y, 24, 32); fillStroke(ctx, lit && lit.a > .5 ? '#ffe27a' : '#ffd0d6', 6);
  });
  return surf;
}
function bigArrow(ctx, x, y, L, col, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  path(ctx, [[x, y - 26], [x + L - 70, y - 26], [x + L - 70, y - 60], [x + L, y], [x + L - 70, y + 60], [x + L - 70, y + 26], [x, y + 26]]); fillStroke(ctx, col, 8);
  ctx.restore();
}
function airStreaks(ctx, t, speed, n, y0 = 380, y1 = 700, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i * .37) % 1), L = 100 + speed * 120, x = ((t * 300 * speed + i * 397) % 1700) - 300;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + L * .5, y - 12, x + L, y); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(91,182,224,.7)'; ctx.stroke(); }
  ctx.restore();
}
// S12 (L12): green and purple dots drift in over the lining; on "soaks" they start sinking, green fast, purple slow
SHOTS.push({ start: S[11], end: S[12], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.0 + lt * .03, dr[0] - 8 * lt, dr[1]);
  const surf = lining(ctx, cam, t);
  applyCam(ctx, cam, 1);
  airStreaks(ctx, t, .8, 6);
  const sk = wk(12, 'soak');
  for (let i = 0; i < 10; i++) {
    const green = i % 2 === 0, x0 = 120 + i * 85;
    const drop = clamp((t - sk - (i % 3) * .1) / (green ? .7 : 3.2));
    const x = x0 + (t - S[11]) * 40, y = lerp(440 + (i % 3) * 70, surf(x) - 22, easeOut(drop));
    smellDot(ctx, x, y, 24, green ? MINT : OTHER);
  }
  const sp = ramp(t, wk(12, 'speed') - .1, .3);
  
} });
// S13 (L13): fast air: green dots race in and stick all along the lining; the smell cells light up one after another
SHOTS.push({ start: S[12], end: S[13], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.06 + lt * .03, dr[0], dr[1]);
  const go = wk(13, 'quickly') - .2, fastA = wk(13, 'fast');
  const surf = lining(ctx, cam, t, { lit: i => ({ a: clamp((t - go - i * .12) / .25), col: 'rgba(47,199,126,.9)' }) });
  applyCam(ctx, cam, 1);
  airStreaks(ctx, t, 2.2 + 1.2 * ramp(t, fastA, .3), 9);
  for (let i = 0; i < CELLS.length; i++) {
    const x = CELLS[i], arr = go + i * .12, p = clamp((t - (arr - .5)) / .5);
    if (p <= 0) { smellDot(ctx, lerp(-100, x, (t - S[12]) / Math.max(.1, arr - .5 - S[12])), 480 + (i % 3) * 60, 24, MINT); continue; }
    smellDot(ctx, x, lerp(480 + (i % 3) * 60, surf(x) - 24, easeOut(p)), 24, MINT);
  }
  label(ctx, 'wide side: fast air', 110, 300, ramp(t, wk(13, 'fast') - .1, .3));
  bigArrow(ctx, 380 + 60 * Math.sin(t * 6), 560, 320, '#5bb6e0', ramp(t, S[12], .2));
} });
// S14 (L14): slower stream: purple dots drift lazily and settle; cells light up purple over a longer stretch
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.1 - lt * .02, dr[0], dr[1]);
  const st = wk(14, 'other');
  const surf = lining(ctx, cam, t, { lit: i => ({ a: clamp((t - st - .6 - Math.abs(i - 5) * .18) / .4), col: 'rgba(155,93,229,.85)' }) });
  applyCam(ctx, cam, 1);
  airStreaks(ctx, t, .5, 4);
  bigArrow(ctx, 420 + 20 * Math.sin(t * 1.5), 560, 180, '#b8dcef', ramp(t, S[13], .2));
  for (let i = 0; i < CELLS.length; i++) {
    const x = CELLS[i] + 30 * Math.sin(t + i), p = clamp((t - st - .3 - Math.abs(i - 5) * .18) / 1.1);
    smellDot(ctx, x, lerp(430 + (i % 3) * 70, surf(x) - 24, ease(p)), 24, OTHER);
  }
  label(ctx, 'narrow side: gentle air', 110, 300, ramp(t, wk(14, 'gently') - .1, .3));
} });
// S15 (L15): park; two nearly matching picture frames of one flower rise from YOU's nostrils to a small brain
SHOTS.push({ start: S[14], end: S[15], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.05 + lt * .025, dr[0], dr[1]);
  park(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const x = 540, y = 1000, s = 560;
  drawStick(ctx, C(YOU, { x, y, s, arms: { L: [.35, -.2], R: [.35, -.2] }, face: { eyes: 'happy', mouth: 'smile' } }));
  const [hx, hy] = headOf(x, y, s);
  const br = ramp(t, wk(15, 'brain') - .1, .3);
  // brain
  if (br > 0) { ctx.save(); ctx.globalAlpha = br; ctx.translate(540, 250); const k = .8 + .2 * backOut(br); ctx.scale(k, k);
    ctx.beginPath(); for (const [bx, by, r] of [[-50, 0, 52], [0, -22, 58], [50, 0, 52], [-22, 30, 44], [24, 30, 44]]) { ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, TAU); }
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#f7a8c0'; ctx.fill();
    for (const d of [-30, 0, 30]) { ctx.beginPath(); ctx.arc(d, 0, 20, .4, 2.6); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(150,40,80,.6)'; ctx.stroke(); }
    ctx.restore(); }
  const fr = ramp(t, wk(15, 'slightly') - .1, .3), dif = ramp(t, wk(15, 'different') - .1, .3);
  for (const side of [-1, 1]) {
    const fx = 540 + side * 280, fy = 520;
    if (br > 0) { ctx.save(); ctx.globalAlpha = br; ctx.setLineDash([16, 14]); line(ctx, hx + side * 8, hy + 20, fx, fy + 110, 6, 'rgba(255,255,255,.95)'); line(ctx, fx, fy - 110, 540 + side * 40, 300, 6, 'rgba(255,255,255,.95)'); ctx.restore(); }
    if (fr <= 0) continue;
    ctx.save(); ctx.globalAlpha = fr; ctx.translate(fx, fy); ctx.rotate(side * .05 * Math.sin(t * 2));
    rrect(ctx, -110, -110, 220, 220, 14); fillStroke(ctx, '#e8c04a', 10);
    rrect(ctx, -88, -88, 176, 176, 8); fillStroke(ctx, side < 0 ? mix('#dff3fb', '#c8f5dc', dif) : mix('#dff3fb', '#e6d6fb', dif), 5);
    const sway = Math.sin(t * 3) * 6;
    flower(ctx, sway, -10, 34, '#ff6b8a');
    ctx.save(); ctx.globalAlpha = .45 * dif; rrect(ctx, -88, -88, 176, 176, 8); ctx.fillStyle = side < 0 ? MINT : OTHER; ctx.globalAlpha = .18 * dif; ctx.fill(); ctx.restore();
    ctx.restore();
  }
} });
// S16 (L16): park wide; smells drift from the flowers, a bread cart and a pine tree into YOU's two streams; YOU smiles
SHOTS.push({ start: S[15], end: S[16], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.12 - lt * .03, dr[0], dr[1]);
  park(ctx, cam, t);
  applyCam(ctx, cam, 1);
  // bread cart (no brand) and a pine tree
  rrect(ctx, 720, 760, 240, 130, 12); fillStroke(ctx, '#e0392f', 7); rrect(ctx, 700, 700, 280, 40, 12); fillStroke(ctx, '#fffaf0', 6);
  for (let i = 0; i < 4; i++) { ellipse(ctx, 760 + i * 52, 740, 26, 14, -.2); fillStroke(ctx, '#d99a4a', 5); }
  circle(ctx, 760, 900, 28); fillStroke(ctx, '#3d4349', 6); circle(ctx, 920, 900, 28); fillStroke(ctx, '#3d4349', 6);
  path(ctx, [[120, 880], [200, 560], [280, 880]]); fillStroke(ctx, '#2f8a4a', 7); rrect(ctx, 188, 880, 24, 50, 6); fillStroke(ctx, '#7b5132', 5);
  const x = 470, y = 1000, s = 560;
  const smile = ramp(t, wk(16, 'smells') - .1, .3);
  drawStick(ctx, C(YOU, { x, y, s, lean: -.03, arms: { L: [.35, -.2], R: [.35, -.2] }, face: { eyes: smile > .5 ? 'happy' : 'normal', look: [.4, -.2], mouth: smile > .5 ? 'grin' : 'smile' } }));
  const [hx, hy] = headOf(x, y, s);
  // smell wisps from three places, each curling into the nose
  const src = [[840, 690, '#d99a4a'], [200, 600, '#2f8a4a'], [850, 920, '#ff6b8a']];
  const on = ramp(t, wk(16, 'helps') - .1, 1.0);
  src.forEach(([sx, sy, col], j) => {
    // cartoon smell trail: a wavy ribbon from the source to the nose, drawn on as "catch" is spoken
    const n = 30, draw = on; ctx.save(); ctx.globalAlpha = .85; ctx.beginPath();
    for (let k = 0; k <= n * draw; k++) { const u = k / n, px = lerp(sx, hx, u) + 18 * Math.sin(u * 14 + t * 5 + j) * (1 - u), py = lerp(sy, hy + 40, u) - 60 * Math.sin(u * Math.PI); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (draw > .02) ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = col; if (draw > .02) ctx.stroke(); ctx.restore();
    for (let i = 0; i < 3; i++) { const ph = (lt * .5 + i / 3 + j * .2) % 1, px = lerp(sx, hx, ph), py = lerp(sy, hy + 40, ph) - 60 * Math.sin(ph * Math.PI);
      ctx.save(); ctx.globalAlpha = on * (1 - Math.abs(ph - .5) * 1.4); circle(ctx, px, py, 14); fillStroke(ctx, col, 4); ctx.restore(); }
  });
  nosePanel(ctx, 820, 330, .45, .8, { t, a: ramp(t, wk(16, 'lopsided') - .1, .3) });
} });

// ---------- sound ----------
sfx('whoosh_soft', wk(1, 'pulling'), .25);
sfx('squish_soft', wk(2, 'swollen'), .3);
sfx('clock_tick_fast', wk(3, 'every'), .25);
sfx('page_flip', wk(3, 'notice'), .3);
sfx('soft_pop', wk(5, 'two'), .3);
sfx('tiny_tick', wk(6, 'equal'), .3);
sfx('flip_tick', wk(7, 'changed'), .25);
sfx('pen_tick', wk(10, '17'), .3);
sfx('sparkle_soft', wk(13, 'quickly'), .3);
sfx('soft_chime', wk(16, 'smells'), .3);
bed('farm_birds', 0, S[4], .12);
bed('near_silent_room_air', S[4], S[11], .12);
bed('farm_birds', S[14], END, .12);
