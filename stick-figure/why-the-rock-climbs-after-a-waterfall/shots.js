// ---------- Why a still rock seems to climb after you watch a waterfall (StickFolkFacts, everyday) ----------
// 15 narration lines in 15 shots. Cuts land on the frame of a line's first word; every action is anchored to a word.
// Faces in the whole video (3): ADDAMS (brown coat, tall black hat) and two 1963 scientists in lab coats, SCI_A (dark
// hair) and SCI_B (ginger hair). The rabbit is a faceless silhouette. "Your brain" (L11-L15) is shown as ADDAMS's head.
// On screen only: "Robert Addams" (C02), "Falls of Foyers, Scotland" (C03), "1830s" / "1963" (C08, C18), "Rabbit eye study, 1963"
// (C09, no names), "UP" / "DOWN" meters (C12-C15). The rock never moves for real: its cracks only slide while we see through his eyes.
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];
// start of the first word of line l (1-based) that begins with w (letters only, lower case)
const wk = (l, w) => {
  const ws = WORDS.filter(x => x.line === l - 1);
  const i = ws.findIndex(x => x.w.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(w));
  if (i < 0) throw new Error(`word "${w}" not in line ${l}`);
  return ws[i].s;
};
const blinkAt = (lt, a) => (lt > a && lt < a + .1) ? 1 : 0;
const WATER = '#e9f7ff', ROCK = '#8d8a92', ROCK_DK = '#6d6a74', MOSS = '#5e9a45';
const UPC = '#2fb06a', DOWNC = '#2f7fd9';

// ---------- costumes drawn for this video ----------
HATS.tophat = (ctx, hx, hy, hr, lw) => {             // tall 1830s hat, black with a brown band
  const by = hy - hr * .72;
  ellipse(ctx, hx, by, hr * 1.25, hr * .2); fillStroke(ctx, '#1f1b22', lw);
  const crown = () => { ctx.beginPath(); ctx.moveTo(hx - hr * .78, by); ctx.lineTo(hx - hr * .86, by - hr * 1.2); ctx.quadraticCurveTo(hx, by - hr * 1.32, hx + hr * .86, by - hr * 1.2); ctx.lineTo(hx + hr * .78, by); ctx.quadraticCurveTo(hx, by + hr * .12, hx - hr * .78, by); ctx.closePath(); };
  crown(); ctx.fillStyle = '#2a2530'; ctx.fill();
  ctx.save(); crown(); ctx.clip(); ctx.fillStyle = '#7a4a2c'; ctx.fillRect(hx - hr, by - hr * .32, hr * 2, hr * .2);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(hx - hr * .6, by - hr * 1.3, hr * .2, hr * 1.3); ctx.restore();
  crown(); fillStroke(ctx, null, lw);
};
function hairCap(col) {                             // short hair as the role "hat" of each scientist
  return (ctx, hx, hy, hr, lw) => {
    ctx.beginPath(); ctx.arc(hx, hy, hr * 1.02, Math.PI + .35, -.35);
    ctx.quadraticCurveTo(hx + hr * .3, hy - hr * .55, hx - hr * .1, hy - hr * .62); ctx.quadraticCurveTo(hx - hr * .6, hy - hr * .6, hx - hr * .96, hy - hr * .34); ctx.closePath();
    fillStroke(ctx, col, lw);
  };
}
HATS.hairDark = hairCap('#3b2a22');
HATS.hairGinger = hairCap('#d9772b');
const coatTorso = (ctx, { tTop }) => {               // brown tailcoat: white shirt front, cravat, brass buttons
  ctx.fillStyle = '#f4f1ea'; path(ctx, [[-.045, tTop], [.045, tTop], [.02, tTop + .16], [-.02, tTop + .16]]); ctx.fill();
  ctx.fillStyle = '#f7f5ef'; ellipse(ctx, 0, tTop + .025, .05, .025); ctx.fill();
  ctx.fillStyle = '#e2b94a'; for (let i = 0; i < 3; i++) { circle(ctx, -.06, tTop + .12 + i * .06, .008); ctx.fill(); circle(ctx, .06, tTop + .12 + i * .06, .008); ctx.fill(); }
};
const labCoat = (ctx, { tTop }) => {
  ctx.fillStyle = '#7fb6d9'; path(ctx, [[-.04, tTop], [.04, tTop], [0, tTop + .1]]); ctx.fill();
  ctx.strokeStyle = 'rgba(34,28,34,.4)'; ctx.lineWidth = .008; ctx.beginPath(); ctx.moveTo(0, tTop + .1); ctx.lineTo(0, -.27); ctx.stroke();
  rrect(ctx, .03, tTop + .12, .06, .05, .01); ctx.fillStyle = 'rgba(34,28,34,.12)'; ctx.fill();
  line(ctx, .05, tTop + .1, .05, tTop + .15, .008, '#e0392f');
};
const ADDAMS = { cols: ['#7a4a2c', '#7a4a2c'], hat: 'tophat', belt: false, outfit: coatTorso };
const SCI_A = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'hairDark', belt: false, outfit: labCoat };
const SCI_B = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'hairGinger', belt: false, outfit: labCoat };
function walkingStick(ctx, k, h, ang, side) {
  if (k !== 'R') return;
  line(ctx, h[0], h[1], h[0] + .02, h[1] + .3, .016, '#5a3a22');
  circle(ctx, h[0], h[1], .018); fillStroke(ctx, '#e2b94a', .006);
}

