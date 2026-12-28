// "The Road That Counts Down": the Stelvio Pass road (Italian Alps) climbs its north side in 48 hairpin bends, numbered as a
// countdown (48 at the bottom, 1 just below the top). Built in the 1820s for the Austrian emperor, who ruled Milan and wanted a
// road to Vienna that avoided Switzerland; engineer Carlo Donegani kept the climb steady; more than two thousand men built it and
// cut tunnels through rock. Snow shuts it for months every winter; when it reopens, cars climb the same bends coaches once did.
// Sets: FULL (the finished mountain road: hook, name, countdown, winter, reopening, the closing echo), MAP (a schematic of the
// Alps with Milan, Vienna and a Swiss zone), BUILD (the bare slope where the road is built leg by leg), TUNNEL (a rock face).
// Claim-safe picture choices (writing/02-claim-ledger.md): only 12 legs are drawn (labels carry 48 and 1); legs short, slope
// steep, heights not to scale; cobble under the raised outer end of each bend is illustrative (one source: Pirelli); no numbers
// or text written in the world (overlay labels only); the map is a schematic; Donegani and the emperor are never drawn; three
// generic workers; the coach is a translucent ghost; the car is a plain blocky car; snow blocks drop on "snow" and pop away on
// "reopens" as a picture of shut and reopened, not of how it is cleared.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, lin, easeIO, easeOut, hash2, V, M, WM, TX, solid, basic, lam, B, box,
  inst, group, each, puffs, set, terrain, build, person, walk, shot, label, emph, flash, shake, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const T = {
  folding: at('folding'), times: at('times', 1, true),
  stelvio: at('stelvio'), italian: at('italian'), alps: at('alps'),
  milan: at('milan'), road2: at('road', 2), vienna: at('vienna'),
  cross: at('cross'), without: at('without'), swiss: at('switzerland'), swissE: at('switzerland', 1, true),
  climbing: at('climbing'), mile: at('mile', 1, true),
  kept: at('kept'), donegani: at('donegani'), steady: at('steady'), top1: at('top', 1, true),
  straight: at('straight'), runs: at('ran'), turns: at('back', 2), back: at('back', 2, true),
  each: L(7), stacked: at('stacked'), last: at('last', 1, true),
  men: at('men'), cutting: at('cutting'), tunnels: at('tunnels'), rock: at('rock', 1, true),
  numbered: at('numbered'), count: at('count'),
  fortyeight2: at('forty-eight', 2), one2: at('one', 2), top2: at('top', 2),
  snow: at('snow'), bends1: at('bends', 1, true), pass2: at('pass', 2), months: at('months', 1, true),
  reopens: at('reopens'), cars: at('cars'), climb2: at('climb', 2, true), coaches: at('coaches'),
  countdown: at('countdown'), fortyeight3: at('forty-eight', 3),
};

