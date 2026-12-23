// ---------- The Rabbits That Charged Napoleon: 20 shots ----------
// Cuts on the first word of a line (same frame as the caption change); one cut inside L01 on "according".
// Actions on words with wt(line, word). Faces and key props stay above the caption band (y 1060-1240).
// Cast with faces: Napoleon, Berthier, the general who wrote the memoir (3). Coachmen are silhouettes; the buyer is a hand.
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const SHOTS = [];
const A1 = cutAt(wt(1, 6));
const S = [0, A1, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(L), END];

// ---------- cast ----------
// Berthier: a marshal's hat worn front to back, with a white plume edge; royal-blue coat, gold front, red sash
HATS.marshal = (ctx, hx, hy, hr, lw) => {
  const base = hy - hr * .6;
  const hat = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.15, base + .02); ctx.quadraticCurveTo(hx - hr * .9, hy - hr * 2.05, hx + hr * .1, hy - hr * 2.0); ctx.quadraticCurveTo(hx + hr * 1.0, hy - hr * 1.95, hx + hr * 1.2, base + .02); ctx.quadraticCurveTo(hx, base - .03, hx - hr * 1.15, base + .02); ctx.closePath(); };
  hat(); fillStroke(ctx, '#1c1a20', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.0, base - .005); ctx.quadraticCurveTo(hx - hr * .8, hy - hr * 1.88, hx + hr * .1, hy - hr * 1.86); ctx.quadraticCurveTo(hx + hr * .9, hy - hr * 1.82, hx + hr * 1.05, base - .005);
  ctx.lineWidth = .03; ctx.strokeStyle = '#ffffff'; ctx.stroke();                      // white plume edge
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.0, base - .005); ctx.quadraticCurveTo(hx - hr * .8, hy - hr * 1.88, hx + hr * .1, hy - hr * 1.86); ctx.quadraticCurveTo(hx + hr * .9, hy - hr * 1.82, hx + hr * 1.05, base - .005);
  ctx.lineWidth = .008; ctx.strokeStyle = INK; ctx.stroke();
};
function marshalTorso(ctx, { tw, tTop }) {
  ctx.fillStyle = '#e2b94a'; ctx.fillRect(-.045, tTop, .09, .28);                          // gold-embroidered front
  ctx.fillStyle = '#c8322c'; ctx.save(); ctx.translate(0, tTop + .16); ctx.rotate(-.55); ctx.fillRect(-.2, -.022, .4, .044); ctx.restore();  // red sash
  ctx.fillStyle = '#f4f1ea'; ctx.fillRect(-tw, -.315, tw * 2, .05);
}
const NAP = NAPOLEON;
const BERTHIER = { cols: ['#3557b8', '#3557b8'], belt: false, hat: 'marshal', outfit: marshalTorso, outfitTop: epaulettes };
// the general who wrote the memoir: dark green coat, black shako
HATS.shako = (ctx, hx, hy, hr, lw) => {
  const b = hy - hr * .55, t = hy - hr * 1.75;
  ctx.beginPath(); ctx.moveTo(hx - hr * .8, b); ctx.lineTo(hx - hr * .7, t); ctx.lineTo(hx + hr * .7, t); ctx.lineTo(hx + hr * .8, b); ctx.closePath(); fillStroke(ctx, '#232026', lw);
  ctx.fillStyle = '#e2b94a'; ctx.fillRect(hx - hr * .78, b - hr * .16, hr * 1.56, hr * .1);
  ctx.beginPath(); ctx.ellipse(hx - hr * .2, t - hr * .3, hr * .12, hr * .32, 0, 0, TAU); fillStroke(ctx, '#c8322c', lw * .8);   // small red pompom
};
function generalTorso(ctx, { tw, tTop }) {
  ctx.fillStyle = '#e2b94a'; for (let i = 0; i < 4; i++) { circle(ctx, 0, tTop + .06 + i * .06, .01); ctx.fill(); }
  ctx.fillStyle = '#c8322c'; ctx.fillRect(-tw, tTop - .01, tw * 2, .035);
}
const GENERAL = { cols: ['#2f6b45', '#2f6b45'], belt: false, hat: 'shako', outfit: generalTorso };

// hunting gun held in the right hand
function gun(ctx, k, h, ang, side) {
  if (k !== 'R') return;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(side * -1.25);
  rrect(ctx, .02, -.035, .3, .016, .005); fillStroke(ctx, '#2a2a2c', .006);
  ctx.beginPath(); ctx.moveTo(.04, -.03); ctx.lineTo(-.12, -.01); ctx.lineTo(-.13, .035); ctx.lineTo(.04, -.012); ctx.closePath(); fillStroke(ctx, '#7a4e2b', .008);
  ctx.restore();
}
// quill held in the right hand
function quill(ctx, k, h, ang, side) {
  if (k !== 'R') return;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(-.5);
  ctx.beginPath(); ctx.moveTo(0, .01); ctx.quadraticCurveTo(.05, -.12, .02, -.2); ctx.quadraticCurveTo(-.03, -.1, 0, .01); fillStroke(ctx, '#fbf6e9', .006);
  ctx.restore();
}

// ---------- rabbits ----------
const BUN = ['#f6f2ea', '#c9a27a', '#e7e1d6', '#a98a6c', '#f6f2ea', '#d8c3a5'];
// side-view rabbit; (x, y) = ground point; s = body size in px; dir 1 = facing right; hop 0..1 height; o: { ear, look, sit }
function rabbit(ctx, x, y, s, dir = 1, hop = 0, col = BUN[0], o = {}) {
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 0, 0, s * .55 * (1 - hop * .3), s * .1); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  ctx.translate(0, -hop * s * .6); ctx.scale(dir, 1);
  const lw = Math.max(3, s * .07), st = o.sit ? 1 : 0;
  ctx.rotate(-hop * .25 - st * .35);
  ellipse(ctx, -s * .45, -s * .42, s * .16, s * .16); fillStroke(ctx, '#ffffff', lw);                       // tail
  ellipse(ctx, -s * .05, -s * .38, s * .5, s * .34); fillStroke(ctx, col, lw);                                // body
  ellipse(ctx, -s * .02, -s * .06, s * .2, s * .07); fillStroke(ctx, col, lw * .8);                           // hind foot
  const hx = s * .38, hy = -s * .62;
  const ear = o.ear ?? .25;
  for (const [ex, ea] of [[-.06, -.25 - ear], [.06, -.05 - ear * .6]]) { ctx.save(); ctx.translate(hx + ex * s, hy - s * .1); ctx.rotate(ea); ellipse(ctx, 0, -s * .3, s * .09, s * .3); fillStroke(ctx, col, lw); ellipse(ctx, 0, -s * .3, s * .04, s * .2); ctx.fillStyle = '#f2a7b3'; ctx.fill(); ctx.restore(); }
  circle(ctx, hx, hy, s * .25); fillStroke(ctx, col, lw);                                                      // head
  circle(ctx, hx + s * .1, hy - s * .04, s * .055); ctx.fillStyle = INK; ctx.fill();                          // eye
  circle(ctx, hx + s * .085, hy - s * .06, s * .018); ctx.fillStyle = '#fff'; ctx.fill();
  circle(ctx, hx + s * .24, hy + s * .03, s * .04); ctx.fillStyle = '#e8707a'; ctx.fill();                    // nose
  ctx.restore();
}
// a crowd of rabbits hopping from x0 toward x1 (fraction p 0..1), spread over a band of ground y0..y1
function herd(ctx, n, seed, x0, x1, p, y0, y1, t, s = 60, o = {}) {
  const R = rng(seed), list = [];
  for (let i = 0; i < n; i++) {
    const lag = R() * .35, sp = R() * 260, y = lerp(y0, y1, R()), ph = R() * TAU, col = BUN[i % BUN.length], ss = s * (.8 + R() * .4) * (o.persp ? lerp(.75, 1.25, (y - y0) / Math.max(1, y1 - y0)) : 1);
    const q = clamp((p - lag) / (1 - lag)), x = lerp(x0 - sp * Math.sign(x1 - x0), x1 + (R() - .5) * (o.spread || 120), q);
    list.push({ x, y, ss, col, hop: o.still ? 0 : Math.abs(Math.sin(t * (o.speed || 9) + ph)), dir: o.dir || Math.sign(x1 - x0) || 1 });
  }
  list.sort((a, b) => a.y - b.y).forEach(r => rabbit(ctx, r.x, r.y, r.ss, r.dir, r.hop, r.col, o));
}
// top-view rabbit (for the overhead shot)
function rabbitTop(ctx, x, y, s, ang, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ellipse(ctx, 3, 4, s * .6, s * .38); ctx.fillStyle = 'rgba(40,40,30,.2)'; ctx.fill();
  for (const sy of [-1, 1]) { ellipse(ctx, s * .42, sy * s * .14, s * .3, s * .08, sy * .3); fillStroke(ctx, col, 3); }
  ellipse(ctx, 0, 0, s * .55, s * .34); fillStroke(ctx, col, 3.5);
  circle(ctx, s * .35, 0, s * .2); fillStroke(ctx, col, 3.5);
  circle(ctx, -s * .55, 0, s * .12); fillStroke(ctx, '#fff', 3);
  ctx.restore();
}

