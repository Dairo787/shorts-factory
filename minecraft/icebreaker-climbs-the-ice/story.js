// "The Ship That Climbs the Ice": the Coast Guard icebreaker Polar Star runs its curved bow up onto sea ice and its weight
// breaks the ice from above; it keeps moving through ice up to six feet thick; thicker ice stops it, so the crew backs up and
// rams, and that way it breaks ice up to twenty-one feet thick; each year it cuts the channel to McMurdo Station that fuel and
// cargo ships follow; it was commissioned in 1976 and is still the only working U.S. heavy icebreaker.
// Sets: SEA (sea ice with a cut-through view of the water: thin ice, then a thick field), ANT (a long channel through sea ice to a
// brown shore with small station huts), YARD (a plain dock where the ship assembles block by block).
// Claim-safe picture choices (writing/02-claim-ledger.md): about true scale (1 block ~ 13 ft: ship 30 x 6, 6 ft ice ~ .46 block,
// 21 ft ice ~ 1.6 blocks); the water is drawn see-through so the ice thickness and the bow can be seen under the surface; a plain
// red hull and white superstructure, no stripe, no lettering, no emblem; generic cargo ships with plain coloured boxes; huts are
// plain blocks with no signs; no people on the ice; nobody hurt.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, TX, solid, basic, lam, wmat, B, box,
  inst, group, each, puffs, set, terrain, build, shot, label, emph, flash, shake, boxGeo, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), e4 = new THREE.Euler();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

// ------------------------------------------------------------ timing (word anchors)
const T = {
  sea: at('sea'), L1: L(1), press: at('press'), L2: L(2), snaps: at('snaps'), next: at('next'), L3: L(3), six: at('six'),
  keep: at('keep'), L4: L(4), stop: at('halt'), L5: L(5), backs: at('backs'), charges: at('charges'), L6: L(6),
  higher: at('higher'), breaks: at('breaks'), L7: L(7), ramming: at('break'), n21: at('twenty-one'), thick2: at('thick', 2),
  L8: L(8), mcmurdo: at('mcmurdo'), L9: L(9), open: at('lane'), L10: L(10), seventy: at('seventy-six', 1, true), still: at('still'),
  only: at('only'),
};

// ------------------------------------------------------------ shared materials
const RED = solid('#b3312a'), RED2 = solid('#9a2a24'), WHITE = solid('#eceae4'), GREYD = solid('#6c6f74'), DARKW = solid('#26303a');
const BLACKT = solid('#2b2c30'), HULLG = solid('#5d646d'), TANK = solid('#8f3b2f');
const ICE6 = [lam(TX.ice), lam(TX.ice), lam(TX.snow), lam(TX.ice), lam(TX.ice), lam(TX.ice)];
const ICEW = wmat(TX.ice, { top: TX.snow });
const SEE = new THREE.MeshLambertMaterial({ map: TX.water, transparent: true, opacity: .5, depthWrite: false });
const SEABED = solid('#1d3f5c');
const CRACK = basic(0x3c5468);

// the sea: a see-through surface over a dark seabed (so ice thickness and the hull show under water)
function sea(S) {
  const w = B(S, SEE, -400, -.04, -400, 400, 0, 400, { cast: false }); w.renderOrder = 2;
  B(S, SEABED, -400, -9, -400, 400, -8, 400, { cast: false });
}

// ------------------------------------------------------------ the ship: plain red hull, white superstructure (faces +x)
// built inside a pivot at the stern on the waterline, so the bow rises as the pivot tilts; bow waterline 28 ahead of the pivot
function makeShip(S) {
  const pivot = group(S, 0, 0, 0), g = group(pivot, 15, 0, 0);
  B(g, RED2, -15, -2.2, -3, 11, 0, 3);                                   // under water
  B(g, RED, -15, 0, -3, 11, 2, 3);                                       // above water
  for (let k = 0; k < 8; k++) {                                         // the spoon bow: layers reach further forward as they rise
    const y0 = -2.2 + k * .525, y1 = y0 + .525, reach = 11 + 4 * Math.pow((k + 1) / 8, .7);
    for (let x = 11; x < reach - .01; x += .5) {
      const f = (x + .25 - 11) / 4.4, w = 3 * Math.sqrt(Math.max(.08, 1 - f * f));
      B(g, y1 <= 0 ? RED2 : RED, x, y0, -w, Math.min(x + .5, reach), y1, w);
    }
  }
  B(g, GREYD, -15, 2, -3, -10, 2.15, 3);                                 // after deck
  B(g, WHITE, -6.5, 2, -2.5, 4, 5.6, 2.5);                              // superstructure
  B(g, WHITE, -3, 5.6, -2.8, 3, 7, 2.8);                                // bridge
  B(g, DARKW, 2.98, 6.1, -2.6, 3.05, 6.7, 2.6, { cast: false });        // bridge windows (plain dark band)
  for (const z of [-2.55, 2.55]) B(g, DARKW, -5.5, 3.6, z - .03, 3.5, 4.1, z + .03, { cast: false });
  B(g, WHITE, -9.5, 2, -1.4, -7, 5.4, 1.4); B(g, BLACKT, -9.5, 5.4, -1.4, -7, 5.9, 1.4);   // funnel
  B(g, GREYD, .2, 7, -.15, .55, 10, .15); B(g, GREYD, .2, 9.2, -1.4, .55, 9.45, 1.4);       // mast and yard
  B(g, GREYD, 6, 2, -.6, 7.2, 3, .6); B(g, GREYD, 6.4, 3, -.15, 6.8, 5.2, .15);            // fore crane
  return pivot;
}