// ------------------------------------------------------------ the mountain and its road (one function, used by three sets)
const N = 12, HALF = 9;                                   // 12 legs drawn, each from x = -9 to 9 (pads at |x| = 10, 11)
const S = (i, j) => {                                     // terrain column height (integer) at cell (i, j)
  let h = j >= 1 ? 1 : Math.min(28, 2 + Math.floor(-j / 2));
  if (Math.abs(i) > 14) h += Math.round((Math.abs(i) - 14) * .55);
  return Math.min(h, 40);
};
const legDir = (k) => (k % 2 ? -1 : 1);                   // even legs run +x, odd legs -x
const R = (k, x) => { const u = legDir(k) > 0 ? x + HALF : HALF - x; return 2 * k + 2 + Math.floor(u * 3 / 19); };   // road top
// road cells: { x, z, r (road top), k, pad, ord (order along the road) }
const ROAD = [];
for (let k = 0; k < N; k++) {
  for (let s = 0; s <= 2 * HALF; s++) { const x = legDir(k) > 0 ? -HALF + s : HALF - s; for (const z of [-4 * k, -4 * k - 1]) ROAD.push({ x, z, r: R(k, x), k, pad: false, ord: k * 30 + s }); }
  const px = legDir(k) > 0 ? [10, 11] : [-10, -11];
  const zl = k === N - 1 ? 9 : 5;                          // the last pad turns onto the final stretch to the pass
  for (let dz = 0; dz <= zl; dz++) for (const x of px) ROAD.push({ x, z: -4 * k - dz, r: k === N - 1 && dz > 5 ? 28 : 2 * k + 4, k, pad: true, ord: k * 30 + 20 + dz * .5 });
}
const roadAt = new Map(ROAD.map((c) => [c.x * 1000 + c.z, c]));
const PADS = (k) => ROAD.filter((c) => c.pad && c.k === k);
const GRAVEL = solid('#4f4f55'), GRAVEL2 = solid('#58585e');
function mountain(W, { roadT = null } = {}) {
  // terrain: grass low, rock in the middle, snow high; road cells cut down to just under the road
  const hAt = (i, j) => { const c = roadAt.get(i * 1000 + j); const s = S(i, j); return c ? Math.min(s, c.r - 1) : s; };
  const band = (lo, hi) => (i, j) => { const h = hAt(i, j); return h > lo && h <= hi ? h : 0; };
  const box3 = { x0: -44, x1: 44, z0: -72, z1: 8 };
  terrain(W, band(0, 13), { ...box3, top: 'grass', fill: 'dirt' });
  terrain(W, band(13, 20), { ...box3, top: 'stone', fill: 'stone' });
  terrain(W, band(20, 60), { ...box3, top: 'snow', fill: 'stone' });
  // road blocks and the stone under raised bend ends
  const road = [], walls = [];
  for (const c of ROAD) {
    const s = S(c.x, c.z);
    const tt = roadT ? roadT(c) : -1;
    for (let y = s; y < c.r - 1; y++) walls.push({ x: c.x, y, z: c.z, m: 'cobble', t: tt == null ? null : tt - .12 });
    road.push({ x: c.x, y: c.r - 1, z: c.z, m: (c.x + c.z) % 2 ? GRAVEL : GRAVEL2, t: tt });
  }
  return { road, walls };
}
// a list of blocks with fixed times: drop already-placed ones (t < 0) into one static instanced mesh, animate the rest
function place(W, list, opt = {}) {
  const old = list.filter((b) => b.t != null && b.t < 0), now = list.filter((b) => !(b.t != null && b.t < 0));
  const byM = new Map(); for (const b of old) { const k = b.m; if (!byM.has(k)) byM.set(k, []); byM.get(k).push([b.x, b.y + .5, b.z]); }
  for (const [m, l] of byM) inst(W, m, l);
  if (now.length) build(W, now, { order: 'given', dust: 3, ...opt });
}
// backdrop peaks far behind (so wide shots never show the end of the world)
function peaks(W) {
  const l = [];
  for (let a = -9; a <= 9; a++) { const h = 30 + Math.round(hash2(a, 3, 9) * 26), x = a * 16, z = -90 - hash2(a, 5, 2) * 30;
    for (let y = 0; y < h; y += 6) { const w = 14 * (1 - y / (h + 8)); l.push([x, y + 3, z, w * 2, 6, w * 2]); } }
  inst(W, 'stone', l.filter((b) => b[1] < 34)); inst(W, 'snow', l.filter((b) => b[1] >= 34));
}

