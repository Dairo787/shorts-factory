// ---------- Why A Mirror Swaps Left And Right But Not Up And Down (StickFolkFacts, everyday) ----------
// One cut per script line (L10 and L11 share a shot). Every action is anchored to a word with wt(line, word).
// Cast (faces): YOU (green shirt, yellow cap) and PLATO (toga, laurel). The reflection is YOU, drawn as a reflection.
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];

// ---- cast ----
const YOU = { cols: ['#3fa35b', '#3fa35b'], hat: 'none', belt: false };
const CAPC = '#f5c518', BAND = '#e0392f';
const headOf = (x, y, s) => ({ hx: x, hy: y - .765 * s, hr: .19 * s });
function capBack(ctx, hx, hy, hr) {  // the cap seen from behind: dome and the strap gap
  ctx.beginPath(); ctx.arc(hx, hy - hr * .05, hr * 1.04, Math.PI + .12, -.12); ctx.closePath(); fillStroke(ctx, CAPC, hr * .06);
  rrect(ctx, hx - hr * .22, hy - hr * .3, hr * .44, hr * .2, hr * .08); fillStroke(ctx, '#e0a80e', hr * .04);
  circle(ctx, hx, hy - hr * 1.07, hr * .1); fillStroke(ctx, CAPC, hr * .05);
}
// YOU seen from behind: the house body, then a plain head (no face) and the back of the cap
function youBack(ctx, o) {
  drawStick(ctx, C(YOU, Object.assign({ face: { eyes: 'normal' } }, o)));
  const { hx, hy, hr } = headOf(o.x, o.y, o.s);
  circle(ctx, hx, hy, hr); fillStroke(ctx, HEAD, o.s * .017);
  ctx.save(); circle(ctx, hx, hy, hr); ctx.clip(); ctx.fillStyle = HEAD_SH; ctx.fillRect(hx + hr * .45, hy - hr, hr, hr * 2); ctx.restore();
  circle(ctx, hx, hy, hr); fillStroke(ctx, null, o.s * .017);
  capBack(ctx, hx, hy, hr);
}
// YOU seen from the front (also the reflection): cap with the brim to the side the face turns
function youFront(ctx, o) {
  drawStick(ctx, C(YOU, o));
  const ln = o.lean || 0, hr = .19 * o.s, hx = o.x + Math.sin(ln) * .765 * o.s, hy = o.y - Math.cos(ln) * .765 * o.s;
  ctx.save(); if ((o.face && o.face.turn || 0) < 0) { ctx.translate(hx, 0); ctx.scale(-1, 1); ctx.translate(-hx, 0); }
  cap(ctx, hx, hy, hr, CAPC, o.s * .017); ctx.restore();
  if (o.mole) { circle(ctx, hx - hr * .5, hy + hr * .32, hr * .07); ctx.fillStyle = '#5a3a2a'; ctx.fill(); }
}
// red wristband on a hand point (hand of arm k of a figure at x, y, s, arm angles a)
function bandOn(ctx, p, s) { circle(ctx, p[0], p[1], .045 * s); fillStroke(ctx, BAND, .012 * s); }
const handPt = (x, y, s, side, a1, a2) => { const sx = x + side * .1 * s, sy = y - .535 * s; const ex = sx + side * Math.sin(a1) * .14 * s, ey = sy + Math.cos(a1) * .14 * s; const b = a1 + a2; return [ex + side * Math.sin(b) * .13 * s, ey + Math.cos(b) * .13 * s]; };

