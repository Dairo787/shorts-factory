// ---------- The Dead Pope On Trial: 16 shots ----------
// Cuts on the first word of a line (same frame as the caption change); extra cuts inside L10 ("and the fingers") and
// L11 ("and days later"). Actions on words with wt(line, word). Faces and key props stay above the caption band (y 1060-1240).
// Cast with faces (3): Formosus (closed eyes; alive only in the L06 flashback), Stephen (red cap and cape), the deacon.
// Everyone else is a silhouette, a hand or a crowd shape. No gore: the finger cut happens behind a comic burst, the
// strangling is never shown (a cell door closes, a candle goes out).
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const SHOTS = [];
const S = [0, L(2), L(3), L(4), L(6), L(7), L(8), L(10), cutAt(wt(10, 6)), L(11), cutAt(wt(11, 7)), L(12), L(13), L(14), L(15), L(16), END];

// ---------- costumes ----------
const GOLD = '#e2b94a', RED = '#c8322c';
// tall white mitre with a gold band and a gold centre strip (Formosus)
HATS.mitre = (ctx, hx, hy, hr, lw, o) => {
  const b = hy - hr * .55, tip = hy - hr * 2.1;
  const m = () => { ctx.beginPath(); ctx.moveTo(hx - hr * .78, b); ctx.quadraticCurveTo(hx - hr * .95, hy - hr * 1.5, hx, tip); ctx.quadraticCurveTo(hx + hr * .95, hy - hr * 1.5, hx + hr * .78, b); ctx.closePath(); };
  m(); ctx.fillStyle = (o && o.mitreCol) || '#fbf8ef'; ctx.fill();
  ctx.save(); m(); ctx.clip(); ctx.fillStyle = GOLD; ctx.fillRect(hx - hr, b - hr * .22, hr * 2, hr * .2); ctx.fillRect(hx - hr * .09, tip, hr * .18, b - tip);
  ctx.fillStyle = 'rgba(30,10,40,.12)'; ctx.fillRect(hx + hr * .3, tip, hr, b - tip); ctx.restore();
  m(); fillStroke(ctx, null, lw);
};
// round red cap with a white fur rim (Stephen)
HATS.camauro = (ctx, hx, hy, hr, lw) => {
  const b = hy - hr * .5;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, b); ctx.quadraticCurveTo(hx - hr * 1.05, hy - hr * 1.55, hx, hy - hr * 1.5); ctx.quadraticCurveTo(hx + hr * 1.05, hy - hr * 1.55, hx + hr * 1.02, b); ctx.closePath(); fillStroke(ctx, RED, lw);
  ctx.save(); ctx.beginPath(); ctx.moveTo(hx - hr, b); ctx.quadraticCurveTo(hx, hy - hr * 1.6, hx + hr, b); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(hx + hr * .3, hy - 2 * hr, hr, 2 * hr); ctx.restore();
  rrect(ctx, hx - hr * 1.08, b - hr * .14, hr * 2.16, hr * .26, hr * .13); fillStroke(ctx, '#fbf8ef', lw);
};
// small black skullcap (the deacon)
HATS.skullcap = (ctx, hx, hy, hr, lw) => {
  ctx.beginPath(); ctx.arc(hx, hy - hr * .05, hr * 1.0, Math.PI + .55, -.55); ctx.quadraticCurveTo(hx, hy - hr * .62, hx - hr * .86, hy - hr * .55); ctx.closePath(); fillStroke(ctx, '#2a2530', lw);
};
// a long robe from the hips to the ankles, drawn over the legs and under the arms
const robe = (col, hem = '#e2b94a') => (ctx, k) => {
  if (k !== 'L') return;
  const r = () => { ctx.beginPath(); ctx.moveTo(-.125, -.34); ctx.lineTo(.125, -.34); ctx.quadraticCurveTo(.2, -.15, .21, -.03); ctx.quadraticCurveTo(0, .0, -.21, -.03); ctx.quadraticCurveTo(-.2, -.15, -.125, -.34); ctx.closePath(); };
  r(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); r(); ctx.clip(); ctx.fillStyle = hem; ctx.fillRect(-.3, -.07, .6, .04); ctx.fillStyle = 'rgba(30,10,40,.14)'; ctx.fillRect(.05, -.4, .3, .5);
  ctx.strokeStyle = 'rgba(30,10,40,.2)'; ctx.lineWidth = .008; for (const x of [-.07, .07]) { ctx.beginPath(); ctx.moveTo(x * .7, -.3); ctx.lineTo(x * 1.3, -.04); ctx.stroke(); } ctx.restore();
  r(); fillStroke(ctx, null, .017);
};
function chasuble(ctx, { tw, tTop }) {   // gold Y-shaped band on the white vestment
  ctx.fillStyle = GOLD; ctx.fillRect(-.022, tTop + .07, .044, .4);
  ctx.save(); ctx.translate(0, tTop + .08); for (const sx of [-1, 1]) { ctx.save(); ctx.rotate(sx * -.75); ctx.fillRect(-.02, -.12, .04, .12); ctx.restore(); } ctx.restore();
}
function stephenTorso(ctx, { tw, tTop }) {   // red cape with a white collar and gold clasp
  ctx.fillStyle = '#fbf8ef'; ctx.fillRect(-tw, tTop - .01, tw * 2, .04);
  ctx.fillStyle = '#a92822'; ctx.fillRect(-.006, tTop + .03, .012, .3);
  circle(ctx, 0, tTop + .06, .018); ctx.fillStyle = GOLD; ctx.fill();
}
function deaconTorso(ctx, { tw, tTop }) {   // white alb with a red stole across the chest
  ctx.save(); ctx.translate(0, tTop + .15); ctx.rotate(-.75); ctx.fillStyle = RED; ctx.fillRect(-.25, -.022, .5, .044); ctx.restore();
}
const FORMOSUS = { cols: ['#fbf6e6', '#fbf6e6'], belt: false, hat: 'mitre', outfit: chasuble, propBehind: robe('#fbf6e6'), shadow: false };
const FORMOSUS_PLAIN = { cols: ['#8f7458', '#8f7458'], belt: false, hat: 'none', propBehind: robe('#8f7458', '#6e573f'), shadow: false };
const STEPHEN = { cols: [RED, RED], belt: false, hat: 'camauro', outfit: stephenTorso, propBehind: robe(RED, GOLD) };
const DEACON = { cols: ['#f1eee5', '#f1eee5'], belt: false, hat: 'skullcap', outfit: deaconTorso, propBehind: robe('#f1eee5', '#c9c3b4') };
const DEADFACE = { eyes: 'normal', blink: 1, mouth: 'flat', browAng: -.1 };   // closed eyes, no expression
const SLUMP = { headTilt: .22, lean: .05, arms: { L: [.12, -.05], R: [.18, -.08] }, legs: { L: [.08, 0], R: [.08, 0] } };

