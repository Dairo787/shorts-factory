// "The Stairway You Can't Climb": the world's longest stairway (11,674 steps, Guinness) runs up the Niesen beside the
// Niesenbahn funicular; the railway was built 1906-1910 by hand (over 200 men by 1910) with help from a wooden auxiliary
// construction and no cranes or helicopters; the stairs are the railway's service and rescue staircase; anyone caught without
// permission has their details recorded and pays a fine; each June the whole staircase is opened for a race; the course
// record is 55:26 (June 2026); the funicular makes the same climb in 30 minutes.
// One set, MTN: a block pyramid with the stairs (stone treads) and the stepped concrete track bed of the funicular up its face
// (slope 2 in 3, about the operator's maximum of 68%), the valley station and gate at the foot, the top station on the summit.
// Shot tags: 'hist' (1906-1910: grey sky, a plank trestle, two builders laying the track bed; the stairs' own build date is
// unknown, so every 'hist' camera looks away from the stair side and the stair line is never in frame), 'race' (June morning).
// Today's stairs and track bed assemble together in L01-L02, so no shot implies which came first.
// Claim-safe picture choices (writing/02-claim-ledger.md): stylised scale (150 steps drawn, not 11,674); one car on one stretch
// (the real line is two funiculars); the trestle's shape is illustrative; the fine is a gold block dropped into a crate (symbol);
// the gate and sign are blank; one runner stands for the field (3 characters at most); the car passing the runner on L13 shows
// the car is faster (30 vs 55 min), not a real moment. No text, logos or likenesses anywhere.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, solid, basic, B, box, inst, group,
  drop, each, puffs, set, terrain, trees, person, walk, shot, label, emph, dip, flash, PI, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
const lin2 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const A = (w, n = 1) => at(w, n) - .02;

// ------------------------------------------------------------ geometry
const RUN = .6, RISE = .4, N = 150, SL = RISE / RUN, XT = N * RUN;          // 150 steps, top at x = 90, y = 60
const HT = N * RISE;
const slope = (x) => SL * x;
const stepTop = (x) => x < 0 ? 0 : x >= XT ? HT : (Math.floor(x / RUN) + 1) * RISE;
const hc = (i) => Math.max(0, Math.floor(SL * (i - .5)) - 2);                // corridor cells: 2 below the line (a raised causeway)
function hp(i, j) {                                                          // the pyramid
  const face = i <= XT ? (XT - i) * SL : i <= XT + 8 ? 0 : (i - XT - 8);
  const side = Math.abs(j - 1) * .85;
  let h = HT - Math.max(face, side);
  if (h > 2) h += hash2(i >> 1, j >> 1, 4) > .72 ? 1 : 0;
  return Math.max(0, Math.round(h));
}
const hAll = (i, j) => { const d = Math.abs(j - 1); if (i < 0 || i > XT + 1 || d > 12) return hp(i, j); return Math.min(hp(i, j), hc(i) + Math.max(0, d - 3)); };
const yBot = (xa, xb) => { let m = 1e9; for (let i = Math.round(xa); i <= Math.round(xb); i++) m = Math.min(m, hc(i)); return m; };

// ------------------------------------------------------------ a dropper: boxes (variable size) that land with the build's
// drop, squash and bounce; tOf(item, shot) gives each box its landing time for this shot (null = hidden)
function dropper(scene, mat, items, tOf, { D = .2, h0 = 2.2, sq = .22 } = {}) {
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), typeof mat === 'string' ? M[mat] : mat, items.length);
  im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
  items.forEach((b, i) => { b.spin = (hash2(i, 3, 17) - .5) * .8; });
  each((t, sh) => {
    items.forEach((b, i) => {
      const T = tOf(b, sh);
      if (T == null) { im.setMatrixAt(i, ZERO); return; }
      const u = t - (T - D); if (u < 0) { im.setMatrixAt(i, ZERO); return; }
      let y, sy, sxz, rot = 0;
      if (t < T) { const p = u / D; y = h0 * (1 - p * p); sy = sxz = .5 + .5 * p; rot = (1 - p) * (1 - p) * b.spin; }
      else { const v = t - T; y = v < .16 ? .15 * Math.sin(PI * v / .16) : 0; const k = sq * Math.exp(-v * 15) * Math.cos(v * 36); sy = 1 - k; sxz = 1 + k * .45; }
      const h = b.y1 - b.y0;
      q4.setFromEuler(e4.set(rot * .4, rot, b.rz || 0));
      im.setMatrixAt(i, m4.compose(v4.set(b.x, b.y0 + y + h * (.5 * sy), b.z), q4, s4.set(b.sx * sxz, h * sy, b.sz * sxz)));
    });
    im.instanceMatrix.needsUpdate = true;
  });
  return im;
}

