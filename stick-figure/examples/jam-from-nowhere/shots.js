// ---------- Jam from nowhere: 9 scenes from scripts/jam-from-nowhere/scene-specs/stick-figure.json ----------
// Scene cuts land on the frame of the first word of each scene's narration (same frame as the caption change).
// The video ends at the end of narration/voice.wav (0.4 s after the last word).
const END = VOICE_END;
const S = [0, ...[2, 3, 4, 5, 6, 7, 8, 9].map(l => cutAt(wt(l, 0))), END];
const SHOTS = [];

// ---- ring seen with pitch (S01, S02 end) ----
const RING = { cx: 540, cy: 730, R: 370, tw: 86, L: 62 };
function ring34(ctx, cam, t, cars, o) {
  const { cx, cy, R, tw, L } = RING, sp = o.sp, hz = cy - R * sp - 170;
  applyCam(ctx, cam, .25);
  const g = ctx.createLinearGradient(0, hz - 700, 0, hz); g.addColorStop(0, '#3ea6ee'); g.addColorStop(1, '#c9ecfb'); ctx.fillStyle = g; ctx.fillRect(-900, hz - 1600, 2900, 1700);
  drawSun(ctx, 880, hz - 230, 60, t, .8);
  drawCloud(ctx, 200 + t * 6, hz - 260, 80, 3, .95); drawCloud(ctx, 700 + t * 4, hz - 120, 60, 5, .95);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#5aa65a'; ctx.beginPath(); ctx.moveTo(-900, hz + 4);
  for (let x = -900; x <= 2000; x += 26) ctx.lineTo(x, hz - 22 - 12 * Math.sin(x * .023) - 8 * Math.sin(x * .061)); ctx.lineTo(2000, hz + 4); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.55)'; ctx.stroke();
  grassPlane(ctx, -900, hz, 2000, 2600, 60);
  for (const [x, y, r, s] of [[70, hz + 70, 46, 1], [1010, hz + 90, 52, 2], [-40, cy + 40, 60, 3], [1120, cy - 10, 58, 4], [300, hz + 30, 34, 5], [800, hz + 26, 30, 6]]) treeTop(ctx, x, y, r, s, .6);
  ringTrack(ctx, cx, cy, R, tw, sp);
  const pts = [];
  for (let i = 0; i < N_CARS; i++) { const ph = -cars.th[i]; pts.push({ i, x: cx + R * Math.cos(ph), y: cy + R * Math.sin(ph) * sp, hd: ph - Math.PI / 2, b: cars.v ? brakeOf(cars.v[i]) : 0 }); }
  pts.sort((a, b) => a.y - b.y);
  const drawCar = p => carOnGround(ctx, p.x, p.y, p.hd, L, RING_COLS[p.i], p.b, sp, { driver: p.i === 0 ? DRIVER_RED : null });
  pts.filter(p => p.y < cy).forEach(drawCar);
  if (o.centre) o.centre(ctx);
  pts.filter(p => p.y >= cy).forEach(drawCar);
}

// S01: 22 cars already circling; on "jam" brake lights flare at the top of the ring and those cars bunch
const SIM1 = ringSim({ t0: 0, t1: S[1] + .1, theta0: -(Math.PI / 2 + .8), J: () => Math.PI / 2, K: t => .97 * ramp(t, wt(1, 11) - .2, .3), sigma: .34, gmin: .62 });
SHOTS.push({ start: S[0], end: S[1], tr: 'whip', draw(ctx, lt, t) {
  const dr = drift(t, 3), cam = zoomAt(540, 700, 1.2 + lt * .045, dr[0], dr[1]);
  ring34(ctx, cam, t, SIM1(t), { sp: .56 });
  // on "jam": a soft red pulse round the bunching cars at the top of the ring
  const pu = clamp((t - wt(1, 11)) / .7);
  if (pu > 0 && pu < 1) { applyCam(ctx, cam, 1); ctx.save(); ctx.globalAlpha = 1 - pu; ellipse(ctx, RING.cx + 60, RING.cy - RING.R * .56, 110 + 120 * easeOut(pu), (110 + 120 * easeOut(pu)) * .45); ctx.lineWidth = 12; ctx.strokeStyle = '#ff3b2f'; ctx.stroke(); ctx.restore(); }
  label(ctx, 'Sugiyama team, 2008', 108, 384, ramp(t, wt(1, 3), .25) * (1 - clamp((t - (S[1] - .106)) / .1)));
} });

