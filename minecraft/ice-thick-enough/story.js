// "How Thick Ice Must Be": an escalating ice-thickness test (walker, snowmobile, car, medium truck), then the freight trucks
// of a northern Canadian ice road (29 in to open, 39 in for full loads), and how crews thicken the ice (plow off the snow,
// flood water that freezes on top). One set: a frozen lake drawn as a front cut-away (ice over dark water over the lake bed),
// a cleared lane running left to right along the cut face, a snowy shore on the left, a second lake and portages far right.
// Claim-safe picture choices (writing/02-claim-ledger.md): the ice is drawn about four times thicker than true scale against
// the vehicles (0.1 unit per inch) so its growth can be seen; the steps between tests are true to the guidelines; no vehicle
// ever breaks through; no logo, no readable text; no named place drawn.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, V, M, WM, solid, B, box, inst, group, each, drop,
  puffs, set, terrain, trees, build, person, walk, shot, label, emph, dip, flash, shake, PI, DUR } = window.VX;

// ------------------------------------------------------------ cue times
const T = {
  four: at('Four'), foot: at('foot'), L1: lineStart(1), sm: at('snowmobile'), L2: lineStart(2), car: at('car'), twice: at('double'),
  L3: lineStart(3), truck: at('truck'), L4: lineStart(4), freight: at('freight'), canada: at('Canada'), L5: lineStart(5),
  open: at('open'), n29: at('twenty-nine'), L6: lineStart(6), full: at('Full'), n39: at('thirty-nine'), L7: lineStart(7),
  crews: at('crews'), L8: lineStart(8), plow: at('plow'), blanket: at('blanket'), L9: lineStart(9), flood: at('flood'),
  freezes: at('freezes'), L10: lineStart(10), lakes: at('lakes'), season: at('winter'),
};
const IN = .1;                                                                    // world units per inch of ice (about 4x true)
// ice thickness over time: test 1 4 in, test 2 6 in, test 3 10 in, test 4 14 in, then 29 in and 39 in
const steps = [[T.sm + .1, 6], [T.twice, 10], [T.truck + .1, 14], [T.n29, 29], [T.n39, 39]];
const thick = (t) => { let v = 4; for (const [ts, inch] of steps) v = lerp(v, inch, easeIO(clamp((t - ts) / .9, 0, 1))); return v * IN; };

