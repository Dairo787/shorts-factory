// "The Canal That Runs on Rain": the Panama Canal's Gatun Locks lift a ship 85 feet with no pumps. Steel gates shut it in a
// concrete chamber, valves open, and water from Gatun Lake (higher up the hill) flows down through culverts and up through
// holes in the floor; gravity alone fills the chamber and lifts the ship; three steps take it to the lake; electric
// locomotives on the walls tow it. On the far side more locks lower it to the sea, and each crossing pours about 52 million
// gallons of fresh water into the ocean. Only rain refills the lake; in 2023 the rain failed, the lake sank, and daily crossings
// were cut to as few as 22. The same lake supplies about half of Panama's people. Every ship is lifted by rain.
// Sets: HOOK (a copy of the lock, the ship rising in the top chamber; also the closing echo), LOCK (sea -> three chambers ->
// lake; the near wall turns see-through for the x-ray of the culvert), DOWN (the far-side lock: the ship lowered to the sea and
// the water running out), LAKE (the lake with rain, the drought, and a little town fed by a pipe).
// Claim-safe picture choices (writing/02-claim-ledger.md): one lane (the real locks have two side by side); chambers far
// shorter than 1,000 ft; three equal steps of 3 blocks up to the lake (85 ft); the chamber lining assembling on L02 is a picture
// device for "a concrete box"; one culvert in the near wall and a few rows of floor holes stand for the real culverts and 100
// holes; locomotives are plain blocky engines with tow lines; plain ships with coloured container blocks, no names, flags or
// lettering; houses and the water tower carry no signs; the only person is one generic worker on the lock wall.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, lin, easeIO, easeOut, hash2, V, M, WM, TX, solid, basic, lam, wmat, B, box,
  inst, group, each, puffs, set, terrain, trees, build, cuboid, person, walk, path, pathAt, shot, label, emph, shake, boxGeo, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const keys = (K) => (t) => { if (t <= K[0][0]) return K[0][1]; for (let n = 1; n < K.length; n++) if (t <= K[n][0]) return lerp(K[n - 1][1], K[n][1], (K[n][2] || easeIO)((t - K[n - 1][0]) / Math.max(1e-3, K[n][0] - K[n - 1][0]))); return K[K.length - 1][1]; };

// ------------------------------------------------------------ timing (word anchors)
const T = {
  L1: L(1), shut: at('shut'), inside: at('inside'), box: at('box', 1, true), concrete: at('concrete'),
  L2: L(2), pouring: at('pouring'), holes: at('holes'),
  L3: L(3), gatun: at('gatun'), high: at('high'), L4: L(4), lifting: at('lifting'),
  L5: L(5), gates2: at('gates', 2), onto: at('onto'),
  L6: L(6), lake2: at('lake', 2),
  L7: L(7), lower: at('lower'),
  L8: L(8), fresh: at('fresh'), ocean: at('ocean'),
  L9: L(9), L10: L(10), failed: at('failed'), sank: at('sank'),
  L11: L(11), n22: at('twenty-two'),
  L12: L(12), half: at('half'),
  L13: L(13), lifted: at('lifted'),
};

// ------------------------------------------------------------ materials
const CONC = WM.concrete, CONC2 = wmat(TX.concrete), STEEL = solid('#55606b'), STEELD = solid('#3b444d'), RUST = solid('#7a3a2c');
const HULL = solid('#2f3e52'), HULLR = solid('#8e3328'), WHITE = solid('#ebe8e1'), DARKW = solid('#26303a');
const LOCO = solid('#c9a227'), LOCOD = solid('#3a3a3a');
const WATERM = new THREE.MeshLambertMaterial({ map: TX.water, transparent: true, opacity: .82, depthWrite: false });
const WATERX = new THREE.MeshLambertMaterial({ map: TX.water, transparent: true, opacity: .4, depthWrite: false });
const JET = basic(0x9fdcff, { transparent: true, opacity: .9 });
const CULV = basic(0x2a6ea8, { transparent: true, opacity: .55, depthWrite: false });
const HOLE = basic(0x14202b);
const RAIN = basic(0xcfe6ff, { transparent: true, opacity: .75, depthWrite: false });
const BOXC = ['#b5523b', '#3d6b9c', '#c9a43c', '#4f7f4a', '#8a8f96', '#c77a3a'];