// ---- the room (wall, window, floor) and the wall mirror, face-on ----
const MIR = { x: 250, y: 250, w: 620, h: 760 };
function wall(ctx, t, tint = 0) {
  const g = ctx.createLinearGradient(0, -200, 0, 1300); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#ffd08a'); ctx.fillStyle = g; ctx.fillRect(-600, -600, 2300, 1900);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -600; x < 1700; x += 120) ctx.fillRect(x, -600, 50, 1900);  // wallpaper stripes
  ctx.fillStyle = '#c9814a'; ctx.fillRect(-600, 1150, 2300, 1200); ctx.fillStyle = 'rgba(80,40,10,.18)'; for (let x = -600; x < 1700; x += 140) ctx.fillRect(x, 1150, 8, 1200);  // wooden floor
  line(ctx, -600, 1150, 1700, 1150, 8);
  rrect(ctx, -600, 1080, 2300, 70, 0); fillStroke(ctx, '#fff3dc', 6);  // skirting board
  if (tint) wash(ctx, tint, '#9fd3ff');
}
function windowAt(ctx, x, y, w, h, t) {
  rrect(ctx, x - 14, y - 14, w + 28, h + 28, 14); fillStroke(ctx, '#fff8ee', 7);
  ctx.save(); rrect(ctx, x, y, w, h, 6); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3ea6ee'); g.addColorStop(1, '#c9ecfb'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  drawCloud(ctx, x + w * .35 + t * 6, y + h * .35, w * .22, 3); drawSun(ctx, x + w * .8, y + h * .25, w * .1, t, .6);
  ctx.fillStyle = '#5aa65a'; ellipse(ctx, x + w * .5, y + h * 1.05, w * .8, h * .25); ctx.fill();
  ctx.restore(); rrect(ctx, x, y, w, h, 6); fillStroke(ctx, null, 7); line(ctx, x + w / 2, y, x + w / 2, y + h, 7); line(ctx, x, y + h / 2, x + w, y + h / 2, 7);
}
function plant(ctx, x, y, s) {
  for (const [a, l] of [[-.5, 1], [-.15, 1.25], [.2, 1.1], [.55, .9]]) { ctx.save(); ctx.translate(x, y - 60 * s); ctx.rotate(a); ellipse(ctx, 0, -70 * s * l, 26 * s, 75 * s * l); fillStroke(ctx, '#3f9a4a', 5); line(ctx, 0, -10 * s, 0, -130 * s * l, 3, '#2d7a37'); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(x - 55 * s, y - 80 * s); ctx.lineTo(x + 55 * s, y - 80 * s); ctx.lineTo(x + 40 * s, y); ctx.lineTo(x - 40 * s, y); ctx.closePath(); fillStroke(ctx, '#e0632f', 6);
}
// the wall mirror seen face-on: frame, glass, and the mirror world drawn by fn inside it
function wallMirror(ctx, t, fn) {
  const { x, y, w, h } = MIR;
  rrect(ctx, x - 34, y - 34, w + 68, h + 68, 40); fillStroke(ctx, '#e8b64a', 8);
  rrect(ctx, x - 16, y - 16, w + 32, h + 32, 30); fillStroke(ctx, '#c98f2e', 5);
  ctx.save(); rrect(ctx, x, y, w, h, 24); ctx.clip();
  // the mirror world: the wall behind YOU (same room), seen far away
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f6e2b6'); g.addColorStop(1, '#efc98e'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let xx = x; xx < x + w; xx += 70) ctx.fillRect(xx, y, 30, h);
  rrect(ctx, x + w * .62, y + h * .14, w * .26, h * .24, 6); fillStroke(ctx, '#8fd0f2', 5);
  ctx.fillStyle = '#b8794a'; ctx.fillRect(x, y + h * .82, w, h * .2); line(ctx, x, y + h * .82, x + w, y + h * .82, 5);
  if (fn) fn(ctx);
  ctx.fillStyle = 'rgba(160,215,255,.16)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.moveTo(x + w * .08, y); ctx.lineTo(x + w * .26, y); ctx.lineTo(x, y + h * .34); ctx.lineTo(x, y + h * .12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + w * .34, y); ctx.lineTo(x + w * .4, y); ctx.lineTo(x, y + h * .52); ctx.lineTo(x, y + h * .44); ctx.closePath(); ctx.fill();
  ctx.restore();
  rrect(ctx, x, y, w, h, 24); fillStroke(ctx, null, 7);
}
// the behind-the-shoulder setup: room, mirror with the reflection, YOU from behind in the foreground.
// arms: { L, R } for both; o.refl / o.you: extra options; o.inMirror / o.front: extra drawing
const YX = 400, YY = 1975, YS = 760;                // YOU from behind (feet below the frame)
const RX = 540 + (YX - 540) * .55, RY = 1000, RS = 520;  // the reflection, further away
function behindShoulder(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .6); wall(ctx, t); windowAt(ctx, -170, 300, 300, 380, t); plant(ctx, 1000, 1080, 1.2);
  applyCam(ctx, cam, 1);
  wallMirror(ctx, t, ctx => {
    if (o.inMirrorBack) o.inMirrorBack(ctx);
    if (o.refl !== false) youFront(ctx, Object.assign({ x: RX, y: RY, s: RS, arms: o.arms, face: { eyes: 'normal', mouth: 'flat', look: [0, 0] } }, o.refl || {}));
    if (o.inMirror) o.inMirror(ctx);
  });
  youBack(ctx, Object.assign({ x: YX, y: YY, s: YS, arms: o.arms, shadow: false }, o.you || {}));
  if (o.front) o.front(ctx);
}
const RAISE = (p, k = 'R') => { const a = { L: [.3, -.1], R: [.3, -.1] }; a[k] = [lerp(.3, 2.75, p), lerp(-.1, -.35, p)]; return a; };

// ---- S01 (L01): the right hand goes up; the reflection lifts the hand on the same side, which is its left ----
SHOTS.push({ start: S[0], end: S[1], tr: 'cut', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 700, 1.04 + lt * .03, dr[0], dr[1]);
  const p = kf(t, [[0, .25], [wt(1, 2) + .25, 1, backOut]]);
  const arms = RAISE(p);
  behindShoulder(ctx, cam, t, { arms, refl: { face: { eyes: 'normal', mouth: 'flat', look: [.3, -.2], brow: true } },
    front: ctx => { bandOn(ctx, handPt(YX, YY, YS, 1, ...arms.R), YS); } ,
    inMirror: ctx => { bandOn(ctx, handPt(RX, RY, RS, 1, ...arms.R), RS); } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'your right', 640, 1600, ramp(t, wt(1, 2), .25));
  label(ctx, 'its left?', 640, 200, ramp(t, wt(1, 12), .25));
} });