// ---------- props ----------
function cabbage(ctx, x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#7cc35a', r * .09);
  for (const [dx, rot] of [[-r * .45, -.5], [r * .45, .5], [0, 0]]) { ctx.beginPath(); ctx.ellipse(dx, r * .1, r * .42, r * .8, rot, 0, TAU); ctx.lineWidth = r * .06; ctx.strokeStyle = '#3f8a3a'; ctx.stroke(); }
  ellipse(ctx, -r * .35, -r * .4, r * .25, r * .12, -.5); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  ctx.restore();
}
function crate(ctx, x, y, w, h, open = 0) {
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 0, 4, w * .6, 12); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  rrect(ctx, -w / 2, -h, w, h, 8); fillStroke(ctx, '#c08a4e', 6);
  for (let i = 1; i < 3; i++) line(ctx, -w / 2 + 6, -h + i * h / 3, w / 2 - 6, -h + i * h / 3, 4, '#8a5a2c');
  for (let i = 0; i < 4; i++) { circle(ctx, -w * .3 + i * w * .2, -h * .5, 7); ctx.fillStyle = '#5a3a1c'; ctx.fill(); }   // air holes
  ctx.save(); ctx.translate(-w / 2, -h); ctx.rotate(-open * 1.9); rrect(ctx, 0, -14, w, 16, 5); fillStroke(ctx, '#d39a5a', 6); ctx.restore();   // lid
  ctx.restore();
}
function hutch(ctx, x, y, w, h, o = {}) {
  ctx.save(); ctx.translate(x, y);
  for (const lx of [-w * .4, w * .4]) { rrect(ctx, lx - 8, -40, 16, 44, 4); fillStroke(ctx, '#7b5132', 5); }
  ellipse(ctx, 0, 6, w * .6, 14); ctx.fillStyle = 'rgba(40,20,30,.18)'; ctx.fill();
  path(ctx, [[-w / 2 - 20, -40 - h], [0, -40 - h - 60], [w / 2 + 20, -40 - h]]); fillStroke(ctx, '#b8433a', 6);    // roof
  rrect(ctx, -w / 2, -40 - h, w, h, 6); fillStroke(ctx, '#d9a066', 6);
  rrect(ctx, -w / 2 + 16, -40 - h + 16, w * .62, h - 32, 4); ctx.fillStyle = '#5a3a24'; ctx.fill();                // inside
  if (o.inside) { ctx.save(); rrect(ctx, -w / 2 + 16, -40 - h + 16, w * .62, h - 32, 4); ctx.clip(); o.inside(ctx, -w / 2 + 16 + w * .31, -40 - 16); ctx.restore(); }
  ctx.save(); rrect(ctx, -w / 2 + 16, -40 - h + 16, w * .62, h - 32, 4); ctx.clip(); ctx.strokeStyle = 'rgba(220,225,230,.85)'; ctx.lineWidth = 3;   // wire mesh
  for (let gx = -w / 2; gx < w / 2; gx += 22) { ctx.beginPath(); ctx.moveTo(gx, -40 - h); ctx.lineTo(gx, -40); ctx.stroke(); }
  for (let gy = -40 - h; gy < -40; gy += 22) { ctx.beginPath(); ctx.moveTo(-w / 2, gy); ctx.lineTo(w / 2, gy); ctx.stroke(); } ctx.restore();
  rrect(ctx, -w / 2 + 16, -40 - h + 16, w * .62, h - 32, 4); fillStroke(ctx, null, 5);
  rrect(ctx, w * .2, -40 - h + 16, w * .22, h - 32, 4); fillStroke(ctx, '#c08a4e', 5);                               // solid door
  ctx.restore();
}
function bowl(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-40, -22); ctx.lineTo(40, -22); ctx.lineTo(30, 0); ctx.lineTo(-30, 0); ctx.closePath(); fillStroke(ctx, '#d65a45', 5);
  ellipse(ctx, 0, -22, 40, 8); fillStroke(ctx, '#7a2e24', 4);
  ctx.restore();
}
function coachman(ctx, x, y, s, t, crack = 0, flip = 1) {   // silhouette coachman with a top hat and a long whip
  const sil = '#3b2f45', legs = walkLegs(t, 14, .7), arms = { L: walkArms(t, 14).L, R: [lerp(1.2, 2.7, crack), -.2] };
  drawStick(ctx, { x, y, s, flip, sil, legs, arms, lean: .12 * flip });
  const hx = x + Math.sin(.12 * flip) * .765 * s, hy = y - .765 * s;
  ctx.fillStyle = sil; rrect(ctx, hx - .11 * s, hy - .4 * s, .22 * s, .24 * s, 6); ctx.fill(); rrect(ctx, hx - .2 * s, hy - .19 * s, .4 * s, .045 * s, 6); ctx.fill();
  // whip from the raised hand: a curve that snaps forward on crack
  const sh = [x + flip * .1 * s, y - .535 * s], a1 = arms.R[0], hand = [sh[0] + flip * Math.sin(a1) * .27 * s, sh[1] + Math.cos(a1) * .27 * s];
  ctx.beginPath(); ctx.moveTo(hand[0], hand[1]); ctx.quadraticCurveTo(hand[0] + flip * .5 * s, hand[1] - .5 * s * (1 - crack), hand[0] + flip * (.6 + .6 * crack) * s, hand[1] + .1 * s - .2 * s * crack);
  ctx.lineWidth = 5; ctx.strokeStyle = sil; ctx.stroke();
}
function coach(ctx, x, y, s, t, wheel = 0) {   // side view, facing right; (x, y) = ground under the middle
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 4, 260, 14); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
  rrect(ctx, -250, -150, 70, 18, 6); fillStroke(ctx, '#5a3a24', 6);                                        // rear platform (rumble)
  rrect(ctx, -190, -300, 330, 190, [40, 40, 20, 20]); fillStroke(ctx, '#2e4fa0', 7);                         // body
  rrect(ctx, -150, -275, 110, 85, 14); fillStroke(ctx, '#cfeaf7', 6); rrect(ctx, -10, -275, 110, 85, 14); fillStroke(ctx, '#cfeaf7', 6);   // windows
  ctx.fillStyle = '#e2b94a'; ctx.fillRect(-190, -150, 330, 10);
  rrect(ctx, 140, -190, 90, 20, 6); fillStroke(ctx, '#5a3a24', 6);                                          // driver's bench
  line(ctx, 230, -150, 330, -120, 8, '#5a3a24');                                                            // shaft toward the (off-screen) horses
  for (const [wx, r] of [[-150, 70], [110, 60]]) {
    circle(ctx, wx, -r, r); fillStroke(ctx, '#e0392f', 7); circle(ctx, wx, -r, r * .2); fillStroke(ctx, '#2a2a2c', 5);
    for (let k = 0; k < 6; k++) { const a = wheel + k * Math.PI / 3; line(ctx, wx, -r, wx + Math.cos(a) * r * .9, -r + Math.sin(a) * r * .9, 5, '#2a2a2c'); }
  }
  ctx.restore();
}
function table(ctx, x, y, s) {   // breakfast table with a white cloth
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 6, 260, 16); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  for (const lx of [-200, 200]) { rrect(ctx, lx - 10, -150, 20, 150, 5); fillStroke(ctx, '#7b5132', 5); }
  ctx.beginPath(); ctx.moveTo(-250, -160); ctx.lineTo(250, -160); ctx.lineTo(240, -80); ctx.quadraticCurveTo(0, -60, -240, -80); ctx.closePath(); fillStroke(ctx, '#fbf8f0', 6);
  ellipse(ctx, -140, -168, 50, 14); fillStroke(ctx, '#ffffff', 4); ellipse(ctx, -140, -176, 34, 12); fillStroke(ctx, '#d9903e', 4);   // bread
  ellipse(ctx, 20, -168, 50, 14); fillStroke(ctx, '#ffffff', 4); circle(ctx, 20, -184, 16); fillStroke(ctx, '#e0392f', 4); circle(ctx, 44, -180, 13); fillStroke(ctx, '#f2b52a', 4);   // fruit
  rrect(ctx, 130, -250, 50, 90, 14); fillStroke(ctx, '#b9d9ee', 5); rrect(ctx, 145, -270, 20, 24, 5); fillStroke(ctx, '#b9d9ee', 4);   // jug
  ctx.restore();
}
function book(ctx, x, y, s, open = 1) {   // open memoir book with handwriting lines
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 14, 230, 18); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  rrect(ctx, -220, -20, 440, 34, 8); fillStroke(ctx, '#7a2e24', 6);
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(sx * 100, -40 * open, sx * 205, -16); ctx.lineTo(sx * 205, -160); ctx.quadraticCurveTo(sx * 100, -184, 0, -150); ctx.closePath(); fillStroke(ctx, '#fbf6e9', 6); }
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) line(ctx, sx * 30, -128 + i * 22, sx * (175 - (i % 2) * 30), -132 + i * 22, 4, 'rgba(60,50,70,.45)');
  ctx.restore();
}
function thought(ctx, x, y, w, h, a, draw) {   // thought bubble with three trailing dots toward (x, y + h/2 + ...)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const k = .8 + .2 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k);
  for (const [dx, dy, r] of [[-w * .3, h * .62, 14], [-w * .38, h * .78, 9]]) { circle(ctx, dx, dy, r); fillStroke(ctx, '#fff', 5); }
  ctx.beginPath(); for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU, bx = Math.cos(ang) * w * .5, by = Math.sin(ang) * h * .5; ctx.moveTo(bx + h * .2, by); ctx.arc(bx, by, h * .2, 0, TAU); }
  ellipse(ctx, 0, 0, w * .5, h * .5); fillStroke(ctx, '#fff', 0);
  ctx.beginPath(); for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU, bx = Math.cos(ang) * w * .5, by = Math.sin(ang) * h * .5; ctx.moveTo(bx + h * .2, by); ctx.arc(bx, by, h * .2, 0, TAU); } ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); for (let i = 0; i < 9; i++) { const ang = i / 9 * TAU, bx = Math.cos(ang) * w * .5, by = Math.sin(ang) * h * .5; ctx.moveTo(bx + h * .2, by); ctx.arc(bx, by, h * .2, 0, TAU); } ctx.fillStyle = '#fff'; ctx.fill();
  ellipse(ctx, 0, 0, w * .5, h * .5); ctx.fill();
  if (draw) draw(ctx);
  ctx.restore();
}
function dashArrow(ctx, x0, y0, x1, y1, p, col = '#ffffff') {
  if (p <= 0) return; const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
  ctx.save(); ctx.setLineDash([22, 16]); line(ctx, x0, y0, x, y, 12, col); ctx.setLineDash([]);
  const a = Math.atan2(y1 - y0, x1 - x0); path(ctx, [[x + Math.cos(a) * 26, y + Math.sin(a) * 26], [x + Math.cos(a + 2.3) * 22, y + Math.sin(a + 2.3) * 22], [x + Math.cos(a - 2.3) * 22, y + Math.sin(a - 2.3) * 22]]); fillStroke(ctx, col, 5);
  ctx.restore();
}