// ------------------------------------------------------------ the lock geometry (x along the canal: sea at -x, lake at +x)
const H = 3, LEV = (k) => k * H;                    // water levels: sea 0, steps 3 and 6, lake 9 (85 ft)
const GL = (j) => -25 + 16 * j;                      // gate lines j = 0 (sea gate) .. 3 (lake gate)
const FLOOR = (k) => LEV(k) - 3;                     // chamber k floor (water 3 deep at its low level)
const TOP = (k) => LEV(k + 1) + 1;                   // chamber k wall top
const CX = (k) => GL(k) + 8;                         // chamber k centre: -17, -1, 15
const WI = 2.5, WO = 5.5;                            // inner and outer wall faces (|z|)

// the ship (faces +x; waterline at y = 0 in the group)
function makeShip(S, flip = false) {
  const p = group(S, 0, 0, 0), g = group(p, 0, 0, 0, flip ? Math.PI : 0);
  B(g, HULLR, -6, -1.2, -1.5, 5, -.4, 1.5);
  B(g, HULL, -6, -.4, -1.5, 5, 1, 1.5);
  B(g, HULLR, 5, -1.2, -1.1, 6, -.4, 1.1); B(g, HULL, 5, -.4, -1.1, 6, 1.2, 1.1); B(g, HULL, 6, -.2, -.6, 6.6, 1.3, .6);
  B(g, WHITE, -6, 1, -1.3, -3.6, 3.4, 1.3); B(g, WHITE, -5.8, 3.4, -1.5, -3.8, 4.1, 1.5);
  B(g, DARKW, -3.62, 3.55, -1.2, -3.55, 3.95, 1.2, { cast: false });
  B(g, STEELD, -5.4, 4.1, -.3, -4.8, 5, .3);
  let n = 0;
  for (let x = -3.2; x < 4.6; x += 1.6) for (let y = 0; y < 2; y++) for (const z of [-.75, .75]) {
    if (y === 1 && hash2(Math.round(x * 10), z > 0 ? 1 : 0, 4) < .3) continue;
    B(g, solid(BOXC[(n++) % BOXC.length]), x, 1 + y * .8, z - .72, x + 1.5, 1.78 + y * .8, z + .72);
  }
  return p;
}

