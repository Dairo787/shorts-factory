// ---------- The Bridge Left With No Road At Either End: 13 script lines ----------
// Cuts on the first word of each line (same frame as the caption change); a few lines get a second framing on a word.
// Every action is anchored to a word with wt(line, word). Cast with faces (3): the road worker (flat cap, blue
// overalls, shovel), the hiker (sun hat, green shirt, backpack) and the jumper (white helmet, red shirt, black
// harness). County hands are only a hand and a stamp. Nobody is in the flood water. No logos, no company names.
// Faces and key props stay above the caption band (y 1060-1240) or below it.
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const SHOTS = [];
const fadeOut = (t, t1, d = .15) => 1 - clamp((t - (t1 - d)) / d);
const blinkAt = (t, t0) => (t > t0 && t < t0 + .1) ? 1 : 0;

// ---------- costumes ----------
HATS.flatcap = (ctx, hx, hy, hr, lw) => {   // 1930s flat cap, brim to the right
  const top = hy - hr * .55;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, top + .03); ctx.quadraticCurveTo(hx - hr * .9, hy - hr * 1.32, hx + hr * .2, hy - hr * 1.22);
  ctx.quadraticCurveTo(hx + hr * 1.05, hy - hr * 1.1, hx + hr * 1.05, top + .01); ctx.closePath(); fillStroke(ctx, '#7a5a3c', lw);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(40,20,0,.2)'; ctx.fillRect(hx + hr * .3, hy - hr * 2, hr, hr * 2); ctx.restore();
  ellipse(ctx, hx + hr * .95, top + .015, hr * .55, hr * .12, .08); fillStroke(ctx, '#6a4c31', lw);
};
HATS.sunhat = (ctx, hx, hy, hr, lw) => {    // tan bucket hat with a green band
  const rimY = hy - hr * .5;
  ellipse(ctx, hx, rimY + .015, hr * 1.38, hr * .2); fillStroke(ctx, '#d9b77a', lw);
  const crown = () => { ctx.beginPath(); ctx.moveTo(hx - hr * .88, rimY + .01); ctx.quadraticCurveTo(hx - hr * .85, hy - hr * 1.42, hx, hy - hr * 1.4); ctx.quadraticCurveTo(hx + hr * .85, hy - hr * 1.42, hx + hr * .88, rimY + .01); ctx.closePath(); };
  crown(); ctx.fillStyle = '#e4c58a'; ctx.fill();
  ctx.save(); crown(); ctx.clip(); ctx.fillStyle = '#3f8a4a'; ctx.fillRect(hx - hr, rimY - hr * .28, hr * 2, hr * .22); ctx.fillStyle = 'rgba(60,30,0,.16)'; ctx.fillRect(hx + hr * .3, hy - hr * 2, hr, hr * 2); ctx.restore();
  crown(); fillStroke(ctx, null, lw);
};
HATS.jhelmet = (ctx, hx, hy, hr, lw) => {   // white climbing-style helmet with an orange stripe
  const rimY = hy - hr * .38;
  const dome = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.06, rimY); ctx.quadraticCurveTo(hx - hr * 1.05, hy - hr * 1.42, hx, hy - hr * 1.38); ctx.quadraticCurveTo(hx + hr * 1.05, hy - hr * 1.42, hx + hr * 1.06, rimY); ctx.quadraticCurveTo(hx, rimY + .03, hx - hr * 1.06, rimY); ctx.closePath(); };
  dome(); ctx.fillStyle = '#f7f7f4'; ctx.fill();
  ctx.save(); dome(); ctx.clip(); ctx.fillStyle = '#f07a2a'; ctx.fillRect(hx - .02, hy - hr * 1.5, .04, hr * 1.2); ctx.fillStyle = 'rgba(30,30,60,.14)'; ctx.fillRect(hx + hr * .35, hy - hr * 2, hr, hr * 2); ctx.restore();
  dome(); fillStroke(ctx, null, lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .98, rimY); ctx.quadraticCurveTo(hx - hr * .9, hy + hr * .5, hx - hr * .4, hy + hr * .88); ctx.moveTo(hx + hr * .98, rimY); ctx.quadraticCurveTo(hx + hr * .9, hy + hr * .5, hx + hr * .4, hy + hr * .88); ctx.lineWidth = .009; ctx.strokeStyle = INK; ctx.stroke();
};
function overalls(ctx, { tw, tTop }) {   // blue bib overalls over a cream shirt
  ctx.fillStyle = '#f1e7cf'; ctx.fillRect(-tw, tTop - .02, tw * 2, .11);
  ctx.fillStyle = '#3f67b0'; ctx.fillRect(-.085, tTop + .08, .17, .5); ctx.fillRect(-tw, -.37, tw * 2, .2);
  ctx.strokeStyle = '#3f67b0'; ctx.lineWidth = .026; ctx.beginPath(); ctx.moveTo(-.075, tTop); ctx.lineTo(-.07, tTop + .09); ctx.moveTo(.075, tTop); ctx.lineTo(.07, tTop + .09); ctx.stroke();
  ctx.fillStyle = '#e8c04a'; circle(ctx, -.068, tTop + .095, .011); ctx.fill(); circle(ctx, .068, tTop + .095, .011); ctx.fill();
  rrect(ctx, -.04, tTop + .13, .08, .06, .008); ctx.fillStyle = '#34579a'; ctx.fill();
}
function hikerTop(ctx, { tw, tTop }) {   // backpack straps over a green shirt
  ctx.strokeStyle = '#7a4e2b'; ctx.lineWidth = .028; ctx.beginPath(); ctx.moveTo(-.07, tTop - .01); ctx.lineTo(-.06, -.36); ctx.moveTo(.07, tTop - .01); ctx.lineTo(.06, -.36); ctx.stroke();
  ctx.fillStyle = '#6b4426'; ctx.fillRect(-tw, -.47, tw * 2, .022);
}
function harness(ctx, { tw, tTop }) {    // black body harness with a steel ring at the chest
  ctx.strokeStyle = '#1f1d22'; ctx.lineWidth = .026; ctx.beginPath();
  ctx.moveTo(-.08, tTop - .01); ctx.lineTo(.06, -.33); ctx.moveTo(.08, tTop - .01); ctx.lineTo(-.06, -.33); ctx.stroke();
  ctx.fillStyle = '#1f1d22'; ctx.fillRect(-tw, -.36, tw * 2, .04);
  circle(ctx, 0, tTop + .14, .022); ctx.lineWidth = .012; ctx.strokeStyle = '#c9ced4'; ctx.stroke();
}
function shovel(ctx, k, h, ang, side) {
  if (k !== 'R') return;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(side * .25);
  line(ctx, 0, -.12, 0, .26, .018, '#8a5a32');
  ctx.beginPath(); ctx.moveTo(-.05, .25); ctx.lineTo(.05, .25); ctx.lineTo(.045, .33); ctx.quadraticCurveTo(0, .37, -.045, .33); ctx.closePath(); fillStroke(ctx, '#9aa3ab', .008);
  ctx.restore();
}
const WORKER = { cols: ['#f1e7cf', '#f1e7cf'], belt: false, hat: 'flatcap', outfit: overalls, prop: shovel };
const HIKER = { cols: ['#3fa35b', '#3fa35b'], belt: false, hat: 'sunhat', outfit: hikerTop };
const JUMPER = { cols: ['#e0392f', '#e0392f'], belt: false, hat: 'jhelmet', outfit: harness };
function backpack(ctx, x, y, s, flip = 1) {   // drawn before the hiker, sticking out behind the back
  ctx.save(); ctx.translate(x - flip * s * .13, y - s * .47); rrect(ctx, -s * .07, -s * .13, s * .14, s * .24, s * .03); fillStroke(ctx, '#e07a2a', s * .015);
  rrect(ctx, -s * .06, -s * .16, s * .12, s * .06, s * .02); fillStroke(ctx, '#c4621d', s * .012); ctx.restore();
}