// ------------------------------------------------------------ timing
const T = {
  stairway: at('stairway'), mountain: at('mountain'), L1: L(1), niesen: at('niesen'), L2: L(2), tracks: at('tracks'),
  cable: at('cable'), railway: at('railway'), HIST: L(3), century: at('century'), cranes: at('cranes'), MEN: L(4), hundred: at('hundred', 2),
  hand: at('hand'), help: at('help'), frame: at('frame'), wood: at('wood'), CARS: L(5), cars: at('cars'), slope: at('slope'), CREW: L(6),
  stairs: at('stairs'), crew: at('crew'), rescues: at('rescues'), FINE: L(7), caught: at('caught'), name: at('name'), fine: at('fine'), RACE: L(8),
  june: at('june'), opens: at('opens'), staircase: at('staircase'), race: at('race'), RUN: L(9), runners: at('runners'), step: at('step'), REC: L(10),
  record: at('record'), seconds: at('seconds'), LAST: L(11), riders: at('riders'), same: at('same'), thirty: at('thirty'),
};
const isHist = (sh) => sh && sh.tag === 'hist';

// ============================================================ MTN
const S = set({ sky: 'day', ground: 'grass', fog: [240, 950] });
{
  const top = (lo, hi, mat, fill) => terrain(S, (i, j) => { const h = hAll(i, j); return h >= lo && h < hi ? h : 0; }, { x0: -30, x1: 170, z0: -75, z1: 77, top: mat, fill });
  top(1, 34, 'grass', 'dirt'); top(34, 99, 'stone', 'stone');
  const tl = [];
  for (let n = 0; n < 340; n++) {
    const x = Math.round(-25 + hash2(n, 1, 9) * 180), z = Math.round(-70 + hash2(n, 2, 9) * 145);
    if (Math.abs(z - 1) < 15 && x > -14 && x < XT + 10) continue;
    const h = hAll(x, z); if (h > 30) continue;
    if (h < 1 && hash2(n, 5, 9) < .6) continue;
    tl.push([x, z, h, 4 + n % 3, n % 4 ? 'pine' : 'oak']);
  }
  trees(S, tl);
}
// stations: valley (beside the track at the foot) and top (on the summit)
const STONEW = solid('#a19c92'), ROOF = 'roof', BODY = solid('#3f7a52'), CREAM = solid('#e6dcc0');
{
  B(S, 'cobble', -8, 0, 3.4, 3, 1, 8.5); B(S, 'plank', -7.6, 1, 3.8, 2.6, 4, 8.1); B(S, ROOF, -8.4, 4, 3.0, 3.4, 4.6, 8.9); B(S, ROOF, -7.4, 4.6, 4.0, 2.4, 5.1, 7.9);
  B(S, 'dark', -2.5, 1, 3.75, -.8, 3, 3.81);                                  // doorway (blank, no text)
  const y = HT; B(S, 'cobble', XT + 1, y, -3.5, XT + 8, y + 1, 7); B(S, STONEW, XT + 1.4, y + 1, -3, XT + 7.6, y + 4, 6.5);
  B(S, ROOF, XT + .8, y + 4, -3.8, XT + 8.2, y + 4.6, 7.3); B(S, ROOF, XT + 1.8, y + 4.6, -2.6, XT + 7.2, y + 5.1, 6.1);
  for (let k = 0; k < 4; k++) B(S, M.glass, XT + 1.35, y + 2, -2.2 + k * 2.2, XT + 1.45, y + 3.2, -1 + k * 2.2);
}