// a lock: walls, floors, gates, water per chamber, sea channel, lake, terrain. o.lev[k](t), o.gate[j](t) 0 closed .. 1 open
function makeLock(S, o) {
  const near = new THREE.MeshLambertMaterial({ map: TX.concrete, transparent: true, opacity: o.xray ? .22 : 1, depthWrite: !o.xray });
  const nearList = [];
  for (let k = 0; k < 3; k++) {
    const x0 = GL(k), x1 = GL(k + 1);
    const built = o.buildLining && k === 0;
    // outer wall body (static), inner lining (built block by block in chamber 0 when asked)
    B(S, CONC, x0, -8, WI + 1, x1, TOP(k), WO);
    nearList.push(B(S, near, x0, -8, -WO, x1, TOP(k), -WI - 1));
    B(S, CONC, x0, -8, -3, x1, FLOOR(k) - 1, 3);
    if (!built) {
      B(S, CONC, x0, FLOOR(k) - 1, WI, x1, TOP(k), WI + 1);
      nearList.push(B(S, near, x0, FLOOR(k) - 1, -WI - 1, x1, TOP(k), -WI));
      B(S, CONC2, x0, FLOOR(k) - 1, -WI, x1, FLOOR(k), WI);
    }
  }
  if (o.buildLining) {
    const k = 0, list = [];
    for (let x = GL(0); x < GL(1); x++) for (let z = -2; z <= 2; z++) list.push({ x: x + .5, y: FLOOR(0) - 1, z: z === 2 ? 2 : z === -2 ? -2 : z, m: 'concrete' });
    for (let y = FLOOR(0); y < TOP(0); y++) for (let x = GL(0); x < GL(1); x++) for (const z of [-3, 3]) list.push({ x: x + .5, y, z, m: 'concrete' });
    build(S, list, o.buildLining);
  }
  // gate heads: slightly taller wall blocks at each gate line
  for (let j = 0; j <= 3; j++) {
    const top = TOP(Math.min(2, j)) + .4;
    for (const sg of [-1, 1]) B(S, sg < 0 ? near : CONC, GL(j) - 1, -8, sg * WI, GL(j) + 1, top, sg * WO).userData.near = sg < 0;
  }
  // floor holes in every chamber (rows of dark squares)
  const holes = [];
  for (let k = 0; k < 3; k++) for (let x = GL(k) + 3; x < GL(k + 1) - 2; x += 2.5) for (const z of [-1.4, 0, 1.4]) holes.push([x, FLOOR(k) + .01, z, .5, .02, .5]);
  inst(S, HOLE, holes, { cast: false });
  // water per chamber (a box whose top follows the level)
  const wat = [0, 1, 2].map((k) => { const m = new THREE.Mesh(boxGeo, o.xray ? WATERX : WATERM); m.renderOrder = 3; S.add(m); m.position.set(CX(k), 0, 0); return m; });
  // sea approach (the set's water ground is the sea); guide walls
  for (const sg of [-1, 1]) B(S, CONC, -44, -3, sg * WI, GL(0) - 1, 1.2, sg * (WI + 1.2));
  // lake: water above the lake gate
  const lake = B(S, WATERM, GL(3) + 1, 0, -60, 140, 1, 60, { cast: false }); lake.renderOrder = 3;
  const lakeLev = o.lakeLev || (() => 9);
  // terrain: the hill the lock climbs (far side), low ground on the near side so side cameras see the lock; jungle trees far side
  if (!o.noTerrain) {
    terrain(S, (i, j) => {
      const az = Math.abs(j);
      if (i < -30) return 0;                                    // sea
      if (i >= GL(3) + 1 && az < 40 && i < 120) return 0;        // lake basin (water box)
      if (az < WO + .5 && i <= GL(3) + 1) return 0;              // the lock itself
      if (i < GL(0) - 1 && az < 5) return 0;                     // approach channel
      const base = i < GL(1) ? 4 : i < GL(2) ? 7 : 10;
      if (j < 0) return j > -9 ? base : 1;                       // near side: a narrow berm, then low ground
      return base + (az > 12 ? Math.floor(hash2(i >> 2, j >> 2, 3) * 3) : 0) + (az > 24 ? 2 : 0);
    }, { x0: -32, x1: 60, z0: -60, z1: 60 });
    const tl = [];
    for (let n = 0; n < 60; n++) { const x = -28 + hash2(n, 1, 7) * 84, z = 12 + hash2(n, 3, 7) * 40; if (x > GL(3) && z < 42) continue; const base = x < GL(1) ? 4 : x < GL(2) ? 7 : 10; tl.push([Math.round(x), Math.round(z), base + (z > 12 ? 1 : 0) + (z > 24 ? 2 : 0), 4 + Math.floor(hash2(n, 4, 7) * 3)]); }
    trees(S, tl);
  }
  // gates: two leaves per gate line, hinged at the walls; closed = a shallow V pointing upstream, open = along the wall
  const leaves = [];
  for (let j = 0; j <= 3; j++) for (const sg of [-1, 1]) {
    const bottom = FLOOR(Math.max(0, j - 1)) - (j === 0 ? 0 : 0), topY = (j === 0 ? LEV(0) + H : LEV(j)) + .6;
    const hinge = group(S, GL(j), 0, sg * WI);
    const len = WI / Math.cos(.3) + .05;
    B(hinge, STEEL, 0, bottom, -.2, len, topY, .2);
    B(hinge, STEELD, 0, topY - .25, -.25, len, topY, .25);
    for (let y = bottom + 1.5; y < topY - .5; y += 1.5) B(hinge, STEELD, 0, y, -.24, len, y + .18, .24, { cast: false });
    hinge.userData = { j, sg };
    leaves.push(hinge);
  }
  each((t) => {
    for (const h of leaves) { const { j, sg } = h.userData, k = easeIO(clamp(o.gate[j](t), 0, 1)); h.rotation.y = sg * lerp(Math.PI / 2 - .3, 0, k) * -1; }
    wat.forEach((m, k) => { const y0 = FLOOR(k), y1 = o.lev[k](t) - .15; m.scale.set(16, Math.max(.01, y1 - y0), 2 * WI - .02); m.position.y = (y0 + y1) / 2; });
    const ly = lakeLev(t); lake.scale.y = ly - .15; lake.position.y = (ly - .15) / 2;
  });
  return { near, nearList };
}
// hinge rotation note: leaf geometry runs along +x from the hinge; rotating by -sg*(PI/2 - .3) swings it across the channel
// so the two leaves meet near z = 0 slightly upstream (+x) of the gate line; at 0 they lie along the walls pointing upstream.