// ---- S02 (L02): heads stay level, feet stay level: yellow line head to head, green line feet to feet ----
SHOTS.push({ start: S[1], end: S[2], draw(ctx, lt, t) {
  const d = S[2] - S[1], dr = drift(t, 3), cam = zoomAt(540, 760, 1.12 - .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  const arms = RAISE(1);
  behindShoulder(ctx, cam, t, { arms, front: ctx => {
    bandOn(ctx, handPt(YX, YY, YS, 1, ...arms.R), YS);
    const h1 = headOf(YX, YY, YS), h2 = headOf(RX, RY, RS), p = ramp(t, wt(2, 2), .5);
    if (p > 0) { ctx.save(); ctx.setLineDash([26, 18]); line(ctx, h1.hx + h1.hr * 1.1, h1.hy - h1.hr * .6, lerp(h1.hx + h1.hr * 1.1, h2.hx + h2.hr * 1.2, p), lerp(h1.hy - h1.hr * .6, h2.hy - h2.hr * .2, p), 12, '#ffd23a'); ctx.restore(); }
  }, inMirror: ctx => bandOn(ctx, handPt(RX, RY, RS, 1, ...arms.R), RS) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'head on top', 600, 200, ramp(t, wt(2, 2), .25));
} });

// ---- ancient scene: sky, hills, a small temple, an olive tree ----
const TOGA = { cols: ['#f7f3ea', '#f7f3ea'], hat: 'none', belt: false, outfit: (ctx, { tw, tTop }) => {
  ctx.strokeStyle = '#6a4bb8'; ctx.lineWidth = .05; ctx.beginPath(); ctx.moveTo(-tw, tTop - .02); ctx.lineTo(tw, -.3); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,100,80,.25)'; ctx.lineWidth = .008; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-.09 + i * .05, tTop + .1); ctx.quadraticCurveTo(-.05 + i * .05, -.4, -.08 + i * .05, -.28); ctx.stroke(); }
} };
function laurel(ctx, hx, hy, hr) {
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + sd * (.35 + i * .27), x = hx + Math.cos(a) * hr * .98, y = hy + Math.sin(a) * hr * .98; ellipse(ctx, x, y, hr * .16, hr * .07, a + sd * .9); fillStroke(ctx, '#5bb04a', hr * .03); }
}
function beard(ctx, hx, hy, hr) {
  ctx.beginPath(); ctx.moveTo(hx - hr * .78, hy + hr * .35); ctx.quadraticCurveTo(hx - hr * .6, hy + hr * 1.3, hx, hy + hr * 1.35); ctx.quadraticCurveTo(hx + hr * .6, hy + hr * 1.3, hx + hr * .78, hy + hr * .35);
  ctx.quadraticCurveTo(hx, hy + hr * .75, hx - hr * .78, hy + hr * .35); ctx.closePath(); fillStroke(ctx, '#b9b2a6', hr * .07);
}
function handMirror(ctx, x, y, r, ang) {  // round polished metal mirror on a short handle
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rrect(ctx, -r * .12, 0, r * .24, r * .9, r * .1); fillStroke(ctx, '#9b6a2f', r * .07);
  circle(ctx, 0, -r, r); fillStroke(ctx, '#e7c27a', r * .08); circle(ctx, 0, -r, r * .78); fillStroke(ctx, '#fbe6b0', r * .05);
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ellipse(ctx, -r * .3, -r * 1.3, r * .18, r * .08, -.6); ctx.fill();
  ctx.restore();
}
function plato(ctx, x, y, s, o = {}) {
  drawStick(ctx, C(TOGA, Object.assign({ x, y, s }, o)));
  const { hx, hy, hr } = headOf(x, y, s);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(o.headTilt || 0); ctx.translate(-hx, -hy);
  beard(ctx, hx + (o.face && o.face.turn || 0) * .06 * s, hy, hr); laurel(ctx, hx, hy, hr); ctx.restore();
}
function greekBG(ctx, cam, t) {
  applyCam(ctx, cam, .1); drawSky(ctx, '#3ea6ee', '#d9f1fb', -500, 1000); drawSun(ctx, 820, 280, 80, t, 1);
  drawCloud(ctx, 200 + t * 8, 330, 90, 4); drawCloud(ctx, 700 + t * 5, 180, 70, 6);
  applyCam(ctx, cam, .35);
  ctx.fillStyle = '#8fc06a'; ctx.beginPath(); ctx.moveTo(-600, 900); for (let x = -600; x <= 1700; x += 40) ctx.lineTo(x, 760 - 60 * Math.sin(x * .004) - 30 * Math.sin(x * .011)); ctx.lineTo(1700, 900); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.5)'; ctx.stroke();
  applyCam(ctx, cam, .7);
  // temple
  const tx = 600, base = 900;
  rrect(ctx, tx - 260, base - 30, 520, 40, 4); fillStroke(ctx, '#f4efe2', 6); rrect(ctx, tx - 230, base - 60, 460, 34, 4); fillStroke(ctx, '#f4efe2', 6);
  for (let i = 0; i < 5; i++) { const cx = tx - 190 + i * 95; rrect(ctx, cx - 24, base - 360, 48, 300, 4); fillStroke(ctx, '#fbf8ef', 6); for (let k = -1; k <= 1; k++) line(ctx, cx + k * 11, base - 350, cx + k * 11, base - 70, 3, 'rgba(120,110,90,.35)'); }
  rrect(ctx, tx - 240, base - 400, 480, 44, 4); fillStroke(ctx, '#f4efe2', 6);
  path(ctx, [[tx - 260, base - 400], [tx, base - 520], [tx + 260, base - 400]]); fillStroke(ctx, '#f4efe2', 6);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d8c48a'; ctx.fillRect(-600, 900, 2300, 1300); line(ctx, -600, 900, 1700, 900, 6);
  ctx.fillStyle = 'rgba(160,130,70,.25)'; for (let i = 0; i < 14; i++) ctx.fillRect(-500 + i * 170, 900 + (i % 3) * 140 + 60, 90, 10);
  // olive tree
  rrect(ctx, 85, 620, 30, 300, 10); fillStroke(ctx, '#7b5132', 6);
  for (const [x, y, r] of [[40, 600, 80], [150, 570, 90], [100, 500, 80]]) { circle(ctx, x, y, r); fillStroke(ctx, '#7ca04a', 7); }
  for (let i = 0; i < 6; i++) { circle(ctx, 30 + i * 30, 540 + (i % 2) * 70, 9); ctx.fillStyle = '#4c5a2a'; ctx.fill(); }
}

// ---- S03 (L03): Plato in front of a temple, puzzling over his hand mirror ----
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const d = S[3] - S[2], dr = drift(t, 3), cam = zoomAt(560, 800, 1 + .1 * ease(clamp(lt / d)), dr[0] + 40 * ease(clamp(lt / d)), dr[1]);
  greekBG(ctx, cam, t);
  const tilt = .08 * Math.sin(t * 1.7);
  const raiseM = ramp(t, wt(3, 8), .4);
  plato(ctx, 470, 1020, 620, { arms: { L: [.95, -2.1], R: [lerp(.4, 1.9, raiseM), lerp(-.2, -1.5, raiseM)] }, headTilt: tilt,
    face: { eyes: 'normal', look: [.8, -.4], mouth: 'flat', browOne: 1, turn: .3 },
    prop: (ctx, k, h, ang, side) => { if (k === 'R') handMirror(ctx, h[0], h[1], .09, -.5); } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'Plato', 110, 250, ramp(t, wt(3, 5), .25));
  label(ctx, '4th century BCE', 110, 340, ramp(t, wt(3, 2), .25));
} });

