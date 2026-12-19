// ---------- The Dead Man With The Letters (Operation Mincemeat): 11 shots ----------
// Cuts on the first word of a line (same frame as the caption change); actions on words with wt(line, word).
// Faces and key props stay above the caption band (y 1060-1240). No insignia or symbols on any uniform.
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const SHOTS = [];
const S = [0, L(2), L(3), L(5), L(6), L(7), L(8), L(9), L(10), L(11), L(12), END];

// ---- cast ----
const KHAKI = '#8c7d4e', KHAKI_DK = '#6f6238';
HATS.peaked = (ctx, hx, hy, hr, lw) => {   // officer's peaked cap, plain (no badge)
  const top = hy - hr * .62;
  ctx.beginPath(); ctx.ellipse(hx, top - hr * .22, hr * 1.18, hr * .42, 0, 0, TAU); fillStroke(ctx, KHAKI, lw);
  ctx.beginPath(); ctx.roundRect(hx - hr * .92, top - hr * .2, hr * 1.84, hr * .38, .01); fillStroke(ctx, KHAKI_DK, lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .2, top + hr * .16); ctx.quadraticCurveTo(hx + hr * .6, top + hr * .42, hx + hr * 1.25, top + hr * .2); ctx.lineTo(hx + hr * 1.1, top + hr * .05); ctx.closePath(); fillStroke(ctx, '#1d1a1c', lw);
};
function officerTorso(ctx, { tw, tTop, tBot, lw }) {
  ctx.fillStyle = KHAKI_DK; ctx.fillRect(-.012, tTop, .024, tBot - tTop);             // jacket opening
  ctx.fillStyle = '#e9e2cf'; ctx.beginPath(); ctx.moveTo(-.05, tTop); ctx.lineTo(0, tTop + .07); ctx.lineTo(.05, tTop); ctx.fill();   // shirt
  ctx.fillStyle = '#3b3326'; ctx.beginPath(); ctx.moveTo(-.012, tTop + .01); ctx.lineTo(.012, tTop + .01); ctx.lineTo(.008, tTop + .1); ctx.lineTo(-.008, tTop + .1); ctx.fill();   // tie
  for (const x of [-.075, .075]) { ctx.beginPath(); ctx.roundRect(x - .035, tTop + .08, .07, .055, .008); ctx.fillStyle = KHAKI_DK; ctx.fill(); ctx.lineWidth = lw * .6; ctx.strokeStyle = INK; ctx.stroke(); }  // chest pockets
  ctx.fillStyle = '#5a4a2a'; ctx.fillRect(-tw, -.345, tw * 2, .03);                     // belt
}
function suitTorso(ctx, { tw, tTop, tBot }) {
  ctx.fillStyle = '#f4f1e8'; ctx.beginPath(); ctx.moveTo(-.055, tTop); ctx.lineTo(0, tTop + .12); ctx.lineTo(.055, tTop); ctx.fill();
  ctx.fillStyle = '#b8322c'; ctx.beginPath(); ctx.moveTo(-.013, tTop + .01); ctx.lineTo(.013, tTop + .01); ctx.lineTo(.01, tTop + .13); ctx.lineTo(0, tTop + .15); ctx.lineTo(-.01, tTop + .13); ctx.fill();
}
const MARTIN = { cols: [KHAKI, KHAKI], belt: false, hat: 'peaked', outfit: officerTorso, face: { blink: 1, mouth: 'flat', brow: false } };
const SPY1 = { cols: ['#2d3550', '#2d3550'], belt: false, hat: 'none', outfit: suitTorso };
const SPY2 = { cols: ['#5b5f66', '#5b5f66'], belt: false, hat: 'none', outfit: suitTorso };

