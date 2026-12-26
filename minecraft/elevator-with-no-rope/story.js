// "The Elevator With No Rope": TK Elevator's MULTI has no rope; the rail is a linear motor that pushes the cabin; at a turning
// floor a piece of rail swings a quarter turn with the cabin on it and the cabin glides sideways into the next shaft; several
// cabins can circle one loop. To test it, its maker slipformed a concrete tower in Rottweil, day and night (up to 4 m on peak
// days), 246 m tall; three joined shafts inside are MULTI's; Germany's highest public viewing deck sits on top.
// Sets: CUT (a cut-away of three joined shafts in front of a concrete back wall, plain dark backdrop), TOWN (a grassy plateau
// with a few blocky houses where the tower assembles ring by ring under a climbing mold).
// Claim-safe picture choices (writing/02-claim-ledger.md): no rope, cable or pulley anywhere; the cabin is never shown floating
// free of its rail (a bracket always holds it to the rail); the rail's coil blocks light near the cabin as a symbol of the
// motor's field; the turning rail piece turns while the cabin stays upright; the shaft layout and passages are illustrative;
// plain cabins with no logo or lettering; houses have no signs; tower drawn about 100 blocks tall (about 2.4 m a block) and 9
// blocks across (21 m); one worker on the mold deck, two visitors on the viewing deck (3 characters).
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, TX, solid, basic, lam, B, box,
  group, each, puffs, set, terrain, trees, build, person, walk, shot, label, emph, shake, drop, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const keys = (K) => (t) => { if (t <= K[0][0]) return K[0][1]; for (let n = 1; n < K.length; n++) if (t <= K[n][0]) return lerp(K[n - 1][1], K[n][1], (K[n][2] || easeIO)((t - K[n - 1][0]) / Math.max(1e-3, K[n][0] - K[n - 1][0]))); return K[K.length - 1][1]; };
const LIN = (k) => k;

// ------------------------------------------------------------ timing (word anchors)
const T = {
  rope: at('rope'), L1: L(1), motor: at('motor'), pushes: at('pushes'), L2: L(2), floor: at('floor'), swings: at('swings'),
  turnE: at('turn', 1, true), L3: L(3), glides: at('glides'), next: at('next'), nextE: at('next', 1, true), starts: at('starts'),
  L4: L(4), several: at('several'), subway: at('subway'), L5: L(5), poured: at('poured'), rottweil: at('rottweil'),
  L6: L(6), mold: at('mold'), night: at('night'), L7: L(7), four: at('four'), L8: L(8), stands: at('stands'), two: at('two'),
  tall: at('tall'), L9: L(9), three: at('three'), cab5: at('cabin', 5), L10: L(10), highest: at('highest'), L11: L(11),
};