// ---------- the falls: sky, far hills, grey rock wall (left and centre), waterfall (right), pool, grassy ledge ----------
// o.rise: how far the rock's cracks have slid upward (px) - only while we see through Addams's eyes.
// o.chev: 0..1 white up-chevrons on the rock. Ledge top y 1000. Waterfall x 700..900.
function falls(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .2); drawSky(ctx, '#58b4ee', '#d5f0fb', -300, 760);
  drawSun(ctx, 860, 190, 50, t, .5);
  drawCloud(ctx, 200 + (t * 8) % 300, 190, 80, 3, .95); drawCloud(ctx, 760 + (t * 5) % 200, 110, 56, 6, .95);
  applyCam(ctx, cam, .45);
  ctx.fillStyle = '#86b98a'; ctx.beginPath(); ctx.moveTo(-900, 700);
  for (let x = -900; x <= 2000; x += 40) ctx.lineTo(x, 470 - 70 * Math.sin(x * .004 + 2) - 30 * Math.sin(x * .013));
  ctx.lineTo(2000, 700); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.35)'; ctx.stroke();
  applyCam(ctx, cam, 1);
  // cliff top with trees
  ctx.fillStyle = '#4f9a4a'; ctx.fillRect(-600, 330, 2300, 90);
  for (const [x, r, s] of [[-80, 56, 1], [120, 48, 2], [330, 52, 3], [560, 46, 4], [980, 58, 5], [1160, 50, 6]]) treeTop(ctx, x, 360, r, s, .6);
  // rock wall
  const wall = () => { ctx.beginPath(); ctx.moveTo(-600, 380); ctx.lineTo(720, 380); ctx.lineTo(700, 1120); ctx.lineTo(-600, 1120); ctx.closePath(); };
  wall(); ctx.fillStyle = ROCK; ctx.fill();
  ctx.save(); wall(); ctx.clip();
  const off = ((o.rise || 0) % 220 + 220) % 220, R = rng(11);
  for (let row = -1; row < 6; row++) {
    const y = 420 + row * 220 - off;
    ctx.fillStyle = 'rgba(40,30,50,.18)'; ctx.fillRect(-600, y + 150, 1400, 26); line(ctx, -600, y + 150, 800, y + 150, 6, '#55525c');
    for (let k = 0; k < 7; k++) {
      const x = -520 + k * 190 + (row % 2) * 90 + R() * 30;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y + 18); ctx.lineTo(x + 110, y + 4); ctx.lineTo(x + 150, y + 30);
      ctx.lineWidth = 11; ctx.strokeStyle = '#4e4b56'; ctx.lineCap = 'round'; ctx.stroke();
      ellipse(ctx, x + 40, y + 90, 46, 24); ctx.fillStyle = k % 3 ? 'rgba(255,255,255,.12)' : MOSS; ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(520, 380, 220, 800);
  ctx.restore();
  wall(); fillStroke(ctx, null, 7);
  // up chevrons on the rock (what he sees)
  const ch = o.chev || 0;
  if (ch > 0) for (let i = 0; i < 3; i++) {
    const cy = 860 - ((t * 160 + i * 150) % 450), cx = 300 + (i - 1) * 150, a = ch * Math.sin(clamp((860 - cy) / 450) * Math.PI);
    ctx.save(); ctx.globalAlpha = a; path(ctx, [[cx - 70, cy + 44], [cx, cy - 24], [cx + 70, cy + 44]], false);
    ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineWidth = 20; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
  }
  // far rock right of the fall
  ctx.beginPath(); ctx.moveTo(900, 380); ctx.lineTo(1700, 380); ctx.lineTo(1700, 1120); ctx.lineTo(920, 1120); ctx.closePath(); fillStroke(ctx, '#7d7a84', 7);
  // waterfall
  const fall = () => { ctx.beginPath(); ctx.moveTo(712, 380); ctx.lineTo(905, 380); ctx.lineTo(925, 1120); ctx.lineTo(698, 1120); ctx.closePath(); };
  fall(); ctx.fillStyle = '#bfe6f6'; ctx.fill();
  ctx.save(); fall(); ctx.clip();
  for (let i = 0; i < 14; i++) { const x = 716 + i * 15, sp = 700 + (i % 4) * 90, y = ((t * sp + i * 137) % 900) + 300; line(ctx, x, y - 160, x, y, 8, i % 2 ? '#ffffff' : '#8fd0ee'); }
  ctx.restore(); fall(); fillStroke(ctx, null, 6);
  // pool with splash
  ellipse(ctx, 810, 1125, 260, 40); fillStroke(ctx, '#5fc0e6', 6);
  for (let i = 0; i < 5; i++) puff(ctx, 710 + i * 50, 1100 - 10 * Math.sin(t * 6 + i), 30, t, WATER, 20 + i, .95);
  // grassy ledge where Addams stands (top y 1000)
  ctx.beginPath(); ctx.moveTo(-600, 1000); ctx.quadraticCurveTo(300, 985, 640, 1010); ctx.lineTo(640, 2400); ctx.lineTo(-600, 2400); ctx.closePath(); fillStroke(ctx, '#7cc46a', 7);
  ctx.fillStyle = '#5c9a4c'; ctx.fillRect(-600, 1040, 1240, 1400);
  ctx.fillStyle = '#5fc0e6'; ctx.fillRect(640, 1150, 1400, 1300);
  // near foreground below the caption band: boulders by the pool, bushes, flowers, ripples
  for (let i = 0; i < 6; i++) line(ctx, 700 + i * 60 + (t * 30) % 60, 1300 + i * 45, 780 + i * 60 + (t * 30) % 60, 1300 + i * 45, 6, 'rgba(255,255,255,.55)');
  for (const [x, y, r] of [[600, 1330, 70], [700, 1420, 50], [470, 1400, 44]]) { ellipse(ctx, x, y, r * 1.3, r); fillStroke(ctx, '#9a97a0', 7); ellipse(ctx, x - r * .4, y - r * .4, r * .4, r * .2); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill(); }
  for (let i = 0; i < 9; i++) { const x = -160 + i * 170, y = 1620 + (i % 2) * 70; treeTop(ctx, x, y, 100, i + 40, 1); }
  for (let i = 0; i < 8; i++) { const x = 40 + i * 120, y = 1330 + (i % 3) * 50; if (x > 560) continue; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(ctx, x + Math.cos(a) * 11, y + Math.sin(a) * 11, 9); ctx.fillStyle = ['#ff6b8a', '#ffd23a', '#ffffff'][i % 3]; ctx.fill(); } circle(ctx, x, y, 7); ctx.fillStyle = '#f2a52a'; ctx.fill(); }
  foreground(ctx, 0, 1270, 1, 5);
}
function addamsAtFalls(ctx, x, y, s, lookRock, o = {}) {
  // lookRock 0 = looking at the waterfall (right), 1 = at the rock (left); he faces the camera
  const lx = lerp(.9, -.9, lookRock);
  drawStick(ctx, C(ADDAMS, { x, y, s, headTilt: lerp(.06, -.08, lookRock),
    arms: o.arms || { L: [.35, -.2], R: [.35, -.2] },
    face: Object.assign({ eyes: 'normal', look: [lx, -.1], mouth: 'flat', turn: lerp(.35, -.35, lookRock) }, o.face || {}) }));
}