// ---------- props ----------
function throneBack(ctx, x, y, s) {   // (x, y) = floor under the seat front
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 6, 230, 22); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill();
  rrect(ctx, -190, -40, 380, 40, 8); fillStroke(ctx, '#b88a3a', 6);                                  // step
  ctx.beginPath(); ctx.moveTo(-150, -230); ctx.lineTo(-150, -660); ctx.quadraticCurveTo(0, -800, 150, -660); ctx.lineTo(150, -230); ctx.closePath(); fillStroke(ctx, GOLD, 7);
  ctx.beginPath(); ctx.moveTo(-110, -250); ctx.lineTo(-110, -630); ctx.quadraticCurveTo(0, -740, 110, -630); ctx.lineTo(110, -250); ctx.closePath(); fillStroke(ctx, '#b8322c', 5);
  ctx.save(); ctx.beginPath(); ctx.moveTo(-110, -250); ctx.lineTo(-110, -630); ctx.quadraticCurveTo(0, -740, 110, -630); ctx.lineTo(110, -250); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = -3; i <= 3; i++) for (let j = 0; j < 6; j++) { circle(ctx, i * 34 + (j % 2) * 17, -300 - j * 60, 6); ctx.fill(); } ctx.restore();
  circle(ctx, 0, -720, 22); fillStroke(ctx, '#f2d37a', 5);
  rrect(ctx, -170, -250, 340, 60, 14); fillStroke(ctx, '#c99a3e', 6);                                 // seat
  ctx.restore();
}
function throneFront(ctx, x, y, s) {   // armrests in front of the sitter
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sx of [-1, 1]) { rrect(ctx, sx * 175 - 22, -430, 44, 400, 14); fillStroke(ctx, GOLD, 6); circle(ctx, sx * 175, -440, 30); fillStroke(ctx, '#f2d37a', 6); }
  ctx.restore();
}
// Formosus seated (slumped) on his throne; feet on the step
function seatedFormosus(ctx, x, y, s, t, o = {}) {
  throneBack(ctx, x, y, s / 520);
  const sway = Math.sin(t * 1.3) * .015;
  drawStick(ctx, C(o.plain ? FORMOSUS_PLAIN : FORMOSUS, Object.assign({ x, y: y - 40 * s / 520, s: s * .92, face: DEADFACE }, SLUMP, { headTilt: SLUMP.headTilt + sway + (o.tilt || 0) }, o.extra || {})));
  throneFront(ctx, x, y, s / 520);
}
function candle(ctx, x, y, s, t, lit = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -30, -12, 60, 14, 5); fillStroke(ctx, '#b88a3a', 4);
  rrect(ctx, -12, -130, 24, 120, 6); fillStroke(ctx, '#fbf6e6', 4);
  if (lit > 0) {
    const f = 1 + .12 * Math.sin(t * 17) + .06 * Math.sin(t * 29);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -165, 4, 0, -165, 90 * lit); g.addColorStop(0, `rgba(255,220,140,${.55 * lit})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-100, -265, 200, 200); ctx.restore();
    ctx.save(); ctx.translate(0, -132); ctx.scale(lit, f * lit); ctx.beginPath(); ctx.moveTo(0, -46); ctx.quadraticCurveTo(16, -14, 0, 0); ctx.quadraticCurveTo(-16, -14, 0, -46); fillStroke(ctx, '#ffcf4a', 3); ctx.restore();
  } else { line(ctx, 0, -132, 0, -142, 3); puff(ctx, 6, -170, 18, t, '#e8e4dc', 4, .6); }
  ctx.restore();
}
function parchment(ctx, x, y, w, h, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -w / 2, -h / 2, w, h, 12); fillStroke(ctx, '#fbf0d2', 6);
  ctx.fillStyle = 'rgba(160,110,50,.12)'; ctx.fillRect(-w / 2 + 8, h / 2 - 30, w - 16, 20);
  for (let i = 0; i < 4; i++) line(ctx, -w * .36, -h * .32 + i * h * .12, w * (.36 - (i % 2) * .08), -h * .32 + i * h * .12, 5, 'rgba(90,70,60,.4)');
  ctx.restore();
}
function stampMark(ctx, x, y, str, a, rot = -.12, size = 96) {   // red ink stamp text
  if (a <= 0) return; const k = 1 + .5 * (1 - easeOut(clamp(a)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha = clamp(a * 1.4);
  ctx.font = `800 ${size}px Poppins`; const w = ctx.measureText(str).width + 50;
  rrect(ctx, -w / 2, -size * .7, w, size * 1.4, 14); ctx.lineWidth = 10; ctx.strokeStyle = '#d0332b'; ctx.stroke();
  text(ctx, str, 0, 4, size, '#d0332b', '#d0332b', 0, 'Poppins', 800);
  ctx.restore();
}
function stamper(ctx, x, y, down) {   // a wooden hand stamp coming down (down 0 = raised, 1 = on the paper)
  const yy = y - 260 * (1 - down);
  ctx.save(); ctx.translate(x, yy);
  rrect(ctx, -26, -230, 52, 170, 20); fillStroke(ctx, '#8a5a2c', 6); circle(ctx, 0, -240, 40); fillStroke(ctx, '#a86b34', 6);
  rrect(ctx, -110, -70, 220, 60, 10); fillStroke(ctx, '#6e4422', 6); rrect(ctx, -104, -14, 208, 16, 4); fillStroke(ctx, '#d0332b', 4);
  ctx.restore();
}
function silhouette(ctx, x, y, s, o = {}) {   // faceless helper figure (diggers, guards, crowd, bearers)
  drawStick(ctx, Object.assign({ x, y, s, sil: o.col || '#3b2f45', hat: 'none', shadow: true }, o));
}
function bundle(ctx, x, y, w, rot = 0, col = '#c9b48f') {   // the body wrapped in plain cloth (no face)
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -w / 2, -w * .14, w, w * .28, w * .14); fillStroke(ctx, col, 6);
  for (const k of [-.3, 0, .3]) line(ctx, k * w, -w * .14, k * w + 8, w * .14, 5, '#7a6448');
  ctx.restore();
}
function coffin(ctx, x, y, w) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-w / 2, -30); ctx.lineTo(-w * .42, -95); ctx.lineTo(w * .42, -95); ctx.lineTo(w / 2, -30); ctx.lineTo(w * .46, 0); ctx.lineTo(-w * .46, 0); ctx.closePath(); fillStroke(ctx, '#8a5a2c', 6);
  ctx.fillStyle = GOLD; ctx.fillRect(-8, -88, 16, 80); ctx.fillRect(-36, -64, 72, 14);
  ctx.restore();
}
function hand(ctx, x, y, s, rot = 0) {   // a big white-gloved hand (silhouette helper hand)
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -40, 0, 80, 140, 20); fillStroke(ctx, '#3b2f45', 6);
  ellipse(ctx, 0, -10, 60, 52); fillStroke(ctx, '#3b2f45', 6);
  ctx.restore();
}

// ---------- worlds ----------
// a bright church hall: warm stone, tall coloured windows with light shafts, columns, red carpet
function church(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .4);
  const g = ctx.createLinearGradient(0, -600, 0, 1100); g.addColorStop(0, '#f6e2b5'); g.addColorStop(1, '#e9c88e'); ctx.fillStyle = g; ctx.fillRect(-1200, -1200, 3500, 2400);
  ctx.fillStyle = 'rgba(180,130,70,.12)'; for (let y = -600; y < 1100; y += 90) ctx.fillRect(-1200, y, 3500, 4);
  const WIN = [['#3e7fd6', '#e0392f', '#f2c230'], ['#2fa36b', '#f2c230', '#3e7fd6'], ['#e0392f', '#3e7fd6', '#2fa36b']];
  [-280, 120, 540, 960, 1360].forEach((wx, i) => {
    const top = 100, h = 480, w = 150;
    const arch = () => { ctx.beginPath(); ctx.moveTo(wx - w / 2, top + h); ctx.lineTo(wx - w / 2, top + w / 2); ctx.arc(wx, top + w / 2, w / 2, Math.PI, 0); ctx.lineTo(wx + w / 2, top + h); ctx.closePath(); };
    arch(); fillStroke(ctx, '#bfe6f8', 10);
    ctx.save(); arch(); ctx.clip(); const cols = WIN[(i + 3) % 3];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = cols[(r + c) % 3]; ctx.globalAlpha = .75; ctx.fillRect(wx - w / 2 + c * w / 2, top + r * 85, w / 2, 85); }
    ctx.globalAlpha = 1; ctx.strokeStyle = INK; ctx.lineWidth = 5; for (let r = 1; r < 6; r++) line(ctx, wx - w / 2, top + r * 85, wx + w / 2, top + r * 85, 5); line(ctx, wx, top, wx, top + h, 5); ctx.restore();
    arch(); fillStroke(ctx, null, 10);
    lightShaft(ctx, wx, top + h * .5, w, w * 2.6, 900, .22 + .04 * Math.sin(t * .7 + i));
  });
  applyCam(ctx, cam, .7);
  for (const cx of [-330, 330, 750, 1410]) {
    rrect(ctx, cx - 55, -400, 110, 1420, 10); fillStroke(ctx, '#f3e3c2', 7);
    ctx.save(); rrect(ctx, cx - 55, -400, 110, 1420, 10); ctx.clip(); ctx.fillStyle = 'rgba(120,80,40,.16)'; ctx.fillRect(cx + 15, -400, 40, 1420); ctx.restore();
    rrect(ctx, cx - 78, 960, 156, 60, 8); fillStroke(ctx, '#e3cfa6', 6);
  }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c98b5a'; ctx.fillRect(-1400, 1000, 3900, 1600);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 1000; y < 2600; y += 120) for (let x = -1400; x < 2500; x += 240) ctx.fillRect(x + ((y / 120) % 2) * 120, y, 120, 120);
  line(ctx, -1400, 1000, 2500, 1000, 6);
  if (o.carpet !== false) { path(ctx, [[440, 1000], [640, 1000], [900, 2600], [180, 2600]]); fillStroke(ctx, '#b8322c', 6); }
}
// outdoors: sky, sun, clouds, far Roman rooftops, ground
function outdoors(ctx, cam, t, o = {}) {
  const hz = o.hz || 760;
  applyCam(ctx, cam, .15); drawSky(ctx, '#3ea6ee', '#d5f0fb', -600, hz + 80);
  applyCam(ctx, cam, .2); drawSun(ctx, o.sunX || 850, o.sunY || 260, 64, t, .8);
  applyCam(ctx, cam, .3); drawCloud(ctx, 160 + t * 6, 250, 86, 3, .95); drawCloud(ctx, 760 + t * 4, 380, 62, 5, .95); drawCloud(ctx, 1120 + t * 5, 170, 70, 8, .9);
  applyCam(ctx, cam, .5);
  ctx.strokeStyle = 'rgba(34,28,34,.35)'; ctx.lineWidth = 4;
  for (let i = -8; i < 18; i++) { const x = i * 100, h = 60 + ((i * 47) % 70 + 70) % 70; ctx.fillStyle = i % 3 ? '#e9b98a' : '#d99a6c'; ctx.beginPath(); ctx.rect(x, hz - 30 - h, 86, h + 50); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b8533a'; ctx.beginPath(); ctx.moveTo(x - 6, hz - 30 - h); ctx.lineTo(x + 43, hz - 60 - h); ctx.lineTo(x + 92, hz - 30 - h); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = o.ground || '#9bd27a'; ctx.fillRect(-1600, hz, 4200, 2400); line(ctx, -1600, hz, 2600, hz, 5, 'rgba(34,28,34,.4)');
}
function river(ctx, y0, y1, t) {   // the Tiber: a blue band with moving ripples
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#4fb3e0'); g.addColorStop(1, '#1f86b8'); ctx.fillStyle = g; ctx.fillRect(-1600, y0, 4200, y1 - y0);
  line(ctx, -1600, y0, 2600, y0, 6);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const yy = lerp(y0 + 30, y1 - 20, (i * 37 % 26) / 26), xx = ((i * 211 + t * 60) % 2200) - 500; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 30, yy - 10, xx + 60, yy); ctx.stroke(); }
}
function splash(ctx, x, y, p) {
  if (p <= 0 || p >= 1) return; ctx.save(); ctx.globalAlpha = 1 - p;
  for (let k = 0; k < 9; k++) { const a = -Math.PI * (k + .5) / 9, d = 40 + 150 * easeOut(p); circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 1.2 + 200 * p * p, 16 * (1 - p * .5)); fillStroke(ctx, '#bfeaff', 4); }
  ellipse(ctx, x, y, 60 + 160 * p, 18 + 30 * p); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.restore();
}


// ---------- near foregrounds below the caption band (so the lower third is never an empty floor) ----------
function pews(ctx, cam, t) {   // the backs of wooden pews near the lens, with two tall candlesticks
  applyCam(ctx, cam, 1.25);
  for (const [y, h] of [[1430, 120], [1640, 140]]) {
    rrect(ctx, -300, y, 1680, h, 18); fillStroke(ctx, '#8a5a2c', 8);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-300, y + 10, 1680, 14);
    for (let x = -260; x < 1400; x += 260) { rrect(ctx, x, y - 40, 40, h + 300, 12); fillStroke(ctx, '#6e4422', 7); circle(ctx, x + 20, y - 48, 28); fillStroke(ctx, '#a86b34', 6); }
  }
  for (const x of [40, 1040]) { rrect(ctx, x - 14, 1280, 28, 700, 8); fillStroke(ctx, GOLD, 6); candle(ctx, x, 1290, 1.5, t + x); }
}
function bushes(ctx, cam, camX = 0) {   // grass tufts, flowers and round bushes near the lens
  applyCam(ctx, cam, 1); foreground(ctx, camX, 1280, 1.4, 17);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const [x, y, r, sd] of [[40, 1700, 150, 1], [1030, 1760, 160, 2], [540, 1960, 150, 3]]) {
    const xx = x - camX * .3, Rr = rng(sd);
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = r * .45, rr = r * (.55 + Rr() * .15); ctx.moveTo(xx + Math.cos(a) * d + rr, y + Math.sin(a) * d * .7); ctx.arc(xx + Math.cos(a) * d, y + Math.sin(a) * d * .7, rr, 0, TAU); }
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#3f9a4a'; ctx.fill();
    for (let k = 0; k < 7; k++) { const fx = xx + (Rr() - .5) * r * 1.6, fy = y + (Rr() - .8) * r * .9; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU; circle(ctx, fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 10); ctx.fillStyle = k % 2 ? '#ffffff' : '#ffd23a'; ctx.fill(); } circle(ctx, fx, fy, 7); ctx.fillStyle = '#f2a52a'; ctx.fill(); }
  }
}
function mourners(ctx, t, col = '#4a3a58') {   // faceless backs of heads and shoulders near the lens
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 6; i++) { const x = 30 + i * 205 + (i % 2) * 30, y = 1560 + (i % 2) * 90, bob = Math.sin(t * 2 + i) * 4;
    ellipse(ctx, x, y + 230, 150, 190); fillStroke(ctx, i % 2 ? col : '#3b2f45', 7); circle(ctx, x, y + bob, 92); fillStroke(ctx, i % 2 ? '#3b2f45' : col, 7); }
}

// ---------- shots ----------
// S01 (L01): close on the dead man on his throne; the camera pushes in to his closed eyes on "dead"; candles flicker
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const d = S[1] - S[0], dr = drift(t, 3), push = ramp(t, wt(1, 12) - .3, .9);
  const cam = zoomAt(540, 720, 1.25 + lt * .04 + .35 * push, dr[0], dr[1] - 10 * push);
  church(ctx, cam, t);
  applyCam(ctx, cam, 1);
  candle(ctx, 190, 1010, 1.3, t); candle(ctx, 890, 1010, 1.3, t + 1);
  seatedFormosus(ctx, 540, 1060, 560, t, { tilt: .04 * Math.sin(lt * 2) });
  pews(ctx, cam, t);
  // on "trial": the dust of the tomb puffs off his sleeve
  puff(ctx, 640, 860, 40, t, '#e8e0cf', 6, .8 * (1 - clamp((t - wt(1, 3)) / .8)) * (t > wt(1, 3) ? 1 : 0));
  puff(ctx, 440, 800, 30, t, '#e8e0cf', 9, .7 * (1 - clamp((t - wt(1, 12)) / .8)) * (t > wt(1, 12) ? 1 : 0));
} });

// S02 (L02): a stone tomb in a sunny courtyard; two silhouettes slide the lid on "dug"; labels Formosus, Rome 897
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 900, 1.05 + lt * .05, dr[0] - lt * 14, dr[1]);
  outdoors(ctx, cam, t, { hz: 760, ground: '#d9c7a0' });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let x = -1400; x < 2400; x += 160) line(ctx, x, 760, x - 300, 2400, 4, 'rgba(120,100,70,.25)');
  for (const [x, s] of [[-40, 1], [1120, 1.1]]) treeTop(ctx, x, 900, 70 * s, 3 + s, .6);
  // tomb box
  const lid = ramp(t, wt(2, 9) - .1, 1.1);
  rrect(ctx, 220, 860, 640, 200, 14); fillStroke(ctx, '#bdb4a2', 7);
  ctx.save(); rrect(ctx, 220, 860, 640, 200, 14); ctx.clip(); ctx.fillStyle = 'rgba(60,50,60,.14)'; ctx.fillRect(700, 850, 200, 220); ctx.restore();
  for (let i = 0; i < 3; i++) { rrect(ctx, 270 + i * 190, 900, 150, 120, 10); fillStroke(ctx, '#e8e3d7', 5); }
  rrect(ctx, 230, 846, 620, 22, 6); ctx.fillStyle = '#3a2f36'; ctx.fill();                                   // dark opening under the lid
  ctx.save(); ctx.translate(540 + 300 * lid, 838 - 30 * Math.sin(lid * Math.PI) ); ctx.rotate(.18 * lid);
  rrect(ctx, -340, -26, 680, 52, 12); fillStroke(ctx, '#c9c2b2', 7); ctx.restore();
  // diggers push the lid (faceless)
  const pushX = 300 * lid;
  silhouette(ctx, 210 + pushX * .3, 1070, 380, { arms: { L: [1.4, -.2], R: [1.5, -.3] }, legs: walkLegs(lt * (lid > 0 && lid < 1 ? 1 : 0), 8, .4), lean: .25 });
  silhouette(ctx, 900 + pushX * .1, 1075, 360, { flip: -1, arms: { L: [1.2, -.4], R: [1.6, -.2] }, lean: -.05 });
  puff(ctx, 860, 840, 60, t, '#efe6d2', 7, .8 * Math.sin(Math.PI * clamp((t - wt(2, 9)) / 1.2)));
  bushes(ctx, cam, lt * 20);
  label(ctx, 'Pope Formosus', 110, 330, ramp(t, wt(2, 3), .25));
  label(ctx, 'Rome, 897', 110, 430, ramp(t, wt(2, 6), .25));
} });

// S03 (L03): Stephen in his red cap and cape, in the church hall; on "ordered" he thrusts his staff forward
function staff(ctx, k, h, ang, side) {   // a gold pastoral staff in the right hand
  if (k !== 'R') return;
  ctx.save(); ctx.translate(h[0], h[1]);
  line(ctx, 0, .25, 0, -.42, .022, '#b88a3a');
  ctx.beginPath(); ctx.arc(.05, -.44, .05, Math.PI, Math.PI * 2.3); ctx.lineWidth = .022; ctx.strokeStyle = GOLD; ctx.stroke();
  ctx.restore();
}
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 700, 1.3 + lt * .06, dr[0] + lt * 10, dr[1]);
  church(ctx, cam, t, { carpet: false });
  applyCam(ctx, cam, 1);
  const go = ramp(t, wt(3, 5), .35);
  drawStick(ctx, C(STEPHEN, { x: 470, y: 1090, s: 560, prop: staff, lean: .06 * go,
    arms: { L: [lerp(.3, 1.9, go), lerp(-.1, .1, go)], R: [lerp(.35, .9, go), lerp(-1.2, -.9, go)] },
    face: { eyes: 'normal', look: [lerp(0, .7, go), -.1], mouth: go > .5 ? 'frown' : 'flat', browAng: .25 + .1 * go } }));
  pews(ctx, cam, t);
  label(ctx, 'Pope Stephen', 110, 330, ramp(t, wt(3, 3), .25));
} });

// S04 (L04 + L05): the church court, wide; Formosus on his throne, Stephen on a raised seat, clergy seen from behind;
// on "charge" Stephen stands and points; a scroll opens with a mitre crossed out on "illegally"
SHOTS.push({ start: S[3], end: S[4], tr: 'cut', draw(ctx, lt, t) {
  const d = S[4] - S[3], e = ease(clamp(lt / d)), dr = drift(t, 2);
  const cam = zoomAt(lerp(560, 520, e), 820, lerp(1.0, 1.12, e), dr[0], dr[1]);
  church(ctx, cam, t);
  applyCam(ctx, cam, 1);
  // Stephen's raised seat (left)
  rrect(ctx, 80, 880, 260, 120, 10); fillStroke(ctx, '#a86b34', 6); rrect(ctx, 110, 560, 200, 340, [60, 60, 8, 8]); fillStroke(ctx, '#7a2e24', 6);
  const up = ramp(t, wt(5, 1), .4);
  drawStick(ctx, C(STEPHEN, { x: 210, y: 900, s: 360, prop: staff, arms: { L: [.3, -.1], R: up > 0 ? [lerp(.4, 1.85, up), lerp(-.8, .05, up)] : [.4, -.8] },
    face: { eyes: 'normal', look: [.8, 0], mouth: up > .5 ? 'frown' : 'flat', browAng: .3 } }));
  // Formosus on his throne (right), propped by the shoulders on "propped"
  const prop = ramp(t, wt(4, 2), .5);
  seatedFormosus(ctx, 790, 1000, 400, t, { tilt: .12 * (1 - prop) });
  // the scroll of the charge
  const sc = ramp(t, wt(5, 1) + .2, .5);
  if (sc > 0) {
    ctx.save(); ctx.translate(520, 420); ctx.scale(1, sc);
    rrect(ctx, -190, -120, 380, 240, 16); fillStroke(ctx, '#fbf0d2', 6);
    for (const sy of [-1, 1]) { rrect(ctx, -210, sy * 120 - 18, 420, 36, 18); fillStroke(ctx, '#c9a66a', 5); }
    HATS.mitre(ctx, 0, 70, 60, 5, {});
    const x = ramp(t, wt(5, 8), .25);
    if (x > 0) { ctx.globalAlpha = x; line(ctx, -90, -90, 90, 90, 22, '#d0332b'); line(ctx, 90, -90, -90, 90, 22, '#d0332b'); }
    ctx.restore();
  }
  // clergy from behind (faceless heads with mitres) below the caption band
  for (let i = 0; i < 6; i++) { const x = 40 + i * 200 + (i % 2) * 40, y = 1500 + (i % 2) * 70, bob = Math.sin(t * 2 + i) * 4;
    ellipse(ctx, x, y + 170, 130, 150); fillStroke(ctx, i % 2 ? '#6d4a8a' : '#4f6aa8', 6);
    circle(ctx, x, y + bob, 78); fillStroke(ctx, '#f0e9dc', 6);
    HATS.mitre(ctx, x, y + bob, 78, 6, { mitreCol: '#f6f1e2' }); }
} });

// S05 (L06): flashback map: a small coastal city with its church, the road to Rome; living Formosus (eyes open)
// at his own church; on "forbade" a red barrier drops across the road
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], dr = drift(t, 2), cam = zoomAt(540, 860, 1.02 + .06 * lt / d, dr[0], dr[1]);
  applyCam(ctx, cam, .3); drawSky(ctx, '#7cc6f0', '#e6f6fd', -600, 500);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#2f9fd0'; ctx.fillRect(-600, 300, 900, 2000);                     // sea on the left
  ctx.fillStyle = '#9bd27a'; ctx.beginPath(); ctx.moveTo(200, 300); for (let y = 300; y <= 2300; y += 60) ctx.lineTo(220 + 40 * Math.sin(y * .01), y); ctx.lineTo(1800, 2300); ctx.lineTo(1800, 300); ctx.closePath(); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 8; i++) treeTop(ctx, 400 + (i * 173) % 650, 380 + (i * 97) % 300, 30, i + 1, 1);
  // fields, vineyards and trees on the lower land
  for (let i = 0; i < 6; i++) { const x = 380 + (i % 3) * 220, y = 1180 + Math.floor(i / 3) * 230; rrect(ctx, x, y, 190, 190, 14); fillStroke(ctx, i % 2 ? '#c9d86a' : '#e6c96a', 6); for (let k = 0; k < 5; k++) line(ctx, x + 20, y + 25 + k * 34, x + 170, y + 25 + k * 34, 5, 'rgba(90,110,40,.45)'); }
  for (let i = 0; i < 7; i++) treeTop(ctx, 320 + (i * 151) % 700, 1150 + (i * 113) % 520, 34, i + 20, 1);
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-80 + i * 120, 1300 + i * 140); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.lineTo(30, 26); ctx.lineTo(-30, 26); ctx.closePath(); fillStroke(ctx, '#a86b34', 5); line(ctx, 0, 0, 0, -70, 5); path(ctx, [[2, -66], [40, -14], [2, -14]]); fillStroke(ctx, '#ffffff', 4); ctx.restore(); }   // fishing boats on the sea
  // the road from the small city (bottom) to Rome (top right)
  ctx.save(); ctx.setLineDash([30, 22]); line(ctx, 380, 980, 820, 520, 18, '#f6e2b5'); ctx.restore();
  // Rome: walls and a big church (top right)
  rrect(ctx, 700, 360, 300, 200, 20); fillStroke(ctx, '#e9b98a', 6);
  for (let i = 0; i < 4; i++) { rrect(ctx, 720 + i * 70, 400 - (i % 2) * 40, 56, 140 + (i % 2) * 40, 6); fillStroke(ctx, i % 2 ? '#d99a6c' : '#f3d9a4', 5); }
  path(ctx, [[800, 360], [860, 300], [920, 360]]); fillStroke(ctx, '#b8533a', 5);
  text(ctx, 'ROME', 850, 600, 52, '#fff', INK, 10);
  // the small city: one church and a few houses
  for (const [x, y] of [[200, 1000], [300, 1040], [470, 1010]]) { rrect(ctx, x, y, 90, 70, 6); fillStroke(ctx, '#f3d9a4', 5); path(ctx, [[x - 6, y], [x + 45, y - 34], [x + 96, y]]); fillStroke(ctx, '#b8533a', 5); }
  rrect(ctx, 330, 880, 120, 130, 8); fillStroke(ctx, '#fbf6e6', 6); path(ctx, [[322, 880], [390, 820], [458, 880]]); fillStroke(ctx, '#b8533a', 6);
  // living Formosus beside his small church, looking toward Rome
  const look = ramp(t, wt(6, 5), .3);
  drawStick(ctx, C(FORMOSUS, { x: 640, y: 1010, s: 300, shadow: true, face: { eyes: 'normal', look: [lerp(-.6, .6, look), lerp(.2, -.7, look)], mouth: 'smile' }, arms: { L: [.3, -.1], R: [lerp(.3, 2.3, look), .2] } }));
  // church law: a red barrier comes down across the road on "forbade"
  const bar = ramp(t, wt(6, 13), .3);
  if (bar > 0) { ctx.save(); ctx.translate(600, 760); ctx.rotate(-.8 + .8 * backOut(bar)); rrect(ctx, -10, -150, 20, 300, 10); fillStroke(ctx, '#d0332b', 6); for (let k = -1; k <= 1; k++) { rrect(ctx, -10, k * 90 - 20, 20, 40, 6); fillStroke(ctx, '#ffffff', 4); } ctx.restore(); }
  // flashback frame: soft warm vignette
  ctx.setTransform(1, 0, 0, 1, 0, 0); const vg = ctx.createRadialGradient(540, 860, 520, 540, 860, 1100); vg.addColorStop(0, 'rgba(255,230,180,0)'); vg.addColorStop(1, 'rgba(250,215,150,.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
} });

// S06 (L07): two-shot: the deacon beside the throne, leaning in; a speech bubble opens on "answered"
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 760, 1.3 + lt * .05, dr[0] - lt * 8, dr[1]);
  church(ctx, cam, t);
  applyCam(ctx, cam, 1);
  candle(ctx, 960, 1000, 1.2, t);
  seatedFormosus(ctx, 700, 1040, 470, t, { tilt: .06 * Math.sin(lt * 1.5) });
  const lean = ramp(t, wt(7, 8), .4), ans = ramp(t, wt(7, 9), .3);
  drawStick(ctx, C(DEACON, { x: 300, y: 1060, s: 470, lean: .12 * lean, legs: lt < .7 ? walkLegs(lt) : undefined,
    arms: { L: [.3, -.1], R: ans > 0 ? [lerp(.6, 1.7, ans), -.4] : [.6, -1.6] },
    face: { eyes: ans > 0 ? 'normal' : 'normal', look: [.8, ans > 0 ? -.3 : .1], mouth: ans > .5 ? 'o' : 'flat', browUp: ans, sweatless: 1 } }));
  if (lt < .7) { /* the deacon steps in */ }
  // speech bubble (no words; the mouth does not move)
  if (ans > 0) { ctx.save(); ctx.translate(300, 380); const k = .8 + .2 * backOut(ans); ctx.scale(k, k); ctx.globalAlpha = ans;
    ellipse(ctx, 0, 0, 150, 90); fillStroke(ctx, '#ffffff', 7); path(ctx, [[-20, 80], [10, 150], [40, 78]]); fillStroke(ctx, '#ffffff', 7); ellipse(ctx, 0, 0, 146, 86); ctx.fillStyle = '#fff'; ctx.fill();
    for (let k2 = -1; k2 <= 1; k2++) { circle(ctx, k2 * 46, 0, 13); ctx.fillStyle = INK; ctx.fill(); } ctx.restore(); }
  // "cannot speak": a small grey hush mark over the dead man's mouth on "speak"
  const hush = ramp(t, wt(7, 5), .3) * (1 - ramp(t, wt(7, 8), .3));
  label(ctx, 'a deacon', 110, 1330, ramp(t, wt(7, 8), .25));
  if (hush > 0) puff(ctx, 760, 520, 36, t, '#e8e0cf', 5, .7 * hush);   // a little dust where no answer comes
  pews(ctx, cam, t);
} });

// S07 (L08 + L09): a court desk; the stamp comes down GUILTY on "guilty"; then pile of his papers each crossed out red
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 3), e = ease(clamp((t - wt(9, 0)) / 1.2));
  const cam = zoomAt(540, lerp(640, 760, e), lerp(1.12, 1.0, e) + lt * .02, dr[0], dr[1]);
  church(ctx, cam, t, { carpet: false });
  applyCam(ctx, cam, 1);
  rrect(ctx, -100, 820, 1280, 900, 20); fillStroke(ctx, '#9a5f32', 8);                         // desk top
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-100, 830, 1280, 20);
  // inkwell, quill and a candle on the desk, below the caption band
  ctx.save(); ctx.translate(130, 1700); rrect(ctx, -60, -90, 120, 90, 20); fillStroke(ctx, '#2a3f8f', 7); rrect(ctx, -30, -120, 60, 34, 8); fillStroke(ctx, '#1c1a20', 6); ctx.beginPath(); ctx.moveTo(10, -110); ctx.quadraticCurveTo(80, -260, 40, -340); ctx.quadraticCurveTo(0, -220, 10, -110); fillStroke(ctx, '#fbf6e6', 6); ctx.restore();
  candle(ctx, 960, 1760, 1.6, t);
  // the verdict parchment
  parchment(ctx, 540, 560, 520, 360, -.03);
  HATS.mitre(ctx, 540, 500, 48, 6, {});
  const g = ramp(t, wt(8, 4), .18);
  stampMark(ctx, 540, 610, 'GUILTY', g);
  const sd = kf(t, [[wt(8, 4) - .35, 0], [wt(8, 4), 1, easeIn], [wt(8, 4) + .25, 1], [wt(8, 4) + .6, 0]]);
  if (t < wt(8, 4) + .6) stamper(ctx, 540, 610, sd);
  // his papers: five sheets slide in on "everything"; a red cross lands on each from "cancelled" to "pope"
  const p0 = wt(9, 1), p1 = wt(9, 7);
  for (let i = 0; i < 5; i++) {
    const inn = ramp(t, wt(9, 2) - .3 + i * .08, .35); if (inn <= 0) continue;
    const x = 160 + i * 190, y = 1400 + (i % 2) * 70, rot = (i - 2) * .06;
    parchment(ctx, x, y + (1 - inn) * 600, 190, 250, rot);
    const xc = ramp(t, lerp(p0, p1, i / 4), .2);
    if (xc > 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = xc; line(ctx, -60, -70, 60, 70, 16, '#d0332b'); line(ctx, 60, -70, -60, 70, 16, '#d0332b'); ctx.restore(); }
  }
} });

// S08 (L10 to "off"): on "stripped" faceless hands lift the papal robe and mitre away; a plain brown tunic underneath
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 700, 1.35 + lt * .07, dr[0], dr[1]);
  church(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const off = ramp(t, wt(10, 4), .6);
  seatedFormosus(ctx, 560, 1060, 520, t, { plain: off > .15 });
  pews(ctx, cam, t);
  if (off < 1) {   // the robe and mitre rising up and out of the frame, held by two faceless hands
    const y = -off * 900;
    ctx.save(); ctx.translate(0, y); ctx.globalAlpha = 1 - off * .3;
    const hy = 1060 - 40 - .765 * 520 * .92, cx = 560 + 30;
    if (off > .15) {
      path(ctx, [[cx - 120, hy + 110], [cx + 120, hy + 110], [cx + 170, hy + 420], [cx - 170, hy + 420]]); fillStroke(ctx, '#fbf6e6', 8);
      ctx.fillStyle = GOLD; ctx.fillRect(cx - 18, hy + 120, 36, 290);
      HATS.mitre(ctx, cx, hy - 40, 95, 7, {});
      hand(ctx, cx - 190, hy + 160, .8, -.4); hand(ctx, cx + 190, hy + 160, .8, .4);
    }
    ctx.restore();
  }
} });

// S09 (L10 from "and the fingers"): close on his gloved right hand raised in blessing; shears close behind a comic burst
// on "cut"; after the burst the hand is gone, out of frame (no blood)
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.0 + lt * .06, dr[0], dr[1]);
  church(ctx, zoomAt(540, 600, 2.2, dr[0], dr[1]), t, { carpet: false });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(250,230,190,.35)'; ctx.fillRect(0, 0, W, H);   // soft background
  applyCam(ctx, cam, 1);
  const cut = wt(10, 13), gone = ramp(t, cut + .25, .5);
  // the hand: white glove, sleeve from below; ring and little finger folded, three fingers up
  ctx.save(); ctx.translate(540, 760 + gone * 900);
  rrect(ctx, -120, 160, 240, 700, 40); fillStroke(ctx, '#fbf6e6', 8); ctx.fillStyle = GOLD; ctx.fillRect(-120, 180, 240, 30);   // sleeve
  ellipse(ctx, 0, 70, 130, 120); fillStroke(ctx, '#ffffff', 8);
  for (const [fx, fh, rot] of [[-70, 200, -.08], [-10, 240, 0], [55, 220, .06]]) { ctx.save(); ctx.translate(fx, -10); ctx.rotate(rot); rrect(ctx, -26, -fh, 52, fh + 30, 26); fillStroke(ctx, '#ffffff', 8); ctx.restore(); }
  ctx.save(); ctx.translate(-130, 60); ctx.rotate(-.9); rrect(ctx, -24, -120, 48, 140, 24); fillStroke(ctx, '#ffffff', 8); ctx.restore();   // thumb
  ellipse(ctx, 100, 70, 40, 60); fillStroke(ctx, '#f1ede4', 6);   // folded fingers
  circle(ctx, 0, 90, 24); fillStroke(ctx, GOLD, 6);                // glove disc
  ctx.restore();
  // shears closing in from the right
  const sh = ramp(t, wt(10, 8), .5), close = ramp(t, cut - .15, .15);
  if (t < cut + .5) {
    ctx.save(); ctx.translate(lerp(1300, 760, sh), 560);
    for (const sgn of [-1, 1]) { ctx.save(); ctx.rotate(sgn * (.35 - .33 * close));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-330, sgn * 14); ctx.lineTo(-330, sgn * -6); ctx.closePath(); fillStroke(ctx, '#cfd6dc', 6);
      ellipse(ctx, 90, sgn * 40, 60, 34); ctx.lineWidth = 16; ctx.strokeStyle = '#3d4349'; ctx.stroke(); ctx.restore(); }
    circle(ctx, 0, 0, 14); fillStroke(ctx, '#3d4349', 4);
    ctx.restore();
  }
  const b = kf(t, [[cut - .05, 0], [cut + .08, 1, backOut], [cut + .7, 1], [cut + 1.0, 0]]);
  if (b > 0) { ctx.save(); ctx.translate(560, 520); ctx.scale(b, b); burst(ctx, 0, 0, 260, 12, '#ffd23a', 9); puff(ctx, 0, 0, 150, t, '#ffffff', 11, .9); ctx.restore(); }
} });

// S10 (L11 to "strangers"): a plain field of wooden markers; two silhouettes lower the wrapped body into a grave
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 880, 1.06 + lt * .05, dr[0] + lt * 12, dr[1]);
  outdoors(ctx, cam, t, { hz: 720 });
  applyCam(ctx, cam, 1);
  for (let i = 0; i < 9; i++) { const x = -80 + i * 150, y = 760 + (i % 3) * 40; line(ctx, x, y, x, y - 90, 12, '#8a5a2c'); line(ctx, x - 30, y - 64, x + 30, y - 64, 12, '#8a5a2c'); }
  ellipse(ctx, 540, 1000, 260, 60); ctx.fillStyle = '#5a3a24'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();   // the pit
  ellipse(ctx, 860, 990, 150, 60); fillStroke(ctx, '#8a6a46', 6);                                                                  // dirt pile
  const low = ramp(t, wt(11, 4) - .2, .8);
  bundle(ctx, 540, 900 + low * 90, 300, 0);
  for (const [x, f] of [[300, 1], [780, -1]]) silhouette(ctx, x, 1060, 340, { flip: f, arms: { L: [1.5 - low * .5, -.6], R: [1.6 - low * .5, -.5] }, lean: f * .12 });
  bushes(ctx, cam, lt * 25);
} });

// S11 (L11 from "and days later"): a stone bridge over the Tiber; silhouettes tip the bundle over the parapet; splash on "Tiber"
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 900, 1.0 + lt * .05, dr[0], dr[1]);
  outdoors(ctx, cam, t, { hz: 640 });
  applyCam(ctx, cam, 1);
  river(ctx, 900, 2400, t);
  // bridge: deck with parapet and two arches
  rrect(ctx, -200, 640, 1480, 120, 0); fillStroke(ctx, '#d8c3a0', 7);
  for (const ax of [200, 880]) { ctx.beginPath(); ctx.moveTo(ax - 230, 900); ctx.lineTo(ax - 230, 820); ctx.quadraticCurveTo(ax, 640, ax + 230, 820); ctx.lineTo(ax + 230, 900); ctx.closePath(); ctx.fillStyle = '#1f86b8'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); }
  rrect(ctx, -200, 560, 1480, 80, 0); fillStroke(ctx, '#e6d3b2', 7);
  const tip = ramp(t, wt(11, 8), .5), fall = clamp((t - wt(11, 9) - .1) / .7), sp = clamp((t - (wt(11, 9) + .8)) / .8);
  for (const [x, f] of [[400, 1], [680, -1]]) silhouette(ctx, x, 640, 300, { flip: f, arms: { L: [lerp(1.4, 2.4, tip), -.3], R: [lerp(1.5, 2.5, tip), -.3] } });
  if (fall <= 0) bundle(ctx, 540, 400 - tip * 40, 240, tip * .4);
  else if (fall < 1) bundle(ctx, 540 + fall * 60, 360 + 700 * fall * fall, 240, .4 + fall * 1.2);
  splash(ctx, 600, 1060, sp);
  ctx.fillStyle = '#9bd27a'; ctx.beginPath(); ctx.moveTo(-200, 1500); ctx.quadraticCurveTo(250, 1440, 380, 1650); ctx.lineTo(420, 2400); ctx.lineTo(-200, 2400); ctx.closePath(); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 7; i++) { const x = 20 + i * 50, y = 1520 + (i % 3) * 20; line(ctx, x, y, x + 10, y - 170 - (i % 2) * 40, 9, '#4f9a3e'); ellipse(ctx, x + 10, y - 170 - (i % 2) * 40, 11, 32); fillStroke(ctx, '#8a5a2c', 4); }
  bushes(ctx, cam, 300);
  label(ctx, 'River Tiber', 110, 330, ramp(t, wt(11, 13), .25));
} });

// S12 (L12): a street; a crowd of silhouettes shakes fists at the palace; Stephen at the window, worried
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), turn = ramp(t, wt(12, 3), .4), cam = zoomAt(540, 760, 1.08 + lt * .06, dr[0] - 20 * turn, dr[1]);
  outdoors(ctx, cam, t, { hz: 1000, ground: '#d9c7a0' });
  applyCam(ctx, cam, 1);
  rrect(ctx, 120, 260, 840, 760, 10); fillStroke(ctx, '#f0c98f', 8);                      // palace front
  ctx.save(); rrect(ctx, 120, 260, 840, 760, 10); ctx.clip(); ctx.fillStyle = 'rgba(120,70,30,.15)'; ctx.fillRect(700, 250, 300, 800); ctx.restore();
  path(ctx, [[100, 260], [540, 140], [980, 260]]); fillStroke(ctx, '#b8533a', 8);
  rrect(ctx, 340, 400, 400, 380, [180, 180, 10, 10]); fillStroke(ctx, '#6a4a3a', 8);     // big window
  ctx.save(); rrect(ctx, 340, 400, 400, 380, [180, 180, 10, 10]); ctx.clip(); ctx.fillStyle = '#f6e2b5'; ctx.fillRect(340, 400, 400, 380);
  drawStick(ctx, C(STEPHEN, { x: 540, y: 1010, s: 400, arms: { L: [.5, -.4], R: [.5, -.4] }, headTilt: -.05 * turn,
    face: { eyes: turn > .5 ? 'wide' : 'normal', look: [0, .6], mouth: turn > .5 ? 'frown' : 'flat', browAng: turn > .5 ? -.35 : .2 } }));
  ctx.restore(); rrect(ctx, 340, 400, 400, 380, [180, 180, 10, 10]); fillStroke(ctx, null, 8);
  rrect(ctx, 300, 770, 480, 40, 8); fillStroke(ctx, '#c99a6a', 6);                       // sill
  if (turn > .5) sweat(ctx, 640, 540, 26, turn);
  // the crowd (faceless), raising fists on "turned", below the caption band and at the palace foot
  const n = 12;
  for (let i = 0; i < n; i++) { const x = -60 + i * 110, y = 1000 + (i % 2) * 30, up = turn * (.6 + .4 * Math.abs(Math.sin(t * 6 + i)));
    silhouette(ctx, x, y + 420, 420, { col: i % 2 ? '#3b2f45' : '#4a3a58', arms: { L: [.3, -.1], R: [lerp(.3, 2.8, up), -.2] }, shadow: false }); }
} });

// S13 (L13): a stone corridor; faceless guards push Stephen through a cell door that slams on "prison";
// on "strangled" the candle by the door goes out (nothing else is shown)
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 780, 1.1 + lt * .08, dr[0], dr[1]);
  applyCam(ctx, cam, .6);
  ctx.fillStyle = '#c7b49a'; ctx.fillRect(-1000, -800, 3100, 2900);
  for (let y = -800; y < 2100; y += 90) for (let x = -1000; x < 2100; x += 180) { rrect(ctx, x + ((y / 90) % 2) * 90, y, 172, 82, 10); fillStroke(ctx, '#d6c4a8', 4, 'rgba(90,70,60,.45)'); }
  rrect(ctx, 120, 160, 160, 200, 8); ctx.fillStyle = '#bfe6f8'; ctx.fill(); for (let k = 0; k < 4; k++) line(ctx, 150 + k * 34, 160, 150 + k * 34, 360, 8, '#3d4349');   // barred window with daylight
  lightShaft(ctx, 200, 360, 160, 420, 800, .35);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9c8a72'; ctx.fillRect(-1000, 1060, 3100, 1500); line(ctx, -1000, 1060, 2100, 1060, 6);
  // the doorway (dark inside) and the door
  rrect(ctx, 520, 470, 330, 600, [160, 160, 0, 0]); ctx.fillStyle = '#3a2f36'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  const push = ramp(t, wt(13, 5), .6), shut = ramp(t, wt(13, 8) - .15, .3);
  if (shut < 1) drawStick(ctx, C(STEPHEN, { x: lerp(380, 690, push), y: 1060, s: 420, lean: .15, legs: walkLegs(lt, 10, .4), arms: { L: [1.2, -.3], R: [1.1, -.4] },
    face: { eyes: 'wide', look: [.6, 0], mouth: 'o', browAng: -.3 }, alpha: 1 - shut }));
  if (shut < 1) silhouette(ctx, lerp(180, 470, push), 1065, 440, { arms: { L: [1.5, -.2], R: [1.4, -.3] }, lean: .2, legs: walkLegs(lt, 10, .4) });
  ctx.save(); ctx.translate(520, 470); ctx.scale(lerp(.08, 1, easeOut(shut)), 1);
  rrect(ctx, 0, 0, 330, 600, [160, 160, 0, 0]); fillStroke(ctx, '#7a4e2b', 8);
  for (let k = 1; k < 4; k++) line(ctx, k * 82, 20, k * 82, 590, 5, 'rgba(40,20,10,.35)');
  rrect(ctx, 105, 140, 120, 100, 8); ctx.fillStyle = '#3a2f36'; ctx.fill(); for (let k = 0; k < 3; k++) line(ctx, 130 + k * 35, 140, 130 + k * 35, 240, 8, '#3d4349');
  ctx.restore();
  if (shut >= 1) silhouette(ctx, 300, 1065, 440, { arms: { L: [.3, -.1], R: [.3, -.1] } });
  candle(ctx, 940, 1060, 1.3, t, 1 - ramp(t, wt(13, 10), .25));
  const R13 = rng(13); for (let i = 0; i < 60; i++) { const x = R13() * 1300 - 100, y = 1280 + R13() * 600, a = R13() * 3; line(ctx, x, y, x + Math.cos(a) * 60, y + Math.sin(a) * 20, 7, i % 2 ? '#e2c66e' : '#c9a84e'); }
  ctx.save(); ctx.translate(880, 1520); ctx.beginPath(); ctx.moveTo(-90, -150); ctx.lineTo(90, -150); ctx.lineTo(70, 0); ctx.lineTo(-70, 0); ctx.closePath(); fillStroke(ctx, '#8a5a2c', 7); for (const y of [-120, -40]) line(ctx, -85, y, 85, y, 8, '#5b6168'); ctx.restore();
} });

// S14 (L14): a river bank with reeds; the wrapped body drifts in and a faceless figure in a boat hooks it out on "pulled"
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 860, 1.04 + lt * .05, dr[0] + lt * 10, dr[1]);
  outdoors(ctx, cam, t, { hz: 660 });
  applyCam(ctx, cam, 1);
  river(ctx, 760, 2400, t);
  ctx.fillStyle = '#9bd27a'; ctx.beginPath(); ctx.moveTo(-600, 1000); ctx.quadraticCurveTo(200, 930, 420, 1020); ctx.lineTo(420, 2400); ctx.lineTo(-600, 2400); ctx.closePath(); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 8; i++) { const x = -40 + i * 55, y = 1000 + (i % 3) * 14; line(ctx, x, y, x + 8, y - 120 - (i % 2) * 30, 8, '#4f9a3e'); ellipse(ctx, x + 8, y - 120 - (i % 2) * 30, 9, 26); fillStroke(ctx, '#8a5a2c', 4); }
  const pull = ramp(t, wt(14, 5), .9), dx = lerp(1000, 560, ramp(t, S[13], 1.6)) - pull * 220;
  bundle(ctx, dx, 1000 - pull * 40 + Math.sin(t * 3) * 6, 240, Math.sin(t * 2) * .05);
  // small boat with a faceless figure and a hooked pole
  ctx.save(); ctx.translate(760, 930 + Math.sin(t * 2.4) * 5);
  ctx.beginPath(); ctx.moveTo(-170, -40); ctx.lineTo(170, -40); ctx.quadraticCurveTo(150, 30, 0, 30); ctx.quadraticCurveTo(-150, 30, -170, -40); ctx.closePath(); fillStroke(ctx, '#a86b34', 7);
  ctx.restore();
  silhouette(ctx, 800, 900 + Math.sin(t * 2.4) * 5, 300, { flip: -1, arms: { L: [1.6 - pull * .5, -.5], R: [1.3 - pull * .4, -.3] } });
  line(ctx, 760, 760, dx + 90, 980, 9, '#7a4e2b');
  bushes(ctx, cam, lt * 15);
} });

// S15 (L15): the front of old St. Peter's (a long gabled basilica, no dome); faceless bearers carry the coffin up
// the steps between candles; petals fall
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const d = S[15] - S[14], dr = drift(t, 3), e = ease(clamp(lt / d)), cam = zoomAt(540, lerp(980, 820, e), lerp(1.0, 1.12, e), dr[0], dr[1]);
  outdoors(ctx, cam, t, { hz: 900, ground: '#e6d3b2' });
  applyCam(ctx, cam, 1);
  rrect(ctx, 90, 300, 900, 600, 8); fillStroke(ctx, '#f3e3c2', 8);
  path(ctx, [[60, 300], [540, 90], [1020, 300]]); fillStroke(ctx, '#c9744a', 8);
  rrect(ctx, 200, 340, 680, 160, 10); fillStroke(ctx, GOLD, 6);                                // gold mosaic band
  for (let i = 0; i < 5; i++) { circle(ctx, 280 + i * 130, 420, 40); fillStroke(ctx, i % 2 ? '#3e7fd6' : '#f6e2b5', 5); }
  for (const x of [180, 420, 660, 900]) { rrect(ctx, x - 30, 540, 60, 360, 8); fillStroke(ctx, '#fbf6e6', 6); }
  rrect(ctx, 460, 600, 160, 300, [80, 80, 0, 0]); ctx.fillStyle = '#5a3a24'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  for (let k = 0; k < 4; k++) { rrect(ctx, 60 + k * 30, 900 + k * 40, 960 - k * 60, 40, 4); fillStroke(ctx, '#ede0c6', 5); }
  candle(ctx, 120, 1060, 1.2, t); candle(ctx, 960, 1060, 1.2, t + 2);
  const c = lerp(-200, 470, ease(clamp(lt / (d * .9))));
  const cy = 1000 - 40 * ease(clamp(lt / d));
  coffin(ctx, c + 90, cy - 300, 340);
  for (const [ox, f] of [[0, 1], [180, 1]]) silhouette(ctx, c + ox, cy, 330, { legs: walkLegs(lt, 7, .35), arms: { L: [2.4, .2], R: [2.4, .2] }, col: '#4a3a58' });
  const R = rng(5); for (let i = 0; i < 22; i++) { const x = (R() * 1200 + t * 30) % 1200 - 60, y = ((R() * 1400 + t * (60 + R() * 60)) % 1400) + 100; ellipse(ctx, x, y, 10, 6, t + i); ctx.fillStyle = i % 2 ? '#ff8fa8' : '#ffffff'; ctx.fill(); }
  mourners(ctx, t);
  label(ctx, "St. Peter's", 110, 330, ramp(t, wt(15, 10), .25));
} });

// S16 (L16 + L17): the church hall; the throne stands empty; on "cleared" the old GUILTY stamp on his verdict fades; on "banned" a stamp seals a decree on the seat (a throne
// with a dead man, crossed out); on "guilty" a second hand stamps GUILTY on the old verdict beside it; the camera pulls out
SHOTS.push({ start: S[15], end: S[16], tr: 'cut', draw(ctx, lt, t) {
  const d = S[16] - S[15], e = ease(clamp(lt / d)), dr = drift(t, 2);
  const cam = zoomAt(540, 700, lerp(1.45, 1.05, e), dr[0], dr[1]);
  church(ctx, cam, t);
  applyCam(ctx, cam, 1);
  candle(ctx, 200, 1010, 1.3, t); candle(ctx, 880, 1010, 1.3, t + 1);
  throneBack(ctx, 540, 1060, 560 / 520); throneFront(ctx, 540, 1060, 560 / 520);
  // the decree on the seat
  const dIn = ramp(t, wt(16, 1), .4);
  if (dIn > 0) {
    ctx.save(); ctx.translate(470, 640 + (1 - dIn) * -400); ctx.rotate(-.06);
    parchment(ctx, 0, 0, 250, 300, 0);
    // icon: a small throne with a closed-eyed head, crossed out
    rrect(ctx, -40, -70, 80, 110, 10); fillStroke(ctx, GOLD, 5); circle(ctx, 0, -30, 26); fillStroke(ctx, '#fbf6e6', 4);
    line(ctx, -12, -30, -4, -30, 4); line(ctx, 4, -30, 12, -30, 4);
    const ban = ramp(t, wt(16, 6), .25);
    if (ban > 0) { ctx.globalAlpha = ban; circle(ctx, 0, -15, 80); ctx.lineWidth = 14; ctx.strokeStyle = '#d0332b'; ctx.stroke(); line(ctx, -56, 42, 56, -72, 14, '#d0332b'); }
    ctx.restore();
  }
  const s1 = wt(16, 6);
  if (t > s1 - .4 && t < s1 + .6) stamper(ctx, 470, 640, kf(t, [[s1 - .4, 0], [s1, 1, easeIn], [s1 + .2, 1], [s1 + .6, 0]]));
  // the old verdict, laid beside it on "verdict", stamped GUILTY again on "guilty"
  parchment(ctx, 700, 690, 250, 280, .08);
  const clr = ramp(t, wt(16, 3), .4);
  stampMark(ctx, 700, 690, 'GUILTY', 1 - clr, .1, 64);
  if (clr > 0 && clr < 1) for (let k = 0; k < 4; k++) sparkle(ctx, 640 + k * 40, 650 + (k % 2) * 60, 30 * Math.sin(clr * Math.PI), Math.sin(clr * Math.PI));
  pews(ctx, cam, t);
  const s2 = wt(17, 11);
  if (t >= s2) stampMark(ctx, 700, 690, 'GUILTY', ramp(t, s2, .18), .1, 64);
  if (t > s2 - .4 && t < s2 + .6) stamper(ctx, 700, 690, kf(t, [[s2 - .4, 0], [s2, 1, easeIn], [s2 + .2, 1], [s2 + .6, 0]]));
} });

// ---------- sound ----------
sfx('stone_creak_soft', wt(2, 9), .35);    // the tomb lid slides
sfx('soft_thud', wt(5, 8), .25);           // the cross lands on the scroll
sfx('soft_thud', wt(6, 11), .3);           // the barrier drops
sfx('stamp_thump', wt(8, 4), .4);          // GUILTY
sfx('paper_flap', wt(9, 2), .25);          // his papers slide in
sfx('paper_flap', wt(10, 4), .3);          // the robe is lifted off
sfx('slice_swish', wt(10, 13), .3);        // the shears, behind the burst
sfx('bucket_pour_slosh', wt(11, 13), .35); // the splash in the Tiber
sfx('soft_thud', wt(13, 8), .4);           // the cell door
sfx('sparkle_soft', wt(16, 3), .3);        // the old verdict is cleared
sfx('stamp_thump', wt(16, 6), .3);         // the ban
sfx('stamp_thump', wt(17, 11), .4);        // GUILTY again
bed('room_tone_paper', S[0], S[1], .12);
bed('wind_soft', S[9], S[11], .12);
sfx('water_flow', S[13], .2);               // the river
tension(S[11], S[13]);                     // L12-L13: Rome turns on Stephen; prison
