// "The Train With Sideways Teeth": the Pilatus Railway, the steepest cog railway in the world, and Eduard Locher's rack laid on
// its side. Two sets: MOUNTAIN (a red stepped railcar on a track over a rock staircase that rises one block per two forward)
// and RACK (a close-up bench: an ordinary ladder rack and vertical gear, then the Locher bar with two flat gears and the guide
// disks under them). Every time is a word anchor. Claim-safe picture choices (writing/02-claim-ledger.md): the gear lifting out
// is a hypothetical in the grey "what if" look with no train; no person on screen; no logo or readable text.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, V, M, solid, B, box, inst, group, each, drop, puffs,
  set, terrain, trees, build, shot, label, emph, dip, flash, shake, ZERO, QI, boxGeo, PI } = window.VX;
const m4 = new THREE.Matrix4(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();

// ------------------------------------------------------------ cue times
const T = {
  pil: at('Pilatus'), every: at('every'), fwd: at('forward'), L1: lineStart(1), gear: at('gear'), toothed: at('toothed'),
  L2: lineStart(2), steep: at('steep'), climb: at('climb'), L3: lineStart(3), builders: at('builders'), L4: lineStart(4),
  locher: at('Locher'), side: at('side'), L5: lineStart(5), gears: at('gears'), L6: lineStart(6), disk: at('disk'),
  beneath: at('beneath'), jump: at('jump'), L7: lineStart(7), car: at('car'), L8: lineStart(8), eighty: at('eighty-nine'),
  steepest: at('steepest'), L9: lineStart(9), railway2: at('railway', 2), L10: lineStart(10), end: lineStart(10),
};

// ============================================================ MOUNTAIN
const K = .5, A = Math.atan(K), CA = Math.cos(A), SA = Math.sin(A), Y0 = 7.25;   // slope 1 up : 2 forward; line y = .5x + 7.25
const P = (s, y = 0, z = 0) => V(s * CA - y * SA, Y0 + s * SA + y * CA, z);        // slope-local (along, up, across) -> world
const MT = set({ sky: 'day', ground: 'grass', fog: [120, 420] });
const stair = (i) => clamp(Math.floor((i + 12) / 2) + 1, 1, 40);                   // column height under the track
const hMt = (i, j) => { const a = Math.abs(j); const st = stair(i) - Math.max(0, a - 3) * .8 - Math.max(0, a - 9) * .6; return i < -14 ? 1 + Math.max(0, (i + 30) * .05) * (a < 8 ? 1 : 0) : st; };
terrain(MT, (i, j) => (i < 10 ? hMt(i, j) : 0), { x0: -30, x1: 9, z0: -22, z1: 22, top: 'grass', fill: 'dirt' });
terrain(MT, (i, j) => (i >= 10 ? hMt(i, j) : 0), { x0: 10, x1: 70, z0: -22, z1: 22, top: 'stone', fill: 'stone' });
trees(MT, [[-6, -9, 2, 5, 'pine'], [-10, -14, 1, 6, 'pine'], [3, -13, 2, 5, 'pine'], [8, -16, 2, 5, 'pine'], [-24, 9, 1, 6, 'pine'], [-18, -6, 1, 5, 'pine']]);
// far ridges so no empty sky sits behind the wide shots
terrain(MT, (i, j) => { const d = Math.hypot(i - 10, j + 60); return 26 - d * .3 + 3 * Math.sin(i * .21); }, { x0: -60, x1: 80, z0: -130, z1: -70, top: 'snow', fill: 'stone' });

const G = group(MT); G.position.set(0, Y0, 0); G.rotation.z = A;                   // the slope frame
const ironM = M.iron, darkM = M.dark, sleeperM = solid('#5a4030');
const SEG = 2, S0 = -16, S1 = 64, NSEG = (S1 - S0) / SEG;
const carS = (t) => 3 + .52 * t;                                                     // the car climbs steadily
const BUILT_TO = carS(0) + 5;                                                        // track ahead of this builds itself on L01
const segs = [];
for (let k = 0; k < NSEG; k++) {
  const s = S0 + k * SEG, g = group(G, s + SEG / 2, 0, 0);
  B(g, M.cobble, -SEG / 2, -1.0, -1.1, SEG / 2, -.08, 1.1);                          // track bed
  for (let q = 0; q < 3; q++) box(g, sleeperM, -SEG / 2 + .35 + q * .66, -.02, 0, .3, .14, 1.9);
  for (const z of [-.6, .6]) B(g, ironM, -SEG / 2, .05, z - .07, SEG / 2, .2, z + .07);
  B(g, darkM, -SEG / 2, .05, -.06, SEG / 2, .26, .06);                               // rack web
  B(g, M.steel, -SEG / 2, .26, -.13, SEG / 2, .38, .13);                             // toothed bar (teeth sideways)
  for (let q = 0; q < 6; q++) for (const z of [-.17, .17]) box(g, M.steel, -SEG / 2 + .17 + q * .33, .32, z, .16, .1, .1);
  const t0 = s + SEG / 2 > BUILT_TO ? lerp(T.every, T.fwd + .2, clamp((s - BUILT_TO) / 22, 0, 1)) : -1;
  segs.push({ g, t0 });
}
each((t) => segs.forEach(({ g, t0 }) => {
  if (t0 < 0) { g.visible = true; g.position.y = 0; g.scale.set(1, 1, 1); return; }
  const d = drop(t, t0, .2, 2.2, .3); g.visible = d.vis; g.position.y = d.y; g.scale.set(d.sxz, d.sy, d.sxz);
}));
if (true) { const ev = []; segs.forEach(({ t0, g }) => { if (t0 > 0) { const p = P(g.position.x, 0, 0); ev.push({ t: t0, x: p.x, y: p.y - .4, z: 1.2, n: 6, r: .5, s: .18 }); ev.push({ t: t0, x: p.x, y: p.y - .4, z: -1.2, n: 6, r: .5, s: .18 }); } }); puffs(MT, ev, 120); }

// the railcar: a chassis along the slope and three level compartments stepped up it (red, no logo, no text)
const car = group(G); const redM = solid('#c4352c'), roofM = solid('#d9d4cc'), winM = solid('#2c3b4a');
B(car, darkM, -2.3, .42, -.75, 2.3, .78, .75);
for (const z of [-.6, .6]) for (const x of [-1.5, 1.5]) box(car, darkM, x, .3, z, .5, .5, .16);
const comps = [];
for (let q = 0; q < 3; q++) {
  const c = group(car, -1.45 + q * 1.45, .78, 0); c.rotation.z = -A;
  B(c, redM, -.7, 0, -.85, .7, 1.45, .85); B(c, roofM, -.78, 1.45, -.92, .78, 1.62, .92);
  for (const z of [-.86, .86]) B(c, winM, -.5, .7, z - .02, .5, 1.2, z + .02);
  B(c, winM, .69, .7, -.5, .73, 1.2, .5); comps.push(c);
}
const carGust = { t: -9 };
each((t) => { car.position.set(carS(t), 0, 0); car.position.y = .004 * Math.sin(t * 9) + (Math.abs(t - carGust.t) < .5 ? .01 * Math.sin(t * 60) : 0); });
// L08: the car simply holds its line on the steep track (no wind drawn: only one source mentions wind)

// ============================================================ RACK (close-up bench, plain backdrop)
const RK = set({ bg: 0x2f4257, fog: [30, 90], ground: null, light: .95 });
B(RK, M.cobble, -40, -1, -12, 60, 0, 24);                                              // bench floor
// gear helper: voxel disc of radius R in the local XY plane (axis = local z) with n teeth; returns a group to rotate
function gearMesh(parent, R, n, mat, th = .32, cube = .2, hub = M.dark) {
  const g = new THREE.Group(); parent.add(g); const disc = [], teeth = [];
  for (let a = -R; a <= R + 1e-6; a += cube) for (let b = -R; b <= R + 1e-6; b += cube) if (a * a + b * b <= R * R) disc.push([a, b, 0, cube * 1.02, cube * 1.02, th]);
  for (let k = 0; k < n; k++) { const q = k / n * 2 * PI, r = R + .14; teeth.push([Math.cos(q) * r, Math.sin(q) * r, 0, .26, .26, th * .9]); }
  inst(g, mat, disc); const ti = inst(g, mat, teeth);
  // teeth are axis-aligned cubes; rotate each to face outward
  teeth.forEach((p, k) => { const q = k / n * 2 * PI; ti.setMatrixAt(k, m4.compose(v4.set(p[0], p[1], 0), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), q), s4.set(.3, .24, th * .9))); });
  box(g, hub, 0, 0, 0, .34, .34, th + .2);
  return g;
}
// ordinary ladder rack: two side plates, rungs as teeth (along x), on a tilting frame
const TILT = group(RK, -2, 0, 0);
const plates = [B(TILT, M.steel, -9, 0, -.62, 12, .55, -.42), B(TILT, M.steel, -9, 0, .42, 12, .55, .62)];
const rungs = []; for (let k = 0; k < 42; k++) rungs.push({ x: -9 + .25 + k * .5, out: T.builders + .05 + Math.abs(k - 21) * .03 });
const rungIM = inst(TILT, M.iron, rungs.map((r) => [r.x, .42, 0, .24, .26, .9]));
const GR = 1.1, g1 = gearMesh(TILT, GR, 14, M.iron, .5);
const gearX = (t) => -3 + .9 * (t - T.L1);
each((t, s) => {
  const tag = s.tag || '';
  RK.background.set(tag === 'whatif' ? 0x8c95a4 : 0x2f4257); RK.fog.color.copy(RK.background);
  const oldOn = t < T.L4 + .2;                                                         // the old rack until L05
  TILT.visible = oldOn;
  TILT.rotation.z = tag === 'whatif' ? A * easeIO((t - T.L2) / .9) : 0;
  const lift = tag === 'whatif' ? smooth(T.climb, T.climb + .7, t) : 0;
  const x = gearX(Math.min(t, T.climb + .4));
  g1.visible = t < T.L3; g1.position.set(x, .55 + GR - .12 + lift * 1.15, 0); g1.rotation.z = -(x / GR) - lift * 2.5;
  rungs.forEach((r, k) => { let sc = 1, y = 0; if (t > r.out) { const v = (t - r.out) / .18; sc = Math.max(0, 1 - v); y = .4 * Math.min(1, v); }
    rungIM.setMatrixAt(k, sc <= 0 ? ZERO : m4.compose(v4.set(r.x, .42 + y, 0), QI, s4.set(.24 * sc, .26 * sc, .9 * sc))); });
  rungIM.instanceMatrix.needsUpdate = true;
  plates.forEach((p) => { p.visible = t < T.builders + 1.1; });
});
puffs(RK, rungs.filter((_, k) => k % 3 === 0).map((r) => ({ t: r.out, x: r.x - 2, y: .6, z: 0, n: 6, r: .4, s: .14, col: '#cfd6de' })), 100);
puffs(RK, [{ t: T.climb + .35, x: gearX(T.climb) - 2, y: .7, z: 0, n: 14, r: .6, s: .18, col: '#ffffff' }], 30);