// S02: ground level in the infield; the researcher sets the camera pole, cars roll one by one into even spots;
// on "around" the camera lifts to the whole ring, evenly spaced (label 230 m around)
const LIFT = wt(2, 6) - .12, LIFT_D = .36;
const OFF = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); });
function s02Ground(ctx, t) {
  const lt = t - S[1], dr = drift(t, 2), cam = zoomAt(540, 860, 1.04 + lt * .03, dr[0], dr[1]);
  sideBG(ctx, 0, 640, { t });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-400, 640, 1900, 1600);
  trackStrip(ctx, 0, 676, 744);
  grassTufts(ctx, 0, 770, 1050, 1, 6, 22); foreground(ctx, 0);
  // cars roll in from the right one by one and stop at even spots (they drive anticlockwise: leftwards here)
  for (let k = 0; k < 6; k++) {
    const t0 = wt(2, 2) - .45 + k * .16, p = clamp((t - t0) / .75), x = lerp(1260, 150 + k * 180, easeOut(p));
    if (p <= 0) continue;
    carSide(ctx, x, 742, 124, { col: RING_COLS[(k * 4 + 3) % N_CARS], flip: true, brake: p > .2 && p < 1 ? 1 : 0, wheel: -x / 14 });
  }
  // even-gap ticks under the far track once the cars are placed
  const ev = ramp(t, wt(2, 5), .3);
  for (let k = 0; k < 5; k++) bracket(ctx, 150 + k * 180 + 66, 150 + (k + 1) * 180 - 66, 630, ev, .55);
  // the camera pole rises on "had"; the lens turns once round
  const h = 40 + 290 * kf(t, [[wt(2, 1), 0], [wt(2, 1) + .6, 1, backOut]]), spin = kf(t, [[wt(2, 1) + .5, 0], [wt(2, 1) + 1.4, TAU]]);
  cameraPole(ctx, 700, 1040, h, spin, 1.15);
  // researcher walks in, reaches to the pole, then points along the ring at the even gaps
  const walk = lt < .75, x = lerp(160, 390, easeOut(clamp(lt / .75))), pt = ramp(t, wt(2, 5) - .1, .3);
  const reach = clamp(kf(t, [[wt(2, 1) - .1, 0], [wt(2, 1) + .2, 1], [wt(2, 1) + .8, 1], [wt(2, 1) + 1.1, 0]]) - pt);
  const armR = walk ? walkArms(lt).R : pt > 0 ? [lerp(.3, 2.25, pt), lerp(-.1, .15, pt)] : { ik: [lerp(.2, .62, reach), lerp(-.45, -.62, reach)] };
  drawStick(ctx, Object.assign({}, RESEARCHER, { x, y: 1040, s: 500,
    legs: walk ? walkLegs(lt) : undefined, arms: { L: walk ? walkArms(lt).L : [.25, -.1], R: armR },
    face: { eyes: 'normal', look: pt > 0 ? [.8, -.3] : [.7, 0], mouth: 'flat', blink: (lt > 1.7 && lt < 1.8) ? 1 : 0 } }));
}
function s02Ring(ctx, t) {
  const lt = t - LIFT, dr = drift(t, 2), cam = zoomAt(540, 720, 1.5 - .3 * ease(clamp(lt / 2.2)), dr[0], dr[1]);
  const th = Float64Array.from({ length: N_CARS }, (_, i) => -Math.PI / 2 - .4 + i * GAP_EVEN + W0 * .55 * lt);
  ring34(ctx, cam, t, { th }, { sp: .62, centre: ctx => {
    const { cx, cy } = RING;
    cameraPole(ctx, cx + 30, cy + 4, 300, t * 4, .3);
    drawStick(ctx, Object.assign({}, RESEARCHER, { x: cx - 34, y: cy + 8, s: 160, arms: { L: [.25, -.1], R: [2.25, .15] }, face: { eyes: 'normal', look: [.7, -.4], mouth: 'flat' } }));
  } });
  label(ctx, '230 m around', 108, 384, ramp(t, wt(2, 6), .25) * (1 - clamp((t - 9.6) / .1)));
}
function vblit(ctx, src, dy, blur) {  // vertical motion blur, like main.js's whip but up/down
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const n = blur > 2 ? 7 : 1;
  for (let k = 0; k < n; k++) { ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(src, 0, dy + (n > 1 ? (k / (n - 1) - .5) * blur : 0)); }
  ctx.restore();
}
SHOTS.push({ start: S[1], end: S[2], draw(ctx, lt, t) {
  if (t < LIFT) return s02Ground(ctx, t);
  if (t >= LIFT + LIFT_D) return s02Ring(ctx, t);
  const p = (t - LIFT) / LIFT_D, e = ease(p), blur = Math.sin(p * Math.PI) * 300;
  OFF[0].setTransform(1, 0, 0, 1, 0, 0); OFF[0].fillStyle = '#000'; OFF[0].fillRect(0, 0, W, H); s02Ground(OFF[0], t);
  OFF[1].setTransform(1, 0, 0, 1, 0, 0); OFF[1].fillStyle = '#000'; OFF[1].fillRect(0, 0, W, H); s02Ring(OFF[1], t);
  vblit(ctx, OFF[0].canvas, e * H, blur); vblit(ctx, OFF[1].canvas, e * H - H, blur);
} });

