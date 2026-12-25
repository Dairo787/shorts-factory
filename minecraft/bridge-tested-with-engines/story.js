// "Bridge Tested With Steam Engines": before the Sydney Harbour Bridge opened in 1932, old steam locomotives towed in from a
// storage were parked on its four tracks in growing loads over several weeks (a few per track first, coupled end to end),
// records disagree on how many engines were used (72 to 96), the heaviest load was well over the design loading, the final test
// left them standing there for eight days, the bridge held and opened a few weeks after, and trains still cross on those tracks.
// Sets: DECK (the arch over the harbour: two railway tracks on the west side, road in the middle, two tram tracks on the east side,
// granite pylons, land at both ends), YARD (a storage yard of old engines on sidings).
// Claim-safe picture choices (writing/02-claim-ledger.md): not to scale; a generic blocky steel arch; generic blocky engines with no
// numbers or lettering; no count is drawn per stage after the first (the rounds only grow); the disputed extra engines (72 vs 96)
// are a translucent grey ghost; the final (eight-day) test is drawn on the west railway tracks only (RT); nothing bends or breaks; one worker at most on screen per set.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, solid, basic, B, box, inst, group,
  each, drop, puffs, set, terrain, trees, build, person, walk, shot, label, emph, dip, flash, shake, SKIES, PI, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const m4 = new THREE.Matrix4(), e4 = new THREE.Matrix4(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), QI = new THREE.Quaternion();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

// ------------------------------------------------------------ timing (word anchors)
const T = {
  loco: at('locomotives'), L1: L(1), storage: at('storage'), L2: L(2), year: at('nineteen'), closed: at('closed'), L3: L(3),
  first: at('first'), track: at('track'), L4: L(4), more: at('more'), coupled: at('coupled'), L5: L(5), n72: at('seventy-two'),
  n96: at('ninety-six'), L6: L(6), heaviest: at('heaviest'), designed: at('designed'), L7: L(7), standing: at('standing'),
  eight: at('eight'), L8: L(8), held: at('held'), L9: L(9), rolled: at('rolled', 2), opened: at('opened'), L10: L(10),
  today: at('today'),
};

// ------------------------------------------------------------ an engine: generic blocky steam locomotive (faces +x, y = 0 at rail top)
const BLACK = solid('#2a2c31'), SMOKE = solid('#1b1c20'), REDM = solid('#a8352c'), WHEEL = solid('#3d4047'), BRASS = M.gold, WIN = solid('#8fa3b5');
const PARTS = [
  [BLACK, -1.3, .22, -.5, 1.25, .42, .5],                 // frame
  [BLACK, -1.15, .42, -.46, .55, 1.22, .46],              // boiler
  [SMOKE, .55, .42, -.46, 1.18, 1.22, .46],               // smokebox
  [REDM, 1.18, .18, -.62, 1.3, .5, .62],                  // buffer beam
  [SMOKE, .8, 1.22, -.14, 1.06, 1.66, .14],               // chimney
  [BRASS, -.25, 1.22, -.16, .08, 1.44, .16],              // dome
  [BLACK, -1.32, .42, -.6, -.52, 1.72, .6],               // cab
  [WIN, -1.12, 1.18, -.62, -.72, 1.5, .62],               // cab windows (through)
  [SMOKE, -1.42, 1.72, -.66, -.42, 1.84, .66],            // cab roof
  ...[-.75, 0, .75].flatMap((x) => [[WHEEL, x - .27, 0, -.6, x + .27, .55, -.47], [WHEEL, x - .27, 0, .47, x + .27, .55, .6]]),
  [REDM, -.9, .2, -.63, .9, .3, -.6], [REDM, -.9, .2, .6, .9, .3, .63],   // side rods
];
const GHOST = new THREE.MeshLambertMaterial({ color: 0xb4c0d2, transparent: true, opacity: .42, depthWrite: false });
// a fleet: one instanced mesh per part; each engine { x, z, t (drops in), out? (rolls away), ghost?, roll? }
function fleet(scene, list, { ghost = false } = {}) {
  const P = PARTS.map(([, x0, y0, z0, x1, y1, z1]) => new THREE.Matrix4().compose(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), QI, V(x1 - x0, y1 - y0, z1 - z0)));
  const ims = PARTS.map(([mat], k) => { const im = new THREE.InstancedMesh(window.VX.boxGeo, ghost ? GHOST : mat, list.length); im.castShadow = !ghost; im.receiveShadow = !ghost; im.frustumCulled = false; scene.add(im); return im; });
  const mats = list.map(() => new THREE.Matrix4());
  const upd = (t) => {
    list.forEach((e, i) => {
      const d = drop(t, e.t, .24, 2.6, .3);
      let x = e.x; if (e.roll) x += e.roll(t);
      const hide = !d.vis || (e.hide && e.hide(t)) || x > e.xmax;
      if (hide) { mats[i].copy(ZERO); return; }
      let k = 1; if (e.fade) k = e.fade(t);
      mats[i].compose(v4.set(x, e.y0 + d.y, e.z), QI, s4.set(d.sxz * k, d.sy * k, d.sxz * k));
    });
    ims.forEach((im, k) => { for (let i = 0; i < list.length; i++) im.setMatrixAt(i, e4.multiplyMatrices(mats[i], P[k])); im.instanceMatrix.needsUpdate = true; });
  };
  each(upd); return { list, ims };
}