// ---- S04 (L04): rays of fire from his eye meet rays from the face at the mirror ----
SHOTS.push({ start: S[3], end: S[4], draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 2), cam = zoomAt(560, 560, 1.45 + .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  greekBG(ctx, cam, t);
  applyCam(ctx, cam, 1);
  const px = 400, py = 1020, s = 620;
  plato(ctx, px, py, s, { arms: { L: [.95, -2.1], R: [1.9, -1.5] }, face: { eyes: 'normal', look: [1, -.2], mouth: 'flat', browUp: 1, turn: .4 } });
  // his mirror, held out to the right at eye level
  const mx = 690, my = 540, mr = 68;
  handMirror(ctx, mx, my + mr, mr, 0);
  const eye = [px + (.072 + .024) * s, py - .77 * s];
  const face = [mx, my];
  // fire rays: from the eye (orange, on "fire"), and from the face in the mirror (red, on "face"), meeting in a spark
  const pe = ramp(t, wt(4, 3), .6), pf = ramp(t, wt(4, 8), .45);
  ctx.save(); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 120;
  for (const k of [-1, 0, 1]) if (pe > 0) line(ctx, eye[0], eye[1], lerp(eye[0], face[0] - 10, pe), lerp(eye[1], face[1] + k * 28, pe), 9, '#ff8a1f');
  for (const k of [-1, 1]) if (pf > 0) line(ctx, face[0] + 140, face[1] + k * 70, lerp(face[0] + 140, face[0] + 10, pf), lerp(face[1] + k * 70, face[1] + k * 18, pf), 9, '#e0392f');
  ctx.restore();
  if (pe > 0) { for (const k of [0, 1, 2]) { const a = t * 6 + k * 2.1; circle(ctx, eye[0] + 6 + Math.cos(a) * 6, eye[1] - 10 - ((t * 60 + k * 9) % 26), 6); ctx.fillStyle = '#ffb340'; ctx.fill(); } }
  const sp = ramp(t, wt(4, 7) + .2, .3); if (sp > 0) burst(ctx, face[0], face[1], 40 + 12 * Math.sin(t * 12), 9, '#ffd23a', 3);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'fire from the eye', 110, 1380, ramp(t, wt(4, 3), .25));
} });

// ---- S05 (L05): an arrow sign held up; in the glass it points the same way, up and then sideways ----
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(560, 650, 1.05 + lt * .03, dr[0], dr[1]);
  const rot = kf(t, [[wt(5, 7) - .15, Math.PI / 2], [wt(5, 7) + .4, 0, backOut]]);  // pointing right -> up
  const arms = { L: [.3, -.1], R: [2.2, -.6] };
  const sign = (ctx, x, y, sc) => {   // a board on a stick with a fat arrow; painted on both sides
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    rrect(ctx, -10, -40, 20, 200, 8); fillStroke(ctx, '#9b6a2f', 6);
    ctx.translate(0, -140); ctx.rotate(rot);
    rrect(ctx, -110, -110, 220, 220, 24); fillStroke(ctx, '#ffffff', 8);
    path(ctx, [[0, -88], [70, -10], [28, -10], [28, 80], [-28, 80], [-28, -10], [-70, -10]]); fillStroke(ctx, '#2f63c9', 7);
    ctx.restore();
  };
  behindShoulder(ctx, cam, t, { arms,
    inMirror: ctx => { const h = handPt(RX, RY, RS, 1, ...arms.R); sign(ctx, h[0], h[1], RS / YS); },
    front: ctx => { const h = handPt(YX, YY, YS, 1, ...arms.R); sign(ctx, h[0], h[1], 1); } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const ck = ramp(t, wt(5, 8), .3);
  if (ck > 0) for (const [x, y] of [[180, 300], [930, 300]]) { circle(ctx, x, y, 52 * (.8 + .2 * backOut(ck))); fillStroke(ctx, '#3fa35b', 7); ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 22, y + 2); ctx.lineTo(x - 5, y + 20); ctx.lineTo(x + 24, y - 18); ctx.stroke(); ctx.restore(); }
} });

