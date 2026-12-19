// "A Pig Nearly Started A War" (San Juan Island, 1859): the owner-approved comparison reel (2026-12-11) rebuilt on the engine.
// The worked example for the daily writer: four sets (farm, map table, shore, island), each animated by one each(t) function,
// and 16 shots cut on spoken words. Every time is a word anchor (at, lineStart), never fixed seconds.
// Tone rules: the pig is never hit on screen, no blood or wound; one rifle puff only; no flags, badges, names or signs.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, UP, lam, basic, T, uvs, box, plane, cyl, prism,
  flatShape, inside, group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, pig, sheep, bird, cabin, tent, fence, ship, rowboat, cannon,
  notice, rifle, telescope, puff, weather, crowd, mapTable, shot, flash, label, emph } = window.LP;

// ------------------------------------------------------------ word anchors used more than once
const SHOT = at('shot'), PIG = at('pig'), STAMP = at('ruled');
const L = (i) => lineStart(i);   // line starts (0 = first line)

// ============================================================ SET 1: the farm (shots 1, 2, 5, 6, 16)
const FARM = set({ sky: 'day', fog: [18, 80], ground: 'grass' });
plane(FARM, 11.5, 9.2, lam({ map: T.soil }), 0, 0.02, 0.2, -PI / 2, 0, 4, 3, 5, 4);
{ const rm = lam({ map: T.ridge }), leafA = lam(0x4f8a34), leafB = lam(0x5e9a3c), pg = new THREE.IcosahedronGeometry(0.16, 0);
  for (let r = -6; r <= 6; r++) { if (r === 0) continue;   // potato rows run toward the fence; the pig stands in the furrow at x = 0
    const x = r * 0.8 - Math.sign(r) * 0.4;
    const rb = new THREE.Mesh(uvs(new THREE.BoxGeometry(0.42, 0.2, 8.6, 1, 1, 5), 1, 5), rm); rb.position.set(x, 0.1, 0.3); FARM.add(rb);
    for (let z = -3.7; z <= 4.4; z += 0.78) { const m = new THREE.Mesh(pg, rnd() > .5 ? leafA : leafB); m.position.set(x + (rnd() - .5) * 0.08, 0.28, z + (rnd() - .5) * 0.2); m.scale.set(1 + rnd() * .3, 0.7 + rnd() * .3, 1 + rnd() * .3); m.rotation.y = rnd() * 3; FARM.add(m); } } }
const FZ = -4.3;   // the split-rail fence behind the field
fence(FARM, -9, FZ, 9, FZ);
const CAB = cabin(FARM, -6.4, -8.2);   // log cabin, door on +z
const DOOR = V(-6.4 + 0.42, 0, -8.2 + 1.8 + 0.07);
const note = group(FARM, DOOR.x, 1.5, DOOR.z + 0.01);   // the notice pinned to the door (pivot on its top edge so it can flap)
notice(note, 0, -0.3, 0.005);
// the company farm to the right: plain plank barn, a sheep pen, three sheep (no sign, no name, no flag)
{ const bx = 10.5, bz = -8, wall = new THREE.Mesh(uvs(new THREE.BoxGeometry(5, 3, 4), 3.5, 2), lam({ map: T.plank })); wall.position.set(bx, 1.5, bz); FARM.add(wall);
  prism(FARM, 4.5, 1.7, 5.6, lam(0x6a4a34), bx, 3, bz, PI / 2); box(FARM, 1.6, 2.1, 0.06, lam(0x5a3c26), bx - 0.6, 1.05, bz + 2.03);
  for (const s of [-1, 1]) box(FARM, 1.6, 0.08, 0.04, lam(0xd8ccb0), bx - 0.6, 1.05, bz + 2.07, 0, 0, s * 0.92); }
fence(FARM, 6.9, -4.8, 11.5, -4.8); fence(FARM, 11.5, -4.8, 11.5, -1.6); fence(FARM, 11.5, -1.6, 6.9, -1.6); fence(FARM, 6.9, -1.6, 6.9, -4.8);
const sheepAll = [[8.2, -3.6, 0.4], [9.6, -2.6, -0.3], [10.4, -3.8, 0.9]].map(([x, z, ry]) => { const s = sheep(FARM); s.g.position.set(x, 0, z); s.g.rotation.y = ry; return { ...s, ry }; });
forest(FARM, [...scatter(70, -35, 35, -36, -10, [1.4, 2.7], (x, z) => !(Math.abs(x + 6.4) < 4 && z > -12) && !(Math.abs(x - 10.5) < 4.5 && z > -12)),
  ...scatter(40, 16, 36, -10, 16, [1.3, 2.5]), ...scatter(40, -36, -16, -10, 16, [1.3, 2.5]), ...scatter(26, -30, 30, 14, 34, [1.4, 2.6])]);