// ------------------------------------------------------------ an ice field with a channel the ship breaks (pure function of time)
// bow(t) = x of the bow at the waterline; thick(i) = ice thickness of column i; brk = { i: time } overrides when a column breaks
function iceField(S, { bow, x0, x1, thick, lag = .2, brk = {}, after = 0, half = 3, side = 26, ride = (i) => .35, spray = true }) {
  const top = (i) => thick(i) * .12;
  const N = Math.ceil(DUR * 60) + 1, BX = new Float32Array(N);
  for (let k = 0; k < N; k++) BX[k] = bow(k / 60);
  const tb = {};
  for (let i = x0; i <= x1; i++) {
    if (brk[i] != null) { tb[i] = brk[i]; continue; }
    tb[i] = Infinity;
    for (let k = 0; k < N; k++) if (k / 60 >= after && BX[k] >= i + lag) { tb[i] = k / 60; break; }
  }
  // static ice beside the channel (one slab per thickness run)
  let a = x0;
  for (let i = x0 + 1; i <= x1 + 1; i++) if (i > x1 || thick(i) !== thick(a)) {
    const th = thick(a), y1 = top(a);
    for (const sg of [-1, 1]) B(S, ICEW, a - .5, y1 - th, sg < 0 ? -half - .5 - side : half + .5, i - .5, y1, sg < 0 ? -half - .5 : half + .5 + side);
    a = i;
  }
  // channel cells: intact until tb, then tip, slide outward and sink
  const cells = [];
  for (let i = x0; i <= x1; i++) for (let j = -half; j <= half; j++) cells.push({ i, j, th: thick(i), t: tb[i] + (Math.abs(j) === half ? .05 : 0) + hash2(i, j, 3) * .08, s: j === 0 ? (hash2(i, 0, 9) < .5 ? -1 : 1) : Math.sign(j), h: hash2(i, j, 5) });
  const im = new THREE.InstancedMesh(boxGeo, ICE6, cells.length); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; S.add(im);
  each((t) => {
    cells.forEach((c, n) => {
      const y = top(c.i) - c.th / 2, u = t - c.t;
      if (u <= 0) { im.setMatrixAt(n, m4.compose(v4.set(c.i, y, c.j), q4.identity(), s4.set(.98, c.th, .98))); return; }
      const k = easeOut(u / .7), sink = smooth(.4, 2.5, u);
      q4.setFromEuler(e4.set(c.s * (.5 + c.h * .7) * k, 0, (c.h - .5) * .5 * k));
      im.setMatrixAt(n, m4.compose(v4.set(c.i + (c.h - .5) * .4 * k, y - .25 * k - (c.th + 1.2) * sink, c.j + c.s * (1.1 + c.h * 1.2) * k), q4, s4.set(.96, c.th, .96)));
    });
    im.instanceMatrix.needsUpdate = true;
  });
  if (spray) puffs(S, cells.filter((c) => Math.abs(c.j) === half - 1 && c.t < DUR && (c.i % 2 === 0 || c.th > 1)).map((c) => ({ t: c.t, x: c.i, y: top(c.i) + .1, z: c.j * 1.25, n: c.th > 1 ? 14 : 7, r: c.th > 1 ? .9 : .5, s: .2, col: '#eef4fa' })), 120);
  // the bow's lift: on the ice ahead of the first unbroken column it rides up, then settles when that ice breaks
  const edge = (t) => { for (let i = x0; i <= x1; i++) if (!(tb[i] <= t)) return i - .5; return Infinity; };
  const raw = new Float32Array(N), LIFT = new Float32Array(N);
  for (let k = 0; k < N; k++) { const t = k / 60, e = edge(t), b = BX[k]; if (b > e) { const i = Math.round(e + .5); raw[k] = Math.min(ride(i), top(i) + (b - e) * .45); } }
  for (let k = 0; k < N; k++) LIFT[k] = Math.max(raw[k], k ? LIFT[k - 1] * Math.exp(-6 / 60) : 0);
  const at60 = (A, t) => { const f = clamp(t * 60, 0, N - 1), k = Math.floor(f), r = f - k; return k + 1 < N ? lerp(A[k], A[k + 1], r) : A[k]; };
  return { bowAt: (t) => at60(BX, t), lift: (t) => at60(LIFT, t), top };
}
function placeShip(ship, bx, lift) { ship.position.set(bx - 28, 0, 0); ship.rotation.z = Math.atan2(lift, 28); }
// keyframed position: [[t, x], ...] eased between keys
const keys = (K) => (t) => { if (t <= K[0][0]) return K[0][1]; for (let n = 1; n < K.length; n++) if (t <= K[n][0]) return lerp(K[n - 1][1], K[n][1], (K[n][2] || easeIO)((t - K[n - 1][0]) / Math.max(1e-3, K[n][0] - K[n - 1][0]))); return K[K.length - 1][1]; };
const LIN = (k) => k;