// ============================================================ SET FULL: the finished road (hook, countdown, winter, echo)
const FULL = set({ sky: 'day', ground: 'grass', fog: [160, 560] });
peaks(FULL);
{
  // hook: legs 0-3 are already built; legs 4-11 drop in during L01 (stone under a bend just before its road)
  const order = (c) => c.ord;
  const late = ROAD.filter((c) => c.k >= 4), o0 = Math.min(...late.map(order)), o1 = Math.max(...late.map(order));
  const { road, walls } = mountain(FULL, { roadT: (c) => (c.k < 4 ? -1 : lerp(.15, T.times - .3, (order(c) - o0) / (o1 - o0))) });
  place(FULL, [...walls, ...road], { h0: 2.2 });
}
// the countdown: a yellow outline around a bend (thin bars), flashing on its word
const OUT = basic(0xffd23a);
function outline(W, k) {
  const ps = PADS(k), xs = ps.map((c) => c.x), zs = ps.map((c) => c.z), y = ps[0].r + .06;
  const x0 = Math.min(...xs) - .5, x1 = Math.max(...xs) + .5, z0 = Math.min(...zs) - .5, z1 = Math.max(...zs) + .5, w = .16;
  const g = group(W);
  B(g, OUT, x0, y, z0, x1, y + w, z0 + w, { cast: false }); B(g, OUT, x0, y, z1 - w, x1, y + w, z1, { cast: false });
  B(g, OUT, x0, y, z0, x0 + w, y + w, z1, { cast: false }); B(g, OUT, x1 - w, y, z0, x1, y + w, z1, { cast: false });
  g.visible = false; return g;
}
const out48 = outline(FULL, 0), out1 = outline(FULL, N - 1);
each((t) => {
  const blink = (a, b) => t >= a && t < b && Math.floor((t - a) * 6) % 2 === 0;
  out48.visible = blink(T.numbered, T.numbered + .9) || blink(T.fortyeight2, T.fortyeight2 + .9);
  out1.visible = blink(T.one2, T.one2 + .9);
});
// winter: snow blocks bury the road top-down on "snow ... bends"; a white layer covers the slope below the snowline;
// on "reopens" the road snow pops away bottom to top and the low snow goes
{
  const rs = [...ROAD].sort((a, b) => b.ord - a.ord);
  const sn = rs.map((c, n) => ({ x: c.x, y: c.r, z: c.z, m: 'snow', t: lerp(T.snow, T.bends1 + .2, n / (rs.length - 1)),
    out: lerp(T.reopens, T.climb2, (rs.length - 1 - n) / (rs.length - 1)) }));
  build(FULL, sn, { order: 'given', dust: 5, dustCol: '#ffffff', h0: 1.6 });
  const cover = [];
  for (let i = -44; i <= 44; i++) for (let j = -72; j <= 8; j++) { if (roadAt.has(i * 1000 + j)) continue; const h = S(i, j); if (h <= 20) cover.push([i, h + .06, j, 1.001, .14, 1.001]); }
  const snowCover = inst(FULL, 'snow', cover, { cast: false });
  each((t) => { snowCover.visible = t >= T.snow + .3 && t < T.reopens + .4; });
}
// the car and the ghost coach on the first two legs (L14-L15)
const roadPath = [];
for (let k = 0; k < 3; k++) {
  const zc = -4 * k - .5;
  for (let s = 0; s <= 2 * HALF; s++) { const x = legDir(k) > 0 ? -HALF + s : HALF - s; roadPath.push(V(x, R(k, x), zc)); }
  const px = legDir(k) > 0 ? 10.5 : -10.5;
  roadPath.push(V(px, 2 * k + 4, zc), V(px, 2 * k + 4, zc - 2), V(px, 2 * k + 4, zc - 4));
}
const cum = [0]; for (let i = 1; i < roadPath.length; i++) cum.push(cum[i - 1] + Math.hypot(roadPath[i].x - roadPath[i - 1].x, roadPath[i].z - roadPath[i - 1].z));
function onRoad(s) {   // position and heading at distance s (y eased between steps)
  s = clamp(s, 0, cum[cum.length - 1]); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
  const a = roadPath[i - 1], b = roadPath[i], k = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, smooth(.3, .7, k)), z: lerp(a.z, b.z, k), h: Math.atan2(b.x - a.x, b.z - a.z) };
}
const car = group(FULL);
{ const c = group(car, 0, 0, 0); B(c, solid('#c23b2e'), -.55, .25, -1, .55, .85, 1); B(c, solid('#d9493a'), -.5, .85, -.55, .5, 1.3, .5);
  B(c, solid('#9fd0e8'), -.51, .9, .2, .51, 1.25, .51, { cast: false }); for (const [x, z] of [[-.58, -.6], [.58, -.6], [-.58, .6], [.58, .6]]) B(c, solid('#222222'), x - .1, .05, z - .25, x + .1, .5, z + .25); }
