// ---------- The Disguised King Caught By A Banknote: 17 shots, one per script line ----------
// Cuts on the first word of each line (same frame as the caption change); actions on words with wt(line, word).
// Faces and key props stay above the caption band (y 1060-1240); foreground sits below y 1260.
// Cast with faces (3): the king (brown coat, grey wig), the governess playing the baroness (plumed hat), Drouet the
// postmaster (blue coat, black three-cornered hat). Everyone else is a faceless silhouette or a shape in a window.
const END = VOICE_END;
const L = l => cutAt(wt(l, 0));
const S = [0, ...Array.from({ length: 16 }, (_, i) => L(i + 2)), END];
const SHOTS = [];

// ---------- cast ----------
HATS.wig = (ctx, hx, hy, hr, lw) => {   // plain grey wig: cap of hair over the crown, a roll of curls over each ear
  const top = () => { ctx.beginPath(); ctx.arc(hx, hy, hr * 1.06, Math.PI + .25, -.25); ctx.quadraticCurveTo(hx, hy - hr * .55, hx - hr * 1.02, hy - hr * .26); ctx.closePath(); };
  top(); fillStroke(ctx, '#c9c6c2', lw);
  ctx.save(); top(); ctx.clip(); ctx.fillStyle = 'rgba(40,30,50,.16)'; ctx.fillRect(hx + hr * .3, hy - hr * 1.2, hr, hr); ctx.restore();
  for (const sx of [-1, 1]) for (const k of [0, 1]) { ellipse(ctx, hx + sx * hr * .98, hy - hr * .18 + k * hr * .3, hr * .2, hr * .15); fillStroke(ctx, '#d3d0cc', lw * .8); }
};
function kingCoat(ctx, { tw, tTop }) {   // brown coat with dark green overcoat fronts
  ctx.fillStyle = '#2f5a3a'; ctx.fillRect(-tw, tTop, .07, .5); ctx.fillRect(tw - .07, tTop, .07, .5);
  ctx.fillStyle = '#f1ece0'; ctx.beginPath(); ctx.moveTo(-.03, tTop); ctx.lineTo(0, tTop + .05); ctx.lineTo(.03, tTop); ctx.closePath(); ctx.fill();
}
function bag(ctx, k, h, ang, side) {   // the baroness's travel bag, carried by her "steward"
  if (k !== 'L') return;
  ctx.save(); ctx.translate(h[0], h[1]);
  ctx.beginPath(); ctx.arc(0, .02, .03, Math.PI, 0); ctx.lineWidth = .01; ctx.strokeStyle = INK; ctx.stroke();
  rrect(ctx, -.07, .02, .14, .09, .02); fillStroke(ctx, '#7a4a2a', .01);
  ctx.fillStyle = '#e2b94a'; ctx.fillRect(-.012, .04, .024, .02);
  ctx.restore();
}
const KING = { cols: ['#8a5a33', '#8a5a33'], belt: false, hat: 'wig', outfit: kingCoat };
const STEWARD = Object.assign({}, KING, { prop: bag });
HATS.plume = (ctx, hx, hy, hr, lw) => {   // wide lady's hat with a white feather
  const b = hy - hr * .55;
  ellipse(ctx, hx, b, hr * 1.55, hr * .3); fillStroke(ctx, '#3b2a5a', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * .75, b); ctx.quadraticCurveTo(hx - hr * .7, hy - hr * 1.45, hx, hy - hr * 1.45); ctx.quadraticCurveTo(hx + hr * .7, hy - hr * 1.45, hx + hr * .75, b); ctx.closePath(); fillStroke(ctx, '#3b2a5a', lw);
  ctx.fillStyle = '#e0392f'; ctx.fillRect(hx - hr * .74, b - hr * .25, hr * 1.48, hr * .16);
  ctx.beginPath(); ctx.moveTo(hx + hr * .3, b - hr * .3); ctx.quadraticCurveTo(hx + hr * 1.6, hy - hr * 2.1, hx + hr * 1.5, hy - hr * .9); ctx.quadraticCurveTo(hx + hr * 1.1, hy - hr * 1.6, hx + hr * .3, b - hr * .3); fillStroke(ctx, '#ffffff', lw * .8);
};
function gown(ctx, { tw, tTop }) { ctx.fillStyle = '#f6f1e8'; ctx.beginPath(); ctx.moveTo(-.06, tTop); ctx.quadraticCurveTo(0, tTop + .09, .06, tTop); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5b33a0'; ctx.fillRect(-tw, -.36, tw * 2, .03); }
const GOV = { cols: ['#7a4bc4', '#7a4bc4'], belt: false, hat: 'plume', outfit: gown };
HATS.tricorne = (ctx, hx, hy, hr, lw) => {   // black three-cornered hat
  const b = hy - hr * .58;
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.4, b + .01); ctx.quadraticCurveTo(hx - hr * .9, hy - hr * 1.55, hx, hy - hr * 1.2); ctx.quadraticCurveTo(hx + hr * .9, hy - hr * 1.55, hx + hr * 1.4, b + .01); ctx.quadraticCurveTo(hx, b - .02, hx - hr * 1.4, b + .01); ctx.closePath(); fillStroke(ctx, '#1f1b24', lw);
  ctx.beginPath(); ctx.moveTo(hx - hr * 1.3, b); ctx.quadraticCurveTo(hx, b - .03, hx + hr * 1.3, b); ctx.lineWidth = .01; ctx.strokeStyle = '#e2b94a'; ctx.stroke();
};
function postCoat(ctx, { tw, tTop }) { ctx.fillStyle = '#c8322c'; ctx.fillRect(-tw, tTop - .01, tw * 2, .035); ctx.fillStyle = '#e2b94a'; for (let i = 0; i < 4; i++) { circle(ctx, -.045, tTop + .07 + i * .06, .009); ctx.fill(); } }
const DROUET = { cols: ['#2a3f8f', '#2a3f8f'], belt: false, hat: 'tricorne', outfit: postCoat };

// dashed gold crown outline: a graphic marker meaning "this is the king" (not an object in the scene)
function crownMark(ctx, x, y, s, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); const k = .8 + .2 * backOut(clamp(a)); ctx.scale(s * k, s * k);
  const pts = [[-1, .5], [-1, -.3], [-.55, .1], [0, -.6], [.55, .1], [1, -.3], [1, .5]];
  ctx.setLineDash([.18, .12]); path(ctx, pts); ctx.lineWidth = .16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = .09; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
// head position of a standing drawStick figure
const headOf = (x, y, s, lean = 0) => [x + Math.sin(lean) * .765 * s, y - Math.cos(lean) * .765 * s];

