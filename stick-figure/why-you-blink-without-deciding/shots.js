// ---------- Why you blink without deciding to (StickFolkFacts, everyday) ----------
// 16 narration lines in 16 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Cast (3 faces in the whole video): YOU (teal sweater, yellow cap), VOL (the volunteer: orange shirt, purple beanie)
// and SCI (the scientist: white coat, round glasses as the role piece). The 14 viewers are backs of heads, the comedy's
// hero is a faceless silhouette, the brain-scan viewer is a body inside the scanner. No show, logo or brand is drawn.
// Numbers on screen: 14 (spoken), 2009 and 2013 on labels only.
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];
const fadeOut = (t, end, d = .12) => 1 - clamp((t - (end - d)) / d);
// eyelid closed (0..1) around blink times: quick down, quick up (about 0.2 s)
const blinkV = (t, times, d = .2) => { let v = 0; for (const b of times) { const u = (t - b) / d; if (u > 0 && u < 1) v = Math.max(v, Math.sin(u * Math.PI)); } return v; };

// ---------- costumes drawn for this video ----------
HATS.ycap = (ctx, hx, hy, hr, lw) => cap(ctx, hx, hy, hr, '#f5c518', lw);
HATS.beanie = (ctx, hx, hy, hr, lw) => {   // the volunteer's purple knitted beanie
  const top = hy - hr * .72;
  ctx.beginPath(); ctx.arc(hx, top + .01, hr * 1.02, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#7a4bc4', lw);
  ctx.save(); ctx.beginPath(); ctx.arc(hx, top + .01, hr * 1.02, Math.PI, 0); ctx.closePath(); ctx.clip();
  ctx.strokeStyle = 'rgba(40,10,60,.25)'; ctx.lineWidth = .01; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(hx + i * hr * .22, top); ctx.lineTo(hx + i * hr * .2, top - hr); ctx.stroke(); }
  ctx.fillStyle = 'rgba(40,10,60,.18)'; ctx.fillRect(hx + hr * .35, top - hr, hr, hr); ctx.restore();
  rrect(ctx, hx - hr * 1.06, top - .01, hr * 2.12, hr * .3, hr * .12); fillStroke(ctx, '#9b6be0', lw);
  circle(ctx, hx, top - hr * 1.05, hr * .2); fillStroke(ctx, '#f2b52a', lw);
};
HATS.specs = (ctx, hx, hy, hr, lw, o) => {   // the scientist's round glasses (drawn over the eyes)
  const turn = (o.face && o.face.turn) || 0, ey = hy - .005;
  for (const sd of [-1, 1]) { circle(ctx, hx + sd * .072 + turn * .06, ey, .058); ctx.lineWidth = .012; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = 'rgba(180,225,255,.18)'; ctx.fill(); }
  line(ctx, hx - .014 + turn * .06, ey - .01, hx + .014 + turn * .06, ey - .01, .011);
};
const coatTop = (ctx, { tTop }) => {   // white lab coat: lapels, pocket and pen
  ctx.fillStyle = '#7fc4ee'; path(ctx, [[-.045, tTop], [.045, tTop], [0, tTop + .12]]); ctx.fill();
  ctx.fillStyle = '#dcdcd6'; path(ctx, [[-.05, tTop], [0, tTop + .14], [-.065, tTop + .11]]); ctx.fill(); path(ctx, [[.05, tTop], [0, tTop + .14], [.065, tTop + .11]]); ctx.fill();
  rrect(ctx, .03, tTop + .15, .06, .05, .008); ctx.fillStyle = '#dcdcd6'; ctx.fill(); ctx.fillStyle = '#2f63c9'; ctx.fillRect(.045, tTop + .125, .01, .045);
};
const YOU = { cols: ['#1fa89d', '#1fa89d'], hat: 'ycap', belt: false };
const VOL = { cols: ['#f07a2a', '#f07a2a'], hat: 'beanie', belt: false };
const SCI = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'specs', belt: false, outfit: coatTop };
const headOf = (x, y, s) => [x, y - .765 * s, .19 * s];   // head centre and radius in world px (no lean)

