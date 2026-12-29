// ---------- The Thief And The Missing Spike: 19 shots, one per script line ----------
// Cuts on the first word of each line (same frame as the caption change). Actions on words with wt(line, word).
// Faces and key props stay above the caption band (y 1060-1240) or below it.
// Cast with faces (3): Jack Sheppard (brown coat, black tricorne), one visitor (green dress, white bonnet), one keeper
// (navy coat, wide brown hat, key ring). Everyone else is a faceless silhouette, a hand or a back.
// The squeeze is shown as his coat sliding through the gap behind squeeze lines: who pulled and which end went first are
// disputed (ledger C21), so neither is drawn.
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const SHOTS = [];
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(L), END];

// ---------- costumes ----------
HATS.tricorne = (ctx, hx, hy, hr, lw) => {   // black three-cornered hat, gold edge
  const b = hy - hr * .55;
  const h = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.45, b - hr * .05); ctx.quadraticCurveTo(hx - hr * 1.1, hy - hr * 1.55, hx, hy - hr * 1.35);
    ctx.quadraticCurveTo(hx + hr * 1.1, hy - hr * 1.55, hx + hr * 1.45, b - hr * .05); ctx.quadraticCurveTo(hx + hr * .7, b + hr * .12, hx, b + hr * .02); ctx.quadraticCurveTo(hx - hr * .7, b + hr * .12, hx - hr * 1.45, b - hr * .05); ctx.closePath(); };
  h(); ctx.fillStyle = '#231e26'; ctx.fill();
  ctx.save(); h(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.1)'; ellipse(ctx, hx - hr * .4, hy - hr * 1.1, hr * .5, hr * .16, -.2); ctx.fill(); ctx.restore();
  h(); fillStroke(ctx, null, lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.3, b - hr * .08); ctx.quadraticCurveTo(hx, b - hr * .02, hx + hr * 1.3, b - hr * .08); ctx.lineWidth = .011; ctx.strokeStyle = '#d9b04a'; ctx.stroke();
};
HATS.widebrim = (ctx, hx, hy, hr, lw) => {   // the keeper: low round crown, wide brown brim
  const b = hy - hr * .55;
  ellipse(ctx, hx, b, hr * 1.55, hr * .22); fillStroke(ctx, '#6b4a2e', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .8, b); ctx.quadraticCurveTo(hx - hr * .85, hy - hr * 1.5, hx, hy - hr * 1.45); ctx.quadraticCurveTo(hx + hr * .85, hy - hr * 1.5, hx + hr * .8, b); ctx.closePath(); fillStroke(ctx, '#7d5736', lw);
  ctx.fillStyle = '#3b2a1c'; ctx.fillRect(hx - hr * .8, b - hr * .25, hr * 1.6, hr * .18);
};
HATS.bonnet = (ctx, hx, hy, hr, lw) => {   // the visitor: white ruffled cap
  ctx.beginPath(); ctx.arc(hx, hy - hr * .1, hr * 1.08, Math.PI + .25, -.25); ctx.quadraticCurveTo(hx, hy - hr * .55, hx - hr * 1.04, hy - hr * .37); ctx.closePath(); fillStroke(ctx, '#fbf8f0', lw);
  for (let i = -3; i <= 3; i++) { circle(ctx, hx + i * hr * .3, hy - hr * .5 - Math.cos(i * .4) * hr * .05, hr * .14); fillStroke(ctx, '#fbf8f0', lw * .6); }
  ctx.beginPath(); ctx.moveTo(hx + hr * .2, hy - hr * 1.0); ctx.quadraticCurveTo(hx + hr * .5, hy - hr * 1.2, hx + hr * .65, hy - hr * .95); ctx.lineWidth = .01; ctx.strokeStyle = '#e0392f'; ctx.stroke();
};
function coatTorso(ctx, { tw, tTop }) {   // white shirt and neck cloth between brown coat fronts, brass buttons
  ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.moveTo(-.04, tTop); ctx.lineTo(.04, tTop); ctx.lineTo(.02, -.36); ctx.lineTo(-.02, -.36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-.035, tTop - .01, .07, .05);
  ctx.fillStyle = '#d9b04a'; for (let i = 0; i < 4; i++) { circle(ctx, -.06, tTop + .07 + i * .06, .008); ctx.fill(); circle(ctx, .06, tTop + .07 + i * .06, .008); ctx.fill(); }
}
function keeperTorso(ctx, { tw, tTop }) {
  ctx.fillStyle = '#f4f0e6'; ctx.fillRect(-.03, tTop - .01, .06, .06);
  ctx.fillStyle = '#d9b04a'; for (let i = 0; i < 5; i++) { circle(ctx, 0, tTop + .06 + i * .055, .009); ctx.fill(); }
  ctx.fillStyle = '#3a2618'; ctx.fillRect(-tw, -.35, tw * 2, .035);
}
function apronTorso(ctx, { tw, tTop }) {   // butcher's white apron over a blue frock
  ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-.07, tTop + .1, .14, .4); ctx.fillRect(-tw, -.36, tw * 2, .03);
  ctx.strokeStyle = '#fbf8f0'; ctx.lineWidth = .012; ctx.beginPath(); ctx.moveTo(-.07, tTop + .1); ctx.lineTo(-.04, tTop); ctx.moveTo(.07, tTop + .1); ctx.lineTo(.04, tTop); ctx.stroke();
}
const skirt = (col, hem) => (ctx, k) => {   // long skirt or gown from the hips to the ankles, under the arms
  if (k !== 'L') return;
  const r = () => { ctx.beginPath(); ctx.moveTo(-.125, -.34); ctx.lineTo(.125, -.34); ctx.quadraticCurveTo(.2, -.15, .22, -.02); ctx.quadraticCurveTo(0, .01, -.22, -.02); ctx.quadraticCurveTo(-.2, -.15, -.125, -.34); ctx.closePath(); };
  r(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); r(); ctx.clip(); ctx.fillStyle = hem; ctx.fillRect(-.3, -.06, .6, .035); ctx.fillStyle = 'rgba(30,10,40,.14)'; ctx.fillRect(.05, -.4, .3, .5); ctx.restore();
  r(); fillStroke(ctx, null, .017);
};
const JACK = { cols: ['#8a5a34', '#8a5a34'], belt: false, hat: 'tricorne', outfit: coatTorso };
const JACK_GOWN = { cols: ['#e8619a', '#e8619a'], belt: false, hat: 'none', propBehind: skirt('#e8619a', '#fbf8f0') };
const JACK_BUTCHER = { cols: ['#3f7fd0', '#3f7fd0'], belt: false, hat: 'tricorne', outfit: apronTorso };
const KEEPER = { cols: ['#2f4f7a', '#2f4f7a'], belt: false, hat: 'widebrim', outfit: keeperTorso };
const VISITOR = { cols: ['#3fa35b', '#3fa35b'], belt: false, hat: 'bonnet', propBehind: skirt('#3fa35b', '#f2c230') };
function silhouette(ctx, x, y, s, o = {}) { drawStick(ctx, Object.assign({ x, y, s, sil: o.col || '#4a3d55', hat: 'none' }, o)); }
const sawProp = (ctx, k, h, ang, side) => {   // a small hand saw in the right hand, blade pointing forward
  if (k !== 'R') return;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(-.15);
  rrect(ctx, .01, -.022, .2, .036, .006); fillStroke(ctx, '#cfd6dc', .007);
  ctx.beginPath(); for (let i = 0; i < 9; i++) { ctx.moveTo(.02 + i * .02, .014); ctx.lineTo(.03 + i * .02, .026); ctx.lineTo(.04 + i * .02, .014); } ctx.lineWidth = .005; ctx.strokeStyle = INK; ctx.stroke();
  rrect(ctx, -.045, -.03, .06, .055, .015); fillStroke(ctx, '#8a5a2c', .007);
  ctx.restore();
};
const keyProp = (ctx, k, h) => {   // the keeper's ring of keys in the left hand
  if (k !== 'L') return;
  circle(ctx, h[0], h[1] + .04, .035); ctx.lineWidth = .01; ctx.strokeStyle = '#8a7a52'; ctx.stroke();
  for (const a of [-.5, 0, .5]) { ctx.save(); ctx.translate(h[0] + Math.sin(a) * .035, h[1] + .04 + Math.cos(a) * .035); ctx.rotate(-a); rrect(ctx, -.006, 0, .012, .07, .004); fillStroke(ctx, '#c9a84e', .005); rrect(ctx, -.006, .05, .025, .012, .003); fillStroke(ctx, '#c9a84e', .004); ctx.restore(); }
};