// ============================================================ the lake
const S = set({ sky: 'day', ground: null, fog: [140, 460] });
const SHORE = -8, LZ0 = -5, LZ1 = 0, LANE = -2.5;                                // shore edge x; lane z range; lane centre
const BED = -7;
// earth: lake bed and the shore block under everything, cut at z = 0
B(S, WM.dirt, -80, BED - 2, -260, 140, BED, 0);
B(S, WM.gravel, SHORE, BED, -260, 140, BED + .4, 0);
B(S, WM.dirt, -80, BED, -260, SHORE, -.2, 0); B(S, WM.snow, -80, -.2, -260, SHORE, 0, 0);
for (let k = 0; k < 6; k++) B(S, WM.dirt, SHORE + k * .8, BED + .4, -260, SHORE + (k + 1) * .8, -1 - k * 1.1, 0);  // shore slope under water
// ice and water, resized each frame
const PORT = [[52, 60], [104, 110]];                                                // land portages the road crosses, far right
const LAKES = [[SHORE, 52], [61, 104], [111, 140]];
const ices = LAKES.map(([a, b]) => B(S, WM.ice, a, -1, -260, b, 0, 0, { cast: false }));
const wats = LAKES.map(([a, b]) => B(S, WM.water, a, BED + .4, -260, b, -1, -.04, { cast: false }));
PORT.forEach(([a, b]) => { B(S, WM.dirt, a, BED, -260, b + 1, 0, 0); B(S, WM.snow, a, 0, LZ0 - 1, b + 1, .15, LZ1); });
const setBox = (m, y0, y1) => { m.scale.y = Math.max(.01, y1 - y0); m.position.y = (y0 + y1) / 2; };
const frost = [];
steps.forEach(([ts]) => { for (let x = -6; x <= 6; x += 1.5) frost.push({ t: ts + .45, x, y: -thick(ts + .5), z: .15, n: 4, r: .4, s: .14, col: '#e8f6ff' }); });
puffs(S, frost, 140);
// wind-blown snow drifts on the lake ice, and banks along the lane; the crew stretch of the lane (x 14-26) is still snowed in
const drifts = []; for (let x = SHORE + 1; x < 140; x += 2) for (let z = -8; z > -70; z -= 2) { const n = Math.sin(x * .37 + z * .21) + Math.sin(x * .13 - z * .41); if (n > 1.5) drifts.push([x, .15, z, 2, .3, 2]); }
inst(S, WM.snow, drifts);
const bank = []; for (let x = SHORE; x < 140; x++) bank.push([x + .5, .5, LZ0 - .3, 1, 1, .6]);
inst(S, WM.snow, bank);
// far shore and hills with pines; two portages across the road far right (the road runs over more lakes)
terrain(S, (i, j) => (j < -70 ? 2 + 4 * Math.max(0, Math.sin(i * .07) + .4) - (j + 70) * .05 : 0), { x0: -60, x1: 140, z0: -150, z1: -71, top: 'snow', fill: 'dirt' });
terrain(S, (i, j) => (i < SHORE - 6 ? 1 + Math.max(0, (SHORE - 6 - i) * .12) + (j < -20 ? 1 : 0) : 0), { x0: -60, x1: SHORE - 7, z0: -80, z1: -10, top: 'snow', fill: 'dirt' });
PORT.forEach(([a, b]) => terrain(S, (i, j) => (i >= a && i <= b && j < LZ0 - 1 ? 1 + (j < -20 ? 1 : 0) : (i >= a && i <= b && j > LZ1 ? 0 : 0)), { x0: a, x1: b, z0: -70, z1: LZ0 - 1, top: 'snow', fill: 'dirt' }));
const pines = [[-14, -14, 1, 6], [-20, -9, 1, 5], [-26, -16, 2, 7], [-17, -24, 2, 6], [-33, -12, 2, 6], [-12, -30, 2, 7]];
for (let x = -40; x < 130; x += 7) pines.push([x + ((x * 7) % 5), -74 - ((x * 3) % 6), 3, 5 + ((x >> 2) & 1)]);
PORT.forEach(([a, b]) => { for (let z = -9; z > -64; z -= 5) for (const dx of [1.5, b - a - 1.5]) pines.push([a + dx + (z & 1), z, 1, 5 + (z & 1)]); });
trees(S, pines.map(([x, z, b, h]) => [x, z, b, h, 'pine']));