// ---- props ----
function briefcase(ctx, x, y, s, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-30, -62, 60, 30, 12); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-80, -42, 160, 100, 12); fillStroke(ctx, '#8a4b25', 6);
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(-80, 10, 160, 6);
  ctx.beginPath(); ctx.roundRect(-12, -46, 24, 18, 4); fillStroke(ctx, '#e8c04a', 4);
  if (open > 0) { ctx.save(); ctx.translate(0, -42); ctx.rotate(-.15 * open); envelope(ctx, 10, -30 * open, .8, 0, 'SECRET'); ctx.restore(); }
  ctx.restore();
}
function envelope(ctx, x, y, s, rot = 0, word = null, heart = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-70, -45, 140, 90, 8); fillStroke(ctx, '#fbf6e9', 6);
  ctx.beginPath(); ctx.moveTo(-68, -42); ctx.lineTo(0, 8); ctx.lineTo(68, -42); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  if (heart) { ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-26, 12, -18, -8, 0, 4); ctx.bezierCurveTo(18, -8, 26, 12, 0, 30); fillStroke(ctx, '#e0392f', 4); }
  if (word) { ctx.save(); ctx.rotate(-.12); rrect(ctx, -58, 10, 116, 30, 6); fillStroke(ctx, '#e0392f', 4); text(ctx, word, 0, 26, 22, '#fff'); ctx.restore(); }
  ctx.restore();
}
function receipt(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-50, -80); ctx.lineTo(50, -80); for (let i = 0; i <= 10; i++) ctx.lineTo(50 - i * 10, 80 + (i % 2) * 10); ctx.closePath(); fillStroke(ctx, '#ffffff', 5);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#c9c2b3'; ctx.fillRect(-34, -56 + i * 18, 68 - (i % 2) * 20, 7); }
  ctx.beginPath(); ctx.arc(0, 40, 20, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = '#e8c04a'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();   // ring
  star5(ctx, 0, 14, 12, 0, '#bfefff');
  ctx.restore();
}
function ticket(ctx, x, y, s, rot = 0, col = '#ffd23a') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-75, -38); ctx.lineTo(75, -38); ctx.arc(75, 0, 14, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(75, 38); ctx.lineTo(-75, 38); ctx.arc(-75, 0, 14, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); fillStroke(ctx, col, 5);
  ctx.setLineDash([8, 8]); line(ctx, 35, -34, 35, 34, 4, 'rgba(34,28,34,.6)'); ctx.setLineDash([]);
  text(ctx, 'ADMIT', -18, 0, 26, INK);
  ctx.restore();
}
function poisonBottle(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-40, -110); ctx.quadraticCurveTo(-40, -140, -16, -150); ctx.lineTo(-16, -180); ctx.lineTo(16, -180); ctx.lineTo(16, -150); ctx.quadraticCurveTo(40, -140, 40, -110); ctx.lineTo(40, 0); ctx.closePath(); fillStroke(ctx, '#3f8f5a', 6);
  ctx.beginPath(); ctx.roundRect(-20, -200, 40, 24, 5); fillStroke(ctx, '#7a4b2a', 5);
  ctx.beginPath(); ctx.roundRect(-32, -100, 64, 74, 6); fillStroke(ctx, '#f6f1e2', 4);
  circle(ctx, 0, -72, 15); ctx.fillStyle = INK; ctx.fill(); ctx.fillRect(-9, -62, 18, 10);     // skull (poison sign)
  circle(ctx, -6, -74, 4); circle(ctx, 6, -74, 4); ctx.fillStyle = '#f6f1e2'; ctx.fill();
  line(ctx, -20, -44, 20, -30, 6); line(ctx, -20, -30, 20, -44, 6);
  ctx.restore();
}
function tank(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-70, -18, 140, 36, 18); fillStroke(ctx, '#3d3f3a', 5);
  for (let i = -2; i <= 2; i++) { circle(ctx, i * 26 + (t * 40 % 6), 0, 10); ctx.fillStyle = '#777a72'; ctx.fill(); }
  ctx.beginPath(); ctx.roundRect(-60, -50, 120, 34, 8); fillStroke(ctx, '#7d8270', 5);
  ctx.beginPath(); ctx.roundRect(-30, -76, 56, 30, 10); fillStroke(ctx, '#868b78', 5);
  ctx.beginPath(); ctx.roundRect(24, -68, 70, 12, 4); fillStroke(ctx, '#868b78', 4);
  ctx.restore();
}
function submarine(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 300, 52, 0, Math.PI, 0); ctx.lineTo(300, 10); ctx.lineTo(-300, 10); ctx.closePath(); fillStroke(ctx, '#3c4652', 7);
  ctx.beginPath(); ctx.roundRect(-60, -120, 110, 80, 14); fillStroke(ctx, '#4a5562', 7);
  line(ctx, 10, -120, 10, -175, 7); line(ctx, 10, -175, 34, -175, 7);
  ctx.restore();
}
function rowboat(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-170, -30); ctx.lineTo(170, -30); ctx.quadraticCurveTo(150, 40, 100, 45); ctx.lineTo(-100, 45); ctx.quadraticCurveTo(-150, 40, -170, -30); ctx.closePath(); fillStroke(ctx, '#d0663a', 7);
  ctx.fillStyle = '#f3efe6'; ctx.fillRect(-160, -22, 320, 12);
  ctx.restore();
}
function islandBlob(ctx, x, y, rx, ry, seed, col) {
  const R = rng(seed), n = 14, pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = .78 + .3 * R(); pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
  ctx.beginPath(); ctx.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
  for (let i = 1; i <= n; i++) { const p = pts[i % n], q = pts[(i + 1) % n]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  ctx.closePath(); fillStroke(ctx, col, 6);
}
function straightArrow(ctx, x0, y0, x1, y1, p, col, lw = 18) {
  if (p <= 0) return; const x = lerp(x0, x1, p), y = lerp(y0, y1, p), a = Math.atan2(y1 - y0, x1 - x0), s = lw * 2.2;
  ctx.save(); ctx.lineCap = 'round';
  line(ctx, x0, y0, x, y, lw + 10, INK); line(ctx, x0, y0, x, y, lw, col);
  path(ctx, [[x + Math.cos(a) * s, y + Math.sin(a) * s], [x + Math.cos(a + 2.4) * s, y + Math.sin(a + 2.4) * s], [x + Math.cos(a - 2.4) * s, y + Math.sin(a - 2.4) * s]]); fillStroke(ctx, col, 6);
  ctx.restore();
}
function mapPin(ctx, x, y, str, col, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = '700 44px Poppins'; const w = ctx.measureText(str).width + 44, k = .85 + .15 * backOut(clamp(a));
  ctx.translate(x, y); ctx.scale(k, k); rrect(ctx, -w / 2, -36, w, 72, 36); fillStroke(ctx, col, 6); text(ctx, str, 0, 2, 44, '#fff'); ctx.restore();
}
function plane(ctx, x, y, s, rot = 0) {     // plain grey plane seen from above, no markings
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-20, -95, 40, 190, 20); fillStroke(ctx, '#8a929c', 6);
  ctx.beginPath(); ctx.moveTo(-130, -5); ctx.lineTo(130, -5); ctx.lineTo(130, 25); ctx.lineTo(-130, 25); ctx.closePath(); fillStroke(ctx, '#8a929c', 6);
  ctx.beginPath(); ctx.moveTo(-55, 70); ctx.lineTo(55, 70); ctx.lineTo(55, 88); ctx.lineTo(-55, 88); ctx.closePath(); fillStroke(ctx, '#8a929c', 5);
  ctx.restore();
}
function ship(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-120, -20); ctx.lineTo(120, -20); ctx.lineTo(90, 30); ctx.lineTo(-100, 30); ctx.closePath(); fillStroke(ctx, '#5d6670', 6);
  ctx.beginPath(); ctx.roundRect(-50, -60, 90, 42, 6); fillStroke(ctx, '#7c858f', 5);
  ctx.beginPath(); ctx.roundRect(-5, -92, 26, 34, 4); fillStroke(ctx, '#4a525b', 5);
  ctx.restore();
}
// tanks roll to GREECE from tT; a plane flies to SARDINIA from tP; two ships sail there from tS (negative times = already there)
function forcesOnMap(ctx, t, tT, tP, tS) {
  for (let i = 0; i < 3; i++) { const p = clamp((t - tT) / 2.2 * 1.3 - i * .15); tank(ctx, lerp(560 - i * 40, MAP.GR[0] - 60, easeOut(p)), lerp(230 + i * 30, MAP.GR[1] - 120 + i * 50, easeOut(p)), .8, t); }
  ctx.save(); ctx.globalAlpha = ramp(t, tS - .4, .3);
  for (let i = 0; i < 2; i++) { const p = easeOut(clamp((t - tS + .3) / 1.3 - i * .15)); ship(ctx, lerp(120 + i * 60, MAP.SA[0] + 150 + i * 40, p), lerp(250 + i * 40, MAP.SA[1] + 40 + i * 90, p), .6); }
  ctx.restore(); ctx.save(); ctx.globalAlpha = ramp(t, tP - .4, .3);
  const pp = easeOut(clamp((t - tP + .3) / 1.1)); plane(ctx, lerp(560, MAP.SA[0] + 20, pp), lerp(160, MAP.SA[1] - 120, pp), .6, -2.1); ctx.restore();
}
// sea map (south Europe, simplified): the islands are only placeholders for the three named places
const MAP = { GR: [860, 560], SA: [230, 470], SI: [520, 790] };
function seaMap(ctx, cam, t) {
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#4fb6e0'); g.addColorStop(1, '#1f86bd'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 3900);   // oversized so whips and zooms never show an edge
  ctx.strokeStyle = 'rgba(220,250,255,.35)'; ctx.lineWidth = 4; for (let i = 0; i < 26; i++) { const R = rng(i + 3), x = R() * 1300 - 100 + Math.sin(t + i) * 8, y = R() * 1100; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 6, x + 40, y); ctx.stroke(); }
  islandBlob(ctx, 540, 80, 700, 150, 9, '#9bd27a');        // mainland along the top
  islandBlob(ctx, 1010, 520, 210, 330, 4, '#9bd27a');      // Greece (right)
  islandBlob(ctx, ...MAP.SA, 70, 140, 7, '#a8d98a');       // Sardinia
  islandBlob(ctx, ...MAP.SI, 150, 80, 5, '#a8d98a');       // Sicily
}