// ---------- props ----------
// the condemned hold's door: heavy oak door, and over it an opening with a row of iron spikes.
// (cx, top) = centre top of the opening; o: { w, oh (opening height), fl (floor y), n, missing (index), cut (0..1 notch), glow (lodge light) }
function spikeDoor(ctx, cx, top, o = {}) {
  const w = o.w || 360, oh = o.oh || 150, fl = o.fl || 1100, n = o.n || 7, bot = top + oh;
  rrect(ctx, cx - w / 2 - 40, top - 40, w + 80, fl - top + 40, 10); fillStroke(ctx, '#a8957a', 7);          // stone frame
  rrect(ctx, cx - w / 2, top, w, oh, 4); ctx.fillStyle = '#f2c477'; ctx.fill();                         // the lodge, lit, through the opening
  ctx.save(); rrect(ctx, cx - w / 2, top, w, oh, 4); ctx.clip();
  ctx.fillStyle = '#c98a4a'; ctx.fillRect(cx - w / 2, top + oh * .62, w, oh); ctx.fillStyle = 'rgba(255,240,190,.5)'; ellipse(ctx, cx + w * .2, top + oh * .3, w * .3, oh * .25); ctx.fill();
  if (o.inside) o.inside(ctx, cx - w / 2, top, w, oh);
  ctx.restore();
  rrect(ctx, cx - w / 2, top, w, oh, 4); fillStroke(ctx, null, 7);
  const gap = w / n;
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + gap * (i + .5);
    if (i === o.missing) { rrect(ctx, x - 9, bot - 22, 18, 22, 3); fillStroke(ctx, '#3d4349', 5); continue; }  // the stub
    ctx.beginPath(); ctx.moveTo(x - 11, bot); ctx.lineTo(x - 8, top + 34); ctx.lineTo(x, top + 4); ctx.lineTo(x + 8, top + 34); ctx.lineTo(x + 11, bot); ctx.closePath(); fillStroke(ctx, '#3d4349', 5);
    line(ctx, x - 3, bot - 8, x - 3, top + 40, 3, 'rgba(255,255,255,.25)');
    if (i === o.cutAt && o.cut > 0) { const y = bot - 26; line(ctx, x - 11, y, x - 11 + 22 * o.cut, y, 6, '#f2c230'); }
  }
  rrect(ctx, cx - w / 2 - 10, bot - 6, w + 20, 18, 4); fillStroke(ctx, '#5b6168', 5);                      // iron bar the spikes stand on
  rrect(ctx, cx - w / 2, bot + 30, w, fl - bot - 30, 6); fillStroke(ctx, '#7a4e2b', 7);                     // the door
  for (let k = 1; k < 4; k++) line(ctx, cx - w / 2 + k * w / 4, bot + 40, cx - w / 2 + k * w / 4, fl - 8, 4, 'rgba(40,20,10,.35)');
  for (const y of [bot + 90, fl - 90]) { rrect(ctx, cx - w / 2, y, w, 22, 4); fillStroke(ctx, '#4a4f56', 5); for (let k = 0; k < 5; k++) { circle(ctx, cx - w / 2 + 30 + k * (w - 60) / 4, y + 11, 5); ctx.fillStyle = '#9aa0a6'; ctx.fill(); } }
  rrect(ctx, cx + w / 2 - 70, (bot + fl) / 2 - 30, 40, 60, 6); fillStroke(ctx, '#4a4f56', 5); circle(ctx, cx + w / 2 - 50, (bot + fl) / 2 - 5, 6); ctx.fillStyle = INK; ctx.fill();
}
const spikeX = (cx, w, n, i) => cx - w / 2 + (w / n) * (i + .5);
function bench(ctx, x, y, w) { rrect(ctx, x - w / 2, y, w, 26, 6); fillStroke(ctx, '#8a5a2c', 6); for (const k of [-.4, .4]) { rrect(ctx, x + k * w - 10, y + 22, 20, 80, 4); fillStroke(ctx, '#6e4522', 5); } }
function chainLink(ctx, x, y, a) { ellipse(ctx, x, y, 14, 9, a); ctx.lineWidth = 6; ctx.strokeStyle = '#5b6168'; ctx.stroke(); }
function chain(ctx, x0, y0, x1, y1, sag = 30) { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 22)); for (let i = 0; i <= n; i++) { const u = i / n; chainLink(ctx, lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * sag, Math.atan2(y1 - y0, x1 - x0) + (i % 2) * 1.2); } }
function tankard(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -22, -50, 44, 50, 6); fillStroke(ctx, '#a9a39a', 5); ctx.beginPath(); ctx.arc(26, -26, 14, -1.4, 1.4); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#fbf3df'; ctx.fillRect(-20, -52, 40, 8); ctx.restore(); }
function bubble(ctx, x, y, r, a, draw) {   // round thought/speech bubble with a picture inside, tail down-left
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); const k = .8 + .2 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(-r * .45, r * .8); ctx.lineTo(-r * .85, r * 1.35); ctx.lineTo(-r * .05, r * .95); ctx.closePath(); fillStroke(ctx, '#fffaf0', 6);
  ellipse(ctx, 0, 0, r * 1.15, r); fillStroke(ctx, '#fffaf0', 6); draw(ctx); ctx.restore();
}
function horse(ctx, x, y, s, t, step = 0) {   // simple brown cartoon horse facing right; (x, y) = hoof line
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [lx, ph] of [[-70, 0], [-45, 2], [55, 1], [80, 3]]) { const a = step * .35 * Math.sin(t * 10 + ph); ctx.save(); ctx.translate(lx, -110); ctx.rotate(a); rrect(ctx, -9, 0, 18, 110, 8); fillStroke(ctx, '#7a4a28', 5); ctx.restore(); }
  ellipse(ctx, 0, -140, 115, 52); fillStroke(ctx, '#9a5f34', 6);
  ctx.beginPath(); ctx.moveTo(70, -165); ctx.lineTo(120, -250); ctx.lineTo(160, -240); ctx.lineTo(115, -150); ctx.closePath(); fillStroke(ctx, '#9a5f34', 6);
  ellipse(ctx, 160, -232, 38, 22, .5); fillStroke(ctx, '#9a5f34', 6); circle(ctx, 150, -246, 5); ctx.fillStyle = INK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(118, -262); ctx.lineTo(126, -290); ctx.lineTo(136, -258); ctx.closePath(); fillStroke(ctx, '#9a5f34', 5);
  ctx.beginPath(); ctx.moveTo(112, -248); ctx.quadraticCurveTo(80, -220, 72, -170); ctx.lineWidth = 14; ctx.strokeStyle = '#3b2a1c'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-112, -150); ctx.quadraticCurveTo(-150, -120, -140, -60); ctx.lineWidth = 12; ctx.stroke();
  ctx.restore();
}
function coach(ctx, x, y, s, t, wheel = 0) {   // dark green coach seen from the side; (x, y) = ground under its middle
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 4, 200, 16); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
  rrect(ctx, -160, -330, 320, 230, 26); fillStroke(ctx, '#2f6b4f', 7);
  rrect(ctx, -120, -300, 100, 90, 10); fillStroke(ctx, '#f6d98a', 5); rrect(ctx, 20, -300, 100, 90, 10); fillStroke(ctx, '#f6d98a', 5);
  ctx.fillStyle = '#d9b04a'; ctx.fillRect(-160, -150, 320, 12); rrect(ctx, -180, -350, 360, 26, 10); fillStroke(ctx, '#244f3b', 6);
  for (const wx of [-110, 110]) { circle(ctx, wx, -60, 60); fillStroke(ctx, '#8a5a2c', 7); circle(ctx, wx, -60, 12); fillStroke(ctx, '#d9b04a', 4); for (let k = 0; k < 6; k++) { const a = wheel + k * Math.PI / 3; line(ctx, wx, -60, wx + Math.cos(a) * 54, -60 + Math.sin(a) * 54, 5, '#5a3a1c'); } }
  ctx.restore();
}