// ---------- world ----------
function skyBack(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .15);
  const st = o.storm || 0;
  const g = ctx.createLinearGradient(0, -400, 0, 1100);
  g.addColorStop(0, mix('#3ea6ee', '#5d7896', st)); g.addColorStop(1, mix('#c9ecfb', '#b5c3cf', st));
  ctx.fillStyle = g; ctx.fillRect(-2000, -2400, 5080, 5000);
  if (st < .9) drawSun(ctx, 860, 250, 66, t, .85 * (1 - st));
  for (const [x, y, s, sd] of [[160, 230, 90, 3], [620, 140, 70, 5], [980, 330, 80, 8], [380, 400, 50, 2]]) drawCloud(ctx, x + t * 5, y, s, sd, .95 * (1 - st * .6));
}
function ridges(ctx, cam, o = {}) {   // far blue range, mid brown-green range (depths .35 and .6)
  const st = o.storm || 0;
  applyCam(ctx, cam, .35);
  ctx.beginPath(); ctx.moveTo(-1200, 900);
  for (let x = -1200; x <= 2300; x += 40) ctx.lineTo(x, 470 - 120 * Math.abs(Math.sin(x * .0042 + .6)) - 50 * Math.sin(x * .011));
  ctx.lineTo(2300, 900); ctx.closePath(); ctx.fillStyle = mix('#8fb2d6', '#7b8ea3', st); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.35)'; ctx.stroke();
  applyCam(ctx, cam, .6);
  ctx.beginPath(); ctx.moveTo(-1200, 1300);
  for (let x = -1200; x <= 2300; x += 30) ctx.lineTo(x, 600 - 140 * Math.abs(Math.sin(x * .0031 + 2.1)) - 30 * Math.sin(x * .017));
  ctx.lineTo(2300, 1300); ctx.closePath(); ctx.fillStyle = mix('#a9b36a', '#8a9160', st); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(34,28,34,.5)'; ctx.stroke();
  const R = rng(9); ctx.fillStyle = 'rgba(70,110,50,.55)';
  for (let i = 0; i < 40; i++) { const x = -1100 + R() * 3300, y = 560 + R() * 500; circle(ctx, x, y, 12 + R() * 14); ctx.fill(); }
}
// the canyon: two cliffs with tops at deck level, gorge down to the river; bridge centre cx, deck y DY, span SP
const BR = { cx: 540, DY: 640, SP: 660 };
function cliff(ctx, side, o = {}) {   // side -1 left, 1 right; inner face at BR.cx + side * SP/2
  const { cx, DY, SP } = BR, e = cx + side * SP / 2, far = side * 2400 + cx;
  ctx.beginPath(); ctx.moveTo(far, DY - 10); ctx.lineTo(e + side * 60, DY - 18); ctx.lineTo(e + side * 8, DY + 10);
  ctx.lineTo(e - side * 10, DY + 260); ctx.lineTo(e + side * 40, DY + 520); ctx.lineTo(e - side * 30, DY + 760); ctx.lineTo(e + side * 10, 1560); ctx.lineTo(far, 1560); ctx.closePath();
  ctx.fillStyle = '#c98f5a'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(90,40,20,.22)'; for (let i = 0; i < 9; i++) ctx.fillRect(Math.min(e, far) - 50, DY + 60 + i * 100, Math.abs(far - e) + 100, 18);
  ctx.fillStyle = 'rgba(255,240,210,.25)'; ctx.fillRect(Math.min(e, far), DY - 20, Math.abs(far - e), 30);
  ctx.restore();
  // cliff-top scrub (green bushes), grown thicker when o.overgrown
  const R = rng(side > 0 ? 21 : 22), n = 8 + Math.round((o.overgrown || 0) * 6);
  for (let i = 0; i < n; i++) { const x = e + side * (40 + R() * 900 * (i < 6 ? .35 : 1)), r = 20 + R() * 22; treeTop(ctx, x, DY - 14 - r * .2, r, 30 + i, 1); }
}
function river(ctx, t, o = {}) {
  const y0 = 1500 - (o.flood || 0) * 380, col = o.flood ? mix('#5fb4d8', '#9a7048', clamp(o.flood * 1.6)) : '#5fb4d8';
  ctx.beginPath(); ctx.moveTo(-1200, y0);
  for (let x = -1200; x <= 2300; x += 30) ctx.lineTo(x, y0 + 8 * Math.sin(x * .02 + t * (o.flood ? 9 : 3)));
  ctx.lineTo(2300, 2200); ctx.lineTo(-1200, 2200); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 14; i++) { const x = ((i * 157 + t * (o.flood ? 520 : 90)) % 1500) - 200; rrect(ctx, x, y0 + 30 + (i % 4) * 45, 60, 8, 4); ctx.fill(); }
}
// concrete open-spandrel arch bridge; o.broken: jagged deck ends; o.cracks: pebbles; o.platform: jump platform
function archBridge(ctx, t, o = {}) {
  const { cx, DY, SP } = BR, x0 = cx - SP / 2 - 30, x1 = cx + SP / 2 + 30, ay = DY + 280;
  const con = '#ece6da', conSh = '#cfc6b6';
  // arch rib
  ctx.beginPath(); ctx.moveTo(cx - SP / 2 + 4, ay); ctx.quadraticCurveTo(cx, DY - 150, cx + SP / 2 - 4, ay);
  ctx.lineTo(cx + SP / 2 - 44, ay + 6); ctx.quadraticCurveTo(cx, DY - 80, cx - SP / 2 + 44, ay + 6); ctx.closePath(); fillStroke(ctx, con, 7);
  // spandrel columns from the arch up to the deck
  for (let i = -5; i <= 5; i++) {
    const x = cx + i * SP / 12, u = (x - cx) / (SP / 2), yA = lerp(DY + 40, ay, u * u) - 8;
    if (yA - DY < 40) continue;
    rrect(ctx, x - 11, DY + 26, 22, yA - DY - 20, 3); fillStroke(ctx, conSh, 5);
  }
  // deck slab and railing
  rrect(ctx, x0, DY, x1 - x0, 32, 4); fillStroke(ctx, con, 7);
  ctx.fillStyle = 'rgba(80,60,40,.18)'; ctx.fillRect(x0 + 4, DY + 20, x1 - x0 - 8, 9);
  line(ctx, x0 + 6, DY - 46, x1 - 6, DY - 46, 9, INK); line(ctx, x0 + 6, DY - 46, x1 - 6, DY - 46, 4, con);
  for (let x = x0 + 14; x < x1; x += 34) { rrect(ctx, x - 5, DY - 46, 10, 46, 2); fillStroke(ctx, con, 3.5); }
  if (o.broken) {   // jagged broken ends where the road used to meet the deck
    for (const [ex, sgn] of [[x0, -1], [x1, 1]]) {
      ctx.beginPath(); ctx.moveTo(ex, DY - 50); ctx.lineTo(ex + sgn * 26, DY - 30); ctx.lineTo(ex + sgn * 8, DY - 8); ctx.lineTo(ex + sgn * 34, DY + 8); ctx.lineTo(ex + sgn * 12, DY + 22); ctx.lineTo(ex + sgn * 30, DY + 34); ctx.lineTo(ex, DY + 34); ctx.closePath(); fillStroke(ctx, con, 6);
      for (const k of [0, 1]) line(ctx, ex + sgn * 20, DY - 18 + k * 26, ex + sgn * 56, DY - 30 + k * 22, 5, '#7a4e2b');
      for (let i = 0; i < 5; i++) { circle(ctx, ex + sgn * (50 + i * 22), DY - 6 - (i % 2) * 10, 11 + (i % 3) * 3); fillStroke(ctx, '#b9b0a2', 4); }
    }
  }
  if (o.platform) {   // jump platform on the railing, with a coiled cord
    const px = cx + 40, a = clamp(o.platform);
    ctx.save(); ctx.globalAlpha = a;
    rrect(ctx, px - 70, DY - 66, 140, 20, 4); fillStroke(ctx, '#f2b52a', 5);
    line(ctx, px - 60, DY - 66, px - 60, DY - 140, 7, INK); line(ctx, px + 60, DY - 66, px + 60, DY - 140, 7, INK); line(ctx, px - 60, DY - 140, px + 60, DY - 140, 7, INK);
    for (let i = 0; i < 4; i++) { ellipse(ctx, px - 100, DY - 30 - i * 6, 26, 10); ctx.lineWidth = 6; ctx.strokeStyle = '#2f63c9'; ctx.stroke(); }
    ctx.restore();
  }
}
function pebbles(ctx, x, y0, t, t0, n = 5, seed = 4) {   // little rocks dropping off a broken end
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const tt = t - t0 - i * .35 - R() * .2; if (tt < 0) continue; const p = (tt % 2.2); circle(ctx, x + (R() - .5) * 30 + p * 14, y0 + 300 * p * p, 6 + R() * 5); fillStroke(ctx, '#9a8f80', 3); }
}
function gorgeBack(ctx, o = {}) {   // the far wall of the gorge, seen between the two cliffs
  const { cx, DY, SP } = BR;
  ctx.beginPath(); ctx.moveTo(cx - SP, DY + 30); ctx.quadraticCurveTo(cx - 200, DY - 10, cx, DY + 20); ctx.quadraticCurveTo(cx + 220, DY - 20, cx + SP, DY + 30); ctx.lineTo(cx + SP, 1600); ctx.lineTo(cx - SP, 1600); ctx.closePath();
  ctx.fillStyle = mix('#b07a4a', '#8a6a52', o.storm || 0); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.5)'; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(70,30,10,.2)'; for (let i = 0; i < 8; i++) ctx.fillRect(cx - SP, DY + 90 + i * 110, 2 * SP, 22);
  ctx.fillStyle = 'rgba(60,110,50,.55)'; const R = rng(31); for (let i = 0; i < 14; i++) { circle(ctx, cx - SP * .6 + R() * SP * 1.2, DY + 60 + R() * 700, 14 + R() * 12); ctx.fill(); }
  const g = ctx.createLinearGradient(0, DY, 0, 1500); g.addColorStop(0, 'rgba(40,20,30,0)'); g.addColorStop(1, 'rgba(40,20,30,.25)'); ctx.fillStyle = g; ctx.fillRect(cx - SP, DY, 2 * SP, 1000);
  ctx.restore();
}
function canyonScene(ctx, cam, t, o = {}) {
  skyBack(ctx, cam, t, o); ridges(ctx, cam, o);
  applyCam(ctx, cam, 1);
  gorgeBack(ctx, o);
  river(ctx, t, o);
  cliff(ctx, -1, o); cliff(ctx, 1, o);
  archBridge(ctx, t, o);
  if (o.extra) o.extra(ctx);
  if (o.rain) rainFX(ctx, t, o.rain);
}
function rainFX(ctx, t, a) {
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a) * .7; ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const R = rng(17); ctx.beginPath();
  for (let i = 0; i < 160; i++) { const x = (R() * 1300 - 100 + t * 120) % 1300 - 100, y = (R() * 2000 + t * 1700) % 2000 - 80; ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 48); }
  ctx.stroke(); ctx.restore();
}
function rainCloud(ctx, x, y, s, seed, a = 1) {
  ctx.save(); ctx.globalAlpha = a; cloudShape(ctx, x, y, s, seed); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); cloudShape(ctx, x, y, s, seed); ctx.fillStyle = '#8796a8'; ctx.fill();
  ctx.save(); cloudShape(ctx, x, y, s, seed); ctx.clip(); ctx.fillStyle = '#6c7a8c'; ctx.fillRect(x - 1.5 * s, y + .1 * s, 3 * s, .6 * s); ctx.restore(); ctx.restore();
}
// simple side ground (for road, ford): sky, ridges, ground at gy
function sideWorld(ctx, cam, t, gy, o = {}) {
  skyBack(ctx, cam, t, o); ridges(ctx, cam, o);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = o.ground || '#d2a066'; ctx.fillRect(-1500, gy, 4200, 2400);
  line(ctx, -1500, gy, 2700, gy, 6, 'rgba(34,28,34,.6)');
}
function sawhorse(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, -60, 0, -40, -80, 8); line(ctx, 60, 0, 40, -80, 8);
  rrect(ctx, -80, -110, 160, 34, 5); fillStroke(ctx, '#f7f5ef', 5);
  ctx.save(); rrect(ctx, -80, -110, 160, 34, 5); ctx.clip(); ctx.fillStyle = '#e0392f'; for (let i = -4; i < 5; i++) { ctx.beginPath(); ctx.moveTo(i * 36, -110); ctx.lineTo(i * 36 + 18, -110); ctx.lineTo(i * 36 - 2, -76); ctx.lineTo(i * 36 - 20, -76); ctx.closePath(); ctx.fill(); } ctx.restore();
  rrect(ctx, -80, -110, 160, 34, 5); fillStroke(ctx, null, 5);
  ctx.restore();
}
function paper(ctx, x, y, w, h, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(40,20,10,.25)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 16, w, h); rrect(ctx, -w / 2, -h / 2, w, h, 8); fillStroke(ctx, '#fbf6ea', 6); ctx.restore(); }
function desk(ctx) {   // wooden desk top, seen from above
  ctx.fillStyle = '#b5773f'; ctx.fillRect(-600, -600, 2300, 3200);
  ctx.fillStyle = 'rgba(90,40,10,.18)'; for (let y = -600; y < 2600; y += 120) ctx.fillRect(-600, y, 2300, 10);
}
function stampHit(ctx, x, y, word, col, t, t0, rot = -.18, size = 110) {   // stamp comes down at t0 and leaves ink
  const down = kf(t, [[t0 - .35, 0], [t0, 1, easeIn], [t0 + .25, 1], [t0 + .6, 0]]);
  if (t >= t0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const k = 1 + .25 * (1 - ramp(t, t0, .15)); ctx.scale(k, k);
    ctx.font = `800 ${size}px Poppins`; const w = ctx.measureText(word).width + 50; rrect(ctx, -w / 2, -size * .7, w, size * 1.4, 18); ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.stroke();
    text(ctx, word, 0, 4, size, col, col, 0, 'Poppins', 800); ctx.restore(); }
  // the stamp and a stick arm reaching in from the top edge
  const sy = lerp(y - 520, y - 70, down), sx = x + 20;
  line(ctx, sx + 40, -300, sx, sy - 150, 26, INK);
  rrect(ctx, sx - 22, sy - 170, 44, 110, 18); fillStroke(ctx, '#7a2630', 6);
  circle(ctx, sx, sy - 160, 34); fillStroke(ctx, '#e8c04a', 6);
  rrect(ctx, sx - 120, sy - 70, 240, 70, 10); fillStroke(ctx, '#3d4349', 6);
}