// ---------- props ----------
function drop(ctx, x, y, r, a = 1, fill = '#55b8ea') {   // tear drop
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, -r * 1.4); ctx.bezierCurveTo(r * .9, -r * .4, r, r * .2, r, r * .35); ctx.arc(0, r * .35, r, 0, Math.PI); ctx.bezierCurveTo(-r, r * .2, -r * .9, -r * .4, 0, -r * 1.4);
  fillStroke(ctx, fill, r * .12); ellipse(ctx, -r * .35, r * .1, r * .18, r * .3, .3); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
  ctx.restore();
}
function eyeIcon(ctx, x, y, r, closed = 0, a = 1) {   // almond eye with an upper lid that comes down
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  const shape = () => { ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * .9, r, 0); ctx.quadraticCurveTo(0, r * .9, -r, 0); ctx.closePath(); };
  shape(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.save(); shape(); ctx.clip();
  circle(ctx, 0, 0, r * .42); fillStroke(ctx, '#3f8fd8', r * .06); circle(ctx, 0, 0, r * .2); ctx.fillStyle = INK; ctx.fill(); circle(ctx, -r * .12, -r * .12, r * .07); ctx.fillStyle = '#fff'; ctx.fill();
  if (closed > 0) { ctx.fillStyle = '#f6f2ea'; ctx.fillRect(-r * 1.1, -r, r * 2.2, r * 1.9 * closed); line(ctx, -r, -r + r * 1.9 * closed, r, -r + r * 1.9 * closed, r * .1); }
  ctx.restore();
  shape(); fillStroke(ctx, null, r * .1);
  ctx.restore();
}
// a row of eye icons (one per viewer); closedAt(i) gives each eye's lid 0..1
function eyeRow(ctx, x0, x1, y, n, r, closedAt, a = 1) { for (let i = 0; i < n; i++) eyeIcon(ctx, lerp(x0, x1, n > 1 ? i / (n - 1) : .5), y + (i % 2) * r * .9, r, closedAt(i), a); }
function suitMan(ctx, x, y, s, o = {}) {   // the comedy's faceless hero: dark silhouette in a suit
  drawStick(ctx, Object.assign({ x, y, s, sil: '#2c2a35', shadow: false, legs: o.legs, arms: o.arms, flip: o.flip }, o.extra || {}));
}
// what plays on the screen: local box (0, 0)-(w, h); kind 'street' | 'fish' | 'land'
function screenScene(ctx, w, h, t, kind, o = {}) {
  if (kind === 'fish') {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fd0f0'); g.addColorStop(1, '#1676b8'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8d08a'; ctx.fillRect(0, h * .85, w, h * .15);
    for (let i = 0; i < 4; i++) { const sx = w * (.1 + i * .27); ctx.beginPath(); ctx.moveTo(sx, h); for (let k = 0; k < 6; k++) ctx.lineTo(sx + Math.sin(t * 2 + k + i) * 12, h - k * h * .07); ctx.lineWidth = w * .02; ctx.strokeStyle = '#3fa35b'; ctx.stroke(); }
    const cols = ['#f07a2a', '#f2b52a', '#e8619a'];
    for (let i = 0; i < 3; i++) { const fx = ((t * (40 + i * 15) + i * w * .4) % (w * 1.3)) - w * .15, fy = h * (.25 + i * .2) + Math.sin(t * 2 + i) * 8, fr = w * .07;
      ctx.save(); ctx.translate(fx, fy); ellipse(ctx, 0, 0, fr, fr * .6); fillStroke(ctx, cols[i], w * .012); path(ctx, [[-fr * .9, 0], [-fr * 1.6, -fr * .55], [-fr * 1.6, fr * .55]]); fillStroke(ctx, cols[i], w * .012); circle(ctx, fr * .45, -fr * .1, fr * .12); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
    for (let i = 0; i < 5; i++) { const ph = (t * .5 + i / 5) % 1; circle(ctx, w * (.2 + i * .15), h * (.8 - ph * .7), w * .012); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke(); }
    return;
  }
  if (kind === 'land') {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5ab8f0'); g.addColorStop(1, '#d6f0fb'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    drawCloud(ctx, w * .3 + t * 4, h * .2, w * .08, 3, .95);
    ctx.fillStyle = '#7a8fb8'; path(ctx, [[-10, h * .7], [w * .3, h * .25], [w * .55, h * .62], [w * .75, h * .3], [w + 10, h * .7]]); ctx.fill();
    ctx.fillStyle = '#ffffff'; path(ctx, [[w * .22, h * .36], [w * .3, h * .25], [w * .38, h * .36]]); ctx.fill(); path(ctx, [[w * .69, h * .38], [w * .75, h * .3], [w * .81, h * .38]]); ctx.fill();
    ctx.fillStyle = '#6cbf5a'; ctx.fillRect(0, h * .68, w, h * .32); ctx.fillStyle = '#4aa0d8'; ellipse(ctx, w * .5, h * .85, w * .3, h * .07); ctx.fill();
    return;
  }
  // street: sky, houses, pavement, road
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fd3f5'); g.addColorStop(1, '#e8f7fc'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const off = o.pan || 0;
  const hc = ['#e8a87c', '#c9d6df', '#f2d16b', '#d98b8b', '#9fc9a0'];
  for (let i = -1; i < 7; i++) { const bx = i * w * .24 - (off % (w * .24)), bh = h * (.32 + ((i + 20) % 3) * .08), k = ((i + Math.floor(off / (w * .24))) % 5 + 5) % 5;
    rrect(ctx, bx, h * .62 - bh, w * .22, bh, 4); fillStroke(ctx, hc[k], w * .008);
    for (let j = 0; j < 2; j++) { rrect(ctx, bx + w * .04 + j * w * .08, h * .62 - bh + h * .06, w * .05, h * .07, 2); fillStroke(ctx, '#bfe6f8', w * .005); } }
  ctx.fillStyle = '#cfcac0'; ctx.fillRect(0, h * .62, w, h * .07); ctx.fillStyle = '#7d8088'; ctx.fillRect(0, h * .69, w, h * .31);
  ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let x = -(off % (w * .2)); x < w; x += w * .2) ctx.fillRect(x, h * .84, w * .1, h * .015);
  if (o.car != null) carSide(ctx, o.car, h * .8, w * .42, { col: '#3f8fd8', flip: o.carFlip, wheel: o.wheel || 0 });
  if (o.man != null) suitMan(ctx, o.man, h * .7, h * .5, o.manOpt || {});
}
function tvSet(ctx, x, y, w, h, draw) {   // modern TV on a stand: screen (x, y, w, h)
  rrect(ctx, x - 16, y - 16, w + 32, h + 32, 18); fillStroke(ctx, '#2b2a30', 8);
  ctx.save(); rrect(ctx, x, y, w, h, 6); ctx.clip(); ctx.translate(x, y); draw(ctx, w, h); ctx.restore();
  ctx.save(); rrect(ctx, x, y, w, h, 6); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.08)'; path(ctx, [[x, y], [x + w * .35, y], [x + w * .15, y + h], [x, y + h]]); ctx.fill(); ctx.restore();
}
function muteIcon(ctx, x, y, r, a = 1) {   // speaker with a red cross: "silent"
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  circle(ctx, x, y, r); fillStroke(ctx, '#ffffff', 6);
  path(ctx, [[x - r * .5, y - r * .2], [x - r * .2, y - r * .2], [x + r * .15, y - r * .5], [x + r * .15, y + r * .5], [x - r * .2, y + r * .2], [x - r * .5, y + r * .2]]); fillStroke(ctx, INK, 3);
  line(ctx, x + r * .3, y - r * .25, x + r * .7, y + r * .25, 6, '#e0392f'); line(ctx, x + r * .7, y - r * .25, x + r * .3, y + r * .25, 6, '#e0392f');
  ctx.restore();
}
function sensorPads(ctx, x, y, s, padUp, padDn, flip = 1, wireTo) {   // two round pads above and below one eye (the figure's right eye)
  const [hx, hy] = headOf(x, y, s), ex = hx + flip * .072 * s, ey = hy - .005 * s, r = .022 * s;
  for (const [a, dy] of [[padUp, -.072], [padDn, .066]]) {
    if (a <= 0) continue; const py = ey + dy * s - (1 - a) * 40;
    if (wireTo) { ctx.beginPath(); ctx.moveTo(ex + flip * r, py); ctx.bezierCurveTo(ex + flip * 90, py + 20, wireTo[0] - flip * 60, wireTo[1] - 120, wireTo[0], wireTo[1]); ctx.lineWidth = 6; ctx.strokeStyle = dy < 0 ? '#e0392f' : '#2f63c9'; ctx.stroke(); }
    ctx.save(); ctx.globalAlpha = clamp(a * 1.5); circle(ctx, ex, py, r); fillStroke(ctx, '#d8dde3', 5); circle(ctx, ex, py, r * .4); ctx.fillStyle = '#a7adb3'; ctx.fill(); ctx.restore();
  }
}
function recorder(ctx, x, y, w, h, t, spikes, lit = 1) {   // box with a little screen drawing a blink trace
  rrect(ctx, x, y, w, h, 14); fillStroke(ctx, '#5b6168', 7);
  rrect(ctx, x + 18, y + 18, w - 36, h - 60, 8); fillStroke(ctx, '#123326', 5);
  ctx.save(); rrect(ctx, x + 18, y + 18, w - 36, h - 60, 8); ctx.clip();
  const sx = x + 18, sw = w - 36, my = y + 18 + (h - 60) / 2, span = 3;
  ctx.beginPath(); for (let i = 0; i <= 80; i++) { const tt = t - span + span * i / 80; let v = Math.sin(tt * 9) * 3; for (const b of spikes) { const u = (tt - b) / .25; if (u > 0 && u < 1) v -= Math.sin(u * Math.PI) * (h - 90) * .4; } const px = sx + sw * i / 80; i ? ctx.lineTo(px, my + v) : ctx.moveTo(px, my + v); }
  ctx.lineWidth = 5; ctx.strokeStyle = '#6dff9a'; ctx.globalAlpha = lit; ctx.stroke(); ctx.restore();
  for (let i = 0; i < 3; i++) { circle(ctx, x + 40 + i * 40, y + h - 22, 9); fillStroke(ctx, ['#e0392f', '#f2b52a', '#3fa35b'][i], 3); }
}
function brainSide(ctx, x, y, s, glow, a = 1) {   // cartoon brain from the side; glow 0..1 on the attention area (top back)
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  const blob = () => { ctx.beginPath(); ctx.moveTo(-1, .1); ctx.bezierCurveTo(-1.05, -.7, -.3, -1, .2, -.9); ctx.bezierCurveTo(.8, -.85, 1.1, -.4, 1, .1); ctx.bezierCurveTo(.95, .45, .6, .55, .3, .5); ctx.bezierCurveTo(.1, .65, -.2, .6, -.35, .5); ctx.bezierCurveTo(-.7, .55, -1, .45, -1, .1); ctx.closePath(); };
  rrect(ctx, .05, .4, .22, .5, .08); fillStroke(ctx, '#f0a6b4', .03);   // stem
  ellipse(ctx, .55, .5, .3, .18); fillStroke(ctx, '#f0a6b4', .03);       // little brain
  blob(); fillStroke(ctx, '#f7b8c4', .035);
  ctx.save(); blob(); ctx.clip();
  // attention area: top and back (parietal), glowing orange
  const g = ctx.createRadialGradient(.35, -.6, .02, .35, -.6, .6); g.addColorStop(0, `rgba(255,150,40,${.95 * glow})`); g.addColorStop(1, 'rgba(255,150,40,0)'); ctx.fillStyle = g; ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
  ctx.strokeStyle = 'rgba(160,60,90,.55)'; ctx.lineWidth = .025;
  for (const [x0, y0, x1, y1, cx, cy] of [[-.8, -.3, -.2, -.6, -.6, -.75], [-.5, .1, .3, -.2, -.1, .15], [0, -.75, .6, -.4, .4, -.8], [.3, .1, .9, -.1, .65, .2], [-.9, .3, -.4, .3, -.65, .05]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); }
  ctx.restore();
  blob(); fillStroke(ctx, null, .035);
  ctx.restore();
}