// ---- S06 (L06): a mirror lying on the rug; the room (lamp, window, YOU's face) hangs upside down in it ----
SHOTS.push({ start: S[5], end: S[6], tr: 'whip', draw(ctx, lt, t) {
  const d = S[6] - S[5], dr = drift(t, 3), cam = zoomAt(560, 780, 1.04 + .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  const fl = ramp(t, wt(6, 9), .6);
  applyCam(ctx, cam, .6);
  const g = ctx.createLinearGradient(0, -300, 0, 560); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#ffd08a'); ctx.fillStyle = g; ctx.fillRect(-600, -600, 2300, 1200);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -600; x < 1700; x += 120) ctx.fillRect(x, -600, 50, 1200);
  windowAt(ctx, 640, 170, 230, 260, t);
  line(ctx, 300, -600, 300, 140, 6); circle(ctx, 300, 180, 40); fillStroke(ctx, '#ffe27a', 6);   // hanging lamp
  path(ctx, [[225, 180], [375, 180], [338, 112], [262, 112]]); fillStroke(ctx, '#e0392f', 6);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c9814a'; ctx.fillRect(-600, 560, 2300, 1800); line(ctx, -600, 560, 1700, 560, 8);
  for (let k = -8; k < 16; k++) { ctx.beginPath(); ctx.moveTo(540 + k * 40, 560); ctx.lineTo(540 + k * 200, 1950); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(80,40,10,.16)'; ctx.stroke(); }
  ellipse(ctx, 520, 820, 520, 190); fillStroke(ctx, '#2f63c9', 7); ellipse(ctx, 520, 820, 465, 160); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23a'; ctx.stroke();  // rug
  // the mirror on the floor (trapezoid in perspective); far edge at the top
  const q = [[200, 650], [780, 650], [880, 1000], [100, 1000]];
  path(ctx, [[184, 638], [796, 638], [902, 1014], [78, 1014]]); fillStroke(ctx, '#e8b64a', 7);
  ctx.save(); path(ctx, q); ctx.clip();
  // inside: the room upside down. The ceiling is the far, deep part; the lamp and window hang the wrong way up
  const g2 = ctx.createLinearGradient(0, 650, 0, 1000); g2.addColorStop(0, '#ffd08a'); g2.addColorStop(1, '#fff0cc'); ctx.fillStyle = g2; ctx.fillRect(60, 630, 860, 400);
  ctx.fillStyle = 'rgba(255,255,255,.2)'; for (let x = 60; x < 920; x += 90) ctx.fillRect(x, 630, 36, 400);
  const sy = .85 + .15 * fl;
  ctx.save(); ctx.translate(0, 650); ctx.scale(1, sy); ctx.translate(0, -650);
  // window upside down: grass at the top, sky below
  rrect(ctx, 560, 700, 200, 190, 6); fillStroke(ctx, '#fff8ee', 6);
  ctx.save(); rrect(ctx, 572, 712, 176, 166, 4); ctx.clip(); const g3 = ctx.createLinearGradient(0, 712, 0, 878); g3.addColorStop(0, '#c9ecfb'); g3.addColorStop(1, '#3ea6ee'); ctx.fillStyle = g3; ctx.fillRect(572, 712, 176, 166);
  ctx.fillStyle = '#5aa65a'; ellipse(ctx, 660, 705, 150, 40); ctx.fill(); ctx.restore(); line(ctx, 660, 712, 660, 878, 6); line(ctx, 572, 795, 748, 795, 6);
  // lamp upside down: cord rising from the near edge, bulb on top of the shade
  line(ctx, 330, 1000, 330, 860, 5); path(ctx, [[262, 860], [398, 860], [362, 920], [298, 920]]); ctx.save(); ctx.translate(0, 1780); ctx.scale(1, -1); path(ctx, [[262, 860], [398, 860], [362, 920], [298, 920]]); ctx.restore();
  path(ctx, [[262, 860], [398, 860], [364, 800], [296, 800]]); fillStroke(ctx, '#e0392f', 5); circle(ctx, 330, 790, 34); fillStroke(ctx, '#ffe27a', 5);
  ctx.restore();
  // YOU's face, upside down, peering in from the near right edge
  ctx.save(); ctx.translate(715, 650); ctx.rotate(Math.PI);
  youFront(ctx, { x: 0, y: 0, s: 300, arms: { L: [.3, -.1], R: [.3, -.1] }, face: { eyes: 'wide', mouth: 'o', look: [0, 0] }, shadow: false });
  ctx.restore();
  ctx.fillStyle = 'rgba(160,215,255,.2)'; ctx.fillRect(60, 630, 860, 400);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(320, 650); ctx.lineTo(380, 650); ctx.lineTo(250, 1000); ctx.lineTo(190, 1000); ctx.fill();
  ctx.restore();
  path(ctx, q); fillStroke(ctx, null, 7);
  // YOU standing at the near right corner, looking down into it
  youFront(ctx, { x: 915, y: 1030, s: 500, arms: { L: [.6, -.4], R: [.5, -.3] }, face: { eyes: fl > 0 ? 'wide' : 'normal', mouth: fl > 0 ? 'o' : 'flat', look: [-.7, -.9], turn: -.4 } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // near foreground below the caption band: a pot plant and a stack of books on the floor
  plant(ctx, 930, 1760, 1.5);
  for (let i = 0; i < 3; i++) { rrect(ctx, 80 + i * 8, 1700 - i * 46, 300 - i * 30, 46, 8); fillStroke(ctx, ['#2f63c9', '#f2b52a', '#e0392f'][i], 6); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'upside down', 140, 1330, ramp(t, wt(6, 11), .25));
} });

// ---- S07 (L07): close on the glass: a mole on the left cheek sits on the left of the reflection too ----
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 2), cam = zoomAt(540, 640, 1.55 + .1 * ease(clamp(lt / d)), dr[0] + 20, dr[1]);
  const arms = { L: [.3, -.1], R: [.3, -.1] };
  const mp = ramp(t, wt(7, 1), .3);
  behindShoulder(ctx, cam, t, { arms, refl: { mole: true, face: { eyes: 'normal', mouth: 'smile', look: [-.3, 0] } },
    inMirror: ctx => {
      const h = headOf(RX, RY, RS); if (mp > 0) { ctx.save(); ctx.globalAlpha = mp; ctx.lineWidth = 6; ctx.strokeStyle = '#e0392f'; circle(ctx, h.hx - h.hr * .5, h.hy + h.hr * .32, h.hr * (.28 - .08 * mp)); ctx.stroke(); ctx.restore(); }
    } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // yellow arrows to the left, one by the real head, one by the reflection
  const la = ramp(t, wt(7, 10), .35);
  if (la > 0) { arcArrow(ctx, 0, 0, 0, 1, 0, 0, 0, '#fff'); for (const [x, y] of [[300, 560], [180, 1400]]) { ctx.save(); ctx.globalAlpha = la; path(ctx, [[x, y], [x + 60, y - 45], [x + 60, y - 18], [x + 150, y - 18], [x + 150, y + 18], [x + 60, y + 18], [x + 60, y + 45]]); fillStroke(ctx, '#ffd23a', 7); ctx.restore(); } }
  label(ctx, 'left cheek', 120, 300, ramp(t, wt(7, 4), .25));
} });

// ---- side view: YOU on the left, the glass edge-on, the mirror world on the right (drawn mirrored) ----
const GX = 560;  // the glass line
function sideRoom(ctx, t) {
  const g = ctx.createLinearGradient(0, -200, 0, 1100); g.addColorStop(0, '#ffe7b0'); g.addColorStop(1, '#ffd08a'); ctx.fillStyle = g; ctx.fillRect(-600, -600, 2300, 1700);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -600; x < 1700; x += 120) ctx.fillRect(x, -600, 50, 1700);
  ctx.fillStyle = '#c9814a'; ctx.fillRect(-600, 1020, 2300, 1300); line(ctx, -600, 1020, 1700, 1020, 8);
  ctx.fillStyle = 'rgba(80,40,10,.18)'; for (let x = -600; x < 1700; x += 140) ctx.fillRect(x, 1020, 8, 1300);
}
function sideScene(ctx, cam, t, drawSide) {
  applyCam(ctx, cam, 1);
  sideRoom(ctx, t); drawSide(ctx, false);
  // the mirror world beyond the glass: the left half, mirrored about the glass line, tinted
  ctx.save(); ctx.beginPath(); ctx.rect(GX, -600, 1200, 2400); ctx.clip();
  ctx.translate(GX * 2, 0); ctx.scale(-1, 1); sideRoom(ctx, t); drawSide(ctx, true); ctx.restore();
  ctx.save(); ctx.fillStyle = 'rgba(120,190,255,.25)'; ctx.fillRect(GX, -600, 1200, 2400); ctx.restore();
  // the glass, edge-on, with its frame
  rrect(ctx, GX - 16, 140, 32, 900, 12); fillStroke(ctx, '#e8b64a', 7); rrect(ctx, GX - 6, 160, 12, 860, 6); fillStroke(ctx, '#bfe6ff', 4);
  // near foreground below the caption band (outside the mirror): a rug edge, a pot plant, books
  ctx.save(); ctx.translate(0, 0); rrect(ctx, -200, 1500, 1500, 500, 40); fillStroke(ctx, '#2f63c9', 7); rrect(ctx, -160, 1540, 1420, 420, 30); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore();
  plant(ctx, 120, 1760, 1.4);
  for (let i = 0; i < 3; i++) { rrect(ctx, 760 + i * 8, 1760 - i * 46, 280 - i * 30, 46, 8); fillStroke(ctx, ['#e0392f', '#f2b52a', '#3fa35b'][i], 6); }
}

// ---- S08 (L08): pointing at the glass: the reflection's finger aims straight back out ----
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const d = S[8] - S[7], dr = drift(t, 2), cam = zoomAt(GX, 760, 1.12 + .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  const p = ramp(t, wt(8, 4) - .3, .4);
  sideScene(ctx, cam, t, (ctx, mir) => {
    youFront(ctx, { x: 280, y: 1020, s: 560, arms: { L: [.3, -.1], R: [lerp(.3, 1.57, p), 0] }, face: { eyes: 'normal', mouth: 'flat', look: [1, 0], turn: .5 } });
  });
  applyCam(ctx, cam, 1);
  const a1 = ramp(t, wt(8, 4), .4), a2 = ramp(t, wt(8, 6), .45), y = 720;
  const arrow = (x0, x1, yy, pr, col) => { const xe = lerp(x0, x1, pr), dir = Math.sign(x1 - x0); line(ctx, x0, yy, xe, yy, 14, col); path(ctx, [[xe + dir * 30, yy], [xe, yy - 26], [xe, yy + 26]]); fillStroke(ctx, col, 5); };
  if (a1 > 0) arrow(460, GX - 40, y - 80, a1, '#ffffff');
  if (a2 > 0) arrow(2 * GX - 460, GX + 40, y + 80, a2, '#e0392f');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'points back', 600, 1380, ramp(t, wt(8, 8), .25));
} });