// the Locher rack: web, a toothed bar with teeth on both sides, two flat gears and a guide disk under each
const CLIP = new THREE.Plane(V(1, 0, 0), .35);                                     // keeps x > -0.35 in the cutaway
const LKM = { dark: M.dark.clone(), steel: M.steel.clone(), iron: M.iron.clone() }; for (const m of Object.values(LKM)) m.side = THREE.DoubleSide;   // cut faces read solid
const LK = group(RK, 0, 0, 0);
B(LK, LKM.dark, -14, 0, -.1, 14, .62, .1);                                             // web
const BAR = group(LK, 0, .85, 0);
B(BAR, LKM.steel, -14, -.15, -.32, 14, .15, .32);
const teethL = []; for (let k = 0; k < 56; k++) for (const z of [-.45, .45]) teethL.push([-14 + .25 + k * .5, 0, z, .26, .3, .26]);
inst(BAR, LKM.iron, teethL);
const FR = 1.0, FZ = .47 + FR - .02, DR = FZ - .15;
const flat = [-1, 1].map((sd) => {
  const piv = group(LK, 0, .85, sd * FZ); const gm = gearMesh(piv, FR, 12, LKM.iron, .3, .2, LKM.dark); gm.rotation.x = -PI / 2;
  const diskM = new THREE.MeshLambertMaterial({ map: M.gold.map, emissive: 0x000000, side: THREE.DoubleSide }); LKM['disk' + sd] = diskM;
  const dk = new THREE.Group(); piv.add(dk); dk.position.y = -.33;
  const cells = []; for (let a = -DR; a <= DR; a += .2) for (let b = -DR; b <= DR; b += .2) if (a * a + b * b <= DR * DR) cells.push([a, 0, b, .205, .12, .205]);
  inst(dk, diskM, cells);
  box(piv, LKM.dark, 0, -.1, 0, .3, .9, .3);                                           // shaft
  return { sd, piv, gm, dk, diskM };
});
const barX = (t) => -.8 * Math.max(0, t - T.gears);
each((t, s) => {
  LK.visible = t >= T.L4 + .2 && s.tag !== 'row';
  for (const m of Object.values(LKM)) m.clippingPlanes = s.tag === 'cut' ? [CLIP] : [];
  const d = drop(t, T.locher + .1, .25, 2.6, .3);
  BAR.visible = d.vis; BAR.position.set(barX(t), .85 + d.y, 0); BAR.scale.set(1, d.sy, 1);
  BAR.rotation.x = (PI / 2) * (1 - easeIO((t - T.side) / .6));                        // teeth up, then turned on its side
  const jump = Math.max(0, Math.sin(clamp((t - T.jump) / .5, 0, 1) * PI)) * .1;       // tries to lift, stopped by the lip
  flat.forEach((f) => {
    const g = drop(t, T.gears + (f.sd > 0 ? .12 : 0), .25, 2.2, .3);
    f.piv.visible = g.vis; f.piv.position.y = .85 + g.y + jump; f.piv.scale.set(g.sxz, g.sy, g.sxz);
    f.gm.rotation.z = f.sd * (barX(t) / FR);                                         // opposite directions, rolling with the bar
    f.dk.visible = t >= T.disk - .1;
    f.dk.position.x = 0; f.dk.position.y = -.33 + (t < T.disk + .3 ? .5 * (1 - easeOut((t - T.disk + .1) / .4)) : 0);
    f.diskM.emissive.setRGB(...(Math.abs(t - T.beneath - .25) < .45 ? [.45, .38, .05] : [0, 0, 0]));
  });
});
shake(T.jump + .25, .02);