// ---------- S01: the bridge with broken ends, push in; pebbles fall off the left end; on "end" a crumb drops on the right ----------
SHOTS.push({ start: 0, end: L(2), tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 760, .9 + lt * .04, dr[0], dr[1]);
  canyonScene(ctx, cam, t, { broken: 1, extra: ctx => { pebbles(ctx, BR.cx - BR.SP / 2 - 40, BR.DY + 30, t, .15, 6, 4); pebbles(ctx, BR.cx + BR.SP / 2 + 40, BR.DY + 30, t, wt(1, 12) - .2, 4, 7); } });
} });
sfx('crack_tick_dry', .3, .25);
bed('canyon_wind_light', 0, L(5), .14);

// ---------- S02: wide pull-out: the mountains, a hazy city far below on the left; label 1936 ----------
SHOTS.push({ start: L(2), end: L(3), tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), z = lerp(.95, .7, ease(clamp(lt / 3.2))), cam = zoomAt(540, 820, z, dr[0], dr[1]);
  canyonScene(ctx, cam, t, { broken: 1 });
  label(ctx, '1936', 108, 300, ramp(t, wt(2, 4), .25) * fadeOut(t, L(3)));
  label(ctx, 'Los Angeles below', 108, 1400, ramp(t, wt(2, 9), .25) * fadeOut(t, L(3)));
} });