// ------------------------------------------------------------ vehicles (generic blocky shapes, no text)
function snowmobile() {
  const g = group(S); const red = solid('#c8392f'), blk = M.dark;
  B(g, red, -.9, .35, -.45, .7, .85, .45); B(g, red, .5, .35, -.4, 1.15, .7, .4);
  B(g, blk, -.9, .85, -.4, .2, 1.0, .4); B(g, solid('#9fc6de'), .55, .7, -.3, .65, 1.15, .3);
  B(g, blk, -1.0, .05, -.35, .4, .4, .35); for (const z of [-.4, .4]) B(g, M.steel, .6, 0, z - .07, 1.6, .1, z + .07);
  return g;
}
function car() {
  const g = group(S); const body = solid('#2f6fb3'), win = solid('#24323f');
  B(g, body, -1.8, .35, -.8, 1.8, 1.0, .8); B(g, body, -1.0, 1.0, -.75, .9, 1.55, .75);
  B(g, win, -.85, 1.05, -.77, .75, 1.45, .77); B(g, win, .88, 1.05, -.6, .92, 1.45, .6);
  for (const x of [-1.15, 1.15]) for (const z of [-.75, .75]) box(g, M.dark, x, .32, z, .64, .64, .22);
  return g;
}
function mediumTruck() {
  const g = group(S); const cab = solid('#e0a823'), boxM = solid('#e9e4da'), win = solid('#24323f');
  B(g, cab, 1.3, .45, -.95, 2.7, 2.0, .95); B(g, win, 1.9, 1.35, -.97, 2.6, 1.85, .97); B(g, win, 2.68, 1.3, -.7, 2.72, 1.85, .7);
  B(g, boxM, -2.6, .45, -1.05, 1.2, 2.5, 1.05); B(g, M.dark, -2.6, .35, -.6, 2.7, .55, .6);
  for (const x of [-1.8, 2.0]) for (const z of [-.9, .9]) box(g, M.dark, x, .4, z, .8, .8, .3);
  return g;
}
function semi() {
  const g = group(S); const cab = solid('#b8322a'), win = solid('#24323f'), trl = solid('#c9ccd1');
  B(g, cab, 3.2, .6, -1.15, 6.0, 2.9, 1.15); B(g, cab, 6.0, .6, -1.15, 7.3, 1.9, 1.15);
  B(g, win, 4.9, 1.9, -1.17, 5.9, 2.6, 1.17); B(g, win, 5.98, 1.95, -.9, 6.02, 2.6, .9);
  B(g, M.steel, 7.25, .7, -1.0, 7.35, 1.7, 1.0);
  B(g, M.dark, -9.5, .45, -.7, 6.5, .75, .7);
  const bed = B(g, trl, -9.8, .9, -1.2, 2.9, 1.15, 1.2);
  for (const z of [-1.18, 1.18]) B(g, trl, -9.8, 1.15, z - .04, 2.9, 1.6, z + .04);
  for (const x of [-8.6, -7.6, 1.6, 4.2, 6.4]) for (const z of [-1.0, 1.0]) box(g, M.dark, x, .48, z, .9, .9, .34);
  return g;
}
const SM = snowmobile(), CAR = car(), MT = mediumTruck(), SEMI = semi();
const walker = person({ shirt: '#2d6b8f', pants: '#34435a', hat: '#d64535', scale: .6 }); S.add(walker);
const worker = person({ shirt: '#e8742a', pants: '#3b3f48', hat: '#f4c21f', scale: .6 }); S.add(worker);

// test stage: each vehicle drops in at the centre, the one before drives off to the right
// each test vehicle drops in, holds still, and pops out (no driving off at speed)
const enter = (t, tIn, tOut) => { if (t < tIn - .25 || (tOut != null && t > tOut + .2)) return null; if (tOut != null && t > tOut) { const k = (t - tOut) / .2; return { vis: true, y: .3 * k, sy: 1 - k, sxz: 1 - k, dx: 0 }; } return { ...drop(t, tIn, .25, 2.2, .3), dx: 0 }; };
const place = (g, d, x, z, y0 = 0) => { g.visible = !!d && d.vis; if (!d) return; g.position.set(x + d.dx, y0 + d.y, z); g.scale.set(d.sxz, d.sy, d.sxz); };
each((t, s) => {
  const th = thick(t); ices.forEach((m) => setBox(m, -th, 0)); wats.forEach((m) => setBox(m, BED + .4, -th));
  // walker: walks onto the ice (L01), climbs on the snowmobile (L02), rides off with it (L03)
  const wOn = clamp((t - T.sm - .35) / .4, 0, 1);
  const smd = enter(t, T.sm, T.car - .1);
  if (t < T.L5) {
    const wx = lerp(-1.6, .2, easeOut(clamp(t / 1.6, 0, 1)));
    walker.visible = true;
    if (!smd || wOn === 0) { walker.position.set(wx, 0, LANE + .1); walker.rotation.y = PI / 2 - .5 * smooth(T.foot - .6, T.foot, t); walk(walker, t, t < 1.7); }
    else { walker.position.set(lerp(wx, smd.dx - .35, wOn), lerp(0, .55, wOn), LANE); walker.rotation.y = PI / 2; walk(walker, t, false); walker.userData.legL.rotation.x = walker.userData.legR.rotation.x = -1.2 * wOn; }
  } else walker.visible = false;
  if (t > T.car + .1) walker.visible = false;                                   // pops out with the snowmobile
  place(SM, smd, 0, LANE);
  place(CAR, enter(t, T.car, T.truck - .1), 0, LANE);
  place(MT, enter(t, T.truck, T.L4 + .2), 0, LANE);
  if (t >= T.L4 - .05) MT.visible = SM.visible = CAR.visible = false;          // the test stage is cleared before the ice road
});