// ---------- worlds ----------
// bright living room: wall, window with sky, lamp, plant; floor from y 1010
function livingRoom(ctx, cam, t) {
  applyCam(ctx, cam, .4);
  ctx.fillStyle = '#ffe3b3'; ctx.fillRect(-900, -900, 2900, 2300);
  ctx.fillStyle = 'rgba(230,150,80,.14)'; for (let x = -900; x < 2000; x += 120) ctx.fillRect(x, -900, 50, 2300);
  const wx = 80, wy = 200, ww = 380, wh = 430;
  rrect(ctx, wx - 20, wy - 20, ww + 40, wh + 40, 10); fillStroke(ctx, '#ffffff', 8);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 6); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawSun(ctx, wx + 290, wy + 110, 40, t, .7); drawCloud(ctx, wx + 110 + (t * 6) % 120, wy + 150, 46, 3, .95);
  ctx.fillStyle = '#6cbf5a'; ctx.beginPath(); ctx.moveTo(wx, wy + wh); for (let x = wx; x <= wx + ww; x += 20) ctx.lineTo(x, wy + wh - 90 - 30 * Math.sin(x * .02)); ctx.lineTo(wx + ww, wy + wh); ctx.closePath(); ctx.fill();
  ctx.restore();
  line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 10, '#ffffff'); line(ctx, wx, wy + wh / 2, wx + ww, wy + wh / 2, 10, '#ffffff');
  // picture frame and shelf
  rrect(ctx, 640, 260, 260, 190, 8); fillStroke(ctx, '#c98a4a', 7); ctx.save(); rrect(ctx, 652, 272, 236, 166, 4); ctx.clip(); ctx.fillStyle = '#9fd8f0'; ctx.fillRect(640, 260, 260, 190); ctx.fillStyle = '#f2b52a'; circle(ctx, 820, 320, 30); ctx.fill(); ctx.fillStyle = '#3fa35b'; path(ctx, [[652, 438], [740, 340], [830, 438]]); ctx.fill(); ctx.restore();
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c98a4a'; ctx.fillRect(-900, 1010, 2900, 1600);
  ctx.strokeStyle = 'rgba(110,60,20,.3)'; ctx.lineWidth = 5; for (let x = -900; x < 2000; x += 160) { ctx.beginPath(); ctx.moveTo(x, 1010); ctx.lineTo(x - 220, 2400); ctx.stroke(); }
  line(ctx, -900, 1010, 2000, 1010, 6);
  // floor lamp (left) and plant (right)
  line(ctx, 40, 1010, 40, 520, 10, '#5b6168'); path(ctx, [[-30, 520], [110, 520], [80, 420], [0, 420]]); fillStroke(ctx, '#f2b52a', 6);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createRadialGradient(40, 540, 10, 40, 540, 260); lg.addColorStop(0, 'rgba(255,220,140,.35)'); lg.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = lg; ctx.fillRect(-300, 280, 700, 600); ctx.restore();
  path(ctx, [[940, 1010], [1050, 1010], [1030, 900], [960, 900]]); fillStroke(ctx, '#e0392f', 6);
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(995, 900); ctx.rotate(-.9 + i * .45 + Math.sin(t * 1.5 + i) * .03); ellipse(ctx, 0, -90, 28, 90); fillStroke(ctx, '#3fa35b', 6); ctx.restore(); }
}
function roomFront(ctx, cam) { applyCam(ctx, cam, 1); ellipse(ctx, 540, 1400, 560, 120); fillStroke(ctx, '#2f63c9', 7); ellipse(ctx, 540, 1400, 460, 92); ctx.lineWidth = 12; ctx.strokeStyle = '#f2b52a'; ctx.stroke(); }
// bright lab: pale blue wall, window, shelf of flasks; floor from y 1010
function lab(ctx, cam, t) {
  applyCam(ctx, cam, .4);
  ctx.fillStyle = '#dff1fb'; ctx.fillRect(-900, -900, 2900, 2300);
  ctx.fillStyle = '#7fc4ee'; ctx.fillRect(-900, 760, 2900, 40);
  const wx = 620, wy = 190, ww = 380, wh = 380;
  rrect(ctx, wx - 18, wy - 18, ww + 36, wh + 36, 8); fillStroke(ctx, '#ffffff', 8);
  ctx.save(); rrect(ctx, wx, wy, ww, wh, 6); ctx.clip();
  const sg = ctx.createLinearGradient(0, wy, 0, wy + wh); sg.addColorStop(0, '#3ea6ee'); sg.addColorStop(1, '#c9ecfb'); ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
  drawCloud(ctx, wx + 140 + (t * 6) % 100, wy + 110, 48, 5, .95);
  ctx.fillStyle = '#8fb0c8'; for (let i = 0; i < 5; i++) ctx.fillRect(wx + 10 + i * 76, wy + wh - 120 - (i % 3) * 40, 60, 200);
  ctx.restore();
  line(ctx, wx + ww / 2, wy, wx + ww / 2, wy + wh, 10, '#ffffff');
  rrect(ctx, 60, 330, 420, 20, 4); fillStroke(ctx, '#a7adb3', 5);
  for (let i = 0; i < 5; i++) { const fx = 100 + i * 80; ctx.beginPath(); ctx.moveTo(fx - 12, 250); ctx.lineTo(fx + 12, 250); ctx.lineTo(fx + 12, 280); ctx.lineTo(fx + 30, 330); ctx.lineTo(fx - 30, 330); ctx.lineTo(fx - 12, 280); ctx.closePath(); fillStroke(ctx, ['#7fd3e0', '#f2b52a', '#e8619a', '#3fa35b', '#7a4bc4'][i], 5); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c9d3dc'; ctx.fillRect(-900, 1010, 2900, 1600);
  ctx.fillStyle = '#b3c0cc'; for (let x = -910; x < 2000; x += 140) for (let y = 1010; y < 2400; y += 140) if ((Math.round((x + 910) / 140) + Math.round((y - 1010) / 140)) % 2 === 0) ctx.fillRect(x, y, 140, 140);
  line(ctx, -900, 1010, 2000, 1010, 6);
}
function labFront(ctx, cam, t, y0 = 1330) {   // lab bench across the bottom of the frame, below the caption band
  applyCam(ctx, cam, 1);
  rrect(ctx, -300, y0, 1700, 46, 10); fillStroke(ctx, '#e8edf1', 7); ctx.fillStyle = '#9aa7b3'; ctx.fillRect(-300, y0 + 46, 1700, 900); line(ctx, -300, y0 + 46, 1400, y0 + 46, 6);
  for (const dx of [60, 600]) { rrect(ctx, dx, y0 + 90, 380, 150, 12); fillStroke(ctx, '#b8c4ce', 6); rrect(ctx, dx + 150, y0 + 150, 80, 22, 11); fillStroke(ctx, '#f2b52a', 4); }
  const items = [[150, '#7fd3e0'], [260, '#e8619a'], [820, '#f2b52a'], [930, '#3fa35b']];
  for (const [fx, c] of items) { ctx.beginPath(); ctx.moveTo(fx - 14, y0 - 90); ctx.lineTo(fx + 14, y0 - 90); ctx.lineTo(fx + 14, y0 - 55); ctx.lineTo(fx + 40, y0); ctx.lineTo(fx - 40, y0); ctx.lineTo(fx - 14, y0 - 55); ctx.closePath(); fillStroke(ctx, '#f4fbff', 6); ctx.save(); ctx.clip(); ctx.fillStyle = c; ctx.fillRect(fx - 50, y0 - 38 + Math.sin(t * 2 + fx) * 3, 100, 60); ctx.restore(); }
  for (let i = 0; i < 4; i++) { rrect(ctx, 420 + i * 46, y0 - 70, 30, 70, 6); fillStroke(ctx, ['#2f63c9', '#e0392f', '#3fa35b', '#f2b52a'][i], 5); }
}
function seatsFront(ctx, cam, t, sh) {   // dark screening-room seats with viewer eyes (two rows of 7) below the caption band
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#2e3a70'; ctx.fillRect(-300, 1270, 1700, 900);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const x = 160 + i * 122 + r * 50, y = 1330 + r * 120; rrect(ctx, x - 58, y - 40, 116, 110, 30); fillStroke(ctx, '#a5323f', 6); eyeIcon(ctx, x - 22, y + 5, 22, sh(r * 7 + i)); eyeIcon(ctx, x + 22, y + 5, 22, sh(r * 7 + i)); }
}
function chair(ctx, x, y, flip = 1) {   // simple office chair, seat top at y - 190
  rrect(ctx, x - 80, y - 200, 160, 26, 10); fillStroke(ctx, '#2f63c9', 6);
  rrect(ctx, x - flip * 80 - 12, y - 420, 24, 240, 10); fillStroke(ctx, '#2f63c9', 6);
  line(ctx, x, y - 175, x, y - 40, 12, '#5b6168'); line(ctx, x - 70, y, x + 70, y, 12, '#5b6168');
}

// ---------- S01 (L01): living room; the viewer stares at the TV, the lids snap shut on "snap" ----------
const B1 = [.35, wt(1, 5), wt(1, 12) + .1];
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(520, 560, 1.45 + lt * .05, dr[0], dr[1]);
  livingRoom(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const bl = blinkV(t, B1);
  drawStick(ctx, C(YOU, { x: 500, y: 1010, s: 640, arms: { L: [.3, -.15], R: [.3, -.15] },
    face: { eyes: 'wide', look: [.8, 0], mouth: t > wt(1, 9) ? 'flat' : 'o', blink: bl, browUp: .6 } }));
  // snap lines beside the eyes on "snap"
  const sp = ramp(t, wt(1, 5), .12) * fadeOut(t, wt(1, 5) + .45, .2), [hx, hy, hr] = headOf(500, 1010, 640);
  if (sp > 0) { ctx.save(); ctx.globalAlpha = sp; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const a = (k - 1) * .45, x0 = hx + sd * hr * 1.15, y0 = hy; line(ctx, x0 + sd * Math.cos(a) * 10, y0 + Math.sin(a) * 30, x0 + sd * Math.cos(a) * 60, y0 + Math.sin(a) * 70, 10, INK); } ctx.restore(); }
  roomFront(ctx, cam);
} });