// ---------- props ----------
function horse(ctx, x, y, s, t, o = {}) {   // side view, facing right; (x, y) = ground under the belly; o: { gait 0 stand..1 gallop, col, flip, sil }
  const g = o.gait ?? .6, col = o.sil || o.col || '#9a6a3c', dark = o.sil || mix(col.startsWith('#') ? col : '#9a6a3c', '#221c22', .35), ph = t * (6 + 8 * g) + (o.ph || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ellipse(ctx, 0, 0, 120, 12); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  const bob = -Math.abs(Math.sin(ph)) * 10 * g;
  ctx.translate(0, bob);
  const leg = (lx, a, far) => { const kx = lx + Math.sin(a) * 45, ky = -60; const fx = kx + Math.sin(a * 1.4) * 35, fy = 0 - bob;
    ctx.beginPath(); ctx.moveTo(lx, -120); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.lineWidth = 16; ctx.strokeStyle = far ? dark : col; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    rrect(ctx, fx - 11, fy - 10, 22, 12, 4); fillStroke(ctx, '#2a2226', 3); };
  const sw = .55 * g;
  leg(-60, Math.sin(ph + 1.6) * sw, 1); leg(60, Math.sin(ph + 3.1) * sw, 1);
  ctx.beginPath(); ctx.moveTo(-95, -150); ctx.quadraticCurveTo(-150, -120 + Math.sin(ph) * 10, -140, -70); ctx.lineWidth = 18; ctx.strokeStyle = o.sil || '#4a2f1c'; ctx.stroke();   // tail
  ellipse(ctx, 0, -145, 105, 42); fillStroke(ctx, col, 6);
  ctx.beginPath(); ctx.moveTo(60, -170); ctx.lineTo(110, -250); ctx.lineTo(150, -235); ctx.lineTo(100, -140); ctx.closePath(); fillStroke(ctx, col, 6);   // neck
  ctx.save(); ctx.translate(135, -245); ctx.rotate(.5 + Math.sin(ph) * .08 * g); rrect(ctx, -20, -18, 80, 36, 16); fillStroke(ctx, col, 6); ctx.restore();  // head
  ctx.beginPath(); ctx.moveTo(95, -255); ctx.quadraticCurveTo(80, -200, 70, -160); ctx.lineWidth = 14; ctx.strokeStyle = o.sil || '#4a2f1c'; ctx.stroke();   // mane
  ctx.beginPath(); ctx.moveTo(118, -268); ctx.lineTo(112, -292); ctx.lineTo(128, -272); fillStroke(ctx, col, 4);   // ear
  if (!o.sil) { circle(ctx, 146, -243, 5); ctx.fillStyle = INK; ctx.fill(); }
  leg(-45, Math.sin(ph) * sw, 0); leg(75, Math.sin(ph + 4.6) * sw, 0);
  ctx.restore();
}
// big coach, side view, facing right; (x, y) = ground under the middle. o: { wheel, sag 0..1, win(ctx, i) draws inside window i (0 back, 1 front) in coach units, lamp 0..1, trunks, wob, shade }
function coach(ctx, x, y, s, t, o = {}) {
  const sag = o.sag || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ellipse(ctx, 0, 4, 270, 16); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
  ctx.save(); ctx.translate(0, 18 * sag + (o.bob || 0));
  line(ctx, -150, -110, 110, -110, 10, '#4a3020');                                                         // chassis
  if (o.trunks) { for (const [bx, bw, bh, c] of [[-170, 120, 70, '#8a5530'], [-45, 110, 85, '#6b4426'], [70, 80, 55, '#9c6a3a']]) { rrect(ctx, bx, -300 - bh, bw, bh, 8); fillStroke(ctx, c, 6); line(ctx, bx + bw * .5, -300 - bh, bx + bw * .5, -300, 5, '#e2b94a'); }
    line(ctx, -175, -340, 155, -345, 5, '#c9b48a'); }
  rrect(ctx, -200, -305, 340, 200, [46, 46, 24, 24]); fillStroke(ctx, o.body || '#5b4c50', 7);                // body
  ctx.save(); rrect(ctx, -200, -305, 340, 200, [46, 46, 24, 24]); ctx.clip(); ctx.fillStyle = 'rgba(20,30,20,.22)'; ctx.fillRect(-210, -175, 360, 80); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-180, -292, 300, 10); ctx.restore();
  const wins = [[-160, -282, 120, 100], [-10, -282, 120, 100]];
  wins.forEach(([wx, wy, ww, wh], i) => {
    rrect(ctx, wx, wy, ww, wh, 14); ctx.fillStyle = o.night ? '#f5d98a' : '#cfeaf7'; ctx.fill();
    if (o.win) { ctx.save(); rrect(ctx, wx, wy, ww, wh, 14); ctx.clip(); o.win(ctx, i, wx, wy, ww, wh); ctx.restore(); }
    rrect(ctx, wx, wy, ww, wh, 14); fillStroke(ctx, null, 6);
  });
  ctx.fillStyle = '#8a7a6a'; ctx.fillRect(-200, -158, 340, 9);
  rrect(ctx, 140, -200, 80, 20, 6); fillStroke(ctx, '#5a3a24', 6);                                          // driver's bench
  if (o.lamp) { const gl = ctx.createRadialGradient(160, -240, 4, 160, -240, 110); gl.addColorStop(0, `rgba(255,230,140,${.8 * o.lamp})`); gl.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = gl; ctx.fillRect(50, -350, 220, 220); }
  rrect(ctx, 150, -262, 22, 30, 6); fillStroke(ctx, o.lamp ? '#ffe9a0' : '#d9d2b0', 4);                    // lamp
  ctx.restore();
  line(ctx, 215, -150, 320, -125, 8, '#5a3a24');                                                            // shaft to the horses
  for (const [wx, r, k] of [[-140, 72, 0], [105, 60, 1]]) {
    const wob = k === 0 ? (o.wob || 0) * Math.sin(t * 9) : 0;
    ctx.save(); ctx.translate(wx, -r); ctx.scale(1 + wob * .12, 1 - wob * .06);
    circle(ctx, 0, 0, r); fillStroke(ctx, '#6e6a70', 7); circle(ctx, 0, 0, r * .2); fillStroke(ctx, '#2a2a2c', 5);
    for (let q = 0; q < 6; q++) { const a = (o.wheel || 0) + q * Math.PI / 3; line(ctx, 0, 0, Math.cos(a) * r * .9, Math.sin(a) * r * .9, 5, '#2a2a2c'); }
    ctx.restore();
  }
  ctx.restore();
}
// coachman on the bench: faceless silhouette with a top hat
function coachman(ctx, x, y, s, t) {
  const sil = '#3b2f45';
  drawStick(ctx, { x, y, s, sil, shadow: false, arms: { L: [1.3, -.6], R: [1.2, -.5] }, legs: { L: [1.4, -1.4], R: [1.3, -1.3] }, bob: Math.sin(t * 12) * .005 });
  const [hx, hy] = headOf(x, y, s); ctx.fillStyle = sil; rrect(ctx, hx - .12 * s, hy - .42 * s, .24 * s, .26 * s, 5); ctx.fill(); rrect(ctx, hx - .21 * s, hy - .2 * s, .42 * s, .05 * s, 5); ctx.fill();
}
// the whole rig: two horses in front, coach, coachman; (x, y) = ground under the coach middle, facing right
function rig(ctx, x, y, s, t, o = {}) {
  const g = o.gait ?? .6;
  horse(ctx, x + 560 * s, y - 6 * s, .95 * s, t, { gait: g, col: '#5a3a28', ph: 1.3 });
  coach(ctx, x, y, s, t, o);
  coachman(ctx, x + 180 * s, y - 205 * s, 150 * s, t);
  horse(ctx, x + 470 * s, y + 8 * s, s, t, { gait: g, col: '#9a6a3c' });
  line(ctx, x + 320 * s, y - 125 * s, x + 440 * s, y - 150 * s, 6 * s, '#5a3a24');
}
// faceless passengers (queen, children, sister) as soft shapes in a window
function shapes(ctx, wx, wy, ww, wh, n = 2) {
  for (let i = 0; i < n; i++) { const cx = wx + ww * (i + .5) / n, r = ww / n * .28; circle(ctx, cx, wy + wh * .45, r); ctx.fillStyle = 'rgba(60,40,70,.55)'; ctx.fill(); ellipse(ctx, cx, wy + wh * .95, r * 1.4, r * 1.1); ctx.fill(); }
}
// the king seen in a coach window (coach units)
function kingInWindow(ctx, wx, wy, ww, wh, t, f = {}) {
  drawStick(ctx, C(KING, { x: wx + ww * .5, y: wy + wh * 1.3, s: 150, shadow: false, arms: { L: [.2, -.1], R: [.2, -.1] }, face: Object.assign({ eyes: 'normal', look: [.5, 0], mouth: 'flat' }, f) }));
}
function house(ctx, x, base, w, h, o = {}) {   // half-timbered town house; (x, base) = bottom-left
  rrect(ctx, x, base - h, w, h, 4); fillStroke(ctx, o.wall || '#f3e2c0', 6);
  ctx.save(); rrect(ctx, x, base - h, w, h, 4); ctx.clip(); ctx.fillStyle = 'rgba(40,20,30,.12)'; ctx.fillRect(x + w * .7, base - h, w, h); ctx.restore();
  ctx.beginPath(); ctx.moveTo(x - 20, base - h); ctx.lineTo(x + w / 2, base - h - w * .45); ctx.lineTo(x + w + 20, base - h); ctx.closePath(); fillStroke(ctx, o.roof || '#b5533c', 6);
  for (let i = 0; i < (o.wins ?? 2); i++) { const wx = x + w * (i + .5) / (o.wins ?? 2) - 24; rrect(ctx, wx, base - h * .75, 48, 56, 6); fillStroke(ctx, o.lit ? '#ffd77a' : (o.night ? '#35406a' : '#9fd4ef'), 5); line(ctx, wx + 24, base - h * .75, wx + 24, base - h * .75 + 56, 4); }
  if (o.door) { rrect(ctx, x + w / 2 - 30, base - 100, 60, 100, [26, 26, 0, 0]); fillStroke(ctx, o.doorLit ? '#ffd77a' : '#7a4a2a', 5); }
}
function bankNote(ctx, x, y, w, rot, glow = 0, face = {}) {   // a paper banknote (assignat) with the king's portrait in an oval
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (glow > 0) { const g = ctx.createRadialGradient(0, 0, 10, 0, 0, w * .9); g.addColorStop(0, `rgba(255,230,120,${.6 * glow})`); g.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = g; ctx.fillRect(-w, -w, 2 * w, 2 * w); }
  const h = w * .62; rrect(ctx, -w / 2, -h / 2, w, h, 10); fillStroke(ctx, '#efe4c4', 7);
  rrect(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 6); ctx.lineWidth = 4; ctx.strokeStyle = '#8a7a52'; ctx.stroke();
  for (let i = 0; i < 4; i++) { line(ctx, w * .12, -h * .22 + i * h * .14, w * .38, -h * .22 + i * h * .14, 5, 'rgba(90,70,40,.5)'); line(ctx, -w * .38, -h * .22 + i * h * .14, -w * .3, -h * .22 + i * h * .14, 5, 'rgba(90,70,40,.5)'); }
  ellipse(ctx, -w * .06, 0, w * .16, h * .34); fillStroke(ctx, '#f8f2dc', 5);
  ctx.save(); ellipse(ctx, -w * .06, 0, w * .16, h * .34); ctx.clip();
  const s = w * .55; drawStick(ctx, C(KING, { x: -w * .06, y: h * .1 + .765 * s * .62, s: s * .62, shadow: false, face: Object.assign({ eyes: 'normal', look: [0, 0], mouth: 'flat' }, face) }));
  ctx.restore();
  ctx.restore();
}
function furnitureCart(ctx, x, y, s, tip = 0, pop = 1) {   // cart loaded with a wardrobe, chairs and a clock; tip = lean when pushed across
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-.06 * tip);
  ellipse(ctx, 0, 6, 240, 14); ctx.fillStyle = 'rgba(30,20,40,.25)'; ctx.fill();
  const k = backOut(clamp(pop));
  ctx.save(); ctx.translate(-80, -110); ctx.scale(1, k); rrect(ctx, -60, -220, 120, 220, 10); fillStroke(ctx, '#8a5530', 7); line(ctx, 0, -210, 0, -10, 5); circle(ctx, -12, -110, 6); ctx.fillStyle = '#e2b94a'; ctx.fill(); circle(ctx, 12, -110, 6); ctx.fill(); ctx.restore();   // wardrobe
  ctx.save(); ctx.translate(60, -110); ctx.rotate(.25); ctx.scale(k, k); rrect(ctx, -45, -60, 90, 14, 4); fillStroke(ctx, '#b07a44', 6); line(ctx, -40, -60, -40, -160, 10, '#b07a44'); line(ctx, 40, -60, 40, -160, 10, '#b07a44'); line(ctx, -40, -130, 40, -130, 8, '#b07a44'); line(ctx, -40, -46, -40, 10, 8, '#b07a44'); line(ctx, 40, -46, 40, 10, 8, '#b07a44'); ctx.restore();   // chair upside down
  ctx.save(); ctx.translate(170, -118); ctx.scale(k, k); rrect(ctx, -30, -150, 60, 150, [26, 26, 6, 6]); fillStroke(ctx, '#6b4426', 6); circle(ctx, 0, -110, 22); fillStroke(ctx, '#fbf6e9', 4); line(ctx, 0, -110, 0, -124, 3); line(ctx, 0, -110, 10, -106, 3); ctx.restore();   // clock
  rrect(ctx, -210, -118, 420, 34, 6); fillStroke(ctx, '#9c6a3a', 7);                                          // cart bed
  for (const wx of [-140, 140]) { circle(ctx, wx, -52, 52); fillStroke(ctx, '#7b5132', 7); circle(ctx, wx, -52, 10); ctx.fillStyle = INK; ctx.fill(); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 4; line(ctx, wx - Math.cos(a) * 46, -52 - Math.sin(a) * 46, wx + Math.cos(a) * 46, -52 + Math.sin(a) * 46, 5, '#5a3a24'); } }
  ctx.restore();
}
function lantern(ctx, x, y, s, t) { const g = ctx.createRadialGradient(x, y, 4, x, y, 120 * s); g.addColorStop(0, 'rgba(255,220,130,.75)'); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(x - 130 * s, y - 130 * s, 260 * s, 260 * s); rrect(ctx, x - 14 * s, y - 20 * s, 28 * s, 40 * s, 6 * s); fillStroke(ctx, '#ffe9a0', 4); }
function moon(ctx, x, y, r) { const g = ctx.createRadialGradient(x, y, r * .5, x, y, r * 3.5); g.addColorStop(0, 'rgba(255,250,220,.5)'); g.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); circle(ctx, x, y, r); fillStroke(ctx, '#fff6cf', 5); circle(ctx, x - r * .3, y - r * .2, r * .18); ctx.fillStyle = 'rgba(200,190,150,.5)'; ctx.fill(); }
function thought(ctx, x, y, w, h, a, draw) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); const k = .8 + .2 * backOut(clamp(a)); ctx.translate(x, y); ctx.scale(k, k);
  ellipse(ctx, 0, 0, w * .5, h * .5); fillStroke(ctx, '#fff', 8);
  if (draw) draw(ctx); ctx.restore();
}