// ---- the note: yellow front with the word, blue back ----
function noteCard(ctx, x, y, w, h, sx, sy, mirrored) {
  // sx, sy: the card's projected scale (cos of the turn); front shows when the facing sign is +; mirrored: seen in the glass
  ctx.save(); ctx.translate(x, y); ctx.scale(Math.abs(sx) < .02 ? .02 : sx, Math.abs(sy) < .02 ? .02 : sy);
  const front = sx * sy > 0;
  rrect(ctx, -w / 2, -h / 2, w, h, 14); fillStroke(ctx, front ? '#fff1a0' : '#bfe0ff', 7);
  if (front) {
    ctx.save(); if (mirrored) ctx.scale(-1, 1);
    text(ctx, 'HELLO', 0, 4, h * .42, '#e0392f', INK, h * .06, 'Poppins', 800); ctx.restore();
  } else { line(ctx, -w * .3, -h * .15, w * .3, -h * .15, 5, 'rgba(40,80,140,.25)'); line(ctx, -w * .3, h * .15, w * .3, h * .15, 5, 'rgba(40,80,140,.25)'); }
  ctx.restore();
}
// held note: before the turn it faces YOU (we read it); after, it faces the glass.
// mode 'spin' turns it round a vertical axis (like a door), 'flip' over its top edge.
function noteShot(ctx, cam, t, mode, t0, armsR) {
  const p = kf(t, [[t0, 0], [t0 + .7, 1]]), c = Math.cos(p * Math.PI);
  const arms = { L: [.3, -.1], R: armsR };
  behindShoulder(ctx, cam, t, { arms,
    inMirror: ctx => {  // in the glass we see the side of the note that faces the mirror
      const h = handPt(RX, RY, RS, 1, ...arms.R), k = RS / YS;
      if (mode === 'spin') noteCard(ctx, h[0] - 20 * k, h[1] - 95 * k, 300 * k, 170 * k, -c, 1, true);
      else noteCard(ctx, h[0] - 20 * k, h[1] - 95 * k, 300 * k, 170 * k, 1, -c, false);
    },
    front: ctx => {
      const h = handPt(YX, YY, YS, 1, ...arms.R);
      if (mode === 'spin') noteCard(ctx, h[0] - 20, h[1] - 95, 300, 170, c, 1, false);
      else noteCard(ctx, h[0] - 20, h[1] - 95, 300, 170, 1, c, false);
      // the turn arrow
      if (p > 0 && p < 1) { ctx.save(); ctx.globalAlpha = Math.sin(p * Math.PI); if (mode === 'spin') arcArrow(ctx, h[0] - 20, h[1] - 95, 190, .3, Math.PI * .2, Math.PI * .8 + p * 1.5, 1, '#ffd23a', 14); else arcArrow(ctx, h[0] - 20, h[1] - 95, 130, 1, -Math.PI * .8, -Math.PI * .8 + p * 2.4, 1, '#ffd23a', 14); ctx.restore(); }
    } });
}
const NOTE_ARM = [2.0, -1.2];