// ---------- S02 (L02): extreme close-up of one eye; on "blink" the lid sweeps down and back, leaving a shiny tear film ----------
SHOTS.push({ start: S[1], end: S[2], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); ctx.translate(540 + dr[0], 620 + dr[1]); const z = 1 + lt * .03; ctx.scale(z, z);
  ctx.fillStyle = '#f6f2ea'; ctx.fillRect(-1200, -1500, 2400, 3000);
  ctx.fillStyle = '#e6dfd2'; ellipse(ctx, 300, 300, 700, 500); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-330, -330); ctx.quadraticCurveTo(0, -470, 330, -330); ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();   // brow
  const R = 400, shape = () => { ctx.beginPath(); ctx.moveTo(-R, 0); ctx.quadraticCurveTo(0, -R * .95, R, 0); ctx.quadraticCurveTo(0, R * .95, -R, 0); ctx.closePath(); };
  shape(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.save(); shape(); ctx.clip();
  ctx.fillStyle = 'rgba(230,120,120,.18)'; ctx.fillRect(-R, -R, R * .4, 2 * R); ctx.fillRect(R * .6, -R, R * .4, 2 * R);
  circle(ctx, 0, 10, 170); fillStroke(ctx, '#3f8fd8', 12); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; line(ctx, Math.cos(a) * 90, 10 + Math.sin(a) * 90, Math.cos(a) * 160, 10 + Math.sin(a) * 160, 5, 'rgba(20,60,120,.35)'); }
  circle(ctx, 0, 10, 80); ctx.fillStyle = INK; ctx.fill(); circle(ctx, -45, -35, 30); ctx.fillStyle = '#fff'; ctx.fill();
  // tear film: a glassy blue sheet drawn on below the lid as it lifts, then a shine that slides across
  const tb = wt(2, 1), lid = blinkV(t, [tb - .05], .55), film = ramp(t, tb + .1, .4);
  if (film > 0) { ctx.save(); ctx.globalAlpha = .35 * film; ctx.fillStyle = '#7fd3ff'; ctx.fillRect(-R, -R, 2 * R, R * 2 * film); ctx.restore();
    const sx = lerp(-R, R, clamp((t - wt(2, 5)) / 1.4)); ctx.save(); ctx.globalAlpha = .7 * film; ctx.fillStyle = '#ffffff'; path(ctx, [[sx - 40, -R], [sx + 10, -R], [sx - 40, R], [sx - 90, R]]); ctx.fill(); ctx.restore(); }
  if (lid > 0) { ctx.fillStyle = '#f6f2ea'; ctx.fillRect(-R - 10, -R, 2 * R + 20, R * 1.95 * lid); ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(-R - 10, -R + R * 1.95 * lid - 30, 2 * R + 20, 30); line(ctx, -R, -R + R * 1.95 * lid, R, -R + R * 1.95 * lid, 16); }
  ctx.restore();
  shape(); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 5; i++) { const a = -2.6 + i * .3; line(ctx, Math.cos(a) * R * .98, -R * .55 + Math.sin(a + 1.57) * 30 - 40 + i * 4, Math.cos(a) * R * 1.12, -R * .55 - 80 + i * 4, 12, INK); }   // lashes
  // a few tear sparkles along the lower lid
  for (let i = 0; i < 3; i++) sparkle(ctx, -150 + i * 150, 250 - Math.abs(i - 1) * 40, 26, ramp(t, wt(2, 7) + i * .12, .2) * fadeOut(t, S[2], .3));
  ctx.restore();
} });