// ============================================================ SEA: thin ice, then a thick field
const S = set({ sky: 'day', ground: null, fog: [120, 420] });
sea(S);
const THIN = .46, THICK = 1.6;                                // 6 ft and 21 ft at 1 block ~ 13 ft
const bowK = keys([
  [0, .7], [T.press, 2.0, easeOut], [T.snaps, 2.4], [LE(3) - .2, 38.6, LIN], [T.stop, 39.4, easeOut],
  [T.backs + .2, 39.4], [T.charges, 30], [T.higher, 40.6, (k) => k * k], [T.breaks + .25, 41.1, easeOut], [LE(6) - .3, 41.3],
  [T.ramming, 34], [T.n21, 43.0, (k) => k * k], [T.thick2 + .3, 43.4, easeOut], [L(8), 43.4],
  [T.still - .1, 42.4], [T.still + .1, 42.4], [DUR, 45.2, easeOut],
]);
const brk = {}; for (let i = 1; i <= 3; i++) brk[i] = T.snaps + (i - 1) * .12;
brk[40] = brk[41] = T.breaks; brk[42] = brk[43] = T.thick2;
for (let i = 44; i <= 120; i++) brk[i] = Infinity;
const F = iceField(S, { bow: bowK, x0: 1, x1: 120, thick: (i) => (i < 40 ? THIN : THICK), brk, after: T.snaps, ride: (i) => (i < 40 ? .7 : 1.5) });
const ship = makeShip(S);
each((t) => placeShip(ship, F.bowAt(t), F.lift(t)));
// cracks spreading over the first slab as the weight comes down (gone when it breaks)
const cracks = group(S, 0, 0, 0);
[[3.6, -1.5, 2.2, .1, .4], [4.0, 1.2, 1.8, .1, -.5], [4.6, -.2, .1, 2.6, 0], [5.2, -2.2, 1.4, .1, .9], [5.0, 2.0, 1.3, .1, -.8], [4.3, 0, 2.6, .1, 0]]
  .forEach(([x, z, sx, sz, r]) => { const m = box(cracks, CRACK, x, F.top(2) + .012, z, sx, .02, sz + .08, { cast: false }); m.rotation.y = r; m.userData.k = x; });
each((t) => cracks.children.forEach((m) => { const k = lin(T.press + (m.userData.k - 3.6) * .25, T.press + .5 + (m.userData.k - 3.6) * .25, t); m.visible = k > 0 && t < T.snaps; m.scale.x = Math.max(.01, k) * (m.userData.sx ??= m.scale.x); }));
function lin(a, b, x) { return clamp((x - a) / (b - a), 0, 1); }