// the pig faces +x, tips onto its side away from the camera on "pig" (no wound, no blood, ever)
const P = pig(FARM); P.g.rotation.y = 0.27;
const clods = []; { const cm = lam(0x5a3a20), cg = new THREE.BoxGeometry(0.05, 0.05, 0.05);
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(cg, cm); FARM.add(m); clods.push({ m, ph: rnd(), dx: 0.05 + rnd() * 0.25, dz: (rnd() - .5) * 0.5, h: 0.2 + rnd() * 0.25 }); } }
// the farmer (Lyman Cutlar: a generic settler, not a portrait) with his rifle
const farmer = person({ ...OUTFIT.settler, beard: true }); FARM.add(farmer.g);
const gun = rifle(farmer.g);
const FENCE_SPOT = V(-3.2, 0, FZ + 0.55), FACE_PIG = Math.atan2(3.2, -(FZ + 0.55));
function farmerPose(aim, kick) {   // aim 0 = rifle held low across the body, 1 = at the shoulder pointing forward
  gun.position.set(lerp(-0.02, -0.14, aim), lerp(1.0, 1.47, aim), lerp(0.3, 0.2, aim));
  gun.rotation.set(lerp(0.75, 0, aim) - kick * 0.25, lerp(0.45, 0, aim), 0);
  farmer.arms[0].rotation.set(lerp(-0.5, -1.1, aim) - kick * 0.2, 0, lerp(0.3, 0.5, aim));
  farmer.arms[1].rotation.set(lerp(-0.75, -1.45, aim) - kick * 0.2, 0, lerp(-0.35, -0.38, aim));
}
const MUZZLE = (() => { farmer.g.position.copy(FENCE_SPOT); farmer.g.rotation.y = FACE_PIG; farmerPose(1, 0); farmer.g.updateMatrixWorld(true); return gun.localToWorld(V(0, 0.03, 0.95)); })();
// one puff on "shot"; it hangs until "war", then drifts off
puff(FARM, MUZZLE.x, MUZZLE.y, MUZZLE.z, SHOT, { hold: at('war') - SHOT, dir: [Math.sin(FACE_PIG), Math.cos(FACE_PIG)] });
const robin = bird(FARM); robin.g.scale.setScalar(1.8);
const PERCH = V(-0.9, 1.03, FZ + 0.06);
each((t) => {
  // pig: roots (head nods, clods flick) until "pig", then tips over and lies still
  const tip = smooth(PIG, PIG + 0.38, t), settle = t > PIG + 0.38 ? 0.06 * Math.sin((t - PIG - 0.38) * 22) * Math.exp(-(t - PIG - 0.38) * 9) : 0;
  P.tip.rotation.x = -(tip * PI / 2 * 0.97 + settle);
  P.head.rotation.z = tip > 0 ? -0.1 : -0.32 + 0.2 * Math.sin(t * 2 * PI * 2.6);
  for (const e of P.eyes) e.scale.y = tip > 0.9 ? 0.3 : 1;
  for (const c of clods) { const k = ((t * 1.6 + c.ph) % 1); c.m.visible = t < PIG; c.m.position.set(0.78 + c.dx * k * 2, 0.05 + 4 * c.h * k * (1 - k), c.dz * k); c.m.rotation.set(k * 5, k * 3, 0); }
  // farmer: at the fence with the rifle (lines 1-2), at his cabin door (line 3, from "and"), otherwise gone
  const atFence = t < L(2), atDoor = t >= at('and', 3) && t < L(3);
  farmer.g.visible = atFence || atDoor; gun.visible = atFence;
  if (atFence) {
    farmer.g.position.copy(FENCE_SPOT); farmer.g.rotation.y = FACE_PIG; walkPose(farmer, t, false);
    const up = smooth(-0.5, 0.8, t), down = smooth(at('war') + 0.1, at('war') + 0.75, t);
    const kick = t > SHOT && t - SHOT < 0.4 ? Math.exp(-(t - SHOT) * 10) : 0;
    farmerPose(up * (1 - down), kick); farmer.head.rotation.set(down * 0.18, down * 0.25, 0);
  }
  if (atDoor) {   // faces the door; steps back on "arrest"
    const toDoor = Math.atan2(DOOR.x + 5.0, DOOR.z + 5.6), back = smooth(at('arrest') - 0.05, at('arrest') + 0.45, t);
    farmer.g.position.set(-5.0 + back * 0.55 * Math.sin(toDoor + PI), 0, -5.6 + back * 0.55 * Math.cos(toDoor + PI));
    farmer.g.rotation.y = toDoor + back * 0.35; walkPose(farmer, t, back > 0.02 && back < 0.98, 2.2);
    farmer.arms[1].rotation.x = -0.25 * (1 - back); farmer.head.rotation.set(-0.12 + back * 0.2, 0, 0);
  }
  // the notice flaps from "threatened"; sheep turn their heads on "company"
  const th = at('threatened'); note.rotation.x = t > th ? (0.28 + 0.22 * Math.sin((t - th) * 11)) * (0.6 + 0.4 * Math.sin(t * 3.1)) : 0;
  sheepAll.forEach((s, i) => { const k = smooth(at('company') + i * 0.08, at('company') + i * 0.08 + 0.3, t); s.head.rotation.y = lerp(0, 0.9 - s.ry * 0.8, k); s.head.rotation.z = 0.15 * Math.sin(t * 2 + i); });
  // a bird lands on the empty fence rail on "War" (last line)
  const land = at('war', 2), fly = lin(land - 0.7, land, t);
  robin.g.visible = t > land - 0.7;
  const hop = t > land ? 0.05 * Math.abs(Math.sin((t - land) * 9)) * Math.exp(-(t - land) * 4) : 0;
  robin.g.position.set(lerp(PERCH.x - 1.6, PERCH.x, fly), PERCH.y + (1 - fly) * (1 - fly) * 1.6 + hop, PERCH.z + (1 - fly) * 1.2);
  robin.g.rotation.y = t > land ? lerp(0, 0.9, smooth(land + 0.4, land + 0.8, t)) : -0.3;
  for (const w of robin.wings) w.w.rotation.x = w.s * (fly < 1 ? 0.9 * Math.sin(t * 40) : 0.1);
});