// ---------- S03 (L03): chalkboard: one tear drop needs few blinks; the blink column piles up far higher ----------
SHOTS.push({ start: S[2], end: S[3], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.08 + lt * .03, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 90, 180, 900, 800, 16); fillStroke(ctx, '#8a5a34', 10); rrect(ctx, 115, 205, 850, 750, 8); fillStroke(ctx, '#2f5d4a', 6);
  ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(130, 220, 300, 700);
  // left: the tear need (a drop and two eye icons); right: the blinks you make (eye icons piling up)
  const base = 900;
  drop(ctx, 320, base - 380, 60, ramp(t, S[2] + .1, .3), '#55b8ea');
  for (let i = 0; i < 2; i++) eyeIcon(ctx, 320, base - 70 - i * 110, 62, 0, ramp(t, S[2] + .3 + i * .15, .2));
  line(ctx, 160, base + 10, 920, base + 10, 8, '#f6f1e8');
  const n = 9, t0 = wt(3, 4);
  for (let i = 0; i < n; i++) { const a = ramp(t, t0 + i * .13, .18); eyeIcon(ctx, 720 + (i % 2) * 120 - 60, base - 70 - Math.floor(i / 2) * 110 - (i % 2) * 55, 58, blinkV(t, [t0 + i * .13 + .1]), a); }
  const up = ramp(t, wt(3, 9), .3);
  if (up > 0) { ctx.save(); ctx.globalAlpha = up; line(ctx, 860, base - 100, 860, base - 560 * up, 18, INK); line(ctx, 860, base - 100, 860, base - 560 * up, 10, '#ffd23a'); path(ctx, [[835, base - 560 * up + 10], [885, base - 560 * up + 10], [860, base - 560 * up - 30]]); fillStroke(ctx, '#ffd23a', 6); ctx.restore(); }
  text(ctx, 'tears need', 320, 260, 46, '#f6f1e8', INK, 0, 'Poppins', 700);
  text(ctx, 'you blink', 720, 260, 46, '#f6f1e8', INK, 0, 'Poppins', 700);
  labFront(ctx, cam, t, 1230);
} });

// ---------- S04 (L04): back on the viewer, puzzled; a thought bubble with an eye and a clock ----------
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(480, 600, 1.35 + lt * .04, dr[0] - lt * 8, dr[1]);
  livingRoom(ctx, cam, t);
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(YOU, { x: 420, y: 1010, s: 620, headTilt: .12, arms: { L: [.3, -.15], R: { ik: [.08, -.72] } },
    face: { eyes: 'normal', look: [.6, -.7], mouth: 'smirk', browOne: 1, blink: blinkV(t, [S[3] + .9]) } }));
  const ba = ramp(t, wt(4, 1), .3), bx = 690, by = 360;
  if (ba > 0) {
    ctx.save(); ctx.globalAlpha = ba; ellipse(ctx, bx, by, 190, 140); fillStroke(ctx, '#ffffff', 8);
    for (let i = 0; i < 2; i++) { circle(ctx, lerp(bx - 110, 520, .4 + i * .3), lerp(by + 130, 450, .4 + i * .3), 20 - i * 6); fillStroke(ctx, '#ffffff', 6); }
    eyeIcon(ctx, bx - 75, by, 55, blinkV(t, [wt(4, 4), wt(4, 5) + .2]));
    circle(ctx, bx + 80, by, 62); fillStroke(ctx, '#fffaf0', 7);
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; line(ctx, bx + 80 + Math.cos(a) * 46, by + Math.sin(a) * 46, bx + 80 + Math.cos(a) * 54, by + Math.sin(a) * 54, 5); }
    const ha = t * 2; line(ctx, bx + 80, by, bx + 80 + Math.cos(ha) * 40, by + Math.sin(ha) * 40, 8, '#e0392f'); circle(ctx, bx + 80, by, 8); ctx.fillStyle = INK; ctx.fill();
    ctx.restore();
  }
  text(ctx, '?', 470 + Math.sin(t * 3) * 6, 200, 130 * backOut(ramp(t, wt(4, 6), .3)) + .01, '#ffd23a', INK, 14, 'Poppins', 800);
  roomFront(ctx, cam);
} });

// ---------- S05 (L05): lab; the scientist sticks one pad above and one below the volunteer's eye; wires to the recorder ----------
const VX = 640, VY = 1010, VS = 560;   // volunteer seated (feet line), facing left toward the scientist
SHOTS.push({ start: S[4], end: S[5], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), z = kf(t, [[S[4], 1.15], [wt(5, 6), 1.3], [S[5], 1.55]]), cam = zoomAt(600, 560, z, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 760, 760, 300, 24, 6); fillStroke(ctx, '#a7adb3', 6); line(ctx, 800, 784, 800, 1010, 10, '#7d8088'); line(ctx, 1020, 784, 1020, 1010, 10, '#7d8088');
  recorder(ctx, 800, 600, 220, 160, t, []);
  chair(ctx, VX + 20, VY, -1);
  drawStick(ctx, C(VOL, { x: VX, y: VY - 150, s: VS, flip: -1, shadow: false, legs: { L: [1.45, -1.45], R: [1.35, -1.4] }, arms: { L: [.4, -1.2], R: [.35, -1.1] },
    face: { eyes: 'normal', look: [.3, -.2], mouth: 'smile', blink: blinkV(t, [S[4] + .6]) } }));
  const pu = ramp(t, wt(5, 6), .25), pd = ramp(t, wt(5, 8), .25);
  sensorPads(ctx, VX, VY - 150, VS, pu, pd, -1, [800, 700]);
  // scientist at the left, reaching to the eye
  const [hx, hy] = headOf(VX, VY - 150, VS), ex = hx - .072 * VS, sx = 260, ss = 600;
  const tgtY = t < wt(5, 8) - .2 ? hy - .09 * VS : hy + .075 * VS, reach = ramp(t, wt(5, 4) - .3, .4) * (1 - ramp(t, wt(5, 12), .4));
  drawStick(ctx, C(SCI, { x: sx, y: 1010, s: ss, arms: { L: [.3, -.2], R: { ik: [lerp(.2, (ex - 30 - sx) / ss, reach), lerp(-.42, (tgtY - 1010) / ss, reach)] } },
    face: { eyes: 'normal', look: [.9, -.1], mouth: 'flat' } }));
  labFront(ctx, cam, t, 1150);
  label(ctx, 'Japan', 108, 300, ramp(t, wt(5, 1), .25) * fadeOut(t, S[5]));
} });

// ---------- S06 (L06): the volunteer smiles at a screen, unaware; behind a divider the recorder spikes and a tally grows ----------
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const d = S[6] - S[5], pan = ease(clamp((t - wt(6, 3)) / 1.2)), dr = drift(t, 2), cam = zoomAt(lerp(460, 760, pan), 560, 1.5, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const bl = [S[5] + .5, wt(6, 4), wt(6, 7) - .1];
  // monitor on a stand in front of the volunteer (left edge)
  rrect(ctx, 20, 520, 170, 120, 10); fillStroke(ctx, '#2b2a30', 7); ctx.save(); rrect(ctx, 32, 532, 146, 96, 4); ctx.clip(); screenScene(ctx, 146, 96, t, 'land'); ctx.restore(); line(ctx, 105, 640, 105, 1010, 10, '#5b6168');
  chair(ctx, 420, 1010, 1);
  drawStick(ctx, C(VOL, { x: 400, y: 860, s: 560, shadow: false, legs: { L: [1.45, -1.45], R: [1.35, -1.4] }, arms: { L: [.4, -1.2], R: [.35, -1.1] }, flip: -1,
    face: { eyes: 'normal', look: [-.8, 0], mouth: 'smile', blink: blinkV(t, bl) } }));
  sensorPads(ctx, 400, 860, 560, 1, 1, -1, [880, 760]);
  // divider and the recorder behind it
  rrect(ctx, 640, 420, 40, 590, 10); fillStroke(ctx, '#f6f1e8', 6);
  rrect(ctx, 760, 820, 300, 24, 6); fillStroke(ctx, '#a7adb3', 6); line(ctx, 800, 844, 800, 1010, 10, '#7d8088'); line(ctx, 1020, 844, 1020, 1010, 10, '#7d8088');
  recorder(ctx, 790, 640, 240, 180, t, bl);
  // tally on a clipboard pinned to the divider's back: a mark for each counted blink
  rrect(ctx, 720, 420, 220, 170, 10); fillStroke(ctx, '#fffaf0', 6);
  bl.forEach((b, i) => { const a = ramp(t, b + .2, .15); if (a > 0) line(ctx, 760 + i * 36, 540, 760 + i * 36, 540 - 80 * a, 9, '#e0392f'); });
  labFront(ctx, cam, t, 1130);
  label(ctx, 'blinks counted', 300, 300, ramp(t, wt(6, 7), .25) * fadeOut(t, S[6]));
} });