// ------------------------------------------------------------ the ice road: barrier, freight truck, load
const bar = group(S, SHORE - .5, 0, LZ1 - .3); B(bar, M.dark, -.2, 0, -.2, .2, 1.4, .2);
const arm = group(bar, 0, 1.25, 0); B(arm, solid('#d33a2c'), -.1, -.1, -5, .1, .1, 0);
for (let k = 0; k < 5; k += 2) B(arm, M.wool, -.11, -.11, -4.6 + k, .11, .11, -4.0 + k);
const crates = [];
for (let x = -9.2; x <= 2.2; x += 1.15) for (let z = -.55; z <= .56; z += 1.1) for (let y = 0; y < 2; y++) crates.push({ x, y: 1.15 + y * .95, z, s: .9, m: y ? 'plank' : 'log' });
const SEMI_X0 = SHORE - 9.5;                                                        // waits with its nose at the barrier
const semiX = (t) => t < T.L10 ? lerp(SEMI_X0, -4, easeIO(clamp((t - T.open - .3) / (T.L7 - T.open - .3), 0, 1)))   // rolls on, parks
  : -4 + 5 * (t - T.L10);                                                            // and drives off across the lake
const load = group(SEMI);                                                           // crates ride in the trailer
build(load, crates, { t0: T.full, t1: T.n39 + .6, dust: 0 });
each((t) => {
  arm.rotation.x = 1.35 * easeOut(clamp((t - T.open) / .5, 0, 1));
  SEMI.position.set(semiX(t), 0, LANE);
  SEMI.visible = t >= T.L4;
});