// ============================================================ SET 2: the strait map (shots 3-4 top-down, 14-15 on the desk)
const M = mapTable({ w: 6.4, h: 10.4 });
const ISLE = [[-1.2, -4.2], [0.2, -4.6], [1.3, -3.6], [1.7, -1.8], [2.2, 0], [2.0, 1.8], [1.4, 3.2], [2.4, 4.4], [1.0, 4.8], [-0.4, 4.0], [-1.6, 2.6], [-2.0, 0.6], [-2.4, -1.2], [-2.0, -3.0]];
const isleAt = (k, dx = 0, dz = 0) => ISLE.map(([x, z]) => [x * k + dx, z * k + dz]);
// west and east land masses, ragged edges, unlabelled; small islets; the disputed island in the middle
M.land([[-3.2, -5.2], [-1.35, -5.2], [-1.15, -3.6], [-1.4, -2.4], [-1.12, -1.2], [-1.25, 0.2], [-1.05, 1.4], [-1.3, 2.6], [-1.6, 3.6], [-1.4, 5.2], [-3.2, 5.2]]);
M.land([[3.2, -5.2], [1.2, -5.2], [1.05, -4.0], [1.3, -2.8], [1.1, -1.6], [1.35, -0.4], [1.15, 0.9], [1.4, 2.2], [1.2, 3.4], [1.5, 4.4], [1.3, 5.2], [3.2, 5.2]]);
for (const [x, z, k] of [[1.02, -3.0, .06], [1.0, 2.7, .05], [-1.0, 3.5, .05], [0.12, -4.3, .08]]) M.land(isleAt(k, x, z));
const isle = M.region(isleAt(0.21));
M.trees([...Array.from({ length: 18 }, (_, i) => { const [x, z] = isleAt(0.21)[i % 14]; return [x * (0.15 + rnd() * 0.6), z * (0.15 + rnd() * 0.65), 0.028, 0.02]; }),
  ...Array.from({ length: 40 }, () => [(rnd() > .5 ? 1 : -1) * (1.7 + rnd() * 1.3), (rnd() - .5) * 10, 0.05, 0.012])]);