// ============================================================ CUT: three joined shafts, front cut away
const CUT = set({ sky: 'day', bg: 0x1f2a36, fog: [200, 600] });
const CONC = WM.concrete, CONCD = solid('#8f8c86');
const SC = [-6, 0, 6];                       // shaft centres; interiors c-2.5..c+2.5, z -2..2
const YT = 27.3, YB = 1.3, PX = SC.map((c) => c - 1.9);   // rail line of each shaft; a cabin hangs by its bottom-left corner
{
  B(CUT, CONC, -40, -8, -6, 40, 60, -2);                                   // back wall, big enough to fill every frame
  B(CUT, CONCD, -40, -8, -2, 40, 1, 4);                                    // floor slab
  B(CUT, CONC, -40, 32, -2, 40, 60, 2.6);                                  // ceiling block
  for (const x of [-9, 9]) B(CUT, CONC, x - .5, 1, -2, x + .5, 32, 2.6);  // outer walls
  for (const x of [-12, 12]) B(CUT, CONCD, x < 0 ? -40 : 9.5, 1, -2, x < 0 ? -9.5 : 40, 32, 2.6);
  for (const x of [-3, 3]) { B(CUT, CONC, x - .5, 5.4, -2, x + .5, 26.6, 2.6); B(CUT, CONC, x - .5, 31.4, -2, x + .5, 32, 2.6); }  // dividers, open at the passages
  for (const y of [5.4, 26.6]) for (const x of [-3, 3]) B(CUT, CONCD, x - .55, y - .12, -2, x + .55, y + .12, 2.65, { cast: false });
}
const RAIL = solid('#3a3d44'), COIL = lam(TX.dark, { color: 0x6a6f7a }), LIT = M.glow;
const coils = [];   // { m, wx, wy } world positions, lit beside a cabin
const addCoil = (parent, x, y, wx, wy) => { const m = box(parent, COIL, x, y, -1.5, .36, .36, .14, { cast: false }); coils.push({ m, wx, wy }); return m; };
// vertical rails, broken where the turning pieces stand up (pivot to pivot + 3)
for (const px of PX) for (const [y0, y1] of [[YB + 3, YT], [YT + 3, 32]]) {
  B(CUT, RAIL, px - .3, y0, -2, px + .3, y1, -1.6);
  for (let y = y0 + .6; y < y1 - .3; y += 1.2) addCoil(CUT, px, y, px, y);
}
// the turning pieces (exchangers): a 3-block rail piece hinged at the cabin's corner; it stands up (vertical travel) or lies
// along the passage toward the neighbouring shaft (dir +1 = toward +x, -1 = toward -x); two lying pieces bridge the passage
const EX = {}, DIR = { '0t': 1, '1t': -1, '2t': -1, '0b': 1, '1b': -1, '2b': -1 };
for (const [k, px] of PX.entries()) for (const [nm, y] of [['t', YT], ['b', YB]]) {
  const key = k + nm, g = group(CUT, px, y, 0);
  B(g, solid('#555963'), -.5, -.5, -2, .5, .5, -1.7, { cast: false });   // hinge plate
  const piece = group(g, 0, 0, 0);
  B(piece, RAIL, 0, -.3, -2, 3, .3, -1.6);
  B(piece, solid('#c9a227'), 2.75, -.32, -1.62, 3, .32, -1.56, { cast: false });
  const cs = [.6, 1.5, 2.4].map((d) => ({ m: box(piece, COIL, d, 0, -1.5, .36, .36, .14, { cast: false }), d }));
  EX[key] = { g, piece, cs, px, y, dir: DIR[key] };
}
const exTheta = (e, a) => e.dir > 0 ? (1 - a) * Math.PI / 2 : Math.PI / 2 + a * Math.PI / 2;
// a cabin: plain light body, dark glass front, a bracket at its bottom-left corner on the rail (origin = the rail point)
function makeCabin() {
  const g = group(CUT, 0, 0, 0);
  B(g, solid('#d9dcdf'), .4, .25, -1.05, 4.0, 3.6, 1.55);
  B(g, solid('#2f4152'), .8, .6, 1.55, 3.6, 3.25, 1.62, { cast: false });
  B(g, solid('#b9bec3'), 2.17, .6, 1.6, 2.23, 3.25, 1.66, { cast: false });   // door line
  B(g, solid('#bfc3c8'), .35, 3.6, -1.05, 4.05, 3.75, 1.6);                    // roof edge
  B(g, solid('#4a4e57'), -.1, -.25, -1.6, .55, 1.3, -.95);                     // bracket on the rail
  return g;
}
const cab = [0, 1, 2, 3].map(() => makeCabin());
const xcab = makeCabin();
// the loop: up shaft 1 (s 0-26), across the top (26-32), down shaft 2 (32-58), across the bottom (58-64)
const P = 64, V4 = 4.2;
function loopAt(s) {
  s = ((s % P) + P) % P;
  if (s < 26) return [PX[0], YB + s];
  if (s < 32) return [PX[0] + (s - 26), YT];
  if (s < 58) return [PX[1], YT - (s - 32)];
  return [PX[1] - (s - 58), YB];
}
const heroPy = keys([[0, 8], [T.L1, 14.5, LIN], [T.L2, 21.5, LIN], [T.floor + .25, YT, easeOut]]);
const heroPx = keys([[T.glides, PX[0]], [T.nextE + .15, PX[1]]]);
const tS = T.starts;
const DROPS = [T.several, T.several + .3, T.several + .6];
const OFF = [0, 16, 32, 48];
const sOf = (k, t) => k === 0 ? 32 + V4 * (t - tS) : 32 + V4 * (DROPS[k - 1] - tS) + OFF[k] + V4 * Math.max(0, t - DROPS[k - 1]);
// x cabin (L10): drops into the bottom passage right of shaft 2, slides into shaft 3, its piece stands up, it climbs
const X0 = T.three, XPX = keys([[X0 + .35, 1.1], [X0 + 1.05, PX[2]]]), XPY = (t) => t < X0 + 1.5 ? YB : YB + V4 * (t - X0 - 1.5);
function cabState(k, t, tag) {
  if (tag === 'echo') return k === 0 ? { vis: true, px: PX[0], py: 8 + 1.6 * (t - T.L11), sq: 1 } : { vis: false };
  if (k === 0) {
    if (t < tS) return { vis: true, px: heroPx(t), py: t < T.glides ? heroPy(t) : YT, sq: 1 };
    const [px, py] = loopAt(sOf(0, t)); return { vis: true, px, py, sq: 1 };
  }
  const td = DROPS[k - 1]; if (t < td - .25) return { vis: false };
  const [px, py] = loopAt(sOf(k, t)), d = drop(t, td, .25, 3, .25);
  return { vis: d.vis, px, py: py + d.y, sq: d.sy };
}
function exAngle(key, t) {   // 0 standing up, 1 lying along the passage
  if (t < tS) {
    if (key === '0t') return smooth(T.swings, T.turnE, t) * (1 - smooth(T.next + .2, T.next + .8, t));
    if (key === '1t') return 1 - smooth(T.nextE + .2, T.starts - .05, t);
    if (key === '2b' || key === '1b') return 1;
    return 0;
  }
  if (key === '2b') return 1 - smooth(X0 + 1.05, X0 + 1.45, t);
  const C = { '0t': [26, 1], '1t': [32, -1], '1b': [58, 1], '0b': [0, -1] }[key]; if (!C) return 0;
  let a = 0;
  for (let k = 0; k < 4; k++) {
    if (!cabState(k, t, null).vis) continue;
    let d = ((sOf(k, t) - C[0]) % P + P) % P; if (d > P / 2) d -= P;
    const h = C[1] > 0 ? smooth(-.6, .6, d) : 1 - smooth(-.6, .6, d);
    a = Math.max(a, h * (1 - smooth(2.4, 3.4, Math.abs(d))));
  }
  return a;
}
// outline flash on the three shafts (L10)
const YEL = basic(0xffd23a);
const outl = group(CUT, 0, 0, 0);
for (const c of SC) { for (const x of [c - 2.45, c + 2.45]) B(outl, YEL, x - .12, 1, 2.62, x + .12, 31.4, 2.75, { cast: false }); for (const y of [1, 31.4]) B(outl, YEL, c - 2.55, y - .12, 2.62, c + 2.55, y + .12, 2.75, { cast: false }); }
puffs(CUT, [...DROPS.map((t, k) => { const [px, py] = loopAt(sOf(k + 1, t)); return { t, x: px + 2.2, y: py + .2, z: .3, n: 12, r: .8, s: .22, col: '#d8d4cc' }; }),
  { t: X0, x: 1.1 + 2.2, y: YB + .2, z: .3, n: 12, r: .8, s: .22, col: '#d8d4cc' }], 60);