// ------------------------------------------------------------ the crew stretch: snow plowed off, water flooded on, it freezes
const CX0 = 14, CX1 = 26;
const PLOW1 = () => T.flood - .1;
const plowX = (t) => lerp(CX0 - 3, CX1 + 2, clamp((t - T.plow) / (PLOW1() - T.plow), 0, 1));
const snowBlocks = [];
for (let x = CX0; x < CX1; x += .5) for (let z = LZ0 + .25; z < LZ1; z += .5) snowBlocks.push({ x: x + .25, y: 0, z, s: .5, m: 'snow', t: -1, out: T.plow + (x - CX0 + 2.2) / (CX1 - CX0 + 5) * (PLOW1() - T.plow) });
build(S, snowBlocks, { dust: 0 });
// plow: a small blocky tractor with a blade, driven by the worker
const PL = group(S); B(PL, solid('#e0a823'), -1.2, .4, -.8, .6, 1.3, .8); B(PL, solid('#24323f'), -.9, 1.3, -.6, .2, 2.0, .6);
B(PL, solid('#e0a823'), -1.0, 2.0, -.7, .3, 2.12, .7); B(PL, M.steel, .9, .05, -1.3, 1.1, .9, 1.3);
for (const x of [-.8, .3]) for (const z of [-.8, .8]) box(PL, M.dark, x, .38, z, .7, .7, .26);
puffs(S, snowBlocks.filter((_, i) => i % 3 === 0).map((b) => ({ t: b.out, x: b.x + .3, y: .6, z: b.z, n: 5, r: .7, s: .16, col: '#f5f9fc' })), 140);
// pump, hose and the flood: water blocks spread over the cleared ice, then freeze
const PUMP = group(S, CX0 - 2.2, 0, LANE - 2.0); B(PUMP, solid('#c8392f'), -.5, 0, -.4, .5, .8, .4); B(PUMP, M.dark, -.15, .8, -.15, .15, 1.1, .15);
const hose = B(S, M.dark, 0, 0, 0, 1, .12, .12);
const floodBlocks = []; for (let x = CX0; x < CX1; x += .5) for (let z = LZ0 + .25; z < LZ1; z += .5) floodBlocks.push([x + .25, .1, z, .5, .2, .5]);
const fWater = inst(S, M.water, floodBlocks, { cast: false }), fIce = inst(S, M.ice, floodBlocks, { cast: false });
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
const spread = (t) => clamp((t - T.flood) / (T.freezes - T.flood - .1), 0, 1);
puffs(S, floodBlocks.filter((_, i) => i % 4 === 0).map((b) => ({ t: T.freezes + (b[0] - CX0) * .03, x: b[0], y: .3, z: b[2], n: 3, r: .4, s: .12, col: '#e8f6ff' })), 140);
each((t) => {
  PL.position.set(plowX(t), 0, LANE); PL.visible = t >= T.L7 && t < T.L10 + .2;
  // the worker stands by the plow, is hidden while driving it (inside the cab), then walks the hose end along the lane
  const sp = spread(t), hx = CX0 + (CX1 - CX0) * sp;
  worker.visible = t >= T.L7 && t < T.lakes && !(t >= T.plow - .2 && t < PLOW1());
  if (t < PLOW1()) { worker.position.set(CX0 - 4.8, 0, LANE + 1); worker.rotation.y = .6; walk(worker, t, false); }
  else { worker.position.set(Math.max(CX0 - 1, hx + .2), 0, LANE - 2.0); worker.rotation.y = PI / 2; walk(worker, t, sp > 0 && sp < 1); }
  // hose from the pump to the front of the spreading water
  hose.visible = t >= T.L9 && t < T.lakes; const hx0 = PUMP.position.x + .5; hose.scale.x = Math.max(.1, hx - hx0); hose.position.set((hx + hx0) / 2, .06, LANE - 2.0);
  const fr = t >= T.freezes, n = floodBlocks.length;
  for (let i = 0; i < n; i++) {
    const b = floodBlocks[i], on = t >= T.L9 && b[0] - .25 <= hx;
    const m = on ? m4.compose(v4.set(b[0], b[1], b[2]), q4, s4.set(b[3], b[4], b[5])) : Z0;
    fWater.setMatrixAt(i, fr ? Z0 : m); fIce.setMatrixAt(i, fr ? m : Z0);
  }
  fWater.instanceMatrix.needsUpdate = fIce.instanceMatrix.needsUpdate = true;
});
flash(T.freezes + .05, { d: .12, o: .45 });