const levelAt = (lev, x, t) => { if (x < GL(0)) return 0; if (x < GL(1)) return lev[0](t); if (x < GL(2)) return lev[1](t); if (x < GL(3)) return lev[2](t); return 9; };
function locomotives(S, shipX, lev, tAlive) {
  const loc = [-4.5, 4.5].flatMap((dx) => [-1, 1].map((sg) => {
    const g = group(S, 0, 0, 0);
    B(g, LOCO, -1.1, 0, -.6, 1.1, .9, .6); B(g, LOCO, -.5, .9, -.55, .6, 1.6, .55); B(g, DARKW, -.52, 1.15, -.57, .62, 1.45, .57, { cast: false });
    B(g, LOCOD, -1.2, -.1, -.65, 1.2, .1, .65);
    return { g, dx, sg };
  }));
  each((t) => {
    const sx = shipX(t), on = tAlive(t);
    for (const L0 of loc) {
      const x = clamp(sx + L0.dx, GL(0) - 1.5, GL(3) - 1), k = x < GL(1) ? 0 : x < GL(2) ? 1 : 2;
      L0.g.visible = on;
      L0.g.position.set(x, TOP(k), L0.sg * 4);
    }
  });
}

// ============================================================ LOCK: the main set
const S = set({ sky: 'day', ground: 'water', fog: [160, 520] });
// chamber 0: lining assembles on L02; fills L03-L05 (gravity); chamber 1 fills on L07; chamber 2 fills on L07
const f0 = [T.pouring, LE(4)], f1 = [T.L6 + .15, T.L6 + 1.2], f2 = [T.L6 + 2.3, T.lake2];
const LEVS = [
  (t) => LEV(0) + H * easeIO(lin(f0[0], f0[1], t)),
  (t) => LEV(1) + H * easeIO(lin(f1[0], f1[1], t)),
  (t) => LEV(2) + H * easeIO(lin(f2[0], f2[1], t)),
];
const G = [
  (t) => 1 - lin(T.inside, T.box, t),                                      // sea gate closes behind the ship
  (t) => lin(T.gates2 - .2, T.onto, t) - lin(T.L6 - .1, T.L6 + .2, t),        // opens onto the next step, shuts again
  (t) => lin(T.L6 + 1.2, T.L6 + 1.5, t) - lin(T.L6 + 2.0, T.L6 + 2.3, t),
  (t) => lin(T.lake2 - .1, T.lake2 + .6, t),                                // top gates open onto the lake
];
const lockA = makeLock(S, { lev: LEVS, gate: G, buildLining: { t0: T.L1 - .1, t1: T.shut + .2, dust: 3, h0: 3 } });
const ship = makeShip(S);
const shipX = keys([[T.L1, -46], [T.inside, CX(0), easeOut], [T.onto - .2, CX(0)], [T.L6 - .15, CX(1)], [T.L6 + 1.3, CX(1)], [T.L6 + 2.0, CX(2)],
  [T.lake2 + .4, CX(2)], [T.lake2 + 6, 44, (k) => k]]);
