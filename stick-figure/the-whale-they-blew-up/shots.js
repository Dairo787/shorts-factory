// ---------- The Whale They Tried To Blow Away: 24 script lines, 27 shots ----------
// Cuts on the first word of each line (same frame as the caption change); a few lines get a second framing on a word.
// Every action is anchored to a word with wt(line, word). Cast with faces (3): George Thornton (yellow hard hat,
// pale blue shirt, dark tie), a highway worker (orange hard hat, orange vest) and the businessman (brown fedora,
// grey suit). Everyone else (crowd, deputy) is a silhouette. The whale is dead: eyes shut, no blood, no gore.
// Faces and key props stay above the caption band (y 1060-1240) or below it.
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const S = [0]; for (let l = 2; l <= 24; l++) S.push(L(l)); S.push(END);
const SHOTS = [];
const blinkAt = (t, t0) => (t > t0 && t < t0 + .1) ? 1 : 0;
// camera boost: every shot is framed 1.25x tighter around screen point (540, 90), so the ground line (world y ~1030)
// lands below the caption band and faces (world y ~680) sit above it; the frame is filled instead of half empty sand
const BOOST = 1.25, BA = [540, 90];
function boost(c) { const k = BOOST, z = c.z * k; return { x: c.x - (BA[0] + (540 - BA[0]) * k - 540) / z, y: c.y - (BA[1] + (960 - BA[1]) * k - 960) / z, z, r: c.r }; }
const ZA = (px, py, z, dx = 0, dy = 0) => boost(zoomAt(px, py, z, dx, dy));
const fadeOut = (t, t1, d = .15) => 1 - clamp((t - (t1 - d)) / d);

// ---------- costumes ----------
HATS.hardhat = (ctx, hx, hy, hr, lw, o) => {   // construction hard hat: dome, ridge, wide brim
  const col = o.hhCol || '#f5c518', rimY = hy - hr * .42;
  const dome = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.02, rimY); ctx.quadraticCurveTo(hx - hr * 1.0, hy - hr * 1.5, hx, hy - hr * 1.45); ctx.quadraticCurveTo(hx + hr * 1.0, hy - hr * 1.5, hx + hr * 1.02, rimY); ctx.closePath(); };
  dome(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); dome(); ctx.clip(); ctx.fillStyle = 'rgba(60,30,0,.18)'; ctx.fillRect(hx + hr * .35, hy - hr * 2, hr * 2, hr * 2);
  ctx.fillStyle = 'rgba(255,255,255,.3)'; ellipse(ctx, hx - hr * .45, hy - hr * 1.12, hr * .28, hr * .1, -.35); ctx.fill(); ctx.restore();
  dome(); fillStroke(ctx, null, lw);
  ctx.beginPath(); ctx.moveTo(hx, hy - hr * 1.45); ctx.lineTo(hx, rimY - .01); ctx.lineWidth = lw * .8; ctx.strokeStyle = 'rgba(34,28,34,.55)'; ctx.stroke();
  ellipse(ctx, hx, rimY + .005, hr * 1.32, hr * .16); fillStroke(ctx, col, lw);
};
HATS.fedora = (ctx, hx, hy, hr, lw) => {     // brown fedora with a dark band
  const rimY = hy - hr * .5;
  ellipse(ctx, hx, rimY + .01, hr * 1.45, hr * .2); fillStroke(ctx, '#7a5233', lw);
  const crown = () => { ctx.beginPath(); ctx.moveTo(hx - hr * .85, rimY); ctx.lineTo(hx - hr * .78, hy - hr * 1.35); ctx.quadraticCurveTo(hx, hy - hr * 1.15, hx + hr * .78, hy - hr * 1.35); ctx.lineTo(hx + hr * .85, rimY); ctx.closePath(); };
  crown(); ctx.fillStyle = '#8a5d3a'; ctx.fill();
  ctx.save(); crown(); ctx.clip(); ctx.fillStyle = '#3a2618'; ctx.fillRect(hx - hr, rimY - hr * .3, hr * 2, hr * .26); ctx.fillStyle = 'rgba(40,10,0,.2)'; ctx.fillRect(hx + hr * .3, hy - hr * 2, hr, hr * 2); ctx.restore();
  crown(); fillStroke(ctx, null, lw);
};
function shirtTie(ctx, { tTop }) {   // pale blue shirt, collar, dark tie, pocket with pens
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(-.06, tTop); ctx.lineTo(0, tTop + .05); ctx.lineTo(.06, tTop); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a3550'; ctx.beginPath(); ctx.moveTo(-.016, tTop + .04); ctx.lineTo(.016, tTop + .04); ctx.lineTo(.024, tTop + .2); ctx.lineTo(0, tTop + .24); ctx.lineTo(-.024, tTop + .2); ctx.closePath(); ctx.fill();
  rrect(ctx, .045, tTop + .08, .05, .05, .006); ctx.fillStyle = 'rgba(40,60,90,.25)'; ctx.fill(); line(ctx, .06, tTop + .06, .06, tTop + .1, .01, '#e0392f');
}
function safetyVest(ctx, { tw, tTop }) {   // orange vest with two silver reflective bands over a grey shirt
  ctx.fillStyle = '#f07a2a'; ctx.fillRect(-tw / 2, tTop, .085, 1); ctx.fillRect(tw / 2 - .085, tTop, .085, 1); ctx.fillRect(-tw, -.42, tw * 2, .15);
  ctx.fillStyle = '#e6eef2'; ctx.fillRect(-tw, -.47, tw * 2, .025); ctx.fillRect(-tw, -.38, tw * 2, .025);
}
function suit(ctx, { tw, tTop }) {   // grey suit jacket, white shirt V, red tie, buttons
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(-.045, tTop); ctx.lineTo(0, tTop + .13); ctx.lineTo(.045, tTop); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8322c'; ctx.beginPath(); ctx.moveTo(-.012, tTop + .02); ctx.lineTo(.012, tTop + .02); ctx.lineTo(.016, tTop + .12); ctx.lineTo(0, tTop + .14); ctx.lineTo(-.016, tTop + .12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,30,40,.45)'; ctx.lineWidth = .01; ctx.beginPath(); ctx.moveTo(-.07, tTop); ctx.lineTo(-.005, tTop + .17); ctx.moveTo(.07, tTop); ctx.lineTo(.005, tTop + .17); ctx.stroke();
  ctx.fillStyle = '#2b2b30'; circle(ctx, 0, tTop + .22, .008); ctx.fill(); circle(ctx, 0, tTop + .28, .008); ctx.fill();
}
const THORNTON = { cols: ['#9cc6e8', '#9cc6e8'], belt: true, hat: 'hardhat', hhCol: '#f5c518', outfit: shirtTie };
const WORKER = { cols: ['#8d939a', '#8d939a'], belt: false, hat: 'hardhat', hhCol: '#f07a2a', outfit: safetyVest };
const BIZ = { cols: ['#6d727c', '#6d727c'], belt: false, hat: 'fedora', outfit: suit };
const SIL = '#5b4a6b';
function sil(ctx, x, y, s, o = {}) { drawStick(ctx, Object.assign({ x, y, s, sil: o.col || SIL, hat: 'none' }, o)); }