// ---------- worlds ----------
// a sunny park: sky, sun, clouds, distant city domes (optional), tree line, lawn with mow stripes, hedges, foreground
function park(ctx, cam, t, o = {}) {
  const hz = o.hz || 700;
  if (!cam.lowered) { cam.y -= (o.low ?? 0) / cam.z; cam.lowered = true; }
  applyCam(ctx, cam, .15); drawSky(ctx, o.skyTop || '#3ea6ee', o.skyBot || '#d5f0fb', -600, hz + 80);
  applyCam(ctx, cam, .18); drawSun(ctx, o.sunX || 860, o.sunY || 260, 66, t, o.sunPow || .85);
  applyCam(ctx, cam, .25); drawCloud(ctx, 170 + t * 6, 240, 90, 3, .95); drawCloud(ctx, 720 + t * 4, 380, 64, 5, .95); drawCloud(ctx, 1100 + t * 5, 170, 72, 8, .9);
  applyCam(ctx, cam, .45);
  if (o.city) {   // generic rooftops and domes of a far city, hazy blue
    ctx.fillStyle = '#9fb9d6'; ctx.strokeStyle = 'rgba(34,28,34,.35)'; ctx.lineWidth = 4;
    for (let i = -6; i < 16; i++) { const x = i * 110, h = 50 + (i * 37 % 60); ctx.beginPath(); ctx.rect(x, hz - 40 - h, 90, h + 60); ctx.fill(); ctx.stroke(); }
    for (const [x, r] of [[300, 70], [760, 54], [-80, 46]]) { ctx.beginPath(); ctx.arc(x, hz - 120, r, Math.PI, 0); ctx.rect(x - r, hz - 120, 2 * r, 90); ctx.fill(); ctx.stroke(); }
  }
  applyCam(ctx, cam, .65);
  ctx.fillStyle = '#5aa65a'; ctx.beginPath(); ctx.moveTo(-1200, hz + 6);
  for (let x = -1200; x <= 2300; x += 28) ctx.lineTo(x, hz - 40 - 22 * Math.sin(x * .019) - 12 * Math.sin(x * .053)); ctx.lineTo(2300, hz + 6); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.5)'; ctx.stroke();
  applyCam(ctx, cam, 1);
  grassPlane(ctx, -1400, hz, 2500, 2800, 70);
  for (const [x, r, sd] of (o.trees || [[60, 60, 1], [1010, 70, 2], [-200, 64, 3], [1280, 66, 4]])) treeTop(ctx, x, hz + 80, r, sd, .6);
  if (o.hedge !== false) for (let x = -1400; x < 2500; x += 90) { ellipse(ctx, x, hz + 18, 56, 30); fillStroke(ctx, '#4f9a4a', 5); }
}
function front(ctx, cam, camX = 0) {
  applyCam(ctx, cam, 1); foreground(ctx, camX, 1270, 1.4);
  ctx.setTransform(1, 0, 0, 1, 0, 0);   // flower bushes near the lens, below the caption band
  for (const [x, y, r, sd] of [[60, 1720, 120, 1], [980, 1780, 140, 2], [520, 1930, 130, 3]]) {
    const xx = ((x - camX * 1.8) % 1500 + 1500) % 1500 - 200; const Rr = rng(sd);
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = r * .45, rr = r * (.55 + Rr() * .15); ctx.moveTo(xx + Math.cos(a) * d + rr, y + Math.sin(a) * d * .7); ctx.arc(xx + Math.cos(a) * d, y + Math.sin(a) * d * .7, rr, 0, TAU); }
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#3f9a4a'; ctx.fill();
    for (let k = 0; k < 7; k++) { const fx = xx + (Rr() - .5) * r * 1.6, fy = y + (Rr() - .8) * r * .9; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU; circle(ctx, fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 10); ctx.fillStyle = k % 2 ? '#ffffff' : '#ff8fb1'; ctx.fill(); } circle(ctx, fx, fy, 8); ctx.fillStyle = '#f2b52a'; ctx.fill(); }
  }
}