each((t) => { const x = shipX(t); ship.position.set(x, levelAt(LEVS, x, t), 0); });
locomotives(S, shipX, LEVS, (t) => t > T.inside);
// ============================================================ XR: the x-ray of the same lock (near wall see-through, plain backdrop)
const XR = set({ bg: 0x22364a, ground: null, fog: [200, 600] });
makeLock(XR, { lev: LEVS, gate: G, noTerrain: true, xray: true });
B(XR, WATERM, -90, -3, -30, GL(0) - 1, -.15, 30, { cast: false }).renderOrder = 3;
const shipX2 = makeShip(XR);
each((t) => { const x = shipX(t); shipX2.position.set(x, levelAt(LEVS, x, t), 0); });
// water jets up through the floor holes of chamber 0 (L03), and flow cubes down the culvert in the near wall (L03-L05)
const jets = [];
for (let x = GL(0) + 3; x < GL(1) - 2; x += 2.5) for (const z of [-1.4, 0, 1.4]) jets.push({ x, z, ph: hash2(Math.round(x * 3), Math.round(z * 3), 1) });
const jetIM = new THREE.InstancedMesh(boxGeo, JET, jets.length * 4); jetIM.frustumCulled = false; XR.add(jetIM);
const culvert = path([V(34, 6, -4), V(GL(3) + 2, 6, -4), V(GL(3) - 1, 1, -4), V(GL(2), 1, -4), V(GL(2) - 1, -2, -4), V(GL(1), -2, -4), V(GL(1) - 1, -4.5, -4), V(GL(0) + 1, -4.5, -4)]);
{ const pts = []; for (let s = 0; s <= culvert.L; s += .5) { const p = pathAt(culvert, s); pts.push([p.x, p.y, p.z, .9, .9, .9]); } const cim = inst(XR, CULV, pts, { cast: false, receive: false }); cim.renderOrder = 4; }
const FLOW = 70, flowIM = new THREE.InstancedMesh(boxGeo, JET, FLOW); flowIM.frustumCulled = false; XR.add(flowIM); flowIM.renderOrder = 5;
each((t, sh) => {
  const fl = smooth(f0[0] - .2, f0[0] + .3, t) * (1 - smooth(f0[1] - .6, f0[1], t));
  jets.forEach((j, n) => { for (let q = 0; q < 4; q++) {
    const u = ((t * 1.6 + j.ph + q / 4) % 1), lv = LEVS[0](t), h = (lv - FLOOR(0)) * u;
    if (fl <= 0.01) { jetIM.setMatrixAt(n * 4 + q, ZERO); continue; }
    const s = .35 * fl * (1 - u * .5); jetIM.setMatrixAt(n * 4 + q, m4.compose(v4.set(j.x + (q - 1.5) * .05, FLOOR(0) + .2 + h, j.z), q4.identity(), s4.set(s, s * 1.4, s)));
  } });
  jetIM.instanceMatrix.needsUpdate = true;
  const on = fl > .01;
  for (let n = 0; n < FLOW; n++) { if (!on) { flowIM.setMatrixAt(n, ZERO); continue; } const s = ((t * 7 + n * culvert.L / FLOW) % culvert.L); const p = pathAt(culvert, s); flowIM.setMatrixAt(n, m4.compose(v4.copy(p), q4.identity(), s4.set(.5, .5, .5))); }
  flowIM.instanceMatrix.needsUpdate = true;
});
// the queue of ships waiting at sea (L13 only)
const queue = [];   // picture only: ships waiting at the sea entrance (ledger C21)
for (let n = 0; n < 6; n++) { const q = makeShip(S); q.position.set(-62 - n * 17, 0, (n % 2 ? 1 : -1) * 3.5); queue.push(q); }
each((t) => queue.forEach((q, n) => { q.visible = t > T.L11 - .05; }));
// one worker at a valve house on the wall (L03)
const worker = person({ scale: .5 }); worker.position.set(-21, TOP(0), 4.2); worker.rotation.y = -Math.PI / 2; S.add(worker);
B(S, solid('#d8d2c4'), -23.5, TOP(0), 3.4, -21.8, TOP(0) + 1.6, 5.4);

// ============================================================ HOOK: the ship rising in the top chamber (L01 and the echo L15)
const HK = set({ sky: 'day', ground: 'water', fog: [160, 520] });
const hk = (t) => t < T.L13 ? easeIO(lin(0, LE(0) + .4, t)) : easeIO(lin(T.L13, DUR - .4, t));
const HLEVS = [() => LEV(1), () => LEV(2), (t) => LEV(2) + H * hk(t)];
makeLock(HK, { lev: HLEVS, gate: [() => 0, () => 0, () => 0, () => 0] });
const shipH = makeShip(HK);
each((t) => shipH.position.set(CX(2), HLEVS[2](t), 0));
locomotives(HK, () => CX(2), HLEVS, () => true);
const shipH2 = makeShip(HK); shipH2.position.set(CX(0) + 1, LEV(1), 0);   // the next ship waiting a step below

// rain (instanced streaks around a centre, falling), for tagged shots
function rain(Sx, cx, cy, cz, R, show) {
  const N = 260, drops = Array.from({ length: N }, (_, n) => ({ x: cx + (hash2(n, 1, 9) - .5) * 2 * R, z: cz + (hash2(n, 2, 9) - .5) * 2 * R, ph: hash2(n, 3, 9) }));
  const im = new THREE.InstancedMesh(boxGeo, RAIN, N); im.frustumCulled = false; Sx.add(im);
  each((t, sh) => { const on = show(t, sh); drops.forEach((d, n) => { if (!on) { im.setMatrixAt(n, ZERO); return; } const u = (t * .9 + d.ph) % 1; im.setMatrixAt(n, m4.compose(v4.set(d.x, cy + 18 - u * 22, d.z), q4.identity(), s4.set(.08, .9, .08))); }); im.instanceMatrix.needsUpdate = true; });
}
rain(HK, CX(2), 6, 0, 18, (t, sh) => sh && sh.tag === 'echo');