// S03: close on driver_red; the needle settles on 30 on "30"; on "follow" his eyes go to the car ahead and stay
SHOTS.push({ start: S[2], end: S[3], tr: 'whip', draw(ctx, lt, t) {
  const d = S[3] - S[2], camX = 900 * lt, dr = drift(t, 2), cam = zoomAt(520, 760, 1 + .1 * ease(lt / d), dr[0], dr[1]);
  sideBG(ctx, camX * .3, 610, { t });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-300, 610, 1700, 1500);
  grassTufts(ctx, camX, 640, 860, .6, 2, 14);
  trackStrip(ctx, camX, 860, 1050);
  grassTufts(ctx, camX, 1080, 1300, 1.3, 9, 10); foreground(ctx, camX, 1280, 1.6);
  const L = 600, k = L / 200, bob = Math.sin(t * 17) * 1.2;
  carSide(ctx, 880 + 300, 1000, L, { col: CAR.yellow, wheel: camX / (25 * k), bob: Math.sin(t * 15 + 1) * 1.2 });
  streaks(ctx, 90, 820, .8, 150);
  const look = t < wt(3, 12) ? [.35, .05] : [lerp(.35, 1, ramp(t, wt(3, 12), .2)), .1];
  carSide(ctx, 400, 1000, L, { col: CAR.red, wheel: camX / (25 * k), bob, driver: Object.assign({}, DRIVER_RED, { look, blink: (t > S[2] + .75 && t < S[2] + .85) ? 1 : 0 }) });
  const t7 = wt(3, 7), val = kf(t, [[S[2], 0], [t7 - .1, 4], [t7 + .4, 33, easeOut], [t7 + .75, 30]]) + (t > t7 + .75 ? .4 * Math.sin(t * 9) : 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  speedo(ctx, 300, 390, 150, val, ramp(t, S[2] + .05, .3));
} });