// ---------- shots ----------
// S01 (L01 to "according"): a wave of rabbits bounds at Napoleon; he leans back, eyes wide
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(620, 820, 1.08 + lt * .05, dr[0], dr[1]);
  park(ctx, cam, t, { hz: 640 });
  const p = .45 + .55 * clamp(lt / (S[1] - S[0]));
  herd(ctx, 34, 11, -260, 620, p, 860, 1030, t, 66, { spread: 280, persp: true });
  herd(ctx, 16, 12, -400, 520, p, 1290, 1420, t, 90, { spread: 300 });
  const back = ramp(t, wt(1, 3), .3);
  drawStick(ctx, C(NAP, { x: 820, y: 1010, s: 520, flip: -1, lean: .12 * back, legs: { L: [.2, -.1], R: [-.15, -.05] },
    arms: { L: [lerp(.3, 2.4, back), .3], R: [lerp(.3, 2.2, back), .2] }, face: { eyes: 'wide', look: [-.7, .3], mouth: 'o', browUp: 1 } }));
  for (let i = 0; i < 4; i++) puff(ctx, -80 + i * 150 + p * 300, 1020, 50, t, '#efe3cf', 20 + i, .7 * (1 - p * .6));
  front(ctx, cam);
} });
// S02 (L01 "according to one of his own generals"): the general writes in his memoir by a sunny window
function study(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .3);
  ctx.fillStyle = '#f3dcae'; ctx.fillRect(-600, -600, 2300, 1700); // warm wall
  ctx.fillStyle = 'rgba(200,140,80,.18)'; for (let x = -600; x < 1700; x += 120) ctx.fillRect(x, -600, 60, 1700);
  rrect(ctx, 600, 160, 380, 460, 20); fillStroke(ctx, '#8fd3f5', 10);                                     // window with sky
  drawCloud(ctx, 760 + t * 8, 300, 60, 2, .95); ctx.save(); rrect(ctx, 600, 160, 380, 460, 20); ctx.clip(); ctx.fillStyle = '#7cc35a'; ctx.fillRect(600, 500, 380, 140); ctx.restore();
  line(ctx, 790, 160, 790, 620, 10); line(ctx, 600, 390, 980, 390, 10);
  rrect(ctx, 600, 160, 380, 460, 20); fillStroke(ctx, null, 10);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#b8794a'; ctx.fillRect(-600, 1000, 2300, 900);                                          // floor
  ctx.fillStyle = 'rgba(120,70,40,.25)'; for (let x = -600; x < 1700; x += 140) ctx.fillRect(x, 1000, 8, 900);
  lightShaft(ctx, 640, 200, 300, 600, 900, .18);
}
function writer(ctx, t, x, y, s, o = {}) {
  const wob = Math.sin(t * 14) * .05;
  drawStick(ctx, C(GENERAL, { x, y, s, prop: quill, arms: { L: [.7, -.9], R: { ik: [.3 + wob, -.42] } }, legs: { L: [1.3, -1.4], R: [1.25, -1.35] },
    face: { eyes: o.eyes || 'normal', look: o.look || [.6, .6], mouth: o.mouth || 'flat', browAng: o.browAng || 0 } }));
}
function desk(ctx, x, y) { rrect(ctx, x - 260, y - 20, 520, 36, 8); fillStroke(ctx, '#8a5530', 7); for (const lx of [x - 230, x + 210]) { rrect(ctx, lx, y + 10, 22, 200, 5); fillStroke(ctx, '#7b4a28', 6); } }
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 760, 1.16 - lt * .04, dr[0], dr[1]);
  study(ctx, cam, t);
  // stool
  rrect(ctx, 210, 900, 160, 26, 8); fillStroke(ctx, '#7b4a28', 6); line(ctx, 230, 920, 220, 1010, 10, '#7b4a28'); line(ctx, 350, 920, 360, 1010, 10, '#7b4a28');
  writer(ctx, t, 290, 1010, 470, { look: [.7, .7] });
  desk(ctx, 640, 820);
  book(ctx, 600, 820, .7);
  text(ctx, 'MEMOIRS', 600, 760, 34, '#7a2e24', '#fbf6e9', 0);
  front(ctx, cam);
} });
// S03 (L02): on a sunny terrace Berthier bows and holds out a hunting invitation; Napoleon takes it
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 800, 1.02 + lt * .04, dr[0], dr[1]);
  park(ctx, cam, t, { hz: 660, trees: [[80, 60, 1], [990, 66, 2]] });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#e8dcc4'; ctx.fillRect(-600, 900, 2300, 140); line(ctx, -600, 900, 1700, 900, 5, 'rgba(34,28,34,.5)');   // terrace
  for (let x = -600; x < 1700; x += 120) line(ctx, x, 900, x - 40, 1040, 3, 'rgba(120,100,80,.3)');
  const bow = kf(t, [[wt(2, 3), 0], [wt(2, 4), 1], [wt(2, 8), 1], [wt(2, 10), .3]]), give = ramp(t, wt(2, 4), .3);
  drawStick(ctx, C(BERTHIER, { x: 340, y: 1020, s: 470, lean: .35 * bow, arms: { L: [.3, -.2], R: { ik: [lerp(.2, .42, give), lerp(-.45, -.6, give)] } },
    face: { eyes: bow > .5 ? 'happy' : 'normal', look: [.6, 0], mouth: 'smile' } }));
  const hx = 340 + 470 * (lerp(.2, .42, give) * Math.cos(.35 * bow) + Math.sin(.35 * bow) * .58), hy = 1020 - 470 * (.6 * Math.cos(.35 * bow));
  ctx.save(); ctx.translate(hx + 20, hy - 10); ctx.rotate(-.1); rrect(ctx, -10, -40, 120, 80, 8); fillStroke(ctx, '#fbf6e9', 5);   // invitation card with a rabbit drawing
  rabbit(ctx, 52, 24, 34, 1, 0, '#c9a27a'); ctx.restore();
  drawStick(ctx, C(NAP, { x: 800, y: 1020, s: 470, flip: -1, arms: { L: [.3, -.1], R: [.9, -2.1] }, face: { eyes: 'normal', look: [-.6, .2], mouth: give > .5 ? 'smile' : 'flat', browOne: 1 } }));
  label(ctx, 'Marshal Berthier', 108, 330, ramp(t, wt(2, 6), .25) * (1 - clamp((t - (S[3] - .12)) / .1)));
  front(ctx, cam);
} });
// S04 (L03): wide pan over Berthier's park, the city on the horizon; on "except rabbits" an empty lawn with a dashed rabbit
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const d = S[4] - S[3], camX = lerp(-160, 220, ease(clamp(lt / d))), dr = drift(t, 2), cam = zoomAt(540 + camX, 780, 1.0 + .1 * ease(clamp((t - wt(3, 12)) / .8)), dr[0], dr[1]);
  park(ctx, cam, t, { hz: 640, city: true, trees: [[-260, 66, 1], [180, 58, 2], [1240, 70, 3], [960, 60, 4]] });
  applyCam(ctx, cam, 1);
  // fountain
  ellipse(ctx, 220, 900, 150, 40); fillStroke(ctx, '#bfc6cc', 6); ellipse(ctx, 220, 892, 120, 28); fillStroke(ctx, '#6ccbe9', 4);
  rrect(ctx, 205, 790, 30, 100, 6); fillStroke(ctx, '#bfc6cc', 5);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI + Math.sin(t * 3) * .05; line(ctx, 220, 790, 220 + Math.cos(a) * 70, 830 - Math.sin(a) * 30, 5, '#bdeaff'); }
  drawStick(ctx, C(BERTHIER, { x: 560, y: 1010, s: 420, arms: { L: [.9, -2.1], R: [lerp(.3, 1.6, ramp(t, wt(3, 8), .3)), -.2] }, face: { eyes: 'normal', look: [.8, 0], mouth: 'smile' } }));
  const e = ramp(t, wt(3, 12), .3);
  ctx.save(); ctx.globalAlpha = e; ctx.setLineDash([14, 12]); ctx.translate(880, 1010);
  ellipse(ctx, 0, -40, 70, 44); ctx.lineWidth = 7; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  circle(ctx, 60, -80, 30); ctx.stroke(); ellipse(ctx, 62, -140, 12, 34); ctx.stroke(); ctx.setLineDash([]);
  text(ctx, '?', 0, -200, 110, '#ffffff', INK, 12); ctx.restore();
  front(ctx, cam, camX);
} });
// S05 (L04): at sunrise, crates on a cart; Berthier points; on "thousand" lids fly open and rabbits pour out
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 860, 1.12 - lt * .03, dr[0], dr[1]);
  park(ctx, cam, t, { low: 40, hz: 660, skyTop: '#f39a6a', skyBot: '#ffe2a8', sunX: 200, sunY: 560, sunPow: 1.1 });
  applyCam(ctx, cam, 1);
  const op = t5 => ramp(t, t5, .25);
  const crates = [[560, 1000], [740, 990], [920, 1010], [650, 880], [830, 870]];
  crates.forEach(([x, y], i) => crate(ctx, x, y, 150, 110, op(wt(4, 4) + i * .12)));
  const p = clamp((t - wt(4, 7)) / 2.2);
  if (p > 0) herd(ctx, 26, 5, 700, -200, p, 900, 1040, t, 52, { spread: 300, persp: true });
  drawStick(ctx, C(BERTHIER, { x: 250, y: 1020, s: 470, arms: { L: [.3, -.1], R: [lerp(.4, 1.75, ramp(t, wt(4, 2), .3)), -.1] }, face: { eyes: 'normal', look: [.8, -.1], mouth: 'grin' } }));
  label(ctx, '1,000 rabbits', 108, 330, ramp(t, wt(4, 4), .25) * (1 - clamp((t - (S[5] - .12)) / .1)));
  front(ctx, cam);
} });
// S06 (L05): Napoleon walks in to a splendid breakfast; on "shooting" he raises a hunting gun
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 820, 1.0 + lt * .05, dr[0], dr[1]);
  park(ctx, cam, t, { hz: 640 });
  table(ctx, 380, 1010, .9);
  const walkEnd = wt(5, 3) + .2, walking = t < walkEnd, x = lerp(1180, 820, ease(clamp((t - S[5]) / (walkEnd - S[5]))));
  const aim = ramp(t, wt(5, 9) - .1, .3);
  drawStick(ctx, C(NAP, { x, y: 1010, s: 480, flip: -1, prop: aim > 0 ? gun : null, legs: walking ? walkLegs(t) : undefined,
    arms: walking ? walkArms(t) : { L: { ik: [lerp(.2, .38, aim), lerp(-.4, -.66, aim)] }, R: aim > 0 ? { ik: [.18, -.6] } : [.3, -.1] },
    face: { eyes: aim > .5 ? 'squint' : 'normal', look: [-.6, 0], mouth: aim > .5 ? 'smirk' : 'smile' } }));
  front(ctx, cam);
} });
// S07 (L06): low on the grass among the rabbits; on "scatter" dashed arrows show where they should run
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 900, 1.15 + lt * .05, dr[0], dr[1]);
  park(ctx, cam, t, { low: 40, hz: 600, hedge: false });
  applyCam(ctx, cam, 1);
  herd(ctx, 14, 7, 540, 540, 1, 860, 1030, t, 70, { spread: 700, still: true, persp: true, dir: 1 });
  const pa = ramp(t, wt(6, 5), .4);
  for (const [x1, y1] of [[120, 760], [960, 760], [80, 1000], [1000, 1010], [540, 700]]) dashArrow(ctx, 540, 930, x1, y1, pa);
  front(ctx, cam);
} });
// S08 (L07): the rabbits bunch into knots, all turn, and rush at Napoleon (seen past his shoulder)
SHOTS.push({ start: S[7], end: S[8], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), rush = clamp((t - wt(7, 8)) / 1.4), cam = zoomAt(540, 860, 1.02 + .08 * ease(rush), dr[0], dr[1] + 6 * Math.sin(t * 30) * rush);
  park(ctx, cam, t, { hz: 620 });
  applyCam(ctx, cam, 1);
  const g = ramp(t, wt(7, 2), .8), turn = t > wt(7, 5) + .2 ? -1 : 1;
  const R = rng(4);
  const rs = [];
  for (let i = 0; i < 30; i++) {
    const knot = i % 3, kx = [200, 520, 820][knot], ky = 900 + knot % 2 * 60;
    const x0 = 60 + R() * 960, y0 = 820 + R() * 200, x = lerp(x0, kx + (R() - .5) * 120, g), y = lerp(y0, ky + (R() - .5) * 70, g);
    const low = i % 3 === 0 && rush > 0, fx = lerp(x, 620 + (R() - .5) * 360, ease(rush)), fy = low ? lerp(1300, 1450, R()) : lerp(y, 930 + R() * 80, ease(rush));
    rs.push({ x: fx, y: fy, s: 56 * lerp(1, 1.5, ease(rush)), col: BUN[i % 6], hop: rush > 0 ? Math.abs(Math.sin(t * 11 + i)) : 0, dir: rush > 0 ? 1 : (i % 2 ? turn : -turn) });
  }
  rs.sort((a, b) => a.y - b.y).forEach(r => rabbit(ctx, r.x, r.y, r.s, r.dir, r.hop, r.col));
  drawStick(ctx, C(NAP, { x: 800, y: 1000, s: 540, flip: -1, lean: .1 * rush, arms: { L: [lerp(.3, 2.3, rush), .2], R: [lerp(.3, 2.5, rush), .2] },
    face: { eyes: rush > .1 ? 'wide' : 'normal', look: [-.8, .2], mouth: rush > .1 ? 'teeth' : 'flat', browUp: rush } }));
  front(ctx, cam);
} });
// S09 (L08): close on Berthier, furious: angled brows, steam puffs from his ears
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), sh = shake(t, 4 * ramp(t, wt(8, 2), .2), 3), cam = zoomAt(540, 640, 1.25 + lt * .06, dr[0] + sh[0], dr[1] + sh[1]);
  park(ctx, cam, t, { hz: 700 });
  applyCam(ctx, cam, 1);
  const f = ramp(t, wt(8, 2), .2);
  drawStick(ctx, C(BERTHIER, { x: 540, y: 1180, s: 760, arms: { L: [.9, -2.2], R: [.9, -2.2] }, face: { eyes: 'normal', look: [0, 0], mouth: f > .5 ? 'teeth' : 'frown', browAng: -.45 * f - .1, pupil: .35 } }));
  if (f > 0) { ctx.save(); ctx.globalAlpha = .35 * f; circle(ctx, 540, 1180 - .765 * 760, .19 * 760); ctx.fillStyle = '#ff5a4a'; ctx.fill(); ctx.restore();
    for (const sx of [-1, 1]) puff(ctx, 540 + sx * 200, 1180 - .82 * 760 - 40 * f - 20 * Math.sin(t * 6), 46 * f, t, '#ffffff', 30 + sx, f); }
} });
// S10 (L09): a page of the memoir; in its picture frame, Napoleon looks sideways at a drooping Berthier (sepia)
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.0 + lt * .04, dr[0], dr[1]);
  study(ctx, cam, t);
  desk(ctx, 540, 1000);
  applyCam(ctx, cam, 1);
  // big open page with a framed picture
  rrect(ctx, 150, 260, 780, 720, 24); fillStroke(ctx, '#fbf6e9', 10);
  for (let i = 0; i < 3; i++) line(ctx, 210, 900 + i * 0 - 60 + i * 26, 860 - i * 90, 900 - 60 + i * 26, 5, 'rgba(60,50,70,.4)');
  ctx.save(); rrect(ctx, 210, 310, 660, 500, 16); ctx.clip();
  ctx.fillStyle = '#ead9b5'; ctx.fillRect(210, 310, 660, 500); ctx.fillStyle = '#d8c49b'; ctx.fillRect(210, 640, 660, 200);
  drawCloud(ctx, 380, 400, 50, 4, .7);
  const droop = ramp(t, wt(9, 7), .4);
  drawStick(ctx, C(NAP, { x: 680, y: 760, s: 330, flip: -1, arms: { L: [.9, -2.1], R: [.9, -2.1] }, face: { eyes: 'half', look: [-.8, 0], mouth: 'smirk', browOne: -1 } }));
  drawStick(ctx, C(BERTHIER, { x: 390, y: 760, s: 330, lean: -.08 * droop, headTilt: .15 * droop, arms: { L: [.15, -.05], R: [.15, -.05] }, face: { eyes: 'normal', look: [.5, .4 * droop], mouth: droop > .5 ? 'frown' : 'flat', browAng: .35 * droop } }));
  ctx.fillStyle = 'rgba(160,110,50,.22)'; ctx.fillRect(210, 310, 660, 500);
  ctx.restore();
  rrect(ctx, 210, 310, 660, 500, 16); fillStroke(ctx, null, 8);
  // the general's hand writing at the bottom right
  const wx = 760 + Math.sin(t * 9) * 14;
  line(ctx, 1100, 1010, wx + 30, 930, 26); circle(ctx, wx + 30, 930, 20); ctx.fillStyle = INK; ctx.fill();
  ctx.save(); ctx.translate(wx + 30, 930); ctx.rotate(-.4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -90, 10, -150); ctx.quadraticCurveTo(-20, -80, 0, 0); fillStroke(ctx, '#ffffff', 5); ctx.restore();
} });
// S11 (L10): Berthier charges at the head of the coachmen (silhouettes) with long whips; whips crack
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const camX = 380 * lt, dr = drift(t, 2), cam = zoomAt(540, 860, 1.05, dr[0], dr[1]);
  park(ctx, { x: cam.x + camX * .0, y: cam.y, z: cam.z }, t, { hz: 640, trees: [[60 - camX * .5 % 1400, 60, 1], [700 - camX * .5 % 1400, 66, 2]] });
  applyCam(ctx, cam, 1);
  grassTufts(ctx, camX, 700, 900, 1, 3, 24);
  const go = t > wt(10, 10) - .1, run = go ? t : 0;
  const crackAt = [wt(10, 7), wt(10, 8) + .1, wt(10, 12)];
  const cr = i => { const u = t - crackAt[i]; return u > 0 && u < .35 ? Math.sin(u / .35 * Math.PI) : 0; };
  for (const [i, x, y, s] of [[0, 300, 930, 330], [1, 140, 980, 360], [2, 420, 990, 360]]) coachman(ctx, x + (go ? 18 * Math.sin(t * 7 + i) : 0), y, s, go ? t : t * .3, cr(i));
  drawStick(ctx, C(BERTHIER, { x: 680, y: 1030, s: 480, lean: go ? .2 : .05, legs: go ? walkLegs(t, 14, .7) : undefined,
    arms: go ? { L: walkArms(t, 14).L, R: [2.6, .1] } : { L: [.3, -.1], R: [lerp(.3, 2.6, ramp(t, wt(10, 2), .3)), .1] },
    face: { eyes: 'normal', look: [.8, 0], mouth: go ? 'teeth' : 'flat', browAng: -.3 } }));
  for (let k = 0; k < 3; k++) { const a = cr(k); if (a > .5) burst(ctx, [560, 400, 680][k] + 140, [560, 600, 640][k], 34, 9, '#ffffff', 40 + k); }
  if (go) streaks(ctx, 520, 760, .8, 160);
  front(ctx, cam, camX);
} });
// S12 (L11): the rabbits flee off to the left; Napoleon smiles, hands on hips
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(560, 820, 1.08 + lt * .04, dr[0], dr[1]);
  park(ctx, cam, t, { hz: 640 });
  applyCam(ctx, cam, 1);
  const p = clamp((t - S[11] + .2) / 1.6);
  herd(ctx, 22, 9, 600, -500, p, 880, 1030, t, 54, { spread: 300, persp: true, speed: 12 });
  const free = ramp(t, wt(11, 6), .3);
  drawStick(ctx, C(NAP, { x: 760, y: 1010, s: 500, flip: -1, arms: free > 0 ? { L: [.9 * free + .3 * (1 - free), -2.2 * free], R: [.9 * free + .3 * (1 - free), -2.2 * free] } : POSE.idle.arms,
    face: { eyes: free > .5 ? 'happy' : 'normal', look: [-.8, 0], mouth: free > .5 ? 'grin' : 'flat' } }));
  front(ctx, cam);
} });
// S13 (L12): from above: three streams of rabbits swing round and close in behind Napoleon's bicorne
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 700, 1.0 + lt * .05, dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  grassPlane(ctx, -600, -600, 1700, 2600, 80);
  for (const [x, y, r, s] of [[60, 160, 70, 1], [1020, 220, 64, 2], [80, 1300, 66, 3], [1000, 1360, 70, 4]]) treeTop(ctx, x, y, r, s, 1);
  const nx = 540, ny = 600;
  // Napoleon from above: shadow, blue shoulders, bicorne
  ellipse(ctx, nx + 16, ny + 22, 120, 76); ctx.fillStyle = 'rgba(30,40,20,.25)'; ctx.fill();
  ellipse(ctx, nx, ny, 112, 64); fillStroke(ctx, '#24346f', 7);
  for (const sx of [-1, 1]) { ellipse(ctx, nx + sx * 84, ny, 26, 40); fillStroke(ctx, '#e2b94a', 5); }
  circle(ctx, nx, ny, 52); fillStroke(ctx, HEAD, 6);
  ctx.beginPath(); ctx.ellipse(nx, ny - 4, 104, 34, 0, 0, TAU); fillStroke(ctx, '#1c1a20', 7);
  ctx.beginPath(); ctx.ellipse(nx, ny - 4, 92, 24, 0, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = '#e2b94a'; ctx.stroke();
  for (const [r, c] of [[16, '#25408f'], [10, '#f4f1ea'], [5, '#cf2f2f']]) { circle(ctx, nx + 52, ny - 16, r); fillStroke(ctx, c, 3); }
  const p = clamp((t - wt(12, 2)) / 2.4), tri = ramp(t, wt(12, 4), .3);
  const P = [[[-170, 330], [-620, 40], [-90, -230]], [[170, 330], [620, 40], [90, -230]], [[0, 380], [80, -700], [0, -250]]];
  P.forEach(([a0, c, a1], g) => {
    for (let k = 0; k < 9; k++) {
      const q = clamp(p * 1.25 - k * .03), u = 1 - q;
      const bx = u * u * a0[0] + 2 * u * q * c[0] + q * q * a1[0], by = u * u * a0[1] + 2 * u * q * c[1] + q * q * a1[1];
      const dx = 2 * u * (c[0] - a0[0]) + 2 * q * (a1[0] - c[0]), dy = 2 * u * (c[1] - a0[1]) + 2 * q * (a1[1] - c[1]);
      const off = (k - 4) * 26, ang = Math.atan2(dy, dx), x = nx + bx - Math.cos(ang) * off, y = ny + by - Math.sin(ang) * off;
      if (g === 2 && q < .2 && Math.hypot(bx, by) < 140) continue;
      rabbitTop(ctx, x, y, 38, ang, BUN[(k + g) % 6]);
    }
  });
  if (tri > 0) for (let g = 0; g < 3; g++) { ctx.save(); ctx.globalAlpha = tri * (1 - p * .7); text(ctx, String(g + 1), nx + [-420, 420, 170][g], ny + [60, 60, -340][g], 76, '#ffd23a', INK, 12); ctx.restore(); }
  label(ctx, 'Napoleon', 380, 1000 - 60, ramp(t, S[12] + .1, .25));
} });
// S14 (L13): rabbits pile up round Napoleon's legs; he staggers
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), st = ramp(t, wt(13, 8) - .2, .3), cam = zoomAt(540, 720, 1.15 + lt * .05, dr[0], dr[1]);
  park(ctx, cam, t, { hz: 600 });
  applyCam(ctx, cam, 1);
  const pile = clamp((t - wt(13, 1)) / 1.6), wob = Math.sin(t * 8) * .12 * st;
  drawStick(ctx, C(NAP, { x: 540, y: 930, s: 520, lean: wob, legs: { L: [.25 + wob, -.15], R: [-.1 + wob, -.2] }, arms: { L: [2.1 + wob, .5], R: [1.9 - wob, .6] },
    face: { eyes: st > .3 ? 'spiral' : 'wide', look: [0, .5], mouth: 'o', browUp: 1 }, t }));
  const R = rng(13);
  for (let i = 0; i < 26; i++) { const lay = Math.floor(i / 9), q = clamp(pile * 1.4 - i * .03); if (q <= 0) continue;
    const x = 540 + (R() - .5) * 360 * (1 - lay * .3), y = 940 - lay * 48 - (1 - easeOut(q)) * 30; rabbit(ctx, x + (1 - q) * (x > 540 ? 300 : -300), y, 64, x > 540 ? -1 : 1, (1 - q) * .8, BUN[i % 6]); }
  front(ctx, cam);
} });
// S15 (L14): Napoleon backs away, then hurries off; the rabbits sit in the middle of the field
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 820, 1.0 + lt * .03, dr[0], dr[1]);
  park(ctx, cam, t, { hz: 640 });
  applyCam(ctx, cam, 1);
  herd(ctx, 24, 21, 380, 380, 1, 880, 1040, t, 56, { spread: 520, still: true, persp: true, dir: 1, sit: true });
  const r = clamp((t - wt(14, 7)) / 1.8), x = lerp(780, 1250, easeIn(r));
  drawStick(ctx, C(NAP, { x, y: 1010, s: 460, flip: r > .15 ? 1 : -1, legs: r > 0 ? walkLegs(t, 12) : undefined, arms: r > 0 ? walkArms(t, 12) : POSE.idle.arms,
    face: { eyes: 'wide', look: r > .15 ? [.8, 0] : [-.8, .2], mouth: 'frown' } }));
  front(ctx, cam);
} });
// S16 (L15): the coach rolls away; rabbits hop after it; one tries to climb the rear platform and drops off
SHOTS.push({ start: S[15], end: S[16], tr: 'whip', draw(ctx, lt, t) {
  const camX = 420 * lt, dr = drift(t, 2), cam = zoomAt(560, 860, 1.0, dr[0], dr[1]);
  park(ctx, cam, t, { low: 60, hz: 640, city: true, trees: [[60, 60, 1], [990, 66, 2]] });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d9c39a'; ctx.fillRect(-600, 880, 2300, 150); line(ctx, -600, 880, 1700, 880, 5, 'rgba(34,28,34,.4)');   // road
  grassTufts(ctx, camX, 1040, 1250, 1.2, 5, 10);
  const cx = 640 + 40 * Math.sin(t * 1.3), bob = Math.sin(t * 16) * 3;
  coach(ctx, cx, 1000 + bob, .95, t, -camX / 60);
  // Napoleon's head in the rear window
  ctx.save(); rrect(ctx, cx + .95 * -150, 1000 + bob - .95 * 275, .95 * 110, .95 * 85, 14); ctx.clip();
  drawStick(ctx, C(NAP, { x: cx - .95 * 95, y: 1000 + bob - .95 * 190 + 150, s: 200, flip: -1, face: { eyes: 'wide', look: [-.8, 0], mouth: 'flat' }, shadow: false })); ctx.restore();
  rrect(ctx, cx + .95 * -150, 1000 + bob - .95 * 275, .95 * 110, .95 * 85, 14); fillStroke(ctx, null, 6);
  herd(ctx, 10, 31, -200, 300, clamp(lt / 1.2), 960, 1030, t, 50, { spread: 300, speed: 12 });
  // the climber: jumps on "climbed", grabs the platform, slides off
  const u = t - wt(15, 6), j = clamp(u / .45), off = clamp((u - .9) / .5);
  if (u > -1) {
    const px = cx - .95 * 215, py = 1000 + bob - .95 * 150;
    const x = lerp(px - 120, px, j), y = lerp(1020, py, Math.sin(j * Math.PI / 2)) + off * off * 200;
    rabbit(ctx, x - off * 60, y, 52, 1, u < 0 ? Math.abs(Math.sin(t * 12)) : 0, '#c9a27a', { ear: .6 });
  }
  front(ctx, cam, camX);
} });
// S17 (L16): the farmyard: a hand pays coins at a row of hutches; on "wild" a brown wild rabbit dashes into a burrow (crossed out)
SHOTS.push({ start: S[16], end: S[17], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 820, 1.04 + lt * .04, dr[0], dr[1]);
  park(ctx, cam, t, { low: 20, hz: 600, hedge: false, trees: [[60, 60, 1], [1000, 66, 2]] });
  applyCam(ctx, cam, 1);
  rrect(ctx, -300, 720, 1700, 26, 6); fillStroke(ctx, '#c08a4e', 5); for (let x = -300; x < 1400; x += 110) { rrect(ctx, x, 680, 22, 140, 4); fillStroke(ctx, '#a8763f', 4); }   // fence
  for (const [x, i] of [[230, 0], [540, 1], [850, 2]]) hutch(ctx, x, 1000, 260, 190, { inside: (c, ix, iy) => rabbit(c, ix - 40, iy, 60, 1, 0, BUN[i * 2 + 1]) });
  // hand with coins from the left, on "bought"
  const hb = ramp(t, wt(16, 3), .35);
  const hx = lerp(-80, 150, hb);
  line(ctx, -200, 560, hx, 520, 30); circle(ctx, hx, 520, 22); ctx.fillStyle = INK; ctx.fill();
  for (let k = 0; k < 3; k++) { circle(ctx, hx + 30 + k * 6, 500 - k * 14 - hb * 10, 18); fillStroke(ctx, '#f2c230', 4); }
  // wild rabbit inset on "wild": in a round frame at the top right, crossed out
  const wi = ramp(t, wt(16, 8), .3);
  if (wi > 0) { ctx.save(); ctx.globalAlpha = wi; const k = .8 + .2 * backOut(wi); ctx.translate(840, 400); ctx.scale(k, k);
    circle(ctx, 0, 0, 150); fillStroke(ctx, '#9bd27a', 10); ctx.save(); circle(ctx, 0, 0, 150); ctx.clip();
    ctx.fillStyle = '#7cbf55'; ctx.fillRect(-160, 40, 320, 140); ellipse(ctx, 60, 70, 46, 22); ctx.fillStyle = '#3a2a1c'; ctx.fill();
    rabbit(ctx, lerp(-90, 30, clamp((t - wt(16, 8)) / .8)), 70, 70, 1, Math.abs(Math.sin(t * 12)), '#a98a6c', { ear: .5 }); ctx.restore();
    const x2 = ramp(t, wt(16, 9), .25); if (x2 > 0) { line(ctx, -100, -100, -100 + 200 * x2, -100 + 200 * x2, 22, '#e0392f'); line(ctx, 100, -100, 100 - 200 * x2, -100 + 200 * x2, 22, '#e0392f'); }
    ctx.restore(); }
  front(ctx, cam);
} });
// S18 (L17): inside a hutch, close: an empty bowl; the rabbit looks at it, then at us
SHOTS.push({ start: S[17], end: S[18], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 880, 1.1 + lt * .06, dr[0], dr[1]);
  applyCam(ctx, cam, .4);
  ctx.fillStyle = '#e9b97a'; ctx.fillRect(-600, -600, 2300, 2400);           // warm wooden hutch wall
  for (let x = -600; x < 1700; x += 150) line(ctx, x, -600, x, 1800, 6, 'rgba(120,70,30,.35)');
  ctx.fillStyle = 'rgba(255,240,200,.45)'; ctx.beginPath(); ctx.moveTo(700, 100); ctx.lineTo(1100, 100); ctx.lineTo(1300, 1100); ctx.lineTo(600, 1100); ctx.fill();   // light from the mesh
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#f1d27a'; ctx.fillRect(-600, 1000, 2300, 900);            // straw floor
  for (let i = 0; i < 40; i++) { const R = rng(i + 3); const x = R() * 1600 - 300, y = 1000 + R() * 240; line(ctx, x, y, x + 40 - R() * 80, y + 8, 4, '#d9a84a'); }
  bowl(ctx, 700, 1010, 2.2);
  const lookUp = t > wt(17, 5);
  rabbit(ctx, 340, 1010, 190, 1, 0, '#f6f2ea', { ear: lookUp ? .05 : .5 });
  // little hunger squiggles over the rabbit
  const hs = ramp(t, wt(17, 3), .3); if (hs > 0) for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha = hs; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const x = 250 + k * 60 + Math.sin(i * 1.3 + t * 8) * 8, y = 700 - i * 8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  // front wire mesh
  ctx.save(); ctx.strokeStyle = 'rgba(230,235,240,.6)'; ctx.lineWidth = 5;
  for (let x = -600; x < 1700; x += 90) { ctx.beginPath(); ctx.moveTo(x, -600); ctx.lineTo(x, 1900); ctx.stroke(); }
  for (let y = -600; y < 1900; y += 90) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(1700, y); ctx.stroke(); } ctx.restore();
} });
// S19 (L18): rabbits watch Napoleon come; a thought bubble shows him holding cabbages; on "cabbage" it pops big
SHOTS.push({ start: S[18], end: S[19], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 860, 1.0 + lt * .05, dr[0], dr[1]);
  park(ctx, cam, t, { hz: 640 });
  applyCam(ctx, cam, 1);
  const walkIn = clamp((t - S[19]) / 1.6);
  drawStick(ctx, C(NAP, { x: lerp(1150, 850, walkIn), y: 1010, s: 420, flip: -1, legs: walkIn < 1 ? walkLegs(t) : undefined, arms: walkIn < 1 ? walkArms(t) : POSE.idle.arms, face: { eyes: 'normal', look: [-.7, 0], mouth: 'smile' } }));
  herd(ctx, 5, 41, 260, 260, 1, 960, 1030, t, 78, { spread: 300, still: true, dir: 1, ear: .1 });
  const ca = ramp(t, wt(18, 2), .3), big = backOut(clamp((t - wt(18, 7)) / .35));
  thought(ctx, 330, 560, 420, 300, ca, c => {
    drawStick(c, C(NAP, { x: -60, y: 120, s: 210, flip: -1, arms: { L: { ik: [.25, -.45] }, R: { ik: [.25, -.48] } }, face: { eyes: 'happy', mouth: 'grin' }, shadow: false }));
    cabbage(c, 50, -20, 44 + 40 * big, 1);
  });
  if (big > .3) for (let k = 0; k < 4; k++) sparkle(ctx, 380 + Math.cos(k * 1.6) * 170, 540 + Math.sin(k * 1.6) * 120, 26, clamp(big));
  front(ctx, cam);
} });
// S20 (L19): Berthier raises his hand and swears; a rabbit hops onto his boot and nibbles it; the field behind is full of rabbits
SHOTS.push({ start: S[19], end: S[20], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 800, 1.02 + lt * .06, dr[0], dr[1]);
  park(ctx, cam, t, { hz: 640 });
  applyCam(ctx, cam, 1);
  herd(ctx, 20, 51, 540, 540, 1, 760, 880, t, 34, { spread: 1100, still: true, persp: true, dir: -1 });
  const sw = ramp(t, wt(19, 1), .3);
  drawStick(ctx, C(BERTHIER, { x: 520, y: 1020, s: 520, arms: { L: [.9, -2.2], R: [lerp(.3, 2.9, sw), .15] }, face: { eyes: sw > .5 ? 'squint' : 'normal', look: [0, 0], mouth: 'flat', browAng: -.25 } }));
  const hop = clamp((t - wt(19, 6)) / .5);
  rabbit(ctx, lerp(820, 640, hop), 1030 - Math.sin(hop * Math.PI) * 40, 70, -1, 0, '#c9a27a', { ear: .2 });
  if (hop >= 1) { const n = Math.sin(t * 20) > 0; if (n) { line(ctx, 590, 1000, 570, 985, 5); line(ctx, 590, 1012, 566, 1010, 5); } }
  front(ctx, cam);
} });

// ---------- sound ----------
bed('farm_birds', S[0], S[16], .12);
sfx('soft_thud', S[0], .3);                       // S01 thump of many paws
sfx('page_flip', S[1] + .1, .25);                 // S02 memoir
sfx('paper_flap', wt(2, 4), .25);                 // S03 invitation
sfx('soft_pop', wt(4, 4), .3);                         // S05 crate lids
sfx('rifle_pop_muffled', wt(5, 9), .3);          // S06 shooting
sfx('drum_roll_short', wt(7, 8), .3);             // S08 the rush
sfx('steam_puff_hiss', wt(8, 2), .3);             // S09 furious
sfx('whip', wt(10, 7), .35);                      // S11 whips crack
sfx('whip', wt(10, 12), .3);
sfx('boing_soft', wt(13, 8), .3);                 // S14 stagger
sfx('cannon_wheels', S[15], .25);                 // S16 coach wheels
sfx('squish_soft', wt(17, 3), .25);               // S19 empty bowl
sfx('sparkle_soft', wt(18, 7), .35);              // S20 cabbage
sfx('stamp_thump', wt(19, 1), .3);                // S21 the vow
tension(S[7], S[16]);                              // L07-L15: the charge, the counter-charge, the retreat