// ============================================================ DOWN: the far side, lowered to the sea
const DN = set({ sky: 'day', ground: 'water', fog: [160, 520] });
const d0 = [T.L7 - .3, T.ocean - .4];
const DLEVS = [(t) => LEV(1) - H * easeIO(lin(d0[0], d0[1], t)), () => LEV(1), () => LEV(2)];
makeLock(DN, { lev: DLEVS, gate: [(t) => lin(T.ocean - .3, LE(8) + .3, t), () => 0, () => 0, () => 0] });   // opens only once the levels match
const shipD = makeShip(DN, true);
const shipDX = keys([[LE(8), CX(0)], [LE(8) + 8, CX(0) - 26, (k) => k]]);
each((t) => { const x = shipDX(t); shipD.position.set(x, x < GL(0) ? 0 : DLEVS[0](t), 0); });
locomotives(DN, shipDX, DLEVS, () => true);
// the drained water bursting out at the sea end into the ocean (L09-L10)
const OUTN = 150, outIM = new THREE.InstancedMesh(boxGeo, JET, OUTN); outIM.frustumCulled = false; DN.add(outIM);
const outs = Array.from({ length: OUTN }, (_, n) => ({ ph: hash2(n, 1, 5), z: (hash2(n, 2, 5) - .5) * 14, v: 6 + hash2(n, 3, 5) * 6, side: hash2(n, 4, 5) < .5 ? -1 : 1 }));
each((t) => {
  const on = smooth(d0[0], d0[0] + .4, t) * (1 - smooth(d0[1] - .3, d0[1] + .2, t));   // the chamber drains through its culverts
  outs.forEach((o, n) => {
    if (on < .02) { outIM.setMatrixAt(n, ZERO); return; }
    const u = (t * .8 + o.ph) % 1, x = GL(0) - 2 - u * o.v * 1.6, y = .3 + Math.sin(u * Math.PI) * 1.4, z = o.side * (WI + 2) + o.z * u * .6, s = .55 * on * (1 - u * .6);
    outIM.setMatrixAt(n, m4.compose(v4.set(x, y, z), q4.identity(), s4.set(s, s, s)));
  });
  outIM.instanceMatrix.needsUpdate = true;
});
// outlet mouths at the sea end of each wall
for (const sg of [-1, 1]) B(DN, HOLE, GL(0) - 1.05, -.6, sg * (WI + 1.4), GL(0) - 1, .6, sg * (WI + 2.6), { cast: false });