// S04 + S05: top view of the ring; gaps ripple, a clump of about five forms at the top and stops and starts;
// then the clump slides clockwise while every car still drives anticlockwise (white and red arrows)
const TOP = { cx: 540, cy: 650, R: 390, tw: 84, L: 54 };
const JSTART = S[4], jamDisp = t => { const u = t - JSTART; return u <= 0 ? 0 : u < .6 ? VJAM * u * u / 1.2 : VJAM * (u - .3); };
const SIM2 = ringSim({ t0: S[3], t1: S[5] + .2, theta0: .9, sigma: .3,
  J: t => Math.PI / 2 - jamDisp(t),
  K: t => { const k = .95 * ramp(t, wt(4, 5) - .2, .35), t9 = wt(4, 9); return t < t9 ? k : .95 - .6 * Math.max(0, Math.sin(TAU * (t - t9) / 1.15)); },
  rip: t => 1 - ramp(t, wt(4, 5), .4), gmin: .56 });
function ringTop(ctx, cam, t, cars, after) {
  const { cx, cy, R, tw, L } = TOP;
  applyCam(ctx, cam, 1);
  grassPlane(ctx, -900, -900, 2000, 2900, 80);
  for (const [x, y, r, s] of [[60, 170, 70, 1], [1020, 190, 62, 2], [70, 1150, 66, 3], [1010, 1170, 74, 4], [-60, 650, 60, 5], [1140, 650, 64, 6], [540, 1300, 58, 7], [300, 1420, 50, 8], [820, 1480, 56, 9], [160, 1700, 60, 10], [940, 1760, 52, 11]]) treeTop(ctx, x, y, r, s, 1);
  ringTrack(ctx, cx, cy, R, tw, 1);
  circle(ctx, cx, cy, 16); fillStroke(ctx, '#a7adb3', 5); circle(ctx, cx, cy, 8); ctx.fillStyle = '#3d4349'; ctx.fill();
  if (after) after(ctx, 'under');
  for (let i = 0; i < N_CARS; i++) {
    const ph = -cars.th[i]; ctx.save(); ctx.translate(cx + R * Math.cos(ph), cy + R * Math.sin(ph)); ctx.rotate(ph - Math.PI / 2);
    ctx.save(); ctx.translate(3, 4); ctx.scale(L / 100, L / 100); carTopShape(ctx); ctx.fillStyle = 'rgba(40,30,40,.25)'; ctx.fill(); ctx.restore();
    carTop(ctx, L, RING_COLS[i], brakeOf(cars.v[i]), 3); ctx.restore();
  }
  if (after) after(ctx, 'over');
}
const clumpPos = t => { const ph = -(Math.PI / 2 - jamDisp(t)) - .12; return [TOP.cx + TOP.R * Math.cos(ph), TOP.cy + TOP.R * Math.sin(ph), ph]; };
SHOTS.push({ start: S[3], end: S[4], draw(ctx, lt, t) {
  const d = S[4] - S[3], dr = drift(t, 2);
  ringTop(ctx, zoomAt(540, 330, 1.02 + .33 * ease(clamp(lt / d)), dr[0], dr[1]), t, SIM2(t));
} });
SHOTS.push({ start: S[4], end: S[5], draw(ctx, lt, t) {
  const d = S[5] - S[4], [qx, qy, qph] = clumpPos(t), zt = clamp((lt - (d - .15)) / .15);
  const z = 1.12 * (1 + 1.6 * easeIn(zt)), cam = zoomAt(lerp(540, qx, .3 + .7 * zt), lerp(520, qy, .3 + .7 * zt), z);
  const tw5 = wt(5, 5), pw = ramp(t, tw5, .45), pr = ramp(t, tw5 + .3, .45), top = -Math.PI / 2;
  ringTop(ctx, cam, t, SIM2(t), (ctx, layer) => {
    const { cx, cy, R } = TOP;
    if (layer === 'under') arcArrow(ctx, cx, cy, R + 78, 1, top + .8, top - .5, pw, '#ffffff', 20);
    else arcArrow(ctx, cx, cy, R - 78, 1, qph - .3, qph + .7, pr, '#ff3b2f', 20);
  });
  wash(ctx, .55 * zt, '#ffffff');
} });