// the two channel lines (west = Haro, east = Rosario; never named on screen): dotted, drawn on "Britain" and "America"
const lineW = [[-0.7, -5.2], [-0.62, -3.4], [-0.72, -1.6], [-0.62, 0], [-0.7, 1.6], [-0.6, 3.4], [-0.75, 5.2]];
const lineE = [[0.72, -5.2], [0.62, -3.4], [0.75, -1.6], [0.66, 0], [0.75, 1.6], [0.66, 3.4], [0.82, 5.2]];
M.line(lineW, { t0: at('britain', 2), t1: at('britain', 2) + 0.6, until: STAMP });
const E = M.line(lineE, { t0: at('america'), t1: at('america') + 0.6 }); E.mat.transparent = true;
M.line(lineW, { dashed: false, color: 0xfff6d0, t0: STAMP, t1: STAMP + 0.01 });   // the ruling: the west line becomes the border
// desk props for shots 14-15: inkpot, quill, the gloved hand with a crowned seal (the emperor is never drawn), the wax mark
{ const ink = group(M.set, 3.9, 0, -3.2); cyl(ink, 0.32, 0.4, 0.42, 8, lam(0x1e2228), 0, 0.17, 0); cyl(ink, 0.14, 0.14, 0.12, 8, lam(0x14161a), 0, 0.42, 0);
  const q = group(M.set, -3.6, 0.08, 4.4, 0.7), fg = new THREE.ConeGeometry(0.22, 2.2, 4); fg.scale(1, 1, 0.25);
  const f = new THREE.Mesh(fg, lam({ color: 0xf4f0e6, emissive: 0x2a2a26 })); f.rotation.z = PI / 2; f.position.x = 0.4; q.add(f); cyl(q, 0.02, 0.02, 0.9, 4, lam(0xd8c8a0), -0.9, 0, 0, 0, 0, PI / 2); }
const SEAL = V(1.8, 0, -0.3), hand = group(M.set);
{ const glove = lam({ color: 0xf2efe6, emissive: 0x1e1c18 }), sleeve = lam(0x1e2a44), brass = lam({ color: 0xc89a3a, emissive: 0x2a1a04 });
  cyl(hand, 0.32, 0.34, 0.12, 10, brass, 0, 0.06, 0); cyl(hand, 0.12, 0.16, 0.7, 8, lam(0x3a2214), 0, 0.47, 0);   // seal face at y = 0
  const crown = group(hand, 0, 0.86, 0); cyl(crown, 0.2, 0.2, 0.12, 8, brass, 0, 0, 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; cyl(crown, 0.0, 0.06, 0.16, 4, brass, Math.cos(a) * 0.17, 0.13, Math.sin(a) * 0.17); }
  box(crown, 0.07, 0.07, 0.07, lam(0xb02a2a), 0, 0.12, 0);
  box(hand, 0.34, 0.3, 0.3, glove, 0.02, 0.5, 0.2); for (let i = 0; i < 4; i++) box(hand, 0.07, 0.07, 0.2, glove, -0.12 + i * 0.08, 0.42, 0.02);
  box(hand, 0.38, 0.38, 2.6, sleeve, 0.1, 0.75, 1.5, 0.35, 0, 0); box(hand, 0.42, 0.42, 0.16, glove, 0.04, 0.56, 0.4, 0.35, 0, 0); }