// ============================================================ DECK: the bridge over the harbour
const S = set({ sky: 'day', ground: 'water', fog: [180, 620] });
const DY = 7;                                                  // rail top / deck surface
const SPAN = 33;                                               // arch springs at x = +-33
const TRACKS = [-6.2, -4.4, 4.4, 6.2];                         // west railway (2), east tramway (2)
const STEEL = solid('#646a72'), STEEL2 = solid('#575c64'), GRANITE = solid('#c4b28e'), ROAD = solid('#4b4e54');
// deck, road, track beds, rails, sleepers
B(S, WM.concrete, -78, DY - .8, -7.4, 78, DY - .12, 7.4);
B(S, ROAD, -78, DY - .12, -3.4, 78, DY - .02, 3.4);
for (const z of [-3.15, 3.15]) B(S, M.wool, -78, DY - .02, z - .08, 78, DY, z + .08, { cast: false });
const sleepers = [], rails = [];
for (const z of TRACKS) {
  B(S, WM.gravel, -78, DY - .12, z - .8, 78, DY - .04, z + .8);
  for (let x = -77.5; x <= 77.5; x += 1) sleepers.push([x, DY - .02, z, .3, .08, 1.3]);
  for (const dz of [-.47, .47]) rails.push([0, DY + .03, z + dz, 156, .1, .1]);
}
inst(S, M.plank, sleepers); inst(S, M.steel, rails);
// parapets along both deck edges
for (const z of [-7.5, 7.5]) B(S, STEEL2, -78, DY - .12, z - .12, 78, DY + .5, z + .12);
// the arch: two trusses (z = +-8.3), lower chord a parabola, upper chord flatter, verticals and diagonals; hangers to the deck
const yl = (x) => 1 + 17.5 * (1 - (x / SPAN) ** 2), yu = (x) => 21.5 - 4 * (x / SPAN) ** 2;
const arch = [], hang = [], hilite = [];
for (const z of [-8.3, 8.3]) {
  for (let x = -SPAN; x <= SPAN + .01; x += .5) { arch.push([x, yl(x), z, .7, .9, .9]); arch.push([x, yu(x), z, .7, .9, .9]); hilite.push([x, yl(x), z * 1.02, .3, .3, .3]); }
  for (let x = -SPAN + 3; x <= SPAN - 3 + .01; x += 3) {
    const a = yl(x), b = yu(x); for (let y = a; y <= b; y += .6) arch.push([x, y, z, .5, .6, .5]);
    const x2 = x + 3; if (x2 <= SPAN - 3 + .01) { const n = 9; for (let k = 1; k < n; k++) { const xx = lerp(x, x2, k / n); arch.push([xx, lerp(yl(x), yu(x2), k / n), z, .4, .4, .4]); } }
    if (a > DY + .6) for (let y = DY; y < a; y += .5) hang.push([x, y + .25, z, .25, .5, .25]);
  }
  // end posts down to the bearings at water level
  for (const s of [-1, 1]) for (let y = 0; y < yu(SPAN); y += .9) arch.push([s * SPAN, y + .45, z, 1, .9, 1]);
}
// cross bracing between the trusses at the top
for (let x = -SPAN + 6; x <= SPAN - 6 + .01; x += 6) arch.push([x, yu(x) + .2, 0, .5, .5, 16.6]);
inst(S, STEEL, arch); inst(S, STEEL2, hang);
const glow = inst(S, basic(0xffd23a), hilite, { cast: false, receive: false }); glow.visible = false;
// granite pylons (two towers each end), open between at deck level
for (const s of [-1, 1]) for (const z0 of [-10.2, 6]) {
  B(S, GRANITE, s * 34.5 - 3, 0, z0, s * 34.5 + 3, 26, z0 + 4.2);
  B(S, GRANITE, s * 34.5 - 3.4, 26, z0 - .3, s * 34.5 + 3.4, 27, z0 + 4.5);
}
for (const s of [-1, 1]) B(S, GRANITE, s * 34.5 - 3, 0, -6, s * 34.5 + 3, DY - .8, 6);
// approach piers and land at both ends (blocky shore, low hills, trees)
for (const s of [-1, 1]) for (let x = 44; x <= 76; x += 8) for (const z of [-5, 5]) B(S, GRANITE, s * x - .9, 0, z - .9, s * x + .9, DY - .8, z + .9);
const landH = (i, j) => { const a = Math.abs(i); if (a < 42) return 0; if (Math.abs(j) <= 9) return Math.min(5, 2 + (a - 42) * .35); return Math.min(6, 2 + (a - 42) * .35) + (Math.abs(j) > 14 ? Math.min(4, (Math.abs(j) - 14) * .2) : 0) + (hash2(i >> 2, j >> 2, 4) > .7 ? 1 : 0); };
terrain(S, landH, { x0: -130, x1: -42, z0: -150, z1: 150, top: 'grass', fill: 'dirt' });
terrain(S, landH, { x0: 42, x1: 130, z0: -150, z1: 150, top: 'grass', fill: 'dirt' });
const tlist = []; for (let k = 0; k < 34; k++) { const s = k % 2 ? 1 : -1, x = s * (52 + hash2(k, 1, 7) * 50), z = -55 + hash2(k, 2, 7) * 100; if (Math.abs(z) > 10) tlist.push([Math.round(x), Math.round(z), Math.round(landH(Math.round(x), Math.round(z))), 4 + (k % 3), k % 4 ? 'oak' : 'pine']); }
trees(S, tlist);
// boom gate on the road at the south end (shut until opening)
const gate = group(S, -40.5, DY, 3.6); B(gate, M.dark, -.25, 0, -.25, .25, 1.5, .25);
const gArm = group(gate, 0, 1.3, 0); B(gArm, solid('#d33a2c'), -.1, -.1, -6.9, .1, .1, 0);
for (let k = 0; k < 6; k += 2) B(gArm, M.wool, -.11, -.11, -6.4 + k, .11, .11, -5.6 + k);