// L10: a row of ordinary racks builds itself; one Locher rack with its two gears sits at the end
const rowBlocks = [];
for (let r = 0; r < 4; r++) { const z0 = -7 + r * 2.2;
  for (let k = 0; k < 8; k++) { const x = 9.5 + k * .5; rowBlocks.push({ x, y: 0, z: z0 - .45, m: 'steel', s: .3 }, { x, y: 0, z: z0 + .45, m: 'steel', s: .3 }, { x: x + .25, y: .3, z: z0, m: 'iron', s: .22 }); } }
const ONE = group(RK, 11.5, 0, 2.6, PI / 2); B(ONE, M.dark, -2, 0, -.1, 2, .62, .1);
const oneBar = group(ONE, 0, .85, 0); B(oneBar, M.steel, -2, -.15, -.32, 2, .15, .32);
inst(oneBar, M.iron, Array.from({ length: 16 }, (_, k) => [-2 + .25 + (k >> 1) * .5, 0, k % 2 ? .45 : -.45, .26, .3, .26]));
const oneG = [-1, 1].map((sd) => { const pv = group(ONE, 0, .85, sd * FZ); const gm = gearMesh(pv, FR, 12, M.iron, .3); gm.rotation.x = -PI / 2;
  box(pv, M.gold, 0, -.33, 0, 2 * DR, .12, 2 * DR); return { sd, gm }; });
