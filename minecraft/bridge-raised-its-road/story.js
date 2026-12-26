// "The Bridge That Raised Its Road": the Bayonne Bridge (1931 steel arch, New Jersey to Staten Island). Ships built for the wider
// Panama Canal were too tall for its road (151 ft over the water), so the arch was kept and a new road was built 64 ft higher
// (215 ft) while cars kept crossing on the old one: new concrete piers between the old approach columns, precast pieces set by
// gantries mostly at night, both roads hanging from the same arch; then the cars moved up and the old road was cut into squares and
// lifted away from the middle out to the arch; that summer ships over 1,200 ft long passed under.
// One set (BR): the arch over the channel, the old road (y 9), the new road (y 13) building above it, approaches on piers, low land
// at both ends. Heights in true ratio (old road 9, new road 13, crown about 19), lengths far shorter than true.
// Claim-safe picture choices (writing/02-claim-ledger.md): generic blocky cars, ship, gantry and saw rig; no lettering, signs or
// logos; the old approaches stay in the picture (only the span over the water is drawn being unbuilt, as the sources describe);
// no cars on the road in the night gantry shot (closed); one worker at most.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, solid, basic, B, box, inst, group,
  each, drop, puffs, set, terrain, trees, build, person, walk, shot, label, emph, dip, flash, shake, PI, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const m4 = new THREE.Matrix4(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), QI = new THREE.Quaternion();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const lin2 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

// ------------------------------------------------------------ timing (word anchors)
const T = {
  L1: L(1), feet: at('feet'), L2: L(2), ships: at('ships'), tall: at('tall'), L3: L(3), arch: at('arch'), rebuilt: at('rebuilt'),
  L4: L(4), piers: at('piers'), columns: at('columns'), L5: L(5), gantries: at('gantries'), pieces: at('pieces'),
  L6: L(6), both: at('both'), same: at('same'), L7: L(7), moved: at('moved'), L8: L(8), path: at('path'),
  L9: L(9), saws: at('saws'), squares: at('squares'), L10: L(10), lifted: at('lifted'), middle: at('middle'), arch2: at('arch', 3),
  L11: L(11), ships2: at('ships', 3), slid: at('slid'), L12: L(12), fifteen: at('fifteen'), steel2: at('steel', 2),
};

// ============================================================ BR: the bridge over the channel
const S = set({ sky: 'day', ground: 'water', fog: [170, 600] });
const OLD = 9, NEW = 13, SPAN = 22, XEND = 72;
const STEEL = solid('#5f6b78'), STEEL2 = solid('#4f5a66'), ASPH = solid('#3e4146'), CONC = M.concrete, LINE = solid('#e8e4d8');
const yl = (x) => 19 * (1 - (x / SPAN) ** 2), yu = (x) => yl(x) + 1.5 + 1.6 * (x / SPAN) ** 2;
const XO = SPAN * Math.sqrt(1 - OLD / 19);                   // where the old road meets the arch (about 16)

// --- the arch: two trusses at z = +-4.6, lower and upper chords, verticals, diagonals, top bracing; rock abutments
const ZT = 4.6, arch = [], hilite = [];
for (const z of [-ZT, ZT]) {
  for (let x = -SPAN; x <= SPAN + .01; x += .45) { arch.push([x, yl(x), z, .6, .8, .8]); arch.push([x, yu(x), z, .6, .8, .8]); hilite.push([x, yu(x) + .5, z * 1.04, .3, .3, .3]); }
  for (let x = -SPAN + 2; x <= SPAN - 2 + .01; x += 2) {
    for (let y = yl(x); y <= yu(x); y += .5) arch.push([x, y, z, .45, .5, .45]);
    const x2 = x + 2; if (x2 <= SPAN - 2 + .01) for (let k = 1; k < 6; k++) { const xx = lerp(x, x2, k / 6); arch.push([xx, lerp(yl(x), yu(x2), k / 6), z, .35, .35, .35]); }
  }
}
for (let x = -SPAN + 4; x <= SPAN - 4 + .01; x += 4) arch.push([x, yu(x) + .1, 0, .45, .45, ZT * 2 + .6]);
inst(S, STEEL, arch);
const glow = inst(S, basic(0xffd23a), hilite, { cast: false, receive: false }); glow.visible = false;
for (const s of [-1, 1]) B(S, WM.concrete, s * SPAN - 3, -1, -7, s * SPAN + 3, 1.2, 7);
// hangers from the arch down to the old road; the lower part (new road to old road) is hidden once that square is gone
const hangUp = [], hangLo = [], hangX = [];
for (let x = -14; x <= 14.01; x += 2) for (const z of [-ZT, ZT]) {
  const a = yl(x); if (a < NEW + .3) continue;
  hangUp.push([x, (a + NEW) / 2, z, .18, a - NEW, .18]); hangLo.push([x, (NEW + OLD) / 2, z, .18, NEW - OLD, .18]); hangX.push(x);
}
inst(S, STEEL2, hangUp);
const hangLoIM = inst(S, STEEL2, hangLo);