// ------------------------------------------------------------ the engines on the bridge
const PITCH = 2.9, SLOTS = 24;
const slotX = (k) => (k - (SLOTS - 1) / 2) * PITCH;
const order = [...Array(SLOTS).keys()].sort((a, b) => Math.abs(slotX(a)) - Math.abs(slotX(b)) || a - b);   // from the middle outward
const roll = (t) => t < T.rolled ? 0 : (t - T.rolled) ** 2 * 6 + (t - T.rolled) * 4;                         // roll off to the north
const gone = (t) => t >= T.opened - .05;
const engines = [], ghosts = [];
TRACKS.forEach((z, ti) => {
  order.forEach((k, r) => {
    let t;
    if (r < 4) {                                                // the first load: four per track (RT), not counted aloud
      if (ti === 0) t = lerp(.15, T.loco, r / 3);              // L01: the west track
      else if (ti === 1) t = lerp(T.loco + .25, LE(0) - .1, r / 3);
      else t = lerp(T.first + (ti - 2) * .9, T.first + .7 + (ti - 2) * .9, r / 3);
    } else if (r < 10) t = lerp(T.more - .2, T.coupled - .1, ((r - 4) * 4 + ti) / 23);
    else if (r < 18) t = lerp(T.coupled, LE(4) + .1, ((r - 10) * 4 + ti) / 31);
    const e = { x: slotX(k), z, y0: DY, xmax: 72, roll, hide: z > 0 ? (tt) => gone(tt) || (tt >= T.L7 && tt < T.rolled) : gone };   // the eight-day test: west tracks only (RT)
    if (r < 18) engines.push({ ...e, t });
    else ghosts.push({ ...e, t: T.n96 - .1 + (r - 18) * .06 + ti * .02, hide: (tt) => tt > T.L7 - .05 });
  });
});
fleet(S, engines);
fleet(S, ghosts, { ghost: true });
// dust when the first loads land
puffs(S, engines.filter((e) => e.t < T.L5).filter((_, i) => i % 2 === 0).map((e) => ({ t: e.t, x: e.x, y: DY + .1, z: e.z, n: 7, r: .7, s: .18, col: '#d9d6d0' })), 120);
[engines[0].t, engines[3].t].forEach((t) => shake(t, .02));

