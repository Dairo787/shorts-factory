// "The Hill That Sorts Trains": Union Pacific's Bailey Yard (North Platte, Nebraska), the largest rail freight yard in the world.
// A locomotive slowly pushes a mixed train up a man-made hill (the hump); near the top a worker pulls the pin and one car rolls
// free; gravity takes it down; switches steer it onto one of dozens of bowl tracks, where new trains gather; cars roll off one after
// another, day and night. The turn: a car that hits its train too fast can damage its load, so retarders beside the rails squeeze its wheels from
// both sides, and a computer sets the squeeze from the car's weight, distance left and wind; the target is 4 mph or less; the
// largest rail freight yard in the world sorts its trains with a hill.
// One set (YD): the hump (crest x -3, 4 blocks high, compressed), a retarder at the foot (x 13-18.5), one switch at x 22, 8 bowl
// tracks (a symbol for dozens) fanning to z +-9.1, a receiving track at z 14, the tower by the crest.
// Claim-safe picture choices (writing/02-claim-ledger.md): one hump only (since 2020 one hump sorts); blank generic cars (box,
// hopper with coal, tank), no logos, no lettering, no company colours; two people (pin puller, tower operator); no crash: the fast
// car is braked on screen; the retarder squeeze, the yellow distance line and the wind cubes are drawn as symbols.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, solid, basic, B, box, inst, group,
  path, pathAt, each, puffs, set, trees, build, person, walk, shot, label, emph, flash, shake, PI, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const lin2 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const m4 = new THREE.Matrix4(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(0, 0, 0, 'YZX');
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
// many rotated boxes in one draw call: [x, y, z, sx, sy, sz, yaw, pitch]
function instR(parent, mat, list, { cast = true, receive = true } = {}) {
  const im = new THREE.InstancedMesh(boxGeo, typeof mat === 'string' ? M[mat] : mat, Math.max(1, list.length));
  list.forEach((b, i) => { q4.setFromEuler(e4.set(0, b[6] || 0, b[7] || 0, 'YZX')); im.setMatrixAt(i, m4.compose(v4.set(b[0], b[1], b[2]), q4, s4.set(b[3], b[4], b[5]))); });
  im.castShadow = cast; im.receiveShadow = receive; im.frustumCulled = false; parent.add(im); return im;
}

// ------------------------------------------------------------ timing (word anchors)
const T = {   // line keys keep the round-1 numbering of the beats (L9 = the "But" line, index 8; L14 = the last line, index 13)
  hill: at('hill'), L1: L(1), places: at('places'), L2: L(2), hump: at('hump'), L3: L(3), pin: at('pin'), free: at('away'),
  L4: L(4), L5: L(5), track: at('track'), L6: L(6), dozens: at('dozens'), L7: L(7), four: at('roll'), night: at('night'),
  largest: at('largest'), world: at('world'), sorts: at('sorts'), L9: L(8), fast: at('fast'), carries: at('carries'), L10: L(9), retarders: at('retarders'),
  squeeze: at('squeeze'), sides: at('sides'), L11: L(10), computer: at('computer'), L12: L(11), weight: at('weight'),
  distance: at('distance'), wind: at('wind'), L13: L(12), less: at('less'), L14: L(13), hill5: at('hill', 5),
};

// ============================================================ YD: the yard
const S = set({ sky: 'day', ground: 'grass', fog: [180, 650] });
const CREST = -3, SP = 5.3, NT = 8, ZK = (k) => (k - 3.5) * 2.6, XEND = 104;
const yH = (x) => x < -34 ? 0 : x < -8 ? 4 * smooth(-34, -8, x) : x <= CREST ? 4 : x < 16 ? 4 * (1 - smooth(CREST, 16, x)) : 0;
const humpPts = []; for (let x = -100; x <= 18.01; x += .5) humpPts.push(V(x, yH(x), 0));
const PATHS = []; for (let k = 0; k < NT; k++) PATHS.push(path([...humpPts, V(22, 0, 0), V(40, 0, ZK(k)), V(XEND + 8, 0, ZK(k))]));
const sOfX = (pl, X) => { const P = pl.P; for (let i = 1; i < P.length; i++) if (P[i].x >= X) { const k = (X - P[i - 1].x) / (P[i].x - P[i - 1].x); return lerp(pl.cum[i - 1], pl.cum[i], k); } return pl.L; };
const sC = sOfX(PATHS[0], CREST), sR0 = sOfX(PATHS[0], 13), sR1 = sOfX(PATHS[0], 18.5), sSW = sOfX(PATHS[0], 22);

// --- rails, sleepers and ballast along a path from s0 to s1
const RAILM = solid('#6d6f73'), TIEM = solid('#5a4330'), BALM = WM.gravel;
const rails = [], ties = [], ballast = [];
const pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3();
function frame(pl, s) {
  pathAt(pl, s, pc); pathAt(pl, s - .6, pa); pathAt(pl, s + .6, pb);
  const dx = pb.x - pa.x, dy = pb.y - pa.y, dz = pb.z - pa.z, h = Math.hypot(dx, dz) || 1;
  return { x: pc.x, y: pc.y, z: pc.z, yaw: Math.atan2(-dz, dx), pitch: Math.atan2(dy, h), nx: -dz / h, nz: dx / h };
}
function lay(pl, s0, s1, out = { rails, ties, ballast }) {
  for (let s = s0; s <= s1; s += .22) { const f = frame(pl, s); for (const o of [-.72, .72]) out.rails.push([f.x + f.nx * o, f.y + .3, f.z + f.nz * o, .2, .14, .14, f.yaw, f.pitch]); }
  for (let s = s0; s <= s1; s += .75) { const f = frame(pl, s); out.ties.push([f.x, f.y + .17, f.z, .36, .12, 2.3, f.yaw, f.pitch]); }
  for (let s = s0; s <= s1; s += .9) { const f = frame(pl, s); out.ballast.push([f.x, f.y - .02, f.z, 1.0, .3, 3.0, f.yaw, f.pitch]); }
}
lay(PATHS[0], 0, sSW + .5);
for (let k = 0; k < NT; k++) lay(PATHS[k], sSW, PATHS[k].L - 7.5);
// receiving track (L02) at z 14, straight
const RZ = 14, RX0 = -96, RX1 = -20;
const recv = path([V(RX0, 0, RZ), V(RX1, 0, RZ)]); lay(recv, 0, recv.L);
instR(S, RAILM, rails); instR(S, TIEM, ties); instR(S, BALM, ballast, { cast: false });
// bumpers at the ends of the bowl tracks
for (let k = 0; k < NT; k++) B(S, solid('#8a2f2a'), XEND + .3, 0, ZK(k) - .9, XEND + 1.1, 1.2, ZK(k) + .9);
// the hump body: gravel columns under the track, a grass skin on the slopes
for (let x = -34; x <= 16; x++) { const y = yH(x); if (y < .2) continue; B(S, WM.gravel, x - .5, -.2, -3.4, x + .5, y - .1, 3.4); B(S, WM.grass, x - .5, -.2, -4.6, x + .5, Math.max(.2, y - .9), 4.6); }

// --- the switch at x 22: the point blade turns toward the track of the car that is coming
const blade = group(S, 22, .3, 0);
B(blade, solid('#9aa0a6'), 0, -.06, -.8, 4.2, .1, -.62); B(blade, solid('#9aa0a6'), 0, -.06, .62, 4.2, .1, .8);
const swBox = group(S, 21, 0, -2.4); B(swBox, M.dark, -.5, 0, -.4, .5, .9, .4); const lever = group(swBox, 0, .9, 0); B(lever, solid('#e8c23a'), -.08, 0, -.08, .08, 1.0, .08);
const swGlow = inst(S, basic(0xffd23a), [[24, .5, -.72, 4.4, .1, .22], [24, .5, .72, 4.4, .1, .22], [21, 1.4, -2.4, .3, 1.2, .3]], { cast: false, receive: false }); swGlow.visible = false;

// --- the retarder (x 13 to 18.5 on the lead): beams on both sides of each rail that close on the wheels
const RX = [13, 18.5], beams = [];
for (const r of [-.72, .72]) for (const side of [-1, 1]) { const g = group(S); B(g, solid('#3e4a57'), RX[0], 0, -.08, RX[1], .5, .08); B(g, solid('#c9a227'), RX[0] - .1, .1, -.1, RX[0] + .2, .5, .1); g.userData = { r, side }; beams.push(g); }
const retGlow = inst(S, basic(0xffd23a), [[(RX[0] + RX[1]) / 2, .7, 0, RX[1] - RX[0] + .6, .12, 2.4]], { cast: false, receive: false }); retGlow.visible = false;

// --- the tower by the crest (three storeys, lit cab, one operator at a glowing desk; nothing written)
const TW = { x: -5, z: -8.5 };
B(S, WM.concrete, TW.x - 1.8, 0, TW.z - 1.8, TW.x + 1.8, 6, TW.z + 1.8);
B(S, solid('#d8d2c4'), TW.x - 2, 6, TW.z - 2, TW.x + 2, 6.2, TW.z + 2);
for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(S, solid('#d8d2c4'), TW.x + sx * 1.9 - .1, 6.2, TW.z + sz * 1.9 - .1, TW.x + sx * 1.9 + .1, 8.4, TW.z + sz * 1.9 + .1);
B(S, solid('#d8d2c4'), TW.x - 2, 6.2, TW.z - 2, TW.x + 2, 8.4, TW.z - 1.8);
B(S, M.glass, TW.x - 1.9, 6.2, TW.z + 1.85, TW.x + 1.9, 8.4, TW.z + 1.95, { cast: false });
for (const sx of [-1, 1]) B(S, M.glass, TW.x + sx * 1.9 - .05, 6.2, TW.z - 1.8, TW.x + sx * 1.9 + .05, 8.4, TW.z + 1.9, { cast: false });
B(S, solid('#5b4636'), TW.x - 2.2, 8.4, TW.z - 2.2, TW.x + 2.2, 8.8, TW.z + 2.2);
B(S, M.dark, TW.x - 1.2, 6.2, TW.z + .6, TW.x + 1.2, 7.1, TW.z + 1.3);
const glowDesk = []; for (let k = 0; k < 6; k++) glowDesk.push([TW.x - .9 + k * .36, 7.18, TW.z + .95, .26, .1, .4]);
inst(S, M.glow, glowDesk, { cast: false });
const oper = person({ shirt: '#3d6fb0', pants: '#2f3440', hat: null, hair: '#3a2a1c', skin: 'tan' }); oper.position.set(TW.x, 6.2, TW.z - .3); S.add(oper);
// tower stairs on the side
for (let k = 0; k < 12; k++) B(S, solid('#9a9a9a'), TW.x + 1.8, k * .5, TW.z - 1.6 + k * .27, TW.x + 2.6, k * .5 + .12, TW.z - 1.3 + k * .27);

// --- trees, a few low buildings far off, flat country
const tl = []; for (let k = 0; k < 46; k++) { const x = Math.round(-120 + hash2(k, 1, 4) * 260), z = Math.round((k % 2 ? 1 : -1) * (40 + hash2(k, 2, 4) * 70)); tl.push([x, z, 0, 4 + (k % 3), k % 4 ? 'oak' : 'pine']); }
trees(S, tl);
for (let k = 0; k < 6; k++) { const x = -60 + k * 34, z = -36 - hash2(k, 3, 5) * 10; B(S, k % 2 ? M.brick : WM.concrete, x - 5, 0, z - 3, x + 5, 4 + (k % 3), z + 3); B(S, solid('#5b4636'), x - 5.3, 4 + (k % 3), z - 3.3, x + 5.3, 4.4 + (k % 3), z + 3.3); }

// ============================================================ the cars
const COAL = solid('#26272b'), DARK = M.dark;
function makeCar(kind, col) {
  const g = group(S), c = solid(col);
  for (const x of [-2.05, -1.15, 1.15, 2.05]) for (const z of [-.72, .72]) B(g, DARK, x - .3, 0, z - .14, x + .3, .6, z + .14);
  B(g, DARK, -2.4, .42, -.9, 2.4, .7, .9);
  for (const x of [-2.75, 2.45]) B(g, DARK, x, .8, -.18, x + .3, 1.15, .18);
  if (kind === 'box') { B(g, c, -2.5, .7, -1.1, 2.5, 3.2, 1.1); B(g, solid(col === '#e8e4d8' ? '#b9b4a6' : '#2a2a2a'), -.7, .9, -1.14, .7, 2.9, 1.14, { cast: false }); B(g, c, -2.55, 3.2, -1.15, 2.55, 3.35, 1.15); }
  else if (kind === 'hopper') { B(g, c, -2.5, .7, -1.1, 2.5, 2.7, -.95); B(g, c, -2.5, .7, .95, 2.5, 2.7, 1.1); B(g, c, -2.5, .7, -1.1, -2.35, 2.7, 1.1); B(g, c, 2.35, .7, -1.1, 2.5, 2.7, 1.1); B(g, c, -2.4, .7, -1, 2.4, 1.2, 1); for (let x = -2; x <= 2.01; x += .8) for (const z of [-.5, .3]) B(g, COAL, x - .4, 2.1 + hash2(x * 5, z * 3, 7) * .35, z - .35, x + .4, 2.65 + hash2(x * 5, z * 3, 7) * .35, z + .35, { cast: false }); }
  else { B(g, c, -2.3, 1.2, -.85, 2.3, 2.9, .85); B(g, c, -2.3, 1.45, -1.05, 2.3, 2.65, 1.05); B(g, c, -2.45, 1.4, -.8, 2.45, 2.7, .8); B(g, c, -.3, 2.9, -.3, .3, 3.2, .3); B(g, DARK, -2.4, .7, -.3, 2.4, 1.2, .3); }
  return g;
}
const KINDS = [['box', '#b23a32'], ['box', '#2f62a8'], ['hopper', '#6b4a33'], ['tank', '#d9d6cf'], ['box', '#3f8a52'], ['box', '#d9772c'], ['hopper', '#7a7d82'], ['box', '#8a3f2a'],
  ['tank', '#2f3238'], ['box', '#e8e4d8'], ['hopper', '#4f6b3a'], ['box', '#6a4fa0']];
const place = (g, pl, s, lift = 0) => { const f = frame(pl, s); g.position.set(f.x, f.y + .36 + lift, f.z); g.rotation.set(0, f.yaw, f.pitch, 'YZX'); };

// standing cars already in the bowl
const STAND = [3, 4, 2, 6, 3, 5, 2, 4], fill = [...STAND], xAt = (n) => XEND - 3.2 - SP * n;
for (let k = 0; k < NT; k++) for (let n = 0; n < STAND[k]; n++) { const [kind, col] = KINDS[(k * 5 + n * 3) % KINDS.length]; place(makeCar(kind, col), PATHS[k], sOfX(PATHS[k], xAt(n))); }

// the train on the hump: A rolls at frame 0, B on "free", C-F on "four a minute", G is the fast car (L10-L14), H the echo (L15)
const TRAIN = [
  { kind: 'box', col: '#b23a32', k: 6, tr: -.45 },
  { kind: 'box', col: '#2f62a8', k: 2, tr: T.free + .05 },
  { kind: 'hopper', col: '#6b4a33', k: 5, tr: T.four - .1 },
  { kind: 'tank', col: '#d9d6cf', k: 1, tr: T.four + .9 },
  { kind: 'box', col: '#3f8a52', k: 7, tr: T.four + 1.9 },
  { kind: 'box', col: '#d9772c', k: 0, tr: T.night + .1 },
  { kind: 'hopper', col: '#7a7d82', k: 3, tr: T.fast - 2.2, G: true },
  { kind: 'box', col: '#8a3f2a', k: 4, tr: L(13) + .35 },
];
TRAIN.forEach((c, i) => {
  c.i = i; c.g = makeCar(c.kind, c.col); c.pl = PATHS[c.k];
  c.sE = sOfX(c.pl, xAt(fill[c.k]) ); fill[c.k]++;
  if (c.G) { c.t1 = T.retarders - .1; c.t2 = LE(9) + .15; c.t3 = T.less; }
  else { c.t1 = c.tr + 1.5; c.t2 = c.t1 + .8; c.t3 = c.t2 + 2 * (c.sE - sR1) / 7; }
});
// the locomotive pushing at the back (blocky, dark blue-grey, no markings)
const loco = group(S);
{
  const BODY = solid('#3b4a5c'), TRIM = solid('#c9c4b6');
  for (const x of [-2.6, -1.7, 1.7, 2.6]) for (const z of [-.72, .72]) B(loco, DARK, x - .3, 0, z - .14, x + .3, .6, z + .14);
  B(loco, DARK, -3.2, .42, -1, 3.2, .75, 1); B(loco, BODY, -3.1, .75, -.95, 1.6, 2.6, .95); B(loco, BODY, 1.6, .75, -1.1, 3.1, 3.2, 1.1);
  B(loco, solid('#a9c8dd'), 2.6, 2.5, -1.12, 3.0, 3.0, 1.12, { cast: false }); B(loco, solid('#a9c8dd'), 3.12, 2.5, -.8, 3.14, 3.0, .8, { cast: false });
  B(loco, TRIM, -3.15, 1.3, -.97, 1.6, 1.45, .97); B(loco, DARK, -1.2, 2.6, -.3, -.4, 2.95, .3);
}
puffs(S, Array.from({ length: 30 }, (_, k) => ({ t: .3 + k * 1.1, x: 0, y: 0, z: 0, n: 5, r: .25, s: .25, col: '#8e8e8e', g: -1.2, loco: true })), 0);
// release schedule -> how far the waiting train has crept (index of the car at the crest)
const REL = TRAIN.map((c) => [c.tr, c.i]);
const fIdx = (t) => { if (t <= REL[0][0]) return REL[0][1] - (REL[0][0] - t) * .25; for (let j = 1; j < REL.length; j++) if (t < REL[j][0]) return lerp(REL[j - 1][1], REL[j][1], (t - REL[j - 1][0]) / (REL[j][0] - REL[j - 1][0])); return REL[REL.length - 1][1]; };
function carS(c, t) {
  if (t < c.tr) return sC - (c.i - fIdx(t)) * SP;
  if (t < c.t1) { const u = (t - c.tr) / (c.t1 - c.tr); return lerp(sC, sR0, u * u); }
  if (t < c.t2) return lerp(sR0, sR1, (t - c.t1) / (c.t2 - c.t1));
  if (t < c.t3) { const u = (t - c.t2) / (c.t3 - c.t2); return lerp(sR1, c.sE, 1 - (1 - u) * (1 - u)); }
  return c.sE;
}
const G = TRAIN[6], H = TRAIN[7], Bc = TRAIN[1];
// the pin lever on each car's rear (red), lifted when it is cut
for (const c of TRAIN) { const lv = group(c.g, -2.62, 1.5, 1.12); B(lv, solid('#c8322a'), -.06, 0, -.06, .06, .9, .06); c.lv = lv; }
// coupling bumps (small dust) where cars meet their trains
puffs(S, TRAIN.map((c) => { const f = frame(c.pl, c.sE + 2.6); return { t: c.t3, x: f.x, y: .9, z: f.z, n: 6, r: .35, s: .14, col: '#cfc8b8' }; }), 60);

// --- L02: the incoming mixed train builds on the receiving track, block by block (colours mixed)
{
  const list = [], cols = ['#b23a32', '#2f62a8', '#d9d6cf', '#3f8a52', '#d9772c', '#6b4a33'];
  cols.forEach((col, n) => {
    const x0 = -40 - n * 6;
    for (const dx of [-1.6, 1.6]) for (const z of [-.6, .6]) list.push({ x: x0 + dx, y: 0, z: RZ + z, m: 'dark', s: .55 });
    for (let y = 0; y < 3; y++) for (let dx = -2; dx <= 2; dx++) for (const z of [-.5, .5]) list.push({ x: x0 + dx, y: .55 + y, z: RZ + z, m: col });
  });
  list.forEach((b) => { const n = Math.round((-40 - (b.x + 2)) / 6); b.t = lerp(T.L1 + .05, T.places - .15, clamp(n / 5, 0, 1) * .7 + (b.y / 3) * .3); });
  build(S, list, { order: 'given', h0: 2.2, dust: 6 });
}

// --- last line ("largest"): the yard keeps going: more track beds and strings of cars drop in beyond the bowl (symbol of its size)
const rowDone = [];
{
  const list = [];
  for (let j = 0; j < 10; j++) {
    const z = (j % 2 ? 1 : -1) * (11.7 + 2.6 * Math.floor(j / 2)), t0 = lerp(T.largest - .1, T.sorts, j / 9);
    for (let x = 30; x <= 160; x += 2) list.push({ x, y: 0, z, m: 'gravel', s: 1, t: t0 + (x - 30) / 130 * .5 });
    for (let x = 60 + hash2(j, 1, 3) * 30, n = 0; n < 5 + (j % 3); n++, x += 5.3) list.push({ x, y: .4, z, m: KINDS[(j + n) % KINDS.length][1], s: 2, t: t0 + .55 + n * .05 });
    rowDone.push([z, t0 + .5]);
  }
  build(S, list, { order: 'given', h0: 3, dust: 9 });
}
const farRails = rowDone.map(([z, t]) => { const g = group(S); for (const o of [-.72, .72]) B(g, RAILM, 29, .45, z + o - .08, 161, .6, z + o + .08, { cast: false }); g.visible = false; return [g, t]; });

// --- people: the pin puller (orange shirt, yellow hat) on the crest
const puller = person({ shirt: '#e8742a', pants: '#3b3f48', hat: '#f4c21f', skin: 'brown' }); S.add(puller);

// --- L13 overlays: the yellow distance line ahead of G, wind cubes blowing across
const distIM = inst(S, basic(0xffd23a), Array.from({ length: 60 }, () => [0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
const windIM = inst(S, basic(0xffffff), Array.from({ length: 40 }, () => [0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

// ============================================================ per frame
const posOf = (c, t) => { const s = carS(c, t); return { s, f: frame(c.pl, s) }; };
each((t) => {
  for (const c of TRAIN) { place(c.g, c.pl, carS(c, t)); c.lv.rotation.z = t >= c.tr - .35 ? -1.2 * lin2(t, c.tr - .35, c.tr - .1) : 0; }
  // locomotive behind the last car still on the hump
  const back = Math.max(...TRAIN.filter((c) => t < c.tr).map((c) => c.i), H.i), sl = sC - (back - fIdx(t)) * SP - SP / 2 - 3.25;
  place(loco, PATHS[0], t < H.tr ? sl : sC - (H.i - fIdx(t)) * SP - SP / 2 - 3.25 - Math.max(0, t - H.tr) * .6);
  // switch blade: points to the track of the next car to reach it
  let kk = 3; for (const c of TRAIN) { if (t >= c.tr - .5 && carS(c, t) < sSW + 6) { kk = c.k; break; } }
  blade.rotation.y = -Math.atan2(ZK(kk), 18) * .9; lever.rotation.z = (kk - 3.5) * .12;
  swGlow.visible = t >= T.L5 - .05 && t < T.L5 + 1.2 && Math.floor((t - T.L5) * 5) % 2 === 0;
  // retarder beams close when a wheel set is inside
  let clamp1 = 0; for (const c of TRAIN) { const s = carS(c, t); if (s > sR0 - 2 && s < sR1 + 2 && t > c.tr) clamp1 = Math.max(clamp1, c === G ? 1 : .6); }
  for (const g of beams) { const { r, side } = g.userData; g.position.set(0, .05, r + side * (.34 - .2 * clamp1)); }
  retGlow.visible = t >= T.retarders - .05 && t < T.retarders + 1.1 && Math.floor((t - T.retarders) * 5) % 2 === 0;
  // the pin puller walks beside the slow train, stops at the coupling to cut B, then the next cars
  const cut = TRAIN.find((c) => t < c.tr + .6) || H, sp = sC - SP / 2 - .2 - (cut.i - fIdx(t)) * SP * (t < cut.tr ? 1 : 0), fp = frame(PATHS[0], Math.min(sp, sC - 1));
  puller.position.set(fp.x, fp.y, 2.15); puller.rotation.y = PI * .82;
  const pulling = t >= cut.tr - .5 && t < cut.tr + .2;
  puller.userData.armR.rotation.x = pulling ? -1.6 : 0; puller.userData.armL.rotation.x = pulling ? -.6 : 0; walk(puller, t, !pulling && t < cut.tr - .5 && cut.i > 0 && cut.tr - t < 4);
  // tower operator watches the desk; the desk lights step through (the computer at work)
  M.glow.emissiveIntensity = .5 + .5 * Math.abs(Math.sin(t * 3));
  oper.userData.head.rotation.x = .25; oper.userData.armR.rotation.x = oper.userData.armL.rotation.x = -.7;
  // far rails appear once their bed is down
  for (const [g, tt] of farRails) g.visible = t >= tt;
  // L13: distance line from G's front to its stop, wind cubes
  const dOn = t >= T.distance - .1 && t < T.L13;
  const gs = carS(G, t);
  for (let i = 0; i < 60; i++) { const s = gs + 3 + i * .9; if (!dOn || s > G.sE - 2.6) { distIM.setMatrixAt(i, ZERO); continue; } const f = frame(G.pl, s); distIM.setMatrixAt(i, m4.compose(v4.set(f.x, f.y + .55, f.z), q4.identity(), s4.set(.32, .32, .32))); }
  distIM.instanceMatrix.needsUpdate = true;
  const wOn = t >= T.wind - .2 && t < T.L13 + .3, gf = frame(G.pl, gs);
  for (let i = 0; i < 40; i++) { if (!wOn) { windIM.setMatrixAt(i, ZERO); continue; } const ph = (t * 1.3 + hash2(i, 1, 9)) % 1; windIM.setMatrixAt(i, m4.compose(v4.set(gf.x - 8 + hash2(i, 2, 9) * 20, 1 + hash2(i, 3, 9) * 4.5, -12 + ph * 24), q4.identity(), s4.set(.9, .14, .14 + hash2(i, 4, 9) * .5))); }
  windIM.instanceMatrix.needsUpdate = true;
});

// ============================================================ shots (cut on the key words)
const P = (a, b, c) => V(a, b, c);
const carCam = (c, off, look, ext = 18) => (t) => { const { f } = posOf(c, t); return [P(f.x + off[0], f.y + off[1], f.z + off[2]), P(f.x + look[0], f.y + look[1], f.z + look[2]), ext]; };
// S1 (frame 0): three-quarter view down the far side of the crest, car A rolling down toward camera, the train behind on the crest
shot(0, S, (t) => { const u = easeOut(lin2(t, 0, T.L1)); return [P(lerp(17, 16, u), lerp(6.5, 6.8, u), lerp(12, 12.5, u)), P(-1, 3.4, 0), 26]; });
// S2: the receiving track, the mixed train building block by block; cut on "places" high over the bowl fan
shot(T.L1 - .02, S, (t) => { const u = lin2(t, T.L1, T.places); return [P(lerp(-56, -60, u), lerp(8, 7.5, u), lerp(34, 32, u)), P(-56, 1.4, RZ), 26]; });
shot(T.places - .05, S, (t) => { const u = easeIO(lin2(t, T.places, T.L2)); return [P(lerp(26, 28, u), 26, lerp(30, 28, u)), P(62, 0, 0), 60]; });
// S3: behind the locomotive as it pushes up the slope; cut on "hump" to a three-quarter view up the slope
shot(T.L2 - .02, S, (t) => { const u = lin2(t, T.L2, T.hump); const lx = loco.position.x; return [P(lx - 9, 5.5, lerp(7, 6, u)), P(lx + 14, 2.6, 0), 24]; });
shot(T.hump - .05, S, (t) => { const u = lin2(t, T.hump, T.L3); return [P(lerp(-42, -40, u), 9, lerp(17, 16, u)), P(-12, 3.8, 0), 40]; });
// S4: the pin puller at the coupling; on "pin" closer; on "away" the blue car rolls off
shot(T.L3 - .02, S, (t) => { const u = lin2(t, T.L3, T.pin); return [P(lerp(1, .5, u), 8.2, lerp(10, 9.6, u)), P(-6, 5.6, .8), 18]; });
shot(T.pin - .05, S, (t) => { const u = lin2(t, T.pin, T.L4); return [P(lerp(-1.2, -1.6, u), 7.4, lerp(7.6, 7.3, u)), P(-6.4, 5.8, .8), 14]; });
// S5: follow the blue car down the far side
shot(T.L4 - .02, S, carCam(Bc, [-4, 2.8, 9], [2, .8, 0]));
// S6: the switch, blade turning, the car swerving onto its track; on "track" look along the fan
shot(T.L5 - .02, S, (t) => { const u = lin2(t, T.L5, T.track); return [P(lerp(15, 16, u), 4.6, lerp(8, 7.6, u)), P(25, .6, 0), 18]; });
shot(T.track - .1, S, carCam(Bc, [-6, 3.5, 4], [6, .5, 0]));
// S7: high over the bowl, the tracks fanning out; on "gathers" low beside the blue car joining its train
shot(T.L6 - .02, S, (t) => { const u = easeIO(lin2(t, T.L6, at('gathers'))); return [P(lerp(18, 22, u), lerp(30, 34, u), lerp(34, 36, u)), P(lerp(58, 64, u), 0, 0), 70]; });
shot(at('gathers') - .05, S, (t) => { const f = frame(Bc.pl, Bc.sE); const u = lin2(t, at('gathers'), T.L7); return [P(f.x - 7, lerp(13, 12, u), f.z + 7), P(f.x + 1, 1, f.z), 20]; });
// S8: locked shot on the crest from the side: cars roll off one after another
shot(T.L7 - .02, S, [[5, 7.5, 26], [1.5, 3.2, 0]], [[5, 7.5, 25], [1.5, 3.2, 0]], { ext: 30 });
// S10: low at the foot of the hump, the grey hopper rushing down toward camera; on "damage" closer
shot(T.L9 - .02, S, (t) => { const u = lin2(t, T.L9, at('damage')); return [P(lerp(22, 22.5, u), 2, lerp(6.5, 7, u)), P(4, 2.8, 0), 22]; });
shot(at('damage') - .05, S, carCam(G, [6, 1.2, 4.2], [-1, 1.4, 0], 14));
// S11: the retarder beams clamp the hopper's wheels (flash on "retarders"); on "squeeze" tighter on the wheels
shot(T.L10 - .02, S, (t) => { const u = lin2(t, T.L10, T.squeeze); return [P(lerp(22.5, 22, u), 3, lerp(6, 5.6, u)), P(15.5, .8, 0), 16]; });
shot(T.squeeze - .05, S, (t) => { const u = lin2(t, T.squeeze, T.L11); return [P(lerp(19.5, 19.2, u), 1.6, lerp(3.4, 3.2, u)), P(15.4, .6, .4), 12]; });
// S12: the tower, the glowing desk; on the second "squeeze" close on the desk lights changing (the computer, not the operator)
shot(T.L11 - .02, S, (t) => { const u = lin2(t, T.L11, at('squeeze', 2)); return [P(lerp(-2.6, -3, u), 7.6, lerp(-2.2, -2.6, u)), P(TW.x, 6.9, TW.z), 12]; });
shot(at('squeeze', 2) - .05, S, (t) => { const u = lin2(t, at('squeeze', 2), T.L12); return [P(lerp(-3.8, -4, u), 8.6, lerp(-4.6, -4.9, u)), P(TW.x, 7.0, TW.z + .6), 10]; });
// S13: follow the hopper into the bowl: yellow line to its stop ("distance"); on "wind" wider with wind cubes
shot(T.L12 - .02, S, carCam(G, [-12, 8, 5], [3.5, 0, 0], 26));
shot(T.wind - .1, S, carCam(G, [-3, 9, 16], [9, 0, 0], 30));
// S14: low beside its track: it eases into its train and couples
shot(T.L13 - .02, S, (t) => { const f = frame(G.pl, G.sE); const u = lin2(t, T.L13, T.L14); return [P(f.x - 7, lerp(13, 12, u), f.z + 7), P(f.x + 1, 1, f.z), 20]; });
// S15: dusk, the crest again (echo of frame 0): the next car rolls off; on "world" pull up and out as the yard builds on and on;
// on the last "hill" back to the crest from further off
shot(T.L14 - .02, S, (t) => { const u = easeOut(lin2(t, T.L14, T.world)); return [P(lerp(17, 16, u), lerp(6.5, 6.8, u), lerp(12, 12.5, u)), P(-1, 3.4, 0), 26]; }, { sky: 'dusk' });
shot(T.world - .05, S, (t) => { const u = easeOut(lin2(t, T.world, T.hill5)); return [P(lerp(20, 30, u), lerp(32, 70, u), lerp(46, 110, u)), P(lerp(55, 75, u), 0, 0), 160]; }, { sky: 'dusk' });
shot(T.hill5 - .05, S, (t) => { const u = easeOut(lin2(t, T.hill5, DUR)); return [P(lerp(22, 26, u), lerp(9, 11, u), lerp(26, 32, u)), P(-2, 4.2, 0), 60]; }, { sky: 'dusk' });

// ============================================================ labels and caption colour
label('Nebraska', 1.1, T.L1 - .1);
label('8 miles long', T.world - .1, DUR);
label('Union Pacific: 4 mph', at('four') - .2, T.L14 - .1);
emph(['hill', 1], 'hump', 'free', 'largest', 'retarders', ['hill', 5]);