// ---- sound ----
bed('sea_waves_gulls', S[0], S[1], .15);
sfx('soft_pop', wt(1, 12), .25);
sfx('paper_flap', wt(2, 6), .2);
sfx('ui_pop', wt(3, 8), .3); sfx('ui_pop', wt(3, 10), .3);
sfx('stamp_thump', wt(4, 4), .35);
sfx('soft_thud', wt(5, 10), .25);
sfx('soft_pop', wt(6, 1), .3);
sfx('pill_pop', wt(7, 5), .25); sfx('pill_pop', wt(7, 9), .25); sfx('pill_pop', wt(7, 12), .25);
bed('deep_space_hush', S[6], S[7], .12);
sfx('whoosh_soft', wt(8, 3), .3);
sfx('page_flip', wt(9, 0), .3);
sfx('whoosh_soft', wt(9, 8), .3);
bed('motorway_hum', S[8], S[9], .12);
sfx('whoosh_up', wt(11, 3), .3);
bed('farm_birds', S[10], S[11], .1);
sfx('soft_chime', wt(12, 7), .3);
tension(S[7], S[9]);

// ---- shots ----
// 1 (L01) morning sea off Spain: the officer floats face up beside his briefcase; a fisherman's empty rowboat comes alongside
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, 1.05 + lt * .05, dr[0], dr[1]);
  applyCam(ctx, cam, .1); drawSky(ctx, '#5ab0ee', '#ffe2b8', -400, 600); drawSun(ctx, 250, 520, 70, t, .9);
  applyCam(ctx, cam, .2); drawCloud(ctx, 640 + t * 5, 260, 80, 6);
  applyCam(ctx, cam, .5); drawSea(ctx, 600, t);
  applyCam(ctx, cam, 1);
  const bob = Math.sin(t * 2) * 6, come = easeOut(clamp(lt / 3));
  rowboat(ctx, lerp(1080, 900, come), 820 + bob, 1.1);
  const bx = lerp(1080, 900, come); line(ctx, bx - 60, 790 + bob, bx - 250, 900 + bob, 12, '#a0703a');   // an oar reaching toward the body (no fisherman drawn: max 3 characters)
  drawStick(ctx, C(MARTIN, { x: 560, y: 900 + bob * .6, s: 300, lean: -Math.PI / 2, shadow: false }));
  briefcase(ctx, 640, 905 + bob * .6, .9, ramp(t, wt(1, 12) - .1, .35));
  ctx.fillStyle = 'rgba(24,163,192,.75)'; ctx.fillRect(-600, 915, 2300, 70);
  label(ctx, 'Spain', 110, 380, ramp(t, wt(1, 10), .3));
} });
// 2 (L02) two spies with the body on a table behind them; one taps his nose on "purpose"
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 700, 1.08 + lt * .04, dr[0], dr[1]);
  applyCam(ctx, cam, .3);
  ctx.fillStyle = '#e6d3b0'; ctx.fillRect(-500, -400, 2100, 1300);                    // office wall
  ctx.fillStyle = '#c9b38c'; for (let x = -480; x < 1600; x += 120) ctx.fillRect(x, -400, 8, 1300);
  ctx.beginPath(); ctx.roundRect(640, 220, 300, 220, 12); fillStroke(ctx, '#bfe6f8', 8);   // window
  line(ctx, 790, 220, 790, 440, 6); drawCloud(ctx, 760 + t * 5, 320, 40, 3);
  drawLantern(ctx, 230, 260, 1.1, 1, t);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-500, 900, 2100, 900);                     // floor
  ctx.beginPath(); ctx.roundRect(120, 700, 840, 60, 10); fillStroke(ctx, '#7a4b2a', 7);  // table
  for (const x of [170, 910]) { ctx.beginPath(); ctx.roundRect(x - 14, 760, 28, 150, 6); fillStroke(ctx, '#6a3f22', 6); }
  briefcase(ctx, 540, 650, 1.3, 1);                                                    // the briefcase they prepared
  const nose = ramp(t, wt(2, 6) - .1, .25);
  drawStick(ctx, C(SPY1, { x: 330, y: 1010, s: 430, face: { eyes: nose > .5 ? 'smug' : 'normal', look: [.5, 0], mouth: 'smirk' }, arms: { L: [.3, -.1], R: nose > 0 ? { ik: [.05, -.72] } : [.3, -.1] } }));
  drawStick(ctx, C(SPY2, { x: 760, y: 1010, s: 410, flip: -1, face: { eyes: 'normal', look: [.4, 0], mouth: 'smile' }, arms: { L: [.3, -.1], R: [1.6, -.4] } }));
} });
// 3 (L03-L04) sea map: arrows to GREECE and SARDINIA; on "Sicily" the real target lights up
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const tS = wt(4, 4), push = clamp((t - tS + .3) / .8), dr = drift(t, 2);
  const cam = zoomAt(lerp(540, MAP.SI[0], ease(push)), lerp(560, MAP.SI[1], ease(push)), 1 + lt * .02 + .35 * ease(push), dr[0], dr[1]);
  seaMap(ctx, cam, t);
  straightArrow(ctx, 470, 330, MAP.GR[0] - 60, MAP.GR[1] - 30, ramp(t, wt(3, 8) - .2, .4), '#ffffff');
  straightArrow(ctx, 430, 300, MAP.SA[0] + 60, MAP.SA[1] - 80, ramp(t, wt(3, 10) - .2, .4), '#ffffff');
  mapPin(ctx, MAP.GR[0], MAP.GR[1] + 20, 'GREECE', '#2f63c9', ramp(t, wt(3, 8), .3));
  mapPin(ctx, MAP.SA[0], MAP.SA[1] + 180, 'SARDINIA', '#2f63c9', ramp(t, wt(3, 10), .3));
  const real = ramp(t, tS, .3);
  if (real > 0) { ctx.save(); ctx.globalAlpha = .5 * (1 - (t - tS) % .6 / .6) * real; ellipse(ctx, ...MAP.SI, 190 + 60 * ((t - tS) % .6), 110 + 40 * ((t - tS) % .6)); ctx.lineWidth = 12; ctx.strokeStyle = '#e0392f'; ctx.stroke(); ctx.restore(); }
  mapPin(ctx, MAP.SI[0], MAP.SI[1] - 150, 'SICILY', '#e0392f', real);
  label(ctx, 'Real target', 330, 1440, ramp(t, tS + .2, .3));
} });
// 4 (L05) who he really was: a park bench at dusk, a worn cap and a poison bottle tipping over on "poison"
SHOTS.push({ start: S[3], end: S[4], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.05 + lt * .05, dr[0], dr[1]);
  applyCam(ctx, cam, .1); drawSky(ctx, '#6b7fc0', '#f2b48a', -400, 640); drawSun(ctx, 820, 560, 70, t, .6);
  applyCam(ctx, cam, .3); drawPillars(ctx, 700, 'B', .4);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#7fae6a'; ctx.fillRect(-600, 680, 2300, 1800); grassTufts(ctx, 0, 700, 1000, 1, 3, 14);
  // bench
  ctx.beginPath(); ctx.roundRect(160, 640, 560, 34, 8); fillStroke(ctx, '#a86b3c', 7); ctx.beginPath(); ctx.roundRect(160, 560, 560, 30, 8); fillStroke(ctx, '#a86b3c', 7);
  for (const x of [200, 680]) { ctx.beginPath(); ctx.roundRect(x - 12, 670, 24, 140, 5); fillStroke(ctx, '#3b3330', 6); }
  // worn cap on the bench
  ctx.save(); ctx.translate(330, 636); ctx.beginPath(); ctx.ellipse(0, 0, 70, 34, 0, Math.PI, 0); fillStroke(ctx, '#6d6a64', 6); ctx.beginPath(); ctx.ellipse(60, -2, 44, 10, 0, 0, TAU); fillStroke(ctx, '#55524c', 5);
  ctx.fillStyle = '#8b877f'; ctx.fillRect(-20, -26, 22, 12); ctx.restore();
  const tip = kf(t, [[wt(5, 10) - .15, 0], [wt(5, 10) + .25, 1.05, easeOut]]);
  poisonBottle(ctx, 740, 820, 1.1, tip);
  label(ctx, 'Wales', 110, 380, ramp(t, wt(5, 4), .3));
} });
// 5 (L06) a uniform pops onto him and his new name appears on "Martin"
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.1 + lt * .05, dr[0], dr[1]);
  applyCam(ctx, cam, .3); ctx.fillStyle = '#e6d3b0'; ctx.fillRect(-500, -400, 2100, 1400); ctx.fillStyle = '#c9b38c'; for (let x = -480; x < 1600; x += 120) ctx.fillRect(x, -400, 8, 1400);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-500, 980, 2100, 900);
  const on = t >= wt(6, 1) + .1, pf = clamp((t - wt(6, 1)) / .5);
  // he stands propped against a coat stand (eyes closed): plain clothes, then the officer's uniform
  drawStick(ctx, on ? C(MARTIN, { x: 540, y: 1010, s: 600, arms: { L: [.15, -.05], R: [.15, -.05] } })
    : { x: 540, y: 1010, s: 600, cols: ['#9a9890', '#9a9890'], belt: false, hat: 'none', face: { blink: 1, mouth: 'flat', brow: false }, arms: { L: [.15, -.05], R: [.15, -.05] } });
  if (pf > 0 && pf < 1) puff(ctx, 540, 700, 230 * (.6 + .4 * pf), pf, '#ffffff', 3, 1 - pf);
  label(ctx, 'Major William Martin', 170, 250, ramp(t, wt(6, 6) - .1, .3));
  label(ctx, 'Royal Marines', 300, 345, ramp(t, wt(6, 6) + .4, .3));
} });
// 6 (L07) the pocket: a hand fills it; a fiancee's letter, a ring receipt and ticket stubs pop in on their words
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1 + lt * .025, dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = KHAKI; ctx.fillRect(-500, -400, 2100, 2400);                         // close on the jacket
  ctx.fillStyle = KHAKI_DK; ctx.fillRect(520, -400, 40, 2400);
  for (let i = 0; i < 4; i++) { circle(ctx, 600, 80 + i * 300, 22); fillStroke(ctx, '#c9a24a', 5); }
  ctx.beginPath(); ctx.roundRect(110, 520, 360, 330, 24); fillStroke(ctx, KHAKI_DK, 8);  // chest pocket
  ctx.save(); ctx.setLineDash([14, 12]); rrect(ctx, 132, 600, 316, 228, 16); ctx.lineWidth = 5; ctx.strokeStyle = '#e9dcae'; ctx.stroke(); ctx.restore();   // stitching
  ctx.beginPath(); ctx.roundRect(100, 500, 380, 90, 20); fillStroke(ctx, '#7b6c41', 8);  // flap
  const items = [[wt(7, 5), (x, y, s, r) => envelope(ctx, x, y, s * 1.4, r, null, true)], [wt(7, 9), (x, y, s, r) => receipt(ctx, x, y, s * 1.2, r)],
    [wt(7, 12), (x, y, s, r) => { ticket(ctx, x - 20, y - 20, s, r - .2, '#ffd23a'); ticket(ctx, x + 20, y + 20, s, r + .15, '#8fd3ff'); }]];
  items.forEach(([t0, draw], i) => {
    const pop = clamp((t - t0 + .15) / .3), into = clamp((t - t0 - 1.0) / .4);
    if (pop <= 0 || into >= 1) return;
    const x = lerp(600, 290, easeIn(into)), y = lerp(330 + i * 20, 640, easeIn(into)), s = 1.7 * backOut(pop) * (1 - .7 * into);
    draw(x, y, s, Math.sin(t * 2 + i) * .1);
  });
  // a hand pushes into the pocket before the items arrive ("filled his pockets")
  const push = kf(t, [[wt(7, 0) - .2, 0], [wt(7, 0) + .2, 1], [wt(7, 2) + .3, 1], [wt(7, 2) + .6, 0]]);
  if (push > 0) { ctx.save(); line(ctx, 1200, 900, lerp(1100, 380, push), lerp(860, 560, push), 34, INK); circle(ctx, lerp(1100, 380, push), lerp(860, 560, push), 40); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
  label(ctx, 'Pocket', 650, 1450, ramp(t, wt(7, 2), .3) * (1 - clamp((t - wt(7, 5)) / .2)));
} });
// 7 (L08) night: a submarine surfaces and slips him into the sea
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.04 + lt * .05, dr[0], dr[1]);
  applyCam(ctx, cam, .1); drawSky(ctx, '#0e1838', '#2b3f78', -400, 640);
  for (let i = 0; i < 30; i++) { const R = rng(i + 50); star5(ctx, R() * 1200 - 60, R() * 560 - 100, 4 + R() * 5, 0, 'rgba(255,250,210,.85)'); }
  circle(ctx, 820, 200, 58); ctx.fillStyle = '#fff6c4'; ctx.fill();
  applyCam(ctx, cam, .5); drawSea(ctx, 640, t, 2600, ['#2a5a8a', '#1b3f6e', '#0e2647']);
  applyCam(ctx, cam, 1);
  const rise = easeOut(clamp(lt / .8)), sx = 560, sy = 830 - 40 * rise;
  submarine(ctx, sx, sy, 1.1);
  const slide = clamp((t - wt(8, 3)) / .9), bx = lerp(800, 960, slide), by = lerp(sy - 52, 900, easeIn(slide));
  drawStick(ctx, C(MARTIN, { x: bx, y: by, s: 230, lean: -Math.PI / 2, shadow: false }));
  ctx.fillStyle = '#1b3f6e'; ctx.fillRect(-600, 860, 2300, 1600);                      // water in front of the hull
  ctx.strokeStyle = 'rgba(210,250,255,.5)'; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { const x = 160 + i * 150; ctx.beginPath(); ctx.moveTo(x, 868); ctx.quadraticCurveTo(x + 30, 856, x + 60, 868); ctx.stroke(); }
  if (slide >= 1) { const sp = clamp((t - wt(8, 3) - .9) / .6); ctx.save(); ctx.globalAlpha = 1 - sp; ellipse(ctx, 820, 870, 40 + 140 * sp, 10 + 30 * sp); ctx.lineWidth = 7; ctx.strokeStyle = '#d6f4ff'; ctx.stroke(); ctx.restore(); }
  label(ctx, 'Off Spain', 110, 380, ramp(t, wt(8, 9), .3));
  label(ctx, 'April 1943', 330, 1440, ramp(t, wt(8, 3), .3));
} });
// 8 (L09) the letters are copied (a stack fans out), then the copies sweep off toward Germany on "fell"
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.05 + lt * .04, dr[0], dr[1]);
  applyCam(ctx, cam, .3); ctx.fillStyle = '#c7cdd6'; ctx.fillRect(-500, -400, 2100, 2400);
  ctx.fillStyle = '#b3bac5'; for (let y = -400; y < 2000; y += 140) ctx.fillRect(-500, y, 2100, 10);
  applyCam(ctx, cam, 1);
  ctx.beginPath(); ctx.roundRect(60, 820, 960, 70, 12); fillStroke(ctx, '#6a4a32', 7);   // desk
  const fan = ramp(t, wt(9, 0), .6), n = 5, go = easeIn(clamp((t - wt(9, 8) + .1) / .7));
  for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1), d = clamp(go * 1.4 - k * .4); ctx.save(); ctx.translate(540 + (k - .5) * 520 * fan * (1 - .7 * d) + 260 * d, 660 + Math.abs(k - .5) * 60 * fan - 220 * d); ctx.rotate((k - .5) * .5 * fan * (1 - d) + .15 * d); ctx.scale(1 - .45 * d, 1 - .45 * d);
    ctx.beginPath(); ctx.roundRect(-130, -170, 260, 340, 10); fillStroke(ctx, '#fbf6e9', 6);
    for (let j = 0; j < 7; j++) { ctx.fillStyle = '#c9c2b3'; ctx.fillRect(-95, -125 + j * 36, 190 - (j % 3) * 30, 12); } ctx.restore(); }
  label(ctx, 'Germany', 700, 300, ramp(t, wt(9, 5), .3));
} });
// 9 (L10) the map again: tanks roll toward GREECE; a plane and two ships head for SARDINIA (S1: aircraft and naval elements)
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 560, 1.02 + lt * .03, dr[0], dr[1]);
  seaMap(ctx, cam, t);
  mapPin(ctx, MAP.GR[0], MAP.GR[1] + 20, 'GREECE', '#2f63c9'); mapPin(ctx, MAP.SA[0], MAP.SA[1] + 180, 'SARDINIA', '#2f63c9'); mapPin(ctx, MAP.SI[0], MAP.SI[1] - 150, 'SICILY', '#e0392f');
  forcesOnMap(ctx, t, wt(10, 0), wt(10, 7), wt(10, 8));
} });
// 10 (L11) the map: landing boats reach SICILY on "landed"; on "elsewhere" rings flash on GREECE and SARDINIA where the forces sit
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), z = ease(clamp(lt / 2.5)), cam = zoomAt(lerp(540, MAP.SI[0], z), lerp(560, 700, z), 1.02 + .2 * z, dr[0], dr[1]);
  seaMap(ctx, cam, t);
  mapPin(ctx, MAP.GR[0], MAP.GR[1] + 20, 'GREECE', '#2f63c9'); mapPin(ctx, MAP.SA[0], MAP.SA[1] + 180, 'SARDINIA', '#2f63c9');
  forcesOnMap(ctx, t, -9, -9, -9);
  const land = easeOut(clamp((t - wt(11, 3) + .8) / 1.2));
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(lerp(300 + i * 220, 400 + i * 120, land), lerp(1010, 900, land) + i * 8); ctx.scale(.45, .45);
    ctx.beginPath(); ctx.moveTo(-110, -40); ctx.lineTo(110, -40); ctx.lineTo(90, 30); ctx.lineTo(-90, 30); ctx.closePath(); fillStroke(ctx, '#6f7a5a', 8);
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-120, 26, 240, 10); ctx.restore(); }
  const si = ramp(t, wt(11, 5), .3);
  if (si > 0) { const q = (t - wt(11, 5)) % .6; ctx.save(); ctx.globalAlpha = .5 * (1 - q / .6) * si; ellipse(ctx, ...MAP.SI, 190 + 60 * q, 110 + 40 * q); ctx.lineWidth = 12; ctx.strokeStyle = '#e0392f'; ctx.stroke(); ctx.restore(); }
  mapPin(ctx, MAP.SI[0], MAP.SI[1] - 150, 'SICILY', '#e0392f');
  const el = ramp(t, wt(11, 11) - .1, .3);
  if (el > 0) for (const [x, y] of [MAP.GR, MAP.SA]) { const q = (t - wt(11, 11)) % .6; ctx.save(); ctx.globalAlpha = .6 * (1 - q / .6) * el; ellipse(ctx, x, y, 150 + 60 * q, 200 + 40 * q); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  label(ctx, 'July 1943', 330, 1440, ramp(t, wt(11, 7), .3));
} });
// 11 (L12) a sunny grave in Spain: under MAJOR WILLIAM MARTIN his real name appears on "added"
SHOTS.push({ start: S[10], end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.06 + lt * .035, dr[0], dr[1]);
  applyCam(ctx, cam, .1); drawSky(ctx, '#3ea6ee', '#d6f0fb', -400, 700); drawSun(ctx, 830, 220, 64, t, .8);
  applyCam(ctx, cam, .25); drawCloud(ctx, 220 + t * 4, 260, 80, 5); drawPillars(ctx, 720, 'A', .3);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-600, 700, 2300, 1800); grassTufts(ctx, 0, 720, 1000, 1, 8, 16);
  treeTop(ctx, 120, 600, 90, 3, .6); treeTop(ctx, 980, 620, 80, 7, .6);
  ctx.beginPath(); ctx.moveTo(250, 960); ctx.lineTo(250, 420); ctx.quadraticCurveTo(540, 250, 830, 420); ctx.lineTo(830, 960); ctx.closePath(); fillStroke(ctx, '#e9e6de', 8);
  shadeShape(ctx, () => { ctx.beginPath(); ctx.moveTo(250, 960); ctx.lineTo(250, 420); ctx.quadraticCurveTo(540, 250, 830, 420); ctx.lineTo(830, 960); ctx.closePath(); }, 1, .14, .4, [250, 300, 580, 660]);
  text(ctx, 'MAJOR', 540, 470, 44, '#5d5a54'); text(ctx, 'WILLIAM MARTIN', 540, 530, 44, '#5d5a54');
  const nm = clamp((t - wt(12, 7) + .1) / .9);
  if (nm > 0) { ctx.save(); ctx.beginPath(); ctx.rect(270, 600, 540 * nm, 140); ctx.clip(); text(ctx, 'GLYNDWR', 540, 640, 50, '#2c2a27'); text(ctx, 'MICHAEL', 540, 705, 50, '#2c2a27'); ctx.restore(); }
  for (const [x, c] of [[400, '#e0392f'], [470, '#ffd23a'], [620, '#e8619a']]) { line(ctx, x, 990, x + 6, 930, 6, '#3fa35b'); circle(ctx, x + 6, 925, 16); fillStroke(ctx, c, 4); }
} });