// ---------- S03: overhead terrain: the planned highway is drawn as a dashed line along the river, over the peaks, to a town ----------
function terrain(ctx, t) {
  ctx.fillStyle = '#b9c77a'; ctx.fillRect(-800, -800, 2700, 3600);
  const R = rng(5);
  for (let i = 0; i < 22; i++) { const x = -200 + R() * 1500, y = -100 + R() * 2100, r = 90 + R() * 120; ctx.beginPath(); ctx.moveTo(x - r, y + r * .5); ctx.lineTo(x, y - r * .7); ctx.lineTo(x + r, y + r * .5); ctx.closePath(); fillStroke(ctx, '#a07850', 6); ctx.beginPath(); ctx.moveTo(x - r * .28, y - r * .3); ctx.lineTo(x, y - r * .7); ctx.lineTo(x + r * .28, y - r * .3); ctx.closePath(); ctx.fillStyle = '#f4f1ea'; ctx.fill(); }
}
const ROUTE = [[540, 1900], [470, 1650], [610, 1450], [500, 1250], [640, 1000], [560, 800], [700, 560], [620, 330]];
function routePt(p) { const n = ROUTE.length - 1, f = clamp(p) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i; return [lerp(ROUTE[i][0], ROUTE[i + 1][0], u), lerp(ROUTE[i][1], ROUTE[i + 1][1], u)]; }
SHOTS.push({ start: L(3), end: L(4), tr: 'whip', draw(ctx, lt, t) {
  const p = kf(t, [[wt(3, 4), 0], [wt(3, 14), 1]], x => x), head = routePt(p);
  const dr = drift(t, 2), cam = zoomAt(540, lerp(1300, 760, ease(clamp(lt / 4.6))), 1.05, dr[0], dr[1]);
  applyCam(ctx, cam, 1); terrain(ctx, t);
  // the river (blue wiggle) up the canyon
  ctx.beginPath(); ROUTE.forEach(([x, y], i) => { const xx = x - 50; i ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); }); ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = '#5fb4d8'; ctx.stroke();
  // planned road: dashed, drawn on as spoken
  ctx.save(); ctx.beginPath(); const N = 60; for (let i = 0; i <= N * p; i++) { const q = routePt(i / N); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.lineTo(head[0], head[1]);
  ctx.setLineDash([36, 26]); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#f7d23a'; ctx.stroke(); ctx.restore();
  // the bridge marker on the route (part way) and the town at the top
  const bp = routePt(.42); rrect(ctx, bp[0] - 40, bp[1] - 14, 80, 28, 8); fillStroke(ctx, '#ece6da', 6);
  const town = ramp(t, wt(3, 13), .3);
  if (town > 0) { ctx.save(); ctx.translate(620, 300); ctx.scale(town, town); for (const [dx, dy, c] of [[-70, 0, '#e0392f'], [0, -30, '#2f63c9'], [70, 0, '#f2b52a']]) { rrect(ctx, dx - 32, dy - 20, 64, 52, 4); fillStroke(ctx, '#f7f5ef', 5); ctx.beginPath(); ctx.moveTo(dx - 42, dy - 18); ctx.lineTo(dx, dy - 56); ctx.lineTo(dx + 42, dy - 18); ctx.closePath(); fillStroke(ctx, c, 5); } ctx.restore(); }
  circle(ctx, head[0], head[1], 20); fillStroke(ctx, '#f7d23a', 6);
} });
sfx('dotted_line_tick', wt(3, 4), .25);