// ---------- S01 (L01): at the falls; he looks away from the water and the rock's cracks slide upward ----------
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const d = S[1] - S[0], dr = drift(t, 3), turn = wk(1, 'looked');
  const cam = zoomAt(lerp(560, 380, ease(clamp(lt / d))), 800, 1.02 + .16 * ease(clamp(lt / d)), dr[0], dr[1]);
  const look = kf(t, [[turn - .1, 0], [turn + .3, 1]]);
  const seen = ramp(t, wk(1, 'rock') - .2, .4);
  falls(ctx, cam, t, { rise: 150 * seen * (t - wk(1, 'rock') + .2) * 1.1, chev: ramp(t, wk(1, 'climb') - .25, .35) });
  applyCam(ctx, cam, 1);
  const surprise = ramp(t, wk(1, 'seemed'), .2);
  addamsAtFalls(ctx, 430, 1000, 430, look, { face: { eyes: surprise > .5 ? 'wide' : 'normal', mouth: surprise > .5 ? 'o' : 'flat', browUp: surprise, blink: blinkAt(lt, .8) } });
  label(ctx, 'Falls of Foyers, Scotland', 110, 300, ramp(t, wk(1, 'waterfall'), .25) * (1 - clamp((t - (S[1] - .15)) / .12)));
} });

// ---------- S02 (L02): the Highlands; he walks along a loch-side path with a walking stick ----------
function highlands(ctx, cam, t) {
  applyCam(ctx, cam, .2); drawSky(ctx, '#4fb0ee', '#d8f1fb', -300, 800);
  drawSun(ctx, 240, 210, 56, t, .7);
  drawCloud(ctx, 640 + (t * 7) % 260, 170, 86, 4, .95); drawCloud(ctx, 120 + (t * 5) % 200, 330, 60, 8, .9);
  applyCam(ctx, cam, .4);
  for (const [base, amp, col, ph] of [[620, 160, '#8fae9a', 1], [700, 120, '#6fa36a', 3]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-900, 900);
    for (let x = -900; x <= 2200; x += 40) ctx.lineTo(x, base - amp * Math.abs(Math.sin(x * .003 + ph)));
    ctx.lineTo(2200, 900); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.35)'; ctx.stroke();
  }
  applyCam(ctx, cam, .7);
  ctx.fillStyle = '#4fa8d8'; ctx.fillRect(-900, 760, 3200, 120);
  for (let i = 0; i < 9; i++) line(ctx, -600 + i * 280 + (t * 20) % 280, 800 + (i % 3) * 22, -520 + i * 280 + (t * 20) % 280, 800 + (i % 3) * 22, 5, 'rgba(255,255,255,.6)');
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#93c96a'; ctx.fillRect(-900, 870, 3200, 1600); line(ctx, -900, 870, 2300, 870, 5, 'rgba(34,28,34,.35)');
  ctx.fillStyle = '#e6d3a0'; ctx.beginPath(); ctx.moveTo(-900, 960); ctx.quadraticCurveTo(540, 990, 2300, 950); ctx.lineTo(2300, 1040); ctx.quadraticCurveTo(540, 1080, -900, 1050); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 10; i++) { const x = -400 + i * 260; ctx.fillStyle = '#b07ac9'; for (let k = 0; k < 4; k++) { circle(ctx, x + k * 14, 920 - (k % 2) * 12, 9); ctx.fill(); } }  // heather
  foreground(ctx, cam.x * .3, 1270, 1, 9);
}
SHOTS.push({ start: S[1], end: S[2], tr: 'whip', draw(ctx, lt, t) {
  const d = S[2] - S[1], dr = drift(t, 2), x = lerp(230, 620, clamp(lt / d));
  const cam = zoomAt(x + 60, 820, 1.08 - .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  highlands(ctx, cam, t);
  applyCam(ctx, cam, 1);
  drawStick(ctx, C(ADDAMS, { x, y: 1010, s: 420, legs: walkLegs(lt, 8, .45), arms: { L: walkArms(lt, 8, .45).L, R: [.5, -.5] }, prop: walkingStick,
    face: { eyes: 'normal', look: [.7, -.1], mouth: 'smile', blink: blinkAt(lt, 1.6) } }));
  label(ctx, 'Robert Addams', 110, 300, ramp(t, wk(2, 'robert'), .25) * (1 - clamp((t - (S[2] - .15)) / .12)));
} });

// ---------- S03 (L03): close on his eyes fixed on one spot of the falling water (target ring on the water) ----------
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const d = S[3] - S[2], dr = drift(t, 2);
  const cam = zoomAt(760, 620, 1.35 + .2 * ease(clamp(lt / d)), dr[0], dr[1]);
  falls(ctx, cam, t, {});
  applyCam(ctx, cam, 1);
  // target ring on "spot"
  const sp = ramp(t, wk(3, 'spot') - .1, .3);
  if (sp > 0) { ctx.save(); ctx.globalAlpha = sp; circle(ctx, 808, 640, 46 * (1.4 - .4 * sp)); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#ffd23a'; ctx.stroke(); ctx.restore(); }
  // his head in the foreground (left), looking right at the water; a seconds counter ticks
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawStick(ctx, C(ADDAMS, { x: 260, y: 1620, s: 900, shadow: false, headTilt: .05, face: { eyes: 'normal', look: [1, .1], mouth: 'flat', turn: .4, browAng: -.15 } }));
  // little dotted sight line from eye to the spot
  const sl = ramp(t, wk(3, 'stared'), .3);
  if (sl > 0) { ctx.save(); ctx.globalAlpha = sl * .9; ctx.setLineDash([14, 18]); ctx.lineDashOffset = -t * 60; line(ctx, 390, 940, 740, 680, 7, '#ffffff'); ctx.restore(); }
  // a clock dial in the sky: a few seconds
  const cl = ramp(t, wk(3, 'few'), .3);
  if (cl > 0) { ctx.save(); ctx.globalAlpha = cl; circle(ctx, 200, 330, 70); fillStroke(ctx, '#fffaf0', 8);
    const a = -Math.PI / 2 + clamp((t - wk(3, 'few')) / 2.5) * 1.2; line(ctx, 200, 330, 200 + Math.cos(a) * 52, 330 + Math.sin(a) * 52, 8, '#e0392f'); circle(ctx, 200, 330, 9); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
} });