const wax = group(M.map, SEAL.x, 0.035, SEAL.z);
{ const wm = lam({ color: 0xb0262a, emissive: 0x300808 }); wax.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 10), wm));
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; box(wax, 0.06, 0.03, 0.06, lam(0x7a1418), Math.cos(a) * 0.14, 0.015, Math.sin(a) * 0.14); } box(wax, 0.22, 0.03, 0.06, lam(0x7a1418), 0, 0.015, 0.08); }
const RED = new THREE.Color(0xd23a2e), BLUE = new THREE.Color(0x2e5ed2), GREEN = new THREE.Color(0x5c9a40);
each((t) => {
  const desk = t >= L(8);   // shots 14-15 (line 9) show the same map lying on the desk
  E.mat.opacity = desk ? lerp(1, 0.18, smooth(STAMP, STAMP + 0.6, t)) : 1;
  // island: green; flashes red, blue, red... on "claimed"; on the desk it flickers slowly, then settles blue on "America"
  if (!desk) { const k = t - at('claimed'); isle.material.color.copy(k < 0 ? GREEN : (Math.floor(k / 0.28) % 2 ? BLUE : RED)); }
  else { const k = Math.floor((t - L(8)) / 0.55) % 2; isle.material.color.copy(t >= at('america', 2) ? BLUE : t >= STAMP ? GREEN.clone().lerp(BLUE, 0.4) : (k ? RED : BLUE).clone().lerp(GREEN, 0.3)); }
  // the hand: comes in on "and", hovers, comes down on "ruled", lifts and leaves
  const a4 = at('and', 4); hand.visible = desk && t > a4 - 0.3;
  const inK = smooth(a4 - 0.3, at('seventy-two') + 0.3, t), down = lin(STAMP - 0.14, STAMP, t), up = smooth(STAMP + 0.45, STAMP + 1.1, t);
  let y = lerp(1.4 + 0.08 * Math.sin(t * 5), 0.0, down * down); y = lerp(y, 2.4, up);
  hand.position.set(lerp(SEAL.x + 2.4, SEAL.x, inK) + up * 1.6, lerp(4.5, y, inK), lerp(SEAL.z - 2.6, SEAL.z, inK) - up * 1.6);
  hand.rotation.set(0, 2.36, (1 - inK) * 0.3);   // the sleeve runs off the top right of the frame
  wax.visible = desk && t >= STAMP;
  M.map.position.y = desk && t > STAMP && t < STAMP + 0.15 ? -0.02 * Math.sin((t - STAMP) / 0.15 * PI) : 0;
});

// ============================================================ SET 3: the shore (beach, bay, camp, deck: shots 7-12)
const SHORE = set({ sky: 'day', fog: [25, 110], ground: 'water' });
const beachY = (z) => lerp(-0.2, 0.6, clamp((z + 1.4) / 5.4, 0, 1));
{ const g = uvs(new THREE.PlaneGeometry(160, 5.5, 32, 2), 40, 1.4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = -p.getY(i) + 1.3; p.setZ(i, beachY(z)); p.setY(i, -z); } g.rotateX(-PI / 2);   // (x, y, z) -> (x, z, -y)
  SHORE.add(new THREE.Mesh(g, lam({ map: T.pebble })));
  const grass = new THREE.Mesh(uvs(new THREE.BoxGeometry(160, 2, 90, 16, 1, 9), 40, 22), lam({ map: T.grass })); grass.position.set(0, -0.4, 49); SHORE.add(grass);
  hills(SHORE, { z: -95 });   // distant hills across the bay (unnamed) and low islands to the sides
  for (const [x, z, r] of [[-60, -40, 14], [70, -50, 18], [-90, -70, 22]]) { const c = cyl(SHORE, r * 0.5, r, 3.5, 7, lam(0x7c8e7e), x, 0.9, z); c.scale.z = 0.6; }
  forest(SHORE, [...scatter(90, -45, 45, 17, 51, [1.5, 2.8], (x, z) => !(Math.abs(x) < 10 && z < 36), 0.6), ...scatter(18, 13, 43, 5, 18, [1.4, 2.7], () => true, 0.6), ...scatter(18, -43, -13, 5, 18, [1.4, 2.7], () => true, 0.6)]); }