// --- the old road: approaches (static) and the span over the water as removable squares (2 x 2)
const DECKT = .6;
for (const s of [-1, 1]) {
  B(S, CONC, s > 0 ? XO : -XEND, OLD - DECKT, -3, s > 0 ? XEND : -XO, OLD - .05, 3);
  B(S, ASPH, s > 0 ? XO : -XEND, OLD - .05, -2.8, s > 0 ? XEND : -XO, OLD, 2.8, { cast: false });
  B(S, LINE, s > 0 ? XO : -XEND, OLD, -.06, s > 0 ? XEND : -XO, OLD + .01, .06, { cast: false });
  for (const z of [-3.05, 3.05]) B(S, STEEL2, s > 0 ? XO : -XEND, OLD - .1, z - .1, s > 0 ? XEND : -XO, OLD + .45, z + .1);
  for (let x = 19; x <= XEND; x += 6) for (const z of [-2.1, 2.1]) B(S, CONC, s * x - .45, -1, z - .45, s * x + .45, OLD - DECKT, z + .45);   // old piers
}
// squares over the water: removal order from the middle out to the arch (PU)
const SQ = [];
for (let x = -XO + 1; x <= XO - .99; x += 2) for (const z of [-2, 0, 2]) SQ.push({ x, z });
const sqOrder = [...SQ].sort((a, b) => Math.abs(a.x) - Math.abs(b.x) || a.z - b.z);
sqOrder.forEach((q, i) => { q.out = lerp(T.lifted - .1, T.L11 - .5, i / (sqOrder.length - 1)); });
const sqIM = inst(S, CONC, SQ.map(() => [0, 0, 0, 0, 0, 0]));
const sqTopIM = inst(S, ASPH, SQ.map(() => [0, 0, 0, 0, 0, 0]), { cast: false });
const seams = [];                                              // seam lines appear when the saws cut (L10)
for (let x = -XO + 2; x < XO - .5; x += 2) seams.push([x, OLD + .02, 0, .08, .04, 6]);
for (const z of [-1, 1]) seams.push([0, OLD + .02, z, 2 * XO - .2, .04, .08]);
const seamIM = inst(S, basic(0x1d1b19), seams, { cast: false, receive: false }); seamIM.visible = false;
const sqMat = (q, t) => {
  if (t < q.out) return [q.x, 0, q.z, 1];
  const a = t - q.out; if (a > .7) return null;
  return [q.x, Math.min(a, .35) * 1.6 + Math.max(0, a - .35) * 4, q.z, 1 - smooth(.35, .7, a)];
};
each((t) => {
  SQ.forEach((q, i) => {
    const r = sqMat(q, t);
    if (!r) { sqIM.setMatrixAt(i, ZERO); sqTopIM.setMatrixAt(i, ZERO); return; }
    const [x, dy, z, k] = r;
    sqIM.setMatrixAt(i, m4.compose(v4.set(x, OLD - DECKT / 2 - .03 + dy, z), QI, s4.set(1.98 * k, (DECKT - .06) * k, 1.98 * k)));
    sqTopIM.setMatrixAt(i, m4.compose(v4.set(x, OLD - .025 + dy, z), QI, s4.set(1.98 * k, .05 * k, (z === 0 ? 1.98 : 1.8) * k)));
  });
  sqIM.instanceMatrix.needsUpdate = true; sqTopIM.instanceMatrix.needsUpdate = true;
  hangX.forEach((x, i) => { const q = sqOrder.find((s) => Math.abs(s.x - x) < 1.01); const gone = q && t > q.out + .2; hangLoIM.setMatrixAt(i, gone ? ZERO : m4.compose(v4.set(x, (NEW + OLD) / 2, i % 2 ? ZT : -ZT), QI, s4.set(.18, NEW - OLD, .18))); });
  hangLoIM.instanceMatrix.needsUpdate = true;
  seamIM.visible = t >= T.saws - .1 && t < T.lifted + .2;
  glow.visible = (t >= T.arch - .05 && t < T.arch + 1.1 && Math.floor((t - T.arch) * 5) % 2 === 0) || (t >= T.same - .05 && t < T.same + .9 && Math.floor((t - T.same) * 5) % 2 === 0);
});