// ---------- S07 (L07): a dark-ish screening room seen from behind: 14 heads in two rows before a silent comedy ----------
const ROWS = [[7, 1450, 66, 124], [7, 1310, 56, 130]];   // [count, y of head centre, head r, spacing]
function audience(ctx, t, sway = 0) {
  for (const [n, y, r, sp] of [ROWS[1], ROWS[0]]) for (let i = 0; i < n; i++) {
    const x = 540 + (i - (n - 1) / 2) * sp + (y < 1000 ? sp / 2 * 0 : 0);
    rrect(ctx, x - r * .9, y + r * .7, r * 1.8, r * 2, r * .6); fillStroke(ctx, ['#e0392f', '#2f63c9', '#3fa35b', '#f2b52a', '#7a4bc4', '#1fa89d', '#e8619a'][(i + (y < 1000 ? 3 : 0)) % 7], 6);
    circle(ctx, x + Math.sin(t * 1.3 + i) * sway, y, r); fillStroke(ctx, '#f6f2ea', 6);
    ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(x + r * .3, y - r, r, 2 * r); ctx.restore();
  }
}
function cinema(ctx, cam, t, scr) {
  applyCam(ctx, cam, .5);
  ctx.fillStyle = '#3a4a8a'; ctx.fillRect(-900, -900, 2900, 2900);
  ctx.fillStyle = '#4b5ca8'; for (let x = -900; x < 2000; x += 160) ctx.fillRect(x, -900, 70, 2900);
  applyCam(ctx, cam, 1);
  rrect(ctx, 100, 230, 880, 560, 10); fillStroke(ctx, '#1d1c22', 10);
  ctx.save(); rrect(ctx, 115, 245, 850, 530, 6); ctx.clip(); ctx.translate(115, 245); scr(ctx, 850, 530); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, 780, 0, 1300); g.addColorStop(0, 'rgba(180,220,255,.22)'); g.addColorStop(1, 'rgba(180,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(-200, 780, 1500, 520); ctx.restore();
  ctx.fillStyle = '#7a2f3a'; ctx.fillRect(-900, 900, 2900, 1600); ctx.fillStyle = '#8a3a46'; for (let y = 960; y < 1260; y += 60) ctx.fillRect(-900, y, 2900, 22);
}
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 860, 1.0 + lt * .02, dr[0], dr[1]);
  const manX = 120 + 160 * lt;
  cinema(ctx, cam, t, (c, w, h) => screenScene(c, w, h, t, 'street', { man: manX, manOpt: { legs: walkLegs(t * 1.4), arms: walkArms(t * 1.4) }, pan: t * 30 }));
  applyCam(ctx, cam, 1);
  audience(ctx, t);
  muteIcon(ctx, 905, 300, 44, ramp(t, wt(7, 9), .25));
  label(ctx, '14 viewers', 108, 300, ramp(t, wt(7, 2), .25) * (1 - ramp(t, wt(7, 6), .2)));
  label(ctx, 'Nakano et al., 2009', 108, 300, ramp(t, wt(7, 6) + .1, .25) * fadeOut(t, S[7]));
} });

// ---------- S08 (L08): the blink traces: 14 lines with spikes; on "same moments" the spikes stand in one column ----------
function traces(ctx, x, y, w, rowH, n, t, shared, own, hi) {
  rrect(ctx, x - 30, y - 50, w + 60, rowH * n + 80, 20); fillStroke(ctx, '#123326', 8);
  for (let r = 0; r < n; r++) {
    const my = y + r * rowH + rowH / 2, R = rng(r * 7 + 3), extra = own ? [own[r % own.length] + R() * .3] : [];
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) { const tt = t - 4 + 4 * i / 120; let v = Math.sin(tt * 7 + r) * 2; for (const b of shared.concat(extra)) { const u = (tt - b - (R() - .5) * 0) / .22; if (u > 0 && u < 1) v -= Math.sin(u * Math.PI) * rowH * .55; } const px = x + w * i / 120; i ? ctx.lineTo(px, my + v) : ctx.moveTo(px, my + v); }
    ctx.lineWidth = 4; ctx.strokeStyle = '#6dff9a'; ctx.stroke();
  }
  if (hi) for (const b of shared) { const px = x + w * (1 - (t - b) / 4) + w * .022, a = hi * clamp((t - b) / .2); if (px > x && px < x + w && a > 0) { ctx.save(); ctx.globalAlpha = .35 * a; ctx.fillStyle = '#ffd23a'; ctx.fillRect(px - 26, y - 30, 52, rowH * n + 40); ctx.restore(); } }
}
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 620, 1.05 + lt * .04, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const shared = [wt(8, 2) - .1, wt(8, 6) - .1];
  traces(ctx, 140, 260, 800, 50, 14, t, shared, [S[7] + .3, S[7] + 1.1, S[7] + 2.5], ramp(t, wt(8, 5), .3));
  for (let r = 0; r < 14; r++) eyeIcon(ctx, 100, 285 + r * 50, 18, blinkV(t, shared));
  labFront(ctx, cam, t, 1330);
} });

// ---------- S09 (L09): the comedy fills the frame; the hero walks off, leaving the street; the eye row shuts together ----------
const EYES_Y = 960;
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 600, 1.02 + lt * .03, dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#3a4a8a'; ctx.fillRect(-300, -300, 1700, 2600);
  const off = wt(9, 7), manX = kf(t, [[S[8], 380], [off, 900, ease]]);
  rrect(ctx, 70, 200, 940, 640, 12); fillStroke(ctx, '#1d1c22', 10);
  ctx.save(); rrect(ctx, 85, 215, 910, 610, 6); ctx.clip(); ctx.translate(85, 215);
  screenScene(ctx, 910, 610, t, 'street', { car: 230, carFlip: true, man: manX, manOpt: { legs: t < off ? walkLegs(t * 1.4) : undefined, arms: t < off ? walkArms(t * 1.4) : undefined } });
  ctx.restore();
  const sh = [wt(9, 12)];
  seatsFront(ctx, cam, t, () => blinkV(t, sh));
  // the empty frame gets a yellow outline when the shared blink lands
  const hl = ramp(t, wt(9, 11), .2);
  if (hl > 0) { ctx.save(); ctx.globalAlpha = hl; rrect(ctx, 70, 200, 940, 640, 12); ctx.lineWidth = 14; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
} });