const boat = rowboat(SHORE);
const BOAT0 = V(-6.5, 0, -6.8), BOAT1 = V(-1.4, 0, -1.05), BOAT_ROT = Math.atan2(BOAT1.x - BOAT0.x, BOAT1.z - BOAT0.z);
const squad = Array.from({ length: 6 }, () => { const p = person(OUTFIT.soldier); SHORE.add(p.g); return p; });   // one generic soldier: no badges, no flag
const tents = [-8, -4.8, -1.6, 1.6, 4.8, 8].map((x) => tent(SHORE, x, 8.2));
tents.forEach((g) => { g.position.y = 0.6; g.rotation.y = PI; });
crowd(SHORE, 'soldier', { rows: 10, cols: 14, x: 0, z: 10.4, y: 0.6, face: PI, first: 3, t0: L(5) - 0.4, more: at('more'), dt: 0.17 });
const guns = [-3.2, 0, 3.2].map((x) => ({ ...cannon(SHORE), x }));   // field cannons: never fired, no smoke
const ships = [0, 1, 2].map(() => ship(SHORE, { hull: 'grey', funnel: true }).g);   // grey steam warships: no flags, no names
const SHIP_END = [V(-4, 0, -26), V(13, 0, -37), V(-21, 0, -45)];
const anchor = group(SHORE), chain = box(anchor, 0.07, 1, 0.07, lam(0x2a2826), 0, -0.5, 0);
const drops = Array.from({ length: 9 }, (_, i) => ({ m: box(SHORE, 0.12, 0.12, 0.12, basic(0xffffff)), a: i / 9 * 2 * PI, v: 0.8 + rnd() * 0.8 }));
// the admiral on the flagship's deck (Rear Admiral Baynes: a generic naval officer, not a portrait)
const admiral = person(OUTFIT.officer); ships[0].add(admiral.g);
const scope = telescope(admiral.g), ADM = V(2.2, 1.81, 1.1);
each((t) => {
  // the boat grinds onto the pebbles at the start of line 4
  const t4 = L(3), bk = smooth(t4 - 0.25, t4 + 0.7, t), jolt = t > t4 + 0.7 ? 0.04 * Math.sin((t - t4 - 0.7) * 30) * Math.exp(-(t - t4 - 0.7) * 8) : 0;
  boat.position.lerpVectors(BOAT0, BOAT1, bk); boat.position.y = 0.02 + 0.03 * Math.sin(t * 2.3) * (1 - bk) + (bk > 0.97 ? 0.08 : 0);
  boat.rotation.set(bk > 0.97 ? -0.06 : 0.02 * Math.sin(t * 1.7), BOAT_ROT, jolt + 0.02 * Math.sin(t * 2.1) * (1 - bk));
  boat.visible = t < L(5); boat.updateMatrixWorld(true);
  // the squad: seated in the boat, then they step out one after another on "sent" into a line on the beach
  squad.forEach((p, i) => {
    const seat = boat.localToWorld(V(i % 2 ? 0.25 : -0.25, 0.05, -1.1 + Math.floor(i / 2) * 1.0)), bow = boat.localToWorld(V(0, 0.3, 2.0));
    const lx = -3.6 + i * 1.05, lz = 2.3, t0 = at('sent') + i * 0.22, k = smooth(t0, t0 + 0.85, t);
    let x, z, y;
    if (k <= 0) { x = seat.x; z = seat.z; y = seat.y - 0.38; }
    else if (k < 0.3) { const q = k / 0.3; x = lerp(seat.x, bow.x, q); z = lerp(seat.z, bow.z, q); y = lerp(seat.y - 0.38, beachY(bow.z) + 0.25 * Math.sin(q * PI), q); }
    else { const q = (k - 0.3) / 0.7; x = lerp(bow.x, lx, q); z = lerp(bow.z, lz, q); y = beachY(z); }
    p.g.position.set(x, y, z);
    p.g.rotation.y = k <= 0 ? BOAT_ROT : lerp(Math.atan2(lx - bow.x, lz - bow.z), PI, smooth(t0 + 0.85, t0 + 1.2, t));
    walkPose(p, t + i * 0.13, k > 0.05 && k < 0.98, 2.0);
    if (k <= 0) for (const l of p.legs) l.rotation.x = -1.3;
    p.g.visible = t < L(5);
  });
  // tents pop up on "protect", one after another
  tents.forEach((g, i) => { const k = lin(at('protect') + 0.05 + i * 0.1, at('protect') + 0.4 + i * 0.1, t); g.visible = k > 0; g.scale.set(1, Math.max(0.01, backOut(k)), 1); });
  // the ships glide in: the first from the start of line 5, the second and third on "sending"
  const st = [[L(4) - 0.5, L(4) + 1.9], [at('sending'), at('sending') + 1.7], [at('sending') + 0.35, at('sending') + 2.0]];
  ships.forEach((s, i) => { const k = 1 - (1 - lin(st[i][0], st[i][1], t)) ** 2.2; s.visible = t > st[i][0];
    s.position.set(lerp(SHIP_END[i].x - 46, SHIP_END[i].x, k), 0.06 * Math.sin(t * 1.3 + i), SHIP_END[i].z);
    s.rotation.set(0.012 * Math.sin(t * 1.1 + i), 0, 0.01 * Math.sin(t * 0.8 + i * 2)); });
  // the anchor chain drops from the first ship's bow on "island" (line 5), with a splash
  const ai = at('island', 2), ak = lin(ai, ai + 0.35, t);
  anchor.visible = t > ai; anchor.position.set(ships[0].position.x + 6.6, 1.3, ships[0].position.z + 1.6); chain.scale.y = Math.max(0.01, ak * 1.4); chain.position.y = -0.7 * ak;
  drops.forEach((s) => { const k = lin(ai + 0.3, ai + 0.9, t); s.m.visible = k > 0 && k < 1; s.m.position.set(anchor.position.x + Math.cos(s.a) * 0.6 * k, 4 * s.v * 0.35 * k * (1 - k), anchor.position.z + Math.sin(s.a) * 0.6 * k); });
  // the cannons roll forward between the tents on "faced"
  guns.forEach((c, i) => { const t0 = at('faced') + 0.15 + i * 0.32, k = 1 - (1 - lin(t0, t0 + 1.05, t)) ** 2, z = lerp(12, 5.0, k);
    c.g.visible = t >= at('faced'); c.g.position.set(c.x, 0.6, z); for (const w of c.wheels) w.rotation.x = -(12 - z) / 0.5; });
  // the admiral at the rail with his telescope; lowers it on "fight", turns away from the rail on "pig"
  const low = smooth(at('fight'), at('fight') + 0.45, t), away = smooth(at('pig', 3) - 0.05, at('pig', 3) + 0.6, t);
  admiral.g.position.set(ADM.x - away * 0.5, ADM.y, ADM.z - away * 0.45); admiral.g.rotation.y = lerp(0, -2.3, away);
  admiral.arms[1].rotation.set(lerp(-1.75, -0.15, low), 0, lerp(-0.25, 0, low));
  admiral.arms[0].rotation.set(lerp(-1.55, -0.1, low), lerp(-0.4, 0, low), lerp(0.45, 0, low));
  scope.position.set(lerp(0.02, 0.32, low), lerp(1.8, 1.0, low), 0.12); scope.rotation.set(lerp(0, 1.2, low), 0, 0);
  admiral.head.rotation.set(lerp(0, 0.12, low), 0, 0); walkPose(admiral, t, away > 0.05 && away < 0.95, 1.6);
});