const GH = new THREE.MeshLambertMaterial({ color: 0xe8e2d4, transparent: true, opacity: .42, depthWrite: false });
const coach = group(FULL);
{ B(coach, GH, -.6, .5, -1.2, .6, 1.8, .6); B(coach, GH, -.7, 1.8, -1.3, .7, 1.95, .7);
  for (const [x, z] of [[-.68, -.9], [.68, -.9], [-.68, .3], [.68, .3]]) B(coach, GH, x - .06, .05, z - .4, x + .06, .85, z + .4);
  for (const x of [-.35, .35]) { B(coach, GH, x - .2, .7, 1.1, x + .2, 1.35, 2.3); B(coach, GH, x - .14, 1.1, 2.2, x + .14, 1.7, 2.6); for (const dz of [1.25, 2.15]) B(coach, GH, x - .08, 0, dz - .07, x + .08, .7, dz + .07); } }
each((t) => {
  car.visible = t >= T.cars - .4; coach.visible = t >= T.reopens + .6 && t < T.countdown;
  const sc = t < T.cars ? 0 : (t - T.cars) * 3.1, p = onRoad(sc);
  car.position.set(p.x, p.y, p.z); car.rotation.y = p.h;
  const q = onRoad(sc + 7 + (t - T.reopens) * .4); coach.position.set(q.x, q.y, q.z); coach.rotation.y = q.h;
});

// ============================================================ SET MAP: a schematic of the Alps (Milan, Vienna, a Swiss zone)
const MAP = set({ sky: 'day', ground: 'grass', fog: [160, 520] });
{
  terrain(MAP, (i, j) => { const r = Math.abs(j + .3 * Math.sin(i * .4)) ; if (r > 5) return 0; return Math.max(1, Math.round(4 - r * .7 + hash2(i, j, 4) * 2)); }, { x0: -44, x1: 44, z0: -8, z1: 8, top: 'stone', fill: 'stone' });
  const caps = []; for (let i = -44; i <= 44; i++) for (let j = -2; j <= 2; j++) if (hash2(i, j, 8) > .45) caps.push([i, 5.5 + Math.round(hash2(i, j, 4)), j]);
  inst(MAP, 'snow', caps.filter((c) => Math.abs(c[2] + .3 * Math.sin(c[0] * .4)) < 2.2));
}
const SWISS = new THREE.MeshLambertMaterial({ color: 0x9aa9c2, transparent: true, opacity: .5, depthWrite: false });
const swiss = B(MAP, SWISS, -30, 0, -24, -1, 7.5, 10, { cast: false, receive: false });
const SWISSE = basic(0x5d6f8f);
const swissEdge = group(MAP);
for (const [a, b, c, d] of [[-30, -24, -1, -23.8], [-30, 9.8, -1, 10], [-30, -24, -29.8, 10], [-1.2, -24, -1, 10]]) B(swissEdge, SWISSE, a, 7.5, b, c, 7.7, d, { cast: false });
const town = (cx, cz, t0, t1) => {
  const l = [];
  for (const [dx, dz, h] of [[0, 0, 3], [3, -1, 2], [-3, 1, 2], [1, 3, 2], [-2, -3, 2], [4, 2, 1]]) {
    for (let y = 0; y < h; y++) l.push({ x: cx + dx * 1.7, y: y * 1.7, z: cz + dz * 1.7, s: 1.7, m: y === h - 1 ? 'roof' : 'brick' });
  }
  build(MAP, l, { t0, t1 });
};
town(-4, 24, L(2) + .1, T.milan + .5);
town(10, -30, T.vienna - .1, T.vienna + .7);
{ // the route: yellow blocks from Milan, east of the Swiss zone, over the ridge, to Vienna
  const P = [[-3, 20], [2, 14], [4, 6], [5, 0], [6, -6], [8, -14], [10, -21], [10, -26]];
  const l = []; let n = 0;
  for (let i = 1; i < P.length; i++) { const [x0, z0] = P[i - 1], [x1, z1] = P[i], m = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.1);
    for (let s = 0; s < m; s++) { const x = lerp(x0, x1, s / m), z = lerp(z0, z1, s / m); const ridge = Math.abs(z + .3 * Math.sin(x * .4)) <= 5 ? 5 : 0; l.push({ x, y: ridge ? 6 : 0, z, m: 'gold', s: 1.2, n: n++ }); } }
  l.forEach((b) => { b.t = lerp(T.cross, T.swissE, b.n / (l.length - 1)); });
  build(MAP, l, { order: 'given', dust: 3, h0: 1.4 });
}
each((t) => { const on = t >= T.swiss && t < LE(3) + .2; SWISS.opacity = on ? .5 + .2 * Math.sin((t - T.swiss) * 9) : .32; swissEdge.visible = on; });