// ---------- S04 (L04): split: the rock creeping up on the left, the water falling on the right, the same speed ----------
function bigArrow(ctx, x, y, up, col, a = 1, s = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, up ? s : -s);
  path(ctx, [[0, -110], [70, -30], [28, -30], [28, 100], [-28, 100], [-28, -30], [-70, -30]]); fillStroke(ctx, col, 9); ctx.restore();
}
SHOTS.push({ start: S[3], end: S[4], draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 2), rise = 180 * (t - S[3]);
  const cam = zoomAt(560, 700, 1.15 - .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  falls(ctx, cam, t, { rise, chev: .8 });
  applyCam(ctx, cam, 1);
  const up = ramp(t, wk(4, 'rose') - .1, .3), dn = ramp(t, wk(4, 'fell') - .2, .3);
  bigArrow(ctx, 500, 600 - 20 * Math.sin(t * 5), true, UPC, up, 1);
  bigArrow(ctx, 1000, 640 + 20 * Math.sin(t * 5), false, DOWNC, dn, 1);
  if (dn > 0) { ctx.save(); ctx.globalAlpha = dn; text(ctx, '=', 660, 640, 150, '#ffffff', INK, 14); ctx.restore(); }
  addamsAtFalls(ctx, 240, 1000, 300, 1, { face: { eyes: 'wide', mouth: 'o', browUp: 1 } });
} });