// ------------------------------------------------------------ L03: more old engines towed along the south approach toward the closed bridge
const convoy = [0, 1, 2].map((k) => ({ x: -74 - k * 2.9, z: TRACKS[1], y0: DY, t: -1, xmax: 99, roll: (t) => clamp(t - T.L2 + .3, 0, 5.5) * 4.2, hide: (t) => t < T.L2 - .3 || t > T.L3 }));
fleet(S, convoy);
// ------------------------------------------------------------ the eight days: the sky cycles day, dusk, night, ...
const PAL = ['day', 'dusk', 'night', 'dusk'].map((k) => SKIES[k]);
const cA = new THREE.Color(), cB = new THREE.Color();
const mixHex = (a, b, k) => cA.set(a).lerp(cB.set(b), k);
each((t, sh) => {
  const u = S.userData;
  if (sh.tag === 'days') {
    const ph = Math.max(0, t - T.standing) * 2.4;                 // cycles
    const i = Math.floor(ph) % 4, k = easeIO(ph - Math.floor(ph)), a = PAL[i], b = PAL[(i + 1) % 4];
    u.top.copy(mixHex(a.top, b.top, k)); u.hor.copy(mixHex(a.hor, b.hor, k)); S.fog.color.copy(u.hor);
    u.hemi.intensity = lerp(a.hi, b.hi, k); u.sun.intensity = lerp(a.si, b.si, k); u.hemi.color.copy(mixHex(a.hs, b.hs, k));
  }
  glow.visible = t >= T.designed - .05 && t < T.designed + 1.1 && Math.floor((t - T.designed) * 5) % 2 === 0;
  gArm.rotation.x = -1.35 * easeOut(clamp((t - T.opened - .2) / .6, 0, 1));
});

// ------------------------------------------------------------ L12: a passenger train on the west track (silver and blue, no text)
const train = group(S);
{
  const SIL = solid('#c9ced6'), BLU = solid('#2f5fa8'), DK = solid('#2b3440');
  for (let c = 0; c < 4; c++) {
    const x0 = -c * 6.4;
    B(train, SIL, x0 - 3, .5, -.68, x0 + 3, 2.2, .68); B(train, BLU, x0 - 3, .9, -.7, x0 + 3, 1.15, .7);
    B(train, DK, x0 - 2.6, 1.4, -.71, x0 + 2.6, 1.9, .71); B(train, M.dark, x0 - 2.6, 0, -.5, x0 + 2.6, .5, .5);
    B(train, SIL, x0 - 3, 2.2, -.55, x0 + 3, 2.4, .55);
  }
  B(train, BLU, 3, .5, -.68, 3.3, 2.2, .68);
}
const trainX = (t) => lerp(-50, 6, clamp((t - T.L10 + .2) / (DUR - T.L10 + .4), 0, 1));
each((t) => { train.visible = t >= T.L10 - .1; train.position.set(trainX(t), DY, TRACKS[0]); });