// ---- S09 (L09-L10): write HELLO, spin the note like a door: in the glass it reads backwards ----
SHOTS.push({ start: S[8], end: S[9], tr: 'whip', draw(ctx, lt, t) {
  const tb = wt(10, 0), zi = ramp(t, tb, .6), dr = drift(t, 2);
  const cam = zoomAt(lerp(560, 520, zi), lerp(700, 590, zi), 1.02 + .5 * zi + .02 * lt, dr[0], dr[1]);
  noteShot(ctx, cam, t, 'spin', wt(9, 9) - .1, NOTE_ARM);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the pen writes HELLO on "Write" (a short scribble before the turn)
  const wp = clamp((t - wt(9, 0)) / .5);
  if (wp > 0 && wp < 1) { const h = handPt(YX, YY, YS, 1, ...NOTE_ARM); const cx = (h[0] - 20 - cam.x) * cam.z + 540, cy = (h[1] - 95 - cam.y) * cam.z + 960; ctx.save(); ctx.translate(cx - 120 + 240 * wp, cy + 30); ctx.rotate(.6); rrect(ctx, -8, -90, 16, 90, 6); fillStroke(ctx, '#2f63c9', 5); ctx.restore(); }
  label(ctx, 'backwards', 600, 1380, ramp(t, wt(10, 4), .25));
} });

// ---- S10 (L11): flip the note over its top edge: in the glass it shows upside down ----
SHOTS.push({ start: S[9], end: S[10], draw(ctx, lt, t) {
  const zi = ramp(t, wt(11, 9), .6), dr = drift(t, 2);
  const cam = zoomAt(lerp(560, 520, zi), lerp(700, 590, zi), 1.02 + .5 * zi, dr[0], dr[1]);
  noteShot(ctx, cam, t, 'flip', wt(11, 2), NOTE_ARM);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'upside down', 600, 1380, ramp(t, wt(11, 13), .25));
} });

// ---- S11 (L12): side view: the note's yellow front and blue back swap order in the glass ----
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const d = S[11] - S[10], dr = drift(t, 2), cam = zoomAt(GX, 700, 1.04 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  sideScene(ctx, cam, t, (ctx, mir) => {
    youFront(ctx, { x: 280, y: 1020, s: 560, arms: { L: [.3, -.1], R: [1.57, -.3] }, face: { eyes: 'normal', mouth: 'flat', look: [1, 0], turn: .5 } });
    // the note edge-on in the hand: blue back toward YOU, yellow front toward the glass
    const h = handPt(280, 1020, 560, 1, 1.57, -.3);
    rrect(ctx, h[0] - 30, h[1] - 170, 30, 260, 6); fillStroke(ctx, '#7fbfff', 6); rrect(ctx, h[0], h[1] - 170, 30, 260, 6); fillStroke(ctx, '#ffe14d', 6);
  });
  applyCam(ctx, cam, 1);
  const a = ramp(t, wt(12, 5), .4);
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; for (const sd of [-1, 1]) { const x0 = GX + sd * 40, x1 = GX + sd * 150, y = 330; line(ctx, x0, y, x1, y, 12, '#ffd23a'); path(ctx, [[x1 + sd * 26, y], [x1, y - 22], [x1, y + 22]]); fillStroke(ctx, '#ffd23a', 5); } ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'yellow front', 110, 1330, ramp(t, wt(12, 8), .25));
  label(ctx, 'blue back', 640, 1430, ramp(t, wt(12, 10), .25));
} });

// ---- S12 (L13): two framed results side by side: spun -> backwards, flipped -> upside down ----
SHOTS.push({ start: S[11], end: S[12], tr: 'whip', draw(ctx, lt, t) {
  const d = S[12] - S[11], dr = drift(t, 2), cam = zoomAt(540, 640, 1.02 + .06 * ease(clamp(lt / d)), dr[0], dr[1]);
  applyCam(ctx, cam, .6); wall(ctx, t);
  applyCam(ctx, cam, 1);
  const hiL = ramp(t, wt(13, 9), .3), hiR = ramp(t, wt(13, 11), .3);
  [[300, hiL, 'spin'], [780, hiR, 'flip']].forEach(([cx, hi, mode], i) => {
    const y = 620, w = 380, h = 560, k = 1 + .06 * hi;
    ctx.save(); ctx.translate(cx, y); ctx.scale(k, k); ctx.translate(-cx, -y);
    rrect(ctx, cx - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44, 30); fillStroke(ctx, '#e8b64a', 7);
    rrect(ctx, cx - w / 2, y - h / 2, w, h, 20); fillStroke(ctx, '#d7efff', 6);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.moveTo(cx - w / 2 + 30, y - h / 2); ctx.lineTo(cx - w / 2 + 90, y - h / 2); ctx.lineTo(cx - w / 2, y - h / 2 + 140); ctx.lineTo(cx - w / 2, y - h / 2 + 60); ctx.fill();
    // the turn shown above, the result in the glass below
    const p = (lt * .8 + i * .3) % 1, c = Math.cos(p * Math.PI);
    if (mode === 'spin') { noteCard(ctx, cx, y - 120, 220, 120, c, 1, false); ctx.save(); ctx.setLineDash([14, 12]); line(ctx, cx, y - 220, cx, y - 20, 6, INK); ctx.restore(); }
    else { noteCard(ctx, cx, y - 120, 220, 120, 1, c, false); ctx.save(); ctx.setLineDash([14, 12]); line(ctx, cx - 140, y - 120, cx + 140, y - 120, 6, INK); ctx.restore(); }
    if (mode === 'spin') noteCard(ctx, cx, y + 140, 260, 140, 1, 1, true); 
    if (mode === 'flip') { ctx.save(); ctx.translate(cx, y + 140); ctx.scale(1, -1); ctx.translate(-cx, -(y + 140)); noteCard(ctx, cx, y + 140, 260, 140, 1, 1, false); ctx.restore(); }
    if (hi > 0) { ctx.save(); ctx.globalAlpha = hi; rrect(ctx, cx - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44, 30); ctx.lineWidth = 14; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
    ctx.restore();
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'backwards', 120, 1380, hiL);
  label(ctx, 'upside down', 600, 1380, hiR);
} });

// ---- S13 (L14): in a park, YOU spins round on the spot; a head-over-heels tumble gets a red cross ----
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const d = S[13] - S[12], dr = drift(t, 3), cam = zoomAt(540, 820, 1.02 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  sideBG(ctx, 0, 720, { t });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-600, 720, 2300, 1600);
  for (const [x, y, r, s] of [[80, 760, 60, 1], [1000, 770, 70, 2], [260, 740, 40, 3]]) treeTop(ctx, x, y, r, s, .6);
  grassTufts(ctx, 0, 760, 1040, 1, 5, 20); foreground(ctx, 0, 1300);
  // the spin: back view -> side -> front, on the spot; a circular arrow round the feet
  const sp = kf(t, [[wt(14, 1) - .2, 0], [wt(14, 5) + .2, 1]]), c = Math.cos(sp * TAU);
  const fx = 380, fy = 1030, fs = 600;
  ellipse(ctx, fx, fy + 6, 150, 40); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke();
  arcArrow(ctx, fx, fy, 150, .27, Math.PI * .1, Math.PI * .1 + TAU * .8, ramp(t, wt(14, 1) - .2, .5), '#ffd23a', 12);
  ctx.save(); ctx.translate(fx, 0); ctx.scale(Math.max(.06, Math.abs(c)), 1); ctx.translate(-fx, 0);
  const o = { x: fx, y: fy, s: fs, arms: { L: [.5, -.2], R: [.5, -.2] }, face: { eyes: 'happy', mouth: 'smile' } };
  if (Math.sin(sp * TAU) > .2 && sp < .75) youBack(ctx, o); else youFront(ctx, o);
  ctx.restore();
  // the tumble that people do not do: a faded YOU upside down, crossed out on "tumbling"
  const tb = ramp(t, wt(14, 7), .35);
  if (tb > 0) {
    const ang = Math.PI * (.6 + .4 * clamp((t - wt(14, 7)) / 1.2));
    ctx.save(); ctx.globalAlpha = .55 * tb; ctx.translate(790, 760); ctx.rotate(ang);
    youFront(ctx, { x: 0, y: fs * .4 * .5, s: fs * .5, arms: { L: [1.2, -.4], R: [1.2, -.4] }, face: { eyes: 'spiral', mouth: 'o' }, shadow: false });
    ctx.restore();
    const xp = ramp(t, wt(14, 9), .25);
    if (xp > 0) { ctx.save(); ctx.translate(790, 760); ctx.scale(xp, xp); line(ctx, -110, -110, 110, 110, 26, '#e0392f'); line(ctx, 110, -110, -110, 110, 26, '#e0392f'); ctx.restore(); }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
} });