// S06: side view at the clump; the red car leaves its front, the blue car rolls up to its back and stops;
// the camera pans left slowly so the clump drifts left while every car moves right
const P6 = { X0: 800, dj: 220, T0: wt(6, 1) + .07, dt: 1.165, dwell: 3 * 1.165, v0: 283, tb: .7, ta: .8 };  // jam drifts back at dj/dt = 189 px/s = 2/3 of v0; car 5 (blue) stops on "at"
const COL6 = { '-2': CAR.teal, '-1': CAR.pink, 0: CAR.red, 1: CAR.yellow, 2: CAR.purple, 3: CAR.orange, 4: CAR.green, 5: CAR.blue, 6: CAR.sky };
SHOTS.push({ start: S[5], end: S[6], draw(ctx, lt, t) {
  const camX = -170 * lt, zi = 1 - ease(clamp(lt / .15)), dr = drift(t, 2), cam = zoomAt(450, 860, 1 + .5 * zi, dr[0], dr[1]);
  sideBG(ctx, camX * .4, 640, { t });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-500, 640, 2100, 1600);
  grassTufts(ctx, camX, 670, 870, .7, 3, 16);
  trackStrip(ctx, camX, 880, 1046);
  grassTufts(ctx, camX, 1060, 1250, 1.2, 8, 10); foreground(ctx, camX);
  const L = 200, k = L / 200;
  for (let c = 6; c >= -2; c--) {
    const s = jamCar(c, t, P6), x = s.x - camX;
    if (x < -300 || x > 1400) continue;
    const drv = c === 0 ? DRIVER_RED : c === 5 ? DRIVER_BLUE : null;
    if (c === 0 && t > P6.T0) streaks(ctx, x - 110, 900, clamp((t - P6.T0) / .4) * .9, 150);
    carSide(ctx, x, 990, L, { col: COL6[c], brake: s.brake, glow: s.brake * .35, wheel: s.x / (25 * k), driver: drv && Object.assign({}, drv, { look: [.7, 0] }) });
  }
  wash(ctx, .55 * zi, '#ffffff');
} });