// ------------------------------------------------------------ stairs, track bed, sleepers, rails
const steps = [], bed = [], sleepers = [], rails = [];
for (let k = 0; k < N; k++) {
  const xa = k * RUN, xb = xa + RUN, x = (xa + xb) / 2, y1 = (k + 1) * RISE, y0 = Math.min(yBot(xa, xb), y1 - RISE);
  steps.push({ k, x, z: 0, sx: RUN, sz: 1.2, y0, y1 });
  bed.push({ k, x, z: 2, sx: RUN, sz: 2, y0, y1: Math.max(y0 + .1, slope(xa) - .1) });
}
const RA = Math.atan(SL), RL = 3 / Math.cos(RA);
const slabs = [];
for (let m = 0; m < XT / 3; m++) { const x = 3 * m + 1.5; slabs.push({ k: Math.round(x / RUN), x, z: 2, sx: RL + .02, sz: 2, y0: slope(x) - .16, y1: slope(x) + .14, rz: RA }); }
for (let x = .6; x < XT; x += 1.2) sleepers.push({ k: Math.round(x / RUN), x, z: 2, sx: .26, sz: 1.7, y0: slope(x) + .14, y1: slope(x) + .26, rz: RA });
for (let m = 0; m < XT / 3; m++) for (const z of [1.45, 2.55]) { const x = 3 * m + 1.5; rails.push({ k: Math.round(x / RUN), x, z, sx: RL, sz: .14, y0: slope(x) + .26, y1: slope(x) + .4, rz: RA }); }
const PRE = 9;                                                                // steps already down at frame 0
const tStep = (k) => k < PRE ? -1 : lerp(.08, T.niesen - .25, Math.pow((k - PRE) / (N - PRE), .85));
const HB0 = 14, HB1 = 34;                                                     // the stretch the builders lay (hist)
const histBed = (b) => b.x < HB0 ? -1 : b.x <= HB1 ? lerp(T.MEN + .1, T.hand + .25, (b.x - HB0) / (HB1 - HB0)) : null;
dropper(S, 'stone', steps, (b, sh) => isHist(sh) ? null : tStep(b.k));
// today's stairs and track bed assemble together (L01-L02), so the picture says nothing about which came first (C19)
dropper(S, 'cobble', bed, (b, sh) => isHist(sh) ? histBed(b) : tStep(b.k) + .04);
dropper(S, 'concrete', slabs, (b, sh) => isHist(sh) ? histBed(b) : tStep(Math.min(N - 1, b.k + 2)) + .1, { h0: 1.4 });
dropper(S, 'plank', sleepers, (b, sh) => isHist(sh) ? histBed(b) : tStep(b.k) + .12, { h0: 1.2 });
dropper(S, 'steel', rails, (b, sh) => isHist(sh) ? (b.x < HB0 - 2 ? -1 : null) : tStep(b.k) + .2, { h0: 1.6 });
puffs(S, bed.filter((b) => b.k % 4 === 2 && b.k >= PRE).map((b) => ({ t: tStep(b.k) + .04, x: b.x, y: b.y1, z: 2, n: 6, r: .45, s: .13, col: '#cfc8b8', flat: .7 })), 70);
puffs(S, steps.filter((b) => b.k % 3 === 0 && b.k >= PRE).map((b) => ({ t: tStep(b.k), x: b.x, y: b.y1, z: 0, n: 7, r: .45, s: .14, flat: .7 })), 90);
puffs(S, bed.filter((b) => b.k % 3 === 0 && b.x >= HB0 && b.x <= HB1).map((b) => ({ t: histBed(b), x: b.x, y: b.y1, z: 2, n: 8, r: .5, s: .15, col: '#cfc8b8' })), 60);