each((t, sh) => {
  if (sh.set !== CUT) return;
  const tag = sh.tag, sts = cab.map((g, k) => cabState(k, t, tag));
  sts.forEach((st, k) => { const g = cab[k]; g.visible = !!st.vis; if (st.vis) { g.position.set(st.px, st.py, 0); g.scale.set(1, st.sq, 1); } });
  const xd = drop(t, X0, .25, 3, .25), xs = { px: XPX(t), py: XPY(t) };
  xcab.visible = tag !== 'echo' && xd.vis; xcab.position.set(xs.px, xs.py + (t < X0 + .3 ? xd.y : 0), 0); xcab.scale.set(1, t < X0 + .4 ? xd.sy : 1, 1);
  const boxes = sts.filter((s) => s.vis).map((s) => [s.px, s.py]); if (xcab.visible) boxes.push([xs.px, xs.py]);
  const near = (x, y) => boxes.some(([a, b]) => x > a - .7 && x < a + 4.3 && y > b - 1.3 && y < b + 3.9);
  for (const c of coils) c.m.material = near(c.wx, c.wy) ? LIT : COIL;
  for (const key in EX) {
    const e = EX[key], th = exTheta(e, tag === 'echo' ? 0 : exAngle(key, t)); e.piece.rotation.z = th;
    for (const c of e.cs) c.m.material = near(e.px + Math.cos(th) * c.d, e.y + Math.sin(th) * c.d) ? LIT : COIL;
  }
  outl.visible = t >= T.three && t < T.three + 1.6 && Math.floor((t - T.three) / .27) % 2 === 0;
});