// ============================================================ SET 4: the island from above (shot 13)
const ISL = set({ sky: false, bg: 0x3d6f8e, fog: [40, 80], ground: 'water', size: 220 });
ISL.add(new THREE.Mesh(flatShape(ISLE.map(([x, z]) => [x * 1.08, z * 1.05]), 0.05), lam(0xc8b88a)));
const islM = lam(0x5f8a3a); ISL.add(new THREE.Mesh(flatShape(ISLE, 0.12), islM));
const islTrees = forest(ISL, scatter(70, -2.5, 2.5, -3.3, 3.3, [0.13, 0.19], (x, z) => inside(ISLE, x * 1.15, z * 1.1), 0.12));
const camps = [[-0.4, -3.75], [0.9, 4.15]].map(([cx, cz]) => [[0, 0], [0.42, 0.05], [-0.42, 0.06], [0.2, 0.38], [-0.22, 0.4]].map(([dx, dz]) => {
  const g = group(ISL, cx + dx, 0.12, cz + dz); cyl(g, 0.01, 0.16, 0.3, 6, lam({ color: 0xf6f2e8, emissive: 0x302c26 }), 0, 0.15, 0); return g; }));
const SEASON = [0x5f8a3a, 0x9a7a3c, 0xe8eef0, 0x5f8a3a].map((c) => new THREE.Color(c)), SEASON_FIR = [0x2f5a30, 0x4a5a2a, 0xc8d8d8, 0x2f5a30].map((c) => new THREE.Color(c));
const sTo = lineEnd(7) - 0.1;   // the seasons cycle from "twelve" to the end of the line
weather(ISL, { kind: 'snow', w: 8, d: 12, h: 3, n: 60, t0: lerp(at('twelve'), sTo, 1.6 / 3), t1: lerp(at('twelve'), sTo, 2.8 / 3) });
each((t) => {
  camps.forEach((cs, j) => cs.forEach((g, i) => { const t0 = (j ? at('opposite') : at('sides')) + i * 0.08, k = lin(t0, t0 + 0.3, t); g.visible = k > 0; g.scale.setScalar(Math.max(0.01, backOut(k))); }));
  const s = lin(at('twelve'), sTo, t) * 3, i = Math.min(2, Math.floor(s)), f = smooth(0, 1, s - i);
  islM.color.copy(SEASON[i]).lerp(SEASON[i + 1], f); islTrees.leaf.color.copy(SEASON_FIR[i]).lerp(SEASON_FIR[i + 1], f);
});