// ---------- S10 (L10): only a car (it rolls through), then an empty street; the eyes shut together on each ----------
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 600, 1.1 + lt * .03, dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#3a4a8a'; ctx.fillRect(-300, -300, 1700, 2600);
  rrect(ctx, 70, 200, 940, 640, 12); fillStroke(ctx, '#1d1c22', 10);
  ctx.save(); rrect(ctx, 85, 215, 910, 610, 6); ctx.clip(); ctx.translate(85, 215);
  const ts = wt(10, 5) - .15, carX = kf(t, [[S[9], 160], [ts, 600, easeOut]]);
  screenScene(ctx, 910, 610, t, 'street', { car: t < ts ? carX : null, pan: t < ts ? 0 : 420, wheel: carX / 40 });
  ctx.restore();
  const sh = [wt(10, 2) + .05, wt(10, 6)];
  seatsFront(ctx, cam, t, () => blinkV(t, sh));
} });

// ---------- S11 (L11): the hero lifts a case into the car boot and slams it on "finished"; the eyes shut together ----------
SHOTS.push({ start: S[10], end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 560, 1.18 + lt * .03, dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#3a4a8a'; ctx.fillRect(-300, -300, 1700, 2600);
  rrect(ctx, 70, 200, 940, 640, 12); fillStroke(ctx, '#1d1c22', 10);
  ctx.save(); rrect(ctx, 85, 215, 910, 610, 6); ctx.clip(); ctx.translate(85, 215);
  screenScene(ctx, 910, 610, t, 'street', {});
  const tf = wt(11, 7), lift = ramp(t, S[10] + .3, .9), shut = ramp(t, tf - .1, .15);
  carSide(ctx, 560, 488, 400, { col: '#3f8fd8' });
  // boot lid at the car's rear (left end): open, then slammed shut
  ctx.save(); ctx.translate(350, 330); ctx.rotate(-1.2 * (1 - shut)); rrect(ctx, -10, -12, 120, 24, 10); fillStroke(ctx, '#3f8fd8', 6); ctx.restore();
  const cx = lerp(220, 390, lift), cy = lerp(450, 330, lift) - Math.sin(lift * Math.PI) * 40;
  if (shut < 1) { rrect(ctx, cx - 40, cy - 30, 80, 60, 8); fillStroke(ctx, '#c9772a', 6); }
  suitMan(ctx, lerp(150, 250, lift), 488, 300, { arms: { L: { ik: [.4 + lift * .2, -.62 + lift * .05] }, R: { ik: [.42 + lift * .2, -.6 + lift * .05] } } });
  if (shut > 0 && shut < 1) burst(ctx, 400, 340, 50, 9, '#ffd23a', 4);
  ctx.restore();
  const sh = [tf + .05];
  seatsFront(ctx, cam, t, () => blinkV(t, sh));
} });

// ---------- S12 (L12): fish, then mountains; each eye blinks at its own time (scattered) ----------
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 600, 1.1 + lt * .03, dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#3a4a8a'; ctx.fillRect(-300, -300, 1700, 2600);
  rrect(ctx, 70, 200, 940, 640, 12); fillStroke(ctx, '#1d1c22', 10);
  ctx.save(); rrect(ctx, 85, 215, 910, 610, 6); ctx.clip(); ctx.translate(85, 215);
  screenScene(ctx, 910, 610, t, t < wt(12, 5) ? 'fish' : 'land');
  ctx.restore();
  const R = rng(11), own = Array.from({ length: 14 }, () => [S[11] + .3 + R() * 1.5, S[11] + 2.2 + R() * 1.8]);
  seatsFront(ctx, cam, t, i => blinkV(t, own[i]));
  // scattered marks: little dots fly apart on "scattered"
  const sc = ramp(t, wt(12, 12), .5);
  if (sc > 0) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, d = 40 + 240 * sc; circle(ctx, 540 + Math.cos(a) * d, 520 + Math.sin(a) * d * .6, 14); ctx.save(); ctx.globalAlpha = 1 - sc * .6; fillStroke(ctx, '#ffd23a', 4); ctx.restore(); }
} });

// ---------- S13 (L13): brain-scan room: a body slides into the scanner; the scientist watches the console ----------
SHOTS.push({ start: S[12], end: S[13], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 620, 1.12 + lt * .05, dr[0], dr[1]);
  lab(ctx, cam, t);
  applyCam(ctx, cam, 1);
  // scanner ring (right) and bed; the body slides in feet-first-away (head goes in first)
  rrect(ctx, 520, 360, 520, 600, 60); fillStroke(ctx, '#f6f6f2', 8);
  circle(ctx, 780, 660, 170); fillStroke(ctx, '#2b3f5a', 8); circle(ctx, 780, 660, 140); fillStroke(ctx, '#3d5a7a', 5);
  ctx.save(); ctx.fillStyle = '#7fc4ee'; ctx.fillRect(560, 400, 440, 30); ctx.restore();
  const slide = ramp(t, wt(13, 4) - .2, 1.2);
  rrect(ctx, 260, 760, 560, 40, 14); fillStroke(ctx, '#d8dde3', 6); line(ctx, 330, 800, 330, 1010, 14, '#7d8088');
  // the body: legs and torso visible outside the ring (the head is inside)
  const bx = lerp(520, 700, slide);
  ctx.save(); ctx.beginPath(); ctx.rect(-300, 0, 1000, 2000); ctx.clip();
  rrect(ctx, bx - 260, 712, 260, 52, 24); fillStroke(ctx, '#55b8ea', 6);
  line(ctx, bx - 250, 728, bx - 420, 720, 16); line(ctx, bx - 250, 748, bx - 420, 752, 16); ellipse(ctx, bx - 432, 714, 14, 22); ctx.fillStyle = INK; ctx.fill(); ellipse(ctx, bx - 432, 752, 14, 22); ctx.fill();
  ctx.restore();
  circle(ctx, 780, 660, 140); ctx.lineWidth = 8; ctx.strokeStyle = '#2b3f5a'; ctx.stroke();
  // console and scientist at the left
  rrect(ctx, 30, 520, 220, 160, 12); fillStroke(ctx, '#2b2a30', 7); ctx.save(); rrect(ctx, 42, 532, 196, 136, 4); ctx.clip(); ctx.fillStyle = '#0f1b2b'; ctx.fillRect(42, 532, 196, 136); brainSide(ctx, 140, 610, 70, .5 + .5 * Math.sin(t * 3)); ctx.restore();
  line(ctx, 140, 680, 140, 1010, 12, '#5b6168');
  drawStick(ctx, C(SCI, { x: 210, y: 1010, s: 520, arms: { L: [.3, -.2], R: { ik: [-.08, -.62] } }, face: { eyes: 'normal', look: [-.6, -.3], mouth: 'flat', blink: blinkV(t, [S[12] + 1.2]) } }));
  labFront(ctx, cam, t, 1250);
  label(ctx, 'Nakano et al., 2013', 108, 300, ramp(t, wt(13, 2), .25) * fadeOut(t, S[13]));
} });