// ============================================================ LAKE: rain, the drought, the town
const LK = set({ sky: 'day', ground: 'grass', fog: [160, 560] });
const lakeK = keys([[T.L9, 6], [LE(9) + .3, 6.6], [T.failed, 6.6], [T.sank + 1.2, 3.2], [DUR, 3.2]]);
const R2 = (i, j) => (i / 34) ** 2 + (j / 22) ** 2;
terrain(LK, (i, j) => { const r = R2(i, j); if (r < 1.2) return Math.max(1, Math.round(1 + 6.5 * Math.max(0, (Math.sqrt(r) - .45) / .65))); return 0; }, { x0: -42, x1: 42, z0: -30, z1: 30, top: 'sand', fill: 'dirt' });
terrain(LK, (i, j) => { const r = R2(i, j); if (r >= 1.2) return 8 + Math.floor(hash2(i >> 2, j >> 2, 8) * 3) + (r > 2 ? 1 : 0); return 0; }, { x0: -70, x1: 70, z0: -55, z1: 55 });
const lakeW = B(LK, WATERM, -40, 0, -28, 40, 1, 28, { cast: false }); lakeW.renderOrder = 3;
each((t) => { const y = lakeK(t); lakeW.scale.y = y; lakeW.position.y = y / 2; });
{ const tl = []; for (let n = 0; n < 70; n++) { const a = hash2(n, 1, 3) * Math.PI * 2, rr = 1.35 + hash2(n, 2, 3) * .9, x = Math.round(Math.cos(a) * 34 * rr), z = Math.round(Math.sin(a) * 22 * rr); if (x > 20 && z < -10) continue; tl.push([x, z, 8 + (R2(x, z) > 2 ? 1 : 0) + Math.floor(hash2(x >> 2, z >> 2, 8) * 3), 4 + Math.floor(hash2(n, 3, 3) * 3)]); } trees(LK, tl); }
rain(LK, 0, 6, 0, 30, (t, sh) => sh && sh.tag === 'rain');
// the town (south-east shore): houses assemble block by block on L14, a pipe from the lake to a water tower
const town = [];
const houses = [[30, -26], [36, -24], [33, -32], [40, -30], [27, -33], [44, -25], [38, -37]];
houses.forEach(([hx, hz], n) => {
  const base = 8 + Math.floor(hash2(hx >> 2, hz >> 2, 8) * 3) + (R2(hx, hz) > 2 ? 1 : 0);
  const col = ['#d8c9a8', '#c98f6b', '#e2dccb', '#a8b9c7'][n % 4];
  for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) if (y === 0 || x !== 1 || z !== 1) town.push({ x: hx + x, y: base + y, z: hz + z, m: col });
  for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) town.push({ x: hx + x, y: base + 2, z: hz + z, m: 'roof' });
});
build(LK, town, { t0: T.L12, t1: T.half + .2, dust: 3, h0: 3 });
const towerBase = 8 + Math.floor(hash2(48 >> 2, -32 >> 2, 8) * 3) + 1;
B(LK, STEELD, 47.2, towerBase, -33.8, 47.6, towerBase + 5, -33.4); B(LK, STEELD, 49.4, towerBase, -33.8, 49.8, towerBase + 5, -33.4);
B(LK, STEELD, 47.2, towerBase, -31.6, 47.6, towerBase + 5, -31.2); B(LK, STEELD, 49.4, towerBase, -31.6, 49.8, towerBase + 5, -31.2);
B(LK, solid('#9fb3c0'), 46.6, towerBase + 5, -34.4, 50.4, towerBase + 7.5, -30.6);
const pipe = path([V(26, 5, -18), V(30, 9.6, -21), V(40, 10.4, -28), V(46, 10.6, -32), V(48.5, towerBase + 5.2, -32.5)]);
{ const pts = []; for (let s = 0; s <= pipe.L; s += .5) { const p = pathAt(pipe, s); pts.push([p.x, p.y, p.z, .6, .6, .6]); } inst(LK, STEEL, pts); }
const pflow = new THREE.InstancedMesh(boxGeo, JET, 30); pflow.frustumCulled = false; LK.add(pflow);
each((t) => { const on = t > T.L12 + .3; for (let n = 0; n < 30; n++) { if (!on) { pflow.setMatrixAt(n, ZERO); continue; } const s = (t * 6 + n * pipe.L / 30) % pipe.L, p = pathAt(pipe, s); pflow.setMatrixAt(n, m4.compose(v4.set(p.x, p.y + .45, p.z), q4.identity(), s4.set(.35, .35, .35))); } pflow.instanceMatrix.needsUpdate = true; });