each((t, s) => { ONE.visible = s.tag === 'row'; oneG.forEach((g) => { g.gm.rotation.z = g.sd * t * .8; }); });
build(RK, rowBlocks, { t0: T.railway2 - .3, t1: lineEnd(9) - .3, dust: 6 });

// ============================================================ shots
// S1: close on the climbing car (first frame)
const camCar = (t, dz = 13) => { const s = carS(t); return [P(s - 7.5, 4.8, dz), P(s + 2.2, .6, 0), 14]; };
shot(0, MT, (t) => camCar(t));
// S2: side view, the track ahead builds itself up the steps
shot(T.every - .05, MT, (t) => { const s = carS(t), u = (t - T.every) / (T.L1 - T.every); return [P(s + lerp(1, 3, u), lerp(11, 12, u), 21), P(s + lerp(7, 9, u), 0, -1), 22]; });
// S3/S4: the ordinary rack and vertical gear
shot(T.gear - .05, RK, (t) => { const x = gearX(t) - 2; return [V(x - 2.5, 3.6, 10), V(x, 1.2, 0), 8]; });
shot(T.toothed - .05, RK, (t) => { const x = gearX(t) - 2; return [V(x + 4.2, 2.6, 7.4), V(x - .4, .9, 0), 6]; });
// S5: what if: the rack tilts to the slope and the gear climbs out
shot(T.L2 - .02, RK, (t) => { const x = gearX(Math.min(t, T.climb)) - 2; return [V(x - 3.5, 4.2, 9.5), V(x + .5, 2.2, 0), 8]; }, { tag: 'whatif' });
// S6: the old rack's rungs pop away
shot(T.L3 - .02, RK, (t) => { const u = (t - T.L3) / (T.L4 - T.L3); return [V(lerp(-6, -3, u), 4.5, 8.5), V(-1, .3, 0), 9]; });
// S7: the Locher bar drops in teeth-up and turns on its side
shot(T.L4 - .02, RK, (t) => { const u = easeIO((t - T.L4) / (T.L5 - T.L4)); return [V(lerp(-5, -4, u), lerp(2.6, 2.2, u), lerp(5.2, 4.6, u)), V(-1, .9, 0), 6]; });
// S8: top-down: teeth both sides, two flat gears drop in and turn
shot(T.L5 - .02, RK, (t) => { const u = (t - T.L5) / (T.L6 - T.L5); return [V(-.8, lerp(12, 11, u), lerp(3.6, 4.2, u)), V(0, .8, 0), 8]; });
// S9: end-on, low: the disks tuck under the bar's lip; the gears try to lift and are stopped
shot(T.L6 - .02, RK, (t) => { const u = (t - T.L6) / (T.L7 - T.L6); return [V(-6.6, lerp(1.6, 1.4, u), lerp(.5, .2, u)), V(0, .62, 0), 6]; }, { tag: 'cut', fov: 50 });
// S10: back on the mountain, close on the car in the gust
shot(T.L7 - .02, MT, (t) => camCar(t, -11));
// S11: wide: the steep stretch, car climbing
shot(T.steepest - .4, MT, (t) => { const s = carS(t), u = (t - T.steepest) / (T.L9 - T.steepest); return [P(s + 4, lerp(14, 16, u), lerp(52, 56, u)).add(V(-6, 0, 0)), P(s + 6, 2, 0), 40]; });
// S12: the row of ordinary racks, and the one Locher rack
shot(T.L9 - .02, RK, (t) => { const u = (t - T.L9) / (T.L10 - T.L9); return [V(11.5, lerp(17, 16, u), lerp(14, 13, u)), V(11.5, 0, 2.6), 16]; }, { tag: 'row' });
// S13: the first frame again, late afternoon; holds to the end
shot(T.L10 - .02, MT, (t) => camCar(t), { sky: 'dusk' });
dip(T.L3 - .02, { down: .2, up: .25 });

// ============================================================ labels and caption colour
label('Mount Pilatus', T.pil + .1, T.fwd - .05);
label('Up to 48%', T.fwd, T.L1 - .1);
label('Eduard Locher', T.locher, T.side + .4);
label('1889', T.eighty, T.steepest - .05);
label('Steepest: up to 48%', T.steepest, T.L9 - .2);
label('Only one', T.railway2 + .3, T.L10 - .1);
emph('forward', ['climb', 1], 'side', 'beneath', 'steepest', 'ever', ['tooth', 2]);