// ---------- S04: side view: the road worker at the end of the half-built road; the bridge sits beyond a gap ----------
SHOTS.push({ start: L(4), end: L(5), tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 800, 1.0 + lt * .04, dr[0], dr[1]);
  sideWorld(ctx, cam, t, 1000);
  applyCam(ctx, cam, 1);
  // far right: the bridge deck on its cliff, small, past a stretch of bare dirt
  ctx.fillStyle = '#c98f5a'; ctx.fillRect(720, 802, 1000, 260); line(ctx, 720, 802, 1720, 802, 6);
  ctx.save(); ctx.translate(960, 800); ctx.scale(.38, .38); ctx.translate(-540, -640); archBridge(ctx, t, {}); ctx.restore();
  // the paved road from the left, stopping at the worker; dirt and stakes ahead
  rrect(ctx, -700, 960, 1000, 44, 6); fillStroke(ctx, '#5e5f66', 6); for (let x = -650; x < 280; x += 120) { rrect(ctx, x, 978, 60, 8, 3); ctx.fillStyle = '#f2d23a'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(300, 960); ctx.lineTo(330, 980); ctx.lineTo(306, 1004); ctx.lineTo(300, 1004); ctx.closePath(); fillStroke(ctx, '#5e5f66', 5);
  for (const sx of [470, 620]) { line(ctx, sx, 1000, sx, 930, 7, '#8a5a32'); rrect(ctx, sx - 4, 930, 24, 12, 2); ctx.fillStyle = '#e0392f'; ctx.fill(); }
  sawhorse(ctx, 380, 1000, .9);
  // worker walks in, stops, digs on "partly built"
  const wIn = clamp(lt / 1.1), x = lerp(-40, 190, easeOut(wIn)), walking = wIn < 1;
  const dig = Math.max(0, Math.sin((t - wt(4, 8)) * 6)) * ramp(t, wt(4, 8), .2);
  drawStick(ctx, C(WORKER, { x, y: 1000, s: 470, legs: walking ? walkLegs(lt) : undefined, lean: dig * .2,
    arms: { L: walking ? walkArms(lt).L : [.5 + dig * .6, -.5], R: walking ? walkArms(lt).R : [.9 + dig * .7, -.6] },
    face: { eyes: 'normal', look: [.8, 0], mouth: 'flat', blink: blinkAt(t, wt(4, 3)) } }));
} });