// --- L02: a measuring column of 9 yellow blocks stacks from the water to the old road (the 151 ft), then pops away
{
  const col = []; for (let y = 0; y < OLD; y++) col.push({ x: -2, y, z: 6.6, m: '#e8c23a', t: lerp(at('one') - .1, at('feet') + .1, y / (OLD - 1)), out: T.L2 - .15 });
  build(S, col, { order: 'given', h0: 1.6, dust: 2 });
}
// --- the new piers: left approach already standing (t = 0), right approach builds on L05 (between the old piers, x = 22 + 6k)
const pierBlocks = (x) => { const out = []; for (const z of [-5, 5]) for (let y = 0; y <= 10; y++) out.push({ x, y, z, m: 'concrete' }); for (let z = -5; z <= 5; z++) out.push({ x, y: 11, z, m: 'concrete' }); return out; };
for (let x = 22; x <= XEND; x += 6) {
  for (const z of [-5, 5]) B(S, CONC, -x - .5, -1, z - .5, -x + .5, 11, z + .5);
  B(S, CONC, -x - .5, 11, -5.5, -x + .5, 12, 5.5);
}
{
  const list = []; for (let x = 22; x <= 46; x += 6) list.push(...pierBlocks(x));
  list.forEach((b) => { b.t = lerp(T.piers - .2, LE(4) - .1, ((b.x - 22) / 24) * .55 + (b.y / 11) * .45); });
  build(S, list, { order: 'given', h0: 2, dust: 3 });
  for (let x = 52; x <= XEND; x += 6) { for (const z of [-5, 5]) B(S, CONC, x - .5, -1, z - .5, x + .5, 11, z + .5); B(S, CONC, x - .5, 11, -5.5, x + .5, 12, 5.5); }
}

// --- the new road (one-block precast pieces, top at y 13): left approach on L01, right approach on L06 (gantry), the span on L07
const deckRow = (x, t) => { const out = []; for (let z = -3; z <= 3; z++) out.push({ x, y: NEW - 1, z, m: 'concrete', t: t + (z + 3) * .012 }); return out; };
const deck = [];
for (let x = -17; x >= -XEND; x--) deck.push(...deckRow(x, lerp(.1, LE(0) - .2, Math.abs(x + 25) / 14)));       // L01: from the frame's centre outward
for (let x = 17; x <= XEND; x++) deck.push(...deckRow(x, lerp(T.gantries + .1, LE(5) - .1, (x - 17) / 30)));
for (let x = -16; x <= 16; x++) deck.push(...deckRow(x, lerp(T.L6 + .05, T.same - .1, (16 - Math.abs(x)) / 16 * .5 + (x < 0 ? 0 : .5) * 0 + (x + 16) / 32 * .5)));
deck.forEach((b) => { if (b.t > T.L7) b.t = T.L7 - .2; });
build(S, deck, { order: 'given', h0: 2.2, dust: 6 });
// the new road surface (asphalt + rails) appears under the cars when they move up
const newTop = group(S); newTop.visible = false;
B(newTop, ASPH, -XEND, NEW, -3.3, XEND, NEW + .05, 3.3, { cast: false });
B(newTop, LINE, -XEND, NEW + .05, -.06, XEND, NEW + .06, .06, { cast: false });
for (const z of [-3.55, 3.55]) B(newTop, STEEL2, -XEND, NEW - .05, z - .1, XEND, NEW + .5, z + .1);