// near props below the caption band (screen space, y > 1270), so the lower frame is never empty
function lowerProps(ctx, kind, camX = 0, night = 0) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const sx = x => ((x - camX * 1.6) % 1500 + 1500) % 1500 - 200;
  if (kind === 'grass') {
    for (let k = 0; k < 9; k++) { const x = sx(k * 170); rrect(ctx, x - 14, 1330, 28, 170, 6); fillStroke(ctx, '#9c6a3a', 6); }   // fence posts
    for (const y of [1370, 1440]) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); rrect(ctx, -40, y, W + 80, 22, 8); fillStroke(ctx, '#b07a44', 6); ctx.restore(); }
    for (const [x, y, r, sd] of [[60, 1760, 150, 1], [1000, 1800, 170, 2], [540, 1960, 150, 3]]) { const xx = sx(x); const Rr = rng(sd);
      ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = r * .45, rr = r * (.55 + Rr() * .15); ctx.moveTo(xx + Math.cos(a) * d + rr, y + Math.sin(a) * d * .7); ctx.arc(xx + Math.cos(a) * d, y + Math.sin(a) * d * .7, rr, 0, TAU); }
      ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#3f9a4a'; ctx.fill();
      for (let q = 0; q < 6; q++) { const fx = xx + (Rr() - .5) * r * 1.4, fy = y + (Rr() - .8) * r * .8; for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; circle(ctx, fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 10); ctx.fillStyle = q % 2 ? '#ffffff' : '#ff8fb1'; ctx.fill(); } circle(ctx, fx, fy, 8); ctx.fillStyle = '#f2b52a'; ctx.fill(); } }
  } else if (kind === 'cobble') {
    drawBarrel(ctx, 170, 1600, 1.5); drawBarrel(ctx, 330, 1680, 1.3);
    drawCrate(ctx, 760, 1640, 220, 180); drawCrate(ctx, 800, 1464, 160, 150);
    rrect(ctx, 420, 1720, 260, 96, 12); fillStroke(ctx, '#8a8f96', 7); rrect(ctx, 436, 1732, 228, 32, 8); ctx.fillStyle = '#6fb6e0'; ctx.fill();   // water trough
  } else if (kind === 'floor') {
    ellipse(ctx, 540, 1600, 470, 150); fillStroke(ctx, '#b8322c', 8); ellipse(ctx, 540, 1600, 380, 110); ctx.lineWidth = 8; ctx.strokeStyle = '#e2b94a'; ctx.stroke();
    rrect(ctx, 760, 1380, 260, 160, 14); fillStroke(ctx, '#7b4a28', 7); line(ctx, 760, 1430, 1020, 1430, 6); rrect(ctx, 870, 1440, 40, 30, 6); fillStroke(ctx, '#e2b94a', 5);   // chest
  }
  else if (kind === 'map') {   // compass rose and a rolled map edge
    ctx.save(); ctx.translate(790, 1560); ctx.rotate(.1);
    circle(ctx, 0, 0, 150); fillStroke(ctx, '#f8efd4', 8); circle(ctx, 0, 0, 118); ctx.lineWidth = 5; ctx.strokeStyle = '#8a7a52'; ctx.stroke();
    for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(k * Math.PI / 2); path(ctx, [[0, -140], [24, 0], [0, 20], [-24, 0]]); fillStroke(ctx, k ? '#8a7a52' : '#c8322c', 5); ctx.restore(); }
    text(ctx, 'N', 0, -182, 50, INK, '#f8efd4', 8); ctx.restore();
    rrect(ctx, -40, 1820, W + 80, 60, 30); fillStroke(ctx, '#d9c48f', 7);
    drawCloud(ctx, 260, 1500, 110, 4, .9);
  }
  if (night) { ctx.fillStyle = 'rgba(20,30,90,.22)'; ctx.fillRect(0, 1265, W, 700); }
}