// ---------- S05: the storm rolls over the peaks; label March 1938; rain on "rain" ----------
SHOTS.push({ start: L(5), end: L(6), tr: 'whip', draw(ctx, lt, t) {
  const st = ramp(t, wt(5, 5), .8) * .85, dr = drift(t, 3), cam = zoomAt(540, 760, 1.0 + lt * .05, dr[0], dr[1]);
  canyonScene(ctx, cam, t, { storm: st, broken: 0, rain: ramp(t, wt(5, 8), .4), extra: ctx => {
    // the unfinished road on the left cliff top, with the sawhorse
    rrect(ctx, -900, BR.DY - 30, 700, 22, 4); fillStroke(ctx, '#5e5f66', 5); sawhorse(ctx, -170, BR.DY - 14, .55);
  } });
  applyCam(ctx, cam, .4);
  for (const [x, y, s, sd] of [[240, 300, 190, 3], [760, 230, 220, 5], [1150, 360, 170, 9]]) rainCloud(ctx, x + lerp(-700, 0, easeOut(ramp(t, L(5), 2.4))), y, s, sd);
  label(ctx, 'March 1938', 108, 300, ramp(t, wt(5, 3), .25) * fadeOut(t, L(6)));
} });
bed('wind_soft', L(5), L(7), .16);
tension(L(5), L(7) + .6);

// ---------- S06: flood: brown water fills the valley, road chunks break off and tumble; the worker backs up the slope ----------
SHOTS.push({ start: L(6), end: L(7), tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 5), cam = zoomAt(540, 820, 1.08 + lt * .03, dr[0] + Math.sin(t * 20) * 2, dr[1]);
  skyBack(ctx, cam, t, { storm: .8 }); ridges(ctx, cam, { storm: .8 });
  applyCam(ctx, cam, 1);
  // slope rising to the upper left (safe ground), road shelf along the middle, valley floor at the bottom
  ctx.beginPath(); ctx.moveTo(-800, 740); ctx.lineTo(360, 775); ctx.lineTo(430, 1000); ctx.lineTo(1900, 1060); ctx.lineTo(1900, 2400); ctx.lineTo(-800, 2400); ctx.closePath(); fillStroke(ctx, '#c98f5a', 6);
  // road shelf with chunks that break away on "washed"
  const brk = t - wt(6, 6);
  for (let i = 0; i < 6; i++) {
    const x = 430 + i * 130, go = brk - i * .18;
    let dx = 0, dy = 0, rot = 0; if (go > 0) { dx = go * 260; dy = go * go * 380; rot = go * 2.2; }
    if (dy > 900) continue;
    ctx.save(); ctx.translate(x + 60 + dx, 1010 + dy); ctx.rotate(rot); rrect(ctx, -60, -20, 120, 40, 5); fillStroke(ctx, '#5e5f66', 5); rrect(ctx, -30, -4, 50, 8, 3); ctx.fillStyle = '#f2d23a'; ctx.fill(); ctx.restore();
  }
  // the brown flood rushing in from the left and rising on "rushed"
  const fl = ramp(t, wt(6, 1), 1.4), y0 = lerp(1500, 1060, fl);
  ctx.beginPath(); ctx.moveTo(-800, y0); for (let x = -800; x <= 1900; x += 30) ctx.lineTo(x, y0 + 14 * Math.sin(x * .025 - t * 12)); ctx.lineTo(1900, 2400); ctx.lineTo(-800, 2400); ctx.closePath(); fillStroke(ctx, '#9a7048', 6);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 12; i++) { const x = ((i * 173 + t * 700) % 2000) - 400; rrect(ctx, x, y0 + 30 + (i % 3) * 60, 90, 10, 5); ctx.fill(); }
  // worker high on the slope, stepping back up on "rushed"
  const back = ramp(t, wt(6, 1) + .2, .6);
  drawStick(ctx, C(WORKER, { x: lerp(300, 230, back), y: lerp(768, 763, back), s: 330, flip: -1, lean: -.1,
    legs: back > 0 && back < 1 ? walkLegs(t, 10) : undefined, arms: { L: [1.2, -.4], R: [1.0, -.5] },
    face: { eyes: 'wide', look: [-.8, .4], mouth: 'o', browUp: 1 } }));
  rainFX(ctx, t, .8);
} });
sfx('water_flow', wt(6, 1), .3);
sfx('blocks_tumble', wt(6, 6), .32);

// ---------- S07: the rain clears; the bridge stands; sparkle on "standing" ----------
SHOTS.push({ start: L(7), end: L(8), tr: 'whip', draw(ctx, lt, t) {
  const clear = 1 - ramp(t, L(7), 1.2), dr = drift(t, 2), cam = zoomAt(540, 720, 1.0 - lt * .04, dr[0], dr[1]);
  canyonScene(ctx, cam, t, { storm: .8 * clear, flood: .55, broken: 1, rain: clear * .6 });
  applyCam(ctx, cam, 1);
  const sp = ramp(t, wt(7, 4), .3);
  sparkle(ctx, BR.cx - 160, BR.DY - 90, 40 * sp, sp); sparkle(ctx, BR.cx + 200, BR.DY - 70, 30 * sp, sp); sparkle(ctx, BR.cx + 20, BR.DY + 160, 34 * sp, sp);
} });
sfx('sparkle_soft', wt(7, 4), .3);