// ============================================================ ANT: the long channel to the station
const A = set({ sky: 'day', ground: null, fog: [160, 560] });
sea(A);
const SHORE = 96;
terrain(A, (i, j) => { const d = i - SHORE + Math.abs(j) * .12; return d < 0 ? 0 : 1 + Math.min(7, Math.floor(d * .45 + hash2(i, j, 2) * 1.2)); }, { x0: SHORE - 4, x1: SHORE + 40, z0: -40, z1: 40, top: 'gravel', fill: 'stone' });
const hut = (x, z, w, d, h, col) => { const base = 1 + Math.min(7, Math.floor((x - SHORE + Math.abs(z) * .12) * .45)); B(A, solid(col), x - w / 2, base, z - d / 2, x + w / 2, base + h, z + d / 2); };
hut(101, -4, 3, 2, 1.4, '#3f6fa8'); hut(104, 3, 4, 2.5, 1.6, '#c9b45a'); hut(108, -8, 2.5, 2, 1.2, '#5e8a4f'); hut(110, 6, 3, 3, 2, '#a8453a'); hut(115, -2, 3.5, 2.2, 1.6, '#d8d4c8'); hut(106, 11, 2, 2, 1.2, '#3f6fa8');
// station fuel tanks (plain round-ish stacks of blocks)
for (const [x, z] of [[112, -14], [116, -12], [112, -10]]) { const base = 1 + Math.min(7, Math.floor((x - SHORE + Math.abs(z) * .12) * .45)); B(A, WHITE, x - 1, base, z - 1, x + 1, base + 1.6, z + 1); }
const antK = keys([[L(8) - .5, 8], [LE(9) + .5, 64, LIN]]);
const FA = iceField(A, { bow: antK, x0: -40, x1: SHORE - 5, thick: () => THIN, after: L(8) - .6, spray: true });
// before this set is seen, the channel behind the start is already open (the ship came through it)
const shipA = makeShip(A);
each((t) => placeShip(shipA, FA.bowAt(t), FA.lift(t)));
function cargo(Sx, hull, deckFn) { const p = group(Sx, 0, 0, 0); B(p, hull, -9, -1.6, -2.4, 9, 1.4, 2.4); B(p, hull, 9, -1.6, -1.6, 10.5, 1.4, 1.6); B(p, WHITE, -9, 1.4, -2, -5.5, 4.2, 2); B(p, DARKW, -5.56, 3.3, -1.8, -5.5, 3.8, 1.8, { cast: false }); deckFn(p); return p; }
const tanker = cargo(A, TANK, (p) => { B(p, GREYD, -5, 1.4, -1.6, 9, 2, 1.6); for (let x = -4; x <= 8; x += 3) B(p, GREYD, x - .2, 2, -.2, x + .2, 2.6, .2); });
const boxer = cargo(A, HULLG, (p) => { const cols = ['#b5523b', '#3d6b9c', '#c9a43c', '#4f7f4a', '#8a8f96']; let n = 0; for (let x = -5; x <= 8; x += 2.2) for (let y = 0; y < 2; y++) for (const z of [-1.1, 1.1]) B(p, solid(cols[(n++) % 5]), x, 1.4 + y * 1.1, z - 1, x + 2.1, 2.45 + y * 1.1, z + 1); });
each((t) => { const b = FA.bowAt(t); tanker.position.set(b - 52, 0, 0); boxer.position.set(b - 78, 0, 0); });

// ============================================================ YARD: the ship assembles at a plain dock (1976)
const Y = set({ sky: 'day', ground: 'water', fog: [140, 480] });
B(Y, WM.concrete, -30, -1, 5, 30, 1.2, 16);
B(Y, WM.concrete, -30, -1, -40, 30, 1.2, -16);
const shipBlocks = [];
for (let y = 0; y <= 1; y++) for (let x = -15; x <= 10; x++) for (let z = -3; z <= 2; z++) shipBlocks.push({ x: x + .5, y, z: z + .5, m: RED });
[[11, 3, 2], [12, 2, 2], [13, 2, 1], [14, 1, 1]].forEach(([x, w, h]) => { for (let y = 0; y < h + (x < 13 ? 0 : 1); y++) for (let z = -w; z < w; z++) shipBlocks.push({ x: x + .5, y, z: z + .5, m: RED }); });
for (const b of [...shipBlocks]) if (b.y === 1 && b.x < -9.9) shipBlocks.push({ x: b.x, y: 2, z: b.z, m: 'iron', s: 1 });
for (let y = 2; y <= 4; y++) for (let x = -6; x <= 3; x++) for (let z = -2; z <= 1; z++) if (y === 4 || x === -6 || x === 3 || z === -2 || z === 1) shipBlocks.push({ x: x + .5, y, z: z + .5, m: y === 3 && x === 3 ? DARKW : WHITE });
for (let x = -3; x <= 2; x++) for (let z = -2; z <= 1; z++) shipBlocks.push({ x: x + .5, y: 5, z: z + .5, m: x === 2 ? DARKW : WHITE });
for (let y = 2; y <= 4; y++) shipBlocks.push({ x: -8, y, z: 0, m: y === 4 ? BLACKT : WHITE, s: 1.4 });
build(Y, shipBlocks, { t0: L(10) + .05, t1: T.seventy, dust: 6, h0: 3 });