// ------------------------------------------------------------ the 1906-1910 build (hist): plank trestle and its braces
const PLANK = 'plank';
const posts = [], braces = [];
for (let x = 3; x <= 60; x += 3) {
  const g = hAll(Math.round(x), 6), top = slope(x) + 1.6;
  posts.push({ x, z: 5.6, sx: .3, sz: .3, y0: g, y1: top });
  const xm = x + 1.5;
  braces.push({ x: xm, z: 5.6, sx: 3.5, sz: .22, y0: slope(xm) + 1.45, y1: slope(xm) + 1.7, rz: RA });            // top rail of the frame
  braces.push({ x: xm, z: 5.75, sx: 3.4, sz: .18, y0: slope(xm) + .55, y1: slope(xm) + .75, rz: RA + .45 });       // cross brace
}
dropper(S, PLANK, posts, (b, sh) => !isHist(sh) ? null : b.x < 12 ? -1 : lerp(T.HIST + .05, T.cranes, (b.x - 12) / 48));
dropper(S, PLANK, braces, (b, sh) => !isHist(sh) ? null : b.x < 12 ? -1 : b.x <= 36 ? lerp(T.frame - .1, T.wood + .3, (b.x - 12) / 24) : null);

// ------------------------------------------------------------ the funicular car (stepped compartments, no text)
const car = group(S, 0, 0, 0);
for (let c = 0; c < 3; c++) {
  const x0 = 1.3 * c, fl = SL * (x0 + 1.3) + .45;
  B(car, 'dark', x0 + .05, SL * x0 + .3, 1.2, x0 + 1.25, fl, 2.8);
  B(car, BODY, x0, fl, 1.1, x0 + 1.3, fl + 1.7, 2.9);
  B(car, CREAM, x0 + .1, fl + .75, 1.07, x0 + 1.2, fl + 1.35, 2.93);
  B(car, M.glass, x0 + .2, fl + .8, 1.04, x0 + 1.1, fl + 1.3, 2.96);
  B(car, CREAM, x0 - .05, fl + 1.7, 1.05, x0 + 1.35, fl + 1.9, 2.95);
}
const carS = (t, sh) => {
  if (isHist(sh) || t < T.cable - .27) return null;
  if (t < T.HIST) return lerp(.4, 8, easeIO(lin2(t, T.cable + .2, T.HIST)));
  if (t < T.CARS) return 8;
  if (t < T.FINE) return lerp(4, 28, easeIO(lin2(t, T.CARS, T.rescues)));
  if (t < T.REC) return 28;
  return Math.min(XT - 4, -3 + Math.max(0, t - T.REC) * CARV);
};
const RV = 62 / (DUR - .3 - T.runners);                                 // runner speed (x per s)
const xr = (t) => t < T.runners ? .3 : Math.min(XT - 6, .3 + (t - T.runners) * RV);
const CARV = (xr(T.same) + 3) / (T.same - T.REC);                            // the car catches the runner on "same"
const carDrop = drop;
each((t, sh) => {
  const s = carS(t, sh);
  car.visible = s != null;
  if (s == null) return;
  const d = t < T.HIST ? carDrop(t, T.cable - .05, .22, 1.6, .2) : { y: 0, sy: 1, sxz: 1 };
  car.position.set(s, slope(s) + .22 + d.y, 0); car.scale.set(d.sxz, d.sy, 1);
});