// ============================================================ YARD: old engines in storage
const Y = set({ sky: 'day', ground: 'grass', fog: [120, 420] });
const SIDINGS = [-6, -3, 0, 3];
for (const z of SIDINGS) { B(Y, WM.gravel, -60, 0, z - .8, 60, .1, z + .8); inst(Y, M.steel, [[0, .15, z - .47, 120, .1, .1], [0, .15, z + .47, 120, .1, .1]]); }
const yard = [];
SIDINGS.forEach((z, si) => { for (let k = 0; k < 7; k++) { if (si === 3 && k === 0) continue; yard.push({ x: -16 + k * 2.9 + (si % 2) * .7, z, y0: .2, t: -1, xmax: 99 }); } });
const towed = { x: -16, z: 3, y0: .2, t: -1, xmax: 99, roll: (t) => Math.max(0, t - T.L1 - .3) * 3.2 };
const shunter = { x: -13.1, z: 3, y0: .2, t: -1, xmax: 99, roll: towed.roll };
fleet(Y, yard); fleet(Y, [towed, shunter]);
const shed = group(Y); B(shed, M.brick, -34, 0, -16, -6, 8, -10); B(shed, M.roof, -35, 8, -17, -5, 9, -9);
for (let x = -30; x < -8; x += 6) B(shed, M.dark, x, 0, -9.98, x + 3, 5, -9.9);
trees(Y, [[12, -14, 0, 5], [18, -12, 0, 6, 'pine'], [24, -16, 0, 5], [-40, -8, 0, 6, 'pine'], [30, -9, 0, 4], [6, -18, 0, 6]]);
const yardHand = person({ shirt: '#e8742a', pants: '#3b3f48', hat: '#f4c21f' }); yardHand.position.set(-9.5, 0, 4.9); yardHand.rotation.y = PI / 2; Y.add(yardHand);
each((t) => { yardHand.position.x = -9.5 + Math.max(0, t - T.L1 - .3) * 3.2; walk(yardHand, t, t > T.L1 + .3); });