// ============================================================ shots (camera follows the bow where it moves)
const bw = (t) => F.bowAt(t);
const P = (x, y, z) => V(x, y, z);
shot(0, S, (t) => { const b = bw(t); return [P(b + 25, 8.5, -13), P(b - 2, 2.2, 0), 30]; });                                      // S01 first frame: bow on the ice edge
shot(T.sea, S, (t) => { const b = bw(t); return [P(b - 8, 1.5, -50), P(b - 8, 2.5, 0), 30]; });                                    // S01b water level, side
shot(T.L1, S, (t) => { const b = bw(t), k = easeIO((t - T.L1) / 2.5); return [P(b + 55 - k * 5, 26, -45), P(b - 12, 4, 0), 50]; });  // S02 whole ship from ahead, high
shot(T.press, S, (t) => { const b = bw(t); return [P(b + 26, 15, -26), P(b - 1, 1, 0), 26]; });                                     // S02b down on the bow: cracks spread
shot(T.L2, S, (t) => { const b = bw(t); return [P(b + 20, 7, -26), P(b + 1, 1, 0), 24]; });                                       // S03 close on the breaking ice
shot(T.next, S, (t) => { const b = bw(t); return [P(b - 40, 50, -4), P(b + 6, 0, 0), 40]; });                                       // S03b steep view down the channel
shot(T.L3, S, (t) => { const b = bw(t); return [P(b - 60, 24, -26), P(b - 4, -3, 0), 45]; });                                        // S04 wide, alongside
shot(T.keep, S, (t) => { const b = bw(t); return [P(b + 12, 1.6, -30), P(b + 2, .5, 0), 24]; });                                    // S04b low: the thin slab under the surface
shot(T.L4, S, [[64, 4, -26], [37, 1.5, 0]], [[62, 4, -25], [37, 1.5, 0]], { ext: 24 });                                           // S05 head-on at the thick face
shot(T.L5, S, (t) => { const b = bw(t); return [P(b - 12, 12, -75), P(b - 12, 1, 0), 45]; });                                       // S06 wide side: backing up
shot(T.charges, S, (t) => { const b = bw(t); return [P(b - 75, 8, -14), P(b + 4, 3, 0), 45]; });                                  // S06b behind the stern: the charge
shot(T.L6, S, [[51, 3.5, -27], [38, 1.5, 0]], [[50, 3.8, -26], [38, 1.8, 0]], { ext: 24 });                                          // S07 close side at the thick face
shot(T.L7, S, (t) => { const k = easeIO((t - T.L7) / 3); return [P(70 - k * 3, 26, -40), P(38, 0, 0), 45]; });                      // S08 wide high three-quarter
shot(T.n21, S, [[58, 2, -30], [41, .5, 0]], [[57, 2.2, -29], [41, .6, 0]], { ext: 24 });                                 // S08b low: the thick ice
shot(T.L8, A, (t) => { const b = FA.bowAt(t); return [P(b - 62, 38, -28), P(b - 8, 0, 0), 70]; });                                  // S09 aerial along the channel
shot(T.mcmurdo, A, (t) => { const k = easeIO((t - T.mcmurdo) / 3); return [P(80 - k * 3, 22, -48), P(104, 3, 0), 45]; });           // S09b the station on the shore
shot(T.L9, A, (t) => { const b = FA.bowAt(t); return [P(b - 118, 8, -14), P(b - 62, 2, 0), 45]; });                                  // S10 low behind the following ships
shot(T.open, A, (t) => { const b = FA.bowAt(t); return [P(b - 92, 60, -55), P(b - 32, 0, 0), 80]; });                                // S10b high: the lane
shot(T.L10, Y, (t) => { const k = easeIO((t - T.L10) / 2.5); return [P(40 - k * 4, 20, -36 + k * 3), P(-1, 2, 0), 40]; });           // S11 the ship assembles at the dock
shot(T.still, S, (t) => { const b = bw(t); return [P(b + 25, 8.5, -13), P(b - 2, 2.2, 0), 30]; }, { sky: 'dusk' });                    // S12 echo of the first frame, at dusk
[[T.stop, .05], [T.breaks, .06], [T.thick2, .06]].forEach(([t, a]) => shake(t, a));

// ------------------------------------------------------------ labels and caption colour
label('6 feet', T.six, LE(3));
label('21 feet', T.n21, LE(7));
label('McMurdo Station', T.mcmurdo, LE(8));
label('1976', T.seventy, T.still + 1.2);
label('Only one', T.only, DUR);
emph(['bow', 1], ['weight', 1], 'halt', 'charges', ['ice', 6], 'channel', ['icebreaker', 2]);