// ------------------------------------------------------------ people (3 at most): builder 1 (also the crew), builder 2, runner
const b1 = person({ hat: '#6b4f35', shirt: '#d9cfb6', pants: '#4a5a78', skin: 'light' });
const b2 = person({ hat: '#8a8378', shirt: '#b5513a', pants: '#5b4636', hair: '#2a1d14', skin: 'tan' });
const runner = person({ hat: null, shirt: '#e0402a', pants: '#26282e', hair: '#3a2418', skin: 'brown', straps: false });
S.add(b1, b2, runner);
const RAILC = B(S, 'steel', -1.8, -.07, -.07, 1.8, .07, .07); RAILC.visible = false;   // the rail the builders carry (L04)
const hAt = (x, z) => hAll(Math.round(x), Math.round(z));
each((t, sh) => {
  const P1 = b1.userData, P2 = b2.userData;
  b1.visible = b2.visible = false; RAILC.visible = false;
  if (isHist(sh)) {
    b1.visible = b2.visible = true;
    if (t < T.MEN) {                                                           // carrying a rail up the slope
      const x = lerp(7, 10.5, lin2(t, T.cranes - .3, T.MEN));
      b1.position.set(x + 1.4, hAt(x + 1.4, 4), 4); b2.position.set(x - 1.4, hAt(x - 1.4, 4), 4);
      b1.rotation.y = b2.rotation.y = PI / 2; walk(b1, t, true); walk(b2, t + .2, true);
      P1.armL.rotation.x = P1.armR.rotation.x = P2.armL.rotation.x = P2.armR.rotation.x = -.6;
      RAILC.visible = true; RAILC.position.set(x, hAt(x, 4) + 1.35, 4); RAILC.rotation.z = Math.atan(SL * .7);
    } else {                                                                  // laying blocks (L05), hammering on the frame (L06)
      const bx = lerp(HB0 + 1, HB1 - 4, lin2(t, T.MEN, T.hand)), hx = 19.5;
      const x1 = t < T.frame ? bx : hx, x2 = t < T.frame ? bx - 2.4 : hx - 3;
      const zz = t < T.frame ? 4 : 4.6; b1.position.set(x1, hAt(x1, zz), zz); b2.position.set(x2, hAt(x2, zz), zz);
      b1.rotation.y = b2.rotation.y = t < T.frame ? PI : 0;
      walk(b1, 0, false); walk(b2, 0, false);
      const sw = Math.max(0, Math.sin((t - T.MEN) * 2 * PI * 2.2));
      P1.armL.rotation.x = P1.armR.rotation.x = -1.3 + sw * .8; P2.armR.rotation.x = -1.5 + Math.max(0, Math.sin((t - T.MEN) * 2 * PI * 1.8 + 1)) * 1.1; P2.armL.rotation.x = -.4;
    }
    return;
  }
  if (t >= T.CREW && t < T.FINE) {                                                // the crew walks down the steps beside the rails
    b1.visible = true; const x = lerp(40, 35.5, lin2(t, T.CREW, T.FINE));
    b1.position.set(x, stepTop(x), -.1); b1.rotation.y = -PI / 2; walk(b1, t, true, 1.6);
  }
});
const tool = box(b1, solid('#b8402c'), .62, .95, 0, .5, .35, .3);           // the crew's toolbox (today only)
each((t, sh) => { tool.visible = !isHist(sh) && b1.visible; });
each((t) => {
  runner.visible = t >= T.RACE;
  if (!runner.visible) return;
  const x = xr(t), P = runner.userData;
  runner.position.set(x, stepTop(x) + .02, 0); runner.rotation.y = PI / 2;
  const on = t >= T.runners, s = on ? .9 * Math.sin(t * 2 * PI * 2.6) : 0;
  P.legL.rotation.x = s; P.legR.rotation.x = -s; P.armL.rotation.x = -s * .9; P.armR.rotation.x = s * .9;
  runner.rotation.z = on ? -.12 : 0;
});

// ------------------------------------------------------------ the gate at the foot of the steps, the crate and the fine
const gate = group(S, -.5, 0, -.85);                                         // hinge on the -z post
B(S, 'log', -.7, 0, -1.1, -.3, 1.7, -.7); B(S, 'log', -.7, 0, .7, -.3, 1.7, 1.1);
const panel = group(gate, 0, 0, 0);
for (const y of [.35, .8, 1.25]) B(panel, PLANK, -.08, y, .05, .08, y + .25, 1.65);
B(panel, PLANK, -.09, .3, .75, .09, 1.5, .95);
B(S, 'log', -2.3, 0, 1.6, -2.1, 1.8, 1.8); B(S, PLANK, -2.9, 1.2, 1.55, -1.5, 2.1, 1.65);   // blank sign, no text
const crate = B(S, PLANK, -2.1, 0, -2.7, -1.1, .8, -1.7);                    // the crate (gone once the race line starts)
each((t) => { crate.visible = t < T.RACE; });
const gold = box(S, 'gold', -1.6, 0, -2.2, .38, .38, .38);
each((t, sh) => {
  const on = !isHist(sh);
  gate.visible = on && t >= T.caught - .2;
  const d = drop(t, T.caught + .05, .2, 1.6, .2);
  panel.position.y = t < T.opens ? d.y : 0;
  gate.rotation.y = -1.75 * easeOut(lin2(t, T.opens, T.opens + .7));
  const g = drop(t, T.fine + .05, .22, 2.2, .3);
  gold.visible = on && g.vis && t < T.RACE; gold.position.set(-1.6, .8 + .19 * g.sy + g.y, -2.2); gold.scale.set(.38 * g.sxz, .38 * g.sy, .38 * g.sxz);
});
puffs(S, [{ t: T.caught + .05, x: -.5, y: .1, z: 0, n: 10, r: .5, s: .15 }, { t: T.fine + .05, x: -1.6, y: .85, z: -2.2, n: 12, r: .4, s: .1, col: '#ffd84a' }], 30);