// ============================================================ TOWN: the plateau where the tower rises
const TOWN = set({ sky: 'day', ground: 'grass', fog: [180, 620] });
const G0 = 2;                                                             // tower base level
terrain(TOWN, (i, j) => { const r = Math.hypot(i, j); return r < 13 ? 2 : r < 28 ? 1 : 0; }, { x0: -30, x1: 30, z0: -30, z1: 30 });
trees(TOWN, [[-16, 8, 1, 5], [18, -6, 1, 6, 'pine'], [-22, -14, 1, 5, 'pine'], [21, 15, 1, 5], [-9, 19, 1, 4], [33, 3, 0, 6, 'pine'], [-34, 22, 0, 5]]);
function house(x, z, w, d, h, wall, ry = 0) {
  const g = group(TOWN, x, 0, z, ry);
  B(g, wall, -w / 2, 0, -d / 2, w / 2, h, d / 2);
  for (let k = 0; k < Math.ceil(w / 2) + 1; k++) B(g, M.roof, -w / 2 - .4 + k, h + k * .9 - .01, -d / 2 - .3, w / 2 + .4 - k, h + k * .9 + .9, d / 2 + .3);
  B(g, solid('#3b2c22'), -.6, 0, d / 2, .6, 2, d / 2 + .06, { cast: false });                    // plain door
  for (const sx of [-1, 1]) B(g, solid('#a9cbe0'), sx * w / 4 - .5, h * .5, d / 2, sx * w / 4 + .5, h * .5 + 1, d / 2 + .06, { cast: false });
}
house(-34, 6, 6, 5, 4, M.plank, .3); house(-28, 24, 5, 5, 4, M.brick, -.2); house(30, 20, 6, 5, 4, M.plank, .5);
house(38, -6, 5, 6, 4, M.brick, 1.2); house(-40, -16, 6, 5, 5, M.brick, .1); house(14, 34, 5, 5, 4, M.plank, -.4); house(-12, 36, 6, 5, 4, M.brick, .2);
// the ring: cells 3.4 <= r < 4.6 (about 9 blocks across); layers 0..99 (about 2.4 m each)
const RING = [], MOLD = [], DECK = [];
for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const r = Math.hypot(i, j); if (r >= 3.4 && r < 4.6) RING.push([i, j]); else if (r >= 4.6 && r < 5.6) MOLD.push([i, j]); else if (r < 3.4) DECK.push([i, j]); }
// layer times: when layer y lands (word-anchored stretches of the climb)
const LT = [[0, T.poured], [4, T.rottweil + .3], [5, T.L6], [16, LE(6) - .15], [17, T.L7], [80, LE(7) - .2], [81, T.L8], [93, T.stands], [94, T.stands + .05], [99, T.two]];
function layerT(y) { for (let n = 1; n < LT.length; n++) if (y <= LT[n][0]) return lerp(LT[n - 1][1], LT[n][1], (y - LT[n - 1][0]) / Math.max(1, LT[n][0] - LT[n - 1][0])); return LT[LT.length - 1][1]; }
const topF = (t) => { if (t < layerT(0)) return 0; let lo = 0, hi = 99; if (t >= layerT(99)) return 100; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (layerT(m) <= t) lo = m; else hi = m; } const a = layerT(lo), b = layerT(lo + 1); return lo + 1 + clamp((t - a) / Math.max(1e-3, b - a), 0, 1) - 1 + 1; };
const GLASS = M.glass, CONCB = M.concrete;
const ringBlocks = [];
for (let y = 0; y < 100; y++) {
  const t0 = layerT(y), dt = Math.max(.02, layerT(y + 1) - t0);
  for (const [i, j] of RING) {
    const ang = (Math.atan2(j, i) + Math.PI) / (2 * Math.PI);
    const m = y >= 94 && y <= 98 ? GLASS : CONCB;
    ringBlocks.push({ x: i, y: G0 + y, z: j, m, t: y === 99 ? t0 : t0 + ang * dt * .9 });
  }
  if (y === 99) for (const [i, j] of DECK) ringBlocks.push({ x: i, y: G0 + y, z: j, m: CONCB, t: t0 + .05 });
}
const fast = (b) => b.y - G0 >= 17 && b.y - G0 <= 93;   // the fast climb (L08-L09): short drops so no rings hang in the air
build(TOWN, ringBlocks.filter((b) => !fast(b)), { order: 'given', dust: 9, h0: 2.2, D: .16 });
build(TOWN, ringBlocks.filter(fast), { order: 'given', dust: 0, h0: .5, D: .05, sq: .12 });
// viewing deck floor (inside the glass storey) and the two visitors
for (const [i, j] of DECK) B(TOWN, CONCB, i - .5, G0 + 93.8, j - .5, i + .5, G0 + 94, j + .5, { cast: false });
const rail = solid('#9aa0a6');
const vis1 = person({ shirt: '#c0583c', pants: '#3b4a6b', hat: null, hair: '#3a2a1c', skin: 'tan' });
const vis2 = person({ shirt: '#4f7fb8', pants: '#5a5048', hat: null, hair: '#c9a46a', skin: 'light' });
vis1.position.set(1.2, G0 + 94, 1.8); vis1.rotation.y = .5; vis2.position.set(-.6, G0 + 94, 2.2); vis2.rotation.y = .2;
TOWN.add(vis1, vis2);
// facade: a white fabric band spiralling round the finished tower (added on L09)
const FAB = new THREE.MeshLambertMaterial({ map: TX.wool, transparent: true, opacity: .82 });
const fab = [];
for (let y = 6; y < 93; y++) for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
  const r = Math.hypot(i, j); if (r < 4.6 || r >= 5.6) continue;
  const a = ((Math.atan2(j, i) / (2 * Math.PI) + y / 34) % 1 + 1) % 1; if (a < .16) fab.push({ x: i, y: G0 + y, z: j, m: FAB });
}
build(TOWN, fab, { t0: T.two + .1, t1: T.tall + .2, dust: 0, h0: 1.6, D: .14 });
// the climbing mold: a plank ring outside the wall, a deck over the shafts, lamps, one worker
const moldG = group(TOWN, 0, 0, 0);
for (const [i, j] of MOLD) box(moldG, M.plank, i, .65, j, 1, 1.3, 1);
for (const [i, j] of DECK) box(moldG, M.plank, i, 1.2, j, 1, .2, 1, { cast: false });
const lamps = [[5, 0], [-5, 0], [0, 5], [0, -5]].map(([i, j]) => box(moldG, M.glow, i * 1.02, 1.55, j * 1.02, .4, .4, .4, { cast: false }));
const worker = person({ shirt: '#e07b2a', pants: '#3d63a8', hat: '#f4c21f', skin: 'brown' });
worker.position.set(.8, 1.3, 1.6); moldG.add(worker);
each((t, sh) => {
  if (sh.set !== TOWN) return;
  const f = topF(t), done = t >= T.stands + .2;
  moldG.visible = !done; moldG.position.y = G0 + f - 1.15;
  worker.rotation.y = .6 + .5 * Math.sin(t * .9); walk(worker, t, false);
  worker.userData.armR.rotation.x = -.6 + .25 * Math.sin(t * 5); worker.userData.armL.rotation.x = -.3;
  const night = sh.sky === 'night'; lamps.forEach((l) => { l.visible = night; });
  vis1.visible = vis2.visible = t >= T.L10 - .5;
  vis1.userData.head.rotation.y = .3 * Math.sin(t * .8); vis2.userData.armR.rotation.x = t > T.highest ? -1.4 : 0;
});
shake(T.poured, .02);