// ============================================================ shots (cut on words; the map shots look straight down with up: 'map')
const sm = (k) => smooth(0.2, 0.85, k);
shot(0, FARM, [[1.1, 1.45, 4.6], [-0.65, -0.1, -2.3]], [[0.9, 1.3, 3.9], [-0.65, -0.05, -2.3]]);                                          // pig rooting, the farmer raises his rifle, puff, the pig tips over
shot(at('war'), FARM, [[-1.15, 1.55, -1.15], [-3.05, 1.05, -3.6]], [[-1.2, 1.55, -1.25], [-3.05, 1.05, -3.6]]);                               // the farmer lowers the rifle, smoke drifts
shot(L(1), M.set, [[0, 8.2, 1.1], [0, 0, 1.1]], [[0, 6.6, 0.95], [0, 0, 0.95]], { ease: 'out', up: 'map' });                                  // the map, the lines draw
shot(at('claimed'), M.set, [[0, 3.6, 0.55], [0, 0, 0.55]], [[0, 3.1, 0.48], [0, 0, 0.48]], { ease: 'out', up: 'map' });                        // the island flashes red / blue
shot(L(2), FARM, [[-1.6, 3.0, 5.6], [0.2, -0.5, -0.2]], [[6.2, 3.4, 6.8], [9.6, 1.0, -4.6]], { ease: sm });                                     // the pig lies; pan right to the company farm
shot(at('and', 3), FARM, [[-8.0, 1.6, -2.4], [-5.3, 1.0, -6.0]], [[-7.6, 1.55, -3.0], [-5.3, 1.05, -6.0]]);                                      // the notice on the door, the farmer steps back
shot(L(3), SHORE, [[4.0, 2.3, -6.6], [-0.6, 0.8, 1.6]], [[3.2, 2.2, -6.3], [-1.6, 0.8, 1.9]]);                                                  // the boat lands, soldiers file out
shot(at('protect'), SHORE, [[5.5, 4.2, -8.6], [-0.2, 1.4, 5.0]], [[3.6, 4.0, -8.8], [-1.6, 1.4, 5.2]]);                                         // tents pop up behind them
shot(L(4), SHORE, [[2.4, 1.9, 1.4], [-11, 3.4, -22]], [[2.4, 1.9, 1.4], [1.5, 3.4, -22]], { ease: 'inout' });                                     // warships glide in, the anchor drops
shot(L(5), SHORE, [[0, 6.2, 22], [0, 1.0, 2]], [[0, 10.5, 30], [0, 0.4, -4]], { ease: 'out' });                                                 // the camp grows, pull out
shot(at('faced'), SHORE, [[9.8, 1.7, -0.6], [-0.6, 0.7, 6.2]], [[9.2, 1.6, -0.2], [-0.9, 0.7, 6.2]]);                                            // cannons roll into place, ships offshore
shot(L(6), SHORE, [[-4.5, 3.3, -25.1], [-1.8, 3.0, -24.75]], [[-3.7, 3.3, -25.0], [-1.8, 3.0, -24.8]]);                                          // the admiral lowers his telescope
shot(L(7), ISL, [[0, 11, 0.4], [0, 0, 0.4]], [[0, 14, 0.4], [0, 0, 0.4]], { ease: 'out', up: 'map' });                                          // two camps, the seasons cycle
shot(L(8), M.set, [[0, 16.5, 4.6], [0, 0, 1.0]], [[0, 14.2, 3.9], [0, 0, 0.9]]);                                                                // the map on the desk
shot(at('and', 4), M.set, [[0.9, 6.6, 3.7], [0.7, 0, 0.45]], [[0.8, 5.8, 3.2], [0.7, 0, 0.35]]);                                                // the seal comes down
shot(L(9), FARM, [[1.1, 1.45, 4.6], [-0.65, -0.1, -2.3]], [[0.75, 1.05, 2.9], [-0.35, -0.1, -2.3]], { ease: 'out' });                           // back to the pig, a bird lands

// ------------------------------------------------------------ overlays
flash(L(1)); flash(L(8)); flash(STAMP + 0.06, { d: 0.12, o: 0.4 });   // white flashes into and out of the map; a small one as the seal lands
label('Lyman Cutlar', PIG, L(1) - 0.12, { x: 0.5 });
label('San Juan Island', at('britain', 2), L(2));
label('Rear Admiral Baynes', at('british', 2), L(7) - 0.42);
label('Kaiser Wilhelm I', at('emperor'), at('seventy-two'));
emph(['war', 1], 'claimed', 'arrest', 'warships', 'cannons', 'fight', ['america', 2], ['pig', 5]);