// ============================================================ shots
const mv = (t0, t1, c0, c1, l0, l1 = l0, ext = 20, e = (x) => x) => (t) => { const u = e(lin2(t, t0, t1)); return [V(...c0.map((v, i) => lerp(v, c1[i], u))), V(...l0.map((v, i) => lerp(v, l1[i], u))), ext]; };
const FRONT = (t0, t1, ext = 70) => mv(t0, t1, [-62, 13, -14], [-58, 14, -13], [42, 31, 1], [42, 31.5, 1], ext);
// L01: low close at the foot, steps dropping up the slope; cut on "mountain" to the whole pyramid head on
shot(0, S, mv(0, T.mountain, [-2.5, 4.4, -5.2], [.5, 5.6, -5], [8, 4.4, .6], [11.5, 6.6, .6], 10, easeOut));
shot(A('mountain'), S, FRONT(T.mountain, T.L1));
// L02: along the steps looking up, then the side view of the whole line; labels
shot(T.L1 - .02, S, mv(T.L1, T.niesen, [-1.6, 2.4, -.2], [3.5, 5.6, -.2], [30, 21.5, .2], [34, 24.2, .2], 14));
shot(A('niesen'), S, mv(T.niesen, T.L2, [-75, 48, -118], [-71, 47, -112], [44, 30, 0], [44, 30, 0], 80));
// L03: the car lands at the foot of the track and starts up; then high over the steps and the track side by side
shot(T.L2 - .02, S, mv(T.L2, T.railway, [-6.5, 4.6, -9], [-5.5, 5.2, -9.5], [4, 2.8, 1.8], [6.5, 4.2, 1.8], 14));
shot(A('railway'), S, mv(T.railway, T.HIST, [3, 22, 19], [4, 21.5, 17.5], [16, 10.5, 1], [17, 11, 1], 18));
// L04-L05 (1906-1910, grey): every camera sits over the track (z >= 1.2) and looks toward +z, so the stair line (z <= .6)
// is never in frame: the build of the stairs is not shown either way (C19)
const bxAt = (t) => lerp(HB0 + 1, HB1 - 4, lin2(t, T.MEN, T.hand));
shot(T.HIST - .02, S, mv(T.HIST, T.cranes, [1, 6.2, 1.25], [2.5, 7, 1.25], [16, hc(16) + 3, 6], [17, hc(17) + 3.4, 6], 30), { sky: 'grey', tag: 'hist' });
shot(A('cranes'), S, mv(T.cranes, T.MEN, [.5, 7.8, 1.3], [1.5, 8.2, 1.3], [9.2, hc(10) + 1, 4], [10.2, hc(11) + 1, 4], 12), { sky: 'grey', tag: 'hist' });
shot(T.MEN - .02, S, (t) => { const x = bxAt(t); return [V(x - 12, slope(x - 12) + 8, 1.25), V(x - 1.2, hc(Math.round(x)) + .8, 4.3), 16]; }, { sky: 'grey', tag: 'hist' });
shot(A('hand'), S, (t) => { const x = bxAt(t); return [V(x - 8, slope(x - 8) + 5.8, 1.3), V(x - 1.2, hc(Math.round(x)) + 1, 4.2), 12]; }, { sky: 'grey', tag: 'hist' });
shot(A('frame'), S, mv(T.frame, T.CARS, [7.5, slope(7.5) + 6, 1.25], [8.5, slope(8.5) + 6.2, 1.25], [18.5, hc(19) + 1.6, 5.2], [19.5, hc(20) + 1.8, 5.2], 12, easeOut), { sky: 'grey', tag: 'hist' });
// L06: today: the car climbs beside the stairs; wide
shot(T.CARS - .02, S, (t) => { const s = carS(t, {}) ?? 4; return [V(s - 6, slope(s) + 4.2, -6), V(s + 3, slope(s) + 2.6, 1.4), 14]; });
shot(A('slope'), S, mv(T.slope, T.CREW, [6, 38, -42], [8, 38, -41], [32, 21, 1], [33, 21.5, 1], 40));
// L07: the crew walks down the steps; then the steps beside the parked car
shot(T.CREW - .02, S, mv(T.CREW, T.rescues, [31, 27.6, -7.8], [30.5, 27, -7.6], [38.5, 26.2, 0], [36.5, 25, 0], 12));
shot(A('rescues'), S, mv(T.rescues, T.FINE, [19, 19.5, -7], [20, 20, -7], [30, 20.8, 1], [31, 21.4, 1], 14));
// L08: the foot of the steps: the gate drops shut; the sign; the fine drops into the crate
shot(T.FINE - .02, S, mv(T.FINE, T.name, [-7.5, 2.3, -6.5], [-7, 2.2, -6], [0, 1.4, -.2], [0, 1.4, -.2], 10));
shot(A('name'), S, mv(T.name, T.fine, [-5.5, 2.4, 5.5], [-5, 2.3, 5], [-1.6, 1.4, .6], [-1.6, 1.4, .6], 10));
shot(A('fine'), S, mv(T.fine, T.RACE, [-4.6, 2.1, -5.4], [-4.3, 2, -5], [-1.6, .8, -2.2], [-1.6, .8, -2.2], 8));
// L09: June: the gate swings open; up the open staircase; then the whole stairway
shot(T.RACE - .02, S, mv(T.RACE, T.staircase, [-6.5, 2.4, 3.2], [-6, 2.5, 3], [2, 2, -.4], [3, 2.3, -.4], 10), { tag: 'race' });
shot(A('staircase'), S, mv(T.staircase, T.race, [-1.6, 2.4, -.2], [.5, 3.6, -.2], [30, 21.5, .2], [32, 23, .2], 14), { tag: 'race' });
shot(A('race'), S, FRONT(T.race, T.RUN), { tag: 'race' });
// L10: the runner sets off; then high and wide, the runner small on the long line
shot(T.RUN - .02, S, (t) => { const x = xr(t); return [V(x - 1.2, stepTop(x) + 2.6, -6.5), V(x + .6, stepTop(x) + 1, 0), 12]; }, { tag: 'race' });
shot(A('step'), S, mv(T.step, T.REC, [-2, 32, -36], [0, 32, -35], [18, 12, 0], [20, 13.5, 0], 40), { tag: 'race' });
// L11: close beside the runner
shot(T.REC - .02, S, (t) => { const x = xr(t); return [V(x + 1.5, stepTop(x) + 2.4, -5.2), V(x - .2, stepTop(x) + .9, 0), 10]; }, { tag: 'race' });
// L12: echo of the first frame: low on the steps; the car passes the runner; then it climbs away up the slope
shot(T.LAST - .02, S, (t) => { const x = xr(t); return [V(x - 5, stepTop(x) + 1.4, -3.6), V(x + 1.5, stepTop(x + 1.5) + .6, .8), 12]; }, { tag: 'race' });
shot(A('same'), S, (t) => { const x = xr(t); return [V(x - 10, stepTop(x - 10) + 2.4, -1.3), V(x + 26, slope(x + 26) + 1.2, .4), 30]; }, { tag: 'race' });
dip(T.HIST - .02, { down: .12, up: .18 });
dip(T.CARS - .02, { down: .12, up: .18 });
flash(T.opens + .05, { d: .16, o: .7 });

// ============================================================ labels and caption colour
label('11,674 steps', at('eleven'), T.niesen - .1);
label('Niesen, Switzerland', T.niesen, T.L2 + .4);
label('1906', T.century, T.MEN - .1);
label('Over 200 men', T.hundred, T.help - .1);
label('Opened 1910', T.cars, T.CREW - .1);
label('Fine: CHF 59', T.fine, T.RACE - .1);
label('Every June', T.june, T.RUN - .1);
label('Record: 55:26', T.record, T.LAST - .1);
label('Railway: 30 min', T.thirty, DUR);
emph('allowed', 'niesen', 'hand', 'crew', 'fine', 'race', 'thirty');