// ---------- S14 (L14): the brain from the side; an eye above blinks and the orange attention area dims right after ----------
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.05 + lt * .04, dr[0], dr[1]);
  applyCam(ctx, cam, .5);
  const g = ctx.createLinearGradient(0, -200, 0, 1400); g.addColorStop(0, '#1d3b6a'); g.addColorStop(1, '#3a6aa8'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2900, 3000);
  ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 3; for (let x = -900; x < 2000; x += 90) { ctx.beginPath(); ctx.moveTo(x, -900); ctx.lineTo(x, 2100); ctx.stroke(); } for (let y = -900; y < 2100; y += 90) { ctx.beginPath(); ctx.moveTo(-900, y); ctx.lineTo(2000, y); ctx.stroke(); }
  applyCam(ctx, cam, 1);
  const b1 = wt(14, 5), b2 = wt(14, 9) - .1;
  const dip = Math.max(kf(t, [[b1 + .1, 0], [b1 + .35, 1], [b1 + 1.0, 1], [b1 + 1.5, 0]]), kf(t, [[b2 + .1, 0], [b2 + .35, 1], [b2 + 1.0, 1], [b2 + 1.6, 0]]));
  brainSide(ctx, 540, 720, 330, 1 - .8 * dip);
  eyeIcon(ctx, 540, 270, 90, blinkV(t, [b1, b2], .25));
  label(ctx, 'attention', 640, 420, ramp(t, wt(14, 4), .25) * fadeOut(t, S[14]));
  // attention level graph below the caption band: the line dips after each blink
  { const gx = 140, gy = 1300, gw = 800, gh = 200; rrect(ctx, gx - 20, gy - 20, gw + 40, gh + 40, 18); fillStroke(ctx, '#fffaf0', 7);
    ctx.beginPath(); for (let i = 0; i <= 100; i++) { const tt = t - 3 + 3 * i / 100; const dv = Math.max(kf(tt, [[b1 + .1, 0], [b1 + .35, 1], [b1 + 1.0, 1], [b1 + 1.5, 0]]), kf(tt, [[b2 + .1, 0], [b2 + .35, 1], [b2 + 1.0, 1], [b2 + 1.6, 0]])); const px = gx + gw * i / 100, py = gy + 30 + dv * 120; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.lineWidth = 12; ctx.strokeStyle = '#ff9628'; ctx.lineCap = 'round'; ctx.stroke(); circle(ctx, gx + gw, gy + 30 + dip * 120, 14); fillStroke(ctx, '#ff9628', 5); }
  // down arrow when it dips
  if (dip > .05) { ctx.save(); ctx.globalAlpha = dip; line(ctx, 900, 540, 900, 700, 20, INK); line(ctx, 900, 540, 900, 700, 11, '#8fd8ff'); path(ctx, [[874, 690], [926, 690], [900, 728]]); fillStroke(ctx, '#8fd8ff', 6); ctx.restore(); }
} });

// ---------- S15 (L15): the viewer on the sofa watching TV; a brain badge drops a blink marker onto a gap in the film strip ----------
function filmStrip(ctx, x, y, w, h, t, scroll, gapIdx, hi) {   // frames left to right; frame gapIdx is the empty street
  rrect(ctx, x, y, w, h, 10); fillStroke(ctx, '#2b2a30', 6);
  ctx.save(); rrect(ctx, x, y, w, h, 10); ctx.clip();
  const fw = h * 1.25, n = Math.ceil(w / fw) + 2;
  for (let i = -1; i < n; i++) {
    const fx = x + i * fw - (scroll % fw), idx = i + Math.floor(scroll / fw);
    ctx.save(); rrect(ctx, fx + 10, y + 24, fw - 20, h - 48, 4); ctx.clip(); ctx.translate(fx + 10, y + 24);
    screenScene(ctx, fw - 20, h - 48, t, 'street', idx === gapIdx ? {} : { man: (fw - 20) * (.3 + (idx % 3) * .2), manOpt: { arms: { L: [1.5 + (idx % 2), -.4], R: [.6, -.8] } } });
    ctx.restore();
    if (idx === gapIdx && hi > 0) { ctx.save(); ctx.globalAlpha = hi; rrect(ctx, fx + 6, y + 20, fw - 12, h - 40, 6); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
    for (let k = 0; k < 4; k++) { rrect(ctx, fx + 12 + k * fw / 4, y + 6, fw / 8, 12, 3); ctx.fillStyle = '#f6f1e8'; ctx.fill(); rrect(ctx, fx + 12 + k * fw / 4, y + h - 18, fw / 8, 12, 3); ctx.fill(); }
  }
  ctx.restore();
}
SHOTS.push({ start: S[14], end: S[15], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 560, 1.12 + lt * .04, dr[0], dr[1]);
  livingRoom(ctx, cam, t);
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(YOU, { x: 330, y: 1010, s: 560, arms: { L: [.3, -.15], R: [.3, -.15] }, face: { eyes: 'normal', look: [.8, -.1], mouth: 'smile', blink: blinkV(t, [wt(15, 9) + .15]) } }));
  // brain badge above the head with a dotted line down to the eyes
  const [hx, hy, hr] = headOf(330, 1010, 560), ba = ramp(t, wt(15, 4), .3);
  brainSide(ctx, hx + 40, hy - hr - 120, 85, .8, ba);
  // film strip across the top right; the marker drops onto the gap frame on "picks"
  const gx = 520, gy = 600, scroll = 60 * (t - S[14]);
  filmStrip(ctx, gx, gy, 560, 200, t, scroll, 2, ramp(t, wt(15, 7), .3));
  const fw = 250, gapX = gx + 2 * fw - (scroll % fw) + fw / 2, drop2 = ramp(t, wt(15, 5), .4);
  eyeIcon(ctx, lerp(hx + 140, gapX, drop2), lerp(hy - hr - 120, gy - 55, drop2), 48, drop2 > .95 ? 1 : 0, ba);
} });

// ---------- S16 (L16): the TV: the hero walks off on "pause"; the viewer blinks right then; the hero walks back in ----------
SHOTS.push({ start: S[15], end: S[16], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 620, 1.3 - lt * .03, dr[0], dr[1]);
  livingRoom(ctx, cam, t);
  applyCam(ctx, cam, 1);
  rrect(ctx, 610, 860, 380, 150, 10); fillStroke(ctx, '#9a5a2a', 6);   // TV bench
  const tp = wt(16, 4), off = kf(t, [[S[15], 120], [tp - .1, 470, ease], [wt(16, 12), 470], [END, 220, ease]]);
  tvSet(ctx, 600, 520, 400, 300, (c, w, h) => screenScene(c, w, h, t, 'street', { man: off, manOpt: { legs: walkLegs(t * 1.4), arms: walkArms(t * 1.4) } }));
  const hl = ramp(t, tp, .2) * (1 - ramp(t, wt(16, 12) + .3, .3));
  if (hl > 0) { ctx.save(); ctx.globalAlpha = hl; rrect(ctx, 584, 504, 432, 332, 22); ctx.lineWidth = 12; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  drawStick(ctx, C(YOU, { x: 330, y: 1010, s: 600, arms: { L: [.3, -.15], R: [.3, -.15] }, face: { eyes: 'normal', look: [.8, 0], mouth: t > wt(16, 12) ? 'grin' : 'smile', blink: blinkV(t, [tp + .15], .3) } }));
  roomFront(ctx, cam);
} });

// ---------- sound ----------
bed('near_silent_room_air', 0, S[4], .12);
bed('room_tone_paper', S[4], S[14], .12);
bed('near_silent_room_air', S[14], END, .12);
sfx('soft_pop', wt(1, 5), .3);
sfx('sparkle_soft', wt(2, 7), .25);
sfx('bar_pop', wt(3, 9), .25);
sfx('pill_pop', wt(5, 6), .25);
sfx('pill_pop', wt(5, 8), .25);
sfx('counter_tick', wt(6, 7), .3);
sfx('tiny_tick', wt(8, 5), .3);
sfx('car_pass_soft', wt(10, 2), .25);
sfx('soft_thud', wt(11, 7), .3);
sfx('soft_chime', wt(16, 4), .25);