// ---------- S08: the county desk: the road plan gets a CANCELLED stamp on "rebuild" ----------
SHOTS.push({ start: L(8), end: L(9), tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 800, 1.0 + lt * .05, dr[0], dr[1]);
  applyCam(ctx, cam, 1); desk(ctx);
  paper(ctx, 540, 820, 760, 900, .03);
  ctx.save(); ctx.translate(540, 820); ctx.rotate(.03);
  text(ctx, 'ROAD PLAN', 0, -360, 70, INK, '#fff', 0, 'Poppins', 800);
  ctx.beginPath(); ROUTE.forEach(([x, y], i) => { const xx = (x - 540) * .7, yy = (y - 1100) * .34; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }); ctx.setLineDash([24, 18]); ctx.lineWidth = 10; ctx.strokeStyle = '#3d4349'; ctx.stroke(); ctx.setLineDash([]);
  rrect(ctx, -30, -20, 60, 22, 6); fillStroke(ctx, '#ece6da', 5);
  ctx.restore();
  stampHit(ctx, 540, 760, 'CANCELLED', '#d9443a', t, wt(8, 6), -.2, 100);
} });
sfx('stamp_thump', wt(8, 6), .38);

// ---------- S09: overhead trail map: road and parking at the bottom, dashed trail up the river to the bridge; 5 miles ----------
SHOTS.push({ start: L(9), end: L(10), tr: 'whip', draw(ctx, lt, t) {
  const p = kf(t, [[wt(9, 2), 0], [wt(9, 10), 1]], x => x);
  const dr = drift(t, 2), cam = zoomAt(540, lerp(1500, 800, ease(p)), .95, dr[0], dr[1]);
  applyCam(ctx, cam, 1); terrain(ctx, t);
  ctx.beginPath(); ROUTE.forEach(([x, y], i) => { const xx = x - 50; i ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); }); ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = '#5fb4d8'; ctx.stroke();
  // the paved road comes in from the bottom left and ends at a small parking lot
  ctx.beginPath(); ctx.moveTo(-300, 2150); ctx.quadraticCurveTo(200, 2000, 420, 1900); ctx.lineWidth = 46; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 34; ctx.strokeStyle = '#5e5f66'; ctx.stroke();
  rrect(ctx, 360, 1830, 200, 130, 12); fillStroke(ctx, '#7a7b82', 6); text(ctx, 'P', 460, 1895, 80, '#fff', INK, 10, 'Poppins', 800);
  // dashed trail along the river to the bridge (at route .42)
  ctx.save(); ctx.beginPath(); const N = 50; for (let i = 0; i <= N * p; i++) { const q = routePt(.42 * i / N); i ? ctx.lineTo(q[0] + 24, q[1]) : ctx.moveTo(q[0] + 24, q[1]); }
  ctx.setLineDash([22, 18]); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  const bp = routePt(.42); rrect(ctx, bp[0] - 60, bp[1] - 20, 120, 40, 10); fillStroke(ctx, '#ece6da', 7);
  label(ctx, '5 miles', 108, 1380, ramp(t, wt(9, 6), .25) * fadeOut(t, L(10)));
} });
sfx('dotted_line_tick', wt(9, 2), .25);

// ---------- S10: the hiker fords the river; on "again" a second crossing in a new bend ----------
function fordScene(ctx, t, t0, cam, seed, flip) {
  sideWorld(ctx, cam, t, 1000, { ground: '#d8b07a' });
  applyCam(ctx, cam, 1);
  const R = rng(seed); for (let i = 0; i < 6; i++) treeTop(ctx, -100 + i * 260 + R() * 60, 995, 40 + R() * 20, seed + i, .6);
  // the river runs through the middle of the frame (banks left and right); the hiker wades across it
  const rx0 = 300, rx1 = 800, wl = 968;
  ctx.beginPath(); ctx.moveTo(rx0 - 40, 1000); ctx.lineTo(rx0, wl); ctx.lineTo(rx1, wl); ctx.lineTo(rx1 + 40, 1000); ctx.lineTo(rx1 + 140, 2400); ctx.lineTo(rx0 - 140, 2400); ctx.closePath(); fillStroke(ctx, '#5fb4d8', 6);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 10; i++) { const y = 1010 + i * 60, x = rx0 + ((i * 97 + t * 160) % (rx1 - rx0 - 60)); rrect(ctx, x, y, 60, 8, 4); ctx.fill(); }
  for (const [x, y] of [[rx0 - 60, 1004], [rx1 + 70, 1006], [rx0 - 120, 1012]]) { ellipse(ctx, x, y, 42, 18); fillStroke(ctx, '#a79d90', 5); }
  const p = clamp((t - t0) / (flip > 0 ? 3.6 : 2.4)), x = lerp(flip > 0 ? 160 : 860, flip > 0 ? 960 : 140, p);
  const inWater = x > rx0 - 10 && x < rx1 + 10, y = 1160;
  backpack(ctx, x, y, 400, flip);
  drawStick(ctx, C(HIKER, { x, y, s: 400, flip, legs: walkLegs(t, 7, .4), arms: inWater ? { L: [1.3, -.3], R: [1.3, -.3] } : walkArms(t, 7, .4), shadow: !inWater,
    face: { eyes: 'normal', look: [.8, .2], mouth: 'smile', blink: blinkAt(t, t0 + 1.2) } }));
  if (inWater) {   // water in front of the legs, with splashes (clipped to the river)
    ctx.save(); ctx.beginPath(); ctx.moveTo(rx0 - 40, 1000); ctx.lineTo(rx0, wl); ctx.lineTo(rx1, wl); ctx.lineTo(rx1 + 40, 1000); ctx.lineTo(rx1 + 140, 2400); ctx.lineTo(rx0 - 140, 2400); ctx.closePath(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(x - 110, y - 70); for (let k = 0; k <= 11; k++) ctx.lineTo(x - 110 + k * 20, y - 70 + 5 * Math.sin(k + t * 9)); ctx.lineTo(x + 110, y + 60); ctx.lineTo(x - 110, y + 60); ctx.closePath(); ctx.fillStyle = 'rgba(95,180,216,.92)'; ctx.fill();
    for (let k = 0; k < 3; k++) { const a = (t * 3 + k / 3) % 1; circle(ctx, x + (k - 1) * 46, y - 80 - a * 50, 10 * (1 - a)); fillStroke(ctx, '#fff', 3); }
    ctx.restore();
  }
}
SHOTS.push({ start: L(10), end: wt(10, 10), tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 860, 1.05 + lt * .05, dr[0] + lt * 20, dr[1]);
  fordScene(ctx, t, L(10), cam, 40, 1);
} });
SHOTS.push({ start: wt(10, 10), end: L(11), tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 860, 1.0 + lt * .06, dr[0] - lt * 20, dr[1]);
  fordScene(ctx, t, wt(10, 10) - .3, cam, 70, -1);
} });
sfx('squish_soft', wt(10, 5), .25);
sfx('squish_soft', wt(10, 10) + .3, .25);
bed('canyon_wind_light', L(8), L(12), .13);