// ============================================================ shots
const testCam = (t, push = 0) => [V(0, 1.8 - push * .6, 15 - push * 6), V(0, .1 - push * .3, -1.6), 12];
// S1 (frame 0): the walker on thin ice in the cut-away
shot(0, S, () => testCam(0));
shot(T.foot - .05, S, (t) => testCam(t, easeOut(clamp((t - T.foot) / .8, 0, 1)) * .8));
// S2-S4: the locked test frame (snowmobile, car, medium truck)
shot(T.L1 - .02, S, () => testCam(0));
shot(T.twice - .05, S, (t) => { const u = clamp((t - T.twice) / 1.5, 0, 1); return [V(lerp(-2.5, -1.5, u), lerp(.2, .1, u), 9.5), V(0, -.5, -1), 9]; });
shot(T.L3 - .02, S, () => testCam(0));
// S5: the ice road: freight truck at the barrier, the cleared lane across the lake
shot(T.L4 - .02, S, (t) => { const u = (t - T.L4) / (T.L5 - T.L4); return [V(lerp(-25, -23, u), lerp(6.5, 6, u), lerp(10, 9, u)), V(lerp(-6, -3, u), .5, -4), 24]; });
shot(T.canada - .05, S, (t) => { const u = clamp((t - T.canada) / 1.2, 0, 1); return [V(lerp(-13, -12.5, u), 3.2, 7), V(-9, 1.4, -2.5), 10]; });
// S6: the cut-away by the shore, ice grows to 29 in, the barrier lifts
shot(T.L5 - .02, S, (t) => { const u = (t - T.L5) / (T.L6 - T.L5); return [V(lerp(-6, -5, u), 1.2, lerp(25, 24, u)), V(-5, -2.2, -1.5), 16]; });
shot(T.n29 - .05, S, (t) => { const u = clamp((t - T.n29) / 1.5, 0, 1); return [V(lerp(-2.5, -2, u), -.6, lerp(11, 10, u)), V(-3, -1.6, -1), 10]; });
// S7: follow the truck onto the ice as it loads; ice to 39 in
shot(T.L6 - .02, S, (t) => { const x = semiX(t) - 1; return [V(x + 3, 1.6, 27), V(x, -1.8, -1.5), 18]; });
// S8: the crew stretch, still under snow
shot(T.L7 - .02, S, (t) => { const u = (t - T.L7) / (T.L8 - T.L7); return [V(lerp(10, 11, u), 4, lerp(15, 14, u)), V(lerp(11.5, 12.5, u), .6, -2.5), 14]; });
// S9: the plow pushes the snow off
shot(T.L8 - .02, S, (t) => { const x = plowX(t); return [V(x - 2, 3.2, 12), V(x + 1.5, .3, -2.5), 12]; });
shot(T.blanket - .05, S, (t) => { const u = clamp((t - T.blanket) / 1.4, 0, 1); return [V(lerp(26.5, 27, u), 1.0, 6.5), V(lerp(25, 25.5, u), .2, -2.5), 8]; });
// S10: the flood spreads and freezes, front cut-away
shot(T.L9 - .02, S, (t) => { const u = (t - T.L9) / (T.L10 - T.L9); return [V(lerp(18, 20, u), 2.2, 13), V(lerp(18, 20, u), -.6, -1.5), 12]; });
// S11: high and wide: the road over the lakes and portages
shot(T.L10 - .02, S, (t) => { const u = easeIO((t - T.L10) / (T.season - T.L10)); return [V(lerp(6, 20, u), 48, 44), V(lerp(50, 62, u), 0, -16), 70]; });
// S12: echo of the first frame: the loaded freight truck on thick ice, cut-away
shot(T.season - .05, S, (t) => { const x = semiX(t) + 3; return [V(x, 2.6, 30), V(x, -1.2, -1.5), 18]; });
dip(T.L7 - .02, { down: .2, up: .25 });

// ============================================================ labels and caption colour
label('Guideline: 4 in', 1.0, T.L1 - .1);
label('Guideline: 5-7 in', T.sm + .2, T.L2 - .1);
label('Guideline: 8-12 in', T.car + .2, T.L3 - .1);
label('Guideline: 12-15 in', T.truck + .2, T.L4 - .1);
label('Tibbitt to Contwoyto', T.freight, T.L5 - .1);
label('Open: 29 in', T.open, T.L6 - .1);
label('Full load: 39 in', T.n39 + .1, T.L7 - .3);
label('85% on lakes', T.L10 + .1, T.season - .1);
emph('Four', 'double', 'twenty-nine', 'thirty-nine', 'themselves', 'blanket', 'freezes', 'again');