// S07 + S08: four cars in a line (yellow, purple, green, blue at the back), camera following
const LINE = [CAR.yellow, CAR.purple, CAR.green, CAR.blue], LX = [880, 630, 380, 130], LINE_L = 185, LINE_Y = 990;
function lineScene(ctx, t, camX, cam, xs, st) {
  sideBG(ctx, camX * .35, 640, { t });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-800, 640, 2700, 1800);
  grassTufts(ctx, camX, 670, 870, .7, 5, 16);
  trackStrip(ctx, camX, 880, 1046);
  grassTufts(ctx, camX, 1060, 1250, 1.2, 7, 10); foreground(ctx, camX);
  const k = LINE_L / 200;
  for (let c = 3; c >= 0; c--) carSide(ctx, xs[c], LINE_Y, LINE_L, { col: LINE[c], wheel: (camX + xs[c]) / (25 * k), bob: Math.sin(t * 14 + c) * 1, brake: st ? st[c].brake : 0, glow: st ? st[c].glow : 0,
    driver: c === 3 ? Object.assign({}, DRIVER_BLUE, { look: [.7, 0], lean: st ? st[c].lean : 0 }) : null });
}
SHOTS.push({ start: S[6], end: S[7], draw(ctx, lt, t) {
  const camX = 320 * lt, dr = drift(t, 2), cam = zoomAt(540, 900, .97 + .04 * lt / (S[7] - S[6]), dr[0], dr[1]);
  const wob = .25 + .75 * ramp(t, wt(7, 9), .4), xs = LX.map((x, c) => x + (c ? wob * 16 * Math.sin(t * (2.1 + c * .7) + c * 2.2) : 0));
  lineScene(ctx, t, camX, cam, xs);
  const pop = t5 => clamp((t - t5) / .3);
  for (let c = 0; c < 3; c++) { const p = pop(wt(7, 5) + c * .12); bracket(ctx, xs[c + 1] + LINE_L / 2 + 4, xs[c] - LINE_L / 2 - 4, LINE_Y - 186, p, .5 + .5 * backOut(p)); }
} });
// S08: the line closes up; the front car blinks once; each car behind brakes harder; the blue car stops
const BR = [[wt(8, 6), .22, .45], [wt(8, 8) + .05, .45, .7], [wt(8, 11), .75, .9], [wt(8, 13), 1, 99]];  // [start, dip of speed, length]
SHOTS.push({ start: S[7], end: S[8], tr: 'whip', draw(ctx, lt, t) {
  const v0 = 200, camX = v0 * lt, d = S[8] - S[7], dr = drift(t, 2);
  const cam = zoomAt(600, 900, .98 - .16 * ease(clamp((t - wt(8, 8)) / 2.2)), dr[0], dr[1]);
  const close = ease(clamp((t - wt(8, 3)) / .7));
  const st = BR.map(([t0, dip, len], c) => {
    // speed loss rises over .25 s, holds, falls over .3 s (the last car stays stopped); x = lost distance
    const u = t - t0, up = .25, dn = .3;
    let lost = 0, on = 0;
    if (u > 0) {
      const hold = Math.max(0, len - up - dn);
      if (u < up) { lost = dip * u * u / (2 * up); on = 1; }
      else if (u < up + hold) { lost = dip * (up / 2 + (u - up)); on = 1; }
      else { const w = Math.min(u - up - hold, dn); lost = dip * (up / 2 + hold + w - w * w / (2 * dn)); on = u < up + hold + dn * .6 ? 1 : 0; }
    }
    return { dx: -v0 * lost, brake: on, glow: on * (.35 + .35 * c) * (.85 + .15 * Math.sin(t * 20)), lean: c === 3 ? .1 * ramp(t, t0 + .2, .2) * (1 - .4 * ramp(t, t0 + .5, .3)) : 0 };
  });
  const xs = LX.map((x, c) => x + c * 36 * close + st[c].dx);
  lineScene(ctx, t, camX, cam, xs, st);
  // the slowdown travels back down the line as a red glow that grows from car to car
  for (let c = 0; c < 3; c++) {
    const p = clamp((t - BR[c][0] - .1) / (BR[c + 1][0] - BR[c][0])); if (p <= 0 || p >= 1) continue;
    const x = lerp(xs[c], xs[c + 1], ease(p)) - LINE_L * .5, r = lerp(50 + 30 * c, 80 + 30 * c, p), y = LINE_Y - 60;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(255,60,40,.75)'); g.addColorStop(1, 'rgba(255,60,40,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
} });

// S09: sunny motorway from high to the side; a band of red brake lights slides back along the queue while cars
// drive forwards through it; on "on" the red car leaves its front into open road
const P9 = [{ X0: 480, dj: 180, T0: wt(9, 13), dt: 1.25, dwell: 5, v0: 216, tb: .7, ta: .8, y: 972, L: 150 },  // band drifts back at 144 px/s = 2/3 of v0
            { X0: 545, dj: 160, T0: wt(9, 13) - .55, dt: 1.11, dwell: 4.44, v0: 216, tb: .7, ta: .8, y: 860, L: 130 }];
const COL9 = [CAR.yellow, CAR.teal, CAR.purple, '#9aa3ad', CAR.green, CAR.white, CAR.sky, '#9ccc3a', CAR.purple];  // no red, orange or blue: the red car must stand out, the blue car is driver_blue's
SHOTS.push({ start: S[8], end: S[9], draw(ctx, lt, t) {
  const d = S[9] - S[8], dr = drift(t, 2), e = ease(clamp(lt / d)), cam = zoomAt(lerp(700, 520, e), 860, 1.42 - .37 * e, dr[0], dr[1]);
  sideBG(ctx, 0, 470, { t });
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(-1600, 470, 4200, 2400);
  grassTufts(ctx, 0, 490, 550, 1, 11, 30); foreground(ctx, 0, 1000, 1, 21);
  // far carriageway (oncoming, free flow) + median + near carriageway
  for (const [y0, y1] of [[580, 720], [756, 985]]) { ctx.fillStyle = '#a9abaf'; ctx.fillRect(-1600, y0, 4200, y1 - y0); line(ctx, -1600, y0, 2600, y0, 6); line(ctx, -1600, y1, 2600, y1, 6);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let x = -1600; x < 2600; x += 120) ctx.fillRect(x, (y0 + y1) / 2 - 3, 60, 6); }
  ctx.fillStyle = '#7fbf58'; ctx.fillRect(-1600, 720, 4200, 36); line(ctx, -1600, 732, 2600, 732, 5, '#d9dde1'); line(ctx, -1600, 744, 2600, 744, 5, '#d9dde1');
  for (let i = 0; i < 9; i++) { const lane = i % 2, x = ((i * 470 + lane * 230 - 230 * t) % 2800 + 2800) % 2800 - 900; carSide(ctx, x, lane ? 712 : 645, 100, { col: COL9[(i + 3) % 9], flip: true, wheel: -x / 12 }); }
  // the jam band on the near carriageway
  const fr = P9[0].X0 - (t - P9[0].T0) / P9[0].dt * P9[0].dj, bx0 = fr - 3 * P9[0].dj - 110, bx1 = fr + 110 + P9[0].dj * .3;
  ctx.save(); ctx.globalAlpha = .22 * ramp(t, wt(9, 2) - .6, .5); rrect(ctx, bx0, 766, bx1 - bx0, 216, 40); ctx.fillStyle = '#ff3b2f'; ctx.fill(); ctx.restore();
  for (const [li, p] of P9.entries()) for (let c = 6; c >= -6; c--) {
    const s = jamCar(c, t, p), x = s.x;
    if (x < -900 || x > 2200) continue;
    const red = li === 0 && c === 0;
    if (red && t > p.T0) streaks(ctx, x - 80, p.y - 80, clamp((t - p.T0) / .4) * .9, 110);
    carSide(ctx, x, p.y, p.L, { col: red ? CAR.red : COL9[((c + 20) * 3 + li * 4) % 9], brake: s.brake, glow: s.brake * .3, wheel: x / (25 * p.L / 200),
      driver: red ? Object.assign({}, DRIVER_RED, { look: [.7, 0] }) : null });
  }
} });

// ---- sound (from the approved spec's cues; mix.cjs synthesises them) ----
sfx('engines_soft_ring', S[0], 0.25);  // S01
sfx('brake_squeak_soft', wt(1, 11), 0.3);  // S01
sfx('whoosh', S[1], 0.35);  // S02
sfx('camera_click', wt(2, 1), 0.3);  // S02
sfx('soft_pops_per_car', wt(2, 2), 0.2);  // S02
sfx('engine_hum_close', S[2], 0.25);  // S03
sfx('needle_tick', wt(3, 7), 0.3);  // S03
sfx('brake_squeak_soft', wt(4, 9), 0.3);  // S04
sfx('reverse_whoosh_soft', wt(5, 5), 0.35);  // S05
sfx('engine_rev_soft', wt(6, 1), 0.3);  // S06
sfx('brake_squeak_soft', wt(6, 9), 0.3);  // S06
sfx('soft_pop', wt(7, 5), 0.25);  // S07
sfx('brake_squeak_soft', wt(8, 6), 0.15);  // S08
sfx('brake_squeak_soft', wt(8, 11), 0.25);  // S08
sfx('brake_squeak_soft', wt(8, 14), 0.35);  // S08
sfx('whoosh', S[8], 0.35);  // S09
sfx('car_pass_soft', wt(9, 13), 0.3);  // S09
bed('open_air_engines_ring', S[0], S[8], 0.15);
bed('motorway_hum', S[8], S[9], 0.2);
tension(S[3], S[5]);  // L04-L05: the clump forms and moves backwards