// ============================================================ shots
const P = (x, y, z) => V(x, y, z);
shot(0, HK, [[4, 36, -17], [15.5, 6.5, 0]], [[5, 35, -16], [15.5, 7, 0]], { ease: 'inout' });                          // S01 ship rising in the top chamber, lake behind
shot(at('panama'), HK, [[-50, 26, -34], [4, 4, 0]], [[-47, 26, -32], [5, 4.5, 0]]);                                    // S01b side: three steps up to the lake
shot(T.L1, S, [[-62, 7, -12], [-22, 1.5, 0]], [[-56, 7.5, -11], [-20, 1.5, 0]]);                                     // S02 sea end: the box assembles, the ship sails in
shot(T.concrete, S, [[-30, 13, -14], [-17, 1, 0]], [[-29, 13, -13], [-18, 1, 0]]);                                   // S02b gates swing shut
shot(T.L2, XR, [[-19, 2, -34], [-17, -1, 0]], [[-17, 2.5, -33], [-17, -.5, 0]]);                   // S03 x-ray: water up through the floor
shot(T.holes, XR, [[-14, 2, -9], [-17, -3, 0]], [[-14.5, 2.5, -9], [-17, -2.8, 0]]);                                   // S03b down on the holes
shot(T.L3, XR, [[-24, 20, -60], [4, 2, 0]], [[-21, 20.5, -58], [5, 2.5, 0]]);                         // S04 wide: lake up the hill, the culvert
shot(T.high, XR, [[8, 12, -32], [26, 4, 0]], [[10, 12.5, -31], [27, 4.5, 0]]);                         // S04b the intake at the lake
shot(T.L4, XR, [[-17, 5, -38], [-17, 1.5, 0]], [[-17, 6, -37], [-17, 2.5, 0]]);                       // S05 side: the ship rises
shot(T.L5, S, (t) => { const x = shipX(t); return [P(x - 9, TOP(0) + 6, -12), P(x + 1, TOP(0) + 1, -3), 20]; });     // S06 a locomotive on the wall
shot(T.gates2, S, [[9, 15, .5], [-10, 3, 0]], [[8, 15, .5], [-10, 3, 0]]);                                            // S06b gates ahead open
shot(T.L6, S, [[-40, 28, -36], [8, 5, 0]], [[-37, 28, -34], [9, 5.5, 0]]);                                                // S07 wide side: the steps fill one by one
shot(at('way'), S, [[38, 26, 5], [15, 7, 0]], [[37, 26, 6], [16, 7, 0]]);                                             // S07b the top gates open onto the lake
shot(T.L7, DN, [[-42, 11, -16], [-17, 1.5, 0]], [[-41, 10, -15], [-17, .5, 0]]);                                     // S08 far side: lowered toward the sea
shot(at('down', 2), DN, [[-27, 15, -1], [-15, 0, 0]], [[-27, 14.5, -1], [-15, -.5, 0]]);                         // S08b down the chamber: sinking with the water
shot(T.L8, DN, [[-44, 3.5, -14], [-27, .5, 0]], [[-45, 3.5, -13], [-28, .5, 0]]);                                     // S09 the water runs out of the culverts into the ocean
shot(T.fresh, DN, [[-70, 26, -32], [-34, 0, 0]], [[-72, 27, -30], [-36, 0, 0]]);                                      // S09b wide: the gates open, gallons into the sea
shot(T.L9, LK, [[-8, 15, -46], [0, 5, 0]], [[-6, 14, -44], [0, 5, 0]], { tag: 'rain', sky: 'grey' });                 // S10 rain on the lake
shot(T.L10, LK, [[0, 30, -60], [0, 2, -4]], [[0, 29, -58], [0, 2, -4]]);                                            // S11 the lake sinks, banks show
shot(at('rains'), LK, [[6, 20, -34], [-12, 2, -8]], [[5, 19.5, -33], [-12, 1.5, -8]]);                            // S11b the shore as the lake sinks
shot(T.L11, S, [[-40, 34, -50], [-90, 0, 0]], [[-44, 34, -50], [-92, 0, 0]]);                                         // S12 ships waiting at sea
shot(at('ships'), S, [[-46, 10, -26], [-80, 1.5, 0]], [[-48, 10, -25], [-82, 1.5, 0]]);                            // S12b the queue, low
shot(T.L12, LK, [[26, 24, -66], [36, 10, -30]], [[27, 24, -64], [36, 10, -30]]);                                         // S13 the town assembles
shot(T.half, LK, [[2, 26, -66], [30, 7, -24]], [[4, 26, -64], [30, 7, -24]]);                                          // S13b the pipe from the lake to the town
shot(T.L13, HK, [[4, 36, -17], [15.5, 6.5, 0]], [[5, 35, -16], [15.5, 7, 0]], { sky: 'grey', tag: 'echo' });            // S14 echo of the first frame, in rain
shot(T.lifted, HK, [[2, 22, -22], [15, 8, 0]], [[3, 22, -21], [15, 8.5, 0]], { sky: 'grey', tag: 'echo' });         // S14b closer: lifted by rain

// ------------------------------------------------------------ labels and caption colour
label('85 feet', at('eighty-five'), LE(0));
label('Gatun Lake', T.gatun, LE(3));
label('3 steps', T.L6 + .2, LE(6));
label('52 million gallons', at('fifty-two'), LE(8));
label('2023', at('rains'), LE(10));
label('22 a day', T.n22, LE(11));
label('Half of Panama', T.half, LE(12));
emph('pump', 'box', 'holes', 'gravity', 'locomotives', 'ocean', ['rain', 1], 'sank', ['rain', 2]);