// ============================================================ shots
const lin2 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const camS01 = (t, t0, t1) => { const u = easeOut(lin2(t, t0, t1)); return [V(lerp(9, 7.6, u), lerp(8.9, 9.0, u), lerp(-1.6, -1.2, u)), V(-3, 7.4, -5.6), 12]; };
// S01 (frame 0): deck height at the north end of the loads, looking back along the west tracks; engines drop in, arch behind
shot(0, S, (t) => camS01(t, 0, T.loco));
// S01b: wide three-quarter of the whole arch over the water
shot(T.loco - .02, S, (t) => { const u = easeIO(lin2(t, T.loco, T.L1)); return [V(lerp(-36, -38, u), lerp(17, 18, u), lerp(74, 80, u)), V(8, 11, -6), 60]; });
// S02: the storage yard; cut on "storage" to the engine being towed out
shot(T.L1 - .02, Y, (t) => { const u = lin2(t, T.L1, T.storage); return [V(lerp(-30, -28, u), 9, 20), V(-6, 1, -1), 20]; });
shot(T.storage - .02, Y, (t) => { const x = -10 + Math.max(0, t - T.L1 - .3) * 3.2; return [V(x + 7, 2.2, 9.5), V(x - 1, 1, 2.6), 10]; });
// S03: from the water, the south approach: towed engines roll in toward the bridge; the road gate is shut; cut on "closed" to the gate
shot(T.L2 - .02, S, (t) => { const u = easeIO(lin2(t, T.L2, T.closed)); return [V(lerp(-40, -42, u), lerp(11, 11.5, u), lerp(16, 15, u)), V(-62, DY + .8, -4.4), 18]; });
shot(T.closed - .02, S, (t) => { const u = lin2(t, T.closed, T.L3); return [V(-48, DY + 2.2, lerp(9, 8.4, u)), V(-40.5, DY + 1.2, 0), 10]; });
// S04: high three-quarter over the deck, the first load lands on the tram tracks; cut on "track" to above the deck
shot(T.L3 - .02, S, (t) => { const u = easeIO(lin2(t, T.L3, T.track)); return [V(lerp(-26, -22, u), 26, lerp(30, 26, u)), V(0, DY, 0), 24]; });
shot(T.track - .02, S, (t) => { const u = lin2(t, T.track, T.L4); return [V(-2, 40 - 2 * u, 26), V(0, DY, 0), 26]; });
// S05: low on the deck (east side), engines keep landing toward camera; pull back on "coupled"
shot(T.L4 - .02, S, (t) => { const u = lin2(t, T.L4, T.coupled); return [V(lerp(-34, -31, u), DY + 1.4, 2.4), V(0, DY + 1.2, 4.8), 12]; });
shot(T.coupled - .02, S, (t) => { const u = easeIO(lin2(t, T.coupled, T.L5)); return [V(lerp(-36, -46, u), lerp(16, 24, u), lerp(20, 30, u)), V(0, DY, 0), 30]; });
// S06: high over the whole loaded deck; the disputed extra engines appear as ghosts on "ninety-six"
shot(T.L5 - .02, S, (t) => { const u = easeIO(lin2(t, T.L5, T.n72)); return [V(-4, 60, lerp(52, 48, u)), V(0, DY, 0), 50]; });
shot(T.n72 - .02, S, (t) => { const u = easeIO(lin2(t, T.n72, T.L6)); return [V(lerp(-40, -44, u), 26, 30), V(-14, DY, 0), 30]; });
// S07: wide side view of the whole loaded bridge; cut on "designed" to the arch flashing
shot(T.L6 - .02, S, (t) => { const u = easeIO(lin2(t, T.L6, T.designed)); return [V(lerp(-24, -20, u), lerp(18, 17, u), lerp(170, 156, u)), V(0, 12, 0), 60]; });
shot(T.designed - .02, S, (t) => { const u = lin2(t, T.designed, T.L7); return [V(lerp(-30, -28, u), 12, lerp(62, 58, u)), V(-6, 14, 0), 40]; });
// S08: the final test; on "standing" lock wide while the sky cycles for the eight days
shot(T.L7 - .02, S, (t) => { const u = lin2(t, T.L7, T.standing); return [V(lerp(20, 18, u), DY + 3, lerp(-14, -13, u)), V(0, DY + 1, -5.3), 16]; });
shot(T.standing - .02, S, () => [V(-34, 14, 112), V(0, 12, 0), 60], { tag: 'days' });
// S09: low close on the crown, engines below
shot(T.L8 - .02, S, (t) => { const u = lin2(t, T.L8, T.L9); return [V(-6, lerp(10, 11, u), 26), V(0, 17, 0), 26]; });
// S10: the engines roll off to the north; cut on "opened" to the gate lifting at dusk
shot(T.L9 - .02, S, (t) => { const u = lin2(t, T.L9, T.opened); return [V(lerp(-8, -4, u), 12, -22), V(16, DY + .5, -4.4), 26]; });
shot(T.opened - .02, S, (t) => { const u = lin2(t, T.opened, T.L10); return [V(-48, DY + 2.2, lerp(9, 8.4, u)), V(-40.5, DY + 1.2, 0), 10]; }, { sky: 'dusk' });
// S11: echo of the first frame: a passenger train on the west track
shot(T.L10 - .02, S, (t) => camS01(t, T.L10, DUR));
dip(T.L1 - .02, { down: .15, up: .2 });
dip(T.L2 - .02, { down: .15, up: .2 });

// ============================================================ labels and caption colour
label('1932', T.year, T.L3 - .1);
label('72-96 engines', T.n72, T.L6 - .1);
label('Over design load', T.designed - .3, T.L7 - .1);
label('8 days', T.eight - .2, T.L8 - .05);
label('19 March 1932', T.opened, T.L10 - .1);
emph(['locomotives', 1], 'track', 'disagree', 'eight', 'held', 'today');