// ---------- props ----------
// the whale lying on its side, head to the left; (x, y) = ground under the middle; 1000 units long
function whaleBody(ctx) {
  ctx.beginPath(); ctx.moveTo(-430, 0);
  ctx.quadraticCurveTo(-475, -120, -420, -215); ctx.quadraticCurveTo(-380, -248, -250, -242);
  ctx.quadraticCurveTo(-60, -236, 120, -176); ctx.quadraticCurveTo(280, -122, 382, -62);
  ctx.lineTo(392, -16); ctx.quadraticCurveTo(0, 14, -430, 0); ctx.closePath();
}
function whale(ctx, x, y, s = 1, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 6, 500, 34); ctx.fillStyle = 'rgba(70,45,20,.25)'; ctx.fill();
  // flukes
  ctx.beginPath(); ctx.moveTo(372, -52); ctx.quadraticCurveTo(430, -150, 505, -178); ctx.quadraticCurveTo(470, -92, 525, -18); ctx.quadraticCurveTo(440, -30, 372, -14); ctx.closePath(); fillStroke(ctx, '#6f7987', 8);
  whaleBody(ctx); ctx.fillStyle = '#7d8796'; ctx.fill();
  ctx.save(); whaleBody(ctx); ctx.clip();
  ellipse(ctx, -60, 10, 470, 70); ctx.fillStyle = '#b9c0c9'; ctx.fill();                      // pale belly
  ctx.fillStyle = 'rgba(255,255,255,.16)'; ellipse(ctx, -260, -205, 150, 22, -.05); ctx.fill();  // shine
  ctx.strokeStyle = 'rgba(40,45,60,.35)'; ctx.lineWidth = 5;                                    // wrinkled skin
  for (let i = 0; i < 9; i++) { const wx = -120 + i * 50, wy = -150 + (i % 3) * 25 + i * 8; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 15, wy - 10, wx + 30, wy); ctx.stroke(); }
  ctx.restore();
  whaleBody(ctx); fillStroke(ctx, null, 8);
  line(ctx, -428, -34, -210, -30, 6);                                                            // lower jaw line
  ctx.beginPath(); ctx.arc(-300, -92, 16, .2, Math.PI - .2); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();   // shut eye
  ellipse(ctx, -150, -60, 40, 18, -.3); fillStroke(ctx, '#6f7987', 5);                           // flipper
  // stink lines and flies
  const st = o.stink || 0;
  if (st > 0) {
    ctx.save(); ctx.globalAlpha = clamp(st);
    for (let k = 0; k < 4; k++) {
      const bx = -260 + k * 150, ph = (t * .7 + k * .27) % 1, by = -270 - ph * 170;
      ctx.beginPath(); for (let j = 0; j <= 10; j++) { const yy = by - j * 12, xx = bx + Math.sin(j * .9 + t * 5 + k) * 14; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.lineWidth = 10; ctx.strokeStyle = `rgba(120,170,60,${1 - ph})`; ctx.lineCap = 'round'; ctx.stroke();
    }
    for (let k = 0; k < 5; k++) { const a = t * (3 + k * .4) + k * 2, fx = -100 + Math.cos(a) * (120 + k * 30), fy = -310 + Math.sin(a * 1.3) * 50; circle(ctx, fx, fy, 7); ctx.fillStyle = INK; ctx.fill(); ellipse(ctx, fx - 6, fy - 8, 7, 4, -.5); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}
// whale remains after the blast: the tail end that stayed put (a stump of body and the flukes)
function whaleRemains(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 120, 6, 260, 26); ctx.fillStyle = 'rgba(70,45,20,.25)'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(372, -52); ctx.quadraticCurveTo(430, -150, 505, -178); ctx.quadraticCurveTo(470, -92, 525, -18); ctx.quadraticCurveTo(440, -30, 372, -14); ctx.closePath(); fillStroke(ctx, '#6f7987', 8);
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-60, -110); ctx.lineTo(-20, -150); ctx.lineTo(30, -175); ctx.lineTo(120, -176); ctx.quadraticCurveTo(280, -122, 382, -62); ctx.lineTo(392, -16); ctx.quadraticCurveTo(200, 8, -40, 0); ctx.closePath(); fillStroke(ctx, '#7d8796', 8);
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-60, -110); ctx.lineTo(-20, -150); ctx.lineTo(30, -175); ctx.lineWidth = 14; ctx.strokeStyle = '#c99a94'; ctx.stroke();
  ctx.restore();
}
// red dynamite box; (x, y) = bottom centre
function dynBox(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -60, -72, 120, 72, 8); fillStroke(ctx, '#c8332b', 6);
  ctx.fillStyle = 'rgba(40,0,0,.2)'; ctx.fillRect(20, -70, 38, 68);
  rrect(ctx, -46, -52, 92, 30, 4); fillStroke(ctx, '#f6f2ea', 3);
  text(ctx, 'DYNAMITE', 0, -37, 17, INK, null, 0, 'Poppins', 800);
  ctx.restore();
}
// blasting machine: wooden box with a T-handle; press 0..1 pushes the handle down; wire runs off to the left
function plunger(ctx, x, y, s = 1, press = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const hy = lerp(-170, -105, press);
  line(ctx, 0, hy, 0, -80, 10, '#6b6f75'); rrect(ctx, -55, hy - 16, 110, 22, 9); fillStroke(ctx, '#3d4349', 6);
  rrect(ctx, -60, -90, 120, 90, 8); fillStroke(ctx, '#a8703a', 6);
  ctx.fillStyle = 'rgba(60,20,0,.2)'; ctx.fillRect(20, -88, 38, 86);
  for (const bx of [-38, 38]) { circle(ctx, bx, -96, 9); fillStroke(ctx, '#d9b44a', 4); }
  ctx.beginPath(); ctx.moveTo(-38, -96); ctx.quadraticCurveTo(-120, -60, -400, -30); ctx.lineWidth = 5; ctx.strokeStyle = '#e0392f'; ctx.stroke();
  ctx.restore();
}
// a lump of blubber: lumpy grey-pink blob
function chunk(ctx, x, y, r, rot = 0, seed = 1) {
  const R = rng(seed); ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const pts = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, rr = r * (.75 + R() * .4); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * .8]); }
  ctx.beginPath(); ctx.moveTo((pts[0][0] + pts[8][0]) / 2, (pts[0][1] + pts[8][1]) / 2);
  for (let i = 0; i < 9; i++) { const p = pts[i], q = pts[(i + 1) % 9]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  ctx.closePath(); fillStroke(ctx, '#a6979a', Math.max(3, r * .12));
  ctx.save(); ctx.clip(); ctx.fillStyle = '#d6a7a0'; ellipse(ctx, r * .2, r * .25, r * .6, r * .4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.28)'; ellipse(ctx, -r * .3, -r * .35, r * .3, r * .14, -.4); ctx.fill(); ctx.restore();
  ctx.restore();
}
// seagull: flying (wings flap) or standing; facing right unless flip
function gull(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  if (o.stand) {
    line(ctx, -6, 20, -8, 44, 4, '#e8a23a'); line(ctx, 8, 20, 10, 44, 4, '#e8a23a');
    ellipse(ctx, 0, 0, 34, 24); fillStroke(ctx, '#ffffff', 5);
    ellipse(ctx, -8, -4, 26, 13, -.15); fillStroke(ctx, '#9aa3ad', 4);
    circle(ctx, 30, -24, 15); fillStroke(ctx, '#ffffff', 5);
    path(ctx, [[42, -26], [62, -22], [42, -18]]); fillStroke(ctx, '#f2b52a', 3);
    circle(ctx, 33, -28, 3.5); ctx.fillStyle = INK; ctx.fill();
  } else {
    const f = Math.sin((o.t || 0) * 12 + (o.ph || 0)) * 22;
    ctx.beginPath(); ctx.moveTo(-60, -f); ctx.quadraticCurveTo(-30, -30 - f * .3, 0, 0); ctx.quadraticCurveTo(30, -30 - f * .3, 60, -f);
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  }
  ctx.restore();
}
// plain sedan, side view facing right; (x, y) = ground centre; L = length px; crush 0..1 caves the roof in
function sedan(ctx, x, y, L, o = {}) {
  const k = L / 200, lw = 6 / k, col = o.col || '#3fa35b', cr = o.crush || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ellipse(ctx, 0, 2, 108, 10); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill();
  const top = -136 + cr * 36, dent = cr * 18;
  const cab = () => { ctx.beginPath(); ctx.moveTo(-70, -80); ctx.lineTo(-52, top + 8); ctx.quadraticCurveTo(-40, top, -20, top + dent * .6); ctx.lineTo(4, top + dent); ctx.lineTo(28, top + dent * .5); ctx.quadraticCurveTo(46, top, 54, top + 10); ctx.lineTo(70, -80); ctx.closePath(); };
  cab(); fillStroke(ctx, col, lw);
  ctx.save(); cab(); ctx.clip(); ctx.beginPath(); ctx.rect(-58, top + 14, 112, -80 - top - 14); ctx.fillStyle = cr > .4 ? '#9fb3c2' : '#bfe3f2'; ctx.fill();
  if (cr > .4) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; for (const [a, b, c, d] of [[-30, top + 20, -10, -86], [-10, top + 30, 20, -90], [20, top + 22, 40, -84]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); } }
  else { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(-20, top + 14); ctx.lineTo(0, top + 14); ctx.lineTo(-24, -80); ctx.lineTo(-44, -80); ctx.fill(); }
  ctx.restore();
  line(ctx, 0, top + dent + 6, 0, -80, lw * .8);
  const body = () => { ctx.beginPath(); ctx.roundRect(-108, -84, 216, 60, 20); };
  body(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.18)'; ctx.fillRect(-110, -48, 220, 30); ctx.fillStyle = '#e7e9ec'; ctx.fillRect(-110, -60, 220, 6); ctx.restore();
  body(); fillStroke(ctx, null, lw);
  rrect(ctx, 96, -74, 12, 16, 5); fillStroke(ctx, '#ffe27a', lw * .6); rrect(ctx, -110, -74, 12, 18, 5); fillStroke(ctx, '#9c2f28', lw * .6);
  for (const wx of [-62, 62]) { circle(ctx, wx, -24, 25); fillStroke(ctx, '#2d2b31', lw); circle(ctx, wx, -24, 11); fillStroke(ctx, '#cfd3d8', lw * .5); }
  ctx.restore();
}
// yellow bulldozer facing left; (x, y) = ground centre; blade lowered 0..1
function dozer(ctx, x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 4, 190, 16); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill();
  rrect(ctx, -150, -70, 300, 70, 34); fillStroke(ctx, '#3d4349', 7);
  for (let i = 0; i < 5; i++) { circle(ctx, -110 + i * 55, -35, 22); fillStroke(ctx, '#7a7f86', 5); }
  rrect(ctx, -110, -170, 230, 100, 12); fillStroke(ctx, '#f2b52a', 7);
  rrect(ctx, 0, -270, 110, 105, 10); fillStroke(ctx, '#f2b52a', 7);
  rrect(ctx, 14, -255, 82, 60, 6); fillStroke(ctx, '#bfe3f2', 5);
  rrect(ctx, -80, -205, 18, 40, 4); fillStroke(ctx, '#3d4349', 5);
  puff(ctx, -71, -230 - (t * 60 % 40), 16, t, '#dcdcdc', 3, .7);
  line(ctx, -110, -110, -200, -60, 14, '#3d4349');
  ctx.beginPath(); ctx.moveTo(-200, -150); ctx.quadraticCurveTo(-245, -80, -205, 0); ctx.lineTo(-180, 0); ctx.quadraticCurveTo(-215, -80, -178, -150); ctx.closePath(); fillStroke(ctx, '#d9a12a', 7);
  ctx.restore();
}
// thought bubble with a drawing inside (fn draws in bubble coordinates centred on 0,0 inside radius ~r)
function bubble(ctx, x, y, r, a, fromX, fromY, fn) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const k = .8 + .2 * backOut(clamp(a));
  for (const [f, rr] of [[.25, 10], [.5, 16]]) { circle(ctx, lerp(fromX, x, f), lerp(fromY, y, f), rr); fillStroke(ctx, '#ffffff', 5); }
  ctx.translate(x, y); ctx.scale(k, k);
  ellipse(ctx, 0, 0, r * 1.15, r); fillStroke(ctx, '#ffffff', 7);
  ctx.save(); ellipse(ctx, 0, 0, r * 1.15 - 4, r - 4); ctx.clip(); fn(ctx); ctx.restore();
  ctx.restore();
}
function redX(ctx, x, y, r, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); const k = r * backOut(clamp(a)); line(ctx, x - k, y - k, x + k, y + k, r * .32, INK); line(ctx, x + k, y - k, x - k, y + k, r * .32, INK); line(ctx, x - k, y - k, x + k, y + k, r * .2, '#e0392f'); line(ctx, x + k, y - k, x - k, y + k, r * .2, '#e0392f'); ctx.restore(); }