// ---------- worlds ----------
function countryside(ctx, cam, t, o = {}) {   // sky, sun or moon, far hills, near trees, road band at y o.road; camX scrolls
  const hz = o.hz || 700, camX = o.camX || 0, night = o.night || 0;
  applyCam(ctx, cam, .15); drawSky(ctx, night ? '#25408a' : (o.eve ? '#f09a5a' : '#3ea6ee'), night ? '#5f7fc4' : (o.eve ? '#ffd9a0' : '#d5f0fb'), -600, hz + 80);
  applyCam(ctx, cam, .18); if (night) { moon(ctx, 830, 300, 56); for (let i = 0; i < 20; i++) { const R = rng(i + 3); circle(ctx, R() * 1100, R() * 600, 3); ctx.fillStyle = 'rgba(255,255,230,.8)'; ctx.fill(); } } else drawSun(ctx, o.sunX || 850, o.sunY || 270, 64, t, o.eve ? 1.1 : .85);
  applyCam(ctx, cam, .25); if (!night) { drawCloud(ctx, ((180 - camX * .05) % 1400 + 1400) % 1400 - 200, 240, 90, 3, .95); drawCloud(ctx, ((760 - camX * .05) % 1400 + 1400) % 1400 - 200, 380, 64, 5, .95); }
  applyCam(ctx, cam, .45);
  ctx.fillStyle = night ? '#3f6a8a' : '#7cc06a'; ctx.beginPath(); ctx.moveTo(-1400, hz + 10);
  for (let x = -1400; x <= 2600; x += 30) { const wx = x + camX * .3; ctx.lineTo(x, hz - 70 - 40 * Math.sin(wx * .006) - 20 * Math.sin(wx * .017)); } ctx.lineTo(2600, hz + 10); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.45)'; ctx.stroke();
  applyCam(ctx, cam, 1);
  ctx.fillStyle = night ? '#35674f' : '#8fcf63'; ctx.fillRect(-1600, hz, 4400, 2400);
  const R = rng(9); for (let i = 0; i < 14; i++) { const span = 2600, x = ((R() * span - camX * .7) % span + span) % span - 700; treeTop(ctx, x, hz + 40 + R() * 30, 44 + R() * 20, i + 1, .6); }
  if (night) { ctx.fillStyle = 'rgba(30,40,90,.18)'; ctx.fillRect(-1600, hz, 4400, 2400); }
  if (o.road) { ctx.fillStyle = night ? '#8a8070' : '#d8c08e'; ctx.fillRect(-1600, o.road, 4400, 130); line(ctx, -1600, o.road, 2800, o.road, 5, 'rgba(34,28,34,.5)'); line(ctx, -1600, o.road + 130, 2800, o.road + 130, 5, 'rgba(34,28,34,.5)');
    ctx.fillStyle = 'rgba(120,90,50,.3)'; for (let k = -20; k < 40; k++) { const x = k * 140 - ((camX % 140) + 140) % 140; ctx.fillRect(x, o.road + 60, 50, 8); } }
}
function lowFront(ctx, camX = 0, night = 0) {   // near grass below the caption band, screen space
  ctx.setTransform(1, 0, 0, 1, 0, 0); foreground(ctx, camX, 1290, 1.4, 5);
  lowerProps(ctx, 'grass', camX, night);
}
function townSquare(ctx, cam, t, o = {}) {   // a small town: houses around cobbles; eve = warm evening, night = moonlit
  const hz = 760, night = o.night || 0;
  applyCam(ctx, cam, .15); drawSky(ctx, night ? '#25408a' : '#f29a56', night ? '#6a86c6' : '#ffe0a8', -600, hz);
  applyCam(ctx, cam, .2); if (night) moon(ctx, 860, 260, 54); else drawSun(ctx, 820, 420, 70, t, 1.1);
  applyCam(ctx, cam, .5); for (let i = -3; i < 12; i++) { const x = i * 130; ctx.fillStyle = night ? '#47507e' : '#d9a27a'; ctx.fillRect(x, hz - 160 - (i * 53 % 70), 110, 300); }
  if (!night) { ctx.fillStyle = '#c98a5e'; rrect(ctx, 660, 380, 50, 240, 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(650, 380); ctx.lineTo(685, 300); ctx.lineTo(720, 380); ctx.fill(); }   // church tower
  applyCam(ctx, cam, 1);
  ctx.fillStyle = night ? '#5b6480' : '#d8b98a'; ctx.fillRect(-1600, hz, 4400, 2400);
  ctx.fillStyle = night ? 'rgba(255,255,255,.05)' : 'rgba(120,80,50,.15)'; for (let y = hz + 20; y < 2400; y += 46) for (let x = -1600 + ((y / 46) % 2) * 30; x < 2800; x += 60) { ctx.fillRect(x, y, 44, 30); }
  const hs = o.houses || [[-420, 300, 380], [-60, 260, 420], [240, 300, 340], [580, 280, 400], [900, 320, 360], [1260, 280, 420]];
  for (const [x, w, h] of hs) house(ctx, x, hz + 30, w, h, { night, lit: night && (x % 3 === 0), door: true, wall: night ? '#c9b89a' : '#f3e2c0' });
  if (night) { ctx.fillStyle = 'rgba(20,30,90,.16)'; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillRect(0, 0, W, H); }
}

// ---------- shots ----------
// S01 L01: close on the coach window, the king in a servant's brown coat and grey wig; dashed crown marker on "King"
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const d = S[1] - S[0], camX = 600 * t, dr = drift(t, 3), z = lerp(2.3, 1.55, ease(clamp(lt / d)));
  const cam = zoomAt(560, 760, z, dr[0], dr[1]);
  countryside(ctx, cam, t, { camX, road: 1000 });
  applyCam(ctx, cam, 1);
  rig(ctx, 470, 1090, 1.15, t, { wheel: camX / 70, trunks: true, bob: Math.sin(t * 13) * 2,
    win: (c, i, wx, wy, ww, wh) => i === 1 ? kingInWindow(c, wx, wy, ww, wh, t, { look: [.6, .1], blink: (lt > 1.6 && lt < 1.72) ? 1 : 0 }) : shapes(c, wx, wy, ww, wh, 2) });
  // crown marker over the king's wig (coach front window centre in world space)
  const kx = 470 + (-10 + 60) * 1.15, ky = 1090 + (-282 + 100 * 1.3 - .765 * 150 - 60) * 1.15;
  crownMark(ctx, kx, ky - 20, 40, (.6 + .4 * ramp(t, wt(1, 1), .3)) * (.8 + .2 * Math.sin(t * 5)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); streaks(ctx, 180, 1050, .6, 140);
  lowFront(ctx, camX * .4);
} });
// S02 L02: pull back outside the city wall at dusk; the big coach is already on the road beyond the gate (no onlookers: the exit went unnoticed)
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const d = S[2] - S[1], dr = drift(t, 3), cam = zoomAt(520, 860, lerp(1.25, 1.05, ease(clamp(lt / d))), dr[0] + lt * 20, dr[1]);
  applyCam(ctx, cam, .15); drawSky(ctx, '#4f78c8', '#f5b98a', -600, 820);
  applyCam(ctx, cam, .2); moon(ctx, 860, 300, 44);
  applyCam(ctx, cam, .45); for (let i = -4; i < 14; i++) { const x = i * 120; ctx.fillStyle = '#6f7fb2'; ctx.fillRect(x, 560 - (i * 41 % 90), 100, 400); ctx.fillStyle = '#ffd77a'; ctx.fillRect(x + 30, 620 - (i * 41 % 90), 18, 22); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8fbf6a'; ctx.fillRect(-1600, 820, 4400, 2400); ctx.fillStyle = '#d8c08e'; ctx.fillRect(-1600, 930, 4400, 130);
  // city wall with a gate arch on the left
  ctx.fillStyle = '#c9b48a'; rrect(ctx, -700, 480, 1000, 460, 0); fillStroke(ctx, '#c9b48a', 7);
  for (let x = -700; x < 300; x += 80) { rrect(ctx, x, 440, 50, 50, 4); fillStroke(ctx, '#c9b48a', 6); }
  ctx.beginPath(); ctx.moveTo(-60, 940); ctx.lineTo(-60, 700); ctx.arc(90, 700, 150, Math.PI, 0); ctx.lineTo(240, 940); ctx.closePath(); fillStroke(ctx, '#2d2a3a', 7);
  const p = clamp((t - S[1]) / (d + .2)), x = lerp(520, 900, p);
  rig(ctx, x, 1040, .62, t, { wheel: x / 40, trunks: true, win: (c, i, wx, wy, ww, wh) => i === 1 ? kingInWindow(c, wx, wy, ww, wh, t) : shapes(c, wx, wy, ww, wh, 2) });
  label(ctx, 'Paris', 108, 384, ramp(t, S[1] + .1, .25) * (1 - clamp((t - (S[2] - .2)) / .15)));
  lowFront(ctx, 0);
} });
// S03 L03: country road by day, the big coach rolls past; family shapes appear on "family"; the roof trunks drop on and the springs sag on "heavily loaded"
SHOTS.push({ start: S[2], end: S[3], tr: 'cut', draw(ctx, lt, t) {
  const d = S[3] - S[2], camX = 380 * t, dr = drift(t, 2), cam = zoomAt(600, 860, lerp(1.0, 1.15, ease(clamp(lt / d))), dr[0], dr[1]);
  countryside(ctx, cam, t, { camX, road: 1000 });
  applyCam(ctx, cam, 1);
  const fam = ramp(t, wt(3, 1), .3), load = ramp(t, wt(3, 8) - .1, .4);
  rig(ctx, 330, 1090, .9, t, { wheel: camX / 60, trunks: load > .05, sag: load, bob: Math.sin(t * 12) * 2 * (1 - load * .5),
    win: (c, i, wx, wy, ww, wh) => { if (i === 1) kingInWindow(c, wx, wy, ww, wh, t); else { c.globalAlpha = fam; shapes(c, wx, wy, ww, wh, 3); c.globalAlpha = 1; } } });
  if (load > 0 && load < 1) { ctx.save(); ctx.globalAlpha = 1 - load; for (let i = 0; i < 3; i++) line(ctx, 160 + i * 110, 700 - 30 * i, 160 + i * 110, 760 - 30 * i, 8, '#fff'); ctx.restore(); }
  lowFront(ctx, camX * .5);
} });
// S04 L04: inside the coach: the governess sits up as the baroness; opposite, the king holds her bag as her steward
SHOTS.push({ start: S[3], end: S[4], tr: 'whip', draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 3), pan = ease(clamp((t - wt(4, 5)) / .8)), cam = zoomAt(lerp(430, 620, pan), 700, 1.18 + lt * .03, dr[0], dr[1] + Math.sin(t * 13) * 2);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#7b2f3a'; ctx.fillRect(-600, -400, 2300, 2600);                                           // padded interior
  ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let y = -400; y < 2200; y += 90) for (let x = -600 + (y / 90 % 2) * 45; x < 1700; x += 90) { circle(ctx, x, y, 8); ctx.fill(); }
  rrect(ctx, 350, 250, 380, 300, 30); fillStroke(ctx, '#9fd4ef', 10);                                         // window with passing trees
  ctx.save(); rrect(ctx, 350, 250, 380, 300, 30); ctx.clip(); ctx.fillStyle = '#8fcf63'; ctx.fillRect(350, 450, 380, 100); const R = rng(4); for (let i = 0; i < 6; i++) treeTop(ctx, 350 + (((R() * 800) - t * 500) % 800 + 800) % 800 - 100, 470, 50, i + 1, .6); ctx.restore();
  rrect(ctx, 350, 250, 380, 300, 30); fillStroke(ctx, null, 10);
  rrect(ctx, -200, 930, 600, 90, 20); fillStroke(ctx, '#5b1f2a', 7); rrect(ctx, 680, 930, 600, 90, 20); fillStroke(ctx, '#5b1f2a', 7);   // benches
  const b = ramp(t, wt(4, 4), .3), st = ramp(t, wt(4, 10), .3);
  drawStick(ctx, C(GOV, { x: 260, y: 930 + .3 * 440, s: 440, shadow: false, lean: -.04 * b, arms: { L: [.5, -1.9], R: [lerp(.3, 1.9, b), lerp(-.2, -.6, b)] }, legs: { L: [1.57, -1.5], R: [1.5, -1.45] }, face: { eyes: b > .5 ? 'smug' : 'normal', look: [.6, -.2], mouth: 'smirk', browUp: .5 * b } }));
  drawStick(ctx, C(STEWARD, { x: 800, y: 930 + .3 * 420, s: 420, shadow: false, flip: -1, arms: { L: { ik: [.18, -.36] }, R: [.3, -.2] }, legs: { L: [1.57, -1.5], R: [1.5, -1.45] }, face: { eyes: 'normal', look: [.7, .15], mouth: 'flat', blink: (lt > 2.2 && lt < 2.32) ? 1 : 0 } }));
  label(ctx, 'a baroness', 90, 330, b * (1 - clamp((t - (S[4] - .2)) / .15)));
  label(ctx, 'her steward', 560, 440, st * (1 - clamp((t - (S[4] - .2)) / .15)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#4a1822'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < W; x += 120) ctx.fillRect(x, 1270, 60, 700); rrect(ctx, 80, 1420, 920, 200, 30); fillStroke(ctx, '#6b2433', 8); for (let i = 0; i < 5; i++) { circle(ctx, 200 + i * 170, 1520, 14); ctx.fillStyle = '#e2b94a'; ctx.fill(); }
} });
// S05 L05: a map: the road from the city to a fortress on a hill by a dashed border; the coach token travels; soldiers appear on "troops"
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], dr = drift(t, 2), cam = zoomAt(lerp(420, 640, ease(clamp(lt / d))), 800, lerp(1.0, 1.18, ease(clamp(lt / d))), dr[0], dr[1]);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#f3e7c6'; ctx.fillRect(-800, -600, 2700, 3200);
  ctx.fillStyle = '#b8df8e'; for (const [x, y, r] of [[200, 500, 260], [800, 900, 300], [300, 1200, 220], [950, 420, 200]]) { ellipse(ctx, x, y, r, r * .6); ctx.fill(); }
  ctx.fillStyle = '#9fd4ef'; ctx.beginPath(); ctx.moveTo(-100, 700); ctx.quadraticCurveTo(400, 640, 600, 760); ctx.quadraticCurveTo(800, 880, 1200, 820); ctx.lineTo(1200, 850); ctx.quadraticCurveTo(800, 910, 600, 790); ctx.quadraticCurveTo(400, 670, -100, 730); ctx.closePath(); ctx.fill();
  const bx = ramp(t, wt(5, 8) - .1, .5); ctx.save(); ctx.globalAlpha = .3 + .7 * bx; ctx.setLineDash([26, 18]); line(ctx, 930, 150, 1010, 1060, 10, '#c8322c'); ctx.setLineDash([]); ctx.restore();
  const route = [[120, 960], [320, 880], [520, 940], [700, 820], [860, 560]];
  ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(...route[0]); for (const p of route.slice(1)) ctx.lineTo(...p); ctx.lineWidth = 10; ctx.strokeStyle = '#7a5a3a'; ctx.stroke(); ctx.setLineDash([]);
  // city
  for (let i = 0; i < 4; i++) { rrect(ctx, 50 + i * 40, 930 - (i % 2) * 30, 36, 60 + (i % 2) * 30, 4); fillStroke(ctx, '#c9b48a', 5); }
  // fortress on a hill, pops on "fortress"
  const fo = ramp(t, wt(5, 5), .35);
  ctx.save(); ctx.translate(860, 560); ctx.scale(fo, fo);
  ellipse(ctx, 0, 40, 150, 60); fillStroke(ctx, '#8fcf63', 6);
  rrect(ctx, -90, -80, 180, 110, 6); fillStroke(ctx, '#bdb6a8', 6); for (const tx of [-100, 60]) { rrect(ctx, tx, -140, 40, 170, 4); fillStroke(ctx, '#aaa295', 6); }
  for (let x = -90; x < 90; x += 36) { rrect(ctx, x, -100, 22, 22, 3); fillStroke(ctx, '#bdb6a8', 4); }
  ctx.restore();
  // troops: small faceless soldier shapes lining up by the fortress on "troops"
  const tr = ramp(t, wt(5, 11) - .05, .4);
  for (let i = 0; i < 5; i++) { const a = clamp(tr * 1.6 - i * .15); if (a <= 0) continue; drawStick(ctx, { x: 720 + i * 48, y: 700, s: 70, sil: '#2f3e7a', shadow: false, alpha: a }); }
  // coach token along the route
  const p = clamp((t - S[4] - .2) / (d * .95)), seg = Math.min(3, Math.floor(p * 4)), u = p * 4 - seg, pos = [lerp(route[seg][0], route[seg + 1][0], u), lerp(route[seg][1], route[seg + 1][1], u)];
  coach(ctx, pos[0], pos[1], .22, t, { wheel: t * 6 });
  label(ctx, 'border', 700, 300, bx * (1 - clamp((t - (S[5] - .2)) / .15)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#e8d9b0'; ctx.fillRect(0, 1270, W, 700); lowerProps(ctx, 'map');
} });
// S06 L06: the heavy coach creeps up a hill; back wheel wobbles; a clock's hands race ahead on "slower"
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const d = S[6] - S[5], camX = 90 * t, dr = drift(t, 3), cam = zoomAt(560, 840, lerp(1.1, 1.22, ease(clamp(lt / d))), dr[0], dr[1]);
  countryside(ctx, cam, t, { camX, road: 1000 });
  applyCam(ctx, cam, 1);
  ctx.save(); ctx.translate(540, 1060); ctx.rotate(-.1); ctx.translate(-540, -1060);
  rig(ctx, 380, 1100, .85, t, { gait: .25, wheel: camX / 80, trunks: true, sag: 1, wob: 1, win: (c, i, wx, wy, ww, wh) => i === 1 ? kingInWindow(c, wx, wy, ww, wh, t) : shapes(c, wx, wy, ww, wh, 3) });
  ctx.restore();
  for (let i = 0; i < 3; i++) puff(ctx, 160 - i * 50, 1030 - i * 10, 30 + i * 8, t, '#efe3cf', 30 + i, .5);
  // clock on "slower": hands spin fast
  const ca = ramp(t, wt(6, 5) - .1, .3); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (ca > 0) { ctx.save(); ctx.translate(790, 420); ctx.scale(ca, ca); circle(ctx, 0, 0, 110); fillStroke(ctx, '#fffaf0', 10); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; line(ctx, Math.cos(a) * 85, Math.sin(a) * 85, Math.cos(a) * 98, Math.sin(a) * 98, 6); }
    const sp = (t - wt(6, 5)) * 7; line(ctx, 0, 0, Math.cos(sp - 1.57) * 80, Math.sin(sp - 1.57) * 80, 9, '#c8322c'); line(ctx, 0, 0, Math.cos(sp / 12 - 1.57) * 55, Math.sin(sp / 12 - 1.57) * 55, 12); circle(ctx, 0, 0, 10); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
  lowFront(ctx, camX * .5);
} });
// S07 L07: a roadside waiting spot: faceless soldiers look around (question marks) and march off; then the coach rolls past alone on "alone"
SHOTS.push({ start: S[6], end: S[7], tr: 'cut', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 3), pan = ease(clamp((t - wt(7, 7)) / 1.0)), cam = zoomAt(lerp(460, 640, pan), 860, lerp(1.2, 1.05, pan), dr[0], dr[1]);
  countryside(ctx, cam, t, { camX: 0, road: 1000 });
  applyCam(ctx, cam, 1);
  house(ctx, -80, 990, 300, 260, { wins: 2, door: true, roof: '#8a5a3a' });   // a roadside inn
  const conf = ramp(t, wt(7, 6) - .1, .3), leave = clamp((t - wt(7, 7)) / 1.6);
  for (let i = 0; i < 3; i++) {
    const x = 300 + i * 130 - leave * 900, walking = leave > 0;
    drawStick(ctx, { x, y: 985, s: 240, sil: '#2f3e7a', legs: walking ? walkLegs(t + i) : undefined, arms: walking ? walkArms(t + i) : { L: [.3, -.1], R: [conf > .5 && i === 1 ? 2.3 : .3, .3] }, headTilt: conf * .15 * (i % 2 ? 1 : -1) });
    const [hx, hy] = headOf(x, 985, 240); ctx.fillStyle = '#2f3e7a'; rrect(ctx, hx - 40, hy - 80, 80, 44, 6); ctx.fill();   // plain shako shape
    if (conf > 0 && leave < .3) text(ctx, '?', hx + 20, hy - 120 - 10 * Math.sin(t * 6 + i), 80 * conf, '#fff', INK, 12);
  }
  const p = clamp((t - wt(7, 8)) / (S[7] - wt(7, 8) + .3)), x = lerp(-700, 520, easeOut(p));
  if (p > 0) rig(ctx, x, 1090, .72, t, { wheel: x / 45, trunks: true, win: (c, i, wx, wy, ww, wh) => i === 1 ? kingInWindow(c, wx, wy, ww, wh, t) : shapes(c, wx, wy, ww, wh, 3) });
  lowFront(ctx, 0);
} });
// S08 L08: a small town square in warm evening light; the coach rolls in and stops on "stopped"; labels June 1791 and the town
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const d = S[8] - S[7], dr = drift(t, 3), cam = zoomAt(560, 860, lerp(1.0, 1.15, ease(clamp(lt / d))), dr[0], dr[1]);
  townSquare(ctx, cam, t, {});
  applyCam(ctx, cam, 1);
  const stopT = wt(8, 6), p = clamp((t - S[7] + .2) / (stopT - S[7] + .2)), x = lerp(-600, 300, easeOut(p)), jolt = t > stopT ? Math.sin((t - stopT) * 20) * 6 * Math.exp(-(t - stopT) * 5) : 0;
  rig(ctx, x, 1090, .75, t, { gait: 1 - p, wheel: x / 45, trunks: true, bob: jolt, win: (c, i, wx, wy, ww, wh) => i === 1 ? kingInWindow(c, wx, wy, ww, wh, t) : shapes(c, wx, wy, ww, wh, 3) });
  label(ctx, 'June 1791', 108, 384, ramp(t, wt(8, 3), .25) * (1 - clamp((t - (wt(8, 9) - .1)) / .15)));
  label(ctx, 'Sainte-Menehould', 108, 384, ramp(t, wt(8, 9), .25) * (1 - clamp((t - (S[8] - .2)) / .15)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#b89568'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(80,50,30,.18)'; for (let y = 1290; y < 1920; y += 60) for (let x = ((y / 60) % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 62, 40); lowerProps(ctx, 'cobble');
} });
// S09 L09: Drouet, the postmaster, steps to the coach window and looks at the servant's face; push in on "face"
SHOTS.push({ start: S[8], end: S[9], tr: 'cut', draw(ctx, lt, t) {
  const push = ease(clamp((t - wt(9, 7) + .2) / .7)), dr = drift(t, 3), cam = zoomAt(lerp(560, 680, push), lerp(760, 640, push), lerp(1.05, 1.55, push) + lt * .02, dr[0], dr[1]);
  townSquare(ctx, cam, t, { houses: [[-500, 360, 420], [-100, 300, 380], [1100, 320, 420]] });
  applyCam(ctx, cam, 1);
  // the relay stable door with a horse looking out
  rrect(ctx, -80, 560, 300, 430, 10); fillStroke(ctx, '#8a5530', 7); rrect(ctx, -40, 640, 220, 350, [100, 100, 0, 0]); fillStroke(ctx, '#3a2418', 6);
  horse(ctx, 0, 1040, .7, t, { gait: 0, col: '#9a6a3c' });
  coach(ctx, 760, 1090, 1.05, t, { trunks: true, win: (c, i, wx, wy, ww, wh) => i === 0 ? kingInWindow(c, wx, wy, ww, wh, t, { look: [-.6, 0], blink: (lt > 1.9 && lt < 2.0) ? 1 : 0 }) : shapes(c, wx, wy, ww, wh, 2) });
  const walk = clamp((t - S[8]) / 1.1), x = lerp(150, 420, easeOut(walk)), moving = walk < 1;
  drawStick(ctx, C(DROUET, { x, y: 1010, s: 430, legs: moving ? walkLegs(t) : undefined, arms: moving ? walkArms(t) : { L: [.3, -.1], R: [.95, -2.0] }, lean: push * .06,
    face: { eyes: push > .3 ? 'wide' : 'normal', look: [.9, -.15], mouth: 'flat', browUp: push } }));
  label(ctx, 'postmaster', 108, 384, ramp(t, wt(9, 2), .25) * (1 - clamp((t - (wt(9, 7) - .2)) / .15)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#b89568'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(80,50,30,.18)'; for (let y = 1290; y < 1920; y += 60) for (let x = ((y / 60) % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 62, 40); lowerProps(ctx, 'cobble');
} });
// S10 L10: the coach pulls away; on "raised" Drouet throws up his arms and runs the other way toward the town hall
SHOTS.push({ start: S[9], end: S[10], tr: 'whip', draw(ctx, lt, t) {
  const d = S[10] - S[9], dr = drift(t, 3), cam = zoomAt(540, 820, lerp(1.15, 1.02, ease(clamp(lt / d))), dr[0] - lt * 30, dr[1]);
  townSquare(ctx, cam, t, {});
  applyCam(ctx, cam, 1);
  const go = clamp((t - wt(10, 3)) / 2.2), x = lerp(420, 1700, easeIn(go));
  rig(ctx, x, 1090, .7, t, { gait: go, wheel: x / 45, trunks: true });
  if (go > 0) puff(ctx, x - 250, 1060, 50, t, '#efe3cf', 7, .6 * (1 - go));
  const al = ramp(t, wt(10, 6) - .1, .25), run = clamp((t - wt(10, 6)) / 1.2), dx = lerp(300, -120, run);
  drawStick(ctx, C(DROUET, { x: dx, y: 1010, s: 380, flip: run > 0 ? -1 : 1, legs: run > 0 ? walkLegs(t, 14, .8) : undefined, arms: al > 0 ? { L: [2.6, .3], R: [2.6, .3] } : { L: [.3, -.1], R: [.3, -.1] },
    face: { eyes: 'wide', look: [.8, -.2], mouth: 'o', browUp: 1 } }));
  if (al > 0) burst(ctx, dx + 20, 520, 70 * al, 10, '#ffd23a', 3);
  if (al > 0) text(ctx, '!', dx + 20, 522, 80 * al, INK, '#ffd23a', 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#b89568'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(80,50,30,.18)'; for (let y = 1290; y < 1920; y += 60) for (let x = ((y / 60) % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 62, 40); lowerProps(ctx, 'cobble');
} });
// S11 L11: moonlit woods; Drouet and one faceless companion gallop along a narrow path
function woods(ctx, cam, t, camX) {
  applyCam(ctx, cam, .15); drawSky(ctx, '#2c4a94', '#6f8fd0', -600, 820);
  applyCam(ctx, cam, .2); moon(ctx, 820, 280, 52); for (let i = 0; i < 24; i++) { const R = rng(i + 7); circle(ctx, R() * 1100, R() * 640, 3); ctx.fillStyle = 'rgba(255,255,230,.8)'; ctx.fill(); }
  applyCam(ctx, cam, .5); for (let i = -4; i < 18; i++) { const x = ((i * 110 - camX * .3) % 2200 + 2200) % 2200 - 600; ctx.fillStyle = '#2f5a6a'; ctx.beginPath(); ctx.moveTo(x, 860); ctx.lineTo(x + 55, 560 + (i * 37 % 80)); ctx.lineTo(x + 110, 860); ctx.closePath(); ctx.fill(); }
  applyCam(ctx, cam, 1); ctx.fillStyle = '#3d6b52'; ctx.fillRect(-1600, 840, 4400, 2400); ctx.fillStyle = '#9a8a6a'; ctx.fillRect(-1600, 960, 4400, 110);
  for (let i = -2; i < 14; i++) { const x = ((i * 190 - camX * .8) % 2600 + 2600) % 2600 - 700, h = 300 + (i * 53 % 120); rrect(ctx, x - 14, 900 - h * .4, 28, h * .4 + 50, 6); fillStroke(ctx, '#5a3a24', 5); ctx.beginPath(); ctx.moveTo(x - 90, 900 - h * .35); ctx.lineTo(x, 900 - h - 80); ctx.lineTo(x + 90, 900 - h * .35); ctx.closePath(); fillStroke(ctx, '#2e7a52', 6); }
}
function rider(ctx, x, y, s, t, o = {}) {   // horse with a rider; o.drouet = Drouet with face, else a faceless companion
  horse(ctx, x, y, s, t, { gait: 1, col: o.col || '#6b4a30', ph: o.ph || 0 });
  const by = y - 200 * s - Math.abs(Math.sin(t * 14 + (o.ph || 0))) * 10 * s;
  if (o.drouet) drawStick(ctx, C(DROUET, { x: x + 10 * s, y: by + 60 * s, s: 260 * s, shadow: false, lean: .25, arms: { L: [1.3, -.9], R: [1.4, -1.0] }, legs: { L: [1.2, -1.3], R: [1.1, -1.2] }, face: { eyes: 'normal', look: [.9, 0], mouth: 'flat', browAng: .25 } }));
  else drawStick(ctx, { x: x + 10 * s, y: by + 60 * s, s: 260 * s, sil: '#2a2440', shadow: false, lean: .25, arms: { L: [1.3, -.9], R: [1.4, -1.0] }, legs: { L: [1.2, -1.3], R: [1.1, -1.2] } });
}
SHOTS.push({ start: S[10], end: S[11], tr: 'cut', draw(ctx, lt, t) {
  const d = S[11] - S[10], camX = 700 * t, dr = drift(t, 4), cam = zoomAt(560, 800, lerp(1.25, 1.05, ease(clamp(lt / d))), dr[0], dr[1]);
  woods(ctx, cam, t, camX);
  applyCam(ctx, cam, 1);
  const co = ramp(t, wt(11, 1), .4);
  rider(ctx, lerp(-300, 240, co), 1050, 1.0, t, { ph: 2 });
  rider(ctx, 600, 1060, 1.1, t, { drouet: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0); streaks(ctx, 330, 700, .5, 160);
  lowFront(ctx, camX * .5, 1);
} });
// S12 L12: a sleeping town at night; the coach stands by the houses at the top of the town; the two riders walk their horses past it; labels Varennes, 11:30 pm
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const d = S[12] - S[11], dr = drift(t, 3), cam = zoomAt(lerp(460, 620, ease(clamp(lt / d))), 840, lerp(1.0, 1.14, ease(clamp(lt / d))), dr[0], dr[1]);
  townSquare(ctx, cam, t, { night: 1 });
  applyCam(ctx, cam, 1);
  rig(ctx, 520, 1090, .66, t, { gait: 0, trunks: true, lamp: 1, night: 1, win: (c, i, wx, wy, ww, wh) => i === 1 ? kingInWindow(c, wx, wy, ww, wh, t) : shapes(c, wx, wy, ww, wh, 3) });
  const w = clamp((t - S[11]) / d);
  for (const [k, dro] of [[0, false], [1, true]]) {
    const x = lerp(-250 - k * 160, 700 - k * 160, w), y = 1140 + k * 14;
    horse(ctx, x, y, .62, t, { gait: .3, col: dro ? '#6b4a30' : '#4a3424', ph: k });
    const by = y - 200 * .62;
    if (dro) drawStick(ctx, C(DROUET, { x: x + 6, y: by + 38, s: 165, shadow: false, arms: { L: [1.3, -.9], R: [1.4, -1.0] }, legs: { L: [1.2, -1.3], R: [1.1, -1.2] }, face: { eyes: 'normal', look: [.8, -.2], mouth: 'flat' } }));
    else drawStick(ctx, { x: x + 6, y: by + 38, s: 165, sil: '#2a2440', shadow: false, arms: { L: [1.3, -.9], R: [1.4, -1.0] }, legs: { L: [1.2, -1.3], R: [1.1, -1.2] } });
  }
  label(ctx, 'Varennes', 108, 384, ramp(t, wt(12, 5), .25) * (1 - clamp((t - (S[12] - .2)) / .15)));
  label(ctx, '11:30 pm', 108, 480, ramp(t, wt(12, 8), .25) * (1 - clamp((t - (S[12] - .2)) / .15)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#4a5270'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 1290; y < 1920; y += 60) for (let x = ((y / 60) % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 62, 40); lowerProps(ctx, 'cobble', 0, 1);
} });
// S13 L13: the stone bridge at night; Drouet and the companion push the furniture cart across it; it tips on "blocked"; the furniture pops up on "furniture"
function bridgeScene(ctx, cam, t) {
  applyCam(ctx, cam, .15); drawSky(ctx, '#2c4a94', '#7a96d2', -600, 760);
  applyCam(ctx, cam, .2); moon(ctx, 860, 250, 50);
  applyCam(ctx, cam, .5); for (let i = -3; i < 12; i++) { const x = i * 130; ctx.fillStyle = '#47507e'; ctx.fillRect(x, 560 - (i * 53 % 70), 110, 300); if (i % 3 === 0) { ctx.fillStyle = '#ffd77a'; ctx.fillRect(x + 40, 610 - (i * 53 % 70), 20, 26); } }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#3a6fa8'; ctx.fillRect(-1600, 780, 4400, 2400);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 20; i++) { const R = rng(i + 30); ctx.fillRect(((R() * 2200 + t * 30) % 2200) - 600, 1100 + R() * 700, 80, 6); }
  ctx.beginPath(); ctx.moveTo(-600, 1000); ctx.lineTo(1700, 1000); ctx.lineTo(1700, 1080); for (const ax of [1300, 800, 300, -200]) { ctx.lineTo(ax + 200, 1080); ctx.arc(ax, 1080 + 200, 200, 0, Math.PI, true); } ctx.lineTo(-600, 1080); ctx.closePath(); fillStroke(ctx, '#b8ad98', 7);
  ctx.fillStyle = 'rgba(40,30,60,.18)'; ctx.fillRect(-600, 1040, 2300, 40);
  for (let x = -600; x < 1700; x += 70) { rrect(ctx, x, 950, 40, 50, 4); fillStroke(ctx, '#c9bfa9', 5); }
  lantern(ctx, 160, 820, 1, t); line(ctx, 160, 840, 160, 1000, 8, '#3a3040');
}
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const d = S[13] - S[12], dr = drift(t, 3), cam = zoomAt(560, 820, lerp(1.15, 1.32, ease(clamp(lt / d))), dr[0], dr[1]);
  bridgeScene(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const roll = clamp((t - S[12]) / (wt(13, 2) - S[12] + .2)), tip = ramp(t, wt(13, 2), .35), x = lerp(-300, 560, easeOut(roll));
  furnitureCart(ctx, x, 1000, .95, tip, ramp(t, wt(13, 11) - .15, .4) * .5 + .5);
  drawStick(ctx, C(DROUET, { x: x - 330, y: 1000, s: 300, lean: .25 * (1 - tip), legs: roll < 1 ? walkLegs(t, 12) : undefined, arms: { L: { ik: [.42, -.52] }, R: { ik: [.44, -.5] } }, face: { eyes: 'normal', look: [.9, 0], mouth: 'flat', browAng: .25 } }));
  drawStick(ctx, { x: x + 330, y: 1000, s: 290, flip: -1, sil: '#2a2440', lean: -.2 * (1 - tip), legs: roll < 1 ? walkLegs(t + 1, 12) : undefined, arms: { L: { ik: [.42, -.5] }, R: { ik: [.44, -.5] } } });
  if (tip > 0 && tip < 1) puff(ctx, x, 990, 80, t, '#d8d0c0', 9, .8 * (1 - tip));
} });
// S14 L14: a street under a stone arch at night; a few faceless townsmen with long guns held upright step in front of the coach on "stopped"
function streetArch(ctx, cam, t) {
  townSquare(ctx, cam, t, { night: 1, houses: [[-500, 360, 420], [1000, 360, 420]] });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#a89c88'; ctx.beginPath(); ctx.moveTo(-300, 990); ctx.lineTo(-300, 380); ctx.lineTo(1380, 380); ctx.lineTo(1380, 990); ctx.lineTo(1040, 990); ctx.lineTo(1040, 640); ctx.arc(540, 640, 500, 0, Math.PI, true); ctx.lineTo(40, 990); ctx.closePath(); fillStroke(ctx, '#a89c88', 7);
  ctx.fillStyle = 'rgba(40,30,60,.15)'; for (let y = 400; y < 990; y += 60) for (let x = -300 + ((y / 60) % 2) * 50; x < 1380; x += 100) { ctx.fillRect(x, y, 90, 4); }
  lantern(ctx, 80, 560, .9, t); lantern(ctx, 1000, 560, .9, t);
}
SHOTS.push({ start: S[13], end: S[14], tr: 'cut', draw(ctx, lt, t) {
  const d = S[14] - S[13], dr = drift(t, 3), cam = zoomAt(540, 840, lerp(1.02, 1.16, ease(clamp(lt / d))), dr[0], dr[1]);
  streetArch(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const stopT = wt(14, 4), p = clamp((t - S[13] + .5) / (stopT - S[13] + .5)), x = lerp(-300, 330, easeOut(p)), jolt = t > stopT ? Math.sin((t - stopT) * 22) * 8 * Math.exp(-(t - stopT) * 5) : 0;
  rig(ctx, x, 1060, .56, t, { gait: 1 - p, wheel: x / 40, trunks: true, lamp: 1, night: 1, bob: jolt });
  const st = ramp(t, wt(14, 1) - .1, .5);
  for (let i = 0; i < 4; i++) { const tx = lerp(1250 + i * 60, 780 + i * 80, easeOut(st)), ty = 1000 + (i % 2) * 14;
    drawStick(ctx, { x: tx, y: ty, s: 250, flip: -1, sil: '#2f2a48', legs: st < 1 ? walkLegs(t + i, 10) : undefined, arms: { L: [.3, -.1], R: [.6, -1.5] } });
    line(ctx, tx - 40, ty - 90, tx - 36, ty - 300, 9, '#2f2a48'); }
  if (t > stopT) burst(ctx, x + 330, 760, 55 * ramp(t, stopT, .2) * (1 - ramp(t, stopT + .45, .3)), 9, '#ffd23a', 4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#4a5270'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 1290; y < 1920; y += 60) for (let x = ((y / 60) % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 62, 40); lowerProps(ctx, 'cobble', 0, 1);
} });
// S15 L15: at the coach door under the arch: the governess protests from the window, the king beside her; Drouet, arms folded, doubts her
SHOTS.push({ start: S[14], end: S[15], tr: 'cut', draw(ctx, lt, t) {
  const d = S[15] - S[14], dr = drift(t, 3), pan = ease(clamp(lt / d)), cam = zoomAt(lerp(520, 580, pan), 760, 1.12 + lt * .03, dr[0], dr[1]);
  streetArch(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const ins = ramp(t, wt(15, 2), .3);
  coach(ctx, 420, 1090, 1.35, t, { trunks: false, night: 1, lamp: 1, win: (c, i, wx, wy, ww, wh) => {
    if (i === 0) drawStick(c, C(GOV, { x: wx + ww * .5, y: wy + wh * 1.3, s: 150, shadow: false, arms: { L: [.2, -.1], R: [lerp(.2, 2.2, ins), -.3] }, face: { eyes: 'smug', look: [.7, -.1], mouth: 'smirk', browUp: ins } }));
    else kingInWindow(c, wx, wy, ww, wh, t, { look: [.5, .3] }); } });
  drawStick(ctx, C(DROUET, { x: 830, y: 1010, s: 360, flip: -1, arms: { L: [.95, -2.1], R: [.95, -2.1] }, face: { eyes: 'half', look: [.7, 0], mouth: 'flat', browOne: 1 } }));
  label(ctx, 'baroness?', 560, 330, ramp(t, wt(15, 6), .25) * (1 - clamp((t - (S[15] - .2)) / .15)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#4a5270'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 1290; y < 1920; y += 60) for (let x = ((y / 60) % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 62, 40); lowerProps(ctx, 'cobble', 0, 1);
} });
// S16 L16: lamp-lit parlour in the house: the king sets down the bag and nods; the crown marker returns on "admitted" (Drouet is not in the room)
function parlour(ctx, cam, t) {
  applyCam(ctx, cam, .4); ctx.fillStyle = '#e9c98f'; ctx.fillRect(-800, -600, 2700, 2200); ctx.fillStyle = 'rgba(160,100,50,.15)'; for (let x = -800; x < 1900; x += 110) ctx.fillRect(x, -600, 50, 2200);
  rrect(ctx, 720, 240, 260, 330, 16); fillStroke(ctx, '#2c4a94', 9); moon(ctx, 850, 330, 30); line(ctx, 850, 240, 850, 570, 8); line(ctx, 720, 405, 980, 405, 8);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#9a6238'; ctx.fillRect(-800, 1000, 2700, 1200); ctx.fillStyle = 'rgba(80,40,20,.2)'; for (let x = -800; x < 1900; x += 130) ctx.fillRect(x, 1000, 7, 1200);
  rrect(ctx, 80, 230, 170, 140, 10); fillStroke(ctx, '#d9b36a', 7); ctx.fillStyle = '#7a9bd0'; ctx.fillRect(98, 248, 134, 104);
  rrect(ctx, -60, 820, 300, 30, 6); fillStroke(ctx, '#7b4a28', 6); for (const lx of [-40, 210]) { rrect(ctx, lx, 845, 16, 160, 4); fillStroke(ctx, '#6b3e22', 5); }   // side table
  lantern(ctx, 540, 360, 1.2, t);
}
SHOTS.push({ start: S[15], end: S[16], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(520, 660, 1.35 + lt * .06, dr[0], dr[1]);
  parlour(ctx, cam, t); applyCam(ctx, cam, 1);
  const ad = ramp(t, wt(16, 6) - .1, .3), nod = Math.sin(clamp((t - wt(16, 6)) / .5) * Math.PI) * .12, put = ramp(t, wt(16, 0), .4);
  drawStick(ctx, C(KING, { x: 520, y: 1000, s: 500, headTilt: nod, prop: put < .5 ? bag : undefined, arms: { L: put < .5 ? { ik: [-.05, -.42] } : [.3, -.1], R: [.3, -.1] }, face: { eyes: ad > .5 ? 'half' : 'normal', look: [0, .2], mouth: 'flat', browAng: -.15 } }));
  if (put >= .5) { ctx.save(); ctx.translate(100, 775); ctx.scale(420, 420); bag(ctx, 'L', [0, 0], 0, 1); ctx.restore(); }
  const [hx, hy] = headOf(520, 1000, 500);
  crownMark(ctx, hx, hy - 160, 58, ad * (.8 + .2 * Math.sin(t * 5)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#7a4a28'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(40,20,10,.2)'; for (let x = 0; x < W; x += 130) ctx.fillRect(x, 1270, 7, 700); lowerProps(ctx, 'floor');
} });
// S17 L17: Drouet holds up a banknote; it rises beside the king's face in a window frame; on "banknote" the portrait glows: the same face
SHOTS.push({ start: S[16], end: S[17], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 2), cam = zoomAt(540, 760, 1.08 + lt * .035, dr[0], dr[1]);
  townSquare(ctx, cam, t, { houses: [[-500, 360, 420], [-100, 300, 380], [300, 300, 360], [700, 320, 420], [1100, 320, 420]] });
  applyCam(ctx, cam, 1);
  const up = ramp(t, wt(17, 9) - .2, .5), gl = ramp(t, wt(17, 13) - .1, .35);
  const a1 = lerp(.5, 2.2, up), a2 = lerp(-.3, .05, up), eX = .1 + Math.sin(a1) * .14, eY = -.535 + Math.cos(a1) * .14, hX = 280 + (eX + Math.sin(a1 + a2) * .13) * 440, hY = 1010 + (eY + Math.cos(a1 + a2) * .13) * 440;
  drawStick(ctx, C(DROUET, { x: 280, y: 1010, s: 440, arms: { L: [.3, -.1], R: [a1, a2] }, face: { eyes: 'normal', look: [.9, -.3], mouth: gl > .5 ? 'smile' : 'flat', browUp: .5 } }));
  rrect(ctx, 620, 380, 330, 420, 24); fillStroke(ctx, '#5b4c50', 12); ctx.save(); rrect(ctx, 640, 400, 290, 380, 16); ctx.clip(); ctx.fillStyle = '#f5d98a'; ctx.fillRect(640, 400, 290, 380);
  drawStick(ctx, C(KING, { x: 785, y: 1000, s: 420, shadow: false, face: { eyes: 'normal', look: [-.5, 0], mouth: 'flat' } })); ctx.restore();
  rrect(ctx, 640, 400, 290, 380, 16); fillStroke(ctx, null, 8);
  const nw = lerp(200, 300, up), nx = hX + nw * .25, ny = hY - nw * .28;
  bankNote(ctx, nx, ny, nw, lerp(.4, -.08, up), gl);
  circle(ctx, hX, hY, .03 * 440); ctx.fillStyle = INK; ctx.fill();
  if (gl > 0) { ctx.save(); ctx.globalAlpha = gl; ctx.setLineDash([16, 12]); line(ctx, nx + 40, ny, 740, 560, 7, '#ffd23a'); ctx.setLineDash([]); ctx.restore(); sparkle(ctx, nx + 110, ny - 110, 40 * gl, gl); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#b89568'; ctx.fillRect(0, 1270, W, 700); ctx.fillStyle = 'rgba(80,50,30,.18)'; for (let y = 1290; y < 1920; y += 60) for (let x = ((y / 60) % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 62, 40); lowerProps(ctx, 'cobble');
} });

// ---------- sound ----------
sfx('pressure_creak', wt(3, 8), .3);        // springs sag under the load
sfx('map_blip', wt(5, 5), .25);             // fortress pops up
sfx('clock_tick_fast', wt(6, 5), .3);       // the clock races
sfx('soft_thud', wt(8, 6), .3);             // the coach stops in the town
sfx('whoosh_fast', wt(10, 6), .25);         // Drouet runs off
sfx('blocks_tumble', wt(13, 2), .35);       // cart tipped across the bridge
sfx('soft_thud', wt(14, 4), .35);           // the townsmen stop the coach
sfx('soft_chime', wt(16, 6), .25);          // the king admits it
sfx('paper_flap', wt(17, 9), .3);           // the banknote comes up
sfx('sparkle_soft', wt(17, 13), .3);        // the portrait glows
bed('farm_birds', S[2], S[9], .12);
bed('wind_soft', S[10], S[14], .15);
tension(S[10], S[14]);                       // L11-L14: the night ride, the bridge and the stop