// --- the gantry (L06): a steel frame that walks along the right approach as the pieces drop in; lamps for the night work
const gantry = group(S);
{
  for (const dx of [-3, 3]) for (const z of [-4.2, 4.2]) B(gantry, STEEL, dx - .25, 0, z - .25, dx + .25, 4.2, z + .25);
  for (const z of [-4.2, 4.2]) B(gantry, STEEL, -3.6, 4.2, z - .3, 3.6, 4.8, z + .3);
  B(gantry, STEEL2, -.5, 4.8, -4.6, .5, 5.4, 4.6);
  B(gantry, M.dark, -.6, 3.2, -1.2, .6, 4.2, 1.2);
  for (const z of [-4.2, 4.2]) B(gantry, M.glow, -.3, 4.85, z - .3, .3, 5.15, z + .3, { cast: false });
}
each((t) => {
  gantry.visible = t >= T.L5 - .1 && t < T.L6;
  const k = lin2(t, T.gantries + .1, LE(5) - .1); gantry.position.set(17 + k * 30 + 1.5, NEW, 0);
});

// --- the land at both ends, low hills and trees
const landH = (i, j) => { const a = Math.abs(i); if (a < 30) return 0; return Math.min(4, 1 + (a - 30) * .18) + (Math.abs(j) > 9 && hash2(i >> 2, j >> 2, 4) > .72 ? 1 : 0); };
terrain(S, landH, { x0: -120, x1: -30, z0: -90, z1: 90, top: 'grass', fill: 'dirt' });
terrain(S, landH, { x0: 30, x1: 120, z0: -90, z1: 90, top: 'grass', fill: 'dirt' });
const tl = []; for (let k = 0; k < 40; k++) { const s = k % 2 ? 1 : -1, x = Math.round(s * (36 + hash2(k, 1, 7) * 60)), z = Math.round(-60 + hash2(k, 2, 7) * 120); if (Math.abs(z) > 9) tl.push([x, z, Math.round(landH(x, z)), 4 + (k % 3), k % 3 ? 'oak' : 'pine']); }
trees(S, tl);
// low blocky buildings on the far shores (plain, no text)
for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1, x = s * (40 + hash2(k, 3, 9) * 50), z = -70 + hash2(k, 4, 9) * 40, h = 3 + Math.floor(hash2(k, 5, 9) * 5); B(S, k % 3 ? M.brick : CONC, x - 2.5, 2, z - 2.5, x + 2.5, 2 + h, z + 2.5); }

// --- cars: plain blocky boxes, one lane each way, old road until "moved", then the new road; none during the night shot
const CARC = ['#c8423a', '#3a6fc8', '#e3c34a', '#f0f0ee', '#3f9a5a', '#7a4fb0', '#e07b2c', '#2f3238'];
const cars = [];
for (let k = 0; k < 16; k++) {
  const g = group(S), col = solid(CARC[k % CARC.length]);
  B(g, col, -.9, .25, -.45, .9, .8, .45); B(g, col, -.45, .8, -.42, .45, 1.2, .42); B(g, solid('#a9c8dd'), -.47, .85, -.44, .47, 1.12, .44, { cast: false });
  for (const dx of [-.55, .55]) B(g, M.dark, dx - .2, 0, -.47, dx + .2, .35, .47);
  const dir = k % 2 ? 1 : -1;
  cars.push({ g, dir, z: dir > 0 ? 1.4 : -1.4, ph: hash2(k, 9, 3) * 150, v: 7 + hash2(k, 8, 3) * 2 });
  g.rotation.y = dir > 0 ? 0 : PI;
}
each((t) => {
  const up = t >= T.moved - .05, closed = t >= T.L5 - .05 && t < T.L6 - .05, afterGone = t >= T.lifted - .2;
  for (const c of cars) {
    let x = ((c.ph + c.v * t) % 150) - 75; x *= c.dir;
    c.g.position.set(x, up ? NEW + .05 : OLD, c.z);
    c.g.visible = !closed && !(afterGone && !up);
  }
  newTop.visible = up;
});