// ============================================================ SET BUILD: the bare slope, the road built leg by leg (L05-L08)
const BUILD = set({ sky: 'day', ground: 'grass', fog: [160, 560] });
peaks(BUILD);
{
  const span = (c, a, b, lo, hi) => lerp(a, b, (c.ord - lo) / Math.max(1e-6, hi - lo));
  const leg0 = ROAD.filter((c) => c.k === 0 && !c.pad), pad0 = PADS(0);
  const rest = ROAD.filter((c) => c.k >= 1 && c.k <= 7), r0 = Math.min(...rest.map((c) => c.ord)), r1 = Math.max(...rest.map((c) => c.ord));
  const roadT = (c) => {
    if (c.k === 0 && !c.pad) return span(c, T.kept, T.top1 - .1, 0, 18);
    if (c.k === 0) return span(c, T.turns - .1, T.back, Math.min(...pad0.map((p) => p.ord)), Math.max(...pad0.map((p) => p.ord)));
    if (c.k <= 7) return span(c, T.each, T.last + .2, r0, r1);
    return null;                                          // legs 8-11 are never shown being built here
  };
  const { road, walls } = mountain(BUILD, { roadT });
  place(BUILD, [...walls, ...road].filter((b) => b.t != null), { h0: 2.2 });
}
// "climbing more than a mile": a yellow column from the valley floor to the height of the pass
const COL = basic(0xffd23a);
const column = B(BUILD, COL, 15.5, 1, 4.5, 16.5, 2, 5.5, { cast: false });
each((t) => { const k = easeOut(lin(T.climbing, T.mile, t)); column.visible = t >= T.climbing - .05 && t < L(5); column.scale.y = Math.max(.01, 27 * k); column.position.y = 1 + 27 * k / 2; });
// "instead of charging straight up": a grey ghost line straight up the slope
const GHOST = new THREE.MeshLambertMaterial({ color: 0xd8dde4, transparent: true, opacity: .55, depthWrite: false });
const ghostL = []; for (let j = 0; j >= -50; j--) ghostL.push([0, S(0, j) + .5, j, 1.6, 1, 1.02]);
const ghost = inst(BUILD, GHOST, ghostL, { cast: false });
each((t) => { ghost.visible = t >= T.straight && t < T.runs + .1; GHOST.opacity = .55 * (1 - smooth(T.runs - .35, T.runs + .1, t)); });