// ============================================================ shots
const camCab = (t) => cabState(0, t, null);
// L01: medium on the cabin climbing shaft 1; drifts up and tilts to the empty shaft above on "rope"
shot(0, CUT, (t) => { const st = camCab(t), k = smooth(T.rope - .8, T.rope + .4, t); return [V(st.px + 4, st.py + 2.4 + .6 * k, 15), V(st.px + 2, st.py + 2.6 + 1.0 * k, 0), 12]; });
// L02: front-left close: the rail beside the cabin, its coils lit
shot(T.L1, CUT, (t) => { const st = camCab(t); return [V(st.px + 1.6, st.py + 1.6, 9), V(st.px + 1.2, st.py + 2.1, -1), 9]; });
// L02 end: low, looking up the shaft as the cabin rises toward the top passage
shot(T.pushes, CUT, (t) => { const st = camCab(t); return [V(-4.4, st.py - 6, 14), V(-5.4, st.py + 3, 0), 14]; });
// L03: the top passage, medium
shot(T.L2, CUT, [[-3.2, 28.6, 17], [-4.4, 28.8, 0]], [[-3.6, 28.5, 15.5], [-4.6, 28.8, 0]], { ease: 'inout' });
// L03: close, from just below the cabin floor, on the piece as it swings with the cabin on it
shot(T.swings, CUT, [[-6.9, 25.6, 9.2], [-6.6, 28.3, -1]], [[-6.7, 25.8, 8.6], [-6.4, 28.3, -1]]);
// L04: wide on the top passage; the cabin glides into shaft 2
shot(T.L3, CUT, [[-2, 27.5, 21], [-3, 28, 0]], [[-.5, 27.3, 20], [-1.6, 27.8, 0]], { ease: 'inout' });
// L04: following it down shaft 2
shot(T.starts, CUT, (t) => { const st = camCab(t); return [V(st.px + 4.5, st.py + 4, 15), V(st.px + 2, st.py + .8, 0), 12]; });
// L05: the whole loop; three more cabins drop in and all circle
shot(T.L4, CUT, [[-1.5, 17, 50], [-2.5, 16.5, 0]], [[-1.2, 17, 47], [-2.3, 16.5, 0]]);
shot(T.subway, CUT, [[9, 22, 36], [-2.5, 17, 0]], [[6, 20, 38], [-2.5, 16.5, 0]]);
// L06: the TOWN plateau, the first rings landing
shot(T.L5, TOWN, [[13, 9, 24], [0, 3.5, 0]], [[11, 8.5, 21], [0, 3.8, 0]], { ease: 'out' });
shot(T.rottweil - .15, TOWN, [[-30, 22, 46], [-2, 6, 0]], [[-26, 20, 42], [-2, 7, 0]]);
// L07: close on the mold and its worker as it climbs (day, then night)
shot(T.L6, TOWN, (t) => { const y = G0 + topF(t); return [V(9, y + 6, 12), V(0, y + .5, 0), 12]; });
shot(T.night - .1, TOWN, (t) => { const y = G0 + topF(t); return [V(-10, y + 5, 11), V(0, y + .8, 0), 12]; }, { sky: 'night' });
// L08: riding up beside the fast-climbing top
shot(T.L7, TOWN, (t) => { const y = G0 + topF(t); return [V(18, y + 1, 26), V(0, y - 3.5, 0), 18]; });
// L09: pull back to the whole tower; the fabric band spirals on
shot(T.L8, TOWN, (t) => { const k = easeIO(lin01(t, T.L8, T.tall)); return [V(lerp(60, 120, k), lerp(70, 62, k), lerp(110, 200, k)), V(0, lerp(70, 54, k), 0), lerp(50, 70, k)]; });
// L10: back inside: all three shafts, outline flash, a cabin crosses into shaft 3
shot(T.L9, CUT, [[0, 17, 58], [0, 16.5, 0]], [[1, 17, 55], [0.5, 16.5, 0]], { tag: 'three' });
shot(T.cab5, CUT, (t) => { const y = XPY(t); return [V(8, y + 3.5, 16), V(5.6, y + 2.2, 0), 12]; }, { tag: 'three' });
// L11: the viewing deck at the top, two visitors behind the glass
shot(T.L10, TOWN, [[7.5, G0 + 96.5, 10], [0, G0 + 95.6, 1]], [[6.5, G0 + 96.3, 9.5], [0, G0 + 95.6, 1.2]]);
shot(T.highest - .1, TOWN, [[24, G0 + 101, 30], [0, G0 + 93, 0]], [[28, G0 + 103, 36], [0, G0 + 92, 0]]);
// L12: back to the first frame: the cabin climbing shaft 1, nothing above it
shot(T.L11, CUT, (t) => { const py = 8 + 1.6 * (t - T.L11), k = smooth(T.L11 + 1.5, T.L11 + 3.5, t); return [V(PX[0] + 4, py + 2.4 + .6 * k, 15), V(PX[0] + 2, py + 2.6 + 1.0 * k, 0), 12]; }, { tag: 'echo' });
function lin01(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

// ------------------------------------------------------------ labels and caption colour
label('MULTI, TK Elevator', T.motor, LE(1));
label('Rottweil, Germany', T.rottweil, LE(5) + .6);
label('Up to 4 m a day', T.four, LE(7));
label('246 m', T.two, LE(8));
label('3 of 12 shafts', T.three, T.cab5);
label('First ride: 2017', T.cab5, LE(9));
label('232 m', T.highest, LE(10));
emph(['rope', 1], 'motor', 'sideways', 'subway', 'poured', 'night', 'highest', ['rope', 3]);