// ---------- S11: the bridge's new job: platform and cord appear; the jumper walks out on the deck ----------
SHOTS.push({ start: L(11), end: L(12), tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 560, 1.75 + lt * .05, dr[0], dr[1]);
  canyonScene(ctx, cam, t, { broken: 1, platform: ramp(t, wt(11, 8), .3) });
  applyCam(ctx, cam, 1);
  const wIn = clamp((t - L(11)) / 2.0), x = lerp(320, 560, easeOut(wIn));
  drawStick(ctx, C(JUMPER, { x, y: BR.DY - 2, s: 230, legs: wIn < 1 ? walkLegs(t, 9, .45) : undefined, arms: wIn < 1 ? walkArms(t, 9, .4) : { L: [.4, -.2], R: [.4, -.2] },
    face: { eyes: 'normal', look: [.7, .1], mouth: 'smile', blink: blinkAt(t, wt(11, 4)) } }));
  sparkle(ctx, 640, BR.DY - 160, 30 * ramp(t, wt(11, 9), .3), ramp(t, wt(11, 9), .3));
} });
sfx('soft_pop', wt(11, 8), .28);

// ---------- S12: the jumper steps off on "step off", falls, the cord stretches, bounces on "bungee cord" ----------
const FALL0 = () => wt(12, 3);
function jumpY(t) {   // drop below the deck in px, with a springy bounce
  const u = t - FALL0(); if (u <= 0) return 0;
  if (u < .9) return 560 * u * u / .81;
  const v = u - .9; return 560 + 140 * Math.exp(-v * 1.6) * Math.sin(v * 5.5) - 40 * (1 - Math.exp(-v * 2));
}
function jumperOnCord(ctx, t, ax, ay, s) {
  const dy = jumpY(t), falling = t > FALL0();
  const jy = ay + dy, jx = ax + (falling ? 30 : 0);
  // cord from the platform rail to the harness
  if (falling) { ctx.beginPath(); ctx.moveTo(ax, ay - 140); ctx.quadraticCurveTo(ax + 30 + Math.sin(t * 6) * 20, ay + dy * .5, jx, jy - s * .55); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#2f63c9'; ctx.stroke(); }
  drawStick(ctx, C(JUMPER, { x: jx, y: jy, s, lean: falling ? Math.PI * .9 * ease(clamp((dy - 50) / 320)) : 0, shadow: !falling,
    arms: falling ? { L: [2.6, .2], R: [2.6, .2] } : { L: [.5, -.2], R: [.5, -.2] }, legs: falling ? { L: [.2, -.3], R: [-.1, -.3] } : undefined,
    face: { eyes: falling ? 'wide' : 'normal', look: [.3, .5], mouth: falling ? 'grin' : 'smile', browUp: falling ? 1 : 0 } }));
}
SHOTS.push({ start: L(12), end: L(13), tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), follow = clamp(jumpY(t) / 560), cam = zoomAt(560, lerp(560, 860, ease(follow)), lerp(1.6, 1.05, ease(follow)), dr[0], dr[1]);
  canyonScene(ctx, cam, t, { broken: 1, platform: 1 });
  applyCam(ctx, cam, 1);
  jumperOnCord(ctx, t, BR.cx + 40, BR.DY - 68, 230);
} });
sfx('whoosh_fast', wt(12, 3), .3);
sfx('boing_soft', wt(12, 3) + .95, .32);

// ---------- S13: the county permit: AMUSEMENT RIDE, stamp APPROVED on "approved"; then the jumper bouncing under the arch ----------
const LAST = () => wt(13, 13);
SHOTS.push({ start: L(13), end: LAST(), tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 800, 1.0 + lt * .04, dr[0], dr[1]);
  applyCam(ctx, cam, 1); desk(ctx);
  paper(ctx, 540, 820, 760, 900, -.03);
  ctx.save(); ctx.translate(540, 820); ctx.rotate(-.03);
  text(ctx, 'PERMIT', 0, -340, 76, INK, '#fff', 0, 'Poppins', 800);
  text(ctx, 'AMUSEMENT RIDE', 0, -230, 54, '#2f63c9', '#fff', 0, 'Poppins', 800);
  text(ctx, '(bungee jumping)', 0, -165, 40, '#3d4349', '#fff', 0, 'Poppins', 600);
  for (let i = 0; i < 4; i++) rrect(ctx, -280, -60 + i * 60, 560 - (i % 2) * 120, 14, 7), ctx.fillStyle = 'rgba(60,60,70,.25)', ctx.fill();
  ctx.restore();
  stampHit(ctx, 560, 900, 'APPROVED', '#2e9a4a', t, wt(13, 9), -.16, 100);
} });
sfx('stamp_thump', wt(13, 9), .38);
SHOTS.push({ start: LAST(), end: END, tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 900, 1.05 + lt * .05, dr[0], dr[1]);
  canyonScene(ctx, cam, t, { broken: 1, platform: 1 });
  applyCam(ctx, cam, 1);
  // keep the jumper bouncing on the cord below the arch (same rig, time shifted so he is mid-bounce)
  jumperOnCord(ctx, FALL0() + 1.6 + lt, BR.cx + 40, BR.DY - 68, 230);
} });
sfx('boing_soft', LAST() + .3, .25);