// --- the ship: a generic blocky container ship (house forward, plain coloured boxes, no names); top about 11 (old road 9, new 13)
const ship = group(S);
{
  const HULL = solid('#2c3f5e'), RED = solid('#9c2f28'), WHITE = solid('#eceae4');
  B(ship, RED, -2.1, -.6, -12, 2.1, .4, 12); B(ship, HULL, -2.2, .4, -12, 2.2, 2.4, 11); B(ship, HULL, -1.6, .4, 11, 1.6, 2.4, 13);
  const CC = ['#c4512f', '#2f6db0', '#3c8f5c', '#d8b23a', '#8a8f96', '#b03a3a', '#e3e0d6'];
  for (let z = -10.5; z <= 6; z += 1.5) for (let x = -1.6; x <= 1.61; x += 1.07) { const h = 3 + Math.floor(hash2(z * 3, x * 7, 2) * 2.4); for (let y = 0; y < h; y++) B(ship, solid(CC[Math.floor(hash2(z * 5 + y, x * 3, 6) * CC.length)]), x - .5, 2.4 + y * .95, z - .7, x + .5, 2.4 + y * .95 + .9, z + .7); }
  B(ship, WHITE, -2, 2.4, 7.3, 2, 9.6, 9.3); B(ship, solid('#2a3440'), -2.02, 8.6, 7.6, 2.02, 9.2, 9.32); B(ship, WHITE, -2.2, 9.6, 7.1, 2.2, 10, 9.5);
  B(ship, M.dark, -.15, 10, 8.1, .15, 11.2, 8.4);
  B(ship, solid('#3b3d42'), -1, 2.4, -11.5, 1, 7.5, -10.2);
}
// L03: sails in and stops short of the old road; L09: waiting; L12: slides under the new road
const shipZ = (t) => {
  if (t < T.L8) return lerp(-46, -22, easeOut(lin2(t, T.L2 - .2, T.tall + .2)));
  if (t < T.L11 - .1) return lerp(-22, -17.5, easeOut(lin2(t, T.L8, T.path + .3)));
  return -17.5 + Math.max(0, t - (T.L11 - .1)) * 11.5 / (T.slid - T.L11 + .1);
};
puffs(S, [0, .4, .8, 1.2, 1.6, 2].map((d, k) => ({ t: T.slid + d * .5, x: (k % 2 ? 2.4 : -2.4), y: .2, z: 0, n: 8, r: .6, s: .2, col: '#e8f3fb' })), 60);
each((t) => { ship.visible = t >= T.L2 - .3; ship.position.set(0, 0, shipZ(t)); });

// --- L10: a small saw rig on the old road at mid-span (fits under the new road), sparks; one worker
const rig = group(S);
{
  const YEL = solid('#e8b22c');
  B(rig, M.dark, -1.1, 0, -.8, 1.1, .45, .8); B(rig, YEL, -.9, .45, -.7, .7, 1.6, .7); B(rig, solid('#a9c8dd'), -.2, 1, -.72, .6, 1.45, .72, { cast: false });
  const arm = group(rig, .7, 1.3, 0); arm.rotation.z = -.5; B(arm, YEL, 0, -.15, -.15, 1.8, .15, .15);
  const disc = group(arm, 1.8, 0, 0); B(disc, solid('#55595f'), -.5, -.5, -.06, .5, .5, .06); B(disc, solid('#55595f'), -.36, -.62, -.06, .36, .62, .06);
  rig.userData.disc = disc;
}
const worker = person({ shirt: '#e8742a', pants: '#3b3f48', hat: '#f4c21f' }); S.add(worker);
puffs(S, Array.from({ length: 10 }, (_, k) => ({ t: T.saws + k * .25, x: 2.6, y: OLD + .1, z: .2, n: 9, r: .4, s: .14, col: k % 2 ? '#cfccc4' : '#b9b5ac', g: 1.2 })), 100);
each((t) => {
  const on = t >= T.L9 - .1 && t < T.L10 + .9;
  rig.visible = worker.visible = on;
  rig.position.set(.6, OLD, .3); rig.userData.disc.rotation.z = t * 14;
  worker.position.set(-1.2, OLD, 1.6); worker.rotation.y = PI * .55;
});