// ---- S14 (L15): back at the mirror: a pale "pictured you" walks into the glass, spinning round on its feet;
// its red-band hand ends up on the opposite side from the reflection's raised hand ----
const YX2 = 520, RX2 = 540 + (YX2 - 540) * .55;
const UP = { L: [2.95, -.1], R: [2.95, -.1] };
SHOTS.push({ start: S[13], end: S[14], tr: 'whip', draw(ctx, lt, t) {
  const d = S[14] - S[13], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(560, 680, 1.06 + .14 * e, dr[0], dr[1]);
  const arms = RAISE(1);
  const g = kf(t, [[wt(15, 2), 0], [wt(15, 8), 1]]), spin = kf(t, [[wt(15, 5), 0], [wt(15, 9), 1]]), c = Math.cos(spin * Math.PI);
  const trade = ramp(t, wt(15, 11), .4);
  behindShoulder(ctx, cam, t, { arms, refl: { x: RX2 }, you: { x: YX2 },
    inMirror: ctx => {
      const hR = handPt(RX2, RY, RS, 1, ...arms.R); bandOn(ctx, hR, RS);
      const gx = lerp(YX2 - 60, 350, g), gy = lerp(RY + 380, RY, g), gs = lerp(560, 420, g);
      if (g > 0) {
        ctx.save(); ctx.globalAlpha = .72; ctx.translate(gx, 0); ctx.scale(Math.max(.06, Math.abs(c)), 1); ctx.translate(-gx, 0);
        const ga = c > 0 ? { L: [.3, -.1], R: UP.R } : { L: UP.L, R: [.3, -.1] };
        const go = { x: gx, y: gy, s: gs, arms: ga, face: { eyes: 'normal', mouth: 'smile' }, cols: ['#a9e3b6', '#a9e3b6'], shadow: false };
        if (c > 0) youBack(ctx, go); else youFront(ctx, go);
        bandOn(ctx, handPt(gx, gy, gs, c > 0 ? 1 : -1, ...UP.R), gs);
        ctx.restore();
      }
      if (trade > 0) {
        const hg = handPt(gx, gy, gs, -1, ...UP.L);
        const px = (hg[0] + hR[0]) / 2, py = Math.min(hg[1], hR[1]) - 230;
        ctx.save(); ctx.globalAlpha = trade; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(hg[0], hg[1] - 40); ctx.quadraticCurveTo(px, py - 60, hR[0], hR[1] - 40);
        ctx.lineWidth = 10; ctx.strokeStyle = '#ffd23a'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
        burst(ctx, px, py, 34 * trade, 9, '#ffd23a', 4);
      }
    },
    front: ctx => bandOn(ctx, handPt(YX2, YY, YS, 1, ...arms.R), YS) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  label(ctx, 'trade sides', 600, 200, trade);
} });

// ---- sound ----
bed('room_tone_paper', S[0], S[2], .12);
sfx('soft_pop', wt(1, 2), .3);            // the hand goes up
sfx('ui_pop', wt(1, 12), .25);            // "left?"
sfx('sparkle_soft', wt(3, 8), .25);       // Plato's mirror catches the light
bed('wind_soft', S[2], S[4], .12);
sfx('steam_puff_hiss', wt(4, 3), .2);     // rays of fire
sfx('soft_chime', wt(5, 8), .3);          // the two check marks
bed('room_tone_paper', S[4], S[6], .12);
sfx('boing_soft', wt(6, 9), .3);          // the room hangs upside down
sfx('pen_scratch_soft', wt(9, 0), .3);   // writing the word
sfx('paper_flap', wt(9, 9), .35);        // the spin
sfx('paper_flap', wt(11, 2), .35);        // the flip
sfx('stamp_thump', wt(14, 9), .3);       // the red cross
sfx('soft_chime', wt(15, 11), .3);        // hands trade sides
bed('room_tone_paper', S[6], S[12], .1);
bed('wind_soft', S[12], S[13], .12);
bed('room_tone_paper', S[13], S[14], .12);