// ============================================================ SET TUNNEL: a rock face, three workers, a tunnel opening
const TUN = set({ sky: 'day', ground: 'stone', fog: [120, 420] });
{
  const face = [];
  for (let x = -9; x <= 9; x++) for (let y = 0; y < 12; y++) for (let z = -3; z <= -1; z++) {
    const hole = Math.abs(x) <= 1 && y <= 2;                          // the 3 x 3 tunnel mouth
    const k = hole ? (2 - y) * 3 + (x + 1) + (z + 3) * 9 : 0;
    face.push({ x, y, z, m: (x + y * 3 + z) % 5 === 0 ? 'cobble' : 'stone', t: -1, out: hole ? lerp(T.tunnels - .2, T.rock + .3, ((-1 - z) * 9 + k % 9) / 26) : undefined });
  }
  build(TUN, face, { order: 'given', dust: 0 });
  terrain(TUN, (i, j) => (j < -3 ? Math.min(16, 12 + Math.floor((-3 - j) * .7)) : 0), { x0: -16, x1: 16, z0: -14, z1: 0, top: 'snow', fill: 'stone' });
  const flank = []; for (let x of [-16, -15, -14, -13, -12, -11, -10, 10, 11, 12, 13, 14, 15, 16]) for (let y = 0; y < 12 - Math.abs(x) * .4; y++) for (let z = -3; z <= -1; z++) flank.push([x, y + .5, z]);
  inst(TUN, 'stone', flank);
  const dust = []; for (let n = 0; n < 9; n++) { const tt = lerp(T.tunnels - .2, T.rock + .3, n / 8); dust.push({ t: tt, x: (n % 3) - 1, y: 1 + Math.floor(n / 3) % 3, z: -.5, n: 14, r: .7, s: .22, col: '#bdbab3' }); }
  puffs(TUN, dust, 140);
  // the gravel road leading in
  inst(TUN, GRAVEL, Array.from({ length: 30 }, (_, n) => [(n % 3) - 1, .05, Math.floor(n / 3) - .5 + .5, 1, .1, 1]));
}
const crew = [
  person({ shirt: '#c9b48a', pants: '#4a4a5a', hat: null, hair: '#3a2a1c' }),
  person({ shirt: '#a8b4c4', pants: '#5b4a3a', hat: null, hair: '#6a4a2a', skin: 'tan' }),
  person({ shirt: '#d8d0bc', pants: '#3d4f6a', hat: null, hair: '#222222' }),
];
const PICK = solid('#6f5333'), HEAD = solid('#5a5f66');
crew.forEach((p, n) => {
  const x = [-2.6, 2.6, 0][n], z = [.4, .4, 1.6][n];
  p.position.set(x, 0, z); p.rotation.y = Math.PI + [.35, -.35, 0][n]; TUN.add(p);
  const arm = p.userData.armR; B(arm, PICK, -.05, -1.6, -.05, .05, -.7, .05); B(arm, HEAD, -.06, -1.68, -.45, .06, -1.56, .45);
});
each((t) => crew.forEach((p, n) => { const ph = t * 5.2 + n * 2.1, sw = t >= L(8) - .3 && t < T.rock + .6 ? Math.max(0, Math.sin(ph)) : 0;
  p.userData.armR.rotation.x = -2.4 * sw - .2; p.userData.armL.rotation.x = -1.2 * sw - .1; p.rotation.x = 0; }));