// ---------- S05 (L05): his guess: a thought bubble with an eyeball that keeps jerking down ----------
function eyeball(ctx, x, y, r, look = [0, 0], a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  circle(ctx, x, y, r); fillStroke(ctx, '#ffffff', r * .08);
  for (const [dx, dy] of [[-.5, .2], [.45, .35], [.1, -.6]]) { ctx.beginPath(); ctx.moveTo(x + dx * r * 1.1, y + dy * r * 1.1); ctx.lineTo(x + dx * r * .75, y + dy * r * .8); ctx.lineWidth = r * .04; ctx.strokeStyle = '#ef8a8a'; ctx.stroke(); }
  const px = x + look[0] * r * .45, py = y + look[1] * r * .45;
  circle(ctx, px, py, r * .42); fillStroke(ctx, '#3f9a6a', r * .05); circle(ctx, px, py, r * .2); ctx.fillStyle = INK; ctx.fill();
  circle(ctx, px - r * .12, py - r * .12, r * .08); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
function bubble(ctx, x, y, w, h, a = 1, tail = [0, 0]) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (const [k, r] of [[.25, 14], [.55, 22]]) { circle(ctx, lerp(tail[0], x, k), lerp(tail[1], y + h / 2, k), r); fillStroke(ctx, '#fffaf0', 6); }
  rrect(ctx, x - w / 2, y - h / 2, w, h, 60); fillStroke(ctx, '#fffaf0', 8); ctx.restore();
}
function jerkDown(t, t0) { if (t < t0) return 0; const p = ((t - t0) * 3.5) % 1; return p < .25 ? p / .25 : 1 - (p - .25) / .75; }  // quick drop, slow return
SHOTS.push({ start: S[4], end: S[5], tr: 'whip', draw(ctx, lt, t) {
  const d = S[5] - S[4], dr = drift(t, 2);
  const cam = zoomAt(540, 800, 1.04 + .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  falls(ctx, cam, t, {});
  applyCam(ctx, cam, 1);
  addamsAtFalls(ctx, 330, 1000, 440, .5, { arms: { L: [.35, -.2], R: [2.6, -2.2] }, face: { eyes: 'normal', look: [.3, -.8], mouth: 'smirk', browOne: 1 } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const ba = ramp(t, wk(5, 'guessed') - .1, .3), j = jerkDown(t, wk(5, 'twitching'));
  bubble(ctx, 690, 470, 470, 380, ba, [440, 560]);
  eyeball(ctx, 690, 450, 120, [0, -.2 + 1.2 * j], ba);
  if (t > wk(5, 'twitching')) { ctx.save(); ctx.globalAlpha = ba * .9; for (let i = 0; i < 3; i++) line(ctx, 840, 390 + i * 40, 870, 420 + i * 40, 8, DOWNC); ctx.restore(); bigArrow(ctx, 690, 610, false, DOWNC, ba * j, .35); }
} });

// ---------- S06 (L06): a red X stamps over the thought; he frowns ----------
SHOTS.push({ start: S[5], end: S[6], draw(ctx, lt, t) {
  const d = S[6] - S[5], dr = drift(t, 2);
  const cam = zoomAt(560, 700, 1.2 + .08 * ease(clamp(lt / d)), dr[0], dr[1]);
  falls(ctx, cam, t, {});
  applyCam(ctx, cam, 1);
  const x = ramp(t, wk(6, 'wrong') - .05, .18);
  addamsAtFalls(ctx, 330, 1000, 440, .5, { face: { eyes: 'normal', look: [.4, -.7], mouth: x > .5 ? 'frown' : 'flat', browAng: x > .5 ? -.25 : 0 } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bubble(ctx, 690, 470, 470, 380, 1, [440, 560]);
  eyeball(ctx, 690, 450, 120, [0, .3 * Math.sin(t * 6)], 1);
  if (x > 0) { ctx.save(); ctx.translate(690, 470); const k = 1.6 - .6 * backOut(x); ctx.scale(k, k); ctx.rotate(-.1);
    for (const r of [1, -1]) { ctx.save(); ctx.rotate(r * .78); rrect(ctx, -190, -26, 380, 52, 20); fillStroke(ctx, '#e0392f', 9); ctx.restore(); } ctx.restore(); }
} });

// ---------- S07 (L07): a century later: calendar 1834 -> 1963, then a rabbit silhouette and its big eye ----------
function rabbitSil(ctx, x, y, s, t, a = 1) {            // faceless silhouette, sitting, facing left
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#5b5363';
  ellipse(ctx, 0, -60, 90, 70); ctx.fill(); ellipse(ctx, -80, -130, 50, 44); ctx.fill();
  ellipse(ctx, -70, -210, 16, 58, -.15 + .04 * Math.sin(t * 3)); ctx.fill(); ellipse(ctx, -100, -200, 15, 54, -.45); ctx.fill();
  circle(ctx, 85, -60, 22); ctx.fillStyle = '#efe9f2'; ctx.fill();
  ellipse(ctx, 0, 0, 70, 12); ctx.fillStyle = 'rgba(40,20,30,.2)'; ctx.fill();
  ctx.restore();
}
function labRoom(ctx, cam, t) {
  applyCam(ctx, cam, .4);
  ctx.fillStyle = '#f3e7c6'; ctx.fillRect(-900, -900, 2900, 2100);
  for (let x = -900; x < 2000; x += 140) line(ctx, x, -900, x, 1000, 3, 'rgba(120,90,40,.1)');
  rrect(ctx, 80, 200, 300, 250, 10); fillStroke(ctx, '#9fdcf5', 7);
  ctx.save(); rrect(ctx, 80, 200, 300, 250, 10); ctx.clip(); drawCloud(ctx, 180 + (t * 8) % 120, 300, 46, 4, .95); drawSun(ctx, 330, 250, 26, t, .5); ctx.restore();
  line(ctx, 230, 200, 230, 450, 6); line(ctx, 80, 325, 380, 325, 6);
  rrect(ctx, 640, 470, 330, 22, 8); fillStroke(ctx, '#c79a62', 6);
  for (let i = 0; i < 5; i++) { rrect(ctx, 660 + i * 60, 400 - (i % 2) * 20, 36, 70 + (i % 2) * 20, 6); fillStroke(ctx, ['#e0392f', '#f2b52a', '#3fa35b', '#7a4bc4', '#2f63c9'][i], 4); }
  applyCam(ctx, cam, 1);
  rrect(ctx, -400, 990, 1880, 40, 8); fillStroke(ctx, '#d9c9a3', 6);
  ctx.fillStyle = '#b5905f'; ctx.fillRect(-400, 1030, 1880, 1200); line(ctx, -400, 1030, 1500, 1030, 6);
  for (let i = 0; i < 6; i++) for (const y of [1290, 1510]) { rrect(ctx, -300 + i * 300, y, 260, 180, 10); fillStroke(ctx, '#c49f6c', 6); rrect(ctx, -300 + i * 300 + 100, y + 20, 60, 16, 8); fillStroke(ctx, '#e8c04a', 4); }
}
function calendar(ctx, x, y, txt, flip, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y);
  rrect(ctx, -150, -170, 300, 340, 24); fillStroke(ctx, '#fffaf0', 8);
  rrect(ctx, -150, -170, 300, 80, [24, 24, 0, 0]); fillStroke(ctx, '#e0392f', 8);
  for (const rx of [-80, 80]) { rrect(ctx, rx - 10, -195, 20, 50, 8); fillStroke(ctx, '#8a8f96', 5); }
  text(ctx, txt, 0, 40, txt.length > 4 ? 92 : 110, INK, '#fffaf0', 0);
  if (flip > 0 && flip < 1) { ctx.save(); ctx.scale(1, 1 - flip); rrect(ctx, -150, -90, 300, 260, 0); fillStroke(ctx, '#f1ead8', 6); ctx.restore(); }
  ctx.restore();
}
SHOTS.push({ start: S[6], end: S[7], tr: 'whip', draw(ctx, lt, t) {
  const d = S[7] - S[6], dr = drift(t, 2), eyeT = wk(7, 'rabbit');
  const z = t < eyeT ? 1.05 : 1.05 + 1.4 * ease(clamp((t - wk(7, 'eye')) / .8));
  const cam = zoomAt(t < eyeT ? 540 : 700, t < eyeT ? 760 : 820, z, dr[0], dr[1]);
  highlands(ctx, zoomAt(540, 820, 1.02, dr[0], dr[1]), t);
  applyCam(ctx, cam, 1);
  rabbitSil(ctx, 690, 1000, 1.2, t, ramp(t, eyeT - .2, .3));
  // its eye: a big eyeball pops where the eye would be
  eyeball(ctx, 594, 838, 24, [-.5, 0], ramp(t, wk(7, 'eye') - .05, .2));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const flipT = wk(7, 'century') - .2, ca = 1 - ramp(t, eyeT + .1, .3) + ramp(t, flipT - .3, .3);
  calendar(ctx, 260, 340, t < flipT + .2 ? '1830s' : '1963', clamp((t - flipT) / .4), 1);
} });

// ---------- S08 (L08): 1963 lab: two scientists, a screen of stripes sliding one way, a recorder box ----------
function stripes(ctx, x, y, w, h, off, a = 1) {
  ctx.save(); ctx.globalAlpha = clamp(a); rrect(ctx, x, y, w, h, 14); fillStroke(ctx, '#fffaf0', 8);
  ctx.save(); rrect(ctx, x + 8, y + 8, w - 16, h - 16, 8); ctx.clip();
  for (let k = -2; k < 12; k += 2) { const yy = y + k * 50 + (off % 100 + 100) % 100; ctx.fillStyle = '#2b2530'; ctx.fillRect(x, yy, w, 50); }
  ctx.restore(); ctx.restore();
}
function scope(ctx, x, y, w, h, spikeAt, t, a = 1) {    // recorder screen; spikeAt(tx) -> spike height 0..1 at trace time tx
  ctx.save(); ctx.globalAlpha = clamp(a);
  rrect(ctx, x - 20, y - 20, w + 40, h + 80, 20); fillStroke(ctx, '#5b6168', 8);
  rrect(ctx, x, y, w, h, 12); fillStroke(ctx, '#15302a', 6);
  ctx.save(); rrect(ctx, x, y, w, h, 12); ctx.clip();
  for (let gx = x; gx < x + w; gx += 40) line(ctx, gx, y, gx, y + h, 2, 'rgba(120,255,180,.15)');
  ctx.beginPath(); const mid = y + h * .62;
  for (let px = 0; px <= w; px += 2) { const v = spikeAt(t - (w - px) / w * 2.2); ctx.lineTo(x + px, mid - v * h * .5); }
  ctx.lineWidth = 5; ctx.strokeStyle = '#7dffb0'; ctx.stroke(); ctx.restore();
  for (let i = 0; i < 3; i++) { circle(ctx, x + 40 + i * 60, y + h + 32, 14); fillStroke(ctx, ['#e0392f', '#f2b52a', '#cfd3d8'][i], 4); }
  ctx.restore();
}
function spikeTrain(rate) { return tx => { const r = rate(tx); if (r <= 0) return 0; const ph = (tx * 9 * r + 100) % 1; return ph < .12 ? Math.sin(ph / .12 * Math.PI) * (.4 + .6 * r) : 0; }; }
function cellBadge(ctx, x, y, r, up, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  circle(ctx, x, y, r); fillStroke(ctx, '#ffd6e0', 7); circle(ctx, x - r * .2, y - r * .15, r * .32); ctx.fillStyle = '#e88aa8'; ctx.fill();
  for (let k = 0; k < 5; k++) { const an = k / 5 * TAU + .3; line(ctx, x + Math.cos(an) * r, y + Math.sin(an) * r, x + Math.cos(an) * r * 1.45, y + Math.sin(an) * r * 1.45, 6, INK); }
  ctx.restore();
  bigArrow(ctx, x + r * 1.55, y, up, up ? UPC : DOWNC, a, r / 180);
}
const RATE = tx => tx < wk(8, 'recorded') ? .15 : tx < S[8] ? 1 : tx < wk(10, 'stopped') ? Math.max(.12, 1 - (tx - S[8]) / (wk(10, 'stopped') - S[8]) * .9) : 0;
const SPK = spikeTrain(RATE);
function labScene(ctx, cam, t, o) {
  labRoom(ctx, cam, t);
  applyCam(ctx, cam, 1);
  stripes(ctx, 545, 520, 320, 420, o.move ? -(t * 160) : -(o.stopAt || 0) * 160, 1);
  scope(ctx, 60, 640, 290, 200, SPK, t, 1);
  drawStick(ctx, C(SCI_A, { x: 450, y: 1000, s: 360, arms: { L: { ik: [-.34, -.48] }, R: [.35, -.2] }, face: Object.assign({ eyes: 'normal', look: [-.7, -.2], mouth: 'flat' }, o.faceA || {}) }));
  drawStick(ctx, C(SCI_B, { x: 945, y: 1000, s: 360, flip: -1, arms: { L: [.35, -.2], R: [1.3, -.5] }, face: Object.assign({ eyes: 'normal', look: [.5, -.4], mouth: 'flat' }, o.faceB || {}) }));
}
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const d = S[8] - S[7], dr = drift(t, 2);
  const cam = zoomAt(540, 760, 1.0 + .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  labScene(ctx, cam, t, { move: true, faceA: { blink: blinkAt(lt, 1.2) } });
  applyCam(ctx, cam, 1);
  cellBadge(ctx, 700, 380, 60, false, ramp(t, wk(8, 'one') - .1, .3));
  label(ctx, 'Rabbit eye study, 1963', 110, 260, ramp(t, wk(8, '1963'), .25) * (1 - clamp((t - (S[8] - .15)) / .12)));
} });

// ---------- S09 (L09): close on the recorder: spikes thin out while the stripes keep sliding ----------
SHOTS.push({ start: S[8], end: S[9], draw(ctx, lt, t) {
  const d = S[9] - S[8], dr = drift(t, 2);
  const cam = zoomAt(260, 740, 1.5 + .12 * ease(clamp(lt / d)), dr[0], dr[1]);
  labScene(ctx, cam, t, { move: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // a firing-rate bar that drains
  const r = RATE(t), ba = ramp(t, S[8] + .1, .3);
  ctx.save(); ctx.globalAlpha = ba; rrect(ctx, 870, 300, 110, 560, 24); fillStroke(ctx, '#fffaf0', 8);
  rrect(ctx, 885, 315 + 530 * (1 - r), 80, 530 * r, 16); fillStroke(ctx, DOWNC, 5); ctx.restore();
  cellBadge(ctx, 780, 1380, 60, false, ba);
} });

// ---------- S10 (L10): the stripes stop; the trace goes flat; the scientists lean in ----------
SHOTS.push({ start: S[9], end: S[10], tr: 'cut', draw(ctx, lt, t) {
  const d = S[10] - S[9], dr = drift(t, 2), stop = wk(10, 'stopped');
  const cam = zoomAt(520, 760, 1.15 - .1 * ease(clamp(lt / d)), dr[0], dr[1]);
  const sil = ramp(t, wk(10, 'silent') - .1, .2);
  labScene(ctx, cam, t, { move: t < stop, stopAt: stop, faceA: { eyes: sil > .5 ? 'wide' : 'normal', browUp: sil, mouth: sil > .5 ? 'o' : 'flat' }, faceB: { eyes: sil > .5 ? 'wide' : 'normal', browUp: sil, mouth: sil > .5 ? 'o' : 'flat' } });
  applyCam(ctx, cam, 1);
  if (sil > 0) { ctx.save(); ctx.globalAlpha = sil; rrect(ctx, 150, 560, 260, 70, 35); fillStroke(ctx, 'rgba(34,28,34,.88)', 5, '#fff'); text(ctx, '0', 280, 596, 50, '#7dffb0', INK, 0); ctx.restore(); }
} });

// ---------- S11-S14 (L11-L14): inside the head: two meters, UP cells and DOWN cells ----------
// ADDAMS's head large on the left; a panel on the right holds the two meters. u, dn = meter levels 0..1.
function meters(ctx, x, y, u, dn, a, t, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  rrect(ctx, x - 250, y - 330, 500, 640, 40); fillStroke(ctx, '#fffaf0', 9);
  for (const [k, lv, col, up, name] of [[-1, u, UPC, true, 'UP'], [1, dn, DOWNC, false, 'DOWN']]) {
    const cx = x + k * 110, top = y - 230, hgt = 400;
    rrect(ctx, cx - 60, top, 120, hgt, 22); fillStroke(ctx, '#e6e1d6', 7);
    const lvv = clamp(lv) * (1 + .015 * Math.sin(t * 7 + k));
    rrect(ctx, cx - 48, top + hgt - 12 - (hgt - 24) * lvv, 96, (hgt - 24) * lvv, 14); fillStroke(ctx, col, 5);
    if (o.win && up) { star5(ctx, cx, top - 50, 40 * o.win, t * .8); }
    bigArrow(ctx, cx, y + 230, up, col, 1, .28);
    text(ctx, name, cx, top - (o.win && up ? 105 : 40), 44, INK, '#fffaf0', 0);
  }
  if (o.eq) text(ctx, '=', x, y - 30, 110, INK, '#fffaf0', 0, 'Poppins', 700);
  ctx.restore();
}
function headShot(ctx, cam, t, face, o = {}) {
  falls(ctx, cam, t, { rise: o.rise || 0, chev: o.chev || 0 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = 'rgba(255,250,240,.25)'; ctx.fillRect(0, 0, W, H);
  drawStick(ctx, C(ADDAMS, { x: 250, y: 1580, s: 1000, shadow: false, face }));
  // brain glow on his head, linked to the panel
  const hx = 250, hy = 1580 - .765 * 1000;
  ctx.save(); ctx.globalAlpha = .9 * (o.glow == null ? 1 : o.glow); ellipse(ctx, hx, hy - 105, 100, 42); fillStroke(ctx, '#ffc2d1', 7);
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(hx + i * 46, hy - 98, 20, Math.PI, 0); ctx.lineWidth = 6; ctx.strokeStyle = '#e88aa8'; ctx.stroke(); }
  ctx.setLineDash([12, 14]); line(ctx, hx + 100, hy - 110, 540, 600, 6, '#ffffff'); ctx.restore();
}
SHOTS.push({ start: S[10], end: S[11], tr: 'whip', draw(ctx, lt, t) {
  const d = S[11] - S[10], dr = drift(t, 2);
  headShot(ctx, zoomAt(560, 700, 1.1 + .06 * ease(clamp(lt / d)), dr[0], dr[1]), t, { eyes: 'normal', look: [.8, -.4], mouth: 'flat', blink: blinkAt(lt, 2.2) });
  const a = ramp(t, wk(11, 'brain') - .1, .3), u = ramp(t, wk(11, 'opposite') - .1, .4), dn = ramp(t, wk(11, 'directions') - .1, .4);
  meters(ctx, 720, 620, .6 * u, .6 * dn, a, t);
} });
SHOTS.push({ start: S[11], end: S[12], draw(ctx, lt, t) {
  const d = S[12] - S[11], dr = drift(t, 2);
  headShot(ctx, zoomAt(380, 760, 1.2 - .08 * ease(clamp(lt / d)), dr[0], dr[1]), t, { eyes: 'normal', look: [.6, -.2], mouth: 'smile' });
  const wob = Math.sin((t - S[11]) * 7) * .12 * (1 - ramp(t, wk(12, 'balance') - .2, .4));
  meters(ctx, 720, 620, .6 + wob, .6 - wob, 1, t, { eq: ramp(t, wk(12, 'balance') - .1, .25) > .5 });
} });
SHOTS.push({ start: S[12], end: S[13], tr: 'whip', draw(ctx, lt, t) {
  const d = S[13] - S[12], dr = drift(t, 2);
  // he looks at the water; the DOWN meter drains as the water pours
  headShot(ctx, zoomAt(720, 640, 1.3 + .1 * ease(clamp(lt / d)), dr[0], dr[1]), t, { eyes: 'normal', look: [1, 0], mouth: 'flat', turn: .3 });
  const dn = .6 - .42 * ramp(t, wk(13, 'tires') - .1, 1.2);
  meters(ctx, 720, 620, .6, dn, 1, t);
  if (t > wk(13, 'tires')) { ctx.save(); ctx.globalAlpha = .9; sweat(ctx, 920, 330, 30, ramp(t, wk(13, 'tires'), .3)); ctx.restore(); }
} });
SHOTS.push({ start: S[13], end: S[14], tr: 'cut', draw(ctx, lt, t) {
  const d = S[14] - S[13], dr = drift(t, 2), look = wk(14, 'turn');
  const lk = ramp(t, look - .1, .35);
  headShot(ctx, zoomAt(lerp(720, 380, lk), 700, 1.25, dr[0], dr[1]), t, { eyes: 'normal', look: [lerp(1, -1, lk), -.1], mouth: 'flat', turn: lerp(.3, -.3, lk) });
  const win = ramp(t, wk(14, 'win') - .1, .3);
  meters(ctx, 720, 620, .6, .18, 1, t, { win });
  if (win > 0) { ctx.save(); ctx.globalAlpha = win; text(ctx, '>', 720, 590, 120, INK, '#fffaf0', 0); ctx.restore(); }
} });

// ---------- S15 (L15): back at the falls, wide: the solid rock seems to climb; he stares, amazed ----------
SHOTS.push({ start: S[14], end: S[15], tr: 'whip', draw(ctx, lt, t) {
  const d = S[15] - S[14], dr = drift(t, 2), e = ease(clamp(lt / d));
  const cam = zoomAt(lerp(300, 480, e), 760, 1.3 - .25 * e, dr[0], dr[1]);
  falls(ctx, cam, t, { rise: 170 * (t - S[14]), chev: ramp(t, wk(15, 'climbing') - .3, .3) });
  applyCam(ctx, cam, 1);
  addamsAtFalls(ctx, 470, 1000, 420, 1, { arms: { L: [2.2, .3], R: [.4, -.2] }, face: { eyes: 'wide', mouth: 'o', browUp: 1 } });
  // small meter badge in the sky: UP over DOWN
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const ba = ramp(t, wk(15, 'signal') - .1, .3);
  if (ba > 0) { ctx.save(); ctx.globalAlpha = ba; rrect(ctx, 760, 240, 220, 200, 30); fillStroke(ctx, '#fffaf0', 7);
    rrect(ctx, 790, 280, 60, 130, 12); fillStroke(ctx, UPC, 5); rrect(ctx, 890, 370, 60, 40, 12); fillStroke(ctx, DOWNC, 5); ctx.restore(); }
} });

// ---------- sound ----------
sfx('water_flow', S[0], .3);
sfx('whoosh_up', wk(1, 'climb'), .3);
sfx('clock_tick_soft', wk(3, 'few'), .25);
sfx('detune_blip', wk(5, 'twitching'), .25);
sfx('stamp_thump', wk(6, 'wrong'), .35);
sfx('page_flip', wk(7, 'century') - .2, .3);
sfx('switch_click', wk(8, 'recorded'), .3);
sfx('signal_fade_crackle', wk(10, 'stopped'), .3);
sfx('star_twinkle_pop', wk(14, 'win'), .3);
sfx('low_swell_resolve', wk(15, 'climbing'), .3);
bed('canyon_wind_light', S[0], S[6], .12);
bed('near_silent_room_air', S[7], S[10], .12);
bed('canyon_wind_light', S[14], S[15], .12);
tension(S[8], S[10]);  // L09-L10: the cells fade, then fall silent