// ---------- worlds ----------
// beach seen from the land: sky, sea to the left up to the horizon, dunes on the right, sand in front.
// o: { hz, dusk 0..1, shore (x of the shoreline at the horizon) }
function beach(ctx, cam, t, o = {}) {
  const hz = o.hz || 600, k = o.dusk || 0, sh = o.shore == null ? 260 : o.shore;
  applyCam(ctx, cam, .08); drawSky(ctx, mix('#3ea6ee', '#d9674a', k), mix('#c9ecfb', '#ffc978', k), hz - 1000, hz + 20);
  applyCam(ctx, cam, .12); drawSun(ctx, lerp(860, 170, k), lerp(230, hz - 40, k), 66, t, .8);
  applyCam(ctx, cam, .18);
  for (const [x, y, s, sd] of [[150, hz - 330, 90, 3], [620, hz - 420, 70, 5], [980, hz - 250, 80, 8]]) drawCloud(ctx, x + t * 5, y, s, sd, k > .5 ? .75 : .95);
  applyCam(ctx, cam, .35); drawSea(ctx, hz, t, 2600, k > 0 ? [mix('#7fd3e0', '#f2a46a', k * .6), mix('#18a3c0', '#2f6f99', k * .5), mix('#0d7fa6', '#24506f', k * .5)] : undefined);
  applyCam(ctx, cam, .55);   // dune ridge along the back right
  ctx.beginPath(); ctx.moveTo(sh + 120, hz + 30);
  for (let x = sh + 120; x <= 2600; x += 40) ctx.lineTo(x, hz - 60 - 40 * Math.sin(x * .006) - 18 * Math.sin(x * .021));
  ctx.lineTo(2600, hz + 200); ctx.lineTo(sh + 120, hz + 200); ctx.closePath(); fillStroke(ctx, mix('#ecd497', '#d6a070', k * .6), 6, 'rgba(34,28,34,.5)');
  for (let x = sh + 200; x < 2500; x += 70) { const yy = hz - 60 - 40 * Math.sin(x * .006) - 18 * Math.sin(x * .021); for (const d of [-14, 0, 14]) line(ctx, x + d * .4, yy + 4, x + d, yy - 26 - Math.abs(d) * .4, 4, '#5f9a4a'); }
  applyCam(ctx, cam, 1);
  ctx.beginPath(); ctx.moveTo(sh, hz); ctx.quadraticCurveTo(sh - 220, hz + 600, -700, 2400); ctx.lineTo(2600, 2400); ctx.lineTo(2600, hz); ctx.closePath();
  ctx.fillStyle = mix('#f3d9a0', '#e0a978', k * .6); ctx.fill();
  ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(sh, hz); ctx.quadraticCurveTo(sh - 220, hz + 600, -700, 2400); ctx.lineWidth = 90; ctx.strokeStyle = mix('#d6b77c', '#b98660', k * .6); ctx.stroke();
  const R = rng(17); ctx.fillStyle = 'rgba(150,110,60,.25)'; for (let i = 0; i < 70; i++) { circle(ctx, R() * 2400 - 500, hz + 40 + R() * 1500, 3 + R() * 4); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); for (let j = 0; j <= 30; j++) { const u = j / 30, w = Math.sin(t * 2 + j) * 6; const px = (1 - u) * (1 - u) * sh + 2 * (1 - u) * u * (sh - 220) + u * u * -700, py = (1 - u) * (1 - u) * hz + 2 * (1 - u) * u * (hz + 600) + u * u * 2400; j ? ctx.lineTo(px - 28 + w, py) : ctx.moveTo(px - 28 + w, py); }
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke();
}
// near foreground below the caption band: dune grass and shells
function beachFront(ctx, camX = 0, y0 = 1270) {
  const R = rng(31);
  for (let i = 0; i < 18; i++) {
    const x = ((R() * 1800 - camX * 1.4) % 1800 + 1800) % 1800 - 300, y = lerp(y0, 1900, R()), s = 22 + R() * 24;
    for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(x + d * s * .3, y); ctx.quadraticCurveTo(x + d * s * .5, y - s, x + d * s * 1.1, y - s * 1.8); ctx.lineWidth = 6; ctx.strokeStyle = '#6aa250'; ctx.lineCap = 'round'; ctx.stroke(); }
  }
}
// sky + dune + parking lot (asphalt with lines) for the car scenes; lot surface from y0 down
function lotBG(ctx, cam, t, o = {}) {
  const y0 = o.y0 || 820, k = o.dusk || 0;
  applyCam(ctx, cam, .08); drawSky(ctx, mix('#3ea6ee', '#d9674a', k), mix('#c9ecfb', '#ffc978', k), -400, y0);
  applyCam(ctx, cam, .12); drawSun(ctx, 860, 250, 60, t, .7);
  applyCam(ctx, cam, .2); drawCloud(ctx, 220 + t * 5, 330, 85, 4, .95); drawCloud(ctx, 840 + t * 4, 470, 65, 6, .95);
  applyCam(ctx, cam, .45);
  ctx.beginPath(); ctx.moveTo(-800, y0 + 20); for (let x = -800; x <= 2000; x += 40) ctx.lineTo(x, y0 - 150 - 70 * Math.sin(x * .004) - 25 * Math.sin(x * .017)); ctx.lineTo(2000, y0 + 600); ctx.lineTo(-800, y0 + 600); ctx.closePath(); fillStroke(ctx, '#ecd497', 6, 'rgba(34,28,34,.5)');
  for (let x = -760; x < 1960; x += 60) { const yy = y0 - 150 - 70 * Math.sin(x * .004) - 25 * Math.sin(x * .017); for (const d of [-12, 0, 12]) line(ctx, x + d * .4, yy + 4, x + d, yy - 24, 4, '#5f9a4a'); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#e9cf92'; ctx.fillRect(-800, y0 - 10, 2800, 60);
  ctx.fillStyle = '#7d8087'; ctx.fillRect(-800, y0 + 40, 2800, 1700);
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(-800, y0 + 40, 2800, 18);
  for (let x = -760; x < 1960; x += 300) { ctx.save(); ctx.translate(x, y0 + 60); ctx.transform(1, 0, -.35, 1, 0, 0); ctx.fillStyle = '#f2f0e8'; ctx.fillRect(0, 0, 14, 260); ctx.restore(); }
}

// ================= SHOTS =================
// S01 (L01): the hook. A worker kneels and slides a dynamite box under the whale; Thornton watches; boxes stacked.
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const d = S[1] - S[0], dr = drift(t, 3), cam = ZA(560, 860, 1.05 + .16 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 560 });
  whale(ctx, 620, 1000, .95, { t, stink: ramp(t, wt(1, 14), .4) });
  for (const [x, y, r] of [[760, 1000, 0], [830, 1000, 0], [795, 932, .05]]) dynBox(ctx, x, y, .8, r);
  const push = kf(t, [[0, 0], [wt(1, 6) + .1, 1, easeOut]]);
  dynBox(ctx, lerp(420, 520, push), 1015, .8);
  drawStick(ctx, C(WORKER, { x: lerp(300, 380, push), y: 1020, s: 330, lean: .5, legs: { L: [1.6, -2.2], R: [.9, -1.9] },
    arms: { L: { ik: [lerp(.24, .36, push), -.18] }, R: { ik: [lerp(.28, .42, push), -.2] } }, face: { eyes: 'normal', look: [.8, .3], mouth: 'flat', blink: blinkAt(t, .9) } }));
  drawStick(ctx, C(THORNTON, { x: 790, y: 1040, s: 380, flip: -1, arms: { L: [.35, -.1], R: [.9, -2.2] },
    face: { eyes: 'normal', look: [.7, .2], mouth: t > wt(1, 14) ? 'flat' : 'smile', brow: true, browAng: t > wt(1, 14) ? .2 : 0, blink: blinkAt(t, 2.2) } }));
  beachFront(ctx, lt * 30);
  label(ctx, '½ ton of dynamite', 108, 330, ramp(t, wt(1, 7), .25) * fadeOut(t, S[1]));
} });
// S02 (L02): wide coast: the whale small on the beach south of a river mouth; label Florence, Oregon / Nov 1970
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const d = S[2] - S[1], cam = boost({ x: 540 + 120 * ease(clamp(lt / d)), y: 900, z: 1.1 - .08 * ease(clamp(lt / d)) });
  beach(ctx, cam, t, { hz: 760, shore: 420 });
  applyCam(ctx, cam, .55);   // river mouth, jetty and small town on the far shore
  ctx.fillStyle = '#4bb3cf'; ctx.beginPath(); ctx.moveTo(560, 740); ctx.quadraticCurveTo(760, 700, 1100, 690); ctx.lineTo(1100, 720); ctx.quadraticCurveTo(760, 740, 600, 770); ctx.closePath(); ctx.fill();
  line(ctx, 470, 742, 640, 735, 7, '#8a8378');
  for (let i = 0; i < 6; i++) { const hx = 760 + i * 52, hy = 676 - (i % 2) * 6; rrect(ctx, hx, hy - 34, 40, 34, 3); fillStroke(ctx, ['#f1efe8', '#f2b52a', '#e8619a', '#55b8ea'][i % 4], 4); path(ctx, [[hx - 4, hy - 34], [hx + 20, hy - 54], [hx + 44, hy - 34]]); fillStroke(ctx, '#b4473a', 4); }
  applyCam(ctx, cam, 1);
  whale(ctx, 560, 1010, .42, { t, stink: 1 });
  for (let i = 0; i < 3; i++) gull(ctx, 380 + i * 160 + Math.sin(t + i) * 30, 520 + i * 40, .6, { t, ph: i });
  beachFront(ctx, lt * 30);
  label(ctx, 'Florence, Oregon', 108, 330, ramp(t, wt(2, 6), .25) * fadeOut(t, S[2]));
  label(ctx, 'November 1970', 108, 430, ramp(t, wt(2, 9), .25) * fadeOut(t, S[2]));
} });
// S03 (L03): close on the whale: 8 tons label; flies and stink build
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const d = S[3] - S[2], dr = drift(t, 3), cam = ZA(380, 780, 1.35 + .2 * ease(clamp(lt / d)), dr[0] - 60 * lt, dr[1]);
  beach(ctx, cam, t, { hz: 520 });
  whale(ctx, 620, 1000, 1, { t, stink: .5 + .5 * ramp(t, wt(3, 8), .5) });
  label(ctx, '8 tons', 108, 330, ramp(t, wt(3, 2), .25) * fadeOut(t, S[3]));
} });
// S04 (L04): people come over the dune to look, then pinch their noses and turn back on "smell"
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 2), cam = ZA(540, 820, 1.05 + .08 * ease(clamp(lt / d)), dr[0] + 40 * lt, dr[1]);
  beach(ctx, cam, t, { hz: 580 });
  const tired = t > wt(4, 10);
  whale(ctx, 330, 1020, .7, { t, stink: 1 });
  applyCam(ctx, cam, 1);
  const tt = wt(4, 10);
  for (let i = 0; i < 4; i++) {
    const tw = (t - S[3]) - i * .25, walkIn = clamp(tw / 1.6), back = clamp((t - tt - i * .15) / 1.2);
    const x = lerp(1180 + i * 70, 720 + i * 85, easeOut(walkIn)) + back * 260, s = 230 - i * 12, y = 990 - i * 18;
    const moving = (walkIn > 0 && walkIn < 1) || (back > 0 && back < 1);
    sil(ctx, x, y, s, { flip: back > 0 ? 1 : -1, legs: moving ? walkLegs(t + i, 9) : undefined,
      arms: back > 0 ? { L: [.3, -.1], R: { ik: [.03, -.74] } } : (moving ? walkArms(t + i) : undefined) });
  }
  if (tired) { ctx.save(); ctx.globalAlpha = .55 * ramp(t, tt, .4); puff(ctx, 640, 760, 120, t, '#b8d47a', 4); ctx.restore(); }
  beachFront(ctx, lt * 30);
} });
// S05 (L05): an orange highway division truck drives onto the beach, sign HIGHWAY DIVISION on the door
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], dr = drift(t, 2), cam = ZA(540, 850, 1.1 - .05 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 600 });
  whale(ctx, 240, 1000, .55, { t, stink: 1 });
  applyCam(ctx, cam, 1);
  const p = easeOut(clamp((t - S[4]) / 1.6)), x = lerp(1300, 640, p), bob = p < 1 ? Math.sin(t * 20) * 3 : 0;
  ctx.save(); ctx.translate(x, 1010 + bob);
  ellipse(ctx, 0, 4, 230, 16); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill();
  rrect(ctx, -70, -200, 290, 150, 10); fillStroke(ctx, '#f07a2a', 7);                    // dump bed
  ctx.fillStyle = 'rgba(80,30,0,.2)'; ctx.fillRect(-66, -110, 282, 56);
  rrect(ctx, -220, -230, 150, 180, 16); fillStroke(ctx, '#f07a2a', 7);                   // cab
  rrect(ctx, -200, -212, 70, 60, 8); fillStroke(ctx, '#bfe3f2', 5);
  rrect(ctx, -205, -140, 128, 46, 6); fillStroke(ctx, '#f6f2ea', 4);
  text(ctx, 'HIGHWAY', -141, -127, 20, INK, null, 0, 'Poppins', 800); text(ctx, 'DIVISION', -141, -106, 18, INK, null, 0, 'Poppins', 800);
  for (const wx of [-150, 40, 150]) { circle(ctx, wx, -40, 40); fillStroke(ctx, '#2d2b31', 7); circle(ctx, wx, -40, 16); fillStroke(ctx, '#cfd3d8', 4); }
  ctx.restore();
  if (p < 1) puff(ctx, x + 260, 990, 40 * (1 - p), t, '#ecd497', 5, .8);
  // a road sign planted in the sand, to say "highway"
  const sp = ramp(t, wt(5, 4), .35);
  ctx.save(); ctx.translate(400, 1040); ctx.scale(sp, sp); line(ctx, 0, 0, 0, -260, 12, '#8a8f96');
  ctx.beginPath(); ctx.moveTo(0, -400); ctx.lineTo(70, -330); ctx.lineTo(0, -260); ctx.lineTo(-70, -330); ctx.closePath(); fillStroke(ctx, '#f5c518', 7);
  line(ctx, -26, -330, 26, -330, 8); ctx.restore();
  beachFront(ctx, lt * 30);
} });
// S06 (L06): Thornton and the worker flip through a manual with blank pages; question mark
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const d = S[6] - S[5], dr = drift(t, 3), cam = ZA(560, 760, 1.15 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 540 });
  whale(ctx, 880, 960, .6, { t, stink: 1 });
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(WORKER, { x: 300, y: 1020, s: 400, arms: { L: [.3, -.1], R: [2.6, -1.9] }, face: { eyes: 'normal', look: [.6, -.2], mouth: 'frown', brow: true, browAng: -.25, blink: blinkAt(t, S[5] + 1.4) } }));
  drawStick(ctx, C(THORNTON, { x: 560, y: 1030, s: 420, arms: { L: { ik: [-.2, -.42] }, R: { ik: [.2, -.42] } }, face: { eyes: 'normal', look: [0, .6], mouth: 'flat', brow: true, browAng: -.2 } }));
  // the open manual: pages flip, all blank
  const bx = 560, by = 1030 - .44 * 420;
  ctx.save(); ctx.translate(bx, by);
  path(ctx, [[-110, -10], [0, 4], [0, -70], [-110, -84]]); fillStroke(ctx, '#ffffff', 5);
  path(ctx, [[110, -10], [0, 4], [0, -70], [110, -84]]); fillStroke(ctx, '#ffffff', 5);
  const fl = (t * 2.2) % 1, fx = Math.cos(fl * Math.PI) * 110;
  if (t < wt(6, 7)) { path(ctx, [[fx, -10 + Math.abs(fx) * .0], [0, 4], [0, -70], [fx, -84 - Math.sin(fl * Math.PI) * 20]]); fillStroke(ctx, '#f4f1ea', 4); }
  ctx.restore();
  const qa = ramp(t, wt(6, 2), .3); if (qa > 0) { ctx.save(); ctx.globalAlpha = qa; text(ctx, '?', 690, 520 - 10 * Math.sin(t * 4), 150, '#ffffff', INK, 14, 'Poppins', 800); ctx.restore(); }
  beachFront(ctx, 0);
} });
// S07 (L07): burying it: a mound of sand rises over the whale, then a wave washes it off again
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 2), cam = ZA(520, 860, 1.12 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 560, shore: 500 });
  applyCam(ctx, cam, 1);
  whale(ctx, 560, 1010, .75, { t });
  const up = easeOut(clamp((t - wt(7, 0)) / .9)), wave = clamp((t - wt(7, 7)) / 1.0), gone = clamp((t - wt(7, 9)) / .8);
  const m = up * (1 - gone);
  if (m > 0) { ctx.beginPath(); ctx.moveTo(130, 1020); ctx.quadraticCurveTo(200, 1010 - 260 * m, 560, 1010 - 260 * m); ctx.quadraticCurveTo(920, 1010 - 260 * m, 990, 1020); ctx.closePath(); fillStroke(ctx, '#e6c88a', 7); }
  if (wave > 0 && wave < 1) { const wx = lerp(-300, 1300, wave); ctx.beginPath(); ctx.moveTo(-300, 1060); ctx.lineTo(wx - 80, 1060); ctx.quadraticCurveTo(wx, 900, wx + 60, 990); ctx.quadraticCurveTo(wx + 20, 1040, wx + 90, 1060); ctx.lineTo(wx + 90, 1080); ctx.lineTo(-300, 1080); ctx.closePath(); ctx.fillStyle = 'rgba(40,170,200,.85)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  // the shovel in the worker's hands while burying
  drawStick(ctx, C(WORKER, { x: 870, y: 1040, s: 360, flip: -1, lean: up < 1 ? -.15 * Math.sin(t * 8) : 0,
    arms: { L: { ik: [.3, -.3] }, R: { ik: [.38, -.42] } }, face: { eyes: gone > .3 ? 'wide' : 'normal', look: [.8, .2], mouth: gone > .3 ? 'o' : 'flat' },
    prop: (ctx, k, h) => { if (k !== 'R') return; line(ctx, h[0], h[1], h[0] + .2, h[1] + .32, .022, '#8a5d3a'); ellipse(ctx, h[0] + .22, h[1] + .36, .045, .03, .5); fillStroke(ctx, '#8a8f96', .01); } }));
  redX(ctx, 540, 620, 90, ramp(t, wt(7, 9) + .3, .3));
  beachFront(ctx, 0);
} });
// S08 (L08): Thornton on the phone; thought bubble: fertilizer sacks, crossed out on "either"
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const d = S[8] - S[7], dr = drift(t, 3), cam = ZA(480, 800, 1.05 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 520 });
  applyCam(ctx, cam, 1);
  rrect(ctx, 200, 760, 70, 260, 8); fillStroke(ctx, '#8a8f96', 6);   // roadside phone post
  rrect(ctx, 180, 700, 110, 90, 10); fillStroke(ctx, '#2f63c9', 6);
  drawStick(ctx, C(THORNTON, { x: 330, y: 1030, s: 430, flip: -1, arms: { L: [.3, -.1], R: { ik: [.08, -.76] } }, face: { eyes: 'normal', look: [.5, -.3], mouth: t > wt(8, 3) ? 'frown' : 'flat', brow: true, browAng: t > wt(8, 3) ? -.2 : 0, blink: blinkAt(t, S[7] + .7) },
    prop: (ctx, k, h) => { if (k !== 'R') return; rrect(ctx, h[0] - .03, h[1] - .08, .05, .14, .02); fillStroke(ctx, '#2b2230', .01); } }));
  line(ctx, 330 - .02 * 430, 1030 - .7 * 430, 260, 760, 4, '#2b2230');
  bubble(ctx, 590, 540, 140, ramp(t, wt(8, 1) - .1, .3), 420, 640, ctx => {
    ctx.fillStyle = '#9bd27a'; ctx.fillRect(-260, 40, 520, 200);
    rrect(ctx, -180, -110, 160, 150, 10); fillStroke(ctx, '#b4473a', 6); rrect(ctx, -150, -160, 40, 60, 4); fillStroke(ctx, '#8a8f96', 5);
    for (let i = 0; i < 3; i++) { rrect(ctx, 10 + i * 58, -10 - (i === 1 ? 50 : 0), 54, 80, 14); fillStroke(ctx, '#e9d7a8', 5); }
    text(ctx, 'FERTILIZER', 40, 110, 24, INK, null, 0, 'Poppins', 800);
  });
  redX(ctx, 590, 540, 95, ramp(t, wt(8, 3), .3));
  beachFront(ctx, 0);
} });
// S09a (L09 to "decided"): the highway men look at the whale; a lightbulb on "decided"
// S09b (from "treat"): thought bubble: a road crew blasting a boulder off a road; the boulder turns into the whale
const T9 = cutAt(wt(9, 6));
SHOTS.push({ start: S[8], end: T9, tr: 'whip', draw(ctx, lt, t) {
  const d = T9 - S[8], dr = drift(t, 2), cam = ZA(560, 700, 1.3 + .15 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 520 });
  whale(ctx, 200, 1000, .7, { t, stink: 1 });
  drawStick(ctx, C(THORNTON, { x: 640, y: 1040, s: 470, flip: -1, arms: { L: [.3, -.1], R: [.9, -2.2] }, headTilt: -.06,
    face: { eyes: 'normal', look: [.8, 0], mouth: 'flat', brow: true, browOne: -1, blink: blinkAt(t, S[8] + .5) } }));
  const la = ramp(t, wt(9, 4), .25); if (la > 0) { ctx.save(); ctx.globalAlpha = la; circle(ctx, 640, 1040 - .765 * 470 - 150, 36 * backOut(la)); fillStroke(ctx, '#fff6a0', 6); line(ctx, 628, 1040 - .765 * 470 - 108, 652, 1040 - .765 * 470 - 108, 10, '#8a8f96'); ctx.restore(); }
} });
SHOTS.push({ start: T9, end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const d = S[9] - T9, dr = drift(t, 2), cam = ZA(540, 760, 1.0 + .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 520 });
  drawStick(ctx, C(THORNTON, { x: 290, y: 1040, s: 400, arms: { L: [.3, -.1], R: [.9, -2.2] }, face: { eyes: 'happy', mouth: 'smile', brow: true, browUp: 1 } }));
  bubble(ctx, 600, 600, 190, ramp(t, T9, .3), 340, 640, ctx => {
    ctx.fillStyle = '#9bd27a'; ctx.fillRect(-320, 20, 640, 300);
    ctx.fillStyle = '#7d8087'; ctx.fillRect(-320, 40, 640, 90); ctx.fillStyle = '#f5c518'; for (let x = -300; x < 320; x += 90) ctx.fillRect(x, 80, 46, 8);
    const sw = ramp(t, wt(9, 10), .35);   // on "boulder": the rock, then on "road" it becomes the whale
    if (t < wt(9, 13)) { ctx.beginPath(); ctx.moveTo(-90, 90); ctx.quadraticCurveTo(-110, -40, -20, -70); ctx.quadraticCurveTo(90, -80, 110, 20); ctx.quadraticCurveTo(110, 90, -90, 90); ctx.closePath(); fillStroke(ctx, '#9a9088', 7); ctx.fillStyle = 'rgba(0,0,0,.15)'; ellipse(ctx, 40, 10, 40, 22); ctx.fill(); }
    else { ctx.save(); ctx.scale(.3, .3); whale(ctx, 0, 300, 1, {}); ctx.restore(); }
    dynBox(ctx, 170, 100, .55 * sw);
  });
} });
// S10 (L10): a chalk plan on a board: whale -> burst into bits -> gulls eat them
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const d = S[10] - S[9], dr = drift(t, 2), cam = ZA(540, 720, 1.05 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 520 });
  applyCam(ctx, cam, 1);
  rrect(ctx, 160, 300, 760, 560, 16); fillStroke(ctx, '#8a5d3a', 8); rrect(ctx, 185, 325, 710, 510, 8); fillStroke(ctx, '#2f5a45', 5);
  line(ctx, 300, 860, 260, 1030, 12, '#8a5d3a'); line(ctx, 780, 860, 820, 1030, 12, '#8a5d3a');
  ctx.save(); ctx.translate(320, 560); ctx.scale(.28, .28); whale(ctx, 0, 0, 1, {}); ctx.restore();
  const bl = ramp(t, wt(10, 7), .3), bits = ramp(t, wt(10, 10), .4), gu = ramp(t, wt(10, 14), .5);
  if (bl > 0) { ctx.save(); ctx.globalAlpha = bl; burst(ctx, 320, 520, 110 * bl, 11, '#ffd23a', 5); ctx.restore(); }
  if (bits > 0) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 90 + 150 * bits; if (gu > 0 && i % 2 === 0 && gu > .7) continue; chunk(ctx, 620 + Math.cos(a) * r * .75, 560 + Math.sin(a) * r * .5, 18, a, i + 2); }
  if (gu > 0) for (let i = 0; i < 3; i++) gull(ctx, lerp(1100, 520 + i * 160, easeOut(gu)), 430 + i * 120, .9, { t, ph: i, flip: true });
  // arrow chalk from whale to bits
  ctx.save(); ctx.globalAlpha = bl; line(ctx, 420, 560, 470, 560, 8, '#f4f1ea'); path(ctx, [[470, 540], [500, 560], [470, 580]]); ctx.fillStyle = '#f4f1ea'; ctx.fill(); ctx.restore();
  drawStick(ctx, C(THORNTON, { x: 800, y: 1040, s: 360, flip: -1, arms: { L: [.3, -.1], R: [2.0, .2] }, face: { eyes: 'normal', look: [.8, -.4], mouth: 'smile' } }));
  label(ctx, 'George Thornton', 108, 940, ramp(t, wt(10, 0), .25) * fadeOut(t, S[10]));
  beachFront(ctx, 0);
} });
// S11a (L11 to "so"): workers dig holes on the land side and drop boxes in
// S11b (from "the blast"): diagram view: a big arrow from the whale out toward the sea
const T11 = cutAt(wt(11, 7));
SHOTS.push({ start: S[10], end: T11, tr: 'whip', draw(ctx, lt, t) {
  const d = T11 - S[10], dr = drift(t, 2), cam = ZA(640, 900, 1.2 + .1 * ease(clamp(lt / d)), dr[0] - 30 * lt, dr[1]);
  beach(ctx, cam, t, { hz: 560 });
  whale(ctx, 380, 1000, .7, { t, stink: 1 });
  applyCam(ctx, cam, 1);
  for (let i = 0; i < 3; i++) { const bx = 600 + i * 100, inA = clamp((t - wt(11, 2) - i * .35) / .4); ellipse(ctx, bx, 1012, 52, 14); ctx.fillStyle = '#b9935a'; ctx.fill(); dynBox(ctx, bx, lerp(940, 1018, inA), .6 * (1 - inA * .3)); }
  drawStick(ctx, C(WORKER, { x: 850, y: 1030, s: 360, flip: -1, lean: -.35, legs: { L: [.5, -.9], R: [.2, -.4] },
    arms: { L: { ik: [.32, -.14] }, R: { ik: [.36, -.16] } }, face: { eyes: 'normal', look: [.8, .5], mouth: 'flat' } }));
  beachFront(ctx, lt * 20);
} });
SHOTS.push({ start: T11, end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const d = S[11] - T11, dr = drift(t, 2), cam = ZA(540, 820, .95 + .07 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 620, shore: 300 });
  whale(ctx, 560, 1010, .55, { t, stink: 1 });
  applyCam(ctx, cam, 1);
  for (let i = 0; i < 3; i++) dynBox(ctx, 760 + i * 50, 1015, .4);
  const p = ramp(t, wt(11, 10), .7);   // big curved arrow toward the sea on "throw ... sea"
  if (p > 0) { ctx.save(); ctx.beginPath(); const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30 * p; pts.push([lerp(620, 230, u), 860 - Math.sin(u * Math.PI) * 300 + u * 40]); }
    path(ctx, pts, false); ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 20; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    const e = pts[pts.length - 1], q = pts[pts.length - 2], a = Math.atan2(e[1] - q[1], e[0] - q[0]);
    ctx.translate(e[0], e[1]); ctx.rotate(a); path(ctx, [[30, 0], [-18, -30], [-18, 30]]); fillStroke(ctx, '#ffffff', 7); ctx.restore(); }
  label(ctx, 'sea', 108, 430, ramp(t, wt(11, 16), .25) * fadeOut(t, S[11]));
  beachFront(ctx, 0);
} });
// S12 (L12): a silhouetted deputy (wide-brim hat) waves the crowd back up the dunes; 1/4 mile bracket
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const d = S[12] - S[11], dr = drift(t, 2), cam = ZA(540, 780, 1.05 - .05 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 540, shore: 120 });
  applyCam(ctx, cam, 1);
  whale(ctx, 190, 1000, .4, { t, stink: 1 });
  const back = easeOut(clamp((t - wt(12, 3)) / 1.8));
  for (let i = 0; i < 6; i++) { const x = lerp(500 + i * 55, 620 + i * 50, back), y = lerp(990 - i * 12, 700 - i * 8, back), s = lerp(180, 90, back);
    sil(ctx, x, y, s, { flip: 1, legs: back < 1 && back > 0 ? walkLegs(t + i) : undefined, arms: back < 1 && back > 0 ? walkArms(t + i) : undefined }); }
  const dx = 430, dy = 1010, ds = 260;   // the deputy: silhouette with a brimmed hat, arm waving
  sil(ctx, dx, dy, ds, { col: '#3b2f45', flip: 1, arms: { L: [.3, -.1], R: [2.4 + .3 * Math.sin(t * 9), -.4] } });
  ellipse(ctx, dx, dy - (.765 + .12) * ds, .3 * ds, .05 * ds); ctx.fillStyle = '#3b2f45'; ctx.fill(); rrect(ctx, dx - .14 * ds, dy - (.765 + .3) * ds, .28 * ds, .2 * ds, 10); ctx.fill();
  const ba = ramp(t, wt(12, 8), .3); bracket(ctx, 260, 760, 590, ba, .9);
  label(ctx, '¼ mile', 108, 330, ba * fadeOut(t, S[12]));
  beachFront(ctx, 0);
} });
// S13 (L13): close on Thornton at the blasting box; he pushes the handle on "signal"
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const d = S[13] - S[12], dr = drift(t, 4), cam = ZA(560, 760, 1.25 + .25 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 520 });
  whale(ctx, 140, 980, .35, { t });
  applyCam(ctx, cam, 1);
  const pr = kf(t, [[wt(13, 3), 0], [wt(13, 4) + .12, 1, easeIn]]);
  plunger(ctx, 640, 1030, 1.2, pr);
  const hy = 1030 + lerp(-170, -105, pr) * 1.2;
  drawStick(ctx, C(THORNTON, { x: 700, y: 1040, s: 460, flip: -1, lean: pr * .25, arms: { L: { ik: [.13 + pr * .02, (hy - 1040) / 460 - .01] }, R: { ik: [.2, (hy - 1040) / 460 - .01] } },
    face: { eyes: pr > .9 ? 'squint' : 'normal', look: [.9, -.1], mouth: 'flat', brow: true, browAng: .15 } }));
  beachFront(ctx, 0);
} });
// S14 (L14): the beach erupts: a column of sand and whale, camera shake
SHOTS.push({ start: S[13], end: S[14], tr: 'cut', draw(ctx, lt, t) {
  const d = S[14] - S[13], tb = wt(14, 2), sk = t > tb ? shake(t, 22 * Math.max(0, 1 - (t - tb) / 1.2), 2.2, 1) : [0, 0];
  const cam = ZA(540, 800, .95 + .05 * ease(clamp(lt / d)), sk[0], sk[1]);
  beach(ctx, cam, t, { hz: 640, shore: 200 });
  applyCam(ctx, cam, 1);
  const e = clamp((t - tb) / 1.6);
  if (e <= 0) whale(ctx, 560, 1000, .55, { t });
  else {
    whaleRemains(ctx, 560, 1000, .55);
    const R = rng(8);
    for (let i = 0; i < 10; i++) puff(ctx, 520 + (R() - .5) * 260 * e, 980 - 700 * easeOut(e) * (.3 + R() * .7), 80 + 120 * e * R(), t, i % 2 ? '#e8cf96' : '#f3e3bb', i + 3, 1 - e * .4);
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (R() - .5) * 1.6, sp = 500 + R() * 600, tt = (t - tb) * .9; chunk(ctx, 540 + Math.cos(a) * sp * tt, 960 + Math.sin(a) * sp * tt + 500 * tt * tt, 14 + R() * 22, tt * 4, i + 20); }
    if (t - tb < .3) { ctx.save(); ctx.globalAlpha = 1 - (t - tb) / .3; burst(ctx, 540, 940, 260, 13, '#ffd23a', 9); ctx.restore(); }
  }
  for (let i = 0; i < 8; i++) sil(ctx, 820 + i * 40, 700 - i * 6, 70, {});
  beachFront(ctx, 0);
} });
// S15a (L15 to "sand,"): cutaway diagram: the blast punches down into the sand, a funnel opens
// S15b (from "and chunks"): chunks arc to the dunes instead; the planned sea arrow crossed out
const T15 = cutAt(wt(15, 9));
SHOTS.push({ start: S[14], end: T15, tr: 'whip', draw(ctx, lt, t) {
  const d = T15 - S[14], dr = drift(t, 2), cam = ZA(540, 900, 1.0 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#c9ecfb', 0, 640);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#f3d9a0'; ctx.fillRect(-400, 640, 1900, 1400);   // cross-section of the sand
  ctx.fillStyle = '#e2c27e'; for (let y = 700; y < 1800; y += 60) ctx.fillRect(-400, y, 1900, 6);
  line(ctx, -400, 640, 1500, 640, 7);
  const f = ramp(t, wt(15, 4), .8);
  ctx.save(); ctx.translate(500, 640); ctx.scale(.7, .7); whaleRemains(ctx, 0, 0, 1); ctx.restore();
  if (f > 0) { ctx.beginPath(); ctx.moveTo(380, 640); ctx.quadraticCurveTo(460, 640 + 260 * f, 540, 640 + 300 * f); ctx.quadraticCurveTo(620, 640 + 260 * f, 700, 640); ctx.closePath(); fillStroke(ctx, '#b48a50', 7);
    for (let i = 0; i < 3; i++) { const yy = 640 + 300 * f - i * 90 * f; line(ctx, 540, yy, 540, yy + 60 * f, 14, '#ffd23a'); path(ctx, [[515, yy + 50 * f], [540, yy + 90 * f], [565, yy + 50 * f]]); ctx.fillStyle = '#ffd23a'; ctx.fill(); } }
  label(ctx, 'sand', 108, 1400, ramp(t, wt(15, 8), .25) * fadeOut(t, T15));
} });
SHOTS.push({ start: T15, end: S[15], tr: 'cut', draw(ctx, lt, t) {
  const d = S[15] - T15, dr = drift(t, 2), cam = ZA(540, 800, .95 + .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 620, shore: 160 });
  applyCam(ctx, cam, 1);
  whaleRemains(ctx, 380, 1000, .45);
  ctx.save(); ctx.setLineDash([26, 22]); ctx.globalAlpha = .7; ctx.beginPath(); ctx.moveTo(340, 900); ctx.quadraticCurveTo(220, 700, 60, 800); ctx.lineWidth = 14; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
  redX(ctx, 150, 760, 60, ramp(t, wt(15, 15), .3));
  const p = clamp((t - wt(15, 11)) / 1.3);
  for (let i = 0; i < 6; i++) { const u = clamp(p * 1.2 - i * .06), x = lerp(400, 820 + i * 40, u), y = 900 - Math.sin(u * Math.PI) * (420 + i * 30) - u * (200 - i * 20); if (u > 0) chunk(ctx, x, y, 18 + i * 3, u * 5, i + 40); }
  for (let i = 0; i < 8; i++) sil(ctx, 820 + i * 40, 700 - i * 6, 70, {});
  label(ctx, 'dunes', 108, 330, ramp(t, wt(15, 14), .25) * fadeOut(t, S[15]));
  beachFront(ctx, 0);
} });
// S16 (L16): on the dune: silhouettes run as big chunks sail over their heads (shadows sweep the sand)
SHOTS.push({ start: S[15], end: S[16], tr: 'whip', draw(ctx, lt, t) {
  const d = S[16] - S[15], dr = drift(t, 4), cam = ZA(540, 760, 1.1 + .1 * ease(clamp(lt / d)), dr[0] + 50 * lt, dr[1]);
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#c9ecfb', -400, 900);
  applyCam(ctx, cam, .12); drawSun(ctx, 860, 230, 60, t, .7);
  applyCam(ctx, cam, .2); drawCloud(ctx, 200 + t * 6, 320, 90, 2, .95); drawCloud(ctx, 800 + t * 5, 460, 70, 7, .95);
  applyCam(ctx, cam, 1);
  ctx.beginPath(); ctx.moveTo(-400, 1200); ctx.quadraticCurveTo(300, 760, 1500, 900); ctx.lineTo(1500, 2000); ctx.lineTo(-400, 2000); ctx.closePath(); fillStroke(ctx, '#ecd497', 7);
  for (let x = -300; x < 1400; x += 90) { const yy = x < 300 ? 1200 - (x + 400) * .55 : 820 + (x - 300) * .06; for (const dd of [-12, 0, 12]) line(ctx, x + dd * .4, yy + 4, x + dd, yy - 26, 4, '#5f9a4a'); }
  for (let i = 0; i < 5; i++) { const x = 140 + i * 115 + (t - S[15]) * 70, y = 900 + (i % 2) * 40, s = 190;
    sil(ctx, x, y, s, { flip: 1, legs: walkLegs(t * 1.6 + i, 9, .8), arms: { L: [2.6, .2], R: [2.6, .2] }, lean: .15 }); }
  const cp = clamp((t - wt(16, 3)) / 2.2);
  for (let i = 0; i < 3; i++) { const u = clamp(cp * 1.3 - i * .15); if (u <= 0 || u >= 1) continue; const x = lerp(-100, 1200, u), y = 420 + i * 70 - Math.sin(u * Math.PI) * 120; chunk(ctx, x, y, 44 - i * 6, u * 6, i + 60);
    ellipse(ctx, x + 40, 960 + i * 20, 50, 12); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill(); }
  beachFront(ctx, lt * 60);
} });
// S17 (L17): a fine rain of whale bits falls on Thornton and the worker; specks build up on them
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const d = S[17] - S[16], dr = drift(t, 2), cam = ZA(540, 760, 1.2 + .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 520 });
  applyCam(ctx, cam, 1);
  const rn = ramp(t, wt(17, 3), .4);
  drawStick(ctx, C(WORKER, { x: 340, y: 1030, s: 420, arms: { L: [2.4, .6], R: [2.4, .6] }, face: { eyes: rn > 0 ? 'squint' : 'normal', mouth: rn > 0 ? 'frown' : 'flat', look: [0, -.5] } }));
  drawStick(ctx, C(THORNTON, { x: 720, y: 1040, s: 440, flip: -1, arms: { L: [.3, -.1], R: [.4, -.2] }, face: { eyes: 'normal', look: [0, -.8], mouth: rn > 0 ? 'o' : 'flat', brow: true, browUp: 1 } }));
  if (rn > 0) { const R = rng(3); for (let i = 0; i < 60; i++) { const x = R() * 1080, sp = 300 + R() * 200, y = ((R() * 900 + (t - wt(17, 3)) * sp) % 900) + 200; ellipse(ctx, x, y, 6, 8); ctx.fillStyle = '#a6979a'; ctx.globalAlpha = rn; ctx.fill(); ctx.globalAlpha = 1; } }
  const sp2 = ramp(t, wt(17, 7), 1.2), R2 = rng(5);   // specks stuck on hats and shirts
  for (let i = 0; i < 26 * sp2; i++) { const who = i % 2, cx = who ? 720 : 340, cy = who ? 1040 - .62 * 440 : 1030 - .62 * 420; circle(ctx, cx + (R2() - .5) * 110, cy + (R2() - .5) * 260, 5); ctx.fillStyle = '#8f7f83'; ctx.fill(); }
  beachFront(ctx, 0);
} });
// S18 (L18): nobody was hit: the crowd stands up on the dune, all fine; a big green tick
SHOTS.push({ start: S[17], end: S[18], tr: 'whip', draw(ctx, lt, t) {
  const d = S[18] - S[17], dr = drift(t, 2), cam = ZA(540, 780, 1.1 + .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 600, shore: 100 });
  applyCam(ctx, cam, 1);
  for (let i = 0; i < 7; i++) sil(ctx, 180 + i * 125, 990 - (i % 2) * 20, 200, { flip: i % 2 ? -1 : 1, arms: { L: [.3, -.1], R: [.3, -.1] } });
  const tk = ramp(t, wt(18, 2) - .1, .3); if (tk > 0) { ctx.save(); ctx.globalAlpha = tk; const k = backOut(tk); ctx.translate(540, 450); ctx.scale(k, k); path(ctx, [[-90, 0], [-30, 60], [100, -80]], false); ctx.lineWidth = 50; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 30; ctx.strokeStyle = '#3fa35b'; ctx.stroke(); ctx.restore(); }
  beachFront(ctx, 0);
} });
// S19a (L19 to "lot"): parking lot behind the dunes: a lump falls out of the sky toward the green sedan
// S19b (from "and caved"): close: the roof caves in on "caved"
const T19 = cutAt(wt(19, 9));
SHOTS.push({ start: S[18], end: T19, tr: 'whip', draw(ctx, lt, t) {
  const d = T19 - S[18], dr = drift(t, 2), cam = ZA(540, 820, 1.0 + .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  lotBG(ctx, cam, t, { y0: 820 });
  applyCam(ctx, cam, 1);
  sedan(ctx, 300, 1160, 300, { col: '#e0392f' }); sedan(ctx, 860, 1180, 340, { col: '#55b8ea' });
  sedan(ctx, 580, 1000, 360, { col: '#3fa35b' });
  const u = clamp((t - S[18]) / d);
  chunk(ctx, lerp(200, 560, u), lerp(260, 760, u * u), 60, u * 4, 77);
  ellipse(ctx, 580, 1004, 40 + 80 * u, 10 + 8 * u); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
} });
SHOTS.push({ start: T19, end: S[19], tr: 'cut', draw(ctx, lt, t) {
  const tc = wt(19, 10), cr = easeOut(clamp((t - tc + .05) / .18)), sk = t > tc ? shake(t, 14 * Math.max(0, 1 - (t - tc) / .6), 2.5, 3) : [0, 0];
  const d = S[19] - T19, cam = ZA(560, 860, 1.5 + .1 * ease(clamp(lt / d)), sk[0], sk[1]);
  lotBG(ctx, cam, t, { y0: 760 });
  applyCam(ctx, cam, 1);
  sedan(ctx, 560, 1010, 420, { col: '#3fa35b', crush: cr });
  const fy = t < tc ? lerp(400, 1010 - 2.1 * 136 - 40, clamp((t - T19) / (tc - T19))) : 1010 - 2.1 * (136 - 54 * cr) - 50;
  chunk(ctx, 570, fy, 70, .3, 77);
  if (t > tc && t < tc + .5) { const p = (t - tc) / .5; puff(ctx, 470, 960, 60 + 40 * p, t, '#d8d0c6', 3, 1 - p); puff(ctx, 680, 960, 50 + 40 * p, t, '#d8d0c6', 6, 1 - p); }
} });
// S20 (L20): the strewn beach; the gulls on a far post turn away and fly off on "stayed away"
SHOTS.push({ start: S[19], end: S[20], tr: 'whip', draw(ctx, lt, t) {
  const d = S[20] - S[19], dr = drift(t, 2), cam = ZA(540, 820, 1.05 + .08 * ease(clamp(lt / d)), dr[0] - 40 * lt, dr[1]);
  beach(ctx, cam, t, { hz: 580, shore: 200 });
  applyCam(ctx, cam, 1);
  whaleRemains(ctx, 340, 1000, .5);
  const R = rng(14); for (let i = 0; i < 14; i++) chunk(ctx, 120 + R() * 900, 900 + R() * 140, 12 + R() * 16, R() * 6, i + 90);
  line(ctx, 690, 1010, 690, 760, 18, '#8a6a4a');
  const go = clamp((t - wt(20, 8)) / 1.4);
  for (let i = 0; i < 3; i++) { if (go <= 0) gull(ctx, 660 + i * 30, 736 - i * 4, 1.1, { stand: true, flip: i === 1 });
    else gull(ctx, 670 + i * 40 + go * 600, 720 - go * (300 + i * 60), .9, { t, ph: i }); }
  beachFront(ctx, lt * 30);
} });
// S21a (L21 to "rest,"): dusk: a bulldozer pushes sand over the chunks
// S21b (from "including"): the large piece still sitting where the whale was, in the dusk light (drawn as the tail end: RG1113 says the tail was the only recognizable part left)
const T21 = cutAt(wt(21, 6));
SHOTS.push({ start: S[20], end: T21, tr: 'whip', draw(ctx, lt, t) {
  const d = T21 - S[20], dr = drift(t, 2), cam = ZA(540, 860, 1.1 + .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 600, dusk: 1, shore: 160 });
  applyCam(ctx, cam, 1);
  const x = lerp(1000, 520, clamp((t - S[20]) / d));
  ctx.beginPath(); ctx.moveTo(x - 260, 1020); ctx.quadraticCurveTo(x - 220, 920, x - 160, 1020); ctx.closePath(); fillStroke(ctx, '#d9a878', 6);
  for (let i = 0; i < 4; i++) chunk(ctx, x - 300 - i * 120, 1000 - (i % 2) * 10, 16, i, i + 100);
  dozer(ctx, x, 1020, .95, t);
  beachFront(ctx, lt * 20);
} });
SHOTS.push({ start: T21, end: S[21], tr: 'cut', draw(ctx, lt, t) {
  const d = S[21] - T21, dr = drift(t, 2), cam = ZA(480, 860, 1.25 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 560, dusk: 1, shore: 120 });
  applyCam(ctx, cam, 1);
  ellipse(ctx, 400, 1010, 300, 40); ctx.fillStyle = '#b98660'; ctx.fill();
  whaleRemains(ctx, 300, 1000, .9);
  beachFront(ctx, 0);
} });
// S22 (L22): the businessman beside his crushed car; a thought bubble of himself in an army helmet with a blasting box
SHOTS.push({ start: S[21], end: S[22], tr: 'whip', draw(ctx, lt, t) {
  const d = S[22] - S[21], dr = drift(t, 2), cam = ZA(540, 780, 1.12 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  lotBG(ctx, cam, t, { y0: 800 });
  applyCam(ctx, cam, 1);
  sedan(ctx, 360, 1020, 420, { col: '#3fa35b', crush: 1 });
  chunk(ctx, 360, 1020 - 2.1 * 82 - 42, 60, .3, 77);
  drawStick(ctx, C(BIZ, { x: 750, y: 1040, s: 430, flip: -1, arms: { L: [.9, -2.2], R: [.9, -2.2] }, face: { eyes: 'normal', look: [.8, .3], mouth: 'frown', brow: true, browAng: -.25, blink: blinkAt(t, S[21] + .8) } }));
  { const R3 = rng(21); for (let i = 0; i < 9; i++) { circle(ctx, 750 + (R3() - .5) * .2 * 430, 1040 - (.3 + R3() * .28) * 430, 4); ctx.fillStyle = '#8f7f83'; ctx.fill(); } }   // a few blubber specks: everyone on the scene was spattered (KATU)
  bubble(ctx, 560, 400, 150, ramp(t, wt(22, 5), .3), 740, 560, ctx => {
    ctx.fillStyle = '#9bd27a'; ctx.fillRect(-200, 40, 400, 200);
    drawStick(ctx, C(SOLDIER, { x: -40, y: 120, s: 210, prop: null, face: { eyes: 'normal', look: [.6, .3], mouth: 'flat' } }));
    plunger(ctx, 80, 120, .6, 0);
  });
} });
// S23 (L23): earlier that day: he stands alone high on a far dune, arms folded, the crowd much closer to the whale;
// a bubble shows a far-too-big stack of dynamite from "the charge"
SHOTS.push({ start: S[22], end: S[23], tr: 'whip', draw(ctx, lt, t) {
  const d = S[23] - S[22], dr = drift(t, 2), cam = ZA(lerp(700, 480, ease(clamp(lt / d))), 780, 1.05, dr[0], dr[1]);
  beach(ctx, cam, t, { hz: 600, shore: 100 });
  applyCam(ctx, cam, 1);
  whale(ctx, 80, 1000, .35, { t, stink: 1 });
  for (let i = 0; i < 6; i++) sil(ctx, 300 + i * 50, 960 - i * 8, 130, {});
  ctx.beginPath(); ctx.moveTo(620, 1060); ctx.quadraticCurveTo(780, 760, 1300, 780); ctx.lineTo(1300, 1100); ctx.closePath(); fillStroke(ctx, '#ecd497', 6);
  drawStick(ctx, C(BIZ, { x: 830, y: 820, s: 300, flip: -1, arms: { L: { ik: [.1, -.43] }, R: { ik: [-.1, -.45] } }, face: { eyes: 'normal', look: [.9, .3], mouth: 'flat', brow: true, browAng: .2 } }));
  bubble(ctx, 600, 380, 150, ramp(t, wt(23, 3), .3), 800, 480, ctx => {
    ctx.fillStyle = '#f3d9a0'; ctx.fillRect(-200, 60, 400, 200);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - (r > 1 ? 1 : 0); c++) dynBox(ctx, -90 + c * 60 + r * 15, 70 - r * 34, .45);
  });
  beachFront(ctx, lt * 20);
} });
// S24 (L24): the consequence: he stands back on the dune (a few specks on him); below him his car with the lump in its roof
SHOTS.push({ start: S[23], end: S[24], tr: 'whip', draw(ctx, lt, t) {
  const d = S[24] - S[23], p = ease(clamp((t - wt(24, 5)) / 1.0)), dr = drift(t, 2);
  const cam = ZA(540, lerp(700, 860, p), lerp(1.2, 1.0, p), dr[0], dr[1]);
  lotBG(ctx, cam, t, { y0: 860 });
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(BIZ, { x: 760, y: 760, s: 300, flip: -1, arms: { L: [.9, -2.2], R: [.9, -2.2] }, face: { eyes: t > wt(24, 8) ? 'half' : 'normal', look: [-.2, .8], mouth: t > wt(24, 8) ? 'frown' : 'flat', brow: true, browAng: -.2 } }));
  { const R3 = rng(21); for (let i = 0; i < 9; i++) { circle(ctx, 760 + (R3() - .5) * .2 * 300, 760 - (.3 + R3() * .28) * 300, 4); ctx.fillStyle = '#8f7f83'; ctx.fill(); } }   // a few blubber specks: everyone on the scene was spattered (KATU)
  sedan(ctx, 440, 1040, 480, { col: '#3fa35b', crush: 1 });
  chunk(ctx, 440, 1040 - 2.4 * 82 - 50, 70, .3, 77);
  for (let k = 0; k < 3; k++) { const ph = (t * .7 + k * .33) % 1; ctx.beginPath(); for (let j = 0; j <= 8; j++) { const yy = 780 - ph * 120 - j * 10, xx = 400 + k * 40 + Math.sin(j + t * 5 + k) * 10; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 8; ctx.strokeStyle = `rgba(120,170,60,${1 - ph})`; ctx.stroke(); }
} });

// ---------- sound ----------
bed('sea_waves_gulls', 0, S[13], .14);
bed('wind_soft', S[13], END, .12);
tension(S[11], S[15]);
sfx('soft_thud', wt(1, 6), .25);
sfx('switch_click', wt(13, 4), .3);
sfx('POP', wt(14, 2), .4);
sfx('deep_settle_thump', wt(14, 2) + .05, .35);
sfx('whoosh_up', wt(15, 11), .3);
sfx('squish_soft', wt(17, 7), .25);
sfx('soft_thud', wt(19, 10), .4);
sfx('thin_glass_crack_soft', wt(19, 10) + .05, .3);
sfx('stamp_thump', wt(7, 9), .2);