// ============================================================ SHOTS (cut on the key nouns)
const F = (x, y, z) => [x, y, z];
// L01: the hook - looking down on the middle of the slope, legs dropping in; then higher as they stack
shot(0, FULL, [F(5, 54, 46), F(1, 11, -15)], [F(4, 58, 41), F(1, 14, -20)], { ease: 'linear' });
shot(T.folding, FULL, [F(-10, 58, 18), F(0, 18, -28)], [F(-9, 61, 14), F(0, 20, -32)], { ease: 'linear' });
// L02: the name, wide from high; then the high pass
shot(L(1), FULL, [F(16, 66, 56), F(0, 12, -24)], [F(13, 67, 50), F(0, 13, -25)], { ease: 'out' });
shot(T.italian, FULL, [F(-30, 46, -22), F(-8, 26, -50)], [F(-28, 48, -26), F(-8, 26, -51)], { ease: 'linear' });
// L03-L04: the map (south at the bottom of the frame: Milan low, Vienna high, the Swiss zone on the left)
shot(L(2), MAP, [F(-2, 30, 50), F(-3, 0, 22)], [F(-1, 31, 47), F(-2, 0, 20)], { ease: 'linear' });
shot(T.milan + .6, MAP, [F(2, 96, 52), F(2, 0, -4)], [F(3, 97, 48), F(3, 0, -6)], { ease: 'linear' });
shot(T.vienna - .5, MAP, [F(10, 34, -2), F(10, 0, -28)], [F(10, 35, -4), F(10, 0, -29)], { ease: 'linear' });
shot(L(3), MAP, [F(-4, 96, 52), F(-2, 0, -4)], [F(-4, 98, 48), F(-2, 0, -5)], { ease: 'linear' });
shot(T.without, MAP, [F(-6, 60, 40), F(-2, 0, 6)], [F(-4, 60, 36), F(0, 0, 4)], { ease: 'linear' });
// L05: the bare slope and the column (two angles)
shot(L(4), BUILD, [F(-4, 50, 52), F(0, 12, -20)], [F(-3, 52, 48), F(0, 12, -21)], { ease: 'linear' });
shot(T.climbing, BUILD, [F(52, 26, 46), F(8, 15, -18)], [F(50, 28, 43), F(8, 15, -18)], { ease: 'linear' });
// L06: the first leg; low along it on "steady"
shot(L(5), BUILD, [F(-2, 22, 30), F(0, 3, -2)], [F(1, 22, 28), F(1, 3, -2)], { ease: 'linear' });
shot(T.steady, BUILD, [F(-20, 5, 4), F(4, 3.2, -1)], [F(-19, 5.4, 3), F(6, 3.4, -1)], { ease: 'linear' });
// L07: the ghost straight up, then the road across and back
shot(L(6), BUILD, [F(6, 22, 58), F(0, 14, -22)], [F(6, 23, 54), F(0, 14, -22)], { ease: 'linear' });
shot(T.runs, BUILD, [F(22, 12, 16), F(7, 4, -3)], [F(23, 13, 14), F(8, 4, -4)], { ease: 'linear' });
// L08: the legs stack, the camera climbs with them
shot(L(7), BUILD, [F(14, 30, 26), F(1, 8, -8)], [F(12, 40, 18), F(1, 14, -18)], { ease: 'linear' });
shot(T.stacked, BUILD, [F(-12, 48, 14), F(0, 15, -24)], [F(-11, 51, 10), F(0, 17, -27)], { ease: 'linear' });
// L09: the tunnel crew (a separate rock face)
shot(L(8), TUN, [F(7, 4.2, 13), F(0, 2.6, -1)], [F(5, 4, 11), F(0, 2.4, -1)], { ease: 'linear' });
shot(T.tunnels, TUN, [F(-5, 3.8, 8.5), F(.4, 1.6, -1.5)], [F(-4.4, 3.6, 7.6), F(.4, 1.5, -1.8)], { ease: 'linear' });
// L10-L12: the countdown - bend 48 at the bottom, then up to bend 1
shot(L(9), FULL, [F(26, 10, 18), F(9, 3.5, -2)], [F(22, 13, 16), F(7, 5, -4)], { ease: 'linear' });
shot(L(10), FULL, [F(-6, 12, 22), F(6, 3, -2)], [F(-5, 12, 21), F(6, 3, -2)], { ease: 'linear' });
shot(L(11), FULL, [F(-26, 34, -24), F(-10.5, 26.5, -46)], [F(-25, 34.5, -26), F(-10.5, 26.5, -46.5)], { ease: 'linear' });
// L13: winter (grey light), the snow buries the bends; wide on "pass"
shot(L(12), FULL, [F(10, 36, 30), F(0, 12, -16)], [F(9, 38, 27), F(0, 12, -17)], { ease: 'linear', sky: 'grey' });
shot(T.pass2, FULL, [F(16, 66, 56), F(0, 12, -24)], [F(14, 67, 52), F(0, 13, -25)], { ease: 'linear', sky: 'grey' });
// L14: reopening (snow pops away bottom to top), the car and the ghost coach
shot(L(13), FULL, [F(20, 10, 20), F(1, 4, -3)], [F(19, 11, 18), F(1, 5, -4)], { ease: 'linear' });
shot(T.climb2 - .3, FULL, [F(-18, 16, 18), F(0, 6, -6)], [F(-17, 17, 16), F(0, 7, -7)], { ease: 'linear' });
shot(T.coaches, FULL, [F(24, 18, 14), F(6, 4, -3)], [F(23, 19, 12), F(5, 5, -4)], { ease: 'linear' });
// L15: the echo of the first frame - the finished road, rising from bend 48 to the top
shot(L(14), FULL, [F(5, 54, 46), F(1, 11, -15)], [F(3, 68, 30), F(0, 20, -32)], { ease: 'inout' });

// ------------------------------------------------------------ labels (one at a time) and caption emphasis
label('Stelvio Pass, Italy', T.stelvio, T.italian - .05);
label('Over 2,750 m', T.alps, L(2) - .1);
label('Milan', T.milan, T.road2 - .05);
label('Vienna', T.vienna, L(3) - .05);
label('Switzerland', T.swiss, LE(3) + .3);
label('Carlo Donegani', T.donegani, T.top1);
label('Bend 48', T.fortyeight2, L(11) - .05);
label('Bend 1', T.one2, L(12) - .1);
label('48 to 1', T.fortyeight3, DUR);
emph(['forty-eight', 1], 'switzerland', 'mile', ['hairpin', 1], 'down', 'months', ['one', 3]);