// ============================================================ shots (cut on the key words)
const P = (a, b, c) => V(a, b, c);
// S1 (frame 0): on the left approach, cars moving on the old road, new pieces landing on the new piers above
const camS1 = (t, t0, t1) => { const u = easeOut(lin2(t, t0, t1)); return [P(lerp(-20, -21.5, u), lerp(11, 11.4, u), lerp(16, 17.5, u)), P(-27, 10.8, 0), 16]; };
shot(0, S, (t) => camS1(t, 0, at('above')));
// S1b on "above": low on the old road looking up under the new road
shot(at('above') - .05, S, (t) => { const u = lin2(t, at('above'), T.L1); return [P(lerp(-21, -22, u), OLD + 2, 1.8), P(-34, OLD + 2.6, -.5), 12]; });
// S2: wide side view of the bridge; label 151
shot(T.L1 - .02, S, (t) => { const u = easeIO(lin2(t, T.L1, T.L2)); return [P(lerp(-10, -6, u), lerp(10, 11, u), lerp(118, 108, u)), P(0, 10, 0), 60]; });
// S3: the ship arrives from behind and stops short; cut on "tall" to its house against the old road
shot(T.ships - .05, S, (t) => { const u = easeIO(lin2(t, T.ships, T.tall)); return [P(lerp(30, 27, u), lerp(16, 15, u), lerp(-44, -40, u)), P(0, 8, -12), 40]; });
shot(T.tall - .05, S, (t) => { const u = lin2(t, T.tall, T.L3); return [P(lerp(31, 29, u), 10, -10.5), P(0, 9.6, -8.5), 16]; });
// S4: up along the arch (flash on "arch"); cut on "rebuilt" to a three-quarter view with the new road growing
shot(T.L3 - .02, S, (t) => { const u = easeIO(lin2(t, T.L3, T.rebuilt)); return [P(-24, lerp(8, 13, u), lerp(34, 38, u)), P(-4, lerp(12, 16, u), 0), 30]; });
shot(T.rebuilt - .05, S, (t) => { const u = lin2(t, T.rebuilt, T.L4); return [P(lerp(-46, -44, u), 20, lerp(30, 28, u)), P(-26, 11, 0), 30]; });
// S5: the right approach; the new piers rise; cut on "columns" closer
shot(T.L4 - .02, S, (t) => { const u = easeIO(lin2(t, T.L4, T.columns)); return [P(lerp(52, 50, u), lerp(16, 15, u), lerp(34, 31, u)), P(32, 7, 0), 30]; });
shot(T.columns - .05, S, (t) => { const u = lin2(t, T.columns, T.L5); return [P(lerp(25, 24, u), 6, lerp(22, 21, u)), P(38, 8, 0), 18]; });
// S6: night: the gantry walks the right approach, pieces landing (no cars); cut on "pieces" closer
shot(T.L5 - .02, S, (t) => { const u = easeIO(lin2(t, T.L5, T.pieces)); return [P(lerp(14, 16, u), 24, lerp(30, 28, u)), P(lerp(24, 34, u), NEW, 0), 30]; }, { sky: 'night' });
shot(T.pieces - .05, S, (t) => { const x = 17 + lin2(t, T.gantries + .1, LE(5) - .1) * 30 + 1.5; return [P(x + 9, NEW + 4.5, 8), P(x - 1, NEW, 0), 14]; }, { sky: 'night' });
// S7: over the water: both roads in the arch, the span's new road filling in; cut on "same" to the arch
shot(T.L6 - .02, S, (t) => { const u = easeIO(lin2(t, T.L6, T.same)); return [P(lerp(-8, -5, u), lerp(11, 12, u), lerp(46, 42, u)), P(0, 11.5, 0), 34]; });
shot(T.same - .05, S, (t) => { const u = lin2(t, T.same, T.L7); return [P(lerp(-14, -12, u), 7, 20), P(0, 15, 0), 30]; });
// S8: the cars move up (on "moved"), label +64 feet
shot(T.L7 - .02, S, (t) => { const u = lin2(t, T.L7, T.L8); return [P(lerp(-30, -28, u), 16, 17), P(-12, 11, 0), 24]; });
// S9: the empty old road under the new one, the ship waiting beyond
shot(T.L8 - .02, S, (t) => { const u = easeIO(lin2(t, T.L8, T.L9)); return [P(lerp(15, 14, u), 7, lerp(-31, -29, u)), P(0, 10, 0), 30]; });
// S10: the saw rig at mid-span, seams appear; cut on "squares" to above the cut deck
shot(T.L9 - .02, S, (t) => { const u = lin2(t, T.L9, T.squares); return [P(lerp(-5.5, -5, u), OLD + 2.8, lerp(7.5, 7, u)), P(1.5, OLD + .6, 0), 10]; });
shot(T.squares - .05, S, (t) => { const u = lin2(t, T.squares, T.L10); return [P(-1, OLD + 2.6, lerp(7, 6.6, u)), P(4, OLD, -.5), 10]; });
// S11: squares lift away from the middle; cut on "middle" wide to watch the gap reach the arch
shot(T.L10 - .02, S, (t) => { const u = lin2(t, T.L10, T.middle); return [P(lerp(-2, -3, u), OLD + 3, 7.5), P(2, OLD - .5, 0), 12]; });
shot(T.middle - .05, S, (t) => { const u = easeIO(lin2(t, T.middle, T.L11)); return [P(lerp(-10, -14, u), lerp(7, 8, u), lerp(42, 48, u)), P(0, 11, 0), 40]; });
// S12: low on the water, the ship slides under the new road; cut on "twelve" closer as the house passes under
shot(T.L11 - .02, S, (t) => { const u = lin2(t, T.L11, at('twelve')); return [P(lerp(18, 17.5, u), 5, lerp(9, 8, u)), P(0, 8.5, -4), 30]; });
shot(at('twelve') - .05, S, (t) => { const u = lin2(t, at('twelve'), T.L12); return [P(lerp(13, 12, u), 6, lerp(10, 9, u)), P(0, 10.5, -1), 20]; });
// S13: echo of the first frame at dusk: cars on the high road; cut on "fifteen" to pull out and show the arch; label 215
shot(T.L12 - .02, S, (t) => { const u = easeOut(lin2(t, T.L12, T.fifteen)); return [P(lerp(-20, -21.5, u), lerp(14.6, 15, u), lerp(16, 17.5, u)), P(-27, 14.2, 0), 16]; }, { sky: 'dusk' });
shot(T.fifteen - .05, S, (t) => { const u = easeOut(lin2(t, T.fifteen, DUR)); return [P(lerp(-30, -32, u), lerp(17, 18, u), lerp(40, 52, u)), P(lerp(-20, -8, u), 13.5, 0), 50]; }, { sky: 'dusk' });

// ============================================================ labels and caption colour
label('151 feet', T.feet - .3, T.L2 - .1);
label('Arch: 1931', T.arch, T.L4 - .1);
label('+64 feet', at('sixty-four') - .2, T.L8 - .1);
label('20 ft squares', T.squares - .2, T.L10 - .1);
label('1,200 ft ships', at('twelve') - .2, T.L12 - .1);
label('215 feet', T.fifteen - .3, DUR);
emph(['above', 1], 'tall', ['arch', 1], 'both', 'squares', 'middle');