// ---------- worlds ----------
// the condemned hold: warm stone walls, a high barred window with sky and a sunbeam, a lantern, flagstones
function holdBG(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .6);
  ctx.fillStyle = '#c9b08a'; ctx.fillRect(-1200, -1000, 3500, 3200);
  for (let y = -1000; y < 2200; y += 96) for (let x = -1200; x < 2300; x += 200) { rrect(ctx, x + ((y / 96) % 2) * 100, y, 192, 88, 12); fillStroke(ctx, (Math.floor(x / 200) + y / 96) % 3 ? '#d6be96' : '#cdb38c', 4, 'rgba(110,80,60,.35)'); }
  const wx = o.winX ?? 150, wy = o.winY ?? 200;
  rrect(ctx, wx - 90, wy, 180, 150, 10); fillStroke(ctx, o.night ? '#36508a' : '#9fd8f6', 8);
  if (o.sky) o.sky(ctx, wx - 90, wy, 180, 150);
  for (let k = 0; k < 4; k++) line(ctx, wx - 54 + k * 36, wy, wx - 54 + k * 36, wy + 150, 9, '#3d4349');
  if (!o.night) lightShaft(ctx, wx, wy + 150, 180, 460, 1000, .3);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9a8468'; ctx.fillRect(-1200, o.fl || 1100, 3500, 1500); line(ctx, -1200, o.fl || 1100, 2300, o.fl || 1100, 6);
  for (let y = (o.fl || 1100) + 100; y < 2400; y += 150) line(ctx, -1200, y, 2300, y, 4, 'rgba(60,40,30,.25)');
  if (o.lantern !== false) drawLantern(ctx, o.lanX ?? 940, o.lanY ?? 380, 1.1, 1, t);
}
// the keepers' lodge: wood panels, a fireplace glow, keys on hooks, a table with tankards
function lodgeBG(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .6);
  ctx.fillStyle = '#c98a4a'; ctx.fillRect(-1200, -1000, 3500, 3200);
  for (let x = -1200; x < 2300; x += 160) { rrect(ctx, x + 10, 120, 140, 820, 10); fillStroke(ctx, '#d79a58', 4, 'rgba(90,50,20,.4)'); }
  rrect(ctx, -1200, 60, 3500, 40, 0); fillStroke(ctx, '#8a5a2c', 5);
  const fx = o.fireX ?? 820;
  rrect(ctx, fx - 140, 560, 280, 440, 10); fillStroke(ctx, '#a8957a', 7); rrect(ctx, fx - 90, 700, 180, 300, [80, 80, 0, 0]); ctx.fillStyle = '#3a2420'; ctx.fill();
  for (let k = 0; k < 3; k++) { const fl = Math.sin(t * 9 + k * 2) * 10; ctx.beginPath(); ctx.moveTo(fx - 60 + k * 50, 990); ctx.quadraticCurveTo(fx - 70 + k * 50, 900 + fl, fx - 35 + k * 50, 860 + fl); ctx.quadraticCurveTo(fx - 20 + k * 50, 920, fx - 10 + k * 50, 990); ctx.closePath(); fillStroke(ctx, k % 2 ? '#ffd23a' : '#f07a2a', 4); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(fx, 900, 20, fx, 900, 700); g.addColorStop(0, 'rgba(255,170,80,.35)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(fx - 700, 200, 1400, 1400); ctx.restore();
  for (let k = 0; k < 4; k++) { const kx = (o.keysX ?? 200) + k * 70; line(ctx, kx, 300, kx, 330, 6); circle(ctx, kx, 350, 20); ctx.lineWidth = 6; ctx.strokeStyle = '#8a7a52'; ctx.stroke(); rrect(ctx, kx - 5, 368, 10, 60, 3); fillStroke(ctx, '#c9a84e', 4); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-1200, o.fl || 1040, 3500, 1500); line(ctx, -1200, o.fl || 1040, 2300, o.fl || 1040, 6);
  for (let x = -1200; x < 2300; x += 130) line(ctx, x, o.fl || 1040, x - 300, 2600, 4, 'rgba(50,25,10,.3)');
}
function lodgeTable(ctx, x, y, w) {   // (x, y) = table top centre
  rrect(ctx, x - w / 2, y, w, 34, 8); fillStroke(ctx, '#7a4e2b', 6);
  for (const k of [-.42, .42]) { rrect(ctx, x + k * w - 12, y + 30, 24, 150, 5); fillStroke(ctx, '#6e4522', 5); }
}
// a London street in 1724: sky, far rooftops and a dome, the prison's stone gatehouse, cobbles
function streetBG(ctx, cam, t, o = {}) {
  const eve = o.eve || 0;
  applyCam(ctx, cam, .1); drawSky(ctx, mix('#3ea6ee', '#f08a5a', eve), mix('#c9ecfb', '#ffd9a0', eve), -500, 900);
  drawSun(ctx, 860, 250 + eve * 300, 64, t, .8);
  applyCam(ctx, cam, .2); drawCloud(ctx, 200 + t * 5, 220, 90, 3, .95); drawCloud(ctx, 760 + t * 3, 150, 66, 5, .9);
  applyCam(ctx, cam, .4);
  ctx.fillStyle = mix('#8fa6c4', '#b08aa0', eve);
  for (let x = -800; x < 2000; x += 120) { const h = 120 + ((x * 7) % 90); ctx.fillRect(x, 700 - h, 110, h + 40); path(ctx, [[x - 6, 700 - h], [x + 55, 700 - h - 50], [x + 116, 700 - h]]); ctx.fill(); }
  circle(ctx, 300, 520, 90); ctx.fill(); ctx.fillRect(210, 520, 180, 200); rrect(ctx, 290, 395, 20, 50, 6); ctx.fill();
  applyCam(ctx, cam, 1);
  const gx = o.gateX ?? 560;
  rrect(ctx, gx - 330, 260, 660, 760, 8); fillStroke(ctx, '#bfae94', 8);
  for (let y = 270; y < 1010; y += 70) for (let x = gx - 320; x < gx + 320; x += 130) { rrect(ctx, x + ((y / 70) % 2) * 65, y, 124, 64, 8); fillStroke(ctx, '#cdbda2', 3, 'rgba(110,80,60,.35)'); }
  for (let k = 0; k < 6; k++) { rrect(ctx, gx - 330 + k * 120, 200, 70, 70, 4); fillStroke(ctx, '#bfae94', 7); }   // battlements
  rrect(ctx, gx - 120, 660, 240, 360, [120, 120, 0, 0]); ctx.fillStyle = '#3a2f36'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  for (let k = 0; k < 5; k++) line(ctx, gx - 96 + k * 48, 680, gx - 96 + k * 48, 1020, 8, '#5b6168');
  if (o.window !== false) { rrect(ctx, gx + 150, 380, 130, 150, 10); ctx.fillStyle = '#3a2f36'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); if (o.inWindow) o.inWindow(ctx, gx + 150, 380, 130, 150); for (let k = 0; k < 3; k++) line(ctx, gx + 182 + k * 33, 380, gx + 182 + k * 33, 530, 7, '#5b6168'); }
  ctx.fillStyle = '#a99c8c'; ctx.fillRect(-1200, 1020, 3500, 1500); line(ctx, -1200, 1020, 2300, 1020, 6);
  for (let y = 1050; y < 2400; y += 60) for (let x = -1200; x < 2300; x += 90) { ellipse(ctx, x + ((y / 60) % 2) * 45, y, 38, 20); ctx.fillStyle = 'rgba(80,70,60,.18)'; ctx.fill(); }
}
// the common: sky, rolling green field, trees, an old stable
function commonBG(ctx, cam, t) {
  applyCam(ctx, cam, .1); drawSky(ctx, '#3ea6ee', '#d5f0fb', -500, 800); drawSun(ctx, 230, 260, 70, t, .9);
  applyCam(ctx, cam, .2); drawCloud(ctx, 700 + t * 6, 200, 100, 7, .95); drawCloud(ctx, 150 + t * 4, 420, 70, 2, .9);
  applyCam(ctx, cam, .5);
  ctx.fillStyle = '#7cc25a'; ctx.beginPath(); ctx.moveTo(-900, 760); for (let x = -900; x <= 2000; x += 40) ctx.lineTo(x, 700 - 40 * Math.sin(x * .004) - 20 * Math.sin(x * .011)); ctx.lineTo(2000, 2000); ctx.lineTo(-900, 2000); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.5)'; ctx.stroke();
  for (const [x, y, r, s] of [[-80, 700, 60, 1], [120, 690, 50, 2], [980, 700, 66, 3], [1160, 720, 58, 4]]) treeTop(ctx, x, y, r, s, .6);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#93d070'; ctx.fillRect(-1200, 980, 3500, 1600); line(ctx, -1200, 980, 2300, 980, 5, 'rgba(34,28,34,.4)');
  // the stable
  rrect(ctx, 560, 560, 440, 420, 6); fillStroke(ctx, '#a0663a', 7);
  for (let x = 580; x < 1000; x += 60) line(ctx, x, 570, x, 975, 4, 'rgba(60,30,10,.35)');
  path(ctx, [[530, 580], [780, 420], [1030, 580]]); fillStroke(ctx, '#7a3f2a', 7);
  rrect(ctx, 700, 720, 170, 260, 6); ctx.fillStyle = '#3a2a24'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  grassTufts(ctx, 0, 1000, 1050, 1, 5, 14); foreground(ctx, 0, 1270, 1, 17);
}
function flashTint(ctx, a) {   // warm sepia edge for the flashback (L18, L19)
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 860, 300, 540, 860, 1200); g.addColorStop(0, 'rgba(255,220,150,0)'); g.addColorStop(1, `rgba(200,140,60,${.45 * a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// ---------- foreground below the caption band (screen space, slight parallax), so no lower third is empty ----------
function fgShade(ctx, col) { const g = ctx.createLinearGradient(0, 1250, 0, 1920); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fillRect(0, 1250, W, 670); }
function straw(ctx, n, seed, x0 = 0, cols = ['#e8c45a', '#d4a83e', '#f2d77a']) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = ((R() * 1500 - x0) % 1500 + 1500) % 1500 - 200, y = 1330 + R() * 580, a = (R() - .5) * 1.2, l = 40 + R() * 60; line(ctx, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l * .4, 7, cols[i % 3]); }
}
function bucket(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(ctx, 0, 6, 90, 18); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-70, -150); ctx.lineTo(70, -150); ctx.lineTo(55, 0); ctx.lineTo(-55, 0); ctx.closePath(); fillStroke(ctx, '#9a6a3a', 7); for (const yy of [-120, -40]) line(ctx, -66, yy, 66, yy, 9, '#5b6168'); ellipse(ctx, 0, -150, 70, 16); fillStroke(ctx, '#7fc6e6', 6); ctx.beginPath(); ctx.arc(0, -150, 80, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
function barrel(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(ctx, 0, 6, 120, 20); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill(); rrect(ctx, -100, -280, 200, 280, 50); fillStroke(ctx, '#a0663a', 7); for (const yy of [-230, -50]) { rrect(ctx, -104, yy, 208, 22, 6); fillStroke(ctx, '#5b6168', 5); } for (const xx of [-50, 0, 50]) line(ctx, xx, -270, xx, -10, 4, 'rgba(60,30,10,.35)'); ctx.restore(); }
function holdFG(ctx, cam, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); const px = (cam.x - 540) * 1.3;
  fgShade(ctx, 'rgba(60,40,20,.28)'); straw(ctx, 40, o.seed || 3, px);
  const left = (o.seed || 0) % 2, bxx = left ? 160 + ((o.seed * 53) % 120) : 820 + ((o.seed * 71) % 140);
  if (o.bucket !== false) bucket(ctx, bxx - px, 1820, 1.25);
  const cx = (left ? 880 : 170) - px; for (let k = 0; k < 9; k++) chainLink(ctx, cx + Math.cos(k * .8) * 60, 1780 + Math.sin(k * .8) * 26, k * .8);
}
function lodgeFG(ctx, cam, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); const px = (cam.x - 540) * 1.3;
  fgShade(ctx, 'rgba(70,30,10,.3)'); straw(ctx, 26, o.seed || 7, px, ['#b9853f', '#a5732f', '#cf9c52']);
  barrel(ctx, (o.bx ?? 960) - px, 1900, 1.5);
  rrect(ctx, (o.sx ?? 120) - px - 90, 1640, 180, 30, 8); fillStroke(ctx, '#8a5a2c', 6); for (const k of [-60, 60]) { rrect(ctx, (o.sx ?? 120) - px + k - 10, 1665, 20, 260, 5); fillStroke(ctx, '#6e4522', 5); }
}
function streetFG(ctx, cam, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); const px = (cam.x - 540) * 1.3, R = rng(o.seed || 9);
  fgShade(ctx, 'rgba(50,40,30,.25)');
  for (let i = 0; i < 18; i++) { const x = ((R() * 1500 - px) % 1500 + 1500) % 1500 - 200, y = 1360 + R() * 520; ellipse(ctx, x, y, 70, 30); fillStroke(ctx, '#b8ab9a', 5, 'rgba(70,60,50,.6)'); }
  ellipse(ctx, 300 - px, 1700, 200, 46); ctx.fillStyle = 'rgba(160,215,245,.8)'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(70,60,50,.6)'; ctx.stroke();
  ctx.save(); ctx.translate(880 - px, 1700); circle(ctx, 0, 0, 120); fillStroke(ctx, '#8a5a2c', 9); circle(ctx, 0, 0, 22); fillStroke(ctx, '#5b6168', 6); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; line(ctx, 0, 0, Math.cos(a) * 110, Math.sin(a) * 110, 7, '#6e4522'); } ctx.restore();
}
const blinkAt = (t, t0) => (t > t0 && t < t0 + .1) ? 1 : 0;

// ======================= shots =======================
// S01 (L01): close and low on the spiked opening over the door; Jack on the bench saws at one spike; filings glint
const DOOR1 = { cx: 640, top: 440, w: 380, n: 7 };
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 640, 1.45 + lt * .05, dr[0], dr[1]);
  holdBG(ctx, cam, t, { winX: 1000, winY: 140, lanX: 160, lanY: 340 });
  applyCam(ctx, cam, 1);
  spikeDoor(ctx, DOOR1.cx, DOOR1.top, { w: DOOR1.w, n: DOOR1.n, cutAt: 1, cut: .15 + .5 * clamp(lt / 4) });
  bench(ctx, 400, 1000, 300);
  const saw = Math.sin(t * 15) * .045;
  drawStick(ctx, C(JACK, { x: 380, y: 1000, s: 520, armLen: 1.25, prop: sawProp,
    arms: { L: { ik: [.36, -.62] }, R: { ik: [.3 + saw, -.8] } }, legs: { L: [.12, -.05], R: [.12, -.05] },
    face: { eyes: 'normal', look: [.6, -.6], mouth: 'flat', browAng: .25, blink: blinkAt(lt, 2.1) } }));
  const sx = spikeX(DOOR1.cx, DOOR1.w, DOOR1.n, 1), sy = DOOR1.top + 150 - 26;
  for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + i / 6) % 1; sparkle(ctx, sx + (i % 2 ? 14 : -12) + ph * 10, sy + 10 + ph * 160, 12 * (1 - ph), 1 - ph); }
  holdFG(ctx, cam, { seed: 1 });
} });

// S02 (L02): outside, a sunny London street; the stone gatehouse; push in to a barred window where Jack looks out
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const d = S[2] - S[1], e = ease(clamp(lt / d)), dr = drift(t, 2), cam = zoomAt(lerp(560, 760, e), lerp(760, 470, e), lerp(1.0, 1.9, e), dr[0], dr[1]);
  streetBG(ctx, cam, t, { inWindow: (ctx, x, y, w, h) => {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = '#f2c477'; ctx.fillRect(x, y, w, h);
    drawStick(ctx, C(JACK, { x: x + w / 2, y: y + h + 70, s: 190, shadow: false, face: { eyes: 'normal', look: [-.4, .1], mouth: 'smirk', blink: blinkAt(lt, 1.4) } }));
    ctx.restore(); } });
  applyCam(ctx, cam, 1);
  silhouette(ctx, 120 + lt * 60, 1020, 380, { legs: walkLegs(t, 7), arms: walkArms(t, 7) });
  streetFG(ctx, cam, { seed: 2 });
  label(ctx, 'London, 1724', 108, 300, ramp(t, wt(2, 2), .25));
  label(ctx, 'Jack Sheppard', 470, 1440, ramp(t, wt(2, 10), .25));
} });

// S03 (L03): wide in the condemned hold; Jack and the other condemned men (faceless) on benches, chained at the ankles
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 820, 1.02 + lt * .04, dr[0] + lt * 8, dr[1]);
  holdBG(ctx, cam, t, { winX: 540, winY: 170, lanX: 120, lanY: 360, fl: 1040 });
  applyCam(ctx, cam, 1);
  bench(ctx, 280, 900, 460); bench(ctx, 820, 900, 460);
  const pos = [[110, 0], [210, 0], [330, 0], [430, 0], [650, 0], [760, 0], [880, 0], [990, 0], [180, 1], [880, 1]];
  pos.forEach(([x, row], i) => {
    if (row) return;
    const y = 920, show = ramp(t, wt(3, 4) - .3 + i * .05, .25);
    silhouette(ctx, x, y, 300, { col: i % 2 ? '#4a3d55' : '#56485f', legs: { L: [1.4, -1.4], R: [1.3, -1.4] }, arms: { L: [.5, -.6], R: [.4, -.5] }, headTilt: Math.sin(t + i) * .05, alpha: .55 + .45 * show, shadow: false });
  });
  silhouette(ctx, 190, 1250, 360, { legs: { L: [.1, -.04], R: [.1, -.04] }, arms: { L: [.3, -.1], R: [.3, -.1] }, col: '#5a4b65' });   // the ninth, standing near the lens
  drawStick(ctx, C(JACK, { x: 540, y: 1040, s: 440, arms: { L: [.25, -.1], R: [.35, -.2] }, face: { eyes: 'normal', look: [-.5, -.2], mouth: 'flat', blink: blinkAt(lt, 1.8) } }));
  chain(ctx, 300, 1030, 780, 1030, 14);
  holdFG(ctx, cam, { seed: 3 });
} });

// S04 (L04): the door, camera tilting up from the iron bands to the opening; the spike row lights up on "spikes"
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const d = S[4] - S[3], e = ease(clamp(lt / (d * .8))), dr = drift(t, 2), cam = zoomAt(540, lerp(900, 560, e), 1.25 + .1 * e, dr[0], dr[1]);
  holdBG(ctx, cam, t, { winX: 120, winY: 120, lanX: 960, lanY: 320 });
  applyCam(ctx, cam, 1);
  spikeDoor(ctx, 540, 380, { w: 460, n: 8, oh: 170, fl: 1180 });
  const hi = ramp(t, wt(4, 12), .3), op = ramp(t, wt(4, 5), .3);
  if (op > 0) { ctx.save(); ctx.globalAlpha = op * (1 - hi * .6); rrect(ctx, 540 - 230 - 14, 380 - 14, 488, 198, 14); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 8; i++) sparkle(ctx, spikeX(540, 460, 8, i), 390, 20 * clamp(hi * 8 - i), clamp(hi * 8 - i) * (1 - clamp((t - wt(4, 12) - 1.2) / .4)));
  holdFG(ctx, cam, { seed: 4 });
} });

// S05 (L05): through the spikes (soft, near the lens) to the lodge beyond: the keeper and two faceless keepers at a table
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], e = ease(clamp(lt / d)), dr = drift(t, 2), cam = zoomAt(560, 760, 1.05 + .08 * e, dr[0] + lerp(-60, 40, e), dr[1]);
  lodgeBG(ctx, cam, t, { fireX: 880, keysX: 120 });
  applyCam(ctx, cam, 1);
  lodgeTable(ctx, 520, 860, 560);
  tankard(ctx, 420, 860); tankard(ctx, 620, 860); tankard(ctx, 700, 860, .9);
  silhouette(ctx, 300, 1040, 380, { arms: { L: [.4, -.3], R: [1.2, -1.4] }, col: '#2f3e56' });
  silhouette(ctx, 760, 1040, 380, { arms: { L: [1.1, -1.3], R: [.4, -.2] }, col: '#2f3e56', flip: -1 });
  drawStick(ctx, C(KEEPER, { x: 530, y: 1040, s: 420, prop: keyProp, arms: { L: [.35, -.25], R: [1.0, -1.6] }, face: { eyes: 'normal', look: [.3, 0], mouth: 'smile', blink: blinkAt(lt, 1.2) } }));
  // the spikes, big and soft, across the lens at the start; they slide off as the camera passes the opening
  ctx.setTransform(1, 0, 0, 1, 0, 0); const sx = -lerp(0, 1400, ease(clamp(lt / 1.1)));
  ctx.save(); ctx.filter = 'blur(6px)'; for (let i = 0; i < 4; i++) { const x = sx + 120 + i * 250; ctx.beginPath(); ctx.moveTo(x - 40, 1920); ctx.lineTo(x - 26, 260); ctx.lineTo(x, 120); ctx.lineTo(x + 26, 260); ctx.lineTo(x + 40, 1920); ctx.closePath(); ctx.fillStyle = '#2d3238'; ctx.fill(); } ctx.restore();
  lodgeFG(ctx, cam, { seed: 5 });
  label(ctx, 'the lodge', 640, 300, ramp(t, wt(5, 9), .25));
} });

// S06 (L06): a faceless prisoner's hands pass Jack a cloth roll; it opens on files and saws; a dawn sun behind the bars
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.1 + lt * .05, dr[0], dr[1]);
  holdBG(ctx, cam, t, { winX: 540, winY: 150, lanX: 980, lanY: 360, fl: 1040, sky: (ctx, x, y, w, h) => {
    const u = ramp(t, wt(6, 5), .8); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, mix('#36508a', '#9fd8f6', u)); g.addColorStop(1, mix('#4b5f9a', '#ffd9a0', u)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    circle(ctx, x + w / 2, y + h + 40 - 70 * u, 34); ctx.fillStyle = '#ffe9a0'; ctx.fill(); } });
  applyCam(ctx, cam, 1);
  silhouette(ctx, 790, 1040, 470, { flip: -1, arms: { L: [.3, -.1], R: { ik: [.3, -.5] } }, col: '#4a3d55' });
  const give = ramp(t, wt(6, 7), .5), open = ramp(t, wt(6, 9), .4);
  const rx = lerp(640, 470, give), ry = 760;
  drawStick(ctx, C(JACK, { x: 280, y: 1040, s: 470, arms: { L: [.3, -.1], R: { ik: [lerp(.4, .5, give), -.5] } }, face: { eyes: open > .5 ? 'wide' : 'normal', look: [.8, .2], mouth: 'flat', browUp: open } }));
  // the cloth roll, then the tools fanned out on it
  ctx.save(); ctx.translate(rx, ry);
  rrect(ctx, -lerp(50, 150, open), -26, lerp(100, 300, open), 52, 16); fillStroke(ctx, '#c9b48f', 6);
  if (open > 0) { ctx.globalAlpha = open;
    for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(-90 + k * 60, 0); ctx.rotate(-.5 + k * .15); rrect(ctx, -6, -60, 12, 90, 4); fillStroke(ctx, '#9aa3ad', 4); rrect(ctx, -9, 26, 18, 30, 6); fillStroke(ctx, '#8a5a2c', 4); ctx.restore(); }
    ctx.save(); ctx.translate(90, -10); ctx.rotate(-.3); rrect(ctx, -60, -14, 110, 26, 4); fillStroke(ctx, '#cfd6dc', 4); rrect(ctx, 46, -20, 30, 36, 8); fillStroke(ctx, '#8a5a2c', 4); ctx.restore(); }
  ctx.restore();
  holdFG(ctx, cam, { seed: 6 });
} });

// S07 (L07): Jack saws; day and night flash past the window on "days"; on "stopped" the lodge fills with shapes and he hides the saw
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 700, 1.15 + lt * .04, dr[0], dr[1]);
  const cyc = clamp((t - wt(7, 2)) / (wt(7, 5) - wt(7, 2))), ph = cyc * 3;
  const night = cyc > 0 && cyc < 1 ? Math.max(0, Math.sin(ph * Math.PI)) : 0;
  holdBG(ctx, cam, t, { winX: 140, winY: 170, lanX: 990, lanY: 330, sky: (ctx, x, y, w, h) => {
    ctx.fillStyle = mix('#9fd8f6', '#2a3a6a', night); ctx.fillRect(x, y, w, h);
    if (cyc > 0 && cyc < 1) { const a = (ph % 1) * Math.PI; circle(ctx, x + w / 2 - Math.cos(a) * 70, y + h - Math.sin(a) * 110, 24); ctx.fillStyle = night > .5 ? '#f4f1ea' : '#ffe14d'; ctx.fill(); } } });
  applyCam(ctx, cam, 1);
  const crowd = ramp(t, wt(7, 6), .35);
  spikeDoor(ctx, 640, 420, { w: 380, n: 7, cutAt: 1, cut: .3 + .25 * cyc, inside: (ctx, x, y, w, h) => {
    for (let k = 0; k < 6; k++) { const px = x + 30 + k * 62, py = y + h + 40 - crowd * 60 - (k % 2) * 14; circle(ctx, px, py, 26); ctx.fillStyle = '#4a3d55'; ctx.fill(); ctx.fillRect(px - 26, py + 10, 52, 80); } } });
  bench(ctx, 420, 980, 300);
  const hide = crowd, saw = Math.sin(t * 15) * .045 * (1 - hide);
  drawStick(ctx, C(JACK, { x: 400, y: 980, s: 500, armLen: 1.25, prop: hide > .5 ? null : sawProp,
    arms: hide > .5 ? { L: [.3, -.2], R: [.6, -2.2] } : { L: { ik: [.36, -.62] }, R: { ik: [.3 + saw, -.8] } },
    face: { eyes: hide > .5 ? 'wide' : 'normal', look: hide > .5 ? [.9, -.4] : [.6, -.6], mouth: hide > .5 ? 'o' : 'flat', browAng: .2, browUp: hide } }));
  if (hide > .5) { ctx.save(); ctx.translate(400 - 60, 980 - 260); ctx.rotate(.6); rrect(ctx, -40, -10, 90, 20, 4); fillStroke(ctx, '#cfd6dc', 4); ctx.restore(); }   // the saw held low behind him
  holdFG(ctx, cam, { seed: 7 });
} });

// S08 (L08): the keeper at the door unrolls the death warrant with a red seal; a wall calendar shows Monday; Jack's eyes go wide
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 720, 1.12 + lt * .06, dr[0], dr[1]);
  holdBG(ctx, cam, t, { winX: 900, winY: 150, lanX: 150, lanY: 330, fl: 1040 });
  applyCam(ctx, cam, 1);
  rrect(ctx, 100, 300, 240, 200, 8); fillStroke(ctx, '#fffaf0', 6); rrect(ctx, 100, 300, 240, 50, [8, 8, 0, 0]); fillStroke(ctx, '#e0392f', 6);
  text(ctx, 'MONDAY', 220, 430, 44, INK, INK, 0, 'Poppins', 800);
  sparkle(ctx, 330, 300, 30 * ramp(t, wt(8, 3), .2), ramp(t, wt(8, 3), .2) * (1 - ramp(t, wt(8, 3) + .6, .3)));
  const un = ramp(t, wt(8, 6), .5);
  drawStick(ctx, C(KEEPER, { x: 760, y: 1040, s: 460, flip: -1, prop: keyProp, arms: { L: [.35, -.2], R: { ik: [.36, -.62] } }, face: { eyes: 'normal', look: [.5, 0], mouth: 'flat' } }));
  // the warrant in the keeper's hand
  ctx.save(); ctx.translate(560, 720);
  rrect(ctx, -90, -20 - 180 * un, 180, 40 + 180 * un, 10); fillStroke(ctx, '#f6ecd0', 6);
  if (un > .6) { ctx.globalAlpha = clamp((un - .6) / .4); text(ctx, 'WARRANT', 0, -130, 34, INK, INK, 0, 'Poppins', 800); for (let k = 0; k < 3; k++) line(ctx, -60, -80 + k * 30, 60, -80 + k * 30, 5, 'rgba(34,28,34,.4)'); circle(ctx, 40, 0, 22); fillStroke(ctx, '#c8322c', 5); }
  ctx.restore();
  drawStick(ctx, C(JACK, { x: 320, y: 1040, s: 460, arms: { L: [.25, -.1], R: [.3, -.15] }, face: { eyes: un > .5 ? 'wide' : 'normal', look: [.8, -.1], mouth: un > .5 ? 'o' : 'flat', browUp: un } }));
  holdFG(ctx, cam, { seed: 8 });
} });

// S09 (L09): close on Jack by the chalked wall: Monday to Friday in chalk, FRIDAY circled red on "Friday"; a sweat drop
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 640, 1.18 + lt * .07, dr[0], dr[1]);
  holdBG(ctx, cam, t, { winX: 940, winY: 120, lantern: false, fl: 1240 });
  applyCam(ctx, cam, 1);
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  days.forEach((dname, i) => { const a = ramp(t, S[8] + i * .12, .2); ctx.save(); ctx.globalAlpha = a; text(ctx, dname, 500 + (i % 3) * 140, 330 + Math.floor(i / 3) * 120, 54, '#fffaf0', '#6e5a48', 6, 'Poppins', 800); ctx.restore(); });
  const c = ramp(t, wt(9, 4), .35);
  if (c > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(640, 450, 100, 60, -.1, -1.4, -1.4 + TAU * c); ctx.lineWidth = 12; ctx.strokeStyle = '#e0392f'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
  drawStick(ctx, C(JACK, { x: 300, y: 1240, s: 640, arms: { L: [.25, -.1], R: [.3, -.15] }, headTilt: .05, face: { eyes: 'wide', look: [.9, -.5], mouth: 'frown', browAng: -.3, browUp: 1 } }));
  sweat(ctx, 430, 640 + lt * 30, 30, ramp(t, wt(9, 2), .3));
  holdFG(ctx, cam, { seed: 9 });
} });

// S10 (L10): from the lodge side: two women at the door chatting up to the opening; Jack's hat behind the spikes
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.05 + lt * .04, dr[0] - lt * 10, dr[1]);
  lodgeBG(ctx, cam, t, { fireX: 1150, keysX: 820 });
  applyCam(ctx, cam, 1);
  // the hold's door seen from the lodge: the same spikes, the hold dim behind them, Jack's head and hat
  spikeDoor(ctx, 420, 360, { w: 420, n: 7, oh: 170, fl: 1040, cutAt: 1, cut: .85, inside: (ctx, x, y, w, h) => {
    ctx.fillStyle = '#7a6a5a'; ctx.fillRect(x, y, w, h);
    drawStick(ctx, C(JACK, { x: x + w * .32, y: y + h + 150, s: 260, shadow: false, face: { eyes: 'normal', look: [.4, .6], mouth: 'smile' } })); } });
  const walk = ramp(t, wt(10, 2), .9);
  drawStick(ctx, C(VISITOR, { x: lerp(980, 690, walk), y: 1040, s: 450, flip: -1, legs: walk < 1 ? walkLegs(t, 8, .35) : undefined,
    arms: walk < 1 ? walkArms(t, 8, .3) : { L: [.3, -.2], R: [1.9, -.7] }, face: { eyes: 'normal', look: [.6, -.6], mouth: 'smile', blink: blinkAt(lt, 2.2) } }));
  // the second woman: faceless, her back to us near the lens
  drawStick(ctx, { x: lerp(1120, 860, walk), y: 1330, s: 560, sil: '#5a8a5a', hat: 'none', propBehind: skirt('#4f7a4f', '#3d5f3d'), legs: walk < 1 ? walkLegs(t + .3, 8, .3) : undefined, arms: { L: [.3, -.1], R: [.3, -.1] } });
  lodgeFG(ctx, cam, { seed: 10 });
  label(ctx, 'two visitors', 108, 1440, ramp(t, wt(10, 1), .25));
} });

// S11 (L11): close on the spike: the last strokes, it snaps off on "off" with a burst; evening light
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(520, 560, 1.9 + lt * .06, dr[0], dr[1]);
  holdBG(ctx, cam, t, { winX: 1000, winY: 140, lanX: 140, lanY: 330, sky: (ctx, x, y, w, h) => { ctx.fillStyle = '#f6a86a'; ctx.fillRect(x, y, w, h); } });
  applyCam(ctx, cam, 1);
  const off = t >= wt(11, 5), f = ramp(t, wt(11, 5), .6);
  spikeDoor(ctx, DOOR1.cx, DOOR1.top, { w: DOOR1.w, n: DOOR1.n, cutAt: 1, cut: off ? 0 : .9, missing: off ? 1 : -1 });
  const sx = spikeX(DOOR1.cx, DOOR1.w, DOOR1.n, 1);
  const saw = off ? 0 : Math.sin(t * 18) * .045;
  drawStick(ctx, C(JACK, { x: 380, y: 1000, s: 520, armLen: 1.25, prop: off ? null : sawProp,
    arms: { L: { ik: [.36, -.62] }, R: off ? [2.5, .2] : { ik: [.3 + saw, -.8] } }, face: { eyes: off ? 'wide' : 'normal', look: [.6, -.6], mouth: off ? 'grin' : 'flat', browUp: off ? 1 : 0 } }));
  if (off) {
    burst(ctx, sx, DOOR1.top + 110, 70 * (1 - f * .5), 11, '#ffd23a', 4);
    // the broken spike tumbles down beside the door, clear of his face
    ctx.save(); ctx.translate(sx + 60 + f * 120, DOOR1.top + 80 + easeIn(f) * 520); ctx.rotate(f * 5); ctx.beginPath(); ctx.moveTo(-11, 60); ctx.lineTo(-8, -60); ctx.lineTo(0, -90); ctx.lineTo(8, -60); ctx.lineTo(11, 60); ctx.closePath(); fillStroke(ctx, '#3d4349', 5); ctx.restore();
  }
  holdFG(ctx, cam, { seed: 11 });
} });

// S12 (L12): Jack turns side-on beside a broad faceless prisoner: thin as a rake; a sparkle
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.12 + lt * .05, dr[0], dr[1]);
  holdBG(ctx, cam, t, { winX: 540, winY: 150, lanX: 960, lanY: 330, fl: 1040, sky: (ctx, x, y, w, h) => { ctx.fillStyle = '#f6a86a'; ctx.fillRect(x, y, w, h); } });
  applyCam(ctx, cam, 1);
  ctx.save(); ctx.translate(760, 1040); ctx.scale(1.5, 1); silhouette(ctx, 0, 0, 470, { arms: { L: [.5, -.3], R: [.5, -.3] }, col: '#4a3d55' }); ctx.restore();
  const thin = 1 - .45 * ramp(t, wt(12, 2), .4);
  ctx.save(); ctx.translate(330, 1040); ctx.scale(thin, 1);
  drawStick(ctx, C(JACK, { x: 0, y: 0, s: 470, arms: { L: [.15, -.05], R: [.15, -.05] }, legs: { L: [.03, 0], R: [.03, 0] }, face: { eyes: 'normal', look: [.4, -.2], mouth: 'smirk', browOne: 1 } }));
  ctx.restore();
  const sp = ramp(t, wt(12, 4), .3); sparkle(ctx, 420, 600, 40 * sp, sp * (1 - ramp(t, wt(12, 4) + .7, .3)));
  if (thin < .9) { for (const s of [-1, 1]) { const a = clamp((1 - thin) * 3); line(ctx, 330 + s * 120, 820, 330 + s * 80, 820, 8, `rgba(255,255,255,${a})`); line(ctx, 330 + s * 120, 900, 330 + s * 80, 900, 8, `rgba(255,255,255,${a})`); } }
  holdFG(ctx, cam, { seed: 12 });
} });

// S13 (L13): from the lodge side, close on the gap: his brown coat slides through between the spikes, squeezed thin, then
// he drops onto the lodge floor (neither end shown going first)
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const d = S[13] - S[12], dr = drift(t, 2), cam = zoomAt(540, 640, 1.35 + lt * .05, dr[0], dr[1]);
  lodgeBG(ctx, cam, t, { fireX: 1150, keysX: 60, fl: 990 });
  applyCam(ctx, cam, 1);
  const cx = 540, top = 330, w = 420, n = 7, gx = spikeX(cx, w, n, 3);
  const sq = clamp((t - wt(13, 1)) / (wt(13, 5) - wt(13, 1))), out = ramp(t, wt(13, 6), .4);
  spikeDoor(ctx, cx, top, { w, n, oh: 150, fl: 990, missing: 3, inside: (ctx, x, y, w2, h) => { ctx.fillStyle = '#7a6a5a'; ctx.fillRect(x, y, w2, h); } });
  if (out < 1) {   // the coat in the gap: his brown coat body pinched to an hourglass, white shirt down the middle, squeeze lines
    const pinch = .45 + .55 * (1 - Math.sin(sq * Math.PI)), yy = top + 20 + sq * 60, hw = 70;
    ctx.save(); ctx.globalAlpha = 1 - out;
    const body = () => { ctx.beginPath(); ctx.moveTo(gx - hw, yy - 90); ctx.quadraticCurveTo(gx - hw * pinch, yy, gx - hw, yy + 90); ctx.lineTo(gx + hw, yy + 90); ctx.quadraticCurveTo(gx + hw * pinch, yy, gx + hw, yy - 90); ctx.closePath(); };
    body(); fillStroke(ctx, '#8a5a34', 7);
    ctx.save(); body(); ctx.clip(); ctx.fillStyle = '#f4f0e6'; ctx.fillRect(gx - 12, yy - 100, 24, 200); ctx.fillStyle = '#d9b04a'; for (let k = 0; k < 4; k++) { circle(ctx, gx - 30, yy - 60 + k * 40, 6); ctx.fill(); circle(ctx, gx + 30, yy - 60 + k * 40, 6); ctx.fill(); } ctx.restore();
    body(); fillStroke(ctx, null, 7);
    for (const sd of [-1, 1]) for (const dy of [-40, 0, 40]) line(ctx, gx + sd * (hw * pinch + 40), yy + dy, gx + sd * (hw * pinch + 90), yy + dy, 8, '#fffaf0');
    ctx.restore();
  }
  if (out > 0) {
    const land = ramp(t, wt(13, 6) + .25, .3);
    drawStick(ctx, C(JACK, { x: gx + 40, y: lerp(760, 995, easeIn(clamp(out * 1.4))), s: 470, squash: land > 0 && land < 1 ? 1 - .15 * Math.sin(land * Math.PI) : 1,
      arms: { L: [2.2, .3], R: [2.2, .3] }, legs: { L: [.4, -.6], R: [.3, -.5] }, face: { eyes: 'wide', look: [.3, .4], mouth: 'grin' }, alpha: out }));
    if (land > 0 && land < 1) { puff(ctx, gx - 120, 985, 60, t, '#efe3cf', 3, 1 - land); puff(ctx, gx + 200, 985, 60, t, '#efe3cf', 4, 1 - land); }
  }
  lodgeFG(ctx, cam, { seed: 13 });
} });

// S14 (L14): the street at evening: Jack in a pink gown walks from the gatehouse to a coach; on "coach" he climbs in and it rolls
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const d = S[14] - S[13], dr = drift(t, 2), cam = zoomAt(560, 760, 1.05 + lt * .03, dr[0] + lt * 15, dr[1]);
  streetBG(ctx, cam, t, { eve: .7, gateX: 330, window: false });
  applyCam(ctx, cam, 1);
  const tc = wt(14, 8), roll = Math.max(0, t - tc - .5), cx = 860 + roll * roll * 60;
  horse(ctx, cx + 330, 1020, .85, t, roll > 0 ? 1 : 0);
  line(ctx, cx + 160, 900, cx + 260, 910, 7, '#3b2a1c');
  coach(ctx, cx, 1020, .95, t, -roll * roll * 2);
  const wk = clamp((t - S[13]) / Math.max(.1, tc - S[13])), jx = lerp(380, cx - 40, wk);
  if (t < tc + .4) drawStick(ctx, C(JACK_GOWN, { x: jx, y: 1020, s: 400, legs: wk < 1 ? walkLegs(t, 9, .3) : undefined, arms: wk < 1 ? walkArms(t, 9, .3) : { L: [.3, -.1], R: [1.6, -.4] },
    face: { eyes: 'normal', look: [.8, 0], mouth: 'smirk' }, alpha: 1 - ramp(t, tc + .1, .3) }));
  streetFG(ctx, cam, { seed: 14 });
  label(ctx, 'in disguise', 108, 300, ramp(t, wt(14, 4), .25));
} });

// S15 (L15): Jack strolls through a bright street in his own coat; ten suns pop up one by one above him
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), camX = lt * 120, cam = zoomAt(540 + camX, 760, 1.05, dr[0], dr[1]);
  streetBG(ctx, cam, t, { gateX: -900, window: false });
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(JACK, { x: 360 + camX + lt * 40, y: 1020, s: 420, legs: walkLegs(t, 8, .4), arms: walkArms(t, 8, .35), face: { eyes: 'happy', mouth: 'smile' } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const t0 = wt(15, 1), t1 = wt(15, 6) + .3;
  for (let i = 0; i < 10; i++) { const a = ramp(t, lerp(t0, t1, i / 9), .2); if (a <= 0) continue; const x = 150 + (i % 5) * 195, y = 300 + Math.floor(i / 5) * 150; ctx.save(); ctx.globalAlpha = a; circle(ctx, x, y, 44 * (.8 + .2 * backOut(a))); fillStroke(ctx, '#ffe14d', 6); for (let k = 0; k < 8; k++) { const b = k * TAU / 8; line(ctx, x + Math.cos(b) * 56, y + Math.sin(b) * 56, x + Math.cos(b) * 72, y + Math.sin(b) * 72, 6, '#f2b52a'); } ctx.restore(); }
  streetFG(ctx, cam, { seed: 15 });
} });

// S16 (L16): a green common and an old stable; Jack in a blue butcher's frock and white apron; the keeper and a faceless
// keeper close in and the keeper's hand lands on his shoulder on "caught"
SHOTS.push({ start: S[15], end: S[16], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 780, 1.05 + lt * .04, dr[0], dr[1]);
  commonBG(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const c = ramp(t, wt(16, 2), .5);
  drawStick(ctx, C(JACK_BUTCHER, { x: 560, y: 1000, s: 420, arms: c > .5 ? POSE.handsUp.arms : { L: [.3, -.2], R: [.3, -.2] }, face: { eyes: c > .5 ? 'wide' : 'normal', look: [-.6, 0], mouth: c > .5 ? 'o' : 'smile', browUp: c } }));
  drawStick(ctx, C(KEEPER, { x: lerp(120, 330, c), y: 1000, s: 440, prop: keyProp, legs: c < 1 ? walkLegs(t, 9, .4) : undefined, arms: { L: [.35, -.2], R: c > .6 ? { ik: [.48, -.6] } : [.4, -.3] }, face: { eyes: 'normal', look: [.6, 0], mouth: 'smirk', browAng: .2 } }));
  silhouette(ctx, lerp(1100, 820, c), 1000, 430, { flip: -1, legs: c < 1 ? walkLegs(t + .4, 9, .4) : undefined, arms: { L: [.4, -.2], R: [1.2, -.4] }, col: '#2f3e56' });
  label(ctx, 'Finchley Common', 108, 300, ramp(t, wt(16, 6), .25));
  label(ctx, 'butcher', 640, 1440, ramp(t, wt(16, 13), .25));
} });

// S17 (L17): back in the hold: chains from his ankles to an iron ring in the floor; the padlock snaps on "fixed"
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 820, 1.15 + lt * .05, dr[0], dr[1]);
  holdBG(ctx, cam, t, { winX: 760, winY: 160, lanX: 160, lanY: 340, fl: 1040 });
  applyCam(ctx, cam, 1);
  spikeDoor(ctx, 860, 420, { w: 300, n: 6, oh: 130, fl: 1040, missing: 2 });
  drawStick(ctx, C(JACK, { x: 400, y: 1000, s: 470, legs: { L: [.25, -.05], R: [.25, -.05] }, arms: { L: [.2, -.05], R: [.2, -.05] }, headTilt: .1, face: { eyes: 'half', look: [0, .5], mouth: 'frown', browAng: -.2 } }));
  const fx = ramp(t, wt(17, 5), .25);
  circle(ctx, 400, 1310, 40); ctx.lineWidth = 12; ctx.strokeStyle = '#5b6168'; ctx.stroke();
  chain(ctx, 370, 1000, 390, 1280, 20 * (1 - fx)); chain(ctx, 440, 1000, 410, 1280, 20 * (1 - fx));
  ctx.save(); ctx.translate(400, 1360); rrect(ctx, -40, -10, 80, 70, 10); fillStroke(ctx, '#c9a84e', 6); ctx.beginPath(); ctx.arc(0, -10, 26, Math.PI, 0); ctx.lineWidth = 10; ctx.strokeStyle = '#5b6168'; ctx.translate(0, -lerp(30, 0, fx)); ctx.stroke(); ctx.restore();
  if (fx > 0 && fx < 1) burst(ctx, 400, 1360, 90 * fx, 9, '#ffd23a', 6);
  holdFG(ctx, cam, { seed: 17 });
} });

// S18 (L18): flashback, warm tint: that evening in the lodge; Jack in the gown slips along the left wall, and the camera
// pans right to the far end, where three keepers sit at the table
SHOTS.push({ start: S[17], end: S[18], tr: 'whip', draw(ctx, lt, t) {
  const d = S[18] - S[17], e = ease(clamp((t - wt(18, 4)) / (wt(18, 8) - wt(18, 4)))), dr = drift(t, 2), cam = { x: lerp(560, 1430, e) + dr[0], y: 780 + dr[1], z: lerp(1.2, 1.08, e) };
  lodgeBG(ctx, cam, t, { fireX: 1700, keysX: 600 });
  applyCam(ctx, cam, 1);
  spikeDoor(ctx, 240, 380, { w: 300, n: 6, oh: 140, fl: 1040, missing: 2, inside: (ctx, x, y, w, h) => { ctx.fillStyle = '#7a6a5a'; ctx.fillRect(x, y, w, h); } });
  const sl = clamp((t - wt(18, 1)) / 1.4);
  drawStick(ctx, C(JACK_GOWN, { x: lerp(420, 700, sl), y: 1040, s: 400, legs: sl > 0 && sl < 1 ? walkLegs(t, 10, .25) : undefined, lean: .12, arms: { L: [.6, -1.2], R: [.3, -.1] }, face: { eyes: 'normal', look: [.9, 0], mouth: 'flat', browUp: .5 } }));
  lodgeTable(ctx, 1480, 860, 520); tankard(ctx, 1400, 860); tankard(ctx, 1560, 860);
  silhouette(ctx, 1280, 1040, 380, { arms: { L: [.4, -.3], R: [1.2, -1.4] }, col: '#2f3e56' });
  silhouette(ctx, 1700, 1040, 380, { flip: -1, arms: { L: [1.1, -1.3], R: [.4, -.2] }, col: '#2f3e56' });
  drawStick(ctx, C(KEEPER, { x: 1490, y: 1040, s: 420, prop: keyProp, arms: { L: [.35, -.25], R: [1.6, -1.2] }, face: { eyes: 'normal', look: [-.2, 0], mouth: 'grin' } }));
  const n3 = ramp(t, wt(18, 8), .3);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  lodgeFG(ctx, cam, { seed: 18 });
  label(ctx, 'that same moment', 108, 300, ramp(t, S[17] + .1, .25));
  if (n3 > 0) label(ctx, '3 keepers', 640, 1440, n3);
  flashTint(ctx, 1);
} });

// S19 (L19): close on the three keepers talking: bubbles show a figure running from barred bars (his last escape) and a
// padlock (how to stop the next one); behind them, through the open doorway, the gown slips out and the door swings
SHOTS.push({ start: S[18], end: S[19], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 700, 1.15 + lt * .05, dr[0], dr[1]);
  lodgeBG(ctx, cam, t, { fireX: -400, keysX: 760 });
  applyCam(ctx, cam, 1);
  // a doorway to the street at the back, evening sky through it
  rrect(ctx, 140, 430, 230, 520, [110, 110, 0, 0]); ctx.fillStyle = '#f6a86a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  const go = ramp(t, wt(19, 7), 1.0);
  ctx.save(); rrect(ctx, 140, 430, 230, 520, [110, 110, 0, 0]); ctx.clip();
  if (go < 1) drawStick(ctx, C(JACK_GOWN, { x: lerp(200, 420, go), y: 940, s: 300, legs: walkLegs(t, 10, .25), arms: { L: [.6, -1.2], R: [.3, -.1] }, face: { eyes: 'normal', look: [.9, 0], mouth: 'smirk' } }));
  ctx.restore();
  const sw = ramp(t, wt(19, 9), .4); ctx.save(); ctx.translate(370, 430); ctx.scale(lerp(.15, .9, sw), 1); rrect(ctx, -230, 0, 230, 520, [110, 110, 0, 0]); fillStroke(ctx, '#7a4e2b', 7); ctx.restore();
  lodgeTable(ctx, 640, 900, 620); tankard(ctx, 520, 900); tankard(ctx, 740, 900); tankard(ctx, 820, 900, .9);
  silhouette(ctx, 420, 1080, 420, { arms: { L: [.4, -.3], R: [1.3, -1.6] }, col: '#2f3e56' });
  silhouette(ctx, 900, 1080, 420, { flip: -1, arms: { L: [1.2, -1.5], R: [.4, -.2] }, col: '#2f3e56' });
  drawStick(ctx, C(KEEPER, { x: 660, y: 1080, s: 460, prop: keyProp, arms: { L: [.35, -.25], R: [2.0, -.9] }, face: { eyes: 'normal', look: [.3, -.2], mouth: 'grin', browAng: .2 } }));
  bubble(ctx, 560, 330, 100, ramp(t, wt(19, 4), .3), ctx => {
    for (let k = 0; k < 3; k++) line(ctx, -70 + k * 30, -60, -70 + k * 30, 50, 8, '#5b6168');
    drawStick(ctx, { x: 40, y: 55, s: 120, sil: '#8a5a34', hat: 'none', legs: { L: [.9, -.6], R: [-.6, -.4] }, arms: { L: [1.6, -.4], R: [-1, -.5] }, shadow: false });
  });
  bubble(ctx, 860, 290, 90, ramp(t, wt(19, 10), .3), ctx => {
    rrect(ctx, -40, -10, 80, 64, 10); fillStroke(ctx, '#c9a84e', 6); ctx.beginPath(); ctx.arc(0, -10, 26, Math.PI, 0); ctx.lineWidth = 10; ctx.strokeStyle = '#5b6168'; ctx.stroke();
  });
  flashTint(ctx, 1);
  lodgeFG(ctx, cam, { seed: 19 });
} });

// ---------- sound ----------
sfx('tiny_tick', wt(1, 6), .25);            // the saw starts
sfx('crack_tick_dry', wt(4, 12), .25);      // the spikes light up
sfx('paper_flap', wt(6, 11), .3);           // the tool roll opens
sfx('paper_fold_soft', wt(8, 6), .35);      // the warrant unrolls
sfx('pen_scratch_soft', wt(9, 4), .3);      // the red circle round FRIDAY
sfx('crack_tick_dry', wt(11, 5), .4);       // the spike snaps off
sfx('squish_soft', wt(13, 1), .35);         // the squeeze
sfx('soft_thud', wt(13, 6) + .55, .3);      // he lands in the lodge
sfx('soft_thud', wt(16, 2), .3);            // caught
sfx('stamp_thump', wt(17, 5), .35);         // the padlock
sfx('soft_thud', wt(19, 9) + .3, .25);      // the door swings shut
bed('near_silent_room_air', S[0], S[1], .12);
bed('near_silent_room_air', S[2], S[13], .12);
bed('wind_soft', S[15], S[16], .12);
tension(S[7], S[13]);                       // L08-L13: the warrant, the visitors, the spike, the squeeze
